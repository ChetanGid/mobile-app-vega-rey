/**
 * Auth state for the whole app: restores tokens on launch, exposes
 * signIn / signUp / signOut, and wires the API client's refresh hooks.
 *
 * `status` drives routing: 'loading' shows a splash, 'signedOut' sends the
 * user to (auth), 'signedIn' unlocks the (app) group.
 *
 * TODO: implement the bodies — this is the intended shape, not finished logic.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { configureApiAuth } from '@/api/client';
import * as authApi from '@/api/auth';
import { clearTokens, loadTokens, saveTokens } from './tokenStorage';
import type { AuthTokens, LoginCredentials, RegisterPayload, User } from '@/types';

export type AuthStatus = 'loading' | 'signedIn' | 'signedOut';

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signUp: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);

  /** Mirrored in a ref so the API client can read the token synchronously. */
  const tokensRef = useRef<AuthTokens | null>(null);

  const applySession = useCallback(async (tokens: AuthTokens, nextUser: User | null) => {
    tokensRef.current = tokens;
    await saveTokens(tokens);
    setUser(nextUser);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    tokensRef.current = null;
    await clearTokens();
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Give the API client synchronous token access + a refresh strategy.
  useEffect(() => {
    configureApiAuth({
      getAccessToken: () => tokensRef.current?.accessToken ?? null,
      refreshAccessToken: async () => {
        const refreshToken = tokensRef.current?.refreshToken;
        if (!refreshToken) return null;
        try {
          const next = await authApi.refresh(refreshToken);
          tokensRef.current = next;
          await saveTokens(next);
          return next.accessToken;
        } catch {
          return null;
        }
      },
      onAuthFailure: () => {
        void signOut();
      },
    });
  }, [signOut]);

  // Restore a previous session on cold start.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await loadTokens();
      if (cancelled) return;
      if (!stored) {
        setStatus('signedOut');
        return;
      }
      tokensRef.current = stored;
      try {
        const profile = await authApi.me();
        if (!cancelled) await applySession(stored, profile);
      } catch {
        if (!cancelled) await signOut();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applySession, signOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      signIn: async (credentials) => {
        const session = await authApi.login(credentials);
        await applySession(session.tokens, session.user);
      },
      signUp: async (payload) => {
        const session = await authApi.register(payload);
        await applySession(session.tokens, session.user);
      },
      signOut,
    }),
    [status, user, applySession, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
