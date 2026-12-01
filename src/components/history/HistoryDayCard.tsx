/**
 * One day of logged time, with its entries and — for a working day that does
 * not add up to 24h — the gap and the chips that attribute it.
 *
 * The gap is computed here from the entries, never stored: see the note on
 * HistoryDay in src/types/history.ts. A rest day shows no gap at all, which is
 * why `isWorkingDay` has to reach this component rather than being inferred
 * from the entry count.
 */
import { Text, View } from 'react-native';
import { Chip } from '@/components/ui';
import { GAP_CATEGORIES } from '@/lib/categories';
import { formatMinutes } from '@/lib/format';
import { categoryColors, colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { CategoryKey } from '@/theme';
import type { HistoryDay } from '@/types';

const MINUTES_PER_DAY = 24 * 60;

export function gapMinutesFor(day: HistoryDay): number {
  if (!day.isWorkingDay) return 0;
  const logged = day.entries.reduce((sum, entry) => sum + entry.minutes, 0);
  return Math.max(0, MINUTES_PER_DAY - logged);
}

export function HistoryDayCard({
  day,
  heading,
  categoryFilter,
  onAssignGap,
  isAssigning = false,
}: {
  day: HistoryDay;
  /** Pre-formatted date line, e.g. "Monday 30 Nov". */
  heading: string;
  /** null shows every entry; a key narrows to that category. */
  categoryFilter: CategoryKey | null;
  onAssignGap: (categoryKey: CategoryKey) => void;
  isAssigning?: boolean;
}) {
  const r = useResponsive();

  const logged = day.entries.reduce((sum, entry) => sum + entry.minutes, 0);
  const gap = gapMinutesFor(day);
  const visible =
    categoryFilter === null
      ? day.entries
      : day.entries.filter((entry) => entry.categoryKey === categoryFilter);

  // Attributing a gap is only offered on the unfiltered view: with a filter on,
  // the figures on screen are a subset and the gap would look wrong.
  const showGap = gap > 0 && categoryFilter === null;

  return (
    <View style={{ gap: 10 }}>
      <View className="flex-row items-baseline" style={{ gap: 10 }}>
        <Text
          className="text-body font-semibold text-text"
          style={{ flex: 1 }}
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {heading}
        </Text>
        <Text
          className="text-caption font-semibold text-text-muted"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {formatMinutes(logged)} logged
        </Text>
      </View>

      <View className="overflow-hidden rounded-xl border border-border bg-background">
        {visible.length === 0 && !showGap && (
          <View style={{ padding: r.cardPadding }}>
            <Text className="text-caption text-text-muted">
              {day.isWorkingDay
                ? 'Nothing logged against this filter.'
                : 'Not a working day on the department schedule. No gap recorded.'}
            </Text>
          </View>
        )}

        {visible.map((entry, index) => (
          <View
            key={entry.id}
            className={`flex-row items-center ${index > 0 ? 'border-t border-border' : ''}`}
            style={{ gap: 12, padding: r.cardPadding }}
          >
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: categoryColors[entry.categoryKey],
              }}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                className="text-body font-semibold text-text"
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {entry.title}
              </Text>
              <Text className="text-caption text-text-muted" numberOfLines={1}>
                {entry.range}
              </Text>
            </View>
            <Text
              className={`text-caption font-semibold ${
                entry.isRunning ? 'text-primary-strong' : 'text-text'
              }`}
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {entry.isRunning ? 'running' : formatMinutes(entry.minutes)}
            </Text>
          </View>
        ))}

        {showGap && (
          <View
            className={`${day.entries.length > 0 ? 'border-t border-border' : ''} bg-surface`}
            style={{ padding: r.cardPadding, gap: 10 }}
          >
            <View className="flex-row items-center" style={{ gap: 12 }}>
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: colors.borderStrong,
                }}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  className="text-body font-semibold text-text-muted"
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  Unaccounted
                </Text>
                <Text className="text-caption text-text-muted">
                  Not attributed to any category
                </Text>
              </View>
              <Text
                className="text-caption font-semibold text-primary-strong"
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {formatMinutes(gap)}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {GAP_CATEGORIES.map((option) => (
                <Chip
                  key={option.key}
                  label={option.label}
                  dotColor={option.color}
                  onPress={() => {
                    if (!isAssigning) onAssignGap(option.key);
                  }}
                />
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
