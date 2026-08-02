import dbConnect from './mongodb.js';
import Clinic from '../models/Clinic.js';
import Doctor from '../models/Doctor.js';
import ClinicUser from '../models/ClinicUser.js';
import { hashPassword } from './auth.js';
import { WILAYAS, CLINIC_TYPES } from './wilayas.js';
import { WEEKDAY_KEYS } from './time.js';

export const MIN_PASSWORD_LENGTH = 8;
export const SLOT_DURATIONS = [15, 30, 45, 60];

// The booking page is a root-level dynamic route, so a clinic slug that
// collides with a real route would be permanently shadowed by it.
const RESERVED_SLUGS = new Set([
  'admin',
  'superadmin',
  'api',
  'login',
  'logout',
  'signup',
  'get-started',
  'settings',
  'about',
  'pricing',
  'contact',
  'support',
  'help',
  'terms',
  'privacy',
  '_next',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
]);

/** "Cabinet Dentaire El Amel" -> "cabinet-dentaire-el-amel" */
export function slugify(name) {
  return String(name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents: é -> e
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function slugProblem(slug) {
  if (!slug) return 'slug_empty';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return 'slug_invalid';
  if (RESERVED_SLUGS.has(slug)) return 'slug_reserved';
  return null;
}

export async function isSlugFree(slug) {
  await dbConnect();
  return !(await Clinic.exists({ slug }));
}

/** Adds -2, -3 … until free, so two "Cabinet Amel" signups both work. */
export async function uniqueSlug(base) {
  let candidate = base;
  let n = 1;
  while (slugProblem(candidate) || !(await isSlugFree(candidate))) {
    n += 1;
    candidate = `${base}-${n}`;
    if (n > 50) return null;
  }
  return candidate;
}

function cleanHours(raw) {
  const hours = {};
  for (const day of WEEKDAY_KEYS) {
    const entry = raw?.[day];
    if (!entry?.open || !entry?.close) continue;
    if (!/^\d{2}:\d{2}$/.test(entry.open) || !/^\d{2}:\d{2}$/.test(entry.close)) {
      continue;
    }
    if (entry.open >= entry.close) continue;
    hours[day] = { open: entry.open, close: entry.close };
  }
  return hours;
}

/**
 * Validates the whole payload server-side. The wizard validates as you type,
 * but none of that is trustworthy — this is the only check that counts.
 */
export function validateOnboarding(payload) {
  const errors = {};

  const email = String(payload?.email ?? '')
    .trim()
    .toLowerCase();
  const password = String(payload?.password ?? '');
  const clinicName = String(payload?.clinicName ?? '').trim();
  const city = String(payload?.city ?? '').trim();
  const phone = String(payload?.phone ?? '').trim();
  const type = String(payload?.type ?? '');

  if (!email || !email.includes('@')) errors.email = 'invalid';
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = 'tooShort';
  if (!clinicName) errors.clinicName = 'required';
  if (!CLINIC_TYPES.includes(type)) errors.type = 'required';
  if (!WILAYAS.includes(city)) errors.city = 'required';
  if (phone.replace(/\D/g, '').length < 8) errors.phone = 'invalid';

  const clinicHours = cleanHours(payload?.hours);
  if (Object.keys(clinicHours).length === 0) errors.hours = 'required';

  const doctors = Array.isArray(payload?.doctors) ? payload.doctors : [];
  if (doctors.length === 0) errors.doctors = 'required';

  const cleanDoctors = doctors.map((doctor) => {
    const name = String(doctor?.name ?? '').trim();
    const slot = Number(doctor?.slotDurationMinutes);
    const custom = cleanHours(doctor?.hours);

    return {
      name,
      specialty: String(doctor?.specialty ?? '').trim(),
      slotDurationMinutes: SLOT_DURATIONS.includes(slot) ? slot : 30,
      // An empty map means "same as clinic", which is what the toggle sends.
      hours: doctor?.useClinicHours === false ? custom : undefined,
      valid: name.length > 0,
    };
  });

  if (cleanDoctors.some((d) => !d.valid)) errors.doctors = 'nameRequired';

  return {
    errors,
    ok: Object.keys(errors).length === 0,
    value: {
      email,
      password,
      clinicName,
      city,
      phone,
      type,
      hours: clinicHours,
      doctors: cleanDoctors.map(({ valid, ...rest }) => rest),
    },
  };
}

export async function createClinicAccount(payload) {
  const { ok, errors, value } = validateOnboarding(payload);
  if (!ok) return { ok: false, reason: 'validation', errors };

  await dbConnect();

  // Email is globally unique: login finds a user before it knows their clinic.
  if (await ClinicUser.exists({ email: value.email })) {
    return { ok: false, reason: 'email_taken' };
  }

  // An Arabic-only name transliterates to nothing, so fall back to a generic
  // base and let uniqueSlug number it: clinique, clinique-2, clinique-3…
  const slug = await uniqueSlug(slugify(value.clinicName) || 'clinique');
  if (!slug) return { ok: false, reason: 'slug_unavailable' };

  const clinic = await Clinic.create({
    name: value.clinicName,
    slug,
    city: value.city,
    phone: value.phone,
    type: value.type,
    services: [],
    hours: value.hours,
  });

  try {
    await Doctor.insertMany(
      value.doctors.map((doctor) => ({ ...doctor, clinicId: clinic._id }))
    );

    await ClinicUser.create({
      clinicId: clinic._id,
      email: value.email,
      passwordHash: await hashPassword(value.password),
      role: 'owner',
    });
  } catch (err) {
    // No transactions on a shared M0 tier, so a half-built clinic is cleaned
    // up by hand rather than left orphaned with a slug nobody can reuse.
    await Doctor.deleteMany({ clinicId: clinic._id });
    await ClinicUser.deleteMany({ clinicId: clinic._id });
    await clinic.deleteOne();
    throw err;
  }

  return {
    ok: true,
    clinic: { id: String(clinic._id), name: clinic.name, slug: clinic.slug },
  };
}
