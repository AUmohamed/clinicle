@AGENTS.md

# Cliniclé

Multi-tenant appointment booking for clinics in Algeria, sold B2B clinic-by-clinic. One Next.js app serves every clinic: a clinic is a row in MongoDB plus a slug, never a separate deployment.

Four surfaces, one database:

| Surface | Route | Who |
|---|---|---|
| Admin dashboard | `/admin/*` | clinic staff, authenticated |
| Public booking page | `/[clinicSlug]` | patients, anonymous |
| WhatsApp bot | separate Node process | patients, anonymous |
| Superadmin | `/superadmin/*` | the platform owner, authenticated |

The first three write to the same `Appointment` collection, so a slot taken on WhatsApp is unavailable on the web link. The superadmin surface touches no appointments at all — it is the billing and tenant view, and it is the only place that reads across clinics.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build — run before every commit
npm run lint         # eslint — must be clean
npm run seed         # reset + reseed the el-nour fixture clinic
npm run new-clinic -- --name "..." --slug ... --email ...   # onboard manually
npm run create-superadmin -- --email ... [--password ...]   # platform owner account
npm run bot          # WhatsApp bot (separate long-running process)
```

`create-superadmin` generates a password if you omit one and prints it once; re-run with `--reset-password` to change it. There is no signup UI — this is the only way an account is created.

`.env.local` is required for the scripts (`--env-file`). Only **two** env vars are required by the app itself: `MONGODB_URI` and `JWT_SECRET`. `DEFAULT_LOCALE` is optional (falls back to `en`), as is `SUPERADMIN_JWT_SECRET` (falls back to `JWT_SECRET`). `PUBLIC_BASE_URL`, `CLINIC_SLUG`, `BOT_LOCALE` belong to scripts and the bot only — do not set them on Vercel.

## Layout

```
app/
  page.js                     marketing landing page (English only, GSAP motion)
  login/                      staff login
  get-started/                4-step onboarding wizard
  [clinicSlug]/               public booking page
  admin/                      dashboard: overview, appointments, doctors, settings
  superadmin/                 platform owner — English only, no i18n
    login/                    separate form, separate cookie
    (dash)/                   route group: everything behind requireSuperAdmin
      dashboard/              totals, MRR, filterable clinics table
      clinics/[id]/           one clinic: profile, doctors, payments, actions
  api/clinics/[slug]          GET clinic + doctors + free slots
  api/appointments            POST create booking
  api/appointments/export     GET CSV/XLSX for today | week | month
  api/onboarding              POST create clinic + owner + doctors
  api/onboarding/slug         GET debounced slug availability
lib/
  mongodb.js      cached connection
  availability.js the slot engine
  booking.js      public reads + createBooking
  queries.js      dashboard reads
  actions.js      dashboard writes (server actions)
  export.js       range bounds, CSV builder, XLSX builder (exceljs)
  auth.js         JWT + bcrypt primitives
  auth-actions.js login / logout / changePassword
  session.js      getSession / requireSession
  onboarding.js   slug rules, validation, tenant creation
  billing.js      trial/period arithmetic, effectiveStatus, DZD formatting
  rate-limit.js   MongoDB-backed fixed-window limiter
  superadmin/     platform owner only — never imported outside /superadmin
    auth.js       own cookie, own `typ` claim, own optional secret
    session.js    getSuperAdmin / requireSuperAdmin
    auth-actions.js  platform login / logout
    queries.js    the only cross-clinic reads in the codebase
    actions.js    extend trial, mark as paid
  i18n.js         EN/FR/AR dictionaries (no next/headers — the bot imports it)
  locale.js       reads the locale cookie (server only)
  time.js         Algiers time helpers
  hours.js        plainHours — Mongo Map → plain object
  phone.js        Algerian phone formatting + tel: links
  wilayas.js      58 wilayas, clinic types
models/           Clinic, Doctor, Appointment, ClinicUser, RateLimit,
                  SuperAdmin, Payment
components/
  landing/        data.js (copy), DashboardMock.js (illustration),
                  Faq.js (disclosure), LandingMotion.js (all GSAP)
