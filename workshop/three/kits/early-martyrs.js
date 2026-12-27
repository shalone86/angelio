// "The Martyrs: Saint Perpetua" (The Early Church, lesson 3, Dec 2026). Loaded last: after how-we-live (its fine-block tools), jesus-prayer
// (the date palm), ways-to-pray (the two churches) and peter-paul (the amphora, the ship, the pine). Places and props only: the people are his.
//   SETS["carthage"]         Carthage in Africa, a terrace over the round harbor: a mosaic floor with fish, white houses with domes, palms, the
//                            round harbor with its island and ship sheds, the sea and the mountain with two peaks. Marks: mother, friend, t1, t2
//                            (townspeople), k1, k2 (children). Held: baby. Shots: wide, card.
//   SETS["perpetua-house"]   a painted room of a Roman house, open to a garden with a fountain; the little pitcher on a round table.
//                            Marks: perpetua, father, f1, f2 (friends), guard-1, guard-2. Shots: wide, card. Part pitcher.shine.
//   SETS["carthage-font"]    the courtyard of the house: a small stepped pool of mosaic between columns. Marks: b1, b2 (who baptize, on the edge), c1,
//                            c2 (who are baptized), w1, w2, w3 (behind). Held: jug1, jug2. Shots: wide, diary. Parts font.pour, font.diary.
//   SETS["carthage-prison"]  a dark vault of stone with one small window and straw. Marks: perpetua (sitting), stand, felicity, f1, d1-in, d1, d2-in,
//                            d2 (the deacons), gran-in, gran. Held: baby, bread, lamp. Shot: wide. Part prison.warm (the lamp comes).
//   SETS["ladder-dream"]     the dream: stars, and a golden ladder up to a garden on the clouds. Marks: perpetua, shepherd (up in the
//                            garden). Shots: wide, garden. Part ladder.shine.
//   SETS["dawn-court"]       a court with arches over the sea at sunrise. Marks: f1..f6, f6-out. Shots: card, wide. Part dawn.light.
//   SETS["martyrs-grave"]    an underground chapel with a painted arch over the grave, lit by clay lamps. Marks: p1..p5. Shot: wide.
//   SETS["two-holy-tables"]  ways-to-pray.js `east-west-prayer` with the icon screen opened to the Holy Table, and a golden relic box in each
//                            altar. Marks: priest-e, priest-w, e1, w1 (who pray), saint-1, saint-2 (up in the round of light). Shots: card, wide. Parts tables.relics, tables.saints.
//   PROPS["little-pitcher"], ["golden-ladder"], ["relic-box"], ["perpetua-diary"], ["round-harbor"], ["perpetua-baby"]: each with a .vox for his Drawings
//   checklist. PROPS["carthage-window"], ["ladder-sky"], ["round-halo"] are for the thumbnails.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters, animal } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, sun, asProp, hash, treeVox, cypressVox, heldVox, putBack, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  if (!fineLayer) return;
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const mod = (a, n) => ((a % n) + n) % n, clamp = (k) => Math.min(1, Math.max(0, k)), smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const toward = (x, z, tx, tz, k = 1) => Math.atan2(tx - x, tz - z) * k;
  const GOLD = ["#e2b444", "#d8a838", "#ecc258"], ROOF = ["#c0603c", "#b45634", "#cc6e48"], WHITE = ["#fbf6ea", "#f6efdf", "#fdfaf2", "#efe6d2"], CLAY = ["#c0703e", "#b46636", "#cc7c48"];
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const offGrid = (m) => { m.position.set(0.033, -0.055, -0.037); return m; };

  // ───────── light, sky and water ─────────
  /** The sky from the horizon up, `cols` low to high, not touched by fog. set(k) goes over to the colors of `cols2`. */
  const skyPlane = (THREE, scene, cols, cols2 = cols, y0 = -6, y1 = 17, z = -32, w = 110) => {      // (the camera sees 40 m far)
    const g = new THREE.PlaneGeometry(w, y1 - y0, 1, 40), P = g.attributes.position, C = new THREE.Color(), D = new THREE.Color(), c1 = [], c2 = [];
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
  /** Rays of light that fan down (or, with `up`, up) from a point: soft at the edges, fading away from it. */
  const rays = (THREE, scene, { x, y, z, len = 7, spread = 0.5, n = 7, color = "#fff0c0", up = false }) => {
    const all = [], mk = (w) => { const g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position; p.setXY(0, -0.12 * w, 0); p.setXY(1, 0.12 * w, 0); p.setXY(2, -w, -len); p.setXY(3, w, -len); return g; };
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(mk(0.32 + hash(i, 3) * 0.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, amt: { value: 0 } },
        vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float e = smoothstep(0.0, 0.5, u.x) * smoothstep(1.0, 0.5, u.x); float a = amt * e * (0.15 + 0.85 * u.y); gl_FragColor = vec4(c * a, a); }" }));
      m.position.set(x, y, z + i * 0.012); m.userData.ignoreBounds = true; m.renderOrder = 5; scene.add(m); all.push(m);
    }
    return { set(k, idle) { all.forEach((m, i) => { m.visible = k > 0.01; m.material.uniforms.amt.value = k * (0.34 + 0.12 * Math.sin(idle * 0.7 + i * 2.1)); m.rotation.z = (up ? Math.PI : 0) + (i / (n - 1) - 0.5) * 2 * spread + Math.sin(idle * 0.16 + i) * 0.03; }); } };
  };
  const cloudVox = (L, x, y, z, s, tones = ["#ffffff", "#f8fbff", "#fdf6ea"]) => { for (const [a, b, c, r] of [[0, 0, 0, 1], [0.95, -0.1, 0.05, 0.75], [-0.95, -0.12, 0, 0.7], [0.4, 0.32, -0.1, 0.72], [-0.42, 0.26, 0.05, 0.62], [1.6, -0.2, 0, 0.45], [-1.55, -0.2, 0.05, 0.45]]) L.ball(x + a * s, y + b * s, z + c * s, r * s, r * s * 0.55, r * s * 0.7, (i, j, k) => pick(tones, i >> 1, j >> 1, k >> 1)); };
  const clouds = (THREE, scene, list, color = "#ffffff", glow = "#aab4c0") => { const L = fineLayer(0.4); for (const [x, y, z, s] of list) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) L.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, color); const m = L.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color(glow), fog: false } }); scene.add(m); return m; };
  /** The sea (as in kits/peter-paul.js): one smooth surface with waves, the sky on it and glints of the sun. */
  const sea = (THREE, scene, { w = 70, d = 34, x = 0, y = 0, z = 0, deep = "#1f6f9c", light = "#4fb0c8", sky = "#cfe9f6", haze = "#dcecf4", near = 18, far = 48 } = {}) => {
    const U = { t: { value: 0 }, deep: { value: new THREE.Color(deep) }, light: { value: new THREE.Color(light) }, sky: { value: new THREE.Color(sky) }, haze: { value: new THREE.Color(haze) }, near: { value: near }, far: { value: far } };
    const g = new THREE.PlaneGeometry(w, d, 160, 100); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U,
      vertexShader: `uniform float t; varying vec3 vP, vN; varying float vH, vD;
        void add(vec2 dir, float k, float sp, float a, vec2 p, inout float h, inout vec2 s){ float f = dot(dir, p) * k + t * sp; h += sin(f) * a; s += dir * k * cos(f) * a; }
        void main(){ vec4 q = modelMatrix * vec4(position, 1.0); vec2 p = q.xz, s = vec2(0.0); float h = 0.0;
          add(vec2(0.96, 0.28), 0.85, 1.3, 0.50, p, h, s); add(vec2(-0.42, 0.91), 1.15, 1.0, 0.34, p, h, s); add(vec2(0.70, -0.71), 2.1, 1.7, 0.15, p, h, s);
          q.y += h * 0.03; vH = h; vN = normalize(vec3(-s.x * 0.035, 1.0, -s.y * 0.035)); vP = q.xyz; vec4 v = viewMatrix * q; vD = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform float t, near, far; uniform vec3 deep, light, sky, haze; varying vec3 vP, vN; varying float vH, vD;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }
        void main(){ vec2 p = vP.xz; float e = 0.06, fade = 1.0 / (1.0 + vD * 0.06); vec2 q1 = p * 2.3 + vec2(t * 0.4, t * 0.26), q2 = p * 5.1 - vec2(t * 0.5, -t * 0.36);
          #define N(o) (noise(q1 + (o) * 2.3) * 0.7 + noise(q2 + (o) * 5.1) * 0.3)
          float n0 = N(vec2(0.0)); vec2 g = vec2(N(vec2(e, 0.0)) - n0, N(vec2(0.0, e)) - n0) / e; vec3 nn = normalize(vN - vec3(g.x, 0.0, g.y) * 0.17 * fade), v = normalize(cameraPosition - vP), sun = normalize(vec3(0.05, 0.42, -0.9));
          vec3 c = mix(deep, light, clamp(0.42 + vH * 0.32 + (n0 - 0.5) * 0.5, 0.0, 1.0)); c = mix(c, sky, clamp(0.05 + 0.8 * pow(1.0 - max(dot(nn, v), 0.0), 3.0), 0.0, 0.7));
          c += vec3(1.0, 0.96, 0.85) * pow(max(dot(reflect(-sun, nn), v), 0.0), 90.0) * 0.7; gl_FragColor = vec4(mix(c, haze, smoothstep(near, far, vD) * 0.8), 1.0); }` }));
    m.position.set(x, y, z); m.frustumCulled = false; scene.add(m); return { tick(idle) { U.t.value = idle; }, U };
  };
  // a clay lamp with its own flame
  const lampBody = () => {
    const v = new Vox(), C = ["#b8643a", "#ac5a32", "#c47044"];
    for (let y = 0; y < 6; y++) { const r = [4, 6, 7, 7, 6, 4][y]; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.hypot(x, z) <= r + 0.3) v.set(x, y, z, y === 4 && Math.hypot(x, z) > 4 ? "#e0b068" : y === 5 && Math.hypot(x, z) < 1.6 ? "#3a2418" : pick(C, x >> 1, y, z >> 1)); }
    for (let k = 0; k < 6; k++) for (let y = 1; y < 5; y++) for (let z = -2; z <= 2; z++) if (Math.abs(z) < 3 - (k > 3 ? 1 : 0)) v.set(7 + k, y, z, k === 5 && y === 4 ? "#3a2418" : pick(C, k, y, z));
    for (let y = 1; y <= 5; y++) for (let k = 0; k < 4; k++) if (k === 3 || y === 1 || y === 5) v.box(-8 - k, y, -1, -8 - k, y, 0, C[1]);
    return v;
  };
  const flameVox = () => { const v = new Vox(); [[1.4, "#ff9a2a"], [2.2, "#ffb03a"], [2.4, "#ffc850"], [2, "#ffd86a"], [1.6, "#ffe48a"], [1, "#fff0b0"], [0.6, "#fff8dc"]].forEach(([r, c], y) => { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, c); }); return v; };
  const oilLamp = (THREE, parent, x, y, z, ry = 0, V = 0.014, light = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.add(lampBody().mesh(THREE, V)); const f = flameVox().mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); f.castShadow = false; f.position.set(11 * V, 5 * V, 0); g.add(f); parent.add(g);
    const p = new THREE.Vector3(11 * V, 8 * V, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry), h = glowDisc(THREE, parent, "#ffb45a", 0.42, 0.75); h.position.set(x + p.x, y + p.y, z + p.z + 0.05);
    let l = null; if (light) { l = new THREE.PointLight("#ffbe70", light, 6, 1.3); l.position.set(x + p.x, y + p.y + 0.35, z + p.z + 0.25); parent.add(l); }
    return (idle, on = 1) => { const k = Math.sin(idle * 7 + x * 9) * 0.05 + Math.sin(idle * 11.3 + x) * 0.04; f.scale.set(1 - k, 1 + k * 1.6, 1 - k); h.material.uniforms.amt.value = (0.75 + k) * on; if (l) l.intensity = light * (1 + k * 0.6) * on; };
  };

  // ───────── the things ─────────
  // the little pitcher: a round belly of red clay, a painted band with a wave, a pinched lip and one handle
  const pitcherVox = () => {
    const v = new Vox(), R = [5, 6, 7, 8, 9, 9, 10, 10, 10, 9, 9, 8, 7, 6, 5, 4, 4, 4, 4, 5, 6];
    R.forEach((r, y) => { for (let x = -r - 1; x <= r + 1; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z), lip = y > 18 && x < -r + 2 && Math.abs(z) < 3; if ((d <= r + 0.3 || (lip && x >= -r - 1)) && (d > r - 1.8 || y < 1)) { const a = Math.atan2(z, x) * 5; v.set(x, y, z, y === 5 || y === 10 ? "#f6e6c0" : y > 5 && y < 10 ? (Math.abs(y - 7.5 - Math.sin(a * 1.4) * 1.3) < 0.9 ? "#f6e6c0" : "#2f6a8a") : y === 20 ? "#e0a070" : pick(CLAY, x >> 1, y >> 1, z >> 1)); } } });
    for (const [x, y] of [[6, 18], [7, 19], [8, 19], [9, 18], [10, 17], [11, 16], [11, 15], [11, 14], [11, 13], [10, 12], [10, 11]]) v.box(x, y, -1, x + 1, y, 1, CLAY[1]);
    return v;
  };
  // the golden ladder of the dream: two rails with bands and round rungs, small stars at the sides
  const ladderVox = (rungs = 9) => { const v = new Vox(), H = rungs * 6 + 3; for (const s of [-1, 1]) for (let y = 0; y < H; y++) for (let a = 0; a < 2; a++) for (let z = 0; z < 2; z++) v.set(s < 0 ? -8 + a : 6 + a, y, z, mod(y, 6) === 3 ? "#fff0a8" : pick(GOLD, a, y >> 1, z)); for (let r = 0; r < rungs; r++) for (let x = -6; x <= 5; x++) for (const [y, z] of [[4, 0], [4, 1], [5, 0], [5, 1]]) v.set(x, r * 6 + y - 1, z, x % 5 === 0 ? "#c89428" : pick(["#f4d060", "#ecc450", "#fadc78"], x >> 1, r)); return v; };
  // a golden box for a relic: a little house with a cross, a round window of glass in front, feet and gems
  const relicVox = () => {
    const v = new Vox(); for (const x of [-9, 7]) for (const z of [-5, 3]) v.box(x, 0, z, x + 1, 1, z + 1, GOLD[1]);
    v.box(-10, 2, -6, 9, 12, 5, (x, y, z) => { const e = y === 2 || y === 12 || x === -10 || x === 9; return e ? "#fbe08a" : z === 5 && Math.hypot(x + 0.5, y - 7) < 3.4 ? (Math.hypot(x + 0.5, y - 7) > 2.5 ? "#8a6420" : "#d02c3a") : z === 5 && (x === -7 || x === 6) && (y === 5 || y === 9) ? "#3a7ac0" : pick(GOLD, x >> 1, y >> 1, z >> 1); });
    for (let k = 0; k < 6; k++) v.box(-10 + k, 13 + k, -6 + k, 9 - k, 13 + k, 5 - k, (x, y, z) => (mod(x + y, 3) === 0 ? "#c89428" : pick(GOLD, x, y, z)));
    v.box(-1, 19, -1, 0, 25, 0, "#fbe08a"); v.box(-3, 22, -1, 2, 23, 0, "#fbe08a"); return v;
  };
  // Perpetua's diary: a scroll lying half open, lines of brown ink, a reed pen and an ink pot beside it (y is up)
  const diaryVox = () => {
    const v = new Vox(), P = ["#f6eacc", "#f1e3bf", "#faf0d8"];
    for (let x = -20; x <= 20; x++) for (let z = -11; z <= 11; z++) { const line = Math.abs(z) < 10 && mod(z, 3) === 0 && Math.abs(x) < 17 && hash(Math.floor((x + z * 5) / 3), z) > 0.2; v.set(x, 0, z, line ? "#6a4628" : pick(P, x >> 2, z >> 2)); }
    for (const s of [-1, 1]) for (let z = -14; z <= 14; z++) for (let a = -3; a <= 3; a++) for (let b = 0; b <= 6; b++) { const d = Math.hypot(a, b - 3), rod = Math.abs(z) > 11; if (d < (rod ? 1.5 : 3.4)) v.set(s * 22 + a, b, z, rod ? "#8a5a30" : pick(P, a, b, z >> 3)); }
    for (let k = 0; k < 18; k++) v.set(-6 + k, 1, -7 + (k >> 1), k < 2 ? "#2a1c14" : k % 6 === 0 ? "#a8844a" : "#d8b06a");
    return v;
  };
  // the round harbor of Carthage, small: a ring of ship sheds with a red roof, the water, the island in the middle
  const harborVox = (R = 26) => {
    const v = new Vox(); for (let x = -R - 4; x <= R + 4; x++) for (let z = -R - 4; z <= R + 4; z++) { const d = Math.hypot(x, z), a = Math.floor(Math.atan2(z, x) * 14 + 100), gate = z > 0 && Math.abs(x) < 4 && d > 9;
      if (d <= R + 4) v.set(x, 0, z, d > R - 3 && !gate ? pick(["#e4d6b6", "#d8c9a6"], x >> 1, z >> 1) : d < 9 ? "#e0d2b0" : pick(["#2f86b0", "#3a94bc", "#4aa4c8"], x >> 1, z >> 1)); if (gate) continue;
      if (d > R - 1 && d <= R + 3) { if (a % 2 === 0 || d > R + 2) v.box(x, 1, z, x, 5, z, "#fbf6ea"); v.set(x, 6, z, pick(ROOF, a, 1)); if (d > R && d < R + 2) v.set(x, 7, z, pick(ROOF, a, 2)); }
      if (d > 5 && d <= 7.5) { if (a % 4 < 2) v.box(x, 1, z, x, 4, z, "#fbf6ea"); v.set(x, 5, z, pick(ROOF, a, 3)); } if (d <= 4) { v.box(x, 1, z, x, 10, z, (p, y) => (y === 6 || y === 10 ? "#e2b85a" : "#fbf6ea")); v.set(x, 11, z, pick(ROOF, x, z)); } if (d < 2) v.set(x, 12, z, ROOF[1]); }
    return v;
  };
  PROPS["little-pitcher"] = asProp(pitcherVox, 0.018); PROPS["golden-ladder"] = asProp(() => ladderVox(9), 0.04); PROPS["relic-box"] = asProp(relicVox, 0.02); PROPS["perpetua-diary"] = asProp(diaryVox, 0.014); PROPS["round-harbor"] = asProp(() => harborVox(26), 0.04);

  // for the lesson's picture: the sea of Carthage with its mountain through a blue and white arch, and the night sky with the ladder
  PROPS["carthage-window"] = function (THREE) {
    const group = new THREE.Group(), L = fineLayer(0.05), W = 1.9, S = 1.55, OUT = 2.25; for (let x = -45; x < 45; x++) for (let y = 0; y < 76; y++) { const X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05, d = Y < S ? Math.abs(X) : Math.hypot(X, Y - S), h = 2.05 + Math.max(0, 0.72 * Math.exp(-(((X - 0.55) / 0.34) ** 2)) + 0.6 * Math.exp(-(((X - 1.2) / 0.26) ** 2)) + 0.25 * Math.exp(-(((X + 1.3) / 0.6) ** 2))); if (d > OUT) continue; if (d > W) { for (let q = 0; q < 4; q++) L.set(x, y, q, d > OUT - 0.07 || d < W + 0.07 ? "#e2b444" : mod(Math.floor(Y < S ? Y * 5 : Math.atan2(Y - S, X) * 9), 2) ? "#fbf6ea" : "#2f7f9e"); continue; } L.set(x, y, 0, Y > h ? (Y > 3.1 ? "#6cc0ee" : Y > 2.75 ? "#8ed0f2" : Y > 2.4 ? "#b4e0f4" : "#e4f0e8") : Y > 2.05 ? pick(["#6e92bc", "#7a9cc4"], x >> 1, y >> 1) : Y > 1.2 ? (hash(x >> 2, y) > 0.9 ? "#c8f0f4" : pick(["#2a92b8", "#36a0c2", "#2488b0"], x >> 2, y)) : pick(["#f0dfb4", "#e8d4a4"], x >> 1, y >> 1)); }
    group.add(L.mesh(THREE)); return { group };
  };
  PROPS["ladder-sky"] = function (THREE) {
    const group = new THREE.Group(), L = fineLayer(0.05), W = 1.9, S = 1.55, OUT = 2.25; for (let x = -45; x < 45; x++) for (let y = 0; y < 76; y++) { const X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05, d = Y < S ? Math.abs(X) : Math.hypot(X, Y - S); if (d > OUT) continue; if (d > W) { for (let q = 0; q < 4; q++) L.set(x, y, q, d > OUT - 0.07 || d < W + 0.07 ? "#fbe08a" : "#d8a838"); continue; } const g = Math.hypot(X, (Y - 3.4) * 1.2); L.set(x, y, 0, hash(x, y, 5) > 0.985 ? "#fff6d8" : g < 0.4 ? "#fff4cc" : g < 0.75 ? "#ffe08a" : g < 1.05 ? "#b8a0b0" : Y > 2.6 ? "#22307c" : Y > 1.9 ? "#2c3c90" : Y > 1.2 ? "#4a4aa0" : "#6a5ab0"); }
    for (const s of [-1, 1]) cloudVox(L, s * 0.95, 3.0, 0.2, 0.36); group.add(L.mesh(THREE)); put(THREE, group, ladderVox(12), 0.045, 0, 0.1, 0.22, 0, { mat: { emissive: new THREE.Color("#5a4210") } }); return { group };
  };

  /** A round gold disc of small blocks with a bright rim, a saint's halo in the lesson's picture (`thumb-halo`, all light, looks like a square on this sky). `at`: its middle, `r`: its size. */
  PROPS["round-halo"] = function (THREE, { spec } = {}) { const group = new THREE.Group(), L = fineLayer(0.04), R = spec?.r ?? 1.0, n = Math.ceil(R / 0.04); for (let x = -n; x < n; x++) for (let y = -n; y < n; y++) { const d = Math.hypot(x + 0.5, y + 0.5) * 0.04; if (d < R) L.set(x, y + 400, 0, d > R - 0.09 ? "#e0a030" : d > R - 0.14 ? "#fff0b0" : pick(["#ffd75e", "#ffdc70", "#fcd052"], x >> 2, y >> 2)); } const m = L.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#3a2a08") } }); m.position.set(...(spec?.at ?? [0, 0, 0])); m.position.y -= 16; group.add(m); return { group }; };

  // ───────── shared pieces of the city ─────────
  const palmVox = (q) => PROPS["date-palm"].vox(q), amphora = () => PROPS.amphora.vox();
  /** A white house of Carthage: a flat roof with an edge (some have a small dome), blue shutters, a door. */
  const whiteHouse = (C, x, y, z, w, h, d, i) => {
    const wall = WHITE[mod(i, 4)]; C.box(x, y - 0.6, z - d, x + w, y + h, z, (a, b, c) => mix(wall, 0.025)(a >> 1, b >> 1, c >> 1));
    C.box(x - 0.1, y + h, z - d - 0.1, x + w + 0.1, y + h + 0.1, z + 0.1, "#e6d8ba"); for (let q = 0; q < w; q += 0.4) C.box(x + q, y + h + 0.1, z, x + q + 0.2, y + h + 0.2, z + 0.1, "#fbf6ea");
    if (i % 4 === 1) C.ball(x + w / 2, y + h + 0.1, z - d / 2, w * 0.36, w * 0.36, w * 0.36, (a, b) => (b & 1 ? "#4a9ab4" : "#5aaac2")); if (i % 5 === 3) C.box(x + w * 0.55, y + h, z - d * 0.8, x + w * 0.95, y + h + 0.6, z - d * 0.2, mix(WHITE[1], 0.02));
    for (let q = 0; q < Math.max(1, Math.floor(w / 0.7)); q++) { const c = x + 0.25 + q * 0.7; C.box(c, y + h - 0.6, z, c + 0.2, y + h - 0.2, z + 0.05, q % 2 ? "#2f7a9a" : "#4a5a68"); } if (i % 3 !== 2) { C.box(x + w / 2 - 0.1, y, z, x + w / 2 + 0.2, y + 0.5, z + 0.05, i % 2 ? "#2f7a9a" : "#8a5a34"); }
  };
  /** Small stones of a mosaic floor in one of its tones. */
  const TESS = ["#efe3c6", "#e8dabb", "#f4ead2", "#e2d3b0"], tess = (x, z) => pick(TESS, x, 3, z);
  /** A fish of colored stones, laid into a floor layer (`y`: the floor's layer). */
  const mosaicFish = (F, cx, cz, s, c, y = -1) => { for (let i = -15; i <= 13; i++) for (let j = -6; j <= 6; j++) { const u = i * s, body = (u / 11) ** 2 + (j / 5) ** 2 <= 1, tail = u < -8 && Math.abs(j) <= -u - 7 && u >= -14; if (body || tail) F.set(cx + i, y, cz + j, (body && (u / 11) ** 2 + (j / 5) ** 2 > 0.72) || (tail && Math.abs(j) >= -u - 8) ? "#2a4458" : u === 7 && j === -1 ? "#1a1a24" : u === 4 ? "#f4ead2" : pick(c, i >> 1, j)); } };
  /** The waving border the Romans loved, `t` along the edge and `e` how far in (0 to 7). */
  const waveBand = (t, e) => (e === 0 || e === 7 ? "#7a2c26" : e < 2 || e > 5 ? "#f4ead2" : (mod(t, 12) < 6 ? e < 2 + Math.floor(mod(t, 12) * 0.7) : e < 5 - Math.floor((mod(t, 12) - 6) * 0.7)) ? "#2f6a8a" : "#e8b04a");
  const column = (B, x, z, y0, y1, r = 0.17, tone = "#f4ecd8") => { const X = B.r(x), Z = B.r(z), Y0 = B.r(y0), Y1 = B.r(y1), R = r / B.V; for (let y = Y0; y < Y1; y++) { const b = y - Y0, t = Y1 - 1 - y, rr = b < 2 || t < 2 ? R + 2 : b < 4 || t < 5 ? R + 1 : R; for (let a = -8; a <= 8; a++) for (let c = -8; c <= 8; c++) { const d = b < 2 || t < 2 ? Math.max(Math.abs(a), Math.abs(c)) : Math.hypot(a, c); if (d <= rr) B.set(X + a, y, Z + c, t === 5 || b === 4 ? "#d8a840" : b < 4 || t < 5 ? "#e8dcc0" : mod(Math.round(Math.atan2(c, a) * 3), 2) ? tone : mix(tone, 0.05)(a, y >> 2, c)); } } };
  /** A row of round roof tiles, falling toward +z. */
  const tiles = (A, x0, x1, y, z, n) => { for (let k = 0; k < n; k++) A.box(x0, y - k * 0.08, z + k * 0.1, x1, y + 0.1 - k * 0.08, z + 0.12 + k * 0.1, (x, b) => (mod(x, 3) === 0 ? "#9c4a2c" : pick(ROOF, x, k >> 1))); };
  // the baby of Saint Perpetua: his swaddled baby with brown skin near hers and black hair. In the arms he lies on his back, his face up and a little toward us
  const brownBabyVox = () => { const v = PROPS["swaddled-baby"].vox(), to = { "#f2c9a4": "#9a6844", "#8a5a34": "#1a1210", "#efb096": "#b06a4a" }, out = new Vox(); for (const [x, y, z, c] of v.m.values()) out.set(x, y, z, to[c] || c); return out; };
  PROPS["perpetua-baby"] = asProp(brownBabyVox, 0.0235);
  const babyHeld = (THREE, scene) => { const g = heldVox(THREE, scene, { mesh: (T, size) => { const m = brownBabyVox().mesh(T, size, { mat: { emissive: new T.Color("#1c1a16") } }); m.rotation.set(-1.0, 0, -0.1); return m; } }, 0.019); const turn = new THREE.Group(); turn.add(g.children[0]); g.add(turn); g.userData.turnBaby = (k) => { turn.rotation.y = k * 1.1; turn.position.z = k * 0.2; }; g.userData.grip = [0, 0.004, 0.0]; g.userData.arc = [0.1, 0.12]; return g; };

  // ───────── Carthage: the terrace over the round harbor ─────────
  SETS.carthage = function (THREE, scene) {
    scene.background = new THREE.Color("#9ad4f2"); scene.fog = new THREE.Fog("#e2eff2", 22, 70); skyPlane(THREE, scene, ["#fbf0d6", "#dcf0f2", "#a4daf2", "#70bcec", "#4fa4e2"], undefined, -6, 16, -32.4, 120);
    const F = fineLayer(0.05), B = fineLayer(0.05), C = fineLayer(0.1), H = fineLayer(0.2), far = fineLayer(0.4), WY = -1.7, HX = 1.5, HZ = -14.6, HR = 5.7, water = sea(THREE, scene, { y: WY, z: -18.5, d: 28, w: 110, deep: "#1a78a4", light: "#48b4cc", near: 24, far: 52 });
    // ── the terrace: a mosaic of fish in a frame of waves, a low white wall with openings, pots of flowers
    const X0 = -64, X1 = 64, Z0 = -26, Z1 = 60;
    for (let x = -150; x < 150; x++) for (let z = -38; z < 92; z++) { const e = Math.min(x - X0, X1 - 1 - x, z - Z0, Z1 - 1 - z); F.set(x, -1, z, e < 0 ? (mod(x, 14) === 0 || mod(z + (mod(Math.floor(x / 14), 2) ? 7 : 0), 14) === 0 ? "#c8b48c" : pick(["#e4d4ae", "#dccaa2", "#eadcba"], Math.floor(x / 14), Math.floor((z + (mod(Math.floor(x / 14), 2) ? 7 : 0)) / 14))) : e < 8 ? waveBand(e === Math.min(x - X0, X1 - 1 - x) ? z : x, e) : mod(z + Math.round(Math.sin(x * 0.22) * 1.6), 9) === 0 && mod(x + z * 3, 34) < 17 ? "#8fbcc4" : tess(x, z)); }
    [[-36, -4, 1, ["#c8703a", "#d8824a"]], [38, -8, -1, ["#d8a840", "#c89834"]], [-10, 24, 1, ["#4a7aa0", "#5a8ab0"]], [26, 30, -1, ["#c8504a", "#d8645a"]], [-44, 34, -1, ["#5a9a7a", "#6aaa8a"]], [2, -8, 1, ["#7a5a9a", "#8a6aaa"]]].forEach(([x, z, s, c]) => mosaicFish(F, x, z, s, c));
    const RZ = -1.75; B.box(-7.4, 0, RZ - 0.2, 7.4, 0.08, RZ, "#e2d3b0"); for (let i = 0; i < 37; i++) { const x = -7.4 + i * 0.4; B.box(x, 0.08, RZ - 0.15, x + 0.2, 0.36, RZ - 0.05, (a, b) => (b > 5 ? "#efe6d2" : "#fbf6ea")); } B.box(-7.4, 0.36, RZ - 0.2, 7.4, 0.45, RZ, (x, y) => (y === 8 ? "#fdfaf2" : "#e8dcc0"));
    const pot = (x, z, k) => { B.ball(x, 0.16, z, 0.2, 0.17, 0.2, (a, b, c) => pick(CLAY, a >> 1, b, c >> 1)); B.box(x - 0.2, 0.27, z - 0.2, x + 0.2, 0.33, z + 0.2, "#d08a58"); for (let q = 0; q < 16; q++) { const a = q * 2.4, r = 0.05 + hash(q, k) * 0.2; B.ball(x + Math.cos(a) * r, 0.42 + hash(q, k, 2) * 0.2, z + Math.sin(a) * r, 0.08, 0.08, 0.08, q % 3 ? pick(LEAF, q, k) : BLOOM[(q + k) % 6]); } };
    pot(-3.35, -1.2, 1); pot(3.3, -1.2, 2); pot(-4.3, 0.2, 4);
    // the corner of a house on the left, with a blue door and a purple vine; a striped awning over jars on the right
    C.box(-7.4, 0, -1.7, -4.9, 3.6, -0.5, (x, y, z) => mix(y < 4 ? "#d89a5a" : "#fbf4e4", 0.025)(x >> 1, y >> 1, z >> 1)); C.box(-7.5, 3.6, -1.8, -4.8, 3.8, -0.4, "#e6d8ba"); B.box(-5.95, 0, -0.5, -5.25, 1.6, -0.44, (x, y) => (x < B.r(-5.95) + 1 || x > B.r(-5.25) - 2 || y > 30 ? "#e8b04a" : mod(x, 4) === 0 ? "#236a88" : mod(y, 10) === 4 && mod(x, 4) === 2 ? "#e2b444" : "#2f7f9e"));
    for (let i = 0; i < 90; i++) { const t = i / 90, x = -7.1 + t * 2.4, y = 2.15 + Math.sin(t * 7) * 0.3 + hash(i, 4) * 0.5 - t * t * 0.5; B.ball(x, y, -0.44 + hash(i, 6) * 0.12, 0.1, 0.1, 0.09, i % 5 < 3 ? pick(["#c84a9a", "#d85aaa", "#b83a8a"], i, 1) : pick(LEAF, i, 2)); }
    for (const x of [4.75, 6.9]) for (const z of [-1.4, 0.1]) B.box(x, 0, z, x + 0.1, 2.0, z + 0.1, mix("#8a5e38", 0.08)); for (let k = 0; k < 17; k++) B.box(4.6, 2.2 - k * 0.02, -1.5 + k * 0.1, 7.2, 2.25 - k * 0.02, -1.4 + k * 0.1, (x) => (mod(x, 8) < 4 ? "#d8883a" : "#f8ecd0"));
    B.box(4.85, 0.42, -1.2, 6.9, 0.5, -0.2, mix("#a8743e", 0.06)); for (const x of [4.95, 6.7]) for (const z of [-1.1, -0.35]) B.box(x, 0, z, x + 0.1, 0.42, z + 0.1, "#7a5030"); for (let q = 0; q < 24; q++) { const c = Math.floor(q / 8); B.ball(5.1 + c * 0.62 + (q % 4) * 0.13, 0.56 + (q % 8 > 3 ? 0.08 : 0), -0.65 + (q % 8 > 3 ? 0.06 : 0) - (q % 2) * 0.16, 0.075, 0.075, 0.075, [["#e88a2a", "#f09a3a"], ["#a82a3a", "#b83a48"], ["#8aa83a", "#9ab84a"]][c][q & 1]); }   // oranges, pomegranates, figs
    for (const [x, z, s] of [[4.45, 0.1, 0.03], [4.2, 0.45, 0.027]]) put(THREE, scene, amphora(), s, x, 0, z, x * 2);
    // ── the land below, round the harbor: gardens, streets, the white houses of the city
    const coast = (x) => -21.6 + Math.sin(x * 0.31) * 0.8 + Math.sin(x * 0.83 + 1) * 0.35 - Math.abs(x - HX) * 0.03;
    for (let i = -130; i < 130; i++) for (let k = -150; k < -9; k++) { const x = (i + 0.5) * 0.2, z = (k + 0.5) * 0.2, d = Math.hypot(x - HX, z - HZ), ch = Math.abs(x - HX) < 0.9 && z < HZ; if (z < coast(x) || d < HR || (ch && d >= HR)) continue; const quay = d < HR + 1.1 || (Math.abs(x - HX) < 1.4 && z < HZ), shore = z < coast(x) + 0.6; const y = H.r(WY) + 1; for (let q = 0; q < (quay || shore || z > -2.6 ? 3 : 1); q++) H.set(i, y - q, k, quay ? pick(["#eee2c6", "#e4d6b6", "#f4ead2"], i >> 1, k >> 1) : shore ? "#f0dfb4" : hash(i >> 3, 2, k >> 3) > 0.62 ? pick(["#9cba6a", "#8fae5e", "#a8c476"], i >> 1, k >> 1) : pick(["#e6d3a4", "#dfca98", "#ecdcb2"], i >> 2, k >> 2)); }
    // the ring of ship sheds: columns, dark places for the ships between them, a red roof all round; the island with its tower
    for (let a = 0; a < 720; a++) { const q = a / 720 * 6.2832, cx = Math.cos(q), cz = Math.sin(q); if (Math.abs(cx * HR) < 1.3 && cz < 0) continue; const bay = mod(a, 12); for (let r = 0; r < 7; r++) { const x = HX + cx * (HR + 0.25 + r * 0.1), z = HZ + cz * (HR + 0.25 + r * 0.1); if (r === 0 ? bay < 3 : r > 4) C.box(x, WY + 0.3, z, x + 0.05, WY + 1.15, z + 0.05, r === 0 ? "#fdfaf2" : r === 5 ? "#6a5a4c" : mod(a, 12) < 2 ? "#e8dcc0" : "#f8f1e0"); const ry = WY + 1.15 + (r < 4 ? r : 7 - r) * 0.09; C.box(x, ry, z, x + 0.05, ry + 0.1, z + 0.05, pick(ROOF, a >> 3, r)); } }
    H.ball(HX, WY + 0.05, HZ, 2.2, 0.22, 2.2, (x, y, z) => pick(["#eee2c6", "#e4d6b6"], x, z)); for (let a = 0; a < 300; a++) { const q = a / 300 * 6.2832; for (let r = 0; r < 6; r++) { const x = HX + Math.cos(q) * (1.3 + r * 0.08), z = HZ + Math.sin(q) * (1.3 + r * 0.08); if (r === 5 && mod(a, 15) < 5) C.box(x, WY + 0.2, z, x + 0.05, WY + 1.2, z + 0.05, "#fdfaf2"); const ry = WY + 1.2 + (r < 3 ? r : 5 - r) * 0.1; C.box(x, ry, z, x + 0.05, ry + 0.1, z + 0.05, pick(ROOF, a >> 3, r)); } }
    for (const [r, y0, y1] of [[0.85, 0.2, 1.8], [0.55, 1.8, 2.6]]) for (let x = -10; x < 10; x++) for (let z = -10; z < 10; z++) { const d = Math.hypot(x + 0.5, z + 0.5) * 0.1; if (d < r) C.box(HX + x * 0.1, WY + y0, HZ + z * 0.1, HX + x * 0.1 + 0.05, WY + y1, HZ + z * 0.1 + 0.05, (p, y) => (y === C.r(WY + y1) - 1 ? "#e2b85a" : mod(y, 7) === 3 && mod(Math.floor(Math.atan2(z, x) * 4), 2) ? "#6a7a88" : "#fbf6ea")); if (d < r + 0.1 && r < 0.6) C.box(HX + x * 0.1, WY + 2.6, HZ + z * 0.1, HX + x * 0.1 + 0.05, WY + 2.8 + (0.7 - d) * 0.6, HZ + z * 0.1 + 0.05, pick(ROOF, x, z)); }
    let n = 0; for (let row = 0; row < 9; row++) for (let q = 0; q < 22; q++) { const x = -20 + q * 1.85 + (row & 1) * 0.9 + hash(q, row) * 0.4, z = -6.6 - row * 1.95 - hash(q, row, 3) * 0.6, w = 0.9 + hash(q, row, 4) * 0.7; n++; if (Math.hypot(x + w / 2 - HX, z - 0.5 - HZ) < HR + 1.9 || z - 1.2 < coast(x) || hash(q, row, 9) > (row > 5 ? 0.5 : 0.84)) continue; whiteHouse(C, x, WY + 0.2, z, w, 0.7 + hash(q, row, 5) * 0.75, 1.0, n); }
    for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, x = HX + s * (6.8 + hash(i, 1) * 9), z = -6.2 - hash(i, 2) * 13; if (Math.hypot(x - HX, z - HZ) < HR + 1.6) continue; put(THREE, scene, i % 4 === 3 ? cypressVox(i, 40) : palmVox(i), i % 4 === 3 ? 0.05 : 0.05, x, WY + 0.163, z, i, { cast: false }); }
    // ships in the harbor and out at sea; across the bay the blue mountain with two peaks
    const ship = PROPS["roman-ship"].vox, fleet = [[HX - 3.7, HZ + 0.6, 0.03, 0.5], [HX + 3.6, HZ - 1.0, 0.03, 2.4], [HX + 2.6, HZ + 3.1, 0.028, -0.4], [-6.5, -26.5, 0.05, 0.1], [9.5, -28, 0.045, 3.0]].map(([x, z, s, ry]) => { const g = new THREE.Group(); put(THREE, g, ship(), s, 0, -4 * s, 0, 0, { cast: false }); g.position.set(x, WY, z); g.rotation.y = ry; scene.add(g); return g; });
    for (let i = -130; i < 130; i++) { const x = i * 0.4, h = 5.4 * Math.exp(-(((x + 13) / 4.4) ** 2)) + 4.6 * Math.exp(-(((x + 6.6) / 2.8) ** 2)) + 1.6 * Math.exp(-(((x + 17) / 12) ** 2)) + 2.4 * Math.exp(-(((x - 21) / 8) ** 2)) + Math.sin(x * 1.7) * 0.12; for (let y = 0; y * 0.4 < h + 0.3; y++) for (let q = 0; q < 2; q++) far.set(i, y + 1, -78 - q, mix(y * 0.4 > h * 0.6 ? "#6e92bc" : "#86a8c6", 0.05)(i >> 1, y >> 1, q)); }
    put(THREE, scene, palmVox(3), 0.085, 3.75, -0.02, -0.95, 0.6);
    clouds(THREE, scene, [[-14, 9.4, -30, 0.8], [4, 10.6, -30, 1.0], [15, 9.0, -29.5, 0.9]]);
    scene.add(F.mesh(THREE), aside(B.mesh(THREE)), C.mesh(THREE, { cast: true }), offGrid(H.mesh(THREE, { cast: false })), (() => { const m = far.mesh(THREE, { cast: false }); m.position.y = WY - 0.7; return m; })());
    scene.add(new THREE.HemisphereLight("#f8faf6", "#d0bc94", 0.76)); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#fff0cc", 0.58, [-3.0, 10, 5.5], [0, 0, -1.0], 9);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-8, 3.4, -6], to: [8, 4.1, -7], first: 2, every: 14 }]) : () => {}, m = (x, z, k = 0.5) => at(x, z, toward(x, z, 0, 3.4, k)), held = { baby: babyHeld(THREE, scene) };
    return {
      marks: { mother: m(-0.6, 0.55), friend: m(0.75, 0.5), t1: m(-2.0, -0.55), t2: m(2.1, -0.6), k1: m(-1.95, 1.05), k2: m(2.05, 1.0) }, held,
      solids: [[-3.35, -1.2, 0.5, 0.5, 0.6], [3.3, -1.2, 0.5, 0.5, 0.6], [3.75, -0.95, 0.4, 0.4, 3], [4.3, 0.3, 0.6, 0.7, 0.8]], solidNames: ["the pot", "the pot on the right", "the palm", "the jars"],
      shots: { wide: { pos: [0, 2.75, 6.6], look: [0.05, 0.8, -1.2] }, card: { pos: [0, 2.8, 6.9], look: [0.05, 0.92, -1.2] } },
      tick(t, idle) { water.tick(idle); birds(idle); fleet.forEach((g, i) => { g.position.y = WY + Math.sin(idle * 0.9 + i * 2) * 0.02; g.rotation.z = Math.sin(idle * 0.7 + i) * 0.02; }); putBack(held); },
    };
  };

  // ───────── the house under guard: a painted room, and the little pitcher ─────────
  SETS["perpetua-house"] = function (THREE, scene, opts = {}) {   // `table: [x, z]`: the round table with the pitcher stands there (else in the middle, at the front)
    scene.background = new THREE.Color("#9ad4f2"); scene.fog = new THREE.Fog("#dcecee", 20, 50); skyPlane(THREE, scene, ["#e8f2ea", "#bce2f2", "#86c8ee", "#64b4e8"], undefined, -3, 11, -22);
    const V = 0.05, B = fineLayer(V), F = fineLayer(V), G = fineLayer(0.1), P = fineLayer(0.03), WZ = -2.2, W = 4.1, H = 3.25, OX = 1.85, OH = 2.55;
    const RED = ["#a83a2e", "#a03428", "#b04234"], OC = ["#e0ac50", "#d8a246", "#e6b45c"], BLK = ["#2e3a40", "#364248"];
    // the walls: a dark foot, panels of red and ochre with fine white lines, a painted frieze of leaves on top
    const paint = (u, y) => { const p = mod(u, 44), inP = p > 4 && p < 40 && y > 15 && y < 50, line = inP && (p === 6 || p === 38 || y === 17 || y === 48); if (y < 11) return pick(BLK, u >> 3, y >> 2); if (y < 13) return "#f0e4cc"; if (y > 53) { const q = mod(u, 10); return y === 54 || y === 64 ? "#f0e4cc" : Math.abs(y - 59 - Math.sin(u * 0.32) * 2.2) < 0.8 ? "#4a7a44" : (q === 3 || q === 4) && Math.abs(y - 59) < 4 && Math.abs(y - 59) > 1 ? "#6a9a54" : q === 8 && Math.abs(y - 59) < 1.5 ? "#c8443a" : "#f6e6bc"; } return line ? "#f8ecd4" : inP ? pick(mod(Math.floor(u / 44), 2) ? RED : OC, u >> 3, y >> 3) : pick(mod(Math.floor(u / 44), 2) ? OC : RED, u >> 3, y >> 3, 2); };
    for (let x = -82; x < 82; x++) for (let y = 0; y < 65; y++) { const X = (x + 0.5) * V, Y = (y + 0.5) * V; if (Math.abs(X) < OX && Y < OH) continue; const rim = Math.abs(X) < OX + 0.14 && Y < OH + 0.14; for (let q = 0; q < (rim ? 5 : 4); q++) B.set(x, y, B.r(WZ) - (rim ? 4 : 4) + q, rim ? "#f4ead2" : paint(x < 0 ? x + 82 : 81 - x, y)); }   // the right wall is the left one in a mirror, so a picture is in the middle of its panel on both sides
    for (const s of [-1, 1]) for (let z = B.r(WZ); z < 60; z++) for (let y = 0; y < 65; y++) B.set(s > 0 ? 82 : -83, y, z, paint(z + 90, y));
    // small painted pictures: a bird with a branch at the left, a bowl of fruit at the right
    const pic = (cx, cy, rows, pal) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (pal[c]) B.set(cx + i - (r.length >> 1), cy - j, B.r(WZ), pal[c]); }));
    pic(-60, 38, ["....ww......", "...wwww.....", "..owwww..g..", "...wwwwwg.g.", "...wwwwwwww.", "....wwwwwww.", ".....wwwww..", "......bb....", ".....bb....."], { w: "#fbf4e4", o: "#e8903a", g: "#6a9a4a", b: "#c87a3a" });
    pic(60, 38, ["....g.......", "...rr.oo....", "..rrrrooo.g.", "..rrrroooyy.", "bbbbbbbbbbbb", ".bbbbbbbbbb.", "..bbbbbbbb..", "....bbbb....", "...bbbbbb..."], { r: "#d8443a", o: "#f0a040", y: "#f0d060", g: "#6a9a4a", b: "#8ac0d0" });
    for (const s of [-1, 1]) column(B, s * 0.92, WZ - 0.1, 0, OH, 0.14);                       // two columns in the wide opening to the garden
    B.box(-W, H, WZ - 0.2, W, H + 0.05, 3.0, "#8a5e3a"); for (let i = 0; i < 9; i++) B.box(-3.9 + i * 0.95, H - 0.2, WZ, -3.7 + i * 0.95, H, 3.0, mix("#7a4e2e", 0.07));
    // the floor: a frame of waves round squares and circles of small stones, a round of the sea in the middle
    for (let x = -82; x < 82; x++) for (let z = B.r(WZ) - 4; z < 72; z++) { const bx = 62 - Math.abs(x + 0.5), bz = 32 - Math.abs(z - 8.5), e = Math.floor(Math.min(bx, bz)), d = Math.hypot(x + 0.5, z - 8.5); let c = tess(x, z); if (e >= 0 && e < 8) c = waveBand(bx < bz ? z : x, e); else if (e >= 8) { if (d < 22) c = d > 20 ? "#7a2c26" : d > 18 ? "#e8b04a" : pick(["#8fc0c4", "#a0ccce", "#84b6bc"], x, z); else { const a = mod(x + z, 14), b = mod(x - z, 14); c = a === 0 || b === 0 ? "#8a5a40" : (a > 5 && a < 9 && b > 5 && b < 9) ? "#c8503a" : tess(x, z); } } F.set(x, -1, z, c); }
    mosaicFish(F, -3, 4, 1, ["#c8703a", "#d8824a"]); mosaicFish(F, 4, 15, -1, ["#4a7aa0", "#5a8ab0"]);
    // ── the garden behind: a fountain, beds of flowers, a covered walk with a red roof, cypresses
    for (let x = -60; x < 60; x++) for (let z = -110; z < -24; z++) { const p = Math.abs(x) < 9 || Math.abs(z + 52) < 7; G.set(x, -1, z, p ? pick(["#e8dab6", "#dfcfa8", "#efe3c4"], x >> 2, z >> 2) : pick(["#84b45c", "#78a850", "#90be68"], x, z)); }
    G.ball(0, 0.0, -5.2, 0.85, 0.4, 0.85, "#e8dcc0"); G.cut(-0.7, 0.2, -5.9, 0.7, 0.6, -4.5, (x, y, z) => Math.hypot(x, z + 5.2) < 0.66); for (let x = -7; x < 7; x++) for (let z = -59; z < -45; z++) if (Math.hypot(x + 0.5, z + 52) < 6.6) G.set(x, 2, z, pick(["#5ab0d0", "#74c0dc"], x >> 1, z >> 1)); G.box(-0.1, 0.2, -5.3, 0.1, 1.0, -5.1, "#f4ead2"); G.ball(0, 1.0, -5.2, 0.35, 0.12, 0.35, "#f4ead2");
    for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, x = s * (1.2 + hash(i, 1) * 3.2), z = -3.4 - hash(i, 2) * 4.4; if (Math.abs(z + 5.2) < 0.8) continue; const h = 0.2 + hash(i, 3) * 0.25; B.box(x, 0, z, x + 0.05, h, z + 0.05, "#5a8a42"); B.ball(x, h, z, 0.1, 0.09, 0.1, BLOOM[i % 6]); }
    for (let i = 0; i < 9; i++) column(G, -4.8 + i * 1.2, -8.6, 0, 2.3, 0.16); G.box(-6, 2.3, -9.0, 6, 2.6, -8.4, (x, y) => (y === 24 && mod(x, 4) < 2 ? "#b8443a" : "#f4ead2")); tiles(G, -6, 6, 3.2, -9.2, 10); G.box(-6, 0, -10.4, 6, 3.2, -10.2, (x, y, z) => (y < 9 ? "#a84a34" : mix("#f0d8a4", 0.03)(x >> 1, y >> 1, z)));
    for (const [x, z, q] of [[-2.9, -7.4, 1], [3.0, -7.3, 2]]) put(THREE, scene, cypressVox(q, 46), 0.055, x, 0, z, q, { cast: false }); put(THREE, scene, palmVox(2), 0.07, -4.5, 0, -11.6, 1, { cast: false }); put(THREE, scene, palmVox(5), 0.075, 2.2, 0, -12, 2, { cast: false });
    // ── the furniture: a couch with cushions, a chest, a tall lamp stand, a big jar; the round table with the pitcher
    B.box(-4.05, 0.3, -0.9, -3.3, 0.4, 1.3, mix("#8a5a34", 0.06)); for (const z of [-0.85, 1.2]) for (const x of [-4.0, -3.4]) B.box(x, 0, z, x + 0.1, 0.3, z + 0.1, "#d8a840"); B.box(-4.05, 0.4, -0.85, -3.32, 0.52, 1.25, (x, y, z) => (mod(z, 12) < 2 ? "#f0e0b8" : pick(["#2f6a7a", "#2a6070"], x >> 1, z >> 1))); B.box(-4.05, 0.52, -0.85, -3.45, 0.78, -0.55, "#d8603a"); B.box(-4.05, 0.4, -0.95, -3.35, 0.95, -0.85, mix("#8a5a34", 0.06));
    B.box(3.35, 0, 0.1, 4.05, 0.5, 1.1, (x, y, z) => (y === 9 || mod(z, 9) === 0 ? "#5a3820" : pick(["#8a5a34", "#94643c"], y >> 1, z >> 2))); B.box(3.31, 0.26, 0.55, 3.35, 0.36, 0.66, "#e2b444"); put(THREE, scene, amphora(), 0.036, 3.72, 0, -0.55, 0.4);
    B.box(3.7, 0.5, 0.35, 3.74, 0.52, 0.4, "#a8743e");
    const [TX, TZ] = opts.table || [0, 0.75], TT = 0.52; for (let x = P.r(TX - 0.36); x < P.r(TX + 0.36); x++) for (let z = P.r(TZ - 0.36); z < P.r(TZ + 0.36); z++) { const d = Math.hypot((x + 0.5) * 0.03 - TX, (z + 0.5) * 0.03 - TZ); if (d < 0.35) for (let q = 1; q < 3; q++) P.set(x, P.r(TT) - q, z, d > 0.31 ? "#d8a840" : d > 0.2 && d < 0.23 ? "#d8a840" : pick(["#8a4e2a", "#7e4624", "#965832"], x >> 2, z >> 1)); }
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.52; for (let y = 0; y < 15; y++) { const r = 0.12 + Math.abs(y - 8) * 0.012; P.box(TX + Math.cos(a) * r - 0.03, y * 0.03, TZ + Math.sin(a) * r - 0.03, TX + Math.cos(a) * r + 0.03, y * 0.03 + 0.03, TZ + Math.sin(a) * r + 0.03, y === 0 || y === 13 ? "#e2b444" : "#b8863a"); } }
    const jug = put(THREE, scene, pitcherVox(), 0.0165, TX, TT, TZ, 0.5), shine = glowDisc(THREE, scene, "#ffd880", 0.62, 0); shine.position.set(TX, TT + 0.2, TZ - 0.24);
    scene.add(aside(B.mesh(THREE)), F.mesh(THREE), P.mesh(THREE), G.mesh(THREE, { cast: false }));
    scene.add(new THREE.HemisphereLight("#fff6e8", "#b89070", 0.74)); const fill = new THREE.PointLight("#ffe8c8", 0.5, 12, 1.2); fill.position.set(0, 2.5, 4.2); scene.add(fill); sun(THREE, scene, "#fff0d0", 0.44, [-2.4, 9, 5], [0, 0, 0], 6); let k = 0;
    return {
      marks: { perpetua: at(-0.98, 0.72, 0.85), father: at(0.98, 0.72, -0.85), f1: at(-2.1, -0.25, 0.6), f2: at(2.1, -0.25, -0.6), "guard-1": at(-3.25, -1.4, 0.35), "guard-2": at(3.25, -1.4, -0.35) },
      solids: [[TX, TZ, 0.72, 0.72, 0.9], [-3.68, 0.2, 0.8, 2.2, 0.9], [3.7, 0.6, 0.75, 1, 0.5], [3.72, -0.55, 0.5, 0.5, 0.9]], solidNames: ["the table with the pitcher", "the couch", "the chest", "the jar"],
      shots: { wide: { pos: [0, 1.75, 5.7], look: [0, 1.02, -0.4] }, card: { pos: [0, 1.75, 6.0], look: [0, 1.38, -0.4] } },
      parts: { "pitcher.shine": { fade: 0.9, set(v) { k = smooth(v); } } },
      tick(t, idle) { shine.material.uniforms.amt.value = k * (0.75 + Math.sin(idle * 2) * 0.08); jug.scale.setScalar(1 + k * 0.1); },
    };
  };

  // ───────── the baptism: a small pool in the courtyard ─────────
  SETS["carthage-font"] = function (THREE, scene) {
    scene.background = new THREE.Color("#98d2f2"); scene.fog = new THREE.Fog("#e0eeee", 22, 56); skyPlane(THREE, scene, ["#fbeed0", "#d8ecee", "#a0d6f0", "#70bcea", "#54a8e4"], undefined, -4, 15, -28);
    const B = fineLayer(0.05), A = fineLayer(0.1), C = fineLayer(0.1), X = 2.6, ZB = -1.05, ZF = 1.35, WL = -0.36, FL = -0.6, BZ = -3.9;
    // the pool: blue stones with fish at the bottom, steps down on every side, a frame of waves around it
    for (let x = B.r(-X); x < B.r(X); x++) for (let z = B.r(ZB); z < B.r(ZF); z++) B.set(x, B.r(FL) - 1, z, mod(x + z, 10) === 0 || mod(x - z, 10) === 0 ? "#e8dcb8" : pick(["#5fb0b8", "#6cbac0", "#54a4ae"], x >> 1, z >> 1));
    const inPool = (x, z) => x > -X && x < X && z > ZB && z < ZF;
    for (let i = -150; i < 150; i++) for (let j = -96; j < 120; j++) { const x = (i + 0.5) * 0.05, z = (j + 0.5) * 0.05; if (inPool(x, z)) continue; const e = Math.floor(Math.max(Math.abs(x) - X, ZB - z, z - ZF) / 0.05 + 0.001), side = Math.abs(x) - X > Math.max(ZB - z, z - ZF); B.set(i, -1, j, e < 8 ? waveBand(side ? j : i, e) : mod(i + 7, 28) < 1 || mod(j + 4, 28) < 1 ? "#c8b088" : pick(["#eadcba", "#e2d2ac", "#f0e4c8"], Math.floor((i + 7) / 28), Math.floor((j + 4) / 28))); }
    for (let y = B.r(FL); y < -1; y++) { for (let x = B.r(-X) - 1; x <= B.r(X); x++) for (const z of [B.r(ZB) - 1, B.r(ZF)]) B.set(x, y, z, y > -4 ? "#f4ead2" : mod(x + y, 6) < 3 ? "#3f8ea0" : "#e8dcb8"); for (let z = B.r(ZB) - 1; z <= B.r(ZF); z++) for (const x of [B.r(-X) - 1, B.r(X)]) B.set(x, y, z, y > -4 ? "#f4ead2" : mod(z + y, 6) < 3 ? "#3f8ea0" : "#e8dcb8"); }
    // the covered walk round the court: white columns, a painted beam, a red roof, painted walls with doors
    const cols = [-4.9, -3.0, -1.1, 1.1, 3.0, 4.9]; for (const x of cols) column(B, x, BZ + 1.05, 0, 2.35, 0.15); A.box(-7.4, 2.35, BZ + 0.85, 7.4, 2.65, BZ + 1.25, (x, y) => (y === 24 ? (mod(x, 6) < 3 ? "#b8443a" : "#2f6a8a") : "#f6eed8")); tiles(A, -7.4, 7.4, 3.45, BZ + 0.45, 11);
    A.box(-7.4, 0, BZ - 0.6, 7.4, 3.5, BZ - 0.4, (x, y) => { const p = mod(x + 74, 19); return y < 6 ? "#7a2c26" : y === 6 ? "#f0e4cc" : p < 2 || y > 22 ? "#e6b45c" : p === 2 || p === 18 || y === 22 || y === 8 ? "#f8ecd4" : mix("#c8604a", 0.03)(x >> 1, y >> 1, 0); });
    for (const x of [-3.95, 3.95]) { A.box(x - 0.45, 0, BZ - 0.4, x + 0.45, 1.9, BZ - 0.3, (a, y) => (a === A.r(x - 0.45) || a === A.r(x + 0.45) - 1 || y === 18 ? "#f4ead2" : mod(a, 3) === 0 ? "#6a4426" : "#8a5a34")); }
    for (const s of [-1, 1]) { for (const z of [-1.3, 0.8]) column(B, s * 4.35, z, 0, 2.35, 0.15); A.box(s > 0 ? 4.15 : -4.55, 2.35, BZ + 1.25, s > 0 ? 4.55 : -4.15, 2.65, 2.4, "#f6eed8"); for (let k = 0; k < 11; k++) A.box(s > 0 ? 4.0 + k * 0.1 : -4.1 - k * 0.1, 2.68 + k * 0.08, BZ + 1.4, s > 0 ? 4.12 + k * 0.1 : -3.98 - k * 0.1, 2.78 + k * 0.08, 2.4, (x, y, z) => (mod(z, 3) === 0 ? "#9c4a2c" : pick(ROOF, z, k >> 1))); A.box(s > 0 ? 5.7 : -5.8, 0, BZ, s > 0 ? 5.8 : -5.7, 3.4, 2.4, (x, y, z) => (y < 6 ? "#7a2c26" : mix("#e6b45c", 0.03)(x, y >> 1, z >> 1))); }
    // white houses and palms over the roof
    [[-6.8, -9.2, 2.4, 3.2], [-3.6, -10.4, 2.0, 4.0], [0.8, -9.8, 2.6, 3.4], [4.4, -10.6, 2.2, 4.3], [7.4, -9.4, 2.4, 3.3]].forEach(([x, z, w, h], i) => whiteHouse(C, x, 1.4, z, w, h - 0.6, 1.6, i + 1)); for (const [x, z, q] of [[-5.0, -8.2, 1], [3.2, -8.6, 4], [0.0, -8.0, 6]]) put(THREE, scene, palmVox(q), 0.085, x, 0, z, q, { cast: false });
    // pots with small orange trees; a stone bench at the right with white cloths, and the diary
    for (const s of [-1, 1]) { const x = s * 3.35, z = -1.75; B.ball(x, 0.18, z, 0.24, 0.2, 0.24, (a, b, c) => pick(CLAY, a >> 1, b, c >> 1)); put(THREE, scene, treeVox(s + 3, "#f0902a"), 0.036, x, 0.26, z, s); }
    const DX = 3.32, DZ = 1.3; B.box(DX - 0.62, 0, DZ - 0.3, DX + 0.62, 0.36, DZ + 0.3, (x, y, z) => (y === 6 ? "#fbf6ea" : (Math.abs(x - B.r(DX)) > 7) ? pick(["#e8dcc0", "#f0e6cf"], x >> 1, y >> 1) : "#c8b48c")); const page = put(THREE, scene, diaryVox(), 0.0195, DX - 0.02, 0.353, DZ, 0.12); page.receiveShadow = false; const dg = glowDisc(THREE, scene, "#ffe09a", 0.75, 0); dg.position.set(DX, 0.5, DZ - 0.32);
    for (let k = 0; k < 3; k++) B.box(-3.7, k * 0.1, 1.05, -3.0, k * 0.1 + 0.1, 1.55, k % 2 ? "#ffffff" : "#ece6d6");
    for (const c of [-1.0, 1.1]) B.box(c - 0.5, 0, -1.65, c + 0.5, 0.2, -1.05, (x, y, z) => (y === 3 ? "#fbf6ea" : mod(x, 5) === 0 ? "#d8a840" : "#f0e6cf"));   // a marble step for each of the two who baptize
    // the water
    const RING = [[-1.0, -0.52], [1.1, -0.52]], water = new THREE.Mesh(new THREE.PlaneGeometry(2 * X - 0.02, ZF - ZB - 0.02), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, who: { value: RING.map(([a, b]) => new THREE.Vector2(a, b)) } },
      vertexShader: "varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position,1.0); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform float t; uniform vec2 who[2]; varying vec2 p;
        void main(){ vec2 q = (floor(p / 0.05) + 0.5) * 0.05; float w = sin(q.x * 5.0 + t * 0.9 + sin(q.y * 4.0 - t * 0.7)) + sin(q.y * 7.0 - t * 1.1 + sin(q.x * 3.0 + t * 0.5) * 1.6);
          float r = 0.0; for (int i = 0; i < 2; i++) { float d = length((q - who[i]) * vec2(1.0, 1.15)); r += smoothstep(0.35, 0.9, sin(d * 17.0 - t * 2.6)) * smoothstep(0.85, 0.36, d) * step(0.3, d); }
          vec3 c = mix(vec3(0.16, 0.54, 0.68), vec3(0.34, 0.74, 0.82), smoothstep(-1.6, 1.6, w)); c = mix(c, vec3(0.88, 0.98, 1.0), clamp(step(1.62, w) * 0.65 + r * 0.55, 0.0, 0.85)); gl_FragColor = vec4(c, 0.7); }` }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, WL, (ZB + ZF) / 2); water.renderOrder = 2; scene.add(water);
    const dropG = new THREE.BoxGeometry(0.035, 0.05, 0.035), dropM = new THREE.MeshBasicMaterial({ color: "#d8f4ff", transparent: true, opacity: 0.9 }), N = 34, drops = [0, 1].map((i) => { const m = new THREE.InstancedMesh(dropG, dropM, N); m.userData.ignoreBounds = true; m.frustumCulled = false; m.userData.at = RING[i]; scene.add(m); return m; }), M4 = new THREE.Matrix4(); let pour = 0, dk = 0;
    clouds(THREE, scene, [[-12, 9.6, -26, 0.8], [3, 10.6, -26, 0.9], [13, 9.4, -26, 0.8]]);
    scene.add(aside(B.mesh(THREE)), A.mesh(THREE), C.mesh(THREE, { cast: false })); scene.add(new THREE.HemisphereLight("#f4f8fa", "#c0b494", 0.78)); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.4, 4.8); scene.add(fill); sun(THREE, scene, "#fff0cc", 0.54, [3.0, 10, 5.5], [0, 0, -0.6], 7);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [7, 4.4, -5.5], to: [-7, 5.0, -6], first: 2, every: 14 }]) : () => {};
    const held = { jug1: heldVox(THREE, scene, pitcherVox(), 0.0125), jug2: heldVox(THREE, scene, pitcherVox(), 0.0125) }; for (const g of [held.jug1, held.jug2]) { g.children[0].rotation.x = 0.9; g.userData.grip = [0, 0.05, 0.0]; }
    return {
      marks: { b1: at(-1.0, -1.32, 0, 0.2), c1: at(-1.0, -0.52, 0.12, -0.59), b2: at(1.1, -1.32, 0, 0.2), c2: at(1.1, -0.52, -0.12, -0.59), w1: at(-2.5, -1.95, 0.4), w2: at(0, -2.0, 0), w3: at(2.5, -1.95, -0.4) }, held,
      solids: [[DX, DZ, 1.3, 0.65, 0.4], [-3.35, 1.3, 0.75, 0.55, 0.35], [-3.35, -1.75, 0.5, 0.5, 1.2], [3.35, -1.75, 0.5, 0.5, 1.2]], solidNames: ["the bench", "the cloths", "the orange tree", "the orange tree on the right"],
      shots: { wide: { pos: [0, 2.45, 6.2], look: [0, 0.72, -0.8] }, diary: { pos: [1.75, 2.25, 5.4], look: [1.5, 0.5, -0.2] } },
      parts: { "font.pour": { fade: 0.5, set(v) { pour = v; } }, "font.diary": { fade: 1.2, set(v) { dk = smooth(v); } } },
      tick(t, idle) {
        water.material.uniforms.t.value = idle; birds(idle); dg.material.uniforms.amt.value = dk * (0.6 + Math.sin(idle * 2) * 0.06);
        drops.forEach((m, j) => { m.visible = pour > 0.02; const [hx, hz] = m.userData.at; for (let i = 0; i < N; i++) { const u = mod(idle * 0.9 + i / N, 1), a = 3.0 + hash(i, j) * 3.42, top = 0.78, head = 0.62, fall = u < 0.4; let x, y, z; if (fall) { const k = u / 0.4; x = hx + (hash(i, j, 3) - 0.5) * 0.12; y = top - k * k * (top - head); z = hz - 0.2 * (1 - k) + (hash(i, j, 4) - 0.5) * 0.12; } else { const k = (u - 0.4) / 0.6, r = 0.1 + Math.min(1, k * 2.4) * 0.42; x = hx + Math.cos(a) * r; z = hz + Math.sin(a) * r; y = head - Math.max(0, k - 0.3) * 1.25; } M4.makeTranslation(x, Math.max(WL, y), z); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; }); putBack(held);
      },
    };
  };

  // ───────── the prison ─────────
  SETS["carthage-prison"] = function (THREE, scene) {
    scene.background = new THREE.Color("#14131c"); const B = fineLayer(0.05), S = fineLayer(0.03), W = 3.9, WZ = -2.3, ST = ["#6e6a72", "#66626a", "#78747c", "#5e5a64"], face = ashlar(ST, "x", 8, 18), side = ashlar(ST, "z", 8, 18), WX = -1.7, WY = 2.35;
    // a low vault of big rough stones: the back wall with one small window with bars, ribs of stone, a door with iron bands
    const win = (x, y) => Math.abs(x - WX) < 0.32 && y > WY - 0.3 && y < WY + 0.3;
    for (let x = B.r(-W); x < B.r(W); x++) for (let y = 0; y < 66; y++) { const X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05; if (win(X, Y)) continue; const bump = hash(Math.floor((x + (mod(Math.floor(y / 8), 2) ? 9 : 0)) / 18), Math.floor(y / 8), 7) > 0.72 && mod(y, 8) !== 0; const deep = Math.abs(X - WX) < 0.45 && Math.abs(Y - WY) < 0.45; for (let q = deep ? -5 : -2; q < (bump ? 1 : 0); q++) B.set(x, y, B.r(WZ) + q, hash(x >> 2, y >> 2, 5) > 0.95 ? "#5a6a54" : face(x, y, 0)); }
    for (const s of [-1, 1]) for (let z = B.r(WZ); z < 66; z++) for (let y = 0; y < 66; y++) B.set(s > 0 ? B.r(W) : B.r(-W) - 1, y, z, side(0, y, z));
    for (const x of [-0.12, -0.02, 0.08]) S.box(WX + x * 1.6 - 0.02, WY - 0.3, WZ - 0.12, WX + x * 1.6 + 0.02, WY + 0.3, WZ - 0.08, "#2a2a30"); S.box(WX - 0.32, WY - 0.02, WZ - 0.12, WX + 0.32, WY + 0.02, WZ - 0.08, "#2a2a30");
    for (const z of [-1.9, 0.1, 2.1]) for (let i = -78; i < 78; i++) { const X = Math.abs(i + 0.5) * 0.05, y = 2.15 + 1.0 * Math.sqrt(Math.max(0, 1 - (X / 3.95) ** 2)); for (let q = 0; q < 6; q++) for (let k = 0; k < 7; k++) B.set(i, B.r(y) + k, B.r(z) + q, mod(i, 11) === 0 ? "#4e4a54" : pick(["#7c7882", "#726e78"], Math.floor(i / 11), z * 10)); } B.box(-W, 3.2, WZ, W, 3.3, 3.2, "#3e3a44");
    const DX = 2.55; for (let u = -11; u < 11; u++) for (let y = 0; y < 38; y++) { const d = y < 27 ? Math.abs(u + 0.5) : Math.hypot(u + 0.5, y - 27); if (d > 11) continue; const rim = d > 9; B.set(B.r(DX) + u, y, B.r(WZ) + (rim ? 2 : 1), rim ? "#8a8690" : [6, 7, 17, 18, 28, 29].includes(y) ? "#35353c" : mod(u, 4) === 0 ? "#3e2818" : mix("#5e3e26", 0.06)(u >> 2, y >> 2, 0)); }
    // worn paving, straw in heaps, a jug, a clay bowl, a mat to sit on
    for (let x = B.r(-W); x < B.r(W); x++) for (let z = B.r(WZ); z < 80; z++) { const r = Math.floor(z / 13), u = x + (r & 1 ? 8 : 0); B.set(x, -1, z, mod(z, 13) === 0 || mod(u, 17) === 0 ? "#45414a" : mix(pick(["#5e5a62", "#565259", "#66626a"], Math.floor(u / 17), r), 0.03)(x >> 1, 0, z >> 1)); }
    const straw = (cx, cz, rx, rz, n) => { for (let i = 0; i < n; i++) { const a = hash(i, 1, n) * 6.283, r = Math.sqrt(hash(i, 2, n)), x = cx + Math.cos(a) * r * rx, z = cz + Math.sin(a) * r * rz, d = hash(i, 3, n) * 3.14, L = 0.1 + hash(i, 4, n) * 0.14, y = (1 - r) * 0.1 + hash(i, 5, n) * 0.03; for (let k = 0; k < 6; k++) S.box(x + Math.cos(d) * L * k / 6, y, z + Math.sin(d) * L * k / 6, x + Math.cos(d) * L * k / 6 + 0.03, y + 0.03, z + Math.sin(d) * L * k / 6 + 0.03, pick(["#d8b85a", "#c8a84c", "#e4c86e"], i, 1)); } };
    straw(-3.1, -1.4, 0.75, 0.7, 260); straw(3.3, 0.9, 0.5, 0.7, 150); straw(-3.3, 1.2, 0.5, 0.6, 130); put(THREE, scene, pitcherVox(), 0.017, -3.2, 0, 0.35, 0.7); S.box(-1.25, 0, 0.05, -0.05, 0.03, 0.95, (x, y, z) => (mod(x, 6) < 2 ? "#8a5a44" : mod(z, 5) === 0 ? "#b89a6a" : "#a8885a"));
    // the light: a pale beam from the window, a lamp in the wall, and the warm lamp the deacons bring
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 u; void main(){ float e = smoothstep(0.0, 0.35, u.x) * smoothstep(1.0, 0.65, u.x); float a = 0.2 * e * (0.2 + 0.8 * u.y); gl_FragColor = vec4(vec3(0.72, 0.82, 1.0) * a, a); }" }));
    { const p = beam.geometry.attributes.position; p.setXYZ(0, WX - 0.3, WY + 0.28, WZ + 0.02); p.setXYZ(1, WX + 0.3, WY + 0.1, WZ + 0.02); p.setXYZ(2, -1.5, 0.05, 0.9); p.setXYZ(3, 0.3, 0.05, 0.4); beam.geometry.computeBoundingSphere(); beam.userData.ignoreBounds = true; beam.renderOrder = 5; scene.add(beam); }
    skyPlane(THREE, scene, ["#8ab0dc", "#a8c8ea"], undefined, 1, 5, -3.6); const wg = glowDisc(THREE, scene, "#a8c8ff", 0.9, 0.5); wg.position.set(WX, WY, WZ + 0.06);
    B.box(0.55, 1.35, WZ, 0.95, 1.4, WZ + 0.18, "#8a8690"); const niche = oilLamp(THREE, scene, 0.75, 1.4, WZ + 0.12, -0.6, 0.012, 0.5);
    scene.add(aside(B.mesh(THREE)), S.mesh(THREE)); const hemi = new THREE.HemisphereLight("#a8b4dc", "#5a5060", 0.72); scene.add(hemi); const moon = new THREE.PointLight("#b8ccff", 0.62, 6, 1.1); moon.position.set(-1.0, 2.2, 1.6); scene.add(moon); const warm = new THREE.PointLight("#ffc070", 0, 8, 1.1); warm.position.set(0.6, 1.7, 2.2); scene.add(warm); sun(THREE, scene, "#ffe0b0", 0.2, [1, 8, 4], [0, 0, 0], 5);
    const bread = heldVox(THREE, scene, PROPS["grape-basket"] ? PROPS["grape-basket"].vox() : pitcherVox(), 0.02), lamp = new THREE.Group(), lt = oilLamp(THREE, lamp, -0.07, -0.06, 0, 0, 0.0145); lamp.userData.box = new THREE.Vector3(0.24, 0.12, 0.2); lamp.userData.home = [0, -9, 0]; lamp.position.set(0, -9, 0); scene.add(lamp);
    const held = { baby: babyHeld(THREE, scene), bread, lamp }; let k = 0;
    return {
      marks: { perpetua: at(-0.62, 0.5, 0.25), felicity: at(-1.85, 0.0, 0.5), f1: at(-2.75, -0.55, 0.6), "d1-in": at(4.7, -0.7, -1.5), d1: at(1.62, -0.55, -0.6), "d2-in": at(5.7, 0.0, -1.5), d2: at(2.65, -0.1, -0.7), "gran-in": at(4.1, 0.7, -1.5), gran: at(0.6, 0.55, -0.5) }, held,
      solids: [[-3.2, 0.35, 0.4, 0.4, 0.4]], solidNames: ["the jug"],
      shots: { wide: { pos: [0.1, 1.8, 5.6], look: [0, 0.86, -0.4] } },
      parts: { "prison.warm": { fade: 2.2, set(v) { k = smooth(v); } } },
      tick(t, idle, since, cast) { const gy = cast?.["gran-p"]?.group.rotation.y ?? 0; held.baby.userData.turnBaby(smooth((Math.abs(gy) - 0.55) / 0.8));   // while she walks, the baby lies along her arms, his head in front: seen from the side
        niche(idle, 0.5 + k * 0.5); lt(idle); warm.intensity = k * (0.72 + Math.sin(idle * 7) * 0.02); hemi.intensity = 0.72 + k * 0.16; hemi.color.set("#a8b4dc").lerp(new THREE.Color("#f4dcc0"), k); putBack(held); },
    };
  };

  // ───────── the dream ─────────
  /** The golden ladder in the sky: it leans back from (x, 0, z0) to height y1 at z1. */
  const skyLadder = (THREE, into, x, z0, y1, z1, V = 0.05) => { const len = Math.hypot(y1, z1 - z0), n = Math.round(len / (6 * V)), m = ladderVox(n).mesh(THREE, V, { mat: { emissive: new THREE.Color("#7a5a14") } }); m.position.set(x, 0, z0); m.rotation.x = -Math.atan2(z0 - z1, y1); into.add(m); return m; };
  const starField = (THREE, scene, n, w, y0, y1, z) => { const g = new THREE.BoxGeometry(0.07, 0.07, 0.03), all = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ["#fff6d8", "#ffffff", "#cfe0ff"][i % 3], fog: false })); m.position.set((hash(i, 1) - 0.5) * w, y0 + hash(i, 2) * (y1 - y0), z + hash(i, 3)); m.userData.s = 0.6 + hash(i, 4) ** 3 * 2.2; m.userData.ignoreBounds = true; scene.add(m); all.push(m); } return (idle) => all.forEach((m, i) => m.scale.setScalar(m.userData.s * (0.8 + 0.2 * Math.sin(idle * 1.6 + i * 1.7)))); };
  SETS["ladder-dream"] = function (THREE, scene) {
    scene.background = new THREE.Color("#141c4c"); skyPlane(THREE, scene, ["#7a68b4", "#6a5aa8", "#4a4a9c", "#2c3a86", "#1c2868", "#141c4c"], undefined, -16, 17, -30);
    const twinkle = starField(THREE, scene, 170, 44, -1, 15, -28), C = fineLayer(0.1), G = fineLayer(0.1), B = fineLayer(0.05), Y = 4.6, GZ = -9.4, NIGHT = ["#8a92d0", "#9aa2dc", "#a8aee4", "#7e86c4"], DAWN = ["#ffffff", "#fff6e4", "#fdeed6", "#f4eefc"];
    // the floor of night cloud where she stands: flat on top under her feet
    for (let i = -75; i < 75; i++) for (let j = -45; j < 45; j++) { const x = (i + 0.5) * 0.1, z = (j + 0.5) * 0.1, r = Math.hypot(x / 7.2, (z + 0.2) / 3.9) + Math.sin(x * 2.1) * 0.03 + Math.sin(z * 2.7 + x) * 0.03; if (r < 1) for (let q = -1; q > -5 + r * 3; q--) C.set(i, q, j, pick(NIGHT, i >> 1, q, j >> 1)); }
    for (const [x, z, s] of [[-4.6, -2.0, 0.85], [4.9, -2.2, 0.95], [-6.2, 0.2, 0.9], [6.4, 0.3, 0.85], [-2.8, -3.6, 0.7], [3.0, -3.7, 0.7]]) cloudVox(C, x, 0.05, z, s, NIGHT);
    // the garden above, on bright clouds: a green hill that rises toward the back (so it is seen from below), flowers, fruit trees, a brook
    const U = 3.0, hill = (z) => Math.round(1.7 * smooth((1.5 - z) / 3.4) / 0.1) * 0.1, inside = (x, z) => Math.hypot(x / 4.9, (z + 0.3) / 2.5) < 1;   // U: everything is drawn this much higher, so the clouds have an underside
    for (let i = -52; i < 52; i++) for (let j = -30; j < 24; j++) { const x = (i + 0.5) * 0.1, z = (j + 0.5) * 0.1; if (!inside(x, z)) continue; const h = Math.round((U + hill(z)) / 0.1), brook = Math.abs(x - 2.2 - Math.sin(z * 2.4) * 0.28) < 0.2, path = Math.abs(x - 0.75 + (1.5 - z) * 0.42) < 0.24 && z > -0.3; for (let q = 0; q < 6; q++) G.set(i, h - q, j, q ? "#7ab050" : brook ? pick(["#7ad0ea", "#9adef0", "#b8ecf8"], i, j) : path ? pick(["#f0e2b8", "#e6d6a6"], i, j) : pick(["#8cc85e", "#80bc54", "#98d26a"], i >> 1, j >> 1)); }
    for (let i = 0; i < 22; i++) { const q = i / 22 * 6.283, z = Math.sin(q) * 2.35 - 0.3; cloudVox(G, Math.cos(q) * 4.8, U - 0.35 + (z < 0 ? hill(z) * 0.6 : 0), z, 0.72 + hash(i, 1) * 0.3, DAWN); } G.ball(0, U - 0.35, -0.3, 4.9, 0.5, 2.5, (x, y, z) => (G.has(x, y, z) ? G.m.get((x + 2048) * 16777216 + (y + 2048) * 4096 + (z + 2048))[3] : pick(DAWN, x >> 1, y >> 1, z >> 1)));
    for (let i = 0; i < 110; i++) { const x = (hash(i, 1) - 0.5) * 9, z = -2.4 + hash(i, 2) * 3.8, y = U + hill(z); if (Math.hypot(x / 4.5, (z + 0.3) / 2.2) > 1 || Math.abs(x - 2.2) < 0.5 || (Math.abs(x + 0.35) < 0.75 && z > -1.2) || (Math.abs(x - 0.6) < 0.6 && z > 0)) continue; B.box(x, y + 0.1, z, x + 0.05, y + 0.28, z + 0.05, "#5a9a42"); B.ball(x, y + 0.32, z, 0.09, 0.08, 0.09, BLOOM[i % 6]); }
    for (let i = 0; i < 30; i++) { const q = i * 2.4, k = Math.sqrt((i + 0.5) / 30), x = Math.cos(q) * k * 4.3, z = Math.sin(q) * k * 1.9 - 0.3; G.ball(x, U - 0.75 - (1 - k) * 0.45, z, 0.8 + hash(i, 4) * 0.3, 0.5, 0.6, (p, y, w) => pick(DAWN, p >> 1, y >> 1, w >> 1)); }
    const garden = new THREE.Group(), shine = { cast: false, mat: { emissive: new THREE.Color("#2c2a1a") } }; garden.add(root.LessonCore.voxels.drain(THREE, G, ["#7ad0ea", "#9adef0", "#b8ecf8"], { deep: "#5cc0e0", light: "#b4e8f6", fine: 2, flow: [0, 0.3] })); garden.add(G.mesh(THREE, shine), B.mesh(THREE, shine)); for (const [x, z, sz, f] of [[-3.4, -1.0, 0.066, "#f0a040"], [3.6, -0.9, 0.066, "#e04a3a"], [-2.1, -2.0, 0.055, "#f4d060"], [1.35, -2.1, 0.055, "#f0a0b8"]]) put(THREE, garden, treeVox(x > 0 ? 4 : 2, f), sz, x, U + hill(z) + 0.06, z, x, shine); garden.position.set(0, Y - U - 0.1, GZ); scene.add(garden);
    const onHill = (z) => Y + hill(z);
    const glow = glowDisc(THREE, scene, "#ffe6a8", 6.4, 0.75), core = glowDisc(THREE, scene, "#fff4cc", 2.6, 0.6), beam = rays(THREE, scene, { x: 0, y: Y + 5.6, z: GZ - 2.6, len: 6.6, spread: 0.62, n: 9, color: "#ffeab0" }); glow.position.set(0, Y + 1.2, GZ - 3.0); core.position.set(0, Y + 1.0, GZ - 1.9);
    // his sheep in the garden
    const flock = animal ? [["sheep-a", -1.6, -0.35, 0.7], ["sheep-b", 1.15, -0.85, -0.6], ["sheep-a", -2.75, 0.35, 0.9]].map(([is, x, z, ry]) => { try { const a = animal(THREE, is), g = a.group || a; g.position.set(x, onHill(z), GZ + z); g.rotation.y = ry; scene.add(g); return a; } catch { return null; } }) : [];
    const LX = 0.75, lz0 = -1.35, lz1 = GZ + 2.35, ladder = skyLadder(THREE, scene, LX, lz0, Y + 0.3, lz1, 0.06); const spark = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: "#fff0a8", transparent: true })); m.userData.ignoreBounds = true; scene.add(m); spark.push(m); }
    scene.add(C.mesh(THREE, { mat: { emissive: new THREE.Color("#242a5c") } })); scene.add(new THREE.HemisphereLight("#d8dcff", "#6a6aa8", 0.72)); const face = new THREE.PointLight("#ffe8c0", 0.5, 9, 1.1); face.position.set(0.6, 2.2, 3.4); scene.add(face); const up = new THREE.PointLight("#fff0cc", 0.8, 9, 1.0); up.position.set(0, Y + 2.2, GZ + 3.4); scene.add(up); sun(THREE, scene, "#ffe8c0", 0.34, [-2, 11, 4], [0, 0, 0], 6); let k = 0;
    return {
      marks: { perpetua: at(-0.75, -0.3, 0.75), shepherd: at(-0.4, GZ - 0.35, 0.1, onHill(-0.35)) },
      shots: { wide: { pos: [0, 1.95, 8.0], look: [0, 2.0, -3.0] }, garden: { pos: [0, 4.9, -0.9], look: [0, 5.3, -9.0] } },
      parts: { "ladder.shine": { fade: 2.4, set(v) { k = smooth(v); } } },
      tick(t, idle) { twinkle(idle); beam.set(0.5 + k * 0.6, idle); glow.material.uniforms.amt.value = 0.5 + k * 0.3; ladder.material.emissive.set("#7a5a14").multiplyScalar(0.8 + k * 0.5 + Math.sin(idle * 1.8) * 0.08); spark.forEach((m, i) => { const u = mod(idle * 0.07 + hash(i, 8), 1), s = (hash(i, 9) - 0.5) * 1.5; m.position.set(LX + s, u * (Y + 0.4), lz0 + (lz1 - lz0) * u + 0.15); m.material.opacity = Math.sin(u * 3.14) * (0.4 + k * 0.6); m.rotation.set(idle + i, idle * 0.7, 0); }); },
    };
  };

  // ───────── the friends in the morning light ─────────
  SETS["dawn-court"] = function (THREE, scene) {
    scene.background = new THREE.Color("#8a78b0"); scene.fog = new THREE.Fog("#f0c8b0", 22, 60); const sky = skyPlane(THREE, scene, ["#ffd8a0", "#f8b89a", "#c890b0", "#8a78b8", "#5a60a8"], ["#fff0b8", "#ffdc98", "#ffc48c", "#f0a8a0", "#a89cc8"]), WY = -0.9;
    const water = sea(THREE, scene, { y: WY, z: -17.6, d: 29, deep: "#5a6a9c", light: "#c89aa8", sky: "#ffd8a8", haze: "#ffd0a0" }), B = fineLayer(0.05), A = fineLayer(0.1), far = fineLayer(0.4), ZW = -2.9, ST = ["#ecd8b4", "#e4cea8", "#f2e0c0", "#dcc49c"], face = ashlar(ST, "x", 6, 14);
    // five arches of cut stone, open to the sea
    const step = 2.1, r = 0.8, spring = 1.75, top = 3.3; for (let x = -147; x < 147; x++) for (let y = 0; y < 66; y++) { const X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05, bay = Math.round(X / step), U = X - bay * step, d = Y < spring ? Math.abs(U) : Math.hypot(U, Y - spring); if (d < r) continue; const rim = d < r + 0.16 && Y >= spring, edge = y > 62 || (y > 33 && y < 36 && d < r + 0.25); for (let q = 0; q < (edge ? 8 : 6); q++) B.set(x, y, B.r(ZW) - 3 + q - (edge ? 1 : 0), rim ? (Math.floor(Math.atan2(Y - spring, U) * 5) & 1 ? "#d8926a" : "#f6ead0") : edge ? "#f6ead0" : y < 5 ? "#c8b088" : face(x, y, 0)); }
    A.box(-7.6, 3.3, ZW - 0.4, 7.6, 3.4, ZW + 0.4, "#e4cea8"); tiles(A, -7.6, 7.6, 3.75, ZW - 0.3, 8); for (const s of [-1, 1]) A.box(s > 0 ? 5.6 : -5.8, 0, ZW, s > 0 ? 5.8 : -5.6, 3.4, 3.0, ashlar(ST, "z", 3, 7));
    // vines with flowers that climb the pillars, a low wall in the arches, slabs, pots of lavender
    for (const s of [-1, 1]) for (let i = 0; i < 150; i++) { const t = i / 150, X = s * (3.15 + Math.sin(t * 9) * 0.16 + (t > 0.6 ? (t - 0.6) * (hash(i, 2) - 0.5) * 3.4 : 0)), y = 0.05 + t * 2.9; B.ball(X, y, ZW + 0.24 + hash(i, 1) * 0.08, 0.1, 0.1, 0.07, i % 4 === 0 ? pick(["#f4a0b8", "#fbf0ec", "#e87aa0"], i, 1) : pick(LEAF, i, 2)); }
    for (let x = -147; x < 147; x++) for (let z = B.r(ZW) - 3; z < 90; z++) { const rw = Math.floor(z / 15), u = x + (rw & 1 ? 11 : 0); B.set(x, -1, z, mod(z, 15) === 0 || mod(u, 22) === 0 ? "#c0a67c" : mix(pick(["#e8d4ac", "#dfc99e", "#f0deba"], Math.floor(u / 22), rw), 0.02)(x >> 1, 0, z >> 1)); }
    for (const [x, z, q] of [[-4.6, -1.9, 1], [4.6, -1.9, 2], [-5.0, 0.3, 3], [5.0, 0.3, 4]]) { B.ball(x, 0.2, z, 0.28, 0.22, 0.28, (a, b, c) => pick(CLAY, a >> 1, b, c >> 1)); for (let i = 0; i < 40; i++) { const a = i * 2.4, rr = Math.sqrt(i / 40) * 0.3, h = 0.5 + hash(i, q) * 0.35; B.box(x + Math.cos(a) * rr, 0.35, z + Math.sin(a) * rr, x + Math.cos(a) * rr + 0.05, h, z + Math.sin(a) * rr + 0.05, "#7a9a6a"); B.box(x + Math.cos(a) * rr, h, z + Math.sin(a) * rr, x + Math.cos(a) * rr + 0.05, h + 0.15, z + Math.sin(a) * rr + 0.05, pick(["#8a6ac8", "#9a7ad4", "#b094e0"], i, q)); } }
    // the sun comes up out of the sea, between the hills
    for (let i = -110; i < 110; i++) { const x = i * 0.4, h = 3.6 * Math.exp(-(((x + 15) / 5) ** 2)) + 3.0 * Math.exp(-(((x + 9) / 3) ** 2)) + 3.4 * Math.exp(-(((x - 17) / 7) ** 2)); for (let y = 0; y * 0.4 < h - 0.2; y++) far.set(i, y + 1, -77, mix("#a888a8", 0.04)(i >> 1, y >> 1, 0)); }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: "#fff4c8", fog: false })); disc.position.set(0, -0.6, -31.6); disc.userData.ignoreBounds = true; scene.add(disc); const halo = glowDisc(THREE, scene, "#ffd88a", 11, 0.5), beam = rays(THREE, scene, { x: 0, y: 0.6, z: -31.2, len: 20, spread: 1.15, n: 11, color: "#ffe2a0", up: true });
    scene.add(aside(B.mesh(THREE)), A.mesh(THREE), (() => { const m = far.mesh(THREE, { cast: false }); m.position.y = WY - 0.7; return m; })()); const hemi = new THREE.HemisphereLight("#ffe8d8", "#b89480", 0.72); scene.add(hemi); const fill = new THREE.PointLight("#ffe4c4", 0.55, 12, 1.1); fill.position.set(0, 2.4, 4.6); scene.add(fill); const key = sun(THREE, scene, "#ffe0b0", 0.42, [2.0, 10, 5], [0, 0, -0.6], 8), birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-9, 3.0, -9], to: [9, 4.4, -10], first: 3, every: 12 }]) : () => {}; let k = 0;
    return {
      marks: { f1: at(-0.62, 0.25, 0.15), f2: at(0.62, 0.25, -0.15), f3: at(-1.95, -0.25, 0.25), f4: at(1.95, -0.25, -0.25), f5: at(-3.15, -0.7, 0.35), f6: at(3.15, -0.7, -0.35), "f6-out": at(5.5, -0.75, 1.5) },
      solids: [[-4.6, -1.9, 0.6, 0.6, 0.9], [4.6, -1.9, 0.6, 0.6, 0.9]], solidNames: ["the lavender", "the lavender on the right"],
      shots: { card: { pos: [0, 1.7, 6.0], look: [0, 1.42, -1.0] }, wide: { pos: [0, 1.7, 5.6], look: [0, 1.25, -1.0] } },
      parts: { "dawn.light": { fade: 6, set(v) { k = smooth(v); } } },
      tick(t, idle) { water.tick(idle); birds(idle); sky.set(k); disc.position.y = -0.6 + k * 2.6; halo.position.set(0, disc.position.y, -31.4); halo.material.uniforms.amt.value = 0.5 + k * 0.35; beam.set(0.08 + k * 0.5, idle); water.U.deep.value.set("#5a6a9c").lerp(new THREE.Color("#7a90b0"), k); water.U.light.value.set("#c89aa8").lerp(new THREE.Color("#ffd8a0"), k); hemi.intensity = 0.72 - k * 0.1; key.intensity = 0.42 + k * 0.02; scene.fog.color.set("#f0c8b0").lerp(new THREE.Color("#ffe2b0"), k); },
    };
  };

  // ───────── the grave of the martyrs ─────────
  const FONT = { P: ["11", "101", "11", "1", "1"], E: ["111", "1", "11", "1", "111"], R: ["11", "101", "11", "101", "101"], T: ["111", "01", "01", "01", "01"], V: ["101", "101", "101", "101", "01"], A: ["01", "101", "111", "101", "101"], F: ["111", "1", "11", "1", "1"], L: ["1", "1", "1", "1", "111"], I: ["111", "01", "01", "01", "111"], C: ["111", "1", "1", "1", "111"], S: ["111", "1", "111", "001", "111"] };
  const letters = (L, text, cx, y, z, c) => { let x = cx - Math.floor((text.length * 4 - 1) / 2); for (const ch of text) { (FONT[ch] || []).forEach((r, j) => [...r].forEach((b, i) => { if (b === "1") L.set(x + i, y - j, z, c); })); x += 4; } };
  SETS["martyrs-grave"] = function (THREE, scene) {
    scene.background = new THREE.Color("#2a1c18"); const B = fineLayer(0.05), P = fineLayer(0.03), W = 4.0, WZ = -2.5, TF = ["#c89a6c", "#be9062", "#d0a476", "#b48658"], R = 1.45, Y0 = 1.35, flames = [];
    // walls cut in soft golden stone; over the grave a deep round arch, painted white with red and green lines
    const rock = (u, y) => (hash(u >> 3, y >> 2, 4) > 0.86 ? "#aa7c50" : pick(TF, u >> 3, y >> 2)), shelf = (X, Y) => [[-3.1, 0.5], [-3.1, 1.3], [-3.1, 2.1], [3.1, 0.5], [3.1, 1.3], [3.1, 2.1]].some(([a, b]) => Math.abs(X - a) < 0.62 && Y > b && Y < b + 0.5);
    for (let x = B.r(-W); x < B.r(W); x++) for (let y = 0; y < 66; y++) { const X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05, d = Y < Y0 ? Math.abs(X) : Math.hypot(X, Y - Y0); if (d < R) { B.set(x, y, B.r(WZ) - 17, "#f6ead0"); if (d > R - 0.06) for (let q = -17; q < 0; q++) B.set(x, y, B.r(WZ) + q, "#eedfc0"); continue; } if (d < R + 0.2) { for (let q = -17; q < 2; q++) B.set(x, y, B.r(WZ) + q, d < R + 0.05 || d > R + 0.15 ? "#a83a2e" : "#f4e4c0"); continue; } if (shelf(X, Y)) { for (let q = 0; q < 2; q++) B.set(x, y, B.r(WZ) - 5 - q, hash(x >> 4, y >> 4) > 0.5 ? "#e4d2b0" : "#d8c49e"); continue; } for (let q = -5; q < 0; q++) B.set(x, y, B.r(WZ) + q, rock(x, y)); }
    for (const s of [-1, 1]) for (let z = B.r(WZ); z < 66; z++) for (let y = 0; y < 66; y++) B.set(s > 0 ? B.r(W) : B.r(-W) - 1, y, z, rock(z + 40, y)); B.box(-W, 3.3, WZ, W, 3.4, 3.2, (x, y, z) => rock(x, z));
    // the painting: the Good Shepherd with a lamb on his shoulders, two trees, doves, vines with grapes, stars
    const zP = P.r(WZ - 0.8) + 1, dot = (x, y, c) => P.set(x, y, zP, c), blob = (cx, cy, rx, ry, c) => { for (let x = -rx; x <= rx; x++) for (let y = -ry; y <= ry; y++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) dot(cx + x, cy + y, typeof c === "function" ? c(x, y) : c); }, bar = (x0, y0, x1, y1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) dot(x, y, c); };
    for (let a = 0; a < 200; a++) { const q = a / 200 * 3.1416; for (const [rr, c] of [[43, "#a83a2e"], [40, "#4a7a44"]]) dot(Math.round(Math.cos(q) * rr), 45 + Math.round(Math.sin(q) * rr), c); }
    bar(-46, 41, 45, 42, "#a83a2e"); blob(0, 44, 30, 3, (x, y) => (y > 0 ? "#7aa85a" : "#6a984c")); for (const s of [-1, 1]) { bar(s * 21 - 1, 45, s * 21, 57, "#7a5030"); blob(s * 21, 63, 8, 7, (x, y) => (hash(x, y) > 0.9 ? "#e0503a" : pick(["#5a8a44", "#6a9a50"], x >> 1, y >> 1))); blob(s * 33, 50, 4, 2, "#ffffff"); blob(s * 30, 53, 2, 2, "#ffffff"); dot(s * 28, 53, "#e8903a"); dot(s * 30, 54, "#2a1a10"); }
    bar(-3, 45, -2, 50, "#d8a878"); bar(1, 45, 2, 50, "#d8a878"); bar(-5, 50, 4, 60, "#fbf4e4"); bar(-5, 53, 4, 54, "#a83a2e"); bar(-1, 50, 0, 60, "#c89a4a"); for (const s of [-1, 1]) { bar(s < 0 ? -8 : 5, 58, s < 0 ? -6 : 7, 64, "#fbf4e4"); bar(s < 0 ? -8 : 6, 64, s < 0 ? -7 : 7, 66, "#d8a878"); } blob(0, 73, 7, 7, "#f0c860"); bar(-3, 68, 2, 74, "#d8a878"); bar(-4, 72, 3, 76, "#5a3a22"); bar(-3, 70, 2, 73, "#d8a878"); dot(-2, 71, "#2a1a10"); dot(1, 71, "#2a1a10"); bar(-2, 66, 1, 68, "#5a3a22");
    bar(-2, 68, 1, 69, "#5a3a22"); bar(-10, 62, 9, 66, "#fffdf4"); for (let x = -10; x <= 9; x++) { dot(x, 61, "#b8a888"); if (Math.abs(x) > 3) dot(x, 67, "#b8a888"); if (mod(x, 3) === 0) dot(x, 64, "#d8ccb4"); } bar(-15, 63, -11, 68, "#fffdf4"); bar(-15, 62, -11, 62, "#b8a888"); bar(-16, 63, -16, 67, "#b8a888"); bar(-12, 69, -11, 70, "#d8ccb4"); dot(-14, 66, "#2a1a10"); dot(-15, 64, "#c88a7a"); for (const x of [-7, -5, 4, 6]) bar(x, 57, x, 61, "#d8ccb4"); bar(10, 60, 10, 65, "#b8a888");
    for (const [x, y] of [[-28, 72], [28, 72], [-16, 80], [16, 80], [-36, 60], [36, 60]]) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, "#d8a030");
    // the grave: a chest of pale marble with carved waves, the two names, a wreath on each side; on it lamps, flowers and a palm branch
    B.box(-1.4, 0, WZ - 0.75, 1.4, 0.8, WZ + 0.12, (x, y) => (y > 13 || y < 2 ? "#fbf4e4" : Math.abs(x + 0.5) > 25 ? "#e4d6ba" : pick(["#f0e6d2", "#ebe0ca"], x >> 3, y >> 2))); const zN = P.r(WZ + 0.12); for (let x = -44; x < 44; x++) for (let y = 4; y < 22; y++) P.set(x, y, zN, x === -44 || x === 43 || y === 4 || y === 21 ? "#d8a840" : "#fdf8ec"); letters(P, "PERPETVA", 0, 19, zN + 1, "#a8322a"); letters(P, "FELICITAS", 0, 11, zN + 1, "#a8322a"); for (const s of [-1, 1]) for (let a = 0; a < 60; a++) { const q = a / 60 * 6.283; P.set(s * 32 + Math.round(Math.cos(q) * 6), 13 + Math.round(Math.sin(q) * 6), zN + 1, a % 6 === 0 ? "#c8443a" : "#5a8a44"); } for (const s of [-1, 1]) { P.set(s * 32, 13, zN + 1, "#d8a840"); for (const k of [-3, -2, -1, 1, 2, 3]) { P.set(s * 32 + (Math.abs(k) < 3 ? k : 0), 13, zN + 1, "#d8a840"); P.set(s * 32, 13 + k, zN + 1, "#d8a840"); } }
    B.box(-1.75, 0, WZ + 0.12, 1.75, 0.15, WZ + 0.7, (x, y, z) => (y === 2 ? pick(["#ecdcb8", "#e4d2aa"], x >> 3, z >> 2) : "#c4a67c"));
    for (let i = 0; i < 44; i++) { const x = -1.25 + hash(i, 1) * 2.5, z = WZ - 0.12 + hash(i, 2) * 0.16; if (Math.abs(Math.abs(x) - 0.75) < 0.22) continue; B.ball(x, 0.86, z, 0.08, 0.06, 0.07, i % 3 ? BLOOM[i % 6] : pick(LEAF, i, 1)); }
    for (const s of [-1, 1]) flames.push(oilLamp(THREE, scene, s * 0.75, 0.8, WZ - 0.05, s > 0 ? -0.6 : 3.7, 0.0145, 0)); for (const [x, y] of [[-1.95, 1.55], [1.95, 1.55]]) { B.box(x - 0.2, y - 0.1, WZ, x + 0.2, y, WZ + 0.25, "#d8b080"); flames.push(oilLamp(THREE, scene, x, y, WZ + 0.14, x > 0 ? 3.7 : -0.6, 0.013, 0.55)); }
    // hanging lamp of bronze, jars, a pot of palm branches, the floor of red and cream tiles
    for (const x of [-2.2, 2.2]) { for (let y = P.r(2.45); y < P.r(3.3); y++) if (y % 3) P.set(P.r(x), y, P.r(-0.9), "#a8803a"); P.ball(x, 2.38, -0.9, 0.17, 0.09, 0.17, "#c89a40"); flames.push(oilLamp(THREE, scene, x - 0.07, 2.476, -0.893, 0, 0.011, 0)); }
    for (const [x, z, s] of [[-3.5, -1.8, 0.034], [3.5, -1.75, 0.034], [3.15, -2.0, 0.026]]) put(THREE, scene, amphora(), s, x, 0, z, x);
    for (let x = B.r(-W); x < B.r(W); x++) for (let z = B.r(WZ); z < 80; z++) { const a = mod(x, 16), b = mod(z, 16); B.set(x, -1, z, a === 0 || b === 0 ? "#8a5a3c" : (Math.floor(x / 16) + Math.floor(z / 16)) & 1 ? pick(["#b8684a", "#b06044"], x >> 2, z >> 2) : pick(["#e0c89c", "#d8be90"], x >> 2, z >> 2)); }
    scene.add(aside(B.mesh(THREE)), P.mesh(THREE)); const hemi = new THREE.HemisphereLight("#ffe4c4", "#8a5c40", 0.62); scene.add(hemi); const arch = new THREE.PointLight("#ffd090", 0.6, 4.5, 1.1); arch.position.set(0, 1.6, WZ + 0.7); scene.add(arch); const fill = new THREE.PointLight("#ffd0a0", 0.6, 10, 1.1); fill.position.set(0, 2.2, 3.4); scene.add(fill); sun(THREE, scene, "#ffd8a0", 0.26, [-1.6, 8, 4], [0, 0, -0.4], 5);
    const m = (x, z, k = 1) => at(x, z, toward(x, z, 0, WZ + 0.3) * k);
    return {
      marks: { p1: at(-1.95, -0.75, 1.25), p2: at(1.95, -0.75, -1.25), p3: at(-2.55, 0.45, 1.15), p4: at(2.55, 0.45, -1.15), p5: at(-1.3, 0.35, 1.55), p6: at(1.3, 0.35, -1.55) },
      solids: [[0, WZ - 0.1, 2.9, 1.4, 0.8], [-3.5, -1.8, 0.5, 0.5, 0.9], [3.4, -1.85, 0.7, 0.6, 0.9]], solidNames: ["the grave", "the jar", "the jars on the right"],
      shots: { wide: { pos: [0, 1.75, 5.4], look: [0, 1.12, -1.0] } },
      tick(t, idle) { flames.forEach((f) => f(idle)); arch.intensity = 0.6 + Math.sin(idle * 7.3) * 0.02; },
    };
  };

  // ───────── the altars of East and West ─────────
  SETS["two-holy-tables"] = function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS["east-west-prayer"](THREE, scene, opts), EX = -2.55, RX = 2.55, WZ = -3.0, B = fineLayer(0.05), P = fineLayer(0.03);
    for (const o of [...scene.children]) { if (before.has(o)) continue; const p = o.position, stand = Math.abs(p.x - EX) < 0.45 && Math.abs(p.z - (WZ + 1.5)) < 0.5, em = o.material && o.material.emissive && o.material.emissive.getHexString() === "1c1204", icon = !o.isLight && Math.abs(Math.abs(p.x - EX) - 1.27) < 0.02 && Math.abs(p.z - (WZ + 0.52)) < 0.06; if (!o.isLight && (stand || em || icon)) scene.remove(o); }   // the icon screen and the candle stand make room
    // the round apse behind the Holy Table: gold with a painted Mother of God, a border of many colors
    for (let x = B.r(EX - 1.6); x < B.r(EX + 1.6); x++) for (let y = 3; y < 82; y++) { const X = (x + 0.5) * 0.05 - EX, Y = (y + 0.5) * 0.05, d = Y < 2.45 ? Math.abs(X) : Math.hypot(X, Y - 2.45); if (d > 1.5) continue; const a = Y < 2.45 ? y : Math.floor(Math.atan2(Y - 2.45, X) * 26); for (let q = 0; q < (d > 1.28 ? 3 : 1); q++) B.set(x, y, B.r(WZ) + q, d > 1.45 || (d > 1.28 && d < 1.33) ? "#e2b444" : d > 1.28 ? ["#a83a3a", "#2f6a5a", "#f0e0b0", "#2f56a0"][mod(a >> 1, 4)] : y < 22 ? "#7a2430" : y < 24 ? "#e2b444" : pick(["#e8c25a", "#e0b84e", "#f0cc68", "#dcb048"], x, y)); }
    const icon = PROPS["theotokos-icon"](THREE, { spec: { v: 0.021 } }).group; icon.position.set(EX, 1.72, WZ + 0.06); scene.add(icon);
    // the walls go on higher than in ways-to-pray.js, so the camera can look up and the quote has room over both altars
    const upSky = (x, y) => (mod(x + (Math.floor(y / 9) % 2) * 6, 12) === 5 && mod(y, 9) === 4 ? "#f0c860" : pick(["#2f4a86", "#2c457e", "#334f8e"], x >> 1, y >> 1)), upStone = ashlar(["#d8ccb4", "#d0c4aa", "#e0d6c0", "#ccbfa4"], "x", 7, 16), upSide = ashlar(["#ccc0a8", "#c4b89e", "#d4cab4", "#c0b398"], "z", 7, 16);
    for (let y = 94; y < 154; y++) { for (let x = -102; x < 102; x++) B.set(x, y, -61, x < 0 ? upSky(x, y) : upStone(x, y, 1)); for (let z = -60; z < 92; z++) { B.set(-103, y, z, upSky(z, y)); B.set(102, y, z, upSide(0, y, z)); } for (let x = -9; x < 9; x++) for (let z = -9; z < 9; z++) if (y < 98 ? Math.max(Math.abs(x + 0.5), Math.abs(z + 0.5)) < 9 : Math.max(Math.abs(x + 0.5), Math.abs(z + 0.5)) < 5) B.set(x, y, B.r(WZ + 0.55) + z, y < 98 ? "#e2b444" : upStone(x, y, 1)); }
    // the Holy Table: square, dressed in red and gold cloth, on it the Gospel book, the seven lamps and a blessing cross
    const TZ = WZ + 0.95, TT = 1.02; B.box(EX - 0.62, 0.15, TZ - 0.42, EX + 0.62, TT, TZ + 0.42, (x, y, z) => { const u = x - B.r(EX), e = y < 5 || y > 18, c = Math.abs(u + 0.5) < 1.2 || (Math.abs(y - 12) < 1.2 && Math.abs(u + 0.5) < 5); return e ? ((x + z) & 1 ? "#e2b444" : "#f0cc68") : c && z >= B.r(TZ + 0.42) - 1 ? "#f0cc68" : mod(u + y, 8) === 0 || mod(u - y, 8) === 0 ? "#b84a44" : "#9a2a34"; }); P.box(EX - 0.66, TT, TZ - 0.45, EX + 0.66, TT + 0.03, TZ + 0.45, (x, y, z) => (Math.abs(x - P.r(EX)) > 20 ? "#f0cc68" : "#fbf6ea"));
    P.box(EX - 0.17, TT + 0.03, TZ - 0.05, EX + 0.17, TT + 0.48, TZ + 0.05, (x, y) => { const u = Math.abs(x - P.r(EX) + 0.5), h = y - P.r(TT + 0.03); return u > 4.6 || h < 1 || h > 13 ? "#fbe08a" : u < 1 || (h > 7 && h < 10) ? "#c02c38" : "#e2b444"; });
    for (let k = -3; k <= 3; k++) if (k) { const x = EX + k * 0.14 + Math.sign(k) * 0.08, h = 0.5 - Math.abs(k) * 0.05; P.box(x - 0.015, TT + 0.03, TZ - 0.28, x + 0.015, TT + h, TZ - 0.25, "#d8a840"); P.box(x - 0.03, TT + h, TZ - 0.3, x + 0.03, TT + h + 0.06, TZ - 0.24, "#c0202c"); const g = glowDisc(THREE, scene, "#ffb060", 0.2, 0.7); g.position.set(x, TT + h + 0.08, TZ - 0.2); P.box(x - 0.015, TT + h + 0.06, TZ - 0.28, x + 0.015, TT + h + 0.12, TZ - 0.25, "#ffb347"); }
    // a golden box with a relic, let into the front of each altar
    const small = [[EX, 0.423, TZ + 0.434], [RX, 0.363, WZ + 0.95]].map(([x, y, z]) => { P.box(x - 0.24, y - 0.06, z, x + 0.24, y + 0.51, z + 0.03, (a, b) => (a < P.r(x - 0.24) + 1 || a >= P.r(x + 0.24) - 1 || b < P.r(y - 0.06) + 1 || b >= P.r(y + 0.51) - 1 ? "#f0cc68" : "#4a1c26")); const b = put(THREE, scene, relicVox(), 0.0165, x + 0.008, y, z + 0.143, 0, { mat: { emissive: new THREE.Color("#3a2a08") } }), g = glowDisc(THREE, scene, "#ffdc88", 0.75, 0); g.position.set(x, y + 0.2, z + 0.24); return [b, g]; });
    // the round of light above the pillar: deep blue with gold stars and a golden rim, the two saints on a cloud before it
    const round = new THREE.Group(), D = fineLayer(0.05), cl = fineLayer(0.05), RY = 0.72; for (let x = -26; x < 26; x++) for (let y = -26; y < 26; y++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d < 25.6) for (let q = 0; q < (d > 22.5 ? 2 : 1); q++) D.set(x, y, q, d > 24.6 || (d > 22.5 && d < 23.4) ? "#fbe08a" : d > 22.5 ? "#d8a838" : mod(x + 40, 11) === 5 && mod(y + 40 + (mod(Math.floor((x + 40) / 11), 2) ? 5 : 0), 10) === 4 ? "#ffe08a" : pick(["#223a86", "#1e3478", "#284292"], x >> 1, y >> 1)); }
    round.add(D.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#141c34") } })); round.position.set(0, 2.55, -1.42); cloudVox(cl, 0, 0, 0.45, 0.62); cloudVox(cl, 0.0, -0.05, 0.62, 0.5); const puff = cl.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#24221e") } }); puff.position.set(0.013, -RY - 0.268, 0.017); round.add(puff); scene.add(round); const rg = glowDisc(THREE, scene, "#ffe2a0", 2.5, 0); rg.position.set(0, 2.55, -1.5);
    scene.add(aside(B.mesh(THREE)), P.mesh(THREE)); const lamp = new THREE.PointLight("#ffe8c0", 0, 5, 1.1); lamp.position.set(0, 2.9, 0.9); scene.add(lamp); const table = new THREE.PointLight("#ffd8a0", 0.45, 4, 1.2); table.position.set(EX, 1.9, -0.8); scene.add(table); let a = 0, s = 0; const FY = 2.55 - RY;
    return {
      ...base, marks: { "priest-e": at(-3.88, -1.4, 0.95), "priest-w": at(1.14, -1.2, 0.7), e1: at(-1.32, -1.15, -0.7), e2: at(-0.45, -0.4, -0.5), w1: at(3.75, -0.8, -1.0), "saint-1": at(-0.56, -0.9, 0.12, FY), "saint-2": at(0.56, -0.9, -0.12, FY) },
      solids: [[EX, TZ, 1.3, 0.9, 1.1], [RX, WZ + 0.65, 2.1, 0.7, 1.1], [0, WZ + 0.55, 0.8, 0.8, 4]], solidNames: ["the Holy Table", "the altar", "the pillar"],
      shots: { card: { pos: [0, 2.2, 8.4], look: [0, 3.3, -2.0] }, wide: { pos: [0, 2.0, 6.6], look: [0, 1.5, -2.0] } },
      parts: { "tables.relics": { fade: 1.6, set(v) { a = smooth(v); } }, "tables.saints": { fade: 1.2, set(v) { s = smooth(v); } } },
      tick(t, idle, since) { base.tick(t, idle, since); small.forEach(([, g], i) => { g.material.uniforms.amt.value = a * (0.62 + Math.sin(idle * 1.8 + i) * 0.08); }); round.visible = s > 0.01; round.scale.setScalar(Math.max(0.01, s)); rg.material.uniforms.amt.value = s * 0.5; lamp.intensity = s * 0.4; },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
