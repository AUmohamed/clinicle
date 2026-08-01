'use client';

import { useTransition } from 'react';

import { setLocale } from '@/lib/actions';

export default function LocaleSwitcher({ locale, locales, labels, shortLabels }) {
  const [pending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={labels[locale]}
      className="flex shrink-0 overflow-hidden rounded-[var(--radius-control)] border border-line bg-surface"
    >
      {locales.map((code) => {
        const active = code === locale;

        return (
          <button
            key={code}
            type="button"
            lang={code}
            disabled={pending}
            aria-pressed={active}
            title={labels[code]}
            onClick={() => startTransition(() => setLocale(code))}
            className={`px-2.5 py-2 text-[11.5px] font-medium transition-colors duration-150 disabled:opacity-60 ${
              active
                ? 'bg-brand text-white'
                : 'text-faint hover:bg-line-soft hover:text-ink'
            }`}
          >
            {shortLabels[code]}
          </button>
        );
      })}
    </div>
  );
}
