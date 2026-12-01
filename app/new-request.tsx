/**
 * Compose a request, presented as a modal from Team and from Requests.
 *
 * Departments come from the dashboard, which already holds them, so this
 * screen adds no fetch of its own.
 */
import { router } from 'expo-router';
import { ActivityIndicator, Text } from 'react-native';
import { Button, ScreenCenter, StackScreen } from '@/components/ui';
import { RequestForm } from '@/components/requests';
import { RequireAuth } from '@/auth';
import { useCreateRequest, useDashboard } from '@/hooks';
import { colors } from '@/theme';

export default function NewRequestScreen() {
  const { data, isPending, error } = useDashboard();
  const createRequest = useCreateRequest();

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
        <RequestForm
          departments={data.departments}
          isSubmitting={createRequest.isPending}
          onSubmit={(input) =>
            createRequest.mutate(input, {
              // Replace the modal with the list, so Back does not return to a
              // form whose request has already been sent.
              onSuccess: () => router.replace('/requests'),
            })
          }
        />
        <Button label="Cancel" variant="secondary" onPress={() => router.back()} />
      </StackScreen>
    </RequireAuth>
  );
}
