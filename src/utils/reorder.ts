/** Pure array helpers used by the sortable list. No React, no side effects. */

/** Moves the item at `from` to `to`, returning a new array. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return next;
  next.splice(to, 0, moved);
  return next;
}

/** Reassigns sequential `position` values after a move. */
export function withSequentialPositions<T extends { position: number }>(items: readonly T[]): T[] {
  return items.map((item, index) => ({ ...item, position: index }));
}

export function byPosition<T extends { position: number }>(a: T, b: T): number {
  return a.position - b.position;
}
