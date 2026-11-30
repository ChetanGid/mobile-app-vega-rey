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

  it('every dashboard endpoint avoids the network', async () => {
    mockConstants(true);
    const dashboardApi = require('@/api/dashboard');

    const data = await dashboardApi.getDashboard();
    expect(data.tasks.length).toBeGreaterThan(0);

    const first = data.tasks[0];
    await dashboardApi.getTask(first.id);
    await dashboardApi.toggleTimer(first.id);
    await dashboardApi.setProgress(first.id, 50);
    await dashboardApi.clockIn();
    await dashboardApi.closeDay({});

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('every tracker endpoint avoids the network', async () => {
    mockConstants(true);
    const trackersApi = require('@/api/trackers');

    expect(await trackersApi.listTrackers()).toEqual([]);

    const created = await trackersApi.createTracker({
      categoryKey: 'work',
      mode: 'manual',
      startsAt: new Date().toISOString(),
      minutes: 90,
    });
    expect(created.id).toBeTruthy();
    // A manual entry is complete on save, so it is not left running.
    expect(created.isRunning).toBe(false);

    await trackersApi.stopTracker(created.id, 120);
    expect(await trackersApi.listTrackers()).toHaveLength(1);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('every notification endpoint avoids the network', async () => {
    mockConstants(true);
    const notificationsApi = require('@/api/notifications');

    const list = await notificationsApi.listNotifications();
    // Two unread, matching the badge the Today header shows.
    expect(list.filter((n: { read: boolean }) => !n.read)).toHaveLength(2);

    const afterOne = await notificationsApi.markRead(list[0].id);
    expect(afterOne.find((n: { id: string }) => n.id === list[0].id).read).toBe(true);

    const afterAll = await notificationsApi.markAllRead();
    expect(afterAll.every((n: { read: boolean }) => n.read)).toBe(true);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('every request endpoint avoids the network', async () => {
    mockConstants(true);
    const requestsApi = require('@/api/requests');

    const list = await requestsApi.listRequests();
    expect(list.length).toBeGreaterThan(0);

    const pending = list.find(
      (r: { direction: string; status: string }) =>
        r.direction === 'incoming' && r.status === 'pending',
    );
    const afterRespond = await requestsApi.respondToRequest(pending.id, 'accepted');
    expect(afterRespond.find((r: { id: string }) => r.id === pending.id).status).toBe(
      'accepted',
    );

    const created = await requestsApi.createRequest({
      departmentId: 'd4',
      subject: 'Test subject',
    });
    expect(created.direction).toBe('outgoing');
    expect(created.departmentName).toBe('Legal & Compliance');

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('every chat endpoint avoids the network', async () => {
    mockConstants(true);
    const chatApi = require('@/api/chat');

    const thread = await chatApi.getThread();
    // Three unread, matching the badge on More > Chat.
    expect(thread.unreadCount).toBe(3);

    const sent = await chatApi.sendMessage('Looking now');
    const last = sent.messages[sent.messages.length - 1];
    expect(last.text).toBe('Looking now');
    expect(last.isMine).toBe(true);

    expect((await chatApi.markThreadRead()).unreadCount).toBe(0);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('closeDay attributes the remainder to the chosen category', async () => {
    mockConstants(true);
    const dashboardApi = require('@/api/dashboard');

    const before = await dashboardApi.getDashboard();
    const gap = 24 * 60 - before.summary.usedMinutes;
    expect(gap).toBeGreaterThan(0);

    const closure = await dashboardApi.closeDay({ assignCategory: 'sleep' });
    expect(closure.unaccountedMinutes).toBe(0);

    const after = await dashboardApi.getDashboard();
    const sleep = after.summary.categories.find(
      (c: { key: string }) => c.key === 'sleep',
    );
    expect(sleep.minutes).toBe(gap);
    expect(after.summary.remainingMinutes).toBe(0);
  });

  it('closeDay with no category keeps the gap on record', async () => {
    mockConstants(true);
    const dashboardApi = require('@/api/dashboard');

    const before = await dashboardApi.getDashboard();
    const gap = 24 * 60 - before.summary.usedMinutes;

    const closure = await dashboardApi.closeDay({});
    expect(closure.unaccountedMinutes).toBe(gap);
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
