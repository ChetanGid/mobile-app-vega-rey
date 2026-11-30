/**
 * "Focus first" — the single task to start with, with a live timer.
 *
 * Native redesign note — on the web this was a thin strip of text. On a phone
 * it is the second most important thing after the day total, so it gets a
 * full card and owns the primary timer control.
 *
 * Responsive behaviour: the timer and its button sit on one row only while
 * both fit. On a narrow screen (or at a large font scale) the button drops to
 * its own full-width row rather than crushing the clock.
 */
import { Pressable, Text, View } from 'react-native';
import { useElapsedSeconds } from '@/hooks/useElapsedSeconds';
import { formatClock } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { Task } from '@/types';

/** Translucent white, for content sitting on the amber card. */
const ON_PRIMARY_FILL = 'rgba(255, 255, 255, 0.22)';
const ON_PRIMARY_DIM = 'rgba(255, 255, 255, 0.82)';

export function FocusCard({
  task,
  onToggleTimer,
  onPress,
}: {
  task: Task;
  onToggleTimer: () => void;
  onPress: () => void;
}) {
  const r = useResponsive();
  const seconds = useElapsedSeconds(task.loggedSeconds ?? 0, task.isRunning);
  const stackAction = r.widthClass === 'compact';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Focus task: ${task.title}`}
      onPress={onPress}
      className="rounded-xl bg-primary active:opacity-95"
      style={{ padding: r.cardPadding, gap: r.gap }}
    >
      <View className="flex-row items-center" style={{ gap: 8, flexWrap: 'wrap' }}>
        <View
          className="rounded-full"
          style={{ backgroundColor: ON_PRIMARY_FILL, paddingHorizontal: 8, paddingVertical: 3 }}
        >
          <Text
            className="text-micro font-bold uppercase text-primary-text"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            Focus first
          </Text>
        </View>
        <Text
          className="text-micro font-bold uppercase"
          style={{ color: ON_PRIMARY_DIM }}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {task.priority}
        </Text>
      </View>

      <Text
        className="text-title font-bold text-primary-text"
        numberOfLines={2}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {task.title}
      </Text>

      <View
        style={{
          flexDirection: stackAction ? 'column' : 'row',
          alignItems: stackAction ? 'stretch' : 'center',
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
          onPress={onToggleTimer}
          hitSlop={6}
          className="rounded-lg bg-background active:opacity-80"
          style={{
            minHeight: r.controlHeight,
            paddingHorizontal: 18,
            paddingVertical: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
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
    </Pressable>
  );
}
