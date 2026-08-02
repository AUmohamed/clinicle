import Link from 'next/link';

import { requireSuperAdmin } from '@/lib/superadmin/session';
import { superAdminLogout } from '@/lib/superadmin/auth-actions';

/**
 * The guard for every superadmin page except login.
 *
 * A route group, so the URLs stay /superadmin/dashboard and
 * /superadmin/clinics/[id] while login sits outside this layout and avoids
 * the redirect loop it would otherwise cause.
 *
 * Auth is checked here rather than in middleware for the same reason as
 * app/admin/layout.js: jsonwebtoken needs Node crypto, which the Edge runtime
 * does not provide.
 */
export default async function SuperAdminDashLayout({ children }) {
  const admin = await requireSuperAdmin();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col gap-5 px-4 py-5 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/superadmin/dashboard"
            className="text-[17px] font-semibold tracking-[-0.02em]"
          >
            Cliniclé
          </Link>
          <span className="rounded-[var(--radius-chip)] bg-brand-deep px-2 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-white">
            Platform
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[12px] text-muted">{admin.email}</span>
          <form action={superAdminLogout}>
            <button
              type="submit"
              className="rounded-[var(--radius-chip)] border border-line bg-surface px-3 py-1.5 text-[12px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
