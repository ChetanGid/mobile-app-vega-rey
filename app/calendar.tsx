/**
 * Calendar, pushed from More › Calendar.
 *
 * Month state lives here as a year/month pair rather than a Date, because the
 * query key has to be a stable primitive — a Date object makes a new key on
 * every render and refetches forever.
 */
import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Button, ScreenCenter, StackScreen } from '@/components/ui';
import { MonthGrid } from '@/components/calendar';
import { RequireAuth } from '@/auth';
import { useMonthRollups } from '@/hooks';
import { formatDayHeading, formatMinutes } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

const MINUTES_PER_DAY = 24 * 60;

function MonthNav({
  label,
  onPrevious,
  onNext,
}: {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const arrow = (direction: 'previous' | 'next') => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === 'previous' ? 'Previous month' : 'Next month'}
      onPress={direction === 'previous' ? onPrevious : onNext}
      hitSlop={8}
      className="items-center justify-center rounded-full border border-border bg-background active:opacity-70"
      style={{ width: 40, height: 40 }}
    >
      <Text className="text-heading text-text" maxFontSizeMultiplier={1}>
        {direction === 'previous' ? '‹' : '›'}
      </Text>
    </Pressable>
  );

  return (
    <View className="flex-row items-center" style={{ gap: 8 }}>
      {arrow('previous')}
      <Text
        className="text-heading font-semibold text-text"
        style={{ flex: 1, textAlign: 'center' }}
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {label}
      </Text>
      {arrow('next')}
    </View>
  );
}

export default function CalendarScreen() {
  const r = useResponsive();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<string | null>(null);

  const { data, isPending, isRefetching, refetch, error } = useMonthRollups(year, month);

  const step = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
    // The selection belongs to the month that was showing.
    setSelected(null);
  };

  const monthLabel = new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month, 1));

  if (isPending) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <ActivityIndicator size="large" color={colors.primary} />
        </ScreenCenter>
      </RequireAuth>
    );
  }

  if (error || !data) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            {error?.message ?? 'Could not load the calendar.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const selectedRollup = selected
    ? data.find((rollup) => rollup.date === selected)
    : undefined;
  const gap = selectedRollup
    ? selectedRollup.isWorkingDay
      ? Math.max(0, MINUTES_PER_DAY - selectedRollup.loggedMinutes)
      : 0
    : 0;

  return (
    <RequireAuth>
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <MonthNav label={monthLabel} onPrevious={() => step(-1)} onNext={() => step(1)} />

        <MonthGrid rollups={data} selectedDate={selected} onSelect={setSelected} />

        {selectedRollup ? (
          <View
            className="rounded-xl border border-border-strong bg-surface"
            style={{ padding: r.cardPadding, gap: r.gap }}
          >
            <Text
              className="text-body font-semibold text-text"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {formatDayHeading(selectedRollup.date)}
            </Text>
            <Text className="text-caption text-text-muted">
              {selectedRollup.isWorkingDay
                ? 'Working day on the department schedule'
                : 'Not a working day — no gap is recorded'}
            </Text>

            <View className="flex-row" style={{ gap: 24 }}>
              <View style={{ gap: 2 }}>
                <Text className="text-micro font-semibold uppercase text-text-muted">
                  Accounted
                </Text>
                <Text className="text-heading font-bold text-text">
                  {formatMinutes(selectedRollup.loggedMinutes)}
                </Text>
              </View>
              <View style={{ gap: 2 }}>
                <Text className="text-micro font-semibold uppercase text-text-muted">Gap</Text>
                <Text
                  className={`text-heading font-bold ${
                    gap === 0 ? 'text-success' : 'text-primary-strong'
                  }`}
                >
                  {formatMinutes(gap)}
                </Text>
              </View>
            </View>

            <Button
              label="Open in history"
              variant="secondary"
              onPress={() => router.push('/history')}
            />
          </View>
        ) : (
          <Text className="text-caption text-text-muted">
            Tap a day to see what was logged against it.
          </Text>
        )}
      </StackScreen>
    </RequireAuth>
  );
}
