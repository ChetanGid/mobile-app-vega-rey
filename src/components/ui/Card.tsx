/** Neutral surface container. Layout only — no domain knowledge. */
import { View, type ViewProps } from 'react-native';
import { useResponsive } from '@/theme/responsive';

type CardProps = ViewProps & {
  /** Removes the default inner padding, for cards that manage their own. */
  flush?: boolean;
};

export function Card({ className = '', flush = false, style, children, ...props }: CardProps) {
  const r = useResponsive();

  return (
    <View
      className={`rounded-xl border border-border bg-background ${className}`}
      style={[
        { padding: flush ? 0 : r.cardPadding, gap: flush ? 0 : r.gap - 2 },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
