/** One department chat thread, plus sending and clearing unread. */
import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as chatApi from '@/api/chat';
import type { ChatThread, ChatThreadSummary } from '@/types';

const chatKey = ['chat', 'current'] as const;
const threadsKey = ['chat', 'threads'] as const;

/** The inbox. Summaries only — no message history. */
export function useChatThreads() {
  return useQuery<ChatThreadSummary[]>({
    queryKey: threadsKey,
    queryFn: chatApi.listThreads,
  });
}

export function useChatThread() {
  return useQuery<ChatThread>({
    queryKey: chatKey,
    queryFn: chatApi.getThread,
  });
}

/** Unread message count, for the More menu's badge. */
export function useChatUnreadCount(): number {
  const { data } = useChatThread();
  return data?.unreadCount ?? 0;
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => chatApi.sendMessage(text),
    // Optimistic so the bubble appears on the same frame as the tap. The
    // temporary id is replaced wholesale when the server echoes the thread.
    onMutate: async (text) => {
      await queryClient.cancelQueries({ queryKey: chatKey });
      const previous = queryClient.getQueryData<ChatThread>(chatKey);
      queryClient.setQueryData<ChatThread>(chatKey, (thread) =>
        thread
          ? {
              ...thread,
              messages: [
                ...thread.messages,
                {
                  id: `pending-${Date.now()}`,
                  authorName: 'Chetan Kumar',
                  isMine: true,
                  text,
                  sentAt: new Date().toISOString(),
                },
              ],
            }
          : thread,
      );
      return { previous };
    },
    onError: (_error, _text, context) => {
      if (context?.previous) queryClient.setQueryData(chatKey, context.previous);
    },
    onSuccess: (thread) => {
      queryClient.setQueryData(chatKey, thread);
      // The inbox shows this thread's last message as its preview.
      void queryClient.invalidateQueries({ queryKey: threadsKey });
    },
  });
}

/**
 * Clears the unread badge once, when the thread is opened.
 *
 * Guarded on `unreadCount > 0` so it does not fire on every mount, and the
 * mutate call is deliberately outside the dependency list — including the
 * mutation object would re-run this on each render.
 */
export function useMarkThreadRead(unreadCount: number): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (unreadCount <= 0) return;
    void chatApi.markThreadRead().then((thread) => {
      queryClient.setQueryData(chatKey, thread);
      void queryClient.invalidateQueries({ queryKey: threadsKey });
    });
  }, [unreadCount, queryClient]);
}
