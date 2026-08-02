import mongoose from 'mongoose';

// Written by hand today from the clinic detail page; the shape is the one a
// Chargily webhook will need later, so wiring that up adds a method value and
// a route, not a migration. `method` and `status` are the two fields that
// differ between the two paths — everything else is identical.
const PaymentSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'dzd' },
    method: { type: String, enum: ['manual', 'chargily'], default: 'manual' },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    // Free text for the manual path: "bank transfer, ref 4471", "cash".
    note: { type: String, trim: true },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

// The clinic detail page lists one clinic's payments newest first.
PaymentSchema.index({ clinicId: 1, createdAt: -1 });

export default mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
