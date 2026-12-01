/**
 * Team Live, pushed from More › Team Live.
 *
 * Presence for your own department: who is in, who is timing, and what they
 * are timing. The counts and the filter scroll with the list rather than being
 * pinned — with a department of this size there is nothing to scroll past. If
 * a department ever runs to dozens of people this becomes a FlatList with a
 * sticky header, which is also the point at which rendering every row at once
 * stops being free.
 *
 * On the root stack so it gets a back button — see notifications.tsx.
 */
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Chip, ScreenCenter, StackScreen } from '@/components/ui';
import { PresenceRow, PresenceSummary } from '@/components/team';
import { RequireAuth } from '@/auth';
import { useTeamPresence } from '@/hooks';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

type PresenceFilter = 'all' | 'in' | 'off';

const FILTERS: { key: PresenceFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'in', label: 'Clocked in' },
  { key: 'off', label: 'Off' },
];

export default function TeamLiveScreen() {
  const r = useResponsive();
  const [filter, setFilter] = useState<PresenceFilter>('all');
  // Only one row is open at a time: two expanded cards push the rest of the
  // list off a phone screen.
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isPending, isRefetching, refetch, error } = useTeamPresence();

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
            {error?.message ?? 'Could not load your team.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const visible = data.members.filter((member) => {
    if (filter === 'all') return true;
    if (filter === 'in') return member.state !== 'off';
    return member.state === 'off';
  });

  return (
    <RequireAuth>
      <StackScreen
        gap={r.gap}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
      >
        <PresenceSummary members={data.members} departmentName={data.departmentName} />

        <View className="flex-row" style={{ gap: 8 }}>
          {FILTERS.map((option) => (
            <Chip
              key={option.key}
              label={option.label}
              selected={filter === option.key}
              onPress={() => setFilter(option.key)}
            />
          ))}
        </View>

        {visible.length === 0 ? (
          <View
            className="items-center rounded-xl border border-border bg-background"
            style={{ padding: r.sectionGap, gap: 6 }}
          >
            <Text className="text-body font-semibold text-text">Nobody here</Text>
            <Text className="text-caption text-text-muted" style={{ textAlign: 'center' }}>
              No one in this department matches that filter right now.
            </Text>
          </View>
        ) : (
          visible.map((member) => (
            <PresenceRow
              key={member.id}
              member={member}
              open={openId === member.id}
              onToggle={() => setOpenId((current) => (current === member.id ? null : member.id))}
            />
          ))
        )}

        <Text className="text-micro text-text-muted" style={{ textAlign: 'center' }}>
          Clocks run live. Who is in refreshes every minute, and on pull-to-refresh.
        </Text>
      </StackScreen>
    </RequireAuth>
  );
}
