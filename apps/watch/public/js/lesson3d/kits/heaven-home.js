// "What Is Heaven?" (believe-3d lesson 15, Dec 2026). Loaded after believe, places-bible, places-world, christmas, town,
// how-we-live (its fruit trees, cypresses and lavender grow here too) and advent. Places and props only: the people are his.
//   SETS["heaven-garden"]   "I make all things new": a garden with the river of life running toward us out of a golden city, a tree
//                           of life on each side of it with twelve kinds of fruit (Revelation 21 and 22), flowers, a low stone
//                           bridge. God is not drawn: his light shines over the city, with a rainbow round it.
//                           Marks: jesus (on the bridge), a-l1..a-l3, a-r1..a-r3 (on the banks), b-l1, b-l2, b-r1, b-r2 (a step
//                           up behind them), c-l1, c-l2, c-r1, c-r2 (two steps up), angel-l, angel-r.
//                           Shots: wide, ask, quote (room for a card above). Part `garden.glory` brightens the light.
//   SETS["heaven-saints"]   the same garden on a hill: three grassy steps with flowers, a rose hedge behind. Marks: jesus, mary, f1..f6
//                           (front), m1..m4 (beside them), k1..k7 (back). Shots: wide, ask, quote, pair (the two in the middle of the front row, with Jesus and Mary). Part `garden.glory`.
//   SETS["heaven-gates"]    before the gates of heaven: a jasper wall on foundations set with twelve kinds of jewels, pearl towers, two golden
//                           doors. Part `gates.open` swings them open, and the garden and the light are behind them.
//                           Marks: jesus, l1..l3, r1..r3. Shots: wide, quote.
//   SETS["schoolyard-friends"] the schoolyard, everyone's face seen in the shot `together`.
//   SETS["family-remembers"] the bedroom of `bedtime-prayer` with the family seen from the front. Marks: back-1, back-2, front-1, front-2.
//                           Shot: praying.
//   SETS["coming-in-glory"] the sky of the second coming (advent.js) in a deeper blue, so the light around Jesus is seen.
//   PROPS["heaven-hill"], PROPS["saint-in-heaven"]: for the thumbnails (a green rise with the tree; a saint with his halo, hands joined).
//   PROPS["tree-of-life"], PROPS["heaven-gate"], PROPS["heaven-city"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const pick = (list, x, y, z = 0) => list[Math.floor(hash(x, y, z) * list.length)];
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const smooth = (k) => k * k * (3 - 2 * k);

  // Small voxels drawn as one skin (as in how-we-live.js): only outside faces, and neighbors of one color joined into one face.
  const layer = (V) => {
    const m = new Map(), K = (x, y, z) => (x + 2048) * 16777216 + (y + 2048) * 4096 + (z + 2048), r = (a) => Math.round(a / V);
    const L = {
      V, m, r,
      set(x, y, z, c) { m.set(K(x, y, z), [x, y, z, typeof c === "function" ? c(x, y, z) : c]); },
      box(x0, y0, z0, x1, y1, z1, c) { for (let x = r(x0); x < Math.max(r(x1), r(x0) + 1); x++) for (let y = r(y0); y < Math.max(r(y1), r(y0) + 1); y++) for (let z = r(z0); z < Math.max(r(z1), r(z0) + 1); z++) L.set(x, y, z, c); },
      ball(cx, cy, cz, rx, ry, rz, c, rough = 0) { for (let x = r(cx - rx); x <= r(cx + rx); x++) for (let y = r(cy - ry); y <= r(cy + ry); y++) for (let z = r(cz - rz); z <= r(cz + rz); z++) { const d = ((x + 0.5) * V - cx) ** 2 / rx ** 2 + ((y + 0.5) * V - cy) ** 2 / ry ** 2 + ((z + 0.5) * V - cz) ** 2 / rz ** 2; if (d <= 1 - rough * hash(x, y, z)) L.set(x, y, z, c); } },
      add(vox, dx = 0, dy = 0, dz = 0) { for (const [x, y, z, c] of vox.m.values()) L.set(x + dx, y + dy, z + dz, c); return L; },
      mesh(THREE, o = {}) {
        const pos = [], nor = [], col = [], idx = [], C = new THREE.Color(), planes = new Map();
        const F = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [-1, 0, 0, 0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 0, 1, 1, 0, 0], [0, -1, 0, 1, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0, 0, 1, 0], [0, 0, -1, 0, 1, 0, 1, 0, 0]];
        for (const [x, y, z, c] of m.values()) F.forEach(([a, b, d, ux, uy, uz, wx, wy, wz], k) => {
          if (m.has(K(x + a, y + b, z + d))) return;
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
  const LEAF = ["#4f8a44", "#437a3c", "#5f9a50", "#3a6e38"], BLOOM = ["#e8574a", "#f4c93a", "#fbf6ee", "#a86ad8", "#f28ab0", "#f08a3c", "#5a8ae8"];
  // the twelve stones of Revelation 21: jasper, sapphire, agate, emerald, onyx, carnelian, chrysolite, beryl, topaz, chrysoprase, jacinth, amethyst
  const GEMS = ["#3f8f7a", "#2f5fc0", "#c8785a", "#2f9a58", "#b85a78", "#c83a34", "#c8b83a", "#4ab0b0", "#eaa52e", "#86b83c", "#d8602e", "#8a4ac0"];
  const PEARL = ["#f4ead8", "#efe2da", "#f8f0e2", "#eadfe2"], GOLD = ["#e8b83c", "#dca930", "#f2c850", "#d49c28"];

  /** The foundations of Revelation 21: rows of pale cut stones, a jewel set in the middle of each, the twelve kinds in turn. */
  const founded = (x, y) => { const row = Math.floor(y / 6), u = x + (row % 2 ? 4 : 0), n = Math.floor(u / 8), i = ((u % 8) + 8) % 8, j = y % 6; if (i === 0 || j === 0) return "#c2a878"; if (i >= 3 && i <= 5 && j >= 2 && j <= 4) { const g = GEMS[(((n * 5 + row * 7) % 12) + 12) % 12]; return i === 3 && j === 4 ? "#ffffff" : g; } return pick(["#ead8ae", "#e2cd9e", "#f0e0ba"], n, row, 3); };

  // ───────── a tree of life: a thick twisted trunk with roots, a wide round crown, twelve kinds of fruit ─────────
  const FRUIT = ["#e03a2e", "#f0862a", "#f6cf3a", "#a8cc3a", "#8a3a9a", "#e8607a", "#c8283a", "#f0b85a", "#5a4ac0", "#f49a8a", "#d8542a", "#fff0b0"];
  const lifeVox = (seed = 1) => {
    const v = new Vox(), BARK = ["#7a5636", "#6c4b2e", "#87623f", "#735030"];
    for (let y = 0; y <= 24; y++) {                                       // three stems wound round one another
      const wide = y < 4 ? 3.4 - y * 0.35 : 2.0 - (y - 4) * 0.02;
      for (let s = 0; s < 3; s++) { const a = s * 2.094 + y * 0.17 + seed, q = 1.7 + (y > 15 ? (y - 15) * 0.55 : 0), cx = Math.cos(a) * q, cz = Math.sin(a) * q; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (x * x + z * z <= wide * wide) { const X = Math.round(cx + x), Z = Math.round(cz + z); v.set(X, y, Z, pick(BARK, X + s, y >> 1, Z)); } }
    }
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed; for (let k = 4; k < 9; k++) { const x = Math.round(Math.cos(a) * k), z = Math.round(Math.sin(a) * k); for (let y = 0; y <= (k < 6 ? 1 : 0); y++) { v.set(x, y, z, pick(BARK, x, y, z)); v.set(x + 1, y, z, pick(BARK, x + 1, y, z)); } } }
    const balls = [[0, 36, 0, 12], [-11, 31, 2, 9], [11, 32, -1, 9.4], [1, 30, 9, 8.4], [-3, 31, -9, 8], [6, 43, 1, 8], [-6, 42, -1, 7.6], [-17, 27, 0, 5.6], [17, 28, 2, 5.8], [0, 48, 0, 5.6]];
    for (const [cx, cy, cz, r] of balls) for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r * 0.85); y <= cy + r * 0.85; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) {
      const d = Math.hypot(x - cx, (y - cy) * 1.2, z - cz); if (d > r - hash(x + seed, y, z) * 1.7 || d < r - 3.6) continue;
      const lit = (y - cy) / r + hash(x, y + seed, z) * 0.7;
      v.set(x, y, z, lit > 0.85 ? "#a8d45e" : lit > 0.5 ? "#7cbc4c" : lit > 0.05 ? "#5aa344" : lit > -0.35 ? "#418a3c" : "#327236");
    }
    let n = 0;
    for (const [cx, cy, cz, r] of balls) for (let i = 0; i < 11; i++) {   // the fruit hangs on the outside, each kind in its own color
      const a = i * 2.4 + cx, t = -0.62 + (i / 11) * 1.25, q = Math.sqrt(1 - t * t) * (r - 0.4), x = Math.round(cx + Math.cos(a) * q), y = Math.round(cy + t * r * 0.8), z = Math.round(cz + Math.sin(a) * q), c = FRUIT[n++ % 12];
      if (balls.some(([bx, by, bz, br]) => Math.hypot(x - bx, (y - by) * 1.2, z - bz) < br - 2.2)) continue;
      for (const [p, q2, s] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]]) v.set(x + p, y + q2, z + s, c);
    }
    return v;
  };

  // ───────── the golden city, far off: jeweled foundations, gates of pearl, domes and spires of East and West ─────────
  const cityVox = (HALF = 62) => {
    const v = new Vox(), IVORY = ["#ead29a", "#e2c88c", "#f0dcac"], ROSE = ["#dc9484", "#d28878"], SKYB = ["#86a8d4", "#7a9ecc"], TEAL = ["#3a8a86", "#327a78"];
    const arch = (cx, w, h, z, rim) => { for (let x = cx - w - 2; x <= cx + w + 2; x++) for (let y = 0; y <= h + 2; y++) { const d = y > h - w ? Math.hypot(x - cx, y - (h - w)) : Math.abs(x - cx); if (d <= w) v.set(x, y, z, d > w - 1.1 ? "#ffe9b0" : "#fff8e0"); else if (d <= w + 1.7) { v.set(x, y, z, pick(rim, x, y)); v.set(x, y, z + 1, pick(rim, x, y)); } } };
    const block = (x0, x1, y1, z0, z1, pal) => { for (let x = x0; x <= x1; x++) for (let y = 0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (z === z1 || x === x0 || x === x1 || y === y1) v.set(x, y, z, pick(pal, x >> 1, y >> 1, z)); };
    // what stands behind the wall: houses and towers, each its own height, with rows of lit windows
    const T = [[-56, 5, 30, "spire", IVORY], [-46, 7, 24, "dome", ROSE], [-35, 5, 38, "spire", GOLD], [-25, 7, 31, "dome", IVORY], [-15, 4, 42, "spire", ROSE], [15, 4, 42, "dome", IVORY], [25, 7, 32, "spire", SKYB], [35, 5, 39, "dome", GOLD], [46, 7, 25, "spire", IVORY], [56, 5, 31, "dome", ROSE]];
    for (const [cx, w, h, top, pal] of T) {
      if (Math.abs(cx) + w > HALF) continue;
      block(cx - w, cx + w, h, -12, -6, pal); for (const y of [h - 8, h]) for (let x = cx - w; x <= cx + w; x++) v.set(x, y, -5, pick(GOLD, x, y));
      for (let y = 19; y < h - 3; y += 6) for (let x = cx - w + 2; x <= cx + w - 2; x += 3) { v.set(x, y, -6, "#fff3c0"); v.set(x, y + 1, -6, "#fff3c0"); v.set(x, y + 2, -6, "#ffe08a"); }
      if (top === "dome") { const prof = [w - 1, w, w + 0.6, w + 0.4, w - 0.4, w - 1.6, w - 3, w - 4.4, 1.4, 1, 0.6]; prof.forEach((r, k) => { if (r <= 0) r = 0.7; for (let x = -w - 1; x <= w + 1; x++) for (let z = -w - 1; z <= w + 1; z++) if (Math.hypot(x, z * 1.5) <= r) v.set(cx + x, h + 1 + k, -9 + z, pick(GOLD, x >> 1, k, z)); }); for (let k = 0; k < 3; k++) v.set(cx, h + 12 + k, -9, "#ffe48a"); }
      else for (let k = 0; k <= w * 2 + 3; k++) { const r = (w + 1) * (1 - k / (w * 2 + 4)); for (let x = -w - 1; x <= w + 1; x++) for (let z = -3; z <= 3; z++) if (Math.abs(x) <= r && Math.abs(z) <= r) v.set(cx + x, h + 1 + k, -9 + z, pick(TEAL, k >> 1, x)); if (k === w * 2 + 3) for (let q = 0; q < 3; q++) v.set(cx, h + 1 + k + q, -9, "#ffe48a"); }
    }
    for (let x = -HALF; x <= HALF; x++) for (let y = 0; y <= 17; y++) for (let z = -2; z <= 0; z++) if (z === 0 || y === 17) v.set(x, y, z, y < 12 ? founded(x, y) : y === 17 ? pick(GOLD, x, 1) : pick(IVORY, (x + (y & 1) * 2) >> 2, y));
    for (let x = -HALF; x <= HALF; x++) if (((x % 4) + 4) % 4 < 2) v.set(x, 18, 0, pick(GOLD, x, 2));
    arch(0, 8, 22, 1, PEARL); for (const s of [-1, 1]) if (HALF > 40) arch(s * 38, 4, 13, 1, PEARL);
    return v;
  };

  // ───────── the gate: jasper wall, twelve courses of colored stones, two pearl towers; the doors are apart, so they can swing ─────────
  const GW = 1.25, GH = 2.75;                                            // half the opening; the top of its round arch
  const jasper = (x, y, z) => { const row = Math.floor(y / 5), u = x + (row % 2 ? 5 : 0), j = y % 5 === 0 || ((u % 10) + 10) % 10 === 0; return j ? "#3a7c7c" : pick(["#4f9a94", "#488f8c", "#57a49a", "#438886"], Math.floor(u / 10), row, 5); };
  const gateLayer = (half) => {
    const B = layer(0.05), C = GH - GW;
    for (let x = B.r(-half); x < B.r(half); x++) for (let y = 0; y < 56; y++) {
      const X = Math.abs((x + 0.5) * 0.05), Y = (y + 0.5) * 0.05; if (X < 2.0) continue;
      for (let z = 0; z < 6; z++) B.set(x, y, z, y < 12 ? founded(x, y) : y >= 54 ? pick(GOLD, x >> 1, y) : jasper(x, y, z));
      if (y === 11 || y === 52) B.set(x, y, 6, pick(GOLD, x >> 1, y));
      if (y === 55 && ((x % 8) + 8) % 8 < 4) for (let k = 0; k < 4; k++) for (let z = 1; z < 5; z++) B.set(x, 56 + k, z, pick(k === 3 ? GOLD : PEARL, x >> 2, k));
    }
    for (const s of [-1, 1]) {                                            // a round pearl tower on each side, gold bands, a gold dome
      const cx = s * 1.72;
      for (let y = 0; y < 72; y++) { const band = y < 12 || y === 40 || y === 41 || y >= 69, R = band ? 0.49 : 0.44; for (let x = B.r(cx - 0.5); x < B.r(cx + 0.5); x++) for (let z = -8; z < 14; z++) { const d = Math.hypot((x + 0.5) * 0.05 - cx, (z + 0.5) * 0.05 - 0.15); if (d <= R && d > R - 0.13) B.set(x, y, z, y < 12 ? founded(x, y) : band ? pick(GOLD, x, y, z) : pick(PEARL, x >> 2, Math.floor(y / 4), z >> 2)); else if (d <= R && y === 71) B.set(x, y, z, GOLD[0]); } }
      for (let k = 0; k < 14; k++) { const R = [0.42, 0.47, 0.5, 0.51, 0.5, 0.46, 0.41, 0.34, 0.27, 0.2, 0.13, 0.08, 0.05, 0.05][k]; for (let x = B.r(cx - 0.55); x < B.r(cx + 0.55); x++) for (let z = -9; z < 15; z++) if (Math.hypot((x + 0.5) * 0.05 - cx, (z + 0.5) * 0.05 - 0.15) <= R) B.set(x, 72 + k, z, pick(GOLD, x >> 1, k, z >> 1)); }
      for (const y0 of [22, 48]) for (let u = -2; u <= 1; u++) for (let y = y0; y < y0 + 10; y++) if (y < y0 + 8 || u === -1 || u === 0) B.set(B.r(cx) + u, y, 11, y < y0 + 9 ? "#fff0b4" : "#ffe08a");   // lit windows
    }
    for (let x = B.r(-1.6); x < B.r(1.6); x++) for (let y = B.r(C); y < 66; y++) {   // the arch between them, in pearl with a gold edge
      const X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05, d = Math.hypot(X, Y - C); if (d < GW + 0.02 || (Math.abs(X) > GW + 0.12 && Y < C)) continue;
      const rim = d < GW + 0.12, top = y >= 63;
      for (let z = 0; z < 6; z++) B.set(x, y, z, rim || top ? pick(GOLD, x >> 1, y >> 1) : pick(PEARL, Math.floor(Math.atan2(Y - C, X) * 5), Math.floor(d * 4), 3)); if (rim || top) B.set(x, y, 6, pick(GOLD, x >> 1, y >> 1, 4));
    }
    for (let y = 66; y < 80; y++) for (const x of [-1, 0]) for (const z of [2, 3]) B.set(x, y, z, GOLD[2]); for (let x = -5; x < 5; x++) for (const y of [74, 75]) for (const z of [2, 3]) B.set(x, y, z, GOLD[2]);   // a cross over it
    return B;
  };
  // one leaf of the doors, hinged at x 0 and running to x = s * GW: gold with raised panels, a cross, studs and a ring
  const doorLayer = (s) => {
    const B = layer(0.05), n = Math.round(GW / 0.05) - 1, C = GH - GW, G = ["#7a4a1c", "#704318", "#845222"], HI = ["#f2cb58", "#e8bc48"];
    for (let u = 0; u < n; u++) for (let y = 0; y < GH / 0.05; y++) {
      const X = GW - (u + 0.5) * 0.05, Y = (y + 0.5) * 0.05; if (Y > C && Math.hypot(X, Y - C) > GW - 0.04) continue;
      const edge = u < 2 || u >= n - 2 || y < 2 || (Y > C && Math.hypot(X, Y - C) > GW - 0.14) || [17, 33].includes(y), mx = u - (n >> 1), cross = y > 34 && y < 50 && ((Math.abs(mx) <= 1) || (Math.abs(mx) <= 5 && y >= 43 && y <= 45)), panel = !edge && u > 3 && u < n - 4 && ((y > 4 && y < 15) || (y > 19 && y < 31));
      const x = s < 0 ? -1 - u : u;                                      // drawn from the hinge outward, along +x or -x
      for (let z = 0; z < 2; z++) B.set(x, y, z, edge ? pick(HI, u >> 1, y >> 1) : panel ? pick(["#4e2c12", "#48280f", "#563216"], u >> 2, y >> 2) : pick(G, u >> 2, y >> 2));
      if (edge || cross) { B.set(x, y, 2, cross ? "#fff0b8" : pick(HI, u, y)); B.set(x, y, -1, pick(HI, u, y)); } if (panel && (u + y) % 5 === 0) B.set(x, y, 2, "#f2cb58");
    }
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]]) B.set(s < 0 ? -1 - (n - 4 + a) : n - 4 + a, 24 + b, 3, "#fff0b8");
    return B;
  };

  // ───────── the light, the sky, the ground ─────────
  const skyDome = (THREE, scene) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = mix(vec3(1.0,0.86,0.62), vec3(0.62,0.82,0.97), smoothstep(0.02,0.2,h)); c = mix(c, vec3(0.24,0.5,0.86), smoothstep(0.18,0.62,h)); gl_FragColor = vec4(c,1.0); }" }));
    m.renderOrder = -5; scene.add(m);
  };
  /** God's light over the city: a soft gold shine with slow rays, and a rainbow round it. */
  const glory = (THREE, into, x, y, z, size) => {
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, amt: { value: 0 } },
      vertexShader: "varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `varying vec2 p; uniform float t; uniform float amt;
        vec3 hue(float k){ return clamp(vec3(abs(k*6.0-3.0)-1.0, 2.0-abs(k*6.0-2.0), 2.0-abs(k*6.0-4.0)), 0.0, 1.0); }
        void main(){ float r = length(p), a = atan(p.y, p.x), fade = 1.0 - smoothstep(0.55, 1.0, r);
          float ray = 0.5 + 0.5 * sin(a * 9.0 + t * 0.12) * sin(a * 5.0 - t * 0.09);
          float core = exp(-r * r * 26.0), wide = exp(-r * 3.4) * (0.5 + 0.3 * amt), beams = ray * fade * (0.16 + 0.22 * amt) * smoothstep(0.05, 0.2, r);
          float a1 = clamp(core * 1.1 + wide + beams, 0.0, 1.0); vec3 c = mix(vec3(1.0,0.9,0.6), vec3(1.0,0.99,0.93), core);
          float b = (r - 0.56) / 0.13, bow = step(0.0, b) * step(b, 1.0) * smoothstep(-0.1, 0.25, p.y) * smoothstep(0.0,0.15,b) * smoothstep(1.0,0.85,b) * 0.42;
          vec3 rb = mix(vec3(1.0), hue(0.78 * (1.0 - b)), 0.72); float o = a1 + bow * (1.0 - a1); gl_FragColor = vec4((c * a1 + rb * bow * (1.0 - a1)) / max(o, 0.001), o); }` });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); m.position.set(x, y, z); m.renderOrder = -4; into.add(m); return mat.uniforms;
  };

  const DARK = ["#1f4a2c", "#1a4226", "#255434", "#163a20"], ROSES = ["#e87a94", "#f4e6d8", "#d84a5a", "#f0b0c0"];
  /** A thick rose bush, dark and leafy, with a round top: what stands behind Jesus, so the light round his head is seen. */
  const roseBush = (THREE, w, h, d, y0 = 0) => {
    const L = layer(0.05);
    for (let i = -Math.ceil(w / 0.05) - 2; i <= w / 0.05 + 2; i++) for (let y = Math.round(y0 / 0.05); y < h / 0.05 + 2; y++) for (let k = -Math.ceil(d / 0.05) - 1; k <= d / 0.05 + 1; k++) {
      const x = (i + 0.5) * 0.05 / w, Y = (y + 0.5) * 0.05, z = (k + 0.5) * 0.05 / d, top = h - w * 0.75, q = Y > top ? Math.hypot(x, (Y - top) / (h - top), z) : Math.hypot(x, z * 0.8), rough = hash(i >> 1, y >> 1, k >> 1);
      if (q > 0.93 + rough * 0.14) continue; const edge = Math.abs(x) > 0.62 || Y > h - 0.22;
      L.set(i, y, k, q > 0.84 && hash(i >> 1, (y >> 1) + 5, 3) > (edge ? 0.86 : 0.965) ? pick(ROSES, i >> 1, y >> 1, 2) : pick(DARK, i >> 1, y >> 1, k >> 1));
    }
    return L.mesh(THREE);
  };

  /** The garden. `mid`: what runs down its middle ("river", "path" or "hill"); `dz` moves it all away from us; `keep(x, z)`: nothing grows there. */
  function garden(THREE, scene, { mid = "river", dz = 0, keep = () => false, steps = [], south = 62 } = {}) {
    scene.background = new THREE.Color("#9fd0f0"); scene.fog = new THREE.Fog("#e6eede", 20, 70); skyDome(THREE, scene);
    const W = new THREE.Group(); W.position.z = dz; scene.add(W);
    const A = layer(0.1), P = layer(0.04), far = layer(0.4), river = mid === "river";
    const cx = (z) => (z < -4 ? Math.sin((z + 4) * 0.42) * 0.55 : 0), hw = (z) => 0.95 + Math.max(0, z + 1) * 0.05 + (z < -4 ? 0.1 : 0);
    const wet = (x, z, m = 0) => river && Math.abs(x - cx(z)) < hw(z) + m, path = (x, z) => mid === "path" && Math.abs(x) < 0.85 + Math.sin(z * 0.8) * 0.05;
    const GR = ["#78b852", "#70b04c", "#82c05a", "#6aa848"], PAVE = ["#ecd9a4", "#e4cd92", "#f2e2b6", "#dcc488"];
    const top = (x, z) => { let h = 0; for (const [x0, x1, z0, z1, y] of steps) if (x >= x0 && x < x1 && z >= z0 && z < z1) h = Math.max(h, y); return h; };
    for (let i = -90; i < 90; i++) for (let k = -165; k < south; k++) {
      const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1; if (wet(x, z)) continue;
      const h = Math.round(top(x, z) * 10), bank = wet(x, z, 0.14);
      for (let y = h - 1; y >= (bank ? -3 : h ? -1 : -1); y--) A.set(i, y, k, y < h - 1 || (bank && y < -1) ? (h ? pick(["#d8c49a", "#ccb88c", "#e2d0aa"], i >> 2, y >> 1, k >> 2) : "#8a7a54") : path(x, z) ? ((k + ((i >> 2) % 2) * 2) % 4 === 0 || i % 4 === 0 ? "#cdb47a" : pick(PAVE, i >> 2, (k + ((i >> 2) % 2) * 2) >> 2)) : pick(GR, i >> 2, 3, k >> 2));
    }
    far.box(-34, -0.4, -30, 34, -0.05, 14, (x, y, z) => pick(["#7ab458", "#72aa50", "#84be62", "#6ea44c"], x >> 2, 2, z >> 2));
    if (river) for (const [k, c] of [...far.m]) { const x = (c[0] + 0.5) * 0.4, z = (c[2] + 0.5) * 0.4; if (Math.abs(x) < 3 && z > -20 && z < 8) far.m.delete(k); }
    if (river) for (let i = -8; i < 8; i++) for (let k = -51; k < -41; k++) { const x = (i + 0.5) * 0.4, z = (k + 0.5) * 0.4; if (!wet(x, z, 0.2)) far.set(i, -1, k, pick(GR, i, 3, k)); }
    for (const [hx, hz, hw2, hd, hh, c] of [[-22, -17, 11, 7, 4.4, 0], [22, -17, 11, 7, 4.8, 1], [-27, -4, 8, 9, 3.6, 1], [27, -4, 8, 9, 3.8, 0]]) {
      far.ball(hx, 0, hz, hw2, hh, hd, (x, y, z) => pick(c ? ["#8cc47a", "#84bc72", "#94cc82"] : ["#98cc84", "#90c47c", "#a0d48c"], x >> 2, y >> 1, z >> 2));
      for (let i = 0; i < 9; i++) { const a = hash(i, hh * 10, 3) * 6.28, q = 0.2 + hash(i, hd, 5) * 0.5, y = hh * Math.sqrt(1 - q * q); far.ball(hx + Math.cos(a) * hw2 * q, y + 0.6, hz + Math.sin(a) * hd * q, 0.75, 0.95, 0.75, (a2, b, c2) => pick(i % 4 === 1 ? ["#f0a8c0", "#e898b4"] : ["#5f9a50", "#6aa65a", "#549048"], a2, b, c2)); }
    }
    // the river of life, clear as crystal, coming out of the city
    let water = null;
    if (river) {
      const pos = [], uv = [], idx = [], N = 90; for (let i = 0; i <= N; i++) { const z = -18.6 + (i / N) * 25, w = hw(z) + 0.12; pos.push(cx(z) - w, -0.1, z, cx(z) + w, -0.1, z); uv.push(-w, z, w, z); if (i) { const n = i * 2; idx.push(n - 2, n, n - 1, n - 1, n, n + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx);
      water = { t: { value: 0 } };
      W.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: water, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `varying vec2 u; uniform float t; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
          void main(){ vec2 c = floor(u * vec2(9.0, 6.0) - vec2(0.0, t * 2.2)); float e = smoothstep(0.55, 1.1, abs(u.x));
            vec3 col = mix(vec3(0.13,0.44,0.76), vec3(0.34,0.72,0.88), e); col += (h(floor(c / vec2(2.0, 1.0))) - 0.5) * 0.09;
            float g = step(0.955, h(c + 7.0)); col = mix(col, vec3(0.92,0.98,1.0), g * (0.55 + 0.35 * sin(t * 2.0 + h(c) * 6.28)));
            float far = smoothstep(-15.0, -18.5, u.y); col = mix(col, vec3(1.0,0.93,0.7), far * 0.6); gl_FragColor = vec4(col, 1.0); }` })));
      for (let z = -13; z < 5.4; z += 0.2) for (const s of [-1, 1]) { if (Math.abs(z + 1.7) < 0.8) continue; const q = hash(Math.round(z * 10), s, 2), x = cx(z) + s * (hw(z) + 0.05); P.ball(x, 0.0, z, 0.075 + q * 0.04, 0.05 + q * 0.03, 0.09, pick([...GEMS, "#f4ead8", "#e8dcc4", "#f4ead8", "#d8ccb4", "#e8dcc4"], Math.round(z * 10), s, 8)); }
    }
    // trees: a tree of life on each side, his fruit trees and cypresses further out
    const put = (vox, V, x, z, ry = 0) => { const m = layer(V).add(vox).mesh(THREE); m.position.set(x, top(x, z) - 0.02, z); m.rotation.y = ry; W.add(m); };
    const his = (kit) => PROPS[kit]?.vox?.();
    for (const [x, z, i, V] of mid === "hill" ? [[-4.7, -6.4, 1, 0.092], [4.8, -6.6, 3, 0.092]] : [[-3.7, -5.5, 1, 0.088], [3.75, -5.7, 3, 0.088]]) put(lifeVox(i), V, x, z, i * 0.7);
    const ft = his("fruit-tree"), cy = his("cypress"), lav = his("lavender");
    if (ft) for (const [x, z, V] of [[-6.8, -3.6, 0.075], [6.9, -3.8, 0.075], [-8.0, -7.4, 0.09], [8.1, -7.8, 0.09], [-2.4, -11.5, 0.09], [2.6, -11.9, 0.09]]) put(ft, V, x, z, x);
    if (cy) for (const [x, z, V] of [[-6.1, -8.8, 0.07], [6.2, -9.0, 0.07], [-5.0, -11.5, 0.08], [5.2, -11.8, 0.08], [-9.4, -10.4, 0.085], [9.5, -10.6, 0.085]]) put(cy, V, x, z, z);
    // flowers in drifts, each drift one or two colors; nothing grows where people stand
    const blossom = (x, z, i) => { const y0 = top(x, z), h = 0.1 + hash(i, 5) * 0.16, c = BLOOM[(Math.floor(hash(Math.floor(x / 1.1), Math.floor(z / 1.1), 6) * 7) + (i % 5 === 0 ? 1 : 0)) % 7]; P.box(x, y0, z, x + 0.04, y0 + h, z + 0.04, LEAF[i % 4]); P.box(x - 0.04, y0 + h, z - 0.04, x + 0.08, y0 + h + 0.04, z + 0.08, c); P.box(x, y0 + h + 0.04, z, x + 0.04, y0 + h + 0.08, z + 0.04, c === "#f4c93a" ? "#e08a2a" : "#f6d860"); if (i % 2) P.box(x + 0.04, y0, z, x + 0.12, y0 + 0.06, z + 0.04, LEAF[(i + 1) % 4]); };
    for (let i = 0; i < 1500; i++) { const x = (hash(i, 11) - 0.5) * 17, z = -10 + hash(i, 12) * 15; if (wet(x, z, 0.24) || Math.abs(x) < 1.05 && mid === "path" || keep(x, z) || hash(Math.floor(x / 1.1), Math.floor(z / 1.1), 9) < 0.3) continue; blossom(x, z, i); }
    if (lav && mid !== "hill") for (const s of [-1, 1]) for (const z of [-7.4, -9.6]) { const m = layer(0.04).add(lav).mesh(THREE); m.position.set(s * 1.75 - 0.35 + (river ? cx(z) : 0), -0.01, z); W.add(m); }
    // the city under God's light, and the light that fills its gate
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 3.75), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec2 u; void main(){ vec2 p = vec2((u.x - 0.5) * 2.75, u.y * 3.75 - 2.4); float d = p.y > 0.0 ? length(p) : abs(p.x); float a = 1.0 - smoothstep(1.05, 1.35, d); gl_FragColor = vec4(1.0, 0.965, 0.8, a); }" }));
    inside.position.set(0.085, (mid === "hill" ? 0.6 : -0.12) + 1.87, -18.0); W.add(inside);
    const city = layer(0.17).add(cityVox()).mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#0c0804") } }); city.position.set(0, mid === "hill" ? 0.6 : -0.12, -18.4); W.add(city);
    const light = glory(THREE, W, 0, mid === "hill" ? 6.6 : 5.6, -21.6, 27);
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; W.add(land); const am = A.mesh(THREE, { cast: false }); W.add(am); const pm = P.mesh(THREE); pm.position.set(0.003, 0.002, 0.003); W.add(pm);
    const puffs = layer(0.4); for (const [x, y, z, s] of [[-13, 10.5, -19, 1.1], [13.5, 11, -19, 1.2], [-20, 8, -14, 0.9], [20, 8.4, -14, 0.9]]) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) puffs.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, "#ffffff");
    const pf = puffs.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }); W.add(pf);
    scene.add(new THREE.HemisphereLight("#fdf8ec", "#8ab070", 0.72));
    const key = new THREE.DirectionalLight("#fff0cc", 0.58); key.position.set(2.2, 11, 5); key.target.position.set(0, 0, -1.4); scene.add(key.target); key.castShadow = true; Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 26 }); scene.add(key);
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-c", from: [8, 4.2, -7], to: [-8, 4.8, -6.6], first: 3, every: 19 }]) : () => {};
    let shine = 0;
    return { W, P, part: { fade: 2.4, set(k) { shine = k; } }, tick(t, idle) { beasts(idle); light.t.value = idle; light.amt.value = shine; if (water) water.t.value = idle; pf.position.x = Math.sin(idle * 0.05) * 0.6; } };
  }

  // ───────── the garden with the river ─────────
  SETS["heaven-garden"] = function (THREE, scene) {
    const B1 = 0.5, B2 = 1.1, steps = [];
    for (const s of [-1, 1]) { const x0 = s < 0 ? -5.4 : 1.95, x1 = s < 0 ? -1.95 : 5.4; steps.push([x0, x1, -2.75, -1.55, B1], [x0 + (s > 0 ? 0.3 : 0), x1 - (s < 0 ? 0.3 : 0), -4.1, -2.75, B2]); }
    const g = garden(THREE, scene, { steps, keep: (x, z) => (Math.abs(x) < 5.5 && z > -4.2 && z < 1.4) || (Math.abs(x) < 3 && z >= 1.4 && z < 3) || (Math.abs(x) < 2.3 && z > -7.2 && z < 0) });
    // the low bridge where Jesus stands: pale stones over one round arch
    const BZ = -1.7, D = 0.26, br = layer(0.05), S = ["#ead9ae", "#e0cc9c", "#f2e4c0", "#d8c290"];
    for (let i = -32; i < 32; i++) for (let y = -2; y < 6; y++) for (let k = -11; k < 11; k++) { const x = (i + 0.5) * 0.05, Y = (y + 0.5) * 0.05, h = Math.abs(x) < 0.75 ? D : D - (Math.abs(x) - 0.75) * 0.3; if (Y > h || Math.hypot(x / 0.8, (Y + 0.1) / 0.24) < 1) continue; const edge = k === -11 || k === 10; br.set(i, y, k, (i + ((y >> 1) % 2) * 4) % 8 === 0 || (y + 2) % 3 === 0 ? "#c4ae7c" : pick(edge ? S : S, (i + ((y >> 1) % 2) * 4) >> 3, y >> 1, k >> 2)); }
    const bm = br.mesh(THREE); bm.position.set(0.002, 0.003, BZ + 0.002); scene.add(bm);
    const bower = roseBush(THREE, 0.86, 1.72, 0.22, 0.1); bower.position.set(0, 0, BZ - 0.72); scene.add(bower);   // roses behind him, on the far side of the bridge
    // a border of small flowers along the front of each step
    const F = layer(0.04); for (const [x0, x1, , z1, y] of steps) for (let x = x0 + 0.06; x < x1 - 0.06; x += 0.12) { const i = Math.round(x * 25); const b = y === B1 ? 0 : B1; F.box(x, b, z1 + 0.02, x + 0.08, b + 0.12 + hash(i, 1) * 0.1, z1 + 0.09, LEAF[((i % 4) + 4) % 4]); F.box(x, b + 0.13 + hash(i, 1) * 0.1, z1 + 0.02, x + 0.09, b + 0.2 + hash(i, 1) * 0.1, z1 + 0.1, BLOOM[Math.floor(hash(i, 2, Math.round(y * 10)) * 7)]); }
    const fm = F.mesh(THREE); fm.position.set(0.004, 0.003, 0.005); scene.add(fm);
    const at = (x, y, z) => ({ pos: [x, y, z], face: Math.max(-0.42, Math.min(0.42, toward(x, z, 0, 3))) });
    const marks = { jesus: { pos: [0, D, BZ], face: 0 }, "angel-l": { pos: [-1.5, 0, -3.5], face: 0.12 }, "angel-r": { pos: [1.5, 0, -3.5], face: -0.12 } };
    for (const [s, n] of [[-1, "l"], [1, "r"]]) { [[1.75, 0.15], [2.85, -0.1], [3.95, -0.35]].forEach(([x, z], i) => (marks[`a-${n}${i + 1}`] = at(s * x, 0, z))); [[2.35, -2.1], [3.5, -2.2]].forEach(([x, z], i) => (marks[`b-${n}${i + 1}`] = at(s * x, B1, z))); [[2.75, -3.4], [4.1, -3.4]].forEach(([x, z], i) => (marks[`c-${n}${i + 1}`] = at(s * x, B2, z))); }
    return { marks, shots: {
      wide: { pos: [0.25, 2.6, 7.6], look: [0, 1.5, -2.6] }, quote: { pos: [0.25, 2.3, 9.2], look: [0, 2.75, -2.6] }, ask: { pos: [0.25, 2.4, 9.2], look: [0, 1.95, -2.6] },
    }, parts: { "garden.glory": g.part }, tick: g.tick };
  };

  // ───────── the family of the saints, on a hill in the garden ─────────
  SETS["heaven-saints"] = function (THREE, scene, opts = {}) {   // `lawn`: open grass in front of the steps, for a dance (kits/party-saints.js)
    const Y1 = 0.55, Y2 = 1.2, steps = [[-4.7, 4.7, -1.75, -0.55, Y1], [-4.9, 4.9, -3.3, -1.75, Y2]];
    const g = garden(THREE, scene, { mid: "hill", steps, south: opts.lawn ? 92 : 62, keep: (x, z) => (Math.abs(x) < 5 && z > -3.9 && z < 1.5) || (!!opts.lawn && Math.abs(x) < 6.9 && z > 0.4) });
    // a tall hedge of roses close behind them, so every halo is seen against its dark leaves
    const H = layer(0.07), GRN = ["#2c5a30", "#264f2b", "#336638", "#2f5f34"];
    if (opts.hedge !== false) for (let i = -70; i < 70; i++) for (let y = 0; y < 42; y++) { const x = (i + 0.5) * 0.07, h = 38 + Math.sin(x * 2.1) * 1.8 - Math.max(0, Math.abs(x) - 3.6) * 7; if (y > h) continue; const d = Math.floor(hash(i, y, 1) * 2.4); for (let k = -3; k < d; k++) H.set(i, y, k, pick(GRN, i, y, k)); if (hash(i >> 1, y >> 1, 4) > 0.93 && y > 4) H.set(i, y, d, pick(["#f28ab0", "#e8574a", "#fbf6ee", "#f4c93a"], i >> 1, y >> 1, 5)); }
    const hm = H.mesh(THREE); hm.position.set(0, 0, -3.75); scene.add(hm);
    const F = layer(0.04); for (const [x0, x1, , z1, y] of steps) for (let x = x0 + 0.06; x < x1 - 0.06; x += 0.12) { const i = Math.round(x * 25), b = y === Y1 ? 0 : Y1; F.box(x, b, z1 + 0.02, x + 0.08, b + 0.1 + hash(i, 1) * 0.06, z1 + 0.09, LEAF[((i % 4) + 4) % 4]); F.box(x, b + 0.12 + hash(i, 1) * 0.06, z1 + 0.02, x + 0.09, b + 0.18 + hash(i, 1) * 0.06, z1 + 0.1, BLOOM[Math.floor(hash(i, 2, b ? 1 : 2) * 7)]); }
    const fm = F.mesh(THREE); fm.position.set(0.004, 0.003, 0.005); scene.add(fm);
    const at = (x, y, z) => ({ pos: [x, y, z], face: -x * 0.07 }), marks = { jesus: { pos: [0.72, Y1, -1.1], face: -0.04 }, mary: { pos: [-0.62, Y1, -1.1], face: 0.04 } };   // she stands at his right hand, the viewer's left (his note, Dec 28, 2026)
    [-3.5, -2.35, -1.2, 1.3, 2.45, 3.6].forEach((x, i) => (marks[`f${i + 1}`] = at(x, 0, 0.12 + (i % 2) * 0.1)));
    [-3.0, -1.82, 1.95, 3.1].forEach((x, i) => (marks[`m${i + 1}`] = at(x, Y1, -1.1)));
    [-3.7, -2.42, -1.24, 0.05, 1.32, 2.52, 3.75].forEach((x, i) => (marks[`k${i + 1}`] = at(x, Y2, -2.55)));
    return { marks, shots: {
      wide: { pos: [0.1, 2.5, 7.6], look: [0, 1.25, -1.2] }, quote: { pos: [0.1, 2.4, 9.4], look: [0, 2.75, -1.6] }, ask: { pos: [0.1, 2.5, 9.6], look: [0, 2.2, -1.6] },
      pair: { pos: [0.1, 1.6, 4.4], look: [0.05, 0.82, -0.8] },
    }, parts: { "garden.glory": g.part }, tick: g.tick };
  };

  // ───────── before the gates ─────────
  SETS["heaven-gates"] = function (THREE, scene, opts = {}) {   // `lawn`: open grass and a long wall, for a dance (kits/party-knights.js)
    const Z = -2.75, g = garden(THREE, scene, { mid: "path", dz: 0, south: opts.lawn ? 92 : 62, keep: (x, z) => z > -3.3 && ((Math.abs(x) < 5.4 && z < 1.4) || (!!opts.lawn && Math.abs(x) < 7.2)) });
    const wall = gateLayer(opts.lawn ? 19 : 8.6).mesh(THREE); wall.position.set(0, 0.002, Z); scene.add(wall);
    const doors = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * (GW - 0.02), 0.03, Z + 0.1); p.add(doorLayer(-s).mesh(THREE, { mat: { emissive: new THREE.Color("#2a1c04") } })); scene.add(p); return [p, s]; });
    // the light that comes out when they open
    const beam = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0 } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec2 u; uniform float a; void main(){ float e = smoothstep(0.0, 0.35, 0.5 - abs(u.x - 0.5)); gl_FragColor = vec4(1.0, 0.92, 0.66, a * e * pow(u.y, 1.4)); }" });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.6), beam); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.012, Z + 2.0); scene.add(pool);
    const lamp = new THREE.PointLight("#ffe6a8", 0, 7, 1.3); lamp.position.set(0, 2.1, Z + 1.9); scene.add(lamp);
    const bed = roseBush(THREE, 0.95, 1.22, 0.7); bed.position.set(0, 0, -6.0); scene.add(bed);   // a round rose bush where the path divides, seen through the open gate
    let open = 0; const at = (x, z) => ({ pos: [x, 0, z], face: toward(x, z, 0, 0.9) * 0.62 });
    return {
      marks: { jesus: { pos: [0, 0, -1.35], face: 0 }, "jesus-2": { pos: [0.56, 0, -1.2], face: -0.04 }, "mary-2": { pos: [-0.62, 0, -1.1], face: 0.12 } /* side by side, she at his right hand */, l1: at(-1.75, -0.55), l2: at(-2.95, -0.75), l3: at(-3.95, -1.35), r1: at(1.75, -0.55), r2: at(2.95, -0.75), r3: at(3.95, -1.35) },
      solids: [[-5.2, Z + 0.15, 6.0, 0.9, 2.8], [5.2, Z + 0.15, 6.0, 0.9, 2.8]], solidNames: ["the wall of heaven", "the wall of heaven"],
      shots: { wide: { pos: [0.2, 2.2, 6.4], look: [0, 1.45, -2.4] }, quote: { pos: [0.2, 2.1, 8.6], look: [0, 2.55, -2.6] } },
      parts: { "gates.open": { fade: 3.2, set(k) { open = k; g.part.set(k); } } },
      tick(t, idle) { g.tick(t, idle); const k = smooth(open); doors.forEach(([p, s]) => { p.rotation.y = -s * k * 1.75; }); beam.uniforms.a.value = k * 0.4; lamp.intensity = k * 0.4; },
    };
  };

  // ───────── a family says a prayer for someone who died: the bedroom at night (how-we-live.js), everyone seen from the front ─────────
  SETS["family-remembers"] = function (THREE, scene, opts) {
    const base = SETS["bedtime-prayer"](THREE, scene, opts);
    return { ...base, marks: { ...base.marks, "back-1": { pos: [0.18, 0, -0.62], face: 0.08 }, "back-2": { pos: [2.18, 0, -0.62], face: -0.2 }, "front-1": { pos: [0.6, 0, 0.3], face: 0.05 }, "front-2": { pos: [1.36, 0, 0.32], face: -0.12 } },
      shots: { ...base.shots, praying: { pos: [0.55, 2.3, 4.6], look: [0.75, 0.75, -0.6] } } };
  };

  // ───────── friends playing at school: the schoolyard of how-we-live.js, the third child turned so we see the face ─────────
  SETS["schoolyard-friends"] = function (THREE, scene, opts) { const base = SETS.schoolyard(THREE, scene, opts); return { ...base, marks: { ...base.marks, "play-3": { pos: [0.42, 0, -1.0], face: -0.45 }, join: { pos: [1.38, 0, -1.5], face: -0.4 } } }; };

  // ───────── he will come again: the sky of Advent's second coming, bluer ─────────
  SETS["coming-in-glory"] = function (THREE, scene) {
    const base = SETS["second-coming"](THREE, scene), dome = scene.children.find((o) => o.isMesh && o.geometry.type === "SphereGeometry"), disc = scene.children.find((o) => o.isMesh && o.geometry.type === "CircleGeometry");
    if (dome) { dome.material.fragmentShader = dome.material.fragmentShader.replace("vec3(1.0,0.82,0.52), mid = vec3(0.98,0.66,0.62), top = vec3(0.42,0.6,0.92)", "vec3(1.0,0.78,0.5), mid = vec3(0.4,0.56,0.88), top = vec3(0.12,0.26,0.62)").replace("smoothstep(0.0,0.25,h)", "smoothstep(-0.12,0.06,h)").replace("smoothstep(0.25,0.8,h)", "smoothstep(0.1,0.7,h)"); dome.material.needsUpdate = true; }
    if (disc) disc.visible = false;                                      // his own halo is the light around his head
    return { ...base, marks: { ...base.marks, jesus: { pos: [0, 0.48, -2.4], face: 0 }, "angel-l": { pos: [-1.7, 0.5, -3.0], face: 0.4 }, "angel-r": { pos: [1.7, 0.5, -3.0], face: -0.4 }, "angel-l2": { pos: [-3.1, 0.8, -3.9], face: 0.45 }, "angel-r2": { pos: [3.1, 0.8, -3.9], face: -0.45 } },
      shots: { ...base.shots, wide: { pos: [0, 1.7, 4.4], look: [0, 1.25, -2.5] }, quote: { pos: [0, 1.7, 6.4], look: [0, 2.35, -2.5] } } };
  };

  // ───────── for the thumbnails and his checklist ─────────
  const own = (spec) => { const v = new Vox(); spec.cells.forEach(([x, y, z, c]) => v.set(x, y, z, c)); return v; };
  PROPS["tree-of-life"] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(layer(spec?.size ?? 0.07).add(spec?.cells?.length ? own(spec) : lifeVox(1)).mesh(THREE)); return { group }; };
  PROPS["tree-of-life"].vox = () => lifeVox(1);
  const gateVox = (half = 2.4) => { const v = new Vox(); for (const [x, y, z, c] of gateLayer(half).m.values()) v.set(x, y, z, c); return v; };
  PROPS["heaven-gate"] = function (THREE) {                              // standing open, the light behind it
    const group = new THREE.Group(); group.add(gateLayer(2.9).mesh(THREE));
    for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * (GW - 0.02), 0.03, 0.1); p.rotation.y = -s * 1.9; p.add(doorLayer(-s).mesh(THREE, { mat: { emissive: new THREE.Color("#2a1c04") } })); group.add(p); }
    return { group };
  };
  // two blocks for every three, so it fits his checklist (64 at most); the jewels and gold win over the stone beside them
  const smaller = (v) => { const o = new Vox(), gold = (c) => { const n = parseInt(c.slice(1), 16), q = [n >> 16, (n >> 8) & 255, n & 255]; return Math.max(...q) - Math.min(...q); }, best = new Map(); for (const [x, y, z, c] of v.m.values()) { const p = [x, y, z].map((a) => Math.floor((a * 2) / 3)), k = p.join(), g = gold(c); if (!best.has(k) || g > best.get(k)) { best.set(k, g); o.set(...p, c); } } return o; };
  PROPS["heaven-gate"].vox = () => { const v = gateVox(); for (const s of [-1, 1]) for (const [x, y, z, c] of doorLayer(-s).m.values()) v.set(x + s * 25, y, z + 2, c); return smaller(v); };
  // A saint for a thumbnail, hands joined and with his own halo, as in the lesson: `{ kit: saint-in-heaven, figure: saint-olga-idle, look, size }`.
  const RING = [[-2, [0, 1, 2]], [-1, [-1, 0, 1, 2, 3]], [0, [-2, -1, 0, 1, 2, 3, 4]], [1, [-2, -1, 0, 1, 2, 3, 4]], [2, [-2, -1, 0, 1, 2, 3, 4]], [3, [-1, 0, 1, 2, 3]], [4, [0, 1, 2]]];
  PROPS["saint-in-heaven"] = function (THREE, { spec = {} } = {}) {
    const group = new THREE.Group(), cells = (spec.cells || []).map((c) => [...c]), eye = cells.filter((c) => String(c[3]).toLowerCase() === String(spec.look?.eyes || "").toLowerCase());
    if (!eye.length) return { group };
    const ex = Math.min(...eye.map((c) => c[0])), ey = Math.max(...eye.map((c) => c[1])), ez = Math.max(...eye.map((c) => c[2]));
    if (!spec.plain) for (const [dx, ys] of RING) for (const dy of ys) cells.push([ex + dx, ey + dy, ez - 4, "#ffd75e"]);
    const f = root.LessonCore.voxFigure(THREE, [cells, cells], "saint", spec.size ?? 1, false, {}, { halo: true, lamp: false, eyes: spec.look.eyes, hair: spec.look.hair });
    f.pose?.("pray-standing", 1, 0, 0, null, 9); group.add(f.group); return { group };
  };
  // the garden hill of the thumbnail: a round green rise with flowers, the tree of life on top
  PROPS["heaven-hill"] = function (THREE) {
    const group = new THREE.Group(), A = layer(0.08), P = layer(0.04), top = (x, z) => { const d = Math.hypot(x / 2.9, z / 2.1); return d > 1 ? -1 : Math.floor((1 - d * d) * 0.95 / 0.16) * 0.16; };
    for (let i = -42; i < 42; i++) for (let k = -28; k < 28; k++) { const x = (i + 0.5) * 0.08, z = (k + 0.5) * 0.08, h = top(x, z); if (h < 0) continue; for (let y = -3; y <= Math.round(h / 0.08); y++) A.set(i, y, k, y === Math.round(h / 0.08) ? pick(["#78b852", "#70b04c", "#82c05a", "#6aa848"], i >> 1, 1, k >> 1) : pick(["#5a9a3e", "#639f45"], i >> 1, y, k >> 1)); }
    for (let i = 0; i < 230; i++) { const x = (hash(i, 1) - 0.5) * 6.4, z = (hash(i, 2) - 0.2) * 2.4, h = top(x, z); if (h < 0 || h > 0.5) continue; const y = h + 0.08, t = 0.08 + hash(i, 3) * 0.1, c = BLOOM[Math.floor(hash(i, 4) * 7)]; P.box(x, y, z, x + 0.04, y + t, z + 0.04, LEAF[i % 4]); P.box(x - 0.04, y + t, z - 0.04, x + 0.08, y + t + 0.04, z + 0.08, c); P.box(x, y + t + 0.04, z, x + 0.04, y + t + 0.08, z + 0.04, "#f6d860"); }
    group.add(A.mesh(THREE), P.mesh(THREE)); const t = PROPS["tree-of-life"](THREE, { spec: { size: 0.066 } }).group; t.position.set(0, 0.8, -0.8); group.add(t); return { group };
  };
  PROPS["heaven-city"] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(layer(0.06).add(spec?.cells?.length ? own(spec) : cityVox(31)).mesh(THREE)); return { group }; };
  PROPS["heaven-city"].vox = () => cityVox(31);
})(typeof window !== "undefined" ? window : globalThis);
