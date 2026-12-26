// The tonsure of the monks and friars of the West (his note, Dec 26, 2026): the crown shaved, a ring of hair round it. One rule for
// any of his figures: it takes the crown of hair off a frame's cells ([x, y, z, color], z toward us) and builds the style there.
export const TONSURES = {
  today:  { name: 'Today', about: 'The hair the monks have now.' },
  band:   { name: 'Band and dome', about: 'A forehead, a ring of hair, and a bald dome on top. One block taller than today.' },
  bandlow: { name: 'Band and low dome', about: 'A forehead, a ring of hair, and a gentle bald top only half a block high.' },
  fringe: { name: 'Fringe and dome', about: 'The ring sits low, like a fringe over the eyes, with the bald dome above it.' },
  low:    { name: 'Fringe and low dome', about: 'A low ring over the eyes, and a gentle bald top only half a block high.' },
  wide:   { name: 'Fringe and big dome', about: 'The same low ring, with a rounder, wider bald head.' },
  flat:   { name: 'Fringe, flat top', about: 'A low ring and no dome, so the head is one block shorter.' },
  crown:  { name: 'Shaved crown', about: 'From the front it looks like normal hair. The bald spot shows from above.' },
  irish:  { name: 'Irish tonsure', about: 'The old Irish way: the front is shaved from ear to ear, and the back stays long. Used until about the 700s.' },
};
const lc = (c) => String(c).toLowerCase();
/** One frame, with the style's hair. `look`: the figure's { hair, skin, eyes } as painted. Unknown style, or no eyes to be seen: the frame as it is. */
export function tonsure(frame, style, look) {
  const eyes = frame.filter((c) => lc(c[3]) === lc(look.eyes));
  if (!TONSURES[style] || style === 'today' || eyes.length < 2) return frame;
  const ex = eyes.map((c) => c[0]), mx = (Math.min(...ex) + Math.max(...ex)) / 2, ey = Math.max(...eyes.map((c) => c[1])), fz = Math.max(...eyes.map((c) => c[2]));
  const ez = Math.min(...eyes.map((c) => c[2]));
  if (ez === fz) {                                                  // he lies on his back: the crown is the far end of his head, under the fringe
    const hairs = frame.filter((c) => lc(c[3]) === lc(look.hair)), end = Math.min(...hairs.map((c) => c[2])), up = Math.max(...hairs.map((c) => c[1]));
    return frame.map((c) => (hairs.includes(c) && c[2] === end && c[1] < up && Math.abs(c[0] - mx) < 2 ? [c[0], c[1], c[2], look.skin, ...c.slice(4)] : c));
  }
  const at = (c) => [c[0] - mx, c[1] - ey, fz - c[2]];               // from the middle of the face: across -2…2, up from the eyes, back from the face 0…3
  // his hair as painted: the commonest color on top of his head (Benedict's gray isn't the look's hair, that is his beard)
  const count = {};
  for (const c of frame) { const [x, u, d] = at(c), k = lc(c[3]); if (u >= 1 && Math.abs(x) <= 2 && d >= 0 && d <= 3 && k !== lc(look.skin)) count[k] = (count[k] ?? 0) + 1; }
  const hair = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] ?? lc(look.hair);
  const out = frame.filter((c) => { const [, u] = at(c); return !(u >= 1 && (lc(c[3]) === hair || lc(c[3]) === lc(look.skin))); });
  const have = new Set(out.map((c) => at(c).join())), put = (x, u, d, c) => { const k = [x, u, d].join(); if (!have.has(k)) { have.add(k); out.push([x + mx, ey + u, fz - d, c]); } };
  const each = (x0, x1, d0, d1, f) => { for (let x = x0; x <= x1; x++) for (let d = d0; d <= d1; d++) f(x, d); }, H = hair, K = look.skin;
  const ring = (u, front) => each(-2, 2, 0, 3, (x, d) => put(x, u, d, x === -2 || x === 2 || d === 3 || (d === 0 && front) ? H : K));
  const dome = (u) => each(-1, 1, 1, 2, (x, d) => put(x, u, d, K));
  if (style === 'band') { ring(1, false); ring(2, true); dome(3); }
  if (style === 'bandlow') { ring(1, false); ring(2, true); dome(2.5); }
  if (style === 'fringe') { ring(1, true); dome(2); }
  if (style === 'low') { ring(1, true); dome(1.5); }
  if (style === 'wide') { ring(1, true); each(-2, 2, 0, 3, (x, d) => { if (Math.abs(x) < 2 || (d > 0 && d < 3)) put(x, 2, d, K); }); }
  if (style === 'flat') ring(1, true);
  if (style === 'crown') { ring(1, false); ring(2, true); }
  if (style === 'irish') { each(-2, 2, 0, 3, (x, d) => put(x, 1, d, d >= 2 || (Math.abs(x) === 2 && d === 1) ? H : K)); each(-2, 2, 2, 3, (x, d) => put(x, 2, d, H)); each(-1, 1, 1, 1, (x, d) => put(x, 2, d, K)); }
  return out;
}
