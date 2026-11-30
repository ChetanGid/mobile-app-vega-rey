/**
 * Notification feed behind the bell in the Today header.
 *
 * Named AppNotification, not Notification: the DOM lib declares a global
 * `Notification`, so the bare name type-checks against the wrong thing on web
 * and in Jest without ever erroring.
 */
export type NotificationKind = 'task' | 'request' | 'timer' | 'day' | 'comment';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** ISO timestamp; the UI groups by day from this. */
  createdAt: string;
  read: boolean;
};
