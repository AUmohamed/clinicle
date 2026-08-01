import { notFound } from 'next/navigation';

import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { loadPublicClinic, bookableDates } from '@/lib/booking';
import { telHref, formatPhone } from '@/lib/phone';
import BookingFlow from '@/components/booking/BookingFlow';

export async function generateMetadata({ params }) {
  const { clinicSlug } = await params;
  const loaded = await loadPublicClinic(clinicSlug);
  if (!loaded) return { title: 'Cliniclé' };

  return {
    title: `${loaded.clinic.name} — Cliniclé`,
    description: `Book an appointment at ${loaded.clinic.name}${
      loaded.clinic.city ? `, ${loaded.clinic.city}` : ''
    }.`,
  };
}

export default async function PublicBookingPage({ params }) {
  const { clinicSlug } = await params;
  const [loaded, locale] = await Promise.all([
    loadPublicClinic(clinicSlug),
    getLocale(),
  ]);

  if (!loaded) notFound();

  const { clinic, doctors } = loaded;
  const t = getDictionary(locale).booking;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-8 px-5 py-10 sm:py-16">
      <header>
        <h1 className="text-[30px] font-semibold tracking-[-0.02em] text-balance">
          {clinic.name}
        </h1>
        <p className="mt-1.5 text-[14px] text-muted">
          {clinic.city ? `${clinic.city} · ${t.intro}` : t.intro}
        </p>

        {clinic.phone && (
          <a
            href={telHref(clinic.phone)}
            className="mt-3 inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2 text-[13px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
          >
            <span aria-hidden>☎</span>
            <span className="sr-only">{t.callClinic}</span>
            <span data-numeric>{formatPhone(clinic.phone)}</span>
          </a>
        )}

        {clinic.services?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {clinic.services.map((service) => (
              <li
                key={service}
                className="rounded-[var(--radius-chip)] border border-line bg-surface px-2.5 py-1.5 text-[11.5px] text-muted"
              >
                {service}
              </li>
            ))}
          </ul>
        )}
      </header>

      <BookingFlow
        slug={clinic.slug}
        doctors={doctors}
        dates={bookableDates(clinic)}
        locale={locale}
        t={{
          chooseDoctor: t.chooseDoctor,
          chooseDay: t.chooseDay,
          chooseTime: t.chooseTime,
          noSlots: t.noSlots,
          yourDetails: t.yourDetails,
          name: t.name,
          phone: t.phone,
          phoneHint: t.phoneHint,
          confirm: t.confirm,
          confirming: t.confirming,
          successTitle: t.successTitle,
          successNote: t.successNote,
          another: t.another,
          taken: t.taken,
          invalid: t.invalid,
          error: t.error,
          rateLimited: t.rateLimited,
          noDoctors: t.noDoctors,
        }}
      />
    </div>
  );
}
