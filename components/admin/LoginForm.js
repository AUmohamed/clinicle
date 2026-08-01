'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { login } from '@/lib/auth-actions';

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

export default function LoginForm({ t }) {
  const [state, formAction] = useActionState(login, null);

  return (
    <form action={formAction} className="card flex flex-col gap-4 p-6">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-[12px] text-muted">
          {t.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          autoFocus
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-[12px] text-muted">
          {t.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={FIELD}
        />
      </div>

      {state?.error && (
        <p
          role="alert"
          className="rounded-[var(--radius-control)] bg-danger-tint px-3 py-2.5 text-[12.5px] text-danger"
        >
          {state.error === 'missing'
            ? t.missing
            : state.error === 'rateLimited'
              ? t.rateLimited
              : t.invalid}
        </p>
      )}

      <Submit label={t.submit} busyLabel={t.submitting} />
    </form>
  );
}
