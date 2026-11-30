/**
 * One notification. Unread state is carried by three cues together — a tinted
 * card, a stronger border and a dot — plus the accessibility label, because a
 * single amber dot is easy to miss and invisible to a screen reader.
 */
import { Pressable, Text, View } from 'react-native';
import { NotificationIcon } from './NotificationIcon';
import { formatRelative } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { AppNotification } from '@/types';

export function NotificationRow({
  notification,
  onPress,
}: {
  notification: AppNotification;
  onPress: () => void;
}) {
  const r = useResponsive();
  const unread = !notification.read;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${unread ? 'Unread. ' : ''}${notification.title}. ${
        notification.body
      }. ${formatRelative(notification.createdAt)}`}
      onPress={onPress}
      className={`flex-row rounded-xl border active:opacity-70 ${
        unread ? 'border-border-strong bg-surface' : 'border-border bg-background'
      }`}
      style={{ padding: r.cardPadding, gap: 12, alignItems: 'flex-start' }}
    >
      <NotificationIcon kind={notification.kind} />

      <View style={{ flex: 1, gap: 3 }}>
        <Text
          className={`text-body text-text ${unread ? 'font-semibold' : ''}`}
          numberOfLines={2}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {notification.title}
        </Text>
        <Text className="text-caption text-text-muted" numberOfLines={2}>
          {notification.body}
        </Text>
        <Text className="text-micro font-semibold uppercase text-text-muted">
          {formatRelative(notification.createdAt)}
        </Text>
      </View>

      {unread && (
        <View
          // Decorative: "Unread" is already in the label above.
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="rounded-full bg-primary"
          style={{ width: 8, height: 8, marginTop: 7 }}
        />
      )}
    </Pressable>
  );
}
