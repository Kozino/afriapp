/**
 * AfriSend design tokens.
 * A fresh emerald brand colour with a family of bright accents (orange, blue,
 * violet, pink, teal, amber) so screens feel warm and colourful, not one-tone.
 * Every screen pulls colours, spacing, radii and type sizes from here.
 */
export const colors = {
  primary: '#0B8A5E',
  primaryDark: '#087350',
  primaryMid: '#13A574',
  primarySoft: '#DDF5EA',
  primaryTint: '#F0FBF6',
  mint: '#B5F2D6',
  mintSoft: '#ECFDF5',
  lime: '#84CC16',

  // Accents
  orange: '#F97316',
  orangeSoft: '#FFEDD5',
  amber: '#F59E0B',
  amberSoft: '#FEF3C7',
  blue: '#3B82F6',
  blueSoft: '#DBEAFE',
  violet: '#8B5CF6',
  violetSoft: '#EDE9FE',
  pink: '#EC4899',
  pinkSoft: '#FCE7F3',
  teal: '#14B8A6',
  tealSoft: '#CCFBF1',
  sky: '#0EA5E9',
  skySoft: '#E0F2FE',

  success: '#059669',
  successBright: '#10B981',
  successSoft: '#D1FAE5',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#E11D48',
  dangerSoft: '#FFE4E6',
  info: '#0284C7',
  infoSoft: '#E0F2FE',

  text: '#0F172A',
  textStrong: '#0F172A',
  textBody: '#334155',
  textMuted: '#64748B',
  textSubtle: '#94A3B8',
  border: '#E2E8F0',
  borderSoft: '#F1F5F9',
  surface: '#FFFFFF',
  background: '#F6F8FB',
  overlay: 'rgba(15, 23, 42, 0.55)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

/** Brand gradients (used with expo-linear-gradient). */
export const gradients = {
  brand: ['#0B8A5E', '#13A574', '#14B8A6'] as const,
  sunrise: ['#F97316', '#F59E0B'] as const,
  ocean: ['#0EA5E9', '#3B82F6'] as const,
  violet: ['#8B5CF6', '#EC4899'] as const,
};

export interface Accent {
  fg: string;
  bg: string;
}

/** Accent pairs used to colour icons, avatars and tiles. */
export const accents: Accent[] = [
  { fg: colors.primary, bg: colors.primarySoft },
  { fg: colors.orange, bg: colors.orangeSoft },
  { fg: colors.blue, bg: colors.blueSoft },
  { fg: colors.violet, bg: colors.violetSoft },
  { fg: colors.pink, bg: colors.pinkSoft },
  { fg: colors.teal, bg: colors.tealSoft },
  { fg: colors.amber, bg: colors.amberSoft },
  { fg: colors.sky, bg: colors.skySoft },
];

/** Stable accent for a label, so the same item always gets the same colour. */
export function accentFor(key: string): Accent {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return accents[h % accents.length];
}

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const font = {
  xs: 11,
  sm: 12.5,
  md: 14,
  base: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  display: 34,
} as const;

export const shadow = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  raised: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 6,
  },
} as const;

export const theme = { colors, gradients, accents, spacing, radius, font, shadow };
export type Theme = typeof theme;
