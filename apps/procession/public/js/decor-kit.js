// The pieces the road's decor is built from (decor.js, decor-stages.js, decor-banners.js): still things go into two merged meshes
// (one lit by the road's lights, one self-lit for windows, lanterns, flames), so a hundred crates cost two draw calls; the few
// moving things (a flag, a lamb, a flame) are small real meshes moved by one `anims` list. Nothing here allocates while the game
// runs and nothing here is a light: glowing bits are unlit materials. Same toolbox as Convent Kitchen's decor-kit.js.
// Coordinates are the road's own (road.js): +x is right, +y up, the road runs along z (the procession is at the +z end).

export function seeded(str) {
  let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let s = ((h >>> 0) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// the six faces of a box: [normal, four corners] (counter-clockwise seen from outside)
const FACES = (() => {
  const out = [];
  for (const [n, u] of [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]]]) {
    const f = [-n[0], -n[1], -n[2]], r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [0, 1, 2].map((k) => n[k] * 0.5 + r[k] * a * 0.5 + u[k] * b * 0.5));
    out.push({ n, c });
  }
  return out;
})();

function makeBatch(THREE) {
  const parts = []; let cur = null; const col = new THREE.Color();
  const fresh = () => ({ pos: [], nor: [], rgb: [], idx: [], n: 0 });
  return {
    add(w, h, d, x, y, z, hex) {
      if (!cur || cur.n > 2600) { cur = fresh(); parts.push(cur); }
      col.set(hex);
      for (const { n, c } of FACES) {
        const o = cur.pos.length / 3;
        for (const p of c) { cur.pos.push(p[0] * w + x, p[1] * h + y + h / 2, p[2] * d + z); cur.nor.push(n[0], n[1], n[2]); cur.rgb.push(col.r, col.g, col.b); }
        cur.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
      cur.n++;
    },
    /** One square face (a face of his town houses): four corners, its normal, its color. */
    quad(corners, n, hex) {
      if (!cur || cur.n > 2600 || cur.pos.length > 3 * 64000) { cur = fresh(); parts.push(cur); }
      col.set(hex);
      const o = cur.pos.length / 3;
      for (const p of corners) { cur.pos.push(p[0], p[1], p[2]); cur.nor.push(n[0], n[1], n[2]); cur.rgb.push(col.r, col.g, col.b); }
      cur.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      cur.quads = (cur.quads ?? 0) + 1;
    },
    build(material, parent) {
      const made = [];
      for (const p of parts) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p.pos), 3));
        g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(p.nor), 3));
        g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(p.rgb), 3));
        g.setIndex(new THREE.BufferAttribute(new Uint16Array(p.idx), 1));
        const m = new THREE.Mesh(g, material); m.frustumCulled = false; parent.add(m); made.push(m);
      }
      return made;
    },
    boxes: () => parts.reduce((s, p) => s + p.n, 0),
    quads: () => parts.reduce((s, p) => s + (p.quads ?? 0), 0),
  };
}

/** Materials every tile of one road shares (so five tiles don't make ten materials). Dispose once, with `disposeShared`. */
export function sharedParts(THREE) {
  return {
    box: new THREE.BoxGeometry(1, 1, 1),
    lit: new THREE.MeshLambertMaterial({ vertexColors: true }),
    unlit: new THREE.MeshBasicMaterial({ vertexColors: true }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), // far lights that stay bright through the haze (stars, the moon)
    glass: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), // his houses' windows: glass is always glass
    water: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.82, depthWrite: false, emissive: new THREE.Color("#06182a") }), // a river's surface: the bed shows through (decor-river.js)
    foam: new THREE.MeshBasicMaterial({ color: "#f2fbff", transparent: true, opacity: 0.72, depthWrite: false }), // ripples, glints, spray
    mats: new Map(),
  };
}
export function disposeShared(sh) { sh.box.dispose(); sh.lit.dispose(); sh.unlit.dispose(); sh.glow.dispose(); sh.glass.dispose(); sh.water.dispose(); sh.foam.dispose(); for (const m of sh.mats.values()) m.dispose(); sh.mats.clear(); }

/**
 * A toolbox for one piece of decor. `group` is a group in the scene. `track`: remember every block (the tests ask where they are).
 * `still`: reduced motion, so nothing is registered to move (the shapes still stand there).
 */
