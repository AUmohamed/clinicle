# Cliniclé

Multi-tenant appointment booking for clinics in Algeria. One codebase serves every clinic; a clinic is a row in MongoDB plus a slug, not a separate deployment.

Three surfaces share one backend and one database:

1. **Admin dashboard** (`/admin`) — clinic staff manage the day.
2. **Public booking page** (`/[clinicSlug]`) — patients pick a slot directly.
3. **WhatsApp booking** — patients book by messaging the clinic.

All three write to the same `Appointment` collection, so a slot taken on WhatsApp is unavailable on the web link.

## Stack

Next.js (App Router) · MongoDB via Mongoose · Tailwind CSS v4 · JavaScript

## Setup

```bash
npm install
cp .env.example .env.local   # fill in MONGODB_URI and JWT_SECRET
npm run seed                 # creates a test clinic, doctors and appointments
npm run dev
```

Then open http://localhost:3000/admin.

`npm run seed` creates **Clinique El Nour** (`/el-nour`) with three doctors on 30 / 20 / 15-minute slots, Algerian opening hours (Sunday–Thursday, half day Saturday, closed Friday), and a staff login of `admin@elnour.dz` / `clinicle123`.

## How it fits together

- **`lib/mongodb.js`** — cached connection. Required: Next.js API routes run serverless-style, and reconnecting per request exhausts Atlas's 500-connection limit fast.
- **`lib/availability.js`** — the slot engine. Availability is *computed* (clinic hours ÷ doctor slot length − booked appointments), never stored. There is deliberately no `Slot` collection.
- **`lib/queries.js`** — dashboard reads. Server components query Mongo directly; `/api/*` is for the public page and the WhatsApp bot.
- **`lib/actions.js`** — writes. Every mutation re-reads the clinic from the session and filters by `clinicId`, so an id from another tenant can't be touched.
- **`lib/session.js`** — **stubbed** during development, returns the seeded clinic. Real JWT verification replaces this one file.
- **`lib/i18n.js`** — English, French and Arabic. Locale lives in a cookie, not the URL, to avoid colliding with the `/[clinicSlug]` route.

## Two things that matter

**Double-booking is prevented by the database, not the application.** `Appointment` carries a unique index on `{ doctorId, startTime }`, partially filtered to `status: 'booked'`. Checking "is this free?" and then inserting is two operations, and a WhatsApp booking can land between them. Mongo rejects the second write with error `11000`; the UI turns that into "that slot was just taken". The partial filter is what lets a cancelled slot be rebooked.

**Times are stored UTC, interpreted in `Africa/Algiers`.** Algeria is UTC+1 year-round with no DST, so a fixed offset is exact. Building dates with `new Date(y, m, d, h)` would use the *server's* timezone — correct locally, wrong the moment this deploys outside Algeria.

## RTL

Arabic mirrors the entire interface. Every directional utility in the codebase is logical (`ps-`/`pe-`, `ms-`/`me-`, `border-s`/`border-e`, `text-start`) — no `pl-`, `pr-`, `left-`, `right-`. Poppins has no Arabic glyphs, so IBM Plex Sans Arabic is swapped in on `html[dir="rtl"]`.

## Scripts

| | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | production build |
| `npm run seed` | reset and reseed the test clinic |
| `npm run lint` | eslint |
