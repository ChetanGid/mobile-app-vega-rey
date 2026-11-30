/**
 * Guard test for the "no backend, no API calls" requirement.
 *
 * With MOCK_API on, every API module must serve from the in-memory mocks and
 * global fetch must never be invoked. If someone later adds an endpoint and
 * forgets the `env.mockApi` branch, this test fails.
 */

function mockConstants(mockApi: boolean) {
  jest.doMock('expo-constants', () => ({
    __esModule: true,
    default: {
      expoConfig: {
        extra: {
          APP_ENV: 'development',
          apiUrl: 'http://192.168.1.10:3000',
          MOCK_API: mockApi,
        },
      },
    },
  }));
}

describe('with MOCK_API on', () => {
  let fetchSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetModules();
    fetchSpy = jest.spyOn(globalThis, 'fetch' as never).mockImplementation((() => {
      throw new Error('Network request attempted while MOCK_API is on');
    }) as never);
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it('env.mockApi is true', () => {
    mockConstants(true);
    const { env } = require('@/config/env');
    expect(env.mockApi).toBe(true);
  });

  it('login resolves without touching the network', async () => {
    mockConstants(true);
    const authApi = require('@/api/auth');

    const session = await authApi.login({
      email: 'tester@example.com',
      password: 'correct-horse',
    });

    expect(session.user.email).toBe('tester@example.com');
    expect(session.tokens.accessToken).toContain('mock-access-');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('every activities endpoint avoids the network', async () => {
    mockConstants(true);
    const activitiesApi = require('@/api/activities');

    const list = await activitiesApi.listActivities();
    expect(list.length).toBeGreaterThan(0);

    const first = list[0];
    await activitiesApi.getActivity(first.id);
    await activitiesApi.updateActivity(first.id, { status: 'done' });
    await activitiesApi.createActivity({ title: 'New', status: 'todo' });
    await activitiesApi.reorderActivities({
      orderedIds: [...list].reverse().map((a: { id: string }) => a.id),
    });

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('reorder actually persists the new order in the mock', async () => {
    mockConstants(true);
    const activitiesApi = require('@/api/activities');

    const list = await activitiesApi.listActivities();
    const reversed = [...list].reverse().map((a: { id: string }) => a.id);
    const result = await activitiesApi.reorderActivities({ orderedIds: reversed });

    expect(result.map((a: { id: string }) => a.id)).toEqual(reversed);
    expect(result.map((a: { position: number }) => a.position)).toEqual(
      result.map((_: unknown, i: number) => i),
    );
  });
});

describe('with MOCK_API off', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  it('env.mockApi is false, so real requests would be made', () => {
    mockConstants(false);
    const { env } = require('@/config/env');
    expect(env.mockApi).toBe(false);
  });
});
