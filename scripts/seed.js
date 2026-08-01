import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import dbConnect from '../lib/mongodb.js';
import Clinic from '../models/Clinic.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import ClinicUser from '../models/ClinicUser.js';
import { getAvailableSlots, weekdayKey } from '../lib/availability.js';

const SLUG = 'el-nour';

const CLINIC = {
  name: 'Clinique El Nour',
  slug: SLUG,
  city: 'Alger',
  // Development placeholder — replace with the clinic's own number.
  phone: '0561278040',
  services: [
    'Consultation générale',
    'Cardiologie',
    'Pédiatrie',
    'Dermatologie',
  ],
  // Algerian working week: Sunday–Thursday, half day Saturday, closed Friday.
  hours: {
    sunday: { open: '08:00', close: '16:00' },
    monday: { open: '08:00', close: '16:00' },
    tuesday: { open: '08:00', close: '16:00' },
    wednesday: { open: '08:00', close: '16:00' },
    thursday: { open: '08:00', close: '16:00' },
    saturday: { open: '08:00', close: '12:00' },
  },
};

const DOCTORS = [
  { name: 'Dr. Amina Belkacem', specialty: 'Cardiologie', slotDurationMinutes: 30 },
  { name: 'Dr. Yacine Haddad', specialty: 'Pédiatrie', slotDurationMinutes: 20 },
  { name: 'Dr. Sofiane Meziane', specialty: 'Médecine générale', slotDurationMinutes: 15 },
];

const STAFF = {
  email: 'admin@elnour.dz',
  password: 'clinicle123',
  role: 'owner',
};

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function nextOpenDates(clinic, count) {
  const dates = [];
  const cursor = new Date();
  while (dates.length < count) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const date = isoDate(cursor);
    if (clinic.hours[weekdayKey(date)]) dates.push(date);
  }
  return dates;
}

async function seed() {
  await dbConnect();

  const existing = await Clinic.findOne({ slug: SLUG });
  if (existing) {
    await Promise.all([
      Doctor.deleteMany({ clinicId: existing._id }),
      Appointment.deleteMany({ clinicId: existing._id }),
      ClinicUser.deleteMany({ clinicId: existing._id }),
    ]);
    await existing.deleteOne();
  }

  const clinic = await Clinic.create(CLINIC);

  const doctors = await Doctor.insertMany(
    DOCTORS.map((doctor) => ({ ...doctor, clinicId: clinic._id }))
  );

  await ClinicUser.create({
    clinicId: clinic._id,
    email: STAFF.email,
    passwordHash: await bcrypt.hash(STAFF.password, 10),
    role: STAFF.role,
  });

  const [firstDay] = nextOpenDates(CLINIC, 1);
  const openSlots = await getAvailableSlots({
    clinic,
    doctor: doctors[0],
    date: firstDay,
  });

  const booked = await Appointment.insertMany([
    {
      clinicId: clinic._id,
      doctorId: doctors[0]._id,
      patientName: 'Karim Ait Ali',
      patientPhone: '+213661234567',
      startTime: openSlots[0],
      source: 'web',
    },
    {
      clinicId: clinic._id,
      doctorId: doctors[0]._id,
      patientName: 'Nadia Bouzid',
      patientPhone: '+213770112233',
      startTime: openSlots[3],
      source: 'whatsapp',
    },
  ]);

  const remaining = await getAvailableSlots({
    clinic,
    doctor: doctors[0],
    date: firstDay,
  });

  console.log(`clinic:       ${clinic.name} (/${clinic.slug})`);
  console.log(`doctors:      ${doctors.length}`);
  console.log(`staff login:  ${STAFF.email} / ${STAFF.password}`);
  console.log(`test day:     ${firstDay} (${weekdayKey(firstDay)})`);
  console.log(`booked:       ${booked.length}`);
  console.log(`slots:        ${openSlots.length} open -> ${remaining.length} after booking`);

  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error('seed failed:', err.message);
  process.exit(1);
});
