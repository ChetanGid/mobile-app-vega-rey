/**
 * In-memory schedule backend — no network.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { Schedule, WeekSchedule } from '@/types';

const LATENCY_MS = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const NINE_AM = 9 * 60;
const SIX_PM = 18 * 60;

function weekday(): { isWorkingDay: boolean; start: number; end: number } {
  return { isWorkingDay: true, start: NINE_AM, end: SIX_PM };
}

function restDay(): { isWorkingDay: boolean; start: number; end: number } {
  return { isWorkingDay: false, start: NINE_AM, end: SIX_PM };
}

let schedule: Schedule = {
  week: {
    mon: weekday(),
    tue: weekday(),
    wed: weekday(),
    thu: weekday(),
    fri: weekday(),
    sat: restDay(),
    sun: restDay(),
  },
  departmentName: 'Technology & AI',
  departmentLeader: 'Eman Rey',
  departmentWorkingDays: ['mon', 'tue', 'wed', 'thu', 'fri'],
};

function clone(value: Schedule): Schedule {
  return {
    ...value,
    week: Object.fromEntries(
      Object.entries(value.week).map(([key, day]) => [key, { ...day }]),
    ) as WeekSchedule,
    departmentWorkingDays: [...value.departmentWorkingDays],
  };
}

export async function getSchedule(): Promise<Schedule> {
  await wait(LATENCY_MS);
  return clone(schedule);
}

/**
 * Saves the user's own week. The department's working days are not writable
 * here — only its leader changes those — so they are taken from the stored
 * copy rather than the payload.
 */
export async function saveSchedule(week: WeekSchedule): Promise<Schedule> {
  await wait(200);
  schedule = { ...schedule, week: { ...week } };
  return clone(schedule);
}
