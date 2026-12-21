// Hair try-out: four ways to make his characters' hair livelier, all code (docs/wip/hair.md).
// His models are untouched: at rest every hair voxel sits exactly where he drew it. Hair is found by his marker color.
// If he picks one, this moves into voxFigure in workshop/three/core.js (and a row in docs/3d-tricks.md).
export const HAIR = "#255359";
const key = (x, y, z) => `${x},${y},${z}`, SIDES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

/** What each hair voxel may do. `hair`, `solid` (the rest of the head): [[x, y, z]] in voxels (y up, +z the face).
 *  Gives [{ x, y, z, m, n, free }]: m = how loose it is (0: on the scalp; 1, 2, 3: further down a lock or the tail),
 *  n = the way out from the head (x, z), free = the open side a scalp voxel can puff toward ([axis, sign]) or null. */
export function hairCells(hair, solid, mid) {
  const S = new Set(solid.map((c) => key(c[0], c[1], c[2]))), H = new Map(hair.map((c) => [key(c[0], c[1], c[2]), c]));
  const depth = new Map(), todo = [];
  for (const c of hair) if (SIDES.some(([a, b, d]) => S.has(key(c[0] + a, c[1] + b, c[2] + d)))) { depth.set(key(c[0], c[1], c[2]), 0); todo.push(c); }
  while (todo.length) {
    const c = todo.shift(), d0 = depth.get(key(c[0], c[1], c[2]));
    for (const [a, b, d] of SIDES) { const k = key(c[0] + a, c[1] + b, c[2] + d); if (H.has(k) && !depth.has(k)) { depth.set(k, d0 + 1); todo.push(H.get(k)); } }
  }
  const bottom = Math.min(...solid.map((c) => c[1])), full = (x, y, z) => S.has(key(x, y, z)) || H.has(key(x, y, z));
  return hair.map(([x, y, z]) => {
    const d = depth.get(key(x, y, z)) ?? 2, m = Math.min(3, Math.max(0, d - 1) + (y < bottom ? 1 : 0));
    const len = Math.hypot(x, z - mid) || 1, n = len < 0.01 ? [0, -1] : [x / len, (z - mid) / len];
    let free = null;
    if (!m) {
      if (!full(x, y + 1, z)) free = [1, 1];
      else if (!full(x, y, z - 1)) free = [2, -1];
      else if (x && !full(x + Math.sign(x), y, z)) free = [0, Math.sign(x)];
    }
    return { x, y, z, m, n, free, az: Math.atan2(x, z - mid) };
  });
}

/** The two springs every head carries: `swing` (slow, loose) and `bounce` (quick). Each is a weight on a spring tied
 *  to the back of the head; how far it trails behind is what moves the hair. */
export function hairState() { return { p1: null, v1: [0, 0, 0], p2: null, v2: [0, 0, 0], swing: [0, 0, 0], bounce: [0, 0, 0] }; }
const SPRINGS = [["p1", "v1", (2 * Math.PI * 1.5) ** 2, 2 * 0.2 * 2 * Math.PI * 1.5], ["p2", "v2", (2 * Math.PI * 2.6) ** 2, 2 * 0.28 * 2 * Math.PI * 2.6]];
/** Move the springs on. `anchor`: the back of the head in the world (a THREE.Vector3), `quat`: the head's world
 *  rotation, `V`: one voxel's size. Leaves st.swing and st.bounce: how far each weight trails, in voxels, as the head sees it. */
export function stepHair(THREE, st, dt, anchor, quat, V) {
  const a = [anchor.x, anchor.y, anchor.z];
  for (const [P, Vl, k, c] of SPRINGS) {
    if (!st[P]) st[P] = a.slice();
    const p = st[P], v = st[Vl], n = Math.max(1, Math.ceil(dt / 0.008)), h = Math.min(dt, 0.05) / n;
    for (let s = 0; s < n; s++) for (let i = 0; i < 3; i++) { v[i] += (-k * (p[i] - a[i]) - c * v[i]) * h; p[i] += v[i] * h; }
    for (let i = 0; i < 3; i++) { const d = p[i] - a[i], lim = 2.2 * V; if (Math.abs(d) > lim) { p[i] = a[i] + Math.sign(d) * lim; v[i] *= 0.5; } }
  }
  const inv = quat.clone().invert(), w = new THREE.Vector3();
  st.swing = w.set(st.p1[0] - a[0], st.p1[1] - a[1], st.p1[2] - a[2]).applyQuaternion(inv).divideScalar(V).toArray();
  st.bounce = w.set(st.p2[0] - a[0], st.p2[1] - a[1], st.p2[2] - a[2]).applyQuaternion(inv).divideScalar(V).toArray();
}

