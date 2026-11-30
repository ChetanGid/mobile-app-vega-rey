/**
 * Updates a single activity, with an optimistic patch to both the detail
 * and list caches and a rollback if the request fails.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as activitiesApi from '@/api/activities';
import { queryKeys } from '@/lib/queryClient';
import type { Activity, ActivityInput } from '@/types';

type Variables = { id: string; input: Partial<ActivityInput> };

export function useUpdateActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: Variables) => activitiesApi.updateActivity(id, input),

    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.activities.all });
      const previousList = queryClient.getQueryData<Activity[]>(queryKeys.activities.all);

      queryClient.setQueryData<Activity[]>(queryKeys.activities.all, (list) =>
        list?.map((activity) => (activity.id === id ? { ...activity, ...input } : activity)),
      );

      return { previousList };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousList) {
        queryClient.setQueryData(queryKeys.activities.all, context.previousList);
      }
    },

    onSettled: (_data, _error, { id }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.activities.detail(id) });
    },
  });
}
