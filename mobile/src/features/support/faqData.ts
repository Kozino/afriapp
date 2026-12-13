/** Help centre content. Kept in code for the MVP; moves to a CMS later. */
export interface FaqItem {
  q: string;
  a: string;
  topic: 'Sending' | 'Wallet' | 'Account' | 'Security' | 'Fees';
}

export const FAQ: FaqItem[] = [
  { topic: 'Sending', q: 'How long does a transfer take?', a: 'Mobile money payouts usually arrive within 2 minutes. Bank transfers take up to 30 minutes in most corridors, and cash pickup is ready within an hour. You can follow each step on the transfer receipt.' },
  { topic: 'Sending', q: 'Which countries can I send to?', a: 'Nigeria, Ghana, Kenya, Uganda, Tanzania, Rwanda, South Africa, Egypt, Ethiopia, Cameroon, Senegal, Côte d’Ivoire, Sierra Leone, Zambia, Morocco and DR Congo.' },
  { topic: 'Sending', q: 'Can I cancel a transfer?', a: 'Yes, while it is still “Processing”. Open the transfer from Activity and tap “Cancel transfer”. The full amount including the fee goes back to your wallet.' },
  { topic: 'Sending', q: 'I sent money to the wrong account. What now?', a: 'Contact us immediately from the transfer receipt (“Report a problem”). If the money has not been paid out we can stop it. If it has been paid, we will work with the receiving bank, but recovery is not guaranteed.' },
  { topic: 'Sending', q: 'Why do you ask for the purpose of a transfer?', a: 'Qatar anti-money-laundering rules require remittance providers to record why money is being sent. It is a quick question and does not affect your fee.' },
  { topic: 'Fees', q: 'How much does it cost?', a: 'A flat fee of 7 QAR (mobile money), 9 QAR (bank) or 12 QAR (cash pickup). Transfers of 3,000 QAR or more are free. Our exchange rate includes a 0.8% margin over the mid-market rate. You always see the total before you confirm.' },
  { topic: 'Wallet', q: 'How do I add money to my wallet?', a: 'Tap “Add funds”. Bank transfer from any Qatar bank is free and usually arrives within one business day. Debit card top-ups are instant with a 1.5% card fee.' },
  { topic: 'Wallet', q: 'Is my money safe?', a: 'At launch, customer funds will be held in a safeguarded account at our licensed partner bank, separate from company money. This demo does not hold or move any real money.' },
  { topic: 'Account', q: 'Why do I need to verify my identity?', a: 'Qatar Central Bank rules require every remittance customer to be identified. Tier 1 (ID + selfie) lets you send up to 5,000 QAR a month; Tier 2 adds source-of-funds details for up to 50,000 QAR.' },
  { topic: 'Account', q: 'How do I change my phone number or name?', a: 'Verified details can only be changed by our support team to protect you from fraud. Open Help & Support and create a ticket with the category “Account”.' },
  { topic: 'Security', q: 'I forgot my PIN.', a: 'Sign out from the lock screen and sign back in with your email, password and one-time code, then set a new PIN in Security.' },
  { topic: 'Security', q: 'I think someone else is using my account.', a: 'Go to Security and tap “Freeze account” to block outgoing money straight away, then change your password and contact us.' },
];
