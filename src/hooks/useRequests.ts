/** Department requests, split by direction, plus accept/decline. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as requestsApi from '@/api/requests';
import type { DepartmentRequest, RequestInput, RequestStatus } from '@/types';

const requestsKey = ['requests'] as const;

export function useRequests() {
  return useQuery<DepartmentRequest[]>({
    queryKey: requestsKey,
    queryFn: requestsApi.listRequests,
  });
}

/** Pending incoming requests — what the Incoming tab counts. */
export function usePendingIncomingCount(): number {
  const { data } = useRequests();
  return data
    ? data.filter((r) => r.direction === 'incoming' && r.status === 'pending').length
    : 0;
}

export function useRespondToRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: Exclude<RequestStatus, 'pending'>;
    }) => requestsApi.respondToRequest(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: requestsKey });
      const previous = queryClient.getQueryData<DepartmentRequest[]>(requestsKey);
      queryClient.setQueryData<DepartmentRequest[]>(requestsKey, (list) =>
        list?.map((r) => (r.id === id ? { ...r, status } : r)),
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(requestsKey, context.previous);
    },
    onSuccess: (list) => queryClient.setQueryData(requestsKey, list),
  });
}

export function useCreateRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RequestInput) => requestsApi.createRequest(input),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: requestsKey }),
  });
}
