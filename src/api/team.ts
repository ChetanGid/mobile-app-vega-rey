/**
 * Team-presence endpoints. While env.mockApi is on (the default in
 * development) these serve from ./mockTeam and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockTeam';
import type { TeamPresence } from '@/types';

export function getTeamPresence(): Promise<TeamPresence> {
  if (env.mockApi) return mock.getTeamPresence();
  return api.get<TeamPresence>('/team/presence');
}
