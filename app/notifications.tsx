/**
 * Notification feed, pushed from the bell in the Today header.
 *
 * On the root stack so it gets a real back button and a push animation; a
 * hidden tab inside (app) would be a tab SWITCH, with nothing to go back to.
 */
import { ActivityIndicator, Text, View } from 'react-native';
import { Button, ScreenCenter, StackScreen } from '@/components/ui';
import { NotificationRow } from '@/components/notifications';
import { RequireAuth } from '@/auth';
import { useMarkAllRead, useMarkRead, useNotifications } from '@/hooks';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';
import type { AppNotification } from '@/types';

/** Same calendar day as now, in local time. */
function isToday(iso: string): boolean {
  const date = new Date(iso);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function Group({
  title,
  items,
  onOpen,
}: {
  title: string;
  items: AppNotification[];
  onOpen: (id: string) => void;
}) {
  const r = useResponsive();
  if (items.length === 0) return null;

  return (
    <View style={{ gap: 10 }}>
      <Text className="text-micro font-semibold uppercase text-text-muted">{title}</Text>
      <View style={{ gap: r.gap - 2 }}>
        {items.map((notification) => (
          <NotificationRow
            key={notification.id}
            notification={notification}
            onPress={() => onOpen(notification.id)}
          />
        ))}
      </View>
    </View>
  );
}

export default function NotificationsScreen() {
  const { data, isPending, isRefetching, refetch, error } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  if (isPending) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <ActivityIndicator size="large" color={colors.primary} />
        </ScreenCenter>
      </RequireAuth>
    );
  }

  if (error || !data) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            {error?.message ?? 'Could not load your notifications.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const unreadCount = data.filter((notification) => !notification.read).length;
  const today = data.filter((notification) => isToday(notification.createdAt));
  const earlier = data.filter((notification) => !isToday(notification.createdAt));

  return (
    <RequireAuth>
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <Text className="text-caption text-text-muted" style={{ flex: 1 }}>
            {unreadCount === 0 ? 'All caught up' : `${unreadCount} unread`}
          </Text>
        </View>

        {unreadCount > 0 && (
          <Button
            label="Mark all read"
            variant="secondary"
            onPress={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          />
        )}

        <Group title="Today" items={today} onOpen={(id) => markRead.mutate(id)} />
        <Group title="Earlier" items={earlier} onOpen={(id) => markRead.mutate(id)} />

        {data.length === 0 && (
          <Text className="text-body text-text-muted">Nothing here yet.</Text>
        )}
      </StackScreen>
    </RequireAuth>
  );
}
