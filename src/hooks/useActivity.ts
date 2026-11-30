/** Fetches one activity for the detail route. Seeds from the list cache when possible. */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as activitiesApi from '@/api/activities';
import { queryKeys } from '@/lib/queryClient';
import type { Activity } from '@/types';

export function useActivity(id: string) {
  const queryClient = useQueryClient();

  return useQuery<Activity>({
    queryKey: queryKeys.activities.detail(id),
    queryFn: () => activitiesApi.getActivity(id),
    enabled: Boolean(id),
    // Render instantly if the list already has this row.
    placeholderData: () =>
      queryClient
        .getQueryData<Activity[]>(queryKeys.activities.all)
        ?.find((activity) => activity.id === id),
  });
}
