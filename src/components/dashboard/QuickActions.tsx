/**
 * "Add tracker" / "Close day" pair.
 * Side-by-side so both stay in thumb reach at the bottom of the fold.
 *
 * On a compact phone they stack: two 48dp-wide buttons with wrapped labels is
 * worse than two full-width ones.
 */
import { Pressable, Text, View } from 'react-native';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

export function QuickActions({
  onAddTracker,
  onCloseDay,
}: {
  onAddTracker: () => void;
  onCloseDay: () => void;
}) {
  const r = useResponsive();
  const stack = r.widthClass === 'compact';

  const base = {
    minHeight: r.controlHeight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flex: stack ? undefined : 1,
  } as const;

  return (
    <View style={{ flexDirection: stack ? 'column' : 'row', gap: r.gap - 2 }}>
      <Pressable
        accessibilityRole="button"
        onPress={onAddTracker}
        className="items-center justify-center rounded-lg bg-primary active:opacity-85"
        style={base}
      >
        <Text
          className="text-button font-semibold text-primary-text"
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          + Add tracker
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onCloseDay}
        className="items-center justify-center rounded-lg border border-border-strong bg-background active:opacity-70"
        style={base}
      >
        <Text
          className="text-button font-semibold text-text"
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          Close day
        </Text>
      </Pressable>
    </View>
  );
}
