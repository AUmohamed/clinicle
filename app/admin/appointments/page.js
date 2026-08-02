import { requireSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { getDay } from '@/lib/queries';
import {
  todayInClinic,
  addDays,
  weekdayOf,
  formatDateLabel,
} from '@/lib/time';
import DayGrid from '@/components/admin/DayGrid';

export default async function AppointmentsPage({ searchParams }) {
  const params = await searchParams;
  const [{ clinic, clinicId }, locale] = await Promise.all([
    requireSession(),
    getLocale(),
  ]);
  const t = getDictionary(locale);

  const today = todayInClinic();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params?.date || '')
    ? params.date
    : today;

  const day = await getDay(clinic, clinicId, date);

  return (
    <DayGrid
      day={day}
      isToday={date === today}
      previousDate={addDays(date, -1)}
      nextDate={addDays(date, 1)}
      todayDate={today}
      dateLabel={formatDateLabel(date, locale)}
      closedBody={t.day.closedBody(t.weekday[weekdayOf(date)])}
      labels={{
        day: {
          previous: t.day.previous,
          next: t.day.next,
          today: t.day.today,
          closed: t.day.closed,
          free: t.day.free,
          noDoctors: t.day.noDoctors,
        },
        status: t.status,
        source: t.source,
        detail: t.detail,
        toast: t.toast,
        // Hand-picked plain strings: t.export.columns holds the server-side
        // spreadsheet headers, which the client has no use for.
        export: {
          label: t.export.label,
          rangeLabel: t.export.rangeLabel,
          today: t.export.today,
          week: t.export.week,
          month: t.export.month,
          csv: t.export.csv,
          xlsx: t.export.xlsx,
        },
      }}
    />
  );
}
