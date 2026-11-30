/** Spacing and radius tokens, on a 4pt scale. Mirrors @theme in global.css. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export type SpacingToken = keyof typeof spacing;