export function makeKit({ THREE, group, id, track = false, shared = null, still = false, houses = null, streets = [] }) {
  const sh = shared ?? sharedParts(THREE), own = !shared;
  const rnd = seeded(id), anims = [], box = sh.box;
  const sBatch = makeBatch(THREE), lBatch = makeBatch(THREE), nBatch = makeBatch(THREE), gBatch = makeBatch(THREE), wBatch = makeBatch(THREE);
  const seen = track ? [] : null; // [x0, x1, y0, y1, z0, z1] of every still block (tests; the real, moving meshes are measured in the scene)
  const note = (w, h, d, x, y, z) => seen.push([x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2]);
  // the side streets (streets.js tileStreets): nothing beside the road stands in one. A long thing (a curb, a wall) is cut short at
  // the street; anything smaller in it is left out.
  const STREET_X = 30.2, STREET_END = 113; // (streets.js: from the tarmac's edge out to the back lane)
  const inStreet = (x0, x1, z0, z1) => streets.filter((st) => (st.side < 0 ? x0 < -STREET_X - 1e-6 && x1 <= 0 && x1 > -STREET_END : x1 > STREET_X + 1e-6 && x0 >= 0 && x0 < STREET_END) && (st.side < 0 ? x1 : x0) * st.side >= STREET_X - 1e-6 && z1 > st.z0 && z0 < st.z1);
  const pieces = (w, h, d, x, y, z, add) => {
    const hit = inStreet(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    if (!hit.length) return add(w, h, d, x, y, z);
    if (d < 6) return; // a small thing in a street: left out
    let parts = [[z - d / 2, z + d / 2]];
    for (const st of hit) parts = parts.flatMap(([a, b]) => [[a, Math.min(b, st.z0)], [Math.max(a, st.z1), b]]).filter(([a, b]) => b - a > 0.2);
    for (const [a, b] of parts) add(w, h, b - a, x, y, (a + b) / 2);
  };
  const pointInStreet = (x, z) => inStreet(x, x, z, z).length > 0 && Math.abs(x) > STREET_X;
  /** A lit block (w, h, d), its bottom-centre at x, y, z. */
  const S = (w, h, d, x, y, z, hex) => pieces(w, h, d, x, y, z, (w, h, d, x, y, z) => { if (seen) note(w, h, d, x, y, z); sBatch.add(w, h, d, x, y, z, hex); });
  /** A self-lit block (windows, lanterns, stars, flames). */
  const L = (w, h, d, x, y, z, hex) => pieces(w, h, d, x, y, z, (w, h, d, x, y, z) => { if (seen) note(w, h, d, x, y, z); lBatch.add(w, h, d, x, y, z, hex); });
  /** A block that shines through the haze (the moon, stars). */
  const N = (w, h, d, x, y, z, hex) => pieces(w, h, d, x, y, z, (w, h, d, x, y, z) => { if (seen) note(w, h, d, x, y, z); nBatch.add(w, h, d, x, y, z, hex); });
  /** The street's own flat patches (its tarmac and lines): they lie in it on purpose. */
  const street = (w, d, x, z, hex, y = 0.19) => { if (seen) note(w, 0.04, d, x, y, z); sBatch.add(w, 0.04, d, x, y, z, hex); };
  /** A thin flat patch on the road (a paver, a petal pattern, a stripe): lies on the tarmac, 0.04 high. Never taller, so it can never hide a hazard. */
  const F = (w, d, x, z, hex, y = 0.18) => S(w, 0.04, d, x, y, z, hex);
  /** The top face alone of a flat patch (w across x, d along z) at height y: two triangles where F draws twelve. `batch`: sBatch
   *  (lit, like F) or wBatch (the water's see-through surface, W). For ground nobody sees the sides of: river beds, water. */
  const top = (batch) => (w, d, x, y, z, hex) => pieces(w, 0.04, d, x, y, z, (w, h, d, x, y, z) => {
    if (seen) note(w, 0.04, d, x, y, z);
    batch.quad(FACES[2].c.map(([a, , c]) => [x + a * w, y, z + c * d]), [0, 1, 0], hex);
  });
  const Q = top(sBatch), W = top(wBatch);
  /** A real block of foam (see-through white, shared material): ripples, glints, spray. */
  const BF = (w, h, d, x, y, z, parent = group) => { const o = new THREE.Mesh(box, sh.foam); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); where(parent, x, z).add(o); return o; };
  const mat = (hex) => { if (!sh.mats.has(hex)) sh.mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })); return sh.mats.get(hex); };
  const basic = (hex) => { const k = "b" + hex; if (!sh.mats.has(k)) sh.mats.set(k, new THREE.MeshBasicMaterial({ color: hex })); return sh.mats.get(k); };
  /** A real (movable) lit block inside `parent`. */
  const away = new THREE.Group(); // (what would stand in a street goes here, out of the scene)
  const where = (parent, x, z) => (parent === group && pointInStreet(x, z) ? away : parent);
  const B = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, mat(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); where(parent, x, z).add(o); return o; };
  /** A real self-lit block. */
  const BL = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, basic(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); where(parent, x, z).add(o); return o; };
  /** A group (a pivot) to hang moving things from. */
  const G = (x = 0, y = 0, z = 0, parent = group) => { const g = new THREE.Group(); g.position.set(x, y, z); where(parent, x, z).add(g); return g; };
  const R = (a, b) => a + rnd() * (b - a);
  const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];
  /** Something that moves: `fn(t, dt)` runs every frame (nothing, under reduced motion). */
  const anim = (fn) => { if (!still) anims.push(fn); };
  /** A flame (an unlit block) that flickers. */
  const flame = (x, y, z, { hex = "#ffb02e", size = 1, parent = group } = {}) => {
    const w = 0.5 * size, h0 = 0.9 * size, o = BL(w, h0, w, x, y, z, hex, parent), ph = rnd() * 9;
    anim((t) => { const f = 0.85 + 0.15 * Math.sin(t * 9 + ph) + 0.08 * Math.sin(t * 17 + ph * 3); o.scale.set(w * f, h0 * f * 1.1, w * f); });
    return o;
  };
  const update = (t, dt) => { for (let i = 0; i < anims.length; i++) anims[i](t, dt); };
  /** One of his town houses (town-houses.js houseFaces), its front toward the road, its middle at x, z on the ground, a voxel
   * `s` road units, in the colors `pal`. Only the faces the road's camera can see are drawn (it is always nearer the road and
   * further along it, and above): not the far side, the side facing away along the road, or the bottoms. `lit`: the windows
   * glow (night). Returns its size on the road: [along x, along z, high]. */
  const placed = []; // (tests: where each town house stands)
  const townHouse = (h, x, z, { s = 1, pal, lit = false, front = false, y = 0, away = false, far = false } = {}) => {
    { const a = (front ? h.w : h.d) * s / 2, b = (front ? h.d : h.w) * s / 2; if (inStreet(x - a, x + a, z - b, z + b).length) return [0, 0, 0]; } // (never in a street)
    // its front (+z) turns to face the road (-side x); `front`: it stays facing +z, toward the procession (the church)
    // `away`: its front faces away from the road (a house on the next street out, its back to the road's houses)
    const side = x < 0 ? -1 : 1, rot = front ? (v) => v : away ? ([a, b, c]) => [side * c, b, -side * a] : ([a, b, c]) => [-side * c, b, side * a];
    const put = (list, batch, color) => {
      for (const [vx, vy, vz, d, i] of list) {
        const n = rot(FACES[d].n);
        if ((!front && n[0] === side) || n[1] === -1 || n[2] === -1) continue;
        const corners = FACES[d].c.map(([cx, cy, cz]) => { const [a, b, c] = rot([vx + 0.5 + cx, vy + 0.5 + cy, vz + 0.5 + cz]); return [x + a * s, y + b * s, z + c * s]; });
        batch.quad(corners, n, color ?? pal[i] ?? "#ff00ff");
      }
    };
    put(far && h.shell ? h.shell : h.faces, sBatch); // `far`: only its outside (the rooms behind the glass are left out)
    // far off, the rooms behind the glass are left out, so its glass is solid there (else you'd see the grass through the house)
    if (far) put(h.shellPanes ?? h.panes, lit ? lBatch : sBatch, lit ? "#ffd070" : "#8fb2cc");
    else put(h.panes, lit ? lBatch : gBatch, lit ? "#ffd070" : "#bfe3ff");
    const along = h.w * s, across = h.d * s, high = h.h * s;
    if (seen) { if (front) note(along, high, across, x, 0, z); else note(across, high, along, x, 0, z); placed.push(seen[seen.length - 1]); }
    return front ? [along, across, high] : [across, along, high];
  };
  let built = [];
  const finish = () => { built = [...sBatch.build(sh.lit, group), ...lBatch.build(sh.unlit, group), ...nBatch.build(sh.glow, group), ...gBatch.build(sh.glass, group), ...wBatch.build(sh.water, group)]; };
  /** Free what this kit made (its merged geometry; and the shared parts too when it made them itself). */
  const dispose = () => {
    for (const m of built) m.geometry.dispose();
    built = []; anims.length = 0;
    if (own) disposeShared(sh);
  };
  return { THREE, group, seen, rnd, R, pick, anims, anim, S, L, N, F, Q, W, BF, water: sh.water, B, BL, G, flame, street, streets, mat, basic, box, update, finish, dispose, houses, townHouse, placed,
    boxes: () => sBatch.boxes() + lBatch.boxes() + nBatch.boxes(), quads: () => sBatch.quads() + lBatch.quads() + gBatch.quads() + wBatch.quads() };
}
