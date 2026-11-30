/**
 * The task's timer: elapsed time and the one control that starts or stops it.
 *
 * Uses primaryStrong rather than primary as the fill: white on #D97706 is
 * 3.2:1, which fails AA for the 11px label above the clock, while #B45309
 * clears 5:1 for every size on this card.
 */
import { Pressable, Text, View } from 'react-native';
import { useElapsedSeconds } from '@/hooks/useElapsedSeconds';
import { formatClock } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { Task } from '@/types';

const ON_PRIMARY_DIM = 'rgba(255, 255, 255, 0.88)';

export function TaskTimerCard({
  task,
  onToggleTimer,
  isToggling = false,
}: {
  task: Task;
  onToggleTimer: () => void;
  isToggling?: boolean;
}) {
  const r = useResponsive();
  const seconds = useElapsedSeconds(task.loggedSeconds ?? 0, task.isRunning);
  const stack = r.widthClass === 'compact';

  return (
    <View
      className="rounded-xl"
      style={{ backgroundColor: colors.primaryStrong, padding: r.cardPadding, gap: r.gap }}
    >
      <View
        style={{
          flexDirection: stack ? 'column' : 'row',
          alignItems: stack ? 'stretch' : 'center',
          justifyContent: 'space-between',
          gap: r.gap,
        }}
      >
        <View style={{ gap: 2, flexShrink: 1 }}>
          <Text
            className="text-micro font-semibold uppercase"
            style={{ color: ON_PRIMARY_DIM }}
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {task.isRunning ? 'Running' : 'Logged today'}
          </Text>
          <Text
            className="text-title font-bold text-primary-text"
            style={{ fontVariant: ['tabular-nums'] }}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {formatClock(seconds)}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={task.isRunning ? 'Stop and log' : 'Start timer'}
          accessibilityState={{ disabled: isToggling }}
          onPress={onToggleTimer}
          disabled={isToggling}
          hitSlop={6}
          className={`items-center justify-center rounded-lg bg-background active:opacity-80 ${
            isToggling ? 'opacity-60' : ''
          }`}
          style={{ minHeight: r.controlHeight, paddingHorizontal: 18, paddingVertical: 8 }}
        >
          <Text
            className="text-button font-bold text-primary-strong"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {task.isRunning ? 'Stop & log' : 'Start'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
