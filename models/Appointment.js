import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    patientName: { type: String, required: true, trim: true },
    patientPhone: { type: String, required: true, trim: true },
    startTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ['booked', 'cancelled', 'completed'],
      default: 'booked',
    },
    source: {
      type: String,
      enum: ['web', 'whatsapp'],
      default: 'web',
    },
  },
  { timestamps: true }
);

AppointmentSchema.index(
  { doctorId: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);

AppointmentSchema.index({ clinicId: 1, startTime: 1 });

export default mongoose.models.Appointment ||
  mongoose.model('Appointment', AppointmentSchema);
