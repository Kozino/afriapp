import { config } from '@/constants/config';
import { allSimulatedRates } from '@/utils/rates';
import { uid } from '@/utils/id';
import type { AfriSendApi } from './types';

/**
 * On-device implementation of the API used while AfriSend has no licensed
 * backend. Everything is simulated: no money moves and nothing leaves the phone.
 *
 * Demo rules
 *  - Any one-time code is accepted only if it equals config.demoOtp (123456).
 *  - Bank account numbers ending in 0000 fail the name lookup.
 *  - A transfer to an account ending in 9999 fails at the payout partner.
 *  - KYC submissions are approved automatically.
 */

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const latency = () => wait(450 + Math.random() * 500);

const DEMO_NAMES = [
  'Chinedu Okafor', 'Ngozi Adeyemi', 'Kwame Mensah', 'Akosua Boateng', 'Wanjiru Kamau',
  'Otieno Odhiambo', 'Nakato Namubiru', 'Amina Diallo', 'Fatou Ndiaye', 'Tendai Moyo',
];

const AGENT_REPLIES = [
  'Thanks for reaching out. I am looking into this for you now.',
  'I have checked your account. Could you share the transfer reference so I can trace it with our payout partner?',
  'Got it. I have escalated this to our payments team; you will get an update within 24 hours.',
  'Is there anything else I can help you with today?',
];

let replyIndex = 0;

export const mockApi: AfriSendApi = {
  async sendOtp() {
    await latency();
    return { expiresInSeconds: 60 };
  },

  async verifyOtp(_target, code) {
    await latency();
    return code === config.demoOtp;
  },

  async getRates() {
    await latency();
    return allSimulatedRates();
  },

  async resolveAccount(_country, _bankCode, accountNumber) {
    await latency();
    if (accountNumber.endsWith('0000')) return null;
    const idx = accountNumber.split('').reduce((s, d) => s + Number(d || 0), 0) % DEMO_NAMES.length;
    return { accountName: DEMO_NAMES[idx].toUpperCase() };
  },

  async submitKyc(payload) {
    await wait(1500);
    return { status: 'approved', tier: payload.level };
  },

  async createTransfer(payload) {
    await latency();
    if (payload.account.replace(/\D/g, '').endsWith('9999')) {
      return {
        reference: payload.clientReference,
        status: 'failed',
        failureReason: 'The payout partner rejected the account. Your wallet has been refunded.',
      };
    }
    return { reference: payload.clientReference, status: 'processing' };
  },

  async initiateCardCharge() {
    await latency();
    return { chargeId: uid(), otpTarget: 'your card issuer' };
  },

  async confirmCardCharge(_chargeId, otp) {
    await latency();
    return otp === config.demoOtp;
  },

  async sendSupportMessage() {
    await wait(1200);
    const text = AGENT_REPLIES[replyIndex % AGENT_REPLIES.length];
    replyIndex++;
    return { id: uid(), from: 'agent', text, createdAt: new Date().toISOString() };
  },
};

