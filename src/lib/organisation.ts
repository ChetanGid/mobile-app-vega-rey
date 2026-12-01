/**
 * Walking the organisation tree. Pure — no React, no API — so the drill-down
 * can be tested without a renderer.
 */
import type { OrgNode } from '@/types';

export type OrgLocation = {
  node: OrgNode;
  /** Root first, the node itself last. Drives the breadcrumb trail. */
  trail: OrgNode[];
};

/**
 * Depth-first search for a node by id, returning the trail that reaches it.
 *
 * Ids are unique across the whole tree, which is what lets the organisation
 * route address any level with a single `[id]` segment instead of one route
 * per level. Returns null for an id that is not in the tree — a stale deep
 * link, which the screen reports rather than crashing on.
 */
export function findOrgNode(root: OrgNode, id: string): OrgLocation | null {
  if (root.id === id) return { node: root, trail: [root] };

  for (const child of root.children) {
    const found = findOrgNode(child, id);
    if (found) return { node: found.node, trail: [root, ...found.trail] };
  }

  return null;
}

/**
 * "3 departments" / "Person" — the caption above a level's list.
 *
 * A node with no children is a leaf whatever its childLabel says, so an empty
 * department reads "Person"... which would be wrong. Hence the distinction:
 * a leaf that declares a childLabel is an EMPTY level, not a person.
 */
export function levelLabel(node: OrgNode): string {
  if (node.children.length > 0) {
    const label = (node.childLabel ?? 'items').toLowerCase();
    return `${node.children.length} ${label}`;
  }
  if (node.childLabel) return `No ${node.childLabel.toLowerCase()} yet`;
  return 'Person';
}

/** Initials for the square avatar. Drops short connectives like "of" and "&". */
export function orgInitials(name: string): string {
  return name
    .split(' ')
    .filter((part) => part.length > 2 || part === part.toUpperCase())
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
