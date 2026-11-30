/**
 * Chat endpoints. While env.mockApi is on (the default in development) these
 * serve from ./mockChat and make no network request.
 *
 * Single-thread for now: the mock backend models one department thread, which
 * is what the More menu's "Chat" row opens.
 *
 * TODO: align paths and response shapes with the Node API, and add a thread
 * list endpoint once more than one thread exists.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockChat';
import type { ChatThread } from '@/types';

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
