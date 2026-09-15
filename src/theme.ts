/**
 * Shipped design system — playful, bold, shipping energy.
 * Purple-forward (Shipaton / RevenueCat vibe), dark plum canvas.
 */

export const colors = {
  bg: '#12081F',
  bgSoft: '#190C2B',
  surface: '#201236',
  surface2: '#2A1747',
  line: '#3A2360',
  primary: '#8B5CF6',
  primaryDeep: '#7C3AED',
  primarySoft: 'rgba(139, 92, 246, 0.16)',
  accent: '#F2545B',
  accentSoft: 'rgba(242, 84, 91, 0.14)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.14)',
  warn: '#FBBF24',
  warnSoft: 'rgba(251, 191, 36, 0.14)',
  text: '#F7F2FF',
  muted: '#B9A6DD',
  faint: '#7E6AA3',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const type = {
  hero: { fontSize: 34, fontWeight: '800' as const, lineHeight: 40 },
  h1: { fontSize: 26, fontWeight: '800' as const, lineHeight: 32 },
  h2: { fontSize: 20, fontWeight: '700' as const, lineHeight: 26 },
  h3: { fontSize: 16, fontWeight: '700' as const, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodyBold: { fontSize: 15, fontWeight: '700' as const, lineHeight: 22 },
  small: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  smallBold: { fontSize: 13, fontWeight: '700' as const, lineHeight: 18 },
  caption: { fontSize: 11, fontWeight: '600' as const, lineHeight: 15 },
  stat: { fontSize: 28, fontWeight: '800' as const, lineHeight: 34 },
} as const;

/** Block-kind colors for the plan timeline. */
export const blockColors: Record<string, string> = {
  ritual: colors.warn,
  focus: colors.primary,
  break: colors.success,
  meal: colors.accent,
  buffer: colors.faint,
  review: colors.warn,
};

export const blockLabels: Record<string, string> = {
  ritual: 'Ritual',
  focus: 'Focus',
  break: 'Break',
  meal: 'Meal',
  buffer: 'Buffer',
  review: 'Review',
};
