'use client';

import { useState } from 'react';

/**
 * Range picker plus one link per format. There is no client-side data
 * handling on purpose: the link hits the endpoint, the endpoint answers with
 * Content-Disposition: attachment, and the browser downloads it without
 * leaving the page. Every bit of formatting — escaping, the BOM, column
 * widths — stays on the server, where the session scopes it to one clinic.
 *
 * Anchors rather than buttons calling location.assign(), so the control keeps
 * working with JavaScript off and gets middle-click and "save link as" free.
 *
 * Every label arrives as a plain string. Dictionary entries that are
 * functions cannot cross into a client component.
 */
export default function ExportMenu({ labels }) {
  const [range, setRange] = useState('today');

  return (
    <div className="flex items-center gap-2">
      <span className="text-[11.5px] text-faint max-sm:hidden">
        {labels.label}
      </span>

      <select
        value={range}
        onChange={(event) => setRange(event.target.value)}
        aria-label={labels.rangeLabel}
        className="rounded-[var(--radius-control)] border border-line bg-surface px-2.5 py-2 text-[12px] text-muted transition-colors duration-150 hover:border-brand focus:border-brand"
      >
        <option value="today">{labels.today}</option>
        <option value="week">{labels.week}</option>
        <option value="month">{labels.month}</option>
      </select>

      <div className="flex items-center overflow-hidden rounded-[var(--radius-control)] border border-line bg-surface">
        {['csv', 'xlsx'].map((format, index) => (
          <a
            key={format}
            href={`/api/appointments/export?format=${format}&range=${range}`}
            download
            className={`px-3 py-2 text-[12px] text-muted transition-colors duration-150 hover:bg-line-soft hover:text-brand ${
              index > 0 ? 'border-s border-line' : ''
            }`}
          >
            {labels[format]}
          </a>
        ))}
      </div>
    </div>
  );
}
