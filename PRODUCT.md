# Product

## Register

product

## Users

Clinic staff in Algeria — reception desks and clinic owners, across all medical specialties. They work in short bursts between patients, on a desktop at a front desk, often with someone standing in front of them. The job: see who is coming today, handle a booking that arrived overnight by WhatsApp, and move or cancel an appointment without hunting for it.

Patients never see this surface. It is B2B, one clinic per login.

## Product Purpose

Cliniclé replaces the paper appointment book. Bookings arrive from two channels — WhatsApp and a public booking link — and land in one place. Success is a receptionist trusting the screen more than the notebook, and never double-booking a doctor.

## Brand Personality

Calm, clinical, unhurried. Not "medtech" — no hard blues, no alarm-red dashboards, no charts that imply the clinic is a trading floor. The interface should feel like a well-kept clinic: quiet, ordered, warm at the edges.

Three words: composed, legible, trustworthy.

## Anti-references

- Hospital ERP software (Cerner, dense grey grids, 11px everything)
- Consumer health apps with cheerful illustrations and rounded mascots
- Analytics-heavy SaaS dashboards where every screen opens with four KPI tiles and a sparkline
- Anything that surfaces revenue or patient risk scores — out of scope and out of character

## Design Principles

1. **The day is the object.** The primary screen is one day across all doctors. Everything else is secondary navigation to that.
2. **Both channels look equal.** A WhatsApp booking and a web booking are the same appointment. Source is a fact, not a category of trust.
3. **Density without noise.** Staff scan, they don't read. Tabular numerals, tight rows, generous hit targets.
4. **Arabic is not a translation layer.** The interface mirrors. Every spacing and border decision is logical, never physical.
5. **Only show what the data can prove.** No estimated revenue, no no-show risk, no invented metrics.

## Accessibility & Inclusion

WCAG 2.1 AA. Body text ≥4.5:1 — the mockup's `#6E8C88` on white passes at 4.6:1 but fails on tinted surfaces, so muted text sits on white only. Full RTL support for Arabic including mirrored layout and an Arabic-capable typeface. All appointment states carry a text label, never colour alone. Reduced-motion alternatives for every transition.
