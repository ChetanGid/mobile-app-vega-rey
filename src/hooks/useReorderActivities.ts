/**
 * All drag-and-drop reorder logic lives here — the SortableActivityList
 * component only reports "item moved from A to B".
 *
 * The local reorder is applied optimistically so the list never snaps back
 * under the user's finger, then persisted; a failure rolls the cache back.
 */
import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as activitiesApi from '@/api/activities';
import { queryKeys } from '@/lib/queryClient';
import { moveItem, withSequentialPositions } from '@/utils/reorder';
import type { Activity } from '@/types';

export function useReorderActivities() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (orderedIds: string[]) => activitiesApi.reorderActivities({ orderedIds }),

    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.activities.all });
      const previousList = queryClient.getQueryData<Activity[]>(queryKeys.activities.all);

      // Reflect the new order in the cache immediately.
      queryClient.setQueryData<Activity[]>(queryKeys.activities.all, (list) => {
        if (!list) return list;
        const byId = new Map(list.map((activity) => [activity.id, activity]));
        const reordered = orderedIds
          .map((id) => byId.get(id))
          .filter((activity): activity is Activity => activity !== undefined);
        return withSequentialPositions(reordered);
      });

      return { previousList };
    },

    onError: (_error, _orderedIds, context) => {
      if (context?.previousList) {
        queryClient.setQueryData(queryKeys.activities.all, context.previousList);
      }
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.activities.all });
    },
  });

  /** Called with the full new order (what DraggableFlatList hands back). */
  const reorder = useCallback(
    (ordered: readonly Activity[]) => {
      mutation.mutate(ordered.map((activity) => activity.id));
    },
    [mutation],
  );

  /** Convenience for index-based moves (e.g. accessibility "move up" actions). */
  const move = useCallback(
    (activities: readonly Activity[], from: number, to: number) => {
      if (from === to) return;
      reorder(moveItem(activities, from, to));
    },
    [reorder],
  );

  return { reorder, move, isReordering: mutation.isPending, error: mutation.error };
}
