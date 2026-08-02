'use server';

import { headers } from 'next/headers';

import dbConnect from './mongodb.js';
import ClinicRequest from '../models/ClinicRequest.js';
import { consume, ipFromHeaders, phoneKey } from './rate-limit.js';

const DAY = 24 * 60 * 60_000;

// This is a public write, so it gets the same treatment as public booking:
// loose on IP because of carrier NAT, tight on the phone number, which is the
// thing a genuine clinic only submits once.
const IP_LIMIT = { scope: 'signup:ip', limit: 5, windowMs: DAY };
const PHONE_LIMIT = { scope: 'signup:phone', limit: 2, windowMs: DAY };

export async function requestClinic(previousState, formData) {
  const clinicName = String(formData.get('clinicName') || '').trim();
  const contactName = String(formData.get('contactName') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const city = String(formData.get('city') || '').trim();
  const email = String(formData.get('email') || '')
    .trim()
    .toLowerCase();

  if (!clinicName || !contactName || !phone) return { error: 'required' };

  const ip = ipFromHeaders(await headers());

  const [byIp, byPhone] = await Promise.all([
    consume({ ...IP_LIMIT, identifier: ip }),
    consume({ ...PHONE_LIMIT, identifier: phoneKey(phone) }),
  ]);
  if (!byIp.allowed || !byPhone.allowed) return { error: 'rateLimited' };

  await dbConnect();
  await ClinicRequest.create({ clinicName, city, contactName, phone, email });

  return { ok: true };
}
