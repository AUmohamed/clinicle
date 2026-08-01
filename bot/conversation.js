import { formatTime, formatDateLabel } from '../lib/time.js';

const RESET_WORDS = [
  'cancel',
  'restart',
  'stop',
  'annuler',
  'recommencer',
  'إلغاء',
  'الغاء',
];

export function newState() {
  return { step: 'idle' };
}

function numbered(items) {
  return items.map((label, index) => `${index + 1}. ${label}`).join('\n');
}

function pick(text, list) {
  const index = Number(String(text).trim().replace(/[^\d]/g, ''));
  if (!Number.isInteger(index) || index < 1 || index > list.length) return null;
  return list[index - 1];
}

function doctorList(doctors) {
  return doctors.map((doctor) =>
    doctor.specialty ? `${doctor.name} — ${doctor.specialty}` : doctor.name
  );
}

async function offerTimes(state, deps) {
  const { doctors, t, freeSlots } = deps;
  const doctor = doctors.find((d) => d.id === state.doctorId);
  const slots = await freeSlots(doctor, state.date);

  if (slots.length === 0) {
    return {
      state: { ...state, step: 'day' },
      replies: [t.noSlots, `${t.chooseDay}\n${numbered(deps.dateLabels)}`],
    };
  }

  return {
    state: { ...state, step: 'time', slots },
    replies: [
      `${t.chooseTime}\n${numbered(slots.map((slot) => formatTime(new Date(slot))))}`,
    ],
  };
}

/**
 * Pure-ish conversation step: takes the current state and an incoming message,
 * returns the next state plus what to send back. Keeping WhatsApp out of here
 * means the whole booking flow can be exercised without a phone.
 */
export async function handleMessage({ state = newState(), text, deps }) {
  const { clinic, doctors, dates, locale, t } = deps;
  const message = String(text ?? '').trim();
  const lowered = message.toLowerCase();

  if (RESET_WORDS.includes(lowered)) {
    state = newState();
  }

  if (state.step === 'idle') {
    if (doctors.length === 0) {
      return { state: newState(), replies: [t.noDoctors] };
    }
    if (dates.length === 0) {
      return { state: newState(), replies: [t.closed] };
    }
    return {
      state: { step: 'doctor' },
      replies: [
        t.greeting(clinic.name),
        `${t.chooseDoctor}\n${numbered(doctorList(doctors))}`,
      ],
    };
  }

  if (state.step === 'doctor') {
    const doctor = pick(message, doctors);
    if (!doctor) {
      return {
        state,
        replies: [
          t.invalidChoice,
          `${t.chooseDoctor}\n${numbered(doctorList(doctors))}`,
        ],
      };
    }
    return {
      state: { step: 'day', doctorId: doctor.id },
      replies: [`${t.chooseDay}\n${numbered(deps.dateLabels)}`],
    };
  }

  if (state.step === 'day') {
    const date = pick(message, dates);
    if (!date) {
      return {
        state,
        replies: [t.invalidChoice, `${t.chooseDay}\n${numbered(deps.dateLabels)}`],
      };
    }
    return offerTimes({ ...state, date }, deps);
  }

  if (state.step === 'time') {
    const slot = pick(message, state.slots ?? []);
    if (!slot) {
      return {
        state,
        replies: [
          t.invalidChoice,
          `${t.chooseTime}\n${numbered((state.slots ?? []).map((s) => formatTime(new Date(s))))}`,
        ],
      };
    }
    return { state: { ...state, step: 'name', slot }, replies: [t.askName] };
  }

  if (state.step === 'name') {
    if (message.length < 2) {
      return { state, replies: [t.askName] };
    }

    const result = await deps.book({
      doctorId: state.doctorId,
      startTime: state.slot,
      patientName: message,
    });

    if (result.ok) {
      const when = `${formatDateLabel(state.date, locale)} ${formatTime(
        new Date(result.appointment.startTime)
      )}`;
      return {
        state: newState(),
        replies: [t.confirmed(result.appointment.doctorName, when)],
      };
    }

    // Someone took the slot mid-conversation — offer the day's remaining times
    // rather than dropping the patient back to the start.
    if (result.reason === 'taken' || result.reason === 'invalid_slot') {
      const next = await offerTimes({ ...state, step: 'time' }, deps);
      return { state: next.state, replies: [t.taken, ...next.replies] };
    }

    return { state, replies: [t.error] };
  }

  return { state: newState(), replies: [t.help] };
}
