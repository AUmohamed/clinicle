// Algeria is UTC+1 year-round with no DST, so a fixed offset is exact.
const OFFSET_MS = 1 * 60 * 60_000;

export const WEEKDAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

function shifted(date) {
  return new Date(date.getTime() + OFFSET_MS);
}

export function todayInClinic(now = new Date()) {
  return shifted(now).toISOString().slice(0, 10);
}

export function formatTime(date) {
  return shifted(date).toISOString().slice(11, 16);
}

export function minutesIntoDay(date) {
  const local = shifted(date);
  return local.getUTCHours() * 60 + local.getUTCMinutes();
}

export function parseMinutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function formatMinutes(minutes) {
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour}:${minute}`;
}

export function addDays(date, amount) {
  const [year, month, day] = date.split('-').map(Number);
  const shiftedDate = new Date(Date.UTC(year, month - 1, day + amount));
  return shiftedDate.toISOString().slice(0, 10);
}

export function weekdayOf(date) {
  const [year, month, day] = date.split('-').map(Number);
  return WEEKDAY_KEYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

/**
 * Sunday, because the Algerian working week runs Sunday–Thursday. WEEKDAY_KEYS
 * is already indexed that way, so the weekday's position in it is exactly how
 * many days back the week started.
 */
export function startOfWeek(date) {
  return addDays(date, -WEEKDAY_KEYS.indexOf(weekdayOf(date)));
}

export function startOfMonth(date) {
  return `${date.slice(0, 7)}-01`;
}

/** Exclusive upper bound for "this month". Date.UTC rolls December over. */
export function startOfNextMonth(date) {
  const [year, month] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
}

export function formatDateLabel(date, locale) {
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ' : locale === 'fr' ? 'fr-DZ' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    numberingSystem: 'latn',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function initialsOf(name) {
  return name
    .replace(/^(Dr\.?|Pr\.?)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}
