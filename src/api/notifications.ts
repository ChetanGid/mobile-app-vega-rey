/**
 * Notification endpoints. While env.mockApi is on (the default in development)
 * these serve from ./mockNotifications and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockNotifications';
import type { AppNotification } from '@/types';

export function listNotifications(): Promise<AppNotification[]> {
  if (env.mockApi) return mock.listNotifications();
  return api.get<AppNotification[]>('/notifications');
}

export function markRead(id: string): Promise<AppNotification[]> {
  if (env.mockApi) return mock.markRead(id);
  return api.post<AppNotification[]>(`/notifications/${id}/read`);
}

export function markAllRead(): Promise<AppNotification[]> {
  if (env.mockApi) return mock.markAllRead();
  return api.post<AppNotification[]>('/notifications/read-all');
}
