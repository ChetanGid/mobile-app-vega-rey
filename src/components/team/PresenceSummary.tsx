/** The two counts at the top of Team Live: who is in, and who is timing. */
import { Text, View } from 'react-native';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { TeamMember } from '@/types';

export function PresenceSummary({
  members,
  departmentName,
}: {
  members: TeamMember[];
  departmentName: string;
}) {
  const r = useResponsive();
  const clockedIn = members.filter((member) => member.state !== 'off').length;
  const onTimer = members.filter((member) => member.state === 'timer').length;

  return (
    <View
      className="rounded-xl border border-border-strong bg-surface"
      style={{ padding: r.cardPadding, gap: 10 }}
    >
      <Text className="text-caption text-text-muted" numberOfLines={1}>
        {departmentName}
      </Text>
      <View className="flex-row items-end" style={{ gap: r.gap }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text className="text-micro font-semibold uppercase text-text-muted">
            Clocked in now
          </Text>
          <Text className="text-title font-bold text-text" maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {clockedIn} of {members.length}
          </Text>
        </View>
        <View style={{ gap: 2, alignItems: 'flex-end' }}>
          <Text className="text-micro font-semibold uppercase text-text-muted">On a timer</Text>
          <Text
            className="text-heading font-bold text-text"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {onTimer}
          </Text>
        </View>
      </View>
    </View>
  );
}
