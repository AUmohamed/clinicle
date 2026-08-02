'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

import dbConnect from '../mongodb.js';
import SuperAdmin from '../../models/SuperAdmin.js';
import { peek, consume, reset, ipFromHeaders } from '../rate-limit.js';
import { checkPassword } from '../auth.js';
import {
  SUPERADMIN_COOKIE,
  signSuperAdminSession,
  superAdminCookieOptions,
} from './auth.js';

const FIFTEEN_MINUTES = 15 * 60_000;

// Same shape and same limiter as clinic login, but under its own scopes:
// failed clinic logins must not lock the platform owner out, and a burst here
// must not consume a clinic's allowance.
const EMAIL_LIMIT = {
  scope: 'superadmin-login:email',
  limit: 5,
  windowMs: FIFTEEN_MINUTES,
};
const IP_LIMIT = {
  scope: 'superadmin-login:ip',
  limit: 30,
  windowMs: FIFTEEN_MINUTES,
};

export async function superAdminLogin(previousState, formData) {
  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password) return { error: 'missing' };

  const ip = ipFromHeaders(await headers());

  // Checked before touching the database, so a locked-out attacker cannot use
  // this endpoint to time password comparisons.
  const [emailAllowance, ipAllowance] = await Promise.all([
    peek({ ...EMAIL_LIMIT, identifier: email }),
    peek({ ...IP_LIMIT, identifier: ip }),
  ]);
  if (!emailAllowance.allowed || !ipAllowance.allowed) {
    return { error: 'rateLimited' };
  }

  await dbConnect();

  const admin = await SuperAdmin.findOne({ email })
    .select('+passwordHash')
    .lean();

  // Identical response either way — this endpoint must not confirm that a
  // given address is the platform owner's.
  if (!admin || !(await checkPassword(password, admin.passwordHash))) {
    await Promise.all([
      consume({ ...EMAIL_LIMIT, identifier: email }),
      consume({ ...IP_LIMIT, identifier: ip }),
    ]);
    return { error: 'invalid' };
  }

  await Promise.all([
    reset({ ...EMAIL_LIMIT, identifier: email }),
    reset({ ...IP_LIMIT, identifier: ip }),
  ]);

  const store = await cookies();
  store.set(
    SUPERADMIN_COOKIE,
    signSuperAdminSession({ userId: admin._id }),
    superAdminCookieOptions
  );

  redirect('/superadmin/dashboard');
}

export async function superAdminLogout() {
  const store = await cookies();
  store.delete(SUPERADMIN_COOKIE);
  redirect('/superadmin/login');
}
