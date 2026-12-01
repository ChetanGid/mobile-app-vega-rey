/**
 * Task-list endpoints — the whole organisation's tasks, which is what Sheet
 * view reads. A single task is still fetched through ./dashboard (getTask),
 * where the task-detail screen already looks for it.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockDashboard';
import type { Task } from '@/types';

export function listAllTasks(): Promise<Task[]> {
  if (env.mockApi) return mock.listAllTasks();
  return api.get<Task[]>('/tasks');
}
