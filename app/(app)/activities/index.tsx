/**
 * Activities list route. Composition only: fetch hook + reorder hook +
 * SortableActivityList. No drag logic and no fetch logic in this file.
 */
import { useRouter } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { SortableActivityList } from '@/components/activities';
import { useActivities, useReorderActivities } from '@/hooks';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export default function ActivitiesScreen() {
  const router = useRouter();
  const r = useResponsive();
  const { data: activities, isPending, isRefetching, refetch, error } = useActivities();
  const { reorder } = useReorderActivities();

  if (isPending) {
    return (
      <View
        className="flex-1 items-center justify-center bg-canvas"
        style={{ padding: r.gutter, paddingBottom: r.tabBarHeight }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View
        className="flex-1 items-center justify-center bg-canvas"
        style={{ padding: r.gutter, paddingBottom: r.tabBarHeight }}
      >
        <Text className="text-center text-body text-danger">{error.message}</Text>
      </View>
    );
  }

  return (
    <SortableActivityList
      activities={activities ?? []}
      onReorder={reorder}
      onSelect={(id) => router.push({ pathname: '/(app)/activities/[id]', params: { id } })}
      onRefresh={() => void refetch()}
      refreshing={isRefetching}
    />
  );
}
