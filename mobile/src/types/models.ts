/**
 * Domain models shared by the store, the API layer and the screens.
 * These mirror what the future backend will return, so screens don't change
 * when the mock API is swapped for the real one.
 */

export type CountryCode =
  | 'NG' | 'GH' | 'KE' | 'UG' | 'TZ' | 'RW' | 'ZA' | 'EG' | 'ET'
  | 'CM' | 'SN' | 'CI' | 'SL' | 'ZM' | 'MA' | 'CD';

export type PayoutMethod = 'bank' | 'mobile' | 'cash';

export interface Bank {
  name: string;
  code: string;
}

export interface Corridor {
  code: CountryCode;
  country: string;
  currency: string;
  symbol: string;
  flag: string;
  /** Flag stripes used for the round flag badge (top → bottom). */
  flagColors: string[];
  /** Units of the payout currency per 1 QAR (mock mid-market rate). */
  rate: number;
  banks: Bank[];
  mobileProviders: string[];
  cashPartners: string[];
  /** Typical delivery time shown to the customer. */
  delivery: Record<PayoutMethod, string>;
  /** Account number length used for basic validation (bank payouts). */
  accountLength: number;
}

export type Relationship =
  | 'family' | 'spouse' | 'parent' | 'child' | 'sibling' | 'friend' | 'business' | 'self' | 'other';

export interface Beneficiary {
  id: string;
  fullName: string;
  country: CountryCode;
  payoutMethod: PayoutMethod;
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  mobileProvider?: string;
  mobileNumber?: string;
  cashPartner?: string;
  phone?: string;
  relationship: Relationship;
  /** Name returned by the account-name lookup, when it ran. */
  verifiedName?: string;
  createdAt: string;
  favourite?: boolean;
}

export type TransactionStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type TransactionType = 'transfer' | 'deposit';

export type TransferPurpose =
  | 'family_support' | 'education' | 'medical' | 'savings' | 'housing' | 'business' | 'gift' | 'other';

export interface BeneficiarySnapshot {
  fullName: string;
  country: CountryCode;
  payoutMethod: PayoutMethod;
  institution: string;
  account: string;
}

export interface Transaction {
  id: string;
  reference: string;
  type: TransactionType;
  status: TransactionStatus;
  /** QAR amount sent or deposited (excludes fee). */
  amount: number;
  fee: number;
  createdAt: string;
  updatedAt: string;
  /** Transfers only */
  rate?: number;
  payoutAmount?: number;
  payoutCurrency?: string;
  beneficiaryId?: string;
  beneficiary?: BeneficiarySnapshot;
  purpose?: TransferPurpose;
  note?: string;
  /** Deposits only */
  fundingMethod?: 'card' | 'bank';
  fundingLabel?: string;
  failureReason?: string;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank';
  label: string;
  last4: string;
  brand?: 'visa' | 'mastercard' | 'card';
  expiry?: string;
  holderName?: string;
  bankName?: string;
  accountType?: string;
  isDefault: boolean;
  addedAt: string;
}

export type NotificationCategory = 'transfer' | 'wallet' | 'rates' | 'security' | 'account';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  /** In-app route opened when the notification is tapped. */
  link?: string;
}

export interface RateAlert {
  id: string;
  country: CountryCode;
  targetRate: number;
  active: boolean;
  createdAt: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export interface ChatMessage {
  id: string;
  from: 'user' | 'agent';
  text: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  reference: string;
  subject: string;
  category: 'general' | 'transfer_issue' | 'dispute' | 'account' | 'complaint';
  status: TicketStatus;
  transactionId?: string;
  messages: ChatMessage[];
  createdAt: string;
}

export interface Device {
  id: string;
  name: string;
  platform: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export type KycTier = 0 | 1 | 2;
export type KycStatus = 'not_started' | 'pending' | 'approved' | 'rejected';
export type IdDocumentType = 'qid' | 'passport';

export interface KycState {
  tier: KycTier;
  status: KycStatus;
  documentType?: IdDocumentType;
  frontUri?: string;
  backUri?: string;
  selfieUri?: string;
  submittedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  /** Tier 2 (enhanced due diligence) details */
  enhanced?: {
    employer: string;
    sourceOfFunds: string;
    monthlyIncome: string;
    proofOfAddressUri: string;
    submittedAt: string;
  };
}

export interface UserProfile {
  id: string;
  walletId: string;
  fullName: string;
  email: string;
  phone: string;
  qid: string;
  nationality: string;
  dateOfBirth: string;
  address: string;
  occupation: string;
  avatarUri?: string;
  referralCode: string;
  createdAt: string;
}

export interface SecuritySettings {
  passwordHash: string;
  passwordChangedAt: string;
  pinHash?: string;
  biometricsEnabled: boolean;
  twoFactorEnabled: boolean;
  privacyMode: boolean;
  frozen: boolean;
}

export interface Preferences {
  language: LanguageCode;
  pushNotifications: boolean;
  rateAlerts: boolean;
  smsReceipts: boolean;
  marketing: boolean;
}

export type LanguageCode = 'en' | 'fr' | 'ar' | 'sw' | 'lg' | 'tw';
