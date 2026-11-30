/**
 * Department chat thread, pushed from More › Chat.
 *
 * Not a StackScreen: a thread is bottom-anchored and has a composer pinned
 * under it, which a shared scroll shell cannot express. It builds its own
 * KeyboardAvoidingView + inverted-free ScrollView instead.
 *
 * On the root stack so the composer is not fighting the tab bar for the bottom
 * inset, and so it gets a back button.
 */
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { Composer, MessageBubble } from '@/components/chat';
import { ScreenCenter } from '@/components/ui';
import { RequireAuth } from '@/auth';
import { useChatThread, useMarkThreadRead, useSendMessage } from '@/hooks';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export default function ChatScreen() {
  const r = useResponsive();
  const [draft, setDraft] = useState('');
  // ScrollViewInstance, not ScrollView: under React 19 types the component is
  // a function type, so useRef<ScrollView> types the ref as the component
  // itself and `scrollToEnd` does not exist on it.
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { data: thread, isPending, error } = useChatThread();
  const send = useSendMessage();

  // Clears the badge once, on open.
  useMarkThreadRead(thread?.unreadCount ?? 0);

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
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
            return (
              <MessageBubble
                key={message.id}
                message={message}
                // Only the first bubble in a run from one person is labelled.
                showAuthor={!previous || previous.isMine !== message.isMine}
              />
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
