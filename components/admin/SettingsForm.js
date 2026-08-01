'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';

import { saveClinicSettings } from '@/lib/actions';

const FIELD =
  'w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-[13px] text-ink outline-none transition-colors duration-150 focus:border-brand disabled:bg-sunk disabled:text-faint';

function SaveButton({ label }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-[var(--radius-control)] bg-brand px-5 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-50"
    >
      {label}
    </button>
  );
}

export default function SettingsForm({ clinic, weekdays, labels }) {
  const [state, formAction] = useActionState(saveClinicSettings, null);
  const [openDays, setOpenDays] = useState(() =>
    Object.fromEntries(
      weekdays.map(({ key }) => [key, Boolean(clinic.hours?.[key])])
    )
  );

  return (
    <form action={formAction} className="grid gap-4 xl:grid-cols-2">
      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-[15px] font-semibold">{labels.profile}</h2>

        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-[11.5px] text-muted"
          >
            {labels.name}
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={clinic.name}
            className={FIELD}
          />
          <p className="mt-1.5 text-[11px] text-faint">{labels.nameHint}</p>
        </div>

        <div>
          <label
            htmlFor="city"
            className="mb-1.5 block text-[11.5px] text-muted"
          >
            {labels.city}
          </label>
          <input
            id="city"
            name="city"
            defaultValue={clinic.city ?? ''}
            className={FIELD}
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-[11.5px] text-muted"
          >
            {labels.phone}
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            data-numeric
            defaultValue={clinic.phone ?? ''}
            className={FIELD}
          />
          <p className="mt-1.5 text-[11px] text-faint">{labels.phoneHint}</p>
        </div>

        <div>
          <span className="mb-1.5 block text-[11.5px] text-muted">
            {labels.slug}
          </span>
          <p
            data-numeric
            className="rounded-[var(--radius-control)] border border-line bg-sunk px-3 py-2.5 text-[13px] text-faint"
          >
            /{clinic.slug}
          </p>
        </div>

        <div className="flex-1">
          <label
            htmlFor="services"
            className="mb-1.5 block text-[11.5px] text-muted"
          >
            {labels.services}
          </label>
          <textarea
            id="services"
            name="services"
            rows={6}
            defaultValue={(clinic.services ?? []).join('\n')}
            className={`${FIELD} resize-y leading-relaxed`}
          />
          <p className="mt-1.5 text-[11px] text-faint">{labels.servicesHint}</p>
        </div>
      </section>

      <section className="card flex flex-col p-5">
        <h2 className="text-[15px] font-semibold">{labels.hours}</h2>
        <p className="mt-1 text-[11.5px] text-faint">{labels.hoursHint}</p>

        <ul className="mt-4 flex flex-col">
          {weekdays.map(({ key, label }) => {
            const isOpen = openDays[key];
            const hours = clinic.hours?.[key];

            return (
              <li
                key={key}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-line-soft py-2.5 last:border-b-0"
              >
                <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px]">
                  <input
                    type="checkbox"
                    name={`${key}.open`}
                    checked={isOpen}
                    onChange={(event) =>
                      setOpenDays((current) => ({
                        ...current,
                        [key]: event.target.checked,
                      }))
                    }
                    className="size-4 shrink-0 accent-[var(--color-brand)]"
                  />
                  <span className={isOpen ? '' : 'text-faint'}>{label}</span>
                </label>

                <input
                  type="time"
                  name={`${key}.from`}
                  aria-label={`${label} — ${labels.open}`}
                  defaultValue={hours?.open ?? '08:00'}
                  disabled={!isOpen}
                  required={isOpen}
                  data-numeric
                  className={`${FIELD} w-auto px-2.5 py-1.5 text-[12.5px]`}
                />
                <input
                  type="time"
                  name={`${key}.to`}
                  aria-label={`${label} — ${labels.close}`}
                  defaultValue={hours?.close ?? '16:00'}
                  disabled={!isOpen}
                  required={isOpen}
                  data-numeric
                  className={`${FIELD} w-auto px-2.5 py-1.5 text-[12.5px]`}
                />
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex items-center gap-3 border-t border-line-soft pt-4">
          <SaveButton label={labels.save} />
          {state?.ok && (
            <span role="status" className="text-[12px] text-brand">
              {labels.saved}
            </span>
          )}
        </div>
      </section>
    </form>
  );
}
