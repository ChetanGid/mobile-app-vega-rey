/**
 * Design tokens as a TypeScript module.
 *
 * IMPORTANT: `global.css` `@theme` is the source of truth for Tailwind utility
 * classes (`bg-primary`, `p-lg`, `text-body`, ...). This module mirrors the same
 * values for the few React Native props that cannot take a `className`:
 *
 *   - ActivityIndicator `color`
 *   - TextInput `placeholderTextColor`
 *   - Stack `screenOptions.contentStyle`
 *   - FlatList `contentContainerStyle` (incl. DraggableFlatList)
 *
 * Change a value in BOTH places, or styles will drift.
 */
import { colors } from './colors';
import { spacing, radius } from './spacing';
import { typography } from './typography';

export { colors, categoryColors } from './colors';
export type { CategoryKey } from './colors';
export { spacing, radius } from './spacing';
export { typography } from './typography';
export {
  useResponsive,
  computeResponsive,
  TAB_BAR_HEIGHT,
  MAX_FONT_SCALE,
  MAX_CONTENT_WIDTH,
} from './responsive';
export type { Responsive, WidthClass, ViewportInput } from './responsive';

export const theme = { colors, spacing, radius, typography } as const;
export type Theme = typeof theme;
