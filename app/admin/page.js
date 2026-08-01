import Link from 'next/link';

import { requireSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { getOverview } from '@/lib/queries';
import { formatTime, formatDateLabel } from '@/lib/time';
import { SourceChip, Meter } from '@/components/admin/chips';

export default async function OverviewPage() {
  const [{ clinic, clinicId }, locale] = await Promise.all([
    requireSession(),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  const data = await getOverview(clinic, clinicId);

  const sourceTotal = data.bySource.web + data.bySource.whatsapp;

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <section className="card flex flex-col p-5">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="text-[15px] font-semibold">{t.schedule.title}</h2>
          <time className="text-[11.5px] text-faint" dateTime={data.date}>
            {formatDateLabel(data.date, locale)}
          </time>
        </div>

        {data.upcoming.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-[13px] text-muted">
              {data.open ? t.schedule.empty : t.schedule.emptyClosed}
            </p>
            <Link
              href="/admin/appointments"
              className="rounded-[var(--radius-chip)] border border-line px-3 py-2 text-[12px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
            >
              {t.schedule.viewAll}
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col">
            {data.upcoming.map((appointment) => (
              <li
                key={appointment.id}
                className="flex items-center gap-3.5 border-b border-line-soft py-3 last:border-b-0"
              >
                <time
                  dateTime={appointment.startTime}
                  className="w-12 shrink-0 text-[13px] font-semibold"
                >
                  {formatTime(new Date(appointment.startTime))}
                </time>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12.5px] font-medium">
                    {appointment.patientName}
                  </div>
                  <div className="truncate text-[11px] text-faint">
                    {appointment.doctorName}
                  </div>
                </div>
                <SourceChip
                  source={appointment.source}
                  label={t.source[appointment.source]}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-col gap-4">
        <section className="card p-5">
          <h2 className="text-[15px] font-semibold">{t.metric.utilisation}</h2>
          <p className="mt-1 text-[11.5px] text-faint">
            {t.metric.utilisationSub(data.booked, data.totalSlots)}
          </p>
          <div className="mt-4">
            <Meter value={data.booked} total={data.totalSlots} />
          </div>
          <dl className="mt-4 flex gap-6 border-t border-line-soft pt-4">
            <div>
              <dt className="text-[11px] text-faint">{t.metric.today}</dt>
              <dd data-numeric className="mt-0.5 text-[22px] font-semibold leading-none">
                {data.booked}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-faint">{t.day.today}</dt>
              <dd className="mt-0.5 text-[12.5px] text-muted">
                {t.metric.todaySub(data.remaining)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card p-5">
          <h2 className="text-[15px] font-semibold">{t.metric.sourceSub}</h2>
          <ul className="mt-4 flex flex-col gap-3.5">
            {['whatsapp', 'web'].map((source) => (
              <li key={source}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[12px] text-muted">
                    {t.metric[source === 'web' ? 'web' : 'whatsapp']}
                  </span>
                  <span data-numeric className="text-[13px] font-semibold">
                    {data.bySource[source]}
                  </span>
                </div>
                <div className="mt-2">
                  <Meter
                    value={data.bySource[source]}
                    total={sourceTotal}
                    tone={source === 'whatsapp' ? 'lift' : 'brand'}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[15px] font-semibold">{t.metric.doctors}</h2>
            <span data-numeric className="text-[20px] font-semibold">
              {data.doctorCount}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] text-faint">
            {t.metric.doctorsSub(data.openDoctorCount)}
          </p>
        </section>
      </div>
    </div>
  );
}
