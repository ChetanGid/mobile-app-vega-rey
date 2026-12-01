/**
 * Department chat thread, pushed from the Chat inbox.
 *
 * ---------------------------------------------------------------------------
 * KEYBOARD: `behavior` MUST be set on BOTH platforms
 * ---------------------------------------------------------------------------
 * This screen previously used `behavior={Platform.OS === 'ios' ? 'padding' :
 * undefined}`, the old React Native idiom from when Android resized its own
 * window. On a real device the composer simply vanished under the keyboard.
 *
 * Expo's keyboard-handling guide states why: "On Android, Expo apps are
 * edge-to-edge, so the window no longer resizes for the keyboard", and "A view
 * without a `behavior` stays under the keyboard." Its instruction is to "Set a
 * `behavior` on both platforms", where "`padding` usually works best".
 *
 * So: `behavior="padding"`, unconditionally. No `keyboardVerticalOffset` is
 * needed because this view's top edge already sits below the native header, so
 * the keyboard inset it must clear is measured from the same origin.
 *
 * Do NOT pair this with `android.softwareKeyboardLayoutMode: "pan"` in
 * app.config.ts — the same guide warns the input then moves up twice. The
 * default ("resize") is what this expects.
 *
 * react-native-keyboard-controller would also solve it, but it "is not
 * included in Expo Go", so adopting it would force everyone onto a development
 * build for one screen.
 * ---------------------------------------------------------------------------
 *
 * Not a StackScreen: a thread is bottom-anchored with a composer pinned under
 * it, which a shared scroll shell cannot express.
 */
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { Composer, DayDivider, MessageBubble } from '@/components/chat';
import { ScreenCenter } from '@/components/ui';
import { RequireAuth } from '@/auth';
import { useChatThread, useMarkThreadRead, useSendMessage } from '@/hooks';
import { formatDayLabel, isNewDay } from '@/lib/format';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export default function ChatScreen() {
  const r = useResponsive();
  const [draft, setDraft] = useState('');
  // ScrollViewInstance, not ScrollView: under React 19 types the component is
  // a function type, so useRef<ScrollView> has no scrollToEnd on it.
  const scrollRef = useRef<ScrollViewInstance>(null);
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
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.canvas }} behavior="padding">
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
      </KeyboardAvoidingView>
    </RequireAuth>
  );
}
