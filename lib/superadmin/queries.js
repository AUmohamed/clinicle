import mongoose from 'mongoose';

import dbConnect from '../mongodb.js';
import Clinic from '../../models/Clinic.js';
import Doctor from '../../models/Doctor.js';
import ClinicUser from '../../models/ClinicUser.js';
import Payment from '../../models/Payment.js';
import { plainHours, hasHours } from '../hours.js';
import {
  DEFAULT_MONTHLY_RATE,
  effectiveStatus,
  subscriptionDeadline,
  daysAgoDate,
} from '../billing.js';

/**
 * ─────────────────────────────────────────────────────────────────────────
 * The only cross-tenant reads in the codebase.
 *
 * Every other query in the app filters by clinicId and must keep doing so —
 * see the "no cross-clinic view" invariant in CLAUDE.md. These functions are
 * the deliberate exception, which is why they live in their own directory
 * behind their own session type and are imported by /superadmin routes only.
 * Nothing in app/admin, app/[clinicSlug], app/api or bot/ may import this
 * file.
 * ─────────────────────────────────────────────────────────────────────────
 */

function serialiseClinicRow(clinic, doctorCount, now) {
  const status = effectiveStatus(clinic, now);
  const deadline = subscriptionDeadline(clinic);

  return {
    id: String(clinic._id),
    name: clinic.name,
    slug: clinic.slug,
    city: clinic.city ?? '',
    type: clinic.type ?? 'generalist',
    phone: clinic.phone ?? '',
    doctorCount,
    createdAt: clinic.createdAt?.toISOString() ?? null,
    // What is stored, and what it actually means today. They differ once a
    // trial lapses, and the table shows the derived one.
    storedStatus: clinic.subscriptionStatus ?? 'trialing',
    status,
    trialEndsAt: clinic.trialEndsAt?.toISOString() ?? null,
    currentPeriodEnd: clinic.currentPeriodEnd?.toISOString() ?? null,
    deadline: deadline?.toISOString() ?? null,
    monthlyRate: clinic.monthlyRate ?? DEFAULT_MONTHLY_RATE,
  };
}

/** One aggregate for every clinic's doctor count, rather than N queries. */
async function doctorCounts() {
  const rows = await Doctor.aggregate([
    { $group: { _id: '$clinicId', count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
}

/**
 * Totals cover every clinic; the table is what survives the filters. They are
 * computed from the same array so the tiles never disagree with the rows
 * below them.
 */
export async function getPlatformOverview({ status = 'all', within = 'all' } = {}) {
  await dbConnect();

  const now = new Date();
  const [clinics, counts] = await Promise.all([
    Clinic.find({}).sort({ createdAt: -1 }).lean(),
    doctorCounts(),
  ]);

  const rows = clinics.map((clinic) =>
    serialiseClinicRow(clinic, counts.get(String(clinic._id)) ?? 0, now)
  );

  const totals = {
    all: rows.length,
    trialing: rows.filter((row) => row.status === 'trialing').length,
    active: rows.filter((row) => row.status === 'active').length,
    expired: rows.filter((row) => row.status === 'expired').length,
  };

  // Only clinics actually paying today count towards MRR — a trial is not
  // revenue, and an expired subscription has stopped being revenue.
  const mrr = rows
    .filter((row) => row.status === 'active')
    .reduce((sum, row) => sum + row.monthlyRate, 0);

  const signups = {
    last7: rows.filter(
      (row) => row.createdAt && new Date(row.createdAt) >= daysAgoDate(7, now)
    ).length,
    last30: rows.filter(
      (row) => row.createdAt && new Date(row.createdAt) >= daysAgoDate(30, now)
    ).length,
  };

  // Filtering happens after effectiveStatus, so "expired" catches lapsed
  // trials that were never written back to the database.
  let visible = rows;
  if (status !== 'all') visible = visible.filter((row) => row.status === status);
  if (within !== 'all') {
    const cutoff = daysAgoDate(Number(within), now);
    visible = visible.filter(
      (row) => row.createdAt && new Date(row.createdAt) >= cutoff
    );
  }

  return { rows: visible, totals, mrr, signups };
}

/** Null rather than a throw for a malformed or unknown id — the page 404s. */
export async function getClinicDetail(id) {
  if (!mongoose.isValidObjectId(id)) return null;

  await dbConnect();

  const clinic = await Clinic.findById(id).lean();
  if (!clinic) return null;

  const [doctors, users, payments, counts] = await Promise.all([
    Doctor.find({ clinicId: clinic._id }).sort({ name: 1 }).lean(),
    ClinicUser.find({ clinicId: clinic._id }).sort({ createdAt: 1 }).lean(),
    Payment.find({ clinicId: clinic._id }).sort({ createdAt: -1 }).lean(),
    doctorCounts(),
  ]);

  return {
    clinic: {
      ...serialiseClinicRow(clinic, counts.get(String(clinic._id)) ?? 0, new Date()),
      services: [...(clinic.services ?? [])],
      // Maps cannot cross into a client component, and these are rendered
      // through one on the detail page.
      hours: plainHours(clinic.hours),
    },
    doctors: doctors.map((doctor) => ({
      id: String(doctor._id),
      name: doctor.name,
      specialty: doctor.specialty || '',
      slotDurationMinutes: doctor.slotDurationMinutes ?? 30,
      hours: plainHours(doctor.hours),
      // An empty map means "same as the clinic"; a non-empty one overrides it
      // completely, days omitted included. Asked through hasHours() because
      // the raw field is a Map here and a plain object elsewhere.
      usesClinicHours: !hasHours(doctor.hours),
    })),
    users: users.map((user) => ({
      id: String(user._id),
      email: user.email,
      role: user.role,
      createdAt: user.createdAt?.toISOString() ?? null,
    })),
    payments: payments.map((payment) => ({
      id: String(payment._id),
      amount: payment.amount,
      currency: payment.currency ?? 'dzd',
      method: payment.method,
      status: payment.status,
      note: payment.note || '',
      paidAt: payment.paidAt?.toISOString() ?? null,
      createdAt: payment.createdAt?.toISOString() ?? null,
    })),
  };
}
