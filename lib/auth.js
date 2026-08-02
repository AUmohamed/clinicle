import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const SESSION_COOKIE = 'clinicle_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // seven days

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET is not set. See .env.example');
  return value;
}

export function signSession({ userId, clinicId, role }) {
  return jwt.sign(
    { sub: String(userId), clinicId: String(clinicId), role },
    secret(),
    { expiresIn: SESSION_MAX_AGE }
  );
}

export function verifySession(token) {
  if (!token) return null;
  try {
    const claims = jwt.verify(token, secret());
    // A clinic session never carries a `typ` claim. The superadmin token
    // does, and it is signed with this same secret unless
    // SUPERADMIN_JWT_SECRET is set — so refuse anything typed rather than let
    // a platform token be replayed into the staff cookie.
    if (claims.typ) return null;
    return claims;
  } catch {
    // Expired or tampered — treated the same as having no session at all.
    return null;
  }
}

export function hashPassword(plain) {
  return bcrypt.hash(plain, 10);
}

export function checkPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_MAX_AGE,
};
