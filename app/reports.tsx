/**
 * Reports, pushed from More › Reports.
 *
 * Reading order is one question per section: how much work, when it happened,
 * and what the rest of the time was. The period control sits at the top
 * because it changes all three.
 *
 * On the root stack so it gets a back button — see notifications.tsx.
 */
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { ScreenCenter, Segmented, SectionHeader, StackScreen } from '@/components/ui';
import { CategoryBreakdownChart, CategoryTable, WorkPerDayChart } from '@/components/reports';
import { RequireAuth } from '@/auth';
import { useReport } from '@/hooks';
import { formatMinutes } from '@/lib/format';
import { colors } from '@/theme';
import type { CategoryKey } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { ReportDay, ReportPeriod } from '@/types';

export default function ReportsScreen() {
  const r = useResponsive();
  const [period, setPeriod] = useState<ReportPeriod>('week');
  const [showTable, setShowTable] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | null>(null);

  const { data, isPending, isRefetching, refetch, error } = useReport(period);

  // The selected bar is held by INDEX, so switching period — which swaps a
  // 7-day series for a 30-day one — can leave it pointing past the end. The
  // index is reset when the series identity changes, using the render-time
  // adjustment pattern rather than an effect (see TaskProgressCard for why).
  const [selectedDay, setSelectedDay] = useState(0);
  const [seenDaily, setSeenDaily] = useState<ReportDay[] | null>(null);

  if (data && data.daily !== seenDaily) {
    setSeenDaily(data.daily);
    // Opens on the most recent day: the end of the series, not the start.
    setSelectedDay(Math.max(0, data.daily.length - 1));
  }

  const periodControl = (
    <Segmented
      label="Reporting period"
      value={period}
      onChange={setPeriod}
      options={[
        { value: 'week', label: 'Last 7 days' },
        { value: 'month', label: 'Last 30 days' },
      ]}
    />
  );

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
            {error?.message ?? 'Could not load your report.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const average =
    data.workedDayCount === 0 ? 0 : Math.round(data.workMinutes / data.workedDayCount);

  return (
    <RequireAuth>
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        {periodControl}

        <View style={{ gap: 2 }}>
          <Text className="text-micro font-semibold uppercase text-text-muted">
            Work logged · {data.rangeLabel}
          </Text>
          <Text
            className="text-display font-bold text-text"
            style={{ fontVariant: ['tabular-nums'] }}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {formatMinutes(data.workMinutes)}
          </Text>
          <Text className="text-caption text-text-muted">
            {data.workedDayCount === 0
              ? `Nothing logged in these ${data.dayCount} days`
              : `Across ${data.workedDayCount} working ${
                  data.workedDayCount === 1 ? 'day' : 'days'
                } · ${formatMinutes(average)} a day`}
          </Text>
        </View>

        <View style={{ gap: r.gap }}>
          <SectionHeader title="Work per day" caption="Tap a bar" />
          <WorkPerDayChart
            days={data.daily}
            selectedIndex={selectedDay}
            onSelect={setSelectedDay}
          />
        </View>

        <View style={{ gap: r.gap }}>
          <SectionHeader
            title="Where the time went"
            actionLabel={showTable ? 'Show chart' : 'Show as table'}
            onAction={() => setShowTable((open) => !open)}
          />

          {data.categories.length === 0 ? (
            <View
              className="items-center rounded-xl border border-border bg-background"
              style={{ padding: r.sectionGap, gap: 6 }}
            >
              <Text className="text-body font-semibold text-text">Nothing logged</Text>
              <Text className="text-caption text-text-muted" style={{ textAlign: 'center' }}>
                No time was recorded against any category in this period.
              </Text>
            </View>
          ) : showTable ? (
            <CategoryTable categories={data.categories} />
          ) : (
            <CategoryBreakdownChart
              categories={data.categories}
              accountedMinutes={data.accountedMinutes}
              selectedKey={selectedCategory}
              onSelect={setSelectedCategory}
            />
          )}
        </View>
      </StackScreen>
    </RequireAuth>
  );
}
