/**
 * Display data for task status and priority.
 *
 * Extracted from TaskCard, which owned the only copy. Sheet view needs the
 * same labels and tones, and a second literal map would be free to drift —
 * "In process" in one place and "In Process" in the other, with nothing to
 * catch it.
 */
import type { BadgeTone } from '@/components/ui';
import type { Priority, TaskStatus } from '@/types';

export const TASK_STATUS: Record<TaskStatus, { label: string; tone: BadgeTone }> = {
  new: { label: 'New', tone: 'neutral' },
  in_process: { label: 'In process', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
};

/** P1 is the only priority that reads as urgent, so it is the only one tinted. */
export function priorityTone(priority: Priority): BadgeTone {
  return priority === 'P1' ? 'danger' : 'neutral';
}

/** Sort rank — P1 first. Used by Sheet view's Priority column. */
export const PRIORITY_RANK: Record<Priority, number> = { P1: 0, P2: 1, P3: 2 };

/** Sort rank — the natural lifecycle order, not alphabetical. */
export const STATUS_RANK: Record<TaskStatus, number> = {
  new: 0,
  in_process: 1,
  completed: 2,
};
