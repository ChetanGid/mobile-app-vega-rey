/**
 * Colour tokens. Mirrors the `@theme` block in global.css — change both.
 * Used for React Native props that cannot take a className (SVG fills,
 * ActivityIndicator, placeholderTextColor, tab bar options).
 */
export const colors = {
  canvas: '#FFFAF0',
  /** Near-white warm base, for a screen that carries its own artwork. */
  canvasSoft: '#FFFCF5',
  background: '#FFFFFF',
  surface: '#FDF6E7',
  surfaceStrong: '#FBEDCD',
  border: '#F2E6CC',
  borderStrong: '#E7D4AC',

  text: '#1C1917',
  textMuted: '#78716C',
  textSubtle: '#A8A29E',

  primary: '#D97706',
  primaryStrong: '#B45309',
  primaryText: '#FFFFFF',
  primarySoft: '#FEF3C7',

  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  success: '#15803D',
  successSoft: '#DCFCE7',
  info: '#1D4ED8',
  infoSoft: '#DBEAFE',
} as const;

/** Per-category accents for the time breakdown. */
export const categoryColors = {
  work: '#D97706',
  sleep: '#6366F1',
  health: '#E11D48',
  personal: '#0891B2',
  entertainment: '#9333EA',
  learning: '#15803D',
  other: '#78716C',
  base: '#A16207',
} as const;

export type ColorToken = keyof typeof colors;
export type CategoryKey = keyof typeof categoryColors;
