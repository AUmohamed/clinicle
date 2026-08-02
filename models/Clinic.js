import mongoose from 'mongoose';

import {
  DEFAULT_MONTHLY_RATE,
  SUBSCRIPTION_STATUSES,
  trialEndFrom,
} from '../lib/billing.js';

const HoursSchema = new mongoose.Schema(
  {
    open: { type: String, required: true },
    close: { type: String, required: true },
  },
  { _id: false }
);

const ClinicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    city: { type: String, trim: true },
    phone: { type: String, trim: true },
    type: {
      type: String,
      enum: ['dentist', 'generalist', 'specialist', 'other'],
      default: 'generalist',
    },
    services: [{ type: String, trim: true }],
    hours: {
      type: Map,
      of: HoursSchema,
      default: () => new Map(),
    },

    // Billing. Defaults live here rather than in each creation path, so the
    // wizard, the new-clinic script and the seed all start a trial without
    // knowing anything about subscriptions. Read these through
    // lib/billing.js — a stored 'trialing' whose trialEndsAt has passed is
    // really expired, and only effectiveStatus() knows that.
    subscriptionStatus: {
      type: String,
      enum: SUBSCRIPTION_STATUSES,
      default: 'trialing',
      index: true,
    },
    trialEndsAt: { type: Date, default: () => trialEndFrom() },
    currentPeriodEnd: { type: Date },
    monthlyRate: { type: Number, default: DEFAULT_MONTHLY_RATE },
  },
  { timestamps: true }
);

export default mongoose.models.Clinic || mongoose.model('Clinic', ClinicSchema);
