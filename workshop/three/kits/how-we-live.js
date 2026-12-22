// The How We Live course (live-3d, Dec 2026). Loaded after believe, places-bible, places-world and christmas.
//   SETS["cloister-class"]  home base: the paved terrace before a monastery's garden (SETS.monastery), where Brother teaches.
//                           Marks as in the classroom: host, host-aside, board, board-side, kid, class-a, class-b.
//                           Shots: wide, host, class, board, end.
//   SETS["temple-court"]    the court of the Temple in Jerusalem, where Jesus was asked about the greatest commandment (Matthew
//                           21:23, 22:36). Marks: jesus, scribe, t1…t8 (people listening). Shots: wide, jesus, ask.
//   SETS["jericho-road"]    the lonely road from Jerusalem down to Jericho, among bare rocks (Luke 10:30). Marks: hurt (a lying
//                           figure), in, in-2, in-3, past, past-2 (the ones who walk by), helper, donkey. Shots: wide, help.
//   SETS.schoolyard         the schoolyard of SETS.day by itself. Marks: play-1…play-3, alone, beside (next to `alone`), join.
//                           Shots: wide, alone, together. Part yard.ball: the ball is out of the game (0 bouncing, 1 waiting).
//   SETS["bedtime-prayer"]  the family bedroom (places-world.js) from across the bed. Marks: kneel-1, kneel-2, stand-1, stand-2.
//                           Shot: praying.
//   SETS.sinai              the wilderness (places-bible.js) with the two stone tables on a rock. Marks: moses, i1…i6 (Israel).
//                           Shots: wide, tables. Part mount.fire as before.
//   PROPS["stone-tables"]   the two tables of the Law: I to III, and IV to X (the Catholic numbering, East and West). Has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  const sun = (THREE, scene, color, power, at, to, r = 7) => {
    const key = new THREE.DirectionalLight(color, power); key.position.set(...at); key.target.position.set(...to); scene.add(key, key.target);
    key.castShadow = true; Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 26 }); return key;
  };

  // ───────── the monastery, in small voxels (his note, Dec 22: more detail) ─────────
  // Voxels drawn as one skin: only the outside faces, so a whole courtyard of small blocks stays light on a phone.
  const fineLayer = (V) => {
    const m = new Map(), K = (x, y, z) => (x + 2048) * 16777216 + (y + 2048) * 4096 + (z + 2048), r = (a) => Math.round(a / V);
    const L = {
      V, m, r,
      set(x, y, z, c) { m.set(K(x, y, z), [x, y, z, typeof c === "function" ? c(x, y, z) : c]); },
      del(x, y, z) { m.delete(K(x, y, z)); },
      has: (x, y, z) => m.has(K(x, y, z)),
      /** From corner to corner, in meters. */
      box(x0, y0, z0, x1, y1, z1, c) { for (let x = r(x0); x < Math.max(r(x1), r(x0) + 1); x++) for (let y = r(y0); y < Math.max(r(y1), r(y0) + 1); y++) for (let z = r(z0); z < Math.max(r(z1), r(z0) + 1); z++) L.set(x, y, z, c); },
      cut(x0, y0, z0, x1, y1, z1, when = () => true) { for (let x = r(x0); x < r(x1); x++) for (let y = r(y0); y < r(y1); y++) for (let z = r(z0); z < r(z1); z++) if (when((x + 0.5) * V, (y + 0.5) * V, (z + 0.5) * V)) L.del(x, y, z); },
      ball(cx, cy, cz, rx, ry, rz, c, rough = 0) { for (let x = r(cx - rx); x <= r(cx + rx); x++) for (let y = r(cy - ry); y <= r(cy + ry); y++) for (let z = r(cz - rz); z <= r(cz + rz); z++) { const d = ((x + 0.5) * V - cx) ** 2 / rx ** 2 + ((y + 0.5) * V - cy) ** 2 / ry ** 2 + ((z + 0.5) * V - cz) ** 2 / rz ** 2; if (d <= 1 - rough * hash(x, y, z)) L.set(x, y, z, c); } },
      mesh(THREE, o = {}) {
        // only outside faces, and same-colored neighbors joined into one large face
        const pos = [], nor = [], col = [], idx = [], C = new THREE.Color(), planes = new Map();
        const F = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [-1, 0, 0, 0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 0, 1, 1, 0, 0], [0, -1, 0, 1, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0, 0, 1, 0], [0, 0, -1, 0, 1, 0, 1, 0, 0]];
        for (const [x, y, z, c] of m.values()) F.forEach(([a, b, d, ux, uy, uz, wx, wy, wz], k) => {
          if (m.has(K(x + a, y + b, z + d)) || (b < 0 && y <= 0)) return;
          const at = Math.abs(a) * x + Math.abs(b) * y + Math.abs(d) * z, key = k + "|" + at + "|" + c;
          let P = planes.get(key); if (!P) planes.set(key, (P = { k, at, c, s: new Set() }));
          P.s.add((ux * x + uy * y + uz * z + 2048) * 4096 + (wx * x + wy * y + wz * z + 2048));
        });
        for (const { k, at, c, s } of planes.values()) {
          const [a, b, d, ux, uy, uz, wx, wy, wz] = F[k]; C.set(c);
          for (const q of [...s].sort((p, r2) => p - r2)) {
            if (!s.has(q)) continue;
            let w = 1, h = 1; while (s.has(q + w)) w++;
            grow: for (;;) { for (let n = 0; n < w; n++) if (!s.has(q + h * 4096 + n)) break grow; h++; }
            for (let e = 0; e < h; e++) for (let n = 0; n < w; n++) s.delete(q + e * 4096 + n);
            const u0 = Math.floor(q / 4096) - 2048, w0 = (q % 4096) - 2048, side = at + (a + b + d > 0 ? 1 : 0), n0 = pos.length / 3;
            for (const [U, W] of [[u0, w0], [u0 + h, w0], [u0 + h, w0 + w], [u0, w0 + w]]) { pos.push((Math.abs(a) * side + ux * U + wx * W) * V, (Math.abs(b) * side + uy * U + wy * W) * V, (Math.abs(d) * side + uz * U + wz * W) * V); nor.push(a, b, d); col.push(C.r, C.g, C.b); }
            idx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
          }
        }
        const g = new THREE.BufferGeometry(), f = (v) => new THREE.BufferAttribute(new Float32Array(v), 3);
        g.setAttribute("position", f(pos)); g.setAttribute("normal", f(nor)); g.setAttribute("color", f(col)); g.setIndex(idx);
        const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, ...o.mat }));
        mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.recv !== false; return mesh;
      },
    };
    return L;
  };
  const unpack = (s) => { const out = [], A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; let acc = 0, bits = 0; for (const ch of s) { const v = A.indexOf(ch); if (v < 0) continue; acc = ((acc << 6) | v) & 0xffffff; bits += 6; if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } } return out; };
  const mix = (hex, amt) => (x, y, z) => { const n = parseInt(hex.slice(1), 16), k = 1 + (Math.round(hash(x, y, z) * 4) / 4 - 0.5) * 2 * amt; return "#" + [16, 8, 0].map((s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k))).toString(16).padStart(2, "0")).join(""); };
  const pick = (list, x, y, z = 0) => list[Math.floor(hash(x, y, z) * list.length)];
  /** Cut stones in rows, each its own shade, with the joints a little darker. `along`: which way the wall runs. */
  const ashlar = (tones, along = "x", h = 4, w = 8) => (x, y, z) => {
    const row = Math.floor(y / h), u = (along === "x" ? x : z) + (row % 2 ? w / 2 : 0), n = Math.floor(u / w);
    const joint = ((y % h) + h) % h === 0 || ((u % w) + w) % w === 0;
    return pick(tones, n, row, 5).replace(/^#.*/, (c) => (joint ? "#" + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.9).toString(16).padStart(2, "0")).join("") : c));
  };
  const CREAM = ["#e6dac0", "#dfd2b6", "#ebe0c8", "#d9ccb0"], WARM = ["#d2c4a4", "#c8b896", "#dacdb0", "#beae8c"], ROOF = ["#b8623a", "#a85632", "#c4714a", "#9c4e2e", "#b45c36"];
  const LEAF = ["#4f8a44", "#437a3c", "#5f9a50", "#3a6e38"], BLOOM = ["#e8574a", "#f0d060", "#fbf6ee", "#b07ad0", "#f0a0b8", "#f08a3c"];

  // the well: a round stone ring, a tiled roof on two posts, a rope and a bucket. Voxels stand on y 0, the middle at 0.
  const wellVox = () => {
    const v = new Vox(), R = 9;
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
      const d = Math.hypot(x, z), a = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 7));
      if (d <= R + 0.3 && d > 6.4) { for (let y = 0; y < 9; y++) v.set(x, y, z, mix(pick(WARM, a + (Math.floor(y / 3) % 2), Math.floor(y / 3), 3), y % 3 === 0 ? 0.02 : 0.05)(x, y, z)); v.set(x, 9, z, mix("#e2d6ba", 0.04)); }
      else if (d <= 6.4) v.set(x, 6, z, d < 5 && hash(x, 1, z) > 0.8 ? "#6fa8cc" : "#3f7aa0");
    }
    for (const s of [-1, 1]) { v.box(s * 8 - (s < 0 ? 1 : 0), 10, -1, s * 8 + (s > 0 ? 1 : 0), 27, 0, mix("#7a5232", 0.08)); }
    v.box(-8, 22, -1, 8, 22, 0, mix("#6a4528", 0.08));                                               // the winding beam, its rope and bucket
    for (let x = -2; x <= 2; x++) for (const [y, z] of [[23, -1], [23, 0], [21, -1], [21, 0], [22, 1], [22, -2]]) v.set(x, y, z, x % 2 ? "#cbb27c" : "#b89c66");
    v.box(0, 16, 0, 0, 20, 0, "#cbb27c");
    for (let y = 11; y <= 15; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.abs(x) + Math.abs(z) < 4) v.set(x, y, z, y === 12 || y === 15 ? "#5a5650" : mix("#9a6a3e", 0.1)(x, 0, z));
    for (let k = 0; k <= 8; k++) for (let x = -12; x <= 12; x++) for (const s of [-1, 1]) { const z = s < 0 ? -9 + k : 8 - k; v.set(x, 26 + k, z, pick(ROOF, x >> 1, k, s)); if (k % 2 === 0 && x % 2 === 0) v.set(x, 27 + k, z, pick(ROOF, x, k, 4)); }
    v.box(-12, 35, -1, 12, 35, 0, "#8a4428");
    for (const [x, y, z] of [[-10, 10, 3], [-10, 9, 4], [-10, 8, 4], [-10, 7, 5], [-10, 11, 1], [-9, 12, 1], [-10, 13, 0], [-10, 14, 0], [-10, 16, 0], [-10, 17, -1], [-10, 5, 5], [-10, 4, 4], [-10, 3, 4], [-10, 19, 0]]) v.set(x, y, z, y % 4 === 1 ? "#f0a0b8" : pick(LEAF, x, y, z));
    return v;
  };
  // a fruit tree: a forked trunk and a round crown of leaves in light and shade, apples in it
  const treeVox = (seed = 1, fruit = "#d8402e") => {
    const v = new Vox(), bark = mix("#6e4c30", 0.12);
    for (let y = 0; y < 15; y++) { const w = y < 2 ? 2 : 1; for (let x = -w; x < w; x++) for (let z = -w; z < w; z++) if (y || (x + z) % 2) v.set(x, y, z, bark); }
    for (let k = 0; k < 7; k++) { v.set(-2 - (k >> 1), 11 + k, 0, bark); v.set(1 + (k >> 1), 12 + k, -1, bark); v.set(0, 14 + k, 1 + (k >> 2), bark); }
    const balls = [[0, 23, 0, 9], [-7, 19, 2, 6.2], [7, 20, -1, 6.4], [1, 19, 6, 5.6], [-2, 20, -6, 5.6], [3, 28, 1, 5.4], [-4, 27, -1, 5]];
    for (const [cx, cy, cz, r] of balls) for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) {
      const d = Math.hypot(x - cx, (y - cy) * 1.12, z - cz); if (d > r - hash(x + seed, y, z) * 1.5 || d < r - 3.4) continue;
      const lit = (y - cy) / r + hash(x, y + seed, z) * 0.7;
      v.set(x, y, z, hash(x + seed, z, y) > 0.975 && d > r - 2.2 ? fruit : lit > 0.75 ? "#7ab854" : lit > 0.25 ? "#5f9f48" : lit > -0.3 ? "#4a8a3e" : "#3a7236");
    }
    return v;
  };
  // a cypress: a tall flame of dark green, ragged at the edge
  const cypressVox = (seed = 1, H = 58) => {
    const v = new Vox(); v.box(-1, 0, -1, 0, 6, 0, mix("#5a4430", 0.1));
    for (let y = 4; y < H; y++) { const t = (y - 4) / (H - 4), r = 7.2 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.86)), 0.8) * (1 - t * 0.35) + 0.4;
      for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) { const d = Math.hypot(x + 0.5, z + 0.5); if (d < r - hash(x + seed, y >> 1, z) * 1.5 && d > r - 3.6) v.set(x, y, z, pick(["#3f6a44", "#48784a", "#365e3c", "#548452"], x + seed, y >> 1, z)); } }
    return v;
  };
  // a clump of lavender: grey-green stems and purple heads of different heights
  const lavenderVox = (n = 20) => {
    const v = new Vox();
    for (let x = 0; x < n; x++) for (let z = 0; z < 6; z++) {
      const h = 3 + Math.floor(hash(x, 3, z) * 4) - (z === 0 || z === 5 ? 1 : 0); if (hash(x, 7, z) < 0.12) continue;
      for (let y = 0; y < h; y++) v.set(x, y, z, pick(["#7a9a6a", "#6a8c5e", "#8aa878"], x, y, z));
      if ((x + z) % 2 === 0) for (let y = h; y < h + 3; y++) v.set(x, y, z, pick(["#8a6ac8", "#9a7ad4", "#7a5ab8", "#b094e0"], x, y, z));
    }
    return v;
  };
  // a donkey a grown-up can ride (his note, Dec 22): gray coat, pale nose and belly, the dark cross on its shoulders, a
  // striped blanket with tassels, a bridle and a rope. Its nose is at +x; the back is 0.66 m up at 0.045 a voxel.
  const donkeyVox = () => {
    const v = new Vox(), coat = (x, y, z) => pick(["#8f8a86", "#87827e", "#96918c"], x, y, z), dark = "#4a4542", pale = "#ddd5c8";
    for (const [x, z] of [[-11, -4], [8, -4], [-11, 2], [8, 2]]) { v.box(x, 0, z, x + 2, 1, z + 2, "#3a3532"); v.box(x, 2, z, x + 2, 7, z + 2, (a, y, c) => (y === 5 && x > 0 ? "#6a6561" : coat(a, y, c))); }
    for (let x = -13; x <= 12; x++) for (let y = 6; y <= 14; y++) for (let z = -5; z <= 5; z++) { const end = x < -11 || x > 10 ? 1 : 0, r = Math.hypot(z / (5.6 - end), (y - 10.2) / (4.9 - end)); if (r <= 1) v.set(x, y, z, y <= 7 ? pale : coat(x, y, z)); }
    for (let x = -12; x <= 9; x++) v.set(x, 14, 0, dark);
    for (let k = 0; k <= 6; k++) v.box(8 + k, 10 + k, -2, 14 + k, 12 + k, 2, coat);                     // a thick neck that leans forward, and the stiff mane along it
    for (let k = 0; k <= 7; k++) { v.box(6 + k, 13 + k, 0, 8 + k, 14 + k, 0, dark); if (k % 2) v.set(6 + k, 15 + k, 0, dark); }
    v.box(14, 15, -3, 20, 21, 3, coat); v.box(20, 14, -2, 24, 18, 2, coat); v.box(23, 13, -3, 26, 17, 3, pale); v.box(13, 22, -1, 17, 22, 1, dark);   // a big head and a pale nose
    for (const s of [-1, 1]) {
      v.set(27, 16, s * 2, "#5a4f4a"); v.box(17, 18, s * 4, 18, 19, s * 4, "#1a1410"); v.set(18, 19, s * 4, "#ffffff"); v.box(16, 17, s * 4, 19, 17, s * 4, pale); v.set(19, 18, s * 4, pale); v.set(16, 18, s * 4, pale);
      for (let k = 0; k < 9; k++) { const x = 14 - (k >> 2), z = s * (3 + (k >> 1)), w = k > 7 ? 0 : k > 0 && k < 6 ? 2 : 1; v.box(x, 21 + k, z, x + w, 21 + k, z, k > 7 ? dark : coat); if (k > 1 && k < 7) v.set(x + w, 21 + k, z, "#d8b8a8"); if (k < 8) v.box(x, 21 + k, z - s, x + w - 1, 21 + k, z - s, coat); }   // long ears that spread apart, pink inside
      v.box(22, 13, s * 3, 22, 18, s * 3, "#7a4c28"); v.box(14, 16, s * 4, 21, 16, s * 4, "#7a4c28");
      for (let k = 0; k <= 9; k++) v.set(13 - k, 15 - (k > 2 && k < 7 ? 1 : 0), s * (k > 6 ? 3 : 4), "#c9a86a");
    }
    v.box(22, 19, -2, 22, 19, 2, "#7a4c28");
    const cloth = ["#a8322c", "#a8322c", "#e8c25a", "#2f5a8a", "#e8c25a", "#a8322c"];                   // the riding blanket: over the back and down both sides
    for (let x = -7; x <= 5; x++) { const c = cloth[(x + 7) % 6]; v.box(x, 15, -5, x, 15, 5, c); for (const s of [-1, 1]) { v.box(x, 8, s * 6, x, 15, s * 6, c); if (x % 2) v.box(x, 7, s * 6, x, 7, s * 6, "#e8c25a"); } }
    v.box(-14, 9, 0, -14, 13, 0, coat); v.box(-15, 5, 0, -14, 9, 0, coat); v.box(-15, 2, -1, -14, 5, 1, dark);
    return v;
  };
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  PROPS["riding-donkey"] = asProp(donkeyVox, 0.045); PROPS["garden-well"] = asProp(wellVox, 0.042); PROPS["fruit-tree"] = asProp(() => treeVox(1), 0.075); PROPS.cypress = asProp(() => cypressVox(1), 0.075); PROPS.lavender = asProp(() => lavenderVox(20), 0.045);

  /** The cloister: garden, arcades with round arches, tiled roofs, the church with its rose window and bell tower, trees and hills. */
  function cloister(THREE, scene, opts) {
    scene.background = new THREE.Color("#9fcdf0"); scene.fog = new THREE.Fog("#d2e4f0", 22, 60);
    const GX = 3.2, G0 = -6.0, G1 = 0.2, W = 1.5, OX = GX + W, OZ = G0 - W, cz = (G0 + G1) / 2;
    const A = fineLayer(0.1), B = fineLayer(0.05), P = fineLayer(0.04), far = fineLayer(0.4);
    // ── the church: cut stone, a stepped gable, a rose window, a round-arched door with iron straps
    const face = ashlar(CREAM, "x", 4, 8);
    for (let x = A.r(-OX - 0.3); x < A.r(OX + 0.3); x++) { const top = Math.min(7.1, Math.max(5.2, 7.5 - Math.abs((x + 0.5) * 0.1) * 0.85)); for (let y = 0; y < A.r(top); y++) for (let z = A.r(OZ - 0.3); z < A.r(OZ); z++) A.set(x, y, z, face); for (let z = A.r(OZ - 0.4); z < A.r(OZ + 0.1); z++) A.set(x, A.r(top), z, mix("#c8b896", 0.04)); }
    for (let k = 0; k < 24; k++) for (const s of [-1, 1]) for (let x = 0; x < 30; x++) { const y = 71 - Math.floor(x * 0.82); if (y > 50) A.set(s < 0 ? -1 - x : x, y - 1, A.r(OZ - 0.4) - 1 - k, pick(ROOF, x >> 1, k >> 1, s)); }
    const round = (cx, cy, r, z0, z1, c) => { for (let x = B.r(cx - r); x < B.r(cx + r); x++) for (let y = B.r(cy - r); y < B.r(cy + r); y++) { const X = (x + 0.5) * 0.05 - cx, Y = (y + 0.5) * 0.05 - cy, d = Math.hypot(X, Y); if (d < r) for (let z = B.r(z0); z < B.r(z1); z++) { const k = c(X, Y, d, x, y); if (k) B.set(x, y, z, k); } } };
    const GLASS = ["#2f6fc0", "#c0392e", "#e8b83a", "#3f9a6a", "#7a4ab0", "#4a90d8"];
    round(0, 4.55, 0.98, OZ, OZ + 0.1, (X, Y, d, x, y) => (d > 0.8 ? mix("#c2b290", 0.05)(x, y, 0) : null));
    round(0, 4.55, 0.82, OZ, OZ + 0.05, (X, Y, d) => { const a = ((Math.atan2(Y, X) / Math.PI + 1) * 6), f = Math.abs(a - Math.round(a)); return d > 0.76 || (d > 0.24 && d < 0.3) || (d > 0.5 && d < 0.55) || (d >= 0.3 && f * d < 0.075) ? "#dccfb0" : d <= 0.24 ? "#f4d060" : GLASS[(Math.round(a - 0.5) + (d > 0.52 ? 3 : 0) + 12) % 6]; });
    const door = (cx, z, w, h, axis = "x", sgn = 1) => {                                            // a plank door under a round arch, its stone rim, straps and ring
      const r = w / 2; for (let u = B.r(-r - 0.15); u < B.r(r + 0.15); u++) for (let y = 0; y < B.r(h + 0.15); y++) {
        const U = (u + 0.5) * 0.05, Y = (y + 0.5) * 0.05, d = Y > h - r ? Math.hypot(U, Y - (h - r)) : Math.abs(U); if (d >= r + 0.15) continue;
        const rim = d >= r, strap = !rim && [0.3, 0.55, 0.8].some((k) => Math.abs(Y - h * k) < 0.03), ring = Math.abs(U - r * 0.55) < 0.05 && Math.abs(Y - h * 0.44) < 0.06;
        const c = rim ? pick(WARM, Y > h - r ? Math.floor(Math.atan2(Y - h + r, U) * 4) : Math.floor(y / 5), 1, U > 0 ? 1 : 2) : ring ? "#d8b04a" : strap ? "#3a3632" : u % 4 === 0 ? "#4e3018" : mix("#7a4c28", 0.08)(u >> 2, y, 0);
        for (let k = 0; k < (rim ? 3 : 1); k++) { const o = B.r(z) + (sgn > 0 ? k : -1 - k), at = B.r(cx) + u; axis === "x" ? B.set(at, y, o, c) : B.set(o, y, at, c); }
      }
    };
    door(0, OZ, 1.1, 1.95); for (const s of [-1, 1]) for (const z of [-5.0, -3.0, -1.0]) door(z, s * OX, 0.8, 1.6, "z", -s);
    A.box(-0.9, 0, OZ, 0.9, 0.1, OZ + 0.5, mix("#cabb9a", 0.05));
    // lanterns beside the door, lit
    for (const s of [-1, 1]) { B.box(s * 0.95 - 0.05, 1.75, OZ, s * 0.95 + 0.05, 1.8, OZ + 0.2, "#3a3632"); B.box(s * 0.95 - 0.1, 1.45, OZ + 0.05, s * 0.95 + 0.1, 1.75, OZ + 0.25, "#ffd98a"); B.box(s * 0.95 - 0.1, 1.4, OZ + 0.05, s * 0.95 + 0.1, 1.45, OZ + 0.25, "#3a3632"); }
    // ── the bell tower: bands of stone, arched openings, a bronze bell, a tiled cap
    const tx = 3.3, tz = OZ - 1.5, tow = ashlar(CREAM, "x", 4, 6);
    for (let y = 0; y < 86; y++) for (let x = A.r(tx - 0.9); x < A.r(tx + 0.9); x++) for (let z = A.r(tz - 0.9); z < A.r(tz + 0.9); z++) if ([A.r(tx - 0.9), A.r(tx + 0.9) - 1].includes(x) || [A.r(tz - 0.9), A.r(tz + 0.9) - 1].includes(z)) A.set(x, y, z, y === 60 || y === 84 ? "#c2b290" : tow);
    for (const s of [-0.42, 0.42]) A.cut(tx + s - 0.3, 6.4, tz + 0.7, tx + s + 0.3, 8.1, tz + 1.0, (x, y) => y < 7.75 || Math.hypot(x - tx - s, y - 7.75) < 0.32);
    A.box(tx - 0.8, 6.2, tz - 0.8, tx + 0.8, 6.3, tz + 0.8, "#6a5a48"); A.box(tx - 0.8, 6.3, tz - 0.8, tx + 0.8, 8.4, tz - 0.6, "#8a7a62");
    for (const s of [-0.42, 0.42]) for (let y = 0; y < 9; y++) { const r = y < 2 ? 0.25 : y < 7 ? 0.17 : 0.1; B.ball(tx + s, 7.05 + y * 0.05, tz + 0.55, r, 0.05, r, y === 1 ? "#8a6420" : mix("#c8963a", 0.08)); }
    for (const s of [-1, 1]) A.box(tx + s * 1.0 - 0.1, 8.5, tz - 1.0, tx + s * 1.0, 8.6, tz + 1.0, "#c2b290");
    for (let k = 0; k < 11; k++) A.box(tx - 1.05 + k * 0.1, 8.6 + k * 0.13, tz - 1.05 + k * 0.1, tx + 1.05 - k * 0.1, 8.73 + k * 0.13, tz + 1.05 - k * 0.1, (x, y, z) => pick(ROOF, x >> 1, y, z >> 1));
    B.box(tx - 0.05, 10.0, tz - 0.05, tx + 0.05, 10.75, tz + 0.05, "#d8b04a"); B.box(tx - 0.25, 10.4, tz - 0.05, tx + 0.25, 10.5, tz + 0.05, "#d8b04a");
    B.box(-0.05, 7.2, OZ - 0.2, 0.05, 7.9, OZ - 0.1, "#d8b04a"); B.box(-0.25, 7.55, OZ - 0.2, 0.25, 7.65, OZ - 0.1, "#d8b04a");
    // ── the arcades on three sides: a low wall with a coping, round columns, round arches with two-colored stones, a cornice
    const span = (len, n, put, open) => {                                                             // u runs along it, d across it (-0.15 to 0.15)
      const step = len / n, r = step / 2 - 0.13, spring = 1.72, top = 2.65;
      for (let u = 0; u < B.r(len); u++) { const U = (u + 0.5) * 0.05, bay = Math.floor(U / step), X = U - (bay + 0.5) * step;
        for (let y = B.r(1.62); y < B.r(top); y++) { const Y = (y + 0.5) * 0.05 - spring, d = Math.hypot(X, Math.max(0, Y)); if (Y < 0 ? Math.abs(X) < r : d < r) continue;
          const stone = d < r + 0.17 && Y >= 0 ? (Math.floor((Math.atan2(Y, X) / Math.PI) * 13) % 2 ? "#e9dcc0" : "#cf9a72") : y >= B.r(top) - 2 ? "#cabb9a" : y === B.r(top) - 4 && u % 4 < 2 ? "#bba884" : ashlar(CREAM, "x", 5, 10)(u, y, 0);
          for (let k = -3; k < 3; k++) put(u, y, k, stone); }
        if (!open.includes(bay)) for (let y = 0; y < 9; y++) for (let k = -3; k < 3; k++) put(u, y, k, y === 8 ? mix("#d6c8a8", 0.04)(u, y, k) : ashlar(WARM, "x", 4, 9)(u, y, k)); }
      for (let i = 0; i <= n; i++) { const c = Math.round((i * step) / 0.05);
        for (let y = 0; y < B.r(1.72); y++) { const base = y < 12 && y >= 8 ? 3.4 : y < 8 ? 3.4 : y > 30 ? 2.4 + (y - 30) * 0.45 : 2.3; for (let a = -4; a < 4; a++) for (let k = -4; k < 4; k++) if (Math.hypot(a + 0.5, k + 0.5) < base || ((y < 9 || y > 32) && Math.abs(a + 0.5) < 3.6 && Math.abs(k + 0.5) < 3.6)) put(c + a, y, k, y === 11 || y === 30 ? "#c2b290" : (y >> 2) % 2 ? "#efe6d2" : "#eae0ca"); } }
    };
    const ox = B.r(-GX), oz = B.r(G0);
    span(2 * GX, 4, (u, y, k, c) => B.set(ox + u, y, oz + k, c), [2, 1].slice(0, 0).concat([]));
    for (const s of [-1, 1]) span(G1 - G0, 4, (u, y, k, c) => B.set(B.r(s * GX) + k, y, oz + u, c), [2]);
    B.cut(-0.62, 0, G0 - 0.2, 0.62, 0.45, G0 + 0.2);                                                   // the way through to the church door
    // tiled lean-to roofs: rows of round tiles, some lighter, some darker
    const slope = (put, len, depth) => { for (let u = 0; u < len; u++) for (let d = 0; d < depth; d++) { const y = 27 + Math.floor(d * 0.32), c = pick(ROOF, Math.floor(u / 3), Math.floor(d / 4), 2); put(u, y, d, c); put(u, y - 1, d, "#8a4a2c"); if (u % 3 === 1) put(u, y + 1, d, mix(c, 0.05)(u, y, d)); } };
    const dep = A.r(W + 0.35);
    slope((u, y, d, c) => A.set(A.r(-OX) + u, y, A.r(G0) + 2 - d, c), A.r(2 * OX), dep);
    for (const s of [-1, 1]) slope((u, y, d, c) => A.set(s < 0 ? A.r(-GX) + 1 - d : A.r(GX) - 2 + d, y, A.r(G0) + 1 + u, c), A.r(G1 - G0) + 1, dep);
    // the outer walls of the walks, their fronts, and the flagstones under them
    for (const s of [-1, 1]) { const x0 = s < 0 ? -OX - 0.2 : OX; A.box(x0, 0, OZ, x0 + 0.2, 3.4, G1 + 0.1, ashlar(CREAM, "z", 4, 8)); A.box(x0 - 0.1, 3.4, OZ, x0 + 0.3, 3.5, G1 + 0.2, "#cabb9a"); }
    const flag = (x, y, z) => { const a = Math.floor(x / 5), b = Math.floor((z + (a % 2 ? 3 : 0)) / 6); return ((x % 5) + 5) % 5 === 0 || (((z + (a % 2 ? 3 : 0)) % 6) + 6) % 6 === 0 ? "#a89a7e" : pick(["#cdbf9f", "#c2b392", "#d6c9ab"], a, b, 6); };
    A.box(-OX, -0.1, OZ, OX, 0, G0, flag); for (const s of [-1, 1]) A.box(s < 0 ? -OX : GX, -0.1, G0, s < 0 ? -GX : OX, 0, G1, flag);
    // ── the terrace: big worn flagstones, moss and tiny flowers in the joints
    A.box(-6.4, -0.1, G1, 6.4, 0, 6.6, (x, y, z) => { const b = Math.floor(z / 7), u = x + (b % 2 ? 4 : 0) + b * 3, a = Math.floor(u / 9), edge = ((u % 9) + 9) % 9 === 0 || ((z % 7) + 7) % 7 === 0; return edge ? (hash(x, 9, z) > 0.62 ? pick(["#7f9a5c", "#8aa464", "#748e54"], x, 1, z) : "#a4967a") : pick(["#cfc2a4", "#c4b594", "#d8ccb0", "#bcad8c", "#cbb898"], a, b, 8); });
    // ── the garden: mown grass with tufts and daisies, gravel paths with stone edges round the well
    const path = (x, z) => Math.abs(x) < 0.4 || Math.abs(z - cz) < 0.4 || Math.hypot(x, z - cz) < 0.95;
    for (let x = B.r(-GX) + 3; x < B.r(GX) - 3; x++) for (let z = B.r(G0) + 3; z < B.r(G1); z++) {
      const X = (x + 0.5) * 0.05, Z = (z + 0.5) * 0.05, on = path(X, Z), edge = !on && (path(X + 0.06, Z) || path(X - 0.06, Z) || path(X, Z + 0.06) || path(X, Z - 0.06));
      B.set(x, -1, z, on ? pick(["#d8c8a0", "#cdbc92", "#e2d4b0", "#c4b288"], x >> 1, 2, z >> 1) : pick(["#7fae58", "#74a450", "#88b660", "#6f9d4c"], x >> 1, 3, z >> 1));
      if (edge) B.set(x, 0, z, pick(["#c2b696", "#b4a888", "#d0c4a6"], (x + z) >> 2, 4)); else if (!on && hash(x, 5, z) > 0.955) { B.set(x, 0, z, "#8cbc62"); if (hash(x, 6, z) > 0.7) B.set(x, 1, z, pick(["#fbf6ee", "#f4dc70", "#fbf6ee"], x, 7, z)); }
    }
    // four beds with stone borders: lavender, roses, herbs and sunflowers, each planted in rows
    const beds = [[-1, 1, "lavender"], [1, 1, "roses"], [-1, -1, "herbs"], [1, -1, "sun"]];
    for (const [sx, sz, what] of beds) {
      const bx = sx * 1.8, bz = cz + sz * 1.75, w = 0.95, d = 0.72;
      B.box(bx - w, 0, bz - d, bx + w, 0.15, bz + d, ashlar(WARM, "x", 3, 5)); B.box(bx - w + 0.1, 0.1, bz - d + 0.1, bx + w - 0.1, 0.15, bz + d - 0.1, (x, y, z) => pick(["#5e4632", "#523c2a", "#6a5038"], x, y, z));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
        const x = bx - w + 0.24 + i * 0.285, z = bz - d + 0.24 + j * 0.31, h = hash(i + sx * 7, j, sz + 3);
        if (what === "roses") { P.box(x - 0.02, 0.15, z - 0.02, x + 0.02, 0.32, z + 0.02, "#4a6e34"); P.ball(x, 0.4 + h * 0.06, z, 0.13, 0.12, 0.13, (a, b, c) => pick(LEAF, a, b, c), 0.3); const c = BLOOM[[0, 2, 4, 0][(i + j) % 4]]; for (let k = 0; k < 5; k++) { const a = k * 1.4 + h * 6, X = x + Math.cos(a) * 0.11, Z = z + Math.sin(a) * 0.11, Y = 0.42 + (k % 3) * 0.045 + h * 0.06; P.box(X - 0.04, Y, Z - 0.04, X + 0.04, Y + 0.08, Z + 0.04, mix(c, 0.09)); } }
        if (what === "herbs") { const tall = 0.1 + h * 0.16, g = [LEAF, ["#7aa85a", "#8ab868", "#6a984c"], ["#4a8a5a", "#5a9a6a", "#3f7a4e"], ["#a0b86a", "#8ea85a", "#b0c47a"]][j]; P.ball(x, 0.16 + tall / 2, z, 0.12, 0.07 + tall / 2, 0.11, (a, b, c) => pick(g, a, b, c), 0.45); if (j % 2) for (let k = 0; k < 3; k++) P.set(P.r(x) - 1 + k, P.r(0.24 + tall) + (k % 2), P.r(z), j === 1 ? "#fbf6ee" : "#c8a0e0"); }
        if (what === "sun" && j < 3) { P.box(x - 0.08, 0.15, z - 0.08, x + 0.08, 0.27, z + 0.08, (a, b, c) => pick(LEAF, a, b, c)); if (j === 2) { const c = BLOOM[(i * 2) % 6]; P.box(x - 0.08, 0.27, z - 0.08, x + 0.08, 0.35, z + 0.08, (a, b, q) => ((a + q) % 2 ? mix(c, 0.06)(a, b, q) : pick(LEAF, a, b, q))); } }
      }
      if (what === "herbs") for (const k of [-0.6, 0.1]) { P.box(bx + k, 0.15, bz + d - 0.12, bx + k + 0.04, 0.35, bz + d - 0.08, "#8a6038"); P.box(bx + k - 0.08, 0.32, bz + d - 0.1, bx + k + 0.12, 0.42, bz + d - 0.06, "#ead9b0"); }
    }
    { const L = fineLayer(0.043); for (let j = 0; j < 4; j++) for (const [x, y, z, c] of lavenderVox(38).m.values()) L.set(x, y, z + j * 7, c); const m = L.mesh(THREE); m.position.set(-1.8 - 0.82, 0.14, cz + 1.75 - 0.62); scene.add(m); }
    // round box trees in clay pots at the corners of the paths
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * 0.66, z = cz + sz * 2.55; P.box(x - 0.12, 0, z - 0.12, x + 0.12, 0.2, z + 0.12, mix("#b8683a", 0.05)); P.box(x - 0.15, 0.2, z - 0.15, x + 0.15, 0.26, z + 0.15, mix("#a85a30", 0.05)); P.ball(x, 0.5, z, 0.25, 0.26, 0.25, (a, b, c) => pick(b > 13 ? ["#6aa450", "#5f9a48", "#78b05c"] : LEAF, a, b, c), 0.16); }
    // ivy up the columns and the church wall: it starts at the ground and wanders up, leaf by leaf, a flower here and there
    const ivy = (x, z, h, axis, seed, flower) => { for (let s = 0; s < 5; s++) { let u = s * 2 - 4, y = 0; for (let i = 0; i < h * 60; i++) { const q = hash(seed + s, i); if (q < 0.55) y++; else u += q < 0.775 ? 1 : -1; u = Math.max(-9, Math.min(9, u)); if (y * 0.04 > h) break; for (const e of [0, q > 0.6 ? 1 : -1]) { const c = flower && hash(i, seed, s) > 0.9 ? flower : pick(LEAF, u + e, y, seed); axis === "x" ? P.set(P.r(x) + u + e, y, P.r(z), c) : P.set(P.r(x), y, P.r(z) + u + e, c); } } } };
    for (const s of [-1, 1]) { ivy(s * GX, G1 + 0.17, 2.3, "x", 3 + s, "#f0a0b8"); ivy(s * (GX + 1.1), G1 + 0.12, 0.01, "x", 9, null); ivy(s * 2.4, OZ + 0.02, 4.4, "x", 20 + s, "#fbf6ee"); ivy(s * 1.6, G0 + 0.17, 1.9, "x", 30 + s, null); }
    // ── outside: meadow, a fruit orchard and cypresses, field walls, and soft hills with little trees
    far.box(-34, -0.4, -30, 34, -0.03, 14, (x, y, z) => pick(["#86ae62", "#7ea65a", "#90b86a", "#78a056"], x >> 2, 2, z >> 2));
    for (const [hx, hz, hw, hd, hh, c] of [[-26, -8, 9, 9, 4.2, "#8fb47e"], [-22, 6, 8, 7, 3.0, "#9abd86"], [26, -9, 10, 9, 4.6, "#8fb47e"], [23, 5, 8, 7, 3.2, "#9abd86"], [-12, -27, 13, 6, 5.2, "#a2c094"], [10, -28, 15, 6, 6.2, "#98b88c"]]) {
      far.ball(hx, 0, hz, hw, hh, hd, (x, y, z) => mix(c, 0.04)(x >> 3, y >> 2, z >> 3));
      for (let i = 0; i < 9; i++) { const a = hash(i, hw, 3) * 6.28, q = 0.25 + hash(i, hd, 5) * 0.45, x = hx + Math.cos(a) * hw * q, z = hz + Math.sin(a) * hd * q, y = hh * Math.sqrt(Math.max(0, 1 - q * q)); far.ball(x, y + 0.6, z, 0.7, 0.9, 0.7, (a2, b, c2) => pick(["#5f9050", "#6a9c58", "#547f48"], a2, b, c2)); }
    }
    const put = (vox, size, x, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); return m; };
    const TREES = [treeVox(1), treeVox(5, "#e8b03a")], CYP = [cypressVox(1), cypressVox(4, 48)];
    for (const [x, z, i, s] of [[-8.6, 3.6, 0, 0.085], [-9.4, -0.6, 1, 0.095], [8.8, 3.2, 1, 0.085], [9.6, -1.0, 0, 0.095], [-12.4, 1.6, 0, 0.09], [12.6, 1.8, 1, 0.09]]) put(TREES[i], s, x, z, x);
    for (const [x, z, i, s] of [[-6.4, -2.6, 0, 0.09], [-6.6, -5.2, 1, 0.1], [6.5, -2.8, 1, 0.09], [6.6, -5.4, 0, 0.1], [-5.6, -9.4, 0, 0.11], [6.4, -9.8, 1, 0.12], [-7.6, -8.4, 1, 0.11]]) put(CYP[i], s, x, z, z);
    put(wellVox(), 0.042, 0, cz, 0.12);
    // his library's things: Mary's shrine at one end of the path, the beehive at the other, roses and pots before the garden, ivy walls outside
    const made = new Map(), lib = (slug, size, x, y, z, ry = 0) => {
      const vox = opts.models?.[slug]; if (!vox?.data) return null;
      let geo = made.get(slug);                                                                      // drawn once at size 1, used again for each copy
      if (!geo) { const L = fineLayer(1), b = unpack(vox.data), [sx, sy] = vox.size; for (let i = 0; i + 3 < b.length; i += 4) L.set(b[i] - (sx >> 1), b[i + 2], sy - 1 - b[i + 1] - (sy >> 1), vox.pal[b[i + 3]]); made.set(slug, (geo = L.mesh(THREE))); }
      const m = geo.clone(), group = new THREE.Group(); m.scale.setScalar(size); group.add(m); group.position.set(x, y, z); group.rotation.y = ry; scene.add(group); return group;
    };
    lib("garden-mary-shrine", 0.044, -2.55, 0, cz, 0.95); lib("garden-beehive", 0.05, 2.6, 0, cz, -0.7);
    for (let i = 0; i < 6; i++) lib("garden-sunflower", 0.027 + hash(i, 77) * 0.008, 0.95 + i * 0.33, 0.12, cz - 1.75 - 0.42 + (i % 2) * 0.12, (hash(i, 78) - 0.5) * 0.6);
    for (const s of [-1, 1]) { lib("usher-rose-bushes", 0.029, s * 4.12, 0, 0.66, -s * 0.12); lib("usher-flower-pots", 0.026, s * 2.88, 0, 0.62, -s * 0.1); for (const z of [1.2, 3.75, 6.3]) lib("belltower-ivy-wall", 0.05, s * 7.0, 0, z, -s * Math.PI / 2); }
    lib("garden-songbird", 0.022, 0.22, 1.505, cz, -0.5); lib("garden-songbird", 0.02, -7.0, 1.5, 2.4, 1.2);
    const fly = [["garden-butterfly", 0.011, -1.3, 0.75, -0.55, 0.5, 0], ["garden-butterfly", 0.01, 1.5, 0.95, -0.7, 0.6, 2], ["garden-bee", 0.008, 2.3, 0.85, cz + 0.2, 0.35, 1], ["garden-bee", 0.008, 2.5, 1.05, cz - 0.1, 0.4, 4]].map(([slug, size, x, y, z, r, ph]) => ({ g: lib(slug, size, x, y, z), x, y, z, r, ph, bee: slug === "garden-bee" })).filter((f) => f.g);
    // little clouds
    const sky = fineLayer(0.4); for (const [x, y, z, s] of [[-9, 11, -26, 1], [8, 13, -27, 1.2], [0.5, 14.5, -28, 0.8], [-21, 10, -16, 1], [21, 11, -14, 1]]) for (const [dx, dy, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) sky.ball(x + dx * s, y + dy * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, (a, b, c) => (hash(a, b, c) > 0.5 ? "#ffffff" : "#f4f8fc"));
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06;                               // just under the stones and the lawn, so nothing flickers and no sky shows
    scene.add(A.mesh(THREE), B.mesh(THREE), P.mesh(THREE), land, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
    scene.add(new THREE.HemisphereLight("#f2f7ff", "#a8a27e", 0.72));
    const fill = new THREE.PointLight("#fff0d8", 0.36, 16, 1.2); fill.position.set(0, 3, 4.5); scene.add(fill);
    sun(THREE, scene, "#fff2d2", 0.6, [3.2, 10.5, 5.2], [0, 0, -0.6], 9);
    return {
      marks: { well: { pos: [1.3, 0, cz + 0.2], face: -0.6 } },
      solids: [[0, cz, 1.0, 0.8, 1.2], ...beds.map(([sx, sz]) => [sx * 1.8, cz + sz * 1.75, 1.9, 1.44, 0.5]), [-GX, cz - 1.6, 0.3, 2.9, 0.4], [-GX, cz + 2.4, 0.3, 1.4, 0.4], [GX, cz - 1.6, 0.3, 2.9, 0.4], [GX, cz + 2.4, 0.3, 1.4, 0.4], [-2.88, 0.62, 1.12, 0.36, 0.55], [2.88, 0.62, 1.12, 0.36, 0.55], [-4.12, 0.66, 1.24, 0.4, 0.65], [4.12, 0.66, 1.24, 0.4, 0.65]],
      solidNames: ["the well", ...Array(4).fill("a garden bed"), ...Array(4).fill("the low wall"), "the flower pots", "the flower pots", "the rose bushes", "the rose bushes"],
      tick(t, idle) { for (const f of fly) { const a = idle * (f.bee ? 1.1 : 0.5) + f.ph; f.g.position.set(f.x + Math.cos(a) * f.r, f.y + Math.sin(a * 2.3) * 0.12, f.z + Math.sin(a * 1.3) * f.r * 0.5); f.g.rotation.y = f.bee ? -a : Math.sin(a) * 0.9; f.g.scale.x = f.bee ? 1 : 0.35 + 0.65 * Math.abs(Math.cos(idle * 7 + f.ph)); } },
    };
  }

  // ───────── the monastery terrace: Brother's open-air class ─────────
  SETS["cloister-class"] = function (THREE, scene, opts) {
    const base = cloister(THREE, scene, opts);
    const H = [-0.2, 1.35];
    return {
      ...base,
      marks: {
        ...base.marks,
        board: { pos: [-1.55, 0, 0.95], face: 0.35 },
        host: { pos: [H[0], 0, H[1]], face: -0.05 }, "host-aside": { pos: [0.1, 0, 0.75], face: 0.1 },
        "board-side": { pos: [-0.5, 0, 1.6], face: -1.8 },
        kid: { pos: [1.45, 0, 1.9], face: -1.1 },
        "class-a": { pos: [1.55, 0, 3.45], face: -2.2 }, "class-b": { pos: [0.6, 0, 3.8], face: -2.6 },
      },
      shots: {
        wide: { pos: [1.05, 1.95, 6.4], look: [-0.15, 1.05, 1.0] },
        host: { pos: [-1.0, 1.3, 3.95], look: [-0.12, 0.86, 1.35] },
        board: { pos: [-2.2, 1.55, 4.0], look: [-1.1, 0.95, 1.1] },
        class: { pos: [2.4, 1.65, 5.1], look: [-0.7, 0.8, 1.5] },
        end: { pos: [1.1, 2.35, 7.2], look: [-0.1, 1.25, 1.2] },
      },
    };
  };

  // ───────── the Temple court in Jerusalem ─────────
  SETS["temple-court"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a4cdf0"); scene.fog = new THREE.Fog("#d4e4f0", 18, 46);
    const box = boxer(THREE, scene), W = ["#eadfc6", "#e2d5b8", "#f0e7d2", "#dccfb0"], GOLD = "#dcae44";
    box(44, 0.1, 34, "#d2c4a4", 0, -0.08, -6, { cast: false });
    for (let i = -9; i < 9; i++) for (let j = -7; j < 5; j++) box(0.96, 0.03, 0.96, W[Math.floor(hash(i, j) * 4)], i + 0.5, -0.015, j + 0.5, { cast: false });
    // the porch: a long roof on tall columns, on three steps; shade and a wall behind them
    const Z = -5.2;
    for (let k = 0; k < 3; k++) box(17 - k * 0.3, 0.14, 2.9 - k * 0.3, W[(k + 1) % 4], 0, 0.07 + k * 0.14, Z - 0.5 - k * 0.1);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const x = s * (1.75 + i * 1.5);
      box(0.52, 0.16, 0.52, W[3], x, 0.5, Z); for (let k = 0; k < 5; k++) box(0.36 - (k % 2) * 0.012, 0.46, 0.36 - (k % 2) * 0.012, W[(k + i) % 3], x, 0.81 + k * 0.46, Z);
      box(0.48, 0.12, 0.48, GOLD, x, 2.94, Z); box(0.58, 0.12, 0.58, W[2], x, 3.06, Z);
      if (i < 4) box(1.42, 2.6, 0.1, i % 2 ? "#c4b48e" : "#bcab84", x + s * 0.75, 1.72, Z - 1.5, { recv: false });
    }
    for (const s of [-1, 1]) { box(7.1, 0.5, 0.7, W[1], s * 4.95, 3.37, Z, { recv: false }); box(7.2, 0.1, 0.8, GOLD, s * 4.95, 3.67, Z, { cast: false, recv: false }); box(7.0, 0.16, 2.2, W[3], s * 4.95, 3.8, Z - 0.8, { recv: false }); for (let i = 0; i < 9; i++) box(0.34, 0.26, 0.3, W[i % 3], s * (1.75 + i * 0.8), 4.01, Z + 0.05, { recv: false }); }
    // the Temple itself behind, white and gold, seen through the opening: steps, a high front, four columns, the great doors
    const T = -12.5;
    for (let k = 0; k < 5; k++) box(7.4 - k * 0.5, 0.2, 2.0 - k * 0.3, W[k % 4], 0, 0.1 + k * 0.2, T + 2.0 - k * 0.12, { recv: false });
    box(7.6, 7.2, 1.6, "#f4eddc", 0, 3.6, T, { recv: false }); box(7.9, 0.3, 1.8, GOLD, 0, 7.3, T, { recv: false }); box(7.7, 0.22, 1.72, GOLD, 0, 5.6, T + 0.001, { recv: false });
    for (let i = -5; i <= 5; i++) box(0.4, 0.4, 0.5, i % 2 ? "#f4eddc" : GOLD, i * 0.72, 7.65, T + 0.5, { recv: false });
    for (const x of [-2.6, -1.5, 1.5, 2.6]) { box(0.5, 4.2, 0.4, "#fbf6e8", x, 3.1, T + 0.95, { recv: false }); box(0.66, 0.26, 0.5, GOLD, x, 5.3, T + 0.95, { recv: false }); }
    box(1.9, 3.6, 0.2, "#6a4a26", 0, 2.8, T + 0.82, { recv: false }); box(2.3, 0.3, 0.3, GOLD, 0, 4.75, T + 0.9, { recv: false });
    for (const s of [-1, 1]) { box(0.86, 3.4, 0.06, GOLD, s * 0.47, 2.75, T + 0.95, { recv: false, emissive: new THREE.Color("#3a2808") }); for (let k = 0; k < 3; k++) box(0.5, 0.7, 0.04, "#c0902e", s * 0.47, 1.75 + k * 1.02, T + 1.0, { cast: false, recv: false }); }
    // the city's hills far off; two tall water jars by the porch
    for (let i = 0; i < 9; i++) box(5, 1.6 + hash(i, 8) * 1.8, 2, i % 2 ? "#c8bc96" : "#bcb088", -20 + i * 5, 0.8, -20, { cast: false, recv: false });
    for (const [x, z] of [[-3.7, -3.1], [4.0, -3.0]]) { box(0.34, 0.12, 0.34, "#a8623a", x, 0.06, z); box(0.44, 0.4, 0.44, "#b8703f", x, 0.32, z); box(0.26, 0.16, 0.26, "#a8623a", x, 0.6, z); box(0.34, 0.06, 0.34, "#c07a48", x, 0.71, z); }
    scene.add(new THREE.HemisphereLight("#ffffff", "#c8b48a", 0.8)); sun(THREE, scene, "#fff2d4", 0.62, [2.5, 11, 5], [0, 0, -1.5]);
    const J = [0, -1.35], ears = [[-1.35, -1.75], [-2.05, -0.9], [-2.4, 0.05], [-1.45, 0.35], [2.15, -1.35], [2.75, -0.5], [2.2, 0.35], [-2.9, -1.6]];
    return {
      marks: {
        jesus: { pos: [J[0], 0, J[1]], face: 0.3 }, scribe: { pos: [1.1, 0, -0.55], face: toward(1.1, -0.55, ...J) + 0.35 },
        ...Object.fromEntries(ears.map(([x, z], i) => [`t${i + 1}`, { pos: [x, 0, z], face: toward(x, z, ...J) }])),
      },
      solids: [[-3.7, -3.1, 0.44, 0.44, 0.75], [4.0, -3.0, 0.44, 0.44, 0.75]], solidNames: ["a water jar", "a water jar"],
      shots: {
        wide: { pos: [0.4, 2.1, 5.2], look: [0, 1.25, -1.8] },
        jesus: { pos: [-0.35, 1.35, 1.75], look: [0.25, 0.9, -1.2] },
        ask: { pos: [-0.9, 1.5, 2.2], look: [0.55, 0.8, -0.95] },
      },
    };
  };

  // ───────── the road down to Jericho ─────────
  SETS["jericho-road"] = function (THREE, scene) {
    scene.background = new THREE.Color("#b8dcf2"); scene.fog = new THREE.Fog("#ecdfc4", 16, 44);
    const box = boxer(THREE, scene), R = ["#c09a6c", "#b48e62", "#cca878", "#a88258"];
    box(48, 0.1, 34, "#cda66e", 0, -0.05, -6, { cast: false });
    // the road, worn by feet: flat patches, each at its own height
    for (let i = 0; i < 26; i++) box(1.5 + hash(i, 1) * 0.8, 0.02, 1.7 + hash(i, 2) * 0.4, i % 2 ? "#dcbd88" : "#d6b57e", -13 + i * 1.04, 0.002 + i * 0.0012, -0.95 + Math.sin(i * 0.5) * 0.14, { cast: false });
    // bare rocky hills in steps, near ones and paler far ones, closing in on the road
    const hill = (cx, cz, w, d, tall, cell, seed, pale) => {
      const nx = Math.round(w / cell), nz = Math.round(d / cell), st = cell * 0.55;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const u = (i + 0.5) / nx * 2 - 1, v = (j + 0.5) / nz * 2 - 1, r = Math.hypot(u, v);
        let h = tall * Math.pow(Math.max(0, 1 - r), 1.05) + (hash(i + seed, j + seed) - 0.5) * tall * 0.28 * (1 - r); h = Math.round(h / st) * st; if (h < st) continue;
        const c = "#" + new THREE.Color(R[Math.floor(hash(i, j, seed) * 4)]).lerp(new THREE.Color("#e8dcc4"), pale).getHexString();
        box(cell, h, cell, c, cx + (i + 0.5 - nx / 2) * cell, h / 2, cz + (j + 0.5 - nz / 2) * cell, { cast: !pale, recv: !pale });
      }
    };
    hill(-6.6, -6.4, 9.5, 6.4, 4.6, 0.62, 3, 0); hill(5.6, -7.2, 10.5, 6.6, 5.4, 0.62, 9, 0); hill(-1.0, -16, 22, 8, 7.5, 1.2, 5, 0.4); hill(14, -17, 18, 8, 8, 1.2, 7, 0.45); hill(-16, -17, 18, 8, 8.6, 1.2, 8, 0.45);
    for (let i = 0; i < 26; i++) { const x = (hash(i, 11) - 0.5) * 13, z = i % 2 ? -2.6 - hash(i, 12) * 1.2 : 1.3 + hash(i, 12) * 0.9; if (z > 0 && Math.abs(x) < 2.6) continue; box(0.2 + hash(i, 13) * 0.4, 0.14 + hash(i, 14) * 0.24, 0.2 + hash(i, 15) * 0.3, R[i % 4], x, 0.09, z, { ry: hash(i, 16) }); }
    for (const [x, z] of [[-3.3, -2.7], [2.7, -2.9], [3.8, 1.2], [-3.9, 1.1]]) for (let k = 0; k < 5; k++) box(0.06, 0.3 + hash(k, x * 10 | 0) * 0.2, 0.06, k % 2 ? "#8a8a4a" : "#9a944e", x + (k - 2) * 0.09, 0.18, z + Math.sin(k * 2) * 0.09, { rz: (k - 2) * -0.16 });
    // his empty bag, thrown down
    box(0.3, 0.12, 0.22, "#8a5a36", 1.62, 0.06, 0.5, { ry: 0.5 }); box(0.12, 0.05, 0.16, "#6e4526", 1.8, 0.03, 0.62, { ry: 0.9 });
    scene.add(new THREE.HemisphereLight("#fff6e4", "#c8a070", 0.76)); sun(THREE, scene, "#ffeccc", 0.6, [3, 11, 4], [0, 0, -1]);
    return {
      marks: {
        hurt: { pos: [0.35, 0.02, 0.45], face: Math.PI / 2 },
        in: { pos: [-3.4, 0, -1.0], face: Math.PI / 2 }, "in-2": { pos: [-3.6, 0, -1.1], face: Math.PI / 2 },
        past: { pos: [4.6, 0, -1.55], face: Math.PI / 2 }, "past-2": { pos: [4.4, 0, -1.5], face: Math.PI / 2 },
        notice: { pos: [-0.7, 0, -1.35], face: 0.75 }, "notice-2": { pos: [-0.5, 0, -1.3], face: 0.7 },
        helper: { pos: [0.85, 0, -0.24], face: -0.35 }, "in-3": { pos: [-3.4, 0, -0.55], face: Math.PI / 2 }, donkey: { pos: [-1.35, 0, -1.8], face: 0.12 },
      },
      shots: { wide: { pos: [0.2, 1.95, 4.7], look: [0.1, 0.75, -0.9] }, help: { pos: [0.75, 1.85, 2.9], look: [0.1, 0.45, 0.0] } },
    };
  };

  // ───────── the schoolyard ─────────
  SETS.schoolyard = function (THREE, scene, opts) {
    const base = SETS.day(THREE, scene, opts), S = 85, box = boxer(THREE, scene);
    // the grass goes on past the fence, with trees along it, so no shot sees the end of the world
    for (const o of [...scene.children]) { if (o.isDirectionalLight) { o.position.set(S + 3, 8, 4); o.target.position.set(S, 0, -1); scene.add(o.target); o.castShadow = true; Object.assign(o.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 22 }); } if (o.isMesh && o.material.color?.getHexString() === "7cc35a") o.material.color.set("#69a84e"); }
    box(60, 0.05, 40, "#64a04a", S, -0.07, -6, { cast: false });
    for (let i = 0; i < 9; i++) { const x = S - 14 + i * 3.5, z = -7.5 - hash(i, 5) * 2; box(0.3, 1.2, 0.3, "#7a4b28", x, 0.6, z, { cast: false }); box(1.7, 1.3, 1.5, i % 2 ? "#4f9a42" : "#458a3a", x, 1.8, z, { cast: false }); box(1.1, 0.8, 1.0, "#5aa84c", x + 0.1, 2.8, z, { cast: false }); }
    box(1.3, 0.07, 0.4, "#a8743f", S + 3.0, 0.4, -2.2); for (const dx of [-0.5, 0.5]) box(0.1, 0.36, 0.34, "#6e4526", S + 3.0 + dx, 0.18, -2.2);   // a bench
    const v = new Vox(); for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, y, z); if (d <= 5.2 && d > 3.6) v.set(x, y, z, Math.abs(y) <= 0 ? "#ffffff" : (Math.atan2(z, x) + Math.PI) % 2.1 < 1.05 ? "#e8574a" : "#3a78c2"); }
    const ball = v.mesh(THREE, 0.026); scene.add(ball);
    let still = 0;
    const A = [-1.7, -1.0], C = [0.35, -1.0], mk = (x, z, tx, tz) => ({ pos: [S + x, 0, z], face: toward(x, z, tx, tz) });
    return {
      ...base,
      marks: { ...base.marks, "play-1": mk(...A, ...C), "play-2": mk(-0.7, -2.1, -0.4, -0.6), "play-3": mk(0.4, -1.15, ...A), alone: { pos: [S + 2.55, 0, -0.75], face: -0.35 }, beside: mk(1.75, -0.6, 2.55, -0.75), join: mk(1.3, -1.7, -0.5, -0.3) },
      shots: {
        wide: { pos: [S + 0.5, 1.9, 4.6], look: [S + 0.4, 1.0, -1.6] },
        alone: { pos: [S + 1.9, 1.35, 2.2], look: [S + 2.0, 0.7, -0.8] },
        together: { pos: [S + 0.2, 1.6, 3.0], look: [S - 0.1, 0.75, -1.1] },
      },
      solids: [[S + 3.0, -2.2, 1.3, 0.4, 0.45]], solidNames: ["the bench"],
      parts: { ...base.parts, "yard.ball": { fade: 0.6, set(k) { still = k; } } },
      tick(t, idle) {
        base.tick?.(t, idle);
        // thrown back and forth between the first and third child, with one bounce; or lying on the grass
        const u = (idle * 0.42) % 2, k = u < 1 ? u : 2 - u, x = -1.35 + k * 1.4, y = 0.13 + Math.abs(Math.cos(k * Math.PI)) * 0.42;
        ball.position.set(S + x * (1 - still) - 0.55 * still, y * (1 - still) + 0.135 * still, -0.75 * (1 - still) - 0.55 * still); ball.rotation.z = -idle * 2.2 * (1 - still);
      },
    };
  };

  // ───────── the two tables of the Law ─────────
  const NUM = { I: [[0, 0, 0, 4]], V: [[0, 2, 0, 4], [1, 0, 1, 1], [2, 2, 2, 4]], X: [[0, 0, 0, 1], [0, 3, 0, 4], [1, 2, 1, 2], [2, 0, 2, 1], [2, 3, 2, 4]] };
  const wide = (s) => [...s].reduce((n, c) => n + (c === "I" ? 2 : 4), -1);
  const tablesVox = () => {
    const v = new Vox(), stone = (x, y, z) => ["#c4bcae", "#bfb7a8", "#c9c1b3", "#bcb3a4"][Math.floor(hash(x, y, z) * 4)];
    const slab = (x0, rows) => {
      const W = 21, H = 62;
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
        const dx = x - (W - 1) / 2, top = H - 10.5; if (y > top && Math.hypot(dx, y - top) > 10.6) continue;                       // round at the top
        for (let z = 0; z < 4; z++) v.set(x0 + x, y, z, stone(x0 + x, y, z));
      }
      const step = 54 / rows.length;
      rows.forEach((r, i) => {                                                                                                        // the numbers, cut into the stone
        const nx = x0 + Math.round((W - wide(r)) / 2), ny = Math.round(55 - (i + 0.5) * step - 1.5); let x = nx;
        for (const c of r) { for (const [a, b, c2, d] of NUM[c]) for (let X = a; X <= c2; X++) for (let Y = b; Y <= d; Y++) { v.set(x + X, ny + Y, 3, "#5a5044"); } x += c === "I" ? 2 : 4; }
      });
    };
    slab(-22, ["I", "II", "III"]); slab(2, ["IV", "V", "VI", "VII", "VIII", "IX", "X"]);
    return v;
  };
  PROPS["stone-tables"] = function (THREE, { spec } = {}) {
    const group = new THREE.Group(), own = spec?.cells, v = own?.length ? new Vox() : tablesVox(); if (own?.length) own.forEach(([x, y, z, c]) => v.set(x, y, z, c));
    group.add(v.mesh(THREE, 0.0145)); return { group };
  };
  PROPS["stone-tables"].vox = tablesVox;

  // ───────── bedtime prayers ─────────
  // The family bedroom (places-world.js) seen across the bed, so the ones who kneel beside it are seen from the front.
  SETS["bedtime-prayer"] = function (THREE, scene, opts) {
    const base = SETS["family-bedroom"](THREE, scene, opts), W = -Math.PI / 2;
    const soft = new THREE.PointLight("#ffd8a0", 1.1, 7, 1.3); soft.position.set(-1.4, 1.9, 0.6); scene.add(soft);     // the lamp on their faces
    return {
      ...base,
      marks: { ...base.marks, "kneel-1": { pos: [0.22, 0, -0.95], face: W }, "kneel-2": { pos: [0.22, 0, -0.1], face: W }, "stand-1": { pos: [1.02, 0, -1.02], face: W + 0.05 }, "stand-2": { pos: [1.02, 0, 0.32], face: W - 0.2 } },
      shots: { ...base.shots, praying: { pos: [-2.5, 1.75, 1.35], look: [0.35, 0.6, -0.65] } },
    };
  };

  SETS.sinai = function (THREE, scene, opts) {
    const base = SETS.wilderness(THREE, scene, opts), box = boxer(THREE, scene), X = 0.72, Z = -1.05;
    box(1.25, 0.34, 0.6, "#a8845c", X, 0.17, Z); box(0.95, 0.16, 0.5, "#b8946a", X + 0.02, 0.42, Z - 0.02); box(0.4, 0.22, 0.4, "#9c7a54", X + 0.72, 0.11, Z + 0.14, { ry: 0.4 });   // the rock they stand on
    const t = tablesVox().mesh(THREE, 0.0145); t.position.set(X + 0.01, 0.5, Z - 0.02); t.rotation.x = -0.1; scene.add(t);
    const M = [-0.55, -0.95], folk = [[-1.75, -0.35], [-2.45, -1.15], [-1.5, 0.75], [2.05, -0.3], [2.75, -1.1], [1.75, 0.8]];
    return {
      ...base,
      marks: { ...base.marks, moses: { pos: [M[0], 0, M[1]], face: 0.12 }, ...Object.fromEntries(folk.map(([x, z], i) => [`i${i + 1}`, { pos: [x, 0, z], face: toward(x, z, 0.1, -1.0) }])) },
      solids: [[X, Z, 1.25, 0.6, 0.5]], solidNames: ["the rock"],
      shots: { ...base.shots, wide: { pos: [0.3, 1.9, 5.0], look: [0, 1.75, -3.0] }, mount: { pos: [0.6, 1.7, 5.4], look: [0, 9.3, -22] }, tables: { pos: [0.45, 1.25, 1.55], look: [0.3, 0.82, -1.0] } },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
