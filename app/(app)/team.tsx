/**
 * Team / departments.
 *
 * Native redesign note — the web dashboard crammed nine departments into a
 * right-hand rail. Each row here is a full-width tap target with the request
 * action on the right, which is how a phone list should behave.
 *
 * Rows use minHeight and wrap their action below the name on a narrow screen,
 * so a long department name no longer pushes "Request" off the edge.
 */
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Badge, Screen, ScreenCenter, SectionHeader } from '@/components/ui';
import { useCreateRequest } from '@/hooks';
import { useDashboard } from '@/hooks/useDashboard';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

export default function TeamScreen() {
  const r = useResponsive();
  const router = useRouter();
  const { data, isPending, isRefetching, refetch } = useDashboard();
  const createRequest = useCreateRequest();

  if (isPending || !data) {
    return (
      <ScreenCenter>
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenCenter>
    );
  }

  const stack = r.widthClass === 'compact';

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()} gap={r.gap + 4}>
      <SectionHeader
        title="Departments"
        caption="Your team, and the departments you can send a request to"
      />

      <View className="overflow-hidden rounded-xl border border-border bg-background">
        {data.departments.map((department, index) => (
          <View
            key={department.id}
            className={index > 0 ? 'border-t border-border' : ''}
            style={{
              flexDirection: stack ? 'column' : 'row',
              alignItems: stack ? 'stretch' : 'center',
              gap: r.gap,
              padding: r.cardPadding,
              minHeight: r.controlHeight + 20,
            }}
          >
            <View style={{ flex: stack ? undefined : 1, gap: 4 }}>
              <View className="flex-row items-center" style={{ gap: 8, flexWrap: 'wrap' }}>
                <Text
                  className="text-body font-semibold text-text"
                  numberOfLines={2}
                  style={{ flexShrink: 1 }}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  {department.name}
                </Text>
                {department.isYours && <Badge label="Yours" tone="primary" />}
              </View>
              <Text
                className="text-caption text-text-muted"
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                Leader · {department.leader}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Send a request to ${department.name}`}
              accessibilityState={{ disabled: createRequest.isPending }}
              disabled={createRequest.isPending}
              hitSlop={6}
              onPress={() =>
                createRequest.mutate(
                  {
                    departmentId: department.id,
                    // Placeholder subject: there is no compose screen yet, so
                    // the request is created and the user is taken to the list
                    // to see it. A compose step is the obvious next addition.
                    subject: `Request from Technology & AI`,
                  },
                  { onSuccess: () => router.push('/requests') },
                )
              }
              className="items-center justify-center rounded-lg bg-surface active:opacity-70"
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                minHeight: 38,
                alignSelf: stack ? 'stretch' : 'auto',
              }}
            >
              <Text
                className="text-caption font-semibold text-primary-strong"
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                Request
              </Text>
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}
