/**
 * One row of the chat inbox.
 *
 * Unread is carried by three cues at once — a tinted card, a bolder name and a
 * count pill — plus the accessibility label, so it never depends on the pill
 * being noticed. Department and person threads differ in avatar tint AND in
 * the label, never tint alone.
 */
import { Pressable, Text, View } from 'react-native';
import { formatRelative } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { ChatThreadSummary } from '@/types';

export function ThreadRow({
  thread,
  onPress,
}: {
  thread: ChatThreadSummary;
  onPress: () => void;
}) {
  const r = useResponsive();
  const unread = thread.unreadCount > 0;
  const isPerson = thread.kind === 'person';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${thread.name}, ${isPerson ? 'direct message' : 'department'}${
        unread ? `, ${thread.unreadCount} unread` : ''
      }. ${thread.preview}`}
      onPress={onPress}
      className={`flex-row items-center rounded-xl border active:opacity-70 ${
        unread ? 'border-border-strong bg-surface' : 'border-border bg-background'
      }`}
      style={{ gap: 12, padding: r.cardPadding }}
    >
      <View
        className={`items-center justify-center rounded-full ${
          isPerson ? 'bg-info-soft' : 'bg-primary-soft'
        }`}
        style={{ width: 44, height: 44 }}
      >
        <Text
          className={`text-button font-bold ${isPerson ? 'text-info' : 'text-primary-strong'}`}
          maxFontSizeMultiplier={1.1}
        >
          {thread.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={{ flex: 1, gap: 3 }}>
        <View className="flex-row items-baseline" style={{ gap: 8 }}>
          <Text
            className={`text-body text-text ${unread ? 'font-bold' : 'font-semibold'}`}
            style={{ flex: 1 }}
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {thread.name}
          </Text>
          <Text className="text-micro text-text-muted">
            {formatRelative(thread.lastMessageAt)}
          </Text>
        </View>

        <View className="flex-row items-center" style={{ gap: 8 }}>
          <Text
            className={`text-caption ${unread ? 'text-text' : 'text-text-muted'}`}
            style={{ flex: 1 }}
            numberOfLines={1}
          >
            {thread.preview}
          </Text>
          {unread && (
            <View
              className="items-center justify-center rounded-full bg-primary-strong"
              style={{ minWidth: 20, height: 20, paddingHorizontal: 6 }}
            >
              <Text className="text-micro font-bold text-primary-text" maxFontSizeMultiplier={1}>
                {thread.unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
