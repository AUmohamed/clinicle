import Sidebar from '@/components/admin/Sidebar';
import Topbar from '@/components/admin/Topbar';
import { requireSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import {
  getDictionary,
  LOCALES,
  LOCALE_LABELS,
  LOCALE_SHORT,
} from '@/lib/i18n';
import { initialsOf } from '@/lib/time';

export default async function AdminLayout({ children }) {
  const [{ clinic, user }, locale] = await Promise.all([requireSession(), getLocale()]);
  const t = getDictionary(locale);

  return (
    <div className="flex min-h-dvh flex-col gap-3.5 p-3.5 lg:h-dvh lg:flex-row">
      <Sidebar
        clinicName={clinic.name}
        clinicMeta={clinic.city}
        initials={initialsOf(clinic.name)}
        user={{
          name: user.name,
          role: user.role,
          initials: initialsOf(user.name),
        }}
        nav={t.nav}
        logoutLabel={t.auth.logout}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:h-full">
        <Topbar
          page={t.page}
          locale={locale}
          locales={LOCALES}
          labels={LOCALE_LABELS}
          shortLabels={LOCALE_SHORT}
        />
        <main className="min-h-0 flex-1 lg:overflow-y-auto lg:pe-1.5">
          {children}
        </main>
      </div>
    </div>
  );
}
