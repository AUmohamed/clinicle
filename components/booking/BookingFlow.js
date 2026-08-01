'use client';

import { useEffect, useState } from 'react';

import { formatTime, formatDateLabel } from '@/lib/time';

function Section({ title, children }) {
  return (
    <section className="animate-rise">
      <h2 className="mb-3 text-[14px] font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Choice({ selected, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`rounded-[var(--radius-control)] border px-3.5 py-2.5 text-[13px] transition-colors duration-150 ${
        selected
          ? 'border-brand bg-brand text-white'
          : 'border-line bg-surface text-ink hover:border-brand hover:text-brand'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

export default function BookingFlow({ slug, doctors, dates, locale, t }) {
  const [doctorId, setDoctorId] = useState(doctors.length === 1 ? doctors[0].id : '');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [slots, setSlots] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [booked, setBooked] = useState(null);

  // Resetting slots is the job of the handlers below, which know a choice
  // changed. This effect only fetches.
  useEffect(() => {
    if (!doctorId || !date) return;

    let cancelled = false;

    fetch(
      `/api/clinics/${slug}?doctorId=${encodeURIComponent(doctorId)}&date=${date}`,
      { cache: 'no-store' }
    )
      .then((response) => response.json())
      .then((body) => {
        if (!cancelled) setSlots(body.slots ?? []);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, doctorId, date]);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          doctorId,
          startTime: slot,
          patientName: form.get('patientName'),
          patientPhone: form.get('patientPhone'),
        }),
      });

      const body = await response.json();

      if (response.ok) {
        setBooked(body.appointment);
        return;
      }

      if (body.error === 'rate_limited') {
        setError(t.rateLimited);
        return;
      }

      // A 409 means the slot went while this patient was typing, so the
      // times are refetched rather than leaving a stale grid on screen.
      if (body.error === 'taken' || body.error === 'invalid_slot') {
        setError(body.error === 'taken' ? t.taken : t.invalid);
        setSlot('');
        const refreshed = await fetch(
          `/api/clinics/${slug}?doctorId=${doctorId}&date=${date}`,
          { cache: 'no-store' }
        ).then((r) => r.json());
        setSlots(refreshed.slots ?? []);
      } else {
        setError(t.error);
      }
    } catch {
      setError(t.error);
    } finally {
      setSubmitting(false);
    }
  }

  if (booked) {
    return (
      <div className="card animate-rise p-6 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-tint text-[18px] text-brand">
          ✓
        </div>
        <h2 className="mt-4 text-[19px] font-semibold">{t.successTitle}</h2>
        <p className="mt-2 text-[13px] text-muted">
          {booked.doctorName} — {formatDateLabel(date, locale)}{' '}
          <span data-numeric>{formatTime(new Date(booked.startTime))}</span>
        </p>
        <p className="mt-3 text-[12px] text-faint">{t.successNote}</p>
        <button
          type="button"
          onClick={() => {
            setBooked(null);
            setSlot('');
            setDate('');
          }}
          className="mt-5 rounded-[var(--radius-control)] border border-line px-4 py-2.5 text-[12.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
        >
          {t.another}
        </button>
      </div>
    );
  }

  if (doctors.length === 0) {
    return (
      <div className="card p-6 text-center text-[13px] text-muted">
        {t.noDoctors}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <Section title={t.chooseDoctor}>
        <div className="flex flex-wrap gap-2">
          {doctors.map((doctor) => (
            <Choice
              key={doctor.id}
              selected={doctor.id === doctorId}
              onClick={() => {
                setDoctorId(doctor.id);
                setDate('');
                setSlot('');
                setSlots(null);
              }}
            >
              <span className="block font-medium">{doctor.name}</span>
              {doctor.specialty && (
                <span
                  className={`block text-[11px] ${
                    doctor.id === doctorId ? 'text-white/75' : 'text-faint'
                  }`}
                >
                  {doctor.specialty}
                </span>
              )}
            </Choice>
          ))}
        </div>
      </Section>

      {doctorId && (
        <Section title={t.chooseDay}>
          <div className="flex flex-wrap gap-2">
            {dates.map((option) => (
              <Choice
                key={option}
                selected={option === date}
                onClick={() => {
                  setDate(option);
                  setSlot('');
                  setSlots(null);
                }}
              >
                {formatDateLabel(option, locale)}
              </Choice>
            ))}
          </div>
        </Section>
      )}

      {doctorId && date && (
        <Section title={t.chooseTime}>
          {slots === null ? (
            <div className="flex flex-wrap gap-2" aria-busy="true">
              {Array.from({ length: 8 }).map((_, index) => (
                <span
                  key={index}
                  className="h-10 w-20 animate-pulse rounded-[var(--radius-control)] bg-line-soft"
                />
              ))}
            </div>
          ) : slots.length === 0 ? (
            <p className="text-[13px] text-muted">{t.noSlots}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {slots.map((option) => (
                <Choice
                  key={option}
                  selected={option === slot}
                  onClick={() => setSlot(option)}
                >
                  <span data-numeric>{formatTime(new Date(option))}</span>
                </Choice>
              ))}
            </div>
          )}
        </Section>
      )}

      {slot && (
        <Section title={t.yourDetails}>
          <form onSubmit={submit} className="card flex flex-col gap-4 p-5">
            <div>
              <label
                htmlFor="patientName"
                className="mb-1.5 block text-[12px] text-muted"
              >
                {t.name}
              </label>
              <input
                id="patientName"
                name="patientName"
                required
                autoComplete="name"
                className="w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-[14px] outline-none transition-colors duration-150 focus:border-brand"
              />
            </div>

            <div>
              <label
                htmlFor="patientPhone"
                className="mb-1.5 block text-[12px] text-muted"
              >
                {t.phone}
              </label>
              <input
                id="patientPhone"
                name="patientPhone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                data-numeric
                className="w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-[14px] outline-none transition-colors duration-150 focus:border-brand"
              />
              <p className="mt-1.5 text-[11.5px] text-faint">{t.phoneHint}</p>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-[var(--radius-control)] bg-danger-tint px-3 py-2.5 text-[12.5px] text-danger"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-[var(--radius-control)] bg-brand px-5 py-3 text-[13.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-60"
            >
              {submitting ? t.confirming : t.confirm}
            </button>
          </form>
        </Section>
      )}
    </div>
  );
}
