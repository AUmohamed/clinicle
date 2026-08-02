import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import dbConnect from '../mongodb.js';
import SuperAdmin from '../../models/SuperAdmin.js';
import { SUPERADMIN_COOKIE, verifySuperAdminSession } from './auth.js';

/**
 * The signed-in platform owner, or null. Like getSession(), the account is
 * re-read on every call rather than trusted from the token, so deleting the
 * row in Mongo revokes the session immediately.
 *
 * Note there is no clinic here, and no clinicId. That absence is the point:
 * nothing downstream can accidentally scope a query to "the superadmin's
 * clinic", because there is no such thing.
 */
export async function getSuperAdmin() {
  const store = await cookies();
  const claims = verifySuperAdminSession(store.get(SUPERADMIN_COOKIE)?.value);
  if (!claims) return null;

  await dbConnect();

  // A ClinicUser id would simply miss here — different collection.
  const admin = await SuperAdmin.findById(claims.sub).lean();
  if (!admin) return null;

  return { id: String(admin._id), email: admin.email };
}

export async function requireSuperAdmin() {
  const admin = await getSuperAdmin();
  if (!admin) redirect('/superadmin/login');
  return admin;
}
