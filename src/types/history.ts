/**
 * Logged time, read back by day — what Activity history and Calendar show.
 *
 * The gap (unaccounted minutes) is NOT stored. It is always
 * 1440 − sum(entries) for a working day, and 0 for a rest day, so storing it
 * would be a second source of truth that can disagree with the entries.
 */
import type { CategoryKey } from '@/theme';

export type HistoryEntry = {
  id: string;
  categoryKey: CategoryKey;
  /** Task name for billed time, otherwise the category's own label. */
  title: string;
  /** Pre-formatted span, e.g. "09:00 → 19:45" or "09:00 → now". */
  range: string;
  minutes: number;
  isRunning: boolean;
  /** True for a span created by attributing a day's gap. */
  fromGap?: boolean;
};

export type HistoryDay = {
  /** ISO date for the day. */
  date: string;
  /** A rest day records no gap, however little is logged against it. */
  isWorkingDay: boolean;
  entries: HistoryEntry[];
};

/** One cell of the calendar: how much of a day was accounted for. */
export type DayRollup = {
  /** ISO date. */
  date: string;
  loggedMinutes: number;
  isWorkingDay: boolean;
};

export type AssignGapPayload = {
  /** ISO date of the day whose remainder is being attributed. */
  date: string;
  categoryKey: CategoryKey;
};
