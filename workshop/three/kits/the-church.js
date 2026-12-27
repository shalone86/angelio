// "What Is the Church?" (believe-3d lesson 12, Dec 2026). Loaded after places-bible, places-world, town and risen.
//   SETS["church-green"]     a sunny green where two churches stand side by side: his Byzantine church (prop open-church on mark
//                            east) and a Latin parish church the same size (prop latin-parish on mark latin). Two paths meet
//                            in the middle. Marks: a1..a6 (back row, on a low step), b1..b5 (middle), c1..c4 (children in front),
//                            latin-priest, east-priest. Shots: wide, sky (room for a card above), people.
//                            Option `table: true`: a long table of food between the churches. Marks then: s1..s4 (behind it,
//                            serving), give, old (bread goes from one to the other), tell-1..tell-3 (talking together),
//                            help-1, help-2. Held: loaf. Shots: table, share (room for a card).
//   SETS["keys-hill"]        green ground at the foot of a tall cliff, a spring and a stream, a snowy mountain far off (the place
//                            where Jesus promised Peter the keys, Matthew 16). Marks: jesus, peter, p1..p11 (the apostles in two
//                            rows behind). Held: keys. Shots: wide, keys, gift (room for a card).
//   SETS["rome-square"]      Saint Peter's Square in Rome by day: the basilica with its dome, the curved columns, the obelisk,
//                            two fountains. Marks: pope, w1..w3, e1..e3 (bishops beside him), Shots: wide, pope.
//   SETS["one-faith-latin"], SETS["one-faith-east"]  Mass (mass-today) and the Divine Liturgy (byzantine-church), the servers in view.
//   PROPS["two-churches"]    both churches side by side, for the thumbnail.
//   PROPS["latin-parish"], PROPS["peters-keys"], PROPS["rome-basilica"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, { cast, recv, rx, ry, rz, ...mo } = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  /** Something a set offers to a hand (see risen.js): it waits under the ground, or at `rest`, till a cue `holds:` picks it up. */
  const heldThing = (THREE, scene, make, rest = null) => {
    const g = new THREE.Group(); make(g); scene.add(g); g.updateMatrixWorld(true);
    const B = new THREE.Box3(), m4 = new THREE.Matrix4(), one = new THREE.Box3();
    g.traverse((o) => { if (!o.isInstancedMesh) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); B.union(one.copy(o.geometry.boundingBox).applyMatrix4(m4).applyMatrix4(o.matrixWorld)); } });
    const mid = B.getCenter(new THREE.Vector3()); g.userData.box = B.getSize(new THREE.Vector3()); g.children.forEach((c) => c.position.sub(mid));
    if (rest) g.userData.rest = rest;
    g.position.set(...(rest || [0, -9, 0])); return g;
  };
  const restAll = (held) => Object.values(held).forEach((g) => { g.position.set(...(g.userData.rest || [0, -9, 0])); g.quaternion.identity(); });
  const sunlight = (THREE, scene, { at = [-1.8, 10, 4.5], span = 9, sky = "#f0f8ff", ground = "#8a9a6a", hemi = 0.72, sun = 0.6 } = {}) => {
    scene.add(new THREE.HemisphereLight(sky, ground, hemi));
    const s = new THREE.DirectionalLight("#fff2d8", sun); s.position.set(...at); s.target.position.set(0, 0, -1.5); scene.add(s.target); s.castShadow = true;
    Object.assign(s.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 26 }); scene.add(s);
  };
  const clouds = (THREE, scene, list, z = -20) => {
    const m = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), all = [];
    for (const [x, y, k] of list) { const g = new THREE.Group(); for (const [dx, dy, dz, w] of [[0, 0, 0, 2.6], [0.4, 0.42, -0.13, 1.5], [-0.8, 0.28, 0.11, 1.0], [1.1, 0.2, 0.17, 0.9]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, 0.4), m); q.position.set(dx, dy, dz); g.add(q); } g.scale.setScalar(k); g.position.set(x, y, z - k); scene.add(g); all.push([g, x]); }
    return (idle) => all.forEach(([g, x], i) => { g.position.x = x + Math.sin(idle * 0.03 + i * 2) * 0.9; });
  };

  // ───────── the Latin parish church: as wide, deep and tall as his Byzantine one, in the same stone and navy trim ─────────
  const STONE = (x, y, z) => (hash(x >> 1, y, z >> 1) < 0.5 ? "#b2b2b2" : "#c2c1c7"), TRIM = "#222e53", GLASS = "#c7d7ff", GOLD = "#f0c85a", SLATE = ["#2f6b62", "#28584f"], DEEP = "#362f42";
  // x 0..35 across, y up, z 0 at the back … 21 at the front
  const parishVox = () => {
    const v = new Vox(), C = 20;                                        // the middle of the nave; the bell tower stands on the left
    const L = 11, R = 29, EAVE = 17, F = 18;                             // nave walls; where the roof starts; the nave's front
    for (let x = L; x <= R; x++) for (let z = 1; z <= F; z++) for (let y = 0; y <= EAVE + 12; y++) {
      const top = EAVE + Math.round((9 - Math.abs(x - C)) * 1.25), edge = x === L || x === R || z === 1 || z === F;
      if (y > top || (!edge && y < top - 1)) continue;
      if (y === 0 || (y === 10 && y <= EAVE)) v.set(x, y, z, TRIM); else v.set(x, y, z, STONE(x, y, z));
    }
    for (let x = L - 1; x <= R + 1; x++) for (let z = 0; z <= F + 1; z++) {   // the steep green roof, one block proud all round
      const top = EAVE + Math.round((9 - Math.abs(x - C)) * 1.25); const front = z === F + 1 || z === 0;
      v.set(x, top + 1, z, front ? TRIM : SLATE[(top + z) & 1]); if (Math.abs(x - C) < 9) v.set(x, top, z, front ? TRIM : SLATE[(top + z + 1) & 1]);
    }
    // the front: a round-topped gold door in a stone frame, tall windows with round tops, the rose window
    const f = F;
    for (let x = C - 5; x <= C + 5; x++) for (let y = 0; y <= 13; y++) { const d = y > 8 ? Math.hypot(x - C, y - 8) : Math.abs(x - C); if (d <= 5.3 && d > 4.2) v.set(x, y, f + 1, TRIM); else if (d <= 4.2 && y > 0) v.set(x, y, f, y > 8 ? (d < 3.2 ? GLASS : DEEP) : (x - C) % 4 === 0 || y === 8 ? "#d2a53c" : GOLD); }
    v.set(C - 1, 4, f + 1, TRIM); v.set(C + 1, 4, f + 1, TRIM);
    for (let x = C - 5; x <= C + 5; x++) { v.set(x, 0, f + 1, "#c9c6c0"); v.set(x, 0, f + 2, "#d8d5ce"); }
    const PETAL = ["#d84a5a", "#4a7ad8", "#e8b83a", "#3f9a6a"];
    for (let x = C - 5; x <= C + 5; x++) for (let y = 14; y <= 24; y++) { const d = Math.hypot(x - C, y - 19), a = Math.atan2(y - 19, x - C); if (d > 5.4) continue; v.set(x, y, d > 4.3 ? f + 1 : f, d > 4.3 ? TRIM : d < 1.2 ? "#fff0b0" : Math.abs(Math.sin(a * 4)) < 0.38 && d > 1.8 ? DEEP : PETAL[((Math.floor((a + Math.PI) / (Math.PI / 4)) % 4) + 4) % 4]); }
    const arch = (cx, y0, h, z, w = 1) => { for (let x = cx - w; x <= cx + w; x++) for (let y = y0; y <= y0 + h; y++) if (y < y0 + h || Math.abs(x - cx) < w) v.set(x, y, z, GLASS); v.set(cx, y0 + h + 1, z, TRIM); };
    arch(13, 4, 7, f); arch(27, 4, 7, f);
    for (const z of [5, 9, 13]) for (const x of [L, R]) for (let dz = 0; dz <= 1; dz++) for (let y = 4; y <= 12; y++) v.set(x, y, z + dz, GLASS);   // the side windows
    // the bell tower: four storeys, open arches for the bell, a pointed spire with a gold cross
    const T0 = 1, T1 = 10, Z0 = 11, Z1 = 20, H = 27, tc = 5.5, zc = 15.5;
    for (let y = 0; y <= H; y++) for (let x = T0; x <= T1; x++) for (let z = Z0; z <= Z1; z++) {
      const e = x === T0 || x === T1 || z === Z0 || z === Z1; if (!e && y !== 19 && y !== H) continue;
      const band = y === 0 || y === 10 || y === 18 || y === H, u = z === Z1 || z === Z0 ? Math.abs(x - tc) : Math.abs(z - zc);
      if (y >= 20 && y <= 25 && u <= (y === 25 ? 0.6 : 1.6)) continue;   // the open arches
      v.set(x, y, z, band ? TRIM : STONE(x, y, z));
    }
    for (let x = T0 - 1; x <= T1 + 1; x++) for (let z = Z0 - 1; z <= Z1 + 1; z++) if (x < T0 || x > T1 || z < Z0 || z > Z1) v.set(x, H, z, TRIM);
    for (const [x, y] of [[5, 22], [6, 22]]) for (const z of [15, 16]) for (let k = 0; k < 3; k++) v.set(x, y + k, z, GOLD); for (let x = 4; x <= 7; x++) for (let z = 14; z <= 17; z++) v.set(x, 21, z, "#d2a53c");   // the bell
    for (let k = 0; k <= 2; k++) for (let x = 5; x <= 6; x++) for (let y = 4 + k; y <= 7; y++) v.set(x, y, Z1, GLASS); for (let x = 5; x <= 6; x++) for (let y = 13; y <= 16; y++) { v.set(x, y, Z1, GLASS); }
    for (const z of [15, 16]) for (let y = 13; y <= 16; y++) v.set(T0, y, z, GLASS);
    for (let y = 0; y <= 9; y++) { const r = 4.6 - y * 0.47; for (let x = T0; x <= T1; x++) for (let z = Z0; z <= Z1; z++) if (Math.max(Math.abs(x - tc), Math.abs(z - zc)) <= r) v.set(x, H + 1 + y, z, SLATE[y & 1]); }
    for (let y = 37; y <= 42; y++) for (const x of [5, 6]) v.set(x, y, 15, GOLD); for (let x = 3; x <= 8; x++) v.set(x, 40, 15, GOLD);   // a plain Latin cross
    // a gold cross on the peak of the roof
    for (let y = 30; y <= 35; y++) v.set(C, y, F, GOLD); for (let x = C - 2; x <= C + 2; x++) v.set(x, 33, F, GOLD);
    // a small side chapel on the right
    for (let x = 30; x <= 35; x++) for (let z = 4; z <= 13; z++) for (let y = 0; y <= 9; y++) { if (x !== 35 && z !== 4 && z !== 13) continue; v.set(x, y, z, y === 0 || y === 9 ? TRIM : STONE(x, y, z)); }
    for (let k = 0; k < 4; k++) for (let x = 30; x <= 35 - k; x++) for (let z = 3; z <= 14; z++) v.set(x, 10 + k, z, SLATE[k & 1]);
    for (let y = 3; y <= 7; y++) for (const x of [32, 33]) v.set(x, y, 13, GLASS);
    return v;
  };
  const centered = (THREE, vox, size, cx, cz, opts) => { const m = vox.mesh(THREE, size, opts); m.position.set(-cx * size, 0, -cz * size); return m; };
  const own = (spec) => { const v = new Vox(); spec.cells.forEach(([x, y, z, c]) => v.set(x, y, z, c)); return v; };
  PROPS["latin-parish"] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(centered(THREE, spec?.cells?.length ? own(spec) : parishVox(), spec?.size ?? 0.15, 18, 11)); return { group }; };
  PROPS["latin-parish"].vox = parishVox;
  // For the thumbnail: his Byzantine church and the parish church side by side. A thumbnail hero has no voxel model of its
  // own, so his church is the one this lesson already carries (its open-church prop).
  PROPS["two-churches"] = function (THREE, ctx = {}) {
    const group = new THREE.Group(), L = JSON.parse(root.document?.getElementById("lesson-data")?.textContent || "{}");
    const his = Object.values(L.stage?.away || {}).flatMap((a) => Object.values(a.props || {})).find((p) => p.kit === "open-church" && p.vox), gap = ctx.spec?.gap ?? 3.4;
    const e = PROPS["open-church"](THREE, { ...ctx, spec: his || {} }).group, l = PROPS["latin-parish"](THREE, {}).group; e.position.x = -gap; l.position.x = gap; group.add(e, l); return { group };
  };

  // ───────── the keys: one gold, one silver, on a ring, crossed ─────────
  const keysVox = () => {
    const v = new Vox(), KG = ["#f0c040", "#e2ac2c", "#ffd868"], KS = ["#d4dae6", "#bcc4d4", "#eef2fa"];
    const key = (s, pal, z0) => {                                        // drawn along a slanted line: (u down the shaft, w across it)
      const c = Math.cos(0.5), n = Math.sin(0.5), at = (u, w, z, i) => v.set(Math.round(s * (u * n + w * c)), Math.round(-u * c + w * n), z, pal[i]);
      for (let z = z0; z <= z0 + 2; z++) {
        const mid = z === z0 + 1, shade = z === z0 + 2 ? 2 : mid ? 0 : 1;
        for (let u = 0; u <= 34; u += 0.5) for (let w = -1; w <= 1; w += 0.5) at(u, w, z, Math.abs(w) === 1 ? 1 : shade);                          // the shaft
        for (let u = 25; u <= 34; u += 0.5) for (let w = 1; w <= 8; w += 0.5) if (!(w > 4 && u > 28 && u < 31) && !(w > 2.5 && w < 4 && u > 27 && u < 32)) at(u, w, z, w >= 7.5 ? 1 : shade);   // the teeth
        for (const u0 of [3, 22]) for (let u = u0; u <= u0 + 1; u += 0.5) for (let w = -2.5; w <= 2.5; w += 0.5) at(u, w, z, 1);                          // two rings on the shaft
        for (let a = 0; a < 96; a++) for (const r of [4.6, 5.4, 6.2]) { const q = (a / 96) * Math.PI * 2; at(-5.5 + Math.cos(q) * r, Math.sin(q) * r, z, r > 6 ? 1 : shade); }   // the bow: a ring with a cross in it
        if (mid) for (let k = -4; k <= 4; k += 0.5) { at(-5.5 + k, 0, z, 0); at(-5.5, k, z, 0); }
      }
    };
    key(1, KS, 0); key(-1, KG, 4);
    return v;
  };
  const keyMat = (THREE) => ({ mat: { emissive: new THREE.Color("#3a3018") } });
  PROPS["peters-keys"] = function (THREE, { spec } = {}) { const group = new THREE.Group(), m = (spec?.cells?.length ? own(spec) : keysVox()).mesh(THREE, 0.017, keyMat(THREE)); m.position.y = 0.55; group.add(m); return { group }; };
  PROPS["peters-keys"].vox = keysVox;

  // ───────── the two churches at prayer: the shared sets, with the servers where they can be seen ─────────
  SETS["one-faith-latin"] = function (THREE, scene, opts) {
    const base = SETS["mass-today"](THREE, scene, opts), P = base.room.P;
    return { ...base, marks: { ...base.marks, "server-l": { pos: [-1.12, P + 0.012, -2.42], face: 0.25 }, "server-r": { pos: [1.12, P + 0.012, -2.42], face: -0.25 } },
      shots: { ...base.shots, gifts: { pos: [0, 1.95, -0.75], look: [0, 1.12, -2.95] } } };     // close on the altar, for `gifts: true`
  };
  SETS["one-faith-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts);
    return { ...base, marks: { ...base.marks, "server-l": { pos: [-1.95, 0, -1.75], face: 0.5 }, "server-r": { pos: [0.95, 0, -1.75], face: -0.5 } } };
  };

  // ───────── the green with the two churches ─────────
  SETS["church-green"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#9fd0f4"); scene.fog = new THREE.Fog("#c4e2f6", 26, 60);
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-c", from: [9, 6.6, -12], to: [-9, 7.1, -11.6], first: 6, every: 23 }]) : () => {};
    const box = boxer(THREE, scene), G = ["#6aa04c", "#629646", "#74aa56"], X = 3.55, CZ = -9, FRONT = CZ + 1.75;
    box(60, 0.1, 40, G[0], 0, -0.05, -8, { cast: false });
    for (let i = 0; i < 120; i++) box(0.5 + hash(i, 1) * 0.9, 0.012, 0.4 + hash(i, 2) * 0.7, G[1 + (i & 1)], (hash(i, 3) - 0.5) * 22, 0.002 + i * 0.0003, -10.6 + hash(i, 4) * 17, { cast: false });
    // a path from each door; they meet in the middle and go on as one
    const S = ["#c2b498", "#b4a688", "#ccbfa4"]; let n = 0;
    const slab = (x, z, ry) => box(0.42, 0.03, 0.4, S[Math.floor(hash(n, 20) * 3)], x, 0.032 + (n++ % 90) * 0.00025, z, { cast: false, ry });
    for (const s of [-1, 1]) for (let k = 0; k <= 24; k++) { const u = k / 24, x = s * (X - 0.45) * (1 - u) ** 1.25, z = FRONT + 0.1 + u * 7.7; for (let i = 0; i < 3; i++) slab(x + (i - 1) * 0.43 + (hash(k, i) - 0.5) * 0.05, z, 0); }
    for (let k = 0; k < 9; k++) for (let i = 0; i < 4; i++) slab((i - 1.5) * 0.44, FRONT + 8.1 + k * 0.42, 0);
    // trees, round bushes and flower beds, always the same number on both sides
    const tree = (x, z, s) => { box(0.26 * s, 1.4 * s, 0.26 * s, "#5a4030", x, 0.7 * s, z); [[0, 1.7, 0, 1.4], [-0.5, 1.5, 0.2, 0.9], [0.5, 1.6, -0.1, 1.0], [0.1, 2.3, 0.04, 0.9]].forEach(([dx, y, dz, k], i) => box(k * s, k * 0.7 * s, k * s, y > 2 ? "#6cae54" : i ? "#62a24c" : "#5c9c48", x + dx * s, y * s, z + dz * s)); };
    tree(-8.2, -9.2, 1.35); tree(8.2, -9.2, 1.3); tree(-7.2, -12.4, 1.2); tree(7.4, -12.6, 1.3); tree(0.1, -12.2, 1.5); tree(-10.8, -6.6, 1.2); tree(10.8, -6.8, 1.2);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (1.0 + i * 0.62), z = FRONT + 0.22; if (Math.abs(x - s * (X - 0.4)) < 0.95) continue; box(0.07, 0.15, 0.07, "#4f8a45", x, 0.075, z, { cast: false }); box(0.14, 0.1, 0.14, ["#ffffff", "#f2a0b4", "#ffe07a", "#e8604e"][i % 4], x, 0.19, z, { cast: false }); }
    // hills far off
    const far = new Vox(); for (let x = -70; x <= 70; x++) { const h = Math.round(5 + Math.sin(x * 0.09) * 2.4 + Math.sin(x * 0.23 + 1) * 1.4); for (let y = 0; y <= h; y++) far.set(x, y, 0, y > h - 2 ? "#a4c890" : "#98bc86"); }
    const fm = far.mesh(THREE, 0.42, { shadow: false }); fm.position.set(0, -0.6, -22); scene.add(fm);
    const drift = clouds(THREE, scene, [[-9, 8.4, 1.1], [0.4, 9.4, 1.0], [9.5, 8.0, 1.0], [-15, 7, 0.9], [16, 7.2, 0.9]]);
    sunlight(THREE, scene, { span: 12 });    // a wide, low stone step where the back row stands, so every face is seen
    const UP = opts.table ? 0 : 0.3; if (UP) { box(10.2, UP - 0.06, 1.0, "#b8b2a6", 0, (UP - 0.06) / 2, -2.42); box(10.3, 0.06, 1.1, "#cfc9bc", 0, UP - 0.03, -2.42); for (let i = 0; i < 11; i++) box(0.02, UP - 0.07, 0.02, "#98928a", -4.9 + i * 0.98, (UP - 0.07) / 2, -1.915, { cast: false }); }
    const held = {}, marks = {
      latin: { pos: [X, 0, CZ], face: 0 }, east: { pos: [-X, 0, CZ], face: 0 },
      "latin-priest": { pos: [0.64, 0, 0.35], face: -0.06 }, "east-priest": { pos: [-0.64, 0, 0.35], face: 0.06 },
      ...Object.fromEntries([-4.45, -3.36, -2.08, 2.08, 3.36, 4.45].map((x, i) => [`a${i + 1}`, { pos: [x, UP, -2.4 + (i % 2) * 0.06], face: -x * 0.06 }])),
      ...Object.fromEntries([-2.72, -1.42, 0.0, 1.42, 2.72].map((x, i) => [`b${i + 1}`, { pos: [x, 0, -1.05 + (i % 2) * 0.14], face: -x * 0.08 }])),
      ...Object.fromEntries([-3.0, -1.82, 1.82, 3.0].map((x, i) => [`c${i + 1}`, { pos: [x, 0, 0.12 + (i % 2) * 0.12], face: -x * 0.1 }])),
    }, solids = [[-X, CZ, 5.4, 3.3, 6], [X, CZ, 5.4, 3.3, 6]], solidNames = ["the Byzantine church", "the Latin church"];
    const shots = {
      wide: { pos: [0.3, 2.5, 8.6], look: [0, 1.72, -3.0] },
      sky: { pos: [0.3, 1.9, 14.8], look: [0, 5.3, -3.0] },
      people: { pos: [0.1, 2.25, 6.0], look: [0, 0.85, -1.6] },
    };
    if (opts.table) {
      const fine = root.LessonCore.fine, TX = 0, NEAR = 2.2, TZ = NEAR - 1.35, W = 3.9, D = 0.86, TOP = 0.46;
      box(W, 0.06, D, "#8a5a34", TX, TOP - 0.06, TZ); box(W - 0.02, 0.02, D + 0.1, "#fbf7ec", TX, TOP - 0.01, TZ);                         // the top, and a white cloth over it
      for (const s of [-1, 1]) box(W - 0.02, 0.2, 0.02, "#f3edde", TX, TOP - 0.11, TZ + s * (D / 2 + 0.05), { cast: false });
      for (let i = 0; i < 13; i++) box(0.12, 0.05, 0.022, i & 1 ? "#d8584a" : "#4a7ac0", TX - W / 2 + 0.18 + i * 0.295, TOP - 0.17, TZ + D / 2 + 0.053, { cast: false });
      for (const x of [-1, 0, 1]) for (const z of [-1, 1]) box(0.08, TOP - 0.09, 0.08, "#6e4526", TX + x * (W / 2 - 0.14), (TOP - 0.09) / 2, TZ + z * (D / 2 - 0.1));
      const put = (kind, x, z, o) => fine.put(THREE, scene, kind, TX + x, TOP + 0.001, TZ + z, o);
      put("basket-bread", -1.55, 0.05, { size: 0.02 }); put("bread", -0.98, 0.2, { size: 0.018, ry: 0.5 }); put("bread", -0.72, 0.02, { size: 0.018, ry: 2 }); put("jug", 0.62, -0.08, { size: 0.022 }); put("grapes", -0.22, 0.14, { size: 0.022 });
      put("bowl-herbs", 0.12, 0.12, { size: 0.026 }); put("bowl-olives", 0.36, 0.2, { size: 0.022 }); put("cup", 0.95, 0.2, { size: 0.02 }); put("cup", 1.16, 0.08, { size: 0.02 }); put("basket", 1.62, 0.05, { size: 0.02 });
      for (let i = 0; i < 9; i++) box(0.085, 0.085, 0.085, i % 3 === 2 ? "#e8b83a" : i & 1 ? "#d8382e" : "#6aa83e", TX + 1.5 + (i % 3) * 0.11, TOP + 0.13 + Math.floor(i / 6) * 0.075, TZ - 0.05 + (Math.floor(i / 3) % 2) * 0.11, { ry: i });   // apples in the basket
      held.loaf = heldThing(THREE, scene, (g) => fine.put(THREE, g, "bread", 0, 0, 0, { size: 0.024 }));
      held.loaf.userData.arc = [0.1, 0.34];
      Object.assign(marks, {
        ...Object.fromEntries([-1.55, -0.5, 0.55, 1.6].map((x, i) => [`s${i + 1}`, { pos: [x, 0, TZ - 0.98], face: -x * 0.1 }])),
        give: { pos: [-1.95, 0, 2.50], face: 1.05 }, old: { pos: [-0.7, 0, 2.62], face: -0.95 },
        "tell-1": { pos: [0.98, 0, 2.62], face: 0.55 }, "tell-2": { pos: [2.36, 0, 2.62], face: -0.75 }, "tell-3": { pos: [1.68, 0, 2.02], face: 0 },
        "help-1": { pos: [-3.82, 0, 1.20], face: 0.7 }, "help-2": { pos: [-3.02, 0, 0.90], face: 0.3 }, "help-3": { pos: [2.72, 0, 1.00], face: -0.3 }, "help-4": { pos: [3.55, 0, 1.30], face: -0.65 },
      });
      solids.push([TX, TZ, W, D, TOP]); solidNames.push("the food table");
      shots.table = { pos: [0.05, 2.2, 8.2], look: [-0.1, 0.85, 1.0] }; shots.share = { pos: [0.3, 1.6, 14.8], look: [0, 5.1, -3.0] };
    }
    return { marks, held, solids, solidNames, shots, tick(t, idle) { beasts(idle); drift(idle); restAll(held); } };
  };

  // ───────── at the foot of the cliff: Jesus gives Peter the keys ─────────
  SETS["keys-hill"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a4d2f2"); scene.fog = new THREE.Fog("#d2e6f2", 18, 60);
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-c", from: [7, 4.4, -7], to: [-7, 4.9, -6.6], first: 5, every: 20 }]) : () => {};
    const box = boxer(THREE, scene), G = 0.25, ground = new Vox(), GR = ["#74a24c", "#6a9846", "#7eac56", "#709e4a"], stream = (x) => Math.round(19 + Math.sin(x * 0.13) * 1.6);
    const lift = (x, z) => { const side = Math.max(0, Math.abs(x) - 19); return Math.round(side * 0.16 + (side ? Math.sin(z * 0.2 + x * 0.1) * 0.8 : 0)); };
    for (let x = -60; x <= 60; x++) for (let z = -34; z <= 18; z++) { const h = Math.max(0, lift(x, z)); ground.set(x, h, z, hash(x, 1, z) < 0.05 ? "#b8a878" : GR[Math.floor(hash(x, h, z) * 4)]); if (h) ground.set(x, h - 1, z, "#8a7a50"); }
    const gm = ground.mesh(THREE, G, { shadow: false }); gm.position.y = -G; gm.receiveShadow = true; scene.add(gm);
    // the cliff: tall layered rock, split by cracks, with a dark cave where the spring comes out
    const ROCK = ["#c4a884", "#b89a76", "#cdb492", "#ac8e6c"], cliff = new Vox();
    for (let x = -34; x <= 34; x++) {
      const hgt = Math.round(17 + Math.sin(x * 0.17) * 3 + Math.sin(x * 0.43 + 2) * 1.8 - Math.max(0, Math.abs(x) - 22) * 0.9), out = Math.round(Math.sin(x * 0.31) * 1.4 + (hash(x >> 2, 9) - 0.5) * 2);
      for (let y = 0; y <= hgt; y++) { const step = Math.floor(y / 6), z = out - step, cave = Math.hypot((x - 13) / 4.6, y / 6.5) < 1; if (cave) { for (let d = 1; d <= 2; d++) cliff.set(x, y, z - 3 - d, "#3a2e2a"); if (Math.hypot((x - 13) / 4.6, y / 6.5) > 0.8) for (let d = 0; d <= 3; d++) cliff.set(x, y, z - d, "#8a6e54"); continue; }
        for (let d = 0; d <= 2; d++) cliff.set(x, y, z - d, y === hgt || (y % 6 === 5 && d === 0) ? (hash(x, y) < 0.7 ? "#7a9a50" : ROCK[1]) : ROCK[(Math.floor(hash(x >> 1, y >> 1, 4) * 3) + (y % 6 === 0 ? 1 : 0)) % 4]); }
    }
    const cm = cliff.mesh(THREE, 0.2); cm.position.set(0, 0, -5.9); scene.add(cm);
    // the spring and its stream, running off to the right in the grass
    const wat = new THREE.MeshLambertMaterial({ color: "#4a90c0", emissive: new THREE.Color("#0c2434"), transparent: true, opacity: 0.86 });
    const glints = [];
    for (let k = 0; k < 13; k++) { const u = k / 12, x = 2.7 + u * 2.6 + Math.sin(u * 5) * 0.25, z = -5.9 + u * 5.4; const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.02, 0.62), wat); w.position.set(x, 0.012 + k * 0.0012, z); w.receiveShadow = true; scene.add(w); if (k % 2) glints.push([box(0.3, 0.008, 0.05, "#e8f6ff", x, 0.036, z, { cast: false, emissive: new THREE.Color("#8ab8d8") }), x, z]); for (const s of [-1, 1]) if (hash(k, s + 4) < 0.6) box(0.2 + hash(k, 5) * 0.14, 0.14, 0.2, ["#a8a08e", "#989080"][k & 1], x + s * 0.56, 0.06, z + (hash(k, 6) - 0.5) * 0.3, { ry: k }); }
    // the snowy mountain far behind, trees and flowers
    const mt = new Vox(); for (let x = -46; x <= 46; x++) for (let z = -5; z <= 5; z++) { const h = Math.round(31 - Math.abs(x) * 0.66 - Math.abs(z) * 1.5 + Math.sin(x * 0.5 + z) * 1.8 + Math.sin(x * 0.17) * 2); for (let y = Math.max(0, h - 5); y <= h; y++) mt.set(x, y, z, y > 19 + Math.sin(x * 0.7) * 2.5 ? (hash(x, y, z) < 0.5 ? "#ffffff" : "#eef4fc") : hash(x, y, z) < 0.5 ? "#8fa4b8" : "#859ab0"); }
    const mm = mt.mesh(THREE, 0.48, { shadow: false }); mm.position.set(-5, -1.5, -34); scene.add(mm);
    const tree = (x, z, s) => { const y0 = Math.max(0, lift(Math.round(x / G), Math.round(z / G))) * G; box(0.2 * s, 1.2 * s, 0.2 * s, "#6a4a30", x, y0 + 0.6 * s, z); for (let k = 0; k < 5; k++) box((0.9 - k * 0.03) * s, (0.5 - k * 0.02) * s, (0.9 - k * 0.04) * s, k % 2 ? "#5c8a48" : "#527e40", x + Math.sin(k * 2.1) * 0.36 * s, y0 + (1.35 + (k % 3) * 0.24 + k * 0.011) * s, z + Math.cos(k * 2.1) * 0.36 * s); };
    tree(-6.2, -4.0, 1.2); tree(-6.9, -1.2, 1.1); tree(6.6, -3.4, 1.2); tree(-4.9, -5.3, 0.9);
    for (let i = 0; i < 60; i++) { const x = (hash(i, 11) - 0.5) * 13, z = -4.8 + hash(i, 12) * 8; if ((x / 4.1) ** 2 + ((z + 1.5) / 2.9) ** 2 < 1 || (x > 1.9 && x < 6.2 && Math.abs(z - (-5.9 + (x - 2.7) / 2.6 * 5.4)) < 1.6)) continue; const y = Math.max(0, lift(Math.round(x / G), Math.round(z / G))) * G; box(0.05, 0.12, 0.05, "#4f8a45", x, y + 0.06, z, { cast: false }); box(0.1, 0.07, 0.1, ["#ffffff", "#f6d860", "#e8574a", "#c09ae0"][i % 4], x, y + 0.14, z, { cast: false }); }
    sunlight(THREE, scene, { at: [2.4, 10, 4.6], span: 8, ground: "#7a8a58" });
    const drift = clouds(THREE, scene, [[7, 9.6, 1.2], [13, 7.6, 1.0], [-14, 9.4, 1.2]], -30);
    const held = { keys: heldThing(THREE, scene, (g) => g.add(keysVox().mesh(THREE, 0.0108, keyMat(THREE)))) };
    held.keys.userData.grip = [0, -held.keys.userData.box.y + 0.24, 0.05]; held.keys.userData.arc = [0.24, 0.6];   // they hang from his hands, well clear of the grass
    // a thick dark bush right behind Jesus, so the light around his head is seen against it
    const bush = new Vox(), BC = ["#264a2c", "#224327", "#2b5231", "#2f5a34"], CL = [[0, 6, 0, 7.4], [-5, 4, 1, 5.2], [5, 4, 1, 5], [-3, 10, -1, 4.2], [3, 10, -1, 3.8], [-7, 2, 2, 3], [7, 2, 2, 3]];
    for (let x = -11; x <= 11; x++) for (let y = 0; y <= 15; y++) for (let z = -5; z <= 6; z++) { const n = (hash(x, y, z + 9) - 0.5) * 0.35, d = Math.min(...CL.map(([a, b, c, q]) => Math.hypot(x - a, y - b, (z - c) * 1.7) / q)) + n; if (d < 1 && d > 0.55) bush.set(x, y, z, hash(x, y, z + 40) < 0.02 && (Math.abs(x) > 7 || y < 3) ? "#e8d9e8" : y > 11 || Math.abs(x) > 7 ? BC[2 + (hash(x, y, z) < 0.5 ? 1 : 0)] : BC[Math.floor(hash(x, y, z) * 3)]); }
    const bm = bush.mesh(THREE, 0.095); bm.position.set(-1.12, 0, -1.75); scene.add(bm);
    // a low ledge of the same rock, where the apostles at the back stand, so every face is seen
    const LV = 0.1, LH = 4, ledge = new Vox(); for (let x = -51; x <= 27; x++) { const f = Math.round(Math.sin(x * 0.4) * 1.2 + (hash(x >> 2, 21) - 0.5) * 2); for (let z = -8; z <= 5 + f; z++) for (let y = 0; y < LH; y++) if (y === LH - 1 || z >= 4 + f || x < -49 || x > 25) ledge.set(x, y, z, y === LH - 1 ? (hash(x, z, 5) < 0.3 ? "#7a9a50" : ROCK[Math.floor(hash(x >> 1, z >> 1, 6) * 4)]) : ROCK[Math.floor(hash(x >> 1, y, 7) * 4)]); }
    const lm = ledge.mesh(THREE, LV); lm.position.set(0, 0.004, -3.95); lm.receiveShadow = true; scene.add(lm);
    const UP = LH * LV + 0.004, rows = [[-3.6, -2.35], [-2.62, -2.45], [-2.62, -3.85, UP], [0.34, -2.75], [1.5, -3.8, UP], [2.1, -2.5], [-4.45, -3.8, UP], [-3.52, -3.9, UP], [-0.05, -3.85, UP], [0.73, -3.8, UP], [2.28, -3.85, UP]];   // a gap behind Jesus, so his halo is seen against the rock
    return {
      held,
      marks: { jesus: { pos: [-0.62, 0, 0.1], face: 0.55 }, peter: { pos: [0.66, 0, 0.1], face: -0.5 }, ...Object.fromEntries(rows.map(([x, z, y = 0], i) => [`p${i + 1}`, { pos: [x, y, z], face: Math.max(-0.7, Math.min(0.7, toward(x, z, 0, 0.6) * 0.8)) }])) },
      solids: [[4.1, -3.3, 1.2, 4, 0.05]], solidNames: ["the stream"],
      shots: { wide: { pos: [0.2, 2.3, 5.9], look: [0, 1.3, -1.4] }, keys: { pos: [0.0, 1.65, 4.4], look: [-0.2, 0.88, -0.2] }, gift: { pos: [0.05, 1.8, 5.0], look: [0.02, 1.42, -0.2] } },
      tick(t, idle) { beasts(idle); drift(idle); restAll(held); glints.forEach(([m, x, z], i) => { const k = (idle * 0.25 + i * 0.37) % 1; m.position.z = z + (k - 0.5) * 0.7; m.scale.x = Math.sin(k * Math.PI); }); },
    };
  };

  // ───────── Saint Peter's in Rome ─────────
  const TRAV = ["#efe6d2", "#e8dcc4", "#f4eddc"], tv = (x, y, z = 0) => TRAV[Math.floor(hash(x >> 1, y >> 1, z) * 3)], SHADE = "#cbbd9e", DARK = "#5a4f48", BLUE = ["#8fa8bc", "#839cb2", "#9ab2c4"];
  // x across from the middle, y up, z 0 the front wall, minus going back
  const basilicaVox = () => {
    const v = new Vox(), W = 45;
    for (let x = -W; x <= W; x++) for (let y = 0; y <= 33; y++) { for (const z of [0, -1]) v.set(x, y, z, y === 23 || y === 24 || y === 32 ? "#fbf5e6" : y === 25 || y === 22 ? SHADE : tv(x, y)); if (y === 24 || y === 32) v.set(x, y, 1, "#fbf5e6"); }
    for (let x = -W; x <= W; x++) for (let z = -22; z <= -2; z++) { v.set(x, 33, z, SHADE); if (Math.abs(x) === W) for (let y = 0; y < 33; y++) v.set(x, y, z, tv(z, y)); }
    // great half columns, doors, balconies and windows between them
    for (const cx of [-43, -33, -23, -13, -6, 6, 13, 23, 33, 43]) for (let y = 0; y <= 22; y++) { const cap = y > 19 || y < 2, r = cap ? 2 : 1; for (let x = cx - r; x <= cx + r; x++) { v.set(x, y, 1, cap ? "#fff8e8" : x === cx - 1 ? "#e2d6bc" : "#f6eedc"); if (Math.abs(cx) < 20 && (cap || Math.abs(x - cx) < 2)) v.set(x, y, 2, cap ? "#fff8e8" : x === cx - 1 ? "#e6dac0" : "#fbf3e2"); } }
    const hole = (cx, y0, y1, w, round) => { for (let x = cx - w; x <= cx + w; x++) for (let y = y0; y <= y1; y++) { if (round && y === y1 && Math.abs(x - cx) === w) continue; v.set(x, y, 0, Math.abs(x - cx) === w || y === y1 ? "#8a7a66" : DARK); } };
    hole(0, 0, 11, 3, true); for (const s of [-1, 1]) { hole(s * 18, 0, 10, 2, true); hole(s * 28, 0, 9, 2, true); hole(s * 38, 0, 12, 3, true); }
    hole(0, 14, 20, 2, true); for (let x = -4; x <= 4; x++) for (let z = 1; z <= 2; z++) { v.set(x, 13, z, "#fff8e8"); if (x % 2 === 0 || z === 1) v.set(x, 14, 2, "#fff8e8"); }   // the middle balcony
    for (const s of [-1, 1]) for (const cx of [18, 28, 38]) hole(s * cx, 14, 19, 2, cx === 28);
    for (const cx of [-38, -28, -18, 18, 28, 38]) hole(cx, 27, 30, 1, false);
    for (let k = 0; k <= 7; k++) for (let x = -16 + k * 2; x <= 16 - k * 2; x++) { v.set(x, 25 + k, 1, k === 0 || Math.abs(x) >= 15 - k * 2 ? "#fffaf0" : "#ddcfb0"); v.set(x, 25 + k, 2, k === 0 || Math.abs(x) >= 15 - k * 2 ? "#fffaf0" : "#e4d8bc"); }   // the pediment
    for (let i = -6; i <= 6; i++) { const x = i * 7; v.set(x, 34, 0, "#fbf5e6"); for (let y = 35; y <= 38; y++) v.set(x, y, 0, "#e6dcc6"); v.set(x - 1, 36, 0, "#d8ccb2"); v.set(x + 1, 36, 0, "#d8ccb2"); if (i === 0) { for (let y = 34; y <= 41; y++) v.set(x, y, 0, "#e6dcc6"); v.set(1, 38, 0, "#e6dcc6"); v.set(-1, 38, 0, "#e6dcc6"); } }   // the statues along the top
    for (let x = -W; x <= W; x++) if (x % 7 !== 0) v.set(x, 34, 0, x & 1 ? "#f4ecd8" : SHADE);
    // the great dome: a drum with paired columns and windows, ribs, a lantern, a ball and a cross
    const DZ = -26;
    const ring = (cx, cz, y, r, thick, col) => { const R = Math.ceil(r); for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d <= r && d > r - thick) v.set(cx + x, y, cz + z, col(x, z, Math.atan2(z, x))); } };
    for (let y = 30; y <= 48; y++) { const band = y < 33 || y === 46 || y === 47; ring(0, DZ, y, band ? 18.6 : 17.4, 2.2, (x, z, a) => { if (band) return "#fbf5e6"; const u = ((a / (Math.PI / 8)) % 1 + 1) % 1; return u > 0.3 && u < 0.7 && y > 35 && y < 44 ? DARK : tv(x, y, z); }); if (!band) for (let k = 0; k < 16; k++) for (const o of [-0.035, 0.035]) { const a = k * Math.PI / 8 + o; v.set(Math.round(Math.cos(a) * 18.6), y, DZ + Math.round(Math.sin(a) * 18.6), "#fffaf0"); } }
    for (let y = 0; y <= 20; y++) { const r = 17 * Math.sqrt(Math.max(0, 1 - (y / 21.5) ** 2)); ring(0, DZ, 49 + y, r, y > 17 ? r : 2.6, (x, z, a) => { const u = Math.abs((((a / (Math.PI / 8)) % 1) + 1) % 1 - 0.5); return u > 0.41 ? "#e8eef0" : BLUE[Math.floor(hash(x >> 1, y, z >> 1) * 3)]; }); }
    for (let y = 69; y <= 75; y++) ring(0, DZ, y, y === 69 || y === 75 ? 4.6 : 3.4, 9, (x, z, a) => (y > 69 && y < 75 && Math.abs(Math.sin(a * 4)) > 0.8 ? DARK : "#fbf5e6"));
    for (let y = 76; y <= 79; y++) ring(0, DZ, y, 3.2 - (y - 76) * 0.8, 9, () => BLUE[y & 1]);
    for (let y = 80; y <= 88; y++) v.set(0, y, DZ, "#f0c85a"); for (let x = -2; x <= 2; x++) v.set(x, 85, DZ, "#f0c85a"); for (const [x, y, z] of [[1, 81, 0], [-1, 81, 0], [0, 81, 1], [0, 81, -1]]) v.set(x, y, DZ + z, "#f0c85a");
    for (const s of [-1, 1]) {                                            // the two small domes beside it
      for (let y = 34; y <= 41; y++) ring(s * 29, -15, y, y === 41 || y === 34 ? 6.6 : 5.6, 2, (x, z, a) => (y > 35 && y < 40 && Math.abs(Math.sin(a * 4)) > 0.82 ? DARK : "#f6eedc"));
      for (let y = 0; y <= 6; y++) { const r = 5.8 * Math.sqrt(1 - (y / 7) ** 2); ring(s * 29, -15, 42 + y, r, 9, () => BLUE[(y >> 1) % 3]); }
      for (let y = 49; y <= 51; y++) v.set(s * 29, y, -15, "#fbf5e6"); v.set(s * 29, 52, -15, "#f0c85a");
    }
    return v;
  };
  PROPS["rome-basilica"] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(centered(THREE, spec?.cells?.length ? own(spec) : basilicaVox(), spec?.size ?? 0.115, 0.5, 0)); return { group }; };
  PROPS["rome-basilica"].vox = basilicaVox;

  SETS["rome-square"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#92c8f2"); scene.fog = new THREE.Fog("#c6e2f6", 24, 60);
    const beasts = critters && !opts.night ? critters(THREE, scene, [{ is: "bird-b", from: [8, 4.6, -7], to: [-8, 5.4, -6.4], first: 3, every: 17 }]) : () => {};
    const box = boxer(THREE, scene), BZ = -13;
    // the square: small dark paving stones with pale bands running out from the middle
    box(60, 0.1, 44, "#b0a89c", 0, -0.05, -8, { cast: false });
    for (let i = 0; i < 420; i++) box(0.36, 0.01, 0.26, ["#a69e92", "#b9b1a5", "#9f978c"][i % 3], (hash(i, 1) - 0.5) * 20, 0.003 + (i % 60) * 0.0002, -10 + hash(i, 2) * 15, { cast: false });
    for (let k = -3; k <= 3; k++) box(0.2, 0.012, 16, "#e4dccc", k * 2.3 + (k === 0 ? 0.001 : 0), 0.02, -4.4, { cast: false }); for (let k = 0; k < 4; k++) box(20, 0.0125, 0.2, "#e4dccc", 0, 0.021 + k * 0.0004, -8.4 + k * 3.4, { cast: false });
    // the basilica on its steps
    for (let k = 0; k < 5; k++) box(11.2 - k * 0.24, 0.11, 2.6 - k * 0.42, k & 1 ? "#ded4c0" : "#e8dfcc", 0, 0.055 + k * 0.11, BZ + 1.3 - k * 0.21, { cast: false });
    const b = PROPS["rome-basilica"](THREE).group; b.position.set(0, 0.55, BZ); scene.add(b);
    // the columns that curve round the square like two open arms, saints on top
    const cols = new Vox(), CV = 0.115;
    for (const s of [-1, 1]) for (let k = 0; k <= 15; k++) {
      const u = k / 15, a = -0.55 + u * 1.75, x = Math.round(s * (45 + Math.cos(a) * 20 + 7)), z = Math.round(6 + (Math.sin(a) + 0.55) * 34);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 0; y <= 17; y++) { const cap = y < 2 || y > 15; if (!cap && Math.abs(dx) + Math.abs(dz) === 2) continue; cols.set(x + dx, y, z + dz, cap ? "#fff8e8" : dx === -1 ? "#dfd3ba" : "#f4ecda"); }
      const a2 = -0.55 + (k + 1) / 15 * 1.75, x2 = s * (45 + Math.cos(a2) * 20 + 7), z2 = 6 + (Math.sin(a2) + 0.55) * 34;
      for (let q = 0; q <= 8; q++) { if (k === 15 && q > 0) break; const X = Math.round(x + (x2 - x) * q / 8), Z = Math.round(z + (z2 - z) * q / 8); for (let dx = -2; dx <= 2; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 18; y <= 21; y++) cols.set(X + dx, y, Z + dz, y === 18 || y === 21 ? "#fbf5e6" : "#e8dcc4"); }
      for (let y = 22; y <= 25; y++) cols.set(x, y, z, "#e0d5bd"); cols.set(x - 1, 24, z, "#d4c8ae"); cols.set(x + 1, 24, z, "#d4c8ae");
    }
    const col = cols.mesh(THREE, CV, { shadow: false }); col.position.set(-CV / 2, 0, BZ); scene.add(col);
    // the obelisk with its cross, and the two fountains
    const OX = 0, OZ = -7.6; box(1.5, 0.12, 1.5, "#d8cfbe", OX, 0.06, OZ); box(0.9, 0.5, 0.9, "#c8b8a0", OX, 0.37, OZ); for (let k = 0; k < 9; k++) box(0.5 - k * 0.026, 0.36, 0.5 - k * 0.026, k & 1 ? "#c8927a" : "#be886e", OX, 0.8 + k * 0.36, OZ); box(0.05, 0.34, 0.05, "#e8bc48", OX, 4.05, OZ); box(0.2, 0.05, 0.051, "#e8bc48", OX, 4.1, OZ);
    const jets = [], wm = new THREE.MeshLambertMaterial({ color: "#e4f4ff", emissive: new THREE.Color("#5a86a4"), transparent: true, opacity: 0.8 });
    for (const s of [-1, 1]) { const x = s * 3.5, z = -6.6; const cyl = (r, h, y, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, h, 12), new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); };
      cyl(0.95, 0.26, 0.13, "#d2c8b6"); cyl(0.84, 0.02, 0.262, "#6ab0dc"); cyl(0.16, 0.8, 0.66, "#c4b8a2"); cyl(0.5, 0.14, 1.05, "#d8cebc"); cyl(0.42, 0.02, 1.122, "#7abce4");
      for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.06), wm); scene.add(m); jets.push([m, x, z, i]); } }
    const drift = clouds(THREE, scene, [[-11, 9.6, 1.2], [10.5, 10.4, 1.2], [18, 7.6, 1.0], [-19, 7.4, 1.0]], -30);
    sunlight(THREE, scene, { at: [2.2, 11, 5], ground: "#a89a80", hemi: 0.74, sun: 0.56 });
    const w = [[-1.08, -1.32], [-2.12, -1.1], [-3.12, -0.75]];
    return {
      marks: { pope: { pos: [0, 0, -1.2], face: 0 }, ...Object.fromEntries(w.flatMap(([x, z], i) => [[`w${i + 1}`, { pos: [-x, 0, z], face: x * 0.14 }], [`e${i + 1}`, { pos: [x, 0, z], face: -x * 0.14 }]])),
        ...Object.fromEntries([-1.66, -0.56, 0.56, 1.66].map((x, i) => [`r${i + 1}`, { pos: [x, 0, -2.5], face: -x * 0.08 }])) },
      solids: [[OX, OZ, 1.5, 1.5, 4], [-3.5, -6.6, 1.9, 1.9, 1], [3.5, -6.6, 1.9, 1.9, 1]], solidNames: ["the obelisk", "a fountain", "a fountain"],
      shots: { wide: { pos: [0.8, 1.9, 7.4], look: [0.05, 2.2, -4.0] }, pope: { pos: [0.1, 1.7, 5.7], look: [0, 1.05, -1.4] } },
      tick(t, idle) { beasts(idle); drift(idle); jets.forEach(([m, x, z, i]) => { const a = i * 2.4, k = (idle * 0.8 + i / 26 * 3) % 1, r = 0.1 + k * 0.62; m.position.set(x + Math.cos(a) * r, 1.2 + Math.sin(k * Math.PI * 0.62) * 0.85 - k * 0.95, z + Math.sin(a) * r); }); },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
