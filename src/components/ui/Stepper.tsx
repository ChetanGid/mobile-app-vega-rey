/**
 * Minus / value / plus control, used for a tracker's duration.
 *
 * Exposed as a single `adjustable` element rather than three, so a screen
 * reader user swipes up/down to change it instead of hunting two buttons. The
 * visible buttons stay real Pressables for everyone else.
 */
import { Pressable, Text, View } from 'react-native';
import { MAX_FONT_SCALE } from '@/theme/responsive';

export function Stepper({
  value,
  display,
  onChange,
  step = 1,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  label,
}: {
  value: number;
  /** Formatted value to show, e.g. "1h 30m". */
  display: string;
  onChange: (next: number) => void;
  step?: number;
  min?: number;
  max?: number;
  label: string;
}) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const decrement = () => onChange(clamp(value - step));
  const increment = () => onChange(clamp(value + step));

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: display, now: value, min, max }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'increment') increment();
        if (event.nativeEvent.actionName === 'decrement') decrement();
      }}
      className="flex-row items-center"
      style={{ gap: 12 }}
    >
      <Pressable
        // Hidden from assistive tech: the wrapper above already exposes
        // increment/decrement, so these would be duplicate controls.
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onPress={decrement}
        disabled={value <= min}
        hitSlop={6}
        className={`items-center justify-center rounded-full border border-border-strong bg-background active:opacity-70 ${
          value <= min ? 'opacity-40' : ''
        }`}
        style={{ width: 36, height: 36 }}
      >
        <Text className="text-heading font-semibold text-primary-strong" maxFontSizeMultiplier={1}>
          −
        </Text>
      </Pressable>

      <Text
        className="text-heading font-bold text-text"
        style={{ minWidth: 72, textAlign: 'center', fontVariant: ['tabular-nums'] }}
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {display}
      </Text>

      <Pressable
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onPress={increment}
        disabled={value >= max}
        hitSlop={6}
        className={`items-center justify-center rounded-full border border-border-strong bg-background active:opacity-70 ${
          value >= max ? 'opacity-40' : ''
        }`}
        style={{ width: 36, height: 36 }}
      >
        <Text className="text-heading font-semibold text-primary-strong" maxFontSizeMultiplier={1}>
          +
        </Text>
      </Pressable>
    </View>
  );
}
