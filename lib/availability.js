import Appointment from '../models/Appointment.js';

export const CLINIC_TIME_ZONE = 'Africa/Algiers';

// Algeria is UTC+1 all year and does not observe DST, so a fixed offset is
// correct here and avoids pulling in a timezone library for the MVP.
const UTC_OFFSET_HOURS = 1;

const WEEKDAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

export function toUtc(date, time) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour - UTC_OFFSET_HOURS, minute));
}

export function weekdayKey(date) {
  const [year, month, day] = date.split('-').map(Number);
  return WEEKDAY_KEYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

function lookupDay(hours, key) {
  if (!hours) return null;
  const entry = hours instanceof Map ? hours.get(key) : hours[key];
  return entry?.open && entry?.close ? entry : null;
}

function hasAnyHours(hours) {
  if (!hours) return false;
  return hours instanceof Map ? hours.size > 0 : Object.keys(hours).length > 0;
}

/**
 * A doctor's own hours override the clinic's entirely. If a doctor has custom
 * hours at all, a weekday missing from them is a day off for that doctor even
 * when the clinic is open — otherwise "custom" would silently fall back to
 * clinic hours on the days the doctor deliberately left out.
 */
function readHours(clinic, doctor, date) {
  const key = weekdayKey(date);

  if (hasAnyHours(doctor?.hours)) return lookupDay(doctor.hours, key);
  return lookupDay(clinic?.hours, key);
}

export function buildDaySlots(clinic, doctor, date) {
  const hours = readHours(clinic, doctor, date);
  if (!hours) return [];

  const stepMs = (doctor.slotDurationMinutes ?? 30) * 60_000;
  const opensAt = toUtc(date, hours.open).getTime();
  const closesAt = toUtc(date, hours.close).getTime();

  const slots = [];
  for (let start = opensAt; start + stepMs <= closesAt; start += stepMs) {
    slots.push(new Date(start));
  }
  return slots;
}

export async function getAvailableSlots({ clinic, doctor, date, now = new Date() }) {
  const slots = buildDaySlots(clinic, doctor, date);
  if (slots.length === 0) return [];

  const dayStart = toUtc(date, '00:00');
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60_000);

  // Callers pass either a Mongoose document (_id) or a serialised doctor (id).
  const doctorId = doctor._id ?? doctor.id;
  if (!doctorId) throw new Error('getAvailableSlots: doctor has no id');

  const taken = await Appointment.find({
    doctorId,
    status: 'booked',
    startTime: { $gte: dayStart, $lt: dayEnd },
  })
    .select('startTime')
    .lean();

  const takenAt = new Set(taken.map((a) => a.startTime.getTime()));

  return slots.filter((slot) => !takenAt.has(slot.getTime()) && slot > now);
}
