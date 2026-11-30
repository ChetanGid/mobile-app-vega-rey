/**
 * Progress control for a task.
 *
 * Local state drives the slider so dragging stays smooth, and the mutation
 * fires on release — one request per gesture, not one per pixel. The value is
 * re-synced from the server whenever a different number arrives, so another
 * device's change is not silently overwritten.
 */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Slider } from '@/components/ui';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

const STEP = 5;

export function TaskProgressCard({
  progress,
  onCommit,
}: {
  progress: number;
  /** Fired once the user settles on a value, not on every step. */
  onCommit: (next: number) => void;
}) {
  const r = useResponsive();
  const [draft, setDraft] = useState(progress);
  const [seenProgress, setSeenProgress] = useState(progress);

  // Adopt a server change, but only when the incoming number actually differs
  // from the last one we saw — otherwise every refetch would fight the user's
  // own drag. This is React's documented "adjust state when a prop changes"
  // pattern: a setState during render, which re-renders immediately and before
  // anything paints. An effect would do the same thing a frame later and trips
  // the react-hooks/set-state-in-effect rule.
  if (progress !== seenProgress) {
    setSeenProgress(progress);
    setDraft(progress);
  }

  const isDone = draft >= 100;

  return (
    <View
      className="rounded-xl border border-border bg-background"
      style={{ padding: r.cardPadding, gap: 10 }}
    >
      <View className="flex-row items-baseline justify-between" style={{ gap: 12 }}>
        <Text
          className="text-body font-semibold text-text"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          Progress
        </Text>
        <Text
          className="text-title font-bold"
          style={{
            color: isDone ? colors.success : colors.primaryStrong,
            fontVariant: ['tabular-nums'],
          }}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {draft}%
        </Text>
      </View>

      <Slider
        label="Task progress"
        valueText={`${draft} percent`}
        value={draft}
        step={STEP}
        min={0}
        max={100}
        color={isDone ? colors.success : colors.primary}
        onChange={setDraft}
        onCommit={onCommit}
      />

      <Text className="text-caption text-text-muted">
        {isDone
          ? 'At 100% the task moves to Completed.'
          : `Drag or swipe to adjust in steps of ${STEP}%.`}
      </Text>
    </View>
  );
}
