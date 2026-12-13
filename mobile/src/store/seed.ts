import { getCorridor } from '@/constants/corridors';
import { customerRate } from '@/constants/pricing';
import type {
  AppNotification,
  Beneficiary,
  Device,
  KycState,
  PaymentMethod,
  RateAlert,
  SupportTicket,
  Transaction,
  UserProfile,
} from '@/types/models';

/**
 * Demo account data, loaded by "Explore the demo account" and by logging in
 * with the demo credentials. Dates are relative to "now" so the feed always
 * looks recent.
 */

const ago = (days: number, hours = 0) => new Date(Date.now() - days * 86400000 - hours * 3600000).toISOString();

export const demoProfile = (): UserProfile => ({
  id: 'usr_demo',
  walletId: 'AFS40218837',
  fullName: 'Emeka Nwosu',
  email: 'demo@afrisend.app',
  phone: '+974 5512 8842',
  qid: '28956601234',
  nationality: 'Nigerian',
  dateOfBirth: '1991-08-14',
  address: 'Building 14, Street 980, Zone 24, Doha',
  occupation: 'Electrical technician',
  referralCode: 'EMEKA248',
  createdAt: ago(120),
});

export const demoKyc = (): KycState => ({
  tier: 2,
  status: 'approved',
  documentType: 'qid',
  submittedAt: ago(118),
  reviewedAt: ago(118),
  enhanced: {
    employer: 'Gulf Contracting W.L.L.',
    sourceOfFunds: 'Salary',
    monthlyIncome: '5,000 – 10,000 QAR',
    proofOfAddressUri: '',
    submittedAt: ago(90),
  },
});

export const demoBeneficiaries = (): Beneficiary[] => [
  {
    id: 'ben_1', fullName: 'Ngozi Nwosu', country: 'NG', payoutMethod: 'bank', bankName: 'Access Bank',
    bankCode: '044', accountNumber: '0123457890', relationship: 'parent', verifiedName: 'NGOZI NWOSU',
    createdAt: ago(110), favourite: true,
  },
  {
    id: 'ben_2', fullName: 'Kwame Mensah', country: 'GH', payoutMethod: 'mobile', mobileProvider: 'MTN MoMo',
    mobileNumber: '0244123456', relationship: 'friend', createdAt: ago(80),
  },
  {
    id: 'ben_3', fullName: 'Wanjiru Kamau', country: 'KE', payoutMethod: 'mobile', mobileProvider: 'M-Pesa (Safaricom)',
    mobileNumber: '0712345678', relationship: 'business', createdAt: ago(60),
  },
  {
    id: 'ben_4', fullName: 'Chidi Nwosu', country: 'NG', payoutMethod: 'bank', bankName: 'GTBank', bankCode: '058',
    accountNumber: '0234561123', relationship: 'sibling', verifiedName: 'CHIDI NWOSU', createdAt: ago(40),
  },
  {
    id: 'ben_5', fullName: 'Fatou Ndiaye', country: 'SN', payoutMethod: 'cash', cashPartner: 'Wari agents',
    phone: '+221 77 123 4567', relationship: 'friend', createdAt: ago(20),
  },
];

function transfer(
  id: string, ben: Beneficiary, amount: number, daysAgo: number, hours: number,
  status: Transaction['status'] = 'completed', purpose: Transaction['purpose'] = 'family_support',
): Transaction {
  const corridor = getCorridor(ben.country);
  const rate = customerRate(corridor.rate);
  const fee = ben.payoutMethod === 'mobile' ? 7 : ben.payoutMethod === 'cash' ? 12 : 9;
  return {
    id, reference: `AFS-TR-${(48200000 + Number(id.replace(/\D/g, '')) * 7919).toString()}`,
    type: 'transfer', status, amount, fee, rate, payoutAmount: amount * rate, payoutCurrency: corridor.currency,
    beneficiaryId: ben.id,
    beneficiary: {
      fullName: ben.fullName, country: ben.country, payoutMethod: ben.payoutMethod,
      institution: ben.bankName ?? ben.mobileProvider ?? ben.cashPartner ?? '',
      account: ben.accountNumber ?? ben.mobileNumber ?? ben.phone ?? '',
    },
    purpose, createdAt: ago(daysAgo, hours), updatedAt: ago(daysAgo, hours),
  };
}

