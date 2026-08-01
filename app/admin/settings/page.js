import { requireSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { WEEKDAY_KEYS } from '@/lib/time';
import SettingsForm from '@/components/admin/SettingsForm';
import PasswordForm from '@/components/admin/PasswordForm';

export default async function SettingsPage() {
  const [{ clinic }, locale] = await Promise.all([requireSession(), getLocale()]);
  const t = getDictionary(locale);

  // Sunday-first ordering matches the Algerian working week.
  const weekdays = WEEKDAY_KEYS.map((key) => ({ key, label: t.weekday[key] }));

  return (
    <div className="flex flex-col gap-4">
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
