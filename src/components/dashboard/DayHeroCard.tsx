/**
 * The day's headline: how much of the 24h is left, and the clock-in action.
 *
 * Native redesign note — the web version spread "Used", "Remaining" and
 * "Working day" across three columns. On a phone they become one hero: the
 * ring carries the number, and clock-in is the single primary action.
 *
 * Responsive behaviour:
 *  - The ring is a proportion of the screen's shortest edge, so it shrinks on
 *    a small phone instead of squeezing the stats column to nothing.
 *  - Below ~128dp of stats width the ring moves ABOVE the stats and the stats
 *    become a two-up row. Previously they stayed side by side and wrapped
 *    mid-word.
 *  - The ring's number is sized from the ring, not from a fixed token, because
 *    a 34px numeral does not fit a 92dp ring.
 */
import { Pressable, Text, View } from 'react-native';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { formatMinutes } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { DaySummary } from '@/types';

const MINUTES_PER_DAY = 24 * 60;

function Stat({
  label,
  value,
  emphasis = false,
  grow = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  grow?: boolean;
}) {
  return (
    <View style={{ gap: 2, flexGrow: grow ? 1 : 0, flexShrink: 1, minWidth: 92 }}>
      <Text
        className="text-micro font-semibold uppercase text-text-subtle"
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {label}
      </Text>
      <Text
        className={`font-bold text-text ${emphasis ? 'text-title' : 'text-body'}`}
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {value}
      </Text>
    </View>
  );
}

export function DayHeroCard({
  summary,
  onClockIn,
  isClockingIn = false,
}: {
  summary: DaySummary;
  onClockIn: () => void;
  isClockingIn?: boolean;
}) {
  const r = useResponsive();
  const used = summary.usedMinutes;
  const progress = used / MINUTES_PER_DAY;

  // Keep the headline numeral inside the ring at every ring size.
  const ringFontSize = Math.round(Math.min(32, Math.max(20, r.ringSize * 0.23)));

  const stats = (
    <View
      style={{
        flex: r.heroStacked ? undefined : 1,
        flexDirection: r.heroStacked ? 'row' : 'column',
        flexWrap: 'wrap',
        gap: r.heroStacked ? r.gap : r.gap,
      }}
    >
      <Stat label="Logged" value={formatMinutes(used)} emphasis grow={r.heroStacked} />
      <Stat
        label="Clocked in"
        value={formatMinutes(summary.clockedInMinutes)}
        grow={r.heroStacked}
      />
    </View>
  );

  return (
    <View
      className="rounded-xl border border-border-strong bg-surface"
      style={{ padding: r.cardPadding, gap: r.gap + 4 }}
    >
      <View
        style={{
          flexDirection: r.heroStacked ? 'column' : 'row',
          alignItems: 'center',
          gap: r.heroStacked ? r.gap + 2 : r.gap + 6,
        }}
      >
        <ProgressRing progress={progress} size={r.ringSize} strokeWidth={r.ringStroke}>
          <View className="items-center" style={{ paddingHorizontal: r.ringStroke }}>
            <Text
              className="font-bold text-text"
              style={{ fontSize: ringFontSize, lineHeight: ringFontSize * 1.15 }}
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {formatMinutes(summary.remainingMinutes)}
            </Text>
            <Text
              className="text-micro font-semibold uppercase text-text-muted"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              left
            </Text>
          </View>
        </ProgressRing>

        {stats}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={summary.isClockedIn ? 'Clock out' : 'Clock in'}
        onPress={onClockIn}
        disabled={isClockingIn}
        className={`flex-row items-center justify-center rounded-lg active:opacity-85 ${
          summary.isClockedIn ? 'bg-surface-strong' : 'bg-primary'
        } ${isClockingIn ? 'opacity-50' : ''}`}
        // minHeight, not height: the label must be able to push it taller.
        style={{ minHeight: r.controlHeight, paddingHorizontal: r.gap, paddingVertical: 8, gap: 8 }}
      >
        <Text
          className={`text-button font-semibold ${
            summary.isClockedIn ? 'text-primary-strong' : 'text-primary-text'
          }`}
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {summary.isClockedIn
            ? r.widthClass === 'compact'
              ? 'Clocked in · Clock out'
              : 'Clocked in · Tap to clock out'
            : 'Clock in'}
        </Text>
      </Pressable>

      {!summary.isWorkingDay && (
        <Text className="text-caption text-text-muted">
          Not a working day on the department schedule.
        </Text>
      )}
    </View>
  );
}
