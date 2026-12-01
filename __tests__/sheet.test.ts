/**
 * Sheet view's sort.
 *
 * Worth testing directly rather than by eye, because the rule that is easy to
 * get wrong — "rows with no value go last in BOTH directions" — is invisible
 * in a 848dp-wide grid where you can only see three columns at a time.
 */
import { SHEET_COLUMNS, SHEET_WIDTH, SHEET_WIDTHS, sortTasks } from '@/lib/sheet';
import type { Task } from '@/types';

function task(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: 'Task',
    priority: 'P2',
    status: 'new',
    owner: 'Someone',
    assignedBy: 'Someone',
    headAgent: 'Someone',
    department: 'Technology & AI',
    progress: 0,
    loggedSeconds: null,
    isRunning: false,
    commentCount: 0,
    ...overrides,
  };
}

const ids = (list: Task[]) => list.map((item) => item.id);

describe('sortTasks', () => {
  it('ranks priority P1 first ascending, not alphabetically', () => {
    const tasks = [
      task({ id: 'c', priority: 'P3' }),
      task({ id: 'a', priority: 'P1' }),
      task({ id: 'b', priority: 'P2' }),
    ];
    expect(ids(sortTasks(tasks, 'priority', 'asc'))).toEqual(['a', 'b', 'c']);
    expect(ids(sortTasks(tasks, 'priority', 'desc'))).toEqual(['c', 'b', 'a']);
  });

  it('ranks status by lifecycle, so completed is last ascending', () => {
    const tasks = [
      task({ id: 'done', status: 'completed' }),
      task({ id: 'new', status: 'new' }),
      task({ id: 'doing', status: 'in_process' }),
    ];
    expect(ids(sortTasks(tasks, 'status', 'asc'))).toEqual(['new', 'doing', 'done']);
  });

  it('puts undated tasks last whichever way the deadline column points', () => {
    const tasks = [
      task({ id: 'none' }),
      task({ id: 'late', deadline: '2026-12-31' }),
      task({ id: 'soon', deadline: '2026-12-02' }),
    ];
    // Ascending: soonest first, undated still at the bottom.
    expect(ids(sortTasks(tasks, 'deadline', 'asc'))).toEqual(['soon', 'late', 'none']);
    // Descending flips the DATED rows only. An undated task is not "very
    // late" — it is unscheduled, and belongs at the end either way.
    expect(ids(sortTasks(tasks, 'deadline', 'desc'))).toEqual(['late', 'soon', 'none']);
  });

  it('puts never-timed tasks last whichever way the logged column points', () => {
    const tasks = [
      task({ id: 'never' }),
      task({ id: 'lots', loggedSeconds: 9000 }),
      task({ id: 'some', loggedSeconds: 60 }),
    ];
    expect(ids(sortTasks(tasks, 'logged', 'asc'))).toEqual(['some', 'lots', 'never']);
    expect(ids(sortTasks(tasks, 'logged', 'desc'))).toEqual(['lots', 'some', 'never']);
  });

  it('breaks ties on id, so equal rows do not depend on the engine sort', () => {
    const tasks = [
      task({ id: 'z', priority: 'P1' }),
      task({ id: 'a', priority: 'P1' }),
      task({ id: 'm', priority: 'P1' }),
    ];
    expect(ids(sortTasks(tasks, 'priority', 'asc'))).toEqual(['a', 'm', 'z']);
    // Descending must not reverse a tiebreak that carries no meaning.
    expect(ids(sortTasks(tasks, 'priority', 'desc'))).toEqual(['a', 'm', 'z']);
  });

  it('does not sort the caller array in place', () => {
    // The input is TanStack Query's cached array. Mutating it would reorder
    // every other reader of that cache entry with no re-render.
    const tasks = [task({ id: 'b', priority: 'P3' }), task({ id: 'a', priority: 'P1' })];
    const before = ids(tasks);
    sortTasks(tasks, 'priority', 'asc');
    expect(ids(tasks)).toEqual(before);
  });
});

describe('sheet column geometry', () => {
  it('derives every column width from one definition', () => {
    SHEET_COLUMNS.forEach((column) => {
      expect(SHEET_WIDTHS[column.key]).toBe(column.width);
    });
  });

  it('totals the grid width, which the scroll container needs', () => {
    const sum = SHEET_COLUMNS.reduce((total, column) => total + column.width, 0);
    expect(SHEET_WIDTH).toBe(sum);
    // Wider than any phone: this is what makes the grid scroll sideways.
    expect(SHEET_WIDTH).toBeGreaterThan(420);
  });
});
