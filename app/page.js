import Link from 'next/link';

import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { OverviewIcon } from '@/components/admin/icons';

export const metadata = {
  title: 'Cliniclé',
  description: 'Appointment booking for clinics in Algeria.',
};

export default async function Home() {
  const locale = await getLocale();
  const t = getDictionary(locale).landing;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <div className="animate-rise flex flex-col items-center">
        <OverviewIcon className="size-7 text-brand" />

        <h1 className="mt-6 text-[clamp(2.75rem,11vw,4.5rem)] font-semibold leading-none tracking-[-0.03em] text-brand-deep">
          Cliniclé
        </h1>

        <p className="mt-5 max-w-[30ch] text-[15px] leading-relaxed text-muted text-balance">
          {t.tagline}
        </p>
      </div>

      <Link
        href="/login"
        className="mt-14 rounded-[var(--radius-control)] border border-line bg-surface/70 px-4 py-2.5 text-[12.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
      >
        {t.signIn}
      </Link>
    </main>
  );
}
