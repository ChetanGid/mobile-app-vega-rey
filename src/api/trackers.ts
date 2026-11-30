/**
 * Tracker endpoints. While env.mockApi is on (the default in development)
 * these serve from ./mockTrackers and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockTrackers';
import type { Tracker, TrackerInput } from '@/types';

export function listTrackers(): Promise<Tracker[]> {
  if (env.mockApi) return mock.listTrackers();
  return api.get<Tracker[]>('/trackers');
}

export function createTracker(input: TrackerInput): Promise<Tracker> {
  if (env.mockApi) return mock.createTracker(input);
  return api.post<Tracker>('/trackers', input);
}

export function stopTracker(id: string, minutes: number): Promise<Tracker> {
  if (env.mockApi) return mock.stopTracker(id, minutes);
  return api.patch<Tracker>(`/trackers/${id}`, { isRunning: false, minutes });
}
