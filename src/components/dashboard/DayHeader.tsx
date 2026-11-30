/**
 * Greeting + date + notification affordance, pinned above the scroll area.
 *
 * The greeting line previously had `numberOfLines={1}` at 22px. A long name on
 * a 360dp screen was simply truncated; it now shrinks to fit instead.
 */
import { Pressable, Text, View } from 'react-native';
import { formatDayHeading } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

export function DayHeader({
  greeting,
  userName,
  date,
  openTaskCount,
  notificationCount = 0,
  onNotifications,
}: {
  greeting: string;
  userName: string;
  date: string;
  openTaskCount: number;
  notificationCount?: number;
  onNotifications?: () => void;
}) {
  const r = useResponsive();
  const bell = Math.max(40, Math.min(48, r.controlHeight));

  return (
    <View className="flex-row items-center" style={{ gap: r.gap }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          className="text-caption text-text-muted"
          numberOfLines={1}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {formatDayHeading(date)}
        </Text>
        <Text
          className="text-title font-bold text-text"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {greeting}, {userName}
        </Text>
        <Text
          className="text-caption text-text-muted"
          numberOfLines={2}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {openTaskCount === 0
            ? 'Nothing open. Enjoy the day.'
            : `You have ${openTaskCount} open task${openTaskCount === 1 ? '' : 's'}.`}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          notificationCount > 0 ? `${notificationCount} notifications` : 'Notifications'
        }
        onPress={onNotifications}
        hitSlop={8}
        className="items-center justify-center rounded-full border border-border bg-background active:opacity-70"
        style={{ width: bell, height: bell }}
      >
        <Text className="text-body" maxFontSizeMultiplier={1}>
          🔔
        </Text>
        {notificationCount > 0 && (
          <View
            className="absolute items-center justify-center rounded-full bg-danger"
            style={{ minWidth: 18, height: 18, top: -2, right: -2, paddingHorizontal: 4 }}
          >
            <Text
              className="text-micro font-bold text-primary-text"
              maxFontSizeMultiplier={1}
            >
              {notificationCount}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}
