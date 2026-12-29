// "The Jesus Prayer" (How We Pray, lesson 7, Dec 2026). Loaded last: after how-we-live (its fine-block tools), mercy (the icon of
// Christ) and doing-good (the snowy street, the living room). Places and props only: the people are his.
//   SETS["jericho-gate"]     the road before the gate of Jericho, the city of palm trees (Luke 18:35-43): a wall of cut stone with two
//                            towers, date palms, a great sycamore, flowers by the road. Marks: blind (he sits by the road), blind-up,
//                            jesus-in, jesus, jesus-front, c1…c6 (the crowd). Shots: wide, card, jesus-blind, jesus. Part jericho.eyes: until it
//                            is on, the man at the mark `blind` has his eyes shut; then Jesus opens them.
//   SETS["rope-monastery"]   an Eastern monastery on a rock high in the mountains at daybreak, seen from its terrace; mist in the valley,
//                            a wayside shrine with the icon of Christ, a prayer rope lying on a table. Marks: m1…m4. Shots: wide, card,
//                            rope (close on the table). Part rope.count: a light goes from knot to knot. A small rope hangs from
//                            the joined hands of whoever prays at m1…m4 (pose pray-standing).
//   SETS["autumn-walk"]      a path through golden woods, leaves coming down. Marks: far-1, far-2, near-1, near-2. Shot: wide.
//   SETS["storm-night"]      the living room (doing-good.js) on a night of rain, a warm lamp lit, a cat on the rug. Shot: safe.
//   SETS["mercy-street"]     with `stop: true`: the snowy street (doing-good.js) with a bus shelter. Marks: wait-1, wait-2. Shot: stop.
//   PROPS["prayer-rope"], ["bus-shelter"], ["date-palm"], ["wayside-shrine"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, heldVox, putBack, sun, asProp, hash, treeVox, cypressVox, oliveVox, jarVox, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const mod = (a, n) => ((a % n) + n) % n, smooth = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const GOLD = ["#e2b444", "#d8a838", "#ecc258"];
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  /** The sky from the horizon up: `cols` low to high. Not touched by fog. */
  const skyPlane = (THREE, scene, cols, y0 = -6, y1 = 16, z = -34) => {
    const g = new THREE.PlaneGeometry(90, y1 - y0, 1, 40), c = [], C = new THREE.Color(), D = new THREE.Color(), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const k = (P.getY(i) / (y1 - y0) + 0.5) * (cols.length - 1), a = Math.min(cols.length - 2, Math.floor(k)); C.set(cols[a]).lerp(D.set(cols[a + 1]), k - a); c.push(C.r, C.g, C.b); }
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(c), 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); m.position.set(0, (y0 + y1) / 2, z); m.userData.ignoreBounds = true; scene.add(m); return m;
  };
  /** A soft round glow that always faces the front. */
  const glowDisc = (THREE, scene, color, r, amt) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, amt: { value: amt } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float a = amt * pow(max(0.0, 1.0 - length(u)), 2.0); gl_FragColor = vec4(c * a, a); }" }));
    m.userData.ignoreBounds = true; m.renderOrder = 6; scene.add(m); return m;
  };
  /** The person standing at a place in a set: his group, found by the lids of his eyes. */
  const figureAt = (THREE, scene, [x, , z]) => { const wp = new THREE.Vector3(); let man = null; scene.traverse((o) => { if (man || o.userData.top == null || !o.userData.w || !o.userData.h) return; let g = o; while (g.parent && g.parent !== scene) g = g.parent; g.getWorldPosition(wp); if (Math.hypot(wp.x - x, wp.z - z) < 0.3) man = g; }); return man; };
  /** Where his joined hands are now, in the world: the blocks furthest in front of the frame that is showing (so what hangs there bobs with him). */
  const joinedHands = (THREE, man, out) => {
    const seen = []; man.traverse((o) => { if (!o.isInstancedMesh || !o.count) return; for (let q = o; q && q !== man.parent; q = q.parent) if (!q.visible) return; seen.push(o); });
    const key = seen.map((o) => o.id).join(), kept = man.userData.joined || (man.userData.joined = {}); if (!seen.length) return null;
    if (!kept[key]) {
      const M = new THREE.Matrix4(), all = []; man.updateMatrixWorld(true);
      for (const o of seen) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); all.push(man.worldToLocal(o.localToWorld(new THREE.Vector3().setFromMatrixPosition(M)))); }
      const lo = Math.min(...all.map((c) => c.y)), mid = all.filter((c) => c.y > lo + 0.1 && c.y < lo + 0.56), z = Math.max(...mid.map((c) => c.z)), F = mid.filter((c) => c.z > z - 0.05);
      kept[key] = [F.reduce((n, c) => n + c.x, 0) / F.length, Math.min(...F.map((c) => c.y)), z];
    }
    return man.localToWorld(out.set(...kept[key]));
  };
  const clouds = (THREE, scene, list, color = "#ffffff", glow = "#8a94a0") => { const L = fineLayer(0.4); for (const [x, y, z, s] of list) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) L.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, color); scene.add(L.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color(glow) } })); };

  // ───────── the prayer rope: soft knots of wool in a ring, a bead after every eleven, then a small wooden cross and a tassel ─────────
  // Drawn standing up, facing us (x across, y up). `spots`: the middle of each knot, for the light that counts them.
  const WOOL = ["#2b2830", "#35313b", "#232028", "#3f3a46"], WINE = ["#8a2434", "#9c2e40", "#761c2c", "#ac3c4e"], BLUE = ["#3f6aa8", "#4a78b8", "#345a94", "#5c8ac8"], GRAY = ["#b8b0a4", "#c8c0b4", "#a49c90", "#d8d0c4"];
  function ropeVox({ n = 33, rx = 21, ry = 16.5, r = 2.05, wool = WOOL, bead = "#c8323e", foot = 25 } = {}) {
    const v = new Vox(), spots = [], cy = foot + ry + 1;
    const knot = (cx, y0, R, c) => { for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, y, z * 1.1) <= R + 0.15) v.set(Math.round(cx) + x, Math.round(y0) + y, z, typeof c === "string" ? c : c[mod(x + y * 2 + z, 5) === 0 ? 3 : mod(x - y, 3) === 0 ? 2 : (x + y + z) & 1 ? 1 : 0]); };   // the threads cross over each other
    for (let a = 0; a < 360; a++) { const t = a / 360 * Math.PI * 2; v.set(Math.round(Math.sin(t) * rx), Math.round(cy - Math.cos(t) * ry), 0, wool[2]); }   // the cord
    // the knots lie evenly along the ring, whatever its shape
    const pts = []; let len = 0; for (let a = 0; a <= 720; a++) { const t = a / 720 * Math.PI * 2, p = [Math.sin(t) * rx, cy - Math.cos(t) * ry]; if (a) len += Math.hypot(p[0] - pts[a - 1][0], p[1] - pts[a - 1][1]); pts.push([...p, len]); }
    for (let i = 0; i < n; i++) { const want = (i + 0.5) / n * len, p = pts.find((q) => q[2] >= want); knot(p[0], p[1], r, i % 11 === 10 ? bead : wool); spots.push([p[0], p[1], 1]); }
    const u = foot / 26; knot(0, foot, r + 0.3, wool); knot(0, foot - 4 * u, r - 0.3, wool);
    // the cross: honey-colored wood, its arms a little wider at the ends
    const W = ["#d8a45c", "#cc9650", "#e2b26c"], top = Math.round(foot - 6 * u), h = Math.round(11 * u), arm = Math.max(2, Math.round(4 * u)), w = u > 0.7 ? 1 : 0;
    for (let y = top - h; y <= top; y++) for (let x = -w; x <= w; x++) for (let z = 0; z <= 1; z++) v.set(x, y, z, pick(W, x, y, z)); for (let x = -arm - w; x <= arm + w; x++) for (let y = -w; y <= w; y++) for (let z = 0; z <= 1; z++) v.set(x, top - Math.round(h * 0.36) + y, z, pick(W, x, y, z));
    for (const s of [-1, 1]) for (let y = -w - 1; y <= w + 1; y++) if (w) v.set(s * (arm + 1), top - Math.round(h * 0.36) + y, 1, "#b88040");
    const t0 = top - h - 1; v.box(-1, t0 - 1, 0, 1, t0, 1, bead); for (let x = -Math.round(3 * u); x <= Math.round(3 * u); x++) for (let y = t0 - 2 - Math.round((6 + hash(x, 3) * 2) * u); y < t0 - 1; y++) for (let z = 0; z <= 1; z++) if (Math.abs(x) <= 1 + (t0 - 1 - y) * 0.6) v.set(x, y, z, wool[mod(x, 2) ? 0 : 3]);   // the tassel
    v.spots = spots; return v;
  }
  if (asProp) { PROPS["prayer-rope"] = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(ropeVox(spec?.light ? { wool: ["#e8e0d0", "#f4eee2", "#d4c8b4", "#fbf8f0"] } : {}).mesh(THREE, spec?.size ?? 0.0115)); return { group }; }; PROPS["prayer-rope"].vox = () => ropeVox(); }   // `light`: cream wool, for the picture

  // ───────── a date palm: a trunk ringed with old stubs, a crown of long feathered leaves, dates hanging in gold ─────────
  const palmVox = (seed = 1, H = 46) => {
    const v = new Vox(), bend = (y) => Math.round(Math.sin(y / H * 1.5) * (seed % 2 ? 4 : -3));
    for (let y = 0; y < H; y++) { const x = bend(y), r = y < 3 ? 2.9 : y > H - 5 ? 2.6 : 1.9 + (y % 3 === 0 ? 0.5 : 0); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (Math.hypot(a, b) <= r) v.set(x + a, y, b, y % 3 === 0 ? pick(["#7a5c36", "#6e5230"], a, y, b) : pick(["#9a7a4e", "#8c6e44", "#a88656"], a, y, b)); }
    const X = bend(H);
    for (let k = 0; k < 15; k++) { const a = k / 15 * 6.283 + seed, L = 16 + (k % 3) * 2, up = k % 3 === 0 ? 6.5 : k % 3 === 1 ? 4 : 1.5; for (let s = 1; s <= L; s++) { const u = s / L, px = X + Math.cos(a) * s * 0.95, pz = Math.sin(a) * s * 0.95, py = H + Math.round(up * Math.sin(u * 2.4) - u * u * (13 - up)), w = u < 0.15 ? 0 : u > 0.85 ? 1 : 2; for (let q = -w; q <= w; q++) { if (q && (s + Math.abs(q)) % 2) continue; v.set(Math.round(px - Math.sin(a) * q), py - Math.abs(q), Math.round(pz + Math.cos(a) * q), q === 0 ? "#8aa850" : pick(k % 3 ? ["#4f8a3a", "#447a32", "#5c9a44"] : ["#6aa84c", "#5c9a44", "#78b458"], s, q, k)); } } }
    for (const [a, b] of [[3, 1], [-3, 2], [0, 4], [2, -3]]) for (let y = 0; y < 6; y++) for (let k = 0; k < 4; k++) if (y < 5 || k < 1) v.set(X + a + (k & 1), H - 3 - y, b + (k >> 1), pick(["#d89030", "#c87a24", "#e8a844"], a + k, y, b));
    return v;
  };
  if (asProp) PROPS["date-palm"] = asProp(() => palmVox(1), 0.07);

  // ───────── the gate of Jericho ─────────
  SETS["jericho-gate"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a4d6f4"); scene.fog = new THREE.Fog("#e8e4cc", 20, 44); skyPlane(THREE, scene, ["#f4e8cc", "#d6e6e8", "#a8d6f2", "#7cbcec"], -2, 17);
    const V = 0.1, T = 0.05, A = fineLayer(V), B = fineLayer(T), far = fineLayer(0.4), WZ = -5.4, GX = 0.75;
    const SAND = ["#e2cda0", "#d8c192", "#ecd8ae", "#ceb685", "#dcc698"], wall = ashlar(SAND, "x", 7, 15), tower = ashlar(["#ead8b0", "#e0cca0", "#f2e2be", "#d8c294"], "x", 8, 13), side = ashlar(SAND, "z", 7, 15);
    // the city wall in cut stone, a walk with teeth along the top; the gate is an arch between two towers
    const gate = (X, Y) => (Y < 1.55 ? Math.abs(X - GX) - 0.85 : Math.hypot(X - GX, Y - 1.55) - 0.85);
    for (let x = B.r(-10.5); x < B.r(10.5); x++) for (let y = 0; y < B.r(3.1); y++) { const X = (x + 0.5) * T, Y = (y + 0.5) * T, g = gate(X, Y); if (g < 0) continue; if (g < 0.24) { const seg = Y < 1.55 ? Math.floor(y / 6) : Math.floor(Math.atan2(Y - 1.55, X - GX) * 5); for (let k = -14; k < 2; k++) B.set(x, y, B.r(WZ) + k, seg & 1 ? "#f4e6c4" : "#e4d0a2"); continue; } B.set(x, y, B.r(WZ), wall(x, y, 0)); B.set(x, y, B.r(WZ) - 1, wall(x, y, 0)); if (y > 57) for (let k = 1; k < 3; k++) B.set(x, y, B.r(WZ) + k, "#d2ba8a"); }
    for (let x = -10.4; x < 10.4; x += 0.7) B.box(x, 3.1, WZ - 0.1, x + 0.4, 3.45, WZ + 0.1, (a, y, z) => tower(a, y, z));
    for (const s of [-1, 1]) { const x0 = GX + s * 1.75 - 0.6, x1 = x0 + 1.2; for (let x = B.r(x0); x < B.r(x1); x++) for (let y = 0; y < B.r(4.1); y++) { const slit = Math.abs((x + 0.5) * T - (x0 + x1) / 2) < 0.08 && y > 52 && y < 64; for (let k = slit ? 6 : 7; k < 8; k++) B.set(x, y, B.r(WZ) + k, slit ? "#5a4630" : y > 76 ? "#d8c294" : tower(x, y, 0)); if (slit) B.set(x, y, B.r(WZ) + 5, "#4a3826"); } for (const e of [0, 1]) for (let k = -4; k < 8; k++) for (let y = 0; y < B.r(4.1); y++) B.set(e ? B.r(x1) - 1 : B.r(x0), y, B.r(WZ) + k, side(0, y, k + 40)); for (let i = 0; i < 3; i++) B.box(x0 + i * 0.45, 4.1, WZ + 0.2, x0 + i * 0.45 + 0.3, 4.45, WZ + 0.4, (a, y, z) => tower(a, y, z)); B.box(x0 - 0.05, 3.95, WZ + 0.35, x1 + 0.05, 4.05, WZ + 0.45, "#c8b080"); }
    // through the gate: a shady street, the doors standing open against its walls, a strip of blue over the arch
    B.box(GX - 1.1, 0, WZ - 2.4, GX + 1.1, 2.8, WZ - 2.35, (x, y) => pick(["#6a5236", "#725a3c", "#624a30"], x >> 3, y >> 2)); for (const s of [-1, 1]) { B.box(GX + s * 0.95 - 0.05, 0, WZ - 2.35, GX + s * 0.95 + 0.05, 2.6, WZ - 0.7, (x, y, z) => pick(["#7a6040", "#846a48"], z >> 3, y >> 2)); B.box(GX + s * 0.86 - 0.025, 0.05, WZ - 1.6, GX + s * 0.86 + 0.025, 1.5, WZ - 0.72, (x, y, z) => (y % 13 === 4 ? "#3a3028" : mix("#7a4e2c", 0.1)(0, y >> 3, z >> 2))); } B.box(GX - 1.1, 2.55, WZ - 2.35, GX + 1.1, 2.6, WZ - 0.7, "#5a4630");
    for (let i = 0; i < 24; i++) { const t = i / 23, x = GX - 0.8 + t * 1.6, y = 2.72; B.box(x - 0.03, y, WZ + 0.1, x + 0.04, y + 0.12, WZ + 0.15, i % 3 === 0 ? "#c8402e" : i % 3 === 1 ? "#f0d9a0" : "#2f6a9a"); }
    // houses of the town looking over the wall, flat roofs, striped cloths, stairs of roofs up a hill
    const H = fineLayer(0.1); for (let i = 0; i < 13; i++) { const w = 1.5 + hash(i, 1) * 1.1, h = 3.7 + hash(i, 2) * 1.6 + (i % 2) * 0.5, x = -10 + i * 1.6, z = -7.4 - (i % 3) * 0.9; if (Math.abs(x + w / 2 - GX) < 1.1) continue; const c = ["#ead9b4", "#dcc69a", "#f2e4c6", "#d8bf94"][i & 3]; H.box(x, 1.5, z - 1.2, x + w, h, z, (a, b, q) => mix(c, 0.045)(a >> 2, b >> 1, q >> 2)); H.box(x - 0.1, h, z - 1.3, x + w + 0.1, h + 0.15, z + 0.1, "#cbb282"); for (let q = 0; q < 2; q++) { const X = x + 0.3 + q * (w - 0.9); H.box(X, h - 0.85, z, X + 0.3, h - 0.4, z + 0.05, "#5a4630"); H.box(X - 0.1, h - 1.0, z, X + 0.4, h - 0.85, z + 0.12, q & 1 ? "#a8423a" : "#3f6a8a"); } }
    // ── the ground: a road of trodden earth and flat stones from the gate, spring grass and flowers on both sides
    const road = (z) => GX * smooth((-0.8 - z) / 4) , isRoad = (x, z) => Math.abs(x - road(z)) < (z > -2.4 ? 1.5 + (z + 2.4) * 1.0 : 1.05) + Math.sin(z * 2.9) * 0.06 + Math.sin(x * 4) * 0.04 && z < 1.9 || (z > -1.3 + Math.sin(x * 1.1) * 0.12 && z < 1.15 + Math.sin(x * 1.7) * 0.1);
    const GR = ["#86b454", "#7aa84a", "#92be60", "#709c42"], ST = ["#d8bd8c", "#cfb280", "#e0c898", "#c8a974"];
    for (let i = -105; i < 105; i++) for (let k = -56; k < 48; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, r = isRoad(x, z); const flag = r && hash(i >> 2, 3, (k + ((i >> 2) & 1)) >> 1) > 0.72; A.set(i, -1, k, r ? (flag ? pick(["#c6b088", "#bca67e", "#d0bc96"], i >> 2, 1, k >> 1) : pick(ST, i >> 1, 3, k >> 1)) : pick(GR, i >> 1, 0, k >> 1));
      if (!r && hash(i, 5, k) > 0.955) { B.box(x - 0.02, 0, z - 0.02, x + 0.03, 0.12, z + 0.03, "#6a9a44"); if (hash(i, 6, k) > 0.35) { const c = BLOOM[Math.floor(hash(i >> 3, 7, k >> 3) * 6)]; B.box(x - 0.05, 0.12, z - 0.05, x + 0.05, 0.17, z + 0.05, c); B.box(x - 0.02, 0.17, z - 0.02, x + 0.03, 0.2, z + 0.03, "#f8d84a"); } } }
    // palms (Jericho is called the city of palm trees), the great sycamore on the left, bushes against the wall, jars by the gate
    for (const [x, z, s, q, h] of [[-3.7, -4.1, 0.07, 1, 46], [-6.6, -3.2, 0.075, 2, 42], [4.55, -4.2, 0.072, 3, 50], [6.7, -2.9, 0.075, 4, 40], [-1.7, -7.6, 0.075, 5, 62], [5.4, -8.4, 0.08, 6, 60], [-8.0, -7.2, 0.08, 7, 58]]) put(THREE, scene, palmVox(q, h), s, x, -0.02, z, q * 1.9);
    put(THREE, scene, treeVox(4, "#c8784a"), 0.105, -4.55, -0.02, -1.75, 0.6);
    for (const [x, z, r] of [[-5.6, -4.9, 0.42], [-2.35, -4.95, 0.36], [-1.75, -4.8, 0.28], [4.0, -4.75, 0.3], [5.7, -4.8, 0.45], [8.2, -4.7, 0.5]]) B.ball(x, r * 0.6, z, r, r * 0.8, r * 0.8, (a, b, c) => (hash(a, b, c) > 0.93 ? "#f0a0b8" : pick(LEAF, a, b, c)), 0.35);
    put(THREE, scene, jarVox(), 0.034, -1.15, 0, WZ + 0.55); put(THREE, scene, jarVox(), 0.026, -0.8, 0, WZ + 0.7, 0.8);
    // his mat by the road, striped, with a fringe, and a clay bowl
    const P = fineLayer(0.025), bx = -2.25, bz = 0.42; for (let x = P.r(bx - 0.62); x < P.r(bx + 0.62); x++) for (let z = P.r(bz - 0.42); z < P.r(bz + 0.44); z++) { const e = x === P.r(bx - 0.62) || x === P.r(bx + 0.62) - 1; if (e && z & 1) continue; const s = mod(x, 10); P.set(x, 0, z, s < 2 ? "#a8423a" : s === 2 || s === 9 ? "#e8c878" : s === 5 || s === 6 ? "#3f6a7a" : pick(["#d8c8a0", "#cfbe94"], x, z)); }
    for (let y = 0; y < 5; y++) { const r = 2 + y * 0.8; for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d <= r + 0.4 && (y < 1 || d > r - 1.2)) P.set(P.r(bx + 0.95) + x, y, P.r(bz + 0.12) + z, y === 4 ? "#c88a5a" : mix("#a8623a", 0.08)); } }
    // dry hills of the desert behind the green, paler as they go
    far.box(-42, -0.6, -33, 42, -0.15, 8, (x, y, z) => pick(GR, x >> 1, 2, z >> 1)); for (const [hx, hz, hw, hh, c] of [[-19, -28, 15, 7.6, "#dcc096"], [18, -28, 16, 8.4, "#d6b88c"], [0, -30.5, 20, 9.4, "#e4cfaa"]]) root.LessonCore.voxels.farHill(far, hx, 0, hz, hw, hh, 2.6, (x, y, z) => mix(mod(y, 5) === 0 ? "#cfae80" : c, 0.045)(x >> 2, y >> 1, z >> 2));
    clouds(THREE, scene, [[-9, 11.6, -31, 1.1], [10, 12.8, -31, 1.2], [21, 10.5, -30, 0.9]]);
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; const P3 = P.mesh(THREE, { cast: false }); P3.position.y = 0.006; scene.add(aside(A.mesh(THREE)), B.mesh(THREE), aside(H.mesh(THREE), 2), P3, land);
    scene.add(new THREE.HemisphereLight("#f8f6ee", "#c0a070", 0.74)); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#fff0cc", 0.6, [-3.4, 10, 6], [0, 0, -1.4], 9);
    const birds = root.LessonCore.critters ? root.LessonCore.critters(THREE, scene, [{ is: "bird-c", from: [-7, 3.6, -4], to: [7, 4.1, -4.6], first: 2, every: 17 }]) : () => {};
    let open = 0, man = null;
    const marks = { blind: at(bx, bz - 0.08, 0.5, 0.03), "blind-up": at(bx - 0.1, bz - 0.1, 0.95, 0.0), "jesus-in": at(GX * 0.75, -3.4, 0), jesus: at(0.05, 0.2, -0.6), "jesus-front": at(0.05, 0.2, 0), c1: at(-1.88, -1.65, 0.3), c2: at(-1.02, -1.75, 0.15), c3: at(2.62, -1.85, -0.35), c4: at(1.38, -0.85, -0.55), c5: at(2.42, 0.0, -0.8), c6: at(3.5, -1.2, -0.7) };
    return {
      marks, shots: { wide: { pos: [0.1, 1.72, 5.5], look: [0.05, 1.12, -1.0] }, card: { pos: [0.1, 1.7, 5.4], look: [0.1, 1.5, -1.0] }, "jesus-blind": { pos: [-0.95, 1.3, 4.2], look: [-1.05, 0.82, 0.0] }, healing: { pos: [-0.05, 1.6, 5.05], look: [-0.08, 1.05, -0.8] }, "jesus-near": { pos: [-0.2, 1.1, 2.9], look: [0.03, 0.86, -0.2] }, jesus: { pos: [-0.38, 1.1, 3.35], look: [0.0, 0.84, -0.2] } },
      solids: [[-4.55, -1.75, 0.6, 0.6, 2]], solidNames: ["the sycamore"],
      parts: { "jericho.eyes": { fade: 0.5, set(k) { open = k; } } },
      tick(t, idle) {
        birds(idle);
        // his lids stay down until Jesus heals him (the engine's own blink lids, held shut)
        man = man || figureAt(THREE, scene, marks.blind.pos);
        if (man && open < 0.99) man.traverse((o) => { const u = o.userData; if (u.top == null || !u.w || !u.h) return; const k = 1 - open; o.visible = k > 0.02; o.scale.set(u.w, u.h * k, 1); o.position.y = u.top - u.h * k / 2; });
      },
    };
  };

  // ───────── a wayside shrine: brick and stone, a tiled cap with a cross, a niche for an icon and a lamp ─────────
  const shrineVox = () => {
    const v = new Vox(), stone = ashlar(["#d8ccb4", "#ccc0a6", "#e2d8c2", "#c4b89c"], "x", 5, 8);
    for (let y = 0; y < 44; y++) for (let x = -11; x <= 10; x++) for (let z = -7; z <= 6; z++) {
      const X = Math.abs(x + 0.5), nich = y > 19 && (y < 34 ? X < 7 : Math.hypot(X, y - 34) < 7) && z > -4; if (nich) continue; if (X < 9 && z > -5 && z < 5 && !(y > 18 && y < 43 && X < 9)) continue;
      const rim = y > 19 && (y < 34 ? X < 8.6 : Math.hypot(X, y - 34) < 8.6) && z > 5; v.set(x, y, z, y === 18 || y === 19 ? "#efe6d2" : rim ? (y < 34 ? (y % 4 < 2 ? "#b4553a" : "#e8dcc4") : Math.floor(Math.atan2(y - 34, x + 0.5) * 6) & 1 ? "#b4553a" : "#e8dcc4") : y % 11 === 10 && y < 18 ? "#b4553a" : stone(x + 40, y, z)); }
    for (let x = -10; x <= 9; x++) for (let y = 20; y < 42; y++) v.set(x, y, -5, pick(["#2f4f8e", "#345696", "#2a4884"], x >> 1, y >> 1)); v.box(-13, 18, -8, 12, 19, 8, "#e6dac0");
    for (let k = 0; k < 9; k++) for (let x = -13 + k; x <= 12 - k; x++) for (let z = -9 + k; z <= 8 - k; z++) if (k > 7 || x < -11 + k || x > 10 - k || z < -7 + k || z > 6 - k) v.set(x, 44 + k, z, pick(["#b8583a", "#a84e32", "#c46846"], x >> 1, k, z >> 1));
    v.box(-1, 53, -1, 0, 61, 0, GOLD[0]); v.box(-4, 57, -1, 3, 58, 0, GOLD[2]); return v;
  };
  if (asProp) PROPS["wayside-shrine"] = asProp(shrineVox, 0.04);

  // ───────── the monastery on its rock at daybreak ─────────
  SETS["rope-monastery"] = function (THREE, scene) {
    scene.background = new THREE.Color("#8fb0dc"); scene.fog = new THREE.Fog("#e8cfc4", 15, 52); skyPlane(THREE, scene, ["#ffd9a0", "#ffcf9c", "#f8bfa4", "#c8b0d4", "#8fa4dc", "#5f82c8"], -3, 15);
    const V = 0.1, T = 0.05, A = fineLayer(V), B = fineLayer(T), M = fineLayer(V), lamps = fineLayer(V), far = fineLayer(0.4), CX = 1.0, CZ = -14.5;
    const rose = glowDisc(THREE, scene, "#ffd890", 9, 0.75); rose.position.set(-9.5, 2.2, -33);
    // the mountains, one behind the other, the last ones palest
    for (const [x, z, w, h, d, c] of [[-22, -32, 12, 7.2, 1.2, "#b9a6cc"], [-5, -32.4, 11, 5.2, 1.0, "#c8b0cc"], [13, -32.2, 14, 8.2, 1.2, "#ac9cc8"], [27, -31, 11, 7.4, 1.2, "#b4a2ca"], [-15, -27.5, 11, 4.4, 1.6, "#8a90bc"], [10, -28, 13, 4.8, 1.6, "#828ab8"], [25, -26, 9, 5.4, 1.6, "#7c86b4"], [-22, -22, 9, 4.6, 2.4, "#6a86a0"], [17, -21, 8, 3.8, 2.4, "#64829a"]]) root.LessonCore.voxels.farRange(far, [{ z, lo: -7, d: z < -30 ? 6 : 10, x0: x - w, x1: x + w, seed: x, C: [c, mix(c, 0.05)(1, 2, 3), mix(c, 0.05)(4, 1, 2)], snow: (X, Y) => Y > h * 0.62 + Math.sin(X * 1.7) * 0.5, S: ["#f0c8b8", "#f4d2c2", "#eabfb2"], top: (X) => { const u = (X - x) / w; return h * (1 - Math.abs(u) ** 1.25) * (0.86 + 0.14 * Math.sin(u * 9 + x) + 0.08 * Math.sin(u * 23 + x)); } }]);
    // the rock: tall and steep, split by cracks, green on its ledges
    const RK = ["#a89a8c", "#9c8e80", "#b4a698", "#90826e"];
    for (let x = M.r(CX - 5); x < M.r(CX + 5); x++) for (let z = M.r(CZ - 1.5); z < M.r(CZ + 3.6); z++) for (let y = M.r(-6.4); y < M.r(0.7); y++) { const X = (x + 0.5) * V - CX, Z = (z + 0.5) * V - CZ, Y = (y + 0.5) * V, a = Math.atan2(Z, X), r = 3.95 + Math.sin(a * 7) * 0.16 + Math.sin(a * 13 + 1) * 0.1 - (0.7 - Y) * -0.1 + (hash(Math.floor(a * 9), y >> 3) - 0.5) * 0.24, d = Math.hypot(X, Z * 1.15); if (d > r || d < r - 0.45 && y < M.r(0.7) - 2) continue; const ledge = y === M.r(0.7) - 1 || (hash(Math.floor(a * 6), y >> 4, 3) > 0.72 && (y & 15) > 12); M.set(x, y, z, ledge ? pick(["#7a9a54", "#6c8c48", "#88a860"], x, y, z) : pick(RK, Math.floor(a * 14), y >> 3)); }
    // the monastery: walls of cut stone, rows of lit windows, wooden balconies on struts, tiled roofs, the church with its domes, a bell tower
    const G0 = 0.7, stone = ashlar(["#e0d2b8", "#d6c6aa", "#eaddc6", "#ccbc9e"], "x", 3, 6), TILE = ["#b8623e", "#a85636", "#c4704a"], WOOD = ["#7a5030", "#6c4628", "#885c38"];
    const block = (x0, x1, z0, z1, y0, y1, c, wins) => { M.box(CX + x0, y0, CZ + z0, CX + x1, y1, CZ + z1, c || ((x, y, z) => stone(x + z, y, z))); for (let k = 0; k * 0.1 <= (z1 - z0) / 2; k++) M.box(CX + x0 - 0.2 + k * 0.1, y1 + k * 0.1, CZ + z0 - 0.2 + k * 0.1, CX + x1 + 0.2 - k * 0.1, y1 + (k + 1) * 0.1, CZ + z1 + 0.2 - k * 0.1, (x, y, z) => pick(TILE, x >> 1, y, z >> 1)); for (const y of wins) for (let x = x0 + 0.3; x < x1 - 0.3; x += 0.6) { const lit = hash(Math.round(x * 10), Math.round(y * 10), 7) > 0.45; (lit ? lamps : M).box(CX + x, y, CZ + z1 - 0.02, CX + x + 0.2, y + 0.4, CZ + z1 + 0.05, lit ? "#ffd27a" : "#4a5a78"); M.box(CX + x - 0.1, y - 0.1, CZ + z1, CX + x + 0.3, y, CZ + z1 + 0.12, "#f0e6d0"); } };
    const balcony = (x0, x1, y, z1) => { M.box(CX + x0, y, CZ + z1, CX + x1, y + 0.1, CZ + z1 + 0.5, (x) => pick(WOOD, x, 1)); for (let x = x0; x < x1; x += 0.2) M.box(CX + x, y + 0.1, CZ + z1 + 0.4, CX + x + 0.1, y + 0.4, CZ + z1 + 0.5, (a, b) => pick(WOOD, a, b)); M.box(CX + x0, y + 0.4, CZ + z1 + 0.4, CX + x1, y + 0.5, CZ + z1 + 0.5, WOOD[2]); for (let x = x0 + 0.1; x < x1; x += 0.7) for (let k = 0; k < 4; k++) M.box(CX + x, y - 0.4 + k * 0.1, CZ + z1 + k * 0.1, CX + x + 0.1, y - 0.3 + k * 0.1, CZ + z1 + 0.1 + k * 0.1, WOOD[1]); };
    block(-3.7, -1.5, 0.4, 2.0, G0, 3.1, null, [1.2, 1.9, 2.5]); balcony(-3.5, -1.7, 1.75, 2.0); block(1.7, 3.8, 0.2, 1.9, G0, 2.7, null, [1.2, 2.0]); balcony(1.9, 3.6, 1.85, 1.9); block(-1.5, 1.7, 1.6, 2.6, G0, 1.5, null, [1.0]);
    M.box(CX - 1.3, G0, CZ - 0.9, CX + 1.4, 3.6, CZ + 1.4, (x, y, z) => (y % 6 === 0 ? "#c89478" : pick(["#b4553e", "#aa4e38", "#bc5e46"], x >> 2, y >> 1, z >> 2))); for (const x of [-0.9, -0.05, 0.8]) { lamps.box(CX + x, 2.3, CZ + 1.38, CX + x + 0.3, 3.0, CZ + 1.45, "#ffd27a"); M.box(CX + x - 0.1, 2.2, CZ + 1.4, CX + x + 0.4, 2.3, CZ + 1.5, "#f0e6d0"); M.box(CX + x - 0.1, 3.0, CZ + 1.4, CX + x + 0.4, 3.1, CZ + 1.5, "#f0e6d0"); } M.box(CX - 1.4, 3.6, CZ - 1.0, CX + 1.5, 3.75, CZ + 1.55, "#efe4cc");
    const dome = (x, z, r, y0, h) => { for (let a = -r - 0.1; a < r + 0.1; a += V) for (let b = -r - 0.1; b < r + 0.1; b += V) { const d = Math.hypot(a + 0.05, b + 0.05); if (d < r) for (let y = y0; y < y0 + h; y += V) { const w = Math.floor(Math.atan2(b, a) * 3.2) & 1 && y > y0 + 0.15 && y < y0 + h - 0.2; if (d > r - 0.15) (w ? lamps : M).box(CX + x + a, y, CZ + z + b, CX + x + a + V, y + V, CZ + z + b + V, w ? "#ffd890" : "#c4654a"); } if (d < r + 0.1) for (let y = 0; y < (r + 0.1) * 1.05; y += V) if (Math.hypot(d, y / 1.05) < r + 0.1 && Math.hypot(d, y / 1.05) > r - 0.15) M.box(CX + x + a, y0 + h + y, CZ + z + b, CX + x + a + V, y0 + h + y + V, CZ + z + b + V, (p, q, s) => pick(["#7f93b4", "#8a9ebe", "#7488aa"], p, q, s)); } const top = y0 + h + (r + 0.1) * 1.05; M.box(CX + x - 0.05, top - 0.1, CZ + z - 0.05, CX + x + 0.05, top + 0.7, CZ + z + 0.05, "#f0c040"); M.box(CX + x - 0.25, top + 0.35, CZ + z - 0.05, CX + x + 0.25, top + 0.45, CZ + z + 0.05, "#f0c040"); };
    dome(0.05, 0.2, 0.85, 3.7, 0.7); dome(-0.95, 0.85, 0.4, 3.7, 0.4); dome(1.05, 0.85, 0.4, 3.7, 0.4);
    M.box(CX + 2.3, 2.7, CZ + 0.4, CX + 3.2, 4.7, CZ + 1.3, (x, y, z) => stone(x + z, y, z)); M.cut(CX + 2.5, 3.7, CZ + 0.3, CX + 3.0, 4.4, CZ + 1.4); M.box(CX + 2.65, 3.95, CZ + 0.75, CX + 2.85, 4.25, CZ + 0.95, "#e0b040"); for (let k = 0; k < 5; k++) M.box(CX + 2.2 + k * 0.1, 4.7 + k * 0.1, CZ + 0.3 + k * 0.1, CX + 3.3 - k * 0.1, 4.8 + k * 0.1, CZ + 1.4 - k * 0.1, (x, y, z) => pick(TILE, x, y, z));
    for (const [x, z, h] of [[-4.0, 1.5, 30], [4.15, 1.3, 26], [-1.4, 2.95, 18], [1.75, 3.0, 20]]) put(THREE, scene, cypressVox(h, h), 0.075, CX + x, G0 - 0.05, CZ + z, h);
    // mist lying in the valley, drifting a little
    const mists = [[-7, -2.3, -11, 7, 1.0], [7.5, -2.5, -12, 8, 1.1], [0, -2.6, -9.6, 9, 0.9], [-13, -1.6, -19, 9, 1.4], [13, -1.8, -19, 9, 1.4], [0, -1.0, -24, 16, 1.5]].map(([x, y, z, w, h], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, h * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color("#fbe6dc") } }, vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 c; varying vec2 u; void main(){ float a = 0.75 * smoothstep(1.0, 0.1, length(u)); gl_FragColor = vec4(c, a); }" })); m.position.set(x, y, z); m.userData.ignoreBounds = true; m.renderOrder = 2 + i * 0.1; scene.add(m); return { m, x, i }; });
    // ── the terrace: worn flagstones, a low wall of field stones with pots of geraniums, an olive tree
    const cell = (u, w, k = 9) => { let a = 99, b = 99, id = 0; const U = Math.floor(u / k), W = Math.floor(w / k); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const p = (U + i + 0.2 + hash(U + i, W + j, k) * 0.6) * k, q = (W + j + 0.2 + hash(W + j, U + i, k + 9) * 0.6) * k, d = Math.hypot(u + 0.5 - p, w + 0.5 - q); if (d < a) { b = a; a = d; id = (U + i) * 31 + (W + j) * 7; } else if (d < b) b = d; } return { id: mod(id, 7), joint: b - a < 1.0 }; };
    const FL = ["#d2c2a6", "#c6b698", "#dccdb4", "#beae90", "#cabc9e", "#d6c8ae", "#c2b294"], BZ = -1.75;
    for (let i = B.r(-6.4); i < B.r(6.4); i++) for (let k = B.r(BZ - 0.35); k < B.r(4.4); k++) { const s = cell(i, k, 11); B.set(i, -1, k, s.joint ? "#9a8c70" : mix(FL[s.id], 0.03)(i >> 1, 0, k >> 1)); }
    for (let i = B.r(-6.4); i < B.r(6.4); i++) for (let y = 0; y < 11; y++) { const s = cell(i, y + 60, 6); for (let k = 0; k < (s.joint ? 6 : 7); k++) B.set(i, y, B.r(BZ - 0.33) + k, s.joint ? "#94866c" : mix(FL[s.id], 0.05)(i >> 1, y, k >> 1)); } B.box(-6.4, 0.55, BZ - 0.4, 6.4, 0.62, BZ + 0.06, (x, y, z) => (mod(x, 13) === 0 ? "#b0a284" : mix("#e2d6bc", 0.03)(x >> 2, 0, z >> 2)));
    for (let y = -1.6; y < 0; y += V) A.box(-6.4, y, BZ - 0.5, 6.4, y + V, BZ - 0.4, (x, b) => pick(RK, x >> 2, b >> 1));
    for (const [x, c] of [[-3.75, "#d8402e"], [-1.3, "#f0607a"], [1.28, "#d8402e"], [4.6, "#f8f0e8"]]) { B.ball(x, 0.72, BZ - 0.16, 0.13, 0.12, 0.13, mix("#b8683a", 0.06)); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.03 + (i % 6) * 0.034; B.ball(x + Math.cos(a) * r, 0.85 + (5 - (i % 6)) * 0.035 + hash(i, 2) * 0.05, BZ - 0.16 + Math.sin(a) * r * 0.8, 0.04, 0.04, 0.04, i % 3 === 0 ? c : pick(LEAF, i, 4)); } }
    put(THREE, scene, oliveVox(4), 0.08, -5.6, -0.02, -0.9, 0.7);
    // the shrine with the icon of Christ and a red lamp
    const SX = 3.12, SZ = -1.15, shr = put(THREE, scene, shrineVox(), 0.034, SX, 0, SZ, -0.42), fr = new THREE.Group(); fr.position.copy(shr.position); fr.rotation.copy(shr.rotation); scene.add(fr);
    if (PROPS["christ-icon"]) { const g = PROPS["christ-icon"](THREE, {}).group, cs = [...PROPS["christ-icon"].vox().m.values()], ex = (i) => [Math.min(...cs.map((c) => c[i])) * 0.02, (Math.max(...cs.map((c) => c[i])) + 1) * 0.02], [xa, xb] = ex(0), [ya, yb] = ex(1), za = ex(2)[0], k = 0.54 / (yb - ya); g.scale.setScalar(k); g.position.set(-(xa + xb) / 2 * k - 0.017, 0.71 - ya * k, -0.1 - za * k); fr.add(g); }
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.06), new THREE.MeshBasicMaterial({ color: "#e83a30" })); lamp.position.set(0.17, 0.74, 0.16); fr.add(lamp); const lg = glowDisc(THREE, fr, "#ff9a50", 0.32, 0.55); lg.position.set(0.17, 0.78, 0.22);
    // the table with a white cloth, red stitching at its edge, and the prayer rope on it
    const TX = -3.75, TZ = 0.0, F = fineLayer(0.025), TY = 0.525; for (const a of [-0.36, 0.36]) for (const b of [-0.36, 0.36]) F.box(TX + a - 0.04, 0, TZ + b - 0.04, TX + a + 0.04, TY - 0.05, TZ + b + 0.04, mix("#7a5030", 0.08)); F.box(TX - 0.45, TY - 0.05, TZ - 0.45, TX + 0.45, TY, TZ + 0.45, (x, y, z) => { const e = Math.min(x - F.r(TX - 0.45), F.r(TX + 0.45) - 1 - x, z - F.r(TZ - 0.45), F.r(TZ + 0.45) - 1 - z); return y === F.r(TY) - 1 && e > 0 && e < 3 ? ((x + z) & 1 ? "#c23040" : "#fbf6ea") : pick(["#fbf6ea", "#f6f0e2", "#fdfaf2"], x >> 1, z >> 1); });
    for (const s of [0, 1, 2, 3]) for (let u = 0; u < 36; u++) for (let y = 0; y < 5; y++) { if (y === 0 && u % 2) continue; const x = s < 2 ? F.r(TX - 0.45) + u : s === 2 ? F.r(TX - 0.45) - 1 : F.r(TX + 0.45), z = s === 0 ? F.r(TZ + 0.45) : s === 1 ? F.r(TZ - 0.45) - 1 : F.r(TZ - 0.45) + u; F.set(x, F.r(TY) - 1 - (4 - y), z, y === 2 && u % 4 < 2 ? "#c23040" : "#fbf6ea"); }
    scene.add(F.mesh(THREE));
    const RV = 0.0118, big = ropeVox(), rm = big.mesh(THREE, RV), ring = new THREE.Group(); ring.add(rm); ring.rotation.x = -Math.PI / 2; ring.position.set(TX, TY + 2.2 * RV, TZ + 33 * RV); ring.rotation.z = 0.06; scene.add(ring);
    const spot = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), glowDisc(THREE, scene, "#ffcf60", 0.01, 0).material.clone()); spot.material.uniforms.c.value = new THREE.Color("#ffc850"); spot.renderOrder = 7; spot.userData.ignoreBounds = true; ring.add(spot);
    scene.add(aside(A.mesh(THREE), 2), B.mesh(THREE), aside(M.mesh(THREE, { cast: false }), 1), far.mesh(THREE, { cast: false, recv: false }), lamps.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#b08030") } }));
    clouds(THREE, scene, [[-3, 9.4, -31, 0.8], [15, 10.6, -31, 0.9], [-17, 11, -31, 0.9]], "#ffe0d0", "#8a6a70");
    scene.add(new THREE.HemisphereLight("#fff0ea", "#a898a0", 0.7)); const fill = new THREE.PointLight("#ffe6cc", 0.36, 12, 1.2); fill.position.set(0, 2.3, 4.6); scene.add(fill); sun(THREE, scene, "#ffdcac", 0.6, [-5, 8.5, 5.5], [0, 0, -0.8], 8);
    // small ropes that hang from their joined hands: colored wool (they are made in every color), so they show against a black habit
    const small = (wool, bead) => ropeVox({ n: 17, rx: 7.6, ry: 10, r: 1.25, wool, bead, foot: 12 }), held = {};
    [[WINE, "#e8c050"], [BLUE, "#e8c050"], [GRAY, "#c8323e"], [WINE, "#e8c050"]].forEach(([w, b], i) => { const g = held[`rope-${i + 1}`] = heldVox(THREE, scene, small(w, b), 0.01); g.userData.at = `m${i + 1}`; });
    let count = 0, t0 = null; const who = {}, hp = new THREE.Vector3(), marks = { m1: at(-1.82, -0.25, 0.22), m2: at(-0.6, -0.6, 0.08), m3: at(0.65, -0.6, -0.08), m4: at(1.9, -0.25, -0.22) };
    return {
      marks,
      shots: { wide: { pos: [0.05, 1.62, 5.0], look: [0.08, 1.35, -1.4] }, card: { pos: [0.05, 1.62, 5.4], look: [0.1, 1.55, -1.4] }, rope: { pos: [TX + 0.02, 1.62, TZ + 0.98], look: [TX + 0.02, 0.5, TZ + 0.06] } },
      solids: [[TX, TZ, 0.9, 0.9, 0.6], [SX, SZ, 0.95, 0.7, 2], [-5.6, -0.9, 0.5, 0.5, 2]], solidNames: ["the table", "the shrine", "the olive tree"],
      parts: { "rope.count": { fade: 0.4, set(k) { count = k; } } },
      tick(t, idle) {
        for (const g of Object.values(held)) { const k = g.userData.at, man = who[k] = who[k] || figureAt(THREE, scene, marks[k].pos), h = man && man.visible && joinedHands(THREE, man, hp); g.visible = !!h; if (h) { g.rotation.y = man.rotation.y; g.position.set(h.x + Math.sin(man.rotation.y) * 0.09, h.y - g.userData.box.y / 2 + 0.06, h.z + Math.cos(man.rotation.y) * 0.09); } }
        for (const { m, x, i } of mists) m.position.x = x + Math.sin(idle * 0.12 + i * 1.7) * 0.7;
        lg.material.uniforms.amt.value = 0.55 + Math.sin(idle * 7) * 0.05 + Math.sin(idle * 11.3) * 0.04;
        if (count < 0.01) t0 = null; else if (t0 == null) t0 = t; const u = t0 == null ? 0 : Math.max(0, t - t0) / 0.75, n = big.spots.length, i = Math.floor(u) % n, k = smooth((u - Math.floor(u) - 0.6) / 0.4), p = big.spots[i], q = big.spots[(i + 1) % n];
        spot.position.set((p[0] + (q[0] - p[0]) * k) * RV, (p[1] + (q[1] - p[1]) * k) * RV, 3.6 * RV); spot.material.uniforms.amt.value = count * 1.5;
      },
    };
  };

  // ───────── a walk in the golden woods ─────────
  const LEAVES = ["#e8a030", "#f0bc48", "#d8742c", "#c8502a", "#f4d060", "#b83e28"];
  const autumn = (seed, tones) => { const v = new Vox(), C = { "#7ab854": tones[0], "#5f9f48": tones[1], "#4a8a3e": tones[2], "#3a7236": tones[3] }; for (const [x, y, z, c] of treeVox(seed, tones[1]).m.values()) v.set(x, y, z, C[c] ? mix(C[c], 0.06)(x, y, z) : c); return v; };
  const birchVox = (seed = 1, H = 58) => { const v = new Vox(); for (let y = 0; y < H - 6; y++) { const x = Math.round(Math.sin(y * 0.05 + seed) * 1.6), r = y < 3 ? 2.3 : 1.7; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) <= r) v.set(x + a, y, b, hash(y >> 1, seed, (a + b) >> 1) > 0.86 ? "#3e3a38" : pick(["#f4f0e8", "#e8e2d6", "#fbf8f2"], a, y, b)); }
    for (let i = 0; i < 15; i++) { const cy = H * 0.42 + i * H * 0.042, a = i * 2.4 + seed, q = 6.5 * Math.sin(Math.PI * (0.2 + i / 15 * 0.75)), cx = Math.cos(a) * q, cz = Math.sin(a) * q, r = 3.4 + hash(i, seed) * 1.8; for (let x = -6; x <= 6; x++) for (let y = -5; y <= 5; y++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, y * 1.2, z); if (d <= r - hash(x + i, y, z) * 1.3 && d > r - 2.6) v.set(Math.round(cx) + x, Math.round(cy) + y, Math.round(cz) + z, pick(y > 0 ? ["#f8d85c", "#f0c440", "#fbe27c"] : ["#e0a830", "#d89a2a", "#ecb83c"], x, y, z)); } } return v; };
  SETS["autumn-walk"] = function (THREE, scene) {
    scene.background = new THREE.Color("#cfe2ee"); scene.fog = new THREE.Fog("#f4e2bc", 9, 34); skyPlane(THREE, scene, ["#fbe6b8", "#f0e6d0", "#cfe2ee", "#a8cfec"], -2, 16);
    const V = 0.1, A = fineLayer(V), B = fineLayer(0.05), far = fineLayer(0.4), way = (z) => Math.sin((z - 0.6) * 0.42) * 0.95 + (z < -6 ? (-6 - z) * 0.22 : 0), brook = (z) => 3.1 + Math.sin(z * 0.6) * 0.35;
    const PATH = ["#c8a478", "#bc986c", "#d2b086", "#b08c60"], GR = ["#9aa84c", "#8c9c44", "#a8b456", "#7e9040"];
    for (let i = -95; i < 95; i++) for (let k = -165; k < 45; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, p = Math.abs(x - way(z)) < 1.15 + Math.sin(z * 2.3) * 0.07, w = Math.abs(x - brook(z)) < 0.42 + Math.sin(z * 3.1) * 0.05; A.set(i, w ? -2 : -1, k, w ? (hash(i, 1, k >> 1) > 0.8 ? "#d4ecf4" : pick(["#6aa8c8", "#5c9cc0", "#7ab4d0"], i, k >> 1)) : p ? pick(PATH, i >> 1, 3, k >> 1) : pick(GR, i >> 1, 0, k >> 1));
      const lf = hash(i, 9, k); if (!w && lf > (p ? 0.95 : 0.7) && z > -11) { const c = LEAVES[Math.floor(hash(i, 8, k) * 6)], ox = (hash(i, 4, k) - 0.5) * 0.05; B.box(x + ox - 0.03, 0, z - 0.03, x + ox + 0.04, 0.03, z + 0.04, c); }
      if (!w && Math.abs(Math.abs(x - brook(z)) - 0.52) < 0.06 && k % 3 === 0) B.ball(x, 0.03, z, 0.13, 0.09, 0.12, pick(["#b4b0a4", "#a4a094", "#c4c0b4"], i, k)); }
    const MA = [autumn(3, ["#f4b440", "#e88a30", "#d06428", "#a84a24"]), autumn(7, ["#f08a3c", "#d85a2c", "#bc4026", "#943020"]), autumn(5, ["#f8d458", "#ecb438", "#d8942c", "#b87424"])], BI = [birchVox(1), birchVox(4, 64)];
    for (const [x, z, k, s] of [[-3.85, -2.6, 0, 0.082], [-5.7, -0.9, 1, 0.09], [4.7, -2.2, 1, 0.09], [-3.0, -6.4, 2, 0.085], [2.9, -5.6 - 0.6, 0, 0.085], [5.3, -6.9, 2, 0.095], [-5.6, -4.7, 0, 0.095], [-0.9, -10.6, 1, 0.09], [-4.8, -9.4, 1, 0.095], [4.0, -11.4, 0, 0.095], [-7.4, -7.4, 2, 0.1], [7.6, -4.6, 0, 0.095]]) put(THREE, scene, MA[k], s, x, -0.03, z, x * 1.3);
    for (const [x, z, k, s] of [[2.15, -3.7, 0, 0.072], [-1.75, -4.7, 1, 0.074], [-3.7, -3.9, 0, 0.078], [4.1, -4.3, 1, 0.075], [-2.2, -8.6, 0, 0.08], [2.2, -9.6, 1, 0.08], [6.3, -9.2, 0, 0.085], [-6.4, -2.2, 1, 0.08]]) put(THREE, scene, BI[k], s, x, -0.03, z, z);
    // a wooden cross by the path under a little roof, with flowers at its foot; a mossy log and red mushrooms
    const cx = -1.95, cz = -1.65, W = mix("#8a5c38", 0.1); B.box(cx - 0.06, 0, cz - 0.06, cx + 0.06, 1.55, cz + 0.06, W); B.box(cx - 0.34, 1.05, cz - 0.05, cx + 0.34, 1.17, cz + 0.05, W); for (let k = 0; k < 8; k++) for (const s of [-1, 1]) B.box(cx + s * k * 0.06 - 0.05, 1.78 - k * 0.05, cz - 0.17, cx + s * k * 0.06 + 0.05, 1.85 - k * 0.05, cz + 0.17, (x, y, z) => pick(["#a85638", "#984a30"], x, z >> 1)); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.06 + (i % 6) * 0.045; B.ball(cx + Math.cos(a) * r, 0.06 + (6 - i % 6) * 0.025, cz + 0.15 + Math.sin(a) * r * 0.6, 0.05, 0.05, 0.05, i % 2 ? pick(LEAF, i, 3) : ["#fbf6ee", "#b07ad0", "#e8574a"][i % 3]); }
    for (let x = 1.85; x < 2.55; x += 0.05) for (let a = 0; a < 20; a++) { const t = a / 20 * 6.283; B.box(x, 0.16 + Math.sin(t) * 0.15, -1.75 + Math.cos(t) * 0.15, x + 0.05, 0.21 + Math.sin(t) * 0.15, -1.7 + Math.cos(t) * 0.15, Math.sin(t) > 0.35 && hash(Math.round(x * 20), a) > 0.25 ? pick(["#7a9a44", "#6c8c3c"], a, 1) : pick(["#7a5636", "#6c4a2e", "#886240"], Math.round(x * 20), a)); }
    for (const [x, z, s] of [[1.72, -1.4, 1], [1.95, -1.28, 0.75], [-1.45, -1.35, 0.8], [-2.55, -1.1, 1]]) { B.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.12 * s, z + 0.03, "#f4ead8"); B.ball(x, 0.14 * s, z, 0.1 * s, 0.06 * s, 0.1 * s, (a, b, c) => (hash(a, b, c) > 0.82 ? "#fff8ee" : "#cc3428")); }
    far.box(-40, -0.6, -33, 40, -0.15, 6, (x, y, z) => pick(GR, x >> 1, 2, z >> 1)); for (const [hx, hz, hw, hh] of [[-15, -23, 13, 5.4], [14, -24, 14, 6.2], [0, -28, 18, 6.6]]) { root.LessonCore.voxels.farHill(far, hx, 0, hz, hw, hh, 3, (x, y, z) => pick(["#c89a4c", "#d0a454", "#bc8c44"], x >> 1, y, z >> 1)); for (let i = 0; i < 70; i++) { const a = hash(i, hw, 3) * 2 - 1, b = hash(i, hh, 4), y = hh * Math.sqrt(Math.max(0, 1 - a * a)) * b; far.ball(hx + a * hw, y + 0.3, hz + 3 * Math.sqrt(Math.max(0, 1 - a * a - (y / hh) ** 2)), 0.95, 0.95, 0.8, (p, q, r) => pick([["#e0a040", "#ecb450"], ["#c8602e", "#d87038"], ["#8a9a48", "#96a654"]][i % 3], p, q, r)); } }
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; scene.add(root.LessonCore.voxels.drain(THREE, A, ["#d4ecf4", "#6aa8c8", "#5c9cc0", "#7ab4d0"], { deep: "#3f86ac", light: "#80bcd6", flow: [0.02, 0.3], fine: 1.7 })); scene.add(aside(A.mesh(THREE)), B.mesh(THREE), land);
    const fall = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.055), new THREE.MeshLambertMaterial({ color: LEAVES[i % 6] })); m.userData.ignoreBounds = true; scene.add(m); return { m, x: (i % 2 ? 1.75 : -2.1) + (i % 2 ? 1 : -1) * hash(i, 41) * 2.4, z: -3.8 + hash(i, 42) * 3.0, p: hash(i, 43), s: 0.07 + hash(i, 44) * 0.05 }; });
    const hop = root.LessonCore.critters ? root.LessonCore.critters(THREE, scene, [{ is: "rabbit-a", from: [-3.4, 0, -5.4], to: [2.2, 0, -5.8], first: 1, every: 13 }]) : () => {};
    scene.add(new THREE.HemisphereLight("#fff6e4", "#b89a68", 0.74)); const fill = new THREE.PointLight("#ffeccc", 0.28, 11, 1.2); fill.position.set(0, 2.2, 4.2); scene.add(fill); sun(THREE, scene, "#ffe6b4", 0.62, [3.4, 9, 5], [0, 0, -1.2], 8);
    return { marks: { "far-1": at(-1.0, -3.6, 0.2), "far-2": at(0.05, -3.55, 0.2), "near-1": at(-0.72, -0.2, 0.14), "near-2": at(0.5, -0.1, -0.12) }, shots: { wide: { pos: [0.0, 1.4, 3.9], look: [-0.05, 1.0, -1.3] } },
      solids: [[cx, cz, 0.4, 0.4, 1.8]], solidNames: ["the wooden cross"],
      tick(t, idle) { hop(idle); for (const q of fall) { const k = (q.p + idle * q.s) % 1; q.m.position.set(q.x + Math.sin(idle * 0.9 + q.p * 20) * 0.2 + (q.x < 0 ? -k : k) * 0.3, 3.3 * (1 - k) + 0.04, q.z); q.m.rotation.set(idle * 1.4 + q.p * 6, q.p * 5, Math.sin(idle * 1.1 + q.p * 8)); q.m.scale.setScalar(Math.min(1, k * 8, (1 - k) * 8) || 0.01); } } };
  };

  // ───────── a stormy night, safe at home ─────────
  SETS["storm-night"] = function (THREE, scene) {
    const base = SETS["living-room"](THREE, scene, { cat: true }), wx = -0.95, WZ = -2.6; scene.background = new THREE.Color("#101a34");
    scene.traverse((o) => { if (o.isHemisphereLight) { o.intensity = 0.4; o.color.set("#c4ccf0"); o.groundColor.set("#7a6450"); } else if (o.isDirectionalLight) { o.intensity = 0.2; o.color.set("#ffd9a4"); } else if (o.isPointLight) { o.intensity = 0.85; o.color.set("#ffc888"); } });
    // the dark behind the glass, rain running down, now and then a far-off flash of light (soft, no bang)
    const pane = (c, a, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false })); m.position.set(wx, 1.7, z); m.userData.ignoreBounds = true; scene.add(m); return m; };
    pane("#0e1836", 0.76, -2.96).renderOrder = 1; const flash = pane("#b8c8ff", 0, -2.94); flash.renderOrder = 2;
    const N = 70, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.01, 0.16, 0.01), new THREE.MeshBasicMaterial({ color: "#a8c0e8", transparent: true, opacity: 0.6, depthWrite: false }), N), M4 = new THREE.Matrix4(); rain.frustumCulled = false; rain.userData.ignoreBounds = true; rain.renderOrder = 3; scene.add(rain);
    // a standing lamp beside the sofa
    const G = fineLayer(0.025), S = fineLayer(0.025), lx = 0.42, lz = -2.2; G.ball(lx, 0.02, lz, 0.17, 0.035, 0.17, "#6a4528"); G.box(lx - 0.025, 0.02, lz - 0.025, lx + 0.025, 1.3, lz + 0.025, "#8a5a34"); for (let y = 0; y < 14; y++) { const r = 0.25 - y * 0.008; for (let a = -11; a <= 10; a++) for (let b = -11; b <= 10; b++) { const d = Math.hypot(a + 0.5, b + 0.5) * 0.025; if (d < r && d > r - 0.04) S.set(S.r(lx) + a, S.r(1.25) + y, S.r(lz) + b, y === 0 || y === 13 ? "#f0c060" : "#ffe2a0"); } }
    scene.add(G.mesh(THREE), S.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#a87830") } })); const L = new THREE.PointLight("#ffc070", 0.85, 6, 1.3); L.position.set(lx, 1.45, lz + 0.75); scene.add(L); const hl = glowDisc(THREE, scene, "#ffb860", 0.85, 0.42); hl.position.set(lx, 1.42, lz + 0.32);
    return { ...base, shots: { ...base.shots, safe: { pos: [-0.5, 1.5, 2.65], look: [-0.62, 0.7, -1.7] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); for (let i = 0; i < N; i++) { const k = (idle * (0.9 + hash(i, 3) * 0.4) + hash(i, 1)) % 1; rain.setMatrixAt(i, M4.makeTranslation(wx - 1.0 + hash(i, 2) * 2.0, 2.6 - k * 1.8, -2.86 + hash(i, 4) * 0.08)); } rain.instanceMatrix.needsUpdate = true; const f = idle % 5.5; flash.material.opacity = 0.32 * smooth((f - 1.2) / 0.25) * (1 - smooth((f - 1.5) / 0.9)); } };
  };

  // ───────── waiting for the bus in the snow ─────────
  const shelterVox = () => {
    const v = new Vox(), P = "#2f6a5a", P2 = "#3a7a68", SN = ["#f4f8fc", "#eaf1f8", "#fbfdff"];
    for (const x of [-20, 19]) { v.box(x, 0, -9, x, 41, -9, P); v.box(x, 0, 9, x, 41, 9, P); v.box(x, 6, -8, x, 6, 8, P2); v.box(x, 40, -8, x, 40, 8, P2); }
    v.box(-19, 6, -9, 18, 6, -9, P2); v.box(-19, 38, -9, 18, 38, -9, P2); v.box(-1, 7, -9, 0, 37, -9, P2);
    for (let z = -11; z <= 12; z++) { const y = 42 + Math.round(2.4 * Math.cos(z / 12 * 1.4)); for (let x = -22; x <= 21; x++) { v.set(x, y, z, P); if (z < 12) for (let k = 1; k <= 1 + Math.round(hash(x >> 1, z >> 1) * 1.4); k++) v.set(x, y + k, z, pick(SN, x, k, z)); } }
    for (let x = -14; x <= 13; x++) for (let y = 0; y < 6; y++) v.set(x, 36 + y, 12, y === 0 || y === 5 || x === -14 || x === 13 ? "#ffffff" : "#2f6fc0");                                  // the sign over the front, a little bus on it
    for (let x = -6; x <= 5; x++) for (let y = 1; y <= 4; y++) v.set(x, 36 + y, 13, y === 3 && x % 3 !== 0 ? "#8ac8f0" : y === 1 && (x === -4 || x === 3) ? "#22252c" : "#ffd23c");
    return v;
  };
  if (asProp) PROPS["bus-shelter"] = asProp(shelterVox, 0.05);
  const street = SETS["mercy-street"];                                     // wrapped, not changed: only with `stop: true` (its name brings his town houses along)
  if (street) SETS["mercy-street"] = function (THREE, scene, opts = {}) {
    const base = street(THREE, scene, opts); if (!opts.stop) return base;
    put(THREE, scene, shelterVox(), 0.05, 1.72, 0, -2.12);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.55), new THREE.MeshBasicMaterial({ color: "#cfe8f4", transparent: true, opacity: 0.2, depthWrite: false })); glass.position.set(1.72, 1.1, -2.64); scene.add(glass);
    return { ...base, marks: { ...base.marks, "wait-1": at(1.12, -1.12, 0.2), "wait-2": at(2.22, -1.05, -0.25) }, shots: { ...base.shots, stop: { pos: [1.75, 1.4, 3.0], look: [1.7, 0.86, -1.6] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
