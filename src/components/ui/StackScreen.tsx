/**
 * Scroll shell for a screen pushed or presented on a Stack, as opposed to a
 * tab screen — use Screen for those.
 *
 * The difference is the insets, and getting them wrong is visible:
 *  - No top safe-area edge. These screens render under a native header, which
 *    has already consumed the top inset. A SafeAreaView with edges={['top']}
 *    here reports the full window inset regardless and pads a second time,
 *    leaving a band of canvas under the header.
 *  - Bottom padding is the system inset, NOT r.scrollBottom. There is no tab
 *    bar over these screens, so reserving its height would strand the last
 *    element above a gap.
 */
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export function StackScreen({
  children,
  refreshing,
  onRefresh,
  gap,
}: {
  children: ReactNode;
  /** Pull-to-refresh. Both must be supplied for the control to appear. */
  refreshing?: boolean;
  onRefresh?: () => void;
  gap?: number;
}) {
  const r = useResponsive();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{
        paddingHorizontal: r.gutter,
        paddingTop: r.isShort ? r.gap : r.gutter,
        paddingBottom: r.gutter + r.insetBottom,
      }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={Boolean(refreshing)}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        ) : undefined
      }
    >
      <View
        style={{
          width: '100%',
          maxWidth: r.maxWidth,
          alignSelf: 'center',
          gap: gap ?? r.sectionGap,
        }}
      >
        {children}
      </View>
    </ScrollView>
  );
}
