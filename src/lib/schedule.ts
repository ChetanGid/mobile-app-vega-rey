/**
 * Weekday order, names, and the clock helpers the schedule editor needs.
 *
 * Values rather than types, so they cannot live in src/types (that barrel is
 * `export type *`, which silently drops non-type exports).
 */
import type { WeekdayKey, WeekSchedule } from '@/types';

/** Monday first: the department schedule and the editor both read Mon→Sun. */
export const WEEKDAY_ORDER: WeekdayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const WEEKDAY_NAMES: Record<WeekdayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

/** Minutes from midnight → "09:00". */
export function clockFromMinutes(total: number): string {
  const minutesInDay = 24 * 60;
  const wrapped = ((total % minutesInDay) + minutesInDay) % minutesInDay;
  const hours = Math.floor(wrapped / 60);
  const minutes = wrapped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** Total scheduled minutes across the week, rest days excluded. */
export function weekMinutes(week: WeekSchedule): number {
  return WEEKDAY_ORDER.reduce((sum, key) => {
    const day = week[key];
    return day.isWorkingDay ? sum + Math.max(0, day.end - day.start) : sum;
  }, 0);
}

/** JS `Date.getDay()` (0 = Sunday) → our Monday-first key. */
export function weekdayKeyFromDate(date: Date): WeekdayKey {
  const index = (date.getDay() + 6) % 7;
  // getDay() returns 0–6, so this index is always in range. The fallback is
  // only here to satisfy noUncheckedIndexedAccess, which types every indexed
  // read as possibly undefined.
  return WEEKDAY_ORDER[index] ?? 'mon';
}
