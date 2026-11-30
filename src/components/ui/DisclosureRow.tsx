/**
 * Expand/collapse row with its content below — the task screen's "All details".
 *
 * Owns no state: the caller decides whether it is open, so several can be
 * coordinated. The chevron rotates rather than swapping glyphs, and
 * accessibilityState.expanded carries the state to assistive tech.
 */
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

export function DisclosureRow({
  title,
  hint,
  open,
  onToggle,
  children,
}: {
  title: string;
  /** Short right-aligned note, e.g. "7 fields". */
  hint?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const r = useResponsive();

  return (
    <View className="overflow-hidden rounded-xl border border-border bg-background">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        onPress={onToggle}
        className="flex-row items-center active:opacity-60"
        style={{
          gap: 10,
          paddingHorizontal: r.cardPadding,
          paddingVertical: 10,
          minHeight: Math.max(52, r.controlHeight + 6),
        }}
      >
        <Text
          className="text-body font-semibold text-text"
          style={{ flex: 1 }}
          numberOfLines={2}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {title}
        </Text>
        {Boolean(hint) && (
          <Text className="text-caption text-text-muted" maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {hint}
          </Text>
        )}
        <Text
          className="text-body text-text-muted"
          style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}
          maxFontSizeMultiplier={1}
        >
          ›
        </Text>
      </Pressable>

      {open && <View className="border-t border-border">{children}</View>}
    </View>
  );
}
