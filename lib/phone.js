const ALGERIA_DIALLING_CODE = '+213';

/**
 * Algerian numbers are written locally as 0XXXXXXXXX. A tel: link needs the
 * international form, so the leading 0 is swapped for +213. Anything already
 * in international form, or any shape we don't recognise, is passed through.
 */
export function telHref(phone) {
  const digits = String(phone ?? '').replace(/[^\d+]/g, '');
  if (!digits) return null;
  if (digits.startsWith('+')) return `tel:${digits}`;
  if (digits.startsWith('0') && digits.length === 10) {
    return `tel:${ALGERIA_DIALLING_CODE}${digits.slice(1)}`;
  }
  return `tel:${digits}`;
}

/** 0561278040 -> 0561 27 80 40, the way it is written on a sign in Algiers. */
export function formatPhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.length !== 10 || !digits.startsWith('0')) return phone ?? '';
  return `${digits.slice(0, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}
