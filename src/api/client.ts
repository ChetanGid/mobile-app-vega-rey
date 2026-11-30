/**
 * The single fetch wrapper every request goes through.
 *
 * Responsibilities:
 *  - prefix `env.apiUrl` and send/parse JSON
 *  - attach the bearer token
 *  - on 401: refresh the token ONCE, then replay the original request
 *  - throw typed errors (ApiError / NetworkError) instead of returning them
 *
 * The auth layer injects its token callbacks via `configureApiAuth` so this
 * module never imports the auth context (which would be a cycle).
 */
import { env } from '@/config/env';
import type { ApiErrorBody } from '@/types/api';

/** Non-2xx response from the API. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly body?: ApiErrorBody;

  constructor(status: number, message: string, body?: ApiErrorBody) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code;
    this.body = body;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

/** Request never reached the API (offline, DNS, TLS, timeout). */
export class NetworkError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'NetworkError';
    this.cause = cause;
  }
}

type AuthHooks = {
  /** Current access token, or null when signed out. */
  getAccessToken: () => string | null;
  /** Exchange the refresh token for a new access token. Return null to give up. */
  refreshAccessToken: () => Promise<string | null>;
  /** Called when refresh fails — the auth layer should sign the user out. */
  onAuthFailure: () => void;
};

let authHooks: AuthHooks = {
  getAccessToken: () => null,
  refreshAccessToken: async () => null,
  onAuthFailure: () => {},
};

/** Called once by the auth provider on mount. */
export function configureApiAuth(hooks: AuthHooks): void {
  authHooks = hooks;
}

/** De-duplicates concurrent refreshes so N parallel 401s trigger one refresh. */
let refreshInFlight: Promise<string | null> | null = null;

function refreshOnce(): Promise<string | null> {
  refreshInFlight ??= authHooks
    .refreshAccessToken()
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

export type RequestOptions = Omit<RequestInit, 'body'> & {
  /** Serialized to JSON automatically. */
  body?: unknown;
  /** Skip the Authorization header (login, register, refresh). */
  skipAuth?: boolean;
  /** Abort after this many ms. */
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 15_000;

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const { body, skipAuth, timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...rest } = options;

  const token = skipAuth ? null : authHooks.getAccessToken();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(`${env.apiUrl}${path}`, {
      ...rest,
      signal: options.signal ?? controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new NetworkError(`Request to ${path} timed out`, error);
    }
    throw new NetworkError(`Could not reach the API at ${env.apiUrl}`, error);
  } finally {
    clearTimeout(timeout);
  }
}

/** Make a JSON request. Throws ApiError / NetworkError; resolves with the parsed body. */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(path, options);

  // One refresh-and-retry attempt, only for authenticated requests.
  if (response.status === 401 && !options.skipAuth) {
    const newToken = await refreshOnce();
    if (newToken) {
      response = await send(path, options);
    } else {
      authHooks.onAuthFailure();
    }
  }

  const parsed = await parseBody(response);

  if (!response.ok) {
    const errorBody = (typeof parsed === 'object' && parsed !== null ? parsed : undefined) as
      | ApiErrorBody
      | undefined;
    throw new ApiError(
      response.status,
      errorBody?.message ?? `${options.method ?? 'GET'} ${path} failed (${response.status})`,
      errorBody,
    );
  }

  return parsed as T;
}

/** Thin verb helpers so endpoint modules read cleanly. */
export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    apiFetch<T>(path, { ...options, method: 'DELETE' }),
} as const;
