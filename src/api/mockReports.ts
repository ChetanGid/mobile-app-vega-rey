/**
 * In-memory reports backend — no network.
 *
 * It AGGREGATES THE HISTORY STORE rather than holding figures of its own. A
 * second set of numbers here would be a second source of truth, and the two
 * would disagree the moment someone attributed a gap from Activity history:
 * the day would gain 13 hours of Sleep in one screen and not the other.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import { listHistory } from './mockHistory';
import { CATEGORY_LABELS } from '@/lib/categories';
import { formatDayHeading } from '@/lib/format';
import { categoryColors, type CategoryKey } from '@/theme';
import type { HistoryDay, Report, ReportCategory, ReportDay, ReportPeriod } from '@/types';

const PERIOD_DAYS: Record<ReportPeriod, number> = { week: 7, month: 30 };

/** Local-time midnight `daysAgo` days back, matching mockHistory's own isoDay. */
function dayStart(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(0, 0, 0, 0);
  return date;
}

/** "Tue" */
function weekdayShort(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(date);
}

/** "24–30 Nov", or "26 Nov – 2 Dec" when the window straddles a month. */
function rangeLabelFor(first: Date, last: Date): string {
  const day = (date: Date) => String(date.getDate());
  const month = (date: Date) =>
    new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date);

  if (first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear()) {
    return `${day(first)}–${day(last)} ${month(last)}`;
  }
  return `${day(first)} ${month(first)} – ${day(last)} ${month(last)}`;
}

function minutesIn(day: HistoryDay, key: CategoryKey): number {
  return day.entries
    .filter((entry) => entry.categoryKey === key)
    .reduce((sum, entry) => sum + entry.minutes, 0);
}

export async function getReport(period: ReportPeriod): Promise<Report> {
  const history = await listHistory();
  const dayCount = PERIOD_DAYS[period];

  // toDateString(), not the ISO string: the store's dates are local midnight
  // serialised to UTC, so two days that are the same calendar day can differ
  // as strings. Comparing the calendar day is the only safe key.
  const byDay = new Map<string, HistoryDay>();
  history.forEach((day) => byDay.set(new Date(day.date).toDateString(), day));

  // COMPLETE days only — the window ends yesterday. Including today would put
  // a part-finished day on the end of the chart, where it reads as a slump
  // rather than as a day still in progress.
  const daily: ReportDay[] = [];
  let accountedMinutes = 0;
  const categoryTotals = new Map<CategoryKey, number>();

  for (let daysAgo = dayCount; daysAgo >= 1; daysAgo -= 1) {
    const date = dayStart(daysAgo);
    const day = byDay.get(date.toDateString());
    const iso = date.toISOString();

    daily.push({
      date: iso,
      label: weekdayShort(date),
      longLabel: formatDayHeading(iso),
      workMinutes: day ? minutesIn(day, 'work') : 0,
    });

    if (!day) continue;

    day.entries.forEach((entry) => {
      accountedMinutes += entry.minutes;
      categoryTotals.set(
        entry.categoryKey,
        (categoryTotals.get(entry.categoryKey) ?? 0) + entry.minutes,
      );
    });
  }

  const workMinutes = daily.reduce((sum, day) => sum + day.workMinutes, 0);

  const categories: ReportCategory[] = (Object.keys(categoryColors) as CategoryKey[])
    .map((key) => {
      const minutes = categoryTotals.get(key) ?? 0;
      return {
        key,
        label: CATEGORY_LABELS[key],
        minutes,
        share: accountedMinutes === 0 ? 0 : Math.round((minutes / accountedMinutes) * 100),
      };
    })
    // Omitted, not zero-filled: a bar of zero width is a row that says nothing
    // and still costs a line.
    .filter((row) => row.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);

  const first = daily[0];
  const last = daily[daily.length - 1];

  return {
    period,
    rangeLabel:
      first && last ? rangeLabelFor(new Date(first.date), new Date(last.date)) : '',
    dayCount,
    workMinutes,
    workedDayCount: daily.filter((day) => day.workMinutes > 0).length,
    daily,
    categories,
    accountedMinutes,
  };
}
