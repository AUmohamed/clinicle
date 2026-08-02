import mongoose from 'mongoose';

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
  },
  { timestamps: true }
);

export default mongoose.models.Clinic || mongoose.model('Clinic', ClinicSchema);
