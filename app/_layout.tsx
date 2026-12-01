/**
 * Root layout — the only place app-wide providers are mounted:
 * gesture handler root (required by the draggable list), safe area,
 * TanStack Query, and auth.
 *
 * Contains no screen UI and no business logic.
 */
import '../global.css';

import { useMemo } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/auth';
import { createQueryClient } from '@/lib/queryClient';
import { colors } from '@/theme';

export default function RootLayout() {
  // One client per app launch.
  const queryClient = useMemo(() => createQueryClient(), []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <StatusBar style="auto" />
            {/*
              The feature screens sit HERE rather than inside (app) because
              (app) is a Tabs navigator: `presentation: 'modal'` is a Stack
              option, and a hidden tab would be a tab switch with no back
              button. Each of them wraps itself in RequireAuth, since they are
              outside (app)'s gate. See src/auth/RequireAuth.tsx.
            */}
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.text,
                headerTitleStyle: { fontSize: 17, fontWeight: '600' },
                headerShadowVisible: false,
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(app)" />

              <Stack.Screen
                name="add-tracker"
                options={{ presentation: 'modal', headerShown: true, title: 'Add tracker' }}
              />
              <Stack.Screen
                name="close-day"
                options={{ presentation: 'modal', headerShown: true, title: 'Close day' }}
              />
              <Stack.Screen
                name="notifications"
                options={{ headerShown: true, title: 'Notifications' }}
              />
              <Stack.Screen name="requests" options={{ headerShown: true, title: 'Requests' }} />
              <Stack.Screen name="chat" options={{ headerShown: true, title: 'Chat' }} />
              <Stack.Screen name="tasks/[id]" options={{ headerShown: true, title: 'Task' }} />

              <Stack.Screen name="calendar" options={{ headerShown: true, title: 'Calendar' }} />
              <Stack.Screen
                name="history"
                options={{ headerShown: true, title: 'Activity history' }}
              />
              <Stack.Screen name="chats" options={{ headerShown: true, title: 'Chat' }} />
              <Stack.Screen
                name="working-hours"
                options={{ headerShown: true, title: 'Working hours' }}
              />
              <Stack.Screen
                name="new-request"
                options={{ presentation: 'modal', headerShown: true, title: 'New request' }}
              />
              <Stack.Screen
                name="new-task"
                options={{ presentation: 'modal', headerShown: true, title: 'New task' }}
              />

              <Stack.Screen name="reports" options={{ headerShown: true, title: 'Reports' }} />
              <Stack.Screen
                name="team-live"
                options={{ headerShown: true, title: 'Team Live' }}
              />
              <Stack.Screen name="sheet" options={{ headerShown: true, title: 'Sheet view' }} />
              {/*
                Two routes for one hierarchy: the root level and every level
                below it. "organisation/[id]" sets its own title from the node
                it renders (see that file), so the title here is only the
                fallback before it mounts.
              */}
              <Stack.Screen
                name="organisation/index"
                options={{ headerShown: true, title: 'Organisation' }}
              />
              <Stack.Screen
                name="organisation/[id]"
                options={{ headerShown: true, title: 'Organisation' }}
              />
            </Stack>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
