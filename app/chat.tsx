/**
 * Department chat thread, pushed from the Chat inbox.
 *
 * ---------------------------------------------------------------------------
 * KEYBOARD: padded by hand, NOT by KeyboardAvoidingView
 * ---------------------------------------------------------------------------
 * Two attempts failed on a real Android device before this one:
 *
 *  1. `behavior={Platform.OS === 'ios' ? 'padding' : undefined}` — the old RN
 *     idiom. Android got `undefined`, and Expo's guide is explicit that "A
 *     view without a `behavior` stays under the keyboard."
 *  2. `behavior="padding"` on both platforms, which is what that same guide
 *     recommends. The composer still did not move.
 *
 * The reason (2) fails is Android edge-to-edge: "the window no longer resizes
 * for the keyboard", so KeyboardAvoidingView's measurement of the space left
 * never changes and it pads by nothing. It is measuring the wrong thing, and
 * no `behavior` value fixes that.
 *
 * So the keyboard height is read straight from the Keyboard events by
 * useKeyboardHeight() and applied as padding here. The arithmetic is ours and
 * it is the same on both platforms.
 *
 * react-native-keyboard-controller is the proper library answer, but it "is
 * not included in Expo Go" and would force a development build for one screen.
 * ---------------------------------------------------------------------------
 *
 * Not a StackScreen: a thread is bottom-anchored with a composer pinned under
 * it, which a shared scroll shell cannot express.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { Composer, DayDivider, MessageBubble } from '@/components/chat';
import { ScreenCenter } from '@/components/ui';
import { RequireAuth } from '@/auth';
import {
  useChatThread,
  useKeyboardHeight,
  useMarkThreadRead,
  useSendMessage,
} from '@/hooks';
import { formatDayLabel, isNewDay } from '@/lib/format';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export default function ChatScreen() {
  const r = useResponsive();
  const [draft, setDraft] = useState('');
  // ScrollViewInstance, not ScrollView: under React 19 types the component is
  // a function type, so useRef<ScrollView> has no scrollToEnd on it.
  const scrollRef = useRef<ScrollViewInstance>(null);
  const keyboardHeight = useKeyboardHeight();
  const { data: thread, isPending, error } = useChatThread();
  const send = useSendMessage();

  // Clears the badge once, on open.
  useMarkThreadRead(thread?.unreadCount ?? 0);

  // Opening the keyboard shrinks the viewport without changing the content
  // size, so onContentSizeChange never fires and the newest message is left
  // hidden behind the keyboard.
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    return () => subscription.remove();
  }, []);

  if (isPending) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <ActivityIndicator size="large" color={colors.primary} />
        </ScreenCenter>
      </RequireAuth>
    );
  }

  if (error || !thread) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            {error?.message ?? 'Could not load this conversation.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const submit = () => {
    const text = draft.trim();
    if (text.length === 0) return;
    setDraft('');
    send.mutate(text);
  };

  return (
    <RequireAuth>
      {/*
        paddingBottom = keyboard + bottom inset, and BOTH terms are needed.

        Android reports endCoordinates.height as the keyboard alone, measured
        from the TOP of the navigation bar — the keyboard sits above it. Under
        edge-to-edge this view extends behind that nav bar, all the way to the
        bottom of the window. Padding by the keyboard height alone therefore
        leaves the composer short by exactly the nav bar, which is what a
        device showed: its top edge visible, the rest behind the keys.

        The composer drops its own safe-area inset while the keyboard is up
        (see Composer), so the inset is counted here once, not twice.
      */}
      <View
        style={{
          flex: 1,
          backgroundColor: colors.canvas,
          paddingBottom: keyboardHeight > 0 ? keyboardHeight + r.insetBottom : 0,
        }}
      >
        <View
          className="border-b border-border bg-background"
          style={{ paddingHorizontal: r.gutter, paddingVertical: 8 }}
        >
          <Text className="text-caption text-text-muted" numberOfLines={1}>
            {thread.memberSummary}
          </Text>
        </View>

        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: r.gutter - 4,
            paddingVertical: r.gutter,
            gap: r.gap,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          // A thread opens at the latest message, not the oldest.
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {thread.messages.map((message, index) => {
            const previous = thread.messages[index - 1];
            // A divider before the first message, and at every day boundary.
            const startsDay = !previous || isNewDay(previous.sentAt, message.sentAt);

            return (
              <View key={message.id} style={{ gap: r.gap }}>
                {startsDay && <DayDivider label={formatDayLabel(message.sentAt)} />}
                <MessageBubble
                  message={message}
                  // Only the first bubble in a run from one person is labelled,
                  // and a new day always restarts the run.
                  showAuthor={startsDay || !previous || previous.isMine !== message.isMine}
                />
              </View>
            );
          })}
        </ScrollView>

        <Composer
          value={draft}
          onChangeText={setDraft}
          onSend={submit}
          placeholder={`Message ${thread.name}`}
        />
      </View>
    </RequireAuth>
  );
}
