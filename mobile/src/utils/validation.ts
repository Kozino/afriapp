/** Input validation used by forms. Return null when valid, otherwise a message. */

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Qatar mobile numbers: 8 digits starting with 3, 5, 6 or 7. */
export const isQatarMobile = (v: string) => /^[3567]\d{7}$/.test(v.replace(/\D/g, ''));

/** Qatar ID: 11 digits, first digit 2 or 3. */
export const isQid = (v: string) => /^[23]\d{10}$/.test(v.replace(/\D/g, ''));

export type PasswordStrength = { score: 0 | 1 | 2 | 3; label: '' | 'Weak' | 'Medium' | 'Strong' };

export function passwordStrength(pw: string): PasswordStrength {
  if (!pw) return { score: 0, label: '' };
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (s <= 1) return { score: 1, label: 'Weak' };
  if (s <= 3) return { score: 2, label: 'Medium' };
  return { score: 3, label: 'Strong' };
}

export function validatePassword(pw: string): string | null {
  if (pw.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Use letters and at least one number.';
  return null;
}

/** PINs must be 6 digits and not trivially guessable. */
export function validatePin(pin: string): string | null {
  if (!/^\d{6}$/.test(pin)) return 'PIN must be 6 digits.';
  if (/^(\d)\1{5}$/.test(pin)) return 'Avoid repeating the same digit.';
  if ('0123456789'.includes(pin) || '9876543210'.includes(pin)) return 'Avoid sequences like 123456.';
  return null;
}

/** Luhn check for card numbers. */
export function isValidCardNumber(num: string): boolean {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

export function isValidExpiry(mmYY: string): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(mmYY);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return endOfMonth >= new Date();
}

export function cardBrand(num: string): 'visa' | 'mastercard' | 'card' {
  const c = num.replace(/\D/g, '');
  if (c.startsWith('4')) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(c)) return 'mastercard';
  return 'card';
}
