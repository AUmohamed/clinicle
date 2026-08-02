'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

import { FIELD, Field, Segmented, HoursEditor } from './fields';

const SLOT_DURATIONS = [15, 30, 45, 60];
const WORKWEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'];

function daysForPreset(preset, weekdayKeys) {
  if (preset === 'everyday') {
    return Object.fromEntries(weekdayKeys.map((key) => [key, true]));
  }
  if (preset === 'weekdays') {
    return Object.fromEntries(weekdayKeys.map((key) => [key, WORKWEEK.includes(key)]));
  }
  return {};
}

function buildHours(openDays, openTime, closeTime) {
  return Object.fromEntries(
    Object.entries(openDays)
      .filter(([, on]) => on)
      .map(([day]) => [day, { open: openTime, close: closeTime }])
  );
}

function newDoctor(specialty) {
  return {
    key: crypto.randomUUID(),
    name: '',
    specialty,
    useClinicHours: true,
    preset: 'weekdays',
    openDays: {},
    openTime: '08:00',
    closeTime: '16:00',
    slotDurationMinutes: 30,
  };
}

export default function Wizard({ t, wilayas, weekdays, clinicTypes }) {
  const weekdayKeys = useMemo(() => weekdays.map((d) => d.key), [weekdays]);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [created, setCreated] = useState(null);
  const [touched, setTouched] = useState(false);

  const [account, setAccount] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    clinicName: '',
    type: 'generalist',
    city: '',
    phone: '',
  });

  const [hours, setHours] = useState({
    preset: 'weekdays',
    openDays: daysForPreset('weekdays', weekdayKeys),
    openTime: '08:00',
    closeTime: '16:00',
  });

  const [doctors, setDoctors] = useState(() => [
    newDoctor(t.typeOptions.generalist),
  ]);

  // The result carries the name it was fetched for. "Checking" is then derived
  // by comparing it to what is in the box, rather than being a second piece of
  // state the effect has to set.
  const [slugResult, setSlugResult] = useState(null);
  const clinicName = account.clinicName.trim();
  const slugReady = slugResult?.name === clinicName;

  // Debounced so it fires once the owner stops typing, not per keystroke.
  useEffect(() => {
    if (!clinicName) return;

    const timer = setTimeout(() => {
      fetch(`/api/onboarding/slug?name=${encodeURIComponent(clinicName)}`)
        .then((r) => r.json())
        .then((body) =>
          setSlugResult({
            name: clinicName,
            slug: body.slug,
            available: body.available,
          })
        )
        .catch(() => {});
    }, 450);

    return () => clearTimeout(timer);
  }, [clinicName]);

  const errors = useMemo(() => {
    const e = {};
    if (!account.email.includes('@')) e.email = t.errEmail;
    if (account.password.length < 8) e.password = t.errPasswordShort;
    if (account.password !== account.confirmPassword) {
      e.confirmPassword = t.errPasswordMatch;
    }
    if (!account.clinicName.trim()) e.clinicName = t.errRequired;
    if (!account.city) e.city = t.errRequired;
    if (account.phone.replace(/\D/g, '').length < 8) e.phone = t.errPhone;

    const anyDay = Object.values(hours.openDays).some(Boolean);
    if (!anyDay || hours.openTime >= hours.closeTime) e.hours = t.errHours;

    if (doctors.length === 0 || doctors.some((d) => !d.name.trim())) {
      e.doctors = t.errDoctors;
    }
    return e;
  }, [account, hours, doctors, t]);

  const stepValid = {
    1: !['email', 'password', 'confirmPassword', 'clinicName', 'city', 'phone'].some(
      (k) => errors[k]
    ),
    2: !errors.hours,
    3: !errors.doctors,
    4: Object.keys(errors).length === 0,
  };

  function setHoursPreset(preset) {
    setHours((h) => ({
      ...h,
      preset,
      openDays: preset === 'custom' ? h.openDays : daysForPreset(preset, weekdayKeys),
    }));
  }

  function updateDoctor(key, patch) {
    setDoctors((list) =>
      list.map((d) => (d.key === key ? { ...d, ...patch } : d))
    );
  }

  async function submit() {
    setSubmitting(true);
    setFormError(null);

    try {
      const response = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: account.email,
          password: account.password,
          clinicName: account.clinicName,
          type: account.type,
          city: account.city,
          phone: account.phone,
          hours: buildHours(hours.openDays, hours.openTime, hours.closeTime),
          doctors: doctors.map((d) => ({
            name: d.name,
            specialty: d.specialty,
            slotDurationMinutes: d.slotDurationMinutes,
            useClinicHours: d.useClinicHours,
            hours: d.useClinicHours
              ? undefined
              : buildHours(d.openDays, d.openTime, d.closeTime),
          })),
        }),
      });

      const body = await response.json();

      if (response.ok) {
        setCreated(body.clinic);
        return;
      }
      if (body.error === 'email_taken') setFormError(t.errEmailTaken);
      else if (body.error === 'rate_limited') setFormError(t.errRateLimited);
      else setFormError(t.errGeneric);
    } catch {
      setFormError(t.errGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <div className="card animate-rise p-6 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-tint text-[18px] text-brand">
          ✓
        </div>
        <h2 className="mt-4 text-[20px] font-semibold">{t.successTitle}</h2>
        <p className="mt-2 text-[13px] text-muted">{t.successBody}</p>
        <p
          data-numeric
          className="mt-4 truncate rounded-[var(--radius-control)] border border-line bg-sunk px-3 py-2.5 text-[13px]"
        >
          /{created.slug}
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-[var(--radius-control)] bg-brand px-5 py-3 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong"
        >
          {t.goToDashboard}
        </Link>
      </div>
    );
  }

  const show = (key) => (touched ? errors[key] : undefined);

  return (
    <div className="flex flex-col gap-5">
      <ol className="flex flex-wrap gap-x-2 gap-y-1 text-[12px]">
        {t.steps.map((label, index) => {
          const n = index + 1;
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={
                  n === step
                    ? 'font-medium text-brand'
                    : n < step
                      ? 'text-muted'
                      : 'text-faint'
                }
              >
                {label}
              </span>
              {n < t.steps.length && (
                <span aria-hidden className="text-faint">
                  ·
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="card flex flex-col gap-4 p-5 sm:p-6">
        {step === 1 && (
          <>
            <header>
              <h2 className="text-[16px] font-semibold">{t.account}</h2>
              <p className="mt-1 text-[12px] text-faint">{t.accountHint}</p>
            </header>

            <Field label={t.email} htmlFor="email" error={show('email')}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={account.email}
                onChange={(e) => setAccount({ ...account, email: e.target.value })}
                className={FIELD}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.password} htmlFor="password" error={show('password')}>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={account.password}
                  onChange={(e) =>
                    setAccount({ ...account, password: e.target.value })
                  }
                  className={FIELD}
                />
              </Field>
              <Field
                label={t.confirmPassword}
                htmlFor="confirmPassword"
                error={show('confirmPassword')}
              >
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={account.confirmPassword}
                  onChange={(e) =>
                    setAccount({ ...account, confirmPassword: e.target.value })
                  }
                  className={FIELD}
                />
              </Field>
            </div>

            <Field
              label={t.clinicName}
              htmlFor="clinicName"
              error={show('clinicName')}
              hint={t.clinicNameHint}
            >
              <input
                id="clinicName"
                value={account.clinicName}
                onChange={(e) =>
                  setAccount({ ...account, clinicName: e.target.value })
                }
                className={FIELD}
              />
            </Field>

            {clinicName && (
              <p className="-mt-2 text-[11.5px] text-faint">
                {t.yourLink}{' '}
                <span data-numeric className="text-ink">
                  /{slugReady ? slugResult.slug : '…'}
                </span>{' '}
                {!slugReady && `· ${t.linkChecking}`}
                {slugReady && slugResult.available && (
                  <span className="text-brand">· {t.linkFree}</span>
                )}
                {slugReady && !slugResult.available && (
                  <span className="text-amber">· {t.linkTaken}</span>
                )}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.type} htmlFor="type">
                <select
                  id="type"
                  value={account.type}
                  onChange={(e) => {
                    const type = e.target.value;
                    setAccount({ ...account, type });
                    // Doctors default to the clinic's speciality; only rewrite
                    // the ones the owner has not customised.
                    setDoctors((list) =>
                      list.map((d) =>
                        clinicTypes.some((c) => c.label === d.specialty) || !d.specialty
                          ? { ...d, specialty: t.typeOptions[type] }
                          : d
                      )
                    );
                  }}
                  className={FIELD}
                >
                  {clinicTypes.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={t.city} htmlFor="city" error={show('city')}>
                <select
                  id="city"
                  value={account.city}
                  onChange={(e) => setAccount({ ...account, city: e.target.value })}
                  className={FIELD}
                >
                  <option value="">{t.cityPlaceholder}</option>
                  {wilayas.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field
              label={t.phone}
              htmlFor="phone"
              error={show('phone')}
              hint={t.phoneHint}
            >
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                data-numeric
                value={account.phone}
                onChange={(e) => setAccount({ ...account, phone: e.target.value })}
                className={FIELD}
              />
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <header>
              <h2 className="text-[16px] font-semibold">{t.hours}</h2>
              <p className="mt-1 text-[12px] text-faint">{t.hoursHint}</p>
            </header>

            <HoursEditor
              idPrefix="clinic"
              weekdays={weekdays}
              labels={t}
              preset={hours.preset}
              openDays={hours.openDays}
              openTime={hours.openTime}
              closeTime={hours.closeTime}
              onPreset={setHoursPreset}
              onToggleDay={(key) =>
                setHours((h) => ({
                  ...h,
                  openDays: { ...h.openDays, [key]: !h.openDays[key] },
                }))
              }
              onTime={(field, value) => setHours((h) => ({ ...h, [field]: value }))}
            />

            {show('hours') && (
              <p role="alert" className="text-[12px] text-danger">
                {errors.hours}
              </p>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <header>
              <h2 className="text-[16px] font-semibold">{t.doctors}</h2>
              <p className="mt-1 text-[12px] text-faint">{t.doctorsHint}</p>
            </header>

            {doctors.map((doctor, index) => (
              <div
                key={doctor.key}
                className="flex flex-col gap-4 rounded-[15px] border border-line p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-medium text-muted">
                    {t.doctorLabel.replace('{n}', index + 1)}
                  </h3>
                  {doctors.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDoctors((list) => list.filter((d) => d.key !== doctor.key))
                      }
                      className="text-[11.5px] text-faint transition-colors duration-150 hover:text-danger"
                    >
                      {t.removeDoctor}
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t.doctorName} htmlFor={`dr-${doctor.key}`}>
                    <input
                      id={`dr-${doctor.key}`}
                      value={doctor.name}
                      onChange={(e) =>
                        updateDoctor(doctor.key, { name: e.target.value })
                      }
                      className={FIELD}
                    />
                  </Field>
                  <Field label={t.specialty} htmlFor={`sp-${doctor.key}`}>
                    <input
                      id={`sp-${doctor.key}`}
                      value={doctor.specialty}
                      onChange={(e) =>
                        updateDoctor(doctor.key, { specialty: e.target.value })
                      }
                      className={FIELD}
                    />
                  </Field>
                </div>

                <Field label={t.slotDuration} htmlFor={`sl-${doctor.key}`}>
                  <select
                    id={`sl-${doctor.key}`}
                    value={doctor.slotDurationMinutes}
                    onChange={(e) =>
                      updateDoctor(doctor.key, {
                        slotDurationMinutes: Number(e.target.value),
                      })
                    }
                    className={FIELD}
                  >
                    {SLOT_DURATIONS.map((n) => (
                      <option key={n} value={n}>
                        {n} {t.minutes}
                      </option>
                    ))}
                  </select>
                </Field>

                <div>
                  <span className="mb-2 block text-[12px] text-muted">
                    {t.doctorHours}
                  </span>
                  <Segmented
                    name={t.doctorHours}
                    value={doctor.useClinicHours ? 'clinic' : 'custom'}
                    onChange={(value) =>
                      updateDoctor(doctor.key, {
                        useClinicHours: value === 'clinic',
                        openDays:
                          value === 'custom' && Object.keys(doctor.openDays).length === 0
                            ? { ...hours.openDays }
                            : doctor.openDays,
                        openTime: hours.openTime,
                        closeTime: hours.closeTime,
                      })
                    }
                    options={[
                      { value: 'clinic', label: t.sameAsClinic },
                      { value: 'custom', label: t.customHours },
                    ]}
                  />
                </div>

                {!doctor.useClinicHours && (
                  <HoursEditor
                    idPrefix={`dr-${doctor.key}`}
                    weekdays={weekdays}
                    labels={t}
                    preset={doctor.preset}
                    openDays={doctor.openDays}
                    openTime={doctor.openTime}
                    closeTime={doctor.closeTime}
                    onPreset={(preset) =>
                      updateDoctor(doctor.key, {
                        preset,
                        openDays:
                          preset === 'custom'
                            ? doctor.openDays
                            : daysForPreset(preset, weekdayKeys),
                      })
                    }
                    onToggleDay={(key) =>
                      updateDoctor(doctor.key, {
                        openDays: {
                          ...doctor.openDays,
                          [key]: !doctor.openDays[key],
                        },
                      })
                    }
                    onTime={(field, value) =>
                      updateDoctor(doctor.key, { [field]: value })
                    }
                  />
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setDoctors((list) => [
                  ...list,
                  newDoctor(t.typeOptions[account.type]),
                ])
              }
              className="self-start rounded-[var(--radius-control)] border border-line px-4 py-2.5 text-[12.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
            >
              {t.addDoctor}
            </button>

            {show('doctors') && (
              <p role="alert" className="text-[12px] text-danger">
                {errors.doctors}
              </p>
            )}
          </>
        )}

        {step === 4 && (
          <>
            <header>
              <h2 className="text-[16px] font-semibold">{t.review}</h2>
              <p className="mt-1 text-[12px] text-faint">{t.reviewHint}</p>
            </header>

            <ReviewSection title={t.reviewClinic} onEdit={() => setStep(1)} label={t.edit}>
              <dl className="grid gap-1.5 text-[13px]">
                <Row label={t.clinicName} value={account.clinicName} />
                <Row label={t.type} value={t.typeOptions[account.type]} />
                <Row label={t.city} value={account.city} />
                <Row label={t.phone} value={account.phone} numeric />
                <Row label={t.email} value={account.email} />
              </dl>
            </ReviewSection>

            <ReviewSection title={t.reviewHours} onEdit={() => setStep(2)} label={t.edit}>
              <ul className="flex flex-col gap-1 text-[13px]">
                {weekdays.map(({ key, label }) => (
                  <li key={key} className="flex justify-between gap-3">
                    <span className="text-muted">{label}</span>
                    <span data-numeric>
                      {hours.openDays[key]
                        ? `${hours.openTime} – ${hours.closeTime}`
                        : t.closed}
                    </span>
                  </li>
                ))}
              </ul>
            </ReviewSection>

            <ReviewSection
              title={t.reviewDoctors}
              onEdit={() => setStep(3)}
              label={t.edit}
            >
              <ul className="flex flex-col gap-2.5 text-[13px]">
                {doctors.map((doctor) => (
                  <li key={doctor.key}>
                    <div className="font-medium">{doctor.name}</div>
                    <div className="text-[12px] text-faint">
                      {[
                        doctor.specialty,
                        `${doctor.slotDurationMinutes} ${t.minutes}`,
                        doctor.useClinicHours ? t.sameAsClinic : t.customHours,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </li>
                ))}
              </ul>
            </ReviewSection>

            {formError && (
              <p
                role="alert"
                className="rounded-[var(--radius-control)] bg-danger-tint px-3 py-2.5 text-[12.5px] text-danger"
              >
                {formError}
              </p>
            )}
          </>
        )}

        <div className="mt-2 flex items-center gap-3 border-t border-line-soft pt-4">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="rounded-[var(--radius-control)] border border-line px-4 py-2.5 text-[12.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
            >
              {t.back}
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => {
                setTouched(true);
                if (stepValid[step]) {
                  setTouched(false);
                  setStep((s) => s + 1);
                }
              }}
              className="ms-auto rounded-[var(--radius-control)] bg-brand px-5 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong"
            >
              {t.next}
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={submit}
              className="ms-auto rounded-[var(--radius-control)] bg-brand px-5 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-60"
            >
              {submitting ? t.finishing : t.finish}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewSection({ title, onEdit, label, children }) {
  return (
    <section className="rounded-[15px] border border-line p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-[13px] font-semibold">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="text-[11.5px] text-brand transition-opacity duration-150 hover:opacity-70"
        >
          {label}
        </button>
      </div>
      {children}
    </section>
  );
}

function Row({ label, value, numeric }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd data-numeric={numeric || undefined} className="text-end">
        {value}
      </dd>
    </div>
  );
}
