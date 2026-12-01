/**
 * The organisation tree.
 *
 * One query for the whole tree, shared by every level of the drill-down: the
 * query key carries no node id, so pushing a level deep is a cache hit and
 * never a spinner. See src/api/organisation.ts for why the tree arrives whole.
 */
import { useQuery } from '@tanstack/react-query';
import * as organisationApi from '@/api/organisation';
import type { OrgNode } from '@/types';

export function useOrganisation() {
  return useQuery<OrgNode>({
    queryKey: ['organisation'],
    queryFn: organisationApi.getOrganisation,
    // The org chart does not change while you are reading it.
    staleTime: 5 * 60_000,
  });
}
