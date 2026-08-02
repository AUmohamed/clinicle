import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import dbConnect from './mongodb.js';
import Clinic from '../models/Clinic.js';
import ClinicUser from '../models/ClinicUser.js';
import { SESSION_COOKIE, verifySession } from './auth.js';
import { plainHours } from './hours.js';

/**
 * Returns the signed-in staff member and their clinic, or null.
 * The clinic and user are re-read from the database on every call rather than
 * trusted from the token, so a role change or deletion takes effect at once.
 */
export async function getSession() {
  const store = await cookies();
  const claims = verifySession(store.get(SESSION_COOKIE)?.value);
  if (!claims) return null;

  await dbConnect();

  const user = await ClinicUser.findById(claims.sub).lean();
  if (!user) return null;

  const clinic = await Clinic.findById(user.clinicId).lean();
  if (!clinic) return null;

  return {
    clinicId: clinic._id,
    clinic: {
      id: String(clinic._id),
      name: clinic.name,
      slug: clinic.slug,
      city: clinic.city ?? '',
      phone: clinic.phone ?? '',
      services: [...(clinic.services ?? [])],
      hours: plainHours(clinic.hours),
    },
    user: {
      id: String(user._id),
      name: user.email.split('@')[0],
      email: user.email,
      role: user.role,
    },
  };
}

/** Same as getSession but sends anonymous visitors to the login page. */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect('/login');
  return session;
}
