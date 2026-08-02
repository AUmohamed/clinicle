import Link from 'next/link';

import DashboardMock from '@/components/landing/DashboardMock';
import Faq from '@/components/landing/Faq';
import LandingMotion from '@/components/landing/LandingMotion';
import {
  NAV_LINKS,
  STATS,
  FEATURES,
  INTEL_POINTS,
  WATCHLIST,
  WATCHLIST_TONES,
  STEPS,
  LOCALE_CARDS,
  PLANS,
} from '@/components/landing/data';

export const metadata = {
  title: 'Cliniclé — Run the clinic, not the calendar',
  description:
    'Appointment booking, doctor availability and daily revenue for clinics in Algeria. One clean desk in Arabic, French and English.',
};

/*
 * English only, deliberately.
 *
 * Every other surface goes through lib/i18n.js in all three languages, and
 * this one does not. Marketing copy is positioning, not interface strings —
 * translating it is a brand decision rather than a mechanical one, and a page
 * half in French reads worse than a page confidently in one language. The
 * dictionary keys under `landing` are still there for whenever that call gets
 * made.
 */

// Sets the flag that arms the hidden start states in globals.css. Inline and
// synchronous so it runs before first paint — no flash of the finished hero.
// It stays unset when JavaScript is off or reduced motion is requested, and
// in both cases the page renders complete and static.
const MOTION_BOOT = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.motion='ready'}}catch(e){}`;

const SHELL = 'mx-auto w-full max-w-[1180px] px-5 sm:px-8';
const SECTION = 'pt-[clamp(4.5rem,10vw,6rem)]';

const PRIMARY_CTA =
  'rounded-[14px] bg-brand px-7 py-[15px] text-[15px] font-medium text-white shadow-[0_10px_26px_-8px_rgba(15,124,116,0.55)] transition-[background-color,transform,box-shadow] duration-200 hover:bg-brand-strong hover:shadow-[0_14px_30px_-8px_rgba(15,124,116,0.6)] active:translate-y-px';
const SECONDARY_CTA =
  'rounded-[14px] border border-lp-line bg-surface px-6 py-[15px] text-[15px] font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand';

function Check({ className = '' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={`size-[11px] shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8.5 6 12l7.5-8" />
    </svg>
  );
}

function Wordmark({ size = 26, textClass = 'text-[19px]' }) {
  return (
    <>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="#0F7C74"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 12h4l2.5-7 4 14 2.5-7H22" />
      </svg>
      <span className={`${textClass} font-semibold tracking-[-0.02em]`}>Cliniclé</span>
    </>
  );
}

