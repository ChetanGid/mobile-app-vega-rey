/** The tracker's core domain object. Mirror of the API's activity resource. */
export type ActivityStatus = 'todo' | 'in_progress' | 'done';

export type Activity = {
  id: string;
  title: string;
  description?: string;
  status: ActivityStatus;
  /** Manual sort position, owned by the drag-and-drop list. */
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type ActivityInput = Pick<Activity, 'title' | 'status'> &
  Partial<Pick<Activity, 'description'>>;

/** Payload sent when the user finishes dragging the list into a new order. */
export type ReorderActivitiesPayload = {
  /** Activity ids in their new top-to-bottom order. */
  orderedIds: string[];
};
