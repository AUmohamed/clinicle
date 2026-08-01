import { requireSession } from '@/lib/session';
import { getLocale } from '@/lib/locale';
import { getDictionary } from '@/lib/i18n';
import { getDay } from '@/lib/queries';
import { todayInClinic, formatTime, initialsOf } from '@/lib/time';
import DoctorsManager from '@/components/admin/DoctorsManager';

export default async function DoctorsPage() {
  const [{ clinic, clinicId }, locale] = await Promise.all([
    requireSession(),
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

  const cards = doctors.map((doctor) => {
    const slots = slotsByDoctor[doctor.id] ?? [];
    const taken = new Set(
      appointments
        .filter((a) => a.doctorId === doctor.id && a.status !== 'cancelled')
        .map((a) => a.startTime)
    );
    const nextFree = slots.find(
      (slot) => !taken.has(slot) && new Date(slot) > now
    );

    return {
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
      slotDurationMinutes: doctor.slotDurationMinutes,
      initials: initialsOf(doctor.name),
      booked: taken.size,
      slotCount: slots.length,
      nextFree: nextFree ? formatTime(new Date(nextFree)) : null,
      slotLabel: t.doctor.slotLength(doctor.slotDurationMinutes),
      window:
        slots.length > 0
          ? `${formatTime(new Date(slots[0]))} – ${formatTime(new Date(slots[slots.length - 1]))}`
          : '',
    };
  });

  return (
    <DoctorsManager
      doctors={cards}
      labels={{
        // t.doctor.slotLength is a function and cannot cross the server/client
        // boundary, so only the plain strings are forwarded.
        doctor: {
          todayCount: t.doctor.todayCount,
          utilisation: t.doctor.utilisation,
          nextFree: t.doctor.nextFree,
          noneFree: t.doctor.noneFree,
          closedToday: t.doctor.closedToday,
          empty: t.doctor.empty,
          emptyBody: t.doctor.emptyBody,
        },
        form: t.doctorForm,
      }}
    />
  );
}
