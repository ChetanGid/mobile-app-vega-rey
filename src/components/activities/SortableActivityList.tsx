/**
 * Drag-to-reorder activity list — the React Native replacement for the web
 * app's @dnd-kit list (@dnd-kit is DOM-only and cannot be used here).
 *
 * This component owns gestures and rendering ONLY. It reports the finished
 * order upward; persistence and optimistic cache updates live in
 * src/hooks/useReorderActivities.ts.
 *
 * Requires GestureHandlerRootView at the app root (see app/_layout.tsx).
 *
 * The list owns its horizontal gutter so the card does not have to guess it,
 * and reserves room at the bottom for the tab bar plus the system inset —
 * without that, the last row sits permanently under the tabs.
 */
import { Text, View } from 'react-native';
import DraggableFlatList, {
  ScaleDecorator,
  type RenderItemParams,
} from 'react-native-draggable-flatlist';
import { ActivityCard } from './ActivityCard';
import { useResponsive } from '@/theme/responsive';
import type { Activity } from '@/types';

type SortableActivityListProps = {
  activities: Activity[];
  /** Fired once, when the drag gesture ends, with the complete new order. */
  onReorder: (ordered: Activity[]) => void;
  onSelect?: (id: string) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
};

export function SortableActivityList({
  activities,
  onReorder,
  onSelect,
  onRefresh,
  refreshing = false,
}: SortableActivityListProps) {
  const r = useResponsive();

  const renderItem = ({ item, drag, isActive }: RenderItemParams<Activity>) => (
    <ScaleDecorator>
      <ActivityCard activity={item} onPress={onSelect} onDragStart={drag} isDragging={isActive} />
    </ScaleDecorator>
  );

  return (
    <DraggableFlatList
      data={activities}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      onDragEnd={({ data }) => onReorder(data)}
      // DraggableFlatList forwards this to an inner Animated.FlatList, which
      // does not accept className — so this one stays a style object.
      // No width cap here: a FlatList owns its content container and cannot
      // wrap the rows in one, so the rows simply run full width.
      contentContainerStyle={{
        paddingHorizontal: r.gutter,
        paddingTop: r.gap,
        paddingBottom: r.scrollBottom,
      }}
      onRefresh={onRefresh}
      refreshing={refreshing}
      ListEmptyComponent={
        <View className="items-center" style={{ padding: r.sectionGap }}>
          <Text className="text-body text-text-muted">No activities yet.</Text>
        </View>
      }
    />
  );
}
