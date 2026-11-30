/**
 * Activity endpoints. Pure request functions — no caching, no React.
 * The TanStack Query hooks in src/hooks wrap these.
 *
 * While env.mockApi is on (the default in development) these use the
 * in-memory backend in ./mockActivities and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockActivities';
import type { Activity, ActivityInput, ReorderActivitiesPayload } from '@/types';

export function listActivities(): Promise<Activity[]> {
  if (env.mockApi) return mock.listActivities();
  return api.get<Activity[]>('/activities');
}

export function getActivity(id: string): Promise<Activity> {
  if (env.mockApi) return mock.getActivity(id);
  return api.get<Activity>(`/activities/${id}`);
}

export function createActivity(input: ActivityInput): Promise<Activity> {
  if (env.mockApi) return mock.createActivity(input);
  return api.post<Activity>('/activities', input);
}

export function updateActivity(id: string, input: Partial<ActivityInput>): Promise<Activity> {
  if (env.mockApi) return mock.updateActivity(id, input);
  return api.patch<Activity>(`/activities/${id}`, input);
}

export function deleteActivity(id: string): Promise<void> {
  if (env.mockApi) return mock.deleteActivity(id);
  return api.delete<void>(`/activities/${id}`);
}

/** Persists a new manual ordering after a drag gesture. */
export function reorderActivities(payload: ReorderActivitiesPayload): Promise<Activity[]> {
  if (env.mockApi) return mock.reorderActivities(payload);
  return api.put<Activity[]>('/activities/order', payload);
}
