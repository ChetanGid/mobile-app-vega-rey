/** Time trackers: today's entries, and creating a new one. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as trackersApi from '@/api/trackers';
import type { Tracker, TrackerInput } from '@/types';

const trackersKey = ['trackers'] as const;

export function useTrackers() {
  return useQuery<Tracker[]>({
    queryKey: trackersKey,
    queryFn: trackersApi.listTrackers,
  });
}

export function useCreateTracker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TrackerInput) => trackersApi.createTracker(input),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: trackersKey });
      // A new tracker changes the day's totals, so the dashboard is stale too.
      void queryClient.invalidateQueries({ queryKey: ['dashboard', 'today'] });
    },
  });
}

export function useStopTracker() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, minutes }: { id: string; minutes: number }) =>
      trackersApi.stopTracker(id, minutes),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: trackersKey });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', 'today'] });
    },
  });
}
