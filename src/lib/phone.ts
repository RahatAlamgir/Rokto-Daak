const BD_MOBILE = /^01[3-9][0-9]{8}$/;

const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Converts Bangla digits to Latin digits. */
export function toLatinDigits(input: string): string {
  return input.replace(/[০-৯]/g, (d) => String(BANGLA_DIGITS.indexOf(d)));
}

/**
 * Normalizes a Bangladeshi mobile number to the stored form: 11 digits, e.g. 01712345678.
 * Accepts +8801…, 8801…, spaces, dashes and Bangla digits. Returns null if it is not valid.
 */
export function normalizePhone(input: string): string | null {
  let digits = toLatinDigits(input).replace(/[\s\-()]/g, "");
  if (digits.startsWith("+88")) digits = digits.slice(3);
  else if (digits.startsWith("88") && digits.length === 13) digits = digits.slice(2);
  return BD_MOBILE.test(digits) ? digits : null;
}

export function isValidPhone(input: string): boolean {
  return normalizePhone(input) !== null;
}

/** 01712345678 → "01712-345678" */
export function formatPhone(stored: string): string {
  return stored.length === 11 ? `${stored.slice(0, 5)}-${stored.slice(5)}` : stored;
}

/** Link for a phone call. */
export function telHref(stored: string): string {
  return `tel:+88${stored}`;
}

/** WhatsApp link, e.g. https://wa.me/8801712345678 */
export function whatsappHref(stored: string): string {
  return `https://wa.me/88${stored}`;
}
