/**
 * Bearer token persistence. Nothing else should touch the storage layer.
 *
 * Platform split:
 *  - iOS / Android: expo-secure-store (Keychain / Keystore) — the real target.
 *  - Web: localStorage, because expo-secure-store is native-only and calling
 *    it in a browser throws `getValueWithKeyAsync is not a function`.
 *
 * NOTE: localStorage is NOT secure storage — it is readable by any script on
 * the origin and is vulnerable to XSS. Web is only supported here for quick
 * layout checks during development. Do not ship a production web build that
 * keeps real tokens this way; use httpOnly cookies or an in-memory token.
 */
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { AuthTokens } from '@/types';

const TOKENS_KEY = 'vegarey.auth.tokens';

const SECURE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

type StorageBackend = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
  remove: (key: string) => Promise<void>;
};

const nativeBackend: StorageBackend = {
  get: (key) => SecureStore.getItemAsync(key, SECURE_STORE_OPTIONS),
  set: (key, value) => SecureStore.setItemAsync(key, value, SECURE_STORE_OPTIONS),
  remove: (key) => SecureStore.deleteItemAsync(key, SECURE_STORE_OPTIONS),
};

/** localStorage can throw or be absent (private mode, SSR), so every call is guarded. */
const webBackend: StorageBackend = {
  get: async (key) => {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  set: async (key, value) => {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch {
      // Storage unavailable — the session simply won't survive a reload.
    }
  },
  remove: async (key) => {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // Nothing to do.
    }
  },
};

const backend: StorageBackend = Platform.OS === 'web' ? webBackend : nativeBackend;

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await backend.set(TOKENS_KEY, JSON.stringify(tokens));
}

export async function loadTokens(): Promise<AuthTokens | null> {
  const raw = await backend.get(TOKENS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthTokens;
  } catch {
    // Corrupt entry — drop it rather than wedging startup.
    await clearTokens();
    return null;
  }
}

export async function clearTokens(): Promise<void> {
  await backend.remove(TOKENS_KEY);
}
