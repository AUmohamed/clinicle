'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';

import { changePassword } from '@/lib/auth-actions';

const FIELD =
  'w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2.5 text-[13px] text-ink outline-none transition-colors duration-150 focus:border-brand';

const ERROR_KEYS = {
  wrongCurrent: 'wrongCurrent',
  tooShort: 'passwordTooShort',
  mismatch: 'passwordMismatch',
  same: 'passwordSame',
};

function Submit({ label }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-[var(--radius-control)] bg-brand px-4 py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-50"
    >
      {label}
    </button>
  );
}

export default function PasswordForm({ labels }) {
  const [state, formAction] = useActionState(changePassword, null);
  const formRef = useRef(null);

  // Never leave a filled password form sitting on screen after a success.
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <section className="card p-5">
      <h2 className="text-[15px] font-semibold">{labels.passwordTitle}</h2>
      <p className="mt-1 text-[11.5px] text-faint">{labels.passwordHint}</p>

      <form ref={formRef} action={formAction} className="mt-4 flex flex-col gap-3">
        <div>
          <label
            htmlFor="currentPassword"
            className="mb-1.5 block text-[11.5px] text-muted"
          >
            {labels.currentPassword}
          </label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            className={FIELD}
          />
        </div>

        <div>
          <label
            htmlFor="newPassword"
            className="mb-1.5 block text-[11.5px] text-muted"
          >
            {labels.newPassword}
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={FIELD}
          />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-1.5 block text-[11.5px] text-muted"
          >
            {labels.confirmPassword}
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={FIELD}
          />
        </div>

        {state?.error && (
          <p
            role="alert"
            className="rounded-[var(--radius-control)] bg-danger-tint px-3 py-2.5 text-[12px] text-danger"
          >
            {labels[ERROR_KEYS[state.error]]}
          </p>
        )}

        <div className="mt-1 flex items-center gap-3">
          <Submit label={labels.changePassword} />
          {state?.ok && (
            <span role="status" className="text-[12px] text-brand">
              {labels.passwordChanged}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
