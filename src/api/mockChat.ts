/**
 * In-memory chat backend — no network.
 *
 * The three unread messages match the badge the More menu shows on "Chat".
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { ChatThread } from '@/types';

const LATENCY_MS = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

let thread: ChatThread = {
  id: 'c1',
  name: 'Technology & AI',
  memberSummary: 'Eman Rey, you and 3 others',
  unreadCount: 3,
  messages: [
    {
      id: 'm1',
      authorName: 'Eman Rey',
      isMine: false,
      text: 'Can we move the Native Vega Rey deadline to Friday?',
      sentAt: hoursAgo(26),
    },
    {
      id: 'm2',
      authorName: 'Chetan Kumar',
      isMine: true,
      text: "Friday works. I'll update the plan.",
      sentAt: hoursAgo(25),
    },
    {
      id: 'm3',
      authorName: 'Eman Rey',
      isMine: false,
      text: 'Finance raised a request for the billing export.',
      sentAt: hoursAgo(3),
    },
    {
      id: 'm4',
      authorName: 'Eman Rey',
      isMine: false,
      text: 'They need API access before Thursday.',
      sentAt: hoursAgo(3),
    },
    {
      id: 'm5',
      authorName: 'Eman Rey',
      isMine: false,
      text: 'Can you take a look today?',
      sentAt: hoursAgo(2),
    },
  ],
};

let nextId = 6;

export async function getThread(): Promise<ChatThread> {
  await wait(LATENCY_MS);
  return { ...thread, messages: thread.messages.map((m) => ({ ...m })) };
}

export async function sendMessage(text: string): Promise<ChatThread> {
  await wait(120);
  thread = {
    ...thread,
    messages: [
      ...thread.messages,
      {
        id: `m${nextId++}`,
        authorName: 'Chetan Kumar',
        isMine: true,
        text,
        sentAt: new Date().toISOString(),
      },
    ],
  };
  return getThread();
}

/** Clears the unread badge once the thread has been opened. */
export async function markThreadRead(): Promise<ChatThread> {
  await wait(100);
  thread = { ...thread, unreadCount: 0 };
  return getThread();
}
