import jwt from 'jsonwebtoken';

/**
 * Platform-owner auth. Deliberately a parallel implementation of lib/auth.js
 * rather than a shared one with a role flag: a bug that widens clinic auth
 * must not be able to widen this, and there is no code path where a
 * ClinicUser turns into a superadmin by changing one field.
 *
 * Three things keep the two apart:
 *   1. a different cookie name, so the browser never sends one for the other;
 *   2. a `typ` claim this module requires and lib/auth.js rejects;
 *   3. a different collection, so a token's subject id resolves in one only.
 */

// A distinct name from clinicle_session — never a suffix of it, so nothing
// pattern-matching cookie names can confuse the two.
export const SUPERADMIN_COOKIE = 'clinicle_platform';
const TOKEN_TYPE = 'superadmin';

// Twelve hours, not the clinic's seven days. This session can read every
// tenant, so an unattended laptop should stop being a way in by tomorrow.
export const SUPERADMIN_MAX_AGE = 60 * 60 * 12;

function secret() {
  // Optional. Unset, this falls back to JWT_SECRET and the `typ` claim does
  // the separating — so the app still needs only MONGODB_URI and JWT_SECRET.
  // Setting it means a leaked JWT_SECRET cannot mint a platform session.
  const value = process.env.SUPERADMIN_JWT_SECRET || process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET is not set. See .env.example');
  return value;
}

export function signSuperAdminSession({ userId }) {
  return jwt.sign({ sub: String(userId), typ: TOKEN_TYPE }, secret(), {
    expiresIn: SUPERADMIN_MAX_AGE,
  });
}

export function verifySuperAdminSession(token) {
  if (!token) return null;
  try {
    const claims = jwt.verify(token, secret());
    // Without this, a clinic token pasted into the platform cookie would be
    // structurally valid whenever both share JWT_SECRET.
    if (claims.typ !== TOKEN_TYPE) return null;
    return claims;
  } catch {
    return null;
  }
}

export const superAdminCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SUPERADMIN_MAX_AGE,
};
