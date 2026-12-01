/**
 * Date and display formatting helpers.
 *
 * Intl caveat — Hermes does NOT implement the whole Intl surface. It ships
 * `Intl.DateTimeFormat`, `NumberFormat` and `Collator`, but NOT
 * `Intl.RelativeTimeFormat`. A browser has all of them, so code using the
 * missing ones type-checks, passes jest (which runs on Node), renders fine on
 * web, and then throws on the device:
 *
 *   TypeError: undefined is not a constructor
 *     formatRelative (src/lib/format.ts)
 *     ActivityCard   (src/components/activities/ActivityCard.tsx)
 *
 * So `formatRelative` below is written by hand. Anything added here must be
 * checked against Hermes, not against Node or a browser.
 */

/** "27 Nov 2026" */
export function formatDate(iso: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

/** "27 Nov 2026, 14:05" */
export function formatDateTime(iso: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

/** True when both timestamps fall on the same calendar day, in local time. */
function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * "Today" / "Yesterday" / "Saturday 28 Nov".
 *
 * Needed wherever a list spans more than one day and shows only wall-clock
 * times: without a day label, 13:56 followed by 12:56 reads as time running
 * backwards rather than as a new day starting.
 */
export function formatDayLabel(iso: string, locale = 'en-GB', now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  if (isSameDay(date, now)) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(date, yesterday)) return 'Yesterday';

  return formatDayHeading(iso, locale);
}

/** True when two ISO timestamps fall on different calendar days. */
export function isNewDay(previousIso: string, currentIso: string): boolean {
  return !isSameDay(new Date(previousIso), new Date(currentIso));
}

/**
 * "14:05" — wall-clock time only, for chat bubbles and tracker start times.
 *
 * hour12 is forced off rather than left to the locale: the thread aligns
 * timestamps in a narrow column, and "4:05 pm" wraps where "16:05" does not.
 */
export function formatTime(iso: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

/**
 * "3 days ago" / "in 2 hours" / "yesterday" / "just now".
 *
 * Hand-rolled rather than `Intl.RelativeTimeFormat`, which does not exist in
 * Hermes (see the note at the top of this file). English only — a `locale`
 * argument would be a lie now that the strings are literals here.
 *
 * `now` is injectable so the behaviour can be tested without faking timers.
 */
const UNITS: { ms: number; one: string; many: string }[] = [
  { ms: 31_536_000_000, one: 'year', many: 'years' },
  { ms: 2_592_000_000, one: 'month', many: 'months' },
  { ms: 604_800_000, one: 'week', many: 'weeks' },
  { ms: 86_400_000, one: 'day', many: 'days' },
  { ms: 3_600_000, one: 'hour', many: 'hours' },
  { ms: 60_000, one: 'minute', many: 'minutes' },
];

export function formatRelative(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  // An unparseable date must not render "NaN days ago".
  if (Number.isNaN(then)) return '';

  const diff = then - now;
  const abs = Math.abs(diff);
  const isFuture = diff > 0;

  if (abs < 45_000) return 'just now';

  for (const unit of UNITS) {
    if (abs < unit.ms) continue;

    // floor, not round: rounding can overflow the unit it just chose and
    // produce "60 minutes ago" or "24 hours ago".
    const n = Math.floor(abs / unit.ms);

    if (unit.one === 'day' && n === 1) return isFuture ? 'tomorrow' : 'yesterday';

    const label = n === 1 ? unit.one : unit.many;
    return isFuture ? `in ${n} ${label}` : `${n} ${label} ago`;
  }

  return 'just now';
}

/** 38707 -> "10:45:07" */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}`;
}

/** 0 -> "0m", 75 -> "1h 15m", 1440 -> "24h" */
export function formatMinutes(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(m / 60);
  const mins = m % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * "10 Dec" — day and month only.
 *
 * For fixed-width columns where formatDate's "10 Dec 2026" would be clipped.
 * The year is dropped rather than abbreviated, because a truncated year
 * ("10 Dec 20…") is worse than no year at all.
 */
export function formatDayMonth(iso: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(
    new Date(iso),
  );
}

/** "Saturday 28 Nov" */
export function formatDayHeading(iso: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(new Date(iso));
}
