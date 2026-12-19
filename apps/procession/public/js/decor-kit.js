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
  };
}

/** Materials every tile of one road shares (so five tiles don't make ten materials). Dispose once, with `disposeShared`. */
export function sharedParts(THREE) {
  return {
    box: new THREE.BoxGeometry(1, 1, 1),
    lit: new THREE.MeshLambertMaterial({ vertexColors: true }),
    unlit: new THREE.MeshBasicMaterial({ vertexColors: true }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), // far lights that stay bright through the haze (stars, the moon)
    mats: new Map(),
  };
}
export function disposeShared(sh) { sh.box.dispose(); sh.lit.dispose(); sh.unlit.dispose(); sh.glow.dispose(); for (const m of sh.mats.values()) m.dispose(); sh.mats.clear(); }

/**
 * A toolbox for one piece of decor. `group` is a group in the scene. `track`: remember every block (the tests ask where they are).
 * `still`: reduced motion, so nothing is registered to move (the shapes still stand there).
 */
export function makeKit({ THREE, group, id, track = false, shared = null, still = false }) {
  const sh = shared ?? sharedParts(THREE), own = !shared;
  const rnd = seeded(id), anims = [], box = sh.box;
  const sBatch = makeBatch(THREE), lBatch = makeBatch(THREE), nBatch = makeBatch(THREE);
  const seen = track ? [] : null; // [x0, x1, y0, y1, z0, z1] of every still block (tests; the real, moving meshes are measured in the scene)
  const note = (w, h, d, x, y, z) => seen.push([x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2]);
  /** A lit block (w, h, d), its bottom-centre at x, y, z. */
  const S = (w, h, d, x, y, z, hex) => { if (seen) note(w, h, d, x, y, z); sBatch.add(w, h, d, x, y, z, hex); };
  /** A self-lit block (windows, lanterns, stars, flames). */
  const L = (w, h, d, x, y, z, hex) => { if (seen) note(w, h, d, x, y, z); lBatch.add(w, h, d, x, y, z, hex); };
  /** A block that shines through the haze (the moon, stars). */
  const N = (w, h, d, x, y, z, hex) => { if (seen) note(w, h, d, x, y, z); nBatch.add(w, h, d, x, y, z, hex); };
  /** A thin flat patch on the road (a paver, a petal pattern, a stripe): lies on the tarmac, 0.04 high. Never taller, so it can never hide a hazard. */
  const F = (w, d, x, z, hex, y = 0.18) => S(w, 0.04, d, x, y, z, hex);
  const mat = (hex) => { if (!sh.mats.has(hex)) sh.mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })); return sh.mats.get(hex); };
  const basic = (hex) => { const k = "b" + hex; if (!sh.mats.has(k)) sh.mats.set(k, new THREE.MeshBasicMaterial({ color: hex })); return sh.mats.get(k); };
  /** A real (movable) lit block inside `parent`. */
  const B = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, mat(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  /** A real self-lit block. */
  const BL = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, basic(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  /** A group (a pivot) to hang moving things from. */
  const G = (x = 0, y = 0, z = 0, parent = group) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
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
  let built = [];
  const finish = () => { built = [...sBatch.build(sh.lit, group), ...lBatch.build(sh.unlit, group), ...nBatch.build(sh.glow, group)]; };
  /** Free what this kit made (its merged geometry; and the shared parts too when it made them itself). */
  const dispose = () => {
    for (const m of built) m.geometry.dispose();
    built = []; anims.length = 0;
    if (own) disposeShared(sh);
  };
  return { THREE, group, seen, rnd, R, pick, anims, anim, S, L, N, F, B, BL, G, flame, mat, basic, box, update, finish, dispose, boxes: () => sBatch.boxes() + lBatch.boxes() + nBatch.boxes() };
}
