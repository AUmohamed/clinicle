import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';

import mongoose from 'mongoose';

import dbConnect from '../lib/mongodb.js';
import Clinic from '../models/Clinic.js';
import ClinicUser from '../models/ClinicUser.js';
import { hashPassword } from '../lib/auth.js';

// The public booking page lives at /[clinicSlug], so a clinic slug that
// collides with a real route would be permanently shadowed by it.
const RESERVED_SLUGS = new Set([
  'admin',
  'superadmin',
  'api',
  'login',
  'logout',
  'signup',
  'settings',
  'about',
  'pricing',
  'contact',
  'support',
  '_next',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
]);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Algerian working week: Sunday–Thursday full days, Saturday morning,
// closed Friday. Staff can change all of this in Settings afterwards.
const DEFAULT_HOURS = {
  sunday: { open: '08:00', close: '16:00' },
  monday: { open: '08:00', close: '16:00' },
  tuesday: { open: '08:00', close: '16:00' },
  wednesday: { open: '08:00', close: '16:00' },
  thursday: { open: '08:00', close: '16:00' },
  saturday: { open: '08:00', close: '12:00' },
};

// No 0/O or 1/l/I — this gets read off a screen and typed by clinic staff.
const PASSWORD_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function generatePassword() {
  const group = () =>
    Array.from(
      { length: 4 },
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
    npm run new-clinic -- --name "Cabinet Amrani" --slug amrani \\
                          --email contact@amrani.dz \\
                          [--city Oran] [--phone 0561278040] [--password ...]

  Creates a clinic, its owner login, and default Algerian opening hours.
`;

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    slug: { type: 'string' },
    email: { type: 'string' },
    city: { type: 'string', default: '' },
    phone: { type: 'string', default: '' },
    password: { type: 'string' },
    help: { type: 'boolean', default: false },
  },
  allowPositionals: false,
});

if (values.help || !values.name || !values.slug || !values.email) {
  console.log(USAGE);
  process.exit(values.help ? 0 : 1);
}

const name = values.name.trim();
const slug = values.slug.trim().toLowerCase();
const email = values.email.trim().toLowerCase();
const password = values.password || generatePassword();

if (!SLUG_PATTERN.test(slug)) {
  fail(
    `Slug "${slug}" is not URL-safe. Use lowercase letters, numbers and hyphens, e.g. "cabinet-amrani".`
  );
}
if (RESERVED_SLUGS.has(slug)) {
  fail(`Slug "${slug}" is reserved by an application route. Pick another.`);
}
if (!email.includes('@')) {
  fail(`"${email}" does not look like an email address.`);
}
if (password.length < 8) {
  fail('Password must be at least 8 characters.');
}

await dbConnect();

if (await Clinic.exists({ slug })) {
  fail(`A clinic already uses the slug "${slug}".`);
}
// ClinicUser.email is globally unique: login looks a user up by email before
// it knows which clinic they belong to.
if (await ClinicUser.exists({ email })) {
  fail(`"${email}" is already registered to a clinic.`);
}

const clinic = await Clinic.create({
  name,
  slug,
  city: values.city.trim(),
  phone: values.phone.trim(),
  services: [],
  hours: DEFAULT_HOURS,
});

await ClinicUser.create({
  clinicId: clinic._id,
  email,
  passwordHash: await hashPassword(password),
  role: 'owner',
});

const base = process.env.PUBLIC_BASE_URL || 'http://localhost:3000';

console.log(`
  ✓ Created ${clinic.name}

    Booking link   ${base}/${clinic.slug}
    Dashboard      ${base}/login

    Email          ${email}
    Password       ${password}

  Give these to the clinic and have them change the password in Settings.
  Add doctors before the booking link will offer any appointments.
`);

await mongoose.connection.close();
