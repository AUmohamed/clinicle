'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import dbConnect from './mongodb.js';
import ClinicUser from '../models/ClinicUser.js';
import {
  SESSION_COOKIE,
  signSession,
  checkPassword,
  sessionCookieOptions,
} from './auth.js';

export async function login(previousState, formData) {
  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password) return { error: 'missing' };

  await dbConnect();

  // passwordHash is select:false on the model, so it must be asked for.
  const user = await ClinicUser.findOne({ email }).select('+passwordHash').lean();

  // Same response whether the address is unknown or the password is wrong —
  // otherwise this endpoint tells an attacker which staff emails exist.
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    return { error: 'invalid' };
  }

  const store = await cookies();
  store.set(
    SESSION_COOKIE,
    signSession({ userId: user._id, clinicId: user.clinicId, role: user.role }),
    sessionCookieOptions
  );

  redirect('/admin');
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/login');
}
