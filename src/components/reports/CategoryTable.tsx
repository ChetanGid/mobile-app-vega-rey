/**
 * The same figures as CategoryBreakdownChart, as a table.
 *
 * Not decoration: a table view is the accessible fallback for a chart, and it
 * is the only form in which the exact minutes of a two-pixel bar can be read.
 * Columns are fixed-width and right-aligned with tabular figures so the digits
 * line up down the column.
 */
import { Text, View } from 'react-native';
import { formatMinutes } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { ReportCategory } from '@/types';

const TIME_WIDTH = 76;
const SHARE_WIDTH = 48;

export function CategoryTable({ categories }: { categories: ReportCategory[] }) {
  const r = useResponsive();

  return (
    <View className="overflow-hidden rounded-xl border border-border bg-background">
      <View
        className="flex-row bg-surface"
        style={{ gap: 12, paddingHorizontal: r.cardPadding, paddingVertical: 10 }}
      >
        <Text className="text-micro font-semibold uppercase text-text-muted" style={{ flex: 1 }}>
          Category
        </Text>
        <Text
          className="text-micro font-semibold uppercase text-text-muted"
          style={{ width: TIME_WIDTH, textAlign: 'right' }}
        >
          Time
        </Text>
        <Text
          className="text-micro font-semibold uppercase text-text-muted"
          style={{ width: SHARE_WIDTH, textAlign: 'right' }}
        >
          Share
        </Text>
      </View>

      {categories.map((row) => (
        <View
          key={row.key}
          className="flex-row border-t border-border"
          style={{ gap: 12, paddingHorizontal: r.cardPadding, paddingVertical: 10 }}
        >
          <Text
            className="text-body text-text"
            style={{ flex: 1 }}
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {row.label}
          </Text>
          <Text
            className="text-body text-text"
            style={{ width: TIME_WIDTH, textAlign: 'right', fontVariant: ['tabular-nums'] }}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {formatMinutes(row.minutes)}
          </Text>
          <Text
            className="text-body text-text-muted"
            style={{ width: SHARE_WIDTH, textAlign: 'right', fontVariant: ['tabular-nums'] }}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {row.share}%
          </Text>
        </View>
      ))}
    </View>
  );
}
