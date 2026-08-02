import { redirect } from 'next/navigation';

import { getSuperAdmin } from '@/lib/superadmin/session';
import SuperAdminLoginForm from '@/components/superadmin/LoginForm';

export const metadata = { title: 'Platform sign in — Cliniclé' };

export default async function SuperAdminLoginPage() {
  if (await getSuperAdmin()) redirect('/superadmin/dashboard');

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-5 py-12">
      <header>
        <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Cliniclé</h1>
        <p className="mt-1 text-[13px] text-muted">Platform administration</p>
      </header>

      <SuperAdminLoginForm />

      <p className="text-center text-[11.5px] text-faint">
        Clinic staff sign in at <span className="font-medium">/login</span>.
      </p>
    </main>
  );
}
