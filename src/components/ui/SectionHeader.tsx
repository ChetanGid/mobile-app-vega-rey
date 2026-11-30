/** Section title with an optional right-hand action. */
import { Pressable, Text, View } from 'react-native';

export function SectionHeader({
  title,
  caption,
  actionLabel,
  onAction,
}: {
  title: string;
  caption?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="flex-row items-end justify-between" style={{ gap: 12 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text className="text-heading font-semibold text-text">{title}</Text>
        {Boolean(caption) && <Text className="text-caption text-text-muted">{caption}</Text>}
      </View>
      {Boolean(actionLabel) && (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          hitSlop={8}
          className="active:opacity-60"
        >
          <Text className="text-caption font-semibold text-primary">{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}
