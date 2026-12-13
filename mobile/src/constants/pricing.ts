import type { KycTier, PayoutMethod } from '@/types/models';

/**
 * Fees, FX margin and limits. One place so the Fees & FX disclosure page,
 * the send flow and the tier screen always show the same numbers.
 * These are MVP placeholder values, to be confirmed with the licensed partner.
 */

/** Flat transfer fee in QAR by payout method. */
export const TRANSFER_FEES: Record<PayoutMethod, number> = {
  bank: 9,
  mobile: 7,
  cash: 12,
};

/** Transfers of at least this many QAR are fee-free. */
export const FREE_TRANSFER_THRESHOLD = 3000;

/** Margin applied on top of the mid-market rate, as a fraction (0.8%). */
export const FX_MARGIN = 0.008;

/** Wallet funding fees in QAR. Bank transfers are free; cards carry a 1.5% fee. */
export const CARD_FUNDING_FEE_RATE = 0.015;

/** How long a quoted rate is guaranteed on the review screen (seconds). */
export const QUOTE_VALIDITY_SECONDS = 15 * 60;

export const MIN_TRANSFER_QAR = 10;
export const MIN_DEPOSIT_QAR = 10;
export const MAX_DEPOSIT_QAR = 20000;

export interface TierLimits {
  name: string;
  perTransaction: number;
  monthly: number;
  requirements: string[];
}

export const TIER_LIMITS: Record<KycTier, TierLimits> = {
  0: {
    name: 'Unverified',
    perTransaction: 0,
    monthly: 0,
    requirements: ['Verified mobile number and email'],
  },
  1: {
    name: 'Tier 1 · Verified',
    perTransaction: 2000,
    monthly: 5000,
    requirements: ['Photo of your Qatar ID or passport', 'Selfie liveness check'],
  },
  2: {
    name: 'Tier 2 · Enhanced',
    perTransaction: 10000,
    monthly: 50000,
    requirements: ['Everything in Tier 1', 'Occupation, employer and source of funds', 'Proof of address (utility bill or tenancy contract)'],
  },
};

export function transferFee(amount: number, method: PayoutMethod): number {
  if (amount >= FREE_TRANSFER_THRESHOLD) return 0;
  return TRANSFER_FEES[method];
}

/** Customer rate after the FX margin. */
export function customerRate(midMarket: number): number {
  return midMarket * (1 - FX_MARGIN);
}

export function cardFundingFee(amount: number): number {
  return Math.round(amount * CARD_FUNDING_FEE_RATE * 100) / 100;
}
