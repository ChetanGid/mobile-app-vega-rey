/**
 * In-memory dashboard backend — no network.
 * Mirrors the data the web dashboard shows, so the native screens have
 * something realistic to lay out.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type {
  CloseDayPayload,
  DashboardData,
  DayClosure,
  Department,
  Task,
  TaskInput,
} from '@/types';

const LATENCY_MS = 300;
const MINUTES_PER_DAY = 24 * 60;

/** Seed data runs t1–t8, so new ids start after them. */
let nextTaskId = 9;

/** "14 days · Dec 1 → Dec 15" — the shape the seeded `plan` strings use. */
function planFor(deadlineIso: string): string {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(deadlineIso);
  end.setHours(0, 0, 0, 0);

  const days = Math.max(0, Math.round((end.getTime() - start.getTime()) / 86_400_000));
  const format = (date: Date) =>
    new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric' }).format(date);

  return `${days} days · ${format(start)} → ${format(end)}`;
}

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
  {
    id: 't3',
    title: 'Billing export API',
    priority: 'P1',
    status: 'in_process',
    owner: 'Eman Rey',
    assignedBy: 'Chetan Kumar',
    headAgent: 'Chetan Kumar',
    department: 'Technology & AI',
    deadline: '2026-12-10',
    plan: '21 days · Nov 19 → Dec 10',
    progress: 40,
    loggedSeconds: 22800,
    isRunning: false,
    commentCount: 2,
  },
  {
    id: 't4',
    title: 'Device provisioning',
    priority: 'P2',
    status: 'completed',
    owner: 'Priya N.',
    assignedBy: 'Eman Rey',
    headAgent: 'Eman Rey',
    department: 'Operations',
    deadline: '2026-11-28',
    plan: '14 days · Nov 14 → Nov 28',
    completedAt: '2026-11-27',
    onTime: true,
    progress: 100,
    loggedSeconds: 43500,
    isRunning: false,
    commentCount: 1,
  },
  {
    id: 't5',
    title: 'Landing page review',
    priority: 'P2',
    status: 'new',
    owner: 'Sara K.',
    assignedBy: 'Eman Rey',
    headAgent: 'Eman Rey',
    department: 'Marketing & Business Growth',
    deadline: '2026-12-12',
    plan: '10 days · Dec 2 → Dec 12',
    progress: 0,
    loggedSeconds: null,
    isRunning: false,
    commentCount: 0,
  },
  {
    id: 't6',
    title: 'Data processing agreement',
    priority: 'P1',
    status: 'new',
    owner: 'Arjun M.',
    assignedBy: 'Eman Rey',
    headAgent: 'Eman Rey',
    department: 'Legal & Compliance',
    deadline: '2026-12-08',
    plan: '7 days · Dec 1 → Dec 8',
    progress: 0,
    loggedSeconds: null,
    isRunning: false,
    commentCount: 0,
  },
  {
    id: 't7',
    title: 'Contractor onboarding',
    priority: 'P3',
    status: 'in_process',
    owner: 'Dev P.',
    assignedBy: 'Eman Rey',
    headAgent: 'Eman Rey',
    department: 'Human Resources',
    deadline: '2027-01-15',
    plan: '45 days · Dec 1 → Jan 15',
    progress: 25,
    loggedSeconds: 13200,
    isRunning: false,
    commentCount: 3,
  },
  {
    id: 't8',
    title: 'Pillar realignment',
    priority: 'P3',
    status: 'new',
    owner: 'Eman Rey',
    assignedBy: 'Eman Rey',
    headAgent: 'Eman Rey',
    department: 'Strategy & R&D',
    pillar: 'Build',
    progress: 0,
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
    // Overwritten by getDashboard, which derives it from the task store.
    openTaskCount: 0,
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

/**
 * The dashboard is YOUR day, so only tasks you own come back. The store also
 * holds other people's tasks — Sheet view reads the whole set through
 * listAllTasks() — and without this filter they would turn up under
 * Today's "For you" list.
 *
 * openTaskCount is DERIVED here rather than stored. It used to be a literal
 * that createTask incremented, which meant it only stayed correct as long as
 * every path that changed a status remembered to adjust it; setProgress(100)
 * did not, so completing a task left the count one too high.
 */
export async function getDashboard(): Promise<DashboardData> {
  await wait(LATENCY_MS);

  const own = tasks.filter((task) => task.owner === data.summary.userName);

  return {
    ...data,
    summary: {
      ...data.summary,
      openTaskCount: own.filter((task) => task.status !== 'completed').length,
    },
    tasks: own.map((t) => ({ ...t })),
  };
}

/** Every task in the organisation, whoever owns it — Sheet view's source. */
export async function listAllTasks(): Promise<Task[]> {
  await wait(LATENCY_MS);
  return tasks.map((t) => ({ ...t }));
}

/** The department list on its own, for the organisation tree. */
export async function listDepartments(): Promise<Department[]> {
  await wait(LATENCY_MS);
  return data.departments.map((d) => ({ ...d }));
}

export async function getTask(id: string): Promise<Task> {
  await wait(LATENCY_MS);
  const found = tasks.find((t) => t.id === id);
  if (!found) throw new Error(`No task with id ${id}`);
  return { ...found };
}

/**
 * Creates a task. Everything the create payload does not carry is derived
 * here rather than asked for: a new task is always 'new' at 0% with no timer,
 * and `plan` is generated from today and the deadline in the same shape the
 * existing seed data uses ("47 days · Oct 8 → Nov 23").
 */
export async function createTask(input: TaskInput): Promise<Task> {
  await wait(LATENCY_MS);

  const department =
    data.departments.find((candidate) => candidate.id === input.departmentId)?.name ??
    'Unknown department';

  const created: Task = {
    id: `t${nextTaskId++}`,
    title: input.title,
    priority: input.priority,
    status: 'new',
    owner: input.owner,
    assignedBy: data.summary.userName,
    headAgent: input.headAgent,
    department,
    pillar: input.pillar,
    deadline: input.deadline,
    plan: input.deadline ? planFor(input.deadline) : undefined,
    progress: 0,
    loggedSeconds: null,
    isRunning: false,
    commentCount: 0,
  };

  tasks = [...tasks, created];
  // No openTaskCount bookkeeping: getDashboard derives it from the store.
  return { ...created };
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
