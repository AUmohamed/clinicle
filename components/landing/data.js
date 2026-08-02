// Copy and mock figures for the marketing page, kept out of the markup so the
// sections stay readable. English only — see the note in app/page.js.

export const NAV_LINKS = [
  { href: '#product', label: 'Product' },
  { href: '#intelligence', label: 'Utilization' },
  { href: '#flow', label: 'Booking' },
  { href: '#pricing', label: 'Pricing' },
];

export const STATS = [
  { value: 2, suffix: ' min', label: 'Average time to confirm an incoming booking' },
  { value: -31, suffix: '%', label: 'No-shows after the first month of reminders' },
  { value: 40, suffix: '', label: 'Doctors supported on a single clinic account' },
  { value: 3, suffix: '', label: 'Languages, including full right-to-left Arabic' },
];

export const FEATURES = [
  {
    title: 'Booking inbox',
    body: 'Online requests arrive as cards. Confirm, reschedule or decline without leaving the screen — the patient is notified either way.',
  },
  {
    title: 'Live calendar',
    body: 'Every doctor, every room, one grid. Drag to move an appointment; conflicts and double bookings are refused before they happen.',
  },
  {
    title: 'Doctor availability',
    body: 'Set working hours, leave and consultation lengths per doctor. The calendar and the booking page follow automatically.',
  },
  {
    title: 'Revenue that closes daily',
    body: 'Cash, card and insurance in one ledger. See revenue today, this month, and exactly what is still outstanding.',
  },
  {
    title: 'Patient records',
    body: 'History, balance, past visits and notes on one page — pulled up while the patient is still on the phone.',
  },
  {
    title: 'Roles that fit the staff',
    body: 'The receptionist books, the doctor sees their day, the owner sees the money. Nobody sees more than they should.',
  },
];

export const INTEL_POINTS = [
  'No-show risk scored from each patient’s own history, not a generic rule',
  'Gaps in the day surfaced with the waiting patients who could fill them',
  'Idle chair time converted into the revenue it cost you',
];

export const WATCHLIST = [
  {
    initials: 'AB',
    name: 'Amina Belhadj',
    reason: 'Missed 2 of last 3 · 14:30 today',
    tag: 'High risk',
    tone: 'red',
  },
  {
    initials: 'YK',
    name: 'Yacine Kaci',
    reason: 'Unconfirmed since Sunday',
    tag: 'Call',
    tone: 'amber',
  },
  {
    initials: 'SM',
    name: 'Salima Mahdi',
    reason: 'Balance 18 000 DA, 45 days',
    tag: 'Unpaid',
    tone: 'amber',
  },
  {
    initials: 'RT',
    name: 'Riad Tabet',
    reason: 'Gap 11:00–12:00 · Dr. Haddad free',
    tag: 'Fill slot',
    tone: 'green',
  },
];

export const WATCHLIST_TONES = {
  red: 'bg-lp-danger-tint text-lp-danger',
  amber: 'bg-lp-amber-tint text-lp-amber',
  green: 'bg-brand-tint text-brand-strong',
};

export const STEPS = [
  {
    num: 'Step 01',
    title: 'Find the patient',
    body: 'Type a name or a phone number. Existing patients arrive with their history and balance attached; new ones take three fields.',
    note: 'Search covers Arabic and Latin spellings',
  },
  {
    num: 'Step 02',
    title: 'Pick doctor & slot',
    body: 'Only real openings are shown, already filtered by the doctor’s hours, the service length and the room.',
    note: 'Conflicts are impossible by construction',
  },
  {
    num: 'Step 03',
    title: 'Confirm & collect',
    body: 'Price is filled from your service list. Confirm, take a deposit if you want, and the reminder is scheduled.',
    note: 'Patient notified in their language',
  },
];

export const LOCALE_CARDS = [
  { label: 'Consultation', value: '2 500 DA' },
  { label: 'Revenue today', value: '184 500 DA' },
  { label: 'Outstanding', value: '92 000 DA' },
  { label: 'Deposit taken', value: '1 000 DA' },
];

