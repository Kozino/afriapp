import { config } from '@/constants/config';
import { CORRIDORS, getCorridor } from '@/constants/corridors';
import type { AfriSendApi, RateQuote } from './types';

/**
 * HTTP implementation that talks to the Express server in /server.
 * Only the endpoints that already exist there are wired; the rest throw
 * until the licensed backend is built. Switch with EXPO_PUBLIC_API_MODE=http.
 */

class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${config.apiUrl}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body?.message ?? `Request failed (${res.status})`, res.status);
  return body as T;
}

const notReady = (name: string) => () => {
  throw new ApiError(`${name} needs the licensed backend and is not available yet.`);
};

export const httpApi: AfriSendApi = {
  sendOtp: notReady('sendOtp'),
  verifyOtp: notReady('verifyOtp'),

  async getRates() {
    // The server proxies one currency pair per call: GET /rates?from=QAR&to=NGN
    const now = new Date().toISOString();
    return Promise.all(
      CORRIDORS.map(async (c) => {
        const res = await request<{ success: boolean; data: { rate: number } }>(`/rates?from=QAR&to=${c.currency}&amount=1`);
        return { country: c.code, currency: c.currency, midMarket: res.data.rate, change24h: 0, updatedAt: now } satisfies RateQuote;
      }),
    );
  },

  async resolveAccount(country, bankCode, accountNumber) {
    try {
      const res = await request<{ success: boolean; account_name?: string }>('/resolve-account', {
        method: 'POST',
        body: JSON.stringify({ account_number: accountNumber, account_bank: bankCode, country }),
      });
      return res.success && res.account_name ? { accountName: res.account_name } : null;
    } catch {
      return null;
    }
  },

  submitKyc: notReady('submitKyc'),

  async createTransfer(p) {
    const res = await request<{ success: boolean; reference?: string }>('/disburse-transfer', {
      method: 'POST',
      body: JSON.stringify({
        account_bank: p.institution,
        account_number: p.account,
        amount: p.payoutAmount,
        currency: getCorridor(p.country).currency,
        beneficiary_name: p.beneficiaryName,
        reference: p.clientReference,
        narration: `AfriSend ${p.purpose}`,
      }),
    });
    return { reference: res.reference ?? p.clientReference, status: 'processing' };
  },

  initiateCardCharge: notReady('initiateCardCharge'),
  confirmCardCharge: notReady('confirmCardCharge'),
  sendSupportMessage: notReady('sendSupportMessage'),
};
