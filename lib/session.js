import dbConnect from './mongodb.js';
import Clinic from '../models/Clinic.js';
import ClinicUser from '../models/ClinicUser.js';

// Stubbed session for the development phase. Every screen reads the current
// clinic through this one function, so swapping in real JWT verification later
// is a change to this file only.
const DEV_CLINIC_SLUG = process.env.DEV_CLINIC_SLUG || 'el-nour';

// `hours` is a Mongoose Map even after .lean(). Client components only accept
// plain objects, so it is flattened here rather than at each call site.
function plainHours(hours) {
  if (!hours) return {};
  const entries = hours instanceof Map ? [...hours.entries()] : Object.entries(hours);
  return Object.fromEntries(
    entries
      .filter(([, value]) => value?.open && value?.close)
      .map(([day, value]) => [day, { open: value.open, close: value.close }])
  );
}

export async function getSession() {
  await dbConnect();

  const clinic = await Clinic.findOne({ slug: DEV_CLINIC_SLUG }).lean();
  if (!clinic) {
    throw new Error(
      `No clinic with slug "${DEV_CLINIC_SLUG}". Run \`npm run seed\` first.`
    );
  }

  const user = await ClinicUser.findOne({ clinicId: clinic._id }).lean();

  return {
    clinicId: clinic._id,
    clinic: {
      id: String(clinic._id),
      name: clinic.name,
      slug: clinic.slug,
      city: clinic.city ?? '',
      services: [...(clinic.services ?? [])],
      hours: plainHours(clinic.hours),
    },
    user: user
      ? { name: user.email.split('@')[0], email: user.email, role: user.role }
      : { name: 'Staff', email: '', role: 'staff' },
  };
}
