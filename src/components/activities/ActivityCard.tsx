/**
 * One activity row. Presentational: it renders what it is given and reports
 * taps / long-presses upward. `onDragStart` is wired to the drag handle when
 * rendered inside SortableActivityList.
 */
import { Pressable, Text, View } from 'react-native';
import { Card } from '@/components/ui';
import { formatRelative } from '@/lib/format';
import type { Activity } from '@/types';

type ActivityCardProps = {
  activity: Activity;
  onPress?: (id: string) => void;
  /** Long-press handler supplied by the sortable list to begin a drag. */
  onDragStart?: () => void;
  isDragging?: boolean;
};

const STATUS_LABEL: Record<Activity['status'], string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

export function ActivityCard({
  activity,
  onPress,
  onDragStart,
  isDragging = false,
}: ActivityCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${activity.title}, ${STATUS_LABEL[activity.status]}`}
      onPress={() => onPress?.(activity.id)}
      onLongPress={onDragStart}
      delayLongPress={200}
    >
      {/* No horizontal margin: the list owns the gutter, so the card does
          not have to guess it. */}
      <Card className={`mb-md ${isDragging ? 'border-primary' : ''}`}>
        <View className="flex-row items-center gap-sm">
          <Text className="flex-1 text-heading font-semibold text-text" numberOfLines={1}>
            {activity.title}
          </Text>
          <View className="rounded-full bg-surface px-sm py-0.5">
            <Text className="text-caption text-text-muted">{STATUS_LABEL[activity.status]}</Text>
          </View>
        </View>
        {Boolean(activity.description) && (
          <Text className="text-body text-text-muted" numberOfLines={2}>
            {activity.description}
          </Text>
        )}
        <Text className="text-caption text-text-muted">
          Updated {formatRelative(activity.updatedAt)}
        </Text>
      </Card>
    </Pressable>
  );
}
