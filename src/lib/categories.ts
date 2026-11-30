/**
 * Display data for the time categories.
 *
 * The keys and accent colours live in src/theme/colors.ts (mirrored from
 * global.css); the labels live here because they are copy, not tokens. Keeping
 * them in one place stops the tracker form and the day breakdown drifting
 * apart — they previously each had their own inline list.
 */
import { categoryColors, type CategoryKey } from '@/theme';

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  work: 'Work',
  sleep: 'Sleep',
  health: 'Health',
  personal: 'Personal',
  entertainment: 'Entertainment',
  learning: 'Learning',
  other: 'Other',
  base: 'Base',
};

export type CategoryOption = {
  key: CategoryKey;
  label: string;
  color: string;
};

/** Every category, in the order the dashboard shows them. */
export const CATEGORIES: CategoryOption[] = (
  Object.keys(CATEGORY_LABELS) as CategoryKey[]
).map((key) => ({
  key,
  label: CATEGORY_LABELS[key],
  color: categoryColors[key],
}));

/**
 * The categories offered as one-tap destinations for a day's unaccounted
 * remainder. Work is excluded: unlogged time is by definition not work that
 * was tracked, and assigning a 13-hour gap to Work would corrupt the figure
 * the dashboard reports.
 */
export const GAP_CATEGORIES: CategoryOption[] = CATEGORIES.filter((category) =>
  ['sleep', 'personal', 'other'].includes(category.key),
);
