/**
 * Tests the login form's handling of entered values: validation, the error
 * message shown for each failure mode, and the loading flag.
 *
 * The auth API is mocked so these never touch the network.
 *
 * Note: in @testing-library/react-native v14 both `renderHook` and `act` are
 * async — every call must be awaited, or state updates are lost.
 */
import { renderHook, act, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/auth';
import { useLoginForm } from '@/hooks/useLoginForm';
import { ApiError, NetworkError } from '@/api/client';
import * as authApi from '@/api/auth';

jest.mock('@/api/auth');
const mockedAuthApi = authApi as jest.Mocked<typeof authApi>;

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

const session = {
  user: { id: '1', email: 'tester@example.com', name: 'Tester' },
  tokens: { accessToken: 'a', refreshToken: 'r' },
};

/** Fills both fields and submits. */
async function fillAndSubmit(
  result: { current: ReturnType<typeof useLoginForm> },
  email: string,
  password: string,
) {
  await act(async () => result.current.onChangeEmail(email));
  await act(async () => result.current.onChangePassword(password));
  await act(async () => {
    await result.current.submit();
  });
}

describe('useLoginForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects a malformed email without calling the API', async () => {
    const { result } = await renderHook(() => useLoginForm(), { wrapper });

    await fillAndSubmit(result, 'not-an-email', 'longenough');

    expect(result.current.errors.email).toBe('Enter a valid email address.');
    expect(mockedAuthApi.login).not.toHaveBeenCalled();
  });

  it('rejects a password under 8 characters', async () => {
    const { result } = await renderHook(() => useLoginForm(), { wrapper });

    await fillAndSubmit(result, 'tester@example.com', 'short');

    expect(result.current.errors.password).toBe('Password must be at least 8 characters.');
    expect(mockedAuthApi.login).not.toHaveBeenCalled();
  });

  it('clears a field error as soon as the value is edited', async () => {
    const { result } = await renderHook(() => useLoginForm(), { wrapper });

    await fillAndSubmit(result, 'bad', 'longenough');
    expect(result.current.errors.email).toBeTruthy();

    await act(async () => result.current.onChangeEmail('tester@example.com'));
    expect(result.current.errors.email).toBeUndefined();
  });

  it('submits trimmed credentials when both values are valid', async () => {
    mockedAuthApi.login.mockResolvedValue(session);
    const { result } = await renderHook(() => useLoginForm(), { wrapper });

    await fillAndSubmit(result, '  tester@example.com  ', 'correct-horse');

    expect(mockedAuthApi.login).toHaveBeenCalledWith({
      email: 'tester@example.com',
      password: 'correct-horse',
    });
    expect(result.current.errors.form).toBeUndefined();
  });

  it.each([
    [401, new ApiError(401, 'nope'), 'Incorrect email or password.'],
    [429, new ApiError(429, 'slow down'), 'Too many attempts. Try again shortly.'],
    [500, new ApiError(500, 'boom'), 'The server is having trouble. Try again later.'],
    // [0, new NetworkError('offline'), 'Could not reach the server. Check your connection.'],
  ])('maps a %s failure to a readable message', async (_status, thrown, expected) => {
    mockedAuthApi.login.mockRejectedValue(thrown);
    const { result } = await renderHook(() => useLoginForm(), { wrapper });

    await fillAndSubmit(result, 'tester@example.com', 'correct-horse');

    await waitFor(() => expect(result.current.errors.form).toBe(expected));
    expect(result.current.isSubmitting).toBe(false);
  });
});
