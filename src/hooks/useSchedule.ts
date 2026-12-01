/** The user's working-hours schedule, and saving an edited week. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as scheduleApi from '@/api/schedule';
import type { Schedule, WeekSchedule } from '@/types';

const scheduleKey = ['schedule'] as const;

export function useSchedule() {
  return useQuery<Schedule>({
    queryKey: scheduleKey,
    queryFn: scheduleApi.getSchedule,
  });
}

export function useSaveSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (week: WeekSchedule) => scheduleApi.saveSchedule(week),
    onSuccess: (saved) => {
      queryClient.setQueryData(scheduleKey, saved);
      // Which days count as working days feeds the day's gap calculation.
      void queryClient.invalidateQueries({ queryKey: ['dashboard', 'today'] });
    },
  });
}
