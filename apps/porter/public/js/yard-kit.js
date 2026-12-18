// The pieces the gate's yards are built from (yard.js, yard-new.js): static scenery goes into two merged meshes per gate
// (one lit by the sun, one self-lit for windows and flames), so a hundred bushes cost two draw calls; the few living things
// (birds, bees, flags, water…) are real little meshes moved by `anims`, and falling things are one instanced mesh each.
// Nothing here allocates while the game runs. Coordinates are the gate's own (gate.js): the gate is at z = 0, outside is -z,
// the chapel is at x = 17, z = 17 and people walk from the gate to its door at (11.5, 17).

// ── the lanes people walk (gate.js: DOOR, PORTER_AT, CHAPEL_DOOR, OUT_EXIT, sendOn): nothing is built on them ──
export const LANES = {
  porter: { x: -8, z: 6 },                      // where you stand
  dog: { x: -3, z: 9 },                         // the dog sits near you
  chapelDoor: { x: 11.5, z: 17 },
  exits: [{ x: -28, z: -38 }, { x: 14, z: -72 }, { x: 28, z: -30 }], // brothers walk out to the garden, bakery and bell tower
};
const segDist = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(px - (ax + dx * k), pz - (az + dz * k));
};

export function seeded(str) {
  let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let s = ((h >>> 0) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// the six faces of a box: [normal, four corners] (counter-clockwise seen from outside)
const FACES = (() => {
  const out = [];
  for (const [n, u] of [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]]]) {
    const f = [-n[0], -n[1], -n[2]], r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]]; // right = forward × up
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [0, 1, 2].map((k) => n[k] * 0.5 + r[k] * a * 0.5 + u[k] * b * 0.5));
    out.push({ n, c });
  }
  return out;
})();

function makeBatch(THREE) {
  const parts = [];
  let cur = null;
  const col = new THREE.Color();
  const fresh = () => ({ pos: [], nor: [], rgb: [], idx: [], n: 0 });
  return {
    add(w, h, d, x, y, z, hex, ry = 0) {
      if (!cur || cur.n > 2600) { cur = fresh(); parts.push(cur); }
      col.set(hex);
      const cs = Math.cos(ry), sn = Math.sin(ry);
      for (const { n, c } of FACES) {
        const o = cur.pos.length / 3;
        for (const p of c) {
          const px = p[0] * w, pz = p[2] * d;
          cur.pos.push(px * cs + pz * sn + x, p[1] * h + y + h / 2, -px * sn + pz * cs + z);
          cur.nor.push(n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs);
          cur.rgb.push(col.r, col.g, col.b);
        }
        cur.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
      cur.n++;
    },
    build(material, parent) {
      for (const p of parts) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p.pos), 3));
        g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(p.nor), 3));
        g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(p.rgb), 3));
        g.setIndex(new THREE.BufferAttribute(new Uint16Array(p.idx), 1));
        parent.add(new THREE.Mesh(g, material));
      }
    },
    boxes: () => parts.reduce((s, p) => s + p.n, 0),
  };
}

