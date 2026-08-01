'use client';

import { usePathname } from 'next/navigation';

import LocaleSwitcher from './LocaleSwitcher';

function sectionOf(pathname) {
  if (pathname.startsWith('/admin/appointments')) return 'appointments';
  if (pathname.startsWith('/admin/doctors')) return 'doctors';
  if (pathname.startsWith('/admin/settings')) return 'settings';
  return 'overview';
}

export default function Topbar({ page, locale, locales, labels, shortLabels }) {
  const section = sectionOf(usePathname());

  return (
    <header className="mb-4 flex min-h-[68px] items-center gap-4 rounded-[22px] bg-surface px-5 py-3 shadow-[var(--shadow-card)]">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[16px] font-semibold tracking-[-0.01em]">
          {page[section]}
        </h1>
        <p className="truncate text-[11.5px] text-faint">
          {page[`${section}Sub`]}
        </p>
      </div>

      <LocaleSwitcher
        locale={locale}
        locales={locales}
        labels={labels}
        shortLabels={shortLabels}
      />
    </header>
  );
}
