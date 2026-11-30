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
