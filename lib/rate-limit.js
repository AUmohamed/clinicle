import dbConnect from './mongodb.js';
import RateLimit from '../models/RateLimit.js';

/**
 * Fixed-window counter kept in MongoDB rather than in process memory.
 * Serverless instances are short-lived and there are several of them, so an
 * in-memory counter would reset on every cold start and each instance would
 * enforce its own separate limit.
 */
function windowFor(scope, identifier, windowMs) {
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  return {
    key: `${scope}:${identifier}:${windowStart}`,
    expiresAt: new Date(windowStart + windowMs),
  };
}

function retryAfterFor(expiresAt) {
  return Math.max(1, Math.ceil((expiresAt.getTime() - Date.now()) / 1000));
}

export async function consume({ scope, identifier, limit, windowMs }) {
  // No identifier means we cannot attribute the request; allow it rather than
  // block everyone behind a missing header.
  if (!identifier) return { allowed: true, remaining: limit, retryAfter: 0 };

  await dbConnect();
  const { key, expiresAt } = windowFor(scope, identifier, windowMs);

  // $inc inside an upsert is atomic, so concurrent requests cannot both read
  // the same count and each decide they are under the limit.
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, returnDocument: 'after' }
  );

  return {
    allowed: doc.count <= limit,
    remaining: Math.max(0, limit - doc.count),
    retryAfter: retryAfterFor(expiresAt),
  };
}

/**
 * Reads the counter without incrementing it. Login uses this so that only
 * failed attempts count against the limit — signing in correctly six times in
 * an afternoon should never lock anyone out.
 */
export async function peek({ scope, identifier, limit, windowMs }) {
  if (!identifier) return { allowed: true, retryAfter: 0 };

  await dbConnect();
  const { key, expiresAt } = windowFor(scope, identifier, windowMs);
  const doc = await RateLimit.findOne({ key }).lean();

  return {
    allowed: (doc?.count ?? 0) < limit,
    retryAfter: retryAfterFor(expiresAt),
  };
}

/** Clears a counter — used to wipe failures once a login finally succeeds. */
export async function reset({ scope, identifier, windowMs }) {
  if (!identifier) return;
  await dbConnect();
  const { key } = windowFor(scope, identifier, windowMs);
  await RateLimit.deleteOne({ key });
}

/** Works with a Request or with the Headers from next/headers. */
export function ipFromHeaders(headerList) {
  const forwarded = headerList.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return headerList.get('x-real-ip') || null;
}

export function clientIp(request) {
  return ipFromHeaders(request.headers);
}

export function phoneKey(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  return digits.length >= 8 ? digits : null;
}
