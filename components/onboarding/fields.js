'use client';

export const FIELD =
  'w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-[14px] text-ink outline-none transition-colors duration-150 focus:border-brand disabled:bg-sunk disabled:text-faint';

export function Field({ label, hint, error, htmlFor, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-[12px] text-muted">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-[11.5px] text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[11.5px] text-faint">{hint}</p>
      ) : null}
    </div>
  );
}

export function Segmented({ options, value, onChange, name }) {
  return (
    <div
      role="group"
      aria-label={name}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`rounded-[var(--radius-control)] border px-3.5 py-2 text-[13px] transition-colors duration-150 ${
              active
                ? 'border-brand bg-brand text-white'
                : 'border-line bg-surface text-muted hover:border-brand hover:text-brand'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Open days plus a single open/close pair, which is how a clinic actually
 * thinks about its week. Per-day times would be more flexible and much slower
 * to fill in; a clinic with an unusual day can adjust it in Settings after.
 */
export function HoursEditor({
  weekdays,
  preset,
  openDays,
  openTime,
  closeTime,
  onPreset,
  onToggleDay,
  onTime,
  labels,
  idPrefix,
}) {
  return (
    <div className="flex flex-col gap-4">
      <Segmented
        name={labels.openDays}
        value={preset}
        onChange={onPreset}
        options={[
          { value: 'everyday', label: labels.presetEveryday },
          { value: 'weekdays', label: labels.presetWeekdays },
          { value: 'custom', label: labels.presetCustom },
        ]}
      />

      {preset === 'custom' && (
        <ul className="flex flex-wrap gap-2">
          {weekdays.map(({ key, label }) => {
            const on = Boolean(openDays[key]);
            return (
              <li key={key}>
                <label
                  className={`flex cursor-pointer items-center gap-2 rounded-[var(--radius-chip)] border px-3 py-2 text-[12.5px] transition-colors duration-150 ${
                    on
                      ? 'border-brand bg-brand-tint text-brand-strong'
                      : 'border-line bg-surface text-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => onToggleDay(key)}
                    className="size-3.5 accent-[var(--color-brand)]"
                  />
                  {label}
                </label>
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label={labels.opensAt} htmlFor={`${idPrefix}-open`}>
          <input
            id={`${idPrefix}-open`}
            type="time"
            value={openTime}
            onChange={(event) => onTime('openTime', event.target.value)}
            data-numeric
            className={FIELD}
          />
        </Field>
        <Field label={labels.closesAt} htmlFor={`${idPrefix}-close`}>
          <input
            id={`${idPrefix}-close`}
            type="time"
            value={closeTime}
            onChange={(event) => onTime('closeTime', event.target.value)}
            data-numeric
            className={FIELD}
          />
        </Field>
      </div>
    </div>
  );
}
