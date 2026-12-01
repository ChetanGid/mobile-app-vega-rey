/**
 * Chat endpoints. While env.mockApi is on (the default in development) these
 * serve from ./mockChat and make no network request.
 *
 * The inbox lists summaries; only the current thread has messages. getThread
 * still takes no id because the mock backend models exactly one real thread —
 * opening any inbox row lands on it.
 *
 * TODO: align paths and response shapes with the Node API, and give getThread
 * an id once more than one thread carries messages.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockChat';
import type { ChatThread, ChatThreadSummary } from '@/types';

export function listThreads(): Promise<ChatThreadSummary[]> {
  if (env.mockApi) return mock.listThreads();
  return api.get<ChatThreadSummary[]>('/chat/threads');
}

export function getThread(): Promise<ChatThread> {
  if (env.mockApi) return mock.getThread();
  return api.get<ChatThread>('/chat/threads/current');
}

export function sendMessage(text: string): Promise<ChatThread> {
  if (env.mockApi) return mock.sendMessage(text);
  return api.post<ChatThread>('/chat/threads/current/messages', { text });
}

export function markThreadRead(): Promise<ChatThread> {
  if (env.mockApi) return mock.markThreadRead();
  return api.post<ChatThread>('/chat/threads/current/read');
}
