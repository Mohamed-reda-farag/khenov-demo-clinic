import { toLatinDigits } from './text';

/** Digits only, Latin numerals. */
export function normalizePhone(input: string): string {
  return toLatinDigits(input).replace(/\D/g, '');
}

/**
 * Every demo number starts with this (11 digits in all, like a real mobile number). Code 014 belongs to nobody: Egypt closed it
 * in the change to 11 digits (ITU Operational Bulletin 970 and the NTRA notice of 14 September 2011), and the national plan has
 * only 010, 011, 012 and 015 for mobiles and no area code 14.
 */
export const DEMO_PHONE_PREFIX = '0140000';

/** Egyptian mobile: 11 digits, 010 / 011 / 012 / 015. A demo number is accepted too, so a demo patient can be edited and saved. */
export function isValidEgyptianMobile(input: string): boolean {
  const digits = normalizePhone(input);
  return /^01[0125]\d{8}$/.test(digits) || new RegExp(`^${DEMO_PHONE_PREFIX}\\d{4}$`).test(digits);
}

/** True when the query is made of digits and appears in the phone number. */
export function phoneMatches(query: string, phone: string): boolean {
  const digits = normalizePhone(query);
  return digits.length >= 2 && phone.includes(digits);
}
