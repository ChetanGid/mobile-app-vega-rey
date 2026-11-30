/** Notification feed + the read mutations the screen can fire. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as notificationsApi from '@/api/notifications';
import type { AppNotification } from '@/types';

const notificationsKey = ['notifications'] as const;

export function useNotifications() {
  return useQuery<AppNotification[]>({
    queryKey: notificationsKey,
    queryFn: notificationsApi.listNotifications,
  });
}

/** Unread count, for the Today header badge. 0 while the query is loading. */
export function useUnreadCount(): number {
  const { data } = useNotifications();
  return data ? data.filter((n) => !n.read).length : 0;
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    // Optimistic: tapping a row must feel instant, and the only visible change
    // is a dot and a font weight.
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationsKey });
      const previous = queryClient.getQueryData<AppNotification[]>(notificationsKey);
      queryClient.setQueryData<AppNotification[]>(notificationsKey, (list) =>
        list?.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(notificationsKey, context.previous);
    },
    onSuccess: (list) => queryClient.setQueryData(notificationsKey, list),
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAllRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationsKey });
      const previous = queryClient.getQueryData<AppNotification[]>(notificationsKey);
      queryClient.setQueryData<AppNotification[]>(notificationsKey, (list) =>
        list?.map((n) => ({ ...n, read: true })),
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(notificationsKey, context.previous);
    },
    onSuccess: (list) => queryClient.setQueryData(notificationsKey, list),
  });
}
