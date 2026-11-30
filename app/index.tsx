/**
 * Entry route. Waits for the stored session to be restored, then redirects
 * to the app or the login screen. Renders no UI beyond a spinner.
 */
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/auth';
import { colors } from '@/theme';

export default function Index() {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <Redirect href={status === 'signedIn' ? '/(app)' : '/(auth)/login'} />;
}
