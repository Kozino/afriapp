import type {
  ChatMessage,
  CountryCode,
  IdDocumentType,
  KycStatus,
  KycTier,
  PayoutMethod,
  TransactionStatus,
  TransferPurpose,
} from '@/types/models';

/**
 * Contract between the app and the backend.
 * `mockApi` implements it on the device for the MVP; `httpApi` maps it to the
 * Express server in /server. Screens and the store only ever use this interface.
 */

export type OtpPurpose = 'login' | 'signup' | 'password_reset' | 'card_payment' | 'sensitive_change';

export interface RateQuote {
  country: CountryCode;
  currency: string;
  /** Mid-market units per 1 QAR */
  midMarket: number;
  /** 24h change in percent */
  change24h: number;
  updatedAt: string;
}

export interface CreateTransferRequest {
  beneficiaryId: string;
  country: CountryCode;
  payoutMethod: PayoutMethod;
  institution: string;
  account: string;
  beneficiaryName: string;
  amount: number;
  fee: number;
  rate: number;
  payoutAmount: number;
  payoutCurrency: string;
  purpose: TransferPurpose;
  clientReference: string;
}

export type KycSubmission =
  | {
      level: 1;
      documentType: IdDocumentType;
      frontUri: string;
      backUri?: string;
      selfieUri: string;
      qid: string;
    }
  | {
      level: 2;
      occupation: string;
      employer: string;
      sourceOfFunds: string;
      monthlyIncome: string;
      proofOfAddressUri: string;
    };

export interface AfriSendApi {
  sendOtp(target: string, purpose: OtpPurpose): Promise<{ expiresInSeconds: number }>;
  verifyOtp(target: string, code: string, purpose: OtpPurpose): Promise<boolean>;

  getRates(): Promise<RateQuote[]>;
  resolveAccount(country: CountryCode, bankCode: string, accountNumber: string): Promise<{ accountName: string } | null>;

  submitKyc(payload: KycSubmission): Promise<{ status: KycStatus; tier: KycTier; reason?: string }>;

  createTransfer(payload: CreateTransferRequest): Promise<{ reference: string; status: TransactionStatus; failureReason?: string }>;

  /** Starts a card top-up; the card issuer then asks for a 3-D Secure code. */
  initiateCardCharge(payload: { amount: number; last4: string }): Promise<{ chargeId: string; otpTarget: string }>;
  confirmCardCharge(chargeId: string, otp: string): Promise<boolean>;

  sendSupportMessage(ticketReference: string, text: string): Promise<ChatMessage>;
}