bot/
  conversation.js pure state machine — testable without WhatsApp
  index.js        whatsapp-web.js transport
```

## Invariants — do not break these

**Double-booking is prevented by the database, not the application.** `Appointment` carries a unique index on `{ doctorId, startTime }`, partially filtered to `status: 'booked'`. Checking "is this free?" and then inserting is two operations and a WhatsApp booking can land between them. Mongo rejects the second write with code `11000`; callers translate that into "that slot was just taken". The partial filter is what lets a cancelled slot be rebooked.

**Availability is computed, never stored.** Clinic hours ÷ doctor slot length − booked appointments. There is deliberately no `Slot` collection; storing slots would mean pre-generating thousands of empty rows per doctor and keeping them in sync.

**A doctor's own hours override the clinic's entirely — they do not merge.** If `Doctor.hours` is non-empty, a weekday missing from it is a day off for that doctor even when the clinic is open. Merging would make the "Custom" toggle silently fall back to clinic hours on exactly the days someone deliberately left out.

**Times are stored UTC and interpreted in `Africa/Algiers` via a fixed +1 offset.** Algeria has no DST, so the offset is exact. Never build dates with `new Date(y, m, d, h)` — that uses the *server's* timezone, which is correct on a laptop in Algiers and wrong the moment it deploys anywhere else.

**Every tenant-scoped query filters by `clinicId`.** Reads go through `requireSession()`; writes go through the scoped helpers in `lib/actions.js`, which re-read the clinic from the session rather than trusting an id from the client.

**`lib/superadmin/` is the single, deliberate exception to that rule — and it stays there.** Those queries read every clinic because the platform owner needs a tenant list and an MRR figure. Nothing in `app/admin`, `app/[clinicSlug]`, `app/api` or `bot/` may import from `lib/superadmin/`; a cross-clinic read reachable from a clinic session is a tenant-isolation bug, not a shortcut. `grep -rn "lib/superadmin" app/admin app/api bot` must stay empty.

**Superadmin auth is a parallel implementation, not a role flag on `ClinicUser`.** Three separate things keep it apart: a different cookie (`clinicle_platform`), a `typ: 'superadmin'` claim that `lib/auth.js` rejects and `lib/superadmin/auth.js` requires, and a different collection so a token's subject id resolves in one or the other but never both. Do not "simplify" this into a shared session with `role: 'superadmin'` — a bug that widens clinic auth would then hand over every tenant.

**Every directional utility is logical.** `ps-`/`pe-`, `ms-`/`me-`, `border-s`/`border-e`, `text-start`/`text-end`, `start-`/`end-`. No `pl-`, `pr-`, `left-`, `right-`, `text-left`. Arabic mirrors the whole interface. `grep -rE 'className=.*(\bpl-|\bpr-|\bml-|\bmr-|text-left|text-right)' app components` must stay empty.

## Gotchas that have already cost time

**Mongoose returns Map fields as Maps even after `.lean()`.** React cannot pass a Map from a server component to a client one — it throws "Only plain objects can be passed to Client Components". Everything leaving the data layer goes through `plainHours()` in `lib/hours.js`.

**Dictionary values that are functions cannot cross to a client component.** `lib/i18n.js` mixes plain strings and interpolation functions (`todaySub: (n) => ...`). Server components must hand-pick plain strings when passing labels to client components, or use `{n}` placeholder templates. This has broken pages twice.

**`getAvailableSlots` accepts either `doctor._id` or `doctor.id`.** Serialised doctors carry `.id`; Mongoose documents carry `._id`. A version that only read `_id` silently matched nothing, so the public page offered every already-booked slot. Keep the fallback.

**Auth is checked in `app/admin/layout.js`, not middleware.** `jsonwebtoken` needs Node crypto, which the Edge runtime does not provide. Do not "fix" this by moving it to middleware without swapping to a Web Crypto JWT library.

**The locale lives in a cookie, not the URL.** A `/[locale]` route segment would collide with `/[clinicSlug]` at the root. Do not add one.

**Slugs are root-level routes.** A clinic slugged `admin`, `superadmin`, `api`, `login` or `get-started` would be permanently shadowed. `lib/onboarding.js` holds the reserved list; extend it whenever a new top-level route is added. `scripts/new-clinic.js` carries its own copy — update both.

**Subscription expiry is derived on read, never written by a job.** A clinic stored as `trialing` whose `trialEndsAt` has passed *is* expired, and only `effectiveStatus()` in `lib/billing.js` knows that. Read status through it; the raw `subscriptionStatus` field is stale by design. Clinics created before these fields existed have none of them and read as `trialing` with no deadline — expiring a paying customer by accident is the worse failure.

**Superadmin auth sits in `app/superadmin/(dash)/layout.js`, not `app/superadmin/layout.js`.** The login page lives in the same segment, so guarding the outer layout would redirect-loop it. The route group keeps the URLs at `/superadmin/dashboard` while leaving login outside the guard. Same Edge-runtime reason as `app/admin/layout.js` for not using middleware.

**The superadmin UI is pinned `dir="ltr"`.** It is English-only and internal, so it must not mirror when the owner's locale cookie is `ar`. The attribute sits on the wrapper in `app/superadmin/layout.js` — the utilities underneath stay logical, so the codebase-wide `pl-`/`pr-` grep still passes.

**The landing page is the one surface with no i18n.** `/` is English-only marketing copy; every other user-facing string still goes through `lib/i18n.js` in all three languages. The `landing` keys in the dictionary are left over from the old holding page and are currently unused.

**Landing motion is armed by an inline boot script, not by CSS alone.** `app/page.js` stamps `data-motion="ready"` on `<html>` before first paint; only then do the hidden start states in `globals.css` apply. The script deliberately does nothing when JavaScript is off or `prefers-reduced-motion: reduce` is set, so the page renders complete and static in both cases — nothing is ever gated behind an animation that never fires. That attribute is also why `app/layout.js` carries `suppressHydrationWarning`; removing it brings the hydration warning back.

**GSAP cannot reverse a CSS percentage transform.** The headline's start state is `translateY(110%)` in CSS, which GSAP reads back as pixels — animating `yPercent` to 0 then leaves the offset in place and the h1 never appears. `LandingMotion.js` re-sets it as a GSAP-owned `yPercent` first. This cost a debugging round.

**Grid items default to `min-width: auto`.** The utilization panel's watchlist card has a 359px min-content, which forced the single-column track wider than the panel itself below 400px — invisible only because the page root has `overflow-x-clip`. The `*:min-w-0` on that grid is load-bearing; the same trap applies to any new grid holding `whitespace-nowrap` content.

**`--color-lp-*` tokens are landing-page only.** They are a lighter, airier ramp than DESIGN.md's app palette and are prefixed so they cannot be reached for inside `/admin`. The mockup's own body (`#5C817C`, 4.30:1) and meta (`#7B9995`, 2.73:1) colours both failed AA and were darkened; the dark panels' gradient end stop was deepened for the same reason. Re-check contrast before changing any of them.

