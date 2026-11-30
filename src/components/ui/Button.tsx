/**
 * Generic pressable button. Variants map to Tailwind classes from global.css.
 * minHeight and padding are explicit style values so the button keeps its tap
 * target even if a utility class fails to resolve.
 */
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

type Variant = 'primary' | 'secondary' | 'danger';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
};

const CONTAINER: Record<Variant, string> = {
  primary: 'bg-primary',
  secondary: 'bg-surface border border-border',
  danger: 'bg-danger',
};

const LABEL: Record<Variant, string> = {
  primary: 'text-primary-text',
  secondary: 'text-text',
  danger: 'text-primary-text',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
}: ButtonProps) {
  const r = useResponsive();
  const isInactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isInactive, busy: loading }}
      onPress={onPress}
      disabled={isInactive}
      // minHeight so a long label or a large font scale grows the button
      // instead of being clipped by it.
      style={{
        minHeight: r.controlHeight,
        paddingHorizontal: 16,
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      className={`rounded-md active:opacity-85 ${CONTAINER[variant]} ${
        isInactive ? 'opacity-50' : ''
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? colors.text : colors.primaryText} />
      ) : (
        <Text
          className={`text-button font-semibold ${LABEL[variant]}`}
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
