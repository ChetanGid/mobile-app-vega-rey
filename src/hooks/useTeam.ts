/**
 * Live presence for your department.
 *
 * Refetched on an interval because the screen's promise is that it is live.
 * The per-row clocks tick locally from the snapshot (see TeamMember.loggedSeconds),
 * so this interval only has to catch someone starting or stopping — a minute
 * is soon enough for that, and it keeps the screen off the network.
 */
import { useQuery } from '@tanstack/react-query';
import * as teamApi from '@/api/team';
import type { TeamPresence } from '@/types';

const REFETCH_MS = 60_000;

export function useTeamPresence() {
  return useQuery<TeamPresence>({
    queryKey: ['team', 'presence'],
    queryFn: teamApi.getTeamPresence,
    refetchInterval: REFETCH_MS,
  });
}
