/**
 * In-memory notification backend — no network.
 *
 * The two unread entries match the badge count the Today header shows.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { AppNotification } from '@/types';

const LATENCY_MS = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

let notifications: AppNotification[] = [
  {
    id: 'n1',
    kind: 'task',
    title: 'You were assigned Native Vega Rey',
    body: 'P1 · Technology & AI · by Chetan Kumar',
    createdAt: minutesAgo(12),
    read: false,
  },
  {
    id: 'n2',
    kind: 'request',
    title: 'Finance & Treasury sent a request',
    body: 'Needs a reply before it can be scheduled',
    createdAt: minutesAgo(60),
    read: false,
  },
  {
    id: 'n3',
    kind: 'timer',
    title: 'Your timer has run for 10 hours',
    body: 'Native Vega Rey is still counting',
    createdAt: minutesAgo(180),
    read: true,
  },
  {
    id: 'n4',
    kind: 'day',
    title: 'Yesterday closed with a 2h gap',
    body: 'Assign it from Activity history',
    createdAt: minutesAgo(60 * 26),
    read: true,
  },
  {
    id: 'n5',
    kind: 'comment',
    title: 'Eman Rey commented on Native Vega Rey',
    body: 'Can we move the deadline to Friday?',
    createdAt: minutesAgo(60 * 28),
    read: true,
  },
];

export async function listNotifications(): Promise<AppNotification[]> {
  await wait(LATENCY_MS);
  return notifications.map((n) => ({ ...n }));
}

export async function markRead(id: string): Promise<AppNotification[]> {
  await wait(120);
  notifications = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  return notifications.map((n) => ({ ...n }));
}

export async function markAllRead(): Promise<AppNotification[]> {
  await wait(150);
  notifications = notifications.map((n) => ({ ...n, read: true }));
  return notifications.map((n) => ({ ...n }));
}
