import mongoose from 'mongoose';

// The platform owner, not a clinic account. Deliberately a separate
// collection from ClinicUser: nothing here carries a clinicId, and a token
// minted for one collection can never resolve to a document in the other.
const SuperAdminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

export default mongoose.models.SuperAdmin ||
  mongoose.model('SuperAdmin', SuperAdminSchema);
