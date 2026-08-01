const STATUS_STYLES = {
  booked: 'bg-brand-tint text-brand-strong',
  completed: 'bg-done-tint text-done',
  cancelled: 'bg-danger-tint text-danger',
};

export function StatusChip({ status, label }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-[9px] px-2 py-1 text-[11px] font-medium ${STATUS_STYLES[status]}`}
    >
      {label}
    </span>
  );
}

export function SourceChip({ source, label }) {
  const isWhatsapp = source === 'whatsapp';

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[9px] border border-line px-2 py-1 text-[11px] text-muted">
      <span
        aria-hidden
        className={`size-1.5 rounded-full ${isWhatsapp ? 'bg-brand-lift' : 'bg-faint'}`}
      />
      {label}
    </span>
  );
}

export function Meter({ value, total, tone = 'brand' }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  const bar = tone === 'brand' ? 'bg-brand' : 'bg-brand-lift';

  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-line-soft"
      role="img"
      aria-label={`${pct}%`}
    >
      <div
        className={`h-full rounded-full ${bar} transition-[width] duration-300 ease-[var(--ease-out-quart)]`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
