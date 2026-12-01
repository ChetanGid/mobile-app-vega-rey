/**
 * "Today" / "Yesterday" / a date, drawn as a rule across the thread.
 *
 * Not decoration. Bubbles show only a wall-clock time, so a thread spanning
 * two days reads as 13:56 → 14:56 → 12:56 — time apparently running backwards
 * — unless the day boundary is marked.
 */
import { Text, View } from 'react-native';
import { MAX_FONT_SCALE } from '@/theme/responsive';

export function DayDivider({ label }: { label: string }) {
  return (
    <View
      className="flex-row items-center"
      style={{ gap: 10 }}
      accessibilityRole="header"
      accessibilityLabel={label}
    >
      <View className="bg-border" style={{ flex: 1, height: 1 }} />
      <Text
        className="text-micro font-semibold uppercase text-text-muted"
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {label}
      </Text>
      <View className="bg-border" style={{ flex: 1, height: 1 }} />
    </View>
  );
}
