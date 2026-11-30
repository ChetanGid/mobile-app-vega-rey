/**
 * Department-request endpoints. While env.mockApi is on (the default in
 * development) these serve from ./mockRequests and make no network request.
 *
 * TODO: align paths and response shapes with the Node API.
 */
import { api } from './client';
import { env } from '@/config/env';
import * as mock from './mockRequests';
import type { DepartmentRequest, RequestInput, RequestStatus } from '@/types';

export function listRequests(): Promise<DepartmentRequest[]> {
  if (env.mockApi) return mock.listRequests();
  return api.get<DepartmentRequest[]>('/requests');
}

export function respondToRequest(
  id: string,
  status: Exclude<RequestStatus, 'pending'>,
): Promise<DepartmentRequest[]> {
  if (env.mockApi) return mock.respondToRequest(id, status);
  return api.post<DepartmentRequest[]>(`/requests/${id}/respond`, { status });
}

export function createRequest(input: RequestInput): Promise<DepartmentRequest> {
  if (env.mockApi) return mock.createRequest(input);
  return api.post<DepartmentRequest>('/requests', input);
}
