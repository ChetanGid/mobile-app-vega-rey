/**
 * In-memory history backend — no network.
 *
 * Serves both Activity history (days with their entries) and Calendar (a
 * month of rollups) from one store, because they are two readings of the same
 * data and two stores would drift.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { AssignGapPayload, DayRollup, HistoryDay, HistoryEntry } from '@/types';
import type { CategoryKey } from '@/theme';
import { CATEGORY_LABELS } from '@/lib/categories';

const LATENCY_MS = 300;
const MINUTES_PER_DAY = 24 * 60;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** ISO date (no time) for `daysAgo` days before today, in local time. */
function isoDay(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

function isWeekend(iso: string): boolean {
  const day = new Date(iso).getDay();
  return day === 0 || day === 6;
}

/**
 * Days 4–29, generated rather than hand-written.
 *
 * Reports aggregates THIS store (see mockReports), so a 30-day report needs 30
 * days behind it or most of its chart is zero. Twenty-six more literal days
 * would be ~400 lines of noise.
 *
 * It is deterministic — a pure function of the day index, with no Math.random
 * anywhere — because the screen tests assert on what it produces, and a
 * randomised fixture would fail roughly one run in five with no code change.
 */
const WORK_PATTERN = [540, 600, 660, 480, 645, 510, 570];
const SLEEP_PATTERN = [480, 450, 435, 465, 420, 495, 510];

function generatedDay(daysAgo: number): HistoryDay {
  const date = isoDay(daysAgo);
  const index = daysAgo % 7;
  const isWorkingDay = !isWeekend(date);

  const entries: HistoryEntry[] = [];

  if (isWorkingDay) {
    entries.push({
      id: `hg${daysAgo}w`,
      categoryKey: 'work',
      title: daysAgo % 3 === 0 ? 'Billing export API' : 'Native Vega Rey',
      range: '09:00 → 18:00',
      minutes: WORK_PATTERN[index] ?? 540,
      isRunning: false,
    });
  }

  entries.push({
    id: `hg${daysAgo}s`,
    categoryKey: 'sleep',
    title: 'Sleep',
    range: '23:00 → 07:00',
    minutes: SLEEP_PATTERN[index] ?? 480,
    isRunning: false,
  });

  // Staggered on different moduli so the mix varies day to day instead of
  // every day looking identical.
  if (daysAgo % 4 === 0) {
    entries.push({
      id: `hg${daysAgo}p`,
      categoryKey: 'personal',
      title: 'Personal',
      range: '18:30 → 20:00',
      minutes: 90,
      isRunning: false,
    });
  }
  if (daysAgo % 5 === 0) {
    entries.push({
      id: `hg${daysAgo}h`,
      categoryKey: 'health',
      title: 'Health',
      range: '07:15 → 08:00',
      minutes: 45,
      isRunning: false,
    });
  }
  if (daysAgo % 6 === 0) {
    entries.push({
      id: `hg${daysAgo}e`,
      categoryKey: 'entertainment',
      title: 'Entertainment',
      range: '21:00 → 22:30',
      minutes: 90,
      isRunning: false,
    });
  }

  return { date, isWorkingDay, entries };
}

/** Days 4 through 29 inclusive. */
const GENERATED_DAYS: HistoryDay[] = Array.from({ length: 26 }, (_unused, offset) =>
  generatedDay(offset + 4),
);

let days: HistoryDay[] = [
  {
    date: isoDay(0),
    isWorkingDay: !isWeekend(isoDay(0)),
    entries: [
      {
        id: 'h1',
        categoryKey: 'work',
        title: 'Native Vega Rey',
        range: '09:00 → now',
        minutes: 645,
        isRunning: true,
      },
    ],
  },
  {
    date: isoDay(1),
    isWorkingDay: !isWeekend(isoDay(1)),
    entries: [
      {
        id: 'h2',
        categoryKey: 'work',
        title: 'Native Vega Rey',
        range: '09:00 → 19:45',
        minutes: 645,
        isRunning: false,
      },
      {
        id: 'h3',
        categoryKey: 'sleep',
        title: 'Sleep',
        range: '23:00 → 07:00',
        minutes: 480,
        isRunning: false,
      },
    ],
  },
  {
    date: isoDay(2),
    isWorkingDay: !isWeekend(isoDay(2)),
    entries: [
      {
        id: 'h4',
        categoryKey: 'work',
        title: 'Billing export API',
        range: '09:30 → 18:00',
        minutes: 510,
        isRunning: false,
      },
      {
        id: 'h5',
        categoryKey: 'sleep',
        title: 'Sleep',
        range: '23:30 → 07:00',
        minutes: 450,
        isRunning: false,
      },
      {
        id: 'h6',
        categoryKey: 'personal',
        title: 'Personal',
        range: '18:00 → 19:30',
        minutes: 90,
        isRunning: false,
      },
    ],
  },
  {
    date: isoDay(3),
    isWorkingDay: !isWeekend(isoDay(3)),
    entries: [
      {
        id: 'h7',
        categoryKey: 'learning',
        title: 'Learning',
        range: '20:00 → 21:00',
        minutes: 60,
        isRunning: false,
      },
    ],
  },
  ...GENERATED_DAYS,
];

let nextId = 8;

function loggedMinutes(day: HistoryDay): number {
  return day.entries.reduce((sum, entry) => sum + entry.minutes, 0);
}

export async function listHistory(): Promise<HistoryDay[]> {
  await wait(LATENCY_MS);
  return days.map((day) => ({ ...day, entries: day.entries.map((e) => ({ ...e })) }));
}

/**
 * Attributes a day's unaccounted remainder to a category, as the "Assign it
 * from Activity history" notification promises. A rest day has no gap, and a
 * day already at 24h is left alone.
 */
export async function assignGap(payload: AssignGapPayload): Promise<HistoryDay[]> {
  await wait(150);

  days = days.map((day) => {
    if (day.date !== payload.date || !day.isWorkingDay) return day;

    const gap = MINUTES_PER_DAY - loggedMinutes(day);
    if (gap <= 0) return day;

    return {
      ...day,
      entries: [
        ...day.entries,
        {
          id: `h${nextId++}`,
          categoryKey: payload.categoryKey,
          title: CATEGORY_LABELS[payload.categoryKey],
          range: 'Attributed from the gap',
          minutes: gap,
          isRunning: false,
          fromGap: true,
        },
      ],
    };
  });

  return listHistory();
}

/**
 * A month of calendar cells. Days with no history row come back at zero rather
 * than being omitted, so the grid does not have to cope with holes.
 */
export async function getMonthRollups(year: number, month: number): Promise<DayRollup[]> {
  await wait(LATENCY_MS);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const byDate = new Map<string, HistoryDay>();
  days.forEach((day) => {
    const key = new Date(day.date).toDateString();
    byDate.set(key, day);
  });

  const rollups: DayRollup[] = [];
  for (let dayOfMonth = 1; dayOfMonth <= daysInMonth; dayOfMonth += 1) {
    const date = new Date(year, month, dayOfMonth);
    const found = byDate.get(date.toDateString());
    rollups.push({
      date: date.toISOString(),
      loggedMinutes: found ? loggedMinutes(found) : 0,
      isWorkingDay: found ? found.isWorkingDay : date.getDay() !== 0 && date.getDay() !== 6,
    });
  }

  return rollups;
}

/** Categories offered for attributing a gap. Mirrors GAP_CATEGORIES. */
export const GAP_CATEGORY_KEYS: CategoryKey[] = ['sleep', 'personal', 'other'];
