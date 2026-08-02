import { NextResponse } from 'next/server';

import { slugify, slugProblem, isSlugFree } from '@/lib/onboarding';
import { consume, clientIp } from '@/lib/rate-limit';

// The wizard calls this on every debounced keystroke of the clinic name, so
// the allowance is high; it exists only to stop the endpoint being used to
// enumerate which slugs are taken.
const LIMIT = { scope: 'onboard:slug', limit: 120, windowMs: 60 * 60_000 };

export async function GET(request) {
  const checks = await consume({ ...LIMIT, identifier: clientIp(request) });
  if (!checks.allowed) {
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(checks.retryAfter) } }
    );
  }

  const { searchParams } = new URL(request.url);
  const slug = slugify(searchParams.get('name') ?? '') || 'clinique';
  const problem = slugProblem(slug);

  if (problem) {
    return NextResponse.json({ slug, available: false, reason: problem });
  }

  return NextResponse.json(
    { slug, available: await isSlugFree(slug) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
