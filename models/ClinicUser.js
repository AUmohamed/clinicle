import mongoose from 'mongoose';

const ClinicUserSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['owner', 'staff'],
      default: 'staff',
    },
  },
  { timestamps: true }
);

export default mongoose.models.ClinicUser ||
  mongoose.model('ClinicUser', ClinicUserSchema);
