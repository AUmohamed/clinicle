'use server';

import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';

import dbConnect from '../mongodb.js';
import Clinic from '../../models/Clinic.js';
import Payment from '../../models/Payment.js';
import { toUtc } from '../availability.js';
import { periodEndFrom } from '../billing.js';
import { requireSuperAdmin } from './session.js';

/**
 * Manual subscription controls, for clinics that pay by bank transfer or in
 * cash before Chargily exists. Every one of these re-checks the session
 * itself — a server action is a public endpoint, and the layout guard that
 * rendered the form does not protect the POST that follows it.
 */

function refresh(clinicId) {
  revalidatePath('/superadmin/dashboard');
  revalidatePath(`/superadmin/clinics/${clinicId}`);
}

/**
 * Sets a new trial end date and puts the clinic back into 'trialing' — an
 * expired clinic being given more time is the whole reason this exists.
 * The date lands at 23:59 Algiers via toUtc(), so a trial ending "12 May"
 * covers all of the 12th for the clinic rather than expiring at midnight.
 */
export async function extendTrial(previousState, formData) {
  await requireSuperAdmin();

  const clinicId = String(formData.get('clinicId') || '');
  const date = String(formData.get('trialEndsAt') || '');

  if (!mongoose.isValidObjectId(clinicId)) return { error: 'notFound' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'invalidDate' };

  const trialEndsAt = toUtc(date, '23:59');
  if (Number.isNaN(trialEndsAt.getTime())) return { error: 'invalidDate' };
  if (trialEndsAt.getTime() <= Date.now()) return { error: 'pastDate' };

  await dbConnect();
  const clinic = await Clinic.findByIdAndUpdate(
    clinicId,
    { subscriptionStatus: 'trialing', trialEndsAt },
    { new: true }
  );
  if (!clinic) return { error: 'notFound' };

  refresh(clinicId);
  return { ok: 'trialExtended' };
}

/**
 * Records money that arrived outside the product and activates the clinic.
 *
 * The Payment row is what a Chargily webhook will write later, minus the
 * provider fields — which is why the ledger is a collection rather than a
 * couple of columns on Clinic. The period runs 30 days from now rather than
 * from any existing currentPeriodEnd: a clinic paying late is paying for the
 * next 30 days, not backdating the gap it already spent expired.
 */
export async function markAsPaid(previousState, formData) {
  await requireSuperAdmin();

  const clinicId = String(formData.get('clinicId') || '');
  const amount = Number(formData.get('amount'));
  const note = String(formData.get('note') || '').trim();

  if (!mongoose.isValidObjectId(clinicId)) return { error: 'notFound' };
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'invalidAmount' };

  await dbConnect();

  const clinic = await Clinic.findById(clinicId);
  if (!clinic) return { error: 'notFound' };

  const now = new Date();

  await Payment.create({
    clinicId: clinic._id,
    amount,
    currency: 'dzd',
    method: 'manual',
    status: 'paid',
    note,
    paidAt: now,
  });

  clinic.subscriptionStatus = 'active';
  clinic.currentPeriodEnd = periodEndFrom(now);
  await clinic.save();

  refresh(clinicId);
  return { ok: 'markedPaid' };
}
