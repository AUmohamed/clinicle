import dbConnect from './mongodb.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { buildDaySlots, toUtc } from './availability.js';
import { plainHours } from './hours.js';
import { todayInClinic, weekdayOf } from './time.js';

function serialiseDoctor(doctor) {
  return {
    id: String(doctor._id),
    name: doctor.name,
    specialty: doctor.specialty || '',
    slotDurationMinutes: doctor.slotDurationMinutes ?? 30,
    hours: plainHours(doctor.hours),
  };
}

function serialiseAppointment(appointment) {
  return {
    id: String(appointment._id),
    doctorId: String(appointment.doctorId),
    patientName: appointment.patientName,
    patientPhone: appointment.patientPhone,
    startTime: appointment.startTime.toISOString(),
    status: appointment.status,
    source: appointment.source,
    createdAt: appointment.createdAt?.toISOString() ?? null,
  };
}

export async function getDoctors(clinicId) {
  await dbConnect();
  const doctors = await Doctor.find({ clinicId }).sort({ name: 1 }).lean();
  return doctors.map(serialiseDoctor);
}

export async function getDay(clinic, clinicId, date) {
  await dbConnect();

  const dayStart = toUtc(date, '00:00');
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60_000);

  const [doctors, appointments] = await Promise.all([
    getDoctors(clinicId),
    Appointment.find({
      clinicId,
      startTime: { $gte: dayStart, $lt: dayEnd },
    })
      .sort({ startTime: 1 })
      .lean(),
  ]);

  const hours =
    clinic.hours instanceof Map
      ? clinic.hours.get(weekdayOf(date))
      : clinic.hours?.[weekdayOf(date)];

  const slotsByDoctor = Object.fromEntries(
    doctors.map((doctor) => [
      doctor.id,
      buildDaySlots(clinic, doctor, date).map((slot) => slot.toISOString()),
    ])
  );

  return {
    date,
    hours: hours ? { open: hours.open, close: hours.close } : null,
    doctors,
    appointments: appointments.map(serialiseAppointment),
    slotsByDoctor,
  };
}

export async function getOverview(clinic, clinicId) {
  await dbConnect();

  const today = todayInClinic();
  const dayStart = toUtc(today, '00:00');
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60_000);
  const weekStart = new Date(dayStart.getTime() - 6 * 24 * 60 * 60_000);
  const now = new Date();

  const [doctors, todays, week] = await Promise.all([
    getDoctors(clinicId),
    Appointment.find({
      clinicId,
      startTime: { $gte: dayStart, $lt: dayEnd },
      status: { $ne: 'cancelled' },
    })
      .sort({ startTime: 1 })
      .lean(),
    Appointment.aggregate([
      {
        $match: {
          clinicId,
          startTime: { $gte: weekStart, $lt: dayEnd },
          status: { $ne: 'cancelled' },
        },
      },
      { $group: { _id: '$source', count: { $sum: 1 } } },
    ]),
  ]);

  const totalSlots = doctors.reduce(
    (total, doctor) => total + buildDaySlots(clinic, doctor, today).length,
    0
  );

  const bySource = { web: 0, whatsapp: 0 };
  for (const row of week) {
    if (row._id in bySource) bySource[row._id] = row.count;
  }

  const doctorsById = Object.fromEntries(doctors.map((d) => [d.id, d]));
  const upcoming = todays
    .filter((a) => a.status === 'booked' && a.startTime > now)
    .slice(0, 6)
    .map((a) => ({
      ...serialiseAppointment(a),
      doctorName: doctorsById[String(a.doctorId)]?.name ?? '',
    }));

  return {
    date: today,
    open: totalSlots > 0,
    booked: todays.length,
    remaining: todays.filter((a) => a.startTime > now && a.status === 'booked')
      .length,
    totalSlots,
    bySource,
    doctorCount: doctors.length,
    openDoctorCount: doctors.filter(
      (doctor) => buildDaySlots(clinic, doctor, today).length > 0
    ).length,
    upcoming,
  };
}
