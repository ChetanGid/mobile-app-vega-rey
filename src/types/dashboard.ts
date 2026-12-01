/** Types for the Today dashboard. */
import type { CategoryKey } from '@/theme';

export type Priority = 'P1' | 'P2' | 'P3';

export type TaskStatus = 'new' | 'in_process' | 'completed';

export type Task = {
  id: string;
  title: string;
  priority: Priority;
  status: TaskStatus;
  owner: string;
  assignedBy: string;
  headAgent: string;
  department: string;
  pillar?: string;
  deadline?: string;
  plan?: string;
  completedAt?: string;
  onTime?: boolean;
  /** Progress 0–100. */
  progress: number;
  /** Seconds logged today; null when no timer has ever run. */
  loggedSeconds: number | null;
  /** True while the timer is counting. */
  isRunning: boolean;
  commentCount: number;
  thumbnails?: string[];
};

export type TimeCategory = {
  key: CategoryKey;
  label: string;
  minutes: number;
};

export type Department = {
  id: string;
  name: string;
  leader: string;
  isYours: boolean;
};

export type DaySummary = {
  /** ISO date for the day being shown. */
  date: string;
  greeting: string;
  userName: string;
  openTaskCount: number;
  focusTaskId: string | null;
  usedMinutes: number;
  /** Minutes left in the 24h day. */
  remainingMinutes: number;
  isWorkingDay: boolean;
  clockedInMinutes: number;
  isClockedIn: boolean;
  categories: TimeCategory[];
};

export type DashboardData = {
  summary: DaySummary;
  tasks: Task[];
  departments: Department[];
};

/**
 * What is needed to create a task. The rest of `Task` is either derived
 * (status, progress, loggedSeconds, isRunning, commentCount) or set by the
 * server (id), so a create payload is deliberately much smaller than the
 * resource it produces.
 */
export type TaskInput = {
  title: string;
  priority: Priority;
  departmentId: string;
  /** Who the work is assigned to. */
  owner: string;
  headAgent: string;
  /** ISO date. Absent for a task with no deadline. */
  deadline?: string;
  pillar?: string;
};

/**
 * Closing a day is allowed with time still unaccounted for — the gap is
 * recorded rather than blocking the action. `assignCategory` is set only when
 * the user chose to attribute the remainder before closing.
 */
export type CloseDayPayload = {
  assignCategory?: CategoryKey;
};

export type DayClosure = {
  /** ISO date of the day that was closed. */
  date: string;
  closedAt: string;
  /** Minutes left unattributed at the moment of closing. */
  unaccountedMinutes: number;
};
