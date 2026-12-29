// The Friends and Martyrs party (saints-3d/party, Dec 2026): the first party of the Saints, for the twelve lessons of "Friends of Jesus" and "Brave Martyrs".
// Loaded last: after heaven-home (its garden on a hill), believe, risen, saints, brave-martyrs, party.js and party-live.js (the little organ).
//   SETS["saints-party"]  heaven-saints dressed for a feast. Jesus and the Virgin Mary stand on the first step. On the step behind them, on twelve little white pillars,
//                         is one thing from every lesson (THINGS below, in the lessons' order). A feast table, a small organ for Cecilia, a drum for Andrew.
//                         2 stars: King David with his harp, friends, angels, a lion lying beside a lamb (Isaiah 11), doves and small animals.
//                         3 stars: twelve crowns of roses and lilies come down over the twelve saints (Revelation 2:10, "the crown of life"), and all the animals walk by, the
//                         lion and the lamb first, and Saint George's dragon last of all.
//                         Marks: see MARKS. Shots: host, wide, music, table, things, end.
//   More words for `party:` here:  `tune: organ | harp` on a cast entry: stands at that instrument.  `saint: true`: gets a crown at 3 stars.
//   PROPS["gentle-lion"]: a lion with a .vox for the Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, mix, pick, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const at = (x, z, face = 0, y = 0) => ({ pos: [x, y, z], face });
  const C = [0, 3.2], RING = 1.72;
  const MARKS = {
    host: at(0, 3.15, 0.03),
    organ: at(-4.5, 1.75, 0.5), drum: at(-3.2, 1.35, 0.3), tambourine: at(-4.75, 3.55, 0.75), harp: at(-5.75, 2.75, 0.7),
    "table-1": at(4.1, 1.5, -0.2), "table-2": at(5.25, 1.45, -0.35), "table-3": at(3.0, 1.35, 0), "lane-t": at(2.86, 2.6, 0.5), "lane-f": at(2.86, 4.6, 0.1), "by-lion": at(4.55, 3.95, -0.4),
    "step-l1": at(-1.95, -1.1, 0.12, 0.55), "step-l2": at(-3.15, -1.1, 0.2, 0.55), "step-r1": at(2.05, -1.1, -0.12, 0.55), "step-r2": at(3.25, -1.1, -0.2, 0.55),
  };
  for (let i = 0; i < 6; i++) {   // open in front, so nobody stands before Martha
    const a = ([-12, 26, 66, 114, 154, 192][i] * Math.PI) / 180; MARKS[`ring-${i + 1}`] = at(C[0] + Math.cos(a) * RING, C[1] - Math.sin(a) * RING, [-0.35, -0.25, -0.1, 0.1, 0.25, 0.35][i]); }
  // one thing from every lesson, in order: [prop, its largest side in meters, turn]
  const THINGS = [["john-scroll", 0.42, 0.3], ["andrew-cross", 0.62, 0.2], ["thomas-church", 0.62, 0.35], ["pilgrim-stone", 0.55, 0.15], ["bread-basket", 0.46, 0], ["red-egg", 0.34, 0],
    ["gold-bag", 0.42, 0], ["george-dragon", 0.62, -0.5], ["light-candle", 0.46, 0], ["icon-lamp", 0.5, -0.1], ["flower-crown", 0.44, 0], ["wheat-sheaf", 0.6, -0.2]];

  // a lion, big and gentle: golden coat, a thick brown mane, a cream chin, a tuft on the tail. Each leg and the tail move
  const LION = { u: 0.036, hip: 10, legs: [[-4, 7], [4, 7], [-4, -9], [4, -9]], tail: [0, 16, -12] };
  const lionVox = (part = "all") => {
    const v = new Vox(), F = (x, y, z) => pick(["#e2ac52", "#d9a249", "#e8b45c"], x >> 1, y >> 1, z >> 1), pale = (x, y, z) => pick(["#f6e2b4", "#f0d9a6"], x, y, z), M = (x, y, z) => pick(["#8e4f22", "#7e441c", "#9c5a2a", "#a86430"], x, y >> 1, z);
    const leg = (X, Z) => { v.box(X - 2, 1, Z - 1, X + 1, 10, Z + 2, F); v.box(X - 2, 0, Z - 1, X + 1, 1, Z + 3, pale); };
    const tail = (X, Y, Z) => { for (let i = 0; i < 13; i++) { const y = Math.round(Y - i * 0.9 + Math.max(0, i - 7) * 0.7), z = Math.round(Z - i * 0.75); v.box(X, y, z, X + 1, y + 1, z, i > 10 ? M : F); } const y = Math.round(Y - 12 * 0.9 + 3.5), z = Math.round(Z - 9.5); v.box(X - 1, y - 2, z - 2, X + 2, y + 1, z + 1, M); };
    if (part === "leg") { leg(0, 0); return v; } if (part === "tail") { tail(0, 0, 0); return v; }
    if (part === "all") { for (const [x, z] of LION.legs) leg(x, z); tail(...LION.tail); }
    for (let z = -13; z <= 10; z++) for (let x = -7; x <= 7; x++) for (let y = 8; y <= 21; y++) if (Math.hypot(x / 6.4, (y - 14.4) / 6.2) <= 1 && Math.abs(z + 1.5) < 12.4 - Math.hypot(x, y - 14) * 0.24) v.set(x, y, z, y < 10 ? pale(x, y, z) : F(x, y, z));
    for (let x = -11; x <= 11; x++) for (let y = 9; y <= 33; y++) for (let z = 7; z <= 14; z++) { const r = Math.hypot(x / 10.6, (y - 21) / 11.4) + Math.abs(z - 10) * 0.05 + (mod(x * 3 + y * 5, 7) === 0 ? 0.07 : 0); if (r <= 1) v.set(x, y, z, M(x, y, z)); }   // the mane
    v.box(-6, 15, 12, 6, 26, 18, F); v.box(-5, 27, 12, 5, 27, 17, F); v.box(-3, 15, 19, 3, 19, 21, pale); v.box(-2, 20, 19, 2, 21, 21, F); v.box(-1, 19, 22, 1, 20, 22, "#5a2f24");
    v.box(-2, 16, 22, 2, 16, 22, "#a8604a"); v.set(-3, 17, 22, "#a8604a"); v.set(3, 17, 22, "#a8604a");                                                                                       // a smile
    for (const s of [-1, 1]) { v.box(s > 0 ? 3 : -4, 21, 19, s > 0 ? 4 : -3, 23, 19, "#2a1a10"); v.set(s > 0 ? 4 : -3, 23, 19, "#ffffff"); v.box(s > 0 ? 5 : -7, 26, 13, s > 0 ? 7 : -5, 30, 14, F); v.box(s * 6, 27, 15, s * 6, 29, 15, "#e8b8a0"); }
    return v;
  };
  PROPS["gentle-lion"] = Object.assign((THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(lionVox().mesh(THREE, spec?.size ?? LION.u)); return { group }; }, { vox: lionVox });
  // the lion at rest: paws in front, his legs folded under him, no tail in the air
  const lionRestVox = () => { const v = new Vox(); for (const [x, y, z, c] of lionVox("body").m.values()) v.set(x, y - 7, z, c); const g = (x, y, z) => pick(["#e2ac52", "#d9a249"], x >> 1, y, z >> 1); for (const s of [-1, 1]) { v.box(s > 0 ? 3 : -6, 0, 8, s > 0 ? 6 : -3, 3, 24, g); v.box(s > 0 ? 3 : -6, 0, 23, s > 0 ? 6 : -3, 2, 26, "#f6e2b4"); v.box(s > 0 ? 6 : -8, 0, -11, s > 0 ? 8 : -6, 6, -2, g); } return v; };

  SETS["saints-party"] = function (THREE, scene, opts = {}) {
    const base = SETS["heaven-saints"](THREE, scene, { ...opts, lawn: true }), still = !!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches, stars = opts.stars ?? 3, here = (n) => !opts.cast || !!opts.cast[n];
    const solids = [...(base.solids || []), [0, -1.15, 9.4, 1.2, 0.45], [0, -2.6, 9.8, 1.4, 1.1]], names = [...(base.solidNames || (base.solids || []).map(() => "the garden")), "the first step", "the second step"];
    const D = root.LessonCore.party.dress(THREE, scene, opts, base, { marks: MARKS, still, solids, names }), { lib } = D;
    const skin = (vox, U, o) => { const L = fineLayer(U); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); return L.mesh(THREE, o); }, box = new THREE.Box3(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();

    // the size of a mesh, also of one block drawn many times (three.js measures only the first)
    const one = new THREE.Box3(), IM = new THREE.Matrix4(), grow = (m) => { m.geometry.computeBoundingBox(); for (let i = 0; i < (m.isInstancedMesh ? m.count : 1); i++) { one.copy(m.geometry.boundingBox); if (m.isInstancedMesh) { m.getMatrixAt(i, IM); one.applyMatrix4(IM); } box.union(one.applyMatrix4(m.matrixWorld)); } };
    // ── twelve little pillars on the second step, with one thing from every lesson
    { const L = fineLayer(0.02), W = mix("#f4ecd8", 0.04), place = (i) => (i < 6 ? -4.35 + i * 0.66 : 1.05 + (i - 6) * 0.66);
      THINGS.forEach(([kit, size, ry], i) => {
        const x = place(i), z = -2.02, h = 0.44 + (i % 2) * 0.12; L.box(x - 0.2, 1.2, z - 0.2, x + 0.2, 1.26, z + 0.2, W); L.box(x - 0.13, 1.26, z - 0.13, x + 0.13, 1.2 + h - 0.06, z + 0.13, (a, b) => (mod(a, 4) === 0 ? "#d8cba8" : "#f4ecd8")); L.box(x - 0.2, 1.2 + h - 0.06, z - 0.2, x + 0.2, 1.2 + h - 0.02, z + 0.2, W); L.box(x - 0.2, 1.2 + h - 0.02, z - 0.2, x + 0.2, 1.2 + h, z + 0.2, "#e2b444");
        const o = PROPS[kit]?.(THREE, {})?.group; if (!o) return; o.rotation.y = ry; o.updateMatrixWorld(true); box.makeEmpty(); o.traverse((m) => { if (m.isMesh && m.material.visible !== false && !m.material.isShaderMaterial) grow(m); }); if (box.isEmpty()) return; const s = box.getSize(V1), k = size / Math.max(s.x, s.y, s.z); box.getCenter(V2);
        const g = new THREE.Group(); g.add(o); o.position.set(-V2.x, -box.min.y, -V2.z); g.scale.setScalar(k); g.position.set(x, 1.2 + h, z); g.name = `the ${kit}`; scene.add(g); });
      scene.add(L.mesh(THREE)); }

    // ── the feast table, with food from the lessons and from many lands
    { const TX = 4.6, TZ = 2.55, H = D.cloth(TX, TZ, 2.3, 0.86, 0.58); names.push("the feast table"); const dish = (slug, size, x, z, ry = 0) => lib(slug, size, TX + x, H, TZ + z, ry);
      dish("supper-braided-bread", 0.018, -0.82, 0.12, 0.2); dish("lesson-loaves-fish", 0.012, -0.28, -0.14, 0.1); dish("supper-fruit-bowl", 0.02, 0.24, 0.12); dish("lesson-soul-cakes", 0.012, 0.78, 0.16, -0.2); dish("supper-berry-pie", 0.0165, 0.78, -0.2, 0.3);
      dish("lesson-milk-jug", 0.0115, -0.95, -0.24, 0.5); dish("lesson-flower-vase", 0.0125, 0.24, -0.26); for (const [x, z] of [[-0.5, 0.28], [0.0, 0.32], [0.5, 0.3], [1.02, 0.0]]) dish("dish-citrus-spritzer", 0.0095, x, z, x); }
    // ── flower swags along the hedge, the little organ, the drum
    if (PROPS["flower-swag"]?.vox) for (const [x, y] of [[-3.0, 2.86], [0, 3.02], [3.0, 2.86]]) { const m = skin(PROPS["flower-swag"].vox(), 0.04); m.position.set(x, y, -3.42); scene.add(m); }
    const front = (m, d) => [m.pos[0] + Math.sin(m.face) * d, 0, m.pos[2] + Math.cos(m.face) * d];
    if (here("cecilia")) { const o = PROPS["portative-organ"](THREE).group; o.position.set(...front(MARKS.organ, 0.57)); o.rotation.y = MARKS.organ.face; scene.add(o); }
    if (here("andrew")) { const d = PROPS["hand-drum"](THREE).group; d.position.set(...front(MARKS.drum, 0.53)); scene.add(d); }

    // ── two stars: the lion lies down beside the lamb; small animals go by
    let lion = null, lamb = null; const LX = 5.62, LZ = 4.62;
    if (stars > 1) { lion = skin(lionRestVox(), LION.u); lion.position.set(LX, 0, LZ); lion.rotation.y = -0.62; scene.add(lion); solids.push([LX, LZ, 1.0, 1.0, 0.95]); names.push("the lion");
      lamb = root.LessonCore.animal?.(THREE, "sheep-a", { size: 0.62 }); if (lamb) { lamb.group.position.set(4.68, 0, 5.12); lamb.group.rotation.y = 0.35; scene.add(lamb.group); solids.push([4.68, 5.12, 0.4, 0.5, 0.5]); names.push("the lamb"); } }
    const ROUND = 103, walkers = stars > 1 && critters?.(THREE, scene, [{ is: "rabbit-a", from: [-7.4, 0, 5.9], to: [7.4, 0, 5.9], first: 9, every: 2 * ROUND, across: true }, { is: "cat-fluffy-white", from: [7.4, 0, 5.9], to: [-7.4, 0, 5.9], first: ROUND + 8, every: 2 * ROUND, speed: 0.75, across: true }, { is: "bird-b", from: [-14, 4.4, -3], to: [14, 5, -3.4], first: 6, every: ROUND, across: true }]);

    // ── three stars: the crowns, the walk of all the animals, white doves over the garden
    const CROWNS = 92, COME = 118, SPEED = 0.56, crowned = [], parade = [], flock = [];
    if (stars > 2 && !still) {
      const vox = PROPS["flower-crown"]?.vox; if (vox) { const m = skin(vox(), 0.0165, { cast: false, mat: { emissive: new THREE.Color("#3a2c18") } }), crowns = D.many(m, 12); m.geometry.computeBoundingBox(); crowned.mesh = crowns; }
      const beast = (is, size) => root.LessonCore.animal?.(THREE, is, { size });
      { const g = new THREE.Group(), body = skin(lionVox("body"), LION.u), hang = (part, x, y, z) => { const p = new THREE.Group(), q = skin(lionVox(part), LION.u); if (part === "leg") q.position.y = -y * LION.u; p.add(q); p.position.set(x * LION.u, y * LION.u, z * LION.u); return p; }, legs = LION.legs.map(([x, z]) => hang("leg", x, LION.hip, z)), T = hang("tail", ...LION.tail); g.add(body, ...legs); body.add(T);
        parade.push({ g, gap: 0, z: 6.0, walk: (ph) => { const w = Math.sin(ph) * 0.42; legs.forEach((p, i) => { p.rotation.x = i === 0 || i === 3 ? w : -w; }); body.position.y = Math.abs(w) * 0.02; T.rotation.x = 0.15 + Math.sin(ph * 0.5) * 0.15; T.rotation.z = Math.sin(ph * 0.5 + 1) * 0.3; } }); }
      let gap = 1.35; for (const [is, size, room, z] of [["sheep-a", 0.8, 1.05, 6.05], ["sheep-b", 0.8, 1.2, 5.95], ["goat-c", 1, 1.2, 6.05], ["rabbit-a", 1, 0.8, 5.9], ["cow-b", 0.8, 1.4, 6.1], ["duck-c", 1, 0.62, 5.95], ["duck-b", 1, 0.5, 6.05], ["duck-b", 1, 0.95, 5.95], ["dog-c", 1, 1.1, 6.0], ["cat-kitten-gray", 1, 1.0, 6.05], ["pig-a", 1, 1.15, 6.0], ["chicken-b", 1, 1.0, 5.95]]) { const a = beast(is, size); if (a) parade.push({ g: a.group, a, gap, z, hop: /rabbit/.test(is), two: /duck|chicken/.test(is), walk: a.walk }); gap += room; }
      if (PROPS["george-dragon"]?.vox) { const g = new THREE.Group(); g.add(skin(PROPS["george-dragon"].vox(), 0.034)); parade.push({ g, gap: gap + 0.55, z: 6.05, two: true }); }
      for (let i = 0; i < 9; i++) { const a = beast("bird-c", 1.35); if (a) { a.group.traverse((o) => { if (o.isMesh && o.material?.color) { o.material = o.material.clone(); o.material.emissive = new THREE.Color("#8a8a90"); } }); if (a.parts?.legs) a.parts.legs.visible = false; flock.push(a); parade.push({ bird: i, a, g: a.group }); } }
      for (const p of parade) { p.g.userData.ignoreBounds = true; p.g.visible = false; scene.add(p.g); }
    }
    const who = {}, height = (a) => { if (a.tall) return a.tall; box.makeEmpty(); a.group.updateMatrixWorld(true); a.group.traverse((o) => { if (o.isMesh && !o.material.transparent && !o.material.isShaderMaterial) grow(o); }); return (a.tall = Math.min(1.6, Math.max(0.9, box.max.y - a.group.position.y))); };
    const surprise = (idle) => {
      if (crowned.mesh) { const x = D.since(CROWNS), on = x >= 0 && x < 92, list = Object.values(who).filter((a) => a.spec.saint); crowned.mesh.visible = on; if (on) { for (let i = 0; i < 12; i++) { const a = list[i], u = x - i * 0.7; if (!a || u < 0) { crowned.mesh.place(i, 0, -9, 0, 0, 0); continue; } const down = 1 - (1 - clamp(u / 12)) ** 3, up = smooth((x - 82) / 8); crowned.mesh.place(i, a.group.position.x, a.group.position.y + height(a) + 0.1 + (1 - down) * 5 + up * 3 + Math.sin(idle * 1.6 + i) * 0.025, a.group.position.z, idle * 0.5 + i, smooth(u / 2) * (1 - up) * 0.95); } crowned.mesh.instanceMatrix.needsUpdate = true; } }
      if (!parade.length) return; const x = D.since(COME); for (const p of parade) {
        if (p.bird != null) { const u = (x - 4 - p.bird * 0.55) / 52; p.g.visible = u > 0 && u < 1; if (!p.g.visible) continue; const A = -Math.PI * 0.9 + u * Math.PI * 6, out = 5.4 + 11 * (smooth((0.14 - u) / 0.14) + smooth((u - 0.86) / 0.14)), spot = (q) => [Math.cos(q) * out, 3.9 + Math.sin(q * 2 + p.bird) * 0.22 + (p.bird % 3) * 0.28, 0.4 + Math.sin(q) * out * 0.4], [X, Y, Z] = spot(A), [X2, , Z2] = spot(A + 0.05); p.g.position.set(X, Y, Z); p.g.rotation.set(0, Math.atan2(X2 - X, Z2 - Z), 0.18); const f = Math.sin(idle * 13 + p.bird * 1.7) * 0.7; for (const [k, d] of [["wingL", -1], ["wingR", 1]]) if (p.a.parts[k]) { p.a.parts[k].rotation.z = d * (Math.PI / 2 + f); p.a.parts[k].scale.set(1, 1.7, 1); } continue; }
        const X = -8.6 + (x * SPEED - p.gap); p.g.visible = x >= 0 && X > -8.6 && X < 9; if (!p.g.visible) continue; const hop = p.hop ? mod(x * SPEED / 0.42, 1) : 0; p.g.position.set(X, p.hop ? Math.sin(hop * Math.PI) * 0.13 : p.two ? Math.abs(Math.sin(x * Math.PI)) * 0.02 : 0, p.z); p.g.rotation.set(0, Math.PI / 2, p.two ? Math.sin(x * Math.PI) * 0.06 : 0); if (!p.hop) p.walk?.(x * Math.PI); if (p.a?.parts?.tail) p.a.parts.tail.rotation.x = -0.15 + Math.sin(idle * 4 + p.gap) * 0.2; } };

    const direct = (name, s, tl, t, a) => {
      const c = a.spec; D.direct(name, s, tl, t, a); who[name] = a; const b = D.beat();
      if (c.tune) { s.walk = null; s.pose = c.tune === "organ" ? "hold-low" : "stand"; s.head = [0.05, Math.sin(b * Math.PI / 8) * 0.14]; s.roll = Math.sin(b * Math.PI / 2) * 0.03; }
    };
    let rounds = 0, last = 0;
    const host = { pos: [0.1, 2.75, 9.6], look: [0, 1.2, 1.9] }, wide = { pos: [0.1, 3.7, 13.6], look: [0, 1.55, 1.0] };
    const shots = { host, wide, music: { pos: [-1.5, 2.9, 11.4], look: [-3.0, 1.05, 1.9] }, things: { pos: [0.05, 3.0, 9.6], look: [0, 1.55, -0.9] }, table: { pos: [2.1, 2.9, 11.6], look: [3.1, 1.05, 1.9] }, end: stars > 2 ? { pos: [0.05, 3.7, 14.0], look: [0, 1.75, 1.4] } : host };
    return { ...base, still, solids, solidNames: names, marks: { ...base.marks, ...MARKS }, shots: { ...base.shots, ...(still ? Object.fromEntries(Object.keys(shots).map((k) => [k, wide])) : shots) }, direct,
      tick(t, idle, ...r) {
        base.tick?.(t, idle, ...r); D.frame(idle); const b = D.beat(); if (b < last - 100) rounds++; last = b; if (walkers) walkers((rounds + b / 192) * ROUND); surprise(idle);
        if (lamb) { if (lamb.parts?.head) lamb.parts.head.rotation.x = 0.1 + Math.sin(b * Math.PI / 2) * 0.12; lamb.body.position.y = Math.abs(Math.sin(b * Math.PI / 2)) * 0.012; if (lamb.parts?.tail) lamb.parts.tail.rotation.x = Math.sin(idle * 5) * 0.2; }
        if (lion) lion.scale.y = 1 + Math.sin(idle * 1.5) * 0.012;
      } };
  };
})(typeof window !== "undefined" ? window : globalThis);
