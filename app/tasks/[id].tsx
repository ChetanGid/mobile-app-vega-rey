/**
 * Full task detail — every field on the Task type.
 *
 * This route exists because Today's task cards used to push to
 * /(app)/activities/[id] with a TASK id (t1, t2), while that screen loads an
 * ACTIVITY (a1–a3). The ids never matched, so tapping a task from the
 * dashboard rendered "No activity with id t1". Tasks and activities are two
 * different resources and now have two different screens.
 *
 * On the root stack so it gets a back button from wherever it was opened.
 */
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import {
  Badge,
  Button,
  DisclosureRow,
  ScreenCenter,
  StackScreen,
  type BadgeTone,
} from '@/components/ui';
import { TaskDetailsList, TaskProgressCard, TaskTimerCard, taskDetailRows } from '@/components/tasks';
import { RequireAuth } from '@/auth';
import { useDashboard, useSetProgress, useToggleTimer } from '@/hooks';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { TaskStatus } from '@/types';

const STATUS: Record<TaskStatus, { label: string; tone: BadgeTone }> = {
  new: { label: 'New', tone: 'neutral' },
  in_process: { label: 'In process', tone: 'primary' },
  completed: { label: 'Completed', tone: 'success' },
};

export default function TaskDetailScreen() {
  const r = useResponsive();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Read from the dashboard cache rather than a per-task query: the task was
  // opened from a list that already holds it, so there is nothing to re-fetch.
  const { data, isPending, error } = useDashboard();
  const toggleTimer = useToggleTimer();
  const setProgress = useSetProgress();

  if (isPending) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <ActivityIndicator size="large" color={colors.primary} />
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const task = data?.tasks.find((candidate) => candidate.id === id);

  if (error || !task) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            {error?.message ?? `No task with id ${id}`}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const status = STATUS[task.status];

  return (
    <RequireAuth>
      <StackScreen>
        <View style={{ gap: 8 }}>
          <View className="flex-row items-center" style={{ gap: 6, flexWrap: 'wrap' }}>
            <Badge label={task.priority} tone={task.priority === 'P1' ? 'danger' : 'neutral'} />
            <Badge label={status.label} tone={status.tone} dot={task.isRunning} />
          </View>
          <Text
            className="text-title font-bold text-text"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {task.title}
          </Text>
          <Text className="text-caption text-text-muted">{task.department}</Text>
        </View>

        <TaskTimerCard
          task={task}
          onToggleTimer={() => toggleTimer.mutate(task.id)}
          isToggling={toggleTimer.isPending}
        />

        <TaskProgressCard
          progress={task.progress}
          onCommit={(progress) => setProgress.mutate({ id: task.id, progress })}
        />

        <Button
          label="Log time against this"
          variant="secondary"
          onPress={() => router.push({ pathname: '/add-tracker', params: { taskId: task.id } })}
        />

        {task.thumbnails && task.thumbnails.length > 0 && (
          <View style={{ gap: 12 }}>
            <Text className="text-heading font-semibold text-text">Attachments</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {task.thumbnails.map((thumbnail, index) => (
                <Pressable
                  key={`${thumbnail}-${index}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Attachment ${index + 1}`}
                  className="rounded-lg border border-border active:opacity-70"
                  style={{ width: 92, height: 92, backgroundColor: thumbnail }}
                />
              ))}
            </View>
          </View>
        )}

        <View style={{ gap: 12 }}>
          <Text className="text-heading font-semibold text-text">Comments</Text>
          <View
            className="rounded-xl border border-border bg-background"
            style={{ padding: r.cardPadding, gap: 6 }}
          >
            <Text className="text-body text-text-muted">
              {task.commentCount === 0
                ? 'No comments yet.'
                : `${task.commentCount} comment${task.commentCount === 1 ? '' : 's'}.`}
            </Text>
            <Text className="text-caption text-text-subtle">
              Commenting is not wired up yet.
            </Text>
          </View>
        </View>

        <DisclosureRow
          title="All details"
          hint={`${taskDetailRows(task).length} fields`}
          open={detailsOpen}
          onToggle={() => setDetailsOpen((open) => !open)}
        >
          <TaskDetailsList task={task} />
        </DisclosureRow>
      </StackScreen>
    </RequireAuth>
  );
}
