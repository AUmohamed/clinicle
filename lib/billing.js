/**
 * Subscription arithmetic and money formatting.
 *
 * Pure functions over a single clinic — nothing here reads across tenants, so
 * it is safe to import anywhere. The cross-clinic reads live in
 * lib/superadmin/queries.js and belong to the superadmin surface only.
 */

const DAY_MS = 24 * 60 * 60_000;

export const TRIAL_DAYS = 14;
export const PERIOD_DAYS = 30;

// Flat rate in DZD until there is a real price list. Every clinic carries its
// own `monthlyRate` seeded from this, so changing the constant later only
// affects clinics onboarded afterwards and never silently rewrites the MRR of
// clinics already signed at another price.
export const DEFAULT_MONTHLY_RATE = 2500;

export const SUBSCRIPTION_STATUSES = ['trialing', 'active', 'expired'];

export function trialEndFrom(now = new Date()) {
  return new Date(now.getTime() + TRIAL_DAYS * DAY_MS);
}

export function periodEndFrom(now = new Date()) {
  return new Date(now.getTime() + PERIOD_DAYS * DAY_MS);
}

/** The date the current status runs out — trial end, or renewal date. */
export function subscriptionDeadline(clinic) {
  const stored = clinic?.subscriptionStatus ?? 'trialing';
  const deadline = stored === 'active' ? clinic?.currentPeriodEnd : clinic?.trialEndsAt;
  return deadline ? new Date(deadline) : null;
}

/**
 * Nothing sweeps the database to expire clinics on a schedule, so a stored
 * status of 'trialing' with a trialEndsAt in the past really means expired.
 * Expiry is derived on read instead of written by a cron job — one fewer
 * moving part, and it can never be stale.
 *
 * Clinics created before subscription fields existed have no status and no
 * dates; they read as 'trialing' with no deadline rather than as expired,
 * because expiring a paying customer by accident is the worse failure.
 */
export function effectiveStatus(clinic, now = new Date()) {
  const stored = clinic?.subscriptionStatus ?? 'trialing';
  if (stored === 'expired') return 'expired';

  const deadline = subscriptionDeadline(clinic);
  if (deadline && deadline.getTime() <= now.getTime()) return 'expired';

  return stored;
}

export function formatDzd(amount) {
  return `${new Intl.NumberFormat('en-GB').format(amount ?? 0)} DZD`;
}

/**
 * Display only. The slot engine uses a fixed +1 offset because it does date
 * arithmetic; here Intl resolves the zone itself, which is exact for Algeria
 * either way and does not depend on the server's timezone.
 */
export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Algiers',
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Algiers',
  }).format(new Date(value));
}

/** "in 9 days" / "6 days ago" — the column that says whether to chase someone. */
export function relativeDays(value, now = new Date()) {
  if (!value) return null;
  const days = Math.round((new Date(value).getTime() - now.getTime()) / DAY_MS);
  if (days === 0) return 'today';
  return new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' }).format(
    days,
    'day'
  );
}

export function daysAgoDate(days, now = new Date()) {
  return new Date(now.getTime() - days * DAY_MS);
}
