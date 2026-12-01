/**
 * Dashboard endpoints. While env.mockApi is on (the default in development)
 * these serve from ./mockDashboard and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockDashboard';
import type {
  CloseDayPayload,
  DashboardData,
  DayClosure,
  Task,
  TaskInput,
} from '@/types';

export function getDashboard(): Promise<DashboardData> {
  if (env.mockApi) return mock.getDashboard();
  return api.get<DashboardData>('/dashboard/today');
}

export function getTask(id: string): Promise<Task> {
  if (env.mockApi) return mock.getTask(id);
  return api.get<Task>(`/tasks/${id}`);
}

export function createTask(input: TaskInput): Promise<Task> {
  if (env.mockApi) return mock.createTask(input);
  return api.post<Task>('/tasks', input);
}

export function toggleTimer(id: string): Promise<Task> {
  if (env.mockApi) return mock.toggleTimer(id);
  return api.post<Task>(`/tasks/${id}/timer/toggle`);
}

export function setProgress(id: string, progress: number): Promise<Task> {
  if (env.mockApi) return mock.setProgress(id, progress);
  return api.patch<Task>(`/tasks/${id}`, { progress });
}

export function clockIn(): Promise<void> {
  if (env.mockApi) return mock.clockIn();
  return api.post<void>('/attendance/clock-in');
}

export function closeDay(payload: CloseDayPayload = {}): Promise<DayClosure> {
  if (env.mockApi) return mock.closeDay(payload);
  return api.post<DayClosure>('/days/close', payload);
}
