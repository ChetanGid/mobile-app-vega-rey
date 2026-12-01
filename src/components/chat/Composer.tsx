/**
 * Chat composer: a round field and a send button.
 *
 * Send is disabled on whitespace-only input rather than hidden, so the control
 * does not move around as you type. The field uses `onSubmitEditing` so the
 * keyboard's return key sends — there is no global key handler.
 */
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export function Composer({
  value,
  onChangeText,
  onSend,
  placeholder,
  disabled = false,
}: {
  value: string;
  onChangeText: (next: string) => void;
  onSend: () => void;
  placeholder: string;
  disabled?: boolean;
}) {
  const r = useResponsive();
  const canSend = value.trim().length > 0 && !disabled;

  // The bottom safe-area inset clears the home indicator / gesture bar. While
  // the keyboard is up it covers that area anyway, and the screen has already
  // padded itself by the full keyboard height — keeping the inset as well
  // would leave a band of empty canvas between this and the keys.
  const [keyboardUp, setKeyboardUp] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setKeyboardUp(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setKeyboardUp(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return (
    <View
      className="flex-row border-t border-border bg-background"
      style={{
        alignItems: 'flex-end',
        gap: 8,
        paddingHorizontal: 12,
        paddingTop: 10,
        paddingBottom: keyboardUp ? 10 : Math.max(12, r.insetBottom),
      }}
    >
      <TextInput
        accessibilityLabel="Message"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        editable={!disabled}
        multiline
        returnKeyType="send"
        blurOnSubmit={false}
        onSubmitEditing={() => {
          if (canSend) onSend();
        }}
        className="rounded-full border border-border-strong bg-background text-body text-text"
        style={{ flex: 1, minHeight: 44, maxHeight: 120, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 11 }}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send message"
        accessibilityState={{ disabled: !canSend }}
        onPress={onSend}
        disabled={!canSend}
        hitSlop={6}
        className={`items-center justify-center rounded-full active:opacity-80 ${
          canSend ? 'bg-primary' : 'bg-surface-strong'
        }`}
        style={{ width: 44, height: 44 }}
      >
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path
            d="M4 12h15m0 0l-6-6m6 6l-6 6"
            stroke={canSend ? colors.primaryText : colors.primaryStrong}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </Pressable>
    </View>
  );
}
