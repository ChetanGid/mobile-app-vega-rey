/**
 * Work logged per day, as a column chart.
 *
 * ---------------------------------------------------------------------------
 * COLOUR
 * ---------------------------------------------------------------------------
 * One series, one hue. The eight category colours in src/theme/colors.ts are
 * deliberately NOT used here; running them through a palette validator as a
 * categorical set fails three ways — "Other" (#78716C) reads as grey rather
 * than a hue, Entertainment and Sleep are only ~2 apart in OKLab for
 * deuteranopes, and Base vs Other are under the separation floor even for
 * normal vision. Colouring the bars would also encode nothing: position
 * already carries the day and height already carries the amount.
 *
 * So colour here means ONE thing — which bar is selected.
 *
 * ---------------------------------------------------------------------------
 * WIDTH
 * ---------------------------------------------------------------------------
 * Thirty bars across a 390dp phone is 11dp each: unreadable labels and a tap
 * target a third of the minimum. Past a slot width the chart scrolls sideways
 * instead of compressing, so bars stay touchable at any period length.
 */
import { Pressable, ScrollView, Text, View } from 'react-native';
import { formatMinutes } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { ReportDay } from '@/types';

const PLOT_HEIGHT = 140;
/** Below this a bar is neither labellable nor comfortably tappable. */
const MIN_SLOT = 26;
const BAR_GAP = 6;

export function WorkPerDayChart({
  days,
  selectedIndex,
  onSelect,
}: {
  days: ReportDay[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const r = useResponsive();

  const available = r.contentWidth - r.cardPadding * 2;
  const fitted = days.length === 0 ? available : Math.floor(available / days.length);
  const slot = Math.max(MIN_SLOT, fitted);
  const scrolls = slot * days.length > available;

  const maxMinutes = days.reduce((max, day) => Math.max(max, day.workMinutes), 0);
  const selected = days[selectedIndex];

  // A label under every one of thirty bars is a grey smear. Past ten days only
  // every fifth is labelled, plus the last, so the axis still has anchors.
  const labelEvery = days.length > 10 ? 5 : 1;

  const bars = (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 0 }}>
      {days.map((day, index) => {
        const isSelected = index === selectedIndex;
        const height =
          maxMinutes === 0 ? 0 : Math.round((day.workMinutes / maxMinutes) * PLOT_HEIGHT);
        const showLabel =
          labelEvery === 1 || index % labelEvery === 0 || index === days.length - 1;

        return (
          <Pressable
            key={day.date}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${day.longLabel}, ${formatMinutes(day.workMinutes)} of work`}
            onPress={() => onSelect(index)}
            // Vertical hitSlop only: horizontal slop would overlap the
            // neighbouring bar and steal its taps.
            hitSlop={{ top: 8, bottom: 8 }}
            style={{ width: slot, alignItems: 'stretch', gap: 6 }}
          >
            <View style={{ height: PLOT_HEIGHT, justifyContent: 'flex-end' }}>
              <View
                style={{
                  height: Math.max(2, height),
                  marginHorizontal: BAR_GAP / 2,
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                  backgroundColor: isSelected ? colors.primaryStrong : colors.surfaceStrong,
                }}
              />
            </View>
            <Text
              className={`text-micro ${
                isSelected ? 'font-bold text-text' : 'font-semibold text-text-muted'
              }`}
              style={{ textAlign: 'center' }}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
            >
              {showLabel ? day.label : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View
      className="rounded-xl border border-border bg-background"
      style={{ padding: r.cardPadding, gap: 12 }}
    >
      {scrolls ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          // Opens on the most recent day, which is the end of the series.
          contentOffset={{ x: Math.max(0, slot * days.length - available), y: 0 }}
        >
          {bars}
        </ScrollView>
      ) : (
        bars
      )}

      <View className="bg-border" style={{ height: 1 }} />

      <View className="flex-row items-baseline" style={{ gap: 8 }}>
        <Text
          className="text-caption text-text-muted"
          style={{ flex: 1 }}
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {selected ? selected.longLabel : 'No days in this range'}
        </Text>
        <Text
          className="text-heading font-bold text-text"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {formatMinutes(selected?.workMinutes ?? 0)}
        </Text>
      </View>
    </View>
  );
}
