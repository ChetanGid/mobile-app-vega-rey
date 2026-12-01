/**
 * Smoke test: every screen must mount and reach its loaded state.
 *
 * tsc and eslint pass happily on a screen that throws the moment it renders —
 * a bad hook order, a destructure of undefined, a missing provider. This file
 * is the cheapest check that the app actually works, and it is why it renders
 * each route rather than asserting on props.
 *
 * It asserts on LOADED content, not on the spinner: every one of these screens
 * renders a spinner first, so a test that stops there would pass even if the
 * screen crashed as soon as its data arrived.
 */

// MOCK_API is deliberately absent from __tests__/setup.ts, so env.mockApi is
// falsy there and the api layer would try to fetch. Turn it on for this file.
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        APP_ENV: 'development',
        apiUrl: 'http://localhost:3000',
        MOCK_API: true,
      },
    },
  },
}));

jest.mock('expo-router', () => {
  const { Text } = require('react-native');
  const noop = jest.fn();
  return {
    router: {
      push: noop,
      back: noop,
      replace: noop,
      navigate: noop,
      dismissTo: noop,
    },
    useRouter: () => ({ push: noop, back: noop, replace: noop, navigate: noop }),
    // Read at CALL time, not when this factory runs, so each case can set the
    // params its own dynamic route needs — /tasks/[id] wants a task id and
    // /organisation/[id] wants an org node id, and one literal cannot be both.
    useLocalSearchParams: () => mockRouteParams,
    useFocusEffect: noop,
    // A bare children passthrough would leave raw strings outside a <Text>.
    Link: ({ children }: { children: React.ReactNode }) => <Text>{children}</Text>,
    Redirect: () => null,
    // Stack.Screen, not just Stack: app/organisation/[id].tsx renders
    // <Stack.Screen options={...} /> to set its own header title, and a bare
    // function mock has no .Screen for JSX to resolve.
    Stack: Object.assign(() => null, { Screen: () => null }),
    Tabs: Object.assign(() => null, { Screen: () => null }),
  };
});

// RequireAuth would otherwise redirect, and the screen under test never mounts.
jest.mock('@/auth', () => ({
  RequireAuth: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    status: 'signedIn',
    user: { id: 'mock-user-1', name: 'Chetan Kumar', email: 'tester@example.com' },
    signIn: jest.fn(),
    signUp: jest.fn(),
    signOut: jest.fn(),
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}));

import type { ReactElement, ReactNode } from 'react';
import { render } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TodayScreen from '../app/(app)/index';
import TeamScreen from '../app/(app)/team';
import MoreScreen from '../app/(app)/settings';
import CalendarScreen from '../app/calendar';
import HistoryScreen from '../app/history';
import ChatsScreen from '../app/chats';
import ChatScreen from '../app/chat';
import WorkingHoursScreen from '../app/working-hours';
import NotificationsScreen from '../app/notifications';
import RequestsScreen from '../app/requests';
import NewRequestScreen from '../app/new-request';
import NewTaskScreen from '../app/new-task';
import AddTrackerScreen from '../app/add-tracker';
import CloseDayScreen from '../app/close-day';
import TaskDetailScreen from '../app/tasks/[id]';
import ReportsScreen from '../app/reports';
import TeamLiveScreen from '../app/team-live';
import SheetScreen from '../app/sheet';
import OrganisationScreen from '../app/organisation/index';
import OrganisationNodeScreen from '../app/organisation/[id]';

/**
 * Params the mocked useLocalSearchParams hands back. `let`, not a constant,
 * because each dynamic route needs its own id — set per case below.
 *
 * The name has to begin with "mock" or babel-jest rejects the module factory
 * above for referencing an out-of-scope variable.
 */
let mockRouteParams: Record<string, string> = { id: 't1' };

/** Fixed insets, so useResponsive does not wait on a real measurement. */
const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

function Wrapper({ children }: { children: ReactNode }) {
  // One client per screen, with retries off: a retry would turn a genuine
  // failure into a timeout and hide which screen broke.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return (
    <SafeAreaProvider initialMetrics={METRICS}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>
  );
}

// `render` is async in @testing-library/react-native v14 — awaiting it is not
// optional. Without the await, `screen` is never populated and every query
// fails with "render function has not been called", which looks like a broken
// screen rather than a broken test.
const renderScreen = (element: ReactElement) => render(<Wrapper>{element}</Wrapper>);

describe('every screen mounts and loads', () => {
  /**
   * [name, element, text that only appears once loaded, route params].
   *
   * Every row carries params even where the screen reads none. With `it.each`
   * and an array table, jest binds exactly the values a row holds — so a
   * three-value row against this four-parameter callback makes jest read the
   * fourth parameter as a `done` callback and wait 15s for something that is
   * never called. Uniform arity is not tidiness here; it is the difference
   * between the suite passing and eighteen bogus timeouts.
   */
  const cases: [string, ReactElement, string | RegExp, Record<string, string>][] = [
    ['Today', <TodayScreen />, /Good morning/, { id: 't1' }],
    ['Team', <TeamScreen />, 'Departments', { id: 't1' }],
    ['More', <MoreScreen />, 'Organisation chart', { id: 't1' }],
    ['Calendar', <CalendarScreen />, /Tap a day|Accounted/, { id: 't1' }],
    ['Activity history', <HistoryScreen />, /logged/, { id: 't1' }],
    ['Chat inbox', <ChatsScreen />, 'Technology & AI', { id: 't1' }],
    ['Chat thread', <ChatScreen />, /Can you take a look today/, { id: 't1' }],
    ['Working hours', <WorkingHoursScreen />, 'Scheduled each week', { id: 't1' }],
    ['Notifications', <NotificationsScreen />, /unread|All caught up/, { id: 't1' }],
    ['Requests', <RequestsScreen />, /Incoming/, { id: 't1' }],
    ['New request', <NewRequestScreen />, 'To which department', { id: 't1' }],
    ['New task', <NewTaskScreen />, 'Priority', { id: 't1' }],
    ['Add tracker', <AddTrackerScreen />, 'Category', { id: 't1' }],
    ['Close day', <CloseDayScreen />, /Accounted|unaccounted/, { id: 't1' }],
    ['Task detail', <TaskDetailScreen />, 'Native Vega Rey', { id: 't1' }],

    // Round 3.
    ['Reports', <ReportsScreen />, 'Work per day', { id: 't1' }],
    ['Team Live', <TeamLiveScreen />, 'Clocked in now', { id: 't1' }],
    // A row from the grid, not a column header: the header renders from a
    // constant and would be there even if no task ever arrived.
    ['Sheet view', <SheetScreen />, 'Billing export API', { id: 't1' }],
    ['Organisation', <OrganisationScreen />, 'Finance & Governance', { id: 't1' }],
    // A company, so the screen has children to list rather than taking the
    // leaf branch.
    ['Organisation node', <OrganisationNodeScreen />, 'Vega Rey Technologies', { id: 'm1' }],
  ];

  it.each(cases)(
    '%s renders its loaded content',
    async (_name, element, expected, params) => {
      mockRouteParams = params;
      const view = await renderScreen(element);
      // findAllByText, not findByText: several of these screens repeat the
      // matched copy once per row (a day card, a request), and the single
      // form fails on "found multiple elements" — which reads like a broken
      // screen when the screen is in fact rendering correctly.
      const found = await view.findAllByText(expected, {}, { timeout: 8000 });
      expect(found.length).toBeGreaterThan(0);
    },
    // Jest's own default is 5s, which would kill the test BEFORE the query
    // above times out — turning "no match" into a confusing timeout with no
    // rendered output to look at.
    15000,
  );
});
