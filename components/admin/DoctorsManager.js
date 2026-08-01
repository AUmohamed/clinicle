'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';

import { createDoctor, updateDoctor, removeDoctor } from '@/lib/actions';
import { Meter } from './chips';

const SLOT_OPTIONS = [10, 15, 20, 30, 45, 60];

const FIELD =
  'w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-[13px] text-ink outline-none transition-colors duration-150 focus:border-brand';

function SubmitButton({ label }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-[var(--radius-control)] bg-brand px-4 py-2 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-50"
    >
      {label}
    </button>
  );
}

function DoctorForm({ doctor, labels, onDone }) {
  const action = doctor ? updateDoctor : createDoctor;
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    if (state?.ok) onDone(labels[state.action]);
  }, [state, onDone, labels]);

  return (
    <form action={formAction} className="card flex flex-col gap-3 p-5">
      {doctor && <input type="hidden" name="doctorId" value={doctor.id} />}

      <div>
        <label className="mb-1.5 block text-[11.5px] text-muted">
          {labels.name}
        </label>
        <input
          name="name"
          required
          autoFocus
          defaultValue={doctor?.name ?? ''}
          placeholder={labels.namePlaceholder}
          className={FIELD}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[11.5px] text-muted">
          {labels.specialty}
        </label>
        <input
          name="specialty"
          defaultValue={doctor?.specialty ?? ''}
          className={FIELD}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[11.5px] text-muted">
          {labels.slotDuration}
        </label>
        <select
          name="slotDurationMinutes"
          defaultValue={doctor?.slotDurationMinutes ?? 30}
          className={FIELD}
        >
          {SLOT_OPTIONS.map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} {labels.minutes}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-1 flex gap-2">
        <SubmitButton label={labels.save} />
        <button
          type="button"
          onClick={() => onDone(null)}
          className="rounded-[var(--radius-control)] border border-line px-4 py-2 text-[12.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
        >
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}

function DoctorCard({ doctor, labels, onEdit, onRemoved }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const result = await removeDoctor(doctor.id);
      setConfirming(false);
      onRemoved(
        result.ok
          ? labels.form.removed
          : result.reason === 'has_appointments'
            ? labels.form.hasAppointments
            : null
      );
    });
  }

  return (
    <article className="card flex flex-col gap-3.5 p-5">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[12.5px] font-semibold text-brand">
          {doctor.initials}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[13.5px] font-semibold">{doctor.name}</h2>
          <p className="truncate text-[11.5px] text-faint">{doctor.specialty}</p>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2 border-y border-line-soft py-3">
        <div>
          <dt className="text-[10.5px] text-faint">{labels.doctor.todayCount}</dt>
          <dd data-numeric className="mt-1 text-[15px] font-semibold">
            {doctor.booked}
          </dd>
        </div>
        <div>
          <dt className="text-[10.5px] text-faint">{labels.doctor.utilisation}</dt>
          <dd data-numeric className="mt-1 text-[15px] font-semibold">
            {doctor.slotCount > 0
              ? `${Math.round((doctor.booked / doctor.slotCount) * 100)}%`
              : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[10.5px] text-faint">{labels.doctor.nextFree}</dt>
          <dd data-numeric className="mt-1 text-[15px] font-semibold">
            {doctor.slotCount === 0
              ? '—'
              : (doctor.nextFree ?? labels.doctor.noneFree)}
          </dd>
        </div>
      </dl>

      {doctor.slotCount === 0 ? (
        <p className="text-[11.5px] text-faint">{labels.doctor.closedToday}</p>
      ) : (
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-[11px] text-faint">{doctor.slotLabel}</span>
            <span data-numeric className="text-[11px] text-faint">
              {doctor.window}
            </span>
          </div>
          <Meter value={doctor.booked} total={doctor.slotCount} />
        </div>
      )}

      <div className="mt-auto flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onEdit}
          className="rounded-[var(--radius-chip)] border border-line px-3 py-1.5 text-[11.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
        >
          {labels.form.edit}
        </button>
        {confirming ? (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={remove}
              className="rounded-[var(--radius-chip)] bg-danger px-3 py-1.5 text-[11.5px] font-medium text-white transition-opacity duration-150 disabled:opacity-50"
            >
              {labels.form.confirmRemove}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="text-[11.5px] text-faint transition-colors duration-150 hover:text-ink"
            >
              {labels.form.cancel}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-[var(--radius-chip)] border border-line px-3 py-1.5 text-[11.5px] text-muted transition-colors duration-150 hover:border-danger hover:text-danger"
          >
            {labels.form.remove}
          </button>
        )}
      </div>
    </article>
  );
}

export default function DoctorsManager({ doctors, labels }) {
  const router = useRouter();
  const [mode, setMode] = useState(null); // null | 'new' | doctorId
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  function done(message) {
    setMode(null);
    if (message) {
      setToast(message);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setMode('new')}
          className="rounded-[var(--radius-control)] bg-brand px-4 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong"
        >
          {labels.form.add}
        </button>
      </div>

      {doctors.length === 0 && mode !== 'new' ? (
        <div className="card flex flex-col items-center justify-center gap-2 px-6 py-20 text-center">
          <p className="text-[13px] font-medium">{labels.doctor.empty}</p>
          <p className="text-[12px] text-faint">{labels.doctor.emptyBody}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {mode === 'new' && (
            <DoctorForm doctor={null} labels={labels.form} onDone={done} />
          )}
          {doctors.map((doctor) =>
            mode === doctor.id ? (
              <DoctorForm
                key={doctor.id}
                doctor={doctor}
                labels={labels.form}
                onDone={done}
              />
            ) : (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                labels={labels}
                onEdit={() => setMode(doctor.id)}
                onRemoved={done}
              />
            )
          )}
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="animate-rise fixed bottom-6 left-1/2 z-50 max-w-[min(420px,90vw)] -translate-x-1/2 rounded-[15px] bg-brand-deep px-4 py-3 text-center text-[12.5px] text-white shadow-[0_12px_30px_rgba(14,74,69,.22)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
