/**
 * Selectable pill with an optional colour dot — the category picker's unit.
 *
 * Selection is shown by BOTH a tinted fill and an amber border, not colour
 * alone, and is announced through accessibilityState.selected.
 */
import { Pressable, Text, View } from 'react-native';
import { MAX_FONT_SCALE } from '@/theme/responsive';

export function Chip({
  label,
  selected = false,
  onPress,
  dotColor,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  /** Leading dot, for category accents. Omitted when absent. */
  dotColor?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      className={`flex-row items-center rounded-full border active:opacity-70 ${
        selected ? 'border-primary bg-primary-soft' : 'border-border bg-background'
      }`}
      style={{ minHeight: 40, paddingHorizontal: 12, paddingVertical: 8, gap: 8 }}
    >
      {Boolean(dotColor) && (
        <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: dotColor }} />
      )}
      <Text
        className="text-caption font-semibold text-text"
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {label}
      </Text>
    </Pressable>
  );
}
