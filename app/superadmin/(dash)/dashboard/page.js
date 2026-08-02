import Link from 'next/link';

import { getPlatformOverview } from '@/lib/superadmin/queries';
import { formatDate, formatDzd, relativeDays } from '@/lib/billing';
import { StatusChip, Stat, Empty } from '@/components/superadmin/ui';

export const metadata = { title: 'Dashboard — Cliniclé Platform' };

// Every clinic's subscription is derived from the current time, so this page
// can never be cached — a trial that lapses at midnight has to read as
// expired the next morning without a redeploy.
export const dynamic = 'force-dynamic';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'trialing', label: 'Trialing' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
];

const WITHIN_FILTERS = [
  { value: 'all', label: 'Any time' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
];

const TYPE_LABELS = {
  dentist: 'Dentist',
  generalist: 'Generalist',
  specialist: 'Specialist',
  other: 'Other',
};

function FilterRow({ label, options, active, param, current }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] uppercase tracking-[0.04em] text-faint">
        {label}
      </span>
      {options.map((option) => {
        // Preserve the other filter when switching this one.
        const params = new URLSearchParams(current);
        if (option.value === 'all') params.delete(param);
        else params.set(param, option.value);
        const query = params.toString();
        const selected = active === option.value;

        return (
          <Link
            key={option.value}
            href={`/superadmin/dashboard${query ? `?${query}` : ''}`}
            aria-current={selected ? 'true' : undefined}
            className={`rounded-[var(--radius-chip)] border px-2.5 py-1 text-[12px] transition-colors duration-150 ${
              selected
                ? 'border-brand bg-brand-tint font-medium text-brand-strong'
                : 'border-line bg-surface text-muted hover:border-brand hover:text-brand'
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}

export default async function PlatformDashboard({ searchParams }) {
  const params = await searchParams;

  const status = STATUS_FILTERS.some((f) => f.value === params?.status)
    ? params.status
    : 'all';
  const within = WITHIN_FILTERS.some((f) => f.value === params?.within)
    ? params.within
    : 'all';

  const { rows, totals, mrr, signups } = await getPlatformOverview({
    status,
    within,
  });

  const current = {};
  if (status !== 'all') current.status = status;
  if (within !== 'all') current.within = within;

  return (
    <div className="flex flex-col gap-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Clinics" value={totals.all} sub={`${signups.last30} in 30 days`} />
        <Stat label="Trialing" value={totals.trialing} />
        <Stat label="Active" value={totals.active} />
        <Stat label="Expired" value={totals.expired} />
        <Stat
          label="MRR estimate"
          value={mrr}
          money
          sub={`${totals.active} active × rate`}
        />
      </section>

      <section className="card flex flex-col p-5">
        <div className="mb-4 flex flex-col gap-3 border-b border-line-soft pb-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[15px] font-semibold">Clinics</h2>
            <span data-numeric className="text-[11.5px] text-faint">
              {rows.length} shown · newest first
            </span>
          </div>
          <FilterRow
            label="Status"
            param="status"
            options={STATUS_FILTERS}
            active={status}
            current={current}
          />
          <FilterRow
            label="Signed up"
            param="within"
            options={WITHIN_FILTERS}
            active={within}
            current={current}
          />
        </div>

        {rows.length === 0 ? (
          <Empty>
            {totals.all === 0
              ? 'No clinics yet. The first signup through /get-started will appear here.'
              : 'No clinics match these filters.'}
          </Empty>
        ) : (
          // Narrow screens scroll the table rather than the page.
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[820px] border-collapse">
              <thead>
                <tr className="border-b border-line">
                  {[
                    'Clinic',
                    'City',
                    'Type',
                    'Doctors',
                    'Signed up',
                    'Status',
                    'Renews / ends',
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="whitespace-nowrap px-2 py-2 text-start text-[11px] font-medium uppercase tracking-[0.04em] text-faint"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((clinic) => (
                  <tr
                    key={clinic.id}
                    className="border-b border-line-soft transition-colors duration-150 last:border-b-0 hover:bg-sunk"
                  >
                    <td className="px-2 py-2.5">
                      <Link
                        href={`/superadmin/clinics/${clinic.id}`}
                        className="text-[13px] font-medium text-ink hover:text-brand"
                      >
                        {clinic.name}
                      </Link>
                      <div className="text-[11px] text-faint">/{clinic.slug}</div>
                    </td>
                    <td className="px-2 py-2.5 text-[12.5px] text-muted">
                      {clinic.city || '—'}
                    </td>
                    <td className="px-2 py-2.5 text-[12.5px] text-muted">
                      {TYPE_LABELS[clinic.type] ?? clinic.type}
                    </td>
                    <td data-numeric className="px-2 py-2.5 text-[12.5px] text-muted">
                      {clinic.doctorCount}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-[12.5px] text-muted">
                      {formatDate(clinic.createdAt)}
                    </td>
                    <td className="px-2 py-2.5">
                      <StatusChip status={clinic.status} />
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-[12.5px] text-muted">
                      {clinic.deadline ? (
                        <>
                          {formatDate(clinic.deadline)}
                          <span className="ms-1.5 text-[11px] text-faint">
                            {relativeDays(clinic.deadline)}
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-[11.5px] text-faint">
        MRR sums the monthly rate of active clinics only —{' '}
        {formatDzd(mrr)} across {totals.active}. Trials and expired
        subscriptions are excluded.
      </p>
    </div>
  );
}
