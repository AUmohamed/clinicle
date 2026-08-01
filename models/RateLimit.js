import mongoose from 'mongoose';

const RateLimitSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  // TTL index: Mongo removes the document once the window closes, so this
  // collection never needs manual cleanup.
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.models.RateLimit ||
  mongoose.model('RateLimit', RateLimitSchema);
