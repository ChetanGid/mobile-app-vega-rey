/**
 * In-memory chat backend — no network.
 *
 * The three unread messages match the badge the More menu shows on "Chat".
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { ChatThread, ChatThreadSummary } from '@/types';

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

/**
 * The inbox. Only the first row is a real thread — the rest are previews with
 * no message history, which is exactly why ChatThreadSummary exists separately
 * from ChatThread: the list must not have to carry every thread's messages.
 */
const OTHER_THREADS: ChatThreadSummary[] = [
  {
    id: 'c2',
    name: 'Eman Rey',
    kind: 'person',
    preview: 'You: Friday works. I will update the plan.',
    lastMessageAt: hoursAgo(25),
    unreadCount: 0,
  },
  {
    id: 'c3',
    name: 'Finance & Treasury',
    kind: 'department',
    preview: 'We need the API access before Thursday.',
    lastMessageAt: hoursAgo(27),
    unreadCount: 0,
  },
  {
    id: 'c4',
    name: 'Operations',
    kind: 'department',
    preview: 'You: Devices are provisioned, closing the request.',
    lastMessageAt: hoursAgo(72),
    unreadCount: 0,
  },
  {
    id: 'c5',
    name: 'Legal & Compliance',
    kind: 'department',
    preview: 'Draft agreement is attached for review.',
    lastMessageAt: hoursAgo(24 * 8),
    unreadCount: 0,
  },
];

export async function listThreads(): Promise<ChatThreadSummary[]> {
  await wait(LATENCY_MS);

  const last = thread.messages[thread.messages.length - 1];
  const current: ChatThreadSummary = {
    id: thread.id,
    name: thread.name,
    kind: 'department',
    // Derived from the live thread so the inbox cannot show a stale preview
    // after a message is sent.
    preview: last ? `${last.isMine ? 'You' : last.authorName}: ${last.text}` : 'No messages yet',
    lastMessageAt: last ? last.sentAt : new Date().toISOString(),
    unreadCount: thread.unreadCount,
  };

  return [current, ...OTHER_THREADS.map((t) => ({ ...t }))];
}
