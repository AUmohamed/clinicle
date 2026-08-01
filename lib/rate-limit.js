import dbConnect from './mongodb.js';
import RateLimit from '../models/RateLimit.js';

/**
 * Fixed-window counter kept in MongoDB rather than in process memory.
 * Serverless instances are short-lived and there are several of them, so an
 * in-memory counter would reset on every cold start and each instance would
 * enforce its own separate limit.
 */
export async function consume({ scope, identifier, limit, windowMs }) {
  // No identifier means we cannot attribute the request; allow it rather than
  // block everyone behind a missing header.
  if (!identifier) return { allowed: true, remaining: limit, retryAfter: 0 };

  await dbConnect();

  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const expiresAt = new Date(windowStart + windowMs);

  // $inc inside an upsert is atomic, so concurrent requests cannot both read
  // the same count and each decide they are under the limit.
  const doc = await RateLimit.findOneAndUpdate(
    { key: `${scope}:${identifier}:${windowStart}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, new: true }
  );

  return {
    allowed: doc.count <= limit,
    remaining: Math.max(0, limit - doc.count),
    retryAfter: Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / 1000)),
  };
}

export function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || null;
}

export function phoneKey(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  return digits.length >= 8 ? digits : null;
}
