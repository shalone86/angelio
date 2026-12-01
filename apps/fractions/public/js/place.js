// Number-line spots ("tap where it goes"): pure helpers so the tolerance can be tested in Node.
// q = { n: jumps per whole, max: line length in wholes, tk: the answer, in jumps (so the value is tk / n), ticks: are the jumps drawn }.

/** How far a tap may be from the answer, in wholes. With the jumps drawn the tap snaps to one, so only the exact jump counts. */
export const TOLERANCE = 0.06;

/** Snap a value (0 … max) to the nearest jump. */
export const snapTo = (q, x) => Math.round(Math.min(q.max, Math.max(0, x)) * q.n) / q.n;

/** Is the tapped value x close enough to the answer? */
export function inTolerance(q, x) {
  const target = q.tk / q.n;
  if (q.ticks) return Math.abs(snapTo(q, x) - target) < 1e-9;
  return Math.abs(x - target) <= TOLERANCE;
}
