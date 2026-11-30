/**
 * Fake activities backend — in-memory, no network.
 *
 * Active whenever env.mockApi is on (the default in development), so the
 * whole app runs with no server at all.
 *
 * Delete this file and the `env.mockApi` branches in api/activities.ts once
 * the real Node API exists.
 */
import type { Activity, ActivityInput, ReorderActivitiesPayload } from '@/types';

const LATENCY_MS = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function iso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 86_400_000).toISOString();
}

/** Module-level so edits survive navigation within a session. */
let activities: Activity[] = [
  {
    id: 'a1',
    title: 'Design the activity tracker',
    description: 'Sketch the list and detail screens.',
    status: 'done',
    position: 0,
    createdAt: iso(9),
    updatedAt: iso(3),
  },
  {
    id: 'a2',
    title: 'Wire up drag-and-drop reordering',
    description: 'Replace the web app @dnd-kit list with a native one.',
    status: 'in_progress',
    position: 1,
    createdAt: iso(7),
    updatedAt: iso(1),
  },
  {
    id: 'a3',
    title: 'Connect the Node REST API',
    description: 'Swap the mock backend for the real endpoints.',
    status: 'todo',
    position: 2,
    createdAt: iso(5),
    updatedAt: iso(0),
  },
];

export async function listActivities(): Promise<Activity[]> {
  await wait(LATENCY_MS);
  return activities.map((a) => ({ ...a }));
}

export async function getActivity(id: string): Promise<Activity> {
  await wait(LATENCY_MS);
  const found = activities.find((a) => a.id === id);
  if (!found) throw new Error(`No activity with id ${id}`);
  return { ...found };
}

export async function createActivity(input: ActivityInput): Promise<Activity> {
  await wait(LATENCY_MS);
  const created: Activity = {
    id: `a${Date.now()}`,
    title: input.title,
    description: input.description,
    status: input.status,
    position: activities.length,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  activities = [...activities, created];
  return { ...created };
}

export async function updateActivity(
  id: string,
  input: Partial<ActivityInput>,
): Promise<Activity> {
  await wait(LATENCY_MS);
  activities = activities.map((a) =>
    a.id === id ? { ...a, ...input, updatedAt: new Date().toISOString() } : a,
  );
  return getActivity(id);
}

export async function deleteActivity(id: string): Promise<void> {
  await wait(LATENCY_MS);
  activities = activities.filter((a) => a.id !== id);
}

export async function reorderActivities(
  payload: ReorderActivitiesPayload,
): Promise<Activity[]> {
  await wait(LATENCY_MS);
  const byId = new Map(activities.map((a) => [a.id, a]));
  activities = payload.orderedIds
    .map((id) => byId.get(id))
    .filter((a): a is Activity => a !== undefined)
    .map((a, index) => ({ ...a, position: index }));
  return activities.map((a) => ({ ...a }));
}
