import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';

import mongoose from 'mongoose';

import dbConnect from '../lib/mongodb.js';
import SuperAdmin from '../models/SuperAdmin.js';
import { hashPassword } from '../lib/auth.js';

// No 0/O or 1/l/I — this gets read off a screen and typed back in.
const PASSWORD_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const MIN_PASSWORD_LENGTH = 12;

function generatePassword() {
  const group = () =>
    Array.from(
      { length: 5 },
      () => PASSWORD_ALPHABET[randomInt(PASSWORD_ALPHABET.length)]
    ).join('');
  return `${group()}-${group()}-${group()}`;
}

function fail(message) {
  console.error(`\n  ✗ ${message}\n`);
  process.exit(1);
}

const USAGE = `
  Usage:
    npm run create-superadmin -- --email you@example.com [--password ...]
    npm run create-superadmin -- --email you@example.com --reset-password

  Creates the platform owner account used at /superadmin/login. This is not a
  clinic account: it lives in its own collection and has no clinicId.
  Omit --password and a strong one is generated and printed once.
`;

const { values } = parseArgs({
  options: {
    email: { type: 'string' },
    password: { type: 'string' },
    'reset-password': { type: 'boolean', default: false },
    help: { type: 'boolean', default: false },
  },
  allowPositionals: false,
});

if (values.help || !values.email) {
  console.log(USAGE);
  process.exit(values.help ? 0 : 1);
}

const email = values.email.trim().toLowerCase();
const password = values.password || generatePassword();
const generated = !values.password;

if (!email.includes('@')) {
  fail(`"${email}" does not look like an email address.`);
}
// Longer than the clinic minimum of 8: this one account can read every
// tenant, so it should not be something anyone types from memory.
if (password.length < MIN_PASSWORD_LENGTH) {
  fail(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
}

await dbConnect();

const existing = await SuperAdmin.findOne({ email });

if (existing && !values['reset-password']) {
  fail(
    `"${email}" is already a superadmin. Re-run with --reset-password to set a new password.`
  );
}

const passwordHash = await hashPassword(password);

if (existing) {
  existing.passwordHash = passwordHash;
  await existing.save();
} else {
  await SuperAdmin.create({ email, passwordHash });
}

const base = process.env.PUBLIC_BASE_URL || 'http://localhost:3000';

console.log(`
  ✓ ${existing ? 'Password reset for' : 'Created superadmin'} ${email}

    Sign in       ${base}/superadmin/login

    Email         ${email}
    Password      ${password}
${
  generated
    ? '\n  This password is shown once and is not stored anywhere in plain text.'
    : ''
}
`);

await mongoose.connection.close();
