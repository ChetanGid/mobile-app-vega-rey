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

  it('every history endpoint avoids the network', async () => {
    mockConstants(true);
    const historyApi = require('@/api/history');

    const days = await historyApi.listHistory();
    expect(days.length).toBeGreaterThan(0);

    const now = new Date();
    const rollups = await historyApi.getMonthRollups(now.getFullYear(), now.getMonth());
    // A full month of cells, with no holes for days that have no entries.
    expect(rollups).toHaveLength(
      new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
    );

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('assignGap fills a working day to 24h and leaves rest days alone', async () => {
    mockConstants(true);
    const historyApi = require('@/api/history');

    const before = await historyApi.listHistory();
    const workingDay = before.filter((d: { isWorkingDay: boolean }) => d.isWorkingDay)[0];
    const loggedBefore = workingDay.entries.reduce(
      (sum: number, e: { minutes: number }) => sum + e.minutes,
      0,
    );
    expect(loggedBefore).toBeLessThan(24 * 60);

    const after = await historyApi.assignGap({
      date: workingDay.date,
      categoryKey: 'sleep',
    });
    const updated = after.filter((d: { date: string }) => d.date === workingDay.date)[0];
    const loggedAfter = updated.entries.reduce(
      (sum: number, e: { minutes: number }) => sum + e.minutes,
      0,
    );

    expect(loggedAfter).toBe(24 * 60);
    expect(updated.entries[updated.entries.length - 1].fromGap).toBe(true);

    // Assigning twice must not add a second zero-minute span.
    const again = await historyApi.assignGap({
      date: workingDay.date,
      categoryKey: 'personal',
    });
    const twice = again.filter((d: { date: string }) => d.date === workingDay.date)[0];
    expect(twice.entries).toHaveLength(updated.entries.length);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('every schedule endpoint avoids the network', async () => {
    mockConstants(true);
    const scheduleApi = require('@/api/schedule');

    const schedule = await scheduleApi.getSchedule();
    expect(schedule.week.mon.isWorkingDay).toBe(true);
    expect(schedule.week.sat.isWorkingDay).toBe(false);
    expect(schedule.departmentWorkingDays).toEqual(['mon', 'tue', 'wed', 'thu', 'fri']);

    const edited = { ...schedule.week, sat: { isWorkingDay: true, start: 600, end: 840 } };
    const saved = await scheduleApi.saveSchedule(edited);
    expect(saved.week.sat.isWorkingDay).toBe(true);
    // The department's days are not writable from here.
    expect(saved.departmentWorkingDays).toEqual(['mon', 'tue', 'wed', 'thu', 'fri']);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('the chat inbox derives its preview from the live thread', async () => {
    mockConstants(true);
    const chatApi = require('@/api/chat');

    const threads = await chatApi.listThreads();
    expect(threads.length).toBeGreaterThan(1);
    expect(threads[0].unreadCount).toBe(3);

    await chatApi.sendMessage('On it');
    const after = await chatApi.listThreads();
    expect(after[0].preview).toBe('You: On it');

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('createTask derives status, progress and the plan string', async () => {
    mockConstants(true);
    const dashboardApi = require('@/api/dashboard');

    const deadline = new Date();
    deadline.setHours(0, 0, 0, 0);
    deadline.setDate(deadline.getDate() + 14);

    const created = await dashboardApi.createTask({
      title: 'Wire up the Node API',
      priority: 'P2',
      departmentId: 'd1',
      owner: 'Chetan Kumar',
      headAgent: 'Chetan Kumar',
      deadline: deadline.toISOString(),
    });

    expect(created.status).toBe('new');
    expect(created.progress).toBe(0);
    expect(created.isRunning).toBe(false);
    expect(created.loggedSeconds).toBeNull();
    expect(created.department).toBe('Technology & AI');
    expect(created.plan).toContain('14 days · ');

    const data = await dashboardApi.getDashboard();
    expect(data.tasks.some((t: { id: string }) => t.id === created.id)).toBe(true);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('createTask with no deadline generates no plan', async () => {
    mockConstants(true);
    const dashboardApi = require('@/api/dashboard');

    const created = await dashboardApi.createTask({
      title: 'Unscheduled work',
      priority: 'P3',
      departmentId: 'd1',
      owner: 'Chetan Kumar',
      headAgent: 'Chetan Kumar',
    });

    expect(created.deadline).toBeUndefined();
    expect(created.plan).toBeUndefined();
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
