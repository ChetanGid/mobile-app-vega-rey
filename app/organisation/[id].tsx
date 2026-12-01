/**
 * Any level of the organisation below the root: a minister, a company, a
 * department, or a person.
 *
 * One dynamic route covers all of them because node ids are unique across the
 * whole tree — see the note in ./index.tsx for why each level is its own route
 * rather than one screen holding a path in state.
 *
 * The tree arrives from a single cached query shared with every other level,
 * so pushing a level deep is a cache hit and shows no spinner after the first
 * load.
 */
import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Text } from 'react-native';
import { ScreenCenter, StackScreen } from '@/components/ui';
import { OrgLevel } from '@/components/organisation';
import { RequireAuth } from '@/auth';
import { useOrganisation } from '@/hooks';
import { findOrgNode } from '@/lib/organisation';
import { colors } from '@/theme';

export default function OrganisationNodeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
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

  const location = findOrgNode(data, id);

  // A stale deep link, or a node that has since been removed. Reported rather
  // than crashed on, because this route is reachable from outside the app.
  if (!location) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            Nothing in the organisation with id “{id}”.
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      {/* Sets this screen's header title, which is also what the PREVIOUS
          screen's back button reads on iOS — without it every level in the
          drill-down would be titled "Organisation". */}
      <Stack.Screen options={{ title: location.node.name }} />
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <OrgLevel location={location} />
      </StackScreen>
    </RequireAuth>
  );
}
