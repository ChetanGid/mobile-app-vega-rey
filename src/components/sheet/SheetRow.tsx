/**
 * One task as a row of the grid.
 *
 * Zebra striping is deliberate: on a grid wider than the screen your eye has
 * to track one row across a horizontal scroll, and an unstriped grid loses it.
 *
 * The whole row is one Pressable rather than making only the title tappable.
 * A 196dp target in a 848dp row leaves most of the row looking interactive and
 * doing nothing.
 */
import { Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui';
import { useElapsedSeconds } from '@/hooks/useElapsedSeconds';
import { formatClock, formatDayMonth } from '@/lib/format';
import { TASK_STATUS, priorityTone } from '@/lib/tasks';
import { SHEET_WIDTHS } from '@/lib/sheet';
import { colors } from '@/theme';
import type { Task } from '@/types';

const ROW_HEIGHT = 62;

function Cell({
  width,
  children,
  last = false,
}: {
  width: number;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <View
      className={last ? '' : 'border-r border-border'}
      style={{ width, minHeight: ROW_HEIGHT, justifyContent: 'center', paddingHorizontal: 12 }}
    >
      {children}
    </View>
  );
}

export function SheetRow({
  task,
  striped,
  onPress,
}: {
  task: Task;
  striped: boolean;
  onPress: () => void;
}) {
  const seconds = useElapsedSeconds(task.loggedSeconds ?? 0, task.isRunning);
  const status = TASK_STATUS[task.status];
  const hasLogged = task.loggedSeconds !== null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${task.department}, ${task.priority}, ${status.label}, ${task.progress}% done, owner ${task.owner}`}
      onPress={onPress}
      className="flex-row border-b border-border active:opacity-70"
      // Striping is a 2% warm tint, not a surface token: the body of the grid
      // is white and surface would read as a highlighted row.
      style={{ backgroundColor: striped ? colors.canvas : colors.background }}
    >
      <Cell width={SHEET_WIDTHS.title}>
        <View style={{ gap: 2 }}>
          <Text className="text-body font-semibold text-text" numberOfLines={1} maxFontSizeMultiplier={1}>
            {task.title}
          </Text>
          <Text className="text-micro text-text-muted" numberOfLines={1} maxFontSizeMultiplier={1}>
            {task.department}
          </Text>
        </View>
      </Cell>

      <Cell width={SHEET_WIDTHS.priority}>
        <View style={{ alignSelf: 'flex-start' }}>
          <Badge label={task.priority} tone={priorityTone(task.priority)} />
        </View>
      </Cell>

      <Cell width={SHEET_WIDTHS.status}>
        <View style={{ alignSelf: 'flex-start' }}>
          <Badge label={status.label} tone={status.tone} />
        </View>
      </Cell>

      <Cell width={SHEET_WIDTHS.progress}>
        <View style={{ gap: 5 }}>
          <Text
            className="text-micro font-semibold text-text-muted"
            style={{ fontVariant: ['tabular-nums'] }}
            maxFontSizeMultiplier={1}
          >
            {task.progress}%
          </Text>
          <View className="bg-surface-strong" style={{ height: 6, borderRadius: 3, overflow: 'hidden' }}>
            <View
              style={{
                width: `${Math.max(0, Math.min(100, task.progress))}%`,
                height: 6,
                borderRadius: 3,
                backgroundColor: task.progress >= 100 ? colors.success : colors.primary,
              }}
            />
          </View>
        </View>
      </Cell>

      <Cell width={SHEET_WIDTHS.owner}>
        <Text className="text-caption text-text" numberOfLines={1} maxFontSizeMultiplier={1}>
          {task.owner}
        </Text>
      </Cell>

      <Cell width={SHEET_WIDTHS.deadline}>
        <Text
          className={`text-caption ${task.deadline ? 'text-text' : 'text-text-muted'}`}
          style={{ fontVariant: ['tabular-nums'] }}
          numberOfLines={1}
          maxFontSizeMultiplier={1}
        >
          {task.deadline ? formatDayMonth(task.deadline) : '—'}
        </Text>
      </Cell>

      <Cell width={SHEET_WIDTHS.logged} last>
        <Text
          className={`text-caption ${
            task.isRunning ? 'font-semibold text-primary-strong' : hasLogged ? 'text-text' : 'text-text-muted'
          }`}
          style={{ fontVariant: ['tabular-nums'] }}
          numberOfLines={1}
          maxFontSizeMultiplier={1}
        >
          {hasLogged ? formatClock(seconds) : '—'}
        </Text>
      </Cell>
    </Pressable>
  );
}
