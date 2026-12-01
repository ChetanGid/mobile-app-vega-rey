/**
 * Department requests, pushed from More › Requests and from Team.
 *
 * On the root stack so it gets a back button — see notifications.tsx.
 */
import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button, ScreenCenter, Segmented, StackScreen } from '@/components/ui';
import { RequestCard } from '@/components/requests';
import { RequireAuth } from '@/auth';
import { useRequests, useRespondToRequest } from '@/hooks';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';
import type { RequestDirection } from '@/types';

export default function RequestsScreen() {
  const r = useResponsive();
  const [direction, setDirection] = useState<RequestDirection>('incoming');
  const { data, isPending, isRefetching, refetch, error } = useRequests();
  const respond = useRespondToRequest();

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
            {error?.message ?? 'Could not load your requests.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const pendingIncoming = data.filter(
    (request) => request.direction === 'incoming' && request.status === 'pending',
  ).length;
  const visible = data.filter((request) => request.direction === direction);

  return (
    <RequireAuth>
      <StackScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <Segmented
          label="Request direction"
          value={direction}
          onChange={setDirection}
          options={[
            {
              value: 'incoming',
              label: pendingIncoming > 0 ? `Incoming · ${pendingIncoming}` : 'Incoming',
            },
            { value: 'outgoing', label: 'Outgoing' },
          ]}
        />

        <Button
          label="+ New request"
          variant="secondary"
          onPress={() => router.push('/new-request')}
        />

        {visible.length === 0 ? (
          <View
            className="items-center rounded-xl border border-border bg-background"
            style={{ padding: r.sectionGap, gap: 6 }}
          >
            <Text className="text-body font-semibold text-text">Nothing here</Text>
            <Text className="text-caption text-text-muted" style={{ textAlign: 'center' }}>
              {direction === 'incoming'
                ? 'Requests from other departments will show up here.'
                : 'Requests you send to another department will show up here.'}
            </Text>
          </View>
        ) : (
          <View style={{ gap: r.gap - 2 }}>
            {visible.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                isResponding={respond.isPending}
                onRespond={(status) => respond.mutate({ id: request.id, status })}
              />
            ))}
          </View>
        )}
      </StackScreen>
    </RequireAuth>
  );
}
