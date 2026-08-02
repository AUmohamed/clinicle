import mongoose from 'mongoose';

// A clinic asking to be set up. Deliberately not a Clinic: creating tenants
// from a public form would let anyone squat a slug, so these are reviewed and
// turned into real clinics with `npm run new-clinic`.
const ClinicRequestSchema = new mongoose.Schema(
  {
    clinicName: { type: String, required: true, trim: true },
    city: { type: String, trim: true },
    contactName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    status: {
      type: String,
      enum: ['new', 'contacted', 'onboarded', 'declined'],
      default: 'new',
    },
  },
  { timestamps: true }
);

ClinicRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.ClinicRequest ||
  mongoose.model('ClinicRequest', ClinicRequestSchema);