export const PLANS = [
  {
    name: 'Solo',
    badge: '',
    price: '3 900',
    meta: '1 doctor · unlimited receptionists',
    featured: false,
    cta: 'Choose Solo',
    items: [
      'Appointments, calendar & patient records',
      'Online booking inbox',
      'Daily revenue & payment tracking',
      'Arabic, French, English',
    ],
  },
  {
    name: 'Cabinet',
    badge: 'Most clinics',
    price: '9 900',
    meta: 'Up to 8 doctors',
    featured: true,
    cta: 'Start free trial',
    items: [
      'Everything in Solo',
      'Utilization intelligence & no-show risk',
      'Per-doctor revenue breakdown',
      'Role-based access for staff',
      'Monthly reports export',
    ],
  },
  {
    name: 'Center',
    badge: '',
    price: '19 900',
    meta: 'Up to 40 doctors · multi-site',
    featured: false,
    cta: 'Choose Center',
    items: [
      'Everything in Cabinet',
      'Multi-site consolidation',
      'Custom roles & audit log',
      'Priority support in Arabic & French',
    ],
  },
];

export const FAQS = [
  {
    q: 'Do we need to change how patients book with us?',
    a: 'No. Phone, walk-in and online bookings all land in the same inbox. Online bookings arrive from your existing booking page — Cliniclé receives them, you confirm or decline in one click.',
  },
  {
    q: 'How long does setup take?',
    a: 'About an afternoon. Add your doctors, their working hours and your service prices; patient records can be imported from a spreadsheet.',
  },
  {
    q: 'Can a doctor see other doctors’ revenue?',
    a: 'Only if you let them. Each role — admin, doctor, receptionist — sees a different dashboard, and revenue figures are admin-only by default.',
  },
  {
    q: 'Does it work with a slow connection?',
    a: 'Yes. The dashboard is light and keeps working through short outages, syncing when the connection returns.',
  },
  {
    q: 'What happens to our data if we leave?',
    a: 'Export everything — patients, appointments, payments — as CSV at any time, no request needed.',
  },
];

// ── Figures inside the dashboard illustration ──────────────────────────────
export const MOCK_NAV = [
  'Overview',
  'Appointments',
  'Doctors',
  'Patients',
  'Revenue',
  'Reports',
  'Settings',
];

export const MOCK_KPIS = [
  { label: 'Revenue today', value: 184500, display: '184 500', delta: '+8.2% vs avg', up: true },
  { label: 'Appointments', value: 38, display: '38', delta: '6 awaiting', up: false },
  { label: 'Outstanding', value: 92000, display: '92 000', delta: '5 patients', up: false },
  { label: 'Avg wait', value: 11, display: '11 min', delta: '−4 min', up: true, suffix: ' min' },
];

export const MOCK_UTIL = [
  { name: 'Dr. Belkacem', pct: 92 },
  { name: 'Dr. Meziane', pct: 78 },
  { name: 'Dr. Haddad', pct: 54 },
  { name: 'Dr. Saïdi', pct: 41 },
];

const SPARK_POINTS = [62, 71, 58, 84, 92, 78, 96, 88, 74, 90, 102, 95, 110, 118];
const SPARK_W = 640;
const SPARK_H = 150;

/** Same maths as the mockup: a 14-day revenue curve normalised into the box. */
function sparkPath() {
  const max = 130;
  const min = 40;
  return SPARK_POINTS.map((value, index) => {
    const x = (index / (SPARK_POINTS.length - 1)) * SPARK_W;
    const y = SPARK_H - ((value - min) / (max - min)) * (SPARK_H - 16) - 8;
    return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

export const SPARK_LINE = sparkPath();
export const SPARK_AREA = `${SPARK_LINE} L${SPARK_W} ${SPARK_H} L0 ${SPARK_H} Z`;
export const SPARK_VIEWBOX = `0 0 ${SPARK_W} ${SPARK_H}`;
