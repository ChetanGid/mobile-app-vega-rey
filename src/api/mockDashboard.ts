/**
 * In-memory dashboard backend — no network.
 * Mirrors the data the web dashboard shows, so the native screens have
 * something realistic to lay out.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { CloseDayPayload, DashboardData, DayClosure, Task } from '@/types';

const LATENCY_MS = 300;
const MINUTES_PER_DAY = 24 * 60;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let tasks: Task[] = [
  {
    id: 't1',
    title: 'Native Vega Rey',
    priority: 'P1',
    status: 'in_process',
    owner: 'Chetan Kumar',
    assignedBy: 'Chetan Kumar',
    headAgent: 'Chetan Kumar',
    department: 'Technology & AI',
    progress: 0,
    loggedSeconds: 38707,
    isRunning: true,
    commentCount: 0,
    thumbnails: ['#1E293B', '#0F172A'],
  },
  {
    id: 't2',
    title: 'Native Vega Rey',
    priority: 'P1',
    status: 'completed',
    owner: 'Chetan Kumar',
    assignedBy: 'Chetan Kumar',
    headAgent: 'Chetan Kumar',
    department: 'Technology & AI',
    deadline: '2026-11-23',
    plan: '47 days · Oct 8 → Nov 23',
    completedAt: '2026-11-23',
    onTime: true,
    progress: 100,
    loggedSeconds: null,
    isRunning: false,
    commentCount: 0,
  },
];

const data: DashboardData = {
  summary: {
    date: new Date().toISOString(),
    greeting: 'Good morning',
    userName: 'Chetan Kumar',
    openTaskCount: 1,
    focusTaskId: 't1',
    usedMinutes: 0,
    remainingMinutes: 24 * 60,
    isWorkingDay: false,
    clockedInMinutes: 0,
    isClockedIn: false,
    categories: [
      { key: 'work', label: 'Work', minutes: 0 },
      { key: 'sleep', label: 'Sleep', minutes: 0 },
      { key: 'health', label: 'Health', minutes: 0 },
      { key: 'personal', label: 'Personal', minutes: 0 },
      { key: 'entertainment', label: 'Entertainment', minutes: 0 },
      { key: 'learning', label: 'Learning', minutes: 0 },
      { key: 'other', label: 'Other', minutes: 0 },
      { key: 'base', label: 'Base', minutes: 0 },
    ],
  },
  tasks,
  departments: [
    { id: 'd1', name: 'Technology & AI', leader: 'Eman Rey', isYours: true },
    { id: 'd2', name: 'Finance & Treasury', leader: 'Eman Rey', isYours: false },
    { id: 'd3', name: 'Human Resources', leader: 'Eman Rey', isYours: false },
    { id: 'd4', name: 'Legal & Compliance', leader: 'Eman Rey', isYours: false },
    { id: 'd5', name: 'Marketing & Business Growth', leader: 'Eman Rey', isYours: false },
    { id: 'd6', name: 'Operations', leader: 'Eman Rey', isYours: false },
    { id: 'd7', name: 'Strategy & R&D', leader: 'Eman Rey', isYours: false },
  ],
};

export async function getDashboard(): Promise<DashboardData> {
  await wait(LATENCY_MS);
  return { ...data, tasks: tasks.map((t) => ({ ...t })) };
}

export async function getTask(id: string): Promise<Task> {
  await wait(LATENCY_MS);
  const found = tasks.find((t) => t.id === id);
  if (!found) throw new Error(`No task with id ${id}`);
  return { ...found };
}

export async function toggleTimer(id: string): Promise<Task> {
  await wait(150);
  tasks = tasks.map((t) => (t.id === id ? { ...t, isRunning: !t.isRunning } : t));
  return getTask(id);
}

export async function setProgress(id: string, progress: number): Promise<Task> {
  await wait(150);
  tasks = tasks.map((t) =>
    t.id === id
      ? { ...t, progress, status: progress >= 100 ? 'completed' : 'in_process' }
      : t,
  );
  return getTask(id);
}

export async function clockIn(): Promise<void> {
  await wait(200);
  data.summary.isClockedIn = true;
}

/**
 * Attributes the day's unaccounted remainder, if the user chose a category,
 * and records the closure. Closing with a gap is allowed: the gap is reported
 * back rather than rejected.
 */
export async function closeDay(payload: CloseDayPayload = {}): Promise<DayClosure> {
  await wait(250);

  const gap = Math.max(0, MINUTES_PER_DAY - data.summary.usedMinutes);

  if (payload.assignCategory && gap > 0) {
    data.summary.categories = data.summary.categories.map((category) =>
      category.key === payload.assignCategory
        ? { ...category, minutes: category.minutes + gap }
        : category,
    );
    data.summary.usedMinutes = MINUTES_PER_DAY;
    data.summary.remainingMinutes = 0;
  }

  return {
    date: data.summary.date,
    closedAt: new Date().toISOString(),
    unaccountedMinutes: payload.assignCategory ? 0 : gap,
  };
}
