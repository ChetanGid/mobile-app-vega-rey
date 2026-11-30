/**
 * Auth gate, extracted so it can guard more than one navigator.
 *
 * (app)/_layout.tsx is a Tabs navigator, and a Tabs navigator cannot present a
 * route as a modal — `presentation: 'modal'` is a Stack option. So the modal
 * routes (add-tracker, close-day) and the full-screen chat live on the ROOT
 * stack instead, outside the (app) group, which also lets them cover the tab
 * bar. That puts them outside the (app) layout's guard, hence this component:
 * the same three-state check, usable from any screen or layout.
 */
import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from './AuthContext';
import { colors } from '@/theme';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();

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

  return <>{children}</>;
}
