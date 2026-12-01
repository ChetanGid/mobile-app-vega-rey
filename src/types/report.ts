/**
 * Aggregated time, read back over a period — what Reports shows.
 *
 * `share` is stored despite being derivable from `minutes / accountedMinutes`,
 * because it is ROUNDED: recomputing it per consumer invites two screens
 * disagreeing about whether a category is 23% or 24%. Nothing else here is
 * derived twice.
 */
import type { CategoryKey } from '@/theme';

export type ReportPeriod = 'week' | 'month';

export type ReportDay = {
  /** ISO date for the day. */
  date: string;
  /** Short weekday, e.g. "Tue" — the bar's axis label. */
  label: string;
  /** "Tuesday 24 Nov" — for the selected-bar readout and the screen reader. */
  longLabel: string;
  workMinutes: number;
};

export type ReportCategory = {
  key: CategoryKey;
  label: string;
  minutes: number;
  /** Whole percent of `accountedMinutes`; rounded, so the column rarely totals 100. */
  share: number;
};

export type Report = {
  period: ReportPeriod;
  /** "24–30 Nov", or "26 Nov – 2 Dec" when the range straddles a month. */
  rangeLabel: string;
  /** Days in the window. Complete days only — today is excluded. */
  dayCount: number;
  workMinutes: number;
  /** Days with any work logged, which is what the per-day average divides by. */
  workedDayCount: number;
  /** Oldest first, so the chart reads left to right in time order. */
  daily: ReportDay[];
  /** Largest first. Categories with nothing logged are omitted, not zero-filled. */
  categories: ReportCategory[];
  accountedMinutes: number;
};