export default function LandingPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT }} />
      <LandingMotion />

      <div className="min-h-dvh overflow-x-clip bg-[linear-gradient(178deg,#E8F4F1_0%,#E1F0EC_42%,#E7F4F1_100%)] text-ink">
        <header
          data-lp-nav
          className="sticky top-0 z-30 border-b border-transparent bg-lp-canvas/80 backdrop-blur-[14px]"
        >
          <nav
            aria-label="Main"
            className={`${SHELL} flex items-center gap-7 py-3.5`}
          >
            <Link
              href="#top"
              className="flex items-center gap-2.5 text-brand-deep hover:text-brand-deep"
            >
              <Wordmark />
            </Link>

            <ul className="ms-auto hidden items-center gap-7 text-[13.5px] lg:flex">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  {/* inline-block + padding so the hit area clears the 24px
                      minimum target size; the text position is unchanged. */}
                  <a
                    href={link.href}
                    className="inline-block py-2 text-lp-body transition-colors duration-200 hover:text-brand-deep"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="ms-auto flex items-center gap-2.5 lg:ms-0">
              <Link
                href="/login"
                className="rounded-xl border border-lp-line bg-surface px-4 py-2.5 text-[13.5px] font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand max-sm:hidden"
              >
                Clinic log in
              </Link>
              <Link
                href="/get-started"
                className="rounded-xl bg-brand px-[18px] py-2.5 text-[13.5px] font-medium text-white shadow-[0_6px_16px_-6px_rgba(15,124,116,0.7)] transition-colors duration-200 hover:bg-brand-strong"
              >
                Get started
              </Link>
            </div>
          </nav>
        </header>

        <main>
          {/* ── Hero ─────────────────────────────────────────────────── */}
          <section id="top" className={`${SHELL} pt-[clamp(3.5rem,8vw,4.75rem)] text-center`}>
            <p
              data-lp-badge
              className="inline-flex items-center gap-2.5 rounded-full border border-lp-line bg-surface/75 py-[7px] pe-4 ps-3 text-[12.5px] text-lp-body"
            >
              <span
                aria-hidden="true"
                className="lp-pulse size-[7px] rounded-full bg-brand-lift"
              />
              Live in clinics across Algiers, Oran &amp; Constantine
            </p>

            <h1 className="mt-6 text-[clamp(2.5rem,7.4vw,4.125rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-lp-display">
              <span data-lp-line className="block overflow-hidden pb-[0.06em]">
                <span>Run the clinic.</span>
              </span>
              <span data-lp-line className="block overflow-hidden pb-[0.06em]">
                <span>Not the calendar.</span>
              </span>
            </h1>

            <p
              data-lp-hero-deck
              className="mx-auto mt-[22px] max-w-[62ch] text-[17px] leading-[1.62] text-lp-body text-pretty"
            >
              Cliniclé turns bookings, doctor availability and daily revenue into
              one clean desk. Confirm a patient in two clicks, see which chairs
              sat empty, and close the day knowing exactly what came in.
            </p>

            <div
              data-lp-hero-cta
              className="mt-8 flex flex-wrap justify-center gap-3"
            >
              <Link href="/get-started" className={PRIMARY_CTA}>
                Get started
              </Link>
              <a href="#product" className={SECONDARY_CTA}>
                See the dashboard
              </a>
            </div>

            <p data-lp-hero-note className="mt-3.5 text-[12.5px] text-lp-soft">
              14-day trial · No card · Arabic, French &amp; English
            </p>
          </section>

          {/* ── Product shot ─────────────────────────────────────────── */}
          <section
            id="product"
            aria-label="The Cliniclé dashboard"
            className={`${SHELL} pt-[clamp(2.5rem,5vw,3.25rem)]`}
          >
            <div data-lp-parallax>
              <div
                data-lp-shell
                className="rounded-[26px] border border-line bg-surface p-3.5 shadow-[0_26px_60px_-24px_rgba(11,74,70,0.45)]"
              >
                <DashboardMock />
              </div>
            </div>
            {/* The illustration is aria-hidden, so this carries it for anyone
                who cannot see it. */}
            <p className="sr-only">
              The dashboard shows one clinic&apos;s day: today&apos;s revenue and
              appointment count, a fourteen-day revenue curve, and how fully each
              doctor&apos;s chair is booked.
            </p>
          </section>

          {/* ── Proof band ───────────────────────────────────────────── */}
          <section
            data-lp-count-group
            className={`${SHELL} pt-[clamp(2.5rem,5vw,3rem)]`}
          >
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STATS.map((stat) => (
                <li
                  key={stat.label}
                  data-lp-rise
                  className="rounded-[20px] border border-lp-line bg-surface/65 px-[22px] py-5"
                >
                  <span
                    data-numeric
                    data-lp-count={stat.value}
                    data-lp-count-suffix={stat.suffix}
                    className="block text-[30px] font-semibold tracking-[-0.03em] text-brand-deep"
                  >
                    {stat.value < 0 ? '−' : ''}
                    {Math.abs(stat.value)}
                    {stat.suffix}
                  </span>
                  <span className="mt-1.5 block text-[12.5px] leading-[1.45] text-lp-body">
                    {stat.label}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* ── Features ─────────────────────────────────────────────── */}
          <section className={`${SHELL} ${SECTION}`}>
            <div className="max-w-[620px]">
              <h2
                data-lp-rise
                className="text-[clamp(1.85rem,4vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-lp-display text-balance"
              >
                Built around the way a clinic actually runs its day
              </h2>
              <p data-lp-rise className="mt-4 text-[15.5px] leading-[1.6] text-lp-body">
                Everything on one desk — the booking, the doctor, the chair and
                the money it brought in.
              </p>
            </div>

            <ul
              data-lp-stagger
              className="mt-9 grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]"
            >
              {FEATURES.map((feature) => (
                <li
                  key={feature.title}
                  className="group rounded-[22px] border border-line-soft bg-surface p-6 shadow-[0_4px_18px_-10px_rgba(15,124,116,0.4)] transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-quart)] hover:-translate-y-0.5 hover:border-lp-line hover:shadow-[0_16px_34px_-18px_rgba(15,124,116,0.55)]"
                >
                  <h3 className="text-[16px] font-semibold text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.6] text-lp-body text-pretty">
                    {feature.body}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* ── Utilization ──────────────────────────────────────────── */}
          <section id="intelligence" className={`${SHELL} ${SECTION}`}>
            <div
              data-lp-panel
              // min-w-0 on the children is load-bearing: a grid item defaults
              // to min-width:auto, and the watchlist card's min-content is
              // 359px, which forced the single-column track wider than the
              // panel itself below 400px.
              className="grid items-center gap-10 rounded-[30px] bg-[linear-gradient(150deg,#093F3C_0%,#0F5F57_58%,#136A60_100%)] p-[clamp(1.75rem,4vw,3.25rem)] shadow-[0_24px_60px_-28px_rgba(11,74,70,0.9)] *:min-w-0 lg:grid-cols-[1.05fr_1fr] lg:gap-[52px]"
            >
              <div>
                <h2 className="text-[clamp(1.75rem,3.6vw,2.375rem)] font-semibold leading-[1.14] tracking-[-0.03em] text-white text-balance">
                  The money you lose is in the gaps
                </h2>
                <p className="mt-4 text-[15px] leading-[1.68] text-lp-on-deep text-pretty">
                  Every empty 30-minute slot, every patient likely to no-show,
                  every room sitting idle at 14h. Cliniclé prices those gaps in
                  dinars and tells your receptionist who to call first.
                </p>

                <ul className="mt-7 flex flex-col gap-3">
                  {INTEL_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-[7px] bg-white/20 text-lp-accent">
                        <Check />
                      </span>
                      <span className="text-[14px] leading-[1.55] text-lp-on-deep-strong">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[20px] bg-surface/97 p-5 text-ink shadow-[0_18px_40px_-20px_rgba(6,42,39,0.9)]">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-[13.5px] font-semibold">Today’s watchlist</h3>
                  <span className="text-[11px] text-lp-soft">Tue 14 Apr</span>
                </div>

                <ul data-lp-stagger className="mt-3.5 flex flex-col gap-2.5">
                  {WATCHLIST.map((row) => (
                    <li
                      key={row.name}
                      // Wraps rather than crushes: at 320px the avatar, the
                      // text and a nowrap tag cannot share one line, so the
                      // tag drops beneath instead of squeezing the name into
                      // 33px.
                      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] border border-line-soft bg-lp-surface-soft px-3.5 py-3"
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[11.5px] font-semibold text-brand"
                      >
                        {row.initials}
                      </span>
                      {/* Not truncated: these lines are the whole point of
                          the row, and on a phone an ellipsis turned every
                          one of them into "Missed 2 of la…". They wrap to a
                          second line when narrow and sit on one line at the
                          width this card actually gets on desktop. */}
                      <span className="min-w-[7.5rem] flex-1">
                        <span className="block text-[12.5px] font-medium">
                          {row.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-[1.45] text-lp-soft">
                          {row.reason}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[10.5px] font-medium ${WATCHLIST_TONES[row.tone]}`}
                      >
                        {row.tag}
                      </span>
                    </li>
                  ))}
                </ul>

                <div
                  data-lp-count-group
                  className="mt-3.5 flex items-center justify-between rounded-[13px] bg-lp-tint px-3.5 py-3"
                >
                  <span className="text-[11.5px] text-lp-body">
                    Recoverable this week
                  </span>
                  <span
                    data-numeric
                    data-lp-count="126000"
                    data-lp-count-suffix=" DA"
                    className="text-[16px] font-semibold text-brand-deep"
                  >
                    126 000 DA
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* ── Booking flow ─────────────────────────────────────────── */}
          <section id="flow" className={`${SHELL} ${SECTION}`}>
            <div className="mx-auto max-w-[600px] text-center">
              <h2
                data-lp-rise
                className="text-[clamp(1.85rem,4vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-lp-display text-balance"
              >
                A booking takes under a minute
              </h2>
              <p data-lp-rise className="mt-4 text-[15.5px] leading-[1.6] text-lp-body">
                From the call coming in to the reminder going out.
              </p>
            </div>

            {/* Numbers stay here: this is a real sequence, and the order is
                the information. */}
            <ol
              data-lp-stagger
              className="mt-9 grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]"
            >
              {STEPS.map((step) => (
                <li
                  key={step.num}
                  className="rounded-[22px] border border-line-soft bg-surface p-[26px] shadow-[0_4px_18px_-10px_rgba(15,124,116,0.4)]"
                >
                  <span className="text-[12px] font-semibold tracking-[0.08em] text-brand">
                    {step.num}
                  </span>
                  <h3 className="mt-3 text-[17px] font-semibold">{step.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-lp-body text-pretty">
                    {step.body}
                  </p>
                  <p className="mt-[18px] border-t border-dashed border-lp-line pt-3.5 text-[12px] text-lp-soft">
                    {step.note}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* ── Languages ────────────────────────────────────────────── */}
          <section className={`${SHELL} ${SECTION}`}>
            <div
              data-lp-rise
              className="grid items-center gap-10 rounded-[28px] border border-line-soft bg-surface p-[clamp(1.75rem,4vw,2.75rem)] shadow-[0_8px_30px_-16px_rgba(15,124,116,0.5)] lg:grid-cols-2 lg:gap-12"
            >
              <div>
                <h2 className="text-[clamp(1.6rem,3.2vw,2.125rem)] font-semibold leading-[1.16] tracking-[-0.03em] text-lp-display text-balance">
                  Arabic, French, English — and dinars everywhere
                </h2>
                <p className="mt-4 text-[14.5px] leading-[1.65] text-lp-body text-pretty">
                  Your receptionist works in French, the doctor prefers Arabic,
                  the report goes out in English. Cliniclé switches the whole
                  interface, including right-to-left layout, without a reload —
                  and every amount stays in DA.
                </p>
                <ul className="mt-6 flex flex-wrap gap-2.5">
                  {[
                    { label: 'English', on: true },
                    { label: 'Français', on: false },
                    { label: 'العربية', on: false },
                  ].map((lang) => (
                    <li
                      key={lang.label}
                      lang={lang.label === 'العربية' ? 'ar' : undefined}
                      className={`rounded-xl px-4 py-2.5 text-[13px] font-medium ${
                        lang.on
                          ? 'bg-brand text-white'
                          : 'border border-lp-line bg-lp-tint text-lp-body'
                      }`}
                    >
                      {lang.label}
                    </li>
                  ))}
                </ul>
              </div>

              <ul data-lp-stagger className="grid grid-cols-2 gap-3.5">
                {LOCALE_CARDS.map((card) => (
                  <li
                    key={card.label}
                    className="rounded-[18px] border border-line-soft bg-lp-surface-soft p-3.5 sm:p-[18px]"
                  >
                    <span className="block text-[11px] text-lp-soft">
                      {card.label}
                    </span>
                    <span
                      data-numeric
                      className="mt-1.5 block text-[15px] font-semibold"
                    >
                      {card.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ── Pricing ──────────────────────────────────────────────── */}
          <section id="pricing" className={`${SHELL} ${SECTION}`}>
            <div className="mx-auto max-w-[580px] text-center">
              <h2
                data-lp-rise
                className="text-[clamp(1.85rem,4vw,2.5rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-lp-display text-balance"
              >
                Priced per clinic, not per seat
              </h2>
              <p data-lp-rise className="mt-3.5 text-[15px] text-lp-body">
                Unlimited receptionists on every plan. Cancel any month.
              </p>
            </div>

            <ul
              data-lp-stagger
              className="mt-9 grid items-start gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(290px,1fr))]"
            >
              {PLANS.map((plan) => (
                <li
                  key={plan.name}
                  className={
                    plan.featured
                      ? 'rounded-[24px] bg-[linear-gradient(160deg,#093F3C_0%,#0F5F57_100%)] px-[26px] py-[30px] shadow-[0_20px_46px_-22px_rgba(11,74,70,0.95)] lg:-mt-4'
                      : 'rounded-[24px] border border-line-soft bg-surface px-[26px] py-[30px] shadow-[0_4px_18px_-10px_rgba(15,124,116,0.4)]'
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <h3
                      className={`text-[15px] font-semibold ${plan.featured ? 'text-white' : 'text-ink'}`}
                    >
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10.5px] font-medium text-lp-accent">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-4 flex items-baseline gap-2">
                    <span
                      data-numeric
                      className={`text-[38px] font-semibold tracking-[-0.03em] ${plan.featured ? 'text-white' : 'text-lp-display'}`}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-[13px] ${plan.featured ? 'text-lp-on-deep' : 'text-lp-soft'}`}
                    >
                      DA / month
                    </span>
                  </p>
                  <p
                    className={`mt-2 text-[12.5px] ${plan.featured ? 'text-lp-on-deep' : 'text-lp-soft'}`}
                  >
                    {plan.meta}
                  </p>

                  <ul className="mt-[22px] flex flex-col gap-2.5">
                    {plan.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className={`mt-[3px] flex size-[17px] shrink-0 items-center justify-center rounded-md ${
                            plan.featured
                              ? 'bg-white/20 text-lp-accent'
                              : 'bg-brand-tint text-brand'
                          }`}
                        >
                          <Check />
                        </span>
                        <span
                          className={`text-[13px] leading-[1.55] ${plan.featured ? 'text-lp-on-deep-strong' : 'text-lp-body'}`}
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/get-started"
                    className={`mt-[26px] block rounded-[13px] py-3.5 text-center text-[13.5px] font-medium transition-colors duration-200 ${
                      plan.featured
                        ? 'bg-white text-brand-deep hover:bg-lp-on-deep-strong'
                        : 'bg-brand text-white hover:bg-brand-strong'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* ── FAQ ──────────────────────────────────────────────────── */}
          <section className={`mx-auto w-full max-w-[900px] px-5 sm:px-8 ${SECTION}`}>
            <h2
              data-lp-rise
              className="mb-7 text-center text-[clamp(1.6rem,3.2vw,2.125rem)] font-semibold tracking-[-0.03em] text-lp-display text-balance"
            >
              Questions clinics ask us
            </h2>
            <Faq />
          </section>

          {/* ── Close ────────────────────────────────────────────────── */}
          <section className={`${SHELL} ${SECTION}`}>
            <div
              data-lp-panel
              className="rounded-[30px] bg-[linear-gradient(150deg,#093F3C_0%,#0F5F57_62%,#136A60_100%)] px-[clamp(1.75rem,4vw,3.25rem)] py-[clamp(3rem,6vw,4rem)] text-center shadow-[0_24px_60px_-28px_rgba(11,74,70,0.9)]"
            >
              <h2 className="text-[clamp(1.95rem,4.4vw,2.625rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-white text-balance">
                Give your front desk its evening back
              </h2>
              <p className="mx-auto mt-4 max-w-[520px] text-[16px] leading-[1.6] text-lp-on-deep text-pretty">
                Set up your clinic, import your doctors, take your first booking
                today.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href="/get-started"
                  className="rounded-[14px] bg-white px-7 py-[15px] text-[15px] font-semibold text-brand-deep transition-[background-color,transform] duration-200 hover:bg-lp-on-deep-strong active:translate-y-px"
                >
                  Get started
                </Link>
                <Link
                  href="/get-started"
                  className="rounded-[14px] border border-white/40 px-6 py-[15px] text-[15px] font-medium text-white transition-colors duration-200 hover:bg-white/15"
                >
                  Book a walkthrough
                </Link>
              </div>
            </div>
          </section>
        </main>

        <footer className={`${SHELL} flex flex-wrap items-center gap-5 pb-11 pt-14`}>
          <div className="flex items-center gap-2.5 text-brand-deep">
            <Wordmark size={22} textClass="text-[16px]" />
          </div>
          <ul className="ms-auto flex flex-wrap gap-6 text-[13px]">
            {[
              { href: '#product', label: 'Product' },
              { href: '#pricing', label: 'Pricing' },
              { href: '/login', label: 'Clinic log in' },
            ].map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="inline-block py-1.5 text-lp-body transition-colors duration-200 hover:text-brand-deep"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="w-full border-t border-lp-line pt-5 text-[12px] text-lp-soft">
            © 2026 Cliniclé · Made in Algeria for Algerian clinics
          </p>
        </footer>
      </div>
    </>
  );
}
