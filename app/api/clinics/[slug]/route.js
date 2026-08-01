import { NextResponse } from 'next/server';

import { loadPublicClinic, bookableDates, freeSlotsFor } from '@/lib/booking';

export async function GET(request, { params }) {
  const { slug } = await params;
  const loaded = await loadPublicClinic(slug);

  if (!loaded) {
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
