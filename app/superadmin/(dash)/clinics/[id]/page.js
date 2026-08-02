import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getClinicDetail } from '@/lib/superadmin/queries';
import {
  formatDate,
  formatDateTime,
  formatDzd,
  relativeDays,
  trialEndFrom,
} from '@/lib/billing';
import { WEEKDAY_KEYS } from '@/lib/time';
import { StatusChip, Field, SectionCard, Empty } from '@/components/superadmin/ui';
import { ExtendTrialForm, MarkPaidForm } from '@/components/superadmin/ClinicActions';

export const dynamic = 'force-dynamic';

const TYPE_LABELS = {
  dentist: 'Dentist',
  generalist: 'Generalist',
  specialist: 'Specialist',
  other: 'Other',
};

const PAYMENT_STATUS_STYLES = {
  paid: 'text-brand-strong',
  pending: 'text-amber',
  failed: 'text-danger',
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const detail = await getClinicDetail(id);
  return { title: detail ? `${detail.clinic.name} — Cliniclé Platform` : 'Clinic' };
}

function dayLabel(key) {
  return key.charAt(0).toUpperCase() + key.slice(1);
}

/** Sunday-first, matching the Algerian working week used everywhere else. */
function HoursList({ hours }) {
  const open = WEEKDAY_KEYS.filter((day) => hours[day]);
  if (open.length === 0) return <span className="text-muted">No hours set</span>;

  return (
    <ul className="flex flex-col gap-0.5">
      {open.map((day) => (
        <li key={day} className="flex justify-between gap-3 text-[12.5px]">
          <span className="text-muted">{dayLabel(day)}</span>
          <span data-numeric>
            {hours[day].open} – {hours[day].close}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function ClinicDetailPage({ params }) {
  const { id } = await params;
  const detail = await getClinicDetail(id);
  if (!detail) notFound();

  const { clinic, doctors, users, payments } = detail;

  // A sensible starting point for the date picker: a fresh trial from today,
  // not the date that already lapsed.
  const defaultTrialEnd = trialEndFrom().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Link
          href="/superadmin/dashboard"
          className="w-fit text-[12px] text-muted transition-colors duration-150 hover:text-brand"
        >
          ← All clinics
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[20px] font-semibold tracking-[-0.02em]">
            {clinic.name}
          </h1>
          <StatusChip status={clinic.status} />
          {/* The stored value only differs once a trial or period has lapsed
              without anything writing the change back. */}
          {clinic.storedStatus !== clinic.status && (
            <span className="text-[11px] text-faint">
              stored as {clinic.storedStatus}
            </span>
          )}
        </div>

        <Link
          href={`/${clinic.slug}`}
          className="w-fit text-[12px] text-muted transition-colors duration-150 hover:text-brand"
        >
          /{clinic.slug} — open booking page
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          <SectionCard title="Profile">
            <dl className="flex flex-col">
              <Field label="Clinic name">{clinic.name}</Field>
              <Field label="Slug">{clinic.slug}</Field>
              <Field label="Type">{TYPE_LABELS[clinic.type] ?? clinic.type}</Field>
              <Field label="Wilaya">{clinic.city}</Field>
              <Field label="Phone">{clinic.phone}</Field>
              <Field label="Services">
                {clinic.services.length > 0 ? clinic.services.join(', ') : null}
              </Field>
              <Field label="Signed up">
                {formatDateTime(clinic.createdAt)}
              </Field>
              <Field label="Opening hours">
                <HoursList hours={clinic.hours} />
              </Field>
            </dl>
          </SectionCard>

          <SectionCard title={`Staff accounts (${users.length})`}>
            {users.length === 0 ? (
              <Empty>No staff accounts.</Empty>
            ) : (
              <ul className="flex flex-col">
                {users.map((user) => (
                  <li
                    key={user.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line-soft py-2.5 last:border-b-0"
                  >
                    <span className="text-[13px]">{user.email}</span>
                    <span className="text-[11.5px] text-faint">
                      {user.role} · joined {formatDate(user.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title={`Doctors (${doctors.length})`}>
            {doctors.length === 0 ? (
              <Empty>
                No doctors yet — the booking page cannot offer any appointments
                until one is added.
              </Empty>
            ) : (
              <ul className="flex flex-col">
                {doctors.map((doctor) => (
                  <li
                    key={doctor.id}
                    className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft py-3 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium">{doctor.name}</div>
                      <div className="text-[11.5px] text-faint">
                        {doctor.specialty || 'No specialty'} ·{' '}
                        {doctor.slotDurationMinutes} min slots
                      </div>
                    </div>
                    <div className="min-w-[150px] text-end">
                      {doctor.usesClinicHours ? (
                        <span className="text-[11.5px] text-faint">
                          Clinic hours
                        </span>
                      ) : (
                        <HoursList hours={doctor.hours} />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title={`Payments (${payments.length})`}>
            {payments.length === 0 ? (
              <Empty>
                No payments recorded. Use “Mark as paid” once money arrives.
              </Empty>
            ) : (
              <div className="-mx-1 overflow-x-auto px-1">
                <table className="w-full min-w-[460px] border-collapse">
                  <thead>
                    <tr className="border-b border-line">
                      {['Date', 'Amount', 'Method', 'Status', 'Note'].map((h) => (
                        <th
                          key={h}
                          scope="col"
                          className="whitespace-nowrap px-2 py-2 text-start text-[11px] font-medium uppercase tracking-[0.04em] text-faint"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="border-b border-line-soft last:border-b-0"
                      >
                        <td className="whitespace-nowrap px-2 py-2.5 text-[12.5px] text-muted">
                          {formatDate(payment.paidAt ?? payment.createdAt)}
                        </td>
                        <td
                          data-numeric
                          className="whitespace-nowrap px-2 py-2.5 text-[12.5px] font-medium"
                        >
                          {formatDzd(payment.amount)}
                        </td>
                        <td className="px-2 py-2.5 text-[12.5px] text-muted">
                          {payment.method}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-[12.5px] font-medium ${
                            PAYMENT_STATUS_STYLES[payment.status] ?? 'text-muted'
                          }`}
                        >
                          {payment.status}
                        </td>
                        <td className="px-2 py-2.5 text-[12.5px] text-muted">
                          {payment.note || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="flex flex-col gap-4">
          <SectionCard title="Subscription">
            <dl className="flex flex-col">
              <Field label="Status">
                <StatusChip status={clinic.status} />
              </Field>
              <Field label="Monthly rate">{formatDzd(clinic.monthlyRate)}</Field>
              <Field label="Trial ends">
                {clinic.trialEndsAt ? (
                  <>
                    {formatDate(clinic.trialEndsAt)}{' '}
                    <span className="text-[11.5px] text-faint">
                      {relativeDays(clinic.trialEndsAt)}
                    </span>
                  </>
                ) : null}
              </Field>
              <Field label="Current period ends">
                {clinic.currentPeriodEnd ? (
                  <>
                    {formatDate(clinic.currentPeriodEnd)}{' '}
                    <span className="text-[11.5px] text-faint">
                      {relativeDays(clinic.currentPeriodEnd)}
                    </span>
                  </>
                ) : null}
              </Field>
            </dl>
          </SectionCard>

          <SectionCard title="Extend trial">
            <ExtendTrialForm clinicId={clinic.id} defaultDate={defaultTrialEnd} />
          </SectionCard>

          <SectionCard title="Record a payment">
            <MarkPaidForm
              clinicId={clinic.id}
              defaultAmount={clinic.monthlyRate}
            />
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
