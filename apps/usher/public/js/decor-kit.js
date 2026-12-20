// A copy of Candle Rack's decor kit (apps/candles/public/js/decor-kit.js): dresses Mass Usher's church (church-dress.js). Change it there; test/copies.test.js checks.
// The pieces the church's decor is built from (decor.js): the still things go into two merged meshes (one lit by the church's
// lights, one self-lit for flames, glass and stars), so a hundred flowers cost two draw calls; the few moving things
// (flames, banners, birds, falling petals…) are small real meshes moved by `anims`. Nothing here allocates while the game runs,
// and nothing here is a light: glowing bits use unlit materials only, so a dark church stays dark.
// Coordinates are the church's own (church.js): the floor is y 0, the back wall is at z -15.5, +z is toward the player.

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

/** A toolbox for one church's decor. `group` is a group in the scene. */
export function makeKit({ THREE, group, id, rite = "roman", chapel = false, dark = false, track = false }) {
  const rnd = seeded(id), anims = [], walls = [], box = new THREE.BoxGeometry(1, 1, 1);
  const sBatch = makeBatch(THREE), lBatch = makeBatch(THREE);
  const seen = track ? [] : null; // (the tests ask where every block is: [x0, x1, y0, y1, z0, z1])
  const note = (w, h, d, x, y, z, ry) => { const cs = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry)), hw = (cs * w + sn * d) / 2, hd = (sn * w + cs * d) / 2; seen.push([x - hw, x + hw, y, y + h, z - hd, z + hd]); };
  const S = (w, h, d, x, y, z, hex, ry = 0) => { if (seen) note(w, h, d, x, y, z, ry); sBatch.add(w, h, d, x, y, z, hex, ry); }; // standing things (lit by the church's own lights)
  const L = (w, h, d, x, y, z, hex, ry = 0) => { if (seen) note(w, h, d, x, y, z, ry); lBatch.add(w, h, d, x, y, z, hex, ry); }; // self-lit things (flames, glass, stars)
  const mats = new Map();
  const mat = (hex) => { if (!mats.has(hex)) mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })); return mats.get(hex); };
  const basic = (hex) => { const k = "b" + hex; if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: hex })); return mats.get(k); };
  const B = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, mat(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  const BL = (w, h, d, x, y, z, hex, parent = group) => { const o = new THREE.Mesh(box, basic(hex)); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); parent.add(o); return o; };
  const G = (x = 0, y = 0, z = 0, parent = group) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const R = (a, b) => a + rnd() * (b - a);
  const pick = (list) => list[Math.floor(rnd() * list.length) % list.length];
  const wall = (x, z, w, d = w, name = "decor") => walls.push({ x, z, w, d, name });

  // a soft glow (a sprite): looks like light, is not one (a dark church stays dark)
  let tex = null; const sprites = new Map();
  const glowMat = (hex) => {
    if (!tex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); tex = new THREE.CanvasTexture(c);
    }
    if (!sprites.has(hex)) sprites.set(hex, new THREE.SpriteMaterial({ map: tex, color: hex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: dark ? 0.55 : 0.8 }));
    return sprites.get(hex);
  };
  /** A glow that breathes; `fl` how much it flickers. */
  const halo = (x, y, z, size, hex = "#ffb347", { fl = 0.12, parent = group, ph = rnd() * 9 } = {}) => {
    const s = new THREE.Sprite(glowMat(hex)); s.position.set(x, y, z); s.scale.set(size, size, 1); parent.add(s);
    anims.push((t) => { s.scale.setScalar(size * (1 + fl * Math.sin(t * 7 + ph) + fl * 0.5 * Math.sin(t * 13 + ph * 2))); });
    return s;
  };
  /** A little flame (an unlit block) that flickers, with a glow. */
  const flame = (x, y, z, { hex = "#ffb02e", size = 1, glow = true, parent = group } = {}) => {
    const o = BL(0.42 * size, 0.8 * size, 0.42 * size, x, y, z, hex, parent), ph = rnd() * 9, h0 = 0.8 * size;
    anims.push((t) => { const f = 0.85 + 0.15 * Math.sin(t * 9 + ph) + 0.08 * Math.sin(t * 17 + ph * 3); o.scale.set(0.42 * size * f, h0 * f, 0.42 * size * f); });
    if (glow) halo(x, y + 0.4 * size, z, 3.2 * size, "#ffb347", { parent });
    return o;
  };
  const update = (t, dt) => { for (let i = 0; i < anims.length; i++) anims[i](t, dt); };
  const finish = () => { sBatch.build(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: dark ? "#100d0a" : "#2a2420" }), group); lBatch.build(new THREE.MeshBasicMaterial({ vertexColors: true }), group); };
  return { THREE, group, seen, rnd, R, pick, rite, byz: rite === "byzantine", chapel, dark, anims, walls, S, L, B, BL, G, wall, halo, flame, mat, basic, box, update, finish,
    boxes: () => sBatch.boxes() + lBatch.boxes() };
}
