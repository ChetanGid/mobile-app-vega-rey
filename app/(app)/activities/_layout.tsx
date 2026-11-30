/**
 * Stack for the activities section: list + detail.
 *
 * The header is themed explicitly. Left at its defaults it rendered as a plain
 * white bar above the warm canvas, which read as a rendering bug.
 */
import { Stack } from 'expo-router';
import { colors } from '@/theme';

export default function ActivitiesLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontSize: 17, fontWeight: '600' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Tasks' }} />
      <Stack.Screen name="[id]" options={{ title: 'Activity' }} />
    </Stack>
  );
}
