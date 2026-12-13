import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { config } from '@/constants/config';
import { getCorridor } from '@/constants/corridors';
import { cardFundingFee, TIER_LIMITS, transferFee } from '@/constants/pricing';
import { api } from '@/services/api';
import type {
  AppNotification,
  Beneficiary,
  Device,
  KycState,
  KycTier,
  LanguageCode,
  PaymentMethod,
  PayoutMethod,
  Preferences,
  RateAlert,
  SecuritySettings,
  SupportTicket,
  Transaction,
  TransferPurpose,
  UserProfile,
} from '@/types/models';
import { hashSecret, makeReference, makeReferralCode, makeWalletId, uid } from '@/utils/id';
import {
  demoBeneficiaries,
  demoDevices,
  demoKyc,
  demoNotifications,
  demoPaymentMethods,
  demoProfile,
  demoRateAlerts,
  demoTickets,
  demoTransactions,
} from './seed';

/**
 * Global app state (Zustand + AsyncStorage persistence).
 *
 * In the MVP the device is the "backend": balances, transfers and recipients
 * live here and survive restarts. Remote operations (OTP, rates, payouts,
 * KYC) go through `api`, which is mocked until the licensed backend exists.
 */

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };
const ok = <T,>(data: T): ActionResult<T> => ({ ok: true, data });
const fail = (error: string): ActionResult<never> => ({ ok: false, error });

export interface TransferDraft {
  beneficiaryId?: string;
  amount?: number;
  payoutMethod?: PayoutMethod;
  purpose?: TransferPurpose;
  note?: string;
  /** Locked customer rate and when the quote expires (ms epoch). */
  rate?: number;
  quoteExpiresAt?: number;
}

export interface RegistrationInput {
  fullName: string;
  email: string;
  phone: string;
  qid: string;
  nationality: string;
  password: string;
}

const now = () => new Date().toISOString();

const defaultPreferences: Preferences = {
  language: 'en',
  pushNotifications: true,
  rateAlerts: true,
  smsReceipts: true,
  marketing: false,
};

const emptyKyc: KycState = { tier: 0, status: 'not_started' };

interface PersistedState {
  hasOnboarded: boolean;
  isSignedIn: boolean;
  profile: UserProfile | null;
  security: SecuritySettings | null;
  kyc: KycState;
  balance: number;
  transactions: Transaction[];
  beneficiaries: Beneficiary[];
  paymentMethods: PaymentMethod[];
  notifications: AppNotification[];
  rateAlerts: RateAlert[];
  tickets: SupportTicket[];
  devices: Device[];
  preferences: Preferences;
  hideBalance: boolean;
}

interface EphemeralState {
  hydrated: boolean;
  /** True when the app must show the PIN / biometric lock screen. */
  locked: boolean;
  /** Login waiting for its OTP step. */
  pendingLoginEmail: string | null;
  /** Sign-up waiting for its OTP step. */
  pendingRegistration: RegistrationInput | null;
  transferDraft: TransferDraft;
}

interface Actions {
  // session
  setHydrated: () => void;
  completeOnboarding: () => void;
  startRegistration: (input: RegistrationInput) => Promise<ActionResult>;
  completeRegistration: (otp: string) => Promise<ActionResult>;
  startLogin: (email: string, password: string) => Promise<ActionResult<{ needsOtp: boolean }>>;
  completeLogin: (otp: string) => Promise<ActionResult>;
  loadDemoAccount: () => Promise<void>;
  logout: () => void;
  lock: () => void;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlock: () => void;
  requestPasswordReset: (email: string) => Promise<ActionResult>;
  resetPassword: (email: string, otp: string, newPassword: string) => Promise<ActionResult>;
  closeAccount: () => void;

  // security
  changePassword: (current: string, next: string) => Promise<ActionResult>;
  setPin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  updateSecurity: (patch: Partial<Pick<SecuritySettings, 'biometricsEnabled' | 'twoFactorEnabled' | 'privacyMode'>>) => void;
  setFrozen: (frozen: boolean) => void;
  signOutDevice: (id: string) => void;
  signOutOtherDevices: () => void;

