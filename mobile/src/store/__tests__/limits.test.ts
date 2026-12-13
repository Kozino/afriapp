import { describe, expect, it } from '@jest/globals';
import type { Transaction } from '@/types/models';
import { checkLimits, monthlySent } from '../appStore';

const tx = (amount: number, status: Transaction['status'] = 'completed', createdAt = new Date().toISOString()): Transaction => ({
  id: String(Math.random()), reference: 'R', type: 'transfer', status, amount, fee: 0, createdAt, updatedAt: createdAt,
});

describe('limits', () => {
  it('counts only this month and ignores failed transfers', () => {
    const lastYear = new Date(Date.now() - 400 * 86400000).toISOString();
    expect(monthlySent([tx(100), tx(50, 'failed'), tx(70, 'completed', lastYear)])).toBe(100);
  });

  it('blocks unverified users', () => {
    expect(checkLimits({ kyc: { tier: 0, status: 'not_started' }, transactions: [] }, 10)).toMatch(/Verify/);
  });

  it('enforces per-transfer and monthly limits for Tier 1', () => {
    const kyc = { tier: 1 as const, status: 'approved' as const };
    expect(checkLimits({ kyc, transactions: [] }, 2500)).toMatch(/per transfer/);
    expect(checkLimits({ kyc, transactions: [tx(4000)] }, 1500)).toMatch(/monthly limit/);
    expect(checkLimits({ kyc, transactions: [] }, 500)).toBeNull();
  });
});
