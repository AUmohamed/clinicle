'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

import dbConnect from './mongodb.js';
import { getSession } from './session.js';
import { LOCALES, LOCALE_COOKIE } from './i18n.js';
import { WEEKDAY_KEYS } from './time.js';
import Appointment from '../models/Appointment.js';
import Clinic from '../models/Clinic.js';

export async function setLocale(locale) {
  if (!LOCALES.includes(locale)) return;
  const store = await cookies();
  store.set(LOCALE_COOKIE, locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });
  revalidatePath('/admin', 'layout');
}

// Every mutation re-reads the clinic from the session and scopes the query by
// clinicId, so an appointment id from another tenant can never be touched.
async function scopedUpdate(appointmentId, update) {
  await dbConnect();
  const { clinicId } = await getSession();

  const result = await Appointment.findOneAndUpdate(
    { _id: appointmentId, clinicId },
    update,
    { new: true }
  );

  if (!result) return { ok: false, reason: 'not_found' };
  revalidatePath('/admin', 'layout');
  return { ok: true };
}

export async function cancelAppointment(appointmentId) {
  return scopedUpdate(appointmentId, { status: 'cancelled' });
}

export async function completeAppointment(appointmentId) {
  return scopedUpdate(appointmentId, { status: 'completed' });
}

export async function restoreAppointment(appointmentId) {
  try {
    return await scopedUpdate(appointmentId, { status: 'booked' });
  } catch (err) {
    // The slot was filled by another channel while this one sat cancelled.
    if (err.code === 11000) return { ok: false, reason: 'taken' };
    throw err;
  }
}

export async function moveAppointment(appointmentId, startTimeIso) {
  try {
    return await scopedUpdate(appointmentId, {
      startTime: new Date(startTimeIso),
    });
  } catch (err) {
    if (err.code === 11000) return { ok: false, reason: 'taken' };
    throw err;
  }
}

// Signature is (previousState, formData) so the settings form can drive it
// through useActionState and render the saved/error result inline.
export async function saveClinicSettings(previousState, formData) {
  await dbConnect();
  const { clinicId } = await getSession();

  const hours = {};
  for (const day of WEEKDAY_KEYS) {
    if (formData.get(`${day}.open`) !== 'on') continue;
    const open = formData.get(`${day}.from`);
    const close = formData.get(`${day}.to`);
    if (open && close && open < close) hours[day] = { open, close };
  }

  const services = String(formData.get('services') || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  await Clinic.updateOne(
    { _id: clinicId },
    {
      name: String(formData.get('name') || '').trim(),
      city: String(formData.get('city') || '').trim(),
      services,
      hours,
    },
    { runValidators: true }
  );

  revalidatePath('/admin', 'layout');
  return { ok: true };
}