export const demoTransactions = (b: Beneficiary[]): Transaction[] => [
  transfer('tx_1', b[0], 450, 0, 2),
  {
    id: 'tx_2', reference: 'AFS-DP-88492014', type: 'deposit', status: 'completed', amount: 2000, fee: 0,
    fundingMethod: 'bank', fundingLabel: 'QNB bank transfer', createdAt: ago(1, 3), updatedAt: ago(1, 3),
  },
  transfer('tx_3', b[1], 1200, 1, 8, 'completed', 'education'),
  transfer('tx_4', b[2], 300, 9, 1, 'completed', 'business'),
  transfer('tx_5', b[3], 650, 16, 4, 'completed', 'housing'),
  {
    id: 'tx_6', reference: 'AFS-DP-77310455', type: 'deposit', status: 'completed', amount: 1500, fee: 22.5,
    fundingMethod: 'card', fundingLabel: 'Visa •••• 4490', createdAt: ago(17), updatedAt: ago(17),
  },
  transfer('tx_7', b[4], 200, 25, 6, 'completed', 'gift'),
  transfer('tx_8', b[0], 800, 33, 2, 'completed', 'medical'),
];

export const demoPaymentMethods = (): PaymentMethod[] => [
  { id: 'pm_1', type: 'bank', label: 'Qatar National Bank (QNB)', bankName: 'QNB', last4: '8842', accountType: 'Salary account', isDefault: true, addedAt: ago(115) },
  { id: 'pm_2', type: 'bank', label: 'Doha Bank', bankName: 'Doha Bank', last4: '1209', accountType: 'Savings account', isDefault: false, addedAt: ago(70) },
  { id: 'pm_3', type: 'card', label: 'Visa debit', brand: 'visa', last4: '4490', expiry: '09/28', holderName: 'EMEKA NWOSU', isDefault: false, addedAt: ago(60) },
];

export const demoNotifications = (): AppNotification[] => [
  { id: 'n_1', category: 'transfer', title: 'Transfer delivered', body: '450.00 QAR to Ngozi Nwosu has been paid into Access Bank.', createdAt: ago(0, 2), read: false, link: '/transactions/tx_1' },
  { id: 'n_2', category: 'rates', title: 'NGN rate is up today', body: 'QAR → NGN is trending up. Check the rates before you send.', createdAt: ago(0, 5), read: false, link: '/rates' },
  { id: 'n_3', category: 'wallet', title: 'Wallet funded', body: '2,000.00 QAR from your QNB account has been added to your wallet.', createdAt: ago(1, 3), read: true, link: '/transactions/tx_2' },
  { id: 'n_4', category: 'security', title: 'New sign-in', body: 'Your account was accessed from Chrome on Windows in Doha.', createdAt: ago(3), read: true, link: '/settings/devices' },
];

export const demoRateAlerts = (): RateAlert[] => [
  { id: 'ra_1', country: 'NG', targetRate: 425, active: true, createdAt: ago(5) },
];

export const demoDevices = (): Device[] => [
  { id: 'dev_current', name: 'This device', platform: 'AfriSend app', location: 'Doha, Qatar', lastActive: new Date().toISOString(), current: true },
  { id: 'dev_2', name: 'Chrome on Windows', platform: 'Web', location: 'Doha, Qatar', lastActive: ago(3), current: false },
];

export const demoTickets = (): SupportTicket[] => [
  {
    id: 'tk_1', reference: 'AFS-TK-10293', subject: 'Question about Ghana delivery time', category: 'general',
    status: 'resolved', createdAt: ago(30),
    messages: [
      { id: 'm1', from: 'user', text: 'How long does MoMo to Ghana take?', createdAt: ago(30) },
      { id: 'm2', from: 'agent', text: 'Mobile money payouts to Ghana usually arrive within 2 minutes.', createdAt: ago(30) },
    ],
  },
];
