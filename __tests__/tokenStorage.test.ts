/**
 * Regression test for the web crash:
 * `ExpoSecureStore.default.getValueWithKeyAsync is not a function`.
 *
 * expo-secure-store is native-only, so on web the storage layer must fall
 * back to localStorage and never touch SecureStore.
 */

/** Minimal in-memory localStorage — the RN jest env has no DOM. */
function installLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  });
  return store;
}

describe('tokenStorage', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  it('on web: round-trips through localStorage and never calls SecureStore', async () => {
    installLocalStorage();
    jest.doMock('react-native', () => ({ Platform: { OS: 'web' } }));

    const secureStore = require('expo-secure-store');
    const { saveTokens, loadTokens, clearTokens } = require('@/auth/tokenStorage');

    const tokens = { accessToken: 'access-1', refreshToken: 'refresh-1' };

    await saveTokens(tokens);
    expect(await loadTokens()).toEqual(tokens);

    await clearTokens();
    expect(await loadTokens()).toBeNull();

    // The whole point: the native module must not be invoked on web.
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
    expect(secureStore.getItemAsync).not.toHaveBeenCalled();
    expect(secureStore.deleteItemAsync).not.toHaveBeenCalled();
  });

  it('on web: survives localStorage being unavailable', async () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    jest.doMock('react-native', () => ({ Platform: { OS: 'web' } }));

    const { saveTokens, loadTokens } = require('@/auth/tokenStorage');

    await expect(saveTokens({ accessToken: 'a', refreshToken: 'r' })).resolves.toBeUndefined();
    await expect(loadTokens()).resolves.toBeNull();
  });

  it('on native: uses SecureStore', async () => {
    jest.doMock('react-native', () => ({ Platform: { OS: 'android' } }));

    const secureStore = require('expo-secure-store');
    const { saveTokens, loadTokens } = require('@/auth/tokenStorage');

    const tokens = { accessToken: 'access-2', refreshToken: 'refresh-2' };
    await saveTokens(tokens);

    expect(secureStore.setItemAsync).toHaveBeenCalled();
    expect(await loadTokens()).toEqual(tokens);
  });
});
