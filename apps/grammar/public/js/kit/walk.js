// Walking by distance, not by time (kit/ master; every app carries an identical copy, `npm run kit-sync`).
// A hand-drawn walk cycle plays at its own fps (set per model on the Drawings page) but a game moves the character at a speed
// of its own, so slow-fps models skated. Here the frame comes from how FAR the character has walked: one full cycle per
// stride, so the feet stay planted whatever the speed (hurrying just steps faster) and a character who stops holds the frame.
// Pure math (no THREE), tested in hub/test/walk.test.js.

/** One full walk cycle covers this many "body sizes" of ground (a person's stride is about their height). */
export const STRIDE = 0.75; // (his characters are 8 voxels tall: a step is about 3 voxels, the swing of the feet in their 2-frame walks)
/** Per-model tweaks: slug -> stride factor replacing STRIDE (bigger = longer steps). Add a line when a model still skates. */
export const STRIDE_OVERRIDES = {};

/** Size of the model that sets its stride: its height, or 0.8 of its longer ground side for long animals. */
export function bodySize(b) { return Math.max(b?.h ?? 0, 0.8 * Math.max(b?.w ?? 0, b?.d ?? 0)) || 1; }

/** Bounds {w, h, d} (model units) of cells [[x, y, z, ...], ...] (y is up, as toScene gives them). */
export function boundsOf(cells) {
  if (!cells?.length) return { w: 0, h: 0, d: 0 };
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, y, z] of cells) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return { w: x1 - x0 + 1, h: y1 - y0 + 1, d: z1 - z0 + 1 };
}

/** Ground (model units) covered by ONE frame of the cycle: stride / frameCount. */
export function stepLength(slug, bounds, frameCount, overrides = STRIDE_OVERRIDES) {
  const f = overrides?.[slug] ?? STRIDE;
  return (f * bodySize(bounds)) / Math.max(1, frameCount);
}

/** Which frame to show after walking `dist` (same units as stepLen). */
export function walkFrame(dist, stepLen, count) {
  if (!(count > 1) || !(stepLen > 0)) return 0;
  const k = Math.floor(dist / stepLen) % count;
  return k < 0 ? k + count : k;
}

/** Remembers where a character was and adds up how far it walked: advance(x, z, scale, groundDx, groundDz) each frame.
 * `scale` is how many world units one model unit is (the group's scale times the pose's), so distance is in model units like
 * stepLength. When the ground itself moves under a character (a scrolling road), pass how far it moved this frame as
 * groundDx/groundDz: only the walk ON the ground counts. */
export function createWalker() {
  return {
    x: null, z: null, dist: 0,
    advance(x, z, scale = 1, groundDx = 0, groundDz = 0) {
      if (this.x !== null) this.dist += Math.hypot(x - this.x - groundDx, z - this.z - groundDz) / (scale || 1);
      this.x = x; this.z = z;
      return this.dist;
    },
  };
}

/** Tag a built pose group (userData.frames = one mesh per frame) with its stride, from the model's cells. */
export function tagWalk(g, slug, cells) {
  g.userData.walkStep = stepLength(slug, boundsOf(cells), g.userData.frames?.length || 1);
  return g;
}

/** Show the frame for the distance walked (a group tagged by tagWalk; others keep their time-based loop via `fallback`). */
export function showWalk(g, dist, fallback) {
  const fr = g?.userData?.frames;
  if (!(fr?.length > 1)) return;
  const step = g.userData.walkStep;
  if (!(step > 0)) { if (fallback) fallback(); return; }
  const k = walkFrame(dist, step, fr.length);
  fr.forEach((m, i) => { m.visible = i === k; });
}
