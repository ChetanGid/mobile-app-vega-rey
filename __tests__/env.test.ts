/**
 * src/config/env.ts is imported by the API client, which the auth provider
 * loads inside the root layout. If it throws at import time the app red-screens
 * on launch before any UI renders, so these tests pin down that it never does.
 */

function mockConstants(expoConfig: unknown) {
  jest.doMock('expo-constants', () => ({
    __esModule: true,
    default: { expoConfig },
  }));
}

describe('env', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  it('reads a well-formed config without reporting problems', () => {
    mockConstants({
      extra: { APP_ENV: 'uat', apiUrl: 'https://uat.example.com/', MOCK_API: false },
    });
    const { env } = require('@/config/env');

    expect(env.appEnv).toBe('uat');
    expect(env.apiUrl).toBe('https://uat.example.com'); // trailing slash stripped
    expect(env.configProblems).toHaveLength(0);
    expect(env.mockApi).toBe(false);
  });

  it('does not throw when expoConfig is null', () => {
    mockConstants(null);
    expect(() => require('@/config/env')).not.toThrow();
  });

  it('does not throw when extra is empty, and falls back safely', () => {
    mockConstants({ extra: {} });
    const { env } = require('@/config/env');

    expect(env.appEnv).toBe('development');
    expect(env.apiUrl).toBe('http://localhost:3000');
    expect(env.configProblems.length).toBeGreaterThan(0);
  });

  it('falls back to mocks rather than firing requests at an unknown URL', () => {
    mockConstants({ extra: {} });
    const { env } = require('@/config/env');
    expect(env.mockApi).toBe(true);
  });

  it('rejects an invalid APP_ENV instead of trusting it', () => {
    mockConstants({ extra: { APP_ENV: 'staging', apiUrl: 'https://x.example.com' } });
    const { env } = require('@/config/env');

    expect(env.appEnv).toBe('development');
    expect(env.configProblems.join(' ')).toContain('APP_ENV');
  });

  it('never enables mocks in production, even with a broken config', () => {
    mockConstants({ extra: { APP_ENV: 'production' } });
    const { env } = require('@/config/env');

    expect(env.appEnv).toBe('production');
    expect(env.mockApi).toBe(false);
  });
});
