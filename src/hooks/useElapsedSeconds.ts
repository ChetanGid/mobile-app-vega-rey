/**
 * Ticks once a second while `isRunning`, so a live timer re-renders without
 * the parent owning an interval. Returns the running total in seconds.
 *
 * Design constraints this satisfies:
 *
 *  1. The elapsed part is DERIVED from wall-clock time, not accumulated one
 *     tick at a time. Intervals are throttled or suspended while a phone app
 *     is backgrounded, so a `+1` per tick counter under-reports — leave the
 *     app for ten minutes and the timer has barely moved. Anchoring to a
 *     timestamp is correct however many ticks were dropped.
 *  2. Nothing impure runs during render: no `Date.now()`, no ref reads, and
 *     no `setState` in an effect body. All three are React-compiler errors,
 *     and the version that synced state inside an effect also caused a
 *     cascading render on every baseline change.
 *
 * `startSeconds` is the server-side total; `extra` is only ever the seconds
 * accrued since this effect last anchored, so the two never double-count.
 */
import { useEffect, useState } from 'react';

export function useElapsedSeconds(startSeconds: number, isRunning: boolean): number {
  const [extra, setExtra] = useState(0);

  useEffect(() => {
    if (!isRunning) return;

    const anchorAt = Date.now();
    const update = () => setExtra(Math.floor((Date.now() - anchorAt) / 1000));

    // Zero `extra` on the next macrotask rather than synchronously here, which
    // would be a setState inside the effect body. Without this the previous
    // anchor's value would stay on screen for up to a second after the server
    // total changes, making the clock appear to jump backwards.
    const reset = setTimeout(update, 0);
    const id = setInterval(update, 1000);

    return () => {
      clearTimeout(reset);
      clearInterval(id);
    };
  }, [isRunning, startSeconds]);

  // When stopped, the server total is the whole answer.
  return isRunning ? startSeconds + extra : startSeconds;
}
