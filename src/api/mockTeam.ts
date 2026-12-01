/**
 * In-memory team-presence backend — no network.
 *
 * Delete alongside the other src/api/mock*.ts files once the Node API exists.
 */
import type { TeamMember, TeamPresence } from '@/types';

const LATENCY_MS = 300;

/**
 * Chetan and Eman are the two people the rest of the mock backend knows about;
 * the other four are placeholder seats so the list has shape. Chetan's
 * loggedSeconds mirrors task t1 in mockDashboard — the two are separate
 * fixtures, so changing one means changing the other.
 */
const MEMBERS: TeamMember[] = [
  {
    id: 'p1',
    name: 'Chetan Kumar',
    role: 'Head agent',
    state: 'timer',
    loggedSeconds: 38707,
    taskTitle: 'Native Vega Rey',
    scheduled: '09:00 – 18:00',
    isYou: true,
  },
  {
    id: 'p2',
    name: 'Eman Rey',
    role: 'Department leader',
    state: 'timer',
    loggedSeconds: 14820,
    taskTitle: 'Billing export API',
    scheduled: '09:00 – 18:00',
    isYou: false,
  },
  {
    id: 'p3',
    name: 'Priya N.',
    role: 'Engineer',
    state: 'clocked',
    loggedSeconds: 7260,
    taskTitle: null,
    scheduled: '10:00 – 19:00',
    isYou: false,
  },
  {
    id: 'p4',
    name: 'Arjun M.',
    role: 'Engineer',
    state: 'off',
    loggedSeconds: 0,
    taskTitle: null,
    scheduled: '09:00 – 18:00',
    isYou: false,
  },
  {
    id: 'p5',
    name: 'Sara K.',
    role: 'Designer',
    state: 'off',
    loggedSeconds: 0,
    taskTitle: null,
    scheduled: 'Rest day',
    isYou: false,
  },
  {
    id: 'p6',
    name: 'Dev P.',
    role: 'QA',
    state: 'clocked',
    loggedSeconds: 2460,
    taskTitle: null,
    scheduled: '09:00 – 18:00',
    isYou: false,
  },
];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getTeamPresence(): Promise<TeamPresence> {
  await wait(LATENCY_MS);
  return {
    departmentName: 'Technology & AI',
    members: MEMBERS.map((member) => ({ ...member })),
  };
}
