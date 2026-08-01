import wweb from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';

import dbConnect from '../lib/mongodb.js';
import {
  loadPublicClinic,
  bookableDates,
  freeSlotsFor,
  createBooking,
} from '../lib/booking.js';
import { getDictionary, DEFAULT_LOCALE } from '../lib/i18n.js';
import { formatDateLabel } from '../lib/time.js';
import { handleMessage, newState } from './conversation.js';

const { Client, LocalAuth } = wweb;

const CLINIC_SLUG = process.env.CLINIC_SLUG || process.env.DEV_CLINIC_SLUG || 'el-nour';
const LOCALE = process.env.BOT_LOCALE || DEFAULT_LOCALE;
const IDLE_TIMEOUT_MS = 30 * 60_000;
// The web page can show a three-week horizon in a grid; a numbered list in a
// chat cannot. Seven open days is about as much as anyone will read.
const BOT_DAY_CHOICES = 7;

// One in-memory conversation per phone number. A restart loses half-finished
// conversations, which is the right trade for the MVP: nothing is written to
// the database until the patient confirms.
const conversations = new Map();

function getConversation(chatId) {
  const existing = conversations.get(chatId);
  if (existing && Date.now() - existing.touched < IDLE_TIMEOUT_MS) {
    existing.touched = Date.now();
    return existing.state;
  }
  const fresh = { state: newState(), touched: Date.now() };
  conversations.set(chatId, fresh);
  return fresh.state;
}

function setConversation(chatId, state) {
  conversations.set(chatId, { state, touched: Date.now() });
}

function phoneFrom(chatId) {
  return `+${chatId.split('@')[0]}`;
}

async function buildDeps(phone) {
  const loaded = await loadPublicClinic(CLINIC_SLUG);
  if (!loaded) throw new Error(`No clinic with slug "${CLINIC_SLUG}"`);

  const { clinic, doctors } = loaded;
  const dates = bookableDates(clinic).slice(0, BOT_DAY_CHOICES);

  return {
    clinic,
    doctors,
    dates,
    dateLabels: dates.map((date) => formatDateLabel(date, LOCALE)),
    locale: LOCALE,
    t: getDictionary(LOCALE).bot,
    freeSlots: (doctor, date) => freeSlotsFor(clinic, doctor, date),
    book: ({ doctorId, startTime, patientName }) =>
      createBooking({
        slug: CLINIC_SLUG,
        doctorId,
        startTime,
        patientName,
        patientPhone: phone,
        source: 'whatsapp',
      }),
  };
}

const client = new Client({
  authStrategy: new LocalAuth({ dataPath: './bot/.session' }),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

client.on('qr', (qr) => {
  console.log('\nScan this with the clinic phone (WhatsApp → Linked devices):\n');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log(`Bot ready — answering for clinic "${CLINIC_SLUG}" in ${LOCALE}.`);
});

client.on('auth_failure', (message) => {
  console.error('Authentication failed:', message);
});

client.on('disconnected', (reason) => {
  console.error('Disconnected:', reason);
});

client.on('message', async (message) => {
  // Ignore group chats and status broadcasts; this bot only handles 1:1.
  if (message.from.endsWith('@g.us') || message.isStatus) return;

  const chatId = message.from;

  try {
    const deps = await buildDeps(phoneFrom(chatId));
    const { state, replies } = await handleMessage({
      state: getConversation(chatId),
      text: message.body,
      deps,
    });

    setConversation(chatId, state);
    for (const reply of replies) {
      await client.sendMessage(chatId, reply);
    }
  } catch (err) {
    console.error('Failed to handle message:', err);
    await client.sendMessage(chatId, getDictionary(LOCALE).bot.error);
  }
});

await dbConnect();
await client.initialize();
