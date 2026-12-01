/**
 * Organisation, pushed from More › Organisation. The root level: industries.
 *
 * ---------------------------------------------------------------------------
 * WHY A ROUTE PER LEVEL
 * ---------------------------------------------------------------------------
 * The obvious build is one screen holding a `path: string[]` in state, with an
 * "up" button. That breaks both platforms' back gesture: iOS has no hardware
 * back, so its header arrow would drop you out of a four-level drill-down in
 * one tap, and on Android the system back would do the same unless the screen
 * intercepted BackHandler itself.
 *
 * So each level is a real route and drilling in is a `push`. The navigator
 * then owns the history, and the back button, the back gesture and the
 * breadcrumbs all mean the same thing for free. `[id]` renders every level
 * below this one, because ids are unique across the whole tree.
 */
import { ActivityIndicator, Text } from 'react-native';
import { ScreenCenter, StackScreen } from '@/components/ui';
import { OrgLevel } from '@/components/organisation';
import { RequireAuth } from '@/auth';
import { useOrganisation } from '@/hooks';
import { colors } from '@/theme';

export default function OrganisationScreen() {
  const { data, isPending, isRefetching, refetch, error } = useOrganisation();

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
            {error?.message ?? 'Could not load the organisation.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <OrgLevel location={{ node: data, trail: [data] }} />
      </StackScreen>
    </RequireAuth>
  );
}
