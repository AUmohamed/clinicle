import { Poppins, IBM_Plex_Sans_Arabic } from 'next/font/google';

import { getLocale } from '@/lib/locale';
import { dirOf } from '@/lib/i18n';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-arabic',
  display: 'swap',
});

export const metadata = {
  title: 'Cliniclé',
  description: 'Appointment booking for clinics in Algeria',
};

export default async function RootLayout({ children }) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${poppins.variable} ${plexArabic.variable} h-full`}
      // The landing page's boot script stamps data-motion on this element
      // before React hydrates, so the server HTML and the live DOM differ by
      // that one attribute by design.
      suppressHydrationWarning
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
