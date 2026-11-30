/**
 * A tracker is one logged span of time, optionally against a task.
 *
 * Two ways to create one, and they differ in what is known at creation:
 *  - 'manual': the user states a start and a duration, so `minutes` is final.
 *  - 'timer':  the clock starts now and `minutes` is 0 until it is stopped.
 */
import type { CategoryKey } from '@/theme';

export type TrackerMode = 'timer' | 'manual';

export type TrackerInput = {
  categoryKey: CategoryKey;
  mode: TrackerMode;
  /** ISO timestamp the span begins at. */
  startsAt: string;
  /** Minutes logged. Always 0 for a timer that has not been stopped yet. */
  minutes: number;
  /** Optional task to bill the time against. Absent for personal time. */
  taskId?: string;
  note?: string;
};

export type Tracker = TrackerInput & {
  id: string;
  createdAt: string;
  /** True while a 'timer' tracker is still counting. */
  isRunning: boolean;
};
