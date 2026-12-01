/**
 * Chat inbox, pushed from More › Chat.
 *
 * Every row opens /chat, because the mock backend models exactly one thread
 * with messages — see the note in src/api/chat.ts. When getThread takes an id,
 * this is where it gets passed.
 */
import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { ScreenCenter, StackScreen } from '@/components/ui';
import { ThreadRow } from '@/components/chat';
import { RequireAuth } from '@/auth';
import { useChatThreads } from '@/hooks';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export default function ChatsScreen() {
  const r = useResponsive();
  const [query, setQuery] = useState('');
  const { data, isPending, isRefetching, refetch, error } = useChatThreads();

  if (isPending) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <ActivityIndicator size="large" color={colors.primary} />
        </ScreenCenter>
      </RequireAuth>
    );
  }

  if (error || !data) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            {error?.message ?? 'Could not load your conversations.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const needle = query.trim().toLowerCase();
  const visible =
    needle.length === 0
      ? data
      : data.filter(
          (thread) =>
            thread.name.toLowerCase().includes(needle) ||
            thread.preview.toLowerCase().includes(needle),
        );

  const unreadThreads = data.filter((thread) => thread.unreadCount > 0);
  const unreadTotal = unreadThreads.reduce((sum, thread) => sum + thread.unreadCount, 0);

  return (
    <RequireAuth>
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()} gap={r.gap}>
        <TextInput
          accessibilityLabel="Search conversations"
          value={query}
          onChangeText={setQuery}
          placeholder="Search conversations"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          className="rounded-full border border-border-strong bg-background text-body text-text"
          style={{ height: 44, paddingHorizontal: 14 }}
        />

        {unreadTotal > 0 && needle.length === 0 && (
          <Text className="text-caption text-text-muted">
            {unreadTotal} unread in {unreadThreads.length}{' '}
            {unreadThreads.length === 1 ? 'conversation' : 'conversations'}
          </Text>
        )}

        {visible.length === 0 ? (
          <View
            className="items-center rounded-xl border border-border bg-background"
            style={{ padding: r.sectionGap, gap: 6 }}
          >
            <Text className="text-body font-semibold text-text">No matches</Text>
            <Text className="text-caption text-text-muted" style={{ textAlign: 'center' }}>
              Nothing here matches “{query.trim()}”.
            </Text>
          </View>
        ) : (
          <View style={{ gap: r.gap - 2 }}>
            {visible.map((thread) => (
              <ThreadRow
                key={thread.id}
                thread={thread}
                onPress={() => router.push('/chat')}
              />
            ))}
          </View>
        )}
      </StackScreen>
    </RequireAuth>
  );
}
