/**
 * The schedule helpers. These are pure, and they are where an off-by-one in
 * the Monday-first mapping or the rest-day exclusion would silently produce a
 * wrong weekly total.
 */
import {
  WEEKDAY_NAMES,
  WEEKDAY_ORDER,
  clockFromMinutes,
  weekMinutes,
  weekdayKeyFromDate,
} from '@/lib/schedule';
import type { WeekSchedule } from '@/types';

function week(overrides: Partial<WeekSchedule> = {}): WeekSchedule {
  const nineToSix = { isWorkingDay: true, start: 540, end: 1080 };
  const rest = { isWorkingDay: false, start: 540, end: 1080 };
  return {
    mon: { ...nineToSix },
    tue: { ...nineToSix },
    wed: { ...nineToSix },
    thu: { ...nineToSix },
    fri: { ...nineToSix },
    sat: { ...rest },
    sun: { ...rest },
    ...overrides,
  };
}

describe('clockFromMinutes', () => {
  it('pads to a 24-hour clock', () => {
    expect(clockFromMinutes(540)).toBe('09:00');
    expect(clockFromMinutes(0)).toBe('00:00');
    expect(clockFromMinutes(1080)).toBe('18:00');
    expect(clockFromMinutes(1439)).toBe('23:59');
  });

  it('wraps rather than overflowing past midnight', () => {
    expect(clockFromMinutes(1440)).toBe('00:00');
    expect(clockFromMinutes(1500)).toBe('01:00');
  });

  it('wraps negatives instead of printing a minus sign', () => {
    expect(clockFromMinutes(-60)).toBe('23:00');
  });
});

describe('weekMinutes', () => {
  it('sums working days only', () => {
    // Five days of nine hours.
    expect(weekMinutes(week())).toBe(5 * 9 * 60);
  });

  it('excludes a day that is switched off, even with hours still set on it', () => {
    const schedule = week({ fri: { isWorkingDay: false, start: 540, end: 1080 } });
    expect(weekMinutes(schedule)).toBe(4 * 9 * 60);
  });

  it('counts an added weekend day', () => {
    const schedule = week({ sat: { isWorkingDay: true, start: 600, end: 840 } });
    expect(weekMinutes(schedule)).toBe(5 * 9 * 60 + 4 * 60);
  });

  it('never returns a negative total for an inverted range', () => {
    const schedule = week({ mon: { isWorkingDay: true, start: 1080, end: 540 } });
    expect(weekMinutes(schedule)).toBe(4 * 9 * 60);
  });
});

describe('weekdayKeyFromDate', () => {
  it('maps Sunday to the END of a Monday-first week', () => {
    // 2026-11-29 is a Sunday. Date.getDay() calls it 0, which would be the
    // first column in a Sunday-first week and is the last one here.
    expect(weekdayKeyFromDate(new Date(2026, 10, 29))).toBe('sun');
    expect(WEEKDAY_ORDER[WEEKDAY_ORDER.length - 1]).toBe('sun');
  });

  it('maps Monday to the start', () => {
    expect(weekdayKeyFromDate(new Date(2026, 10, 30))).toBe('mon');
  });

  it('covers every day of one week exactly once', () => {
    const keys = Array.from({ length: 7 }, (_, offset) =>
      weekdayKeyFromDate(new Date(2026, 10, 30 + offset)),
    );
    expect(keys).toEqual(WEEKDAY_ORDER);
  });
});

describe('WEEKDAY_NAMES', () => {
  it('names every key in the order', () => {
    WEEKDAY_ORDER.forEach((key) => {
      expect(WEEKDAY_NAMES[key]).toBeTruthy();
    });
  });
});
