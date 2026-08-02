import Link from 'next/link';

import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { WILAYAS, CLINIC_TYPES } from '@/lib/wilayas';
import { WEEKDAY_KEYS } from '@/lib/time';
import Wizard from '@/components/onboarding/Wizard';

export const metadata = {
  title: 'Get started — Cliniclé',
  description: 'Put your clinic on Cliniclé.',
};

export default async function GetStartedPage() {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const t = dictionary.onboarding;

  // Sunday-first, matching the Algerian working week.
  const weekdays = WEEKDAY_KEYS.map((key) => ({
    key,
    label: dictionary.weekday[key],
  }));

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 px-5 py-10 sm:py-14">
      <header>
        <Link
          href="/"
          className="text-[22px] font-semibold tracking-[-0.02em] text-brand-deep"
        >
          Cliniclé
        </Link>
      </header>

      <Wizard
        t={t}
        wilayas={WILAYAS}
        weekdays={weekdays}
        clinicTypes={CLINIC_TYPES.map((value) => ({
          value,
          label: t.typeOptions[value],
        }))}
      />
    </main>
  );
}
