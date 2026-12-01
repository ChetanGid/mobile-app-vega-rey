/**
 * Where the period's time went, as horizontal bars ranked longest first.
 *
 * Single hue, like WorkPerDayChart and for the same reasons — see the colour
 * note there. Rank is carried by position, amount by length, identity by the
 * label beside it, so colour is free to mean "selected" alone.
 *
 * Every bar is labelled with its own name and value, so there is no legend:
 * a legend exists to map colour back to identity, and nothing here is
 * identified by colour.
 */
import { Pressable, Text, View } from 'react-native';
import { formatMinutes } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { CategoryKey } from '@/theme';
import type { ReportCategory } from '@/types';

export function CategoryBreakdownChart({
  categories,
  accountedMinutes,
  selectedKey,
  onSelect,
}: {
  categories: ReportCategory[];
  accountedMinutes: number;
  selectedKey: CategoryKey | null;
  onSelect: (key: CategoryKey | null) => void;
}) {
  const r = useResponsive();
  const maxMinutes = categories.reduce((max, row) => Math.max(max, row.minutes), 0);

  return (
    <View
      className="rounded-xl border border-border bg-background"
      style={{ padding: r.cardPadding, gap: 14 }}
    >
      {categories.map((row) => {
        const selected = row.key === selectedKey;
        const width = maxMinutes === 0 ? 0 : Math.round((row.minutes / maxMinutes) * 100);

        return (
          <Pressable
            key={row.key}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${row.label}, ${formatMinutes(row.minutes)}, ${row.share} percent`}
            // Tapping again clears, so a selection is never a trap.
            onPress={() => onSelect(selected ? null : row.key)}
            hitSlop={6}
            style={{ gap: 5 }}
          >
            <View className="flex-row items-baseline" style={{ gap: 8 }}>
              <Text
                className={`text-caption text-text ${selected ? 'font-bold' : ''}`}
                style={{ flex: 1 }}
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {row.label}
              </Text>
              <Text
                className="text-caption font-semibold text-text"
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {formatMinutes(row.minutes)}
              </Text>
              <Text
                className="text-caption text-text-muted"
                style={{ width: 40, textAlign: 'right' }}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {row.share}%
              </Text>
            </View>

            {/* The track is drawn too, so a short bar still reads as a
                proportion of something rather than as a stray dash. */}
            <View
              className="bg-surface"
              style={{ height: 10, borderRadius: 5, overflow: 'hidden' }}
            >
              <View
                style={{
                  width: `${Math.max(1, width)}%`,
                  height: 10,
                  borderTopRightRadius: 4,
                  borderBottomRightRadius: 4,
                  backgroundColor: selected ? colors.primaryStrong : colors.primary,
                }}
              />
            </View>
          </Pressable>
        );
      })}

      <Text className="text-micro text-text-muted">
        Out of {formatMinutes(accountedMinutes)} accounted for.
      </Text>
    </View>
  );
}
