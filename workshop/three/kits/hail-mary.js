// "The Hail Mary" (How We Pray, lesson 5, Dec 2026). Loaded last: after places-world, after-christmas, how-we-live (its fine-block tools), what-is-prayer
// (the prayer corner of a home) and mary (her house, heaven). Places and props only: the people are his.
//   SETS["hail-home"]        Mary's house at Nazareth (mary.js) with a pot of white lilies. Marks: mary, angel. Shots: greet, card.
//   SETS["elizabeth-house"]  Elizabeth and Zechariah's house in the hill country of Judea, in spring (Luke 1:39-45): one room of field stones
//                            under a roof of poles and reeds, a grapevine on poles before the door, almond trees in blossom, a line of little
//                            baby linens drying in the wind, a well, a stone wall, and hills in terraces with olive trees. Marks: path (where
//                            Mary comes from), mary, elizabeth, mary-hug, elizabeth-hug (close, side by side), porch (Zechariah). Shots: wide, card, near.
//   SETS["hail-corner"]      a home's prayer corner (what-is-prayer.js) with a child beside the mother. Marks: mom, child. Shot: ask.
//   SETS["hail-shrines"]     the two shrines of mary.js, the people turned toward us. Shots: people, icon, statue.
//   SETS["hail-heaven"]      heaven (mary.js). Shots: mary (Mary near, praying), all.
//   PROPS["thumb-halo"]      his halo for a figure in the lesson's picture.
//   PROPS["lily-pot"], PROPS["almond-tree"], PROPS["baby-linens"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const { fineLayer, aside, mix, pick, sun, asProp, hash, treeVox, cypressVox, oliveVox, jarVox, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const GREEN = ["#5f9a4e", "#528a44", "#6cab5a", "#477c3c"];

  // ───────── a clay pot of white lilies ─────────
  const lilyVox = () => {
    const v = new Vox(), CLAY = ["#b8683a", "#ae6035", "#c07244"];
    [4, 5, 6, 6, 7, 7, 7, 6, 6, 7, 7].forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d > r + 0.3 || (y > 8 && d < r - 1.6)) continue; v.set(x, y, z, y === 5 ? (((x + z) & 3) < 2 ? "#f0e0c0" : "#8a4424") : y > 8 ? "#c87a4a" : CLAY[Math.floor(hash(x, y, z) * 3)]); } });
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) <= 5.4) v.set(x, 9, z, (x * z) & 1 ? "#5e4632" : "#523c2a");
    for (const [i, [sx, sz, h]] of [[0, 0, 44], [-3, 1, 37], [3, 2, 35], [-1, -3, 40], [3, -2, 31], [-3, -2, 29]].entries()) {
      const bend = (y) => Math.round(((y - 9) / (h - 9)) ** 2 * 3.4), dx = Math.sign(sx), dz = Math.sign(sz), X = (y) => sx + dx * bend(y), Z = (y) => sz + dz * bend(y);
      for (let y = 9; y <= h; y++) { v.set(X(y), y, Z(y), GREEN[(y >> 1) % 2]); if (y > 12 && y < h - 7 && y % 4 === i % 4) { const a = y * 1.9 + i; for (let k = 1; k < 5; k++) v.set(Math.round(X(y) + Math.cos(a) * k), y + (k < 3 ? k : 5 - k + 1), Math.round(Z(y) + Math.sin(a) * k), GREEN[(k + y) % 4]); } }
      // each flower: a white trumpet with six petals that curl back, gold inside, two or three on a stem
      for (const [f, [ox, oy, oz]] of [[dx * 2, 1, 2], [-2 + (i % 2), -4, 3], [2, -6, 1]].slice(0, i < 3 ? 3 : 2).entries()) {
        const cx = X(h) + ox, cy = h + oy, cz = Z(h) + oz; v.set(cx, cy - 2, cz - 1, "#a8c878"); v.set(cx, cy - 1, cz - 1, "#dfeac4");
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) v.set(cx + a, cy + b, cz, "#f2efe2");
        for (const [a, b] of [[0, 3], [0, -3], [3, 1], [-3, 1], [2, -2], [-2, -2]]) { v.set(cx + a, cy + b, cz + 1, "#ffffff"); v.set(cx + Math.round(a / 2), cy + Math.round(b / 2), cz + 1, "#fbf9f0"); v.set(cx + a, cy + b, cz, "#eeeadb"); }
        v.set(cx, cy, cz + 1, "#f2c03a"); v.set(cx, cy, cz + 2, f & 1 ? "#e8a82a" : "#f2c03a");
      }
    }
    return v;
  };
  // ───────── an almond tree in blossom: his fruit tree's shape, all pink and white, a few new leaves ─────────
  const almondVox = (seed = 2) => {
    const v = new Vox(), C = { "#7ab854": ["#fdf4f4", "#fbe6ea", "#ffffff"], "#5f9f48": ["#f8d6de", "#fae0e6", "#f6ccd6"], "#4a8a3e": ["#f0b8c8", "#eeb0c0", "#f4c4d0"], "#3a7236": ["#dc9aae", "#d08ca2", "#8aa860"] };
    for (const [x, y, z, c] of treeVox(seed, "#c8527a").m.values()) v.set(x, y, z, C[c] ? C[c][Math.floor(hash(x, y + seed, z) * 3)] : c);
    return v;
  };
  // ───────── little linens for a baby, drying on a line between two poles ─────────
  const HUNG = [[-24, 11, 15, "wrap"], [-9, 12, 10, "shirt"], [6, 9, 17, "stripe"], [18, 10, 9, "shirt"]];
  const cloth = (v, x0, w, h, kind, dy = 0) => {
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      const X = x0 + x, Y = 37 - y + dy, mid = Math.abs(x - (w - 1) / 2);
      if (kind === "shirt") { if (y > 4 && mid > w / 2 - 2.4) continue; if (y === 0 && mid < 2) continue; }
      const c = kind === "wrap" ? (y === h - 2 || x === 1 || x === w - 2 ? "#e4d6b0" : (x + y) % 7 === 0 ? "#ece6d6" : "#faf6ec") : kind === "stripe" ? (y % 5 === 0 ? "#3f7ab0" : y % 5 === 1 ? "#8ab4d8" : "#f6eedc") : y === h - 1 || (y < 3 && mid < 3) ? "#d8a040" : (x0 > 0 ? ["#f0dca8", "#ead49a"] : ["#d8e8f0", "#cfe0ea"])[(x + y) & 1];
      v.set(X, Y, Math.round(Math.sin(X * 0.7 + y * 0.12) * 0.6), c);
    }
    for (const x of [x0 + 1, x0 + w - 2]) v.box(x, 37 + dy, 1, x, 39 + dy, 1, "#8a5a34");
  };
  const sag = (x) => Math.round(-2.2 * (1 - (x / 31) ** 2));
  const linensVox = () => { const v = new Vox(); for (const s of [-1, 1]) { v.box(s * 31 - 1, 0, -1, s * 31, 41, 0, (x, y, z) => pick(["#7a5232", "#6e4a2c", "#86603c"], x, y >> 2, z)); } for (let x = -30; x < 31; x++) v.set(x, 38 + sag(x), 0, "#cbb27c"); for (const [x, w, h, k] of HUNG) cloth(v, x, w, h, k, sag(x + w / 2)); return v; };
  if (asProp) { PROPS["lily-pot"] = asProp(lilyVox, 0.02); PROPS["almond-tree"] = asProp(() => almondVox(2), 0.075); PROPS["baby-linens"] = asProp(linensVox, 0.026); }

  // his halo (37 blocks, drawn as light by the engine) for a thumbnail figure whose file has none: `v` is the size of the figure's
  // block, `pos` and `face` the same as the figure's; `own`: where the halo of a figure that has one sits, to make it brighter
  PROPS["thumb-halo"] = function (THREE, { spec, glow } = {}) {
    const V = spec?.v ?? 0.19, K = spec?.own ? 1 : 1.15, cells = [], group = new THREE.Group(), disc = new THREE.Group();   // a fifth bigger than in the lesson: the picture is seen small
    for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (Math.abs(x) + Math.abs(y) <= 4) cells.push([x, y, 0, root.LessonCore.HALO]);
    const tile = new THREE.PlaneGeometry(V * K, V * K); for (const [x, y] of cells) { const m = new THREE.Mesh(tile, new THREE.MeshBasicMaterial({ color: Math.hypot(x, y) > 2.6 ? "#f6cf58" : "#ffe58a", transparent: true, opacity: 0.5, depthWrite: false })); m.position.set(x * V * K, y * V * K, -0.02); disc.add(m); }   // flat, so no walls show inside
    disc.add(root.LessonCore.haloLight(THREE, cells, V * K));
    if (glow) { const g = glow(root.LessonCore.HALO, V * 17); g.material.uniforms.push.value = 0; g.material.uniforms.amt.value = 1; g.renderOrder = 1; disc.add(g); }
    disc.position.set(...(spec?.own ?? [-0.5, 5.7, -2.7]).map((k) => k * V)); group.add(disc);
    return { group };
  };

  // ───────── Mary's house, with lilies ─────────
  SETS["hail-home"] = function (THREE, scene, opts) {
    const base = SETS["mary-home"](THREE, scene, opts), g = PROPS["lily-pot"](THREE, {}).group; g.position.set(-1.55, 0, 0.25); g.scale.setScalar(0.95); scene.add(g);
    return { ...base, shots: { ...base.shots, greet: { pos: [0.0, 1.05, 3.7], look: [-0.1, 0.72, -0.4] }, card: { pos: [0.05, 1.3, 5.2], look: [0, 1.35, -1.2] } } };
  };

  // ───────── a home's prayer corner: a child asks Mom to pray ─────────
  SETS["hail-corner"] = function (THREE, scene, opts) {
    const base = SETS["family-corner"](THREE, scene, opts);
    return { ...base, marks: { ...base.marks, mom: at(-0.5, -0.05, 0.55), child: at(0.58, 0.1, -0.6) }, shots: { ...base.shots, ask: { pos: [0.1, 1.3, 4.0], look: [-0.05, 0.85, -0.4] } } };
  };

  // ───────── heaven, closer to Mary ─────────
  SETS["hail-heaven"] = function (THREE, scene, opts) {
    const base = SETS["mary-heaven"](THREE, scene, opts), soft = new THREE.PointLight("#fff4e0", 0.4, 7, 1.2); soft.position.set(0, 1.9, 1.4); scene.add(soft);
    // the clouds of the floor, each its own hair higher: where two overlap they shared one plane
    scene.children.filter((o) => o.isGroup && o.position.y < 0.6).forEach((o, i) => { o.position.y += (i % 12) * 0.004; o.position.z += (i % 11) * 0.0043; o.position.x += (i % 5) * 0.003; });
    return { ...base, marks: { ...base.marks, "saint-l2": at(-2.4, -1.5, 0.4, 0.3), "saint-r2": at(2.4, -1.5, -0.4, 0.3), "saint-l3": at(-3.6, -2.1, 0.45, 0.6), "saint-r3": at(3.6, -2.1, -0.45, 0.6) }, shots: { ...base.shots, mary: { pos: [0.4, 1.15, 1.7], look: [0.2, 0.85, -2.2] }, all: { pos: [0.1, 1.55, 5.7], look: [0, 1.12, -2.4] } } };
  };

  // ───────── the two shrines (mary.js), with the people before them turned so that we see their faces ─────────
  SETS["hail-shrines"] = function (THREE, scene, opts) {
    const base = SETS["mary-east-west"](THREE, scene, opts), soft = new THREE.PointLight("#ffe6c0", 0.45, 9, 1.2); soft.position.set(0, 2.6, 4.2); scene.add(soft);
    return { ...base,
      marks: { ...base.marks, "east-1": at(-3.25, 0.65, 0.42), "east-2": at(-2.15, 1.2, 0.25), "east-3": at(-1.1, 0.75, 0.1), "west-1": at(1.1, 0.75, -0.1), "west-2": at(2.15, 1.15, -0.25), "west-3": at(3.25, 0.65, -0.42) },
      shots: { ...base.shots, people: { pos: [0, 1.75, 7.0], look: [0, 1.12, -1.0] }, icon: { pos: [-2.2, 1.75, 0.95], look: [-2.35, 1.68, -2.4] }, statue: { pos: [2.2, 1.85, 0.95], look: [2.35, 1.66, -2.4] } } };
  };

  // ───────── the house in the hills ─────────
  SETS["elizabeth-house"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8d6f4"); scene.fog = new THREE.Fog("#e2ecec", 24, 66);
    const V = 0.1, T = 0.05, A = fineLayer(V), B = fineLayer(T), P = fineLayer(0.04), far = fineLayer(0.4);
    const X0 = 0.95, X1 = 5.2, F = -2.2, D = 3.0, H = 2.25, DX = 1.95;
    // field stones, no two alike: each block belongs to the nearest of a scatter of points; mud between them
    const TONES = ["#d6c6a2", "#c8b68e", "#dfd2b2", "#bcaa84", "#cdbd9a", "#d8c4a0", "#b8a88a"];
    const stones = (u, y, k = 0, w = 7, h = 5) => { let a = 99, b = 99, id = 0; const U = Math.floor(u / w), Y = Math.floor(y / h); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const p = (U + i + 0.2 + hash(U + i, Y + j, k) * 0.6) * w, q = (Y + j + 0.2 + hash(Y + j, U + i, k + 9) * 0.6) * h, d = Math.hypot((u + 0.5 - p) / 1.25, y + 0.5 - q); if (d < a) { b = a; a = d; id = (U + i) * 31 + (Y + j) * 7; } else if (d < b) b = d; } const joint = b - a < 0.8; return { joint, id, c: joint ? pick(["#9c8a68", "#a49270"], u, y) : mix(TONES[((id % 7) + 7) % 7], 0.05)(u >> 1, y >> 1, k) }; };
    const inDoor = (x, y) => Math.abs(x - DX) < 0.52 + Math.sin(y * 9) * 0.015 && y < 1.75, wx = 3.75, inWin = (x, y) => Math.abs(x - wx) < 0.32 && y > 1.0 && y < 1.55;
    for (let x = B.r(X0); x < B.r(X1); x++) for (let y = 0; y < B.r(H); y++) { const X = (x + 0.5) * T, Y = (y + 0.5) * T; if (inDoor(X, Y) || inWin(X, Y)) continue; const s = stones(x, y); for (let k = -5; k < (s.joint ? 0 : 1); k++) B.set(x, y, B.r(F) + k, s.c); }
    for (const [sx, dir] of [[X0, -1], [X1, 1]]) for (let z = B.r(F - D); z < B.r(F) - 5; z++) for (let y = 0; y < B.r(H); y++) { const s = stones(z, y, 3); for (let k = 0; k < 4; k++) B.set(B.r(sx) - dir * k - (dir > 0 ? 1 : 0), y, z, s.c); if (!s.joint) B.set(B.r(sx) + (dir > 0 ? 0 : -1), y, z, s.c); }
    // inside: a room with a shelf, a jar and a small lamp burning; the wooden door stands open; a striped curtain is pulled aside
    B.box(X0 + 0.2, 0, F - 1.7, X1 - 0.2, H, F - 1.65, (x, y) => mix("#a88a60", 0.06)(x >> 3, y >> 2, 1)); B.box(X0 + 0.2, 0, F - 1.65, X1 - 0.2, 0.05, F - 0.25, (x, y, z) => mix("#a08058", 0.06)(x >> 2, 0, z >> 2));
    B.box(DX + 0.0, 1.0, F - 1.65, DX + 0.9, 1.06, F - 1.4, "#7a5232"); B.ball(DX + 0.2, 1.2, F - 1.5, 0.1, 0.14, 0.1, "#b8683a"); B.box(DX + 0.42, 1.06, F - 1.55, DX + 0.54, 1.12, F - 1.45, "#c88a5a");
    const lampF = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.03), new THREE.MeshBasicMaterial({ color: "#ffd070" })); lampF.position.set(DX + 0.48, 1.16, F - 1.5); scene.add(lampF); const lampL = new THREE.PointLight("#ffbc6a", 0.7, 3.2, 1.4); lampL.position.set(DX + 0.3, 1.35, F - 1.0); scene.add(lampL);
    for (let u = 0; u < 16; u++) B.box(DX + 0.44, 0.05, F - 0.3 - u * T, DX + 0.5, 1.7, F - 0.25 - u * T, (x, y) => (y === 8 || y === 26 ? "#4a3424" : mix(u % 5 === 0 ? "#6a4528" : "#8a5c36", 0.08)(u, y >> 3, 1)));
    B.box(DX - 0.8, 1.75, F - 0.25, DX + 0.8, 1.95, F + 0.1, (x, y, z) => mix("#7a5232", 0.12)(x >> 2, y, z)); B.box(DX - 0.65, 0, F - 0.25, DX + 0.65, 0.05, F + 0.3, (x, y, z) => mix("#c4b490", 0.06)(x >> 3, 1, z >> 2));
    for (let x = 0; x < 6; x++) { const z = B.r(F) + 1 + (x % 3 === 1 ? 1 : 0); for (let y = B.r(0.35); y < B.r(1.75); y++) if (x < 6 - (y > 14 && y < 20 ? 1 : 0)) B.set(B.r(DX - 0.56) + x, y, z, y % 9 < 2 ? "#e8d090" : y % 9 < 5 ? "#a83a3a" : "#3a5a8a"); }
    B.box(wx - 0.45, 1.55, F - 0.2, wx + 0.45, 1.67, F + 0.1, mix("#7a5232", 0.12)); B.box(wx - 0.42, 0.92, F - 0.2, wx + 0.42, 1.0, F + 0.15, mix("#bfae88", 0.05)); B.box(wx - 0.32, 1.0, F - 0.25, wx + 0.32, 1.55, F - 0.2, "#6a5236"); for (const k of [-0.16, 0, 0.16]) B.box(wx + k - 0.025, 1.0, F - 0.1, wx + k + 0.025, 1.55, F - 0.05, "#8a5a34"); B.box(wx - 0.32, 1.25, F - 0.1, wx + 0.32, 1.3, F - 0.05, "#8a5a34");
    for (const [dx, i] of [[-0.24, 0], [0.02, 1], [0.27, 2]]) { P.ball(wx + dx, 1.07, F + 0.07, 0.075, 0.075, 0.075, mix("#b8683a", 0.06)); for (let k = 0; k < 14; k++) P.box(wx + dx - 0.1 + hash(k, i) * 0.18, 1.14 + hash(k, i, 2) * 0.14, F + 0.0 + hash(k, i, 3) * 0.14, wx + dx - 0.07 + hash(k, i) * 0.18, 1.17 + hash(k, i, 2) * 0.14, F + 0.03 + hash(k, i, 3) * 0.14, k % 3 ? pick(LEAF, k, i) : BLOOM[(i * 2 + 1) % 6]); }
    // the roof: crooked poles, bundles of reeds, a crust of clay with grass growing on it
    for (let x = X0 + 0.1, i = 0; x < X1; x += 0.36, i++) B.box(x, H, F - D, x + 0.12, H + 0.12, F + 0.3 + hash(i, 4) * 0.16, (a, y, z) => mix("#7a5636", 0.12)(i, y, z >> 3));
    for (let x = B.r(X0 - 0.12); x < B.r(X1 + 0.12); x++) { const e = Math.floor(hash(x, 8) * 4); for (let z = B.r(F - D); z < B.r(F + 0.2) + e; z++) for (let y = 0; y < 2; y++) B.set(x, B.r(H + 0.12) + y + (hash(x, 3) > 0.7 && y === 1 ? 1 : 0), z, pick(["#c8b070", "#b89c5c", "#d4be84", "#a88e54"], x, 1, z >> 3)); }
    B.box(X0 - 0.05, H + 0.25, F - D, X1 + 0.05, H + 0.4, F + 0.08, (x, y, z) => mix("#c0a67c", 0.07)(x >> 2, y >> 1, z >> 2)); for (let i = 0; i < 60; i++) { const x = X0 + hash(i, 21) * (X1 - X0 - 0.1), z = F - 0.8 + hash(i, 22) * 0.8, h = 0.08 + hash(i, 23) * 0.12; B.box(x, H + 0.4, z, x + T, H + 0.4 + h, z + T, i % 6 === 0 ? "#e8574a" : pick(["#8cb65a", "#7aa44a"], i, 1)); }
    // the grapevine on its poles, over the door
    for (const x of [1.05, 3.05]) B.box(x - 0.05, 0, F + 1.1, x + 0.05, 2.05, F + 1.2, (a, y, z) => mix("#7a5232", 0.1)(a, y >> 2, z)); B.box(0.8, 2.05, F + 1.1, 3.3, 2.15, F + 1.2, mix("#7a5232", 0.08)); for (let i = 0; i < 6; i++) B.box(0.95 + i * 0.42, 2.15, F + 0.05, 1.02 + i * 0.42, 2.22, F + 1.4, mix("#8a6038", 0.08));
    for (let i = 0; i < 95; i++) { const x = 0.85 + hash(i, 31) * 2.4, z = F + 0.3 + hash(i, 32) * 1.1; P.ball(x, 2.28 + hash(i, 33) * 0.05, z, 0.13, 0.06, 0.13, (a, b, c) => pick(["#6aa84e", "#5c9844", "#7ab85c", "#8cc468"], a, b, c), 0.4); if (i % 9 === 0 && z > F + 0.7) for (let k = 0; k < 4; k++) P.ball(x, 2.08 - k * 0.05, z, 0.08 - k * 0.016, 0.035, 0.08 - k * 0.016, (a, b, c) => ((a + b + c) & 1 ? "#8fb050" : "#a4c464")); }
    for (let y = 0; y < 41; y++) { const a = y * 0.32; B.box(3.05 + Math.cos(a) * 0.09 - 0.03, y * T, F + 1.15 + Math.sin(a) * 0.09 - 0.03, 3.05 + Math.cos(a) * 0.09 + 0.03, y * T + T, F + 1.15 + Math.sin(a) * 0.09 + 0.03, y % 6 === 0 ? pick(LEAF, y, 1) : "#6a4a2c"); }
    // ── the ground: swept earth and flat stones before the house, a path from the gate, spring grass and flowers
    const yard = (x, z) => ((x - 1.7) / 3.7) ** 2 + ((z - 0.1) / 2.0) ** 2 < 1 + Math.sin(x * 3) * 0.04, road = (z) => -1.5 - Math.sin((z + 2) * 0.35) * 1.1, isRoad = (x, z) => (z < -0.4 && Math.abs(x - road(z)) < 0.5 + Math.sin(z * 2.7) * 0.05) || (Math.abs(z - 0.05) < 0.55 + Math.sin(x * 2.1) * 0.05 && x > -3.6 && x < 0);
    const TZ = -5.4, step = 1.7, high = (x, z) => { const q = z + Math.sin(x * 0.28) * 0.7; return q > TZ ? 0 : Math.min(7, 1 + Math.floor((TZ - q) / step)) * 7; };                 // the hills in terraces, 0.7 m each
    const GR = ["#7cab52", "#73a14a", "#86b65c", "#6b9944"], ST = ["#c2a878", "#b99e6e", "#c9b082", "#b09566"];
    for (let i = -110; i < 110; i++) for (let k = -175; k < 62; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, h = high(x, z), r = !h && (yard(x, z) || isRoad(x, z)) || (h && isRoad(x, z));
      const flag = yard(x, z) && !stones(i, k, 5, 6, 6).joint; A.set(i, h - 1, k, r ? (flag ? ["#bfae88", "#b3a27c", "#c8b894", "#aa9a76", "#bca982", "#c4b28c", "#b0a07c"][((stones(i, k, 5, 6, 6).id % 7) + 7) % 7] : pick(ST, i >> 1, 3, k >> 1)) : pick(GR, i >> 1, h, k >> 1));
      const f = high(x, z + V); if (h > f) for (let y = f; y < h; y++) A.set(i, y, k, y === h - 1 ? "#d8ccb0" : pick(["#c4b698", "#b6a888", "#d0c4a6", "#aa9c7e"], (i + (y >> 1) * 2) >> 2, y >> 1, k >> 2));
      if (!r && z > -14 && hash(i, 5, k) > 0.965) { const y = h * V; B.box(x - 0.02, y, z - 0.02, x + 0.03, y + 0.1, z + 0.03, "#6a9a44"); if (hash(i, 6, k) > 0.4) { const c = BLOOM[Math.floor(hash(i, 7, k) * 6)]; B.box(x - 0.05, y + 0.1, z - 0.05, x + 0.05, y + 0.15, z + 0.05, c); B.box(x - 0.02, y + 0.15, z - 0.02, x + 0.03, y + 0.2, z + 0.03, "#f8d84a"); } } }
    // the low wall of field stones with a gap for the gate
    for (let x = -7.5; x < 0.8; x += 0.3) { if (Math.abs(x - road(-3.6)) < 0.72) continue; for (let r = 0; r < 4; r++) B.ball(x + (r % 2) * 0.15, r * 0.15 + 0.07, -3.6 + (hash(r, Math.round(x * 9)) - 0.5) * 0.06, 0.17, 0.09, 0.16 - r * 0.012, mix(pick(TONES, Math.round(x * 9), r), 0.05)); }
    for (const s of [-1, 1]) B.box(road(-3.6) + s * 0.8 - 0.1, 0, -3.72, road(-3.6) + s * 0.8 + 0.1, 0.95, -3.52, (x, y, z) => stones(x, y, 7, 4, 4).c);
    // trees: almonds in blossom by the wall and up the hills, olives on the terraces, cypresses
    const put = (vox, size, x, z, ry = 0, y = high(x, z) * V) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE); m.position.set(x, y - 0.02, z); m.rotation.y = ry; scene.add(m); return m; };
    const AL = [almondVox(2), almondVox(6)], OL = [oliveVox(3), oliveVox(7)], CY = [cypressVox(1), cypressVox(3, 50)];
    for (const [x, z, i, s] of [[-4.5, -2.5, 0, 0.082], [-6.7, -0.9, 1, 0.085], [6.7, -1.0, 1, 0.085], [0.2, -6.4, 0, 0.07], [-7.6, -6.6, 1, 0.075], [5.2, -8.4, 0, 0.075], [-3.2, -10.2, 1, 0.07]]) put(AL[i], s, x, z, x * 1.7);
    for (const [x, z, i, s] of [[-4.8, -6.5, 0, 0.07], [-1.9, -8.2, 1, 0.07], [2.6, -8.2, 0, 0.07], [-6.2, -9.9, 1, 0.075], [1.2, -11.6, 1, 0.075], [7.4, -6.6, 0, 0.07], [-9.2, -8.4, 0, 0.075], [4.4, -11.9, 0, 0.075]]) put(OL[i], s, x, z, z);
    for (const [x, z, i, s] of [[-9.0, -5.0, 0, 0.08], [8.4, -4.4, 1, 0.08], [-0.4, -13.4, 0, 0.085], [-8.2, -13.2, 1, 0.09], [7.0, -13.3, 0, 0.09]]) put(CY[i], s, x, z, x);
    // things of the house: the well, jars, a basket of flowers, lilies
    const well = PROPS["garden-well"](THREE, {}).group; well.position.set(4.75, 0, 0.0); well.rotation.y = -0.35; well.scale.setScalar(0.95); scene.add(well);
    put(jarVox(), 0.034, 2.95, F + 0.42); put(jarVox(), 0.026, 3.35, F + 0.48, 0.7); { const g = PROPS["lily-pot"](THREE, {}).group; g.position.set(1.1, 0, F + 0.45); g.scale.setScalar(0.85); scene.add(g); }
    // baby linens on a line, for the child who is coming; each one sways on its own
    const LV = 0.026, line = new THREE.Group(), post = new Vox(), hung = []; for (const s of [-1, 1]) post.box(s * 31 - 1, 0, -1, s * 31, 41, 0, (x, y, z) => pick(["#7a5232", "#6e4a2c", "#86603c"], x, y >> 2, z)); for (let x = -30; x < 31; x++) post.set(x, 38 + sag(x), 0, "#cbb27c"); line.add(post.mesh(THREE, LV));
    for (const [x, w, h, k] of HUNG) { const v = new Vox(); cloth(v, x, w, h, k, sag(x + w / 2)); const m = v.mesh(THREE, LV), g = new THREE.Group(), top = 38.5 + sag(x + w / 2); m.position.y = -top * LV; g.position.y = top * LV; g.add(m); line.add(g); hung.push(g); }
    line.position.set(-2.75, 0, -1.75); line.rotation.y = 0.22; scene.add(line);
    // the hills beyond, and clouds
    far.box(-44, -0.5, -46, 44, -0.1, 14, (x, y, z) => pick(GR, x >> 1, 2, z >> 1)); for (const [hx, hz, hw, hh, c] of [[-21, -30, 16, 9.5, "#a8c48a"], [19, -31, 17, 10.4, "#a0be86"], [0, -38, 22, 12.5, "#b6ce9c"]]) { far.ball(hx, 0, hz, hw, hh, 8, (x, y, z) => (((y % 4) + 4) % 4 === 0 ? mix("#c8c4a0", 0.04)(x >> 1, y, z >> 1) : mix(c, 0.045)(x >> 2, y >> 1, z >> 2))); for (let i = 0; i < 20; i++) { const a = hash(i, hw, 3) * 6.28, q = 0.2 + hash(i, 4, 5) * 0.55, y = hh * Math.sqrt(1 - q * q); far.ball(hx + Math.cos(a) * hw * q, y + 0.5, hz + Math.sin(a) * 8 * q, 0.8, 0.9, 0.8, (a2, b, c2) => pick(i % 4 === 0 ? ["#f0c8d2", "#f6dae0", "#e8b4c2"] : ["#6a8a58", "#5f8050", "#789a64"], a2, b, c2)); } }
    const sky = fineLayer(0.4); for (const [x, y, z, s] of [[-9, 14.5, -34, 1.2], [8, 16, -35, 1.3], [22, 13, -30, 1.1], [-23, 13, -30, 1]]) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) sky.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, "#ffffff");
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; scene.add(aside(A.mesh(THREE)), B.mesh(THREE), aside(P.mesh(THREE), 2), land, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
    // petals that drift down
    const petals = Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.008, 0.03), new THREE.MeshLambertMaterial({ color: ["#fbe6ea", "#ffffff", "#f6ccd6"][i % 3] })); m.position.set(-6.4 + i * 0.2, 1 + i * 0.03, -2.5); scene.add(m); return { m, x: -6.4 + hash(i, 41) * 4.6, z: -2.9 + hash(i, 42) * 2.4, p: hash(i, 43), s: 0.05 + hash(i, 44) * 0.03 }; });
    scene.add(new THREE.HemisphereLight("#f6f8ff", "#b8a878", 0.74)); const fill = new THREE.PointLight("#fff0d8", 0.28, 12, 1.2); fill.position.set(0, 2.4, 4.6); scene.add(fill); sun(THREE, scene, "#fff0cc", 0.6, [-3.4, 9.5, 6], [0.2, 0, -1.2], 9);
    return {
      marks: { path: at(-2.7, 0.1, 1.45), mary: at(-0.68, 0.15, 0.85), elizabeth: at(0.68, 0.15, -0.8), "mary-hug": at(-0.52, 0.15, 0.95), "elizabeth-hug": at(0.52, 0.15, -0.95), porch: at(2.15, -0.95, -0.6), "by-door": at(1.95, -1.65, 0) },
      shots: { wide: { pos: [0.2, 1.75, 5.7], look: [-0.1, 1.2, -1.2] }, card: { pos: [0.2, 1.7, 5.2], look: [0.1, 1.6, -1.2] }, near: { pos: [0.25, 1.25, 4.1], look: [0.3, 0.82, 0.0] } },
      solids: [[(X0 + X1) / 2, F - D / 2, X1 - X0, D, H], [4.75, 0, 0.9, 0.9, 1.2], [-2.75, -1.75, 1.9, 0.2, 1.1]], solidNames: ["Elizabeth's house", "the well", "the clothes line"],
      tick(t, idle) { hung.forEach((g, i) => { g.rotation.x = Math.sin(idle * 1.5 + i * 0.9) * 0.1 + 0.05; }); lampF.scale.y = 1 + Math.sin(idle * 11) * 0.15; for (const q of petals) { const k = (q.p + idle * q.s) % 1; q.m.position.set(q.x + Math.sin(idle * 0.8 + q.p * 20) * 0.18 + k * 0.7, 1.9 * (1 - k) + 0.03, q.z + Math.cos(idle * 0.7 + q.p * 9) * 0.12); q.m.rotation.set(idle * 1.3 + q.p * 6, q.p * 5, idle + q.p * 3); q.m.scale.setScalar(Math.min(1, k * 8, (1 - k) * 8) || 0.01); } },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
