/**
 * Registration route. Same contract as login: field state only, request via
 * `useAuth().signUp`.
 * TODO: wire up submission, validation errors, and the loading state.
 *
 * AuthBackground is a sibling beneath the form, not a parent background — see
 * the layout note in login.tsx for why. Fields use tone="plain" so they do not
 * disappear into the artwork.
 */
import { useState } from 'react';
import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { AuthBackground } from '@/components/auth';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/auth';
import { colors } from '@/theme';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvasSoft }}>
      <AuthBackground />

      {/* No bg-* class here: AuthBackground is the screen's background now. */}
      <View className="flex-1 justify-center gap-lg p-xl">
        <Text className="text-title font-bold text-text">Create account</Text>
        <Input
          label="Name"
          tone="plain"
          value={name}
          onChangeText={setName}
          autoComplete="name"
        />
        <Input
          label="Email"
          tone="plain"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Input
          label="Password"
          tone="plain"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
        />
        <Button label="Create account" onPress={() => void signUp({ name, email, password })} />
        {/* Link is from expo-router — third-party, so style, not className. */}
        <Link
          href="/(auth)/login"
          style={{ textAlign: 'center', fontSize: 15, lineHeight: 22, color: colors.primary }}
        >
          I already have an account
        </Link>
      </View>
    </View>
  );
}
