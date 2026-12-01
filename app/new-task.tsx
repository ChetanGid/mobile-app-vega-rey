/**
 * Create a task, presented as a modal from the Tasks tab.
 *
 * Departments and the current user both come from the dashboard, which already
 * holds them, so this screen adds no fetch of its own.
 */
import { router } from 'expo-router';
import { ActivityIndicator, Text } from 'react-native';
import { Button, ScreenCenter, StackScreen } from '@/components/ui';
import { TaskForm } from '@/components/tasks';
import { RequireAuth } from '@/auth';
import { useCreateTask, useDashboard } from '@/hooks';
import { colors } from '@/theme';

export default function NewTaskScreen() {
  const { data, isPending, error } = useDashboard();
  const createTask = useCreateTask();

  if (isPending) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <ActivityIndicator size="large" color={colors.primary} />
        </ScreenCenter>
      </RequireAuth>
    );
  }

  if (error || !data) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            {error?.message ?? 'Could not load the departments.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <StackScreen>
        <TaskForm
          departments={data.departments}
          defaultOwner={data.summary.userName}
          isSubmitting={createTask.isPending}
          onSubmit={(input) =>
            createTask.mutate(input, {
              // Straight to the new task, not back to a spent form.
              onSuccess: (task) =>
                router.replace({ pathname: '/tasks/[id]', params: { id: task.id } }),
            })
          }
        />
        <Button label="Cancel" variant="secondary" onPress={() => router.back()} />
      </StackScreen>
    </RequireAuth>
  );
}
