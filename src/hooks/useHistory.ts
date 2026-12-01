/** Logged time by day, the month rollups the calendar needs, and gap assignment. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as historyApi from '@/api/history';
import type { AssignGapPayload, DayRollup, HistoryDay } from '@/types';

const historyKey = ['history'] as const;

export function useHistory() {
  return useQuery<HistoryDay[]>({
    queryKey: historyKey,
    queryFn: historyApi.listHistory,
  });
}

/** `month` is zero-based, matching JavaScript's Date. */
export function useMonthRollups(year: number, month: number) {
  return useQuery<DayRollup[]>({
    queryKey: ['history', 'month', year, month],
    queryFn: () => historyApi.getMonthRollups(year, month),
  });
}

export function useAssignGap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignGapPayload) => historyApi.assignGap(payload),
    onSuccess: (list) => {
      queryClient.setQueryData(historyKey, list);
      // The month grid and the day totals both change, and neither is derivable
      // from the list without re-reading it.
      void queryClient.invalidateQueries({ queryKey: ['history', 'month'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', 'today'] });
    },
  });
}