const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/** Place and color one head's hair for this moment.
 *  o: { mesh, cells, st, V, neck, mid, t, phase, on: { swing, bounce, breeze, shine }, amount, color, wind: [x, z] as the head sees it, lightAz } */
export function drawHair(THREE, o, tmp) {
  const { mesh, cells, st, V, neck, mid, t, phase, on, amount: A } = o;
  const m4 = tmp.m4, pos = tmp.pos, scl = tmp.scl, q = tmp.q, col = tmp.col, base = tmp.base.set(o.color), white = tmp.white;
  const gust = 0.35 + 0.65 * Math.max(0, 0.5 + 0.5 * Math.sin(t * 0.7 + phase) + 0.35 * Math.sin(t * 1.9 + phase * 2.3)) / 1.35;
  const top = Math.max(...cells.map((c) => c.y));
  cells.forEach((c, j) => {
    let dx = 0, dy = 0, dz = 0, grow = 0;
    if (c.m) {
      if (on.swing) { dx += st.swing[0] * c.m * 0.8 * A; dz += st.swing[2] * c.m * 0.8 * A; }
      if (on.bounce) { const b = clamp(st.bounce[1], -0.6, 1.2); dy += b * c.m * 0.5 * A; const f = Math.max(0, b) * c.m * 0.35 * A; dx += c.n[0] * f; dz += c.n[1] * f; }
      if (on.breeze) { const k = c.m * 0.5 * A * gust * (0.55 + 0.45 * Math.sin(t * 5.2 - c.m * 1.3 + phase + c.x)); dx += o.wind[0] * k; dz += o.wind[1] * k; }
      const far = 0.85 * c.m, len = Math.hypot(dx, dz);
      if (len > far) { dx *= far / len; dz *= far / len; }
      const inward = dx * c.n[0] + dz * c.n[1];                         // never into the neck or the back: only out and sideways
      if (inward < 0) { dx -= c.n[0] * inward * 0.9; dz -= c.n[1] * inward * 0.9; }
      dy += 0.22 * Math.hypot(dx, dz);                                  // a lock swinging out also lifts a little
    } else if (c.free) {
      // a scalp voxel never leaves its place (no hole in the head): it only grows a little toward its open side
      if (on.bounce && c.free[0] === 1) grow += clamp(st.bounce[1] * 0.4 * A, -0.18, 0.55);
      if (on.breeze) grow += 0.3 * A * gust * Math.max(0, Math.sin(t * 4.1 + c.x * 1.7 + c.z * 1.1 + c.y * 0.6 + phase));
    }
    scl.set(1, 1, 1); pos.set((c.x + dx) * V, (c.y - neck + dy) * V, (c.z - mid + dz) * V);
    if (grow && c.free) { const [ax, s] = c.free; scl.setComponent(ax, 1 + grow); pos.setComponent(ax, pos.getComponent(ax) + s * grow * V / 2); }
    if (c.m) scl.multiplyScalar(1.02);                                  // a hair bigger, so no crack shows between swinging blocks
    mesh.setMatrixAt(j, m4.compose(pos, q, scl));
    col.copy(base);
    if (on.shine) {
      col.multiplyScalar(0.86 + 0.26 * hash(c.x, c.z));                 // strands: each column its own shade, top to tip
      const band = top - 1.7 + 0.3 * Math.sin(t * 0.9 + phase) + clamp(st.bounce[1], -1, 1) * 0.8 + dy;
      const ring = Math.exp(-(((c.y + dy - band) / 0.62) ** 2)), side = 0.2 + 0.8 * Math.max(0, Math.cos(c.az - o.lightAz));
      col.lerp(white, Math.min(0.6, 0.42 * A * ring * side));
    }
    mesh.setColorAt(j, col);
  });
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}
