import { requireSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { WEEKDAY_KEYS } from '@/lib/time';
import SettingsForm from '@/components/admin/SettingsForm';

export default async function SettingsPage() {
  const [{ clinic }, locale] = await Promise.all([requireSession(), getLocale()]);
  const t = getDictionary(locale);

  // Sunday-first ordering matches the Algerian working week.
  const weekdays = WEEKDAY_KEYS.map((key) => ({ key, label: t.weekday[key] }));

  return (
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
  );
}