**A CSV without a UTF-8 BOM is unreadable in Excel here.** Without the leading `﻿`, Excel decodes the file as the local ANSI codepage and mangles every accented French and Arabic name — which is most of them. `buildCsv()` in `lib/export.js` prepends it and writes CRLF line endings. Do not "clean up" either.

**Exported CSV cells are neutralised against formula injection.** Patient names come from anonymous public bookings and land in a spreadsheet a receptionist opens. A name beginning `=` or `@` executes as a formula in Excel, so those get an apostrophe prefix. Signs followed by digits are deliberately left alone — `+213…` is a phone number. The XLSX path needs none of this: exceljs writes values as text.

**Poppins has no Arabic glyphs.** IBM Plex Sans Arabic is swapped in on `html[dir="rtl"]`. Removing that makes Arabic silently fall back to a system font.

**Atlas must allow `0.0.0.0/0`.** Vercel functions have dynamic IPs. A rotating mobile IP also breaks local dev — the symptom is `MongooseServerSelectionError`.

**The connection string must contain the database name.** `…mongodb.net/clinicle?…`, not `…mongodb.net/?…`. Without it Mongoose silently uses a database called `test` and everything appears empty.

## Rate limits

All counters live in MongoDB (`lib/rate-limit.js`) with a TTL index, not in process memory — serverless instances are short-lived and plural, so an in-memory counter resets on cold start and each instance enforces its own limit.

