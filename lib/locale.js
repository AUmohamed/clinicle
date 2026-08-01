import { cookies } from 'next/headers';

import { LOCALES, DEFAULT_LOCALE, LOCALE_COOKIE } from './i18n.js';

export async function getLocale() {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return LOCALES.includes(value) ? value : DEFAULT_LOCALE;
}
