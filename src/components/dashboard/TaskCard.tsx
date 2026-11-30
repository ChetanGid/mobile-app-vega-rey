/**
 * Compact task row for the "For You" list.
 *
 * Native redesign note — the web card exposed ten metadata fields at once
 * (owner, head agent, assigned by, pillar, plan, deadline, department...).
 * On a phone that is noise. This shows only what drives a decision — priority,
 * title, department, progress and timer — and the rest moves to the detail
 * screen, reached by tapping the card.
 */
import { Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui';
import { useElapsedSeconds } from '@/hooks/useElapsedSeconds';
import { formatClock, formatDate } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { Task } from '@/types';

const STATUS: Record<Task['status'], { label: string; tone: 'neutral' | 'primary' | 'success' }> =
  {
    new: { label: 'New', tone: 'neutral' },
    in_process: { label: 'In process', tone: 'primary' },
    completed: { label: 'Completed', tone: 'success' },
  };

export function TaskCard({
  task,
  onPress,
  onToggleTimer,
}: {
  task: Task;
  onPress: () => void;
  onToggleTimer?: () => void;
}) {
  const r = useResponsive();
  const seconds = useElapsedSeconds(task.loggedSeconds ?? 0, task.isRunning);
  const status = STATUS[task.status];
  const isDone = task.status === 'completed';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${status.label}, ${task.progress}% done`}
      onPress={onPress}
      className="rounded-xl border border-border bg-background active:opacity-70"
      style={{ padding: r.cardPadding, gap: r.gap }}
    >
      <View className="flex-row items-start" style={{ gap: 10 }}>
        <View style={{ flex: 1, gap: 6 }}>
          <View className="flex-row items-center" style={{ gap: 6 }}>
            <Badge label={task.priority} tone={task.priority === 'P1' ? 'danger' : 'neutral'} />
            <Badge label={status.label} tone={status.tone} dot={task.isRunning} />
          </View>
          <Text
            className="text-heading font-semibold text-text"
            numberOfLines={2}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {task.title}
          </Text>
          <Text className="text-caption text-text-muted" numberOfLines={1}>
            {task.department}
            {task.deadline ? ` · due ${formatDate(task.deadline)}` : ''}
          </Text>
        </View>
      </View>

      {/* Progress track */}
      <View style={{ gap: 6 }}>
        <View
          className="overflow-hidden rounded-full bg-surface-strong"
          style={{ height: 6 }}
          accessibilityRole="progressbar"
          accessibilityValue={{ now: task.progress, min: 0, max: 100 }}
        >
          <View
            style={{
              width: `${Math.min(100, Math.max(0, task.progress))}%`,
              height: '100%',
              borderRadius: 999,
              backgroundColor: isDone ? colors.success : colors.primary,
            }}
          />
        </View>
        <View className="flex-row items-center justify-between">
          <Text className="text-micro font-semibold uppercase text-text-subtle">
            {task.progress}% complete
          </Text>
          {task.loggedSeconds !== null && (
            <Text
              className={`text-micro font-semibold ${
                task.isRunning ? 'text-primary' : 'text-text-subtle'
              }`}
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {formatClock(seconds)}
            </Text>
          )}
        </View>
      </View>

      {!isDone && onToggleTimer && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={task.isRunning ? 'Stop and log' : 'Start timer'}
          onPress={onToggleTimer}
          hitSlop={6}
          className={`items-center justify-center rounded-lg active:opacity-80 ${
            task.isRunning ? 'bg-primary' : 'bg-surface'
          }`}
          style={{ minHeight: Math.max(40, r.controlHeight - 6), paddingVertical: 8 }}
        >
          <Text
            className={`text-caption font-bold ${
              task.isRunning ? 'text-primary-text' : 'text-primary-strong'
            }`}
          >
            {task.isRunning ? 'Stop & log' : 'Start timer'}
          </Text>
        </Pressable>
      )}
    </Pressable>
  );
}
