import { CARD_FUNDING_FEE_RATE, FREE_TRANSFER_THRESHOLD, FX_MARGIN, TIER_LIMITS, TRANSFER_FEES } from '@/constants/pricing';

/**
 * Draft legal and compliance texts for the MVP.
 * They are placeholders written for review: final versions must be approved
 * by legal counsel and the licensed partner before launch.
 */
export type LegalDocId = 'terms' | 'privacy' | 'aml' | 'fees' | 'refunds' | 'complaints';

export interface LegalDoc {
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

const UPDATED = 'December 2026 (draft)';

export const LEGAL_DOCS: Record<LegalDocId, LegalDoc> = {
  terms: {
    title: 'Terms of Service',
    updated: UPDATED,
    sections: [
      { heading: 'About AfriSend', body: 'AfriSend is a remittance app for people living in Qatar who send money to Africa. AfriSend is in a pre-launch phase. Before money transfer services go live, they will be provided together with a payment institution licensed by Qatar Central Bank (QCB). This MVP does not move real money.' },
      { heading: 'Who can use AfriSend', body: 'You must be at least 18, hold a valid Qatar ID or passport with a valid residence permit, and use the service only for yourself. You may hold only one account.' },
      { heading: 'Your account', body: 'Keep your password, PIN and one-time codes secret. We will never ask for them. Tell us immediately if you think someone else has access to your account. You can freeze your account in Security at any time.' },
      { heading: 'Sending money', body: 'Before you confirm a transfer we show the amount, fee, exchange rate, the amount the recipient gets, and the expected delivery time. The exchange rate is guaranteed for the time shown on the review screen. You are responsible for entering correct recipient details.' },
      { heading: 'Limits and checks', body: 'Sending limits depend on your verification level. We may delay, refuse or reverse a transfer when the law requires it, including for sanctions screening and anti-money-laundering checks, and we may not always be able to tell you why.' },
      { heading: 'Fees', body: 'Our fees and exchange margin are listed in “Fees & exchange rates”. We will give you notice before fees change.' },
      { heading: 'Closing your account', body: 'You can close your account in Settings once your balance is zero and no transfers are in progress. We keep records for as long as the law requires.' },
      { heading: 'Governing law', body: 'These terms are governed by the laws of the State of Qatar.' },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: UPDATED,
    sections: [
      { heading: 'What we collect', body: 'Identity data (name, Qatar ID or passport, date of birth, nationality, photos and selfie), contact data (email, mobile, address), financial data (transfers, recipients, funding methods) and device data (device type, approximate location, sign-in history).' },
      { heading: 'Why we use it', body: 'To open and secure your account, verify your identity, process transfers, prevent fraud and financial crime, meet our legal obligations under Qatar’s anti-money-laundering laws, and support you.' },
      { heading: 'Who we share it with', body: 'Our licensed partner, identity-verification and payout partners, and authorities when the law requires. We never sell your personal data.' },
      { heading: 'How we protect it', body: 'Data is encrypted in transit and at rest. Card numbers are handled by a PCI-DSS certified processor; AfriSend only stores the last four digits. In this demo, all data stays on your device.' },
      { heading: 'How long we keep it', body: 'Transaction and identity records are kept for the period required by law after your account closes. Other data is deleted when no longer needed.' },
      { heading: 'Your rights', body: 'In line with Qatar’s Personal Data Privacy Protection Law (Law No. 13 of 2016) you can ask to access or correct your data, or object to some uses of it. Contact privacy@afrisend.app.' },
    ],
  },
  aml: {
    title: 'Anti-Money Laundering & KYC',
    updated: UPDATED,
    sections: [
      { heading: 'Our commitment', body: 'AfriSend is designed to comply with Qatar’s Law No. 20 of 2019 on Combating Money Laundering and Terrorism Financing and the related QCB instructions.' },
      { heading: 'Know your customer', body: 'Every customer is identified with a Qatar ID or passport and a selfie liveness check before sending money. Higher limits require information about occupation, employer, source of funds and proof of address.' },
      { heading: 'Screening and monitoring', body: 'Customers and recipients are screened against sanctions and politically-exposed-person lists. Transfers are monitored for unusual patterns. Each transfer records its purpose.' },
      { heading: 'Reporting', body: 'Suspicious activity is reported to the Qatar Financial Information Unit as required by law. We are not allowed to tell customers when a report is made.' },
      { heading: 'Limits', body: Object.values(TIER_LIMITS).map((l) => `${l.name}: ${l.monthly ? `${l.monthly.toLocaleString()} QAR per month, ${l.perTransaction.toLocaleString()} QAR per transfer` : 'no transfers'}`).join('. ') + '.' },
    ],
  },
  fees: {
    title: 'Fees & exchange rates',
    updated: UPDATED,
    sections: [
      { heading: 'Transfer fees', body: `Mobile money: ${TRANSFER_FEES.mobile} QAR. Bank transfer: ${TRANSFER_FEES.bank} QAR. Cash pickup: ${TRANSFER_FEES.cash} QAR. Transfers of ${FREE_TRANSFER_THRESHOLD.toLocaleString()} QAR or more have no transfer fee.` },
      { heading: 'Exchange rate', body: `Our rate is the mid-market rate minus a margin of ${(FX_MARGIN * 100).toFixed(1)}%. The exact rate and the amount your recipient gets are shown before you confirm, and stay fixed while the rate guarantee is running.` },
      { heading: 'Adding money', body: `Bank transfer from a Qatar bank account in your name: free. Debit card: ${(CARD_FUNDING_FEE_RATE * 100).toFixed(1)}% of the amount.` },
      { heading: 'Other fees', body: 'No account fees, no monthly fees and no fees for cancelled or failed transfers. Your recipient’s bank or mobile wallet provider may charge their own fees.' },
    ],
  },
  refunds: {
    title: 'Cancellations & refunds',
    updated: UPDATED,
    sections: [
      { heading: 'Cancelling a transfer', body: 'You can cancel a transfer while it shows “Processing”. The full amount, including the fee, goes back to your wallet straight away.' },
      { heading: 'Failed transfers', body: 'If a payout partner rejects a transfer (for example, because the account is closed), we refund your wallet in full and tell you why when we can.' },
      { heading: 'Wrong recipient details', body: 'If you entered the wrong details and the money has been paid out, we will contact the receiving institution on your behalf, but we cannot guarantee recovery.' },
      { heading: 'Unclaimed cash pickups', body: 'Cash pickups not collected within 30 days are cancelled and refunded to your wallet.' },
    ],
  },
  complaints: {
    title: 'Complaints procedure',
    updated: UPDATED,
    sections: [
      { heading: 'How to complain', body: 'In the app go to Help & Support → Make a complaint, or email complaints@afrisend.app. Tell us what happened and include any transaction references.' },
      { heading: 'Our timeline', body: 'We acknowledge your complaint within 1 business day and aim to send a final response within 5 business days. Complex cases may take up to 15 business days; we will keep you updated.' },
      { heading: 'Escalation', body: 'If you are not satisfied with our final response, you can contact the Consumer Protection Department of Qatar Central Bank.' },
      { heading: 'Free of charge', body: 'Making a complaint is free and will not affect how we treat you.' },
    ],
  },
};
