# Cliniclé

## Overview
Cliniclé is a multi-tenant appointment booking system for clinics across Algeria, covering all medical specialties (not limited to dentistry). It's a B2B product sold clinic-by-clinic — each clinic gets its own private booking setup, not a shared patient-facing marketplace/directory.

The MVP has three pieces sharing one backend and one database:
1. **Admin web dashboard** — where clinic staff manage the clinic.
2. **WhatsApp booking automation** — patients book appointments by messaging the clinic's WhatsApp.
3. **Public booking link** — a web page patients without WhatsApp can use, or that a clinic can post to its own Instagram/Google Business/QR code.

All three read and write to the same appointments data, so a slot booked through WhatsApp is unavailable on the web link and vice versa — no double-booking between channels.

Native iOS/Android patient apps are explicitly out of scope for the MVP.

## Stack
- **Next.js** (App Router) — handles the public booking pages, the admin dashboard, and the API routes in one app.
- **MongoDB** (via Mongoose) — single database, multi-tenant by `clinicId`/`clinic slug`.
- **Tailwind CSS** — styling for both the admin dashboard and the public booking page.

## Multi-tenant architecture
One codebase serves every clinic. A clinic is not a separate deployment — it's a row in the database plus a slug.

- Public booking page lives at a dynamic route: `/[clinicSlug]` (e.g. `clinicle.com/ennour`, `clinicle.com/amrani`).
- The page fetches that clinic's data (services, doctors, open slots) from MongoDB based on the slug in the URL — same component, different data per clinic.
- Onboarding a new clinic means creating a new `Clinic` document via the admin side — no new code, no new deploy.

## Suggested project structure
```
/app
  /[clinicSlug]          → public patient booking page (dynamic route)
  /admin
    /login
    /dashboard           → (scope defined separately — do not assume structure)
  /api
    /clinics/[slug]      → GET clinic info + available slots
    /appointments        → POST (create), GET (list, scoped to logged-in clinic)
    /whatsapp/webhook    → incoming WhatsApp messages/events
/lib
  mongodb.js             → cached DB connection (required for Next.js serverless routes)
  whatsapp.js            → WhatsApp client/session handling
/models
  Clinic.js
  Doctor.js
  Appointment.js
```

## Core data model
```js
// Clinic
{
  name: String,
  slug: { type: String, unique: true, index: true },
  city: String,
  services: [String],
  hours: Map, // per weekday: { open, close }
}

// Doctor
{
  clinicId: { type: ObjectId, ref: 'Clinic', index: true },
  name: String,
  specialty: String,
  slotDurationMinutes: { type: Number, default: 30 }, // fixed-length slots for MVP
}

// Appointment
{
  clinicId: { type: ObjectId, ref: 'Clinic', index: true },
  doctorId: { type: ObjectId, ref: 'Doctor' },
  patientName: String,
  patientPhone: String,
  startTime: Date,
  status: { type: String, enum: ['booked', 'cancelled', 'completed'], default: 'booked' },
  source: { type: String, enum: ['web', 'whatsapp'], default: 'web' },
}
```

## Admin dashboard
Where clinic staff manage doctors, hours, services, and view/manage incoming appointments regardless of source (WhatsApp or web link). **Detailed scope and screens are defined separately — build only what's specified elsewhere, don't infer additional features here.**

## WhatsApp booking automation
Patients book by messaging the clinic's WhatsApp number directly — no app download, no account creation.

- Use `whatsapp-web.js` (free, unofficial library) for the MVP rather than Meta's official WhatsApp Business API, which requires business verification and per-message costs — not worth it before the idea is validated with a real clinic.
- Conversation flow: patient messages → bot greets and shows the clinic's services/doctors → shows available slots → patient replies to pick one → appointment is created in the same `Appointment` collection used by the web page and admin dashboard.
- Clinic staff sees WhatsApp-sourced bookings in the same dashboard as web-sourced ones (`source: 'whatsapp'` field distinguishes them if needed).

## Public booking link
The web fallback for patients without WhatsApp, or for clinics who want a bookable link/button on their own existing website, Instagram bio, Google Business profile, or a QR code at their front desk.

- Route: `/[clinicSlug]`
- Fetches the clinic's live data by slug (services, doctors, open slots) and lets the patient pick a slot directly.
- Same booking logic/API as WhatsApp — writes to the same `Appointment` collection, so slots stay in sync across both channels.

## Key technical notes
- **MongoDB connection caching is required.** Next.js API routes run in a serverless-like model — connecting to Mongo on every request without caching the connection will exhaust connections fast. Use the standard cached-connection-in-a-global-variable pattern in `lib/mongodb.js`.
- **Auth is B2B-only** — clinics log into their own dashboard; there's no patient account system. Simple JWT in an httpOnly cookie with bcrypt-hashed passwords is sufficient; no need for a full auth library.
- Keep appointment slots fixed-duration per doctor for the MVP — no variable-length services yet.
