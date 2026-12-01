/**
 * The organisation hierarchy: Industries → Ministers → Companies →
 * Departments → Employees.
 *
 * One recursive node type rather than five, because the five levels differ
 * only in their label and their depth. Five types would mean five list
 * screens and five near-identical rows; this is one of each.
 */
export type OrgNode = {
  /** Unique across the WHOLE tree — the organisation route addresses nodes by it. */
  id: string;
  name: string;
  /** One line under the name, e.g. "Leader · Eman Rey". */
  subtitle?: string;
  /** Marks the viewer's own department, which the row badges. */
  isYours?: boolean;
  /** Plural label for this node's children, e.g. "Departments". */
  childLabel?: string;
  /** Empty for a leaf. */
  children: OrgNode[];
};
