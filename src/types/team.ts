/** Live presence for the people in your department — what Team Live shows. */

/**
 * 'timer' is a strict subset of clocked in: someone on a timer is also at
 * work. Kept as one field rather than two booleans so an impossible state
 * (on a timer while off) cannot be represented.
 */
export type PresenceState = 'timer' | 'clocked' | 'off';

export type TeamMember = {
  id: string;
  name: string;
  /** "Department leader", "Engineer" — free text, not an enum. */
  role: string;
  state: PresenceState;
  /**
   * Seconds logged today AT THE MOMENT THE SNAPSHOT WAS TAKEN, not now. The
   * screen ticks it forward from here while the state is not 'off', the same
   * way a task's own timer does — see useElapsedSeconds for why that is
   * anchored to wall-clock time rather than counted a tick at a time.
   */
  loggedSeconds: number;
  /** The task their timer is on; null when clocked in without one. */
  taskTitle: string | null;
  /** Pre-formatted span, e.g. "09:00 – 18:00", or "Rest day". */
  scheduled: string;
  /** True for the signed-in user's own row. */
  isYou: boolean;
};

export type TeamPresence = {
  departmentName: string;
  members: TeamMember[];
};
