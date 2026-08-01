'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import dbConnect from './mongodb.js';
import ClinicUser from '../models/ClinicUser.js';
import { requireSession } from './session.js';
import { peek, consume, reset, ipFromHeaders } from './rate-limit.js';
import {
  SESSION_COOKIE,
  signSession,
  checkPassword,
  hashPassword,
  sessionCookieOptions,
} from './auth.js';

const FIFTEEN_MINUTES = 15 * 60_000;

// Per email, so an attacker cannot grind one known account from many
// addresses. Per IP, so they cannot spray many accounts from one. Both count
// failures only, and the IP allowance is higher because a clinic's staff share
// one connection.
const EMAIL_LIMIT = {
  scope: 'login:email',
  limit: 5,
  windowMs: FIFTEEN_MINUTES,
};
const IP_LIMIT = { scope: 'login:ip', limit: 30, windowMs: FIFTEEN_MINUTES };

export async function login(previousState, formData) {
  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password) return { error: 'missing' };

  const ip = ipFromHeaders(await headers());

  // Checked before touching the database so a locked-out attacker cannot even
  // use this endpoint to time password comparisons.
  const [emailAllowance, ipAllowance] = await Promise.all([
    peek({ ...EMAIL_LIMIT, identifier: email }),
    peek({ ...IP_LIMIT, identifier: ip }),
  ]);
  if (!emailAllowance.allowed || !ipAllowance.allowed) {
    return { error: 'rateLimited' };
  }

  await dbConnect();

  // passwordHash is select:false on the model, so it must be asked for.
  const user = await ClinicUser.findOne({ email }).select('+passwordHash').lean();

  // Same response whether the address is unknown or the password is wrong —
  // otherwise this endpoint tells an attacker which staff emails exist.
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    await Promise.all([
      consume({ ...EMAIL_LIMIT, identifier: email }),
      consume({ ...IP_LIMIT, identifier: ip }),
    ]);
    return { error: 'invalid' };
  }

  // A correct password clears the failure history, so a staff member who
  // fumbles their password four times is not penalised afterwards.
  await Promise.all([
    reset({ ...EMAIL_LIMIT, identifier: email }),
    reset({ ...IP_LIMIT, identifier: ip }),
  ]);

  const store = await cookies();
  store.set(
    SESSION_COOKIE,
    signSession({ userId: user._id, clinicId: user.clinicId, role: user.role }),
    sessionCookieOptions
  );

  redirect('/admin');
}

export async function changePassword(previousState, formData) {
  const current = String(formData.get('currentPassword') || '');
  const next = String(formData.get('newPassword') || '');
  const confirm = String(formData.get('confirmPassword') || '');

  if (next.length < 8) return { error: 'tooShort' };
  if (next !== confirm) return { error: 'mismatch' };
  if (next === current) return { error: 'same' };

  const { user } = await requireSession();

  await dbConnect();
  const record = await ClinicUser.findById(user.id).select('+passwordHash');
  if (!record || !(await checkPassword(current, record.passwordHash))) {
    return { error: 'wrongCurrent' };
  }

  record.passwordHash = await hashPassword(next);
  await record.save();

  // The session token carries no password material, so the existing cookie
  // stays valid. Nothing to re-issue.
  return { ok: true };
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/login');
}
