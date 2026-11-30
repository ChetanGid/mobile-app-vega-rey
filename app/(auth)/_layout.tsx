/**
 * Stack for the unauthenticated screens (login, register).
 *
 * Mirror of the (app) guard: once the user is signed in, bounce them out of
 * the auth group. Without this, a successful login leaves them sitting on the
 * login screen.
 */
import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/auth';

export default function AuthLayout() {
  const { status } = useAuth();

  if (status === 'signedIn') {
    return <Redirect href="/(app)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
