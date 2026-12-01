/**
 * Column definitions and sorting for Sheet view. Pure — no React — so the
 * sort can be tested directly, which matters because "undated last whichever
 * way the column points" is the kind of rule that is easy to get backwards and
 * hard to see by eye in a wide grid.
 */
import { PRIORITY_RANK, STATUS_RANK } from './tasks';
import type { Task } from '@/types';

export type SheetColumnKey =
  | 'title'
  | 'priority'
  | 'status'
  | 'progress'
  | 'owner'
  | 'deadline'
  | 'logged';

export type SortDirection = 'asc' | 'desc';

export type SheetColumn = {
  key: SheetColumnKey;
  label: string;
  /** Fixed dp width. The grid is wider than the screen and scrolls sideways. */
  width: number;
};

export const SHEET_COLUMNS: SheetColumn[] = [
  { key: 'title', label: 'Task', width: 196 },
  { key: 'priority', label: 'Priority', width: 84 },
  { key: 'status', label: 'Status', width: 116 },
  { key: 'progress', label: 'Progress', width: 116 },
  { key: 'owner', label: 'Owner', width: 128 },
  { key: 'deadline', label: 'Deadline', width: 108 },
  { key: 'logged', label: 'Logged', width: 100 },
];

export const SHEET_WIDTH = SHEET_COLUMNS.reduce((sum, column) => sum + column.width, 0);

/**
 * Column widths by key, so a header cell and the body cell beneath it cannot
 * be given different numbers. They are laid out in two separate components,
 * and a one-pixel disagreement shears the whole grid.
 */
export const SHEET_WIDTHS: Record<SheetColumnKey, number> = SHEET_COLUMNS.reduce(
  (widths, column) => ({ ...widths, [column.key]: column.width }),
  {} as Record<SheetColumnKey, number>,
);

/**
 * Sort key for a column. Returns a number or a string; the comparator below
 * only ever compares two of the same kind, because both come from the same
 * column.
 */
function sortValue(task: Task, column: SheetColumnKey): number | string {
  switch (column) {
    case 'priority':
      return PRIORITY_RANK[task.priority];
    case 'status':
      return STATUS_RANK[task.status];
    case 'progress':
      return task.progress;
    case 'owner':
      return task.owner.toLowerCase();
    case 'deadline':
      // Undated tasks sort last in BOTH directions, so the sign is applied to
      // the comparison and not to this sentinel. An undated task is not "very
      // early" or "very late"; it is unscheduled, and belongs at the end
      // either way. Handled in the comparator.
      return task.deadline ? new Date(task.deadline).getTime() : Number.NaN;
    case 'logged':
      return task.loggedSeconds ?? Number.NaN;
    case 'title':
    default:
      return task.title.toLowerCase();
  }
}

/**
 * Returns a new array; never sorts in place. The input is TanStack Query's
 * cached array, and mutating it would reorder every other reader of that
 * cache entry without telling React anything had changed.
 */
export function sortTasks(
  tasks: Task[],
  column: SheetColumnKey,
  direction: SortDirection,
): Task[] {
  const sign = direction === 'asc' ? 1 : -1;

  return [...tasks].sort((a, b) => {
    const left = sortValue(a, column);
    const right = sortValue(b, column);

    // NaN marks "no value" (no deadline, never timed). Those rows go last
    // regardless of direction, which is why this is checked before `sign`.
    const leftMissing = typeof left === 'number' && Number.isNaN(left);
    const rightMissing = typeof right === 'number' && Number.isNaN(right);
    if (leftMissing && rightMissing) return a.id.localeCompare(b.id);
    if (leftMissing) return 1;
    if (rightMissing) return -1;

    if (left < right) return -1 * sign;
    if (left > right) return 1 * sign;

    // A stable tiebreak, so equal rows keep one order instead of depending on
    // the engine's sort implementation.
    return a.id.localeCompare(b.id);
  });
}
