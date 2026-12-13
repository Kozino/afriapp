import { describe, expect, it } from '@jest/globals';
import { cardFundingFee, customerRate, FREE_TRANSFER_THRESHOLD, transferFee, TRANSFER_FEES } from '../pricing';

describe('pricing', () => {
  it('charges the flat fee per payout method', () => {
    expect(transferFee(100, 'bank')).toBe(TRANSFER_FEES.bank);
    expect(transferFee(100, 'mobile')).toBe(TRANSFER_FEES.mobile);
  });

  it('waives the fee from the threshold up', () => {
    expect(transferFee(FREE_TRANSFER_THRESHOLD, 'cash')).toBe(0);
  });

  it('applies the FX margin below mid-market', () => {
    expect(customerRate(100)).toBeLessThan(100);
  });

  it('rounds card fees to 2 decimals', () => {
    expect(cardFundingFee(333)).toBe(5);
  });
});
