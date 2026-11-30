/**
 * Jest setup, loaded before every test file.
 * Mocks the native modules that have no JS fallback under jest-expo.
 */

// expo-secure-store touches Keychain/Keystore — back it with an in-memory map.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'whenUnlockedThisDeviceOnly',
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

// src/config/env.ts reads these; keep tests independent of app.config.ts.
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: { APP_ENV: 'development', apiUrl: 'http://localhost:3000' },
    },
  },
}));
