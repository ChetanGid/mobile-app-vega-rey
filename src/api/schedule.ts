/**
 * Schedule endpoints. While env.mockApi is on (the default in development)
 * these serve from ./mockSchedule and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockSchedule';
import type { Schedule, WeekSchedule } from '@/types';

export function getSchedule(): Promise<Schedule> {
  if (env.mockApi) return mock.getSchedule();
  return api.get<Schedule>('/me/schedule');
}

export function saveSchedule(week: WeekSchedule): Promise<Schedule> {
  if (env.mockApi) return mock.saveSchedule(week);
  return api.put<Schedule>('/me/schedule', { week });
}