  // profile & prefs
  updateProfile: (patch: Partial<UserProfile>) => void;
  setLanguage: (lang: LanguageCode) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  toggleHideBalance: () => void;

  // kyc
  submitKycLevel1: (input: { documentType: KycState['documentType']; frontUri: string; backUri?: string; selfieUri: string }) => Promise<ActionResult>;
  submitKycLevel2: (input: { occupation: string; employer: string; sourceOfFunds: string; monthlyIncome: string; proofOfAddressUri: string }) => Promise<ActionResult>;

  // beneficiaries
  addBeneficiary: (b: Omit<Beneficiary, 'id' | 'createdAt'>) => Beneficiary;
  updateBeneficiary: (id: string, patch: Partial<Beneficiary>) => void;
  removeBeneficiary: (id: string) => void;

  // transfers
  setTransferDraft: (patch: Partial<TransferDraft>) => void;
  resetTransferDraft: () => void;
  submitTransfer: () => Promise<ActionResult<Transaction>>;
  settleTransfer: (id: string) => void;
  cancelTransfer: (id: string) => ActionResult;

  // funding
  addPaymentMethod: (m: Omit<PaymentMethod, 'id' | 'addedAt' | 'isDefault'> & { isDefault?: boolean }) => PaymentMethod;
  removePaymentMethod: (id: string) => void;
  setDefaultPaymentMethod: (id: string) => void;
  fundWithCard: (amount: number, cardLabel: string) => Transaction;
  createBankDeposit: (amount: number, bankLabel: string) => Transaction;
  confirmBankDeposit: (id: string) => void;

