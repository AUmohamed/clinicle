import { getSession } from '@/lib/session';
import { getLocale, getDictionary } from '@/lib/i18n';
import { getDay } from '@/lib/queries';
import { todayInClinic, formatTime, initialsOf } from '@/lib/time';
import { Meter } from '@/components/admin/chips';

export default async function DoctorsPage() {
  const [{ clinic, clinicId }, locale] = await Promise.all([
    getSession(),
    getLocale(),
  ]);
  const t = getDictionary(locale);

  const today = todayInClinic();
  const { doctors, appointments, slotsByDoctor } = await getDay(
    clinic,
    clinicId,
    today
  );
  const now = new Date();

  if (doctors.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center gap-2 px-6 py-20 text-center">
        <p className="text-[13px] font-medium">{t.doctor.empty}</p>
        <p className="text-[12px] text-faint">{t.doctor.emptyBody}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {doctors.map((doctor) => {
        const slots = slotsByDoctor[doctor.id] ?? [];
        const taken = new Set(
          appointments
            .filter((a) => a.doctorId === doctor.id && a.status !== 'cancelled')
            .map((a) => a.startTime)
        );
        const free = slots.filter((slot) => !taken.has(slot));
        const nextFree = free.find((slot) => new Date(slot) > now);

        return (
          <article key={doctor.id} className="card flex flex-col gap-3.5 p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[12.5px] font-semibold text-brand">
                {initialsOf(doctor.name)}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[13.5px] font-semibold">
                  {doctor.name}
                </h2>
                <p className="truncate text-[11.5px] text-faint">
                  {doctor.specialty}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-2 border-y border-line-soft py-3">
              <div>
                <dt className="text-[10.5px] text-faint">
                  {t.doctor.todayCount}
                </dt>
                <dd data-numeric className="mt-1 text-[15px] font-semibold">
                  {taken.size}
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] text-faint">
                  {t.doctor.utilisation}
                </dt>
                <dd data-numeric className="mt-1 text-[15px] font-semibold">
                  {slots.length > 0
                    ? `${Math.round((taken.size / slots.length) * 100)}%`
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[10.5px] text-faint">{t.doctor.nextFree}</dt>
                <dd data-numeric className="mt-1 text-[15px] font-semibold">
                  {slots.length === 0
                    ? '—'
                    : nextFree
                      ? formatTime(new Date(nextFree))
                      : t.doctor.noneFree}
                </dd>
              </div>
            </dl>

            {slots.length === 0 ? (
              <p className="text-[11.5px] text-faint">{t.doctor.closedToday}</p>
            ) : (
              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-[11px] text-faint">
                    {t.doctor.slotLength(doctor.slotDurationMinutes)}
                  </span>
                  <span data-numeric className="text-[11px] text-faint">
                    {formatTime(new Date(slots[0]))} –{' '}
                    {formatTime(new Date(slots[slots.length - 1]))}
                  </span>
                </div>
                <Meter value={taken.size} total={slots.length} />
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
