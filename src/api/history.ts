/**
 * History endpoints. While env.mockApi is on (the default in development)
 * these serve from ./mockHistory and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockHistory';
import type { AssignGapPayload, DayRollup, HistoryDay } from '@/types';

export function listHistory(): Promise<HistoryDay[]> {
  if (env.mockApi) return mock.listHistory();
  return api.get<HistoryDay[]>('/history');
}

export function assignGap(payload: AssignGapPayload): Promise<HistoryDay[]> {
  if (env.mockApi) return mock.assignGap(payload);
  return api.post<HistoryDay[]>('/history/assign-gap', payload);
}

/** `month` is zero-based, matching JavaScript's Date. */
export function getMonthRollups(year: number, month: number): Promise<DayRollup[]> {
  if (env.mockApi) return mock.getMonthRollups(year, month);
  return api.get<DayRollup[]>(`/history/months/${year}/${month + 1}`);
}
