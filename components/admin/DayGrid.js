'use client';

import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  cancelAppointment,
  completeAppointment,
  restoreAppointment,
  moveAppointment,
} from '@/lib/actions';
import { formatTime, minutesIntoDay, parseMinutes, formatMinutes } from '@/lib/time';
import { StatusChip, SourceChip } from './chips';
import ExportMenu from './ExportMenu';

// 1.6px per minute keeps the shortest slot we support (15 min) at 24px —
// enough for one legible line. Anything tighter and columns collide.
const PX_PER_MINUTE = 1.6;
const BLOCK_GAP = 2;
// Below this height a block only has room for the patient name.
const TWO_LINE_HEIGHT = 34;

function blockHeight(minutes) {
  return Math.max(minutes * PX_PER_MINUTE - BLOCK_GAP, 16);
}

const BLOCK_STYLES = {
  booked: 'bg-brand text-white',
  completed: 'bg-done-tint text-done border border-line',
  cancelled: 'bg-danger-tint text-danger line-through',
};

export default function DayGrid({
  day,
  isToday,
  previousDate,
  nextDate,
  todayDate,
  dateLabel,
  closedBody,
  labels,
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState(null);
  const [toast, setToast] = useState(null);
  const closeRef = useRef(null);

  const { hours, doctors, appointments, slotsByDoctor } = day;

  const openMinutes = hours ? parseMinutes(hours.open) : 0;
  const closeMinutes = hours ? parseMinutes(hours.close) : 0;
  const bodyHeight = (closeMinutes - openMinutes) * PX_PER_MINUTE;

  const byDoctor = useMemo(() => {
    const map = Object.fromEntries(doctors.map((d) => [d.id, []]));
    for (const appointment of appointments) {
      if (map[appointment.doctorId]) map[appointment.doctorId].push(appointment);
    }
    return map;
  }, [doctors, appointments]);

  const takenByDoctor = useMemo(() => {
    const map = {};
    for (const appointment of appointments) {
      if (appointment.status === 'cancelled') continue;
      (map[appointment.doctorId] ??= new Set()).add(appointment.startTime);
    }
    return map;
  }, [appointments]);

  const selected = appointments.find((a) => a.id === selectedId) || null;

  const freeSlotsForSelected = useMemo(() => {
    if (!selected) return [];
    const taken = takenByDoctor[selected.doctorId] ?? new Set();
    return (slotsByDoctor[selected.doctorId] ?? []).filter(
      (slot) => !taken.has(slot)
    );
  }, [selected, slotsByDoctor, takenByDoctor]);

  useEffect(() => {
    if (!selected) return;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') setSelectedId(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function run(action, successMessage) {
    startTransition(async () => {
      const result = await action();
      if (result?.ok) {
        setToast(successMessage);
        setSelectedId(null);
        router.refresh();
      } else {
        setToast(
          result?.reason === 'taken' ? labels.toast.taken : labels.toast.error
        );
      }
    });
  }

  const timeMarks = [];
  for (let minute = openMinutes; minute <= closeMinutes; minute += 60) {
    timeMarks.push(minute);
  }

  const nowMinutes = isToday ? minutesIntoDay(new Date()) : null;
  const showNowLine =
    nowMinutes !== null && nowMinutes >= openMinutes && nowMinutes <= closeMinutes;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center overflow-hidden rounded-[var(--radius-control)] border border-line bg-surface">
          <Link
            href={`/admin/appointments?date=${previousDate}`}
            aria-label={labels.day.previous}
            className="border-e border-line px-3 py-2 text-[12px] text-muted transition-colors duration-150 hover:bg-line-soft"
          >
            <span aria-hidden className="rtl:hidden">
              ←
            </span>
            <span aria-hidden className="ltr:hidden">
              →
            </span>
          </Link>
          <span className="px-3.5 py-2 text-[12.5px] font-medium">{dateLabel}</span>
          <Link
            href={`/admin/appointments?date=${nextDate}`}
            aria-label={labels.day.next}
            className="border-s border-line px-3 py-2 text-[12px] text-muted transition-colors duration-150 hover:bg-line-soft"
          >
            <span aria-hidden className="rtl:hidden">
              →
            </span>
            <span aria-hidden className="ltr:hidden">
              ←
            </span>
          </Link>
        </div>

        {!isToday && (
          <Link
            href={`/admin/appointments?date=${todayDate}`}
            className="rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2 text-[12px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
          >
            {labels.day.today}
          </Link>
        )}

        <div className="flex flex-wrap items-center gap-3.5 text-[11.5px] text-faint ms-auto">
          {['booked', 'completed', 'cancelled'].map((status) => (
            <span key={status} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={`size-2.5 rounded-[3px] ${
                  status === 'booked'
                    ? 'bg-brand'
                    : status === 'completed'
                      ? 'bg-done-tint border border-line'
                      : 'bg-danger-tint'
                }`}
              />
              {labels.status[status]}
            </span>
          ))}
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 rounded-[3px] border border-amber-line bg-amber-tint"
            />
            {labels.day.free}
          </span>
        </div>

        <ExportMenu labels={labels.export} />
      </div>

      {!hours ? (
        <div className="card flex flex-col items-center justify-center gap-2 px-6 py-20 text-center">
          <p className="text-[13px] font-medium">{labels.day.closed}</p>
          <p className="text-[12px] text-faint">{closedBody}</p>
        </div>
      ) : doctors.length === 0 ? (
        <div className="card flex items-center justify-center px-6 py-20 text-center">
          <p className="text-[12.5px] text-faint">{labels.day.noDoctors}</p>
        </div>
      ) : (
        <div className="card min-h-[420px] flex-1 overflow-auto">
          <div
            className="min-w-max"
            style={{
              display: 'grid',
              gridTemplateColumns: `64px repeat(${doctors.length}, minmax(150px, 1fr))`,
            }}
          >
            <div className="sticky start-0 top-0 z-30 border-b border-line bg-surface" />
            {doctors.map((doctor) => (
              <div
                key={doctor.id}
                className="sticky top-0 z-20 border-b border-s border-line bg-surface px-3 py-2.5"
              >
                <div className="truncate text-[12px] font-semibold">
                  {doctor.name}
                </div>
                <div className="truncate text-[10.5px] text-faint">
                  {doctor.specialty}
                </div>
              </div>
            ))}

            <div
              className="sticky start-0 z-10 bg-surface"
              style={{ height: bodyHeight }}
            >
              <div className="relative h-full">
                {timeMarks.map((minute, index) => (
                  <span
                    key={minute}
                    data-numeric
                    // The first label sits flush with the top edge; centring it
                    // on the line would clip it against the scroll container.
                    className={`absolute inline-block px-2 text-[10.5px] text-faint ${
                      index === 0 ? '' : '-translate-y-1/2'
                    }`}
                    style={{ top: (minute - openMinutes) * PX_PER_MINUTE }}
                  >
                    {formatMinutes(minute)}
                  </span>
                ))}
              </div>
            </div>

            {doctors.map((doctor) => {
              const taken = takenByDoctor[doctor.id] ?? new Set();
              const free = (slotsByDoctor[doctor.id] ?? []).filter(
                (slot) => !taken.has(slot)
              );

              return (
                <div
                  key={doctor.id}
                  className="relative border-s border-line"
                  style={{ height: bodyHeight }}
                >
                  {timeMarks.map((minute) => (
                    <span
                      key={minute}
                      aria-hidden
                      className="absolute inset-x-0 border-t border-line-soft"
                      style={{ top: (minute - openMinutes) * PX_PER_MINUTE }}
                    />
                  ))}

                  {free.map((slot) => {
                    const start = minutesIntoDay(new Date(slot));
                    return (
                      <div
                        key={slot}
                        className="absolute inset-x-1 rounded-[9px] border border-dashed border-amber-line bg-amber-tint px-2 py-1"
                        style={{
                          top: (start - openMinutes) * PX_PER_MINUTE,
                          height: blockHeight(doctor.slotDurationMinutes),
                        }}
                      >
                        <span
                          data-numeric
                          className="text-[10px] leading-none text-amber"
                        >
                          {formatTime(new Date(slot))}
                        </span>
                      </div>
                    );
                  })}

                  {(byDoctor[doctor.id] ?? []).map((appointment) => {
                    const start = minutesIntoDay(new Date(appointment.startTime));
                    const height = blockHeight(doctor.slotDurationMinutes);

                    return (
                      <button
                        key={appointment.id}
                        type="button"
                        onClick={() => setSelectedId(appointment.id)}
                        className={`absolute inset-x-1 flex flex-col justify-center gap-0.5 overflow-hidden rounded-[9px] px-2 py-1 text-start transition-[filter] duration-150 hover:brightness-95 focus-visible:z-10 ${BLOCK_STYLES[appointment.status]}`}
                        style={{
                          top: (start - openMinutes) * PX_PER_MINUTE,
                          height,
                        }}
                      >
                        <span className="block truncate text-[11px] font-semibold leading-none">
                          {appointment.patientName}
                        </span>
                        {height >= TWO_LINE_HEIGHT && (
                          <span
                            data-numeric
                            className="block truncate text-[10px] leading-none opacity-80"
                          >
                            {formatTime(new Date(appointment.startTime))}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {showNowLine && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 z-[5] border-t-2 border-brand-lift"
                      style={{ top: (nowMinutes - openMinutes) * PX_PER_MINUTE }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-brand-deep/30"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedId(null);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={labels.detail.title}
            className="animate-drawer flex h-full w-[min(392px,100vw)] flex-col bg-sunk shadow-[var(--shadow-drawer)]"
          >
            <div className="flex items-start gap-3 border-b border-line px-5 py-5">
              <div className="min-w-0 flex-1">
                <StatusChip
                  status={selected.status}
                  label={labels.status[selected.status]}
                />
                <h2 className="mt-2.5 truncate text-[19px] font-semibold tracking-[-0.01em]">
                  {selected.patientName}
                </h2>
                <p data-numeric className="mt-0.5 text-[12px] text-faint">
                  {selected.patientPhone}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label={labels.detail.close}
                className="flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-chip)] border border-line bg-surface text-[14px] text-faint transition-colors duration-150 hover:bg-line-soft"
              >
                ×
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-[15px] border border-line-soft bg-surface p-3">
                  <dt className="text-[10.5px] text-faint">
                    {labels.detail.time}
                  </dt>
                  <dd
                    data-numeric
                    className="mt-1 text-[14px] font-semibold"
                  >
                    {formatTime(new Date(selected.startTime))}
                  </dd>
                </div>
                <div className="rounded-[15px] border border-line-soft bg-surface p-3">
                  <dt className="text-[10.5px] text-faint">
                    {labels.detail.doctor}
                  </dt>
                  <dd className="mt-1 truncate text-[12.5px] font-medium">
                    {doctors.find((d) => d.id === selected.doctorId)?.name}
                  </dd>
                </div>
                <div className="col-span-2 rounded-[15px] border border-line-soft bg-surface p-3">
                  <dt className="text-[10.5px] text-faint">
                    {labels.detail.source}
                  </dt>
                  <dd className="mt-1.5">
                    <SourceChip
                      source={selected.source}
                      label={labels.source[selected.source]}
                    />
                  </dd>
                </div>
              </dl>

              {selected.status !== 'cancelled' && (
                <div>
                  <h3 className="mb-2 text-[11px] uppercase tracking-[0.06em] text-faint">
                    {labels.detail.move}
                  </h3>
                  {freeSlotsForSelected.length === 0 ? (
                    <p className="text-[12px] text-faint">
                      {labels.detail.noSlots}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {freeSlotsForSelected.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          data-numeric
                          disabled={pending}
                          onClick={() =>
                            run(
                              () => moveAppointment(selected.id, slot),
                              labels.toast.moved
                            )
                          }
                          className="rounded-[var(--radius-chip)] border border-line bg-surface px-2.5 py-1.5 text-[12px] transition-colors duration-150 hover:border-brand hover:text-brand disabled:opacity-50"
                        >
                          {formatTime(new Date(slot))}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-2 border-t border-line bg-surface px-5 py-4">
              {selected.status === 'cancelled' ? (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () => restoreAppointment(selected.id),
                      labels.toast.restored
                    )
                  }
                  className="flex-1 rounded-[var(--radius-control)] bg-brand px-4 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-50"
                >
                  {labels.detail.reopen}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      run(
                        () => cancelAppointment(selected.id),
                        labels.toast.cancelled
                      )
                    }
                    className="rounded-[var(--radius-control)] border border-danger/25 px-3.5 py-2.5 text-[12.5px] text-danger transition-colors duration-150 hover:bg-danger-tint disabled:opacity-50"
                  >
                    {labels.detail.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={pending || selected.status === 'completed'}
                    onClick={() =>
                      run(
                        () => completeAppointment(selected.id),
                        labels.toast.completed
                      )
                    }
                    className="flex-1 rounded-[var(--radius-control)] bg-brand px-4 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-50"
                  >
                    {labels.detail.complete}
                  </button>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="animate-rise fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[15px] bg-brand-deep px-4 py-3 text-[12.5px] text-white shadow-[0_12px_30px_rgba(14,74,69,.22)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
