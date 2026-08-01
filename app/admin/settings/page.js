import { headers } from 'next/headers';
import QRCode from 'qrcode';

import { requireSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { WEEKDAY_KEYS } from '@/lib/time';
import SettingsForm from '@/components/admin/SettingsForm';
import PasswordForm from '@/components/admin/PasswordForm';
import ShareCard from '@/components/admin/ShareCard';

// Derived from the request rather than an env var, so the link is correct on
// localhost, on a Vercel preview URL, and on a custom domain with no config.
async function bookingUrl(slug) {
  const headerList = await headers();
  const host = headerList.get('host') ?? 'localhost:3000';
  const protocol =
    headerList.get('x-forwarded-proto') ??
    (host.startsWith('localhost') ? 'http' : 'https');
  return `${protocol}://${host}/${slug}`;
}

export default async function SettingsPage() {
  const [{ clinic }, locale] = await Promise.all([requireSession(), getLocale()]);
  const t = getDictionary(locale);

  const url = await bookingUrl(clinic.slug);
  const qrSvg = await QRCode.toString(url, {
    type: 'svg',
    width: 512,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#0b4a46', light: '#ffffff' },
  });

  // Sunday-first ordering matches the Algerian working week.
  const weekdays = WEEKDAY_KEYS.map((key) => ({ key, label: t.weekday[key] }));

  return (
    <div className="flex flex-col gap-4">
      <ShareCard
        url={url}
        slug={clinic.slug}
        qrSvg={qrSvg}
        labels={t.settings}
      />

      <SettingsForm
        clinic={{
          name: clinic.name,
          city: clinic.city ?? '',
          phone: clinic.phone ?? '',
          slug: clinic.slug,
          services: clinic.services ?? [],
          hours: clinic.hours ?? {},
        }}
        weekdays={weekdays}
        labels={t.settings}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <PasswordForm labels={t.settings} />
      </div>
    </div>
  );
}
