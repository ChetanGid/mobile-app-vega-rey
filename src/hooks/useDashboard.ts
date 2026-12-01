/** Dashboard data + the mutations the Today screen can fire. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as dashboardApi from '@/api/dashboard';
import type { CloseDayPayload, DashboardData, TaskInput } from '@/types';

const dashboardKey = ['dashboard', 'today'] as const;

export function useDashboard() {
  return useQuery<DashboardData>({
    queryKey: dashboardKey,
    queryFn: dashboardApi.getDashboard,
  });
}

export function useToggleTimer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => dashboardApi.toggleTimer(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: dashboardKey });
      const previous = queryClient.getQueryData<DashboardData>(dashboardKey);
      queryClient.setQueryData<DashboardData>(dashboardKey, (data) =>
        data
          ? {
              ...data,
              tasks: data.tasks.map((t) =>
                t.id === id ? { ...t, isRunning: !t.isRunning } : t,
              ),
            }
          : data,
      );
      return { previous };
    },
    onError: (_e, _id, context) => {
      if (context?.previous) queryClient.setQueryData(dashboardKey, context.previous);
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: dashboardKey }),
  });
}

export function useSetProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, progress }: { id: string; progress: number }) =>
      dashboardApi.setProgress(id, progress),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: dashboardKey }),
  });
}

export function useClockIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dashboardApi.clockIn,
    onSettled: () => void queryClient.invalidateQueries({ queryKey: dashboardKey }),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskInput) => dashboardApi.createTask(input),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: dashboardKey }),
  });
}

export function useCloseDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CloseDayPayload = {}) => dashboardApi.closeDay(payload),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: dashboardKey }),
  });
}
