import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import LoginForm from '@/components/admin/LoginForm';

export const metadata = { title: 'Sign in — Cliniclé' };

export default async function LoginPage() {
  const [session, locale] = await Promise.all([getSession(), getLocale()]);
  if (session) redirect('/admin');

  const t = getDictionary(locale).auth;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-5 py-12">
      <header>
        <h1 className="text-[24px] font-semibold tracking-[-0.02em]">
          Cliniclé
        </h1>
        <p className="mt-1 text-[13px] text-muted">{t.subtitle}</p>
      </header>

      <LoginForm
        t={{
          email: t.email,
          password: t.password,
          submit: t.submit,
          submitting: t.submitting,
          invalid: t.invalid,
          missing: t.missing,
          rateLimited: t.rateLimited,
        }}
      />
    </main>
  );
}
