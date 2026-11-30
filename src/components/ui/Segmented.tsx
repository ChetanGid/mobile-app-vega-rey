/**
 * Two-or-more-way segmented control, as used for Timer/Manual and
 * Incoming/Outgoing.
 *
 * The selected segment is a raised white pill on the warm track, which is the
 * only cue, so it also carries accessibilityState.selected for screen readers.
 */
import { Pressable, Text, View } from 'react-native';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  /** Group label for assistive tech, e.g. "Entry mode". */
  label: string;
}) {
  const r = useResponsive();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      className="flex-row rounded-lg bg-surface-strong"
      style={{ padding: 4, gap: 4 }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            className={`flex-1 items-center justify-center rounded-md active:opacity-80 ${
              selected ? 'bg-background' : ''
            }`}
            style={{ minHeight: Math.max(40, r.controlHeight - 8), paddingHorizontal: 8 }}
          >
            <Text
              className={`text-button font-semibold ${
                selected ? 'text-text' : 'text-text-muted'
              }`}
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
