import { NextResponse } from 'next/server';

import { loadPublicClinic, bookableDates, freeSlotsFor } from '@/lib/booking';
import { consume, clientIp } from '@/lib/rate-limit';

const HOUR = 60 * 60_000;

// Generous: the booking page calls this again on every doctor and day the
// patient tries, and Algerian carrier NAT puts many patients on one address.
// It is set to stop a fast scraper, not to ration real use.
const READ_LIMIT = { scope: 'clinic:read', limit: 300, windowMs: HOUR };

// Tight, because a miss is the signal of someone guessing slugs to enumerate
// which clinics exist. A real patient follows a link and never generates one.
const MISS_LIMIT = { scope: 'clinic:miss', limit: 20, windowMs: HOUR };

function tooMany(retryAfter) {
  return NextResponse.json(
    { error: 'rate_limited' },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  );
}

export async function GET(request, { params }) {
  const { slug } = await params;
  const ip = clientIp(request);

  const reads = await consume({ ...READ_LIMIT, identifier: ip });
  if (!reads.allowed) return tooMany(reads.retryAfter);

  const loaded = await loadPublicClinic(slug);

  if (!loaded) {
    const misses = await consume({ ...MISS_LIMIT, identifier: ip });
    if (!misses.allowed) return tooMany(misses.retryAfter);
    return NextResponse.json({ error: 'clinic_not_found' }, { status: 404 });
  }

  const { clinic, doctors } = loaded;
  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get('doctorId');
  const date = searchParams.get('date');

  const body = {
    clinic: {
      name: clinic.name,
      slug: clinic.slug,
      city: clinic.city ?? '',
      phone: clinic.phone ?? '',
      services: clinic.services ?? [],
    },
    doctors,
    dates: bookableDates(clinic),
  };

  // Slots are only computed when a specific doctor and day are asked for,
  // so the default response stays cheap.
  if (doctorId && date) {
    const doctor = doctors.find((d) => d.id === doctorId);
    if (!doctor) {
      return NextResponse.json({ error: 'doctor_not_found' }, { status: 404 });
    }
    body.slots = await freeSlotsFor(clinic, doctor, date);
  }

  return NextResponse.json(body, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
