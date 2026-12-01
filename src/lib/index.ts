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
  formatDayMonth,
} from './format';
export { CATEGORIES, CATEGORY_LABELS, GAP_CATEGORIES } from './categories';
export type { CategoryOption } from './categories';
export { TASK_STATUS, PRIORITY_RANK, STATUS_RANK, priorityTone } from './tasks';
export { SHEET_COLUMNS, SHEET_WIDTH, SHEET_WIDTHS, sortTasks } from './sheet';
export type { SheetColumn, SheetColumnKey, SortDirection } from './sheet';
export { findOrgNode, levelLabel, orgInitials } from './organisation';
export type { OrgLocation } from './organisation';
