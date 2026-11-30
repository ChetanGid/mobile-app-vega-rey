/**
 * In-memory tracker backend — no network.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { Tracker, TrackerInput } from '@/types';

const LATENCY_MS = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let trackers: Tracker[] = [];
let nextId = 1;

export async function listTrackers(): Promise<Tracker[]> {
  await wait(LATENCY_MS);
  return trackers.map((t) => ({ ...t }));
}

export async function createTracker(input: TrackerInput): Promise<Tracker> {
  await wait(LATENCY_MS);
  const created: Tracker = {
    ...input,
    id: `tr${nextId++}`,
    createdAt: new Date().toISOString(),
    // A manual entry is complete on save; a timer keeps counting.
    isRunning: input.mode === 'timer',
  };
  trackers = [...trackers, created];
  return { ...created };
}

export async function stopTracker(id: string, minutes: number): Promise<Tracker> {
  await wait(150);
  trackers = trackers.map((t) => (t.id === id ? { ...t, isRunning: false, minutes } : t));
  const found = trackers.find((t) => t.id === id);
  if (!found) throw new Error(`No tracker with id ${id}`);
  return { ...found };
}