  // notifications & alerts
  pushNotification: (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  addRateAlert: (a: Omit<RateAlert, 'id' | 'createdAt' | 'active'>) => void;
  toggleRateAlert: (id: string) => void;
  removeRateAlert: (id: string) => void;

  // support
  createTicket: (t: Pick<SupportTicket, 'subject' | 'category' | 'transactionId'> & { message: string }) => SupportTicket;
  sendTicketMessage: (ticketId: string, text: string) => Promise<void>;
}

export type AppState = PersistedState & EphemeralState & Actions;

const signedOutData = (): Omit<PersistedState, 'hasOnboarded' | 'preferences'> => ({
  isSignedIn: false,
  profile: null,
  security: null,
  kyc: emptyKyc,
  balance: 0,
  transactions: [],
  beneficiaries: [],
  paymentMethods: [],
  notifications: [],
  rateAlerts: [],
  tickets: [],
  devices: [],
  hideBalance: false,
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const notify = (n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) =>
        set((s) => ({ notifications: [{ ...n, id: uid(), createdAt: now(), read: false }, ...s.notifications] }));

      const patchTx = (id: string, patch: Partial<Transaction>) =>
        set((s) => ({ transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: now() } : t)) }));

      return {
        ...signedOutData(),
        hasOnboarded: false,
        preferences: defaultPreferences,
        hydrated: false,
        locked: false,
        pendingLoginEmail: null,
        pendingRegistration: null,
        transferDraft: {},

        // ---------------------------------------------------------------- session
        setHydrated: () => {
          const s = get();
          // Re-lock on cold start when a PIN exists.
          set({
            hydrated: true,
            locked: s.isSignedIn && !!s.security?.pinHash,
            hideBalance: s.security?.privacyMode ? true : s.hideBalance,
          });
          // Settle transfers that were still processing when the app closed.
          s.transactions
            .filter((t) => t.type === 'transfer' && t.status === 'processing')
            .forEach((t) => get().settleTransfer(t.id));
        },

        completeOnboarding: () => set({ hasOnboarded: true }),

        startRegistration: async (input) => {
          await api.sendOtp(input.phone, 'signup');
          set({ pendingRegistration: input });
          return ok(undefined);
        },

        completeRegistration: async (otp) => {
          const input = get().pendingRegistration;
          if (!input) return fail('Your sign-up session expired. Please start again.');
          const valid = await api.verifyOtp(input.phone, otp, 'signup');
          if (!valid) return fail('That code is not correct. Please try again.');
          const passwordHash = await hashSecret(input.password);
          set({
            ...signedOutData(),
            isSignedIn: true,
            hasOnboarded: true,
            pendingRegistration: null,
            profile: {
              id: uid(),
              walletId: makeWalletId(),
              fullName: input.fullName.trim(),
              email: input.email.trim().toLowerCase(),
              phone: input.phone,
              qid: input.qid,
              nationality: input.nationality,
              dateOfBirth: '',
              address: '',
              occupation: '',
              referralCode: makeReferralCode(input.fullName),
              createdAt: now(),
            },
            security: {
              passwordHash,
              passwordChangedAt: now(),
              biometricsEnabled: false,
              twoFactorEnabled: true,
              privacyMode: false,
              frozen: false,
            },
            kyc: emptyKyc,
            devices: [{ id: 'dev_current', name: 'This device', platform: 'AfriSend app', location: 'Doha, Qatar', lastActive: now(), current: true }],
            notifications: [
              {
                id: uid(), category: 'account', title: 'Welcome to AfriSend',
                body: 'Verify your identity to start sending money home.', createdAt: now(), read: false, link: '/kyc',
              },
            ],
          });
          return ok(undefined);
        },

        startLogin: async (email, password) => {
          const s = get();
          const normalized = email.trim().toLowerCase();
          if (normalized === config.demoAccount.email && password === config.demoAccount.password) {
            if (s.profile?.email !== config.demoAccount.email) await get().loadDemoAccount();
            set({ isSignedIn: false, pendingLoginEmail: normalized });
            await api.sendOtp(normalized, 'login');
            return ok({ needsOtp: true });
          }
          if (!s.profile || !s.security || s.profile.email !== normalized) {
            return fail('We could not find an account with that email on this device.');
          }
          const hash = await hashSecret(password);
          if (hash !== s.security.passwordHash) return fail('Incorrect email or password.');
          if (!s.security.twoFactorEnabled) {
            set({ isSignedIn: true, locked: false });
            return ok({ needsOtp: false });
          }
          await api.sendOtp(normalized, 'login');
          set({ pendingLoginEmail: normalized });
          return ok({ needsOtp: true });
        },

        completeLogin: async (otp) => {
          const email = get().pendingLoginEmail;
          if (!email) return fail('Your sign-in session expired. Please sign in again.');
          const valid = await api.verifyOtp(email, otp, 'login');
          if (!valid) return fail('That code is not correct. Please try again.');
          set({ isSignedIn: true, locked: false, pendingLoginEmail: null, hasOnboarded: true });
          return ok(undefined);
        },

        loadDemoAccount: async () => {
          const beneficiaries = demoBeneficiaries();
          const transactions = demoTransactions(beneficiaries);
          set({
            hasOnboarded: true,
            isSignedIn: true,
            locked: false,
            profile: demoProfile(),
            security: {
              passwordHash: await hashSecret(config.demoAccount.password),
              passwordChangedAt: new Date(Date.now() - 90 * 86400000).toISOString(),
              pinHash: await hashSecret(config.demoAccount.pin, 'afrisend.pin'),
              biometricsEnabled: false,
              twoFactorEnabled: true,
              privacyMode: false,
              frozen: false,
            },
            kyc: demoKyc(),
            balance: 4850.5,
            beneficiaries,
            transactions,
            paymentMethods: demoPaymentMethods(),
            notifications: demoNotifications(),
            rateAlerts: demoRateAlerts(),
            tickets: demoTickets(),
            devices: demoDevices(),
            hideBalance: false,
            transferDraft: {},
          });
        },

        logout: () => set({ isSignedIn: false, locked: false, transferDraft: {}, pendingLoginEmail: null }),

        lock: () => {
          const s = get();
          if (s.isSignedIn && s.security?.pinHash) set({ locked: true });
        },

        unlockWithPin: async (pin) => {
          const okPin = await get().verifyPin(pin);
          if (okPin) set({ locked: false });
          return okPin;
        },

        unlock: () => set({ locked: false }),

        requestPasswordReset: async (email) => {
          await api.sendOtp(email, 'password_reset');
          return ok(undefined);
        },

        resetPassword: async (email, otp, newPassword) => {
          const valid = await api.verifyOtp(email, otp, 'password_reset');
          if (!valid) return fail('That code is not correct.');
          const s = get();
          if (!s.profile || s.profile.email !== email.trim().toLowerCase() || !s.security) {
            return fail('No account with that email exists on this device.');
          }
          set({ security: { ...s.security, passwordHash: await hashSecret(newPassword), passwordChangedAt: now() } });
          notify({ category: 'security', title: 'Password changed', body: 'Your password was reset. If this was not you, contact support now.', link: '/settings/security' });
          return ok(undefined);
        },

        closeAccount: () => set({ ...signedOutData(), transferDraft: {}, locked: false }),

        // ---------------------------------------------------------------- security
        changePassword: async (current, next) => {
          const sec = get().security;
          if (!sec) return fail('Not signed in.');
          if ((await hashSecret(current)) !== sec.passwordHash) return fail('Your current password is incorrect.');
          set({ security: { ...sec, passwordHash: await hashSecret(next), passwordChangedAt: now() } });
          notify({ category: 'security', title: 'Password changed', body: 'Your AfriSend password was changed.', link: '/settings/security' });
          return ok(undefined);
        },

        setPin: async (pin) => {
          const sec = get().security;
          if (!sec) return;
          const hadPin = !!sec.pinHash;
          set({ security: { ...sec, pinHash: await hashSecret(pin, 'afrisend.pin') } });
          notify({
            category: 'security',
            title: hadPin ? 'Transaction PIN changed' : 'Transaction PIN created',
            body: 'Your PIN protects transfers and unlocks the app.',
            link: '/settings/security',
          });
        },

        verifyPin: async (pin) => {
          const sec = get().security;
          if (!sec?.pinHash) return false;
          return (await hashSecret(pin, 'afrisend.pin')) === sec.pinHash;
        },

        updateSecurity: (patch) => {
          const sec = get().security;
          if (sec) set({ security: { ...sec, ...patch } });
        },

        setFrozen: (frozen) => {
          const sec = get().security;
          if (!sec) return;
          set({ security: { ...sec, frozen } });
          notify({
            category: 'security',
            title: frozen ? 'Account frozen' : 'Account unfrozen',
            body: frozen ? 'Outgoing transfers and top-ups are blocked until you unfreeze.' : 'Your account is active again.',
            link: '/settings/security',
          });
        },

        signOutDevice: (id) => set((s) => ({ devices: s.devices.filter((d) => d.id !== id || d.current) })),
        signOutOtherDevices: () => set((s) => ({ devices: s.devices.filter((d) => d.current) })),

        // ---------------------------------------------------------------- profile
        updateProfile: (patch) => {
          const p = get().profile;
          if (p) set({ profile: { ...p, ...patch } });
        },
        setLanguage: (language) => set((s) => ({ preferences: { ...s.preferences, language } })),
        updatePreferences: (patch) => set((s) => ({ preferences: { ...s.preferences, ...patch } })),
        toggleHideBalance: () => set((s) => ({ hideBalance: !s.hideBalance })),

        // ---------------------------------------------------------------- kyc
        submitKycLevel1: async (input) => {
          const s = get();
          if (!s.profile) return fail('Not signed in.');
          set({ kyc: { ...s.kyc, status: 'pending', documentType: input.documentType, frontUri: input.frontUri, backUri: input.backUri, selfieUri: input.selfieUri, submittedAt: now() } });
          try {
            const res = await api.submitKyc({
              level: 1,
              documentType: input.documentType ?? 'qid',
              frontUri: input.frontUri,
              backUri: input.backUri,
              selfieUri: input.selfieUri,
              qid: s.profile.qid,
            });
            const tier = (res.status === 'approved' ? Math.max(get().kyc.tier, res.tier) : get().kyc.tier) as KycTier;
            set((st) => ({ kyc: { ...st.kyc, status: res.status, tier, reviewedAt: now(), rejectionReason: res.reason } }));
            if (res.status === 'approved') {
              notify({ category: 'account', title: 'Identity verified', body: `You are now ${TIER_LIMITS[tier].name}. You can send up to ${TIER_LIMITS[tier].monthly.toLocaleString()} QAR a month.`, link: '/kyc/tiers' });
              return ok(undefined);
            }
            return fail(res.reason ?? 'We could not verify your documents.');
          } catch (e) {
            set((st) => ({ kyc: { ...st.kyc, status: 'not_started' } }));
            return fail(e instanceof Error ? e.message : 'Verification failed.');
          }
        },

        submitKycLevel2: async (input) => {
          const s = get();
          if (s.kyc.tier < 1) return fail('Complete identity verification first.');
          const res = await api.submitKyc({ level: 2, ...input });
          if (res.status !== 'approved') return fail(res.reason ?? 'We could not approve your upgrade.');
          set({
            kyc: {
              ...s.kyc, tier: 2, status: 'approved', reviewedAt: now(),
              enhanced: { employer: input.employer, sourceOfFunds: input.sourceOfFunds, monthlyIncome: input.monthlyIncome, proofOfAddressUri: input.proofOfAddressUri, submittedAt: now() },
            },
            profile: s.profile ? { ...s.profile, occupation: input.occupation } : s.profile,
          });
          notify({ category: 'account', title: 'Upgraded to Tier 2', body: 'Your monthly limit is now 50,000 QAR.', link: '/kyc/tiers' });
          return ok(undefined);
        },

        // ---------------------------------------------------------------- beneficiaries
        addBeneficiary: (b) => {
          const created: Beneficiary = { ...b, id: uid(), createdAt: now() };
          set((s) => ({ beneficiaries: [created, ...s.beneficiaries] }));
          return created;
        },
        updateBeneficiary: (id, patch) =>
          set((s) => ({ beneficiaries: s.beneficiaries.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
        removeBeneficiary: (id) => set((s) => ({ beneficiaries: s.beneficiaries.filter((b) => b.id !== id) })),

        // ---------------------------------------------------------------- transfers
        setTransferDraft: (patch) => set((s) => ({ transferDraft: { ...s.transferDraft, ...patch } })),
        resetTransferDraft: () => set({ transferDraft: {} }),

        submitTransfer: async () => {
          const s = get();
          const d = s.transferDraft;
          const ben = s.beneficiaries.find((b) => b.id === d.beneficiaryId);
          if (!ben || !d.amount || !d.rate || !d.payoutMethod) return fail('Transfer details are incomplete.');
          if (s.security?.frozen) return fail('Your account is frozen. Unfreeze it in Security to send money.');
          if (d.quoteExpiresAt && Date.now() > d.quoteExpiresAt) return fail('Your rate quote expired. Go back to refresh it.');
          const fee = transferFee(d.amount, d.payoutMethod);
          const total = d.amount + fee;
          const limitError = checkLimits(s, d.amount);
          if (limitError) return fail(limitError);
          if (total > s.balance) return fail('Insufficient wallet balance. Add funds and try again.');

          const corridor = getCorridor(ben.country);
          const institution = ben.bankName ?? ben.mobileProvider ?? ben.cashPartner ?? '';
          const account = ben.accountNumber ?? ben.mobileNumber ?? ben.phone ?? '';
          const reference = makeReference('TR');
          const tx: Transaction = {
            id: uid(), reference, type: 'transfer', status: 'processing', amount: d.amount, fee,
            rate: d.rate, payoutAmount: d.amount * d.rate, payoutCurrency: corridor.currency,
            beneficiaryId: ben.id,
            beneficiary: { fullName: ben.fullName, country: ben.country, payoutMethod: d.payoutMethod, institution, account },
            purpose: d.purpose, note: d.note, createdAt: now(), updatedAt: now(),
          };
          // Debit first, then call the partner; refund if it fails.
          set((st) => ({ balance: round2(st.balance - total), transactions: [tx, ...st.transactions] }));
          try {
            const res = await api.createTransfer({
              beneficiaryId: ben.id, country: ben.country, payoutMethod: d.payoutMethod, institution: ben.bankCode ?? institution,
              account, beneficiaryName: ben.verifiedName ?? ben.fullName, amount: d.amount, fee, rate: d.rate,
              payoutAmount: tx.payoutAmount ?? 0, payoutCurrency: corridor.currency, purpose: d.purpose ?? 'other', clientReference: reference,
            });
            if (res.status === 'failed') {
              patchTx(tx.id, { status: 'failed', failureReason: res.failureReason });
              set((st) => ({ balance: round2(st.balance + total) }));
              notify({ category: 'transfer', title: 'Transfer failed', body: `${d.amount.toFixed(2)} QAR to ${ben.fullName} could not be delivered and was refunded.`, link: `/transactions/${tx.id}` });
              return ok({ ...tx, status: 'failed', failureReason: res.failureReason });
            }
            return ok(tx);
          } catch (e) {
            patchTx(tx.id, { status: 'failed', failureReason: 'Network error. Your wallet has been refunded.' });
            set((st) => ({ balance: round2(st.balance + total) }));
            return fail(e instanceof Error ? e.message : 'Transfer failed.');
          }
        },

        settleTransfer: (id) => {
          const tx = get().transactions.find((t) => t.id === id);
          if (!tx || tx.status !== 'processing') return;
          patchTx(id, { status: 'completed' });
          if (get().preferences.pushNotifications) {
            notify({
              category: 'transfer', title: 'Transfer delivered',
              body: `${tx.amount.toFixed(2)} QAR to ${tx.beneficiary?.fullName ?? 'your recipient'} has been paid out.`,
              link: `/transactions/${id}`,
            });
          }
        },

        cancelTransfer: (id) => {
          const tx = get().transactions.find((t) => t.id === id);
          if (!tx || tx.status !== 'processing') return fail('Only transfers that are still processing can be cancelled.');
          patchTx(id, { status: 'cancelled' });
          set((s) => ({ balance: round2(s.balance + tx.amount + tx.fee) }));
          notify({ category: 'transfer', title: 'Transfer cancelled', body: `${(tx.amount + tx.fee).toFixed(2)} QAR was returned to your wallet.`, link: `/transactions/${id}` });
          return ok(undefined);
        },

        // ---------------------------------------------------------------- funding
        addPaymentMethod: (m) => {
          const isFirst = get().paymentMethods.length === 0;
          const created: PaymentMethod = { ...m, id: uid(), addedAt: now(), isDefault: m.isDefault ?? isFirst };
          set((s) => ({
            paymentMethods: [
              ...(created.isDefault ? s.paymentMethods.map((p) => ({ ...p, isDefault: false })) : s.paymentMethods),
              created,
            ],
          }));
          return created;
        },
        removePaymentMethod: (id) =>
          set((s) => {
            const rest = s.paymentMethods.filter((p) => p.id !== id);
            if (rest.length && !rest.some((p) => p.isDefault)) rest[0] = { ...rest[0], isDefault: true };
            return { paymentMethods: rest };
          }),
        setDefaultPaymentMethod: (id) =>
          set((s) => ({ paymentMethods: s.paymentMethods.map((p) => ({ ...p, isDefault: p.id === id })) })),

        fundWithCard: (amount, cardLabel) => {
          const fee = cardFundingFee(amount);
          const tx: Transaction = {
            id: uid(), reference: makeReference('DP'), type: 'deposit', status: 'completed', amount, fee,
            fundingMethod: 'card', fundingLabel: cardLabel, createdAt: now(), updatedAt: now(),
          };
          set((s) => ({ balance: round2(s.balance + amount), transactions: [tx, ...s.transactions] }));
          notify({ category: 'wallet', title: 'Wallet funded', body: `${amount.toFixed(2)} QAR from ${cardLabel} was added to your wallet.`, link: `/transactions/${tx.id}` });
          return tx;
        },

        createBankDeposit: (amount, bankLabel) => {
          const tx: Transaction = {
            id: uid(), reference: makeReference('DP'), type: 'deposit', status: 'pending', amount, fee: 0,
            fundingMethod: 'bank', fundingLabel: bankLabel, createdAt: now(), updatedAt: now(),
          };
          set((s) => ({ transactions: [tx, ...s.transactions] }));
          return tx;
        },

        confirmBankDeposit: (id) => {
          const tx = get().transactions.find((t) => t.id === id);
          if (!tx || tx.status !== 'pending') return;
          patchTx(id, { status: 'completed' });
          set((s) => ({ balance: round2(s.balance + tx.amount) }));
          notify({ category: 'wallet', title: 'Bank transfer received', body: `${tx.amount.toFixed(2)} QAR was added to your wallet.`, link: `/transactions/${id}` });
        },

        // ---------------------------------------------------------------- notifications
        pushNotification: notify,
        markNotificationRead: (id) =>
          set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
        markAllNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
        clearNotifications: () => set({ notifications: [] }),
        addRateAlert: (a) =>
          set((s) => ({ rateAlerts: [{ ...a, id: uid(), active: true, createdAt: now() }, ...s.rateAlerts] })),
        toggleRateAlert: (id) =>
          set((s) => ({ rateAlerts: s.rateAlerts.map((r) => (r.id === id ? { ...r, active: !r.active } : r)) })),
        removeRateAlert: (id) => set((s) => ({ rateAlerts: s.rateAlerts.filter((r) => r.id !== id) })),

        // ---------------------------------------------------------------- support
        createTicket: ({ subject, category, transactionId, message }) => {
          const ticket: SupportTicket = {
            id: uid(), reference: makeReference('TK'), subject, category, transactionId, status: 'open', createdAt: now(),
            messages: [{ id: uid(), from: 'user', text: message, createdAt: now() }],
          };
          set((s) => ({ tickets: [ticket, ...s.tickets] }));
          void api.sendSupportMessage(ticket.reference, message).then((reply) =>
            set((s) => ({
              tickets: s.tickets.map((t) => (t.id === ticket.id ? { ...t, status: 'in_progress', messages: [...t.messages, reply] } : t)),
            })),
          );
          return ticket;
        },

        sendTicketMessage: async (ticketId, text) => {
          const msg = { id: uid(), from: 'user' as const, text, createdAt: now() };
          set((s) => ({ tickets: s.tickets.map((t) => (t.id === ticketId ? { ...t, messages: [...t.messages, msg] } : t)) }));
          const ticket = get().tickets.find((t) => t.id === ticketId);
          if (!ticket) return;
          const reply = await api.sendSupportMessage(ticket.reference, text);
          set((s) => ({
            tickets: s.tickets.map((t) => (t.id === ticketId ? { ...t, status: 'in_progress', messages: [...t.messages, reply] } : t)),
          }));
        },
      };
    },
    {
      name: 'afrisend-store',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s): PersistedState => ({
        hasOnboarded: s.hasOnboarded,
        isSignedIn: s.isSignedIn,
        profile: s.profile,
        security: s.security,
        kyc: s.kyc,
        balance: s.balance,
        transactions: s.transactions,
        beneficiaries: s.beneficiaries,
        paymentMethods: s.paymentMethods,
        notifications: s.notifications,
        rateAlerts: s.rateAlerts,
        tickets: s.tickets,
        devices: s.devices,
        preferences: s.preferences,
        hideBalance: s.hideBalance,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);

const round2 = (n: number) => Math.round(n * 100) / 100;

/** QAR sent this calendar month (failed/cancelled transfers don't count). */
export function monthlySent(transactions: Transaction[], at = new Date()): number {
  return transactions
    .filter((t) => t.type === 'transfer' && t.status !== 'failed' && t.status !== 'cancelled')
    .filter((t) => {
      const d = new Date(t.createdAt);
      return d.getFullYear() === at.getFullYear() && d.getMonth() === at.getMonth();
    })
    .reduce((sum, t) => sum + t.amount, 0);
}

/** Returns an error message when a transfer would break the KYC tier limits. */
export function checkLimits(s: Pick<AppState, 'kyc' | 'transactions'>, amount: number): string | null {
  const limits = TIER_LIMITS[s.kyc.tier];
  if (s.kyc.tier === 0) return 'Verify your identity before sending money.';
  if (amount > limits.perTransaction) {
    return `Your ${limits.name} limit is ${limits.perTransaction.toLocaleString()} QAR per transfer.`;
  }
  const used = monthlySent(s.transactions);
  if (used + amount > limits.monthly) {
    const left = Math.max(0, limits.monthly - used);
    return `This would exceed your monthly limit. You can send ${left.toLocaleString()} QAR more this month.`;
  }
  return null;
}
