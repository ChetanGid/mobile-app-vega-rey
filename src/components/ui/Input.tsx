/**
 * Labelled text input with an error slot. Wraps RN TextInput; owns no state.
 * `ref` is passed straight through (React 19 treats ref as a normal prop).
 *
 * Structural sizing (gap, height, padding) uses explicit style objects so the
 * field can never collapse or stretch if a utility class fails to resolve;
 * colours and typography stay on Tailwind classes.
 */
import type { ComponentProps } from 'react';
import { Text, TextInput, View } from 'react-native';
import { colors } from '@/theme';

/**
 * `surface` is the default cream field, for a field on a plain screen.
 * `plain` is white with a stronger edge, for a field sitting on a tinted or
 * patterned background, where the cream fill and the light border both
 * disappear into the artwork.
 */
type InputTone = 'surface' | 'plain';

const TONE: Record<InputTone, { fill: string; border: string }> = {
  surface: { fill: 'bg-surface', border: 'border-border' },
  plain: { fill: 'bg-background', border: 'border-border-strong' },
};

type InputProps = ComponentProps<typeof TextInput> & {
  label: string;
  error?: string;
  tone?: InputTone;
};

export function Input({
  label,
  error,
  tone = 'surface',
  className = '',
  style,
  ...props
}: InputProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text className="text-caption text-text-muted">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        // placeholderTextColor takes no className — hence src/theme mirrors global.css.
        placeholderTextColor={colors.textMuted}
        // The tone picks the class rather than overriding an earlier one: with
        // NativeWind v5 still an RC, two competing colour utilities on one
        // element is not a precedence fight worth having.
        className={`rounded-md border ${TONE[tone].fill} text-body text-text ${
          error ? 'border-danger' : TONE[tone].border
        } ${className}`}
        style={[{ height: 48, paddingHorizontal: 12 }, style]}
        {...props}
      />
      {Boolean(error) && <Text className="text-caption text-danger">{error}</Text>}
    </View>
  );
}
