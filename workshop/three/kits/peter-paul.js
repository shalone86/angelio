// "Saints Peter and Paul in Rome" (The Church Through the Ages, lesson 2, Dec 2026). Loaded last: after how-we-live (its fine-block tools),
// jesus-prayer (the date palm) and the-church (the keys, Saint Peter's Square). Places and props only: the people are his.
//   SETS["peter-shore"]      the lake where Jesus called Peter (how-we-live.js `beatitude-hill`). Marks: jesus-in, jesus, peter, andrew. Shot: call.
//   SETS["peter-keys"]       the-church.js `keys-hill` with one shot more (card).
//   SETS["peters-square"]    the-church.js `rome-square` with one shot more (card).
//   SETS["damascus-road"]    the road to Damascus (Acts 9:1-19): golden fields, orchards and palms, the white city with its gate, snowy Mount
//                            Hermon. Marks: paul-in, paul, with-in-1, with-in-2, with-1, with-2 (the men who traveled with him), helper-in, helper
//                            (Ananias, who comes from the city; he starts outside the picture), risen (in the
//                            light). Shots: wide, card. Part damascus.light: the land grows dim and the light from heaven shines down.
//                            Part damascus.blind: the eyes of the man at the mark `paul` are shut.
//   SETS["paul-harbor"]      a harbor of the Mediterranean: a stone quay, a Roman trading ship, a town on the hill across the bay with a temple
//                            and a lighthouse. Marks: paul, h1…h4 (listeners), k1, k2 (children). Shots: wide, card.
//   SETS["paul-letter"]      a small room at night, lit by oil lamps: a table with a long letter on it, scrolls in the wall, the moon in the
//                            window. Marks: paul (sitting: `paul-writing`), friend, friend-2. Shots: wide, letter. Part letter.ink: the lines
//                            of the letter come one by one.
//   SETS["old-rome"]         a street of Rome about the year 60: a temple on its steps, tall houses with shops, an aqueduct, umbrella pines.
//                            Marks: peter-in, paul-in, peter, paul, r1…r4 (the Christians of Rome). Shots: wide, two. Part rome.glory: the sky
//                            turns gold and light comes down.
//   SETS["apostles-icon"]    the old icon of Saints Peter and Paul embracing, as a place: a blue arch with gold stars in a gold frame, candles,
//                            the keys and a letter before it. Marks: peter, paul. Shots: wide, card.
//   PROPS["roman-ship"], ["amphora"], ["paul-scroll"], ["oil-lamp"], ["umbrella-pine"], ["roman-temple"]: each with a .vox for his Drawings
//                            checklist. PROPS["icon-arch"] (the frame of the icon) for the thumbnail.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, sun, asProp, hash, treeVox, cypressVox, oliveVox, jarVox, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const mod = (a, n) => ((a % n) + n) % n, clamp = (k) => Math.min(1, Math.max(0, k)), smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const toward = (x, z, tx, tz, k = 1) => Math.atan2(tx - x, tz - z) * k;
  const GOLD = ["#e2b444", "#d8a838", "#ecc258"];
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  /** The far hills a little off the grid of the houses on them, so that no roof lies in the same plane as the grass (it would flicker). */
  const offGrid = (m) => { m.position.set(0.033, -0.055, -0.037); return m; };
  /** The sky from the horizon up, `cols` low to high, not touched by fog. set(k) goes over to the colors of `cols2`. */
  const skyPlane = (THREE, scene, cols, cols2 = cols, y0 = -6, y1 = 17, z = -36) => {
    const g = new THREE.PlaneGeometry(96, y1 - y0, 1, 40), P = g.attributes.position, C = new THREE.Color(), D = new THREE.Color(), c1 = [], c2 = [];
    const fill = (list, out) => { for (let i = 0; i < P.count; i++) { const k = (P.getY(i) / (y1 - y0) + 0.5) * (list.length - 1), a = Math.min(list.length - 2, Math.floor(k)); C.set(list[a]).lerp(D.set(list[a + 1]), k - a); out.push(C.r, C.g, C.b); } };
    fill(cols, c1); fill(cols2, c2); const attr = new THREE.BufferAttribute(new Float32Array(c1), 3); g.setAttribute("color", attr);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); m.position.set(0, (y0 + y1) / 2, z); m.userData.ignoreBounds = true; scene.add(m);
    let was = 0; return { mesh: m, set(k) { if (Math.abs(k - was) < 0.002) return; was = k; for (let i = 0; i < c1.length; i++) attr.array[i] = c1[i] + (c2[i] - c1[i]) * k; attr.needsUpdate = true; } };
  };
  /** A soft round glow that faces the front. */
  const glowDisc = (THREE, scene, color, r, amt) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, amt: { value: amt } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float a = amt * pow(max(0.0, 1.0 - length(u)), 2.0); gl_FragColor = vec4(c * a, a); }" }));
    m.userData.ignoreBounds = true; m.renderOrder = 6; scene.add(m); return m;
  };
  /** Rays of light that fan down from a point high up: soft at the edges, fading toward the ground. */
  const rays = (THREE, scene, { x, y, z, len = 7, spread = 0.5, n = 7, color = "#fff0c0" }) => {
    const all = [], mk = (w) => { const g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position; p.setXY(0, -0.12 * w, 0); p.setXY(1, 0.12 * w, 0); p.setXY(2, -w, -len); p.setXY(3, w, -len); return g; };
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(mk(0.32 + hash(i, 3) * 0.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, amt: { value: 0 } },
        vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float e = smoothstep(0.0, 0.5, u.x) * smoothstep(1.0, 0.5, u.x); float a = amt * e * (0.15 + 0.85 * u.y); gl_FragColor = vec4(c * a, a); }" }));
      m.position.set(x, y, z + i * 0.012); m.rotation.z = (i / (n - 1) - 0.5) * 2 * spread; m.userData.ignoreBounds = true; m.renderOrder = 5; scene.add(m); all.push(m);
    }
    return { set(k, idle) { all.forEach((m, i) => { m.visible = k > 0.01; m.material.uniforms.amt.value = k * (0.34 + 0.12 * Math.sin(idle * 0.7 + i * 2.1)); m.rotation.z = (i / (n - 1) - 0.5) * 2 * spread + Math.sin(idle * 0.16 + i) * 0.03; }); } };
  };
  const clouds = (THREE, scene, list, color = "#ffffff", glow = "#8a94a0") => { const L = fineLayer(0.4); for (const [x, y, z, s] of list) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) L.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, color); const m = L.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color(glow) } }); scene.add(m); return m; };
  /** The person standing at a place in a set: his group, found by the lids of his eyes. */
  const figureAt = (THREE, scene, [x, , z]) => { const wp = new THREE.Vector3(); let man = null; scene.traverse((o) => { if (man || o.userData.top == null || !o.userData.w || !o.userData.h) return; let g = o; while (g.parent && g.parent !== scene) g = g.parent; g.getWorldPosition(wp); if (Math.hypot(wp.x - x, wp.z - z) < 0.3) man = g; }); return man; };
  const flat = (tones, a = 1, b = 1) => (x, y, z) => pick(tones, x >> a, y >> b, z >> a);

  // ───────── the things ─────────
  // a clay amphora: a pointed foot, a round belly, a narrow neck and two handles
  const amphoraVox = (clay = ["#c0703e", "#b46636", "#cc7c48"]) => {
    const v = new Vox(), R = [1, 1, 2, 3, 4, 5, 6, 6, 7, 7, 7, 7, 7, 6, 6, 5, 4, 3, 2, 2, 2, 2, 2, 3, 3];
    R.forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d <= r + 0.3 && (d > r - 1.7 || y === 0)) v.set(x, y, z, y === 14 || y === 12 ? "#7e3e20" : y === 13 && Math.floor(Math.atan2(z, x) * 4) & 1 ? "#f0dcb4" : pick(clay, x >> 1, y >> 1, z >> 1)); } });
    for (const s of [-1, 1]) for (const [x, y] of [[3, 22], [4, 22], [5, 21], [6, 20], [6, 19], [6, 18], [6, 17], [6, 16]]) v.box(s * x, y, -1, s * x, y, 0, "#a65a30");
    return v;
  };
  // an oil lamp of red clay, its flame at the spout
  const lampBody = () => {
    const v = new Vox(), C = ["#b8643a", "#ac5a32", "#c47044"];
    for (let y = 0; y < 6; y++) { const r = [4, 6, 7, 7, 6, 4][y]; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.hypot(x, z) <= r + 0.3) v.set(x, y, z, y === 4 && Math.hypot(x, z) > 4 ? "#e0b068" : y === 5 && Math.hypot(x, z) < 1.6 ? "#3a2418" : pick(C, x >> 1, y, z >> 1)); }
    for (let k = 0; k < 6; k++) for (let y = 1; y < 5; y++) for (let z = -2; z <= 2; z++) if (Math.abs(z) < 3 - (k > 3 ? 1 : 0)) v.set(7 + k, y, z, k === 5 && y === 4 ? "#3a2418" : pick(C, k, y, z));
    for (let y = 1; y <= 5; y++) for (let k = 0; k < 4; k++) if (k === 3 || y === 1 || y === 5) v.box(-8 - k, y, -1, -8 - k, y, 0, C[1]);
    return v;
  };
  const flameVox = () => { const v = new Vox(); [[1.4, "#ff9a2a"], [2.2, "#ffb03a"], [2.4, "#ffc850"], [2, "#ffd86a"], [1.6, "#ffe48a"], [1, "#fff0b0"], [0.6, "#fff8dc"]].forEach(([r, c], y) => { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, Math.hypot(x, z) < r - 1 ? "#fff4c0" : c); }); return v; };
  const oilLamp = (THREE, parent, x, y, z, ry = 0, V = 0.014, light = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.add(lampBody().mesh(THREE, V)); const f = flameVox().mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); f.castShadow = false; f.position.set(11 * V, 5 * V, 0); g.add(f); parent.add(g);
    const p = new THREE.Vector3(11 * V, 8 * V, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry), h = glowDisc(THREE, parent, "#ffb45a", 0.42, 0.75); h.position.set(x + p.x, y + p.y, z + p.z + 0.05);
    let l = null; if (light) { l = new THREE.PointLight("#ffbe70", light, 6, 1.3); l.position.set(x + p.x, y + p.y + 0.35, z + p.z + 0.25); parent.add(l); }
    return (idle) => { const k = Math.sin(idle * 7 + x * 9) * 0.05 + Math.sin(idle * 11.3 + x) * 0.04; f.scale.set(1 - k, 1 + k * 1.6, 1 - k); h.material.uniforms.amt.value = 0.75 + k; if (l) l.intensity = light * (1 + k * 0.6); };
  };
  // Paul's letter: a scroll half open, lines of brown ink
  const scrollVox = () => {
    const v = new Vox(), P = ["#f3e6c2", "#eedfb6", "#f8edd0"];
    for (let y = 6; y <= 45; y++) for (let x = -20; x <= 20; x++) { const line = y > 11 && y < 41 && mod(y, 4) === 0 && Math.abs(x) < 16 && !(y === 12 && x > 2), word = line && hash(Math.floor((x + y * 3) / (3 + mod(y, 3))), y) > 0.16 && mod(x + y * 3, 3 + mod(y, 3)) !== 0; v.set(x, y, 0, word ? pick(["#5a3a22", "#6a4628"], x, y) : pick(P, x >> 2, y >> 2)); v.set(x, y, -1, "#e4d3a4"); }
    for (const cy of [3, 48]) for (let x = -23; x <= 23; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(y, z), rod = Math.abs(x) > 20; if (d <= (rod ? 1.6 : 4.2) && (d > 2.4 || rod || Math.abs(x) === 20)) v.set(x, cy + y, z, rod ? (Math.abs(x) === 23 ? "#d8a838" : "#8a5a30") : Math.abs(x) === 20 && Math.floor(d) % 2 ? "#c8b07a" : pick(P, x >> 2, y, z)); }
    return v;
  };
  // an umbrella pine of Rome: a tall bare trunk, its branches open at the top like an umbrella
  const pineVox = (seed = 1, H = 40) => {
    const v = new Vox(), bark = mix("#8a5c3e", 0.12), bend = (y) => Math.round(Math.sin(y / H * 1.6 + seed) * 2);
    for (let y = 0; y < H; y++) { const r = y < 4 ? 2.4 : 1.7; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) <= r) v.set(bend(y) + x, y, z, bark); }
    const X = bend(H); for (let i = 0; i < 9; i++) { const a = i * 0.7 + seed; for (let k = 0; k < 12; k++) v.set(X + Math.round(Math.cos(a) * k), H - 5 + Math.round(k * 0.65), Math.round(Math.sin(a) * k), bark); }
    for (let i = 0; i < 11; i++) { const a = i * 2.4 + seed, q = i ? 5 + hash(i, seed) * 9 : 0, cx = X + Math.cos(a) * q, cz = Math.sin(a) * q, r = 7 + hash(i, seed, 2) * 3; for (let x = -11; x <= 11; x++) for (let y = -3; y <= 5; y++) for (let z = -11; z <= 11; z++) { const d = Math.hypot(x / r, y / (y < 0 ? 2.4 : 4.6), z / r); if (d > 1 - hash(x + i, y, z) * 0.16 || d < 0.55) continue; v.set(Math.round(cx) + x, H + 5 + y, Math.round(cz) + z, pick(y > 1 ? ["#6c9a50", "#7aa85a", "#5f8c46"] : ["#42703a", "#4c7c40", "#386232"], x >> 1, y, z >> 1)); } }
    return v;
  };
  // a round-bellied trading ship like the ones Paul sailed on: planks, a painted eye, a goose's head at the stern, a square sail
  const shipVox = () => {
    const v = new Vox(), PL = ["#9a6a3c", "#8e6034", "#a67444", "#925f36"], L = 30;
    const bottom = (u) => Math.round(7 * Math.abs(u) ** 3), top = (u) => 12 + Math.round((u < 0 ? 8 : 6) * Math.abs(u) ** 2.4), half = (u) => 9 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.7));
    for (let x = -L; x <= L; x++) { const u = x / (L + 0.5), b = bottom(u), t = top(u), w = half(u);
      for (let y = b; y <= t; y++) { const k = (y - b) / (t - b), r = w * (0.42 + 0.58 * Math.sqrt(k)), R = Math.round(r); for (let z = -R; z <= R; z++) { const shell = Math.abs(z) >= R - 1 || y === b, deck = y === t - 4; if (!shell && !deck) continue; if (deck && !shell) { v.set(x, y, z, mod(z, 3) === 0 ? "#b08a58" : "#c49c66"); continue; } const d = t - y; v.set(x, y, z, d === 0 ? "#d8b078" : d === 3 ? "#c23a2c" : d === 4 ? "#f0dcae" : y < 5 ? pick(["#4a3a34", "#54423a"], x >> 2, y) : pick(PL, x >> 3, y, z > 0 ? 1 : 2)); } } }
    for (const s of [-1, 1]) for (let a = -2; a <= 2; a++) for (let b = -1; b <= 2; b++) if (Math.hypot(a, b * 1.3 - 0.6) < 2.4) { const X = 24 + a, u = X / (L + 0.5), t = top(u), b0 = bottom(u), y = t - 7 + b, R = Math.round(half(u) * (0.42 + 0.58 * Math.sqrt((y - b0) / (t - b0)))); v.set(X, y, s * (R + 1), Math.hypot(a, b - 0.5) < 1.2 ? "#2a4a8a" : "#fbf6ea"); }   // the painted eye by the bow
    [[-30, 21], [-31, 22], [-31, 23], [-32, 24], [-32, 25], [-32, 26], [-31, 27], [-30, 28], [-29, 28], [-28, 27], [-27, 27]].forEach(([x, y], i) => v.box(x, y, -1, x + (i < 9 ? 1 : 0), y, 0, i > 8 ? "#e8703a" : pick(GOLD, i, 1)));   // the goose's neck and head
    for (let x = -27; x <= -17; x++) for (let z = -5; z <= 5; z++) for (let y = 12; y <= 19; y++) { const e = x === -27 || x === -17 || Math.abs(z) === 5; if (e) v.set(x, y, z, y > 14 && y < 18 && (mod(x, 4) === 1 || mod(z, 4) === 2) ? "#4a3222" : pick(["#e8d8b4", "#dfcda6"], x, y)); }   // the little cabin, with a tiled roof
    for (let k = 0; k < 5; k++) for (let x = -28; x <= -16; x++) for (const z of [-6 + k, 6 - k]) v.set(x, 20 + k, z, mod(x, 2) ? "#b8583a" : "#c46846"); for (let x = -28; x <= -16; x++) for (const z of [-1, 0, 1]) v.set(x, 25, z, "#a04a30");
    v.box(1, 8, -1, 2, 60, 0, mix("#7a5030", 0.08)); v.box(-19, 52, 1, 22, 53, 1, mix("#8a5a34", 0.08));                                  // mast and yard
    for (let y = 25; y <= 51; y++) for (let x = -17; x <= 20; x++) { const k = (51 - y) / 26, z = 2 + Math.round(4.4 * Math.sin(Math.PI * (0.12 + k * 0.8)) * (1 - ((x - 1.5) / 24) ** 2)); const seam = mod(x + 17, 8) === 0 || y === 34 || y === 43, edge = x < -14 || x > 17; for (let q = 0; q < 2; q++) v.set(x, y, z - q, edge ? "#c8483a" : seam ? "#dccba0" : pick(["#f8efd8", "#f3e8cc", "#fbf4e2"], x >> 2, y >> 2)); }
    const rope = (x0, y0, x1, y1, z = 0) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const X = Math.round(x0 + (x1 - x0) * i / n), Y = Math.round(y0 + (y1 - y0) * i / n); if (!v.m.has(`${X},${Y},${z}`)) v.set(X, Y, z, "#c8ac72"); } };
    rope(2, 59, 29, 18, -1); rope(1, 59, -29, 21, -1); v.box(1, 61, -1, 2, 61, 0, "#e2b444"); for (let k = 0; k < 7; k++) v.box(-1 - k, 58 - (k >> 2), -1, -1 - k, 60, -1, k % 2 ? "#d84a3a" : "#e86a4a");                          // ropes, and a pennant
    for (let y = 1; y <= 20; y++) v.box(-26 - Math.round((20 - y) * 0.25), y, 8, -25 - Math.round((20 - y) * 0.25), y, 8, "#7a5030"); v.box(-33, 1, 8, -29, 6, 8, "#8a5a34");                                          // the steering oar
    for (const [x, z] of [[9, 3], [13, 4], [9, -3], [14, -2], [18, 2]]) { v.box(x - 1, 9, z - 1, x + 1, 14, z + 1, pick(["#c0703e", "#b46636"], x, z)); v.box(x, 15, z, x, 17, z, "#c0703e"); }                                   // jars on deck
    return v;
  };
  // a Roman temple: a high base with steps, tall white columns, a carved gable, a tiled roof
  const templeVox = () => {
    const v = new Vox(), M = ["#f6f0e2", "#efe7d4", "#faf6ec", "#e8dec8"], X = 26, D = 34;
    for (let y = 0; y < 8; y++) { v.box(-X, y, -D, X, y, -6, y === 7 || y === 0 ? "#fbf7ec" : M[3]); v.box(-X + 6, y, -5, X - 6, y, 2 + (7 - y), (x, b, z) => (z >= 1 + (7 - y) ? "#fbf7ec" : pick(M, x >> 3, b, z))); for (const s of [-1, 1]) v.box(s * X - (s > 0 ? 5 : 0), y, -5, s * X + (s < 0 ? 5 : 0), y, 6, y === 7 ? "#fbf7ec" : pick(M, y, s + 1)); }
    const col = (cx, cz) => { for (let y = 8; y < 36; y++) { const cap = y > 32 || y < 10, r = cap ? 2.6 : 1.9; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (cap ? Math.max(Math.abs(x), Math.abs(z)) <= 2 : Math.hypot(x, z) <= r) v.set(cx + x, y, cz + z, y === 33 ? "#e2b85a" : !cap && mod(Math.round(Math.atan2(z, x) * 4), 2) ? "#e6dcc6" : "#fbf7ec"); } };
    for (let i = 0; i < 6; i++) col(-23 + Math.round(i * 9.2), -3 - 4); for (const s of [-1, 1]) for (const z of [-16, -25]) col(s * 23, z);
    v.box(-20, 8, -D + 2, 20, 35, -16, (x, y, z) => (z === -16 && Math.abs(x) <= 5 && y < 28 ? (Math.abs(x) === 5 || y === 27 ? "#fbf7ec" : x === 0 ? "#5a3820" : mod(y, 6) === 0 ? "#d8a838" : "#8a5a30") : pick(M, (x + (y >> 2) * 3) >> 3, y >> 2, z >> 3)));                                                    // the inner house, with bronze-studded doors
    v.box(-X, 36, -D, X, 39, -4, (x, y, z) => (y === 36 ? "#e8dec8" : y === 39 ? "#fbf7ec" : z === -4 && mod(x, 7) < 4 && y === 38 ? "#b84a3a" : z === -4 && mod(x, 7) < 4 ? "#3f6a9a" : "#f3ebd8"));
    for (let k = 0; k < 13; k++) { const w = X + 1 - k * 2; for (let x = -w; x <= w; x++) for (let z = -D - 1; z <= -3; z++) { const lip = Math.abs(x) >= w - 1; if (!lip && z < -4 && z > -D && k < 12) continue; v.set(x, 40 + k, z, lip ? (z === -3 || z === -4 ? "#fbf7ec" : pick(["#b8583a", "#c46846", "#a84e32"], x, z >> 1)) : z === -3 ? null : Math.hypot(x, k - 4) < 3.4 ? "#e2b444" : "#5a86b0"); if (!lip && z === -3) v.m.delete(`${x},${40 + k},${z}`); } }
    for (const [x, y] of [[0, 53], [-X, 40], [X, 40]]) v.box(x - 1, y, -4, x + 1, y + 3, -3, "#e2b444");
    return v;
  };
  if (asProp) { PROPS["roman-ship"] = asProp(shipVox, 0.045); PROPS.amphora = asProp(() => amphoraVox(), 0.03); PROPS["paul-scroll"] = asProp(scrollVox, 0.02); PROPS["oil-lamp"] = asProp(() => { const v = lampBody(); for (const [x, y, z, c] of flameVox().m.values()) v.set(11 + x, 5 + y, z, c); return v; }, 0.03); PROPS["umbrella-pine"] = asProp(() => pineVox(1), 0.06); PROPS["roman-temple"] = asProp(templeVox, 0.05); }

  // ───────── the lake where Jesus called Peter ─────────
  SETS["peter-shore"] = function (THREE, scene, opts) {
    const base = SETS["beatitude-hill"](THREE, scene, opts);
    return { ...base, marks: { ...base.marks, "jesus-in": at(-1.75, -5.5, 1.2), jesus: at(-0.72, -4.8, 0.95), peter: at(0.55, -4.5, -0.6), andrew: at(1.75, -4.5, -0.55) }, shots: { ...base.shots, call: { pos: [0.85, 1.9, 0.6], look: [0.75, 0.92, -4.9] } } };
  };

  /** The hill where Jesus gives Peter the keys (the-church.js `keys-hill`), one shot more: both of them whole, the keys above the caption. */
  SETS["peter-keys"] = function (THREE, scene, opts) { const base = SETS["keys-hill"](THREE, scene, opts); return { ...base, shots: { ...base.shots, card: { pos: [0.05, 1.75, 5.2], look: [0.02, 0.95, -0.2] } } }; };

  /** Today's Saint Peter's Square (the-church.js `rome-square`), one shot more: the dome, with everybody's feet above the caption. */
  SETS["peters-square"] = function (THREE, scene, opts) { const base = SETS["rome-square"](THREE, scene, opts), w = base.shots.wide; return { ...base, shots: { ...base.shots, card: { pos: w.pos, look: [w.look[0], w.look[1] - 0.55, w.look[2]] } } }; };

  // ───────── the road to Damascus ─────────
  SETS["damascus-road"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8d4f0"); scene.fog = new THREE.Fog("#ecdcb8", 17, 56);
    const sky = skyPlane(THREE, scene, ["#fbe8bc", "#e8e4d0", "#b4dcf0", "#7cbcea", "#5ca4e0"], ["#b88a78", "#7c7498", "#4c5a90", "#34437c", "#263468"]);
    const V = 0.1, T = 0.05, A = fineLayer(V), B = fineLayer(T), C = fineLayer(V), far = fineLayer(0.4);
    // the road comes from the left, passes in front of us and bends away to the gate of the city, far off on the right
    const GX = 4.6, GZ = -13.4, way = (z) => (z > -0.9 ? 0 : 0.4 + (GX - 0.4) * smooth((-0.9 - z) / 11.5)), isRoad = (x, z) => (z < -0.75 && Math.abs(x - way(z)) < 0.95 + Math.sin(z * 2.3) * 0.08) || (z > -1.35 + Math.sin(x * 1.1) * 0.12 && z < 1.2 + Math.sin(x * 1.7) * 0.1);
    const GR = ["#c8b464", "#bca858", "#d4c072", "#b09c4e"], GN = ["#8cae58", "#80a24e", "#98ba62", "#769646"], ST = ["#e4cc9c", "#dac090", "#ecd6aa", "#d2b684"];
    for (let i = -125; i < 125; i++) for (let k = -140; k < 48; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, r = isRoad(x, z), flag = r && hash(i >> 2, 3, (k + ((i >> 2) & 1)) >> 1) > 0.76, wet = clamp((-z - 5) / 5) + (hash(i >> 2, 8, k >> 2) - 0.5) * 0.7 > 0.5; A.set(i, -1, k, r ? (flag ? pick(["#cdb890", "#c2ac82", "#d8c49e"], i >> 2, 1, k >> 1) : pick(ST, i >> 1, 3, k >> 1)) : pick(wet ? GN : GR, i >> 1, 0, k >> 1));
      if (!r && z > -9 && hash(i, 5, k) > 0.965) { const h = 0.1 + hash(i, 7, k) * 0.12; B.box(x - 0.02, 0, z - 0.02, x + 0.03, h, z + 0.03, wet ? "#6a9a44" : "#b89c48"); if (hash(i, 6, k) > 0.62) { const c = ["#e2483a", "#e2483a", "#f0d060", "#fbf6ee"][Math.floor(hash(i >> 3, 7, k >> 3) * 4)]; B.box(x - 0.05, h, z - 0.05, x + 0.05, h + 0.06, z + 0.05, c); } else if (!wet) B.box(x - 0.02, h, z - 0.02, x + 0.03, h + 0.1, z + 0.03, "#e8cc70"); } }
    // stones by the road, a milestone
    for (const [x, z, q] of [[-3.5, -2.0, 0.26], [-3.05, -2.25, 0.18], [3.6, -1.9, 0.22], [-5.2, 0.6, 0.2], [4.9, 1.6, 0.2], [2.75, 2.0, 0.12], [-2.5, 2.1, 0.13]]) B.ball(x, q * 0.4, z, q, q * 0.75, q * 0.85, (a, b, c) => pick(["#c4b498", "#b8a688", "#d0c2a8"], a >> 1, b >> 1, c >> 1), 0.12);
    // ── the city: a wall of pale cut stone with towers, the gate, white houses behind it, gardens all around
    const WALL = ashlar(["#f0e6d0", "#e8dcc2", "#f6eedc", "#e0d2b4"], "x", 3, 6), DARK = "#6a5a48";
    C.box(-3.4, 0, GZ - 0.4, 12.5, 2.3, GZ, (x, y, z) => WALL(x, y, z)); for (let x = -3.4; x < 12.4; x += 0.6) C.box(x, 2.3, GZ - 0.2, x + 0.3, 2.6, GZ, (a, b, c) => WALL(a, b, c));
    const tower = (x, w, h) => { C.box(x - w, 0, GZ - 0.6, x + w, h, GZ + 0.4, (a, b, c) => WALL(a + c, b, c)); C.box(x - w - 0.1, h - 0.3, GZ - 0.7, x + w + 0.1, h - 0.1, GZ + 0.5, "#e0d2b4"); for (let q = x - w; q < x + w; q += 0.4) C.box(q, h, GZ + 0.2, q + 0.2, h + 0.3, GZ + 0.4, "#f0e6d0"); C.box(x - 0.1, h - 1.2, GZ + 0.38, x + 0.1, h - 0.7, GZ + 0.45, DARK); };
    tower(-3.2, 0.6, 3.1); tower(0.6, 0.6, 3.1); tower(GX - 1.4, 0.6, 3.7); tower(GX + 1.4, 0.6, 3.7); tower(9.4, 0.6, 3.1);
    C.box(GX - 0.8, 2.2, GZ - 0.4, GX + 0.8, 2.9, GZ + 0.1, (x, y, z) => WALL(x, y, z)); for (let x = -7; x < 7; x++) for (let y = 0; y < 21; y++) { const d = y < 14 ? Math.abs(x + 0.5) : Math.hypot(x + 0.5, y - 13); if (d < 6.6) { C.set(C.r(GX) + x, y, C.r(GZ), d > 5.4 ? "#d8c49a" : "#5a4632"); if (d <= 5.4) for (let q = -4; q < 0; q++) C.del(C.r(GX) + x, y, C.r(GZ) + q); if (d <= 5.4) C.set(C.r(GX) + x, y, C.r(GZ) - 1, pick(["#6a523a", "#5e4832"], x, y)); if (d <= 5.4) C.del(C.r(GX) + x, y, C.r(GZ)); } }
    for (let i = 0; i < 24; i++) { const w = 0.8 + hash(i, 1) * 0.7, h = 2.4 + hash(i, 2) * 1.5 + (i % 3) * 0.55, x = -3.2 + i * 0.64, z = GZ - 1.4 - (i % 3) * 1.1, c = ["#fbf6ea", "#f4ecd8", "#fdf9f0", "#eee2c8"][i & 3]; C.box(x, 1.2, z - 1, x + w, h, z, (a, b, q) => mix(c, 0.03)(a >> 1, b >> 1, q >> 1)); C.box(x - 0.1, h, z - 1.1, x + w + 0.1, h + 0.1, z + 0.1, "#d8c49a"); if (i % 4 === 1) for (let k = 0; k < 5; k++) C.box(x + 0.1 + k * 0.1, h + 0.1 + k * 0.1, z - 0.9 + k * 0.05, x + w - 0.1 - k * 0.1, h + 0.2 + k * 0.1, z - 0.1 - k * 0.05, "#e6d6b2"); C.box(x + w / 2 - 0.1, h - 0.7, z, x + w / 2 + 0.1, h - 0.3, z + 0.06, i % 5 === 0 ? "#3f7a9a" : DARK); }
    const palm = PROPS["date-palm"]?.vox;
    if (palm) for (const [x, z, s, q] of [[-4.6, -9.4, 0.08, 1], [1.9, -12.2, 0.07, 2], [7.5, -11.6, 0.08, 3], [10.8, -10.2, 0.085, 4], [-7.4, -8.0, 0.085, 5]]) put(THREE, scene, palm(q), s, x, -0.02, z, q * 1.9);
    for (const [x, z, s, q] of [[-6.4, -6.0, 0.095, 2], [-2.6, -10.8, 0.08, 5], [6.6, -8.6, 0.085, 7], [8.4, -6.2, 0.1, 4]]) put(THREE, scene, treeVox(q, "#f0a040"), s, x, -0.02, z, q);
    for (const [x, z, q] of [[-0.6, -12.4, 1], [-1.4, -12.6, 2], [11.8, -12.4, 3], [8.4, -12.5, 6]]) put(THREE, scene, cypressVox(q, 46), 0.06, x, -0.02, z, q); put(THREE, scene, oliveVox(6), 0.085, -4.9, -0.02, -2.9, 0.7);
    // hills, and Mount Hermon with snow on its long top
    for (const [hx, hz, hw, hh, c] of [[-24, -29, 16, 5.2, "#d8c090"], [22, -29, 17, 5.6, "#d2b888"], [2, -30.5, 22, 4.6, "#dcc69a"]]) root.LessonCore.voxels.farHill(far, hx, -0.4, hz, hw, hh, 3.6, (x, y, z) => mix(mod(y, 5) === 0 ? "#c8ae7c" : c, 0.04)(x >> 2, y >> 1, z >> 2));
    for (let x = -62; x < 26; x++) { const X = x * 0.4, u = (X + 9) / 15, h = 8.8 * Math.max(0, 1 - Math.abs(u) ** 1.7) * (0.93 + 0.05 * Math.sin(X * 1.3) + 0.04 * Math.sin(X * 3.1 + 1)); for (let y = 0; y * 0.4 < h; y++) { const snow = y * 0.4 > 5.6 + Math.sin(X * 1.9) * 0.5 + Math.sin(X * 0.7) * 0.4; for (let q = 0; q < 2; q++) far.set(x, y, -81 + q, snow ? pick(["#ffffff", "#f2f6fc", "#e6eef8"], x, y) : mix("#a8a4bc", 0.04)(x >> 1, y >> 1, 1)); } }
    far.box(-44, -0.8, -35, 44, -0.15, 8, (x, y, z) => pick(GR, x >> 1, 2, z >> 1));
    const puffs = clouds(THREE, scene, [[-15, 11.5, -32, 1.0], [12, 12.2, -32, 1.1], [23, 10.4, -31, 0.9]]);
    const ground = A.mesh(THREE), land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; scene.add(aside(ground), B.mesh(THREE), C.mesh(THREE, { cast: false }), land);
    const hemi = new THREE.HemisphereLight("#f8f4ea", "#c8a868", 0.76); scene.add(hemi); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); const key = sun(THREE, scene, "#fff0cc", 0.6, [-3.0, 10, 6], [0, 0, -1.4], 9);
    // ── the light from heaven: rays from high up, a bright ring on the road, a soft glory around the Lord
    const RX = 1.5, RY = 0.95, RZ = -1.9, beam = rays(THREE, scene, { x: RX, y: 6.6, z: RZ - 0.5, len: 7.2, spread: 0.5, n: 9 }), glory = glowDisc(THREE, scene, "#fff0c0", 2.6, 0), core = glowDisc(THREE, scene, "#fff8e0", 5.2, 0); glory.position.set(RX, RY + 0.75, RZ - 0.55); core.position.set(RX * 0.8, 4.9, RZ - 0.8);
    const pool = glowDisc(THREE, scene, "#ffe8a8", 2.6, 0); pool.rotation.x = -Math.PI / 2; pool.position.set(0.1, 0.03, -0.1); const lamp = new THREE.PointLight("#fff0c8", 0, 9, 1.1); lamp.position.set(RX * 0.6, 2.7, 0.6); scene.add(lamp);
    const cloud = fineLayer(0.05); for (const [x, y, z, r] of [[0, 0, 0, 0.4], [-0.42, -0.04, 0.02, 0.28], [0.44, -0.03, 0.0, 0.3], [-0.2, 0.0, 0.24, 0.26], [0.24, 0.0, 0.24, 0.25], [0.74, -0.06, 0, 0.18], [-0.7, -0.07, 0.02, 0.18]]) cloud.ball(RX + x, RY - 0.27 + y, RZ + z, r, r * 0.42, r * 0.7, (a, b, c) => pick(["#ffffff", "#fff8ea", "#fdf2dc"], a >> 1, b >> 1, c >> 1), 0.12);
    const puff = cloud.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#8a7a58"), transparent: true, opacity: 0.94 } }); scene.add(puff);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-8, 3.9, -6], to: [8, 4.6, -7], first: 1, every: 24 }]) : () => {};
    let light = 0, blind = 0, man = null; const marks = { "paul-in": at(-4.9, 0.32, 1.5), paul: at(-0.85, 0.32, 0.85), "with-in-1": at(-6.3, -0.35, 1.5), "with-in-2": at(-7.5, 0.1, 1.5), "with-1": at(-2.05, -0.95, 0.7), "with-2": at(-3.0, -0.65, 0.85), "helper-in": at(5.6, 0.3, -1.5), helper: at(0.27, 0.36, -0.95), risen: at(RX, RZ, -0.38, RY) };
    return {
      marks, solids: [[-4.9, -2.9, 0.5, 0.5, 2]], solidNames: ["the olive tree"],
      shots: { wide: { pos: [-0.1, 1.72, 5.9], look: [-0.1, 1.28, -1.0] }, card: { pos: [-0.1, 1.72, 6.1], look: [0.0, 1.5, -1.0] } },
      parts: { "damascus.light": { fade: 0.9, set(k) { light = smooth(k); } }, "damascus.blind": { fade: 0.5, set(k) { blind = k; } } },
      tick(t, idle) {
        birds(idle); sky.set(light); beam.set(light * 1.15, idle); puff.visible = light > 0.05; puff.material.opacity = 0.94 * light;
        glory.material.uniforms.amt.value = light * (0.42 + Math.sin(idle * 1.3) * 0.05); core.material.uniforms.amt.value = light * 0.6; pool.material.uniforms.amt.value = light * 0.55; lamp.intensity = light * 0.85;
        hemi.intensity = 0.76 - light * 0.3; key.intensity = 0.6 - light * 0.34; scene.fog.color.set("#ecdcb8").lerp(new THREE.Color("#7c6c88"), light); puffs.visible = light < 0.6; puffs.material.color.setScalar(1 - light * 0.6);
        // after the light his eyes are shut: he cannot see (the engine's own blink lids, held down)
        man = man || figureAt(THREE, scene, marks.paul.pos);
        if (man && blind > 0.01) man.traverse((o) => { const u = o.userData; if (u.top == null || !u.w || !u.h) return; o.visible = true; o.scale.set(u.w, u.h * blind, 1); o.position.y = u.top - u.h * blind / 2; });
      },
    };
  };
  // ───────── the sea: one smooth surface with waves, the sky on it and sun glints (as his lake, kits/life-of-jesus.js) ─────────
  const sea = (THREE, scene, { w = 70, d = 34, x = 0, y = 0, z = 0, deep = "#1f6f9c", light = "#4fb0c8", sky = "#cfe9f6", haze = "#dcecf4", near = 18, far = 48 } = {}) => {
    const U = { t: { value: 0 }, deep: { value: new THREE.Color(deep) }, light: { value: new THREE.Color(light) }, sky: { value: new THREE.Color(sky) }, haze: { value: new THREE.Color(haze) }, near: { value: near }, far: { value: far } };
    const g = new THREE.PlaneGeometry(w, d, 180, 110); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U,
      vertexShader: `uniform float t; varying vec3 vP, vN; varying float vH, vD;
        void add(vec2 dir, float k, float sp, float a, vec2 p, inout float h, inout vec2 s){ float f = dot(dir, p) * k + t * sp; h += sin(f) * a; s += dir * k * cos(f) * a; }
        void main(){ vec4 q = modelMatrix * vec4(position, 1.0); vec2 p = q.xz, s = vec2(0.0); float h = 0.0;
          add(vec2(0.96, 0.28), 0.85, 1.3, 0.50, p, h, s); add(vec2(-0.42, 0.91), 1.15, 1.0, 0.34, p, h, s); add(vec2(0.70, -0.71), 2.1, 1.7, 0.15, p, h, s);
          q.y += h * 0.035; vH = h; vN = normalize(vec3(-s.x * 0.035, 1.0, -s.y * 0.035)); vP = q.xyz; vec4 v = viewMatrix * q; vD = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform float t, near, far; uniform vec3 deep, light, sky, haze; varying vec3 vP, vN; varying float vH, vD;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }
        void main(){ vec2 p = vP.xz; float e = 0.06, fade = 1.0 / (1.0 + vD * 0.06); vec2 q1 = p * 2.3 + vec2(t * 0.4, t * 0.26), q2 = p * 5.1 - vec2(t * 0.5, -t * 0.36);
          #define N(o) (noise(q1 + (o) * 2.3) * 0.7 + noise(q2 + (o) * 5.1) * 0.3)
          float n0 = N(vec2(0.0)); vec2 g = vec2(N(vec2(e, 0.0)) - n0, N(vec2(0.0, e)) - n0) / e; vec3 nn = normalize(vN - vec3(g.x, 0.0, g.y) * 0.17 * fade), v = normalize(cameraPosition - vP), sun = normalize(vec3(0.25, 0.62, -0.74));
          vec3 c = mix(deep, light, clamp(0.42 + vH * 0.32 + (n0 - 0.5) * 0.5, 0.0, 1.0)); c = mix(c, sky, clamp(0.05 + 0.8 * pow(1.0 - max(dot(nn, v), 0.0), 3.0), 0.0, 0.7));
          c += vec3(1.0, 0.96, 0.85) * pow(max(dot(reflect(-sun, nn), v), 0.0), 90.0) * 0.7; gl_FragColor = vec4(mix(c, haze, smoothstep(near, far, vD) * 0.8), 1.0); }` }));
    m.position.set(x, y, z); m.frustumCulled = false; scene.add(m); return (idle) => { U.t.value = idle; };
  };

  // ───────── the harbor ─────────
  SETS["paul-harbor"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a4d6f2"); scene.fog = new THREE.Fog("#dcecf4", 22, 60); skyPlane(THREE, scene, ["#f6eeda", "#dcecf0", "#acdaf2", "#7cc0ec", "#5caae4"]);
    const V = 0.1, T = 0.05, A = fineLayer(V), B = fineLayer(T), C = fineLayer(0.1), far = fineLayer(0.4), WY = -0.62, QZ = -1.75, waves = sea(THREE, scene, { y: WY, z: -18, d: 36 });
    // the quay: worn blocks of pale stone, a raised edge, the wall going down into the water with weed on it
    const SL = ["#ddcfb2", "#d2c3a4", "#e6dac0", "#cabb9c", "#d8c9aa"];
    for (let i = -85; i < 85; i++) for (let k = Math.round(QZ / V); k < 50; k++) { const row = Math.floor(k / 7), n = Math.floor((i + (row & 1 ? 6 : 0)) / 13), j = mod(k, 7) === 0 || mod(i + (row & 1 ? 6 : 0), 13) === 0; A.set(i, -1, k, j ? "#b4a486" : mix(pick(SL, n, row, 2), 0.02)(i >> 1, 0, k >> 1)); }
    B.box(-8.5, 0, QZ - 0.02, 8.5, 0.1, QZ + 0.34, (x, y, z) => (mod(x, 17) === 0 ? "#b0a082" : pick(SL, Math.floor(x / 17), 3, 1))); A.box(-8.5, -1.0, QZ - 0.1, 8.5, -0.1, QZ, (x, y) => (y < -4 ? pick(["#6a7a58", "#5c6e52", "#7a8862"], x >> 1, y) : mod(y, 4) === 0 || mod(x + (y & 4) * 2, 11) === 0 ? "#a89878" : pick(SL, x >> 3, y >> 2)));
    for (const x of [-4.25, -1.3, 3.1]) { B.box(x - 0.13, 0, QZ + 0.42, x + 0.13, 0.3, QZ + 0.68, mix("#a89a80", 0.05)); B.box(x - 0.17, 0.3, QZ + 0.38, x + 0.17, 0.38, QZ + 0.72, mix("#b8aa8e", 0.05)); B.box(x - 0.16, 0.12, QZ + 0.39, x + 0.16, 0.22, QZ + 0.71, (a, y) => (y & 1 ? "#d0b47c" : "#b89a62")); }
    // ── across the bay: hills with a town in steps, white walls and red roofs, a temple at the top, arches along the water
    for (const [hx, hz, hw, hh, c] of [[11, -26, 15, 7.4, "#94b070"], [-3, -30, 15, 4.6, "#a4bc84"], [-20, -31, 15, 6.8, "#a8bc90"], [28, -30, 13, 8.2, "#9cb47c"]]) root.LessonCore.voxels.farHill(far, hx, WY - 0.3, hz, hw, hh, 5, (x, y, z) => mix(y < -1 ? "#dcc898" : c, 0.06)(x >> 1, y, z >> 1));
    const RT = ["#c0603c", "#b45634", "#cc6e48"], WH = ["#fbf6ea", "#f4ead4", "#fdfaf2", "#eee0c4", "#f6e2c0"], hillY = (x) => WY - 0.3 + 7.4 * Math.sqrt(Math.max(0, 1 - ((x - 11) / 15) ** 2));
    const home = (x, y, z, w, h, d, i) => { const c = WH[mod(i, 5)]; C.box(x, y - 1.4, z - d, x + w, y + h, z, (a, b, q) => mix(c, 0.025)(a >> 1, b >> 1, q >> 1)); for (let k = 0; k < 4; k++) C.box(x - 0.1, y + h + k * 0.1, z - d - 0.1 + k * 0.1, x + w + 0.1, y + h + 0.1 + k * 0.1, z + 0.2 - k * 0.15, (a, b, q) => pick(RT, a, b, q >> 1)); for (let q = 0; q < Math.floor(w / 0.6); q++) { C.box(x + 0.2 + q * 0.6, y + h - 0.6, z, x + 0.4 + q * 0.6, y + h - 0.2, z + 0.05, "#5a6a78"); } if (i % 3 === 0) C.box(x + w / 2 - 0.1, y, z, x + w / 2 + 0.2, y + 0.5, z + 0.05, "#7a4c2c"); };
    let n = 0; for (let row = 0; row < 4; row++) for (let q = 0; q < 9; q++) { const x = 1.6 + q * 1.75 + (row & 1) * 0.8 + hash(q, row) * 0.4, z = -20.4 - row * 0.9, y = WY + 0.4 + row * 1.15; n++; if (y > hillY(x + 0.5) + 0.6 || (row === 3 && x > 6.4 && x < 13.2)) continue; home(x, y, z, 1.1 + hash(n, 4) * 0.6, 0.9 + hash(n, 5) * 0.55, 1.0, n); }
    C.box(0.8, WY - 0.3, -20.0, 18, WY + 0.28, -19.2, (x, y, z) => pick(SL, x >> 3, y >> 1)); for (let q = 0; q < 14; q++) { const x = 1.6 + q * 1.2; C.box(x, WY + 0.28, -19.5, x + 0.2, WY + 1.2, -19.3, "#fbf6ea"); C.box(x, WY + 1.2, -19.6, x + 1.2, WY + 1.4, -19.2, "#f0e4c8"); }
    put(THREE, scene, templeVox(), 0.075, 9.7, 3.75, -23.4, -0.06, { cast: false }); C.box(7.4, 2.0, -26.4, 12.1, 3.75, -22.2, (x, y, z) => pick(SL, x >> 3, y >> 2, z >> 2));
    for (const [x, y, z, q] of [[6.9, 3.5, -22.6, 1], [12.8, 3.5, -22.7, 2], [3.4, 1.6, -21.5, 3], [15.6, 2.4, -21.7, 4]]) put(THREE, scene, cypressVox(q, 40), 0.06, x, y - 0.4, z, q, { cast: false });
    // the lighthouse on its mole: three storeys, each smaller, a fire on top
    const LX = -10.4, LZ = -21; for (let i = 0; i < 40; i++) C.ball(LX - 4.5 + i * 0.22, WY, LZ + 0.3 + hash(i, 1) * 0.6, 0.5, 0.42, 0.5, (x, y, z) => pick(["#b4a890", "#a89c84", "#c0b49c"], x >> 2, y >> 1, z >> 2)); const LS = ashlar(["#f4ead4", "#ece0c6", "#faf2e0"], "x", 3, 6);
    C.box(LX - 0.9, WY, LZ - 0.9, LX + 0.9, 2.2, LZ + 0.9, (x, y, z) => LS(x + z, y, z)); C.box(LX - 1.0, 2.2, LZ - 1.0, LX + 1.0, 2.4, LZ + 1.0, "#dccba6"); C.box(LX - 0.6, 2.4, LZ - 0.6, LX + 0.6, 4.0, LZ + 0.6, (x, y, z) => LS(x + z, y, z)); C.box(LX - 0.7, 4.0, LZ - 0.7, LX + 0.7, 4.2, LZ + 0.7, "#dccba6"); for (let x = -5; x < 5; x++) for (let z = -5; z < 5; z++) if (Math.hypot(x + 0.5, z + 0.5) < 4.2) for (let y = 0; y < 10; y++) if (y < 2 || y > 8 || (Math.hypot(x + 0.5, z + 0.5) > 3 && (Math.floor(Math.atan2(z + 0.5, x + 0.5) * 2.6) & 1))) C.set(C.r(LX) + x, C.r(4.2) + y, C.r(LZ) + z, y > 8 ? "#c0603c" : "#f4ead4"); C.box(LX - 0.2, 4.4, LZ - 0.2, LX + 0.2, 4.9, LZ + 0.2, "#ffb040"); for (const y of [0.4, 1.4, 3.0]) C.box(LX - 0.1, y, LZ + (y > 2.4 ? 0.58 : 0.88), LX + 0.2, y + 0.4, LZ + (y > 2.4 ? 0.66 : 0.96), "#5a4a3a");
    // ── the ship, made fast to the quay, moving a little on the water; a small sail far out
    const ship = new THREE.Group(), hull = put(THREE, ship, shipVox(), 0.082, 0, 0, 0); hull.position.y = -0.34; ship.position.set(-3.05, WY, -3.95); ship.rotation.y = -0.05; scene.add(ship);
    const boat = new THREE.Group(); put(THREE, boat, shipVox(), 0.034, 0, -0.14, 0, 0, { cast: false }); boat.position.set(3.4, WY, -14.5); scene.add(boat);
    // on the quay: jars, crates, sacks, a basket of fish, a coil of rope
    const amph = [amphoraVox(), amphoraVox(["#d8a468", "#cc985c", "#e2b27a"])]; for (const [x, z, k, s] of [[-4.55, 0.35, 0, 0.034], [-4.2, 0.62, 1, 0.032], [-4.85, 0.75, 1, 0.034], [-4.5, 1.0, 0, 0.031], [4.05, -0.85, 0, 0.034], [4.4, -0.6, 1, 0.033]]) put(THREE, scene, amph[k], s, x, 0, z, x * 3);
    const crate = (x, z, s, y = 0) => B.box(x - s / 2, y, z - s / 2, x + s / 2, y + s, z + s / 2, (a, b, c) => { const u = mod(a - B.r(x - s / 2), 100), w = b - B.r(y), q = B.r(s) - 1; return u === 0 || u >= q || w === 0 || w >= q ? "#7a5030" : mod(w, 4) === 0 ? "#8a5e38" : pick(["#b08050", "#a47446", "#bc8c5a"], a >> 3, b >> 2, c >> 3); }); crate(4.75, 0.15, 0.55); crate(4.2, 0.35, 0.4); crate(4.7, 0.12, 0.35, 0.55);
    for (const [x, z] of [[-5.3, 1.35], [-4.95, 1.65]]) B.ball(x, 0.2, z, 0.26, 0.24, 0.22, flat(["#d8c49a", "#ccb88c", "#e0cea6"], 1, 1), 0.06); for (let r = 0; r < 3; r++) for (let a = 0; a < 80; a++) { const q = a / 80 * 6.283; B.box(3.6 + Math.cos(q) * (0.22 - r * 0.02), r * 0.05, 1.0 + Math.sin(q) * (0.22 - r * 0.02), 3.65 + Math.cos(q) * (0.22 - r * 0.02), r * 0.05 + 0.05, 1.05 + Math.sin(q) * (0.22 - r * 0.02), a >> 2 & 1 ? "#d0b47c" : "#b89a62"); }
    root.LessonCore.fine?.put(THREE, scene, "basket-fish", 4.15, 0, 1.0, { size: 0.026, ry: 0.4 });
    clouds(THREE, scene, [[-15, 11.0, -33, 1.0], [2, 12.6, -33, 1.1], [19, 11.4, -32.5, 1.0]]); scene.add(aside(A.mesh(THREE)), B.mesh(THREE), C.mesh(THREE, { cast: false }), offGrid(far.mesh(THREE, { cast: false })));
    scene.add(new THREE.HemisphereLight("#f8faf6", "#c8b48c", 0.76)); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#fff0cc", 0.58, [3.0, 10, 5.5], [0, 0, -1.4], 9);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [8, 3.6, -7], to: [-8, 4.3, -6], first: 2, every: 15 }]) : () => {}, P = [0.05, 0.2], m = (x, z, k = 0.62) => at(x, z, toward(x, z, P[0], P[1] + 0.5, k));
    return {
      marks: { paul: at(P[0], P[1], 0), h1: m(-2.95, -0.5), h2: m(-1.3, -0.85), h3: m(1.35, -0.85), h4: m(2.95, -0.5), k1: m(-1.8, 0.65, 0.7), k2: m(1.85, 0.65, 0.7) },
      solids: [[-4.55, 0.7, 0.9, 0.9, 0.8], [4.55, 0.15, 0.9, 0.7, 0.8], [4.2, -0.75, 0.7, 0.5, 0.8]], solidNames: ["the jars", "the crates", "the jars on the right"],
      shots: { wide: { pos: [0.1, 1.72, 6.0], look: [0.05, 1.32, -1.0] }, card: { pos: [0.1, 1.72, 6.3], look: [0.05, 1.55, -1.0] } },
      tick(t, idle) { waves(idle); birds(idle); ship.position.y = WY + Math.sin(idle * 0.8) * 0.035; ship.rotation.z = Math.sin(idle * 0.6) * 0.012; ship.rotation.x = Math.sin(idle * 0.7 + 1) * 0.014; boat.position.x = 3.4 + Math.sin(idle * 0.05) * 1.2; boat.position.y = WY + Math.sin(idle * 1.1) * 0.02; },
    };
  };

  // ───────── Paul writes by lamplight ─────────
  SETS["paul-letter"] = function (THREE, scene) {
    scene.background = new THREE.Color("#141c44"); const V = 0.05, B = fineLayer(V), F = fineLayer(0.025), N = fineLayer(0.1), HX = 2.7, WZ = -1.9, H = 2.75, WX = 1.25, WW = 0.45, W0 = 1.15, W1 = 1.75;
    const PL = ["#e2c89c", "#dcc092", "#e8d0a8", "#d6b888"], LO = ["#b4583c", "#aa5036", "#be6246"], win = (x, y) => (y < W1 ? Math.abs(x - WX) < WW && y > W0 : Math.hypot(x - WX, y - W1) < WW);
    // plaster walls with a painted band, a red foot as Roman rooms had; the window is a round arch of brick
    const paint = (u, y) => (y < 0.62 ? pick(LO, u >> 3, Math.round(y / V) >> 2) : y < 0.67 ? "#f0dcae" : y < 0.72 ? "#3f5a6a" : y < 0.77 ? "#f0dcae" : pick(PL, u >> 3, Math.round(y / V) >> 2, 3));
    for (let x = B.r(-HX); x < B.r(HX); x++) for (let y = 0; y < B.r(H); y++) { const X = (x + 0.5) * V, Y = (y + 0.5) * V; if (win(X, Y)) continue; const e = Y < W1 ? Math.abs(X - WX) - WW : Math.hypot(X - WX, Y - W1) - WW, rim = e < 0.13 && Y > W0 - 0.12; for (let q = 0; q < 4; q++) if (q === 0 || rim || e < 0.2) B.set(x, y, B.r(WZ) - q, rim ? (Y < W1 ? (mod(y, 4) < 2 ? "#b8603e" : "#a85434") : Math.floor(Math.atan2(Y - W1, X - WX) * 7) & 1 ? "#b8603e" : "#a85434") : paint(x, Y)); }
    B.box(WX - WW - 0.15, W0 - 0.1, WZ - 0.15, WX + WW + 0.15, W0, WZ + 0.15, mix("#c8a878", 0.04));
    for (const s of [-1, 1]) for (let z = B.r(WZ); z < B.r(2.6); z++) for (let y = 0; y < B.r(H); y++) B.set(s > 0 ? B.r(HX) : B.r(-HX) - 1, y, z, paint(z, (y + 0.5) * V));
    const FL = ["#c88a5c", "#bc7e52", "#d29668", "#b4764a"]; for (let x = B.r(-HX); x < B.r(HX); x++) for (let z = B.r(WZ); z < B.r(3.4); z++) { const a = x + z, b = x - z, j = mod(a, 10) === 0 || mod(b, 10) === 0; B.set(x, -1, z, j ? "#9a6844" : pick(FL, Math.floor(a / 10), Math.floor(b / 10))); }
    for (let i = 0; i < 5; i++) B.box(-HX + 0.4 + i * 1.18, H - 0.2, WZ, -HX + 0.6 + i * 1.18, H, 2.6, mix("#6e4628", 0.08)); B.box(-HX, H, WZ - 0.2, HX, H + 0.05, 2.6, mix("#8a5e3a", 0.08));
    // outside: roofs of the town under the moon and the stars
    skyPlane(THREE, scene, ["#4a5a9c", "#2c3a7c", "#1a2458", "#121a44"], undefined, -3, 9, -14); const stars = new THREE.MeshBasicMaterial({ color: "#fff6d8" }); for (let i = 0; i < 46; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), stars); s.position.set(-1 + hash(i, 1) * 9, 1.4 + hash(i, 2) * 4.4, -13); s.scale.setScalar(0.6 + hash(i, 3) * 1.1); scene.add(s); }
    const moon = fineLayer(0.1); moon.ball(3.6, 2.45, -12.4, 0.62, 0.62, 0.12, (x, y) => (hash(x >> 1, y >> 1) > 0.8 ? "#e8e0c4" : "#fdf8e4")); scene.add(moon.mesh(THREE, { cast: false, recv: false, material: undefined, mat: { emissive: new THREE.Color("#b8b090") } })); const mg = glowDisc(THREE, scene, "#c8d0f8", 2.2, 0.22); mg.position.set(3.6, 2.45, -12.2);
    for (let i = 0; i < 8; i++) { const x = 0.6 + i * 0.85, h = 0.7 + hash(i, 5) * 0.7; N.box(x, -0.4, -7.4, x + 0.8, h, -6.6, (a, b, c) => mix("#5a6494", 0.05)(a >> 1, b >> 1, c)); for (let k = 0; k < 3; k++) N.box(x - 0.1 + k * 0.1, h + k * 0.1, -7.5, x + 0.9 - k * 0.1, h + 0.1 + k * 0.1, -6.5, "#6a5070"); if (i % 2) N.box(x + 0.3, h - 0.5, -6.6, x + 0.5, h - 0.2, -6.55, "#ffc868"); } scene.add(N.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#182048") } }));
    // a cupboard of scrolls in the wall: square holes with rolled letters in them, a jar and a lamp on top
    const CX0 = -2.1, CX1 = -0.55, CY0 = 0.95, CY1 = 1.95, CZ = WZ + 0.36; B.box(CX0, CY0, WZ, CX1, CY1, CZ, (x, y, z) => pick(["#8a5a34", "#7e502c", "#966640"], x >> 3, y, z >> 1)); const cw = (CX1 - CX0 - 0.05) / 4;
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) { const x0 = CX0 + 0.05 + c * cw, y0 = CY0 + 0.05 + r * 0.32; B.cut(x0, y0, WZ + 0.05, x0 + cw - 0.05, y0 + 0.27, CZ + 0.01); B.box(x0, y0, WZ + 0.05, x0 + cw - 0.05, y0 + 0.27, WZ + 0.1, "#4a2e1a"); for (let q = 0; q < 3 + ((c + r) & 1); q++) { const sx = x0 + 0.07 + (q % 3) * 0.105, sy = y0 + 0.055 + Math.floor(q / 3) * 0.1, k = hash(c * 5 + q, r); if (k < 0.12) continue; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.4) for (let z = 0; z < 9; z++) F.set(F.r(sx) + a, F.r(sy) + b, F.r(CZ - 0.02) - z, z === 0 && Math.hypot(a, b) < 1 ? "#8a5a30" : z === 0 && mod(a + b, 2) ? "#d8c08a" : pick(["#f0e2ba", "#e8d8aa", "#f6eaca"], c + q, r)); if (k > 0.6) F.box(sx - 0.0125, sy - 0.1, CZ - 0.02, sx + 0.0125, sy - 0.02, CZ + 0.01, k > 0.8 ? "#c8402e" : "#3f6a9a"); } }
    B.box(CX0 - 0.05, CY1, WZ, CX1 + 0.05, CY1 + 0.05, CZ + 0.05, "#6e4628"); put(THREE, scene, jarVox(), 0.018, CX0 + 0.35, CY1 + 0.05, WZ + 0.2); put(THREE, scene, amphoraVox(), 0.013, CX0 + 0.72, CY1 + 0.05, WZ + 0.2);
    // his cloak on a peg, his staff and bag in the corner, a basket of scrolls, a woven mat
    const KX = -2.42; B.box(KX - 0.15, 1.75, WZ, KX + 0.2, 1.8, WZ + 0.12, "#6e4628"); for (let y = 0; y < 20; y++) for (let x = -3 - (y > 14 ? 0 : 1); x <= 3; x++) B.box(KX + x * V, 0.75 + y * V, WZ, KX + (x + 1) * V, 0.8 + y * V, WZ + (mod(x, 2) ? 0.15 : 0.1), y < 2 ? "#e2b85a" : mod(x, 2) ? "#8a2430" : "#a02c38");
    B.box(2.42, 0, WZ + 0.1, 2.47, 1.65, WZ + 0.15, mix("#8a5e38", 0.1)); B.ball(2.3, 0.2, WZ + 0.38, 0.24, 0.21, 0.18, flat(["#a8764a", "#9c6c42", "#b48254"], 1, 1), 0.05); B.box(2.18, 0.28, WZ + 0.52, 2.42, 0.33, WZ + 0.58, "#6e4628");
    const BX = 1.72, BZ = 0.95; for (let y = 0; y < 8; y++) { const r = 5 + y * 0.22; for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d <= r && (d > r - 1.3 || y === 0)) B.set(B.r(BX) + x, y, B.r(BZ) + z, y === 7 ? "#8a6430" : (Math.floor(Math.atan2(z, x) * 4) + y) & 1 ? "#d0a868" : "#b08848"); } } for (const [a, b, h, c] of [[-0.09, 0.02, 0.68, "#f0e2ba"], [0.05, -0.08, 0.76, "#e8d8aa"], [0.1, 0.08, 0.62, "#f6eaca"]]) { F.box(BX + a - 0.05, 0.1, BZ + b - 0.05, BX + a + 0.05, h, BZ + b + 0.05, (x, y, z) => mix(c, 0.03)(x, y >> 2, z)); F.box(BX + a - 0.055, h - 0.2, BZ + b - 0.055, BX + a + 0.055, h - 0.165, BZ + b + 0.055, "#c8402e"); }
    F.box(-1.35, 0, -0.75, 1.35, 0.025, 1.45, (x, y, z) => { const e = Math.min(x - F.r(-1.35), F.r(1.35) - 1 - x), q = mod(z, 14); return e < 2 ? (z & 1 ? "#e8d8b0" : "#c8b080") : q < 3 ? "#9c3a30" : q === 5 || q === 11 ? "#3f6a7a" : pick(["#dcc490", "#d2b984"], x >> 1, z); });
    // the stool and the table, the long letter lying across it, an ink pot
    const PZ = -0.12, SH = 0.5, TY = 0.625, TZ = 0.62, TW = 1.7, TD = 0.8; B.box(-0.25, 0.4, PZ - 0.25, 0.25, 0.5, PZ + 0.2, mix("#8a5a34", 0.07)); for (const a of [-0.2, 0.15]) for (const b of [-0.2, 0.1]) B.box(a, 0, PZ + b, a + 0.05, 0.4, PZ + b + 0.05, "#6e4628");
    B.box(-TW / 2, TY - 0.075, TZ - TD / 2, TW / 2, TY - 0.0251, TZ + TD / 2, (x, y, z) => pick(["#a8703e", "#9c6636", "#b47a48"], x >> 4, 1, z >> 2)); for (const a of [-0.75, 0.65]) for (const b of [-0.3, 0.2]) B.box(a, 0, TZ + b, a + 0.1, TY - 0.1, TZ + b + 0.1, mix("#7a4e2c", 0.08)); B.box(-0.7, 0.2, TZ - 0.05, 0.7, 0.25, TZ + 0.05, "#7a4e2c");
    const TT = B.r(TY - 0.0251) * V, P = fineLayer(0.0125), PC = ["#f6eacc", "#f1e3bf", "#faf0d8"], X0 = -0.52, X1 = 0.52, Z0 = TZ - 0.24, Z1 = TZ + 0.3; for (let x = P.r(X0); x < P.r(X1); x++) for (let z = P.r(Z0); z < P.r(Z1); z++) P.set(x, 0, z, pick(PC, x >> 3, z >> 3)); for (const s of [X0, X1]) for (let z = P.r(Z0) - 3; z < P.r(Z1) + 3; z++) for (let a = -3; a <= 3; a++) for (let b = 0; b <= 6; b++) { const d = Math.hypot(a, b - 3), rod = z < P.r(Z0) || z >= P.r(Z1); if (d < (rod ? 1.5 : 3.4)) P.set(P.r(s) + a, b, z, rod ? "#8a5a30" : pick(PC, a, b, z >> 3)); }
    const paper = P.mesh(THREE); paper.position.y = TT + 0.004; scene.add(paper); F.box(0.62, TT + 0.025, TZ - 0.12, 0.7, TT + 0.1, TZ - 0.04, "#3a4a5a"); F.box(0.64, TT + 0.1, TZ - 0.1, 0.68, TT + 0.105, TZ - 0.06, "#14141c");
    // the lines of the letter (turned so that he can read them): each one grows as he writes
    const ink = new THREE.MeshLambertMaterial({ color: "#4a2e1c" }), lines = []; for (let r = 0; r < 9; r++) { const g = new THREE.Group(), z = Z1 - 0.06 - r * 0.052; let x = 0; const end = r === 8 ? 0.44 : 0.82 + hash(r, 3) * 0.06; for (let q = 0; x < end; q++) { const w = 0.03 + hash(r, q, 7) * 0.075; if (x + w > end) break; const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.003, 0.019), ink); b.position.set(-(x + w / 2), 0, 0); b.userData.x = x + w / 2; g.add(b); x += w + 0.022; } g.position.set(0.44, TT + 0.0195, z); scene.add(g); lines.push([g, x]); }
    const pen = new THREE.Group(), reed = fineLayer(0.0125); for (let k = 0; k < 20; k++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (k > 1 || a + b === 0) reed.set(a, k, b, k < 2 ? "#2a1c14" : k % 7 === 0 ? "#a8844a" : "#d8b06a"); pen.add(reed.mesh(THREE)); pen.rotation.set(-0.5, 0, 0.3); scene.add(pen);
    const flames = [oilLamp(THREE, scene, -0.7, TT + 0.004, TZ - 0.14, -0.7, 0.0145, 0.95), oilLamp(THREE, scene, CX1 - 0.22, CY1 + 0.05, WZ + 0.22, -0.3, 0.013, 0.42)];
    scene.add(aside(B.mesh(THREE)), F.mesh(THREE)); scene.add(new THREE.HemisphereLight("#c8bce0", "#8a6448", 0.62)); const fill = new THREE.PointLight("#ffd09a", 0.62, 8, 1.2); fill.position.set(0.5, 1.9, 2.9); scene.add(fill); sun(THREE, scene, "#ffcf98", 0.3, [-2.2, 6, 3.4], [0, 0, 0], 4);
    let wrote = 0;
    return {
      marks: { paul: at(0, PZ, 0, SH), friend: at(-1.5, -0.35, 0.62), "friend-2": at(1.45, -0.3, -0.6) }, solids: [[0, TZ, TW, TD, 0.62], [BX, BZ, 0.7, 0.7, 0.6]], solidNames: ["the table", "the basket of scrolls"],
      shots: { wide: { pos: [0.12, 1.72, 4.2], look: [0.02, 1.0, -0.4] }, letter: { pos: [0.3, 1.86, 2.75], look: [0.02, 0.78, 0.1] } },
      parts: { "letter.ink": { fade: 9, set(k) { wrote = k; } } },
      tick(t, idle) {
        flames.forEach((f) => f(idle)); const k = (0.45 + wrote * 0.55) * lines.length; let r = Math.min(lines.length - 1, Math.floor(k)), u = Math.min(1, k - r);
        lines.forEach(([g, len], i) => { const w = i < r ? 1 : i === r ? u : 0; g.children.forEach((b) => { b.visible = b.userData.x < len * w; }); });
        const [g, len] = lines[r]; pen.position.set(g.position.x - len * u, TT + 0.022 + Math.abs(Math.sin(idle * 9)) * 0.006, g.position.z + Math.sin(idle * 7) * 0.006);
      },
    };
  };
  // ───────── old Rome, about the year 60 ─────────
  SETS["old-rome"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8d2ee"); scene.fog = new THREE.Fog("#f0e0c4", 20, 58);
    const sky = skyPlane(THREE, scene, ["#fbe6c0", "#ecdfd0", "#b8d8ee", "#82bce8", "#60a6de"], ["#ffe09a", "#ffcf88", "#f8b888", "#d898a0", "#9a86b8"]);
    const V = 0.1, T = 0.05, A = fineLayer(V), B = fineLayer(T), C = fineLayer(V), far = fineLayer(0.4);
    // the street: big many-sided paving stones, a raised walk on each side with a curb
    const ST = ["#a69c90", "#9a9086", "#b0a698", "#8f867c", "#aaa094"], WK = ["#e0d0b0", "#d6c6a4", "#e8dabe"], seeds = [];
    const cell = (x, z) => { let b = 9, b2 = 9, id = 0; const cx = Math.floor(x / 0.62), cz = Math.floor(z / 0.62); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const X = cx + a, Z = cz + c, px = (X + 0.2 + hash(X, 3, Z) * 0.6) * 0.62, pz = (Z + 0.2 + hash(X, 7, Z) * 0.6) * 0.62, d = Math.hypot(x - px, z - pz); if (d < b) { b2 = b; b = d; id = Math.floor(hash(X, 9, Z) * 5); } else if (d < b2) b2 = d; } return [b2 - b, id]; };
    for (let i = -170; i < 170; i++) for (let k = -96; k < 88; k++) { const x = (i + 0.5) * T, z = (k + 0.5) * T, [e, id] = cell(x, z); B.set(i, -1, k, z < -2.9 || Math.abs(x) > 4.6 ? (mod(i, 14) === 0 || mod(k, 12) === 0 ? "#c4b490" : pick(WK, Math.floor(i / 14), Math.floor(k / 12))) : e < 0.045 ? "#6e665e" : mix(ST[id], 0.02)(i >> 1, 0, k >> 1)); }
    A.box(-20, -0.2, -32, 20, -0.06, 6, (x, y, z) => pick(["#dccba2", "#d2c096", "#e4d4ae"], x >> 2, z >> 2));
    // ── the temple at the back on the left, on its high steps
    const temple = put(THREE, scene, templeVox(), 0.102, -3.35, 0, -8.6, 0.16, { cast: false }); temple.receiveShadow = false;
    // ── tall houses: shops below with awnings, windows with shutters above, tiled roofs
    const RT = ["#c0603c", "#b45634", "#cc6e48"], AW = [["#c8483a", "#f6ead0"], ["#3f7a9a", "#f6ead0"], ["#d89a3a", "#f6ead0"]];
    const house = (x0, z1, w, floors, wall, i, d = 2.4) => {
      const h = 1.9 + floors * 1.15; C.box(x0, 0, z1 - d, x0 + w, h, z1, (x, y, z) => (y < 4 ? "#a8543a" : y === 19 ? "#e8d8b4" : mix(wall, 0.03)(x >> 1, y >> 1, z >> 1)));
      for (let k = 0; k < 5; k++) C.box(x0 - 0.2, h + k * 0.1, z1 - d, x0 + w + 0.2, h + 0.1 + k * 0.1, z1 + 0.3 - k * 0.2, (x, y, z) => (mod(x, 3) === 0 ? "#a04a2c" : pick(RT, x, y, z)));
      const n = Math.max(1, Math.round(w / 1.5)), s = w / n; for (let q = 0; q < n; q++) { const c = x0 + (q + 0.5) * s, a = AW[mod(i + q, 3)]; C.box(c - 0.5, 0, z1 - 0.1, c + 0.5, 1.4, z1 + 0.02, (x, y) => (y > 12 || x === C.r(c - 0.5) || x === C.r(c + 0.5) - 1 ? "#c8a878" : "#4a3626")); B.box(c - 0.42, 0, z1 + 0.05, c + 0.42, 0.5, z1 + 0.35, (x, y) => (y === 9 ? "#f0e2c0" : pick(["#c89868", "#bc8c5c"], x >> 2, y >> 2)));
        for (let k = 0; k < 7; k++) B.box(c - 0.62, 1.62 - k * 0.05, z1 + k * 0.1, c + 0.62, 1.68 - k * 0.05, z1 + 0.1 + k * 0.1, (x) => a[Math.floor(mod(x, 6) / 3)]);
        for (let g = 0; g < 7; g++) B.ball(c - 0.33 + g * 0.11, 0.55, z1 + 0.2, 0.07, 0.07, 0.07, [["#d8483a", "#e8a03a"], ["#7aa848", "#d8c048"], ["#8a4a8a", "#e0703a"]][mod(i + q, 3)][g & 1]);
        for (let f = 0; f < floors; f++) { const y = 2.3 + f * 1.15; C.box(c - 0.2, y, z1, c + 0.2, y + 0.6, z1 + 0.03, "#4e4234"); for (const e of [-1, 1]) C.box(c + e * 0.3 - 0.1, y, z1, c + e * 0.3 + 0.1, y + 0.6, z1 + 0.05, mod(i, 2) ? "#5a7a4a" : "#8a5a38"); C.box(c - 0.4, y - 0.1, z1, c + 0.4, y, z1 + 0.2, "#e8d8b4"); if ((f + q + i) % 2) for (let g = 0; g < 6; g++) B.ball(c - 0.3 + g * 0.12, y + 0.06, z1 + 0.14, 0.07, 0.07, 0.06, g % 3 ? "#6a9a48" : "#e2584a"); } } };
    house(1.75, -4.6, 3.0, 2, "#f2d8a8", 0); house(4.85, -3.9, 2.9, 3, "#eab890", 1); house(-10.6, -3.9, 2.7, 2, "#f4e4c4", 2); house(0.4, -9.4, 2.6, 3, "#eccfa8", 3); house(3.4, -10.2, 3.4, 4, "#f4e2c0", 4);
    // ── far off: the arches of an aqueduct on a green hill, more roofs, pines
    for (const [hx, hz, hw, hh, c] of [[-10, -28, 15, 5.0, "#a8b878"], [14, -29, 16, 6.2, "#a0b074"], [2, -31, 22, 4.2, "#b4bc88"]]) root.LessonCore.voxels.farHill(far, hx, -0.4, hz, hw, hh, 3, c);
    const aq = ashlar(["#e8d4ac", "#dcc69c", "#f0e0bc"], "x", 3, 6); for (let x = -160; x < 60; x++) for (let y = 34; y < 78; y++) { const p = mod(x, 17), arch = p > 3 && (y < 62 || Math.hypot(p - 10, y - 62) < 6.6), p2 = mod(x, 17), top = y > 71; if (arch && !top) continue; for (let z = 0; z < 3; z++) C.set(x, y - 26, -190 + z, y === 71 || y === 77 ? "#f6e8c8" : aq(x, y, z + p2 * 0)); }
    for (const [x, z, s, q] of [[-8.6, -9.6, 0.115, 1], [0.35, -14.2, 0.12, 3], [8.6, -9.0, 0.125, 5], [-1.6, -17, 0.11, 7]]) put(THREE, scene, pineVox(q, 44), s, x, -0.05, z, q * 2); for (const [x, z, q] of [[-6.6, -6.6, 1], [-0.2, -7.6, 4]]) put(THREE, scene, cypressVox(q, 44), 0.07, x, 0, z, q);
    // a street fountain on the left, jars and pots, a stone seat on the right
    const FX = -4.05, FZ = -2.25; B.box(FX - 0.6, 0, FZ - 0.4, FX + 0.6, 0.5, FZ + 0.4, (x, y, z) => mix(y === 9 ? "#f0e6d0" : "#d0c2a6", 0.04)(x >> 2, y >> 1, z >> 2)); B.cut(FX - 0.5, 0.35, FZ - 0.3, FX + 0.5, 0.55, FZ + 0.3); B.box(FX - 0.5, 0.35, FZ - 0.3, FX + 0.5, 0.4, FZ + 0.3, (x, y, z) => pick(["#5aa8cc", "#74bcd8", "#8accde"], x >> 1, z >> 1)); B.box(FX - 0.25, 0, FZ - 0.7, FX + 0.25, 1.15, FZ - 0.4, (x, y, z) => mix(y > 20 ? "#f0e6d0" : "#dccfb4", 0.04)(x >> 2, y >> 2, z)); B.ball(FX, 0.85, FZ - 0.38, 0.13, 0.13, 0.08, "#c8a060"); const spout = fineLayer(T); spout.box(FX - 0.05, 0.4, FZ - 0.25, FX + 0.05, 0.8, FZ - 0.2, "#c8ecf6"); const water = root.LessonCore.voxels.liveWater(THREE, spout.mesh(THREE, { cast: false }), { deep: "#a8d8ea", light: "#e4f6fc", fine: 4, flow: [0, 0.1] }); scene.add(water, root.LessonCore.voxels.drain(THREE, B, ["#5aa8cc", "#74bcd8", "#8accde"], { fine: 3, flow: [0.03, 0.05] }));
    for (const [x, z, k, s] of [[-3.15, -2.55, 0, 0.03], [4.2, -2.75, 0, 0.034], [4.55, -2.5, 1, 0.032]]) put(THREE, scene, k ? amphoraVox(["#d8a468", "#cc985c", "#e2b27a"]) : amphoraVox(), s, x, 0, z, x);
    scene.add(aside(B.mesh(THREE)), A.mesh(THREE), C.mesh(THREE, { cast: false }), offGrid(far.mesh(THREE, { cast: false }))); const puffs = clouds(THREE, scene, [[-13, 11.6, -33, 1.0], [8, 12.6, -33, 1.1], [20, 11.0, -32.5, 0.9]], "#fffaf0");
    const hemi = new THREE.HemisphereLight("#fbf4e8", "#c8a880", 0.76); scene.add(hemi); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); const key = sun(THREE, scene, "#fff0cc", 0.58, [-3.0, 10, 5.5], [0, 0, -1.2], 9), gold = new THREE.Color("#ffd890"), day = new THREE.Color("#fff0cc");
    const beam = rays(THREE, scene, { x: 0, y: 6.8, z: -1.7, len: 7, spread: 0.42, n: 8, color: "#ffe6a0" }), birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-7, 4.0, -6], to: [8, 4.7, -7], first: 2, every: 17 }]) : () => {}; let glory = 0;
    const m = (x, z, k = 0.62) => at(x, z, toward(x, z, 0, 0.5, k));
    return {
      marks: { "peter-in": at(-3.6, 0.7, 1.5), "paul-in": at(3.6, 0.7, -1.5), peter: at(-0.5, 0.25, 0.22), paul: at(0.5, 0.25, -0.22), r1: m(-1.5, -0.8), r2: m(-2.45, -0.45), r3: m(1.5, -0.8), r4: m(2.45, -0.45) },
      solids: [[FX, FZ - 0.1, 1.2, 1.2, 1.1], [4.4, -2.6, 0.8, 0.6, 0.8]], solidNames: ["the fountain", "the jars"],
      shots: { wide: { pos: [0, 1.75, 6.1], look: [0, 1.38, -1.0] }, two: { pos: [0, 1.65, 5.0], look: [0, 1.12, -0.4] } },
      parts: { "rome.glory": { fade: 2.5, set(k) { glory = smooth(k); } } },
      tick(t, idle) { sky.set(glory); beam.set(glory * 1.5, idle); birds(idle); water.scale.x = 1; water.position.x = Math.sin(idle * 9) * 0.004; key.color.copy(day).lerp(gold, glory); key.intensity = 0.58 + glory * 0.08; scene.fog.color.set("#f0e0c4").lerp(new THREE.Color("#ffd8a0"), glory); },
    };
  };

  // ───────── the icon of the two apostles, as a place ─────────
  /** The frame and the starry blue of the icon: an arch W wide and H high, its back at z. */
  const iconArch = (THREE, scene, z, W = 1.75, H = 3.05, stars = true) => {
    const F = fineLayer(0.05), G = fineLayer(0.05), R = W, y0 = H - R, d = (x, y) => (y < y0 ? Math.abs(x) : Math.hypot(x, y - y0)), BL = ["#1c2f72", "#203680", "#192a68", "#243c8a"];
    for (let i = -80; i < 80; i++) for (let j = 0; j < 90; j++) { const x = (i + 0.5) * 0.05, y = (j + 0.5) * 0.05, q = d(x, y); if (q < W) { const nearEdge = q > W - 0.14; F.set(i, j, F.r(z), nearEdge ? "#7a2434" : pick(BL, i >> 1, j >> 1)); continue; }
      if (q < W + 0.3) { const a = y < y0 ? j : Math.floor(Math.atan2(y - y0, x) * R * 20), gem = q > W + 0.1 && q < W + 0.2 && mod(a, 12) < 2; for (let k = 0; k < (q < W + 0.05 || q > W + 0.25 ? 5 : 4); k++) G.set(i, j, F.r(z) + k, gem && k === 3 ? (mod(a, 24) < 12 ? "#c8303a" : "#3a7ac0") : mod(a, 6) === 0 && k === 3 ? "#c89a30" : pick(GOLD, i >> 1, j >> 1, k)); } }
    if (stars) for (const [x, y] of [[-1.35, 2.0], [1.35, 2.0], [-1.1, 2.4], [1.1, 2.4], [-0.62, 2.68], [0.62, 2.68], [0, 2.3], [-1.42, 1.5], [1.42, 1.5], [-0.35, 2.42], [0.35, 2.42], [0, 2.8], [-0.85, 2.1], [0.85, 2.1], [-1.4, 0.95], [1.4, 0.95]]) { const i = Math.round(x * 20), j = Math.round(y * 20), k = F.r(z) + 1; for (const q of [-1, 0, 1]) { G.set(i + q, j, k, "#ffe08a"); G.set(i, j + q, k, "#ffe08a"); } }
    const back = F.mesh(THREE, { cast: false }), frame = G.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#4a3208") } }); scene.add(back, frame); return [back, frame];
  };
  PROPS["icon-arch"] = function (THREE) { const group = new THREE.Group(); iconArch(THREE, group, 0); return { group }; };
  SETS["apostles-icon"] = function (THREE, scene) {
    scene.background = new THREE.Color("#4a2028"); scene.fog = new THREE.Fog("#3a1820", 12, 34); const B = fineLayer(0.05), Z = -1.35, WR = ["#7c2a34", "#742630", "#842e38"];
    // a church wall of deep red with gold bands and small crosses, a floor of marble squares, a low step before the icon
    for (let i = -110; i < 110; i++) for (let j = 0; j < 90; j++) { const a = mod(i + 6, 24), b = mod(j + (mod(Math.floor((i + 6) / 24), 2) ? 12 : 0), 24), cross = (a === 5 || a === 6) && b >= 2 && b <= 9 || (b === 6 || b === 7) && a >= 2 && a <= 9; B.set(i, j, B.r(Z) - 2, j < 14 ? pick(["#e8dcc4", "#dccfb4", "#f0e6d0"], Math.floor(i / 16), j >> 3) : j < 16 ? "#d8a838" : cross ? "#a8683c" : pick(WR, i >> 2, j >> 2)); }
    for (let i = -110; i < 110; i++) for (let k = B.r(Z) - 1; k < 90; k++) { const a = Math.floor(i / 12), c = Math.floor(k / 12), e = mod(i, 12) === 0 || mod(k, 12) === 0; B.set(i, -1, k, e ? "#a89878" : (a + c) & 1 ? mix("#e8dcc8", 0.02)(i >> 2, 1, k >> 2) : mix("#a85a50", 0.03)(i >> 2, 1, k >> 2)); }
    B.box(-2.3, 0, Z - 0.05, 2.3, 0.15, 0.55, (x, y, z) => (y === 2 && z === B.r(0.55) - 1 ? "#e2b444" : mix("#efe4cc", 0.025)(x >> 2, y, z >> 2)));
    const arch = iconArch(THREE, scene, Z + 0.02); for (const o of arch) o.position.y = 0.15;
    // tall candle stands on both sides, their lights; a hanging lamp each side of the arch
    const flames = []; for (const s of [-1, 1]) for (const [x, z, h] of [[2.55, -0.55, 1.15], [2.95, -0.15, 0.95]]) { const X = s * x; B.box(X - 0.2, 0, z - 0.2, X + 0.2, 0.05, z + 0.2, "#c89a30"); B.box(X - 0.125, 0.05, z - 0.125, X + 0.125, 0.15, z + 0.125, "#e2b444"); B.box(X - 0.05, 0.15, z - 0.05, X + 0.05, h, z + 0.05, (a, y) => (mod(y, 7) === 0 ? "#f0cc60" : "#d8a838")); B.box(X - 0.125, h, z - 0.125, X + 0.125, h + 0.05, z + 0.125, "#e2b444"); B.box(X - 0.05, h + 0.05, z - 0.05, X + 0.05, h + 0.4, z + 0.05, "#fdf6e2"); const f = flameVox().mesh(THREE, 0.018, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); f.castShadow = false; f.position.set(X, h + 0.41, z); scene.add(f); const g = glowDisc(THREE, scene, "#ffb45a", 0.36, 0.6); g.position.set(X, h + 0.47, z + 0.06); flames.push([f, g, X]); }
    // flowers at the foot of the icon, left and right
    for (const s of [-1, 1]) { const X = s * 1.72, zz = 0.2; for (let y = 0; y < 6; y++) { const r = 2.5 + y * 0.35; for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) <= r) B.set(B.r(X) + x, 3 + y, B.r(zz) + z, y === 5 ? "#5a3a28" : y === 4 ? "#e2b444" : pick(["#f4ecd8", "#e8dec6"], x, y, z)); } for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 0.27, y = 0.62 + (0.27 - r) * 0.8 + hash(i, 4) * 0.06; B.box(X + Math.cos(a) * r * 0.6, 0.42, zz + Math.sin(a) * r * 0.6, X + Math.cos(a) * r * 0.6 + 0.05, y, zz + Math.sin(a) * r * 0.6 + 0.05, "#5a8a44"); B.box(X + Math.cos(a) * r - 0.05, y, zz + Math.sin(a) * r - 0.05, X + Math.cos(a) * r + 0.05, y + 0.1, zz + Math.sin(a) * r + 0.05, i % 3 ? (i % 2 ? "#fbf6ee" : "#f0c848") : "#d83a44"); } }
    scene.add(aside(B.mesh(THREE))); const parchment = put(THREE, scene, scrollVox(), 0.0105, 0.62, 0.17, 0.42, 0); parchment.rotation.set(-Math.PI / 2 + 0.05, 0, -0.35); const keys = PROPS["peters-keys"]?.vox; if (keys) { const m = put(THREE, scene, keys(), 0.0125, -0.62, 0.17, 0.05, 0); m.rotation.set(-Math.PI / 2 + 0.05, 0, 0.25); }
    scene.add(new THREE.HemisphereLight("#fff0dc", "#a87860", 0.8)); const fill = new THREE.PointLight("#ffe0b0", 0.45, 10, 1.2); fill.position.set(0, 2.2, 3.6); scene.add(fill); sun(THREE, scene, "#fff0d0", 0.45, [-2.4, 7, 5], [0, 0, 0], 5);
    return { marks: { peter: { pos: [-0.375, 0.15, -0.55], face: 1.2 }, paul: { pos: [0.375, 0.15, -0.55], face: -1.2 } }, solids: [], shots: { wide: { pos: [0, 1.62, 5.0], look: [0, 1.4, -0.6] }, card: { pos: [0, 1.62, 5.3], look: [0, 1.4, -0.6] } },
      tick(t, idle) { flames.forEach(([f, g, x]) => { const k = Math.sin(idle * 7 + x * 5) * 0.06; f.scale.set(1 - k, 1 + k * 1.6, 1 - k); g.material.uniforms.amt.value = 0.6 + k; }); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
