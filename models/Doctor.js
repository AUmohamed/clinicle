import mongoose from 'mongoose';

const HoursSchema = new mongoose.Schema(
  {
    open: { type: String, required: true },
    close: { type: String, required: true },
  },
  { _id: false }
);

const DoctorSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    specialty: { type: String, trim: true },
    slotDurationMinutes: { type: Number, default: 30, min: 5 },
    // Empty means "same as clinic". When a doctor has their own hours, those
    // govern completely: a weekday missing from this map is a day off for
    // them even if the clinic is open.
    hours: { type: Map, of: HoursSchema, default: undefined },
  },
  { timestamps: true }
);

export default mongoose.models.Doctor || mongoose.model('Doctor', DoctorSchema);
