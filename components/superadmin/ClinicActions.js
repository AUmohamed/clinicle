'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

import { extendTrial, markAsPaid } from '@/lib/superadmin/actions';

const FIELD =
  'w-full rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2 text-[13px] text-ink outline-none transition-colors duration-150 focus:border-brand';

const MESSAGES = {
  notFound: 'That clinic no longer exists.',
  invalidDate: 'Pick a valid date.',
  pastDate: 'The new trial end has to be in the future.',
  invalidAmount: 'Enter an amount greater than zero.',
  trialExtended: 'Trial extended.',
  markedPaid: 'Payment recorded — the clinic is active for 30 days.',
};

function Submit({ label }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-[var(--radius-control)] bg-brand px-4 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-brand-strong disabled:opacity-60"
    >
      {pending ? 'Saving…' : label}
    </button>
  );
}

function Result({ state }) {
  if (!state) return null;
  const key = state.error ?? state.ok;

  return (
    <p
      role="status"
      className={`rounded-[var(--radius-control)] px-3 py-2 text-[12px] ${
        state.error ? 'bg-danger-tint text-danger' : 'bg-brand-tint text-brand-strong'
      }`}
    >
      {MESSAGES[key] ?? 'Something went wrong.'}
    </p>
  );
}

export function ExtendTrialForm({ clinicId, defaultDate }) {
  const [state, formAction] = useActionState(extendTrial, null);

  return (
    <form action={formAction} className="flex flex-col gap-2.5">
      <input type="hidden" name="clinicId" value={clinicId} />

      <label htmlFor="trialEndsAt" className="text-[12px] text-muted">
        New trial end date
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id="trialEndsAt"
          name="trialEndsAt"
          type="date"
          required
          defaultValue={defaultDate}
          className={`${FIELD} max-w-[190px]`}
        />
        <Submit label="Extend trial" />
      </div>
      <p className="text-[11px] text-faint">
        Also puts the clinic back into trialing if it has expired.
      </p>

      <Result state={state} />
    </form>
  );
}

export function MarkPaidForm({ clinicId, defaultAmount }) {
  const [state, formAction] = useActionState(markAsPaid, null);

  return (
    <form action={formAction} className="flex flex-col gap-2.5">
      <input type="hidden" name="clinicId" value={clinicId} />

      <label htmlFor="amount" className="text-[12px] text-muted">
        Amount received (DZD)
      </label>
      <input
        id="amount"
        name="amount"
        type="number"
        min="1"
        step="1"
        required
        defaultValue={defaultAmount}
        className={`${FIELD} max-w-[190px]`}
      />

      <label htmlFor="note" className="mt-1 text-[12px] text-muted">
        Note
      </label>
      <input
        id="note"
        name="note"
        type="text"
        placeholder="paid via bank transfer"
        className={FIELD}
      />

      <div className="mt-1">
        <Submit label="Mark as paid" />
      </div>
      <p className="text-[11px] text-faint">
        Records a manual payment and activates the clinic for 30 days from now.
      </p>

      <Result state={state} />
    </form>
  );
}
