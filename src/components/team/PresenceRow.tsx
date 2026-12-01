/**
 * One person on Team Live: avatar, status, a live clock, and their detail on tap.
 *
 * The clock ticks through useElapsedSeconds rather than a local interval, so
 * it is anchored to wall-clock time — a phone that suspends timers while
 * backgrounded resumes at the right number instead of however many ticks it
 * managed to fire. One hook per row rather than one interval for the whole
 * list, because each row's baseline changes independently when presence
 * refetches.
 *
 * Status is never colour alone: the dot is paired with its word ("On a timer",
 * "Clocked in", "Off"), which is also what the row announces.
 */
import { Pressable, Text, View } from 'react-native';
import { useElapsedSeconds } from '@/hooks/useElapsedSeconds';
import { formatClock, formatMinutes } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { PresenceState, TeamMember } from '@/types';

const STATUS: Record<PresenceState, { label: string; dot: string; text: string }> = {
  timer: { label: 'On a timer', dot: colors.success, text: colors.success },
  clocked: { label: 'Clocked in', dot: colors.primary, text: colors.primaryStrong },
  off: { label: 'Off', dot: colors.textSubtle, text: colors.textMuted },
};

const LABEL_WIDTH = 96;

function initialsOf(name: string): string {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function DetailLine({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <View className="flex-row items-baseline" style={{ gap: 10 }}>
      <Text
        className="text-caption text-text-muted"
        style={{ width: LABEL_WIDTH }}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {label}
      </Text>
      <Text
        className={`text-body ${muted ? 'text-text-muted' : 'text-text'}`}
        style={{ flex: 1 }}
        numberOfLines={2}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {value}
      </Text>
    </View>
  );
}

export function PresenceRow({
  member,
  open,
  onToggle,
}: {
  member: TeamMember;
  open: boolean;
  onToggle: () => void;
}) {
  const r = useResponsive();
  const running = member.state !== 'off';
  const seconds = useElapsedSeconds(member.loggedSeconds, running);
  const status = STATUS[member.state];
  const avatar = Math.max(44, r.controlHeight);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`${member.name}, ${status.label}${
        running ? `, ${formatMinutes(Math.floor(seconds / 60))} logged` : ''
      }`}
      onPress={onToggle}
      className={`rounded-xl border active:opacity-80 ${
        open ? 'border-border-strong bg-surface' : 'border-border bg-background'
      }`}
      style={{ padding: r.cardPadding - 2, gap: 12 }}
    >
      <View className="flex-row items-center" style={{ gap: 12 }}>
        <View style={{ width: avatar, height: avatar }}>
          <View
            className={`items-center justify-center rounded-full ${
              running ? 'bg-primary-soft' : 'bg-surface-strong'
            }`}
            style={{ width: avatar, height: avatar }}
          >
            <Text
              className={`text-body font-bold ${
                running ? 'text-primary-strong' : 'text-text-muted'
              }`}
              maxFontSizeMultiplier={1.1}
            >
              {initialsOf(member.name)}
            </Text>
          </View>
          {/* Decorative: the status word beside it carries the same meaning. */}
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="border-2 border-background"
            style={{
              position: 'absolute',
              right: -1,
              bottom: -1,
              width: 14,
              height: 14,
              borderRadius: 7,
              backgroundColor: status.dot,
            }}
          />
        </View>

        <View style={{ flex: 1, gap: 2 }}>
          <Text
            className="text-body font-semibold text-text"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {member.isYou ? `${member.name} · you` : member.name}
          </Text>
          <Text
            className="text-caption text-text-muted"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {member.role}
          </Text>
        </View>

        <View style={{ gap: 2, alignItems: 'flex-end' }}>
          <Text
            className="text-micro font-semibold uppercase"
            style={{ color: status.text }}
            maxFontSizeMultiplier={1.1}
          >
            {status.label}
          </Text>
          <Text
            className={`text-body font-bold ${running ? 'text-text' : 'text-text-muted'}`}
            style={{ fontVariant: ['tabular-nums'] }}
            maxFontSizeMultiplier={1.1}
          >
            {running ? formatClock(seconds) : '—'}
          </Text>
        </View>
      </View>

      {open && (
        <View className="border-t border-border" style={{ gap: 10, paddingTop: 12 }}>
          <DetailLine
            label="Working on"
            value={member.taskTitle ?? 'No timer running'}
            muted={!member.taskTitle}
          />
          <DetailLine
            label="Logged today"
            value={running ? formatMinutes(Math.floor(seconds / 60)) : '0m'}
          />
          <DetailLine label="Scheduled" value={member.scheduled} />
        </View>
      )}
    </Pressable>
  );
}
