import { formatDzd } from '@/lib/billing';

// Reuses the app's state vocabulary from DESIGN.md rather than inventing a
// second one: brand for good, amber for "needs watching", danger for lapsed.
const STATUS_STYLES = {
  active: 'bg-brand-tint text-brand-strong',
  trialing: 'bg-amber-tint text-amber',
  expired: 'bg-danger-tint text-danger',
};

const STATUS_LABELS = {
  active: 'Active',
  trialing: 'Trialing',
  expired: 'Expired',
};

export function StatusChip({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-[9px] px-2 py-1 text-[11px] font-medium ${
        STATUS_STYLES[status] ?? STATUS_STYLES.trialing
      }`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function Stat({ label, value, sub, money = false }) {
  return (
    <div className="card flex flex-col gap-1 p-4">
      <span className="text-[11px] uppercase tracking-[0.04em] text-faint">
        {label}
      </span>
      <span
        data-numeric
        className={`font-semibold leading-none ${money ? 'text-[21px]' : 'text-[27px]'}`}
      >
        {money ? formatDzd(value) : value}
      </span>
      {sub && <span className="text-[11.5px] text-muted">{sub}</span>}
    </div>
  );
}

/** Definition row used down the clinic profile card. */
export function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line-soft py-2.5 last:border-b-0">
      <dt className="text-[11px] uppercase tracking-[0.04em] text-faint">
        {label}
      </dt>
      <dd className="text-[13px] text-ink">{children || '—'}</dd>
    </div>
  );
}

export function SectionCard({ title, action, children }) {
  return (
    <section className="card flex flex-col p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }) {
  return (
    <p className="py-8 text-center text-[12.5px] text-muted">{children}</p>
  );
}
