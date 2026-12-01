/** Requests sent between departments — the Team screen's "Request" action. */
export type RequestDirection = 'incoming' | 'outgoing';

export type RequestStatus = 'pending' | 'accepted' | 'declined';

export type DepartmentRequest = {
  id: string;
  /** 'incoming' = addressed to your department; 'outgoing' = sent by you. */
  direction: RequestDirection;
  departmentId: string;
  /** The other party's department name — sender when incoming, target when outgoing. */
  departmentName: string;
  subject: string;
  /** Who raised it. Only meaningful for incoming requests. */
  requesterName: string;
  createdAt: string;
  status: RequestStatus;
};

export type RequestInput = {
  departmentId: string;
  subject: string;
  /** Free text shown to the receiving department alongside the subject. */
  details?: string;
};
