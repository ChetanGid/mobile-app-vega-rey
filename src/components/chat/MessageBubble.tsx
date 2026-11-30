/**
 * One chat bubble.
 *
 * The timestamp sits OUTSIDE the bubble, on the page background. Inside an
 * amber bubble, white-at-80% on #B45309 measures about 4:1 — under the 4.5:1
 * needed for 11px text — and darkening the bubble enough to fix it would lose
 * the accent. Muted grey on the canvas clears it comfortably.
 *
 * `showAuthor` is false for the second and later message in a run from the
 * same person, so a burst of three reads as one block.
 */
import { Text, View } from 'react-native';
import { formatTime } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { ChatMessage } from '@/types';

const MAX_BUBBLE_WIDTH = 258;
const AVATAR = 28;

export function MessageBubble({
  message,
  showAuthor,
}: {
  message: ChatMessage;
  showAuthor: boolean;
}) {
  const r = useResponsive();
  const mine = message.isMine;

  return (
    <View
      className="flex-row"
      style={{
        gap: 8,
        alignItems: 'flex-end',
        justifyContent: mine ? 'flex-end' : 'flex-start',
      }}
    >
      {!mine &&
        (showAuthor ? (
          <View
            className="items-center justify-center rounded-full bg-surface-strong"
            style={{ width: AVATAR, height: AVATAR }}
          >
            <Text className="text-micro font-bold text-primary-strong" maxFontSizeMultiplier={1}>
              {message.authorName.charAt(0).toUpperCase()}
            </Text>
          </View>
        ) : (
          // Keeps the run aligned under the first bubble's avatar.
          <View style={{ width: AVATAR }} />
        ))}

      <View
        style={{
          maxWidth: Math.min(MAX_BUBBLE_WIDTH, r.contentWidth - AVATAR - 40),
          gap: 4,
          alignItems: mine ? 'flex-end' : 'flex-start',
        }}
      >
        <View
          className={mine ? '' : 'border border-border bg-background'}
          style={{
            backgroundColor: mine ? colors.primaryStrong : undefined,
            paddingHorizontal: 14,
            paddingVertical: 10,
            // Squared-off corner on the sender's side, the usual thread cue.
            borderTopLeftRadius: 18,
            borderTopRightRadius: 18,
            borderBottomLeftRadius: mine ? 18 : 4,
            borderBottomRightRadius: mine ? 4 : 18,
          }}
        >
          <Text
            className={`text-body ${mine ? 'text-primary-text' : 'text-text'}`}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {message.text}
          </Text>
        </View>

        <Text className="text-micro text-text-muted" maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {mine ? formatTime(message.sentAt) : `${message.authorName} · ${formatTime(message.sentAt)}`}
        </Text>
      </View>
    </View>
  );
}
