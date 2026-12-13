import type { CountryCode, Corridor } from '@/types/models';

/**
 * Supported send corridors (Qatar → Africa).
 * Rates are mock mid-market values in units of the payout currency per 1 QAR.
 * In production these come from the rates endpoint and are refreshed per quote.
 */
const standardDelivery = { bank: 'Within 30 minutes', mobile: 'Within 2 minutes', cash: 'Ready in 1 hour' };

export const CORRIDORS: Corridor[] = [
  {
    code: 'NG', country: 'Nigeria', currency: 'NGN', symbol: '₦', flag: '🇳🇬',
    flagColors: ['#008751', '#FFFFFF', '#008751'], rate: 421.06, accountLength: 10,
    banks: [
      { name: 'Access Bank', code: '044' }, { name: 'GTBank', code: '058' },
      { name: 'Zenith Bank', code: '057' }, { name: 'First Bank of Nigeria', code: '011' },
      { name: 'United Bank for Africa (UBA)', code: '033' }, { name: 'Kuda Bank', code: '50211' },
    ],
    mobileProviders: ['OPay', 'PalmPay', 'MTN MoMo', 'Airtel Money'],
    cashPartners: ['Access Bank branches', 'Wema Bank branches'],
    delivery: { bank: 'Within 5 minutes', mobile: 'Within 2 minutes', cash: 'Ready in 1 hour' },
  },
  {
    code: 'GH', country: 'Ghana', currency: 'GHS', symbol: 'GH₵', flag: '🇬🇭',
    flagColors: ['#CE1126', '#FCD116', '#006B3F'], rate: 4.28, accountLength: 13,
    banks: [
      { name: 'Ecobank Ghana', code: '130100' }, { name: 'GCB Bank', code: '040100' },
      { name: 'Fidelity Bank Ghana', code: '240100' }, { name: 'Absa Bank Ghana', code: '030100' },
      { name: 'Stanbic Bank Ghana', code: '190100' },
    ],
    mobileProviders: ['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money'],
    cashPartners: ['Ecobank branches', 'GCB branches'],
    delivery: standardDelivery,
  },
  {
    code: 'KE', country: 'Kenya', currency: 'KES', symbol: 'KSh', flag: '🇰🇪',
    flagColors: ['#000000', '#BB0000', '#006600'], rate: 35.55, accountLength: 12,
    banks: [
      { name: 'Equity Bank Kenya', code: '068' }, { name: 'KCB Bank', code: '001' },
      { name: 'Co-operative Bank', code: '011' }, { name: 'Absa Bank Kenya', code: '003' },
      { name: 'NCBA Bank', code: '007' },
    ],
    mobileProviders: ['M-Pesa (Safaricom)', 'Airtel Money', 'T-Kash'],
    cashPartners: ['Equity Bank agents'],
    delivery: standardDelivery,
  },
  {
    code: 'UG', country: 'Uganda', currency: 'UGX', symbol: 'USh', flag: '🇺🇬',
    flagColors: ['#000000', '#FCDC04', '#D90000'], rate: 1018.4, accountLength: 12,
    banks: [
      { name: 'Stanbic Bank Uganda', code: '04' }, { name: 'Centenary Bank', code: '06' },
      { name: 'Absa Bank Uganda', code: '02' }, { name: 'DFCU Bank', code: '03' },
    ],
    mobileProviders: ['MTN MoMo Uganda', 'Airtel Money Uganda'],
    cashPartners: ['Centenary Bank branches'],
    delivery: standardDelivery,
  },
  {
    code: 'TZ', country: 'Tanzania', currency: 'TZS', symbol: 'TSh', flag: '🇹🇿',
    flagColors: ['#1EB53A', '#FCD116', '#00A3DD'], rate: 724.8, accountLength: 12,
    banks: [{ name: 'CRDB Bank', code: '01' }, { name: 'NMB Bank', code: '02' }],
    mobileProviders: ['Vodacom M-Pesa', 'Tigo Pesa', 'Airtel Money'],
    cashPartners: ['CRDB branches'],
    delivery: standardDelivery,
  },
  {
    code: 'RW', country: 'Rwanda', currency: 'RWF', symbol: 'FRw', flag: '🇷🇼',
    flagColors: ['#00A1DE', '#FAD201', '#20603D'], rate: 394.5, accountLength: 12,
    banks: [
      { name: 'Bank of Kigali', code: '040' }, { name: 'Equity Bank Rwanda', code: '068' },
      { name: 'Ecobank Rwanda', code: '010' },
    ],
    mobileProviders: ['MTN MoMo Rwanda', 'Airtel Money Rwanda'],
    cashPartners: ['Bank of Kigali branches'],
    delivery: standardDelivery,
  },
  {
    code: 'ZA', country: 'South Africa', currency: 'ZAR', symbol: 'R', flag: '🇿🇦',
    flagColors: ['#007A4D', '#FFB612', '#DE3831'], rate: 4.57, accountLength: 11,
    banks: [{ name: 'Standard Bank', code: '051001' }, { name: 'Capitec', code: '470010' }, { name: 'FNB', code: '250655' }],
    mobileProviders: [],
    cashPartners: ['Shoprite Money Market'],
    delivery: { bank: 'Within 1 hour', mobile: '—', cash: 'Ready in 1 hour' },
  },
  {
    code: 'EG', country: 'Egypt', currency: 'EGP', symbol: 'E£', flag: '🇪🇬',
    flagColors: ['#CE1126', '#FFFFFF', '#000000'], rate: 13.38, accountLength: 16,
    banks: [{ name: 'National Bank of Egypt (NBE)', code: '0003' }, { name: 'Banque Misr', code: '0002' }],
    mobileProviders: ['Vodafone Cash', 'InstaPay'],
    cashPartners: ['NBE branches'],
    delivery: standardDelivery,
  },
  {
    code: 'ET', country: 'Ethiopia', currency: 'ETB', symbol: 'Br', flag: '🇪🇹',
    flagColors: ['#078930', '#FCDD09', '#DA121A'], rate: 34.2, accountLength: 13,
    banks: [{ name: 'Commercial Bank of Ethiopia (CBE)', code: '001' }, { name: 'Dashen Bank', code: '002' }],
    mobileProviders: ['Telebirr', 'CBE Birr'],
    cashPartners: ['CBE branches'],
    delivery: standardDelivery,
  },
  {
    code: 'CM', country: 'Cameroon', currency: 'XAF', symbol: 'FCFA', flag: '🇨🇲',
    flagColors: ['#007A5E', '#CE1126', '#FCD116'], rate: 165.2, accountLength: 11,
    banks: [
      { name: 'Afriland First Bank', code: '10005' }, { name: 'Ecobank Cameroon', code: '10029' },
      { name: 'Société Générale Cameroun', code: '10003' },
    ],
    mobileProviders: ['MTN MoMo Cameroon', 'Orange Money Cameroon'],
    cashPartners: ['Express Union agents'],
    delivery: standardDelivery,
  },
  {
    code: 'SN', country: 'Senegal', currency: 'XOF', symbol: 'CFA', flag: '🇸🇳',
    flagColors: ['#00853F', '#FDEF42', '#E31B23'], rate: 165.2, accountLength: 12,
    banks: [
      { name: 'CBAO Groupe Attijariwafa', code: 'SN012' }, { name: 'Société Générale Sénégal', code: 'SN011' },
      { name: 'Ecobank Sénégal', code: 'SN094' },
    ],
    mobileProviders: ['Wave', 'Orange Money Senegal', 'Free Money'],
    cashPartners: ['Wari agents'],
    delivery: standardDelivery,
  },
  {
    code: 'CI', country: "Côte d'Ivoire", currency: 'XOF', symbol: 'CFA', flag: '🇨🇮',
    flagColors: ['#F77F00', '#FFFFFF', '#009E60'], rate: 165.2, accountLength: 12,
    banks: [{ name: 'SGBCI', code: 'CI008' }, { name: 'Ecobank CI', code: 'CI059' }],
    mobileProviders: ['Wave', 'MTN MoMo', 'Orange Money'],
    cashPartners: ['Ecobank branches'],
    delivery: standardDelivery,
  },
  {
    code: 'SL', country: 'Sierra Leone', currency: 'SLE', symbol: 'Le', flag: '🇸🇱',
    flagColors: ['#1EB53A', '#FFFFFF', '#0072C6'], rate: 6.25, accountLength: 12,
    banks: [{ name: 'Rokel Commercial Bank', code: 'SL01' }],
    mobileProviders: ['Orange Money', 'Africell Money'],
    cashPartners: ['Rokel Bank branches'],
    delivery: standardDelivery,
  },
  {
    code: 'ZM', country: 'Zambia', currency: 'ZMW', symbol: 'ZK', flag: '🇿🇲',
    flagColors: ['#198A00', '#DE2010', '#EF7D00'], rate: 7.35, accountLength: 13,
    banks: [{ name: 'Zanaco', code: 'ZM01' }, { name: 'Stanbic Zambia', code: 'ZM02' }],
    mobileProviders: ['Airtel Money', 'MTN MoMo'],
    cashPartners: ['Zanaco branches'],
    delivery: standardDelivery,
  },
  {
    code: 'MA', country: 'Morocco', currency: 'MAD', symbol: 'DH', flag: '🇲🇦',
    flagColors: ['#C1272D', '#006233', '#C1272D'], rate: 2.7, accountLength: 24,
    banks: [{ name: 'Attijariwafa Bank', code: 'MA01' }, { name: 'Bank of Africa', code: 'MA02' }],
    mobileProviders: [],
    cashPartners: ['Wafacash agents'],
    delivery: { bank: 'Within 1 hour', mobile: '—', cash: 'Ready in 1 hour' },
  },
  {
    code: 'CD', country: 'DR Congo', currency: 'CDF', symbol: 'FC', flag: '🇨🇩',
    flagColors: ['#007FFF', '#F7D618', '#CE1021'], rate: 780, accountLength: 12,
    banks: [{ name: 'Rawbank', code: 'CD01' }, { name: 'Equity BCDC', code: 'CD02' }],
    mobileProviders: ['Vodacom M-Pesa', 'Orange Money', 'Airtel Money'],
    cashPartners: ['Rawbank branches'],
    delivery: standardDelivery,
  },
];

const byCode = new Map(CORRIDORS.map((c) => [c.code, c]));

export function getCorridor(code: CountryCode | string | undefined): Corridor {
  return byCode.get(code as CountryCode) ?? CORRIDORS[0];
}

/** Payout methods actually available in a corridor. */
export function availablePayoutMethods(corridor: Corridor) {
  return (['bank', 'mobile', 'cash'] as const).filter((m) =>
    m === 'bank' ? corridor.banks.length > 0 : m === 'mobile' ? corridor.mobileProviders.length > 0 : corridor.cashPartners.length > 0,
  );
}
