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

function readHours(clinic, date) {
  const key = weekdayKey(date);
  const hours = clinic.hours instanceof Map ? clinic.hours.get(key) : clinic.hours?.[key];
  if (!hours?.open || !hours?.close) return null;
  return hours;
}

export function buildDaySlots(clinic, doctor, date) {
  const hours = readHours(clinic, date);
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
