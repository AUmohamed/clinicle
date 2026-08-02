'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';

import { requestClinic } from '@/lib/signup-actions';

const FIELD =
  'w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-[14px] text-ink outline-none transition-colors duration-150 focus:border-brand';

function Submit({ label, busyLabel }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-1 w-full rounded-[var(--radius-control)] bg-brand px-5 py-3 text-[13.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-60"
    >
      {pending ? busyLabel : label}
    </button>
  );
}

export default function SignupForm({ t }) {
  const [state, formAction] = useActionState(requestClinic, null);

  if (state?.ok) {
    return (
      <div className="card animate-rise p-6 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-tint text-[18px] text-brand">
          ✓
        </div>
        <h2 className="mt-4 text-[19px] font-semibold">{t.successTitle}</h2>
        <p className="mt-2 text-[13px] text-muted">{t.successBody}</p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-[var(--radius-control)] border border-line px-4 py-2.5 text-[12.5px] text-muted transition-colors duration-150 hover:border-brand hover:text-brand"
        >
          {t.backHome}
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="card flex flex-col gap-4 p-6">
      <div>
        <label htmlFor="clinicName" className="mb-1.5 block text-[12px] text-muted">
          {t.clinicName}
        </label>
        <input id="clinicName" name="clinicName" required className={FIELD} />
      </div>

      <div>
        <label htmlFor="city" className="mb-1.5 block text-[12px] text-muted">
          {t.city}
        </label>
        <input id="city" name="city" className={FIELD} />
      </div>

      <div>
        <label htmlFor="contactName" className="mb-1.5 block text-[12px] text-muted">
          {t.contactName}
        </label>
        <input
          id="contactName"
          name="contactName"
          required
          autoComplete="name"
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="phone" className="mb-1.5 block text-[12px] text-muted">
          {t.phone}
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          data-numeric
          className={FIELD}
        />
        <p className="mt-1.5 text-[11.5px] text-faint">{t.phoneHint}</p>
      </div>

      <div>
        <label htmlFor="email" className="mb-1.5 block text-[12px] text-muted">
          {t.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={FIELD}
        />
        <p className="mt-1.5 text-[11.5px] text-faint">{t.emailHint}</p>
      </div>

      {state?.error && (
        <p
          role="alert"
          className="rounded-[var(--radius-control)] bg-danger-tint px-3 py-2.5 text-[12.5px] text-danger"
        >
          {state.error === 'required'
            ? t.required
            : state.error === 'rateLimited'
              ? t.rateLimited
              : t.error}
        </p>
      )}

      <Submit label={t.submit} busyLabel={t.submitting} />
    </form>
  );
}
