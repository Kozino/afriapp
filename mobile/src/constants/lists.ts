import type { Relationship, TransferPurpose } from '@/types/models';

export const NATIONALITIES = [
  'Nigerian', 'Ghanaian', 'Kenyan', 'Ugandan', 'Tanzanian', 'Rwandan', 'South African', 'Egyptian', 'Ethiopian',
  'Cameroonian', 'Senegalese', 'Ivorian', 'Sierra Leonean', 'Zambian', 'Moroccan', 'Congolese (DRC)', 'Sudanese',
  'Somali', 'Eritrean', 'Malawian', 'Zimbabwean', 'Gambian', 'Liberian', 'Togolese', 'Beninese', 'Other',
];

export const RELATIONSHIPS: { value: Relationship; label: string }[] = [
  { value: 'parent', label: 'Parent' },
  { value: 'spouse', label: 'Spouse / partner' },
  { value: 'child', label: 'Child' },
  { value: 'sibling', label: 'Brother / sister' },
  { value: 'family', label: 'Other family' },
  { value: 'friend', label: 'Friend' },
  { value: 'business', label: 'Business / supplier' },
  { value: 'self', label: 'Myself (own account)' },
  { value: 'other', label: 'Other' },
];

export const PURPOSES: { value: TransferPurpose; label: string }[] = [
  { value: 'family_support', label: 'Family support' },
  { value: 'education', label: 'Education / school fees' },
  { value: 'medical', label: 'Medical expenses' },
  { value: 'housing', label: 'Rent / building project' },
  { value: 'savings', label: 'Savings / investment' },
  { value: 'business', label: 'Business payment' },
  { value: 'gift', label: 'Gift' },
  { value: 'other', label: 'Other' },
];

export const purposeLabel = (p?: TransferPurpose) => PURPOSES.find((x) => x.value === p)?.label ?? '—';
export const relationshipLabel = (r?: Relationship) => RELATIONSHIPS.find((x) => x.value === r)?.label ?? '—';

export const SOURCES_OF_FUNDS = ['Salary', 'Business income', 'Savings', 'Gift / family', 'Investment income', 'Other'];
export const INCOME_BANDS = ['Below 3,000 QAR', '3,000 – 5,000 QAR', '5,000 – 10,000 QAR', '10,000 – 20,000 QAR', 'Above 20,000 QAR'];

export const QATAR_BANKS = ['Qatar National Bank (QNB)', 'Doha Bank', 'Commercial Bank', 'Qatar Islamic Bank (QIB)', 'Dukhan Bank', 'Masraf Al Rayan', 'Ahli Bank'];
