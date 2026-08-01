'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { logout } from '@/lib/auth-actions';

const ROUTES = [
  { key: 'overview', href: '/admin' },
  { key: 'appointments', href: '/admin/appointments' },
  { key: 'doctors', href: '/admin/doctors' },
  { key: 'settings', href: '/admin/settings' },
];

export default function Sidebar({
  clinicName,
  clinicMeta,
  initials,
  user,
  nav,
  logoutLabel,
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={nav.overview}
      className="flex shrink-0 flex-col gap-4 rounded-[26px] bg-[linear-gradient(168deg,#0B4A46_0%,#15756C_54%,#35AC9D_100%)] p-3 shadow-[var(--shadow-rail)] lg:w-[232px] lg:py-[18px]"
    >
      <div className="flex items-center gap-2.5 px-2 max-lg:hidden">
        <div className="flex size-[34px] items-center justify-center rounded-xl bg-white/90 text-[13px] font-semibold text-brand-deep">
          {initials}
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="truncate text-[13px] font-semibold text-white">
            {clinicName}
          </div>
          <div className="truncate text-[10.5px] uppercase tracking-[0.04em] text-white/60">
            {clinicMeta}
          </div>
        </div>
      </div>

      <ul className="flex gap-0.5 overflow-x-auto max-lg:flex-1 lg:flex-col lg:overflow-y-auto">
        {ROUTES.map(({ key, href }) => {
          const active =
            href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

          return (
            <li key={key} className="max-lg:shrink-0">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-[13px] px-3 py-2.5 text-[12.5px] transition-colors duration-150 ${
                  active
                    ? 'bg-white/20 font-medium text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span
                  aria-hidden
                  className={`size-[5px] shrink-0 rounded-full transition-colors duration-150 ${
                    active ? 'bg-brand-lift' : 'bg-white/40'
                  }`}
                />
                {nav[key]}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-2.5 px-2 max-lg:hidden lg:mt-auto">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-[11px] font-semibold text-white">
          {user.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium capitalize text-white">
            {user.name}
          </div>
          <div className="text-[10.5px] capitalize text-white/60">{user.role}</div>
        </div>
        <form action={logout}>
          <button
            type="submit"
            title={logoutLabel}
            aria-label={logoutLabel}
            className="rounded-[9px] px-2 py-1.5 text-[11px] text-white/60 transition-colors duration-150 hover:bg-white/10 hover:text-white"
          >
            ⏻
          </button>
        </form>
      </div>
    </nav>
  );
}
