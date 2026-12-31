import { AppError } from './AppError.js';

/**
 * Normalizes an Indian mobile number to E.164 format (+91XXXXXXXXXX).
 */
export function normalizeIndianMobile(input: string): string {
  const digits = input.replace(/\D/g, '');
  let core = digits;

  if (digits.length === 12 && digits.startsWith('91')) {
    core = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    core = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(core)) {
    throw new AppError(
      'Please enter a valid 10-digit Indian mobile number',
      400,
      'INVALID_MOBILE_NUMBER'
    );
  }

  return `+91${core}`;
}

/**
 * Converts +91XXXXXXXXXX to MSG91 format (91XXXXXXXXXX).
 */
export function toMsg91Mobile(e164: string): string {
  return e164.replace(/^\+/, '');
}
