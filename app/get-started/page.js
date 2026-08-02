import Link from 'next/link';

import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import SignupForm from '@/components/SignupForm';

export const metadata = {
  title: 'Get started — Cliniclé',
  description: 'Put your clinic on Cliniclé.',
};

export default async function GetStartedPage() {
  const locale = await getLocale();
  const t = getDictionary(locale).signup;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-12">
      <header>
        <Link
          href="/"
          className="text-[22px] font-semibold tracking-[-0.02em] text-brand-deep"
        >
          Cliniclé
        </Link>
        <h1 className="mt-5 text-[24px] font-semibold tracking-[-0.02em] text-balance">
          {t.title}
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{t.intro}</p>
      </header>

      <SignupForm t={t} />
    </main>
  );
}
