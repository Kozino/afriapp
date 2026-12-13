import { describe, expect, it } from '@jest/globals';
import { isEmail, isQatarMobile, isQid, isValidCardNumber, isValidExpiry, validatePassword, validatePin } from '../validation';

describe('validation', () => {
  it('validates emails', () => {
    expect(isEmail('a@b.co')).toBe(true);
    expect(isEmail('nope')).toBe(false);
  });

  it('validates Qatar mobile numbers and QIDs', () => {
    expect(isQatarMobile('5512 3456')).toBe(true);
    expect(isQatarMobile('1234 5678')).toBe(false);
    expect(isQid('29012345678')).toBe(true);
    expect(isQid('1234')).toBe(false);
  });

  it('rejects weak passwords and PINs', () => {
    expect(validatePassword('short')).not.toBeNull();
    expect(validatePassword('LongEnough1')).toBeNull();
    expect(validatePin('111111')).not.toBeNull();
    expect(validatePin('123456')).not.toBeNull();
    expect(validatePin('246810')).toBeNull();
  });

  it('checks cards with Luhn and expiry', () => {
    expect(isValidCardNumber('4242 4242 4242 4242')).toBe(true);
    expect(isValidCardNumber('4242 4242 4242 4241')).toBe(false);
    expect(isValidExpiry('01/20')).toBe(false);
    expect(isValidExpiry('12/39')).toBe(true);
  });
});
