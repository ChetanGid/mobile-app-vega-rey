/** Barrel for library-level setup and helpers. */
export { createQueryClient, queryKeys } from './queryClient';
export {
  formatDate,
  formatDateTime,
  formatTime,
  formatRelative,
  formatClock,
  formatMinutes,
  formatDayHeading,
} from './format';
export { CATEGORIES, CATEGORY_LABELS, GAP_CATEGORIES } from './categories';
export type { CategoryOption } from './categories';