| Surface | Limit | Note |
|---|---|---|
| `POST /api/appointments` | 20/h per IP, 5/day per phone | phone is the precise one |
| `GET /api/clinics/[slug]` | 300/h per IP | booking page refetches per doctor/day |
| — on misses | 20/h per IP | guessing slugs is the enumeration signal |
| `POST /api/onboarding` | 5/day per IP, 2/day per phone | most expensive public write |
| `GET /api/onboarding/slug` | 120/h per IP | debounced keystrokes |
| login | 5/15min per email, 30/15min per IP | failures only; success clears it |
| superadmin login | 5/15min per email, 30/15min per IP | own scopes, so clinic failures cannot lock the owner out |

IP limits are deliberately loose: Algerian carriers use carrier-grade NAT heavily, so many real patients share one address. The per-phone and per-email limits do the real work.

**Authenticated dashboard routes are not rate limited**, and `/api/appointments/export` follows that. Every limiter above guards an anonymous surface; reaching an authenticated one already costs a valid staff session and exposes only that staff member's own clinic. Add a limiter here only if that stops being true.

## Conventions

- JavaScript, not TypeScript. App Router. `@/` maps to the project root.
- Tailwind v4 with `@theme` tokens in `app/globals.css`. Design tokens and rationale live in `DESIGN.md`; product register and anti-references in `PRODUCT.md`.
- Server components read Mongo directly. `/api/*` exists for the public booking page and the bot, not for the dashboard.
- Every user-facing string goes through `lib/i18n.js` in all three languages. English is the build-phase default; flip `DEFAULT_LOCALE=fr` to ship. **`/superadmin` is exempt** — it is internal-only, English, and imports nothing from `lib/i18n.js`.
- The Algerian working week is Sunday–Thursday, Saturday half day, **Friday closed**. Defaults everywhere assume this — never Mon–Fri.

## State

**Working:** dashboard (overview, day grid, doctor CRUD, settings, QR share card, password change), public booking page and API, self-serve onboarding wizard, manual `new-clinic` script, real auth, rate limiting on every public surface, EN/FR/AR with RTL, superadmin surface (clinics table, MRR estimate, manual trial extension and payment recording), CSV/XLSX appointment export. Deployed on Vercel from `main`.

**Not done:**
- **Chargily is not wired up.** `Payment` already has the shape a webhook needs — `method: 'chargily'` and a `status` transition are the only new values. Adding it should not change the model.
- **Clinics onboarded before subscriptions existed carry none of the fields.** They read as `trialing` with no deadline and contribute nothing to MRR. Either backfill them or set a date per clinic with "Extend trial".
- **`monthlyRate` has no editor.** Every clinic gets `DEFAULT_MONTHLY_RATE` from `lib/billing.js`; changing one means editing Mongo directly. Fine while the price is flat, which is what makes MRR an *estimate*.
- **No tests.** The `getAvailableSlots` bug above would have been caught by one assertion. `lib/availability.js` and `lib/booking.js` are the parts most worth covering.
- **The WhatsApp bot has never been connected to a real number.** The conversation state machine is tested end-to-end; the `whatsapp-web.js` transport is not. It is unofficial — numbers using it can be banned, so test on a spare SIM.
- **The landing page sells features the product does not have.** Revenue and payment tracking, patient records, no-show risk scoring, role-based access, multi-site — all are marketing copy from the supplied mockup, none are built. Its pricing (3 900 / 9 900 / 19 900 DA) also disagrees with `DEFAULT_MONTHLY_RATE` (2 500) in `lib/billing.js`, which is what the superadmin MRR figure uses. Reconcile both before sending the page to real clinics.
- No billing; no patient-facing cancellation; no email sending (onboarding shows credentials on screen rather than mailing them).
