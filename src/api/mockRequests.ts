/**
 * In-memory department-request backend — no network.
 * Department ids match those in mockDashboard.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { DepartmentRequest, RequestInput } from '@/types';

const LATENCY_MS = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

const DEPARTMENT_NAMES: Record<string, string> = {
  d1: 'Technology & AI',
  d2: 'Finance & Treasury',
  d3: 'Human Resources',
  d4: 'Legal & Compliance',
  d5: 'Marketing & Business Growth',
  d6: 'Operations',
  d7: 'Strategy & R&D',
};

let requests: DepartmentRequest[] = [
  {
    id: 'r1',
    direction: 'incoming',
    departmentId: 'd2',
    departmentName: 'Finance & Treasury',
    subject: 'API access for the billing export',
    requesterName: 'Eman Rey',
    createdAt: hoursAgo(1),
    status: 'pending',
  },
  {
    id: 'r2',
    direction: 'incoming',
    departmentId: 'd5',
    departmentName: 'Marketing & Business Growth',
    subject: 'Landing page performance review',
    requesterName: 'Eman Rey',
    createdAt: hoursAgo(26),
    status: 'pending',
  },
  {
    id: 'r3',
    direction: 'incoming',
    departmentId: 'd6',
    departmentName: 'Operations',
    subject: 'Device provisioning for 12 new staff',
    requesterName: 'Eman Rey',
    createdAt: hoursAgo(72),
    status: 'accepted',
  },
  {
    id: 'r4',
    direction: 'outgoing',
    departmentId: 'd4',
    departmentName: 'Legal & Compliance',
    subject: 'Data processing agreement review',
    requesterName: 'Chetan Kumar',
    createdAt: hoursAgo(48),
    status: 'pending',
  },
  {
    id: 'r5',
    direction: 'outgoing',
    departmentId: 'd3',
    departmentName: 'Human Resources',
    subject: 'Contractor onboarding for Q1',
    requesterName: 'Chetan Kumar',
    createdAt: hoursAgo(24 * 8),
    status: 'declined',
  },
];

let nextId = 6;

export async function listRequests(): Promise<DepartmentRequest[]> {
  await wait(LATENCY_MS);
  return requests.map((r) => ({ ...r }));
}

export async function respondToRequest(
  id: string,
  status: 'accepted' | 'declined',
): Promise<DepartmentRequest[]> {
  await wait(150);
  requests = requests.map((r) => (r.id === id ? { ...r, status } : r));
  return requests.map((r) => ({ ...r }));
}

export async function createRequest(input: RequestInput): Promise<DepartmentRequest> {
  await wait(LATENCY_MS);
  const created: DepartmentRequest = {
    id: `r${nextId++}`,
    direction: 'outgoing',
    departmentId: input.departmentId,
    departmentName: DEPARTMENT_NAMES[input.departmentId] ?? 'Unknown department',
    subject: input.subject,
    requesterName: 'Chetan Kumar',
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  requests = [...requests, created];
  return { ...created };
}
