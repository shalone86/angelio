// "The Council of Nicaea and the Creed" (The Early Church, lesson 5, Dec 2026). Loaded last: after how-we-live (its fine-block tools),
// jesus-prayer (the date palm), peter-paul (the ship, the jars), constantine-free (the gold on the emperor's robe) and church-walk (the two churches). Places and props only: the people are his.
//   SETS["alexandria"]     the harbor of Alexandria: a quay of pale stone with a wave pattern, market stalls under striped awnings, palms, a
//                          ship, the white city over the water and the great lighthouse. Marks: arius, a1…a3 (who listen to him), b1, b2 (two
//                          friends talking it over), alexander, athanasius. Shots: wide, card.
//   SETS["nicaea-lake"]    before the gate of Nicaea: the city wall in bands of stone and brick with round towers, the lake with a ship at a
//                          jetty, plane trees, flowers. Marks: rider-in, rider (his donkey goes with him), one-in, one, two-in, two, three-in,
//                          three, nicholas, alex-in, alex, ath-in, ath. Shots: wide, card.
//   SETS["council-hall"]   the great hall of the council: marble floor, painted walls, columns, an apse of gold mosaic with a cross, high
//                          windows. In the middle, on a throne, the open book of the Gospels. Marks: l1…l4, r1…r4 (bishops on both sides),
//                          writer, ath, emperor (beside his small chair, at the side). Held: pen. Shots: wide, card, write.
//                          Part creed.ink: the words of the Creed come onto the scroll, line by line.
//   SETS["candle-to-candle"] an evening corner of the same hall. Marks: left, right (each holds a candle). Held: flame-1, flame-2. Shot: wide.
//                          Part candle.second: the second candle takes the light of the first; the first burns on, as bright as before.
//   SETS["creed-west"], ["creed-east"]  a Latin parish and a Byzantine one (church-walk.js), standing for the Creed, seen from the front.
//                          Marks: a1…a5, b1…b5. Shots: creed (faces), and card for the quote.
//   PROPS["pharos-lighthouse"], ["market-stall"], ["plane-tree"], ["gospel-throne"], ["creed-desk"]: each with a .vox for his checklist.
//   PROPS["lit-candle"]: a tall candle with its glow, for the thumbnail (lit: true).
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, sun, asProp, hash, heldVox, putBack, treeVox, cypressVox, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const mod = (a, n) => ((a % n) + n) % n, clamp = (k) => Math.min(1, Math.max(0, k)), smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const GOLD = ["#e2b444", "#d8a838", "#ecc258"], MARBLE = ["#f4eee2", "#ece4d4", "#faf6ee", "#e6dcca"];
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
  const clouds = (THREE, scene, list, color = "#ffffff", glow = "#8a94a0") => { const L = fineLayer(0.4); for (const [x, y, z, s] of list) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) L.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, color); const m = L.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color(glow) } }); scene.add(m); return m; };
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
  root.LessonCore.sea = sea;   // for the river at Kyiv (kits/teachers-monks-2.js)

  // ───────── the things ─────────
  // the great lighthouse of Alexandria: a square tower, an eight-sided one, a round one, and the fire on top
  const pharosVox = () => {
    const v = new Vox(), S = ashlar(["#f6eedc", "#ece2ca", "#fbf5e8", "#e4d8bc"], "x", 3, 6), DARK = "#5a4a3c", RIM = "#dcc89c";
    const ring = (y0, y1, half, color, hole) => { for (let y = y0; y < y1; y++) { const h = half(y), H = Math.ceil(h); for (let x = -H; x <= H; x++) for (let z = -H; z <= H; z++) { const d = hole === "sq" ? Math.max(Math.abs(x), Math.abs(z)) : hole === "oct" ? Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) * 0.72) : Math.hypot(x, z); if (d <= h && (d > h - 2.2 || y === y1 - 1 || y === y0)) v.set(x, y, z, typeof color === "function" ? color(x + z, y, z) : color); } } };
    ring(0, 2, () => 13, "#d2c09a", "sq"); ring(2, 28, (y) => 10.6 - (y - 2) * 0.07, S, "sq"); ring(28, 30, () => 10, RIM, "sq");
    for (const a of [-9, 9]) for (const b of [-9, 9]) v.box(a, 30, b, a, 31, b, "#c89a4a");                                                                       // the bronze horn blowers at the corners
    ring(30, 43, () => 6.4, S, "oct"); ring(43, 44, () => 7.2, RIM, "oct"); ring(44, 51, () => 3.9, S, "round"); ring(51, 52, () => 4.7, RIM, "round");
    for (let a = 0; a < 8; a++) { const x = Math.round(Math.cos(a * Math.PI / 4) * 3.4), z = Math.round(Math.sin(a * Math.PI / 4) * 3.4); v.box(x, 52, z, x, 55, z, "#fbf5e8"); }
    for (let y = 52; y < 56; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 2.3 - (y - 52) * 0.45) v.set(x, y, z, pick(["#ffb347", "#ff9a2a", "#ffd86a"], x, y, z));
    for (let k = 0; k < 3; k++) ring(56 + k, 57 + k, () => 4.6 - k * 1.5, k ? "#b8583a" : RIM, "round"); v.box(0, 59, 0, 0, 62, 0, "#e2b444");
    for (const y of [8, 14, 21]) for (const x of [-5, 0, 5]) for (const z of [-1, 1]) { const e = Math.floor(10.6 - (y - 2) * 0.07); v.box(x, y, z * e, x, y + 2, z * e, DARK); }
    v.box(-1, 2, 10, 1, 6, 10, "#8a5a30"); v.box(0, 35, 6, 0, 37, 6, DARK); v.box(0, 46, 3, 0, 47, 3, DARK);
    return v;
  };
  // a market stall: a striped awning on four posts, a counter with baskets of fruit (kind 0) or rolls of cloth and scrolls (kind 1)
  const stallVox = (kind = 0) => {
    const v = new Vox(), W = 20, ST = kind ? ["#2f6f9a", "#f4ead0"] : ["#c8452e", "#f4ead0"], wood = mix("#8a5e38", 0.1);
    for (const x of [-W, W]) for (const z of [-9, 9]) v.box(x - (x > 0 ? 1 : 0), 0, z - (z > 0 ? 1 : 0), x + (x < 0 ? 1 : 0), z > 0 ? 42 : 50, z + (z < 0 ? 1 : 0), wood);
    for (let z = -11; z <= 13; z++) { const y = 51 - Math.round((z + 11) * 0.36); for (let x = -W - 2; x <= W + 1; x++) { v.set(x, y, z, ST[Math.floor((x + W + 2) / 4) & 1]); v.set(x, y - 1, z, ST[Math.floor((x + W + 2) / 4) & 1]); } }
    for (let x = -W - 2; x <= W + 1; x++) for (let k = 1; k < 5 - (mod(x + W + 2, 4) === 0 || mod(x + W + 2, 4) === 3 ? 1 : 0); k++) v.set(x, 41 - k, 13, ST[Math.floor((x + W + 2) / 4) & 1]);
    v.box(-W, 18, -7, W - 1, 19, 7, wood); for (let x = -W + 1; x < W - 1; x++) for (let y = 1; y < 18; y++) v.set(x, y, 6, mod(x, 5) === 0 ? "#7a5030" : pick(["#a87848", "#b08250", "#9c6e40"], Math.floor(x / 5), y >> 3));
    if (kind) { [["#b8323a", -15], ["#e2b444", -9], ["#4a8a5a", -3], ["#7a4a8a", 3]].forEach(([c, x]) => { for (let q = -5; q <= 5; q++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.5) v.set(x + a, 22 + b, q, Math.hypot(a, b) < 1 ? "#f4ead0" : mix(c, 0.06)(a, b, q >> 1)); });
      for (let i = 0; i < 6; i++) for (let q = -5; q <= 5; q++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) v.set(9 + (i % 3) * 3 + (i > 2 ? 1 : 0) + a, 21 + (i > 2 ? 3 : 0) + b, q, Math.abs(q) === 5 && !a && !b ? "#8a5a30" : q === 0 ? "#c0392b" : pick(["#f3e6c2", "#eadbb2"], i, q >> 2)); }
    else [[-14, ["#d8402e", "#c23426", "#e85a3e"]], [-4, ["#f0a030", "#e89028", "#f8b44a"]], [6, ["#7a3a8a", "#6a2e7a", "#8a4a9a"]], [15, ["#8ab84a", "#7aa83e", "#9ac85a"]]].forEach(([cx, F]) => { for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x, z); if (d <= 4.4) { for (let y = 20; y < 24; y++) if (d > 3.2 || y === 20) v.set(cx + x, y, z, (x + y + z) & 1 ? "#b08850" : "#9a7440"); if (d <= 3.4) for (let y = 23; y < 24 + Math.round((3.6 - d) * 0.9); y++) v.set(cx + x, y, z, pick(F, x >> 1, y >> 1, z >> 1)); } } });
    return v;
  };
  // a plane tree: a thick trunk with patches of cream and olive bark, a wide light-green crown
  const planeVox = (seed = 1) => {
    const v = new Vox(), B = ["#c8bc98", "#a89c74", "#8a8460", "#d8ceae"];
    for (let y = 0; y < 26; y++) { const r = y < 3 ? 4.6 - y * 0.4 : 3.2 - y * 0.03; for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, pick(B, (x + seed) >> 1, y >> 2, z >> 1)); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed; for (let k = 0; k < 13; k++) v.box(Math.round(Math.cos(a) * k), 24 + Math.round(k * 0.7), Math.round(Math.sin(a) * k), Math.round(Math.cos(a) * k) + 1, 25 + Math.round(k * 0.7), Math.round(Math.sin(a) * k) + 1, pick(B, i, k >> 2)); }
    const balls = [[0, 40, 0, 13]]; for (let i = 0; i < 8; i++) { const a = i * 0.785 + seed; balls.push([Math.cos(a) * 13, 34 + (i % 3) * 3, Math.sin(a) * 11, 8.5 + (i % 2)]); }
    for (const [cx, cy, cz, r] of balls) for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) { const d = Math.hypot(x - cx, (y - cy) * 1.25, z - cz); if (d > r - hash(x + seed, y, z) * 2 || d < r - 3.6) continue; const lit = (y - cy) / r + hash(x >> 1, y >> 1, z >> 1) * 0.8; v.set(x, y, z, lit > 0.8 ? "#a4cc6a" : lit > 0.25 ? "#84b454" : lit > -0.3 ? "#6a9c46" : "#54863c"); }
    return v;
  };
  // the throne of the Gospels: a gold chair with a red cushion on a marble step, the great book open on it. The front is +z; 0.028 a block
  const throneVox = () => {
    const v = new Vox(), g = (x, y, z) => pick(GOLD, x >> 1, y >> 1, z >> 1);
    v.box(-19, 0, -12, 19, 3, 15, (x, y, z) => (y === 3 ? "#fbf7ee" : pick(MARBLE, x >> 3, y, z >> 3))); v.box(-15, 4, -10, 15, 6, 11, (x, y, z) => (y === 6 ? "#a83a40" : pick(MARBLE, x >> 3, y, z >> 3)));
    for (const x of [-12, 11]) for (const z of [-8, 7]) v.box(x, 7, z, x + 1, z < 0 ? 46 : 27, z + 1, g);                     // the posts
    v.box(-12, 17, -8, 12, 19, 8, g); v.box(-10, 20, -6, 10, 22, 7, mix("#a8283a", 0.07)); for (const x of [-11, 11]) v.box(x, 26, -7, x, 27, 8, g);
    v.box(-10, 23, -8, 10, 42, -8, (x, y) => ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0 ? "#e2b444" : "#7a1f34")); v.box(-12, 43, -8, 12, 45, -7, g);
    for (const x of [-12, 12]) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let q = -2; q <= 2; q++) if (Math.hypot(a, b, q) < 2.4) v.set(x + a, 48 + b, -8 + q, "#f0cc60");
    v.box(0, 46, -8, 0, 54, -7, "#f0cc60"); v.box(-2, 51, -8, 2, 51, -7, "#f0cc60");                                                                       // a small cross on the back
    for (let x = -14; x <= 14; x++) for (let k = 0; k < 19; k++) { const a = Math.abs(x), z = 5 - Math.round(k * 0.55), y = 23 + k, lift = a < 2 ? 0 : a < 9 ? 1 : 0, edge = a === 14 || k === 0 || k === 18; const line = !edge && a > 2 && a < 12 && k > 2 && k < 16 && k % 2 === 1; v.set(x, y, z - 1, "#8a2430"); v.set(x, y, z + lift, edge ? "#c89a3a" : a === 0 ? "#d8c49a" : line && hash(x, k) > 0.18 ? (k === 15 && x < 0 ? "#b8222a" : "#5a3a24") : (x === -11 || x === -10) && k > 11 && k < 15 ? "#b8222a" : x === 7 && k > 4 && k < 13 || (k === 10 && x > 4 && x < 10) ? "#d8a838" : pick(["#fbf3dc", "#f5ebcd"], x >> 2, k >> 2)); }
    return v;
  };
  // a slanted writing desk with a long scroll: the lines of the Creed (`lines`: how many are written), an ink pot
  const deskWood = () => {
    const v = new Vox(), w = (x, y, z) => pick(["#8a5a32", "#7e5230", "#96643a"], x >> 3, y >> 2, z >> 1);
    for (const x of [-20, 18]) { v.box(x, 0, -7, x + 2, 18, -5, w); v.box(x, 0, 5, x + 2, 11, 7, w); v.box(x, 0, -9, x + 2, 1, 9, w); } v.box(-18, 5, -6, 18, 6, -5, w);
    for (let z = -10; z <= 10; z++) { const y = 15 - Math.round(z * 0.36); v.box(-22, y, z, 22, y + 1, z, (x) => (Math.abs(x) > 20 || Math.abs(z) > 9 ? "#c89a4a" : w(x, 0, z))); }
    return v;
  };
  const ROWS = 7, inkRow = (r) => { const v = new Vox(), z = -7 + r * 2; for (let x = -12; x <= 12; x++) if (mod(x + r * 3, 4 + (r % 3)) && (r < ROWS - 1 || x < 2)) v.set(x, 0, z, r === 0 ? "#b8222a" : pick(["#5a3a22", "#6a4628"], x, r)); return v; };
  const paperVox = () => { const v = new Vox(); for (let z = -9; z <= 9; z++) for (let x = -15; x <= 15; x++) v.set(x, 0, z, pick(["#f8edd0", "#f3e6c2", "#fbf3dc"], x >> 2, z >> 2)); for (const s of [-1, 1]) for (let z = -9; z <= 9; z++) for (let a = -1; a <= 1; a++) for (let b = 0; b <= 2; b++) if (a || b !== 1 || Math.abs(z) === 9) v.set(s * 16 + a, b, z, Math.abs(z) === 9 && !a && b === 1 ? "#8a5a30" : pick(["#eadbb2", "#f3e6c2"], a, z >> 1)); return v; };
  const potVox = () => { const v = new Vox(); for (let y = 0; y < 5; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < (y > 3 ? 1.6 : 2.5)) v.set(x, y, z, y === 4 ? "#1c1a2a" : "#3a5a7a"); return v; };
  // a tall candle of beeswax with a gold cup under it. Its foot is at y 0; the flame is apart
  const waxVox = () => { const v = new Vox(); for (let y = 0; y < 22; y++) for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x, z), r = y < 1 ? 1.5 : y < 2 ? 4.1 : y < 3 ? 2.6 : 1.5; if (d <= r) v.set(x, y, z, y < 3 ? pick(GOLD, x, y, z) : pick(["#f8e8b8", "#f2dea4", "#fdf0c8"], x, y >> 1, z)); } v.set(0, 22, 0, "#4a3020"); return v; };
  const flameVox = () => { const v = new Vox(); [[1.1, "#ff9a2a"], [1.9, "#ffb347"], [2.1, "#ffc850"], [1.7, "#ffd86a"], [1.2, "#ffe48a"], [0.7, "#fff0b0"], [0.4, "#fff8dc"]].forEach(([r, c], y) => { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, Math.hypot(x, z) < r - 1 ? "#fff4c0" : c); }); return v; };
  const CV = 0.022;
  /** A candle in a group: the row `mid` at 0 (where a fist holds it), else its foot. burn(k): 0 out, 1 burning. */
  const candle = (THREE, mid = 0, V = 0.022) => {
    const g = new THREE.Group(), c = new THREE.Group(); c.add(waxVox().mesh(THREE, V)); const f = flameVox().mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); f.castShadow = false; f.position.y += 22.5 * V; c.add(f);
    const h = glowDisc(THREE, c, "#ffb95a", 0.62, 0); h.position.set(0, 25 * V, 0.06); c.position.y = -mid * V; g.add(c);
    return { group: g, lean(a) { g.rotation.z = a; }, burn(k, idle, seed = 0) { const q = Math.sin(idle * 7 + seed * 3) * 0.05 + Math.sin(idle * 11.3 + seed) * 0.04, s = smooth(k); f.visible = s > 0.02; f.scale.set((1 - q) * s, (1 + q * 1.5) * s, (1 - q) * s); h.material.uniforms.amt.value = s * (0.8 + q); } };
  };
  if (asProp) {
    PROPS["pharos-lighthouse"] = asProp(pharosVox, 0.05); PROPS["market-stall"] = asProp(() => stallVox(0), 0.035); PROPS["plane-tree"] = asProp(() => planeVox(1), 0.06); PROPS["gospel-throne"] = asProp(throneVox, 0.028);
    PROPS["creed-desk"] = asProp(() => { const v = deskWood(); const lay = (q, dy) => { for (const [x, y, z, c] of q.m.values()) v.set(x, 17 - Math.round(z * 0.36) + y + dy, z, c); }; lay(paperVox(), 0); for (let r = 0; r < ROWS; r++) lay(inkRow(r), 0); return v; }, 0.028);
    PROPS["lit-candle"] = function (THREE) { const c = candle(THREE); c.burn(1, 0.4); return { group: c.group }; };
    PROPS["lit-candle"].vox = () => { const v = waxVox(); for (const [x, y, z, c] of flameVox().m.values()) v.set(x, y + 23, z, c); return v; };
  }
  const flower = (B, x, z, h, c) => { B.box(x, 0, z, x + 0.04, h, z + 0.04, "#5f8a44"); B.box(x - 0.05, h, z - 0.05, x + 0.1, h + 0.06, z + 0.1, c); };

  // ───────── Alexandria ─────────
  SETS.alexandria = function (THREE, scene) {
    scene.background = new THREE.Color("#8fd0ee"); scene.fog = new THREE.Fog("#e4eee6", 24, 62); skyPlane(THREE, scene, ["#fdeccc", "#e8eedc", "#b0def0", "#74c0ea", "#4aa4de"]);
    const T = 0.05, V = 0.1, B = fineLayer(T), C = fineLayer(V), far = fineLayer(0.2), WY = -0.62, QZ = -2.05, waves = sea(THREE, scene, { y: WY, z: -18.6, d: 36, deep: "#17769c", light: "#54c4c8" });
    // the quay: slabs of pale stone, and along its edge a mosaic band of blue waves
    const SL = ["#ead9b4", "#e2cfa8", "#f0e2c2", "#dcc89e", "#e6d4ae"];
    for (let i = -150; i < 150; i++) for (let k = Math.round(QZ / T); k < 96; k++) { const band = k - Math.round(QZ / T) - 8, row = Math.floor(k / 14), sh = row & 1 ? 12 : 0, j = mod(k, 14) === 0 || mod(i + sh, 25) === 0; let c = j ? "#c4ae84" : mix(pick(SL, Math.floor((i + sh) / 25), row, 2), 0.02)(i >> 1, 0, k >> 1); if (band >= 0 && band < 11) { const w = 5 + Math.sin(i * 0.42) * 2.6; c = band === 0 || band === 10 ? "#8a3a2c" : band === 1 || band === 9 ? "#f6eedc" : Math.abs(band - w) < 1 ? "#f8f2e2" : band < w ? pick(["#2f7fa4", "#3a8cb0"], i >> 1, band) : pick(["#1f5f8a", "#286a94"], i >> 1, band); } B.set(i, -1, k, c); }
    C.box(-15, -1.1, QZ - 0.1, 15, -0.1, QZ, (x, y) => (y < -4 ? pick(["#5f7f62", "#547258"], x >> 1, y) : pick(["#d2be94", "#c8b388", "#dccaa2"], x >> 3, y >> 2)));
    for (const x of [-1.6, 0.6, 2.4]) { B.box(x - 0.12, 0, QZ + 0.08, x + 0.12, 0.28, QZ + 0.32, mix("#b8a888", 0.05)); B.box(x - 0.15, 0.28, QZ + 0.05, x + 0.15, 0.35, QZ + 0.35, "#d0c0a0"); }
    // ── the great lighthouse on its island, a fort wall and a long bridge of arches to the city
    const LX = 1.9, LZ = -17.5, LS = 0.116, lh = put(THREE, scene, pharosVox(), LS, LX, WY + 0.1, LZ, 0.42, { cast: false }), fire = glowDisc(THREE, scene, "#ffb04a", 1.5, 0.6); fire.position.set(LX, WY + 0.1 + 53.5 * LS, LZ + 0.7);
    for (let i = 0; i < 46; i++) { const x = LX - 3.6 + i * 0.17; far.ball(x, WY - 0.05, LZ + 1.9 + hash(i, 2) * 0.5, 0.5, 0.34 + hash(i, 1) * 0.16, 0.5, (a, b, c) => pick(["#c8b48c", "#b8a47c", "#d6c49e"], a >> 1, b, c >> 1)); } far.box(LX - 3.4, WY, LZ - 2, LX + 3.8, WY + 0.4, LZ + 2, "#d8c698");
    for (let x = LX - 3.2; x < LX + 3.4; x += 0.4) if (Math.abs(x - LX + 0.6) > 0.9) { far.box(x, WY + 0.4, LZ + 1.7, x + 0.4, WY + 1.0, LZ + 1.9, "#ecdfc0"); if (Math.round((x - LX) / 0.4) & 1) far.box(x, WY + 1.0, LZ + 1.7, x + 0.2, WY + 1.2, LZ + 1.9, "#f4ead0"); }
    for (let x = -13; x < LX - 3.2; x += 0.2) { const u = mod(x + 13, 1.4) - 0.7, h = Math.sqrt(Math.max(0, 0.25 - u * u)); far.box(x, WY + 0.1 + h * 1.2, LZ - 0.4, x + 0.2, WY + 1.0, LZ + 0.2, (a, b, c) => pick(["#eadcba", "#e0d0aa", "#f2e6ca"], a >> 1, b, c)); }
    // ── the white city across the water: flat roofs in steps, a long colonnade, two obelisks, green domes of palms
    const WH = ["#fdf8ec", "#f6ecd6", "#fbf2de", "#efe0c0", "#f8e6c6"]; far.box(-34, WY - 0.2, -34, -5.6, WY + 0.5, -24.6, (x, y, z) => pick(["#e2d0a4", "#d8c498"], x >> 2, z >> 2));
    for (let i = 0; i < 44; i++) { const row = i % 4, w = 1.0 + hash(i, 4) * 0.8, h = 0.9 + hash(i, 5) * 0.8 + row * 0.62, x = -23 + Math.floor(i / 4) * 1.62 + row * 0.35, z = -25.4 - row * 1.1, c = WH[i % 5]; if (x > -6.6) continue; far.box(x, WY + 0.5, z - 1, x + w, WY + 0.5 + h, z, (a, b, q) => mix(c, 0.03)(a >> 1, b >> 1, q >> 1)); far.box(x - 0.1, WY + 0.5 + h, z - 1, x + w + 0.1, WY + 0.7 + h, z + 0.1, i % 3 ? "#e8d8b0" : "#c8704a"); for (let q = 0.2; q < w - 0.2; q += 0.6) far.box(x + q, WY + h - 0.1, z, x + q + 0.2, WY + 0.3 + h, z + 0.05, "#5a7a8a"); }
    for (let q = 0; q < 14; q++) { const x = -20 + q * 0.95; far.box(x, WY + 0.5, -24.8, x + 0.2, WY + 1.7, -24.6, "#fffaf0"); far.box(x, WY + 1.7, -25, x + 1.0, WY + 2.0, -24.6, "#f0e2c0"); } for (const x of [-9.6, -8.2]) { for (let y = 0; y < 19; y++) { const w = y > 16 ? 0.1 : 0.2; far.box(x - w, WY + 0.5 + y * 0.2, -24.4 - w, x + w, WY + 0.7 + y * 0.2, -24.4 + w, y > 16 ? "#e2b444" : pick(["#d08a68", "#c47e5c"], y, 1)); } }
    // ── a ship, a small sail far out, palms, the market
    const shipV = PROPS["roman-ship"]?.vox(), ship = new THREE.Group(), boat = new THREE.Group(); if (shipV) { put(THREE, ship, shipV, 0.062, 0, -0.28, 0); put(THREE, boat, shipV, 0.03, 0, -0.12, 0, 0, { cast: false }); } ship.position.set(-2.5, WY, -6.0); ship.rotation.y = 0.16; boat.position.set(6.6, WY, -14); boat.rotation.y = 0.5; scene.add(ship, boat);
    const palm = PROPS["date-palm"]?.vox; if (palm) for (const [x, z, s, q] of [[-4.75, -1.0, 0.08, 1], [4.95, -0.5, 0.084, 3], [-5.9, 0.6, 0.075, 4]]) put(THREE, scene, palm(q), s, x, -0.02, z, q * 1.7);
    put(THREE, scene, stallVox(0), 0.036, 3.55, 0, -1.5, -0.14); put(THREE, scene, stallVox(1), 0.036, -3.6, 0, -1.55, 0.14);
    const amph = PROPS.amphora?.vox; if (amph) for (const [x, z, s] of [[-4.35, 0.15, 0.032], [-4.65, 0.45, 0.029], [4.35, 0.35, 0.032]]) put(THREE, scene, amph(), s, x, 0, z, x * 3);
    clouds(THREE, scene, [[-13, 11.6, -33, 1.0], [11, 12.4, -33, 1.1], [22, 10.6, -32.5, 0.9]]); scene.add(aside(B.mesh(THREE)), C.mesh(THREE, { cast: false }), offGrid(far.mesh(THREE, { cast: false })));
    scene.add(new THREE.HemisphereLight("#fbf8ee", "#d4b884", 0.78)); const fill = new THREE.PointLight("#fff0d8", 0.28, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#ffeec8", 0.58, [-3.0, 10, 5.5], [0, 0, -1.0], 9);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-8, 3.9, -8], to: [8, 4.5, -7], first: 3, every: 17 }]) : () => {};
    return {
      marks: { arius: at(-1.72, 0.1, 0.25), a1: at(-2.98, -0.65, 0.75), a2: at(-0.98, -0.95, -0.35), a3: at(-0.42, 0.62, -0.95), b1: at(0.3, -0.95, 0.75), b2: at(1.3, -1.05, -0.75), alexander: at(1.98, 0.3, 0.0), athanasius: at(2.98, 0.1, -0.4) },
      solids: [[3.55, -1.6, 1.6, 0.8, 1.8], [-3.6, -1.65, 1.6, 0.8, 1.8]], solidNames: ["the fruit stall", "the cloth stall"],
      shots: { wide: { pos: [0.05, 1.8, 6.5], look: [0.05, 1.45, -1.0] }, card: { pos: [0.05, 1.8, 6.1], look: [0.05, 1.5, -1.0] } },
      tick(t, idle) { waves(idle); birds(idle); ship.position.y = WY + Math.sin(idle * 0.8) * 0.03; ship.rotation.z = Math.sin(idle * 0.6) * 0.012; boat.position.x = 6.6 + Math.sin(idle * 0.05) * 1.1; fire.material.uniforms.amt.value = 0.55 + Math.sin(idle * 5) * 0.05 + Math.sin(idle * 8.3) * 0.04; },
    };
  };

  // ───────── the lake town of Nicaea ─────────
  SETS["nicaea-lake"] = function (THREE, scene, opts) {
    scene.background = new THREE.Color("#9ad2ee"); scene.fog = new THREE.Fog("#e2eee4", 22, 60); skyPlane(THREE, scene, ["#fbeed0", "#e2eee0", "#b2dcf0", "#7cc2ea", "#54a8e0"]);
    const V = 0.1, T = 0.05, A = fineLayer(V), B = fineLayer(T), C = fineLayer(V), far = fineLayer(0.4), WY = -0.4, waves = sea(THREE, scene, { x: -8, y: WY, z: -19, d: 34, deep: "#2a7ea0", light: "#6cc4c4" });
    const shore = (x) => (x < 0.2 ? -3.5 + Math.sin(x * 1.3) * 0.18 : -3.5 - smooth((x - 0.2) / 1.6) * 14), GX = 3.5, GZ = -7.0;
    const roadX = (z) => (z > -2.4 ? null : 1.6 + (GX - 1.6) * smooth((-2.4 - z) / 3.4)), isRoad = (x, z) => (z > -2.55 + Math.sin(x * 1.2) * 0.1 && z < 1.35 + Math.sin(x * 1.6) * 0.12) || (roadX(z) != null && Math.abs(x - roadX(z)) < 1.15);
    const GR = ["#86b254", "#7aa64a", "#92be60", "#6e9a42"], ST = ["#e0ceA6".toLowerCase(), "#d6c298", "#e8d8b4", "#ccb88c"];
    for (let i = -120; i < 130; i++) for (let k = -150; k < 50; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, s = shore(x); if (z < s) continue; const r = isRoad(x, z), sand = !r && z < s + 0.45, row = Math.floor(k / 5), n = Math.floor((i + (row & 1 ? 4 : 0)) / 8), j = r && (mod(k, 5) === 0 || mod(i + (row & 1 ? 4 : 0), 8) === 0); A.set(i, -1, k, r ? (j ? "#b8a478" : mix(pick(ST, n, row), 0.02)(i, 0, k)) : sand ? pick(["#e2d2a4", "#d8c696"], i >> 1, k >> 1) : pick(GR, i >> 1, 0, k >> 1)); for (let y = -2; y > -6 && z < s + 0.3; y--) A.set(i, y, k, "#c4ae80");
      if (!r && !sand && z > -8 && hash(i, 5, k) > 0.95) { const h = 0.08 + hash(i, 7, k) * 0.1, c = [["#e2483a", "#f0d060", "#fbf6ee", "#e88ab0"][Math.floor(hash(i >> 3, 7, k >> 3) * 4)]][0]; if (hash(i, 6, k) > 0.5) flower(B, x, z, h, c); else B.box(x, 0, z, x + 0.05, h, z + 0.05, "#5f9440"); } }
    // ── the wall of the city: bands of pale stone and red brick, round towers, a gate with an arch; roofs behind it
    const STONE = ashlar(["#ece0c4", "#e2d4b4", "#f4ead2"], "x", 3, 6), band = (x, y, z) => (mod(y, 8) > 5 ? (mod(x + (y & 1) * 2, 4) === 0 ? "#a8543a" : pick(["#c46a48", "#ba6040", "#cc7452"], x >> 2, y)) : STONE(x, y, z)), W0 = 1.2, H = 2.9;
    C.box(W0, 0, GZ - 0.5, 15, H, GZ, (x, y, z) => band(x, y, z)); for (let x = W0; x < 15; x += 0.6) C.box(x, H, GZ - 0.2, x + 0.3, H + 0.3, GZ, "#ece0c4");
    const tower = (cx, r, h) => { for (let x = C.r(cx - r); x < C.r(cx + r); x++) for (let z = C.r(GZ - r); z < C.r(GZ + r); z++) { const d = Math.hypot((x + 0.5) * V - cx, (z + 0.5) * V - GZ); if (d > r) continue; for (let y = 0; y < C.r(h); y++) if (d > r - 0.25 || y === C.r(h) - 1) C.set(x, y, z, band(Math.round(Math.atan2((x + 0.5) * V - cx, (z + 0.5) * V - GZ) * r * 10), y, 0)); if (d > r - 0.25 && Math.floor(Math.atan2((x + 0.5) * V - cx, (z + 0.5) * V - GZ) * r * 3.4) & 1) for (let q = 0; q < 3; q++) C.set(x, C.r(h) + q, z, "#ece0c4"); } for (const a of [-0.5, 0.5]) { const X = cx + Math.sin(a) * r, Z = GZ + Math.cos(a) * r; C.box(X - 0.1, h - 1.4, Z - 0.05, X + 0.1, h - 0.8, Z + 0.06, "#4a4038"); } };
    tower(W0, 0.85, 3.5); tower(GX - 1.55, 0.8, 4.0); tower(GX + 1.55, 0.8, 4.0); tower(9.0, 0.85, 3.5);
    C.box(GX - 0.95, 2.4, GZ - 0.5, GX + 0.95, 3.5, GZ + 0.15, (x, y, z) => band(x, y, z)); C.box(GX - 1.0, 3.5, GZ - 0.5, GX + 1.0, 3.7, GZ + 0.25, "#f4ead2");
    C.cut(GX - 0.75, 0, GZ - 0.6, GX + 0.75, 2.6, GZ + 0.3); for (let x = -8; x < 8; x++) for (let y = 17; y < 26; y++) if (Math.hypot((x + 0.5) * V, (y + 0.5) * V - 1.7) > 0.74) C.box(GX + x * V, y * V, GZ - 0.5, GX + (x + 1) * V, (y + 1) * V, GZ + 0.15, (a, b, c) => band(a, b, c)); for (let x = -10; x < 10; x++) for (let y = 0; y < 30; y++) { const X = (x + 0.5) * V, Y = (y + 0.5) * V, d = Y < 1.7 ? Math.abs(X) : Math.hypot(X, Y - 1.7); if (d > 0.74 && d < 0.97) for (let q = 0; q < 2; q++) C.set(C.r(GX) + x, y, C.r(GZ + 0.15) + q, Math.floor((Y < 1.7 ? Y : Math.atan2(Y - 1.7, X)) * 5) & 1 ? "#c46a48" : "#f4ead2"); }
    C.box(GX - 1.3, 0, GZ - 2.6, GX + 1.3, 3.0, GZ - 2.4, (x, y) => mix("#f4dcae", 0.03)(x >> 1, y >> 1, 1)); C.box(GX - 0.3, 0.0, GZ - 2.4, GX + 0.4, 1.3, GZ - 2.3, (x) => (x & 3 ? "#7a4c2c" : "#6a4026"));
    const RT = ["#c0603c", "#b45634", "#cc6e48"], WL = ["#fbf4e2", "#f6e6c4", "#f8ecd6", "#f0dcb8"]; for (let i = 0; i < 15; i++) { const w = 1.4 + hash(i, 2) * 0.8, x = 1.9 + i * 0.9, z = GZ - 1.8 - (i % 3) * 1.3, h = 3.1 + hash(i, 3) * 0.6 + (i % 3) * 0.75; C.box(x, 3, z - 1.2, x + w, h, z, (a, b, q) => mix(WL[i & 3], 0.03)(a >> 1, b >> 1, q >> 1)); for (let k = 0; k < 5; k++) C.box(x - 0.1, h + k * 0.1, z - 1.3 + k * 0.1, x + w + 0.1, h + 0.1 + k * 0.1, z + 0.2 - k * 0.15, (a, b, q) => pick(RT, a, b, q >> 1)); C.box(x + w / 2 - 0.1, h - 0.6, z, x + w / 2 + 0.2, h - 0.2, z + 0.05, "#5a6a70"); }
    // the great hall where they will meet: a long roof and a round end, higher than the houses
    C.box(5.4, 2, GZ - 7.2, 10.2, 5.6, GZ - 5.4, (x, y, z) => band(x, y, z)); for (let k = 0; k < 12; k++) C.box(5.2, 5.6 + k * 0.1, GZ - 7.4 + k * 0.08, 10.4, 5.7 + k * 0.1, GZ - 5.2 - k * 0.08, (a, b, q) => pick(RT, a, b, q >> 1)); for (let q = 0; q < 6; q++) C.box(5.8 + q * 0.75, 4.2, GZ - 5.4, 6.1 + q * 0.75, 5.0, GZ - 5.34, "#4a6a80");
    // ── the lake: a jetty with a ship, hills all round the far shore
    B.box(-3.4, -0.05, -6.1, -2.6, 0.02, -3.2, (x, y, z) => (mod(z, 5) === 0 ? "#7a5432" : pick(["#a87c4c", "#9c7244", "#b48856"], Math.floor(z / 5), 1))); for (const z of [-6.0, -4.9, -3.9]) for (const x of [-3.45, -2.6]) B.box(x, -0.7, z, x + 0.12, 0.22, z + 0.12, "#6e4a2c");
    const shipV = PROPS["roman-ship"]?.vox(), ship = new THREE.Group(), boat = new THREE.Group(); if (shipV) { put(THREE, ship, shipV, 0.058, 0, -0.26, 0); put(THREE, boat, shipV, 0.028, 0, -0.1, 0, 0, { cast: false }); } ship.position.set(-1.55, WY, -7.3); ship.rotation.y = 0.12; boat.position.set(-8.5, WY, -14); boat.rotation.y = 0.3; scene.add(ship, boat);
    for (const [hx, hz, hw, hh, c] of [[-22, -31, 15, 5.4, "#9cba80"], [-6, -33, 14, 6.6, "#a8c494"], [10, -33, 16, 7.2, "#9ebc88"], [27, -31, 14, 6.0, "#94b276"]]) root.LessonCore.voxels.farHill(far, hx, WY - 0.4, hz, hw, hh, 4, (x, y, z) => (hash(x, y, z) > 0.86 ? "#6f9a5c" : mix(c, 0.06)(x >> 1, y, z >> 1)));
    for (const [x, z, s, q] of [[-4.4, -3.05, 0.07, 1], [5.6, -3.1, 0.075, 4]]) put(THREE, scene, planeVox(q), s, x, -0.02, z, q); for (const [x, z, q] of [[7.4, -5.4, 2], [8.3, -5.7, 3], [0.2, -6.3, 1]]) put(THREE, scene, cypressVox(q, 44), 0.058, x, -0.02, z, q);
    clouds(THREE, scene, [[-14, 11.4, -33, 1.1], [3, 12.6, -33, 0.9], [20, 11.6, -32.5, 1.0]]);
    scene.add(aside(A.mesh(THREE)), B.mesh(THREE), C.mesh(THREE, { cast: false }), offGrid(far.mesh(THREE, { cast: false })));
    scene.add(new THREE.HemisphereLight("#fbf8ee", "#b8b478", 0.78)); const fill = new THREE.PointLight("#fff0d8", 0.28, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#ffeec8", 0.58, [-3.6, 10, 5.5], [0, 0, -1.2], 9);
    // the donkey, its legs on their own so that it walks (as in kits/lent-easter.js)
    const SIT = 0.42, all = PROPS["riding-donkey"].vox(), D = 0.045, body = new Vox(), legs = [[-11, -4], [8, -4], [-11, 2], [8, 2]].map(([x, z]) => ({ x, z, v: new Vox() }));
    for (const [x, y, z, c] of all.m.values()) { const l = y <= 7 && legs.find((q) => x >= q.x && x <= q.x + 2 && z >= q.z && z <= q.z + 2 && x > -13); (l ? l.v : body).set(x, l ? y - 8 : y, l ? z : z, c); }
    const ass = new THREE.Group(), hips = legs.map((l) => { const h = new THREE.Group(), v = new Vox(); for (const [x, y, z, c] of l.v.m.values()) v.set(x - l.x - 1, y, z, c); h.add(v.mesh(THREE, D)); h.position.set((l.x + 1) * D, 8 * D, 0); ass.add(h); return h; }); ass.add(body.mesh(THREE, D)); if (opts?.donkey !== false) scene.add(ass);
    const RZ = -1.75, F = 1.15, marks = { "rider-in": at(-5.7, RZ, F, SIT), rider: at(-1.85, RZ, F, SIT), "one-in": at(-5.3, 0.2, 1.2), one: at(-2.75, 0.2, 0.55), "two-in": at(0.94, -4.2, 0), two: at(0.74, -1.25, -0.05), "three-in": at(3.3, -6.2, 0), three: at(2.62, -1.5, -0.3), nicholas: at(-0.22, 0.05, 0.1), c1: at(-0.92, -3.0, 0.1), c2: at(0.02, -3.05, 0.05), c3: at(1.86, -3.0, -0.1), c4: at(3.95, -3.0, -0.35), d1: at(2.15, -4.7, 0), d2: at(3.95, -4.6, -0.25), "e1-in": at(3.2, -7.7, 0), e1: at(3.1, -6.1, 0), "e2-in": at(4.1, -8.1, 0), e2: at(4.05, -5.9, -0.1), j1: at(-3.0, -3.7, 0.35), j2: at(-3.0, -5.0, 0.3), "alex-in": at(4.9, 0.5, -1.4), alex: at(1.32, 0.45, -0.2), "ath-in": at(6.0, 0.35, -1.4), ath: at(2.88, 0.35, -0.4) };
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [8, 3.8, -8], to: [-8, 4.4, -7], first: 2, every: 16 }]) : () => {};
    return {
      marks, ground: (x, z) => (Math.abs(z - RZ) < 0.02 && x < 0 ? SIT : 0),
      solids: [], solidNames: [],
      shots: { wide: { pos: [0.1, 2.5, 6.8], look: [0.1, 1.42, -1.0] }, card: { pos: [0.1, 2.5, 6.5], look: [0.1, 1.52, -1.0] } },
      tick(t, idle, since, cast) {
        waves(idle); birds(idle); ship.position.y = WY + Math.sin(idle * 0.8) * 0.025; ship.rotation.z = Math.sin(idle * 0.6) * 0.01; boat.position.x = -8.5 + Math.sin(idle * 0.05);
        const who = cast && Object.values(cast).find((a) => a.marks === marks && a.home === "rider-in"), g = who?.group, x = g ? g.position.x : marks.rider.pos[0], f = g ? g.rotation.y : F, go = x > marks["rider-in"].pos[0] + 0.01 && x < marks.rider.pos[0] - 0.01;
        ass.position.set(x + Math.sin(f) * 0.17, 0, RZ + Math.cos(f) * 0.17); ass.rotation.y = f - Math.PI / 2; hips.forEach((h, i) => { h.rotation.z = go ? Math.sin(idle * 5 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.3 : 0; });
      },
    };
  };

  // ───────── the great hall of the council ─────────
  // a small hanging ring of lamps, as the great halls had: gold, on three chains
  const ringLamp = (THREE, scene, x, y, z) => {
    const v = new Vox(), S = 0.03, R = 13; for (let a = 0; a < 90; a++) { const q = a / 90 * 6.283, X = Math.round(Math.cos(q) * R), Z = Math.round(Math.sin(q) * R); v.box(X, 0, Z, X, 1, Z, a % 9 < 2 ? "#b8323a" : pick(GOLD, a, 1)); }
    for (let i = 0; i < 3; i++) { const q = i * 2.094 + 0.5; for (let k = 0; k <= 30; k++) v.set(Math.round(Math.cos(q) * R * (1 - k / 30)), 2 + k, Math.round(Math.sin(q) * R * (1 - k / 30)), k & 1 ? "#c89a3a" : "#e2b444"); } v.box(0, 32, 0, 0, 70, 0, "#c89a3a");
    for (let i = 0; i < 6; i++) { const q = i * 1.047, X = Math.round(Math.cos(q) * R), Z = Math.round(Math.sin(q) * R); v.box(X, 2, Z, X, 3, Z, "#8ac0c8"); v.set(X, 4, Z, "#ffb347"); v.set(X, 5, Z, "#ffe48a"); }
    put(THREE, scene, v, S, x, y, z, 0.2, { cast: false }); return glowDisc(THREE, scene, "#ffc068", 0.85, 0.5);
  };
  SETS["council-hall"] = function (THREE, scene) {
    scene.background = new THREE.Color("#3a2a24"); const V = 0.05, B = fineLayer(V), F = fineLayer(V), D = fineLayer(0.025), HX = 4.3, BZ = -5.4, H = 5.0, R = 1.75, SY = 2.35;
    const RED = ["#8a3a30", "#823428", "#924238"], GRN = ["#3f7a62", "#397058", "#47846a"], CREAM = ["#f2e6cc", "#eadcbe", "#f8eed8"], PORPH = ["#6e2a40", "#662438", "#783048"], HONEY = ["#e2b878", "#d8ac6a", "#eac488"];
    // the floor: squares of marble, in each a round disc of red, green or honey stone; a gold line round it
    for (let i = B.r(-HX); i < B.r(HX); i++) for (let k = B.r(BZ - R); k < B.r(4.4); k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, S = 1.44, cx = Math.floor(x / S + 0.5), cz = Math.floor(z / S + 0.5), u = x - cx * S, w = z - cz * S, d = Math.hypot(u, w), e = Math.max(Math.abs(u), Math.abs(w)), T = [PORPH, GRN, HONEY][mod(cx * 2 + cz, 3)];
      F.set(i, -1, k, e > 0.66 ? pick(["#8a4a3c", "#94523f"], i >> 2, k >> 2) : e > 0.61 ? "#e2c070" : d < 0.4 ? pick(T, i >> 2, k >> 2) : d < 0.47 ? "#e2c070" : d < 0.53 ? "#fbf6ea" : pick(CREAM, i >> 3, k >> 3)); }
    // the walls: marble panels below, a gold band, painted walls above with garlands; round-topped windows full of sky
    const wins = [[-3.05, 2.55, 0.42], [3.05, 2.55, 0.42]], swins = [-3.6, -1.5, 0.6, 2.7].map((z) => [z, 2.95, 0.42]), inWin = (list, u, y, g = 0) => list.some(([c, y0, r]) => (y < y0 + 0.75 ? Math.abs(u - c) < r + g && y > y0 - g : Math.hypot(u - c, y - y0 - 0.75) < r + g));
    const paint = (u, y, i, j) => { if (y < 0.18) return pick(["#5a3a34", "#64423a"], i >> 3, j); if (y < 1.5) { const p = mod(u + 0.6, 1.2), n = Math.floor((u + 0.6) / 1.2), edge = p < 0.1 || p > 1.1 || y < 0.28 || y > 1.4, rim = p < 0.15 || p > 1.05 || y < 0.33 || y > 1.35; return edge ? pick(CREAM, i >> 2, j >> 2) : rim ? "#d8ac50" : pick([PORPH, GRN, HONEY][mod(n, 3)], (i + j) >> 2, j >> 1); } if (y < 1.68) return y < 1.55 || y > 1.63 ? "#e2b444" : mod(i, 6) < 3 ? "#2f6f8a" : "#f4ead0";
      if (y > 4.3 && y < 4.55) return y < 4.35 || y > 4.5 ? "#e2b444" : mod(i, 8) < 4 ? "#a83a34" : "#2f6f8a"; const g = mod(u, 1.4) - 0.7, sw = 2.25 - 0.32 * (1 - (g / 0.7) ** 2); if (Math.abs(y - sw) < 0.07) return hash(i, j) > 0.72 ? "#d8503a" : pick(["#5a8a4a", "#4f7c40", "#6a9a56"], i, j); if (Math.abs(Math.abs(g) - 0.68) < 0.05 && y < 2.32 && y > 2.0) return "#c23a30"; return pick(["#efd49c", "#eacb8e", "#f3dba8"], i >> 3, j >> 3); };
    for (let i = B.r(-HX); i < B.r(HX); i++) for (let j = 0; j < B.r(H); j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V, ap = y < SY ? Math.abs(x) : Math.hypot(x, y - SY); if (ap < R || inWin(wins, x, y)) continue; const arch = ap < R + 0.3, wr = inWin(wins, x, y, 0.1);
      for (let q = 0; q < 4; q++) if (q === 0 || arch || wr || ap < R + 0.4) B.set(i, j, B.r(BZ) - q + (arch && q === 0 ? 1 : 0), arch ? (ap < R + 0.05 || ap > R + 0.25 ? "#e2b444" : (Math.floor((y < SY ? y : Math.atan2(y - SY, x) * R) * 5) & 1 ? "#a83a34" : "#f4ead0")) : wr ? "#f4ead0" : paint(x, y, i, j)); }
    for (const s of [-1, 1]) for (let k = B.r(BZ); k < B.r(4.4); k++) for (let j = 0; j < B.r(H); j++) { const z = (k + 0.5) * V, y = (j + 0.5) * V; if (inWin(swins, z, y)) continue; const wr = inWin(swins, z, y, 0.1); for (let q = 0; q < (wr ? 3 : 1); q++) B.set(s > 0 ? B.r(HX) + q : B.r(-HX) - 1 - q, j, k, wr ? "#f4ead0" : paint(z, y, k, j)); }
    // the apse: marble below, above it a half dome of gold mosaic, a blue heaven with stars and a jeweled cross
    for (let i = B.r(-R) - 2; i <= B.r(R) + 1; i++) for (let j = 0; j < B.r(SY + R) + 2; j++) for (let k = B.r(BZ - R) - 2; k < B.r(BZ) - 3; k++) { const x = (i + 0.5) * V, y = (j + 0.5) * V, z = (k + 0.5) * V - BZ, d = y < SY ? Math.hypot(x, z) : Math.hypot(x, y - SY, z); if (d < R || d >= R + 0.09) continue; const a = Math.atan2(x, -z);
      let c; if (y < 0.5) c = pick(MARBLE, i >> 2, j >> 2); else if (y < 1.75) { const p = mod(a + 0.22, 0.44); c = p < 0.05 || p > 0.39 || y < 0.6 || y > 1.65 ? "#f4ead0" : pick([PORPH, GRN][mod(Math.floor((a + 0.22) / 0.44), 2)], i >> 1, j >> 1); } else if (y < 1.95) c = y < 1.8 || y > 1.9 ? "#e2b444" : mod(Math.round(a * 14), 2) ? "#a83a34" : "#2f6f8a";
      else { const cy = y - 3.0, r = Math.hypot(x, cy), cross = (Math.abs(x) < 0.1 && cy > -0.62 && cy < 0.55) || (Math.abs(cy - 0.12) < 0.1 && Math.abs(x) < 0.44); if (cross) c = (Math.abs(x) < 0.05 && mod(j, 5) === 0) || (Math.abs(cy - 0.12) < 0.05 && mod(i, 5) === 0) ? (mod(i + j, 2) ? "#c8303a" : "#2f8a5a") : pick(["#ffe08a", "#f8d06a"], i, j); else if (r < 0.86) c = hash(i, j, 3) > 0.955 ? "#ffe9a0" : pick(["#1f3f86", "#244896", "#1b3878"], i, j); else if (r < 0.98) c = mod(Math.round(Math.atan2(cy, x) * 9), 2) ? "#c8303a" : "#f4ead0"; else c = pick(["#e8b848", "#deaa38", "#f2c85e", "#d49e30", "#eebe50"], i, j, k); }
      B.set(i, j, k, c); }
    const heaven = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), new THREE.MeshBasicMaterial({ color: "#c4e6f6" })); heaven.position.set(0, 3.4, BZ - 2.6); scene.add(heaven); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ color: "#d4ecf4" })); m.rotation.y = -s * Math.PI / 2; m.position.set(s * (HX + 0.5), 3.6, -0.6); scene.add(m); }
    // columns of colored marble with gold capitals, the beam they carry, short curtains between them
    const CX = 3.5, ZS = [-4.6, -2.9, -1.2, 0.5, 2.2]; for (const s of [-1, 1]) { ZS.forEach((z, n) => { const T = n & 1 ? ["#b86a5a", "#c07464", "#ae6050"] : ["#5a8a74", "#64967e", "#527e6a"]; for (let i = -6; i < 6; i++) for (let k = -6; k < 6; k++) { const d = Math.hypot(i + 0.5, k + 0.5), X = B.r(s * CX) + i, Z = B.r(z) + k; for (let j = 0; j < 58; j++) { const base = j < 3, foot = j < 6, cap = j > 50, r = base ? 5.9 : foot ? 4.7 : cap ? 3.7 + (j - 50) * 0.3 : 3.5; if (d < r) B.set(X, j, Z, base || foot ? "#f4ead8" : cap ? (j === 51 || (i + k + j) % 3 === 0 ? "#c8902c" : "#ecc258") : pick(T, (i + j) >> 2, (j - k) >> 3)); } } });
      B.box(s * CX - 0.25, 2.9, BZ, s * CX + 0.25, 3.2, 4.2, (x, y, z) => (y === B.r(3.15) || y === B.r(2.9) ? "#e2b444" : mod(z, 10) < 5 ? "#f4ead0" : "#ead8b0"));
      for (let k = B.r(-4.35); k < B.r(1.9); k++) { const z = (k + 0.5) * V, n = mod(z + 4.6, 1.7) / 1.7, len = 0.22 + 0.42 * Math.abs(n * 2 - 1) ** 1.6; if (n < 0.13 || n > 0.87) continue; for (let y = 2.9 - len; y < 2.9; y += V) B.box(s * CX - 0.05 + (k & 2 ? 0.05 : 0), y, z - 0.02, s * CX + (k & 2 ? 0.05 : 0), y + V, z + 0.03, y < 2.9 - len + 0.07 ? "#e2b444" : k & 2 ? "#8a2440" : "#7a1c36"); } }
    for (let z = -4.6; z < 3; z += 1.7) B.box(-HX, H - 0.25, z - 0.15, HX, H, z + 0.15, mix("#7a4c2c", 0.08)); B.box(-HX, H, BZ - 0.2, HX, H + 0.1, 4.4, (x, y, z) => (mod(x, 14) < 2 || mod(z, 34) < 2 ? "#d8a838" : "#5a3422"));
    // the steps on both sides, where the back rows stand
    const UP = 0.6; const TIER = [[-2.95, -1.8, UP, 0.85, 3.15], [-4.05, -2.95, UP * 2, 0.95, 3.15], [-5.05, -4.05, UP * 3, 1.3, 3.15]];
    for (const s of [-1, 1]) TIER.forEach(([z0, z1, top, xa, xb], n) => { const x0 = s > 0 ? xa : -xb, x1 = s > 0 ? xb : -xa, low = top - UP; B.box(x0, 0, z0, x1, top, z1, (x, y, z) => (y >= B.r(top) - 1 ? pick(["#fbf6ea", "#f4ecda"], x >> 3, z >> 3) : pick(MARBLE, x >> 3, y >> 2))); if (!n) B.box(x0, 0, z1, x1, UP / 2, z1 + 0.25, (x, y, z) => (y >= B.r(UP / 2) - 1 ? "#fbf6ea" : pick(MARBLE, x >> 3, 1))); B.box(x0 + 0.1, low + 0.4, z1, x1 - 0.1, low + 0.45, z1 + 0.05, "#e2b444"); });
    // in the middle the throne with the Gospels, before it the desk with the scroll; the emperor's small chair at the side
    put(THREE, scene, throneVox(), 0.029, 0, 0, -2.05); const DX = 0.05, DZ = 0.35, S = 0.028, desk = new THREE.Group(); desk.position.set(DX, 0, DZ); scene.add(desk); put(THREE, desk, deskWood(), S, 0, 0, 0);
    const slope = new THREE.Group(); slope.position.set(0, 17.1 * S, 0); slope.rotation.x = Math.atan(0.36); desk.add(slope); put(THREE, slope, paperVox(), S * 0.98, 0, 0, 0, 0, { cast: false }); const rows = []; for (let r = 0; r < ROWS; r++) { const m = put(THREE, slope, inkRow(r), S * 0.98, 0, 0.004, 0, 0, { cast: false }); m.material.transparent = false; rows.push(m); } put(THREE, desk, potVox(), S * 0.8, 0.53, 15.2 * S, 0.02);
    { const c = fineLayer(0.03); const G = (x, y, z) => pick(GOLD, x >> 1, y >> 1, z >> 1); for (const x of [-7, 6]) for (const z of [-6, 5]) c.box(x * 0.03, 0, z * 0.03, x * 0.03 + 0.06, z < 0 ? 0.96 : 0.36, z * 0.03 + 0.06, G); c.box(-0.21, 0.36, -0.18, 0.24, 0.42, 0.21, G); c.box(-0.18, 0.42, -0.15, 0.21, 0.51, 0.18, mix("#6a2a8a", 0.06)); c.box(-0.15, 0.6, -0.18, 0.18, 0.9, -0.15, mix("#7a3a9a", 0.06)); c.box(-0.21, 0.9, -0.18, 0.24, 0.96, -0.12, G); const m = c.mesh(THREE); m.position.set(3.02, 0, 0.15); m.rotation.y = -0.55; scene.add(m); }
    const lamps = [[-1.95, 3.55, -2.2], [1.95, 3.55, -2.2]].map(([x, y, z]) => { const g = ringLamp(THREE, scene, x, y, z); g.position.set(x, y + 0.15, z + 0.45); return g; });
    scene.add(aside(F.mesh(THREE)), B.mesh(THREE, { cast: false }), D.mesh(THREE));
    scene.add(new THREE.HemisphereLight("#fff4e0", "#a87e5c", 0.7)); const fill = new THREE.PointLight("#fff0d8", 0.34, 14, 1.2); fill.position.set(0, 2.9, 5.0); const gold = new THREE.PointLight("#ffd890", 0.5, 6, 1.2); gold.position.set(0, 2.6, BZ + 0.6); scene.add(fill, gold); const key = sun(THREE, scene, "#fff0cc", 0.5, [-3.2, 9, 5.5], [0, 0, -1.2], 7);
    // soft light from the high windows
    const beams = []; for (const [x, z, r] of [[-3.0, -3.6, 0.6], [-3.0, -1.5, 0.6], [-3.0, 0.6, 0.6]]) { const g = new THREE.PlaneGeometry(0.85, 4.4), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { amt: { value: 0.16 } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float amt; varying vec2 u; void main(){ float e = smoothstep(0.0, 0.5, u.x) * smoothstep(1.0, 0.5, u.x), a = amt * e * u.y; gl_FragColor = vec4(vec3(1.0, 0.92, 0.72) * a, a); }" })); m.position.set(x + 0.55, 2.1, z); m.rotation.z = r; m.userData.ignoreBounds = true; m.renderOrder = 5; scene.add(m); beams.push(m); }
    const pen = new Vox(); for (let k = 0; k < 11; k++) { pen.set(0, k, 0, k < 2 ? "#3a2418" : "#c8a45c"); if (k > 5) pen.set(1, k, 0, "#f8f2e2"); } const held = { pen: heldVox(THREE, scene, pen, 0.02) }; held.pen.userData.grip = [0.27, 0.15, 0.05];
    // the emperor's thin gold belt and hem (constantine-free.js, as in lesson 4), put on him once
    let ink = 0, trim = null; const dress = (cast) => { const a = !trim && cast?.emperor; if (!a?.group || !PROPS["thumb-robe-gold"]) return; trim = PROPS["thumb-robe-gold"](THREE, { spec: { v: a.V || 0.15 } }).group; trim.children[0].position.set(0, 0, 0); a.group.add(trim); };
    return {
      held, marks: { l1: at(-2.1, -0.85, 0.5), l3: at(-1.75, -2.35, 0.3, UP), l4: at(-2.75, -2.35, 0.45, UP), r1: at(1.08, -0.85, -0.35), r2: at(2.12, -0.85, -0.5), r3: at(1.75, -2.35, -0.3, UP), r4: at(2.75, -2.35, -0.45, UP), l5: at(-1.32, -3.5, 0.25, UP * 2), l6: at(-2.14, -3.55, 0.3, UP * 2), l7: at(-2.96, -3.5, 0.4, UP * 2), l8: at(-1.72, -4.55, 0.25, UP * 3), l9: at(-2.68, -4.55, 0.3, UP * 3), r5: at(1.32, -3.5, -0.25, UP * 2), r6: at(2.14, -3.55, -0.3, UP * 2), r7: at(2.96, -3.5, -0.4, UP * 2), r8: at(1.72, -4.55, -0.25, UP * 3), r9: at(2.68, -4.55, -0.3, UP * 3), writer: at(-1.08, 0.42, 0.95), ath: at(-2.62, 0.5, 0.5), emperor: at(2.3, 0.65, -0.5) },
      solids: [[0, -2.05, 1.1, 0.8, 1.5], [DX, DZ, 1.2, 0.55, 0.5], [3.02, 0.15, 0.45, 0.4, 0.9]], solidNames: ["the throne of the Gospels", "the writing desk", "the small chair"],
      shots: { wide: { pos: [0, 2.5, 7.3], look: [0, 1.3, -1.2] }, card: { pos: [0, 2.7, 8.0], look: [0, 2.42, -1.2] }, write: { pos: [0.1, 1.95, 4.4], look: [0.05, 0.92, -0.6] } },
      parts: { "creed.ink": { fade: 5, set(k) { ink = k; } } },
      tick(t, idle, since, cast) { putBack(held); dress(cast); rows.forEach((m, r) => { const k = clamp(ink * ROWS - r); m.visible = k > 0.02; m.scale.x = Math.max(0.02, k); m.position.x = -12 * S * 0.98 * (1 - k); }); lamps.forEach((g, i) => { g.material.uniforms.amt.value = 0.48 + Math.sin(idle * 3 + i * 2) * 0.04; }); beams.forEach((m, i) => { m.material.uniforms.amt.value = 0.15 + Math.sin(idle * 0.5 + i) * 0.03; }); },
    };
  };

  // ───────── one candle lights another ─────────
  SETS["candle-to-candle"] = function (THREE, scene) {
    scene.background = new THREE.Color("#151a3c"); const V = 0.05, B = fineLayer(V), BZ = -1.55, HX = 3.4, H = 3.6, WX = [-2.05, 2.05], WR = 0.42, W0 = 1.2, W1 = 2.0, R = 1.05, SY = 1.75;
    const win = (x, y, g = 0) => WX.some((c) => (y < W1 ? Math.abs(x - c) < WR + g && y > W0 - g : Math.hypot(x - c, y - W1) < WR + g));
    for (let i = B.r(-HX); i < B.r(HX); i++) for (let j = 0; j < B.r(H); j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V, a = y < SY ? Math.abs(x) : Math.hypot(x, y - SY); if (win(x, y)) continue; const wr = win(x, y, 0.11), arch = a < R + 0.24 && a >= R;
      let c, depth = wr ? 3 : 1, back = 0; if (a < R) { back = 4; const r = Math.hypot(x, y - 1.85); c = (Math.abs(x) < 0.08 && y > 1.45 && y < 2.5) || (Math.abs(y - 2.12) < 0.08 && Math.abs(x) < 0.36) ? "#ffe08a" : r < 0.78 ? (hash(i, j, 3) > 0.96 ? "#ffe9a0" : pick(["#1f3f86", "#244896", "#1b3878"], i, j)) : r < 0.86 ? (mod(Math.round(Math.atan2(y - 1.85, x) * 9), 2) ? "#c8303a" : "#f4ead0") : y < 0.8 ? pick(["#6e2a40", "#662438", "#783048"], i >> 2, j >> 2) : pick(["#e8b848", "#deaa38", "#f2c85e", "#d49e30"], i, j); }
      else if (arch) { depth = 5; c = a < R + 0.05 || a > R + 0.18 ? "#e2b444" : Math.floor((y < SY ? y : Math.atan2(y - SY, x) * R) * 6) & 1 ? "#a83a34" : "#f4ead0"; } else if (wr) c = "#f0e2c4"; else if (y < 0.15) c = "#5a3a34"; else if (y < 1.0) { const p = mod(x + 0.45, 0.9); c = p < 0.08 || p > 0.82 || y < 0.24 || y > 0.92 ? pick(["#f2e6cc", "#eadcbe"], i >> 2, j >> 2) : pick([["#3f7a62", "#397058"], ["#6e2a40", "#662438"]][mod(Math.floor((x + 0.45) / 0.9), 2)], (i + j) >> 2, j >> 1); } else if (y < 1.1) c = "#e2b444"; else c = pick(["#d8a868", "#d09e5c", "#e0b276"], i >> 3, j >> 3);
      for (let q = 0; q < depth; q++) B.set(i, j, B.r(BZ) - q - back, c); }
    for (let i = B.r(-HX); i < B.r(HX); i++) for (let k = B.r(BZ - 0.3); k < B.r(3.6); k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, S = 0.96, cx = Math.floor(x / S + 0.5), cz = Math.floor(z / S + 0.5), u = x - cx * S, w = z - cz * S, d = Math.hypot(u, w), e = Math.max(Math.abs(u), Math.abs(w)); B.set(i, -1, k, e > 0.42 ? "#8a4a3c" : e > 0.38 ? "#e2c070" : d < 0.26 ? pick((cx + cz) & 1 ? ["#6e2a40", "#662438"] : ["#3f7a62", "#397058"], i >> 2, k >> 2) : pick(["#f2e6cc", "#eadcbe"], i >> 2, k >> 2)); }
    for (const s of [-1, 1]) for (let j = 0; j < 70; j++) for (let i = -5; i < 5; i++) for (let k = -5; k < 5; k++) { const d = Math.hypot(i + 0.5, k + 0.5), r = j < 4 ? 5 : j > 60 ? 3.6 + (j - 60) * 0.16 : 3.2; if (d < r) B.set(B.r(s * 3.05) + i, j, B.r(-0.95) + k, j < 4 ? "#f4ead8" : j > 60 ? "#ecc258" : pick(["#5a8a74", "#64967e", "#527e6a"], (i + j) >> 2, (j - k) >> 3)); }
    // a bench of marble under the arch, a dark blue cloth with gold hems over it (the two flames show against it) with the book of the Gospels, a jar of flowers, scrolls
    B.box(-0.9, 0, BZ + 0.02, 0.9, 0.5, BZ + 0.45, (x, y) => (y > 8 ? "#fbf6ea" : y < 1 ? "#e2b444" : y < 2 || y > 7 ? "#c89a34" : pick(["#2a2458", "#262050", "#2e2860"], x >> 1, y >> 1)));
    const sky = skyPlane(THREE, scene, ["#4a5aa0", "#2c3a80", "#1a2460", "#121a4a"], undefined, 0, 6, -4); sky.mesh.scale.x = 0.2; const st = new Vox(); for (let i = 0; i < 130; i++) st.set(Math.floor(Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1 * 280) - 140, Math.floor(Math.abs(Math.sin(i * 78.233 + 4) * 24634.6345) % 1 * 90), 0, i % 5 ? "#cfd8ff" : "#fff6d0"); const sm = st.mesh(THREE, 0.022, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); sm.position.set(0, 1.2, -3.8); scene.add(sm);
    for (const c of WX) { B.box(c - WR - 0.14, W0 - 0.1, BZ - 0.1, c + WR + 0.14, W0, BZ + 0.15, "#f4ead0"); B.box(c - 0.02, W0, BZ - 0.12, c + 0.03, W1 + WR, BZ - 0.07, "#8a5a32"); B.box(c - WR, W1 - 0.05, BZ - 0.12, c + WR, W1, BZ - 0.07, "#8a5a32"); }
    scene.add(B.mesh(THREE, { cast: false })); const book = PROPS["old-book-stand"]?.vox; if (book) put(THREE, scene, book(), 0.0155, 0, 0.5, BZ + 0.26, 0);
    const hemi = new THREE.HemisphereLight("#c8c0e8", "#6a4a3c", 0.52), key = sun(THREE, scene, "#ffe2b0", 0.3, [-1.5, 7, 5], [0, 0, -0.4], 5), l1 = new THREE.PointLight("#ffbe70", 0.7, 7, 1.2), l2 = new THREE.PointLight("#ffbe70", 0, 7, 1.2), fill = new THREE.PointLight("#ffe0b8", 0.3, 9, 1.2); l1.position.set(-0.15, 1.35, 0.75); l2.position.set(0.2, 1.4, 0.8); fill.position.set(0, 2.0, 3.6); scene.add(hemi, l1, l2, fill);
    const CR = 15, CW = 0.0135, c1 = candle(THREE, CR, CW), c2 = candle(THREE, CR, CW), fists = [["left", c1, 3.8], ["right", c2, -3.8]]; scene.add(c1.group, c2.group);
    // each candle stands in its fist: the hand voxel of whichever of his two frames is drawn now, so it bobs with him (cells: 3.8 to the side, 1.5 under the chin, so the whole flame stays under the chin line and a voxel and more from the face)
    const inFist = (cast) => { for (const [mark, c, x] of fists) { const who = cast && Object.values(cast).find((a) => a.marks?.[mark] && a.home === mark); let m = null; who?.group.traverse((o) => { if (o.visible && o.userData.split) m = o; }); if (!m) continue; const U = who.V || 0.15; who.group.updateMatrixWorld(true); m.localToWorld(c.group.position.set(x * U, (m.userData.split.neck - 1.5) * U, 0.5 * U)); } };
   
    let k = 0;
    return { marks: { left: at(-0.65, 0.1, 0.25), right: at(0.65, 0.1, -0.25) }, solids: [[0, BZ + 0.24, 1.8, 0.45, 0.6]], solidNames: ["the marble bench"],
      shots: { wide: { pos: [0, 1.35, 3.9], look: [0, 0.82, -0.4] }, near: { pos: [0, 1.12, 2.6], look: [0, 0.66, -0.4] } },
      parts: { "candle.second": { fade: 2.6, set(v) { k = v; } } },
      tick(t, idle, since, cast) { inFist(cast); const lean = Math.sin(clamp(k) * Math.PI), lit = clamp((k - 0.4) * 4); c1.lean(-lean * 0.62); c2.lean(lean * 0.68); c1.burn(1, idle, 1); c2.burn(lit, idle, 2); l1.intensity = 0.46 + Math.sin(idle * 7) * 0.03; l2.intensity = lit * (0.26 + Math.sin(idle * 6.1 + 1) * 0.03); hemi.intensity = 0.52 + lit * 0.12; } };
  };

  // ───────── the Creed today: a Latin parish and a Byzantine one, standing, seen from the front ─────────
  const at4 = (a, b, za, zb) => ({ a1: at(-a[1], za, Math.PI), a2: at(-a[0], za, Math.PI), a3: at(a[0], za, Math.PI), a4: at(a[1], za, Math.PI), b1: at(-b[1], zb, Math.PI), b2: at(-b[0], zb, Math.PI), b3: at(b[0], zb, Math.PI), b4: at(b[1], zb, Math.PI) });
  SETS["creed-west"] = function (THREE, scene, opts) {
    const base = SETS["communion-west"](THREE, scene, opts), soft = new THREE.PointLight("#ffe4bc", 0.55, 9, 1.1); soft.position.set(0, 2.3, -2.4); scene.add(soft, new THREE.HemisphereLight("#ffe6c0", "#b07a50", 0.1)); for (const x of [-2.4, 2.4]) { const l = new THREE.PointLight("#ffcf8c", 0.55, 5, 1.1); l.position.set(x, 2.3, 3.3); scene.add(l); }
    return { ...base, marks: { ...base.marks, ...at4([0.95, 2.1], [0.55, 1.7], 0.75, 1.85) }, shots: { ...base.shots, creed: { pos: [0, 2.1, -3.6], look: [0, 0.6, 1.2] }, card: { pos: [0, 2.3, -3.6], look: [0, 1.45, 1.2] } } };
  };
  // his church (east.js) seen from the icon screen toward the doors: painted walls, embroidered cloths over the two big icons, hanging lamps, candles, a carpet
  SETS["creed-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), V = 0.05, BZ = 5.7, W = fineLayer(V), D = fineLayer(0.025), RED = ["#a8303a", "#9c2a34", "#b43a42"], BLUE = ["#2a4f96", "#24468a", "#3058a2"], IVORY = ["#eccf96", "#e6c78a", "#f0d6a2"];
    // the painting: marble below, a gold band, vines on ivory, a band of blue with gold stars; above the doors a red arch with a gold vine
    const paint = (u, y, i, j) => { if (y < 0.12) return "#6a2a2e"; if (y < 0.85) { const p = mod(u, 0.8), e = p < 0.06 || p > 0.74 || y < 0.19 || y > 0.79; return e ? "#e8c464" : pick(mod(Math.floor(u / 0.8), 2) ? ["#7a2438", "#702034", "#84283c"] : ["#2f6a5a", "#2a6052", "#357464"], (i + j) >> 2, j >> 1); }
      if (y < 1.0) return y < 0.9 || y > 0.95 ? "#e2b444" : mod(i, 4) < 2 ? "#a8303a" : "#f8e6bc"; if (y > 2.85 && y < 3.2) { if (y < 2.9 || y > 3.15) return "#e2b444"; const q = Math.abs(mod(i, 12) - 6) + Math.abs(j - B0); return q < 2 ? "#ffe08a" : pick(BLUE, i >> 1, j >> 1); } if (y > 4.6) return (mod(i, 14) === 7 && mod(j, 10) === (mod(Math.floor(i / 14), 2) ? 2 : 7)) ? "#ffe08a" : pick(BLUE, i >> 1, j >> 1); if (y > 4.5) return "#e2b444";
      const g = mod(u, 0.9) - 0.45, yy = y - 1.0, st = Math.sin(yy * 5) * 0.13; if (Math.abs(g - st) < 0.03) return "#4f8a4a"; const k = mod(yy, 0.63) - 0.31, lx = Math.sin((yy - k) * 5) * 0.13; if (Math.hypot(g - lx - 0.16 * (Math.floor(yy / 0.63) & 1 ? 1 : -1), k) < 0.075) return Math.hypot(g - lx - 0.16 * (Math.floor(yy / 0.63) & 1 ? 1 : -1), k) < 0.03 ? "#e2b444" : pick(RED, i, j); return pick(IVORY, i >> 2, j >> 2); }, B0 = Math.round(3.02 / V);
    for (let i = -78; i < 78; i++) for (let j = 0; j < 122; j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V, a = Math.abs(x); if (a < 1.26 && y < 2.8) continue; const d = Math.max(a - 1.26, y - 2.8); W.set(i, j, 0, d < 0.32 && y < 3.12 ? (d < 0.05 || d > 0.27 ? "#e2b444" : mod(i + j, 7) < 2 ? "#ffe08a" : pick(RED, i >> 1, j >> 1)) : paint(x, y, i, j)); }
    const back = W.mesh(THREE, { cast: false }); back.scale.z = 0.24; back.position.z = BZ - 0.013; scene.add(back);
    // (the two side walls: one thin layer each)
    for (const s of [-1, 1]) { const L = fineLayer(V); for (let k = -30; k < 114; k++) for (let j = 0; j < 122; j++) L.set(0, j, k, paint((k + 0.5) * V, (j + 0.5) * V, k, j)); const m = L.mesh(THREE, { cast: false }); m.scale.x = 0.24; m.position.x = s > 0 ? 3.868 : -3.88; scene.add(m); }   // clear of the wall behind it: level with it, the whole wall flickered (his note, Dec 27)
    // embroidered cloths over the icons by the doors, white with red and black stitching
    const st = (a, b) => { const x = mod(a, 6), y = mod(b, 9), q = Math.abs(x - 2.5) + Math.abs(y - 4.5); return y === 0 ? "#a82030" : q < 2.2 ? "#c02a38" : q < 3 && y > 4 ? "#2a2a30" : "#fbf6ea"; };
    for (const cx of [-2.55, 2.55]) { for (let x = -22; x < 22; x++) { const top = Math.round(4 * Math.cos(x / 22 * 1.57)); for (let y = -5; y < 3; y++) D.set(D.r(cx) + x, D.r(2.42) + top + y, D.r(5.56), y === -4 || y === 1 ? "#a82030" : "#fbf6ea"); } for (const s of [-1, 1]) for (let a = 0; a < 7; a++) for (let y = 0; y < 48; y++) D.set(D.r(cx) + s * (19 + a) - (s < 0 ? 1 : 0), D.r(1.17) + y, D.r(5.56) + (a % 3 === 1 ? 0 : 1), y < 2 ? (a & 1 ? "#fbf6ea" : "#a82030") : y < 24 ? st(a, y) : "#fbf6ea"); }
    // the carpet down the middle, and a brass stand of candles before each of the two icons
    for (let x = -22; x < 22; x++) for (let z = -40; z < 224; z++) { const a = Math.min(x + 22, 21 - x); D.set(x, 0, z, a < 1 ? "#5a1a24" : a < 3 ? "#e2b444" : a < 7 ? (mod(z + a, 6) < 3 ? "#f4e4c0" : "#2a4f96") : Math.abs(x + 0.5) + Math.abs(mod(z, 24) - 12) < 9 ? (Math.abs(x + 0.5) + Math.abs(mod(z, 24) - 12) < 4 ? "#e2b444" : "#2a4f96") : pick(["#a02434", "#98202f", "#a82a3a"], x >> 1, z >> 1)); }
    const flames = [], fire = new THREE.MeshBasicMaterial({ color: "#ffb347" }), dot = (x, y, z, s = 1) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.035 * s, 0.075 * s, 0.035 * s), fire); f.position.set(x, y + 0.037 * s, z); scene.add(f); flames.push(f); };
    for (const cx of [-2.55, 2.55]) { const z = 5.12; for (let y = 0; y < 26; y++) { const h = y < 2 ? 6 : y > 23 ? 14 : 1; for (let x = -h; x <= h; x++) for (let q = -Math.min(h, 5); q <= Math.min(h, 5); q++) D.set(D.r(cx) + x, y, D.r(z) + q, pick(GOLD, x >> 1, y, q >> 1)); } for (let i = 0; i < 12; i++) { const x = -13 + (i % 6) * 5, q = i > 5 ? 3 : -3, h = 7 + Math.floor(hash(i, 3) * 4); D.box((D.r(cx) + x) * 0.025, 0.65, (D.r(z) + q) * 0.025, (D.r(cx) + x + 1) * 0.025, 0.65 + h * 0.025, (D.r(z) + q + 1) * 0.025, "#f6e4b0"); dot((D.r(cx) + x + 0.5) * 0.025, 0.65 + h * 0.025, (D.r(z) + q + 0.5) * 0.025, 0.8); } }
    // red and blue lamps on gold chains
    const lampAt = (x, y, z, c) => { D.box(x - 0.012, y + 0.2, z - 0.012, x + 0.012, 6.1, z + 0.012, (a, b) => (b & 1 ? "#e2b444" : "#b8862a")); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let q = 0; q < 7; q++) { const d = Math.hypot(a, b), R = [1.2, 2.4, 3.2, 3.6, 3.8, 4.1, 1.5][q]; if (d <= R) D.set(D.r(x) + a, D.r(y) + q, D.r(z) + b, q === 0 || q === 5 ? pick(GOLD, a, b) : pick(c, a, q, b)); } dot(x + 0.0125, y + 0.17, z + 0.0125, 1.1); const g = glowDisc(THREE, scene, "#ffc068", 0.5, 0.5); g.position.set(x, y + 0.2, z - 0.15); g.rotation.y = Math.PI; return g; };
    const RL = ["#c8303a", "#d83c44", "#b82832"], BL = ["#2f6ab4", "#3a78c4", "#285ea4"], glows = [[-1.62, 2.55, 4.7, RL], [1.62, 2.55, 4.7, RL], [-3.1, 2.65, 3.6, BL], [3.1, 2.65, 3.6, BL], [0, 3.0, 4.6, RL]].map((q) => lampAt(...q));
    scene.add(D.mesh(THREE, { cast: false }));
    scene.add(new THREE.HemisphereLight("#fff0d4", "#a87450", 0.24)); for (const [x, y, z, k, d] of [[0, 2.5, -1.6, 0.4, 9], [0, 3.0, 3.9, 0.75, 7], [-2.5, 1.7, 4.4, 0.4, 3.5], [2.5, 1.7, 4.4, 0.4, 3.5]]) { const l = new THREE.PointLight("#ffe2b4", k, d, 1.1); l.position.set(x, y, z); scene.add(l); }
    return { ...base, marks: { ...base.marks, ...at4([0.98, 2.1], [0.55, 1.6], 1.7, 2.8) }, shots: { ...base.shots, creed: { pos: [0, 2.15, -2.55], look: [0, 0.95, 2.0] } },
      tick(...q) { base.tick?.(...q); const idle = q[1]; flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 6 + i * 1.7) * 0.12; }); glows.forEach((g, i) => { g.material.uniforms.amt.value = 0.5 + Math.sin(idle * 3 + i) * 0.05; }); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
