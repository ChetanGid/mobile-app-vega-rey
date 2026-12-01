/**
 * Today dashboard. Composition only — every piece is a component in
 * src/components/dashboard, and all data comes from hooks.
 *
 * Reading order, top to bottom, is deliberate: how much day is left → the one
 * task to start → where time went → what else is open. The web layout put
 * these in three columns; on a phone they become one prioritised column, and
 * on a tablet or in landscape the task list goes back to two.
 *
 * Layout values come from useResponsive, not constants. The old `GUTTER = 20`
 * and `paddingBottom: 40` were fixed, and 40 was shorter than the tab bar, so
 * the final card was unreachable under the tabs.
 */
import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import {
  DayHeader,
  DayHeroCard,
  FocusCard,
  QuickActions,
  TaskCard,
  TimeBreakdown,
} from '@/components/dashboard';
import { Button, Card, Screen, ScreenCenter, SectionHeader } from '@/components/ui';
import { useClockIn, useDashboard, useToggleTimer } from '@/hooks/useDashboard';
import { useUnreadCount } from '@/hooks/useNotifications';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';
import type { Task } from '@/types';

export default function TodayScreen() {
  const router = useRouter();
  const r = useResponsive();
  const { data, isPending, isRefetching, refetch, error } = useDashboard();
  const toggleTimer = useToggleTimer();
  const clockIn = useClockIn();
  // Live, rather than the hardcoded 2 the header used to be given.
  const unreadCount = useUnreadCount();

  // /tasks/[id], not /(app)/activities/[id]. These are TASK ids (t1, t2) and
  // the activities screen loads an ACTIVITY (a1–a3), so the old target always
  // rendered "No activity with id t1".
  const openTask = useCallback(
    (id: string) => router.push({ pathname: '/tasks/[id]', params: { id } }),
    [router],
  );

  if (isPending) {
    return (
      <ScreenCenter>
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenCenter>
    );
  }

  if (error || !data) {
    return (
      <ScreenCenter>
        <Text className="text-center text-body text-danger">
          {error?.message ?? 'Could not load your day.'}
        </Text>
      </ScreenCenter>
    );
  }

  const { summary, tasks } = data;
  const focusTask = tasks.find((t) => t.id === summary.focusTaskId);
  const otherTasks = tasks.filter((t) => t.id !== summary.focusTaskId);

  // Two columns once there is width for them; one otherwise. The single-column
  // case must be an explicit 100% — the list is a wrapping flex ROW, and a row
  // child with no width shrinks to its content instead of filling the line.
  const cardWidth: number | '100%' =
    r.columns > 1
      ? Math.floor((r.contentWidth - r.gap * (r.columns - 1)) / r.columns)
      : '100%';

  const renderTask = (task: Task) => (
    <View key={task.id} style={{ width: cardWidth }}>
      <TaskCard
        task={task}
        onPress={() => openTask(task.id)}
        onToggleTimer={() => toggleTimer.mutate(task.id)}
      />
    </View>
  );

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <DayHeader
        greeting={summary.greeting}
        userName={summary.userName}
        date={summary.date}
        openTaskCount={summary.openTaskCount}
        notificationCount={unreadCount}
        onNotifications={() => router.push('/notifications')}
      />

      <DayHeroCard
        summary={summary}
        onClockIn={() => clockIn.mutate()}
        isClockingIn={clockIn.isPending}
      />

      {focusTask && (
        <FocusCard
          task={focusTask}
          onToggleTimer={() => toggleTimer.mutate(focusTask.id)}
          onPress={() => openTask(focusTask.id)}
        />
      )}

      <View style={{ gap: r.gap }}>
        <SectionHeader
          title="Where the day went"
          caption="Tap a category to log against it"
          actionLabel="See all"
        />
        <TimeBreakdown categories={summary.categories} />
      </View>

      <View style={{ gap: r.gap }}>
        <SectionHeader title="Today's entries" />
        <Card>
          <Text className="text-body text-text-muted">Nothing logged yet.</Text>
          <Text className="text-caption text-text-subtle">
            {summary.remainingMinutes === 24 * 60
              ? 'What are your plans for the remaining 24 hours?'
              : 'Add a tracker to fill in the gaps.'}
          </Text>
        </Card>
        <QuickActions
          onAddTracker={() => router.push('/add-tracker')}
          onCloseDay={() => router.push('/close-day')}
        />
      </View>

      <View style={{ gap: r.gap }}>
        <SectionHeader
          title="For you"
          caption={`${summary.openTaskCount} open`}
          actionLabel="All tasks"
          onAction={() => router.push('/(app)/activities')}
        />
        {otherTasks.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: r.gap }}>
            {otherTasks.map(renderTask)}
          </View>
        )}
        {/*
          "New task" sits here rather than on the Tasks tab because that tab
          lists ACTIVITIES, not tasks — a create button there would make the
          wrong resource. Tasks are shown on this screen, so this is where one
          is made.
        */}
        <Button
          label="+ New task"
          variant="secondary"
          onPress={() => router.push('/new-task')}
        />
      </View>
    </Screen>
  );
}
