import { NextResponse } from 'next/server';

import { createBooking } from '@/lib/booking';
import { consume, clientIp, phoneKey } from '@/lib/rate-limit';

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

// Algerian mobile carriers use carrier-grade NAT heavily, so a great many
// legitimate patients can share one address. The IP limit is therefore loose
// and only there to stop a script; the phone limit is the precise one.
const IP_LIMIT = { limit: 20, windowMs: HOUR };
const PHONE_LIMIT = { limit: 5, windowMs: DAY };

const STATUS_BY_REASON = {
  taken: 409,
  invalid_slot: 409,
  clinic_not_found: 404,
  doctor_not_found: 404,
  missing_details: 400,
  missing_slot: 400,
};

function tooMany(retryAfter) {
  return NextResponse.json(
    { error: 'rate_limited' },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  );
}

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const byIp = await consume({
    scope: 'book:ip',
    identifier: clientIp(request),
    ...IP_LIMIT,
  });
  if (!byIp.allowed) return tooMany(byIp.retryAfter);

  const byPhone = await consume({
    scope: 'book:phone',
    identifier: phoneKey(payload?.patientPhone),
    ...PHONE_LIMIT,
  });
  if (!byPhone.allowed) return tooMany(byPhone.retryAfter);

  const result = await createBooking(payload);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.reason },
      { status: STATUS_BY_REASON[result.reason] ?? 400 }
    );
  }

  return NextResponse.json({ appointment: result.appointment }, { status: 201 });
}
