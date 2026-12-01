/**
 * Activity history, pushed from More › Activity history.
 *
 * This is the screen the "Yesterday closed with a 2h gap — assign it from
 * Activity history" notification has been pointing at. Attributing a gap is
 * therefore the screen's main action, not a detail.
 */
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Chip, ScreenCenter, StackScreen } from '@/components/ui';
import { HistoryDayCard } from '@/components/history';
import { RequireAuth } from '@/auth';
import { useAssignGap, useHistory } from '@/hooks';
import { CATEGORIES } from '@/lib/categories';
import { formatDayHeading } from '@/lib/format';
import { colors } from '@/theme';
import type { CategoryKey } from '@/theme';
import { useResponsive } from '@/theme/responsive';

/** Today / Yesterday / the date, so the top of the list reads naturally. */
function headingFor(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const same = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (same(date, today)) return `Today · ${formatDayHeading(iso)}`;
  if (same(date, yesterday)) return `Yesterday · ${formatDayHeading(iso)}`;
  return formatDayHeading(iso);
}

export default function HistoryScreen() {
  const r = useResponsive();
  const [filter, setFilter] = useState<CategoryKey | null>(null);
  const { data, isPending, isRefetching, refetch, error } = useHistory();
  const assignGap = useAssignGap();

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
            {error?.message ?? 'Could not load your history.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  // Only categories that actually appear are offered: a filter that can only
  // ever return nothing is noise.
  const present = new Set<CategoryKey>();
  data.forEach((day) => day.entries.forEach((entry) => present.add(entry.categoryKey)));
  const available = CATEGORIES.filter((category) => present.has(category.key));

  return (
    <RequireAuth>
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="All" selected={filter === null} onPress={() => setFilter(null)} />
          {available.map((category) => (
            <Chip
              key={category.key}
              label={category.label}
              dotColor={category.color}
              selected={filter === category.key}
              onPress={() => setFilter(filter === category.key ? null : category.key)}
            />
          ))}
        </View>

        {data.length === 0 ? (
          <Text className="text-body text-text-muted">Nothing logged yet.</Text>
        ) : (
          <View style={{ gap: r.sectionGap }}>
            {data.map((day) => (
              <HistoryDayCard
                key={day.date}
                day={day}
                heading={headingFor(day.date)}
                categoryFilter={filter}
                isAssigning={assignGap.isPending}
                onAssignGap={(categoryKey) =>
                  assignGap.mutate({ date: day.date, categoryKey })
                }
              />
            ))}
          </View>
        )}
      </StackScreen>
    </RequireAuth>
  );
}
