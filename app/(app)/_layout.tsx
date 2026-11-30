/**
 * Protected shell. The single auth gate for every screen in this group.
 *
 * Native redesign note — the web app's left sidebar held ~18 destinations.
 * A phone gets four tabs for the things used daily; everything else
 * (Organisation, Settings, Activity History, ...) lives behind "More".
 *
 * The tab bar is sized from the live safe-area inset, not a constant. A
 * hard-coded height puts the labels under the Android gesture bar / iPhone
 * home indicator on most modern devices.
 */
import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/auth';
import { colors } from '@/theme';
import { TAB_BAR_HEIGHT, useResponsive } from '@/theme/responsive';
import { TabBarIcon, type TabIconName } from '@/components/ui/TabBarIcon';

/** Inline SVG icons — see TabBarIcon for why this is not @expo/vector-icons. */
function tabIcon(name: TabIconName) {
  return function Icon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return (
      <TabBarIcon
        name={name}
        color={(color as string) ?? colors.textSubtle}
        size={24}
        focused={focused}
      />
    );
  };
}

export default function ProtectedLayout() {
  const { status } = useAuth();
  const insets = useSafeAreaInsets();
  const { isLandscape } = useResponsive();

  if (status === 'loading') {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (status === 'signedOut') {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          // Grow by the system inset instead of overlapping it.
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
        },
        // Landscape phones are too short to spare a line for tab labels.
        tabBarShowLabel: !isLandscape,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('today') }} />
      <Tabs.Screen name="activities" options={{ title: 'Tasks', tabBarIcon: tabIcon('tasks') }} />
      <Tabs.Screen name="team" options={{ title: 'Team', tabBarIcon: tabIcon('team') }} />
      <Tabs.Screen name="settings" options={{ title: 'More', tabBarIcon: tabIcon('more') }} />
    </Tabs>
  );
}
