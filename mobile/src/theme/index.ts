/**
 * AfriSend design tokens.
 * Every screen pulls colours, spacing, radii and type sizes from here so the
 * whole app shares one look (emerald brand, mint accents, slate neutrals).
 */
export const colors = {
  primary: '#084C38',
  primaryDark: '#083B2D',
  primaryMid: '#0F694F',
  primarySoft: '#E6F6ED',
  primaryTint: '#F0FAF5',
  mint: '#A7F3D0',
  mintSoft: '#ECFDF5',
  lime: '#6FAA12',

  success: '#059669',
  successBright: '#10B981',
  successSoft: '#D1FAE5',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  info: '#0284C7',
  infoSoft: '#E0F2FE',

  text: '#0F172A',
  textStrong: '#083B2D',
  textBody: '#334155',
  textMuted: '#64748B',
  textSubtle: '#94A3B8',
  border: '#E2E8F0',
  borderSoft: '#F1F5F9',
  surface: '#FFFFFF',
  background: '#F8FAFC',
  overlay: 'rgba(15, 23, 42, 0.55)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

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

export const theme = { colors, spacing, radius, font, shadow };
export type Theme = typeof theme;
