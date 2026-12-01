/**
 * Month grid of day cells, each showing how much of its 24h was accounted for.
 *
 * Monday-first, because the schedule and the department's working days are
 * both read Mon→Sun. Leading blanks pad the first row rather than shifting the
 * weekday headings, so a date always sits under its own column.
 *
 * The fill bar is the only per-day graphic: a ring or a donut per cell at this
 * size collapses into a dot. Completion is ALSO signalled by the bar reaching
 * full width, not by its colour alone.
 */
import { Pressable, Text, View } from 'react-native';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { DayRollup } from '@/types';

const MINUTES_PER_DAY = 24 * 60;
const WEEKDAY_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function MonthGrid({
  rollups,
  selectedDate,
  onSelect,
}: {
  rollups: DayRollup[];
  /** ISO date of the selected cell, or null. */
  selectedDate: string | null;
  onSelect: (isoDate: string) => void;
}) {
  const r = useResponsive();
  const today = new Date();

  // Monday-first offset for the first of the month.
  const first = rollups.length > 0 ? new Date(rollups[0]!.date) : today;
  const leadingBlanks = (first.getDay() + 6) % 7;

  const cellWidth = Math.floor((r.contentWidth - 6 * 4) / 7);

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {WEEKDAY_INITIALS.map((initial, index) => (
          <Text
            key={`${initial}-${index}`}
            className="text-micro font-semibold uppercase text-text-muted"
            style={{ width: cellWidth, textAlign: 'center' }}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {initial}
          </Text>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        {Array.from({ length: leadingBlanks }).map((_, index) => (
          <View key={`blank-${index}`} style={{ width: cellWidth, height: cellWidth }} />
        ))}

        {rollups.map((rollup) => {
          const date = new Date(rollup.date);
          const isToday = sameDay(date, today);
          const isSelected = selectedDate !== null && sameDay(date, new Date(selectedDate));
          const ratio = Math.min(1, rollup.loggedMinutes / MINUTES_PER_DAY);
          const isComplete = rollup.loggedMinutes >= MINUTES_PER_DAY;

          return (
            <Pressable
              key={rollup.date}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${date.getDate()}, ${
                rollup.isWorkingDay ? 'working day' : 'rest day'
              }, ${Math.round(ratio * 100)} percent logged`}
              onPress={() => onSelect(rollup.date)}
              className={`items-center justify-center rounded-md border active:opacity-70 ${
                isSelected ? 'border-primary bg-primary-soft' : 'border-border bg-background'
              }`}
              style={{ width: cellWidth, height: cellWidth, gap: 4 }}
            >
              <Text
                className={`text-caption ${
                  rollup.isWorkingDay ? 'text-text' : 'text-text-muted'
                } ${isToday ? 'font-bold' : ''}`}
                maxFontSizeMultiplier={1.1}
              >
                {date.getDate()}
              </Text>
              <View
                className="overflow-hidden rounded-full bg-surface-strong"
                style={{ width: 18, height: 3 }}
              >
                <View
                  style={{
                    width: `${ratio * 100}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundColor: isComplete ? colors.success : colors.primary,
                  }}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
