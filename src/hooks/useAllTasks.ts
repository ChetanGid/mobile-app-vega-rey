/** Every task in the organisation — Sheet view's source. */
import { useQuery } from '@tanstack/react-query';
import * as tasksApi from '@/api/tasks';
import type { Task } from '@/types';

export function useAllTasks() {
  return useQuery<Task[]>({
    queryKey: ['tasks', 'all'],
    queryFn: tasksApi.listAllTasks,
  });
}
