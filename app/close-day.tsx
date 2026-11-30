/**
 * "Close day" — presented as a modal from the Today screen's quick actions.
 *
 * On the root stack for the same reason as add-tracker: modal presentation is
 * a Stack option, and (app) is a Tabs navigator.
 *
 * The assignment is held here, not in the panel, because it is what the close
 * mutation sends. Nothing is persisted until the user confirms, so backing out
 * of the modal leaves the day untouched.
 */
import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Text } from 'react-native';
import { Button, ScreenCenter, StackScreen } from '@/components/ui';
import { CloseDayPanel } from '@/components/dashboard';
import { RequireAuth } from '@/auth';
import { useCloseDay, useDashboard } from '@/hooks';
import { formatDayHeading, formatMinutes } from '@/lib/format';
import { colors } from '@/theme';
import type { CategoryKey } from '@/theme';

const MINUTES_PER_DAY = 24 * 60;

export default function CloseDayScreen() {
  const { data, isPending, error } = useDashboard();
  const closeDay = useCloseDay();
  const [assigned, setAssigned] = useState<CategoryKey | null>(null);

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
            {error?.message ?? 'Could not load your day.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const { summary } = data;
  const gapMinutes = assigned ? 0 : Math.max(0, MINUTES_PER_DAY - summary.usedMinutes);

  return (
    <RequireAuth>
      <StackScreen>
        <CloseDayPanel
          dayHeading={formatDayHeading(summary.date)}
          categories={summary.categories}
          usedMinutes={summary.usedMinutes}
          assigned={assigned}
          onAssign={setAssigned}
          onClearAssignment={() => setAssigned(null)}
        />

        {/*
          Never disabled when there is a gap: someone who genuinely cannot
          account for the time still has to be able to close the day. The label
          states the consequence instead.
        */}
        <Button
          label={
            gapMinutes > 0
              ? `Close day with a ${formatMinutes(gapMinutes)} gap`
              : 'Close day'
          }
          onPress={() =>
            closeDay.mutate(
              { assignCategory: assigned ?? undefined },
              { onSuccess: () => router.back() },
            )
          }
          loading={closeDay.isPending}
          disabled={closeDay.isPending}
        />
        <Button label="Not yet" variant="secondary" onPress={() => router.back()} />
      </StackScreen>
    </RequireAuth>
  );
}
