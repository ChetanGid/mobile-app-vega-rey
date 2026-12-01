/**
 * Organisation endpoints. While env.mockApi is on (the default in development)
 * these serve from ./mockOrganisation and make no network request.
 *
 * The WHOLE tree comes back in one request, rather than a page of children per
 * level. At this size (two industries, three companies, seven departments) that
 * is a few kilobytes, and it makes drilling in instant and breadcrumbs free —
 * both of which otherwise need a request per tap. If the tree ever grows to
 * thousands of employees this becomes a per-level endpoint, and
 * src/lib/organisation.ts is where the walking logic to replace lives.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockOrganisation';
import type { OrgNode } from '@/types';

export function getOrganisation(): Promise<OrgNode> {
  if (env.mockApi) return mock.getOrganisation();
  return api.get<OrgNode>('/organisation');
}
