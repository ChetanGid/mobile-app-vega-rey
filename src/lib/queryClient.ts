/**
 * The app's single QueryClient. Mounted once in app/_layout.tsx.
 *
 * Mobile-specific defaults: retry network blips but never retry a 4xx, and
 * keep data a little stale so screen re-entry doesn't always refetch.
 */
import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/client';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status < 500) return false;
          return failureCount < 2;
        },
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

/** Centralized query keys — avoids typo'd cache misses across hooks. */
export const queryKeys = {
  activities: {
    all: ['activities'] as const,
    detail: (id: string) => ['activities', id] as const,
  },
  auth: {
    me: ['auth', 'me'] as const,
  },
} as const;
