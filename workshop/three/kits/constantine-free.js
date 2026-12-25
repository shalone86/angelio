// "Constantine: the Church Set Free" (The Early Church, lesson 4, Dec 2026). Loaded last: after how-we-live (its fine-block tools),
// history-pentecost and peter-paul (the temple, the umbrella pine, the icon of the apostles). Places and props only: the people are his.
//   SETS["milvian-camp"]     evening on a hill above the Tiber: tents, a campfire, the river with its bridge, Rome far off in the last light.
//                            Marks: emperor, g1, g2 (his men), sign. Shots: wide, card, banner. Part camp.cross: the Cross of light opens
//                            above the sun. Part camp.sign: the gold sign of Christ (X and P) comes on the banner.
//   SETS["freedom-square"]   a sunny Roman square: a prison of dark stone, a church with its door open, houses, garlands, flowers.
//                            Marks: in-1, in-2, in-3 (inside the gate), out-1, out-2, out-3, son (hugs out-1), wife (beside out-2), kid-1, kid-2,
//                            walk-1, walk-2 (on the square), door-1, door-2 (they go into the church), look.
//                            Shots: wide, card. Part square.gate: the prison doors swing open. Part square.petals: flower petals fly.
//   SETS["helena-church"]    the Mount of Olives with a church half built: columns, scaffolds, a crane that lifts a stone, Jerusalem behind.
//                            Marks: helena-in, helena, builder, b1, b2, b3 (masons), poor, poor-kid, poor-man. Shots: wide, give. Held: bread.
//   SETS["found-cross"]      a cave by Jerusalem, dug open: the Cross stands in a shaft of light. Marks: helena, bishop, d1, d2, d3.
//                            Shots: wide, card. Part found.light: the light on the Cross grows.
//   SETS["emperor-font"]     a baptistery of marble and gold mosaic with a round pool. Marks: emperor (on the floor), pool (in the water),
//                            bishop, w1, w2, w3. Shots: wide, card. Part font.robe: the purple robe and the crown lie on the bench.
//                            Part font.pour: the water flows over his head.
//   SETS["cross-icon"]       the icon of Saints Constantine and Helena holding up the Cross (peter-paul.js `apostles-icon`, dressed anew).
//                            Marks: constantine, helena. Shot: wide.
//   SETS["study-new-city"]   Grandpa's study (history.js) where Constantinople lights up on the map: part map.city.
//   PROPS["chi-rho-banner"], ["camp-tent"], ["found-cross"], ["builders-crane"], ["light-cross"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, sun, asProp, hash, treeVox, cypressVox, oliveVox, jarVox, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const mod = (a, n) => ((a % n) + n) % n, clamp = (k) => Math.min(1, Math.max(0, k)), smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const GOLD = ["#e2b444", "#d8a838", "#ecc258"], TILE = ["#c0603c", "#b45634", "#cc6e48"];
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  /** The sky from the horizon up, `cols` low to high, not touched by fog. */
  const skyPlane = (THREE, scene, cols, y0 = -6, y1 = 17, z = -33.3) => {
    const g = new THREE.PlaneGeometry(96, y1 - y0, 1, 60), P = g.attributes.position, C = new THREE.Color(), D = new THREE.Color(), out = [];
    for (let i = 0; i < P.count; i++) { const k = (P.getY(i) / (y1 - y0) + 0.5) * (cols.length - 1), a = Math.min(cols.length - 2, Math.floor(k)); C.set(cols[a]).lerp(D.set(cols[a + 1]), k - a); out.push(C.r, C.g, C.b); }
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(out), 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); m.position.set(0, (y0 + y1) / 2, z); m.userData.ignoreBounds = true; scene.add(m); return m;
  };
  /** A soft round glow that faces the front. */
  const glowDisc = (THREE, scene, color, r, amt, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, amt: { value: amt } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float a = amt * pow(max(0.0, 1.0 - length(u)), 2.0); gl_FragColor = vec4(c * a, a); }" }));
    m.position.set(x, y, z); m.userData.ignoreBounds = true; m.renderOrder = 6; scene.add(m); return m;
  };
  /** Beams of light round a middle (`turn`: all the way round) or falling from above. */
  const rays = (THREE, into, { x, y, z, len = 7, spread = 0.5, n = 7, width = 0.5, color = "#fff0c0", around = false }) => {
    const all = [];
    for (let i = 0; i < n; i++) {
      const w = width * (0.6 + hash(i, 3)), g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position; p.setXY(0, -0.12 * w, 0); p.setXY(1, 0.12 * w, 0); p.setXY(2, -w, -len * (0.8 + hash(i, 5) * 0.4)); p.setXY(3, w, -len * (0.8 + hash(i, 5) * 0.4));
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, amt: { value: 0 } },
        vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float e = smoothstep(0.0, 0.5, u.x) * smoothstep(1.0, 0.5, u.x); float a = amt * e * u.y; gl_FragColor = vec4(c * a, a); }" }));
      m.position.set(x, y, z + i * 0.012); m.userData.ignoreBounds = true; m.renderOrder = 5; into.add(m); all.push(m);
    }
    const turn = (i) => (around ? (i / n) * Math.PI * 2 : (i / (n - 1) - 0.5) * 2 * spread);
    return { set(k, idle) { all.forEach((m, i) => { m.visible = k > 0.01; m.material.uniforms.amt.value = k * (0.34 + 0.12 * Math.sin(idle * 0.7 + i * 2.1)); m.rotation.z = turn(i) + (around ? idle * 0.02 : Math.sin(idle * 0.16 + i) * 0.03); }); } };
  };
  const clouds = (THREE, scene, list, cols = ["#ffffff"], glow = "#8a94a0") => { const L = fineLayer(0.4); for (const [x, y, z, s] of list) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) L.ball(x + a * s, y + b * s, z + 1.6, r * s * 1.2, r * s * 0.55, r * s * 0.7, (i, j, k) => pick(cols, i >> 2, j, k)); const m = L.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color(glow) } }); scene.add(m); return m; };
  const flameVox = () => { const v = new Vox(); [[1.4, "#ff9a2a"], [2.2, "#ffb03a"], [2.4, "#ffc850"], [2, "#ffd86a"], [1.6, "#ffe48a"], [1, "#fff0b0"], [0.6, "#fff8dc"]].forEach(([r, c], y) => { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, Math.hypot(x, z) < r - 1 ? "#fff4c0" : c); }); return v; };
  /** A living wood fire: small blocks rise in tongues and shrink, white-hot at the heart, then gold, orange and red at the tips; coals that
      breathe and sparks that fly up. All worked out from the clock. Returns what moves it. `k`: its size. */
  const livingFire = (THREE, scene, x, y, z, k = 1) => {
    const N = 340, S = 16, C = 46, geo = new THREE.BoxGeometry(1, 1, 1), m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), N + S + C), M = new THREE.Matrix4(), q = new THREE.Quaternion(), at0 = new THREE.Vector3(), sz = new THREE.Vector3(), col = new THREE.Color(), mixed = new THREE.Color();
    const RAMP = ["#fff6d0", "#ffe27a", "#ffbe3c", "#ff8a1e", "#f05a14", "#b8300e"].map((c) => new THREE.Color(c)), TONGUE = [[0, 0, 0.8, 0.12], [-0.11, 0.05, 0.52, 0.08], [0.12, 0.03, 0.58, 0.08], [0.02, 0.12, 0.44, 0.08], [-0.03, -0.11, 0.6, 0.08]];
    const ramp = (u) => { const f = Math.max(0, Math.min(0.999, u)) * (RAMP.length - 1), i = Math.floor(f); return mixed.copy(RAMP[i]).lerp(RAMP[i + 1], f - i); };
    m.castShadow = false; m.frustumCulled = false; m.position.set(x, y, z); m.scale.setScalar(k); scene.add(m);
    const glow = glowDisc(THREE, scene, "#ff9a3c", 1.5 * k, 0.5, x, y + 0.3 * k, z - 0.12);
    return (idle) => {
      for (let i = 0; i < N; i++) {
        const [tx, tz, H, R] = TONGUE[i % 5 === 4 ? 4 : i % 5], u = (idle * (0.75 + hash(i, 1) * 0.5) + hash(i, 2)) % 1, a = hash(i, 3) * 6.283, r = Math.sqrt(hash(i, 4)), leap = 0.82 + 0.18 * Math.sin(idle * 3.1 + (i % 5) * 2.2) + 0.08 * Math.sin(idle * 7.3 + (i % 5));
        const wide = R * Math.pow(1 - u, 0.75) * (0.75 + Math.sin(u * 3.14) * 0.6), sway = Math.sin(idle * 3.4 - u * 5 + (i % 5) * 1.9) * 0.055 * u, s = (0.026 + 0.05 * Math.pow(1 - u, 0.8)) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 6);
        at0.set(tx * (1 - u * 0.55) + Math.cos(a) * r * wide + sway, 0.05 + u * H * leap * (1.05 - r * 0.42), tz * (1 - u * 0.55) + Math.sin(a) * r * wide + sway * 0.5); sz.set(s, s * 1.25, s); M.compose(at0, q, sz); m.setMatrixAt(i, M); m.setColorAt(i, col.copy(ramp(u * 0.72 + r * 0.34 - 0.04)));
      }
      for (let i = 0; i < S; i++) { const j = N + i, u = (idle * (0.22 + hash(i, 5) * 0.2) + hash(i, 6)) % 1, s = 0.016 * (1 - u) + 0.004; at0.set((hash(i, 7) - 0.5) * 0.2 + Math.sin(idle * 1.7 + i * 2.4) * 0.12 * u, 0.4 + u * 1.15, (hash(i, 8) - 0.5) * 0.2 + Math.cos(idle * 1.3 + i) * 0.08 * u); sz.set(s, s, s); M.compose(at0, q, sz); m.setMatrixAt(j, M); m.setColorAt(j, col.copy(ramp(0.3 + u * 0.6))); }
      for (let i = 0; i < C; i++) { const j = N + S + i, a = hash(i, 9) * 6.283, r = Math.sqrt(hash(i, 10)) * 0.24, s = 0.045 + hash(i, 11) * 0.03; at0.set(Math.cos(a) * r, -0.075, Math.sin(a) * r); sz.set(s, s * 0.8, s); M.compose(at0, q, sz); m.setMatrixAt(j, M); m.setColorAt(j, col.copy(ramp(0.72 + 0.2 * Math.sin(idle * 1.6 + i * 1.3) + r * 0.5))); }
      m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; glow.material.uniforms.amt.value = 0.5 + Math.sin(idle * 8) * 0.04 + Math.sin(idle * 12.7) * 0.03;
    };
  };
  root.LessonCore.sky = { livingFire, skyPlane, rays };   // for the other kits (history-saints.js)
  /** A small flame with its glow; returns what moves it. */
  const flame = (THREE, scene, x, y, z, V = 0.018, r = 0.36, amt = 0.6) => { const f = flameVox().mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); f.castShadow = false; f.position.set(x, y, z); scene.add(f); const g = glowDisc(THREE, scene, "#ffb45a", r, amt, x, y + 0.06, z + 0.06); return (idle) => { const k = Math.sin(idle * 7 + x * 5) * 0.06; f.scale.set(1 - k, 1 + k * 1.6, 1 - k); g.material.uniforms.amt.value = amt + k; }; };
  /** Drops of water that fall over somebody's head: from `top` at the hand, round the hair, to the water. */
  const pouring = (THREE, scene, hx, hz, top, head, low, N = 60) => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.05, 0.035), new THREE.MeshBasicMaterial({ color: "#d8f4ff", transparent: true, opacity: 0.9 }), N), M = new THREE.Matrix4(); m.userData.ignoreBounds = true; m.frustumCulled = false; scene.add(m);
    return (k, idle) => { m.visible = k > 0.01; for (let i = 0; i < N; i++) { const u = (idle * 0.9 + hash(i, 1)) % 1, a = hash(i, 1, 5) * 6.283, over = u > 0.3, r = over ? 0.42 + 0.05 * hash(i, 2) : 0.07 * hash(i, 2), y = over ? head - ((u - 0.3) / 0.7) ** 1.5 * (head - low) : top - (u / 0.3) * (top - head); M.makeScale(k, k, k); M.setPosition(hx + Math.cos(a) * r, y, hz + Math.sin(a) * r); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; };
  };

  // ───────── the things ─────────
  // the sign of Christ: X and P, the first two letters of his name in Greek. true where the gold is; x -14…14, y -17…17
  const chiRho = (x, y) => { const loop = Math.hypot((x - 4.2) / 1.05, y - 10.6); return (Math.abs(x) < 2 && y > -17 && y < 17) || (x >= 0 && loop < 6.6 && loop > 3.4) || (Math.abs(Math.abs(x) - Math.abs((y + 3) * 0.95)) < 2.1 && Math.abs(y + 3) < 13.5); };
  const BW = 21, BY = 34, BH = 48;                                      // the cloth: half its width, its foot, its height
  const bannerVox = (sign = true, cloth = true) => {
    const v = new Vox();
    if (cloth) {
      for (let y = 0; y < 98; y++) for (const [x, z] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) v.set(x, y, z, mod(y, 12) < 1 ? "#e2b444" : pick(["#8a5a34", "#7e502c", "#966640"], x, y >> 2, z));
      v.box(-BW - 4, BY + BH, -1, BW + 3, BY + BH + 1, 0, (x) => (Math.abs(x + 0.5) > BW + 1 ? "#e2b444" : pick(["#a8784a", "#9c6c40"], x >> 2, 1)));
      for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) v.box(s * (BW + 4), BY + BH - 1, k - 1, s * (BW + 4), BY + BH + 2, k, GOLD[k + 1]);
      for (let y = 98; y < 112; y++) for (let x = -5; x <= 4; x++) if (x === -1 || x === 0 || (y >= 105 && y <= 106)) for (const z of [-1, 0]) v.set(x, y, z, pick(GOLD, x, y));       // a little gold cross on top
      for (let y = 0; y < BH; y++) for (let x = -BW; x < BW; x++) { const e = Math.min(x + BW, BW - 1 - x, BH - 1 - y, y), gem = e === 2 && mod(x + y, 9) === 0, wave = Math.round(Math.sin(x * 0.3) * 0.8 * (1 - y / BH)); for (const q of [1, 2]) v.set(x, BY + y, q + wave, e < 4 ? (gem ? pick(["#c8303a", "#3a7ac0", "#f6f2e6"], x, y) : e === 0 || e === 3 ? "#c8942c" : pick(GOLD, x >> 1, y >> 1)) : pick(["#6a2c90", "#62288a", "#723498"], x >> 2, y >> 3)); }
      for (let x = -BW; x < BW; x++) if (mod(x, 3) !== 2) v.box(x, BY - 4 - mod(x, 2), 2, x, BY - 1, 2, pick(GOLD, x));                                                    // the fringe
    }
    if (sign) for (let y = -17; y <= 17; y++) for (let x = -14; x <= 14; x++) if (chiRho(x, y)) for (const q of [3, 4]) v.set(x, BY + 25 + y, q, q === 4 ? pick(["#ffd868", "#f8cc54", "#ffe08a"], x >> 1, y >> 1) : "#c8942c");
    return v;
  };
  // a Roman tent of pale leather: a ridge, two slopes, short walls, a red band, the door flaps tied back, ropes and pegs
  const tentVox = (seed = 1, band = "#b0362c") => {
    const v = new Vox(), W = 22, D = 26, H = 34, S = 10, SKIN = ["#e8d4aa", "#dfc99c", "#eedcb6", "#d8c090"];
    const half = (y) => (y < S ? W : Math.round(W * (1 - (y - S) / (H - S))));
    for (let y = 0; y <= H; y++) { const w = half(y), w2 = half(Math.min(H, y + 1)); for (let z = -D; z <= D; z++) for (const s of [-1, 1]) for (let x = Math.min(w, Math.max(w2, 0)); x <= w; x++) v.set(s * x, y, z, y === S || y === S + 1 ? band : mod(z + D, 13) === 0 ? "#c4a878" : pick(SKIN, (z + seed) >> 2, y >> 2, s)); }
    for (let y = 0; y < H; y++) { const w = half(y); for (let x = -w; x <= w; x++) { const open = y < 24 && Math.abs(x) < 8 - (y > 16 ? (y - 16) * 0.9 : 0); v.set(x, y, -D, pick(SKIN, x >> 2, y >> 2)); if (!open) v.set(x, y, D, y === S || y === S + 1 ? band : pick(SKIN, x >> 2, y >> 2, 3)); else v.set(x, y, D - 8, pick(["#6a4a30", "#5e402a"], x >> 1, y >> 1)); } }
    for (const s of [-1, 1]) for (let y = 0; y < 22; y++) v.box(s * (9 - (y > 9 && y < 13 ? 0 : 1)), y, D + 1, s * (10 + (y > 9 && y < 13 ? 0 : 2)), y, D + 2, y === 11 ? "#e2b444" : pick(SKIN, y >> 1, s));   // the flaps, tied back
    v.box(0, H, -D - 2, 0, H + 2, D + 2, "#8a5a34"); for (const z of [-D - 2, D + 2]) { v.box(0, H + 2, z, 0, H + 7, z, "#8a5a34"); v.box(-1, H + 7, z, 1, H + 8, z, "#e2b444"); }
    for (const s of [-1, 1]) for (const z of [-D, -8, 9, D]) for (let k = 0; k < 10; k++) v.set(s * (W + k), S - k, z, k === 9 ? "#6e4628" : "#cbb27c");
    for (let k = 0; k < 12; k++) v.box(-13 + k * 2, 0, D + 4, -12 + k * 2, 0, D + 12, k % 3 === 0 ? "#b0362c" : k % 3 === 1 ? "#e8d8b0" : "#3f6a7a");                   // a woven mat before the door
    return v;
  };
  // the Cross: two dark, worn beams with their grain, a wedge where they meet. The foot stands on y 0.
  const crossVox = (H = 62, arm = 19) => {
    const v = new Vox(), W = ["#7a4a2a", "#6e4024", "#865432", "#74462a"], Y = Math.round(H * 0.69);
    for (let y = 0; y < H; y++) for (let x = -3; x <= 2; x++) for (let z = -3; z <= 2; z++) { const edge = (x === -3 || x === 2) && (z === -3 || z === 2); if (edge && hash(x, y >> 1, z) > 0.5) continue; v.set(x, y, z, hash(x, 3, z) > 0.7 && mod(y + x * 7, 17) < 11 ? "#5a3219" : pick(W, x, y >> 3, z)); }
    for (let x = -arm; x < arm; x++) for (let y = Y - 3; y <= Y + 2; y++) for (let z = -2; z <= 3; z++) { const edge = (y === Y - 3 || y === Y + 2) && (z === -2 || z === 3); if (edge && hash(x >> 1, y, z) > 0.5) continue; v.set(x, y, z, hash(7, y, z) > 0.7 && mod(x + y * 7, 17) < 11 ? "#5a3219" : pick(W, x >> 3, y, z)); }
    return v;
  };
  // the Cross of light: bright in the middle, gold at the edge
  const lightVox = () => { const v = new Vox(); for (let y = -17; y <= 13; y++) for (let x = -10; x <= 10; x++) { const a = Math.abs(x) <= 2, b = Math.abs(y - 4) <= 2; if (!a && !b) continue; const e = Math.max(a ? 2 - Math.abs(x) : 0, b ? 2 - Math.abs(y - 4) : 0), tip = y === -17 || y === 13 || Math.abs(x) === 10; for (const z of e > 0 && !tip ? [-1, 0, 1] : [0]) v.set(x, y, z, e === 0 || tip ? "#ffdc84" : e === 1 ? "#fff0bc" : "#fffdf2"); } return v; };
  // the crane of Roman builders: two legs that meet at the top, a wheel with a drum, a rope. The stone hangs apart from it.
  const craneVox = () => {
    const v = new Vox(), W = ["#a87444", "#9c683c", "#b48050"], line = (x0, y0, z0, x1, y1, z1, c, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); for (let i = 0; i <= n; i++) { const k = i / n; v.box(Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k), Math.round(z0 + (z1 - z0) * k), Math.round(x0 + (x1 - x0) * k) + t, Math.round(y0 + (y1 - y0) * k), Math.round(z0 + (z1 - z0) * k) + t, c); } };
    for (const s of [-1, 1]) { line(-10, 0, s * 13, 17, 60, s * 2, (x, y, z) => pick(W, x >> 1, y >> 3, z), 2); v.box(-13, 0, s * 13 - 2, -6, 1, s * 13 + 4, "#7a5030"); }
    for (const [y, w] of [[14, 11], [30, 8], [46, 5]]) v.box(Math.round(-10 + y * 0.45), y, -w, Math.round(-10 + y * 0.45) + 1, y + 1, w + 2, "#8a5a34");
    for (let a = 0; a < 110; a++) { const q = a / 110 * 6.283, c = Math.cos(q) * 12, s = Math.sin(q) * 12; for (const z of [-4, 5]) v.box(Math.round(-4 + c), Math.round(18 + s), z, Math.round(-4 + c) + 1, Math.round(18 + s) + 1, z, pick(W, a >> 2, 1)); if (a % 5 === 0) v.box(Math.round(-4 + c), Math.round(18 + s), -3, Math.round(-4 + c), Math.round(18 + s), 4, "#8a5a34"); }
    for (let k = 0; k < 4; k++) { const q = k * Math.PI / 4; for (let r = -11; r <= 11; r++) for (const z of [-4, 5]) v.set(Math.round(-4 + Math.cos(q) * r), Math.round(18 + Math.sin(q) * r), z, "#8a5a34"); }
    v.box(-6, 16, -9, -2, 20, 10, (x, y, z) => (Math.abs(z) < 4 ? null : pick(W, x, y, z >> 2))); for (const [k, c] of v.m) if (c[3] === null) v.m.delete(k);
    line(-2, 20, 0, 17, 60, 0, "#d8bc84", 0); v.box(16, 58, -1, 20, 62, 2, "#6e4628"); line(17, 60, 0, -34, 4, 0, "#d8bc84", 0);
    return v;
  };
  /** The thin gold of the emperor's robe, finer than his blocks: a narrow belt and a gold edge at the hem. V: the size of one of his blocks. */
  const goldTrim = (THREE, V = 0.15) => {
    const group = new THREE.Group(), gold = new THREE.MeshLambertMaterial({ color: "#e2b444" }), band = (y, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(V * 3.1, V * h, V * 1.2), gold); m.position.set(-V * 0.5, V * y, V * 0.5); group.add(m); return m; };
    return { group, hem: band(0.14, 0.24), belt: band(1.42, 0.26) };
  };
  /** Puts it on `who` in a place (a set's tick is given the cast). While he walks the hem moves with his legs, so only the belt shows. */
  const trimFor = (THREE, who, marks) => { let t = null; const spots = Object.values(marks); return (cast) => { const a = cast?.[who]; if (!a?.group) return; if (!t) { t = goldTrim(THREE, a.hand?.userData.V ?? 0.15); a.group.add(t.group); } const p = a.group.position; t.hem.visible = spots.some((m) => Math.hypot(m.pos[0] - p.x, m.pos[2] - p.z) < 0.004); }; };
  if (asProp) {
    PROPS["thumb-robe-gold"] = (THREE, { spec } = {}) => { const v = spec?.v ?? 0.15, { group: g } = goldTrim(THREE, v), group = new THREE.Group(); g.position.set(v / 2, 0, v / 2); group.add(g); return { group }; };   // for the thumbnail (its blocks sit half a block over)
    PROPS["chi-rho-banner"] = asProp(() => bannerVox(), 0.0235); PROPS["camp-tent"] = asProp(() => tentVox(), 0.045); PROPS["found-cross"] = asProp(() => crossVox(), 0.036); PROPS["builders-crane"] = asProp(craneVox, 0.06);
    const P = (THREE, { spec } = {}) => { const group = new THREE.Group(), m = lightVox().mesh(THREE, spec?.size ?? 0.08, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); m.castShadow = false; group.add(m); return { group }; }; P.vox = lightVox; PROPS["light-cross"] = P;
    // for the thumbnail: the Cross of light with its rays, `size` as above
    PROPS["thumb-light-cross"] = (THREE, { spec } = {}) => { const S = spec?.size ?? 0.08, { group } = P(THREE, { spec }); const r = rays(THREE, group, { x: 0, y: 4 * S, z: -0.3, len: 26 * S, n: 14, width: 3.2 * S, around: true, color: "#ffe9a8" }); r.set(1.5, 1); glowDisc(THREE, group, "#fff0c0", 20 * S, 0.9, 0, 3 * S, -0.25); return { group }; };
  }

  // ───────── Grandpa's study, with the new city on the old map (Part map.city: a golden cross and a glow at Constantinople) ─────────
  SETS["study-new-city"] = function (THREE, scene, opts) {
    const base = SETS["grandpas-study"](THREE, scene, opts), v = new Vox(); v.box(-1, 0, 0, 1, 10, 1, (x, y) => pick(GOLD, x, y)); v.box(-4, 5, 0, 4, 7, 1, (x, y) => pick(GOLD, x, y));
    const m = v.mesh(THREE, 0.014, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }), x = -0.56, y = 2.297, z = -1.9 + 0.012 + 0.0315 * 3; m.position.set(x, y, z); m.castShadow = false; m.userData.ignoreBounds = true; scene.add(m); const g = glowDisc(THREE, scene, "#ffd060", 0.42, 0, x, y + 0.07, z + 0.03); let k1 = 0;
    return { ...base, parts: { ...base.parts, "map.city": { fade: 1, set(k) { k1 = smooth(k); } } }, tick(t, idle, ...r) { base.tick?.(t, idle, ...r); m.visible = g.visible = k1 > 0.01; m.scale.setScalar(0.3 + 0.7 * k1); g.material.uniforms.amt.value = k1 * (0.95 + Math.sin(idle * 2) * 0.12); } };
  };

  // ───────── the camp above the Tiber ─────────
  SETS["milvian-camp"] = function (THREE, scene) {
    scene.background = new THREE.Color("#5a62a8"); scene.fog = new THREE.Fog("#e0a088", 22, 62);
    skyPlane(THREE, scene, ["#ffd28a", "#ffc488", "#f8a884", "#d88c9c", "#a87cb0", "#7468b0", "#4c579c", "#3a4688"], -5, 17);
    const V = 0.1, A = fineLayer(V), B = fineLayer(0.05), far = fineLayer(0.4), city = fineLayer(0.2);
    // the top of the hill: grass in the evening light, a trodden place where people stand, tufts and small flowers
    const GR = ["#8a9a4c", "#7e9046", "#96a454", "#728640"], TR = ["#c8a870", "#bc9c64", "#d2b47c"], hillY = (z) => (z > -3.6 ? 0 : -((-3.6 - z) ** 1.5) * 0.35);
    const trod = (x, z) => (x / 3.3) ** 2 + ((z + 0.1) / 1.5) ** 2 < 1 + (hash(Math.round(x * 5), 4, Math.round(z * 5)) - 0.5) * 0.35;
    for (let i = -110; i < 110; i++) for (let k = -90; k < 52; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, y = Math.round(hillY(z) / V), t = trod(x, z); A.set(i, y - 1, k, pick(t ? TR : GR, i >> 1, 1, k >> 1)); if (y < 0) A.box(x, y * V - 0.5, z, x, y * V - 0.1, z, "#7e9046");
      if (!t && y === 0 && hash(i, 5, k) > 0.93) { const h = 0.08 + hash(i, 7, k) * 0.1; B.box(x - 0.02, 0, z - 0.02, x + 0.03, h, z + 0.03, pick(["#a0ae5a", "#8a9c4a", "#b4b866"], i, k)); if (hash(i, 6, k) > 0.72) B.box(x - 0.04, h, z - 0.04, x + 0.05, h + 0.05, z + 0.05, pick(["#fbe6b0", "#e8785a", "#f0c050"], i, k)); } }
    // the valley with the river, gold where the sky lies on it, and the bridge with its arches
    const river = (x) => -20.6 + Math.sin(x * 0.16 + 0.6) * 1.8;
    for (let i = -80; i < 80; i++) for (let k = -86; k < -28; k++) { const x = (i + 0.5) * 0.4, z = (k + 0.5) * 0.4, d = Math.abs(z - river(x)); far.set(i, -8, k, d < 1.3 ? pick(["#f8c890", "#eeb488", "#c89cac", "#fcd8a0"], i >> 1, k) : d < 1.7 ? "#c8ac74" : pick(["#8c9a54", "#98a45c", "#7e8e4e", "#a8a860"], i >> 2, 1, k >> 1)); }
    const bs = ashlar(["#e8c8a0", "#dcba92", "#f0d4ae"], "x", 3, 5); for (let i = -26; i < 26; i++) for (let y = 0; y < 13; y++) { const p = mod(i, 13) - 6, hole = y < 9 && Math.hypot(p, Math.max(0, y - 3)) < 5; if (hole) continue; for (let k = 0; k < 6; k++) city.set(i + 24, y - 15, -103 + k, y === 12 ? "#f4dcb8" : bs(i, y, k)); }
    // trees along the water
    for (let n = 0; n < 26; n++) { const x = -26 + n * 2.1 + hash(n, 1), z = river(x) + (n % 2 ? 2.4 : -2.3), r = 0.55 + hash(n, 2) * 0.4; far.ball(x, -2.4 + r * 0.6, z, r, r * 1.2, r, (a, b, c) => pick(["#5e7a44", "#6a864a", "#526c3e"], a, b, c), 0.2); }
    // ── Rome far off: walls with towers, hills full of houses, temples, a round dome, an aqueduct; lights in the windows
    const WALL = ["#eec89c", "#e4bc90", "#f4d2a8"], rise = (x) => 1.0 + 1.3 * Math.exp(-(((x + 9) / 5) ** 2)) + 1.7 * Math.exp(-(((x - 8) / 6) ** 2)) + 0.8 * Math.exp(-((x / 3) ** 2));
    for (let i = -110; i < 110; i++) { const x = (i + 0.5) * 0.2; for (let y = 0; y < 6 + (mod(i, 14) < 4 ? 3 : 0) + (mod(i, 2) && mod(i, 14) > 3 ? 1 : 0); y++) for (let k = 0; k < 2 + (mod(i, 14) < 4 ? 1 : 0); k++) city.set(i, y - 14, -122 + k, pick(WALL, i >> 1, y >> 1)); void x; }
    for (let n = 0; n < 130; n++) { const x = -21 + hash(n, 1) * 42, u = hash(n, 2), y = -2.6 + u * (rise(x) + 1.2), z = -25.2 - u * 3.4, w = 0.7 + hash(n, 3) * 0.7, h = 0.6 + hash(n, 4) * 0.6, c = pick(["#f8dcb0", "#f0c898", "#fae4c0", "#e8b488"], n, 3); city.box(x, y - 1.2, z - 0.8, x + w, y + h, z, (a, b, d) => mix(c, 0.03)(a, b, d)); for (let k = 0; k < 2; k++) city.box(x - 0.2 + k * 0.2, y + h + k * 0.2, z - 1.0, x + w + 0.2 - k * 0.2, y + h + 0.2 + k * 0.2, z + 0.2 - k * 0.2, pick(["#c0603c", "#b05434", "#cc7048"], n, k)); if (n % 2) city.box(x + 0.2, y + h - 0.6, z, x + 0.4, y + h - 0.4, z + 0.05, "#ffe08a"); }
    const templeV = PROPS["roman-temple"]?.vox; if (templeV) { const t = templeV(); put(THREE, scene, t, 0.05, 8.3, 0.55, -27.2, -0.1, { cast: false }); put(THREE, scene, t, 0.036, -8.9, 0.15, -27.0, 0.1, { cast: false }); }
    city.box(-1.8, -1.2, -28, 2.6, 0.9, -25.4, (x, y) => (mod(y, 4) === 0 ? "#d8ac80" : pick(WALL, x >> 1, y))); city.ball(0.4, 0.9, -26.8, 2.0, 1.5, 1.2, (x, y) => (y % 2 ? "#e0b48c" : "#ecc49a"));   // the round temple with its dome
    for (let i = -110; i < -46; i++) for (let y = 0; y < 14; y++) { const p = mod(i, 8) - 3.5; if (y < 11 && Math.hypot(p, Math.max(0, y - 7)) < 2.8) continue; city.set(i, y - 9, -132, y > 11 ? "#f4d2a8" : pick(WALL, i, y)); }
    for (const [hx, hw, hh] of [[-24, 13, 3.8], [22, 15, 4.4], [2, 18, 2.4]]) far.ball(hx, -2.6, -32, hw, hh, 2, (x, y, z) => mix("#a88a98", 0.04)(x >> 1, y, z), 0.04);
    // tents left and right, more behind them on the slope
    const tents = [tentVox(1), tentVox(5, "#3f5a8a"), tentVox(9, "#c08a2c")];
    for (const [k, x, z, ry, s, y] of [[0, -4.15, -2.1, 0.62, 0.052, 0], [1, 4.55, -2.0, -0.62, 0.052, 0], [2, -7.0, -0.6, 0.9, 0.05, 0], [0, 7.2, -0.3, -0.95, 0.05, 0]]) put(THREE, scene, tents[k], s, x, y - 0.01, z, ry);
    const pine = PROPS["umbrella-pine"]?.vox; if (pine) for (const [x, z, s, q] of [[-6.4, -4.6, 0.085, 2], [6.9, -4.4, 0.092, 5]]) put(THREE, scene, pine(q, 40), s, x, hillY(z) - 0.05, z, q);
    // the campfire: a ring of stones, crossed logs, a pot on three legs beside it
    const FX = 2.55, FZ = 1.05; for (let a = 0; a < 11; a++) { const q = a / 11 * 6.283; B.ball(FX + Math.cos(q) * 0.34, 0.05, FZ + Math.sin(q) * 0.34, 0.09, 0.08, 0.09, pick(["#a89c90", "#94887c", "#b8aca0"], a, 1)); }
    for (let a = 0; a < 5; a++) { const q = a * 1.26 + 0.3; for (let k = 0; k < 6; k++) B.box(FX + Math.cos(q) * (0.26 - k * 0.045), k * 0.05, FZ + Math.sin(q) * (0.26 - k * 0.045), FX + Math.cos(q) * (0.26 - k * 0.045) + 0.06, k * 0.05 + 0.05, FZ + Math.sin(q) * (0.26 - k * 0.045) + 0.06, k > 3 ? "#e8743a" : pick(["#6e4628", "#5e3a20"], a, k)); }
    const fire = livingFire(THREE, scene, FX, 0.1, FZ), warm = new THREE.PointLight("#ff9a4a", 0.8, 5, 1.4); warm.position.set(FX, 0.7, FZ + 0.2); scene.add(warm);
    put(THREE, scene, jarVox(), 0.03, 3.3, 0, 0.45, 0.4); for (let k = 0; k < 3; k++) B.box(3.2 + k * 0.14, 0, 1.05, 3.3 + k * 0.14, 0.1, 1.55, mix("#8a5a34", 0.1)); for (let k = 0; k < 2; k++) B.box(3.27 + k * 0.14, 0.1, 1.05, 3.37 + k * 0.14, 0.2, 1.55, mix("#7a4e2c", 0.1));
    // the banner in its stand of stones
    const SX = -1.72, SZ = -0.35, flag = new THREE.Group(), cloth = put(THREE, flag, bannerVox(false), 0.0235, 0, 0, 0), sign = put(THREE, flag, bannerVox(true, false), 0.0235, 0, 0, 0, 0, { mat: { emissive: new THREE.Color("#4a3208") } }); void cloth; flag.position.set(SX, 0, SZ); flag.rotation.y = 0.12; scene.add(flag);
    const signGlow = glowDisc(THREE, scene, "#ffd878", 1.0, 0, SX, (BY + 25) * 0.0235, SZ + 0.2); for (let a = 0; a < 7; a++) { const q = a / 7 * 6.283; B.ball(SX + Math.cos(q) * 0.13, 0.05, SZ + Math.sin(q) * 0.13, 0.08, 0.09, 0.08, pick(["#a89c90", "#94887c", "#b8aca0"], a, 2)); }
    clouds(THREE, scene, [[-17, 9.4, -33.5, 1.1], [14, 8.2, -33.5, 1.0], [22, 11.4, -33, 0.9], [-9, 5.2, -34, 0.7]], ["#ffd8b8", "#fcc4a4", "#f4b0a4"], "#9a6a70");
    // ── the sun low over the city, and the Cross of light above it
    const CX = -6.0, CY = 7.0, sunny = glowDisc(THREE, scene, "#ffe2a0", 7, 0.95, CX, 1.6, -31.13); void sunny; glowDisc(THREE, scene, "#fff8e0", 1.9, 1.6, CX, 1.6, -31.08);
    const beam = rays(THREE, scene, { x: CX, y: CY + 0.8, z: -31.4, len: 8.5, n: 16, width: 0.8, around: true, color: "#ffeab0" }), halo = glowDisc(THREE, scene, "#fff0c0", 7.5, 0, CX, CY + 0.6, -31.2), cross = lightVox().mesh(THREE, 0.2, { material: new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true }) }); cross.castShadow = false; cross.position.set(CX, CY, -30.8); cross.userData.ignoreBounds = true; scene.add(cross);
    for (let x = 30; x < 72; x++) for (let z = 0; z < 40; z++) for (let y = -4; y < 0; y++) B.del(x, y, z); for (let x = -50; x < -20; x++) for (let z = -20; z < 10; z++) for (let y = -4; y < 0; y++) B.del(x, y, z);
    scene.add(aside(A.mesh(THREE)), B.mesh(THREE), far.mesh(THREE, { cast: false }), aside(city.mesh(THREE, { cast: false }), 9));
    const hemi = new THREE.HemisphereLight("#ffe8dc", "#a08468", 0.76); scene.add(hemi); const fill = new THREE.PointLight("#ffe0c0", 0.4, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#ffd0a0", 0.5, [-4.0, 9, 5.5], [0, 0, -0.8], 8);
    const lamp = new THREE.PointLight("#fff0c0", 0, 14, 1); lamp.position.set(-1.6, 3.6, 0.8); scene.add(lamp); let k1 = 0, k2 = 0;
    const trim = trimFor(THREE, "con-camp", { a: at(0.35, 0.15, 0), b: at(-0.75, 0.05, 0) });
    return {
      marks: { emperor: at(0.35, 0.15, -1.15), g1: at(1.42, -0.65, -0.9), g2: at(2.78, -0.75, -0.75), sign: at(-0.75, 0.05, -0.55) },
      solids: [[SX, SZ, 0.4, 0.4, 2], [FX, FZ, 0.8, 0.8, 0.5], [3.35, 1.3, 0.6, 0.6, 0.3]], solidNames: ["the banner", "the campfire", "the firewood"],
      shots: { wide: { pos: [0, 1.55, 6.2], look: [0, 1.62, -1.0] }, card: { pos: [0.2, 1.6, 6.3], look: [0.25, 1.62, -1.0] }, banner: { pos: [-0.1, 1.5, 5.1], look: [-0.14, 1.4, -0.6] } },
      parts: { "camp.cross": { fade: 1.8, set(k) { k1 = smooth(k); } }, "camp.sign": { fade: 1.2, set(k) { k2 = smooth(k); } } },
      tick(t, idle, dt, cast) {
        trim(cast);
        fire(idle); warm.intensity = 0.8 + Math.sin(idle * 9) * 0.08 + Math.sin(idle * 13.7) * 0.06; flag.rotation.y = 0.12 + Math.sin(idle * 0.9) * 0.025;
        cross.visible = k1 > 0.01; cross.material.opacity = k1; cross.scale.setScalar(0.85 + k1 * 0.15); beam.set(k1 * 1.5, idle); halo.material.uniforms.amt.value = k1 * (0.85 + Math.sin(idle * 1.1) * 0.07); lamp.intensity = k1 * 0.4;
        sign.visible = k2 > 0.01; sign.position.z = (1 - k2) * -0.06; signGlow.material.uniforms.amt.value = k2 * (1 - k2) * 3.2 + k2 * 0.22;
      },
    };
  };

  // ───────── the day the doors opened ─────────
  /** Houses of a Roman town: plaster, shutters, flower boxes, tiled roofs. `C` in blocks of 0.1, `B` of 0.05. */
  const townHouse = (C, B, x0, z1, w, floors, wall, i, d = 2.2) => {
    const h = 0.6 + floors * 1.15; C.box(x0, 0, z1 - d, x0 + w, h, z1, (x, y, z) => (y < 4 ? "#b06a48" : mod(y, 12) === 5 && y > 8 ? "#f4e6c8" : mix(wall, 0.03)(x >> 1, y >> 1, z >> 1)));
    for (let k = 0; k < 5; k++) C.box(x0 - 0.2, h + k * 0.1, z1 - d, x0 + w + 0.2, h + 0.1 + k * 0.1, z1 + 0.3 - k * 0.2, (x, y, z) => (mod(x, 3) === 0 ? "#a04a2c" : pick(TILE, x, y, z)));
    const n = Math.max(1, Math.round(w / 1.3)), s = w / n; for (let q = 0; q < n; q++) for (let f = 0; f < floors; f++) { const c = x0 + (q + 0.5) * s, y = 0.75 + f * 1.15; C.box(c - 0.2, y, z1, c + 0.2, y + 0.6, z1 + 0.03, "#54483a"); for (const e of [-1, 1]) C.box(c + e * 0.3 - 0.1, y, z1, c + e * 0.3 + 0.1, y + 0.6, z1 + 0.06, mod(i, 2) ? "#5a7a4a" : "#3f6a8a"); B.box(c - 0.4, y - 0.1, z1, c + 0.4, y, z1 + 0.2, "#ecdcb8"); for (let g = 0; g < 6; g++) B.ball(c - 0.3 + g * 0.12, y + 0.06, z1 + 0.14, 0.07, 0.07, 0.06, g % 3 ? "#6a9a48" : BLOOM[(g + i + f) % 6]); }
  };
  SETS["freedom-square"] = function (THREE, scene) {
    scene.background = new THREE.Color("#8cc8f2"); scene.fog = new THREE.Fog("#e4ecec", 22, 60); skyPlane(THREE, scene, ["#f8f0dc", "#dcecf0", "#a4d6f4", "#74bcee", "#54a4e4"]);
    const V = 0.1, A = fineLayer(V), B = fineLayer(0.05), C = fineLayer(V), far = fineLayer(0.4);
    // the square: large pale stones with bands of rose, a round pattern in the middle
    for (let i = -190; i < 190; i++) for (let k = -120; k < 92; k++) { const x = (i + 0.5) * 0.05, z = (k + 0.5) * 0.05, r = Math.hypot(x, z - 0.2), a = Math.atan2(z - 0.2, x), ring = r < 2.35, row = Math.floor(k / 11), n = Math.floor((i + (row & 1 ? 8 : 0)) / 17), joint = mod(k, 11) === 0 || mod(i + (row & 1 ? 8 : 0), 17) === 0;
      const star = Math.abs(Math.sin(a * 4)) * 0.55 + 0.75; B.set(i, -1, k, ring ? (r > 2.2 || (r > 1.62 && r < 1.72) ? "#b87a62" : r > 1.72 ? (mod(Math.floor((a / 6.2832) * 40), 2) ? "#e8c8a8" : "#d89a7c") : r < star ? (r < star - 0.09 ? pick(["#dca088", "#d4967c"], i >> 2, k >> 2) : "#b87a62") : pick(["#f2e6ce", "#ecdec4"], i >> 2, k >> 2)) : joint ? "#c4b498" : mix(["#eadcc0", "#e2d2b4", "#f0e4cc", "#dccaaa"][Math.floor(hash(n, row) * 4)], 0.015)(i >> 2, 0, k >> 2)); }
    A.box(-21.7, -0.2, -33.1, 21.7, -0.06, 6, (x, y, z) => pick(["#dccba2", "#d2c096", "#e4d4ae"], x >> 2, z >> 2));
    // ── the prison: dark rough stone, small windows with bars, a gate with a round arch
    const GX = -3.0, PZ = -2.3, ST = ashlar(["#8a7c70", "#7e7064", "#968878", "#74685c"], "x", 5, 10), hole = (x, y) => { const X = (x + 0.5) * V - GX, Y = (y + 0.5) * V; return Y < 1.25 ? Math.abs(X) < 0.72 : Math.hypot(X, Y - 1.25) < 0.72; };
    for (let x = -88; x < -8; x++) for (let y = 0; y < 38; y++) for (let k = 0; k < 6; k++) if (!hole(x, y)) { const X = (x + 0.5) * V - GX, Y = (y + 0.5) * V, rim = Y < 1.25 ? Math.abs(X) < 0.98 : Math.hypot(X, Y - 1.25) < 0.98; C.set(x, y, Math.round(PZ / V) - k, rim ? (Y < 1.25 ? (mod(y, 6) < 3 ? "#b4a490" : "#a89882") : Math.floor(Math.atan2(Y - 1.25, X) * 4.5) & 1 ? "#b4a490" : "#988872") : ST(x, y, k)); }
    C.box(-8.9, 3.8, PZ - 0.7, -0.7, 4.0, PZ + 0.1, (x) => (mod(x, 3) ? "#a09080" : "#908070")); for (let x = -89; x < -7; x += 6) C.box(x * V, 4.0, PZ - 0.5, x * V + 0.3, 4.3, PZ + 0.1, (a, b, c) => ST(a, b, c));
    for (const wx of [-7.2, -5.3, -1.4]) { C.cut(wx - 0.3, 2.2, PZ - 0.2, wx + 0.3, 2.8, PZ); C.box(wx - 0.3, 2.2, PZ - 0.3, wx + 0.3, 2.8, PZ - 0.2, "#3a322c"); for (let q = 0; q < 4; q++) B.box(wx - 0.25 + q * 0.15, 2.2, PZ - 0.1, wx - 0.2 + q * 0.15, 2.8, PZ - 0.05, "#4a4a50"); C.box(wx - 0.4, 2.1, PZ, wx + 0.4, 2.2, PZ + 0.1, "#b4a490"); }
    for (let x = -40; x < -20; x++) for (let z = 0; z < 26; z++) { C.set(x, -1, Math.round(PZ / V) - z, mix("#6a5e52", 0.06)(x >> 2, 0, z >> 2)); } C.box(GX - 1.0, 0, PZ - 2.7, GX + 1.0, 2.3, PZ - 2.6, (x, y, z) => mix("#5c5046", 0.06)(x >> 2, y >> 1, z)); for (const s of [-1, 1]) C.box(GX + s * 0.95 - 0.05, 0, PZ - 2.6, GX + s * 0.95 + 0.05, 2.3, PZ - 0.6, mix("#645848", 0.06)); C.box(GX - 1, 2.2, PZ - 2.6, GX + 1, 2.3, PZ - 0.6, "#4a4038");
    const torch = flame(THREE, scene, GX + 0.6, 1.35, PZ - 2.4, 0.03, 0.7, 0.8); B.box(GX + 0.57, 1.0, PZ - 2.55, GX + 0.63, 1.35, PZ - 2.4, "#4a3222"); const inner = new THREE.PointLight("#ffb060", 0.6, 4, 1.3); inner.position.set(GX, 1.5, PZ - 1.5); scene.add(inner);
    // its two doors of oak with iron bands, on hinges
    const leaf = (s) => { const L = fineLayer(0.05), g = new THREE.Group(); for (let x = 0; x < 14; x++) for (let y = 0; y < 40; y++) { const X = 0.7 - (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05; if (Y > 1.25 && Math.hypot(X, Y - 1.25) > 0.71) continue; const iron = [6, 7, 18, 19, 27, 28].includes(y), stud = iron && mod(x, 4) === 1; for (let q = 0; q < 2; q++) L.set(s > 0 ? -1 - x : x, y, q, stud ? "#8a8a92" : iron ? "#4a4a50" : mod(x, 5) === 0 ? "#4a2e1a" : mix("#7a4e2c", 0.07)(x, y >> 3, 0)); if (stud) L.set(s > 0 ? -1 - x : x, y, 2, "#9a9aa2"); } const m = L.mesh(THREE); g.add(m); g.position.set(GX + s * 0.705, 0.012, PZ - 0.06); scene.add(g); return g; };
    const doors = [leaf(-1), leaf(1)];
    // ── the church: pale walls, a gable with a gold cross, three windows, a porch with columns and a garland; the door stands open
    const HX = 3.55, HZ = -3.5, W = 2.0, PL = ashlar(["#fbf4e4", "#f4ead6", "#fdf8ec", "#eee2ca"], "x", 5, 11), dr = (X, Y) => (Y < 1.5 ? Math.abs(X) < 0.65 : Math.hypot(X, Y - 1.5) < 0.65);
    for (let x = -20; x < 20; x++) { const X = (x + 0.5) * V, top = 4.7 - Math.abs(X) * 0.62; for (let y = 0; y < top / V; y++) { const Y = (y + 0.5) * V; if (dr(X, Y)) continue; const wr = Math.hypot(X, Y - 3.72), win = wr < 0.42 ? 1 : wr < 0.56 ? 0 : -1, rim = Y < 1.5 ? Math.abs(X) < 0.85 : Math.hypot(X, Y - 1.5) < 0.85; for (let k = 0; k < 4; k++) C.set(Math.round(HX / V) + x, y, Math.round(HZ / V) - k, win > 0 ? (k ? (wr < 0.14 ? "#f6d060" : Math.floor(Math.atan2(Y - 3.72, X) * 1.274 + 8) & 1 ? pick(["#4a8ac0", "#5a9ac8"], x, y) : pick(["#c8503c", "#d86a4c"], x, y)) : null) : win === 0 ? "#e2b85a" : rim ? (Math.floor(Math.atan2(Math.max(0, Y - 1.5), X) * 5) & 1 ? "#c8785a" : "#f0dcb8") : y < 5 ? "#c88a6a" : PL(x, y, k)); } }
    for (const [k, c] of C.m) if (c[3] === null) C.m.delete(k);
    for (let z = 0; z < 60; z++) for (let x = -23; x < 23; x++) { const X = Math.abs(x + 0.5) * V, y = Math.round((4.78 - X * 0.62) / V); C.set(Math.round(HX / V) + x, y, Math.round(HZ / V) + 1 - z, mod(x, 3) === 0 ? "#a04a2c" : pick(TILE, x, z >> 1)); C.set(Math.round(HX / V) + x, y - 1, Math.round(HZ / V) + 1 - z, "#a85636"); }
    for (const s of [-1, 1]) C.box(HX + s * W - (s > 0 ? 0.1 : 0), 0, HZ - 5.6, HX + s * W + (s < 0 ? 0.1 : 0), 3.5, HZ, (x, y, z) => PL(z, y, x));
    B.box(HX - 0.05, 4.95, HZ - 0.1, HX + 0.05, 5.65, HZ, "#e2b444"); B.box(HX - 0.22, 5.32, HZ - 0.1, HX + 0.22, 5.42, HZ, "#e2b444");
    C.box(HX - 1.9, 0, HZ - 5.0, HX + 1.9, 0.01, HZ, (x, y, z) => ((x >> 2) + (z >> 2)) & 1 ? "#e8d4b0" : "#c88a6a"); C.box(HX - 1.9, 0, HZ - 5.2, HX + 1.9, 3.4, HZ - 5.0, (x, y) => { const X = (x + 0.5) * V - HX, Y = (y + 0.5) * V; return Math.hypot(X, Y - 1.3) < 1.25 && Y > 0.8 ? ((Math.abs(X) < 0.12 && Y > 1.0 && Y < 2.2) || (Math.abs(Y - 1.75) < 0.12 && Math.abs(X) < 0.42) ? "#fff6dc" : pick(GOLD, x, y)) : "#e8c89a"; });
    B.box(HX - 0.45, 0, HZ - 4.2, HX + 0.45, 0.7, HZ - 3.8, (x, y) => (y > 11 ? "#fdf8ec" : "#d8c09a")); const inLamp = new THREE.PointLight("#ffd890", 1.0, 6, 1.1); inLamp.position.set(HX, 2.0, HZ - 2.6); scene.add(inLamp); const altar = [-0.3, 0.3].map((q) => flame(THREE, scene, HX + q, 0.95, HZ - 4.0, 0.022, 0.4, 0.7)); for (const q of [-0.3, 0.3]) B.box(HX + q - 0.03, 0.7, HZ - 4.03, HX + q + 0.03, 0.95, HZ - 3.97, "#fdf6e2");
    for (const s of [-1, 1]) for (let k = 0; k < 13; k++) for (let y = 0; y < 42; y++) { const Y = (y + 0.5) * 0.05, X = 0.65 - (k + 0.5) * 0.05; if (Y > 1.5 && Math.hypot(X, Y - 1.5) > 0.65) continue; B.set(B.r(HX + s * 0.72) + (s > 0 ? 0 : -1), y, B.r(HZ) + 1 + k, mod(y, 14) === 3 ? "#c8942c" : mod(k, 4) === 0 ? "#5a3820" : mix("#8a5a34", 0.06)(k, y >> 2, 1)); }   // the open doors
    for (const s of [-1, 1]) { const cx = HX + s * 1.45, cz = HZ + 0.75; for (let y = 0; y < 48; y++) { const cap = y < 4 || y > 43, r = cap ? 3.6 : 2.6; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (cap ? Math.max(Math.abs(a), Math.abs(c)) < 4 : Math.hypot(a, c) <= r) B.set(B.r(cx) + a, y, B.r(cz) + c, y === 43 || y === 4 ? "#e2b85a" : mod(Math.round(Math.atan2(c, a) * 4), 2) ? "#e6dcc6" : "#fbf7ec"); } }
    C.box(HX - 1.8, 2.4, HZ, HX + 1.8, 2.6, HZ + 1.0, (x, y) => (y & 1 ? "#f4ead6" : "#dccaaa")); for (let k = 0; k < 6; k++) C.box(HX - 2.0, 2.6 + k * 0.06, HZ, HX + 2.0, 2.7 + k * 0.06, HZ + 1.2 - k * 0.2, (x, y, z) => (mod(x, 3) === 0 ? "#a04a2c" : pick(TILE, x, z)));
    // garlands of leaves and flowers: on the porch, across the square, over the prison gate's wall
    const garland = (x0, y0, z0, x1, y1, z1, sag) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 0.07); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - sag * 4 * k * (1 - k), z = z0 + (z1 - z0) * k; B.ball(x, y, z, 0.07, 0.07, 0.07, (a, b, c) => pick(LEAF, a, b, c), 0.4); if (i % 4 === 1) B.ball(x, y - 0.02, z + 0.05, 0.065, 0.065, 0.05, BLOOM[(i >> 2) % 6]); } };
    garland(HX - 1.45, 2.36, HZ + 1.02, HX, 2.36, HZ + 1.02, 0.22); garland(HX, 2.36, HZ + 1.02, HX + 1.45, 2.36, HZ + 1.02, 0.22); garland(-1.0, 3.55, PZ + 0.1, HX - 2.1, 3.4, HZ + 0.1, 0.55);
    // houses and a street between them, hills and trees behind
    townHouse(C, B, -0.45, -8.2, 2.1, 3, "#f2cfa0", 1); townHouse(C, B, 6.0, -3.6, 3.2, 3, "#eab890", 2); townHouse(C, B, -3.4, -9.4, 2.6, 4, "#f6e4c0", 3); townHouse(C, B, 9.4, -3.4, 3, 2, "#f4e0b8", 4);
    for (const [hx, hz, hw, hh, c] of [[-8, -30, 18, 6, "#a4bc84"], [14, -30, 17, 7, "#98b478"], [3, -32, 24, 4.6, "#b0c494"]]) far.ball(hx, -0.4, hz, hw, hh, 2.4, (x, y, z) => mix(c, 0.06)(x >> 1, y, z >> 1), 0.05);
    for (const [x, z, q, s] of [[0.95, -5.3, 1, 0.062], [6.0, -3.0, 4, 0.055], [-0.5, -3.0, 6, 0.05]]) put(THREE, scene, cypressVox(q, 44), s, x, 0, z, q);
    // pots of flowers along the walls
    const pot = (x, z, s, i) => { for (let y = 0; y < 6; y++) { const r = 2.6 + y * 0.35; for (let a = -5; a <= 5; a++) for (let c = -5; c <= 5; c++) if (Math.hypot(a, c) <= r) B.set(B.r(x) + a, y, B.r(z) + c, y === 4 ? "#e8c088" : pick(["#c0703e", "#b46636"], a, y, c)); } for (let g = 0; g < 22; g++) { const a = g * 2.4, r = Math.sqrt(g / 22) * 0.24 * s; B.ball(x + Math.cos(a) * r, 0.4 + (0.26 - r) * 0.8, z + Math.sin(a) * r, 0.065, 0.065, 0.065, g % 3 === 0 ? pick(LEAF, g) : BLOOM[(g + i) % 6]); } };
    pot(-1.75, -2.0, 1, 0); pot(-4.3, -2.0, 1, 2); pot(HX - 1.05, HZ + 1.35, 1, 4); pot(HX + 1.1, HZ + 1.35, 1, 1); pot(-5.6, -1.9, 1.1, 5); pot(5.95, -2.2, 1.1, 3);
    clouds(THREE, scene, [[-14, 11, -33, 1.0], [6, 12.6, -33, 1.1], [20, 10.6, -32.5, 0.9]]); scene.add(aside(B.mesh(THREE)), A.mesh(THREE), C.mesh(THREE), far.mesh(THREE, { cast: false }));
    scene.add(new THREE.HemisphereLight("#fbf8f0", "#d0b890", 0.78)); const fill = new THREE.PointLight("#fff0d8", 0.28, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#fff2d0", 0.58, [3.4, 10, 6.5], [0, 0, -1.4], 9);
    // petals of flowers in the air
    const N = 90, petals = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, 0.02, 0.055), new THREE.MeshBasicMaterial({ color: 0xffffff }), N), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(), P1 = new THREE.Vector3(), col = new THREE.Color(); petals.userData.ignoreBounds = true; petals.frustumCulled = false; for (let i = 0; i < N; i++) petals.setColorAt(i, col.set(["#f07a8a", "#fbf0e0", "#f6c84a", "#e8574a", "#f0a0b8"][i % 5])); scene.add(petals);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-8, 4.6, -6], to: [8, 5.0, -7], first: 2, every: 14 }]) : () => {}; let open = 0, fly = 0;
    return {
      marks: { "in-1": at(-3.0, -3.3, 0), "in-2": at(-3.3, -4.0, 0), "in-3": at(-2.72, -4.55, 0), "out-1": at(-1.18, 0.35, 1.2), son: at(-0.41, 0.35, -1.2), "out-2": at(-2.28, 0.2, -0.55), wife: at(-3.24, 0.2, 1.1), "out-3": at(0.2, -1.0, -0.1), "kid-1": at(0.12, 1.0, -0.7), "kid-2": at(1.05, 1.05, -0.7), "walk-1": at(1.05, -0.35, 0.3), "walk-2": at(2.05, 0.35, -0.3), "door-0": at(3.3, -2.0, 2.6), "walk-3": at(0.75, -1.2, -0.45), "door-1": at(HX, -5.4, Math.PI), "door-2": at(HX, -4.0, Math.PI), "door-3": at(2.95, -1.2, 2.4), look: at(2.98, 0.95, -0.6) },
      solids: [[HX - 1.45, HZ + 0.75, 0.4, 0.4, 2.4], [HX + 1.45, HZ + 0.75, 0.4, 0.4, 2.4], [-1.75, -2.0, 0.5, 0.5, 0.5], [-4.3, -2.0, 0.5, 0.5, 0.5]], solidNames: ["the left column", "the right column", "the flower pot", "the flower pot by the gate"],
      shots: { wide: { pos: [0.05, 1.8, 6.4], look: [0.05, 1.38, -1.0] }, card: { pos: [-0.1, 1.75, 6.5], look: [-0.1, 1.5, -1.0] } },
      parts: { "square.gate": { fade: 1.4, set(k) { open = smooth(k); } }, "square.petals": { fade: 1.5, set(k) { fly = k; } } },
      tick(t, idle) {
        torch(idle); altar.forEach((f) => f(idle)); birds(idle); doors[0].rotation.y = -open * 1.9; doors[1].rotation.y = open * 1.9; petals.visible = fly > 0.01;
        for (let i = 0; i < N; i++) { const u = (idle * (0.07 + hash(i, 1) * 0.05) + hash(i, 2)) % 1; P1.set(-4.8 + hash(i, 3) * 9.6 + Math.sin(idle * 0.8 + i) * 0.25, 3.9 - u * 3.9, -1.9 + hash(i, 4) * 2.6); Q.setFromEuler(E.set(idle * 1.3 + i, idle + i * 2, 0)); M.compose(P1, Q, S1.setScalar(fly * Math.min(1, u * 8, (1 - u) * 8))); petals.setMatrixAt(i, M); } petals.instanceMatrix.needsUpdate = true;
      },
    };
  };

  // ───────── Helena's church on the Mount of Olives ─────────
  SETS["helena-church"] = function (THREE, scene) {
    scene.background = new THREE.Color("#92caf0"); scene.fog = new THREE.Fog("#ecdfc4", 20, 58); skyPlane(THREE, scene, ["#fbecc8", "#ece8d8", "#b4dcf2", "#7cc0ec", "#5aa8e4"]);
    const V = 0.1, A = fineLayer(V), B = fineLayer(0.05), C = fineLayer(V), far = fineLayer(0.4), T = fineLayer(0.2), GR = ["#b4b468", "#a8aa5e", "#c0be74", "#9ca456"], ST = ["#e2ceA0", "#d8c294", "#ead8ae"].map((c) => c.toLowerCase()), LM = ["#f2e4c4", "#eadab6", "#f8ecd2", "#e2d0aa"];
    const yard = (x, z) => (x / 4.9) ** 2 + ((z + 0.8) / 3.2) ** 2 < 1 + (hash(Math.round(x * 4), 4, Math.round(z * 4)) - 0.5) * 0.2, dip = (x, z) => (z > -8.4 ? 0 : -((-8.4 - z) ** 1.4) * 0.4);
    for (let i = -120; i < 120; i++) for (let k = -120; k < 52; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, y = Math.round(dip(x, z) / V), d = yard(x, z); if (y < -30) continue; A.set(i, y - 1, k, pick(d ? ST : GR, i >> 1, 1, k >> 1)); if (y < 0) A.box(x, y * V - 0.4, z, x, y * V - 0.1, z, "#a8aa5e"); if (!d && y === 0 && hash(i, 5, k) > 0.94) { const h = 0.07 + hash(i, 7, k) * 0.1; B.box(x - 0.02, 0, z - 0.02, x + 0.03, h, z + 0.03, "#8a9c4a"); if (hash(i, 6, k) > 0.55) B.box(x - 0.04, h, z - 0.04, x + 0.05, h + 0.05, z + 0.05, pick(["#e2483a", "#fbf6ee", "#f0d060", "#c088d0"], i, k)); } }
    // ── the church going up: a floor of white stone on three steps, walls at different heights, columns, the round end with its arch
    const WL = ashlar(LM, "x", 4, 9), X0 = -3.9, X1 = 2.3, Z0 = -7.2, Z1 = -3.0; for (let k = 0; k < 3; k++) C.box(X0 - 0.6 + k * 0.2, k * 0.1, Z0, X1 + 0.6 - k * 0.2, 0.1 + k * 0.1, Z1 + 0.6 - k * 0.2, (x, y, z) => (mod(x, 9) === 0 || mod(z, 9) === 0 ? "#dcc8a0" : pick(LM, Math.floor(x / 9), Math.floor(z / 9), k)));
    const back = (x) => 24 + Math.round(8 * Math.exp(-(((x + 8) / 14) ** 2))) - (x > 6 ? (x - 6) : 0) - Math.floor(hash(x >> 2, 3) * 4);
    for (let x = C.r(X0); x < C.r(X1); x++) for (let y = 3; y < Math.max(9, back(x)); y++) { const X = (x + 0.5) * V + 0.8, Y = (y + 0.5) * V, arch = Y < 1.7 ? Math.abs(X) < 1.0 : Math.hypot(X, Y - 1.7) < 1.0, rim = Y < 1.7 ? Math.abs(X) < 1.25 : Math.hypot(X, Y - 1.7) < 1.25; for (let k = 0; k < 4; k++) { if (arch) { if (k === 3) C.set(x, y, C.r(Z0) - 6, pick(Y > 1.3 ? ["#5a8ab8", "#6496c2"] : LM, x >> 1, y >> 1)); continue; } C.set(x, y, C.r(Z0) + k, rim ? (Math.floor(Math.atan2(Math.max(0, Y - 1.7), X) * 5) & 1 ? "#d8926a" : "#f4e4c4") : WL(x, y, k)); } }
    for (let z = C.r(Z0); z < C.r(Z1) - 4; z++) for (let y = 3; y < 9 + Math.floor((C.r(Z1) - z) * 0.42) + Math.floor(hash(z >> 2, 9) * 3); y++) for (let k = 0; k < 3; k++) C.set(C.r(X0) + k, y, z, ashlar(LM, "x", 4, 9)(z, y, k));
    const column = (x, z, h) => { for (let y = 0; y < h; y++) { const base = y < 4, cap = h > 40 && y > h - 6, r = base || cap ? 3.7 + (cap ? (y - h + 6) * 0.25 : 0) : 2.7; for (let a = -5; a <= 5; a++) for (let c = -5; c <= 5; c++) if (Math.hypot(a, c) <= r) B.set(B.r(x) + a, 6 + y, B.r(z) + c, cap ? (mod(a + y, 3) ? "#f4e8cc" : "#e0b860") : base ? "#e0d0ac" : mod(Math.round(Math.atan2(c, a) * 4), 2) ? "#ecdcc0" : "#fbf4e2"); } };
    for (const [x, h] of [[-3.3, 46], [-2.15, 46], [-1.0, 46], [0.15, 30], [1.3, 16]]) column(x, -3.75, h); for (const [x, h] of [[-3.0, 46], [1.5, 22]]) column(x, -5.6, h);
    C.box(-3.7, 2.6, -3.95, -0.7, 2.8, -3.5, (x, y) => (y & 1 ? "#e8d8b4" : mod(x, 4) ? "#f4e8cc" : "#d8926a"));                                  // the first beam lies on three columns
    // the scaffold: poles tied with rope, floors of planks, a ladder
    const WD = ["#a87444", "#9c683c", "#b48050"]; for (const x of [0.55, 1.75, 2.75]) for (const z of [-4.5, -3.15]) { B.box(x - 0.04, 0, z - 0.04, x + 0.04, 3.6, z + 0.04, (a, y) => (mod(y, 24) === 18 ? "#dcc48c" : pick(WD, a, y >> 3))); } for (const y of [0.95, 2.45]) { B.box(0.4, y, -4.55, 2.9, y + 0.05, -3.05, (x, a, z) => (mod(z, 5) === 0 ? "#7a5030" : pick(WD, x >> 4, z >> 2))); for (const z of [-4.5, -3.15]) B.box(0.35, y - 0.06, z - 0.04, 2.95, y - 0.0, z + 0.04, "#8a5a34"); }
    for (const s of [0, 0.36]) for (let k = 0; k < 54; k++) B.box(2.95 + s, k * 0.05, -2.75 - k * 0.016, 3.0 + s, k * 0.05 + 0.05, -2.7 - k * 0.016, "#8a5a34"); for (let k = 0; k < 11; k++) B.box(2.95, 0.15 + k * 0.23, -2.78 - k * 0.07, 3.35, 0.2 + k * 0.23, -2.72 - k * 0.07, "#b48050");
    // the crane with its stone, and heaps of cut blocks, bricks, a basket, a trough of mortar
    const KX = -4.95, KZ = -3.3, KS = 0.062; put(THREE, scene, craneVox(), KS, KX + 0.013, 0.008, KZ + 0.017, 0); const load = new THREE.Group(), HL = fineLayer(0.05), hang = 58 * KS; HL.box(-0.24, -0.4, -0.2, 0.24, 0, 0.2, (x, y, z) => ashlar(LM, "x", 20, 30)(x + 3, y + 3, z)); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) HL.box(s * (0.2 - k * 0.035), k * 0.05, -0.02, s * (0.2 - k * 0.035) + 0.04, k * 0.05 + 0.05, 0.02, "#d8bc84"); const block = HL.mesh(THREE), rope = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), new THREE.MeshLambertMaterial({ color: "#d8bc84" })); load.add(block, rope); load.position.set(KX + 18.5 * KS, hang, KZ + 0.03); scene.add(load);
    const cut = (x, z, w, h, d, y = 0) => B.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, (a, b, c) => { const e = [a - B.r(x - w / 2), b - B.r(y), c - B.r(z - d / 2)].filter((q) => q === 0).length; return e > 1 ? "#dcc8a0" : pick(LM, a >> 3, b >> 2, c >> 3); }); cut(-3.35, -1.95, 0.6, 0.35, 0.4); cut(-3.0, -1.85, 0.05, 0.05, 0.05); cut(-3.95, -1.75, 0.55, 0.35, 0.4); cut(-3.62, -1.85, 0.6, 0.35, 0.4, 0.35); cut(4.3, -2.6, 0.65, 0.35, 0.45); cut(4.9, -2.3, 0.5, 0.3, 0.4);
    for (let r = 0; r < 5; r++) for (let n = 0; n < 6 - r; n++) B.box(3.85 + n * 0.17 + r * 0.085, r * 0.1, -1.55, 4.0 + n * 0.17 + r * 0.085, r * 0.1 + 0.08, -1.25, pick(TILE, n, r));
    B.box(-1.9, 0, -2.15, -1.1, 0.2, -1.75, "#8a5a34"); B.cut(-1.8, 0.05, -2.05, -1.2, 0.25, -1.85); B.box(-1.8, 0.05, -2.05, -1.2, 0.15, -1.85, "#ece4d4");
    // olive trees, cypresses, poppies; Jerusalem across the valley: walls, towers, white houses with flat roofs and domes
    for (const [x, z, q, s, r] of [[-6.6, -1.8, 3, 0.1, 0.5], [6.4, -3.4, 6, 0.105, 2], [7.4, -0.6, 8, 0.1, 1], [-7.6, -5.0, 5, 0.1, 3]]) put(THREE, scene, oliveVox(q), s, x, -0.02, z, r); for (const [x, z, q] of [[3.9, -6.8, 2], [4.7, -7.4, 5]]) put(THREE, scene, cypressVox(q, 44), 0.066, x, 0, z, q);
    const cw = ashlar(["#f0deb4", "#e8d4a8", "#f6e6c2"], "x", 2, 4); for (let x = -14; x < 100; x++) for (let y = 0; y < 8 + (mod(x, 17) < 5 ? 4 : 0) + (mod(x, 2) && mod(x, 17) > 4 ? 1 : 0); y++) for (let k = 0; k < 2 + (mod(x, 17) < 5 ? 1 : 0); k++) T.set(x, y - 8, -98 + k, cw(x, y, k));
    for (let n = 0; n < 70; n++) { const x = -2.4 + hash(n, 1) * 21, u = hash(n, 2), y = -0.7 + u * 2.4, z = -20 - u * 3, w = 0.8 + hash(n, 3) * 0.6, h = 0.7 + hash(n, 4) * 0.5, c = pick(["#fbf4e2", "#f4e8cc", "#eedcb8", "#fdf8ec"], n, 1); T.box(x, y - 1.6, z - 0.8, x + w, y + h, z, (a, b, d) => mix(c, 0.025)(a, b, d)); T.box(x - 0.2, y + h, z - 0.8, x + w + 0.2, y + h + 0.2, z + 0.2, "#d8c498"); if (n % 6 === 0) T.ball(x + w / 2, y + h + 0.2, z - 0.3, 0.5, 0.45, 0.4, "#f0dcb0"); T.box(x + 0.4, y + h - 0.6, z, x + 0.6, y + h - 0.2, z + 0.05, "#6a5a48"); }
    for (const [hx, hz, hw, hh, c] of [[-16, -29, 16, 5.0, "#cbbc80"], [14, -31, 20, 4.8, "#c4b67c"], [0, -32, 22, 3.6, "#d4c68e"]]) far.ball(hx, -1.4, hz, hw, hh, 2.4, (x, y, z) => mix(mod(y, 4) === 0 ? "#b4a86c" : c, 0.05)(x >> 1, y, z >> 1), 0.05); for (let i = -80; i < 80; i++) for (let k = -80; k < -30; k++) far.set(i, -6, k, pick(["#a8aa5e", "#b4b468", "#bcb46c"], i >> 1, k >> 1));
    clouds(THREE, scene, [[-14, 11.4, -33, 1.0], [3, 12.8, -33, 1.0], [18, 11.2, -32.5, 1.0]]); scene.add(aside(A.mesh(THREE)), B.mesh(THREE), aside(C.mesh(THREE), 3), far.mesh(THREE, { cast: false }), T.mesh(THREE, { cast: false }));
    scene.add(new THREE.HemisphereLight("#fbf6ea", "#ccb484", 0.78)); const fill = new THREE.PointLight("#fff0d8", 0.28, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#fff0cc", 0.58, [-3.4, 10, 6], [0, 0, -1.8], 9);
    // bread for the poor: a basket of loaves, held or on the ground beside her
    const basket = new THREE.Group(); root.LessonCore.fine?.put(THREE, basket, "basket-bread", 0, 0, 0, { size: 0.026 }); const box = new THREE.Box3().setFromObject(basket), size = box.getSize(new THREE.Vector3()); basket.children.forEach((c) => { c.position.y -= (box.min.y + box.max.y) / 2; }); basket.userData.box = new THREE.Vector3(size.x, size.y, size.z); basket.userData.grip = [0, 0, 0.15]; basket.userData.arc = [0.1, 0.26]; basket.position.set(0, -9, 0); scene.add(basket);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [8, 4.4, -6], to: [-8, 5.0, -7], first: 2, every: 16 }]) : () => {};
    return {
      held: { bread: basket },
      marks: { "helena-in": at(0.1, -2.1, 0), helena: at(0.05, 0.1, 0.15), builder: at(-1.15, -0.1, 0.6), b1: at(1.15, -3.85, 0.1, 1.0), b2: at(-2.6, -1.1, 0.3), b3: at(2.35, -1.85, -0.35), poor: at(1.3, 0.2, -0.75), "poor-kid": at(2.05, 0.75, -0.8), "poor-man": at(2.75, -0.15, -0.8) },
      solids: [[-3.6, -1.85, 1.3, 0.6, 0.7], [-1.5, -1.95, 0.8, 0.4, 0.3], [4.3, -1.4, 1.1, 0.4, 0.5]], solidNames: ["the cut stones", "the mortar", "the bricks"],
      shots: { wide: { pos: [-0.1, 1.85, 6.2], look: [-0.1, 1.42, -1.0] }, give: { pos: [0.55, 1.65, 5.0], look: [0.55, 1.15, -0.4] } },
      tick(t, idle) { birds(idle); const drop = 1.55 + Math.sin(idle * 0.28) * 0.5; block.position.y = -drop; rope.scale.y = drop - 0.28; rope.position.y = -(drop - 0.28) / 2; load.rotation.z = Math.sin(idle * 0.9) * 0.025; },
    };
  };

  // ───────── the Cross is found ─────────
  SETS["found-cross"] = function (THREE, scene) {
    scene.background = new THREE.Color("#2a1e1a"); scene.fog = new THREE.Fog("#3a2a22", 9, 26);
    const V = 0.1, A = fineLayer(V), B = fineLayer(0.05), RK = ["#a88464", "#9c785a", "#b49070", "#8e6c50"], DK = ["#7a5c46", "#6e523e", "#86664e"], FL = ["#c49a6c", "#b88e62", "#cea678"];
    // the cave: rough rock all round, in layers, dark toward the edges; the roof is open above the Cross
    const n2 = (a, b) => Math.sin(a * 0.31 + b * 0.17) * 1.4 + Math.sin(a * 0.13 - b * 0.29 + 2) * 1.8 + hash(a >> 1, b >> 1) * 1.3, tone = (a, b, c) => { const band = mod(b + Math.round(Math.sin(a * 0.12) * 2), 9); return band === 0 ? "#7e6048" : pick(band < 4 ? RK : DK, a >> 1, b >> 1, c >> 1); };
    for (let x = -62; x < 62; x++) for (let y = 0; y < 48; y++) { const curve = (Math.abs(x) / 62) ** 2 * 12, d = Math.round(-33 + curve + (y / 48) ** 2 * 10 + n2(x, y)); for (let k = 0; k < 4; k++) A.set(x, y, d - k, tone(x, y, k)); }
    for (const s of [-1, 1]) for (let z = -34; z < 40; z++) for (let y = 0; y < 48; y++) { const d = Math.round(48 - (y / 48) ** 2 * 14 + n2(z + 40 * s, y)); for (let k = 0; k < 3; k++) A.set(s > 0 ? d + k : -1 - d - k, y, z, tone(z, y, k)); }
    const HX = -0.55, HZ = -1.25; for (let x = -62; x < 62; x++) for (let z = -36; z < 40; z++) { const h = Math.hypot(((x + 0.5) * V - HX) / 1.25, ((z + 0.5) * V + 1.9) / 1.0) - hash(x >> 1, z >> 1) * 0.16; if (h < 1) continue; const y = Math.round(39 - Math.abs(x) * 0.1 + n2(x, z) * 0.8); for (let k = 0; k < 3; k++) A.set(x, y + k, z, tone(x, z, k)); }
    for (let x = -60; x < 60; x++) for (let z = -36; z < 46; z++) { const X = (x + 0.5) * V, Z = (z + 0.5) * V, pit = Math.hypot((X - HX) / 1.0, (Z - HZ) / 0.62) < 1; A.set(x, -1, z, pick(pit ? ["#8a6244", "#7e583c", "#966c4c"] : FL, x >> 1, 1, z >> 1)); if (!pit && Math.abs(X) < 4.4 && hash(x, 8, z) > 0.975 && Z < -1.6) B.ball(X, 0.02, Z, 0.07, 0.06, 0.07, pick(RK, x, z)); }
    // a rim of dug earth and stones round the foot of the Cross
    for (let a = 0; a < 46; a++) { const q = a / 46 * 6.283, r = 0.95 + hash(a, 1) * 0.12; if (Math.sin(q) > 0.55) continue; B.ball(HX + Math.cos(q) * r * 1.05, 0.02, HZ + Math.sin(q) * r * 0.66, 0.11 + hash(a, 2) * 0.05, 0.09 + hash(a, 3) * 0.07, 0.1, pick(["#8a6244", "#966c4c", "#a07a58", "#b49070"], a, 4)); } B.ball(HX, 0.0, HZ, 0.34, 0.16, 0.26, (x, y, z) => pick(["#8a6244", "#7e583c", "#966c4c"], x, y, z), 0.15);
    // stone steps up to the daylight on the right, a doorway of light at the top
    for (let k = 0; k < 8; k++) A.box(3.0 + k * 0.22, 0, -2.6, 4.9, 0.2 + k * 0.2, -1.5, (x, y, z) => (y === 1 + k * 2 ? "#d8bc90" : pick(RK, x >> 2, y, z >> 2)));
    // two cut arches in the rock with oil lamps, jars, a spade and baskets of earth
    const flames = [], lamps = PROPS["oil-lamp"]?.vox; const niche = (x, y, z) => { for (let i = -7; i <= 7; i++) for (let j = 0; j < 14; j++) { const d = j < 7 ? Math.abs(i) : Math.hypot(i, j - 7); if (d <= 7) B.box(x + i * 0.05, y + j * 0.05, z, x + i * 0.05 + 0.05, y + j * 0.05 + 0.05, z + 0.05, d > 5.4 ? "#d8b890" : "#5a4030"); } B.box(x - 0.45, y - 0.1, z, x + 0.45, y, z + 0.3, "#c8a47c"); flames.push(flame(THREE, scene, x, y + 0.16, z + 0.17, 0.024, 0.75, 0.8)); B.ball(x, y + 0.08, z + 0.17, 0.13, 0.08, 0.1, pick(["#b8643a", "#ac5a32"], 1, 2)); }; niche(-3.0, 1.45, -2.25); niche(1.75, 1.5, -2.45); void lamps;
    put(THREE, scene, jarVox(), 0.036, -3.75, 0, -1.2, 0.5); put(THREE, scene, jarVox(), 0.03, -3.35, 0, -1.55, 1.5); for (const [x, z] of [[2.55, -1.55], [2.1, -1.85]]) { for (let y = 0; y < 6; y++) { const r = 3.6 + y * 0.35; for (let a = -6; a <= 6; a++) for (let c = -6; c <= 6; c++) { const d = Math.hypot(a, c); if (d <= r && (d > r - 1.4 || y === 0)) B.set(B.r(x) + a, y, B.r(z) + c, (a + y) & 1 ? "#d0a868" : "#b08848"); else if (d <= r && y === 4) B.set(B.r(x) + a, y, B.r(z) + c, pick(["#8a6244", "#966c4c"], a, c)); } } }
    // flowers that grow where the light falls
    for (let i = 0; i < 34; i++) { const a = hash(i, 1) * 6.283, r = 1.05 + hash(i, 2) * 0.35, x = HX + Math.cos(a) * r * 1.15, z = HZ - 0.1 + Math.sin(a) * r * 0.62; if (z > HZ + 0.35) continue; const h = 0.1 + hash(i, 3) * 0.12; B.box(x - 0.02, 0.04, z - 0.02, x + 0.03, h + 0.08, z + 0.03, "#6a9a48"); B.box(x - 0.05, h + 0.08, z - 0.05, x + 0.05, h + 0.15, z + 0.05, BLOOM[i % 6]); }
    const S = 0.036, cross = put(THREE, scene, crossVox(66, 21), S, HX, 0.03, HZ, 0.12, { mat: { emissive: new THREE.Color("#3a2010") } }); void cross;
    // daylight: a bright sky over the opening, a shaft of light, dust that glitters in it
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: "#cfeafc", fog: false })); sky.position.set(HX, 6.4, -2); sky.rotation.x = Math.PI / 2; sky.userData.ignoreBounds = true; scene.add(sky);
    const beam = rays(THREE, scene, { x: HX, y: 4.6, z: HZ - 0.45, len: 4.6, spread: 0.24, n: 7, width: 0.62, color: "#ffeab8" }), glory = glowDisc(THREE, scene, "#ffe8b0", 2.3, 0.4, HX, 45 * S, HZ - 0.4), pool = glowDisc(THREE, scene, "#ffe0a0", 1.9, 0.4, HX, 0.031, HZ + 0.1); pool.rotation.x = -Math.PI / 2;
    const motes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: "#fff4d0", transparent: true, opacity: 0.85 }), 40), M = new THREE.Matrix4(); motes.userData.ignoreBounds = true; motes.frustumCulled = false; scene.add(motes);
    for (let x = -130; x < 130; x++) for (let z = -80; z < 95; z++) for (let y = -4; y < 0; y++) B.del(x, y, z);   // nothing of the small blocks in the floor (it would flicker)
    scene.add(aside(A.mesh(THREE)), B.mesh(THREE)); scene.add(new THREE.HemisphereLight("#ffe8cc", "#8a6448", 0.66)); const fill = new THREE.PointLight("#ffdcb0", 0.55, 10, 1.2); fill.position.set(0.3, 2.1, 3.8); scene.add(fill); const key = sun(THREE, scene, "#fff0d0", 0.42, [-1.6, 8, 4.0], [0, 0, -0.6], 5), lamp = new THREE.PointLight("#ffe4a8", 0.5, 6, 1.2); lamp.position.set(HX, 2.5, HZ + 0.7); scene.add(lamp); void key; let g = 0;
    return {
      marks: { helena: at(0.95, -0.35, -0.95), bishop: at(-2.0, -0.5, 0.75), d1: at(-2.85, -1.0, 0.85), d2: at(2.0, -0.65, -0.85), d3: at(2.8, 0.1, -0.85) },
      solids: [[HX, HZ, 0.5, 0.4, 2.3], [2.55, -1.55, 0.5, 0.5, 0.35], [2.1, -1.85, 0.5, 0.5, 0.35], [-3.55, -1.35, 0.8, 0.7, 0.7]], solidNames: ["the Cross", "a basket", "a basket", "the jars"],
      shots: { wide: { pos: [0.0, 1.6, 5.5], look: [0, 1.35, -0.8] }, card: { pos: [0.1, 1.6, 5.8], look: [0.22, 1.42, -0.8] } },
      parts: { "found.light": { fade: 2, set(k) { g = smooth(k); } } },
      tick(t, idle) { flames.forEach((f) => f(idle)); beam.set(0.55 + g * 1.0, idle); glory.material.uniforms.amt.value = 0.25 + g * 0.55 + Math.sin(idle * 1.2) * 0.04; pool.material.uniforms.amt.value = 0.25 + g * 0.35; lamp.intensity = 0.4 + g * 0.45; for (let i = 0; i < 40; i++) { const u = (idle * 0.03 + hash(i, 1)) % 1; M.makeTranslation(HX - 0.9 + hash(i, 2) * 1.8 + Math.sin(idle * 0.4 + i) * 0.1, 3.4 - u * 3.2, HZ - 0.2 + hash(i, 3) * 0.7); motes.setMatrixAt(i, M); } motes.instanceMatrix.needsUpdate = true; },
    };
  };

  // ───────── the emperor is baptized ─────────
  SETS["emperor-font"] = function (THREE, scene) {
    scene.background = new THREE.Color("#3a2c34"); scene.fog = null;
    const V = 0.05, B = fineLayer(V), G = fineLayer(V), Z = -2.7, X = 5.6, H = 4.6, PX = 0.35, PZ = -0.05, RX = 1.95, RZ = 1.15, WATER = -0.08, MX = -0.72;
    const inPool = (x, z) => Math.hypot((x - PX) / RX, (z - PZ) / RZ), depth = (x, z) => { const d = inPool(x, z); return d >= 1 ? 0 : x > PX + RX - 0.8 ? -0.1 * Math.ceil(clamp((PX + RX - x) / 0.8) * 2.999) : -0.3; };   // steps on the right side
    // the floor: marble, a border of waves round the pool, squares with fish and stars
    for (let i = -112; i < 112; i++) for (let k = -54; k < 92; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, d = inPool(x, z), a = Math.atan2((z - PZ) / RZ, (x - PX) / RX); if (d < 1) { const y = Math.round(depth(x, z) / V); G.set(i, y - 1, k, mod(i >> 1, 4) < 2 === mod(k >> 1, 4) < 2 ? "#7cc4c8" : "#92d0d0"); for (let q = y; q < 0; q++) if (inPool(x + V, z) >= 1 || inPool(x - V, z) >= 1 || inPool(x, z + V) >= 1 || inPool(x, z - V) >= 1 || (x > PX + RX - 0.9 && depth(x + V, z) > y * V + 0.01)) G.set(i, q, k, "#e8f0ea"); continue; }
      const wave = d < 1.27 && d >= 1.12 && Math.sin(a * 26 + (d - 1.12) * 20) > 0.1, u = mod(i, 26) - 13, w = mod(k, 26) - 13, tile = (Math.floor(i / 26) + Math.floor(k / 26)) & 1, fish = Math.hypot(u / 7, w / 3) < 1 || (u > 5 && u < 10 && Math.abs(w) <= u - 5), star = Math.abs(u) + Math.abs(w) < 8 && (Math.abs(u) < 2 || Math.abs(w) < 2 || Math.abs(Math.abs(u) - Math.abs(w)) < 1);
      B.set(i, -1, k, d < 1.05 ? "#f6f0e2" : d < 1.12 ? "#8a3a3a" : d < 1.27 ? (wave ? "#3f7a9a" : "#f0e4cc") : d < 1.33 ? "#8a3a3a" : u === -13 || w === -13 || u === 12 || w === 12 ? "#a85a4a" : tile ? (fish ? (u === -4 && w === -1 ? "#2a2a30" : w === 0 ? "#e8904a" : "#d8703a") : mix("#e8dcc4", 0.02)(i >> 1, 0, k >> 1)) : star ? "#d8a838" : mix("#b8ccc0", 0.025)(i >> 1, 0, k >> 1)); }
    for (let i = B.r(PX - RX) - 3; i < B.r(PX + RX) + 3; i++) for (let k = B.r(PZ - RZ) - 3; k < B.r(PZ + RZ) + 3; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, d = inPool(x, z); if (d >= 1 && d < 1.06 && !(x > PX + 1.35)) B.set(i, 0, k, pick(["#fbf6ea", "#f2ead8"], i >> 2, k >> 2)); }   // a low lip, open at the steps
    // ── the wall: slabs of colored marble, a carved band, and above it gold mosaic. In the middle a deep arch with a cross among stars
    const slab = (i, j) => { const n = Math.floor(i / 22), u = mod(i, 22); return u < 2 || j < 4 || j > 33 ? "#f0e6d2" : u === 2 || u === 21 || j === 4 || j === 33 ? "#c8a860" : ((c) => (Math.sin(u * 0.5 + j * 0.22 + n * 2) + Math.sin(j * 0.45 - u * 0.2) > 1.0 ? c[1] : mix(c[0], 0.03)(i >> 1, j >> 1, n)))([["#7a3a48", "#9a5a64"], ["#5a7f6c", "#7c9c88"], ["#c8a06c", "#dcb988"]][mod(n, 3)]); };
    const gold = (i, j) => pick(["#e8bc4c", "#dcae40", "#f0c860", "#d4a436"], i >> 1, j >> 1), vine = (i, j) => { const y = j - 52 - Math.round(Math.sin(i * 0.14) * 5); return Math.abs(y) < 1 ? "#4f7a4a" : Math.hypot(mod(i, 11) - 5, y - (mod(Math.floor(i / 11), 2) ? 4 : -4)) < 2.3 ? pick(["#5f8f50", "#7aa85a"], i, j) : Math.hypot(mod(i, 22) - 16, y + 3) < 1.6 ? "#a8324a" : null; };
    const AW = 1.32, AY = 1.75, arch = (x, y) => (y < AY ? Math.abs(x) : Math.hypot(x, y - AY));
    for (let i = -112; i < 112; i++) for (let j = 0; j < H / V; j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V, d = arch(x, y); if (d < AW) continue; const win = [-3.55, 3.55].some((c) => (y < 3.3 ? Math.abs(x - c) < 0.42 && y > 2.35 : Math.hypot(x - c, y - 3.3) < 0.42)); if (win) { B.set(i, j, B.r(Z) - 3, mod(i, 6) === 0 || mod(j, 7) === 0 ? "#b89c60" : pick(["#dff2fa", "#cfe8f6", "#f6ecc4"], i >> 1, j >> 1)); continue; }
      const winRim = [-3.55, 3.55].some((c) => (y < 3.3 ? Math.abs(x - c) < 0.54 && y > 2.23 : Math.hypot(x - c, y - 3.3) < 0.54)); for (let q = 0; q < 3; q++) B.set(i, j, B.r(Z) - q, d < AW + 0.2 ? (mod(Math.floor((y < AY ? j * 0.16 : Math.atan2(y - AY, x) * 5)), 2) ? "#a84a4a" : "#f6ecd4") : winRim ? "#f0e6d2" : j < 36 ? slab(i, j) : j < 39 ? (j === 37 && mod(i, 6) < 3 ? "#a84a4a" : "#f6ecd4") : vine(i, j) || gold(i, j)); }
    const AZ = Z - 0.75, stars = [[-0.8, 2.35], [0.8, 2.35], [-0.95, 1.85], [0.95, 1.85], [-0.45, 2.75], [0.45, 2.75], [-0.6, 1.98], [0.6, 1.98]]; for (let i = -28; i < 28; i++) for (let j = 0; j < 64; j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V; if (arch(x, y) > AW + 0.1) continue; const cr = (Math.abs(x) < 0.1 && y > 1.45 && y < 2.75) || (Math.abs(y - 2.3) < 0.1 && Math.abs(x) < 0.42), edge = (Math.abs(x) < 0.16 && y > 1.39 && y < 2.81) || (Math.abs(y - 2.3) < 0.16 && Math.abs(x) < 0.48), hill = y < 1.32 + 0.1 * Math.cos(x * 3), st = stars.some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) < 0.09); B.set(i, j, B.r(AZ), cr ? "#fff2c0" : edge ? "#d8a030" : j < 18 ? slab(i + 11, j + 8) : j < 20 ? "#e2b444" : hill ? (hash(i, j) > 0.9 ? BLOOM[mod(i, 6)] : pick(["#5f8f50", "#6fa05a", "#4f7f48"], i >> 1, j >> 1)) : st ? "#ffe08a" : pick(["#24428a", "#2a4c98", "#1f3a7c"], i >> 1, j >> 1)); }
    for (let i = -28; i < 28; i++) for (let j = 0; j < 64; j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V, d = arch(x, y); if (d >= AW && d < AW + 0.08) for (let q = 3; q < 15; q++) B.set(i, j, B.r(Z) - q, pick(["#e8bc4c", "#dcae40"], q >> 1, j >> 1)); }
    // two deer that drink from a stream, under the cross ("as the deer longs for running water")
    const deer = ["..........a.a", "..........aaa", "...........bb", "..........bbbb", ".........bbb..", "t.bbbbbbbbb...", ".bbbbbbbbbb...", ".bbbbbwwbbb...", ".b.b....b.b...", ".b.b....b.b..."], DC = { a: "#6e4628", b: "#b87a44", w: "#e8c898", t: "#f6ecd4" }; for (const s of [-1, 1]) deer.forEach((r, j) => [...r].forEach((c, i) => { if (DC[c]) B.set(s < 0 ? -21 + i : 20 - i, 33 - j, B.r(AZ) + 1, DC[c]); }));
    // the side walls, and tall columns of red stone with gold heads that carry arches
    for (const s of [-1, 1]) for (let k = B.r(Z); k < 78; k++) for (let j = 0; j < H / V; j++) B.set(s > 0 ? B.r(X) : B.r(-X) - 1, j, k, j < 36 ? slab(k + 200, j) : j < 39 ? "#f6ecd4" : gold(k, j)); B.box(-X, H, Z - 0.8, X, H + 0.1, 2.5, (x, y, z) => (mod(x, 24) < 2 || mod(z, 24) < 2 ? "#e2b444" : "#7a4a34"));
    for (const x of [-4.7, -2.35, 2.35, 4.7]) { const z = Z + 0.62; for (let j = 0; j < 68; j++) { const base = j < 7, cap = j > 58, r = base ? 5.2 - (j > 3 ? 1 : 0) : cap ? 3.4 + (j - 58) * 0.28 : 3.3; for (let a = -7; a <= 7; a++) for (let c = -7; c <= 7; c++) if ((j < 3 || j > 65 ? Math.max(Math.abs(a), Math.abs(c)) : Math.hypot(a, c)) <= r) B.set(B.r(x) + a, j, B.r(z) + c, base ? "#f6f0e2" : cap ? (mod(a + j, 3) ? "#e2b444" : "#c8942c") : j === 7 || j === 58 ? "#e2b444" : Math.sin(a * 1.3 + j * 0.33) + Math.sin(c + j * 0.21) > 1.1 ? "#a85a5a" : mix("#8a3a40", 0.05)(a, j >> 1, c)); } }
    B.box(0.2, 0, -2.3, 2.15, 0.2, -1.5, (x, y, z) => (y === 3 ? "#e2b444" : mod(x, 13) === 0 ? "#dccfb4" : mix("#f6f0e2", 0.02)(x >> 2, y, z >> 2)));   // a low step for the people who watch
    // a marble bench on the right where the robe and the crown will lie, a table with a jug and white cloths on the left
    const NX = 3.35, NZ = -0.75; B.box(NX - 0.62, 0, NZ - 0.22, NX - 0.42, 0.4, NZ + 0.22, "#e8dcc4"); B.box(NX + 0.42, 0, NZ - 0.22, NX + 0.62, 0.4, NZ + 0.22, "#e8dcc4"); B.box(NX - 0.75, 0.4, NZ - 0.28, NX + 0.75, 0.5, NZ + 0.28, (x, y, z) => mix("#f6f0e2", 0.025)(x >> 2, y, z >> 2));
    const robe = new THREE.Group(), R = fineLayer(0.025); R.box(-0.5, 0, -0.24, 0.3, 0.1, 0.24, (x, y, z) => (y > 2 && mod(x, 11) === 3 ? "#5a2a86" : pick(["#6b35a0", "#633098", "#733ca8"], x >> 2, y, z >> 2))); R.box(-0.45, 0.1, -0.2, 0.25, 0.175, 0.2, (x, y, z) => pick(["#6b35a0", "#733ca8"], x >> 2, y, z >> 2)); R.box(-0.5, -0.26, 0.24, 0.3, 0.1, 0.275, (x, y) => (y < -7 ? pick(GOLD, x, y) : mod(x, 9) === 2 ? "#5a2a86" : "#6b35a0")); R.box(-0.14, -0.26, 0.275, -0.05, 0.1, 0.3, pick(GOLD, 1)); for (let a = 0; a < 60; a++) { const q = a / 60 * 6.283; for (let y = 0; y < 5; y++) R.set(R.r(-0.1 + Math.cos(q) * 0.15), 7 + y, R.r(Math.sin(q) * 0.15), y === 2 && a % 10 === 0 ? "#c0262d" : pick(["#e9ba42", "#c8992d"], a >> 2, y)); } robe.add(R.mesh(THREE)); robe.position.set(NX, 0.5, NZ); scene.add(robe);
    const TX = -3.55, TZ = -0.7; B.box(TX - 0.5, 0.5, TZ - 0.3, TX + 0.5, 0.6, TZ + 0.3, "#f6f0e2"); B.box(TX - 0.12, 0, TZ - 0.12, TX + 0.12, 0.5, TZ + 0.12, (x, y) => (mod(y, 9) === 0 ? "#e2b444" : "#e8dcc4")); for (let k = 0; k < 4; k++) B.box(TX - 0.4, 0.6 + k * 0.05, TZ - 0.18, TX - 0.02, 0.65 + k * 0.05, TZ + 0.18, k % 2 ? "#ffffff" : "#e6e2d6"); put(THREE, scene, jarVox(), 0.02, TX + 0.26, 0.6, TZ);
    // candle stands by the arch, a hanging crown of lamps
    const flames = []; for (const s of [-1, 1]) { const x = s * 1.72, z = Z + 0.55; B.box(x - 0.18, 0, z - 0.18, x + 0.18, 0.05, z + 0.18, "#c89a30"); B.box(x - 0.05, 0.05, z - 0.05, x + 0.05, 1.3, z + 0.05, (a, y) => (mod(y, 7) === 0 ? "#f0cc60" : "#d8a838")); B.box(x - 0.13, 1.3, z - 0.13, x + 0.13, 1.35, z + 0.13, "#e2b444"); B.box(x - 0.05, 1.35, z - 0.05, x + 0.05, 1.75, z + 0.05, "#fdf6e2"); flames.push(flame(THREE, scene, x, 1.76, z, 0.02, 0.45, 0.65)); }
    for (let a = 0; a < 120; a++) { const q = a / 120 * 6.283; B.box(Math.cos(q) * 0.62, 3.05, -1.1 + Math.sin(q) * 0.4, Math.cos(q) * 0.62 + 0.05, 3.15, -1.05 + Math.sin(q) * 0.4, pick(GOLD, a >> 1)); } for (const s of [-1, 1]) for (let k = 0; k < 28; k++) B.box(s * 0.62 * (1 - k / 28), 3.15 + k * 0.05, -1.1, s * 0.62 * (1 - k / 28) + 0.04, 3.2 + k * 0.05, -1.06, "#c89a30"); for (let a = 0; a < 6; a++) { const q = a / 6 * 6.283 + 0.26; flames.push(flame(THREE, scene, Math.cos(q) * 0.62, 3.17, -1.1 + Math.sin(q) * 0.4, 0.016, 0.3, 0.5)); }
    // the water, light that dances on it
    const water = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, me: { value: new THREE.Vector2(MX, PZ) } }, vertexShader: "varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position,1.0); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform float t; uniform vec2 me; varying vec2 p; void main(){ vec2 q = (floor(p / 0.05) + 0.5) * 0.05; float w = sin(q.x * 5.0 + t * 0.9 + sin(q.y * 4.0 - t * 0.7)) + sin(q.y * 7.0 - t * 1.1 + sin(q.x * 3.0 + t * 0.5) * 1.6); float d = length((q - me) * vec2(1.0, 1.25)), r = smoothstep(0.35, 0.9, sin(d * 15.0 - t * 2.4)) * smoothstep(1.2, 0.4, d);
        vec3 c = mix(vec3(0.20, 0.56, 0.70), vec3(0.38, 0.76, 0.84), smoothstep(-1.6, 1.6, w)); c = mix(c, vec3(0.94, 0.98, 0.92), clamp(step(1.62, w) * 0.6 + r * 0.5, 0.0, 0.85)); gl_FragColor = vec4(c, 0.8); }` })); water.rotation.x = -Math.PI / 2; water.scale.set(RX, RZ, 1); water.position.set(PX, WATER, PZ); water.renderOrder = 2; scene.add(water);
    const bright = new THREE.PointLight("#fffaf0", 0.42, 5, 1.1); bright.position.set(0.6, 1.5, 2.2); scene.add(bright);
    const drops = pouring(THREE, scene, MX, PZ, 1.26, 0.96, WATER), beam = rays(THREE, scene, { x: MX, y: 5.0, z: -1.2, len: 5.4, spread: 0.3, n: 7, color: "#ffeab8" }), glory = glowDisc(THREE, scene, "#ffe8b0", 1.9, 0, MX, 0.9, PZ - 0.75);
    scene.add(aside(B.mesh(THREE)), G.mesh(THREE)); scene.add(new THREE.HemisphereLight("#fff2dc", "#b89478", 0.92)); const fill = new THREE.PointLight("#ffe4bc", 0.45, 11, 1.2); fill.position.set(0.2, 2.3, 4.2); scene.add(fill); sun(THREE, scene, "#fff0d0", 0.4, [-2.6, 9, 5.2], [0, 0, -0.6], 7); let k1 = 0, k2 = 0;
    const trim = trimFor(THREE, "con-font", { a: at(2.72, 0.2, 0) });
    return {
      ground: (x, z) => depth(x, z),
      marks: { emperor: at(2.72, 0.2, -0.5), pool: at(MX, PZ, 0.0, -0.3), bishop: at(-1.78, PZ - 0.05, 1.3), w1: at(-2.95, 0.0, 0.8), w2: at(0.68, -1.85, -0.3, 0.2), w3: at(1.72, -1.85, -0.45, 0.2), w4: at(3.95, 0.35, -0.75) },
      solids: [[NX, NZ, 1.5, 0.6, 0.6], [TX, TZ, 1.0, 0.6, 0.8]], solidNames: ["the bench", "the little table"],
      shots: { wide: { pos: [0.1, 1.85, 5.7], look: [0.1, 1.15, -0.8] }, card: { pos: [0.15, 1.8, 5.5], look: [0.25, 1.22, -0.8] } },
      parts: { "font.robe": { fade: 0.5, set(k) { k1 = k; } }, "font.pour": { fade: 1, set(k) { k2 = smooth(k); } } },
      tick(t, idle, dt, cast) { trim(cast); flames.forEach((f) => f(idle)); water.material.uniforms.t.value = idle; robe.visible = k1 > 0.01; robe.scale.setScalar(0.4 + 0.6 * smooth(k1)); drops(k2, idle); beam.set(0.25 + k2 * 0.9, idle); glory.material.uniforms.amt.value = k2 * (0.35 + Math.sin(idle * 1.3) * 0.04); },
    };
  };

  // ───────── the icon of Saints Constantine and Helena ─────────
  SETS["cross-icon"] = function (THREE, scene, opts) {
    const base = SETS["apostles-icon"](THREE, scene, opts);
    for (const o of [...scene.children]) if (o.isMesh && Math.abs(o.rotation.x + Math.PI / 2 - 0.05) < 0.02) scene.remove(o);       // Peter's keys and Paul's letter
    const S = 0.0365, Z = -0.62, v = crossVox(66, 17); for (const [k, [x, y, z, c]] of v.m) { const tip = y > 63 || Math.abs(x + 0.5) > 14.8 || y < 3, edge = Math.abs(x + 0.5) > 2 && y < 42; if (tip) v.set(x, y, z, pick(GOLD, x, y, z)); void k; void edge; void c; }
    const m = put(THREE, scene, v, S, 0, 0.16, Z, 0, { mat: { emissive: new THREE.Color("#2a1608") } }); void m; const B = fineLayer(0.05); B.box(-0.35, 0.15, Z - 0.2, 0.35, 0.25, Z + 0.25, (x, y, z) => pick(["#f6ecd4", "#ecdfc2"], x >> 1, y, z >> 1)); scene.add(aside(B.mesh(THREE), 2));
    const glory = glowDisc(THREE, scene, "#ffe8a8", 1.5, 0.5, 0, 0.16 + 45 * S, Z - 0.3);
    const trim = trimFor(THREE, "con-icon", { a: at(-0.6, -0.5, 0) });
    return { ...base, marks: { constantine: at(-0.6, -0.5, 0.8, 0.15), helena: at(0.6, -0.5, -0.8, 0.15) }, solids: [[0, Z, 0.3, 0.3, 2]], solidNames: ["the Cross"], tick(t, idle, dt, cast) { base.tick(t, idle, dt, cast); trim(cast); glory.material.uniforms.amt.value = 0.5 + Math.sin(idle * 1.2) * 0.05; } };
  };
})(typeof window !== "undefined" ? window : globalThis);
