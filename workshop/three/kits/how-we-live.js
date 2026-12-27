// The How We Live course (live-3d, Dec 2026). Loaded after believe, places-bible, places-world and christmas.
//   SETS["cloister-class"]  home base: the paved terrace before a monastery's garden (SETS.monastery), where Brother teaches.
//                           Marks as in the classroom: host, host-aside, board, board-side, kid, class-a, class-b.
//                           Shots: wide, host, class, board, end.
//   SETS["temple-court"]    the court of the Temple in Jerusalem, where Jesus was asked about the greatest commandment (Matthew
//                           21:23, 22:36). Marks: jesus, scribe, t1…t8 (people listening). Shots: wide, jesus, ask.
//   SETS["jericho-road"]    the lonely road from Jerusalem down to Jericho, among bare rocks (Luke 10:30). Marks: hurt (a lying
//                           figure), in, in-2, in-3, past, past-2 (the ones who walk by), helper, donkey. Shots: wide, help.
//   SETS.schoolyard         the schoolyard of SETS.day by itself. Marks: play-1…play-3, alone, beside (next to `alone`), join.
//                           Shots: wide, alone, together. Part yard.ball: the ball lies on the grass; part yard.play after it: the ball is back in the game.
//   SETS["bedtime-prayer"]  the family bedroom (places-world.js) from across the bed. Marks: kneel-1, kneel-2, stand-1, stand-2.
//                           Shot: praying.
//   SETS["sick-day"]        the family bedroom by day. Marks: by-bed, at-foot. Shot: care. Held: soup.
//   SETS["easter-morning"]  risen.js `easter-garden` in small blocks: rough rock, a stone path, lilies, olive trees, Jerusalem far off. Marks as there.
//   SETS["abraham-camp"]    Abraham's camp under the stars, in small blocks: striped goat-hair tents with lamplight inside, a living wood fire, date palms, thorn
//                           bushes, sleeping sheep, far hills, the Milky Way. Wants constantine-free and jesus-prayer. Marks: one, two, three, tent, kid-l, kid-r. Shots: wide, close, sky.
//   SETS["tobias-road"]     beatitude-hill with a stone path by the water, tall grass, flowers, reeds and an olive tree (Tobias and Raphael). Marks as there.
//   SETS["beatitude-hill"]  the lake of life-of-jesus.js `galilee-day` with a fine hillside. Marks and shots as there.
//   schoolyard options      `truck: true` (held: truck, in the grass; `truck: broken`: a wheel is off), `talk: true` (the ball between talk-l and talk-r).
//                           More marks: talk-l, talk-r, talk-mid, talk-in, come-in, far-l, far-r. Shot: talk.
//   SETS.sinai              the wilderness (places-bible.js) with the two stone tables on a rock. Marks: moses, i1…i6 (Israel).
//                           Shots: wide, tables. Part mount.fire as before.
//   SETS["sinai-fine"]      the same, in small blocks: a worn mountain, foothills, the tents of Israel, living fire and cloud (part mount.fire). Wants constantine-free.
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
          if (m.has(K(x + a, y + b, z + d)) || (b < 0 && y <= 0 && !o.under)) return;   // nobody sees under what stands on a floor; `under: true` for what sits up, tips or is held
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
  // a few millimeters out of line, so blocks of two sizes never share a plane and flicker
  const aside = (m, k = 1) => { m.position.set(0.003 * k, -0.004 * k, 0.003 * k); return m; };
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
  root.LessonCore.fineTools = { fineLayer, aside, unpack, mix, pick, ashlar, treeVox, cypressVox, lavenderVox, sun, boxer, CREAM, WARM, ROOF, LEAF, BLOOM };   // for the other kits (how-we-pray.js)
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
    door(0, OZ, 1.1, 1.95); for (const s of [-1, 1]) for (const z of [-5.0, -3.0, -1.0]) door(z, s * OX, 1.05, 1.75, "z", -s);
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
    span(2 * GX, 5, (u, y, k, c) => B.set(ox + u, y, oz + k, c), [2]);
    for (const s of [-1, 1]) span(G1 - G0, 4, (u, y, k, c) => B.set(B.r(s * GX) + k, y, oz + u, c), [2]);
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
    for (const s of [-1, 1]) { ivy(s * GX, G1 + 0.23, 2.3, "x", 3 + s, "#f0a0b8"); ivy(s * 2.4, OZ + 0.02, 4.4, "x", 20 + s, "#fbf6ee"); ivy(s * 1.92, G0 + 0.23, 1.9, "x", 30 + s, null); }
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
    scene.add(aside(A.mesh(THREE)), B.mesh(THREE), aside(P.mesh(THREE), 2), land, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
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
        "class-a": { pos: [1.55, 0, 3.45], face: -2.2 }, "class-b": { pos: [0.6, 0, 3.8], face: -2.6 }, plant: { pos: [0.92, 0, 0.58], face: 0 }, "plant-front": { pos: [0.16, 0, 1.9], face: 0 }, "round-pot-a": { pos: [0.8, 0, 2.76], face: -1.6 }, "round-pot-b": { pos: [-0.5, 0, 2.62], face: 3.14 },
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

  // a big round water jar of clay: two handles, a painted band, a wooden lid
  const jarVox = () => {
    const v = new Vox(), R = [4, 5, 6, 7, 8, 8, 9, 9, 9, 9, 8, 8, 7, 6, 5, 4, 4, 5];
    R.forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2 && (d > r - 1.6 || y < 1)) v.set(x, y, z, y === 10 || y === 7 ? "#7a3a22" : y > 7 && y < 10 ? ((Math.floor((Math.atan2(z, x) / Math.PI) * 9) + y) % 2 ? "#f0dcb4" : "#a8562e") : pick(["#b8693c", "#b06236", "#c07244"], x, y, z)); } });
    for (const s of [-1, 1]) for (const [x, y] of [[6, 16], [7, 16], [8, 15], [9, 14], [9, 13], [9, 12]]) v.box(s * x, y, -1, s * x, y, 0, "#a05a30");
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= 4.4) v.set(x, 18, z, x % 3 ? "#8a5f36" : "#764e2a"); v.box(-1, 19, -1, 0, 20, 0, "#6a4526");
    return v;
  };
  // a tall bronze lampstand with a bowl of fire
  const lampVox = () => {
    const v = new Vox(), B = mix("#c8963a", 0.07), D = "#8a6424";
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x, z); if (d <= 4.4) v.set(x, 0, z, D); if (d <= 3.2) v.set(x, 1, z, B); if (d <= 4.6) v.set(x, 27, z, B); if (d <= 5.4 && d > 3.6) v.set(x, 28, z, B); if (d <= 3.6) v.set(x, 28, z, "#5a3a1a"); if (d <= 3.4) v.set(x, 26, z, D); }
    v.box(-1, 2, -1, 0, 26, 0, B); for (const y of [8, 15, 22]) { v.box(-2, y, -2, 1, y + 1, 1, D); }
    for (const [x, z, h] of [[-2, 0, 3], [0, -1, 5], [1, 1, 4], [-1, 2, 2], [2, -1, 2], [0, 0, 6], [-1, -2, 3]]) for (let y = 0; y < h; y++) v.set(x, 29 + y, z, y > 3 ? "#fff0a0" : y > 1 ? "#ffd04a" : "#f58a24");
    return v;
  };
  const oliveVox = (seed = 3) => {                                                                   // his fruit tree's shape in silver-green, with dark olives
    const v = new Vox(), C = { "#7ab854": "#a8b884", "#5f9f48": "#8fa372", "#4a8a3e": "#788e60", "#3a7236": "#647a52" };
    for (const [x, y, z, c] of treeVox(seed, "#3a3444").m.values()) v.set(x, y, z, C[c] || c); return v;
  };
  // a wooden toy truck: a red cab with a window, a yellow bed with blocks in it, black wheels
  const truckVox = (broken = false) => {
    const v = new Vox(), red = mix("#d8433a", 0.06), yel = mix("#f0b632", 0.06);
    v.box(-5, 3, -9, 5, 4, 9, mix("#8a5a32", 0.08));                                                    // the frame
    v.box(-5, 5, 2, 5, 8, 9, red); v.box(-4, 9, 2, 4, 12, 7, red); v.box(-4, 13, 2, 4, 13, 7, "#b8352e");
    v.box(-3, 9, 8, 3, 11, 8, "#bfe3ff"); for (const x of [-5, 5]) v.box(x, 9, 3, x, 11, 6, "#bfe3ff");
    for (const x of [-4, 4]) v.box(x - (x > 0 ? 1 : 0), 6, 10, x + (x > 0 ? 0 : 1), 7, 10, "#fff2b0");    // the lights
    v.box(-2, 5, 10, 2, 6, 10, "#e8e4da");
    v.box(-5, 5, -9, 5, 5, 0, yel); for (const x of [-5, 5]) v.box(x, 6, -9, x, 8, 0, yel); for (const z of [-9, 0]) v.box(-5, 6, z, 5, 8, z, yel);
    [[-4, -7, "#4f9a48"], [0, -7, "#3a78c2"], [-3, -4, "#e88aa8"], [1, -4, "#7a5aa0"]].forEach(([x, z, c]) => v.box(x, 6, z, x + 2, 9, z + 2, c));
    for (const x of [-1, 1]) for (const z of [-5, 5]) if (!(broken && x > 0 && z > 0)) for (let y = 0; y <= 6; y++) for (let w = -3; w <= 3; w++) if (Math.hypot(y - 3, w) <= 3.3) for (const o of [6, 7]) v.set(x * o, y, z + w, Math.hypot(y - 3, w) < 1.2 ? "#e8e4da" : "#2a2a30");
    if (broken) v.box(6, 3, 5, 6, 3, 5, "#8a8a92");                                                     // the bare axle
    return v;
  };
  const wheelVox = () => { const v = new Vox(); for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) <= 3.3) for (const y of [0, 1]) v.set(x, y, z, Math.hypot(x, z) < 1.2 ? "#e8e4da" : "#2a2a30"); return v; };
  // a bowl of chicken soup with noodles, carrots and a spoon
  const soupVox = () => {
    const v = new Vox();
    for (let y = 0; y <= 8; y++) { const R = [5, 5, 7, 8, 9, 10, 10, 11, 11][y]; for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d > R + 0.3) continue; if (y < 2 || d > R - 1.5) v.set(x, y, z, y === 7 ? "#3a78c2" : y === 8 ? "#ffffff" : "#eef2f6"); else if (y === 6) { const h = hash(x, 3, z); v.set(x, y, z, h > 0.9 ? "#e8782e" : h > 0.82 ? "#5a9a48" : h > 0.62 ? "#fff0c0" : "#f0c860"); } } }
    for (let i = 0; i < 9; i++) v.set(6 + i, 7 + Math.floor(i * 0.7), -3, "#c8ccd4");
    return v;
  };
  PROPS["toy-truck"] = asProp(truckVox, 0.02); PROPS["soup-bowl"] = asProp(soupVox, 0.017);
  /** Something a set offers to a hand (`holds:`), placed by its middle; it waits at `rest`, or out of sight under the ground. */
  const heldVox = (THREE, scene, v, size, rest) => {
    const g = new THREE.Group(), m = v.mesh(THREE, size), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; g.add(m); scene.add(g); m.updateMatrixWorld(true);
    const B = new THREE.Box3(), M = new THREE.Matrix4(), one = new THREE.Box3();
    m.traverse((o) => { if (!o.isInstancedMesh) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); B.union(one.copy(o.geometry.boundingBox).applyMatrix4(M).applyMatrix4(o.matrixWorld)); } });
    if (B.isEmpty()) B.setFromObject(m);
    m.position.sub(B.getCenter(new THREE.Vector3())); g.userData.box = B.getSize(new THREE.Vector3());
    if (rest) { rest = [rest[0], rest[1] + g.userData.box.y / 2, rest[2]]; g.userData.rest = rest; } g.userData.home = rest || [0, -9, 0]; g.position.set(...g.userData.home); return g;
  };
  const putBack = (held) => Object.values(held).forEach((g) => { g.position.set(...g.userData.home); g.rotation.set(0, g.userData.turn || 0, 0); });

  // ───────── the hill of the Beatitudes: the lake of life-of-jesus.js `galilee-day`, with a real hillside: grass in small
  // steps, a stone path, wildflowers, rocks and olive trees ─────────
  SETS["beatitude-hill"] = function (THREE, scene, opts = {}) {
    const before = new Set(scene.children), base = SETS["galilee-day"](THREE, scene, opts), J = [-3.6, -1.9], trees = [[-6.4, -3.2], [5.6, -2.6], [7.2, 1.2]];
    for (const o of scene.children) {                                                                    // the plain ground, terraces, tufts and trees make room
      if (before.has(o) || !o.isMesh) continue; const g = o.geometry.parameters || {}, at = (x, z, q) => Math.hypot(o.position.x - x, o.position.z - z) < q;
      if (g.height === 0.22 || (g.width === 40 && g.depth === 16) || (g.width <= 0.071 && g.height < 0.2) || (o.position.y > 0.05 && trees.some(([x, z]) => at(x, z, 1.7)) && o.position.z > -4.6) || (o.position.y > 0.6 && at(-3.6, -3, 0.6))) o.visible = false;
    }
    const V = 0.1, G = fineLayer(V), F = fineLayer(0.05), soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    const raw = (x, z) => 1.75 * soft(1.06 - Math.hypot((x + 5.4) / 5.2, (z + 2.6) / 4.6)) + 0.06 * Math.sin(x * 2.1) * Math.cos(z * 1.7) * soft((-x - 1.4) / 2), top = Math.round(raw(...J) / V) * V;
    const high = (x, z) => { const h = raw(x, z), k = soft((Math.hypot(x - J[0], z - J[1]) - 0.7) / 0.6); return Math.max(0, Math.round((top * (1 - k) + h * k) / V)); };
    const path = (x, z) => { const t = (x + 3.0) / 3.4; return opts.path !== false && t > 0 && t < 1.5 && Math.abs(z - (-1.75 + t * 1.15 + Math.sin(t * 5) * 0.16)) < 0.3; };
    const GR = ["#7cb058", "#74a850", "#84b860", "#6c9e4a"], HI = ["#8cbc62", "#84b45a", "#94c46a", "#7cac54"], ST = ["#d8ccb0", "#ccc0a2", "#e0d6bc"];
    for (let i = -130; i < 130; i++) for (let k = -50; k < 80; k++) {
      const x = (i + 0.5) * V, z = (k + 0.5) * V, h = high(x, z), c = path(x, z) && hash(i >> 1, k >> 1, 7) > 0.2 ? ST[Math.floor(hash(i >> 1, k >> 1, 3) * 3)] : (h > 6 ? HI : GR)[Math.floor(hash(i >> 2, k >> 2, h) * 4)];
      for (let y = Math.max(-1, h - 4); y < h; y++) G.set(i, y, k, c); if (!h) G.set(i, -1, k, c);
    }
    // wildflowers in drifts, rocks on the slope; never where someone stands or walks
    const clear = (x, z) => x > -0.6 && x < 6.4 && z > -3.1 && z < 0.9, near = (x, z, q) => Math.hypot(x - J[0], z - J[1]) < q;
    [[-2.3, 0.7, "#e8574a"], [-4.6, 0.6, "#f0d060"], [-5.6, -0.6, "#fbf6ee"], [-1.6, -3.4, "#b07ad0"], [-2.6, -3.3, "#f0a0b8"], [0.6, 2.2, "#e8574a"], [-1.0, 1.9, "#fbf6ee"], [3.2, 1.9, "#f0d060"], [5.4, 2.4, "#b07ad0"], [-3.4, 2.0, "#f08a3c"], [2.0, 2.9, "#f0a0b8"], [-6.6, 1.2, "#e8574a"]].forEach(([fx, fz, c], n) => {
      for (let i = 0; i < 16; i++) { const a = hash(i, n, 1) * 6.28, q = Math.sqrt(hash(i, n, 2)) * 0.85, x = fx + Math.cos(a) * q, z = fz + Math.sin(a) * q * 0.7; if (clear(x, z) || near(x, z, 0.85) || path(x, z)) continue; const y = high(x, z) * V, t = 0.1 + hash(i, n, 3) * 0.12; F.box(x, y, z, x + 0.05, y + t, z + 0.05, "#5a8a40"); F.box(x - 0.05, y + t, z - 0.05, x + 0.1, y + t + 0.05, z + 0.1, c); F.box(x, y + t + 0.05, z, x + 0.05, y + t + 0.1, z + 0.05, "#f8d84a"); }
    });
    for (const [x, z, q] of [[-4.75, -2.75, 0.34], [-4.3, -3.15, 0.22], [-5.5, -1.3, 0.26], [-1.6, 1.25, 0.2], [6.3, 0.2, 0.24]]) F.ball(x, high(x, z) * V + q * 0.35, z, q, q * 0.72, q * 0.85, (a, b, c) => ["#b4ac9a", "#a8a08e", "#c0b8a6"][Math.floor(hash(a >> 1, b >> 1, c >> 1) * 3)], 0.12);
    const ground = G.mesh(THREE, { cast: false }), bloom = aside(F.mesh(THREE)); ground.position.y = -0.004; scene.add(ground, bloom);
    trees.forEach(([x, z], i) => { const t = oliveVox(3 + i * 4).mesh(THREE, 0.075); t.position.set(x, high(x, z) * V - 0.02, z); t.rotation.y = i * 1.3; scene.add(t); });
    return { ...base, marks: { ...base.marks, jesus: { pos: [J[0], top, J[1]], face: 0.9 } },
      solids: [[3.4, -5.4, 3.2, 1.4, 0.6], [5.6, -2.6, 0.4, 0.4, 2]], solidNames: ["the boat", "an olive tree"],
      shots: { ...base.shots, wide: { pos: [0.9, 2.5, 6.0], look: [-0.7, 1.05, -2.4] }, jesus: { pos: [-1.5, top + 1.05, 0.9], look: [-3.55, top + 0.72, -1.9] } } };
  };

  // ───────── the road by the water, where Tobias and Raphael walk (his note, Dec 27: "the bg needs details"): the shore above with a
  // stone path along it, tall grass, small flowers, round rocks, reeds, an olive tree and clouds ─────────
  SETS["tobias-road"] = function (THREE, scene, opts = {}) {
    const before = new Set(scene.children), base = SETS["beatitude-hill"](THREE, scene, opts), at = (o, x, z, q) => Math.hypot(o.position.x - x, o.position.z - z) < q;
    for (const o of scene.children) {                                                                    // the square stones, and the basket that showed through the angel, make room
      if (before.has(o)) continue; const g = o.geometry?.parameters || {};
      if (at(o, 0.4, -3.9, 0.12) || (o.isMesh && g.depth === 0.3 && g.height < 0.31 && o.position.z < -3.7 && o.position.z > -4.5)) o.visible = false;
    }
    const F = fineLayer(0.04), S = fineLayer(0.08), way = (x) => -2.62 + Math.sin(x * 1.1) * 0.12, feet = (x, z) => Math.hypot(x - 0.35, z + 2.7) < 0.5 || Math.hypot(x - 1.7, z + 2.7) < 0.5;
    const ST = ["#b8a888", "#ac9c7c", "#c2b292", "#a29272"], GR = ["#5a9040", "#6aa04a", "#4e8438", "#78ac52"];
    for (let i = -14; i < 82; i++) for (let k = -46; k < -20; k++) {                                   // the path: worn stones with grass between
      const x = (i + 0.5) * 0.08, z = (k + 0.5) * 0.08, e = Math.abs(z - way(x)); if (e > 0.62 || (e > 0.5 && hash(i >> 1, k >> 1, 4) < 0.5)) continue;
      const u = ((i + (Math.floor(k / 4) % 2 ? 3 : 0)) % 6 + 6) % 6, w = ((k % 4) + 4) % 4; if (u === 0 || w === 0) continue;
      S.set(i, 0, k, ST[Math.floor(hash(Math.floor((i + (Math.floor(k / 4) % 2 ? 3 : 0)) / 6), Math.floor(k / 4), 5) * 4)]);
    }
    for (let i = 0; i < 520; i++) {                                                                      // tall grass and small flowers, thick beside the path and by the sand
      const x = -1.2 + hash(i, 1, 8) * 6.6, z = -4.75 + hash(i, 2, 8) * 5.0; if (Math.abs(z - way(x)) < 0.66 || feet(x, z) || (x > 1.6 && z < -4.1)) continue;
      const h = 0.06 + hash(i, 3, 8) * (z < -3.5 ? 0.22 : 0.1), c = GR[i % 4]; F.box(x, 0, z, x + 0.03, h, z + 0.03, c); F.box(x + 0.05, 0, z + 0.03, x + 0.08, h * 0.7, z + 0.06, c);
      if (i % 5 === 0) F.box(x, h, z, x + 0.05, h + 0.05, z + 0.05, ["#f6f0e2", "#f0c040", "#e8574a", "#b07ad0"][(i / 5) % 4]);
    }
    for (const [x, z, q] of [[-0.75, -4.35, 0.2], [-0.35, -4.5, 0.13], [0.95, -4.4, 0.17], [1.3, -4.5, 0.11], [2.5, -3.75, 0.13]]) F.ball(x, q * 0.4, z, q, q * 0.7, q * 0.85, (a, b, c) => ["#b4ac9a", "#a8a08e", "#c0b8a6"][Math.floor(hash(a >> 1, b >> 1, c >> 1) * 3)], 0.12);
    for (let i = 0; i < 26; i++) { const x = -2.9 + hash(i, 6, 2) * 1.3, z = -6.2 - hash(i, 7, 2) * 0.5, h = 0.4 + hash(i, 8, 2) * 0.45; F.box(x, -0.08, z, x + 0.03, h, z + 0.03, GR[i % 3]); if (i % 3 === 0) F.box(x - 0.02, h - 0.14, z - 0.02, x + 0.05, h, z + 0.05, "#7a4e2a"); }   // reeds in the shallows
    const path = S.mesh(THREE, { cast: false }), green = aside(F.mesh(THREE)); path.position.y = -0.055; scene.add(path, green);
    const tree = oliveVox(11).mesh(THREE, 0.075); tree.position.set(-1.45, 0, -4.5); tree.rotation.y = 0.8; scene.add(tree);
    for (const [x, y, z, s] of [[14, 4.6, -40, 0.5], [21, 5.2, -41, 0.4], [-7, 5.1, -41, 0.42], [-16, 4.7, -40, 0.5]]) { const L = fineLayer(0.3); for (const [a, b, q] of [[0, 0, 1.3], [1.4, 0.3, 1.6], [3, 0, 1.2], [-1.3, -0.1, 0.9]]) L.ball(a * s, b * s, 0, q * s, q * s * 0.62, 0.9, (i, j) => (j < 0 ? "#dfe9f2" : "#ffffff"), 0.1); const m = L.mesh(THREE, { cast: false }); m.position.set(x, y, z); m.castShadow = false; m.material.emissive = new THREE.Color("#5a6068"); m.material.fog = false; scene.add(m); }
    return { ...base, solids: [...base.solids, [-1.45, -4.5, 0.4, 0.4, 2]], solidNames: [...base.solidNames, "an olive tree"] };
  };

  // ───────── Abraham's camp under the stars (his note, Dec 27: the background needs details, and the living fire) ─────────
  SETS["abraham-camp"] = function (THREE, scene) {
    const { SKY, md } = { SKY: root.LessonCore.sky, md: (a, n) => ((a % n) + n) % n }, at = (x, z, face) => ({ pos: [x, 0, z], face });
    const FX = 2.05, FZ = -1.5, SAND = ["#a8927a", "#9e8870", "#b29c82", "#a48e74"], ROCK = ["#6c6478", "#625a6e", "#766e84"];
    scene.background = new THREE.Color("#0e1536"); scene.fog = new THREE.Fog("#2a3160", 13, 40);
    SKY?.skyPlane(THREE, scene, ["#5a4f86", "#46488a", "#2c3674", "#1b2556", "#121a42", "#0e1536", ...Array(5).fill("#0e1536")], -3, 30);
    // the stars: hundreds, small and large, thickest along the Milky Way; the larger ones twinkle
    const SN = 620, st = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), SN), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P0 = new THREE.Vector3(), S0 = new THREE.Vector3(), SC = ["#ffffff", "#fff2cc", "#cfe0ff", "#ffe2c0"].map((c) => new THREE.Color(c)), sky = [];
    for (let i = 0; i < SN; i++) { const way = i % 5 < 2, u = hash(i, 1), x = (u - 0.5) * 58, y = way ? 6.5 + u * 8 + (hash(i, 2) + hash(i, 3) - 1) * 2.6 : 1.6 + hash(i, 2) * 17; sky.push([x, y, 0.035 + Math.pow(hash(i, 4), 5) * 0.16 + (way ? 0 : 0.015), i]); st.setColorAt(i, SC[Math.floor(hash(i, 5) * 4)]); }
    const twinkle = (idle) => { for (const [x, y, s, i] of sky) { if (idle && s < 0.07) continue; const k = s * (1 + (s > 0.07 ? 0.3 * Math.sin(idle * (1.2 + hash(i, 6) * 2) + i) : 0)); M.compose(P0.set(x, y, -32.6), Q, S0.set(k, k, 0.02)); st.setMatrixAt(i, M); } st.instanceMatrix.needsUpdate = true; }; twinkle(0);
    st.castShadow = false; st.frustumCulled = false; st.userData.ignoreBounds = true; scene.add(st);
    // far hills, each row paler than the one before it
    for (const [z, h, V, c, seed] of [[-27, 4.4, 0.4, ["#4c4a80", "#48467a", "#504e86"], 2], [-20, 2.9, 0.3, ["#3e3c68", "#3a3862", "#42406e"], 7], [-14, 1.5, 0.2, ["#4a4468", "#464062", "#4e486e"], 12]]) {
      const L = fineLayer(V), n = Math.ceil(22 / V); for (let i = -n; i < n; i++) { const x = i * V, top = h * (0.42 + 0.3 * Math.sin(x * 0.33 + seed) + 0.17 * Math.sin(x * 0.81 + seed * 2) + 0.08 * hash(i >> 1, seed)); for (let y = 0; y < top / V; y++) { const d = Math.min(3, Math.floor((top / V - y) * 0.4)); for (let q = 0; q <= d; q++) L.set(i, y, q, pick(c, i >> 1, y >> 1, q)); } }
      const m = L.mesh(THREE, { cast: false, recv: false }); m.position.z = z; scene.add(m);
    }
    // the sand, blown into ripples, with a path worn from the tents to the fire
    const A = fineLayer(0.1), F = fineLayer(0.05), G = fineLayer(0.03);
    for (let i = -150; i < 150; i++) for (let k = -140; k < 50; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, near = Math.hypot(x - FX, z - FZ), r = md(k + Math.round(Math.sin(i * 0.11) * 2.5 + Math.sin(i * 0.045 + k * 0.02) * 4), 9); A.set(i, -1, k, near < 0.75 + hash(i, k) * 0.25 ? pick(["#6e5c4c", "#64523f"], i, k) : r === 0 ? "#8e7a66" : r === 1 ? "#bca68a" : pick(SAND, i >> 1, k >> 1)); }
    // low dunes behind the camp
    for (const [x, z, w, h] of [[-8.5, -10.5, 5.5, 0.9], [6.5, -11.2, 6.5, 1.1], [-0.5, -12.4, 5, 0.65]]) A.ball(x, -0.1, z, w, h, 1.6, (a, b, c) => pick(["#8e7c78", "#867470", "#96847e"], a >> 2, b, c >> 2), 0.04);
    // a goat-hair tent: a wide, low roof in stripes on poles, open in front, with a rug, cushions and a lamp inside, its ropes tied down to pegs
    const lamps = [], tent = (X, Z, ry, k, seed) => {
      const T = fineLayer(0.05), W = 1.5, D = 0.95, roof = (x, z) => 1.52 - Math.abs(x) * 0.26 - Math.max(0, Math.abs(z) - 0.1) * 0.42 - 0.07 * Math.sin((x + 1.5) * 4.2) ** 2, HAIR = seed % 2 ? ["#4a3a34", "#8a5a42", "#d8c098"] : ["#3e3434", "#a04a3a", "#d8c098"];
      for (let i = T.r(-W); i <= T.r(W); i++) for (let q = T.r(-D); q <= T.r(D); q++) { const x = i * 0.05, z = q * 0.05, y = T.r(roof(x, z)), m = md(i, 14), c = m < 9 ? pick([HAIR[0], "#54443c"], i, q >> 1) : m < 11 ? HAIR[1] : m === 11 ? HAIR[2] : HAIR[1]; T.set(i, y, q, c); T.set(i, y - 1, q, c); if (Math.abs(q) === T.r(D)) for (let d = 2; d < (md(i, 4) < 2 ? 4 : 3); d++) T.set(i, y - d, q, HAIR[2]); }
      for (let i = T.r(-W); i <= T.r(W); i++) { const top = T.r(roof(i * 0.05, -D)); for (let y = 0; y < top; y++) T.set(i, y, T.r(-D), md(y, 9) === 4 ? HAIR[2] : pick(["#6a5246", "#5e483e"], i >> 1, y)); }
      for (const s of [-1, 1]) for (let q = T.r(-D); q <= T.r(D * 0.55); q++) { const top = T.r(roof(W, q * 0.05)); for (let y = 0; y < top; y++) T.set(s * T.r(W), y, q, md(y, 9) === 4 ? HAIR[2] : pick(["#6a5246", "#5e483e"], q >> 1, y)); }
      for (const x of [-W + 0.1, 0, W - 0.1]) T.box(x - 0.025, 0, D - 0.12, x + 0.025, roof(x, D - 0.12), D - 0.07, "#8a6442");
      for (let i = T.r(-1.2); i < T.r(1.2); i++) for (let q = T.r(-0.7); q < T.r(0.75); q++) { const e = Math.min(i - T.r(-1.2), T.r(1.2) - 1 - i, q - T.r(-0.7), T.r(0.75) - 1 - q); T.set(i, 0, q, e === 0 ? "#e0c890" : e < 3 ? "#a83a34" : md(i + q, 8) === 0 || md(i - q, 8) === 0 ? "#e0b050" : "#7a2c38"); }
      for (const [x, z, c] of [[-0.85, -0.55, "#c8743a"], [-0.4, -0.62, "#3f6a8a"], [0.8, -0.55, "#b8485a"]]) T.ball(x, 0.17, z, 0.22, 0.13, 0.14, c);
      for (const [x, z, dx, dz] of [[-W, D, -0.55, 0.45], [W, D, 0.55, 0.45], [-W, -D, -0.55, -0.3], [W, -D, 0.55, -0.3], [0, D, 0, 0.75]]) { const y0 = roof(x, z) - 0.05; for (let n = 0; n <= 26; n++) { const u = n / 26; T.set(T.r(x + dx * u), T.r(y0 * (1 - u) + 0.1 * u), T.r(z + dz * u), "#c8b48a"); } T.box(x + dx - 0.02, 0, z + dz - 0.02, x + dx + 0.03, 0.16, z + dz + 0.03, "#7a5638"); }
      T.box(0.28, roof(0.3, 0) - 0.3, -0.02, 0.32, roof(0.3, 0), 0.02, "#6a5038"); T.box(0.22, roof(0.3, 0) - 0.42, -0.08, 0.38, roof(0.3, 0) - 0.3, 0.08, "#c89a4a");
      const g = new THREE.Group(); g.add(T.mesh(THREE)); const fl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.07), new THREE.MeshBasicMaterial({ color: "#ffdc80" })); fl.position.set(0.3, roof(0.3, 0) - 0.36, 0.1); g.add(fl);
      const l = new THREE.PointLight("#ffb868", 1.0, 3.4, 1.5); l.position.set(0.2, 0.85, 0.15); g.add(l); lamps.push([l, fl, seed]); g.position.set(X, 0, Z); g.rotation.y = ry; g.scale.setScalar(k); scene.add(g);
    };
    tent(-3.35, -3.3, 0.42, 1.12, 1); tent(4.35, -3.9, -0.45, 1.1, 2); tent(0.35, -7.4, 0.05, 0.95, 3);
    // the fire: a ring of stones, logs, and flames that live
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, q = 0.09 + hash(i, 9) * 0.03; F.ball(FX + Math.cos(a) * 0.42, 0.05, FZ + Math.sin(a) * 0.42, q, q * 0.85, q, (x, y, z) => pick(["#8a8078", "#7c726a", "#968c84"], x, y, z), 0.1); }
    for (let n = 0; n < 5; n++) { const a = n / 5 * 6.283 + 0.3; for (let u = 0; u <= 1; u += 0.08) G.box(FX + Math.cos(a) * 0.32 * (1 - u) - 0.03, u * 0.2, FZ + Math.sin(a) * 0.32 * (1 - u) - 0.03, FX + Math.cos(a) * 0.32 * (1 - u) + 0.03, u * 0.2 + 0.06, FZ + Math.sin(a) * 0.32 * (1 - u) + 0.03, pick(["#5a3c28", "#4c3222"], n, Math.round(u * 12))); }
    const fire = SKY?.livingFire(THREE, scene, FX, 0.14, FZ, 0.95), warm = new THREE.PointLight("#ff9a4a", 1.5, 7.5, 1.3); warm.position.set(FX - 0.1, 0.75, FZ + 0.35); scene.add(warm);
    for (let n = 0; n < 7; n++) F.box(FX + 0.75 + (n % 3) * 0.02, Math.floor(n / 3) * 0.1, FZ - 0.5 + (n % 3) * 0.12, FX + 1.25 + (n % 3) * 0.02, Math.floor(n / 3) * 0.1 + 0.1, FZ - 0.4 + (n % 3) * 0.12, pick(["#6a4a30", "#7a5638", "#5e402a"], n));   // firewood
    // thorn bushes, dry grass and stones, clear of where people stand
    const clear = (x, z) => (Math.abs(x) < 2.9 && z > -2.5) || Math.hypot(x + 3.35, z + 3.3) < 2.3 || Math.hypot(x - 4.35, z + 3.9) < 2.3 || Math.hypot(x - 0.35, z + 7.4) < 2 || Math.hypot(x - FX, z - FZ) < 1.4;
    for (let i = 0; i < 90; i++) { const x = (hash(i, 21) - 0.5) * 19, z = -10 + hash(i, 22) * 11.4; if (clear(x, z)) continue; if (i % 3 === 0) { const q = 0.09 + hash(i, 23) * 0.17; F.ball(x, q * 0.35, z, q * 1.25, q * 0.8, q, (a, b, c) => pick(ROCK, a >> 1, b >> 1, c >> 1), 0.14); } else if (i % 3 === 1) { const q = 0.16 + hash(i, 24) * 0.14; F.ball(x, q * 0.8, z, q, q * 0.85, q, (a, b, c) => (hash(a, b, c) > 0.45 ? pick(["#55704e", "#48623f", "#62805a"], a, b, c) : "#4c3e34"), 0.55); } else for (let n = 0; n < 7; n++) { const a = x + (hash(i, n, 3) - 0.5) * 0.3, b = z + (hash(i, n, 4) - 0.5) * 0.22; G.box(a, 0, b, a + 0.03, 0.1 + hash(i, n, 5) * 0.16, b + 0.03, pick(["#9a9468", "#868258", "#aca676"], i, n)); } }
    scene.add(A.mesh(THREE, { cast: false }), aside(F.mesh(THREE)), aside(G.mesh(THREE), 2));
    const date = PROPS["date-palm"]?.vox; if (date) for (const [x, z, k, q, h] of [[-6.1, -4.9, 0.08, 1, 50], [-5.4, -6.7, 0.075, 2, 42], [6.7, -5.4, 0.08, 3, 48], [2.55, -6.6, 0.07, 4, 44]]) { const L = fineLayer(k); for (const [a, b, c, col] of date(q, h).m.values()) L.set(a, b, c, col); const m = L.mesh(THREE); m.position.set(x, 0, z); m.rotation.y = q * 1.7; scene.add(m); }
    for (const [x, z, k] of [[-1.75, -2.55, 0.03], [-1.42, -2.75, 0.025]]) { const m = jarVox().mesh(THREE, k); m.position.set(x, 0, z); scene.add(m); }
    // a few of his sheep resting by the tents
    const flock = (() => { try { return PROPS["sheep-flock"]?.(THREE); } catch { return null; } })(); if (flock) { flock.group.position.set(-5.4, 0, -1.6); flock.group.rotation.y = 0.5; flock.group.scale.setScalar(0.85); scene.add(flock.group); }
    scene.add(new THREE.HemisphereLight("#b4c0f4", "#6a5a68", 0.92)); sun(THREE, scene, "#d4deff", 0.5, [-4, 9, 5], [0, 0, -1.5], 8);
    return {
      marks: { one: at(0, -0.9, 0), two: at(-1.35, -0.5, 0.4), three: at(1.35, -0.5, -0.4), tent: at(-1.7, -1.6, 0.35), "kid-l": at(-2.2, 0.1, 0.7), "kid-r": at(2.2, 0.1, -0.7) },
      solids: [[FX, FZ, 0.95, 0.95, 0.4], [-3.35, -3.3, 3.4, 2.2, 1.5], [4.35, -3.9, 3.4, 2.2, 1.5]], solidNames: ["the fire", "a tent", "a tent"],
      shots: { wide: { pos: [0.3, 1.9, 5.4], look: [0, 1.5, -3.0] }, close: { pos: [0.1, 1.3, 2.6], look: [0.1, 0.85, -0.8] }, sky: { pos: [0.5, 0.7, 2.9], look: [0.1, 1.9, -4] } },
      parts: {},
      tick(t, idle) { twinkle(idle); fire?.(idle); warm.intensity = 1.5 + Math.sin(idle * 8.3) * 0.12 + Math.sin(idle * 13.1) * 0.08; flock?.tick?.(t, idle); for (const [l, fl, q] of lamps) { const f = 1 + Math.sin(idle * 5.1 + q * 2) * 0.06; l.intensity = f; fl.scale.y = f; } },
    };
  };

  // ───────── the garden of the empty tomb on Easter morning, in small blocks: risen.js `easter-garden` with rough rock round the door, a stone
  // path, grass, lilies and spring flowers, olive trees, and Jerusalem far off behind its wall ─────────
  SETS["easter-morning"] = function (THREE, scene, opts = {}) {
    const before = new Set(scene.children), base = SETS["easter-garden"](THREE, scene, opts), LEAFY = ["6a5438", "7a9060", "6a8052"];
    for (const o of scene.children) {                                                                    // the plain trees, tufts, flowers and path make room
      if (before.has(o) || !o.isMesh) continue; const g = o.geometry.parameters || {};
      if (LEAFY.includes(o.material.color?.getHexString()) || (g.width <= 0.071 && g.height <= 0.121 && o.position.y < 0.2) || (g.width === 1.4 && g.depth === 5)) o.visible = false;
    }
    const V = 0.1, G = fineLayer(V), F = fineLayer(0.04), S = fineLayer(0.08), R = fineLayer(0.1), C = fineLayer(0.3), pickOf = (L, k) => L[Math.floor(k * L.length) % L.length];
    const way = (z) => 0.35 + 2.65 * Math.pow(Math.max(0, Math.min(1, (3.4 - z) / 5.0)), 1.25), path = (x, z) => z > -1.75 && z < 5.6 && Math.abs(x - way(z)) < 0.62;
    const hill = (x, z) => x < 0.75 && z < -0.35, rock = (x, z) => x > 0.7 && x < 5.3 && z < -1.6;
    for (let i = -80; i < 95; i++) for (let k = -60; k < 60; k++) {                                       // the ground: grass that thins out toward the hill of the cross
      const x = (i + 0.5) * V, z = (k + 0.5) * V, green = Math.min(1, Math.max(0, (x + 2.6) / 2.6)) * 0.9 + 0.1; if (hill(x, z)) continue;
      G.set(i, -1, k, hash(i >> 1, k >> 1, 5) < green ? pickOf(["#8aa05a", "#7f9852", "#94a862", "#768e4c"], hash(i >> 2, k >> 2, 6)) : pickOf(["#b0a06e", "#a89866", "#b8a878"], hash(i >> 2, k >> 2, 7)));
    }
    for (let i = -20; i < 60; i++) for (let k = -22; k < 70; k++) {
      const x = (i + 0.5) * 0.08, z = (k + 0.5) * 0.08; if (!path(x, z) || (Math.abs(x - way(z)) > 0.5 && hash(i >> 1, k >> 1, 4) < 0.5)) continue;
      const o = Math.floor(i / 5) % 2 ? 3 : 0, u = ((i % 5) + 5) % 5, w = (((k + o) % 6) + 6) % 6; if (!u || !w) continue; S.set(i, 0, k, pickOf(["#b8a684", "#ac9a78", "#c2b08e", "#a29070"], hash(Math.floor(i / 5), Math.floor((k + o) / 6), 5)));
    }
    const feet = [[0, 1.1], [2.6, 1.2], [1.9, -0.3], [0.6, -0.6], [4.75, -1.25], [2.0, -0.95], [1.15, -0.1], [0.25, 0.7], [4.45, -0.75], [2.1, 0.35], [0.3, 0.1]], free = (x, z) => !path(x, z) && !hill(x, z) && !rock(x, z) && !feet.some(([p, q]) => Math.hypot(x - p, z - q) < 0.5);
    for (let i = 0; i < 620; i++) { const x = -3.6 + hash(i, 1, 9) * 11, z = -1.6 + hash(i, 2, 9) * 6.2; if (!free(x, z) || (x < -1 && i % 3)) continue; const h = 0.07 + hash(i, 3, 9) * 0.12, c = ["#6a8c48", "#5c7e3e", "#789a52"][i % 3]; F.box(x, 0, z, x + 0.03, h, z + 0.03, c); F.box(x + 0.05, 0, z + 0.03, x + 0.08, h * 0.7, z + 0.06, c); }
    [[4.3, 0.2, "#fbf8ee"], [5.6, 0.7, "#e8788a"], [3.6, 1.7, "#f4c84a"], [-1.7, 1.9, "#fbf8ee"], [4.9, 2.2, "#b98ad0"], [-2.7, 0.8, "#e8788a"], [2.7, 2.9, "#fbf8ee"], [-0.9, 3.0, "#f4c84a"], [6.4, -0.6, "#fbf8ee"]].forEach(([fx, fz, c], n) => {   // drifts of lilies and spring flowers
      for (let i = 0; i < 13; i++) { const a = hash(i, n, 1) * 6.28, q = Math.sqrt(hash(i, n, 2)) * 0.7, x = fx + Math.cos(a) * q, z = fz + Math.sin(a) * q * 0.7, h = 0.14 + hash(i, n, 3) * 0.14; if (!free(x, z)) continue; F.box(x, 0, z, x + 0.03, h, z + 0.03, "#5c7e3e"); F.box(x - 0.04, h, z - 0.04, x + 0.08, h + 0.04, z + 0.08, c); F.box(x, h + 0.04, z, x + 0.04, h + 0.08, z + 0.04, "#f0c040"); }
    });
    const tx = 3.0, face = -2.2, RK = ["#9a8e7a", "#8f836f", "#a59984", "#877b67", "#ada18c"];               // rough rock on the face of the tomb, green in its cracks, bushes on top
    for (let i = 8; i < 52; i++) for (let j = 0; j < 24; j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V; if (Math.abs(x - tx) < 0.78 && y < 1.55) continue; const d = hash(i >> 2, j >> 1, 11) < 0.45 ? 0 : 1, c = hash(i >> 1, j, 12) < 0.05 ? "#7a9050" : pickOf(RK, hash(i >> 2, j >> 1, 13)); if (d) R.set(i, j, Math.round(face / V), c); }
    for (const [x, y, z, q] of [[1.3, 2.4, -2.7, 0.3], [4.7, 2.4, -2.8, 0.34], [2.1, 2.85, -2.9, 0.24], [4.1, 2.85, -3.1, 0.26]]) R.ball(x, y + q * 0.4, z, q, q * 0.7, q, (p, r, s) => pickOf(["#7a9050", "#6c8446", "#88a05c"], hash(p, r, s)), 0.2);
    for (let n = 0; n < 34; n++) { const x = -13 + n * 0.98 + hash(n, 1, 3) * 0.4, w = 0.6 + hash(n, 2, 3) * 0.9, h = 2.5 + hash(n, 3, 3) * 1.3 + (n % 9 === 4 ? 0.9 : 0), z = -14.5 - (n % 3) * 0.9, c = pickOf(["#dcc49c", "#d2b88e", "#e4cea8", "#c9ae86"], hash(n, 4, 3)); C.box(x, 0, z, x + w, h, z + 0.9, c); if (n % 9 === 4) C.ball(x + w / 2, h, z + 0.5, 0.6, 0.55, 0.5, "#cfa86a"); C.box(x + w * 0.3, h - 0.9, z + 0.9, x + w * 0.3 + 0.3, h - 0.6, z + 1.2, "#8a7258"); }   // the city behind the wall
    const flat = G.mesh(THREE, { cast: false }), stones = S.mesh(THREE, { cast: false }), city = C.mesh(THREE, { cast: false }); flat.position.y = 0.004; stones.position.y = -0.05; scene.add(flat, stones, city, aside(F.mesh(THREE)), aside(R.mesh(THREE)));
    [[5.7, -0.6, 5], [0.75, -4.7, 9], [6.6, -3.6, 13], [-5.9, -1.2, 17]].forEach(([x, z, s], i) => { const m = oliveVox(s).mesh(THREE, 0.075); m.position.set(x, 0, z); m.rotation.y = i * 1.7; scene.add(m); });
    return { ...base, marks: { ...base.marks, "grieve-l": { pos: [1.55, 0, -0.55], face: 0.75 }, "grieve-r": { pos: [3.35, 0, -0.7], face: -0.75 } } };   // two who mourn before the tomb, their faces seen
  };

  // ───────── a sick day at home: the family bedroom (places-world.js) by day, and a bowl of soup ─────────
  SETS["sick-day"] = function (THREE, scene, opts = {}) {
    const base = SETS["family-bedroom"](THREE, scene, opts), held = { soup: heldVox(THREE, scene, soupVox(), 0.017) }; held.soup.userData.grip = [0, 0, 0];   // for his hold-close: the bowl on both hands
    held.soup.userData.arc = [0.1, 0.2];
    return { ...base, held, marks: { ...base.marks, "by-bed": { pos: [0.34, 0, -1.2], face: -1.35 }, "at-foot": { pos: [0.45, 0, 0.55], face: -2.2 } },
      shots: { ...base.shots, care: { pos: [-1.15, 2.05, 1.75], look: [-0.45, 0.72, -1.3] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  PROPS["water-jar"] = asProp(jarVox, 0.045); PROPS["temple-lamp"] = asProp(lampVox, 0.05); PROPS["olive-tree"] = asProp(() => oliveVox(3), 0.075);

  // ───────── the Temple court in Jerusalem ─────────
  // King Herod's Temple: white stone and gold, a long porch of carved columns, a floor of colored stones, and over the
  // great doors the golden vine with its grapes (Josephus saw them).
  SETS["temple-court"] = function (THREE, scene) {
    scene.background = new THREE.Color("#9fcbf0"); scene.fog = new THREE.Fog("#d8e6f0", 20, 52);
    const A = fineLayer(0.1), B = fineLayer(0.05), far = fineLayer(0.4), Z = -5.2, T = -12.0;
    const MARBLE = ["#f4eedd", "#efe7d2", "#f8f3e6", "#eae0c8"], STONE = ["#e6d9ba", "#ddcea9", "#ecdfc4", "#d6c69e"], G = mix("#dcae44", 0.07), GD = "#b8862a", GL = "#f2cf6a";
    // ── the floor: big squares, each with its own pattern of colored stone
    const tile = (x, y, z) => {
      const n = 14, a = Math.floor(x / n), b = Math.floor(z / n), u = ((x % n) + n) % n, w = ((z % n) + n) % n, c = Math.abs(u - 7) + Math.abs(w - 7), e = Math.max(Math.abs(u - 7), Math.abs(w - 7)), k = ((a + b * 3) % 4 + 4) % 4;
      if (u === 0 || w === 0) return "#c4b48e"; if (e === 6) return pick(["#e8dcc0", "#e0d2b2"], a, b);
      if (k === 0) return c <= 2 ? "#b8604a" : c <= 5 ? "#efe6d0" : "#d8a878"; if (k === 1) return c <= 5 ? pick(["#dccba4", "#e4d6b4"], a, b, 3) : "#8fa6b0"; if (k === 2) return (u + w) % 6 < 3 ? "#efe6d0" : "#e0d0aa"; return c <= 3 ? "#8fa6b0" : c <= 6 ? "#efe6d0" : "#c98c6a";
    };
    A.box(-11, -0.1, T + 1, 11, 0, 6.6, tile);
    // ── the porch: three steps, a paved walk, a wall of great bordered stones with doors, a ceiling of cedar beams
    for (let k = 0; k < 3; k++) A.box(-9.6 + k * 0.2, k * 0.1, Z - 1.5, 9.6 - k * 0.2, k * 0.1 + 0.1, Z + 1.0 - k * 0.25, (x, y, z) => (z >= A.r(Z + 1.0 - k * 0.25) - 1 ? "#d8caa6" : ((x % 9) + 9) % 9 === 0 ? "#cdbd96" : pick(MARBLE, Math.floor(x / 9), k, 2)));
    const GAP = 1.5, block = (x, y, z) => { const row = Math.floor(y / 7), u = x + (row % 2 ? 7 : 0) + row * 4, n = Math.floor(u / 14), i = ((u % 14) + 14) % 14, j = ((y % 7) + 7) % 7; return i === 0 || j === 0 ? "#b8a57c" : i === 1 || i === 13 || j === 1 || j === 6 ? "#dfd0ac" : pick(STONE, n, row, 4); };
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -9.8 : GAP, x1 = s < 0 ? -GAP : 9.8;
      A.box(x0, 0, Z - 1.7, x1, 3.3, Z - 1.5, block); A.box(x0, 3.0, Z - 1.5, x1, 3.1, Z - 1.4, G);
      A.box(x0, 3.2, Z - 1.6, x1, 3.3, Z, (x, y, z) => (((x % 8) + 8) % 8 < 2 || ((z % 6) + 6) % 6 < 1 ? "#7a4c28" : "#96633a"));        // cedar beams over the walk
      const e = s < 0 ? x1 - 0.1 : x0; A.box(e, 0, Z - 1.7, e + 0.1, 3.3, Z - 0.9, block);
      // a carved beam: three bands, a gold vine, little blocks under the edge, a cornice; then a wall with steps on top
      const X0 = B.r(s < 0 ? -9.8 : GAP - 0.15), X1 = B.r(s < 0 ? -GAP + 0.15 : 9.8);
      for (let x = X0; x < X1; x++) for (let y = 0; y < 17; y++) { const out = y < 3 ? 5 : y < 6 ? 6 : y < 11 ? 5 : y === 11 ? (((x % 4) + 4) % 4 < 2 ? 8 : 6) : y < 14 ? 9 : 10, u = ((x % 16) + 16) % 16, w = Math.round(Math.sin((u / 16) * Math.PI * 2) * 1.4) + 8;
        for (let z = -4; z < out; z++) { if (z > -3 && z < out - 3) continue; const front = z === out - 1; B.set(x, B.r(3.1) + y, B.r(Z) + z, front && y >= 6 && y < 11 ? (y === w ? G : (u === 4 || u === 12) && y === (u === 4 ? 7 : 9) ? GL : "#e6d8b4") : y === 14 ? G : y === 5 || y === 2 ? "#d6c79e" : pick(MARBLE, x >> 4, y >> 2, 1)); } }
      for (let i = 0; i < 11; i++) { const x = (s < 0 ? -9.7 : GAP + 0.1) + i * 0.75; for (let k = 0; k < 3; k++) A.box(x + k * 0.1, 3.95 + k * 0.13, Z - 0.1, x + 0.5 - k * 0.1, 4.1 + k * 0.13, Z + 0.2, pick(MARBLE, i, k)); }
      A.box(x0, 3.9, Z - 1.6, x1, 4.0, Z + 0.4, "#ddcfa8");
      for (const x of [3.25, 6.25]) {                                                                // double doors into the side rooms, wide enough for two people side by side
        for (let u = -21; u <= 21; u++) for (let y = 0; y < 42; y++) { const rim = Math.abs(u) > 18 || y > 38, p = (Math.abs(u) - 1) % 9, q = y % 13, c = rim ? (Math.abs(u) === 19 || y === 39 ? G : "#efe4c8") : u === 0 ? "#3e2614" : p < 1 || p > 7 || q < 1 || q > 11 ? "#8a5830" : p === 4 && q === 6 ? GL : "#6e4424"; for (let k = 0; k < (rim ? 3 : 1); k++) B.set(B.r(s * x) + u, B.r(0.3) + y, B.r(Z - 1.5) + k, c); }
        for (const u of [-2, 2]) B.box(s * x + u * 0.05, 1.05, Z - 1.45, s * x + u * 0.05 + 0.05, 1.2, Z - 1.4, GL);
      }
      for (const x of [1.75, 3.25, 4.75, 6.25, 7.75, 9.25]) {                                        // columns: a stepped base, grooves all the way up, a crown of carved leaves
        const cx = B.r(s * x), cz = B.r(Z);
        for (let y = 0; y < 57; y++) for (let a = -7; a < 7; a++) for (let b = -7; b < 7; b++) {
          const X = a + 0.5, W = b + 0.5, d = Math.hypot(X, W), sq = Math.max(Math.abs(X), Math.abs(W)), t = Math.atan2(W, X), groove = Math.floor(((t / Math.PI) * 8 + 16.25) * 2) % 2; let c = null;
          if (y < 3) c = sq < 6 ? "#dccda6" : null; else if (y < 5) c = d < 5.6 ? "#efe6d0" : null; else if (y === 5) c = d < 4.9 ? G : null;
          else if (y < 45) c = d < (y > 28 ? 3.9 : 4.3) ? (groove ? "#f6f0e0" : "#dccfae") : null; else if (y === 45) c = d < 4.7 ? G : null;
          else if (y < 54) { const h = y - 46, r = 4 + h * 0.36 + (h === 3 || h === 7 ? 0.7 : 0); c = d < r ? (h === 3 || h === 7 ? GL : (Math.floor((t / Math.PI) * 8 + 16) + (h > 3 ? 1 : 0)) % 2 ? "#f4ead0" : "#d2b878") : null; } else c = sq < 7 ? "#efe6d0" : null;
          if (c) B.set(cx + a, B.r(0.3) + y, cz + b, c);
        }
      }
    }
    // ── the Temple itself, seen between the porches: steps, a high white front, golden bands, four great columns
    for (let k = 0; k < 9; k++) A.box(-4.8 + k * 0.1, k * 0.1, T, 4.8 - k * 0.1, k * 0.1 + 0.1, T + 3.0 - k * 0.24, (x, y, z) => (z === A.r(T + 3.0 - k * 0.24) - 1 ? "#dccfae" : pick(MARBLE, Math.floor(x / 8), k)));
    const front = ashlar(MARBLE, "x", 6, 12), Y0 = 0.9;
    A.box(-5.0, 0, T - 0.8, 5.0, 9.4, T, (x, y, z) => (y === 58 || y === 59 || y === 90 ? G(x, y, z) : y === 57 || y === 89 ? GD : front(x, y, z)));
    A.box(-5.2, 9.4, T - 1.0, 5.2, 9.6, T + 0.2, G); A.box(-5.1, 9.2, T - 0.9, 5.1, 9.4, T + 0.1, (x, y) => (((x % 4) + 4) % 4 < 2 ? "#f4eedd" : "#d2c08e"));
    for (let i = -6; i <= 6; i++) { for (let k = 0; k < 4; k++) A.box(i * 0.8 - 0.3 + k * 0.1, 9.6 + k * 0.15, T - 0.3, i * 0.8 + 0.3 - k * 0.1, 9.75 + k * 0.15, T + 0.1, i % 2 ? MARBLE[2] : G); }
    for (const x of [-4.2, -2.7, 2.7, 4.2]) for (let y = 0; y < 47; y++) for (let a = -5; a < 5; a++) for (let b = 0; b < 5; b++) { const X = a + 0.5, d = Math.hypot(X, b + 0.5), t = Math.atan2(b + 0.5, X), c = y < 2 ? (Math.max(Math.abs(X), b) < 5 ? "#dccda6" : null) : y === 2 ? (d < 4.4 ? G : null) : y < 39 ? (d < 3.6 ? (Math.floor((t / Math.PI) * 9) % 2 ? "#fbf6e8" : "#e0d4b4") : null) : y < 45 ? (d < 3.4 + (y - 38) * 0.3 ? (Math.floor((t / Math.PI) * 7 + y) % 2 ? G : GL) : null) : Math.max(Math.abs(X), b) < 5 ? "#efe6d0" : null; if (c) A.set(A.r(x) + a, A.r(Y0) + y, A.r(T) + b, c); }
    // the golden doors: panels with studs and a sun, a deep frame, rings one block out
    const dx = B.r(0), dy = B.r(Y0), dz = B.r(T);
    for (let u = -31; u <= 31; u++) for (let y = 0; y < 82; y++) {
      const a = Math.abs(u), rim = a > 24 || y > 74, p = (a - 1) % 12, q = y % 18, ang = Math.hypot(p - 5.5, q - 8.5); let c;
      if (rim) c = a === 25 || y === 75 ? GD : a > 29 || y > 79 ? "#efe4c8" : (a + y) % 4 < 2 ? GL : G(u, y, 0); else c = u === 0 ? "#6a4a18" : p === 0 || p === 11 || q === 0 || q === 17 ? GL : p === 1 || p === 10 || q === 1 || q === 16 ? GD : ang < 1.6 ? GL : ang < 3.6 && (Math.round(p - 5.5) === 0 || Math.round(q - 8.5) === 0 || Math.abs(Math.abs(p - 5.5) - Math.abs(q - 8.5)) < 0.6) ? "#f6dc88" : G(u, y, 0);
      for (let k = 0; k < (rim ? 5 : 1); k++) B.set(dx + u, dy + y, dz + k, c);
    }
    for (const s of [-1, 1]) for (const [a, b] of [[3, 30], [2, 31], [4, 31], [2, 32], [4, 32], [3, 33]]) B.set(dx + s * a, dy + b, dz + 1, "#fbeeb0");
    // the golden vine over the doors, with its leaves and hanging grapes
    const V0 = dy + 90; for (let u = -44; u <= 44; u++) { const w = Math.round(Math.sin(u * 0.28) * 2.4); for (const o of [0, 1]) B.set(dx + u, V0 + w + o, dz + 1, GD); if (((u % 5) + 5) % 5 === 0) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) B.set(dx + u + a, V0 - w + b + 3, dz + 1, GL); }
    for (let i = -4; i <= 4; i++) for (let h = 0; h < 8; h++) { const r = [2, 3, 3, 3, 2, 2, 1, 0][h]; for (let a = -r; a <= r; a++) if ((a + h) % 2 === 0) B.box((i * 9 + a) * 0.05, (V0 - 3 - h) * 0.05, T, (i * 9 + a + 1) * 0.05, (V0 - 2 - h) * 0.05, T + 0.12, h % 3 ? G : GL); }
    // ── the hills round the city: olive trees, terraces, and small flat-roofed houses
    far.box(-40, -0.4, -34, 40, -0.05, 12, (x, y, z) => pick(["#d8c8a0", "#d0bf94", "#dccea8"], x >> 2, 2, z >> 2));
    for (const [hx, hz, hw, hd, hh] of [[-20, -22, 13, 7, 7], [18, -24, 14, 7, 8], [0, -30, 18, 6, 6.4], [-26, -6, 9, 10, 6], [26, -7, 9, 10, 6.4]]) {
      far.ball(hx, 0, hz, hw, hh, hd, (x, y, z) => (y % 3 === 0 ? "#c8b98c" : pick(["#b4b482", "#aab07c", "#bcb888"], x >> 3, y, z >> 3)));
      for (let i = 0; i < 22; i++) { const a = hash(i, hw, 3) * 6.28, q = 0.2 + hash(i, hd, 5) * 0.62, x = hx + Math.cos(a) * hw * q, z = hz + Math.sin(a) * hd * q, y = hh * Math.sqrt(Math.max(0, 1 - q * q));
        if (i % 4) far.ball(x, y + 0.5, z, 0.75, 0.8, 0.75, (a2, b, c2) => pick(["#7f9468", "#8a9e72", "#74885e"], a2, b, c2));
        else { const w = 0.8 + hash(i, 9) * 0.6, h = 1.2 + hash(i, 4) * 0.8, c = pick(["#ece0c4", "#e4d4b0", "#f0e8d4"], i, hw); far.box(x - w, y - 1, z - 0.8, x + w, y + h, z + 0.8, c); far.box(x - w - 0.2, y + h, z - 1, x + w + 0.2, y + h + 0.3, z + 1, "#c8b48a"); far.box(x - 0.2, y + 0.1, z + 0.8, x + 0.2, y + 0.9, z + 0.85, "#7a5a38"); } }
    }
    const sky = fineLayer(0.4); for (const [x, y, z, s] of [[-7, 13, -28, 1.1], [9, 15, -30, 1.3], [-20, 12, -22, 1], [20, 14, -22, 1.1]]) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) sky.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, "#ffffff");
    // ── jars, tall lamps, and two olive trees in stone boxes before the porch
    const put = (vox, size, x, y, z, ry = 0) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    const jar = jarVox(); for (const [x, z, s, r] of [[-3.75, -3.35, 0.05, 0.2], [-4.55, -3.55, 0.042, 1.1], [4.05, -3.3, 0.05, -0.4]]) put(jar, s, x, 0, z, r);
    for (const s of [-1, 1]) { put(lampVox(), 0.05, s * 2.35, 0.3, Z + 0.62 - 0.3 + 0.02, 0); const x = s * 6.1, z = -3.2; B.box(x - 0.55, 0, z - 0.55, x + 0.55, 0.5, z + 0.55, ashlar(MARBLE, "x", 5, 7)); B.box(x - 0.6, 0.5, z - 0.6, x + 0.6, 0.6, z + 0.6, "#dccda6"); B.box(x - 0.45, 0.55, z - 0.45, x + 0.45, 0.65, z + 0.45, (a, b, c) => pick(["#6a5038", "#5e4632"], a, b, c)); put(oliveVox(s + 4), 0.075, x, 0.62, z, s); }
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.08;
    scene.add(aside(A.mesh(THREE)), B.mesh(THREE), land, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
    scene.add(new THREE.HemisphereLight("#ffffff", "#c8b48a", 0.72)); sun(THREE, scene, "#fff2d4", 0.6, [2.5, 11, 5], [0, 0, -1.5], 10);
    const J = [0, -1.35], ears = [[-1.35, -1.75], [-2.05, -0.9], [-2.4, 0.05], [-1.45, 0.35], [2.15, -1.35], [2.75, -0.5], [2.2, 0.35], [-2.9, -1.6]];
    return {
      marks: {
        jesus: { pos: [J[0], 0, J[1]], face: 0.3 }, scribe: { pos: [1.1, 0, -0.55], face: toward(1.1, -0.55, ...J) + 0.35 },
        ...Object.fromEntries(ears.map(([x, z], i) => [`t${i + 1}`, { pos: [x, 0, z], face: toward(x, z, ...J) }])),
      },
      solids: [[-3.75, -3.35, 0.95, 0.95, 1.0], [-4.55, -3.55, 0.8, 0.8, 0.9], [4.05, -3.3, 0.95, 0.95, 1.0], [-6.1, -3.2, 1.2, 1.2, 2.5], [6.1, -3.2, 1.2, 1.2, 2.5]], solidNames: ["a water jar", "a water jar", "a water jar", "an olive tree", "an olive tree"],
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
        box(cell, h, cell, c, cx + (i + 0.5 - nx / 2) * cell + seed * 0.013, h / 2 - seed * 0.004, seed * 0.011 + cz + (j + 0.5 - nz / 2) * cell, { cast: !pale, recv: !pale });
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
  // the letters over the school's door, 3 wide and 5 tall
  const LETTERS = { S: "111100111001111", C: "111100100100111", H: "101101111101101", O: "111101101101111", L: "100100100100111" };
  SETS.schoolyard = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#a6d4f4"); scene.fog = new THREE.Fog("#d6e8f2", 24, 60);
    const A = fineLayer(0.1), B = fineLayer(0.05), P = fineLayer(0.04), far = fineLayer(0.4), glass = fineLayer(0.05), F = -4.2, X0 = -5.0, X1 = 5.6, MX = 0.3, H = 3.3;   // F: the school's front
    const BR = ["#b8503c", "#ae4834", "#c25a44", "#a8442f", "#bb5540"], TRIM = "#f2ead8", brick = (x, y, z) => { const row = Math.floor(y / 3), u = x + z + (row % 2 ? 3 : 0), i = ((u % 6) + 6) % 6; return ((y % 3) + 3) % 3 === 0 || i === 0 ? "#cd9680" : pick(BR, Math.floor(u / 6), row, 3); };
    const stone = ashlar(["#b8b0a2", "#aca494", "#c4bcae"], "x", 4, 9), shingle = (x, y, z) => pick(["#5a6474", "#525c6c", "#647080", "#4c5564"], (x + (y % 2) * 2) >> 2, y, z >> 1);
    // ── the front wall in brick, two layers thick, on a stone foot, with a white band under the roof
    const wall = (x, y, z) => (y < 7 ? stone(x, y, z) : y > 61 ? TRIM : y === 60 ? "#d8ccb4" : brick(x, y, z));
    B.box(X0, 0, F - 0.15, X1, H, F, wall); for (const x of [X0, X1 - 0.15]) B.box(x, 0, F - 3.4, x + 0.15, H, F, wall);
    // windows: cut through, white stone round them, the glass one block back, a sill with a flower box, a sunny classroom behind
    const W = [-3.9, -2.35, 2.95, 4.5];
    for (const x of W) {
      const a = x - 0.5, b = x + 0.5, y0 = 1.05, y1 = 2.45, arch = (X, Y) => Y < 2.2 || Math.abs(X - x) < 0.5 - (Y - 2.2) * 0.7;
      B.box(a - 0.1, y0 - 0.1, F - 0.1, b + 0.1, y1 + 0.15, F + 0.05, TRIM); B.cut(a, y0, F - 0.15, b, y1, F + 0.05, arch);
      B.box(x - 0.025, y0, F - 0.1, x + 0.025, y1, F - 0.05, TRIM); for (const y of [1.5, 1.95]) B.box(a, y, F - 0.1, b, y + 0.05, F - 0.05, TRIM);
      B.box(a - 0.15, y0 - 0.2, F, b + 0.15, y0 - 0.1, F + 0.15, "#e2d8c2"); B.box(x - 0.1, y1 + 0.1, F, x + 0.1, y1 + 0.35, F + 0.1, "#e2d8c2");
      B.box(a, y0 - 0.1, F + 0.02, b, y0 + 0.1, F + 0.25, mix("#8a5a34", 0.06)); for (let i = 0; i < 8; i++) { const fx = a + 0.07 + i * 0.12; P.ball(fx, y0 + 0.16, F + 0.14, 0.08, 0.08, 0.09, (p, q, r) => pick(LEAF, p, q, r)); P.box(fx - 0.04, y0 + 0.2, F + 0.12, fx + 0.04, y0 + 0.28, F + 0.2, BLOOM[[0, 1, 2, 4][(i + Math.round(x)) & 3]]); }
      glass.box(a, y0, F - 0.15, b, y1, F - 0.1, "#ffffff");
    }
    const R1 = fineLayer(0.1), R2 = fineLayer(0.05);
    // the classroom behind the glass: a yellow wall, a chalkboard, drawings, books, desks and lamps
    R1.box(X0 + 0.2, 0, F - 2.0, X1 - 0.2, 3.2, F - 1.9, (x, y) => (y < 10 ? "#c89a5c" : y === 10 ? "#a87a42" : "#fbe6a8")); R1.box(X0 + 0.2, 0, F - 1.9, X1 - 0.2, 0.1, F - 0.2, (x) => (x % 3 ? "#c8955a" : "#b8854c"));
    R2.box(-4.5, 1.2, F - 1.9, -3.1, 2.1, F - 1.85, "#8a5a34"); R2.box(-4.42, 1.28, F - 1.85, -3.18, 2.02, F - 1.8, "#2f6a4a");
    ["#e8574a", "#5a8ad0", "#f0b62e", "#5fae50"].forEach((c, i) => { const x = -2.75 + i * 0.32, y = 1.5 + (i % 2) * 0.3; R2.box(x, y, F - 1.9, x + 0.25, y + 0.3, F - 1.85, "#ffffff"); R2.box(x + 0.05, y + 0.05, F - 1.85, x + 0.2, y + 0.2, F - 1.8, c); });
    for (let k = 0; k < 3; k++) { R2.box(2.4, 0.9 + k * 0.45, F - 1.9, 3.7, 0.95 + k * 0.45, F - 1.6, "#8a5a34"); for (let i = 0; i < 12; i++) R2.box(2.45 + i * 0.1, 0.95 + k * 0.45, F - 1.88, 2.55 + i * 0.1, 1.15 + k * 0.45 + hash(i, k) * 0.12, F - 1.65, pick(["#c0392e", "#2f6fc0", "#e8b83a", "#3f9a6a", "#7a4ab0"], i, k)); }
    R2.box(4.1, 1.35, F - 1.9, 4.9, 2.05, F - 1.85, "#8a5a34"); R2.box(4.18, 1.43, F - 1.85, 4.82, 1.97, F - 1.8, (x, y) => (Math.sin(x * 0.7) + Math.cos(y * 0.9) > 0.3 ? "#6fae5a" : "#5a9ad0"));   // a map
    for (const x of W) { R2.box(x - 0.3, 2.35, F - 1.1, x + 0.3, 2.45, F - 0.8, "#fff0b8"); R2.box(x - 0.35, 0.7, F - 0.95, x + 0.35, 0.75, F - 0.55, "#c8955a"); }
    // ── the way in: a white gable on two columns, double doors wide enough for two big heads, windows over them, SCHOOL in gold
    const DW = 1.0, DH = 1.8;
    B.box(MX - DW - 0.15, 0.2, F, MX + DW + 0.15, 2.75, F + 0.1, TRIM); B.cut(MX - DW, 0.2, F - 0.15, MX + DW, 2.6, F + 0.1);
    for (let u = -20; u < 20; u++) for (let y = 0; y < 36; y++) { const a = u < 0 ? -1 - u : u, p = a % 20, win = y > 18 && y < 32 && p > 4 && p < 16, c = a === 0 || a === 19 || y === 0 ? "#1f4f86" : win ? null : (y > 3 && y < 15 && (p === 4 || p === 16)) || (p >= 4 && p <= 16 && (y === 4 || y === 14)) ? "#235a98" : "#2f6cb0"; const o = B.r(F) - 2; if (c) B.set(B.r(MX) + u, B.r(0.2) + y, o, c); else glass.set(B.r(MX) + u, B.r(0.2) + y, o, "#ffffff"); }
    for (const s of [-1, 1]) { B.box(MX + s * 0.125 - 0.025, 0.95, F - 0.05, MX + s * 0.125 + 0.025, 1.05, F, "#e8c050"); }                      // the knobs, one block out from the door
    B.box(MX - DW, 2.0, F - 0.15, MX + DW, 2.1, F, TRIM); glass.box(MX - DW, 2.1, F - 0.15, MX + DW, 2.6, F - 0.1, "#ffffff"); for (let i = -2; i <= 2; i++) B.box(MX + i * 0.4 - 0.025, 2.1, F - 0.1, MX + i * 0.4 + 0.025, 2.6, F - 0.05, TRIM);
    for (let k = 0; k < 2; k++) B.box(MX - 1.75 + k * 0.05, k * 0.1, F, MX + 1.75 - k * 0.05, 0.1 + k * 0.1, F + 1.25 - k * 0.3, stone);
    for (const s of [-1, 1]) { const cx = MX + s * 1.45; for (let y = 0; y < 52; y++) for (let a = -4; a < 4; a++) for (let b = -4; b < 4; b++) { const d = Math.hypot(a + 0.5, b + 0.5); if (y < 4 || y > 48 ? true : d < (y === 4 || y === 48 ? 3.9 : 3.1)) B.set(B.r(cx) + a, B.r(0.2) + y, B.r(F + 0.7) + b, y < 4 || y > 48 ? "#e6dcc8" : "#fbf7ee"); } }
    B.box(MX - 1.8, 2.8, F, MX + 1.8, 3.2, F + 0.95, (x, y, z) => (y === B.r(2.8) ? "#d8ccb4" : TRIM));
    [..."SCHOOL"].forEach((ch, i) => { [...LETTERS[ch]].forEach((d, k) => { if (d === "1") B.box(MX - 1.15 + i * 0.4 + (k % 3) * 0.1, 3.15 - Math.floor(k / 3) * 0.06 - 0.06, F + 0.95, MX - 1.05 + i * 0.4 + (k % 3) * 0.1, 3.15 - Math.floor(k / 3) * 0.06, F + 1.0, "#c8901e"); }); });
    for (let k = 0; k < 20; k++) { const w = 1.95 - k * 0.1; if (w <= 0) break; B.box(MX - w, 3.2 + k * 0.05, F, MX + w, 3.25 + k * 0.05, F + 0.95, TRIM); for (const s of [-1, 1]) B.box(MX + s * w - (s > 0 ? 0 : 0.15), 3.2 + k * 0.05, F - 0.05, MX + s * w + (s > 0 ? 0.15 : 0), 3.3 + k * 0.05, F + 1.1, shingle); }
    B.box(MX - 0.05, 3.4, F + 0.95, MX + 0.05, 3.85, F + 1.0, "#c8901e"); B.box(MX - 0.15, 3.62, F + 0.95, MX + 0.15, 3.72, F + 1.0, "#c8901e");
    // ── the long shingled roof, chimney, and the bell tower with its clock
    for (let k = 0; k < 19; k++) A.box(X0 - 0.3, H + k * 0.1, F + 0.3 - k * 0.12, X1 + 0.3, H + 0.1 + k * 0.1, F + 0.1 - k * 0.12, shingle); A.box(X0 - 0.3, H + 1.9, F - 2.2, X1 + 0.3, H + 2.0, F - 1.8, "#434b58"); A.box(X0 - 0.3, H - 0.1, F, X1 + 0.3, H, F + 0.3, TRIM);
    A.box(3.7, H + 0.6, F - 1.7, 4.3, H + 2.7, F - 1.1, (x, y, z) => brick(x * 2, y * 2 + 1, z * 2)); A.box(3.6, H + 2.7, F - 1.8, 4.4, H + 2.8, F - 1.0, "#c8bca6");
    const ty = H + 0.7, tz = F - 1.1; A.box(MX - 0.8, ty, tz - 0.8, MX + 0.8, ty + 1.7, tz + 0.8, TRIM); for (const y of [0, 1.6]) A.box(MX - 0.9, ty + y, tz - 0.9, MX + 0.9, ty + y + 0.1, tz + 0.9, "#ddd0b8");
    for (let x = -12; x < 12; x++) for (let y = -12; y < 12; y++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d < 11.6) for (let k = 0; k < (d > 10 ? 2 : 1); k++) B.set(B.r(MX) + x, B.r(ty + 0.85) + y, B.r(tz + 0.8) + k, d > 10 ? "#3a4454" : d > 8 && [0, 3, 6, 9].some((h) => Math.abs(Math.cos((h / 6) * Math.PI) * 9 - y - 0.5) < 1.1 && Math.abs(Math.sin((h / 6) * Math.PI) * 9 - x - 0.5) < 1.1) ? "#3a4454" : (x === 0 && y >= 0 && y < 8) || (y === 0 && x >= 0 && x < 6) ? "#22262e" : "#fffdf4"); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) A.box(MX + a * 0.65 - 0.1, ty + 1.7, tz + b * 0.65 - 0.1, MX + a * 0.65 + 0.1, ty + 2.8, tz + b * 0.65 + 0.1, TRIM); A.box(MX - 0.8, ty + 2.8, tz - 0.8, MX + 0.8, ty + 2.9, tz + 0.8, TRIM);
    for (let y = 0; y < 11; y++) { const r = y < 2 ? 0.42 : y < 8 ? 0.3 : 0.18; B.ball(MX, ty + 2.05 + y * 0.05, tz, r, 0.05, r, y === 1 ? "#a87820" : mix("#d8a63a", 0.06)); } B.box(MX - 0.6, ty + 2.65, tz - 0.05, MX + 0.6, ty + 2.75, tz + 0.05, "#6a4526");
    for (let k = 0; k < 9; k++) A.box(MX - 1 + k * 0.1, ty + 2.9 + k * 0.14, tz - 1 + k * 0.1, MX + 1 - k * 0.1, ty + 3.05 + k * 0.14, tz + 1 - k * 0.1, shingle); B.box(MX - 0.05, ty + 4.1, tz - 0.05, MX + 0.05, ty + 4.8, tz + 0.05, "#d8b04a"); B.box(MX - 0.2, ty + 4.45, tz - 0.05, MX + 0.2, ty + 4.55, tz + 0.05, "#d8b04a");
    // ── the yard: mown grass with tufts and daisies, a brick path with a stone edge, flower beds and bushes along the wall
    const path = (x) => Math.abs(x - MX) < 0.95;
    for (let x = B.r(-7.4); x < B.r(8); x++) for (let z = B.r(F); z < B.r(4.4); z++) {
      const X = (x + 0.5) * 0.05, Zz = (z + 0.5) * 0.05, on = path(X) && Zz < -1.6 + Math.sin(X * 2) * 0.1; if (on) { const row = Math.floor(z / 3), u = x + (row % 2 ? 3 : 0); B.set(x, -1, z, ((z % 3) + 3) % 3 === 0 || ((u % 6) + 6) % 6 === 0 ? "#c4a488" : pick(["#b87a5a", "#ac6e50", "#c4886a"], Math.floor(u / 6), row)); continue; }
      B.set(x, -1, z, pick(["#7cbc58", "#74b250", "#86c662", "#6fac4c"], x >> 2, 3, z >> 2));
      if (hash(x, 5, z) > 0.988 && !(X > -2.6 && X < 3.4 && Zz > -2.9 && Zz < 0.1)) { B.set(x, 0, z, "#8ccc66"); if (hash(x, 6, z) > 0.6) B.set(x, 1, z, pick(["#ffffff", "#f8dc60", "#f4a8c0"], x, 7, z)); }
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.box(MX + s * 1.0 - 0.05, 0, F + 1.25 + i * 0.15, MX + s * 1.0 + 0.05, 0.05 + (i % 2) * 0.05, F + 1.4 + i * 0.15, i % 2 ? "#c8c0b0" : "#b4ac9c");
    for (const [a, b] of [[-4.9, -1.6], [2.2, 5.5]]) {
      B.box(a, 0, F, b, 0.15, F + 0.65, ashlar(["#b8b0a2", "#aca494", "#c4bcae"], "x", 3, 6)); B.box(a + 0.1, 0.1, F, b - 0.1, 0.15, F + 0.55, (x, y, z) => pick(["#5e4632", "#523c2a", "#6a5038"], x, y, z));
      for (let i = 0; a + 0.3 + i * 0.32 < b - 0.15; i++) { const x = a + 0.3 + i * 0.32; P.ball(x, 0.35, F + 0.2, 0.17, 0.2, 0.15, (p, q, r) => pick(LEAF, p, q, r), 0.25); for (let k = 0; k < 2; k++) { const fx = x - 0.08 + k * 0.17, h = 0.24 + hash(i, k) * 0.1, c = BLOOM[(i * 2 + k) % 6]; P.box(fx - 0.02, 0.12, F + 0.42, fx + 0.02, h, F + 0.46, "#4a7a34"); P.box(fx - 0.06, h, F + 0.38, fx + 0.06, h + 0.04, F + 0.5, c); P.box(fx - 0.02, h + 0.04, F + 0.42, fx + 0.02, h + 0.08, F + 0.46, "#ffe27a"); } }
    }
    // ── things to play on: two swings in a red frame, a slide with a ladder
    const sx = -6.2, sz = -2.6; for (const s of [-1, 1]) for (let k = 0; k < 22; k++) for (const t of [-1, 1]) A.box(sx + s * 1.15 - 0.05, k * 0.1, sz + t * (0.75 - k * 0.034) - 0.05, sx + s * 1.15 + 0.05, k * 0.1 + 0.1, sz + t * (0.75 - k * 0.034) + 0.05, "#d8453a"); A.box(sx - 1.3, 2.2, sz - 0.05, sx + 1.3, 2.3, sz + 0.05, "#f0b62e");
    const swings = [-0.55, 0.55].map((o, i) => { const L = fineLayer(0.05); for (const s of [-0.2, 0.2]) for (let k = 0; k < 34; k++) L.set(L.r(s), -1 - k, 0, k % 2 ? "#8a929c" : "#aab2bc"); L.m.forEach((v) => v); L.box(-0.27, -1.8, -0.1, 0.27, -1.72, 0.12, i ? "#2f6cb0" : "#5fae50"); const g = L.mesh(THREE); g.position.set(sx + o, 2.2, sz); scene.add(g); return g; });
    const lx = 6.7, lz = -3.0; for (const s of [-1, 1]) A.box(lx + s * 0.35 - 0.05, 0, lz - 0.1, lx + s * 0.35 + 0.05, 2.0, lz, "#2f6cb0"); for (let k = 0; k < 6; k++) A.box(lx - 0.3, 0.2 + k * 0.25, lz - 0.1, lx + 0.3, 0.3 + k * 0.25, lz, "#f0b62e"); A.box(lx - 0.4, 1.5, lz, lx + 0.4, 1.6, lz + 0.5, "#2f6cb0");
    for (let k = 0; k < 30; k++) { const y = 1.5 - Math.min(1.35, Math.pow(k / 29, 1.05) * 1.4), z = lz + 0.5 + k * 0.05; B.box(lx - 0.35, y - 0.05, z, lx + 0.35, y, z + 0.06, "#f6c848"); for (const s of [-1, 1]) B.box(lx + s * 0.35 - 0.05, y - 0.05, z, lx + s * 0.35 + 0.05, y + 0.15, z + 0.06, "#e8a02e"); }
    // ── the bench: curved iron legs, wooden slats, a back
    const bx = 3.0, bz = -2.2; for (let k = 0; k < 3; k++) B.box(bx - 0.65, 0.4, bz - 0.2 + k * 0.15, bx + 0.65, 0.45, bz - 0.1 + k * 0.15, mix("#a8743f", 0.07)); for (let k = 0; k < 2; k++) B.box(bx - 0.65, 0.58 + k * 0.17, bz - 0.25, bx + 0.65, 0.7 + k * 0.17, bz - 0.2, mix("#a8743f", 0.07)); for (const s of [-1, 1]) { const x = bx + s * 0.5; B.box(x - 0.05, 0, bz - 0.25, x + 0.05, 0.9, bz - 0.2, "#3a3f48"); B.box(x - 0.05, 0, bz + 0.1, x + 0.05, 0.4, bz + 0.15, "#3a3f48"); B.box(x - 0.05, 0.35, bz - 0.2, x + 0.05, 0.4, bz + 0.15, "#3a3f48"); }
    // ── a white picket fence, trees, meadow and hills
    for (const [a, b] of [[-14, -5.3], [5.9, 14]]) { for (let x = a; x < b; x += 0.25) { B.box(x, 0, F - 0.55, x + 0.12, 0.85, F - 0.5, "#fbf8f0"); B.box(x + 0.05, 0.85, F - 0.55, x + 0.1, 0.92, F - 0.5, "#fbf8f0"); } for (const y of [0.25, 0.6]) B.box(a, y, F - 0.6, b, y + 0.1, F - 0.55, "#e8e2d2"); }
    far.box(-34, -0.4, -32, 34, -0.05, 14, (x, y, z) => pick(["#7ab458", "#72aa50", "#84be62", "#6ea44c"], x >> 2, 2, z >> 2));
    for (const [hx, hz, hw, hd, hh, c] of [[-20, -20, 14, 7, 5, "#8cbc7a"], [18, -22, 15, 7, 6, "#84b472"], [0, -28, 18, 6, 6.4, "#9cc690"], [-26, -4, 8, 9, 4, "#8cbc7a"], [27, -5, 8, 9, 4.4, "#84b472"]]) { far.ball(hx, 0, hz, hw, hh, hd, (x, y, z) => mix(c, 0.04)(x >> 3, y >> 2, z >> 3)); for (let i = 0; i < 12; i++) { const a = hash(i, hw, 3) * 6.28, q = 0.2 + hash(i, hd, 5) * 0.55, y = hh * Math.sqrt(Math.max(0, 1 - q * q)); far.ball(hx + Math.cos(a) * hw * q, y + 0.6, hz + Math.sin(a) * hd * q, 0.8, 1.0, 0.8, (a2, b, c2) => pick(["#5a9a48", "#66a654", "#4f8c40"], a2, b, c2)); } }
    const put = (vox, size, x, z, ry = 0) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); };
    const T = [treeVox(2), treeVox(7, "#f0b030")]; for (const [x, z, i, s] of [[-7.6, -4.9, 0, 0.1], [8.2, -5.0, 1, 0.105], [-9.6, -1.2, 1, 0.09], [9.8, -1.6, 0, 0.095], [-10.8, -6.4, 0, 0.11], [11.4, -6.6, 1, 0.11]]) put(T[i], s, x, z, x);
    const sky = fineLayer(0.4); for (const [x, y, z, s] of [[-9, 11, -26, 1.1], [8, 12.5, -27, 1.2], [-20, 10, -18, 1], [20, 11, -17, 1]]) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) sky.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, "#ffffff");
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; const pane = glass.mesh(THREE, { cast: false, recv: false, mat: { transparent: true, opacity: 0.16, color: 0xd6eeff, depthWrite: false } });
    const room = { cast: false, recv: false, mat: { emissive: new THREE.Color("#2c2618") } };
    scene.add(R1.mesh(THREE, room), R2.mesh(THREE, room), aside(A.mesh(THREE)), B.mesh(THREE), aside(P.mesh(THREE), 2), land, pane, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
    scene.add(new THREE.HemisphereLight("#f4f9ff", "#a8b088", 0.74)); sun(THREE, scene, "#fff3d6", 0.6, [3, 9, 6], [0, 0, -1.2], 9); const inside = new THREE.PointLight("#ffe9b8", 0.5, 7, 1.2); inside.position.set(MX, 2.2, F - 1.0); scene.add(inside);
    const v = new Vox(); for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, y, z); if (d <= 5.2 && d > 3.6) v.set(x, y, z, Math.abs(y) <= 0 ? "#ffffff" : (Math.atan2(z, x) + Math.PI) % 2.1 < 1.05 ? "#e8574a" : "#3a78c2"); }
    const ball = v.mesh(THREE, 0.026); scene.add(ball);
    const held = opts.truck ? { truck: heldVox(THREE, scene, truckVox(opts.truck === "broken"), 0.02, [-0.24, 0.004, -0.56]) } : {};
    if (opts.truck === "broken") { const w = wheelVox().mesh(THREE, 0.02); w.position.set(-0.3, 0.012, -0.98); w.rotation.y = 0.4; scene.add(w); }   // its wheel in the grass
    if (held.truck) { held.truck.userData.turn = -1.07; held.truck.userData.arc = [0.12, 0]; held.truck.userData.grip = [0, -0.1, 0]; }   // for his hold-wide: between the two hands   // `truck: true`: a toy truck in the grass
    let rest = 0, play = 0;
    const C1 = [-1.7, -1.0], C = [0.35, -1.0], mk = (x, z, tx, tz) => ({ pos: [x, 0, z], face: toward(x, z, tx, tz) });
    return {
      marks: { "play-1": mk(...C1, ...C), "play-2": mk(-0.7, -2.1, -0.4, -0.6), "play-3": mk(0.4, -1.15, ...C1), alone: { pos: [2.55, 0, -0.75], face: -0.35 }, beside: mk(1.75, -0.6, 2.55, -0.75), join: mk(1.3, -1.7, -0.5, -0.3), friend: { pos: [1.72, 0, -0.62], face: 0.55 },
        "talk-l": mk(-1.0, -0.95, 0.2, -0.3), "talk-r": mk(0.45, -0.95, -0.75, -0.3), "talk-mid": mk(-0.28, -1.75, -0.28, 1), "talk-in": mk(2.0, -1.45, -0.28, -1.45), "come-in": mk(1.7, -1.95, -0.28, -1.75), "far-l": mk(-2.0, -1.9, 0, -0.9), "far-r": mk(1.5, -2.15, 0.1, -0.7) },
      held,
      shots: { wide: { pos: [0.5, 1.9, 4.6], look: [0.4, 1.2, -1.6] }, alone: { pos: [1.9, 1.35, 2.2], look: [2.0, 0.7, -0.8] }, together: { pos: [0.2, 1.6, 3.0], look: [-0.1, 0.75, -1.1] }, talk: { pos: [-0.2, 1.35, 1.95], look: [-0.26, 0.62, -1.0] } },
      solids: [[3.0, -2.2, 1.3, 0.5, 0.9], [-6.2, -2.6, 2.5, 1.6, 2.3], [6.7, -2.2, 0.9, 2.0, 1.6], [-3.25, F + 0.3, 3.3, 0.65, 0.6], [3.85, F + 0.3, 3.3, 0.65, 0.6]], solidNames: ["the bench", "the swings", "the slide", "a flower bed", "a flower bed"],
      parts: { "yard.ball": { fade: 0.6, set(k) { rest = k; } }, "yard.play": { fade: 0.8, set(k) { play = k; } } },
      tick(t, idle) {
        putBack(held);
        if (opts.truck) { ball.visible = false; return void swings.forEach((g, i) => { g.rotation.x = Math.sin(idle * 0.9 + i * 1.3) * 0.07; }); }
        swings.forEach((g, i) => { g.rotation.x = Math.sin(idle * 0.9 + i * 1.3) * 0.07; });
        // thrown back and forth between the first and third child, with one bounce; or lying on the grass
        const u = (idle * 0.42) % 2, k = u < 1 ? u : 2 - u, still = rest * (1 - play), x = opts.talk ? -0.62 + k * 0.68 : -1.35 + k * 1.4, y = 0.13 + Math.abs(Math.cos(k * Math.PI)) * 0.42;
        ball.position.set(x * (1 - still) - (opts.talk ? 0.28 : 0.55) * still, y * (1 - still) + 0.135 * still, (opts.talk ? -0.45 : -0.75) * (1 - still) - 0.55 * still); ball.rotation.z = -ball.position.x / 0.135;   // it rolls as far as it goes (turned by the clock, it unwound wildly when it came to rest: his note, Dec 22)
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
      marks: { ...base.marks, "kneel-1": { pos: [0.22, 0, -0.95], face: W }, "kneel-2": { pos: [0.22, 0, -0.1], face: W }, "stand-1": { pos: [1.02, 0, -1.02], face: W + 0.05 }, "stand-by": { pos: [1.2, 0, -1.2], face: W + 0.1 }, "stand-2": { pos: [1.02, 0, 0.32], face: W - 0.2 } },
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
      marks: { ...base.marks, moses: { pos: [M[0], 0, M[1]], face: 0.12 }, f1: { pos: [-1.42, 0, -1.3], face: 0.3 }, f2: { pos: [-1.95, 0, -0.45], face: 0.4 }, f3: { pos: [1.95, 0, -1.3], face: -0.25 }, f4: { pos: [2.35, 0, -0.45], face: -0.4 }, ...Object.fromEntries(folk.map(([x, z], i) => [`i${i + 1}`, { pos: [x, 0, z], face: toward(x, z, 0.1, -1.0) }])) },
      solids: [[X, Z, 1.25, 0.6, 0.5]], solidNames: ["the rock"],
      shots: { ...base.shots, wide: { pos: [0.3, 1.9, 5.0], look: [0, 1.75, -3.0] }, mount: { pos: [0.6, 1.7, 5.4], look: [0, 9.3, -22] }, tables: { pos: [0.45, 1.25, 1.55], look: [0.3, 0.82, -1.0] }, people: { pos: [0.1, 1.45, 3.7], look: [0.1, 0.95, -1.2] } },
      parts: { ...base.parts, ...(opts.tables === "later" ? { "sinai.tables": { fade: 0.9, set(k) { t.visible = k > 0.02; t.scale.setScalar(Math.max(0.02, k)); } } } : {}) },   // tables: later = the stone tables come on `light: sinai.tables`
    };
  };
  // ───────── Mount Sinai in small blocks (his notes, Dec 27: detailed backgrounds, the living fire): SETS.sinai's people, stones and shots under a
  // mountain of worn rock in bands, with foothills, the tents of Israel, and fire and cloud on its top ─────────
  SETS["sinai-fine"] = function (THREE, scene, opts) {
    const n0 = scene.children.length, base = SETS.sinai(THREE, scene, opts); for (const o of scene.children.slice(n0, -4)) if (!o.isLight) o.visible = false;   // only the rock and the two tables stay
    const SKY = root.LessonCore.sky, RK = ["#b48a62", "#a67c56", "#c0986e", "#9a7250"], md = (a, n) => ((a % n) + n) % n;
    scene.background = new THREE.Color("#5ea2da"); scene.fog = new THREE.Fog("#e8dcc4", 20, 74);
    SKY?.skyPlane(THREE, scene, ["#f4e6c8", "#e4ead8", "#b8daee", "#8cc4ec", "#6eb0e4", "#5ea2da", ...Array(8).fill("#5ea2da")], -3, 34);
    const ridge = (x, seed) => Math.sin(x * 0.9 + seed) * 0.5 + Math.sin(x * 2.1 + seed * 3) * 0.3 + Math.sin(x * 4.3 + seed) * 0.2;
    // a mountain: gullies run down it, its rock lies in bands, and it grows paler toward the top
    const mount = (cx, cz, w, d, H, V, seed, pale) => {
      const L = fineLayer(V), nx = Math.ceil(w / V), nz = Math.ceil(d / V), hs = new Map(), C = new THREE.Color(), D = new THREE.Color(pale[0]);
      const high = (i, k) => { const x = i * V / w, z = k * V / d, r = Math.sqrt(x * x + z * z * 0.8), a = Math.atan2(z, x); if (r >= 1) return 0; const cut = 1 - 0.2 * Math.abs(ridge(a * 4 + r * 1.5, seed)) * Math.min(1, r * 3); return Math.round((H * Math.pow(1 - r, 1.25) * cut + (hash(i >> 1, k >> 1, seed) - 0.5) * H * 0.045) / V); };
      for (let i = -nx - 1; i <= nx + 1; i++) for (let k = -nz - 1; k <= nz + 1; k++) hs.set(i * 4096 + k, high(i, k));
      const tone = [0, 1, 2, 3].map((n) => [0, 0.25, 0.5].map((q) => "#" + C.set(RK[n]).lerp(D, pale[1] + q * 0.6).getHexString()));
      for (let i = -nx; i <= nx; i++) for (let k = -nz * 0.2 | 0; k <= nz; k++) { const h = hs.get(i * 4096 + k); if (h <= 0) continue; const low = Math.max(0, Math.min(hs.get((i + 1) * 4096 + k) ?? 0, hs.get((i - 1) * 4096 + k) ?? 0, hs.get(i * 4096 + k + 1) ?? 0, h - 1)); for (let y = low; y < h; y++) { const band = md(y + Math.round(Math.sin(i * 0.15) * 1.5), 7), up = y * V / H; L.set(i, y, k, tone[band === 0 ? 3 : band < 3 ? 1 : Math.floor(hash(i >> 1, y >> 1, k >> 1) * 3)][up > 0.66 ? 2 : up > 0.36 ? 1 : 0]); } }
      const m = L.mesh(THREE, { cast: false, recv: false }); m.position.set(cx, 0, cz); scene.add(m); return (hs.get(0) || 0) * V;
    };
    mount(-19, -31, 15, 6, 9, 0.5, 4, ["#cfe0ea", 0.45]); mount(18, -31, 16, 6, 8, 0.5, 9, ["#cfe0ea", 0.42]);
    const TOP = mount(-0.5, -22, 15, 8, 14.5, 0.32, 3, ["#f0dcb4", 0.06]); mount(-10.5, -14.5, 5, 2.6, 2.4, 0.2, 6, ["#f0dcb4", 0.1]); mount(10.8, -14.5, 5.4, 2.6, 2.1, 0.2, 8, ["#f0dcb4", 0.1]);
    // the sand, in ripples; stones, dry grass and bushes away from where people stand
    const A = fineLayer(0.1), F = fineLayer(0.05), G = fineLayer(0.03);
    for (let i = -140; i < 140; i++) for (let k = -250; k < 52; k++) { const r = md(k + Math.round(Math.sin(i * 0.12) * 2.4 + Math.sin(i * 0.05 + k * 0.03) * 4), 9); A.set(i, -1, k, r === 0 ? "#ac8656" : r === 1 ? "#c8a472" : pick(["#bc9664", "#b6905e", "#c09c6a"], i >> 1, k >> 1)); }
    for (let i = 0; i < 130; i++) { const x = (hash(i, 21) - 0.5) * 19, z = -13 + hash(i, 22) * 14.2; if (Math.abs(x) < 3.1 && z > -2.5) continue; if (i % 3 === 0) { const q = 0.1 + hash(i, 23) * 0.22; F.ball(x, q * 0.35, z, q * 1.25, q * 0.8, q, (a, b, c) => pick(["#a8845e", "#9c7852", "#b4906a"], a >> 1, b >> 1, c >> 1), 0.14); } else if (i % 3 === 1) { const q = 0.15 + hash(i, 24) * 0.14; F.ball(x, q * 0.8, z, q, q * 0.85, q, (a, b, c) => (hash(a, b, c) > 0.4 ? pick(["#8a9a50", "#7a8a44", "#98a85c"], a, b, c) : "#6e5436"), 0.55); } else for (let n = 0; n < 7; n++) { const a = x + (hash(i, n, 3) - 0.5) * 0.3, b = z + (hash(i, n, 4) - 0.5) * 0.22; G.box(a, 0, b, a + 0.03, 0.1 + hash(i, n, 5) * 0.16, b + 0.03, pick(["#c0a860", "#ac9450", "#d0bc74"], i, n)); } }
    // the tents of Israel at the mountain's foot
    for (const [x, z, w, c] of [[-4.9, -4.6, 1.0, 0], [-7.2, -6.6, 1.0, 1], [-3.7, -8.2, 0.9, 2], [5.0, -4.8, 1.0, 1], [7.3, -6.8, 1.0, 2], [3.9, -8.6, 0.9, 0], [-6.0, -10.4, 0.9, 1], [6.4, -10.6, 0.9, 0]]) { const H0 = 1.2 * w, ST = ["#a04a3a", "#3f6a7a", "#c08a3a"][c]; for (let i = F.r(-w); i <= F.r(w); i++) { const y = H0 * (1 - Math.abs(i * 0.05) / w * 0.88); for (let k = F.r(-0.75); k <= F.r(0.75); k++) { const m = md(i, 12); F.set(F.r(x) + i, F.r(y), F.r(z) + k, m < 2 ? ST : m === 2 ? "#e6d2a4" : pick(["#6e5240", "#7a5c48"], i, k >> 1)); F.set(F.r(x) + i, F.r(y) - 1, F.r(z) + k, "#5e4636"); if (Math.abs(k) === F.r(0.75) && !(k > 0 && Math.abs(i) < 6)) for (let b = 0; b < F.r(y) - 1; b++) F.set(F.r(x) + i, b, F.r(z) + k, md(b, 8) === 4 ? "#d8c090" : "#8a6a50"); } } F.box(x - 0.3, 0, z + 0.3, x + 0.3, H0 * 0.8, z + 0.35, "#3e2c22"); }
    scene.add(A.mesh(THREE, { cast: false }), aside(F.mesh(THREE)), aside(G.mesh(THREE), 2));
    // fire and cloud on the top
    const T = [-0.5, TOP - 0.5, -22], k0 = scene.children.length, burn = SKY?.livingFire(THREE, scene, T[0], T[1], T[2] + 1.2, 6), made = scene.children.slice(k0); for (const m of made) { m.userData.ignoreBounds = true; m.visible = false; m.material.fog = false; }
    const CL = fineLayer(0.3); for (const [x, y, q] of [[-4.6, 0.1, 1.5], [-2.9, 0.7, 1.9], [-1.0, 1.0, 1.7], [1.1, 1.1, 1.8], [3.0, 0.6, 1.9], [4.8, 0.0, 1.4], [-6.0, -0.3, 0.9], [6.2, -0.4, 0.9]]) CL.ball(x, y, 0, q, q * 0.62, 1.1, (a, b, c) => (b < 0 ? "#b4aec0" : b < 3 ? "#d4cedc" : "#f2eef4"), 0.12);
    const cloud = CL.mesh(THREE, { cast: false, recv: false, under: true, mat: { transparent: true, opacity: 0, fog: false, emissive: new THREE.Color("#4a3a34") } }); cloud.position.set(T[0], T[1] + 3.6, T[2] - 1.5); cloud.visible = false; scene.add(cloud); let lit = 0;
    return { ...base,
      shots: { ...base.shots, mount: { pos: [0.6, 1.7, 5.4], look: [0, 8.6, -22] } },
      parts: { ...base.parts, "mount.fire": { fade: 2.2, set(k) { lit = k; } } },
      tick(t, idle) { const on = lit > 0.02; for (const m of made) m.visible = on; cloud.visible = on; cloud.material.opacity = 0.94 * lit; cloud.position.x = T[0] + Math.sin(idle * 0.16) * 0.7; if (on) { burn?.(idle); if (made[0]) made[0].scale.setScalar(6 * lit); } },
    };
  };
  // the drawing tools of this kit, for the next one (doing-good.js)
  root.LessonCore.voxels = { fineLayer, aside, mix, pick, ashlar, heldVox, putBack, boxer, sun, asProp, hash, toward, treeVox, cypressVox, oliveVox, jarVox, soupVox, wellVox, LEAF, BLOOM };
})(typeof window !== "undefined" ? window : globalThis);
