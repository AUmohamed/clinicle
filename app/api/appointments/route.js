import { NextResponse } from 'next/server';

import { createBooking } from '@/lib/booking';

const STATUS_BY_REASON = {
  taken: 409,
  invalid_slot: 409,
  clinic_not_found: 404,
  doctor_not_found: 404,
  missing_details: 400,
  missing_slot: 400,
};

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const result = await createBooking(payload);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.reason },
      { status: STATUS_BY_REASON[result.reason] ?? 400 }
    );
  }

  return NextResponse.json({ appointment: result.appointment }, { status: 201 });
}
