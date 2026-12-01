/**
 * The working-hours schedule behind `DaySummary.isWorkingDay`.
 *
 * Times are minutes from midnight, not strings: the editor steps them
 * arithmetically and has to compare them, and "09:00" cannot do either without
 * parsing on every keystroke.
 */
/**
 * The weekday order and display names are values, not types, so they live in
 * src/lib/schedule.ts — this barrel is re-exported with `export type *`, which
 * drops anything that is not a type.
 */
export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type DaySchedule = {
  isWorkingDay: boolean;
  /** Minutes from midnight. */
  start: number;
  /** Minutes from midnight. Always greater than `start`. */
  end: number;
};

export type WeekSchedule = Record<WeekdayKey, DaySchedule>;

export type Schedule = {
  /** The signed-in user's own hours. */
  week: WeekSchedule;
  /**
   * The department's working days, which the user cannot change here. A day
   * outside this set is what makes Today say "not a working day".
   */
  departmentName: string;
  departmentLeader: string;
  departmentWorkingDays: WeekdayKey[];
};