/** A toolbox for one gate's yard. `group` is the gate's own group (a mirror image for the second player). */
export function makeKit({ THREE, group, id, night, two, mat, basicMat, box }) {
  const rnd = seeded(id);
  const anims = [], walls = [], placed = [];
  const sBatch = makeBatch(THREE), lBatch = makeBatch(THREE);
  const S = (w, h, d, x, y, z, hex, ry = 0) => sBatch.add(w, h, d, x, y, z, hex, ry);       // standing scenery (lit by the sun)
  const L = (w, h, d, x, y, z, hex, ry = 0) => lBatch.add(w, h, d, x, y, z, hex, ry);
  const extra = []; // more merged meshes with their own material (a see-through rainbow band)
  /** A merged mesh of blocks all in one material (e.g. half see-through): returns its `add`. */
  const merged = (material) => { const b = makeBatch(THREE); extra.push([b, material]); return (w, h, d, x, y, z, hex = "#ffffff", ry = 0) => b.add(w, h, d, x, y, z, hex, ry); };       // glowing scenery (windows, flames)
  const B = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, mat(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  const BL = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, basicMat(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  const G = (x = 0, y = 0, z = 0, parent = group) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const R = (a, b) => a + rnd() * (b - a);
  const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];

  // soft glow
  let tex = null;
  const sprites = new Map();
  const glowMat = (hex) => {
    if (!tex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); tex = new THREE.CanvasTexture(c);
    }
    if (!sprites.has(hex)) sprites.set(hex, new THREE.SpriteMaterial({ map: tex, color: hex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    return sprites.get(hex);
  };
  const halo = (x, y, z, size, hex = "#ffb347", parent = group) => { const s = new THREE.Sprite(glowMat(hex)); s.position.set(x, y, z); s.scale.set(size, size, 1); parent.add(s); return s; };
  /** A lamp's glow that breathes a little. At night it is big; by day only a hint. */
  const glow = (x, y, z, size, hex = "#ffb347", { day = 0.35, ph = rnd() * 9, parent = group } = {}) => {
    const s = halo(x, y, z, 1, hex, parent), k = night ? 1 : day;
    anims.push((t) => { s.scale.setScalar(size * k * (1 + 0.1 * Math.sin(t * 7 + ph) + 0.05 * Math.sin(t * 13 + ph * 2))); });
    return s;
  };
  const wall = (x, z, w, d = w) => walls.push({ x, z, w, d });
  /** A color as it looks at night (water and sand don't light themselves: darker and bluer). */
  const dim = (hex, k = 0.5) => { if (!night) return hex; const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = p(hex), b = p("#1c2a4a"); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

  // ── where things may stand ──
  const XR = two ? 15.4 : 24.5, XI = two ? 13.2 : 24.5, YL = two ? -15 : -23; // YL: how far left the courtyard is dressed // how far out each side may be dressed (two gates side by side share the screen: the other gate's yard starts at x = 16)
  const place = (x, z, r) => placed.push({ x, z, r });
  const nearPlaced = (x, z, r) => placed.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + r);
  const outsideOk = (x, z, r) => Math.abs(x) > 8.8 + r && (x < 0 ? -x < XR - r * 0.3 : x < XI - r * 0.3) && z < -5.5 - r && z > -64
    && LANES.exits.every((e) => Math.hypot(e.x - x, e.z - z) > 7 + r) && !nearPlaced(x, z, r);
  const yardOk = (x, z, r) => z > 3 + r && z < 27 && x > YL + r * 0.3 && x < (two ? 15.4 : 23) - r * 0.3
    && segDist(x, z, 0, 4, 7.5, 17) > r + 4.5 && segDist(x, z, 7.5, 17, 12, 17) > r + 4 && segDist(x, z, 0.8, 5, 10.5, 16) > r + 4
    && Math.hypot(x - LANES.porter.x, z - LANES.porter.z) > r + 5 && Math.hypot(x - LANES.dog.x, z - LANES.dog.z) > r + 4.5
    && !(x > 8.5 - r && x < 25.5 + r && z > 6.5 - r) && Math.hypot(x + 12, z - 14) > r + 5.8 && !nearPlaced(x, z, r);
  /** A free spot on the grass outside (a side picked at random) or in the courtyard; null if it can't find one. */
  const spot = (r, where = "out", side = 0) => {
    for (let i = 0; i < 60; i++) {
      const sx = side || (rnd() < 0.5 ? -1 : 1);
      const x = where === "out" ? sx * R(9 + r, sx > 0 ? XI : XR) : R(YL, two ? 15.4 : 23), z = where === "out" ? R(-7 - r, -62) : R(4 + r, 27);
      if (where === "out" ? outsideOk(x, z, r) : yardOk(x, z, r)) { place(x, z, r); return { x, z }; }
    }
    return null;
  };
  // ── neat rows outside (every style uses these: a row of trees along the path, a second row further out, a flower strip) ──
  const XA = two ? 11.6 : 12.5, XB = 19;  // the first and second row, as far from the path's middle
  const rowSpot = (x, z, r) => Math.abs(x) > 8.8 && (x < 0 ? -x < XR - r * 0.3 : x < XI - r * 0.3) && z < -6 && z > -64
    && LANES.exits.every((e) => Math.hypot(e.x - x, e.z - z) > 6) && !nearPlaced(x, z, r * 0.6);
  /** z = from, from-step, … down to `to` (the places along a row). */
  const zs = (from, to, step) => { const o = []; for (let z = from; z >= to - 1e-6; z -= step) o.push(z); return o; };
  /** Things at fixed x and z, the same on both sides (x and -x) unless `mirror: false` (then `xs` are signed). If a place is blocked
   * on either side it is left out on both. fn(x, z, index, side) where side is -1 (left) or 1; the index is the same for both. */
  const rows = (xs, zl, fn, { mirror = true, r = 1.4 } = {}) => {
    let n = 0;
    for (const z of zl) for (const ax of xs) {
      const pts = mirror ? [[-ax, z], [ax, z]] : [[ax, z]];
      if (pts.every(([x, zz]) => rowSpot(x, zz, r))) for (const [x, zz] of pts) { place(x, zz, r); fn(x, zz, n, x < 0 ? -1 : 1); }
      n++;
    }
  };
  /** A straight raised strip of flowers along the path (len long, centred on z). */
  const strip = (x, zc, len, cols, { w = 2.6, edge = "#8a7a60", soil = "#5a4030", step = 2, h = 1.2, stem = "#3f8a3a" } = {}) => {
    S(w, 0.7, len, x, 0, zc, edge); S(w - 0.7, 0.5, len - 0.7, x, 0.35, zc, soil);
    let i = 0;
    for (let z = zc + len / 2 - 1.2; z > zc - len / 2 + 0.6; z -= step, i++) for (const dx of [-0.55, 0.55]) { const c = cols[(i + (dx > 0 ? 1 : 0)) % cols.length]; S(0.2, h, 0.2, x + dx, 0.85, z, stem); S(0.7, 0.7, 0.7, x + dx, 0.85 + h, z, c); }
    for (let z = zc - len / 2; z <= zc + len / 2; z += 4) place(x, z, 1.4);
  };
  const many = (n, r, where, fn, side = 0) => { for (let i = 0; i < n; i++) { const p = spot(r, where, side); if (p) fn(p.x, p.z, i); } };
  /** Reserve ground (so nothing else is put on it). */
  const reserve = (x, z, r) => place(x, z, r);

  // ── trees and plants (all static) ──
  const roundTree = (x, z, { h = 4.5, r = 3.2, trunk = "#6b4a2a", c1 = "#4a8a48", c2 = "#5a9a58", c3 = null, solid = true, ry: ry0 = null } = {}) => {
    const ry = ry0 ?? rnd() * 1.5;
    S(1.3, h, 1.3, x, 0, z, trunk); S(2 * r, r * 1.1, 2 * r, x, h - 0.4, z, c1, ry); S(2 * r - 1.8, r * 0.9, 2 * r - 1.8, x, h + r * 1.1 - 0.9, z, c2, -ry);
    if (c3) S(r, r * 0.6, r, x, h + r * 2 - 1.6, z, c3, ry);
    if (solid) wall(x, z, 2.6);
  };
  const pineTree = (x, z, { c = "#2f6b3e", snow = null, h = 3, s = 1, solid = true } = {}) => {
    S(1.2, h, 1.2, x, 0, z, "#5a3b22");
    for (let i = 0; i < 4; i++) {
      const w = (5.4 - i * 1.3) * s, y = h - 0.3 + i * 2.2 * s;
      S(w, 2.5 * s, w, x, y, z, c, i * 0.4);
      if (snow) S(w + 0.1, 0.5, w + 0.1, x, y + 2.2 * s, z, snow, i * 0.4);
    }
    if (solid) wall(x, z, 2.8);
  };
  const tallTree = (x, z, { c = "#2f6b3e", h = 13, w = 2.6, trunk = "#5a3b22", solid = true } = {}) => { // cypress, poplar
    S(1, 2, 1, x, 0, z, trunk); S(w, h * 0.45, w, x, 1.5, z, c); S(w * 0.78, h * 0.35, w * 0.78, x, 1.5 + h * 0.45, z, c); S(w * 0.42, h * 0.25, w * 0.42, x, 1.5 + h * 0.8, z, c);
    if (solid) wall(x, z, 1.8);
  };
  const bush = (x, z, c1, c2, w = 5, dots = null) => {
    S(w, 4, w, x, 0, z, c1); S(w * 0.6, 3, w * 0.6, x + 0.5, 4, z, c2);
    if (dots) for (let i = 0; i < 5; i++) S(0.8, 0.8, 0.8, x + R(-w / 2, w / 2) * 0.9, R(1.5, 5), z + (rnd() < 0.5 ? -1 : 1) * (w / 2 + 0.05) * 0.99, pick(dots));
  };
  const flowers = (x, z, n, spread, cols, { stem = "#3f8a3a", h = 1.4, ground = null, y = 0, size = 0.7 } = {}) => {
    if (ground) S(spread * 2, 0.14, spread * 2, x, y, z, ground);
    for (let i = 0; i < n; i++) { const fx = x + R(-spread, spread), fz = z + R(-spread, spread), hh = h * R(0.7, 1.2); S(0.22, hh, 0.22, fx, y, fz, stem); S(size, size, size, fx, y + hh, fz, pick(cols), rnd()); }
  };
  /** A raised flower bed (w x d) with a stone edge. */
  const bed = (x, z, w, d, cols, { edge = "#8a7a60", soil = "#5a4030", n = 0, h = 1.1 } = {}) => {
    S(w, 0.8, d, x, 0, z, edge); S(w - 0.8, 0.6, d - 0.8, x, 0.4, z, soil);
    flowers(x, z, n || Math.round(w * d * 0.5), Math.min(w, d) / 2 - 0.9 + (Math.max(w, d) - Math.min(w, d)) / 2 * 0, cols, { h, y: 0.8, size: 0.65 });
  };
  /** A low wall of stone or hedge, `len` long (along z, or along x when `across`); people walk round it. */
  const lowWall = (x, z, len, across, c1, c2 = c1, h = 1.7) => {
    const ry = across ? Math.PI / 2 : 0; S(1.5, h, len, x, 0, z, c1, ry); S(1.8, 0.4, len + 0.2, x, h, z, c2, ry); wall(x, z, across ? len : 1.9, across ? 1.9 : len);
  };
  const rock = (x, z, s = 1, c = "#8d8a84", c2 = "#a39f98", solid = true) => {
    S(3 * s, 1.6 * s, 2.6 * s, x, 0, z, c, rnd() * 3); S(1.8 * s, 1.1 * s, 1.6 * s, x + 0.3 * s, 1.5 * s, z, c2, rnd() * 3);
    if (solid) wall(x, z, 2.8 * s, 2.6 * s);
  };
  const fence = (x0, z0, x1, z1, { post = "#8a6a44", rail = "#a98a5c", h = 2.2 } = {}) => { // a straight run (along x or z), posts every 3 units
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), n = Math.max(1, Math.round(len / 3)), ry = Math.atan2(dx, dz);
    for (let i = 0; i <= n; i++) S(0.5, h, 0.5, x0 + (dx * i) / n, 0, z0 + (dz * i) / n, post);
    for (const yy of [h * 0.35, h * 0.72]) S(0.3, 0.35, len, x0 + dx / 2, yy, z0 + dz / 2, rail, ry);
  };
  const lampPost = (x, z, { h = 6.5, pole = "#2f3138", flame = "#ffd27a", size = 7, hex = "#ffb347" } = {}) => {
    S(1.2, 0.7, 1.2, x, 0, z, "#6f727a"); S(0.5, h, 0.5, x, 0.7, z, pole); S(1.5, 1.7, 1.5, x, h + 0.7, z, pole); L(1.0, 1.1, 1.0, x, h + 1.0, z, flame); S(1.9, 0.4, 1.9, x, h + 2.4, z, pole);
    glow(x, h + 1.6, z, size, hex, { day: 0.3 });
  };
  const bench = (x, z, ry = 0, wood = "#8a5a2e") => { S(4, 0.5, 1.4, x, 1.3, z, wood, ry); S(0.5, 1.3, 1.2, x - Math.cos(ry) * 1.6, 0, z + Math.sin(ry) * 1.6, "#5a3e22"); S(0.5, 1.3, 1.2, x + Math.cos(ry) * 1.6, 0, z - Math.sin(ry) * 1.6, "#5a3e22"); S(4, 1.1, 0.4, x - Math.sin(ry) * 0.6, 1.8, z - Math.cos(ry) * 0.6, wood, ry); };
  const crate = (x, y, z, s, hex = "#9a6a3a", ry = 0) => { S(s, s, s, x, y, z, hex, ry); S(s + 0.1, 0.25, s + 0.1, x, y + s * 0.5 - 0.1, z, "#6a4a28", ry); };

  // ── things that move ──
  const wingOf = (parent, sx, w, d, hex, y = 0.8) => { const p = G(sx * 0.5, y, 0, parent); B(w, 0.12, d, sx * w / 2, 0, 0, hex, p); return p; };
  /** A little bird of blocks: { g, wings: [left, right] }. s = size. */
  function birdMesh(body = "#8a7a6a", { wing = body, belly = "#efe6d6", beak = "#f2a23a", s = 1, tail = body } = {}) {
    const g = G();
    B(1.1 * s, 0.9 * s, 1.7 * s, 0, 0.3 * s, 0, body, g); B(0.9 * s, 0.4 * s, 1.2 * s, 0, 0.2 * s, 0.1 * s, belly, g);
    B(0.8 * s, 0.8 * s, 0.8 * s, 0, 0.95 * s, 0.85 * s, body, g); B(0.3 * s, 0.25 * s, 0.45 * s, 0, 1.15 * s, 1.45 * s, beak, g); B(0.5 * s, 0.2 * s, 0.9 * s, 0, 0.7 * s, -1.2 * s, tail, g);
    return { g, wings: [wingOf(g, -1, 1.0 * s, 1.0 * s, wing, 0.95 * s), wingOf(g, 1, 1.0 * s, 1.0 * s, wing, 0.95 * s)], s };
  }
  const flap = (b, a) => { b.wings[0].rotation.z = -a; b.wings[1].rotation.z = a; };
  /** Birds sitting at `spots` ([x, y, z]) that now and then flutter up and land (on the same perch or another). */
  function perchers(spots, mk, { every = [3, 9], air = [0.9, 1.5], lift = 3.2 } = {}) {
    const bs = spots.map((p, i) => { const b = mk(i); b.g.position.set(p[0], p[1], p[2]); b.g.rotation.y = R(0, 6.28); flap(b, -1.25); return { b, at: i, to: i, t0: -1, dur: 1, next: R(0.5, every[1]), fx: p[0], fz: p[2], fy: p[1] }; });
    anims.push((t) => {
      for (const s of bs) {
        const b = s.b;
        if (s.t0 < 0) { if (t > s.next) { s.t0 = t; s.dur = R(air[0], air[1]); s.to = Math.floor(rnd() * spots.length); s.fx = b.g.position.x; s.fz = b.g.position.z; s.fy = b.g.position.y; } continue; }
        const u = (t - s.t0) / s.dur;
        if (u >= 1) { s.t0 = -1; s.at = s.to; const p = spots[s.to]; b.g.position.set(p[0], p[1], p[2]); flap(b, -1.25); s.next = t + R(every[0], every[1]); continue; }
        const p = spots[s.to], same = s.to === s.at, e = u * u * (3 - 2 * u);
        const x = same ? p[0] + Math.sin(u * 6.28) * 2.2 : s.fx + (p[0] - s.fx) * e, z = same ? p[2] + (1 - Math.cos(u * 6.28)) * 1.4 : s.fz + (p[2] - s.fz) * e;
        const y = (same ? p[1] : s.fy + (p[1] - s.fy) * e) + Math.sin(u * Math.PI) * lift;
        if (Math.hypot(x - b.g.position.x, z - b.g.position.z) > 0.002) b.g.rotation.y = Math.atan2(x - b.g.position.x, z - b.g.position.z);
        b.g.position.set(x, y, z); flap(b, Math.sin(t * 34 + s.at) * 0.9);
      }
    });
    return bs;
  }
  /** Small things that hop about on the ground inside a box (x0, x1, z0, z1) wherever `ok(x, z)` says it is free. */
  function hoppers(n, mk, [x0, x1, z0, z1], ok = () => true, { speed = 5, pause = [0.4, 2.2], hop = 0.9 } = {}) {
    const hs = Array.from({ length: n }, (_, i) => {
      const b = mk(i); let x = 0, z = 0, tries = 0; do { x = R(x0, x1); z = R(z0, z1); } while (!ok(x, z) && ++tries < 40);
      b.g.position.set(x, 0, z); return { b, x, z, tx: x, tz: z, wait: R(0, 2), ph: R(0, 6) };
    });
    anims.push((t, dt) => {
      for (const h of hs) {
        const g = h.b.g;
        if (h.wait > 0) { h.wait -= dt; g.position.y = 0; if (h.wait <= 0) { for (let k = 0; k < 12; k++) { const tx = h.x + R(-6, 6), tz = h.z + R(-5, 5); if (tx > x0 && tx < x1 && tz > z0 && tz < z1 && ok(tx, tz)) { h.tx = tx; h.tz = tz; break; } } } continue; }
        const dx = h.tx - h.x, dz = h.tz - h.z, d = Math.hypot(dx, dz);
        if (d < 0.2) { h.wait = R(pause[0], pause[1]); g.position.y = 0; continue; }
        const st = Math.min(d, speed * dt); h.x += (dx / d) * st; h.z += (dz / d) * st; h.ph += dt * 14;
        g.rotation.y = Math.atan2(dx, dz); g.position.set(h.x, Math.abs(Math.sin(h.ph)) * hop, h.z);
      }
    });
    return hs;
  }
  /** Something that wanders in the air around a centre (bees, butterflies, fireflies). */
  function floaters(n, mk, [cx, cy, cz], [rx, ry, rz], { speed = 1, flapRate = 30, amp = 0.9, ph0 = 0 } = {}) {
    const fs = Array.from({ length: n }, (_, i) => ({ b: mk(i), ph: ph0 + R(0, 6.28), sp: speed * R(0.7, 1.3), cx: cx + R(-0.5, 0.5) * rx * 0.5, cz: cz + R(-0.5, 0.5) * rz * 0.5, px: 0, pz: 0 }));
    anims.push((t) => {
      for (const f of fs) {
        const a = t * f.sp + f.ph, x = f.cx + Math.sin(a) * rx + Math.sin(a * 2.3) * rx * 0.25, z = f.cz + Math.cos(a * 0.8) * rz, y = cy + Math.sin(a * 1.9) * ry;
        if (Math.hypot(x - f.px, z - f.pz) > 0.001) f.b.g.rotation.y = Math.atan2(x - f.px, z - f.pz);
        f.b.g.position.set(x, y, z); f.px = x; f.pz = z; if (f.b.wings) flap(f.b, Math.sin(t * flapRate + f.ph) * amp);
      }
    });
    return fs;
  }
  const bee = () => { const g = G(); B(0.6, 0.55, 0.95, 0, 0, 0, "#f5c22c", g); B(0.64, 0.58, 0.28, 0, -0.01, -0.05, "#2b1d0e", g); B(0.45, 0.45, 0.3, 0, 0.05, 0.6, "#2b1d0e", g); return { g, wings: [wingOf(g, -1, 0.6, 0.45, "#ffffff", 0.5), wingOf(g, 1, 0.6, 0.45, "#ffffff", 0.5)] }; };
  const butterfly = (hex, hex2 = hex) => { const g = G(); B(0.2, 0.2, 0.9, 0, 0, 0, "#3b2410", g); return { g, wings: [wingOf(g, -1, 0.95, 1.0, hex, 0.15), wingOf(g, 1, 0.95, 1.0, hex2, 0.15)] }; };
  const fly = (hex = "#ffe98a", size = 0.35) => { const g = G(); BL(size, size, size, 0, 0, 0, hex, g); const h = night ? halo(0, 0, 0, 2.4, hex, g) : null; return { g, h }; };
  /** A sheet of little things drifting down (snow, leaves, petals): one instanced mesh. */
  function falling(n, { colors = ["#ffffff"], size = 0.4, thick = 0.4, speed = 3, top = 22, sway = 1.4, area = [-34, 34, -40, 26], spin = 2, lit = false } = {}) {
    const im = new THREE.InstancedMesh(box, lit ? new THREE.MeshBasicMaterial() : new THREE.MeshLambertMaterial(), n), o = new THREE.Object3D(), c = new THREE.Color();
    im.frustumCulled = false; group.add(im);
    const st = Array.from({ length: n }, (_, i) => { im.setColorAt(i, c.set(colors[i % colors.length])); return { x: R(area[0], area[1]), z: R(area[2], area[3]), ph: R(0, 20), sp: speed * R(0.7, 1.3) }; });
    anims.push((t) => {
      for (let i = 0; i < n; i++) {
        const s = st[i], k = ((t * s.sp + s.ph * 3) % top) / top;
        o.position.set(s.x + Math.sin(t * 0.9 + s.ph) * sway, top * (1 - k), s.z + Math.cos(t * 0.7 + s.ph) * sway * 0.6);
        o.rotation.set(t * spin * 0.6 + s.ph, t * spin + s.ph, 0); o.scale.set(size, thick, size); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    });
    return im;
  }
  /** Things on a pole or string that wave (flags, pennants, banners, nodding flowers): rotate a group about its top. */
  const sway = (g, { amp = 0.2, speed = 2, ph = rnd() * 6, axis = "z" } = {}) => anims.push((t) => { g.rotation[axis] = Math.sin(t * speed + ph) * amp; });
  /** A flag: a pennant hung from a pivot at its pole that ripples. */
  const flag = (x, y, z, w, h, hex, { parent = group, ph = rnd() * 6, amp = 0.35, speed = 3.2, hex2 = null } = {}) => {
    const p = G(x, y, z, parent); B(w, h, 0.25, w / 2, -h, 0, hex, p); if (hex2) B(w * 0.5, h, 0.3, w * 0.75, -h, 0, hex2, p);
    anims.push((t) => { p.rotation.y = Math.sin(t * speed + ph) * amp; }); return p;
  };
  /** Moving light stripes on water: thin pale blocks sliding (along x if `dir` is "x", else along z). */
  function ripples(x0, x1, z0, z1, y, n, hex = "#ffffff", { dir = "x", speed = 2.2, len = 4, op = 0.55 } = {}) {
    const m = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false }), rs = [];
    for (let i = 0; i < n; i++) { const o = new THREE.Mesh(box, m); o.scale.set(dir === "x" ? len * R(0.6, 1.2) : 0.35, 0.05, dir === "x" ? 0.35 : len * R(0.6, 1.2)); group.add(o); rs.push({ o, x: R(x0, x1), z: R(z0, z1), sp: speed * R(0.6, 1.3), ph: R(0, 9) }); }
    anims.push((t) => {
      for (const r of rs) {
        if (dir === "x") { const k = (((t * r.sp + r.ph) % (x1 - x0)) + (x1 - x0)) % (x1 - x0); r.o.position.set(x0 + k, y, r.z); r.o.scale.y = 0.05; }
        else { const k = (((t * r.sp + r.ph) % (z1 - z0)) + (z1 - z0)) % (z1 - z0); r.o.position.set(r.x, y, z0 + k); }
      }
    });
  }
  /** A half-see-through water surface (unlit, so it always reads): a flat block with a shimmer. */
  const waterMats = new Map();
  const waterMesh = (x0, x1, z0, z1, y, hex, op = 0.9) => {
    const k = hex + op; if (!waterMats.has(k)) waterMats.set(k, new THREE.MeshLambertMaterial({ color: hex, transparent: op < 1, opacity: op, depthWrite: op >= 1 }));
    const o = new THREE.Mesh(box, waterMats.get(k)); o.scale.set(x1 - x0, 0.1, z1 - z0); o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); group.add(o); return o;
  };
  /** A blinking little bulb/candle sprite for a night-time scene: nothing if it is day. */
  const nightGlow = (x, y, z, size, hex) => night ? glow(x, y, z, size, hex) : null;

  // ── the chapel, well and bushes every yard has (the same places in every style) ──
  const update = (t, dt, door = 0) => { for (let i = 0; i < anims.length; i++) anims[i](t, dt, door); };
  const finish = () => { sBatch.build(new THREE.MeshLambertMaterial({ vertexColors: true }), group); lBatch.build(new THREE.MeshBasicMaterial({ vertexColors: true }), group); for (const [b, m] of extra) b.build(m, group); };

  return { THREE, group, rnd, R, pick, dim, night, two, XR, XA, XB, YL, anims, walls, rows, zs, strip, S, L, merged, B, BL, G, halo, glow, nightGlow, wall, spot, many, reserve, place, outsideOk, yardOk, roundTree, pineTree, tallTree, bush, flowers, bed, lowWall, rock, fence, lampPost, bench, crate,
    birdMesh, flap, perchers, hoppers, floaters, bee, butterfly, fly, falling, sway, flag, ripples, waterMesh, wingOf, update, finish, mat, basicMat, box, boxes: () => sBatch.boxes() + lBatch.boxes() };
}
