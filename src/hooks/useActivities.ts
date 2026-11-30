/** Fetches the activity list, sorted by manual position. */
import { useQuery } from '@tanstack/react-query';
import * as activitiesApi from '@/api/activities';
import { queryKeys } from '@/lib/queryClient';
import { byPosition } from '@/utils/reorder';
import type { Activity } from '@/types';

export function useActivities() {
  return useQuery<Activity[]>({
    queryKey: queryKeys.activities.all,
    queryFn: activitiesApi.listActivities,
    select: (activities) => [...activities].sort(byPosition),
  });
}
