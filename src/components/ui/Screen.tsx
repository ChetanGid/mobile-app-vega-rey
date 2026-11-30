/**
 * Standard shell for a tabbed screen.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS FILE USES `style` AND NOT `className` ON SafeAreaView
 * ---------------------------------------------------------------------------
 * NativeWind v5 only rewrites the React Native CORE components (View, Text,
 * ScrollView, Pressable, FlatList, ...). `SafeAreaView` comes from
 * react-native-safe-area-context, which is third-party, so on NATIVE its
 * `className` is an unrecognised prop and is silently dropped. The v5 docs are
 * explicit: "Third party components may need an explicit `styled` wrapper if
 * they do not forward className."
 *
 * On WEB the same className compiles to a real CSS class on a DOM node, so it
 * works there. That asymmetry is what made this so confusing: identical code,
 * correct on web, blank on the device.
 *
 * The concrete failure was `className="flex-1"` on this SafeAreaView. Dropped
 * on native, it left the container with no height, so the ScrollView inside it
 * (`flex: 1` of a zero-height parent) measured 0 and every screen rendered
 * empty — no error, just the tab bar and the scene's background colour.
 *
 * Layout-critical styles therefore go in `style`, which every component
 * forwards. className stays only on core components.
 * ---------------------------------------------------------------------------
 *
 * This shell also fixes three things the old per-screen copies got wrong:
 *
 *  1. `paddingBottom: 40` was LESS than the tab bar height, so the last card
 *     sat underneath the tabs and could not be scrolled into view.
 *  2. The bottom system inset (Android gesture bar, iPhone home indicator) was
 *     never accounted for.
 *  3. Padding was a constant, so narrow phones wasted edge space.
 */
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

type ScreenProps = {
  children: ReactNode;
  /** Pull-to-refresh. Both must be supplied for the control to appear. */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Vertical gap between direct children. Defaults to the section gap. */
  gap?: number;
};

/** Layout-critical, so a style object rather than `className="flex-1 bg-canvas"`. */
const FILL = { flex: 1, backgroundColor: colors.canvas } as const;

export function Screen({ children, refreshing, onRefresh, gap }: ScreenProps) {
  const r = useResponsive();

  return (
    <SafeAreaView style={FILL} edges={['top']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: r.gutter,
          paddingTop: r.isShort ? r.gap : r.gutter,
          paddingBottom: r.scrollBottom,
        }}
        showsVerticalScrollIndicator={false}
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
        {/*
          The tablet/landscape measure cap lives on this inner View, NOT on the
          ScrollView's contentContainerStyle. Setting width/maxWidth/alignSelf
          on a scroll content container is unreliable — it is the one node whose
          cross-axis sizing the ScrollView itself owns. A plain View inside a
          column container is ordinary flexbox and behaves predictably.
        */}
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
    </SafeAreaView>
  );
}

/** Full-bleed centred state, for loading and error screens. */
export function ScreenCenter({ children }: { children: ReactNode }) {
  const r = useResponsive();

  return (
    <SafeAreaView style={FILL} edges={['top']}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: r.gutter,
          paddingBottom: r.tabBarHeight,
        }}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}
