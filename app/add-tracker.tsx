/**
 * "Add tracker" — presented as a modal from the Today screen's quick actions.
 *
 * Lives on the ROOT stack, not inside (app), because `presentation: 'modal'`
 * is a Stack option and (app) is a Tabs navigator. That puts it outside the
 * (app) layout's auth gate, hence RequireAuth here.
 *
 * Composition only: the form owns its fields, the hook owns the request.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { Button, StackScreen } from '@/components/ui';
import { TrackerForm, type TrackerFormTask } from '@/components/trackers';
import { RequireAuth } from '@/auth';
import { useCreateTracker, useDashboard } from '@/hooks';
import type { TrackerInput } from '@/types';

export default function AddTrackerScreen() {
  // Opened from a task ("log time against this") or bare from Today.
  const { taskId } = useLocalSearchParams<{ taskId?: string }>();
  const { data } = useDashboard();
  const create = useCreateTracker();

  const found = taskId ? data?.tasks.find((task) => task.id === taskId) : undefined;
  const task: TrackerFormTask | null = found
    ? { id: found.id, title: found.title, priority: found.priority }
    : null;

  const save = (input: TrackerInput) => {
    create.mutate(input, {
      // Only dismiss on success — on failure the modal stays open with the
      // user's input intact rather than silently discarding it.
      onSuccess: () => router.back(),
    });
  };

  return (
    <RequireAuth>
      <StackScreen>
        <TrackerForm task={task} onSave={save} isSaving={create.isPending} />
        <Button label="Cancel" variant="secondary" onPress={() => router.back()} />
      </StackScreen>
    </RequireAuth>
  );
}
