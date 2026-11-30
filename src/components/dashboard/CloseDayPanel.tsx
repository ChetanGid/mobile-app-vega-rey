/**
 * Close day: how much of the 24h is accounted for, and a one-tap way to
 * attribute whatever is left.
 *
 * Closing with a gap is allowed — the gap is recorded, not rejected — so the
 * primary button states the consequence instead of being disabled. A disabled
 * button here would strand anyone who genuinely cannot account for the time.
 */
import { Text, View } from 'react-native';
import { Chip } from '@/components/ui';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { GAP_CATEGORIES } from '@/lib/categories';
import { formatMinutes } from '@/lib/format';
import { categoryColors, colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { CategoryKey } from '@/theme';
import type { TimeCategory } from '@/types';

const MINUTES_PER_DAY = 24 * 60;

type BreakdownRow = {
  key: string;
  label: string;
  minutes: number;
  color: string;
};

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text
        className="text-micro font-semibold uppercase text-text-muted"
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {label}
      </Text>
      <Text
        className="text-title font-bold text-text"
        style={tone ? { color: tone } : undefined}
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {value}
      </Text>
    </View>
  );
}

export function CloseDayPanel({
  dayHeading,
  categories,
  usedMinutes,
  assigned,
  onAssign,
  onClearAssignment,
}: {
  /** Formatted date line, e.g. "Monday 30 Nov". */
  dayHeading: string;
  categories: TimeCategory[];
  usedMinutes: number;
  /** Category the remainder is currently attributed to, if any. */
  assigned: CategoryKey | null;
  onAssign: (key: CategoryKey) => void;
  onClearAssignment: () => void;
}) {
  const r = useResponsive();

  const rawGap = Math.max(0, MINUTES_PER_DAY - usedMinutes);
  const gapMinutes = assigned ? 0 : rawGap;
  const accountedMinutes = MINUTES_PER_DAY - gapMinutes;
  const progress = accountedMinutes / MINUTES_PER_DAY;
  const isComplete = gapMinutes === 0;

  // The breakdown shows only categories with time on them, plus the gap and
  // the pending assignment — a list of eight mostly-zero rows reads as noise.
  // Annotated: without it, `color` infers the first row's literal hex.
  const rows: BreakdownRow[] = categories
    .filter((category) => category.minutes > 0)
    .map((category) => ({
      key: category.key as string,
      label: category.label,
      minutes: category.minutes,
      color: categoryColors[category.key],
    }));

  if (assigned && rawGap > 0) {
    const chosen = GAP_CATEGORIES.find((category) => category.key === assigned);
    if (chosen) {
      rows.push({
        key: chosen.key,
        label: chosen.label,
        minutes: rawGap,
        color: chosen.color,
      });
    }
  }

  if (gapMinutes > 0) {
    rows.push({
      key: 'gap',
      label: 'Unaccounted',
      minutes: gapMinutes,
      color: colors.borderStrong,
    });
  }

  return (
    <View style={{ gap: r.sectionGap }}>
      <View
        className="rounded-xl border border-border-strong bg-surface"
        style={{ padding: r.cardPadding, gap: r.gap + 4 }}
      >
        <Text className="text-caption text-text-muted">{dayHeading}</Text>

        <View
          style={{
            flexDirection: r.heroStacked ? 'column' : 'row',
            alignItems: 'center',
            gap: r.gap + 6,
          }}
        >
          <ProgressRing
            progress={progress}
            size={r.ringSize}
            strokeWidth={r.ringStroke}
            color={isComplete ? colors.success : colors.primary}
          >
            <View className="items-center">
              <Text
                className="text-title font-bold text-text"
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {Math.round(progress * 100)}%
              </Text>
              <Text className="text-micro font-semibold uppercase text-text-muted">logged</Text>
            </View>
          </ProgressRing>

          <View style={{ flex: r.heroStacked ? undefined : 1, gap: r.gap }}>
            <Stat label="Accounted" value={formatMinutes(accountedMinutes)} />
            <Stat
              label="Unaccounted"
              value={formatMinutes(gapMinutes)}
              tone={isComplete ? colors.success : colors.primaryStrong}
            />
          </View>
        </View>
      </View>

      {isComplete ? (
        <View
          className="flex-row items-center rounded-xl bg-success-soft"
          style={{ padding: r.cardPadding, gap: 12 }}
        >
          <Text
            className="text-body font-semibold text-success"
            style={{ flex: 1 }}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            All 24 hours accounted for
          </Text>
          {assigned && <Chip label="Undo" onPress={onClearAssignment} />}
        </View>
      ) : (
        <View
          className="rounded-xl border border-border-strong bg-background"
          style={{ padding: r.cardPadding, gap: r.gap }}
        >
          <View style={{ gap: 4 }}>
            <Text
              className="text-body font-semibold text-text"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {formatMinutes(gapMinutes)} is unaccounted for
            </Text>
            <Text className="text-caption text-text-muted">
              Assign it in one tap, or close the day with the gap on record.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {GAP_CATEGORIES.map((option) => (
              <Chip
                key={option.key}
                label={option.label}
                dotColor={option.color}
                onPress={() => onAssign(option.key)}
              />
            ))}
          </View>
        </View>
      )}

      <View style={{ gap: 12 }}>
        <Text className="text-heading font-semibold text-text">Where it went</Text>
        {rows.length === 0 ? (
          <Text className="text-body text-text-muted">Nothing logged today.</Text>
        ) : (
          <View style={{ gap: r.gap }}>
            {rows.map((row) => (
              <View key={row.key} style={{ gap: 6 }}>
                <View className="flex-row items-baseline" style={{ gap: 8 }}>
                  <Text
                    className="text-body text-text"
                    style={{ flex: 1 }}
                    numberOfLines={1}
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                  >
                    {row.label}
                  </Text>
                  <Text
                    className="text-body font-semibold text-text"
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {formatMinutes(row.minutes)}
                  </Text>
                </View>
                <View
                  className="overflow-hidden rounded-full bg-surface-strong"
                  style={{ height: 8 }}
                  accessibilityRole="progressbar"
                  accessibilityValue={{ now: row.minutes, min: 0, max: MINUTES_PER_DAY }}
                >
                  <View
                    style={{
                      width: `${Math.min(100, (row.minutes / MINUTES_PER_DAY) * 100)}%`,
                      height: '100%',
                      borderRadius: 999,
                      backgroundColor: row.color,
                    }}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
