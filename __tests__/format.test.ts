/**
 * formatRelative used Intl.RelativeTimeFormat, which Hermes does not
 * implement. It passed jest (Node has it) and rendered on web (browsers have
 * it), then threw "undefined is not a constructor" the moment the Tasks tab
 * mounted an ActivityCard on a real device.
 *
 * These tests pin the hand-rolled replacement's behaviour. `now` is injected,
 * so none of them depend on the clock.
 */
import { formatClock, formatMinutes, formatRelative } from '@/lib/format';

const NOW = Date.parse('2026-11-28T12:00:00.000Z');
const ago = (ms: number) => new Date(NOW - ms).toISOString();
const ahead = (ms: number) => new Date(NOW + ms).toISOString();

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

describe('formatRelative', () => {
  it('does not touch Intl.RelativeTimeFormat', () => {
    // The regression guard: even where the constructor exists, it must not be
    // the thing producing the string.
    const spy = jest.fn();
    const original = (Intl as Record<string, unknown>).RelativeTimeFormat;
    (Intl as Record<string, unknown>).RelativeTimeFormat = spy;
    try {
      expect(formatRelative(ago(3 * DAY), NOW)).toBe('3 days ago');
      expect(spy).not.toHaveBeenCalled();
    } finally {
      (Intl as Record<string, unknown>).RelativeTimeFormat = original;
    }
  });

  it('collapses anything under 45 seconds to "just now"', () => {
    expect(formatRelative(ago(0), NOW)).toBe('just now');
    expect(formatRelative(ago(5 * SECOND), NOW)).toBe('just now');
    expect(formatRelative(ago(44 * SECOND), NOW)).toBe('just now');
    expect(formatRelative(ahead(10 * SECOND), NOW)).toBe('just now');
  });

  it('formats past times', () => {
    expect(formatRelative(ago(2 * MINUTE), NOW)).toBe('2 minutes ago');
    expect(formatRelative(ago(1 * MINUTE), NOW)).toBe('1 minute ago');
    expect(formatRelative(ago(5 * HOUR), NOW)).toBe('5 hours ago');
    expect(formatRelative(ago(3 * DAY), NOW)).toBe('3 days ago');
    expect(formatRelative(ago(3 * WEEK), NOW)).toBe('3 weeks ago');
  });

  it('formats future times', () => {
    expect(formatRelative(ahead(2 * HOUR), NOW)).toBe('in 2 hours');
    expect(formatRelative(ahead(1 * HOUR), NOW)).toBe('in 1 hour');
    expect(formatRelative(ahead(4 * DAY), NOW)).toBe('in 4 days');
  });

  it('uses "yesterday" and "tomorrow" for a single day', () => {
    expect(formatRelative(ago(DAY), NOW)).toBe('yesterday');
    expect(formatRelative(ahead(DAY), NOW)).toBe('tomorrow');
    expect(formatRelative(ago(2 * DAY), NOW)).toBe('2 days ago');
  });

  it('singularises correctly', () => {
    expect(formatRelative(ago(WEEK), NOW)).toBe('1 week ago');
    expect(formatRelative(ago(366 * DAY), NOW)).toBe('1 year ago');
  });

  it('never overflows the unit it picked', () => {
    // The reason the implementation floors instead of rounding: rounding turns
    // 59.6 minutes into "60 minutes ago" and 23.9 hours into "24 hours ago".
    expect(formatRelative(ago(59.6 * MINUTE), NOW)).toBe('59 minutes ago');
    expect(formatRelative(ago(23.9 * HOUR), NOW)).toBe('23 hours ago');
    expect(formatRelative(ago(6.9 * DAY), NOW)).toBe('6 days ago');
  });

  it('returns an empty string for an unparseable date instead of "NaN days ago"', () => {
    expect(formatRelative('not a date', NOW)).toBe('');
    expect(formatRelative('', NOW)).toBe('');
  });

  it('defaults `now` to the current clock', () => {
    expect(formatRelative(new Date().toISOString())).toBe('just now');
  });
});

describe('formatClock', () => {
  it('pads to hh:mm:ss', () => {
    expect(formatClock(0)).toBe('00:00:00');
    expect(formatClock(38_707)).toBe('10:45:07');
    expect(formatClock(59)).toBe('00:00:59');
  });

  it('clamps negatives rather than rendering "-1"', () => {
    expect(formatClock(-5)).toBe('00:00:00');
  });
});

describe('formatMinutes', () => {
  it('drops the empty half of the pair', () => {
    expect(formatMinutes(0)).toBe('0m');
    expect(formatMinutes(45)).toBe('45m');
    expect(formatMinutes(60)).toBe('1h');
    expect(formatMinutes(75)).toBe('1h 15m');
    expect(formatMinutes(1440)).toBe('24h');
  });
});
