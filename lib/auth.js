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
    return jwt.verify(token, secret());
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
