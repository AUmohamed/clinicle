import { NextResponse } from 'next/server';

import { getSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import {
  RANGES,
  FORMATS,
  getAppointmentsForExport,
  toTable,
  buildCsv,
  buildXlsx,
  exportFilename,
} from '@/lib/export';

// exceljs is a Node library — it cannot run on the Edge runtime, and neither
// can the jsonwebtoken call behind getSession().
export const runtime = 'nodejs';

// Deliberately not rate limited. Every limiter in lib/rate-limit.js guards an
// anonymous surface (booking, slug lookup, onboarding, login); no
// authenticated dashboard route is limited, because reaching one already
// costs an attacker a valid staff session and only exposes their own clinic.
// This route matches that.

const CONTENT_TYPES = {
  csv: 'text/csv; charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export async function GET(request) {
  // The same session path the dashboard uses. requireSession() would redirect
  // to /login, which is right for a page and wrong for a download — a 401
  // lets the caller see what happened instead of receiving an HTML page with
  // a spreadsheet's filename.
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'unauthorised' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') ?? 'csv';
  const range = searchParams.get('range') ?? 'today';

  if (!FORMATS.includes(format) || !RANGES.includes(range)) {
    return NextResponse.json({ error: 'invalid_parameters' }, { status: 400 });
  }

  const locale = await getLocale();
  const t = getDictionary(locale);

  // session.clinicId, never a clinic id from the query string.
  const rows = await getAppointmentsForExport(session.clinicId, range);
  const table = toTable(rows, t.export, t.status);

  const filename = exportFilename(range, format);
  const body =
    format === 'csv' ? buildCsv(table) : await buildXlsx(table, t.export.sheet);

  return new NextResponse(body, {
    headers: {
      'Content-Type': CONTENT_TYPES[format],
      // The filename is built from a validated range and a generated date, so
      // it can carry no user input and needs no sanitising.
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
