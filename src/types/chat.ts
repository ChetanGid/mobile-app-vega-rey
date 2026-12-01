/** Department chat: one thread, many messages. */
export type ChatMessage = {
  id: string;
  /** Display name of the author. Ignored for rendering when isMine is true. */
  authorName: string;
  /** Drives which side of the thread the bubble sits on. */
  isMine: boolean;
  text: string;
  sentAt: string;
};

/**
 * A row in the chat inbox. Separate from ChatThread because the list must not
 * carry every thread's full message history just to render a preview.
 */
export type ChatThreadSummary = {
  id: string;
  name: string;
  /** 'department' and 'person' threads are shown differently. */
  kind: 'department' | 'person';
  /** Last message, already prefixed with its author where that matters. */
  preview: string;
  /** ISO timestamp of the last message. */
  lastMessageAt: string;
  unreadCount: number;
};

export type ChatThread = {
  id: string;
  /** Thread title — a department name, or a person for a direct message. */
  name: string;
  /** Pre-formatted member line, e.g. "Eman Rey, you and 3 others". */
  memberSummary: string;
  /** Count the More menu's badge is derived from. */
  unreadCount: number;
  messages: ChatMessage[];
};
