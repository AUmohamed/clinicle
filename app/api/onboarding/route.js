import { NextResponse } from 'next/server';

import { createClinicAccount } from '@/lib/onboarding';
import { consume, clientIp, phoneKey } from '@/lib/rate-limit';

const DAY = 24 * 60 * 60_000;

// Creating a tenant is the most expensive public write there is, so it is the
// tightest limit in the app. Loose-ish on IP because of carrier NAT, tight on
// the phone number, which a genuine clinic uses once.
const IP_LIMIT = { scope: 'onboard:ip', limit: 5, windowMs: DAY };
const PHONE_LIMIT = { scope: 'onboard:phone', limit: 2, windowMs: DAY };

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const byIp = await consume({ ...IP_LIMIT, identifier: clientIp(request) });
  const byPhone = await consume({
    ...PHONE_LIMIT,
    identifier: phoneKey(payload?.phone),
  });

  if (!byIp.allowed || !byPhone.allowed) {
    const retryAfter = Math.max(byIp.retryAfter, byPhone.retryAfter);
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
  }

  const result = await createClinicAccount(payload);

  if (!result.ok) {
    const status = result.reason === 'email_taken' ? 409 : 400;
    return NextResponse.json(
      { error: result.reason, errors: result.errors },
      { status }
    );
  }

  return NextResponse.json({ clinic: result.clinic }, { status: 201 });
}
