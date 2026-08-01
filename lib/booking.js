import dbConnect from './mongodb.js';
import Clinic from '../models/Clinic.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { getAvailableSlots } from './availability.js';
import { todayInClinic, addDays, weekdayOf } from './time.js';

export const BOOKING_HORIZON_DAYS = 21;

function plainHours(hours) {
  if (!hours) return {};
  const entries = hours instanceof Map ? [...hours.entries()] : Object.entries(hours);
  return Object.fromEntries(
    entries
      .filter(([, value]) => value?.open && value?.close)
      .map(([day, value]) => [day, { open: value.open, close: value.close }])
  );
}

export async function loadPublicClinic(slug) {
  await dbConnect();

  const clinic = await Clinic.findOne({ slug: String(slug).toLowerCase() }).lean();
  if (!clinic) return null;

  const doctors = await Doctor.find({ clinicId: clinic._id })
    .sort({ name: 1 })
    .lean();

  return {
    clinic: { ...clinic, hours: plainHours(clinic.hours) },
    doctors: doctors.map((doctor) => ({
      id: String(doctor._id),
      name: doctor.name,
      specialty: doctor.specialty || '',
      slotDurationMinutes: doctor.slotDurationMinutes ?? 30,
    })),
  };
}

// The days a patient may pick from: every open day inside the horizon.
export function bookableDates(clinic) {
  const dates = [];
  let date = todayInClinic();

  for (let i = 0; i < BOOKING_HORIZON_DAYS; i += 1) {
    if (clinic.hours?.[weekdayOf(date)]) dates.push(date);
    date = addDays(date, 1);
  }
  return dates;
}

export async function freeSlotsFor(clinic, doctor, date) {
  const slots = await getAvailableSlots({ clinic, doctor, date });
  return slots.map((slot) => slot.toISOString());
}

/**
 * Creates an appointment after re-deriving availability on the server.
 * A client can post any startTime it likes, so the value is only accepted if
 * it is genuinely one of this doctor's free slots for that day.
 */
export async function createBooking({
  slug,
  doctorId,
  startTime,
  patientName,
  patientPhone,
  source = 'web',
}) {
  const name = String(patientName || '').trim();
  const phone = String(patientPhone || '').trim();

  if (!name || !phone) return { ok: false, reason: 'missing_details' };
  if (!doctorId || !startTime) return { ok: false, reason: 'missing_slot' };

  const loaded = await loadPublicClinic(slug);
  if (!loaded) return { ok: false, reason: 'clinic_not_found' };

  const { clinic, doctors } = loaded;
  const doctor = doctors.find((d) => d.id === String(doctorId));
  if (!doctor) return { ok: false, reason: 'doctor_not_found' };

  const when = new Date(startTime);
  if (Number.isNaN(when.getTime())) return { ok: false, reason: 'invalid_slot' };

  const date = new Date(when.getTime() + 60 * 60_000).toISOString().slice(0, 10);
  const free = await freeSlotsFor(clinic, doctor, date);
  if (!free.includes(when.toISOString())) {
    return { ok: false, reason: 'invalid_slot' };
  }

  try {
    const appointment = await Appointment.create({
      clinicId: clinic._id,
      doctorId: doctor.id,
      patientName: name,
      patientPhone: phone,
      startTime: when,
      source,
    });

    return {
      ok: true,
      appointment: {
        id: String(appointment._id),
        doctorName: doctor.name,
        startTime: when.toISOString(),
      },
    };
  } catch (err) {
    // The partial unique index rejected a slot taken between the check above
    // and this insert — the race the index exists to close.
    if (err.code === 11000) return { ok: false, reason: 'taken' };
    throw err;
  }
}
