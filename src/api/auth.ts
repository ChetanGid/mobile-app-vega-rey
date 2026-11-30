/**
 * Auth endpoints. These are the only requests that bypass the bearer header
 * (`skipAuth`), since they are what produce the token in the first place.
 *
 * While env.mockApi is on (the default in development) these use the
 * in-memory backend in ./mockAuth and make no network request.
 * Remove the `env.mockApi` branches and mockAuth.ts once the API is wired up.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockAuth';
import type { AuthSession, AuthTokens, LoginCredentials, RegisterPayload, User } from '@/types';

export function login(credentials: LoginCredentials): Promise<AuthSession> {
  if (env.mockApi) return mock.login(credentials);
  return api.post<AuthSession>('/auth/login', credentials, { skipAuth: true });
}

export function register(payload: RegisterPayload): Promise<AuthSession> {
  if (env.mockApi) return mock.register(payload);
  return api.post<AuthSession>('/auth/register', payload, { skipAuth: true });
}

/** Exchanges a refresh token for a fresh access token. Must not retry on 401. */
export function refresh(refreshToken: string): Promise<AuthTokens> {
  if (env.mockApi) return mock.refresh();
  return api.post<AuthTokens>('/auth/refresh', { refreshToken }, { skipAuth: true });
}

export function me(): Promise<User> {
  if (env.mockApi) return mock.me();
  return api.get<User>('/auth/me');
}

export function logout(refreshToken: string): Promise<void> {
  if (env.mockApi) return mock.logout();
  return api.post<void>('/auth/logout', { refreshToken });
}
