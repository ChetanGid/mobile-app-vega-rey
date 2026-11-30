/**
 * Fake auth backend for testing the UI before the Node API exists.
 *
 * Active whenever env.mockApi is on, which is THE DEFAULT IN DEVELOPMENT,
 * so the app runs with no server and makes no network requests.
 * Opt out with MOCK_API=0. Always off for uat/production builds.
 *
 * Test accounts (any password of 8+ characters works unless listed):
 *   any valid email           -> signs in successfully
 *   wrong@example.com         -> 401, "Incorrect email or password."
 *   slow@example.com          -> succeeds after 3s, for testing the spinner
 *   boom@example.com          -> 500, for testing the server-error message
 *   offline@example.com       -> NetworkError, for testing the offline message
 *
 * DELETE THIS FILE and the `env.mockAuth` branches in api/auth.ts once the
 * real API is wired up.
 */
import { ApiError, NetworkError } from './client';
import type { AuthSession, AuthTokens, LoginCredentials, RegisterPayload, User } from '@/types';

const LATENCY_MS = 600;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeUser(email: string, name?: string): User {
  return {
    id: 'mock-user-1',
    email,
    name: name ?? email.split('@')[0] ?? 'Tester',
  };
}

function makeTokens(): AuthTokens {
  return {
    accessToken: `mock-access-${Date.now()}`,
    refreshToken: 'mock-refresh',
    expiresAt: Date.now() + 15 * 60_000,
  };
}

/** Simulates the failure cases so every branch of the UI is reachable. */
async function simulate(email: string): Promise<void> {
  const address = email.trim().toLowerCase();

  if (address === 'offline@example.com') {
    await wait(LATENCY_MS);
    throw new NetworkError('Could not reach the API (mock).');
  }
  if (address === 'boom@example.com') {
    await wait(LATENCY_MS);
    throw new ApiError(500, 'Mock server error', { message: 'Mock server error' });
  }
  if (address === 'wrong@example.com') {
    await wait(LATENCY_MS);
    throw new ApiError(401, 'Invalid credentials', { message: 'Invalid credentials' });
  }
  await wait(address === 'slow@example.com' ? 3000 : LATENCY_MS);
}

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  await simulate(credentials.email);
  return { user: makeUser(credentials.email), tokens: makeTokens() };
}

export async function register(payload: RegisterPayload): Promise<AuthSession> {
  await simulate(payload.email);
  return { user: makeUser(payload.email, payload.name), tokens: makeTokens() };
}

export async function refresh(): Promise<AuthTokens> {
  await wait(LATENCY_MS);
  return makeTokens();
}

export async function me(): Promise<User> {
  await wait(LATENCY_MS);
  return makeUser('tester@example.com');
}

export async function logout(): Promise<void> {
  await wait(100);
}
