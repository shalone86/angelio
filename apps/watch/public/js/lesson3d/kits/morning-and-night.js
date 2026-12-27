// "Morning and Night Prayers" (pray-3d lesson 9, Dec 2026). Loaded last: after how-we-live (its fine-block tools), mary (the icon),
// town (PROPS.model) and ways-to-pray (the two churches). Places and props only: the people are his.
//   SETS["harbor-bedroom"]   a child's room in a house by the sea, with a big window over the harbor: a lighthouse, sailboats, a village
//                            with its church. It starts at night (moon, stars, lamps lit). Part harbor.dawn: the sun comes up out of the sea and
//                            the sunlight falls on the floor. Part bed.tucked: the quilt lies over the one who sleeps.
//                            Marks: wake, kneel, papa, bed (a lying figure), angel. Shots: wide, sun, pray, rest, card.
//   SETS["harbor-kitchen"]   the same family's kitchen at breakfast: blue and white tiles, a stove with a kettle, the harbor in the
//                            morning sun. `food: [three slugs of his kitchen's dishes]` go on the table with the pancakes and the milk.
//                            Marks: papa, tot, mama, boy, sis. Shots: wide, near.
//   SETS["evening-praise"]   ways-to-pray.js `east-west-prayer` in the evening: standing candles, a hanging ring of candles, a big song book
//                            on each side, incense that rises. Marks: ep, e-1…e-3, wp, w-1…w-3. Shots: wide, east, west, card.
//   SETS["school-friends"]   what-is-prayer.js `school-prayer` with marks friend-l and friend-r.
//   PROPS["pancake-stack"], ["milk-jug"], ["song-stand"], ["harbor-lighthouse"], ["cozy-bed"], ["cozy-bed-tucked"], ["day-night-window"] (the last ones for the lesson's
//   pictures). Each has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore, furnish = root.LessonCore.furnish;
  const { fineLayer, aside, mix, pick, LEAF, BLOOM } = root.LessonCore.fineTools || root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const GOLD = ["#d8a840", "#cc9a34", "#e4b850"], OAK = ["#c4925c", "#bb8952", "#cd9c67", "#b37f49"], DARK = ["#7a4e2c", "#714726", "#835634", "#6c4222"];
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  /** A soft light, always turned to us. `amt` can change. */
  const glowAt = (THREE, into, x, y, z, size, amt, color, fwd = 0.1, fog = true) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) }, amt: { value: amt } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xyz += normalize(-mv.xyz) * ${fwd.toFixed(2)}; mv.xy += position.xy; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set(x, y, z); m.userData.ignoreBounds = true; into.add(m); return m;
  };
  const overhead = (THREE, scene, color, power, pos, to, r = 5) => { const k = new THREE.DirectionalLight(color, power); k.position.set(...pos); k.target.position.set(...to); k.castShadow = true; Object.assign(k.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 24 }); scene.add(k, k.target); return k; };
  const copyInto = (L, vox, x, y, z, turn = 0) => { for (const [a, b, c, q] of vox.m.values()) { const [p, r] = [[a, c], [c, -a], [-a, -c], [-c, a]][turn]; L.set(x + p, y + b, z + r, q); } };
  const own = (vox, spec) => { if (!spec?.cells?.length) return vox(); const v = new Vox(); spec.cells.forEach(([x, y, z, c]) => v.set(x, y, z, c)); return v; };
  const asProp = (vox, size, mat) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(own(vox, spec).mesh(THREE, spec?.size ?? size, mat ? { mat: mat(THREE) } : {})); return { group }; }; P.vox = vox; return P; };

  // ───────── a stack of pancakes with butter, berries and syrup running down ─────────
  const pancakeVox = () => {
    const v = new Vox();
    for (let x = -13; x <= 13; x++) for (let z = -13; z <= 13; z++) { const d = Math.hypot(x, z); if (d <= 13.2) { v.set(x, 0, z, "#eef3f8"); if (d > 11) v.set(x, 1, z, mod(Math.round(Math.atan2(z, x) * 8), 4) < 2 ? "#3a6ab0" : "#fbfdff"); } }
    for (let k = 0; k < 5; k++) { const ox = Math.round((hash(k, 1) - 0.5) * 2.4), oz = Math.round((hash(k, 2) - 0.5) * 2.4), r = 9.6 - k * 0.12; for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) { const d = Math.hypot(x, z); if (d > r) continue; for (let y = 0; y < 2; y++) v.set(x + ox, 1 + k * 2 + y, z + oz, d > r - 1.1 ? (y ? "#e8b868" : "#f4d490") : pick(["#c8843a", "#bf7a32", "#d08e44"], x >> 1, z >> 1, k)); } }
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { const a = Math.atan2(z, x), d = Math.hypot(x, z), e = 6.4 + 1.6 * Math.sin(a * 3 + 1) + Math.sin(a * 5); if (d < e) v.set(x, 11, z, pick(["#8a4216", "#9a4e1c"], x >> 1, z >> 1)); }
    for (const [a, n] of [[0.5, 6], [1.5, 8], [2.6, 5], [4.0, 7], [5.4, 6]]) for (let y = 0; y < n; y++) for (let q = 0; q < 2; q++) v.set(Math.round(Math.cos(a) * 10.6) + (Math.abs(Math.cos(a)) > 0.7 ? 0 : q), 11 - y, Math.round(Math.sin(a) * 10.6) + (Math.abs(Math.cos(a)) > 0.7 ? q : 0), "#9a4e1c");
    v.box(-2, 12, -2, 2, 13, 1, "#ffe88a"); v.box(-1, 14, -1, 1, 14, 0, "#fff2ae");
    for (const [x, z, c] of [[5, 2, 0], [-6, 1, 1], [3, -5, 1], [-4, -5, 0], [-3, 5, 1], [4, 5, 1]]) { v.box(x, 12, z, x + 1, 13, z + 1, c ? "#3a4a9a" : "#d83040"); v.set(x, 14, z, c ? "#5a6ac0" : "#4f9a3e"); }
    return v;
  };
  PROPS["pancake-stack"] = asProp(pancakeVox, 0.0125);
  // ───────── a white jug of milk with a blue band ─────────
  const jugVox = () => {
    const v = new Vox();
    for (let y = 0; y < 22; y++) { const r = y < 2 ? 5 : y < 12 ? 6.4 - Math.abs(y - 7) * 0.12 : y < 17 ? 6 - (y - 12) * 0.34 : 4.6 + (y - 17) * 0.22; for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d > r || (y > 18 && d < r - 1.4)) continue; const a = Math.round(Math.atan2(z, x) * 5); v.set(x, y, z, y === 4 || y === 10 ? "#3a6ab0" : y > 4 && y < 10 && mod(a, 5) < 2 && y !== 5 && y !== 9 ? "#5a8ad0" : pick(["#fbfcff", "#f2f5fa"], x >> 1, y >> 1, z >> 1)); } }
    for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) v.set(x, 18, z, "#fffdf4");
    for (let y = 6; y <= 17; y++) { const o = y === 6 || y === 17 ? 7 : y < 8 || y > 15 ? 8 : 9; for (let z = -1; z <= 0; z++) { v.set(o, y, z, "#eaeff6"); if (y === 6 || y === 17) { v.set(6, y, z, "#eaeff6"); v.set(5, y, z, "#eaeff6"); v.set(8, y, z, "#eaeff6"); } } }
    v.box(-7, 20, -1, -6, 21, 0, "#fbfcff"); return v;
  };
  PROPS["milk-jug"] = asProp(jugVox, 0.0125);
  // ───────── a carved stand with a big open song book ─────────
  const songVox = () => {
    const v = new Vox(), W = (x, y, z) => pick(DARK, x >> 1, y >> 2, z >> 1);
    for (let k = -8; k <= 8; k++) for (let q = -1; q <= 1; q++) for (const y of [0, 1]) { v.set(k, y, q, W); v.set(q, y, k, W); }
    for (const [a, b] of [[-8, 0], [8, 0], [0, -8], [0, 8]]) v.box(a - 1, 0, b - 1, a + 1, 2, b + 1, GOLD[1]);
    for (let y = 2; y < 31; y++) { const r = y === 8 || y === 24 ? 3.1 : y === 16 ? 3.6 : y > 6 && y < 26 ? 1.9 : 2.3; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, y === 8 || y === 24 || y === 16 ? GOLD[(x + z) & 1] : W(x, y, z)); }
    for (let k = 0; k < 19; k++) { const y = 31 + Math.round(k * 0.66), z = 7 - k; for (let x = -14; x <= 14; x++) { v.set(x, y, z, W(x, k, 1)); v.set(x, y - 1, z, W(x, k, 1)); if (k < 2) v.set(x, y + 1 + k, z, GOLD[x & 1]);
      const X = Math.abs(x); if (k > 1 && k < 18 && X < 13) { v.set(x, y + 1, z, "#8a2430"); if (X < 12) { const line = k % 4, note = line === 2 && X > 2 && X < 11 && hash(x, k, 3) > 0.4; v.set(x, y + 2, z, X < 1 ? "#cdbb92" : note ? "#3a2a22" : line === 0 && X > 1 && X < 11 ? (hash(x, k, 5) > 0.93 ? "#c02a38" : "#c89a7a") : pick(["#fbf4e2", "#f6eed8"], x >> 1, k)); if (X > 1 && X < 10) v.set(x, y + 3, z, v.m.size && note ? "#3a2a22" : line === 0 ? "#c89a7a" : "#fdf8ea"); } } } }
    for (let k = 0; k < 13; k++) { v.set(1, 32 - Math.min(k, 3) - k, 9 + (k < 2 ? k : 1), k > 10 ? "#e4b850" : "#c02a38"); v.set(2, 32 - Math.min(k, 3) - k, 9 + (k < 2 ? k : 1), k > 10 ? "#e4b850" : "#c02a38"); }
    return v;
  };
  PROPS["song-stand"] = asProp(songVox, 0.02);
  // ───────── the lighthouse on its rocks: white and red bands, a gallery, the lamp under a little dome ─────────
  const lightVox = () => {
    const v = new Vox();
    for (let x = -14; x <= 14; x++) for (let z = -11; z <= 11; z++) { const h = Math.round(7 * (1 - Math.hypot(x / 14, z / 11) ** 2) + (hash(x >> 1, z >> 1) - 0.5) * 3); for (let y = 0; y < h; y++) v.set(x, y, z, y === h - 1 && hash(x, z, 3) > 0.6 ? "#7a9a5e" : pick(["#8e8a86", "#827e7a", "#9a9690", "#76726e"], x >> 1, y >> 1, z >> 1)); }
    for (let y = 4; y < 46; y++) { const r = 5.8 - (y - 4) * 0.052, band = Math.floor((y - 4) / 8.4) % 2; for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, band ? pick(["#d8433a", "#cf3b33", "#e04d42"], x >> 1, y >> 1, z >> 1) : pick(["#fbf8f0", "#f2eee4"], x >> 1, y >> 1, z >> 1)); }
    v.box(-1, 5, 5, 1, 11, 6, "#3a5a8a"); for (const y of [18, 27, 36]) v.box(0, y, 4, 0, y + 2, 5, "#ffd98a");
    for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, z); if (d <= 6) v.set(x, 46, z, "#4a4e58"); if (d <= 6 && d > 5) { if ((x + z) % 2 === 0) v.set(x, 47, z, "#4a4e58"); v.set(x, 48, z, "#4a4e58"); } if (d <= 3.2) for (let y = 47; y < 53; y++) v.set(x, y, z, d > 2.4 && (x === 0 || z === 0) ? "#4a4e58" : "#fff0b0"); for (let k = 0; k < 4; k++) if (d <= 4.4 - k * 1.2) v.set(x, 53 + k, z, "#d8433a"); }
    v.box(0, 57, 0, 0, 58, 0, "#e4b850"); return v;
  };
  PROPS["harbor-lighthouse"] = asProp(lightVox, 0.03);

  // ───────── the harbor outside the window ─────────
  /** Sea, sky, lighthouse, boats and village behind a back wall. Returns set(k, idle): k 0 night, about 0.45 sunrise, 1 morning. `sunX`: where the sun comes up. */
  function harbor(THREE, scene, { sunX = -5, moonX = sunX, shift = 0 } = {}) {
    const g = new THREE.Group(); g.scale.setScalar(0.5); g.position.set(0.15 + shift, 0.82, 1.8); scene.add(g);   // drawn far away, then shrunk toward the eye: the camera sees no further than 60 m
    const C = (h) => new THREE.Color(h), three = (a, b, c, k, out) => (k < 0.45 ? out.lerpColors(a, b, smooth(k / 0.45)) : out.lerpColors(b, c, smooth((k - 0.45) / 0.55)));
    const SKY = [["#5a5fa8", "#ffc890", "#d8f0fc"], ["#2c3580", "#f7a48c", "#a4dafa"], ["#121848", "#7f86cc", "#5cb0ee"]].map((r) => r.map(C)), u = { a: { value: C("#000") }, b: { value: C("#000") }, c: { value: C("#000") } };
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(150, 60), new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, vertexShader: "varying float y; void main(){ y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 a; uniform vec3 b; uniform vec3 c; varying float y; void main(){ float h = (y + 12.0) / 6.0; vec3 q = h < 1.0 ? mix(a, b, smoothstep(0.0, 1.0, h)) : mix(b, c, smoothstep(0.0, 1.0, (h - 1.0) / 1.2)); gl_FragColor = vec4(q, 1.0); }" }));
    sky.position.set(0, 12, -62); sky.renderOrder = -10; sky.userData.ignoreBounds = true; g.add(sky);
    const m4 = new THREE.Matrix4(), stars = [0, 1].map((s) => { const n = 90, q = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: s ? "#ffe9b8" : "#ffffff", transparent: true, depthWrite: false, fog: false }), n); for (let i = 0; i < n; i++) { const r = 0.1 + hash(i, s, 3) * 0.16; m4.makeScale(r, r, 0.05); m4.setPosition(-32 + hash(i, s, 1) * 64, 1.5 + hash(i, s, 2) * 20, -61.5); q.setMatrixAt(i, m4); } q.frustumCulled = false; q.renderOrder = -9; q.userData.ignoreBounds = true; g.add(q); return q; });
    // all that is out there, in its own colors, darker or warmer with the hour
    const tint = [], add = (L, night, dawn, day = "#ffffff") => { const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, fog: false }); m.userData.ignoreBounds = true; tint.push([m.material, C(night), C(dawn), C(day)]); g.add(m); return m; };
    const LY = -2.2, sea = fineLayer(0.5); for (let x = -110; x < 110; x++) for (let z = -122; z < -21; z++) sea.set(x, Math.round(LY / 0.5), z, pick(z < -70 ? ["#4a90c8", "#4488c0", "#5098cf"] : z < -40 ? ["#4a9acc", "#56a4d4", "#4291c4"] : ["#5aaed4", "#66b8da", "#50a4cc"], x >> 2, z)); { const m = add(sea, "#33458c", "#d9a0a8"); root.LessonCore.voxels.liveWater(THREE, m, { deep: "#3f8cc4", light: "#66b8da", fine: 0.5 }); m.material.fog = false; tint[tint.length - 1][0] = m.material; }
    const N = 150, sparkle = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, fog: false }), N); sparkle.frustumCulled = false; sparkle.userData.ignoreBounds = true; g.add(sparkle);
    const land = fineLayer(0.25), town = fineLayer(0.12), lamps = fineLayer(0.12); for (const [x, z, w, d, h, c] of [[15, -44, 11, 5, 4.4, "#6fa468"], [25, -40, 10, 6, 6.2, "#5f9660"], [-25, -52, 12, 4, 3.6, "#8ab49a"]]) land.ball(x, LY, z, w, h, d, (p, q, r) => mix(c, 0.06)(p >> 2, q >> 1, r >> 2)); add(land, "#2b3a70", "#c89aa8").position.y = -0.07;
    // the village on the shore, white houses with red roofs, its church with a bell tower
    const house = (x, y, z, w, h, d, roof, lit) => { town.box(x, y - 1, z, x + w, y + h, z + d, (p, q, r) => mix("#f8f2e6", 0.04)(p >> 1, q >> 1, r >> 1)); for (let k = 0; k < Math.round(w / 0.24); k++) town.box(x - 0.12 + k * 0.12, y + h + k * 0.12, z - 0.12, x + w + 0.12 - k * 0.12, y + h + k * 0.12 + 0.12, z + d + 0.12, mix(roof, 0.08)); for (let k = 0; k < 2; k++) (lit ? lamps : town).box(x + w * (0.18 + k * 0.42), y + h * 0.4, z + d, x + w * (0.18 + k * 0.42) + 0.24, y + h * 0.4 + 0.36, z + d + 0.12, lit ? "#ffd070" : "#5a7a9a"); };
    for (let i = 0; i < 11; i++) house(5.4 + (i % 6) * 1.75 + hash(i, 1) * 0.4 + (i > 5 ? 1.4 : 0), LY + 0.7 + (i > 5 ? 1.5 : 0) + hash(i, 2) * 0.3, -36 - (i > 5 ? 2.6 : 0), 1.25 + hash(i, 3) * 0.3, 0.95 + hash(i, 4) * 0.35, 1.1, ["#c85a3a", "#b84e34", "#d06a44"][i % 3], hash(i, 5) > 0.25);
    { const x = 9.6, y = LY + 1.9, z = -37.6; house(x, y, z, 2.0, 1.5, 1.6, "#4a6a9a", true); town.box(x - 1.0, y - 1, z + 0.2, x - 0.1, y + 3.0, z + 1.1, mix("#fbf6ec", 0.04)); for (let k = 0; k < 5; k++) town.box(x - 1.06 + k * 0.1, y + 3.0 + k * 0.2, z + 0.14 + k * 0.1, x - 0.04 - k * 0.1, y + 3.2 + k * 0.2, z + 1.16 - k * 0.1, "#4a6a9a"); lamps.box(x - 0.7, y + 2.1, z + 1.1, x - 0.4, y + 2.6, z + 1.2, "#ffd070"); town.box(x - 0.61, y + 4.0, z + 0.6, x - 0.49, y + 4.9, z + 0.72, "#f0c860"); town.box(x - 0.85, y + 4.5, z + 0.6, x - 0.25, y + 4.62, z + 0.72, "#f0c860"); }
    add(town, "#4a5698", "#f2b8a8"); const lm = add(lamps, "#ffffff", "#ffe0b0", "#9ab4cc");
    // the lighthouse on its rocks, with its slow light
    const TX = -8.4, TZ = -27, S = 0.085, lh = fineLayer(S); copyInto(lh, lightVox(), 0, 0, 0); const tower = add(lh, "#7078b4", "#ffc8b0"); tower.position.set(TX, LY + 0.1, TZ); const beamY = LY + 0.1 + 50 * S, lamp = glowAt(THREE, g, TX, beamY, TZ + 0.5, 5.2, 0, "#ffe6a0", 0);
    const beamMat = new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }", fragmentShader: "uniform float amt; varying vec2 vUv; void main(){ float e = 1.0 - abs(vUv.y - 0.5) * 2.0; float a = e * pow(1.0 - vUv.x, 1.3) * amt; gl_FragColor = vec4(vec3(1.0,0.92,0.66) * a, a); }", transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const beam = new THREE.Group(); beam.position.set(TX, beamY, TZ); g.add(beam); for (const s of [0, Math.PI]) { const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, -0.12, 0, 13, -1.0, 0, 13, 1.0, 0, 0, 0.12, 0]), 3)); ge.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); ge.setIndex([0, 1, 2, 0, 2, 3]); const b = new THREE.Mesh(ge, beamMat); b.rotation.y = s; b.userData.ignoreBounds = true; beam.add(b); }
    // two sailboats, rocking a little
    const boats = [[1.6, -25, 0.1, ["#fbf6ea", "#f4eddc"], "#c8433a"], [-2.6, -40, 0.12, ["#f0a040", "#e8963a"], "#3a5a9a"]].map(([x, z, s, sail, hull], n) => { const L = fineLayer(s); for (let i = -9; i <= 9; i++) for (let y = 0; y < 4; y++) for (let k = -2; k <= 2; k++) if (Math.abs(i) <= 6 + y && Math.abs(k) <= 2 - (Math.abs(i) > 6 ? 1 : 0)) L.set(i, y, k, y === 3 ? "#f8f0dc" : hull); for (let y = 4; y < 27; y++) L.set(0, y, 0, "#7a5232"); for (let y = 6; y < 26; y++) { for (let i = 1; i < (26 - y) * 0.52 + 1; i++) L.set(i + 1, y, 0, sail[(y >> 2) & 1]); for (let i = 1; i < (24 - y) * 0.36; i++) L.set(-i - 1, y, 0, sail[(y >> 2) & 1]); } const m = add(L, "#5c68ac", "#ffccb0"); m.position.set(x, LY + 0.45, z); return { m, x, n }; });
    const puffs = [[-10, 9.6, 1.5], [3, 11.2, 1.1], [13, 8.6, 1.4]].map(([x, y, s], n) => { const L = fineLayer(0.3); for (const [d, e, r] of [[0, 0, 1], [1.2, -0.12, 0.74], [-1.2, -0.15, 0.68], [0.4, 0.4, 0.7]]) L.ball(d * s, e * s, 0, r * s * 1.1, r * s * 0.52, r * s * 0.5, "#ffffff"); const m = add(L, "#39427e", "#ffd2b4"); m.position.set(x, y, -56); m.userData.cloud = true; return { m, x, n }; });
    // the sun and the moon
    const disc = (color, r) => { const L = fineLayer(0.22); L.ball(0, 0, 0, r, r, 0.3, color); const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); m.userData.ignoreBounds = true; g.add(m); return m; };
    const sun = disc((x, y) => (Math.hypot(x, y) > 9 ? "#ffd070" : Math.hypot(x, y) > 5 ? "#ffe08a" : "#fff0b8"), 2.6), sunG = glowAt(THREE, g, sunX, 0, -58, 26, 0, "#ffb868", 0), moon = disc((x, y) => (Math.hypot(x + 3, y - 2) < 2.4 || Math.hypot(x - 3, y + 3) < 1.9 ? "#e4dec6" : "#fdf8e4"), 1.7), moonG = glowAt(THREE, g, moonX, 0, -58, 11, 0, "#b8ccff", 0);
    const seaC = [C("#dfe6ff"), C("#ffd890"), C("#ffffff")];
    const show = (k, idle) => {
      ["a", "b", "c"].forEach((n, i) => three(...SKY[i], k, u[n].value)); for (const [m, a, b, c] of tint) three(a, b, c, k, m.color);
      stars.forEach((s, i) => { s.visible = k < 0.4; s.material.opacity = (1 - smooth(k / 0.38)) * (0.78 + 0.22 * Math.sin(idle * (0.8 + i * 0.5) + i * 2)); });
      const sy = -5.4 + smooth(k * 1.02) * 12.6; sun.position.set(sunX, sy, -59); sun.visible = k > 0.02; sunG.position.set(sunX, sy, -58.4); sunG.material.uniforms.amt.value = 0.95 * smooth(k / 0.3) * (1 - 0.35 * k);
      const my = 6.9 - smooth(k / 0.5) * 3; moon.position.set(moonX, my, -60); moon.visible = k < 0.3; moon.scale.setScalar(1); moonG.position.set(moonX, my, -59.5); moonG.material.uniforms.amt.value = 0.55 * (1 - smooth(k / 0.3)); moon.material.transparent = true; moon.material.opacity = 1 - smooth(k / 0.3);
      three(...seaC, k, sparkle.material.color); sparkle.material.opacity = 0.55 + 0.35 * Math.sin(Math.min(1, k / 0.5) * Math.PI); const px = k < 0.24 ? moonX : sunX;
      for (let i = 0; i < N; i++) { const d = hash(i, 1), z = -58 + d * 46, tw = Math.max(0, Math.sin(idle * (0.8 + hash(i, 4)) + i * 2.4)), w = (0.35 + hash(i, 3) * 0.9) * tw; const wide = 1.2 + d * 1.5; m4.makeScale(Math.max(0.001, w), 0.04, Math.max(0.001, 0.22 * tw)); m4.setPosition(px * (1 - d * 0.8) + (hash(i, 2) - 0.5) * 2 * wide, LY + 0.75, z); sparkle.setMatrixAt(i, m4); } sparkle.instanceMatrix.needsUpdate = true;
      const night = 1 - smooth(k / 0.4); lamp.material.uniforms.amt.value = night * (0.75 + 0.25 * Math.cos(idle * 0.5)); beamMat.uniforms.amt.value = night * 0.42; beam.rotation.y = idle * 0.25; lm.visible = true;
      boats.forEach(({ m, x, n }) => { m.rotation.z = Math.sin(idle * 0.9 + n * 2) * 0.04; m.position.x = x + Math.sin(idle * 0.05 + n * 2) * 0.7; }); puffs.forEach(({ m, x, n }) => { m.position.x = x + Math.sin(idle * 0.03 + n) * 1.2; });
    };
    show(0, 0); return show;
  }

  /** A room's walls, floor, beams and its wide window. `face(u, y)`: the color of a wall block (5 cm); window from x a to b, y 1.0 to 2.4. */
  const Y0 = 1.0, Y1 = 2.4;
  function shell(THREE, scene, { X = 3.2, Z = -2.4, H = 3.1, a, b, face, cloth, floor }) {
    const A = fineLayer(0.05), P = fineLayer(0.025);
    A.box(-X - 0.2, -0.05, Z - 0.2, X + 0.2, 0, 4.6, floor);
    A.box(-X - 0.2, 0, Z - 0.2, X + 0.2, H, Z, (x, y) => face(x, y, 0)); for (const s of [-1, 1]) A.box(s < 0 ? -X - 0.2 : X, 0, Z, s < 0 ? -X : X + 0.2, H, 4.6, (x, y, z) => face(z + 5, y, 1));
    A.box(-X, 0, Z, X, 0.15, Z + 0.05, "#fbf8f0");
    A.box(-X - 0.2, H, Z - 0.2, X + 0.2, H + 0.1, 4.6, (x, y, z) => (mod(x, 6) === 0 ? "#d8cfbc" : "#efe8d8")); for (const z of [-1.7, -0.5, 0.7, 1.9, 3.1]) A.box(-X, H - 0.2, z, X, H, z + 0.2, (x, y, c) => pick(OAK, x >> 3, y, c >> 1));
    A.cut(a, Y0, Z - 0.3, b, Y1, Z + 0.1);
    for (const [x0, y0, x1, y1] of [[a - 0.1, Y0, a, Y1], [b, Y0, b + 0.1, Y1], [a - 0.15, Y1, b + 0.15, Y1 + 0.15]]) A.box(x0, y0, Z, x1, y1, Z + 0.05, "#ffffff"); A.box(a - 0.15, Y0 - 0.1, Z - 0.1, b + 0.15, Y0, Z + 0.2, (x, y) => (y === 19 ? "#ffffff" : "#e8e4da"));
    const n = 3; for (let i = 1; i < n; i++) { const x = a + ((b - a) * i) / n; P.box(x - 0.025, Y0, Z - 0.1, x + 0.025, Y1, Z - 0.05, "#fdfcf8"); } P.box(a, Y0 + 0.9, Z - 0.095, b, Y0 + 0.95, Z - 0.055, "#fdfcf8");
    for (const s of [-1, 1]) for (let u = 0; u < 15; u++) for (let y = P.r(Y0 - 0.4); y < P.r(Y1 + 0.22); y++) { const t = (y * 0.025 - Y0 + 0.4) / (Y1 - Y0 + 0.62), w = 7 + 7 * Math.abs(t - 0.36) ** 0.8 * 1.5; if (u > w) continue; const x = (s < 0 ? a : b) + s * 0.24 - s * u * 0.025, d = 3 + Math.round(Math.sin(u * 1.25) * 1.3), tie = Math.abs(t - 0.36) < 0.02; for (let k = 0; k < 2; k++) P.set(P.r(x), y, P.r(Z + 0.06) + d + k, tie ? "#e8c25a" : cloth(u, y)); }
    P.box(a - 0.36, Y1 + 0.2, Z + 0.1, b + 0.36, Y1 + 0.24, Z + 0.14, "#a87440"); for (const x of [a - 0.4, b + 0.36]) P.box(x, Y1 + 0.175, Z + 0.075, x + 0.05, Y1 + 0.265, Z + 0.165, "#e0b44a");
    return { A, P };
  }
  const boards = (x, y, z) => { const b = Math.floor(x / 5), e = mod(z + b * 17, 36) === 0; return mod(x, 5) === 0 || e ? "#94683e" : pick(["#c99a66", "#c0915c", "#d1a472", "#b98a55"], b, Math.floor((z + b * 17) / 36)); };
  /** The window's sunlight on the floor: panes of warm light, stretched toward us. */
  function sunPatch(THREE, scene, { a, b, x0, z0, z1, y = 0.045 }) {
    const mats = new THREE.MeshBasicMaterial({ color: "#ffd890", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), w = (b - a) / 3, pos = [], idx = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const l = a + i * w + 0.05, r = a + (i + 1) * w - 0.05, za = z0 + (z1 - z0) * (j ? 0.66 : 0), zb = z0 + (z1 - z0) * (j ? 1 : 0.62), sh = (z) => x0 * (z - z0), n = pos.length / 3; pos.push(l + sh(za), y, za, r + sh(za), y, za, r + sh(zb), y, zb, l + sh(zb), y, zb); idx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const m = new THREE.Mesh(g, mats); m.userData.ignoreBounds = true; m.renderOrder = 2; scene.add(m); return (k) => { mats.opacity = k; m.visible = k > 0.01; };
  }

  // ───────── the bed: oak with a carved shell, white pillow, a quilt of waves and little boats. Head at -x ─────────
  const BL = 42, BW = 22, BT = 10;                                              // in blocks of 5 cm: length, width, the mattress top
  const wave = (u, w) => { const k = Math.floor(w / 5), p = mod(w + Math.round(1.4 * Math.sin((u + k * 4) * 0.7)), 5); return p === 0 ? "#fdf8ea" : ["#3f86b8", "#f0835e", "#5cb0b4", "#f6c65a", "#2f6a9e"][mod(k, 5)]; };
  const bedVox = (v = new Vox()) => {
    const W = (x, y, z) => pick(OAK, x >> 1, y >> 2, z >> 3);
    for (const [x0, x1, h] of [[0, 1, 21], [BL, BL + 1, 14]]) { for (let z = 0; z <= BW; z++) { const top = h - Math.round(4 * (Math.abs(z - BW / 2) / (BW / 2)) ** 2.2); for (let y = 3; y <= top; y++) for (let x = x0; x <= x1; x++) v.set(x, y, z, y === top ? "#a8743f" : W(x, y, z)); } for (const z of [0, BW]) { v.box(x0, 0, z - (z ? 1 : 0), x1, h - 1, z + (z ? 0 : 1), W); v.box(x0, h, z - (z ? 1 : 0), x1, h + 1, z + (z ? 0 : 1), "#e8c078"); } }
    for (let a = -4; a <= 4; a++) for (let y = 0; y < 5; y++) if (Math.hypot(a, y) < 4.6) v.set(2, 15 + y, BW / 2 + a, mod(Math.round(Math.atan2(y + 0.3, a) * 4), 2) ? "#f4d8a0" : "#dcb070");   // the shell
    v.box(2, 4, 1, BL - 1, 6, BW - 1, W); v.box(2, 7, 1, BL - 1, BT - 1, BW - 1, (x, y) => (y === 8 ? "#e4e8ee" : "#fbfaf6"));
    return v;
  };
  const quiltVox = (v, L0 = 15) => { for (let x = L0; x < BL; x++) for (let z = 1; z < BW; z++) v.set(x, BT, z, x < L0 + 3 ? (x === L0 + 2 ? "#e8e2d2" : "#fffdf6") : wave(z + 2, x)); for (let x = L0; x < BL; x++) for (let y = 4; y <= BT; y++) v.set(x, y, BW, y === 4 ? "#fdf8ea" : x < L0 + 3 ? "#fffdf6" : wave(BW + 2 + BT - y, x)); return v; };
  const pillowVox = (v) => { for (let x = 3; x <= 11; x++) for (let z = 3; z <= BW - 3; z++) { const e = Math.min(x - 3, 11 - x, z - 3, BW - 3 - z); for (let y = 0; y < (e < 1 ? 1 : 2); y++) v.set(x, BT + y, z, e === 1 && y ? "#cfe4ee" : "#ffffff"); } return v; };
  /** The quilt over a sleeper: it rises gently over the body. */
  const humpVox = (hump) => { const HX0 = 18; for (let x = HX0; x < BL; x++) for (let z = 1; z < BW; z++) { const bx = clamp((36 - x) / 5), d = Math.abs(z - 11) / 9.5, h = x < BL ? Math.round(9 * smooth(bx) * Math.sqrt(Math.max(0, 1 - d ** 3.4))) : 0; for (let y = Math.max(0, h - 3); y <= h; y++) hump.set(x, BT + y, z, x < HX0 + 3 ? (x === HX0 + 2 ? "#e8e2d2" : "#fffdf6") : wave(z + 2 + h, x)); } for (let x = HX0; x < BL; x++) for (let y = 4; y <= BT; y++) hump.set(x, y, BW, y === 4 ? "#fdf8ea" : x < HX0 + 3 ? "#fffdf6" : wave(BW + 2 + BT - y, x)); return hump; };
  const centered = (v) => { const o = new Vox(); for (const [x, y, z, c] of v.m.values()) o.set(x - 21, y, z - 11, c); return o; };
  PROPS["cozy-bed"] = asProp(() => centered(pillowVox(quiltVox(bedVox()))), 0.05);
  PROPS["cozy-bed-tucked"] = asProp(() => centered(pillowVox(humpVox(bedVox()))), 0.05);                       // the quilt over somebody asleep

  SETS["harbor-bedroom"] = function (THREE, scene) {
    scene.background = new THREE.Color("#10163e");
    const Z = -2.4, a = -0.5, b = 1.5, X = 3.2, WALL = ["#a9d8cc", "#a3d3c6", "#b0ddd2"];
    const face = (u, y, side) => { if (y < 20) return y === 19 ? "#ffffff" : y === 18 ? "#e0ddd2" : mod(u, 5) === 0 ? "#dedace" : "#faf7ee";                                      // white boards, sea-green above, a border of waves
      if (y >= 52 && y < 58) { const s = y - 52, w = mod(u, 12), c = w < 6 ? Math.round(3 * Math.sin((w / 6) * Math.PI)) : 0; return s === 0 || s === 5 ? "#ffffff" : s <= c + (w === 9 ? 1 : 0) ? "#3f86b8" : "#d8f0ee"; }
      if (y > 58) return "#f6f3ea"; const p = Math.floor(u / 12), q = Math.floor(y / 9), i = mod(u, 12) - 6, j = mod(y, 9) - 4; if ((p + q) & 1 && y < 50 && ((Math.abs(i) === 1 && j === 1) || (Math.abs(i) === 2 && j === 1) || (i === 0 && j === 0) || (Math.abs(i) === 3 && j === 0))) return "#e6f6f0"; return pick(WALL, u >> 1, y >> 1, side); };
    const { A, P } = shell(THREE, scene, { X, Z, a, b, face, floor: boards, cloth: (u, y) => (mod(y, 14) < 4 ? "#f0835e" : pick(["#fbf6ea", "#f6f0e2"], u >> 1, y >> 4)) });
    const view = harbor(THREE, scene, { sunX: -2.5, moonX: -6.5, shift: 0 });
    // the bed along the back wall
    const BX = -3.05, BZ = -2.25, bed = fineLayer(0.05); { const v = pillowVox(bedVox()); for (const [x, y, z, c] of v.m.values()) bed.set(x, y, z, c); } const bm = bed.mesh(THREE); bm.position.set(BX, 0.002, BZ); scene.add(bm);
    const quilt = (v) => { const L = fineLayer(0.05); for (const [x, y, z, c] of v.m.values()) L.set(x, y, z, c); const m = L.mesh(THREE); m.position.set(BX + 0.003, 0.005, BZ + 0.003); scene.add(m); return m; }, flat = quilt(quiltVox(new Vox(), 15));
    // the quilt over a sleeper: it rises gently over the body
    const tucked = quilt(humpVox(new Vox())); tucked.position.x += 0.004; tucked.position.y += 0.004; tucked.position.z += 0.004; tucked.visible = false;
    // over the bed: a crucifix, and Mary with Jesus
    const cx = -2.42, cy = 2.02; P.box(cx - 0.035, cy - 0.35, Z, cx + 0.035, cy + 0.25, Z + 0.05, "#6a4226"); P.box(cx - 0.2, cy + 0.05, Z, cx + 0.2, cy + 0.12, Z + 0.05, "#6a4226"); P.box(cx - 0.025, cy - 0.22, Z + 0.05, cx + 0.025, cy + 0.05, Z + 0.075, "#d8b088"); P.box(cx - 0.15, cy + 0.05, Z + 0.05, cx + 0.15, cy + 0.1, Z + 0.075, "#d8b088"); P.box(cx - 0.025, cy + 0.1, Z + 0.05, cx + 0.025, cy + 0.17, Z + 0.075, "#4a2c18"); P.box(cx - 0.025, cy - 0.1, Z + 0.075, cx + 0.025, cy - 0.05, Z + 0.1, "#f4efe2");
    if (PROPS["theotokos-icon"]) { const i = PROPS["theotokos-icon"](THREE, { spec: { v: 0.0118 } }).group; i.position.set(-1.45, 1.46, Z + 0.03); scene.add(i); }
    // the little table by the bed: a lamp, a book of Bible stories, a shell
    const TX = -2.72, TZ = -0.72; A.box(TX - 0.25, 0.1, TZ - 0.2, TX + 0.25, 0.5, TZ + 0.2, (x, y) => (y === 9 || y === 2 ? "#e8785a" : y === 6 ? "#d86a4e" : "#f0906c")); for (const x of [-0.25, 0.2]) for (const z of [-0.2, 0.15]) A.box(TX + x, 0, TZ + z, TX + x + 0.05, 0.1, TZ + z + 0.05, OAK[1]); A.box(TX - 0.3, 0.5, TZ - 0.25, TX + 0.3, 0.55, TZ + 0.25, (x, y, z) => pick(OAK, x >> 2, 1, z >> 1)); P.box(TX - 0.025, 0.32, TZ + 0.2, TX + 0.025, 0.37, TZ + 0.23, "#f0c860");
    const lampV = fineLayer(0.025); for (let y = 0; y < 9; y++) { const r = y < 2 ? 3.4 : y < 7 ? 2.6 - Math.abs(y - 4) * 0.35 : 1; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= r) lampV.set(x, y, z, y < 2 ? "#d8a840" : pick(["#3f86b8", "#4a92c4"], x, y, z)); } { const m = lampV.mesh(THREE); m.position.set(TX - 0.08, 0.552, TZ - 0.04); scene.add(m); }
    const shadeV = fineLayer(0.025); for (let y = 0; y < 9; y++) { const r = 7 - y * 0.36; for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d <= r && d > r - 1.5) shadeV.set(x, y, z, y === 0 || y === 8 ? "#f0835e" : "#fff0c8"); } } const shade = shadeV.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#c89048") } }); shade.position.set(TX - 0.08, 0.79, TZ - 0.04); scene.add(shade); const halo = glowAt(THREE, scene, TX - 0.08, 0.92, TZ - 0.04, 1.9, 0.5, "#ffc070");
    P.box(TX + 0.08, 0.55, TZ + 0.0, TX + 0.25, 0.6, TZ + 0.2, (x, y) => (y === P.r(0.55) ? "#fbf4e2" : "#8a2f4a")); P.box(TX + 0.15, 0.6, TZ + 0.05, TX + 0.175, 0.62, TZ + 0.16, "#f0c860"); P.box(TX + 0.11, 0.6, TZ + 0.06, TX + 0.215, 0.62, TZ + 0.085, "#f0c860");
    // right: a blue chest of drawers with a model ship, shells in a jar, a globe; a shelf of books over it; a kite on the wall
    const DX = 1.95, DW = 1.1, DZ = Z + 0.05; A.box(DX, 0.1, DZ, DX + DW, 0.9, DZ + 0.45, (x, y) => { const u = mod(x - A.r(DX), 11), r = mod(y - 2, 5); return r === 4 ? "#3a6e98" : u === 0 || u === 10 ? "#447ca8" : pick(["#5a96c2", "#5490bc"], x >> 1, y >> 1); }); for (const x of [DX, DX + DW - 0.1]) A.box(x, 0, DZ + 0.3, x + 0.1, 0.1, DZ + 0.45, "#3a6e98"); A.box(DX - 0.05, 0.9, DZ, DX + DW + 0.05, 0.95, DZ + 0.5, (x, y, z) => pick(OAK, x >> 3, 2, z >> 2)); for (const i of [0, 1]) for (const j of [0, 1, 2]) P.box(DX + 0.25 + i * 0.55, 0.22 + j * 0.25, DZ + 0.45, DX + 0.31 + i * 0.55, 0.28 + j * 0.25, DZ + 0.48, "#f0c860");
    const ship = fineLayer(0.02), SY = 0.96; for (let i = -15; i <= 15; i++) for (let y = 0; y < 7; y++) for (let k = -4; k <= 4; k++) if (Math.abs(i) <= 9 + y && Math.abs(k) <= 2 + y * 0.35 - Math.max(0, Math.abs(i) - 9) * 0.4) ship.set(i, y + 3, k, y === 6 ? "#e8c890" : y === 4 ? "#fbf6ea" : pick(["#8a4a2a", "#94522f"], i >> 2, y)); ship.box(-0.2, 0, -0.06, 0.2, 0.02, 0.06, "#5a361c"); for (const s of [-0.12, 0.12]) ship.box(s - 0.01, 0.02, -0.04, s + 0.01, 0.06, 0.04, "#5a361c"); for (const [mx, h] of [[-6, 24], [5, 28]]) { for (let y = 10; y < 10 + h; y++) ship.set(mx, y, 0, "#5a361c"); for (const [y0, w, n] of [[13, 6, 8], [23, 4.6, h > 25 ? 8 : 6]]) for (let y = 0; y < n; y++) for (let i = -w; i <= w; i++) ship.set(mx + Math.round(i), y0 + y, 1 + (Math.abs(i) < w - 1 && y > 0 && y < n - 1 ? 1 : 0), Math.abs(i) < 1 || Math.abs(y - n / 2) < 1 ? "#d8433a" : "#fdf8ea"); ship.box((mx + 0) * 0.02, (10 + h) * 0.02, 0, (mx + 4) * 0.02, (12 + h) * 0.02, 0.02, "#3f86b8"); }
    { const m = ship.mesh(THREE); m.position.set(DX + 0.4, SY - 0.006, DZ + 0.26); m.rotation.y = -0.15; scene.add(m); }
    P.ball(DX + 0.88, SY + 0.17, DZ + 0.24, 0.12, 0.12, 0.12, (x, y, z) => (hash(x >> 2, y >> 1, z >> 1) > 0.55 ? "#7ab858" : "#4a96cc")); P.box(DX + 0.86, SY, DZ + 0.22, DX + 0.9, SY + 0.06, DZ + 0.26, "#c89a3a"); P.box(DX + 0.8, SY - 0.01, DZ + 0.16, DX + 0.96, SY + 0.015, DZ + 0.32, "#c89a3a");
    A.box(DX + 0.05, 1.75, Z, DX + 1.0, 1.8, Z + 0.25, OAK[0]); for (let x = DX + 0.09, i = 0; x < DX + 0.68; i++) { const w = 0.05 + Math.floor(hash(i, 6) * 3) * 0.025, h = 0.22 + hash(i, 7) * 0.12, c = ["#d8433a", "#3f86b8", "#f6c65a", "#5cb0b4", "#8a4a8a", "#fbf6ea"][i % 6]; P.box(x, 1.8, Z + 0.03, x + w - 0.005, 1.8 + h, Z + 0.2, (p, y) => (y === P.r(1.86) ? "#fff2c8" : c)); x += w; } P.ball(DX + 0.84, 1.88, Z + 0.12, 0.07, 0.09, 0.07, mix("#f0906c", 0.06)); for (let i = 0; i < 9; i++) P.ball(DX + 0.84 + Math.cos(i * 2.4) * 0.07, 2.0 + hash(i, 2) * 0.1, Z + 0.12 + Math.sin(i * 2.4) * 0.05, 0.035, 0.04, 0.035, pick(LEAF, i, 1));
    // the rug: a round braid of sea colors; a toy boat and a ball by the wall
    const R = fineLayer(0.05); for (let x = -28; x <= 28; x++) for (let z = -18; z <= 18; z++) { const d = Math.hypot(x / 1.5, z), k = Math.floor(d / 2.2); if (d <= 18) R.set(x, 0, z, mod(Math.round(Math.atan2(z, x / 1.5) * (k + 1) * 2), 5) === 0 ? "#fdf8ea" : ["#3f86b8", "#f6e2b8", "#5cb0b4", "#f0835e"][k % 4]); } { const m = R.mesh(THREE, { cast: false }); m.position.set(0.35, -0.03, -0.25); scene.add(m); }
    P.ball(2.55, 0.17, -0.9, 0.17, 0.17, 0.17, (x, y, z) => ["#d8433a", "#fdf8ea", "#3f86b8", "#f6c65a"][mod(Math.floor((Math.atan2(z * 0.025 + 0.9, x * 0.025 - 2.55) / Math.PI) * 4 + 8), 4)]);
    scene.add(aside(A.mesh(THREE)), P.mesh(THREE));
    const hemi = new THREE.HemisphereLight("#a8b4f0", "#6a5c70", 0.6), key = overhead(THREE, scene, "#d8dcff", 0.24, [1.0, 9, 3.4], [0, 0, -0.8]), warm = new THREE.PointLight("#ffc07a", 0.95, 5.6, 1.2), fill = new THREE.PointLight("#ffdcae", 0.42, 8, 1.2), moon = new THREE.PointLight("#a8c0ff", 0.4, 3.6, 1.3); scene.add(hemi); warm.position.set(TX + 0.55, 1.45, TZ + 0.55); fill.position.set(0.4, 1.9, 2.8); moon.position.set(0.5, 1.8, Z + 0.7); scene.add(warm, fill, moon);
    const patch = sunPatch(THREE, scene, { a, b, x0: 0.16, z0: -1.75, z1: 1.35 }), c = (h) => new THREE.Color(h), HS = [c("#a8b4f0"), c("#fff4e2")], HG = [c("#6a5c70"), c("#c8a888")], KC = [c("#d8dcff"), c("#ffe6b8")], FC = [c("#ffdcae"), c("#fff0d8")], MC = [c("#a8c0ff"), c("#ffd08a")]; let d = 0;
    return {
      marks: { wake: at(0.62, -0.95, -0.12), kneel: at(-0.42, -0.62, -0.7), papa: at(0.72, -0.98, -0.62), bed: at(BX + 0.8, BZ + 0.56, Math.PI / 2, 0.55), angel: at(-0.3, -1.72, -0.55) },
      solids: [[BX + 1.07, BZ + 0.56, 2.15, 1.15, 0.6], [TX, TZ, 0.6, 0.5, 0.55], [DX + DW / 2, DZ + 0.23, DW, 0.46, 0.95]], solidNames: ["the bed", "the little table", "the chest of drawers"],
      shots: { wide: { pos: [0.75, 1.75, 3.3], look: [-0.15, 0.82, -1.3] }, sun: { pos: [0.15, 1.5, 2.3], look: [0.45, 0.8, -1.2] }, pray: { pos: [-0.45, 1.45, 2.4], look: [-0.05, 0.42, -1.0] }, rest: { pos: [-1.0, 2.3, 2.35], look: [-1.12, 0.92, -1.7] }, card: { pos: [0.75, 1.9, 4.0], look: [-0.2, 1.35, -1.3] } },
      parts: { "harbor.dawn": { fade: 6, set(k) { d = k; } }, "bed.tucked": { fade: 0.01, set(k) { tucked.visible = k > 0.5; flat.visible = k <= 0.5; } } },
      tick(t, idle) { const k = smooth(d), n = 1 - smooth(d / 0.6); view(d, idle); hemi.color.lerpColors(HS[0], HS[1], k); hemi.groundColor.lerpColors(HG[0], HG[1], k); hemi.intensity = 0.6 + 0.2 * k; key.color.lerpColors(KC[0], KC[1], k); key.intensity = 0.24 + 0.26 * k; warm.intensity = 0.95 * n * (1 + Math.sin(idle * 5) * 0.012); fill.color.lerpColors(FC[0], FC[1], k); moon.color.lerpColors(MC[0], MC[1], k); moon.intensity = 0.4 + 0.45 * k; shade.material.emissiveIntensity = 0.1 + 0.9 * n; halo.material.uniforms.amt.value = 0.5 * n; patch(0.34 * smooth((d - 0.35) / 0.5)); },
    };
  };

  // ───────── breakfast in the same house ─────────
  SETS["harbor-kitchen"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#a4dafa");
    const Z = -2.7, a = -0.95, b = 0.95, X = 3.3, tile = (u, y) => { const i = mod(u, 6), j = mod(y, 6), m = Math.abs(i - 3) + Math.abs(j - 3), k = (Math.floor(u / 6) + Math.floor(y / 6)) & 1; return i === 0 || j === 0 ? "#dfe8ee" : k ? (m < 1 ? "#f6c65a" : m === 2 ? "#3a6ab0" : "#fbfdff") : m === 1 || m === 4 ? "#6a96d0" : "#fbfdff"; };
    const face = (u, y, side) => (side ? (y < 20 ? (y === 19 ? "#ffffff" : mod(u, 5) === 0 ? "#dedace" : "#faf7ee") : pick(["#fbe3a4", "#f8de9a", "#fde8b0"], u >> 1, y >> 1, 2)) : y >= 18 && y < 32 ? tile(u, y - 18) : y === 32 ? "#3a6ab0" : pick(["#fbe3a4", "#f8de9a", "#fde8b0"], u >> 1, y >> 1, 1));
    const check = (x, y, z) => (mod(x, 9) === 0 || mod(z, 9) === 0 ? "#b89a78" : (Math.floor(x / 9) + Math.floor(z / 9)) & 1 ? pick(["#d8845c", "#d07c54"], x >> 3, z >> 3) : pick(["#f2dcb4", "#ecd4a8"], x >> 3, z >> 3));
    const { A, P } = shell(THREE, scene, { X, Z, a, b, face, floor: check, cloth: (u, y) => (mod(u, 4) < 2 && mod(y, 6) < 3 ? "#8ab4e0" : mod(u, 4) < 2 || mod(y, 6) < 3 ? "#c4daf0" : "#fdfcf8") }); const view = harbor(THREE, scene, { sunX: -9, shift: 0 });
    // the counter under the window: white cupboards, a stone top, a sink; the stove on the left with a kettle
    const CZ = Z + 0.55; A.box(-1.5, 0.1, Z, 3.2, 0.85, CZ, (x, y) => { const u = mod(x, 14); return u === 0 ? "#cfc8b8" : u === 2 || u === 12 || y === 4 || y === 14 ? "#e2dccc" : "#fbf8f0"; }); A.box(-1.5, 0, Z, 3.2, 0.1, CZ - 0.1, "#8a7a68"); A.box(-1.5, 0.85, Z, 3.25, 0.92, CZ + 0.05, (x, y, z) => pick(["#b8b4b0", "#aeaaa6", "#c2beba"], x, 1, z)); for (let i = 0; i < 6; i++) P.box(-1.0 + i * 0.7, 0.62, CZ, -0.94 + i * 0.7, 0.67, CZ + 0.03, "#d8a840");
    P.box(-0.02, 0.92, Z + 0.1, 0.04, 1.2, Z + 0.15, "#c8d0d8"); P.box(-0.02, 1.17, Z + 0.1, 0.04, 1.22, Z + 0.32, "#c8d0d8");
    A.box(-2.55, 0, Z, -1.55, 0.92, CZ + 0.05, (x, y) => (y > 16 ? "#3a4048" : y === 16 ? "#d8a840" : x < A.r(-2.4) || x > A.r(-1.75) || y < 3 || y > 13 ? "#b8433a" : y > 6 && y < 11 ? "#3a2420" : "#c84e42")); for (let i = 0; i < 4; i++) P.box(-2.4 + i * 0.22, 0.75, CZ + 0.05, -2.33 + i * 0.22, 0.81, CZ + 0.08, "#f0e8d8");
    const kettle = [-2.05, 0.92, Z + 0.3]; P.ball(kettle[0], 1.05, kettle[2], 0.16, 0.14, 0.15, mix("#4a96b8", 0.05)); P.box(kettle[0] - 0.1, 0.92, kettle[2] - 0.1, kettle[0] + 0.1, 0.96, kettle[2] + 0.1, "#3a7a98"); P.box(kettle[0] - 0.03, 1.19, kettle[2] - 0.03, kettle[0] + 0.03, 1.24, kettle[2] + 0.03, "#2a2a30"); for (let k = 0; k < 6; k++) P.box(kettle[0] + 0.14 + k * 0.02, 1.04 + k * 0.025, kettle[2] - 0.02, kettle[0] + 0.18 + k * 0.02, 1.08 + k * 0.025, kettle[2] + 0.02, "#4a96b8");
    // copper pans over the stove, plates on a shelf, herbs on the sill, a cross over the window, a calendar
    P.box(-2.6, 2.22, Z, -1.5, 2.26, Z + 0.06, "#5a361c"); for (const [x, r] of [[-2.4, 0.14], [-2.05, 0.17], [-1.7, 0.12]]) { P.box(x - 0.02, 2.2 - 0.24, Z + 0.02, x + 0.02, 2.22, Z + 0.05, "#8a5a32"); P.ball(x, 1.98 - r, Z + 0.05, r, r, 0.04, (p, q) => (Math.hypot(p * 0.025 - x, q * 0.025 - 1.98 + r) < r * 0.7 ? "#d88a5a" : "#b8683a")); }
    for (const y of [1.72, 2.2]) { A.box(1.5, y, Z, 2.95, y + 0.05, Z + 0.3, OAK[0]); for (let i = 0; i < 5; i++) { const x = 1.66 + i * 0.28; if (y < 2) P.ball(x, y + 0.17, Z + 0.09, 0.12, 0.12, 0.025, (p, q) => { const d = Math.hypot(p * 0.025 - x, q * 0.025 - y - 0.17); return d > 0.09 ? "#3a6ab0" : d < 0.04 ? "#8ab4e0" : "#fbfdff"; }); else P.box(x - 0.08, y + 0.05, Z + 0.06, x + 0.08, y + 0.26, Z + 0.22, (p, q) => (q > P.r(y + 0.22) ? "#a8743f" : ["#d8433a", "#f6c65a", "#5cb0b4", "#e8e0cc", "#7ab058"][i])); } }
    for (const [x, c] of [[-0.62, 0], [0.66, 4]]) { P.box(x - 0.09, Y0, Z - 0.02, x + 0.09, Y0 + 0.13, Z + 0.14, mix("#c86a3e", 0.06)); P.ball(x, Y0 + 0.22, Z + 0.06, 0.14, 0.11, 0.1, (p, q, r) => (hash(p >> 1, q >> 1, r >> 1) > 0.76 ? BLOOM[c] : pick(LEAF, p, q, r)), 0.25); }
    P.box(-0.025, 2.66, Z, 0.025, 2.98, Z + 0.04, "#7a4a28"); P.box(-0.12, 2.84, Z, 0.12, 2.89, Z + 0.04, "#7a4a28");
    // the table: oak, a runner of blue and white, everything inside its edges
    const TW = 1.3, TZ = -0.7, TD = 0.5, TY = 0.52; A.box(-0.32, 0, -1.72, 0.32, 0.3, -1.28, (x, y) => (y === 5 ? OAK[1] : "#d8433a")); A.box(-TW, TY - 0.07, TZ - TD, TW, TY, TZ + TD, (x, y, z) => pick(OAK, x >> 4, y, z >> 2)); for (const x of [-TW + 0.1, TW - 0.2]) for (const z of [TZ - TD + 0.1, TZ + TD - 0.2]) A.box(x, 0, z, x + 0.1, TY - 0.05, z + 0.1, OAK[3]); const cloth = fineLayer(0.025); for (let x = -48; x < 48; x++) for (let z = -8; z < 9; z++) cloth.set(x, 0, z, Math.abs(z) > 6 ? "#3a6ab0" : mod(x, 8) < 2 && mod(z, 4) < 2 ? "#8ab4e0" : "#fdfcf6"); { const m = cloth.mesh(THREE, { cast: false }); m.position.set(0, TY - 0.0165, TZ); scene.add(m); }
    const TOP = TY + 0.012, prop = (name, x, z, s, ry = 0) => { const q = PROPS[name](THREE, { spec: { size: s } }).group; q.position.set(x, TOP, z); q.rotation.y = ry; scene.add(q); }; prop("pancake-stack", 0, TZ + 0.2, 0.0145); prop("milk-jug", 0.4, TZ + 0.12, 0.0125, 0.3);
    const dish = (slug, x, z, wide, ry) => { const vox = opts.models?.[slug]; if (!vox || !PROPS.model) return; const { group } = PROPS.model(THREE, { spec: { vox, size: Math.min(0.0165, wide / vox.size[0], 0.34 / vox.size[1]) } }); group.position.set(x, TOP, z); group.rotation.y = ry; scene.add(group); }; [[-0.42, 0.16, 0.36, 0.1], [0.76, 0.14, 0.34, -0.1], [-0.8, 0.14, 0.32, 0.12]].forEach(([x, z, w, ry], i) => opts.supper?.[i] && dish(opts.supper[i], x, TZ + z, w, ry));
    const set = (x, z) => { const v = fineLayer(0.0125); for (let p = -7; p <= 7; p++) for (let q = -7; q <= 7; q++) { const r = Math.hypot(p, q); if (r <= 7.2) { v.set(p, 0, q, r > 5.8 ? "#3a6ab0" : "#fbfdff"); if (r > 5.8) v.set(p, 1, q, "#3a6ab0"); } } const m = v.mesh(THREE); m.position.set(x, TOP, z); scene.add(m); };
    const mug = (x, z, c) => { const v = fineLayer(0.0125); for (let y = 0; y < 8; y++) for (let p = -3; p <= 3; p++) for (let q = -3; q <= 3; q++) { const r = Math.hypot(p, q); if (r < 3.4 && (r > 2.2 || y < 6)) v.set(p, y, q, r > 2.2 ? (y === 5 ? "#ffffff" : c) : "#fffdf4"); } for (const y of [2, 3, 4, 5]) v.set(4, y, 0, c); const m = v.mesh(THREE); m.position.set(x, TOP, z); scene.add(m); };
    for (const [x, z] of [[-0.82, -0.36], [0, -0.36], [0.82, -0.36], [-1.14, 0.12], [1.14, 0.12]]) set(x, TZ + z); for (const [x, z, c] of [[-0.6, -0.38, "#d8433a"], [0.22, -0.38, "#f6c65a"], [1.04, -0.38, "#5cb0b4"], [-1.16, 0.32, "#3f86b8"], [1.16, 0.32, "#f0906c"]]) mug(x, TZ + z, c);
    scene.add(aside(A.mesh(THREE)), P.mesh(THREE)); const patch = sunPatch(THREE, scene, { a, b, x0: 0.24, z0: 0.2, z1: 2.1, y: 0.02 });
    const puff = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false })); m.userData.ignoreBounds = true; scene.add(m); return m; });
    scene.add(new THREE.HemisphereLight("#fffaf0", "#c8a888", 0.76)); overhead(THREE, scene, "#ffecc4", 0.46, [1.4, 9, 3.6], [0, 0, -0.6]); const fill = new THREE.PointLight("#fff2dc", 0.42, 9, 1.2); fill.position.set(0.2, 2.0, 3.0); scene.add(fill); const sunIn = new THREE.PointLight("#ffd890", 0.4, 4, 1.3); sunIn.position.set(0, 1.9, Z + 0.8); scene.add(sunIn);
    return {
      marks: { papa: at(-1.0, -1.56, 0.12), tot: at(0.0, -1.5, 0, 0.3), mama: at(1.08, -1.6, -0.15), boy: at(-1.78, -0.55, 1.0), sis: at(1.82, -0.55, -1.0) },
      solids: [[0, TZ, TW * 2, TD * 2, TY], [0.85, Z + 0.3, 4.8, 0.6, 0.92], [-2.05, Z + 0.3, 1.0, 0.6, 0.92]], solidNames: ["the table", "the counter", "the stove"],
      shots: { wide: { pos: [0.15, 1.75, 3.5], look: [0, 0.92, -1.0] }, near: { pos: [0.05, 1.6, 2.95], look: [0, 0.82, -1.0] } },
      tick(t, idle) { view(0.86, idle); patch(0.3); puff.forEach((m, i) => { const k = mod(idle * 0.35 + i / 4, 1); m.position.set(kettle[0] + 0.3 + Math.sin(k * 5 + i) * 0.03, 1.24 + k * 0.55, kettle[2]); m.scale.setScalar(0.6 + k * 1.7); m.material.opacity = 0.42 * Math.sin(k * Math.PI); }); },
    };
  };

  // the schoolyard of what-is-prayer.js, with two friends a little farther apart, so no hair comes before a face
  SETS["school-friends"] = function (THREE, scene, opts) { const base = SETS["school-prayer"](THREE, scene, opts); return { ...base, marks: { ...base.marks, "friend-l": at(1.6, -0.76, 0.2), "friend-r": at(2.62, -0.82, -0.2) } }; };

  // ───────── the Church's evening prayer, East and West ─────────
  SETS["evening-praise"] = function (THREE, scene, opts) {
    const base = SETS["east-west-prayer"](THREE, scene, opts), EX = -2.55, RX = 2.55, WZ = -3.0;
    scene.background = new THREE.Color("#14122a"); scene.traverse((o) => { if (o.isHemisphereLight) { o.color.set("#b8b0e8"); o.groundColor.set("#5a4048"); o.intensity = 0.5; } else if (o.isDirectionalLight) { o.color.set("#d8ccff"); o.intensity = 0.2; } });
    scene.traverse((o) => { if (o.isMesh && o.material?.emissive && o.material.emissive.getHexString() === "5a5a66") o.material.emissive.set("#1c2050"); });     // the stained glass: dusk behind it
    // a ceiling, so the walls do not end in the dark
    const L = fineLayer(0.1); for (let x = -52; x < 52; x++) for (let z = -34; z < 47; z++) { L.set(x, 47, z, x < 0 ? (mod(x, 6) === 3 && mod(z + (Math.floor(x / 6) & 1) * 3, 6) === 3 ? "#f0c860" : pick(["#2b4580", "#273f76", "#2f4a88"], x >> 1, z >> 1)) : pick(["#8a6240", "#80593a", "#946a46"], x >> 3, z >> 2)); if (mod(z, 14) < 2) for (let y = 45; y < 47; y++) L.set(x, y, z, x < 0 ? GOLD[(x + z) & 1] : pick(["#5e3e24", "#664428"], x >> 2, y)); }
    scene.add(aside(L.mesh(THREE, { cast: false }), 1.3));
    const P = fineLayer(0.03), flames = [], fire = (x, y, z, s = 1, g = 0.75) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.036 * s, 0.09 * s, 0.036 * s), new THREE.MeshBasicMaterial({ color: "#ffe2a0" })); m.position.set(x, y + 0.045 * s, z); scene.add(m); flames.push(m); glowAt(THREE, scene, x, y + 0.05, z, g, 0.55, "#ffb050"); };
    // tall standing candles, two on each side
    for (const x of [EX - 1.98, EX + 1.62, RX - 1.62, RX + 1.98]) { const z = WZ + 1.42; for (const [y0, y1, r] of [[0, 0.06, 0.16], [0.06, 0.12, 0.1], [0.12, 0.96, 0.036], [0.5, 0.58, 0.07], [0.96, 1.02, 0.1]]) for (let i = P.r(-r); i <= P.r(r); i++) for (let k = P.r(-r); k <= P.r(r); k++) if (Math.hypot(i, k) * 0.03 <= r + 0.005) for (let y = P.r(y0); y < P.r(y1); y++) P.set(P.r(x) + i, y, P.r(z) + k, GOLD[(i + k + y) & 1 ? 0 : 2]); P.box(x - 0.045, 1.02, z - 0.045, x + 0.045, 1.5, z + 0.045, (p, y) => (mod(y, 9) === 4 ? "#e8c050" : "#fbf4e0")); fire(P.r(x) * 0.03, 1.5, P.r(z) * 0.03, 1.2, 1.1); }
    // East: a ring of candles hangs from three chains. West: a simple round of iron with candles
    for (const [cx, metal, cz] of [[EX, GOLD, 0.35], [RX, ["#3a3a44", "#44444e", "#32323c"], 0.35]]) { const R = 0.72, y = 3.3; for (let i = 0; i < 150; i++) { const q = (i / 150) * 6.2832; for (const h of [0, 0.03, 0.06]) P.set(P.r(cx + Math.cos(q) * R), P.r(y + h), P.r(cz + Math.sin(q) * R), metal[(i >> 2) % 3]); } for (let i = 0; i < 8; i++) { const q = (i / 8) * 6.2832 + 0.2, x = cx + Math.cos(q) * R, z = cz + Math.sin(q) * R; P.box(x - 0.03, y + 0.09, z - 0.03, x + 0.03, y + 0.27, z + 0.03, "#fbf4e0"); fire(P.r(x) * 0.03, y + 0.27, P.r(z) * 0.03, 0.9, 0.6); } for (let i = 0; i < 3; i++) { const q = (i / 3) * 6.2832; for (let k = 0; k < 40; k++) if (k % 3) { const f = k / 40; P.set(P.r(cx + Math.cos(q) * R * (1 - f)), P.r(y + 0.09 + f * 1.25), P.r(cz + Math.sin(q) * R * (1 - f)), metal[1]); } } }
    // a song book on each side; a bowl of incense before the icon screen, and one before the altar
    for (const [x, ry] of [[-1.9, 0.15], [1.9, -0.15]]) { const s = PROPS["song-stand"](THREE).group; s.position.set(x, 0, -0.45); s.rotation.y = ry; scene.add(s); }
    const bowls = [[EX, WZ + 1.98], [RX, WZ + 1.45]]; for (const [x, z] of bowls) { for (let y = 0; y < 17; y++) { const r = y < 2 ? 4.4 : y < 10 ? 1.3 : 1.6 + (y - 10) * 0.7; for (let i = -7; i <= 7; i++) for (let k = -7; k <= 7; k++) { const d = Math.hypot(i, k); if (d <= r && (y < 14 || d > r - 1.6 || y === 14)) P.set(P.r(x) + i, y, P.r(z) + k, y === 14 && d <= r - 1.6 ? (hash(i, k) > 0.6 ? "#ff8a3a" : "#4a3a38") : GOLD[(i + k + y) & 1]); } } glowAt(THREE, scene, x, 0.5, z, 0.6, 0.35, "#ff9a4a"); }
    scene.add(aside(P.mesh(THREE), 1.6));
    const tex = (() => { if (typeof document === "undefined") return null; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); if (!x?.createRadialGradient) return null; const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(250,244,236,.8)"); q.addColorStop(0.5, "rgba(236,228,224,.35)"); q.addColorStop(1, "rgba(230,222,222,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const smoke = tex ? bowls.flatMap(([x, z], b) => Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); s.userData.ignoreBounds = true; scene.add(s); return { s, x, z, i, b }; })) : [];
    const lamps = [EX, RX].map((x) => { const l = new THREE.PointLight("#ffc078", 0.72, 7, 1.1); l.position.set(x, 2.3, 0.9); scene.add(l); return l; });
    return { ...base,
      marks: { ...base.marks, "ep": at(-2.72, -0.7, 0.5), "e-1": at(-4.62, -0.55, 0.6), "e-2": at(-3.32, 0.75, 0.4), "e-3": at(-0.95, -0.45, -0.5), wp: at(2.72, -0.7, -0.5), "w-1": at(4.62, -0.55, -0.6), "w-2": at(3.32, 0.75, -0.4), "w-3": at(0.95, -0.45, 0.5) },
      solids: [...base.solids, [-1.9, -0.45, 0.6, 0.45, 0.9], [1.9, -0.45, 0.6, 0.45, 0.9]], solidNames: [...base.solidNames, "a song book", "a song book"],
      shots: { ...base.shots, wide: { pos: [0, 2.2, 8.9], look: [0, 1.3, -2.0] }, card: { pos: [0, 2.2, 7.6], look: [0, 1.9, -2.0] }, east: { pos: [-2.4, 1.65, 4.6], look: [-2.55, 0.85, -1.2] }, west: { pos: [2.4, 1.65, 4.6], look: [2.55, 0.85, -1.2] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 8 + i * 1.9) * 0.14; }); lamps.forEach((l, i) => { l.intensity = 0.72 + Math.sin(idle * 6.3 + i * 2) * 0.025; }); smoke.forEach(({ s, x, z, i, b }) => { const k = mod(idle * 0.13 + i / 12 + b * 0.4, 1); s.position.set(x + Math.sin(k * 6 + i) * 0.1 * k, 0.5 + k * 2.3, z); s.scale.setScalar(0.16 + k * 0.62); s.material.opacity = 0.42 * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.06)) * (1 - k * 0.5); }); },
    };
  };

  // ───────── for the lesson's picture: one window, night on the left and morning on the right ─────────
  const dayNightVox = () => {
    const v = new Vox(), W = 30, H = 58;                                       // an arch: 61 wide, 61 tall
    const inside = (x, y, m) => Math.abs(x) <= W - m && y >= m && (y < H - W ? true : Math.hypot(x, y - (H - W)) <= W - m + 0.3);
    for (let x = -W; x <= W; x++) for (let y = 0; y <= H + 2; y++) { if (!inside(x, y, 0)) continue; if (!inside(x, y, 4)) { for (let z = -1; z <= 2; z++) v.set(x, y, z, !inside(x, y, 1) ? "#d8c8a4" : pick(["#fffdf6", "#f6f1e4"], x >> 2, y >> 2)); continue; }
      const night = x < 0, sea = y < 21; let c;
      if (night) { const m = Math.hypot(x + 14, y - 41); c = sea ? (Math.abs(x + 14) < 2 + hash(x, y) * 4 && hash(x, y, 2) > 0.4 ? "#c8d4f8" : pick(["#22367e", "#28408c", "#1e3074"], x >> 1, y)) : m < 6.2 ? (Math.hypot(x + 16, y - 43) < 1.8 ? "#e4dec6" : "#fdf8e4") : m < 8 ? "#5a66b0" : hash(x, y, 7) > 0.965 ? "#fff6d0" : y > 42 ? "#1a2160" : y > 32 ? "#262f7a" : "#3a428e"; }
      else { const m = Math.hypot(x - 13, y - 24); c = sea ? (Math.abs(x - 13) < 2 + hash(x, y) * 4 && hash(x, y, 2) > 0.35 ? "#ffe9a0" : pick(["#58a8d0", "#66b4d8", "#4c9cc8"], x >> 1, y)) : m < 7.4 ? (m < 4.5 ? "#fff2b8" : "#ffdc7a") : m < 10 ? "#ffd09a" : y > 44 ? "#8fcff4" : y > 36 ? "#b8def0" : y > 29 ? "#ffd8b0" : "#ffc48c"; }
      v.set(x, y, 0, c); }
    for (let y = 4; y < H - 1; y++) for (let z = 0; z <= 1; z++) { v.set(0, y, z, "#fffdf6"); } for (let x = -W + 4; x <= W - 4; x++) v.set(x, 20, 1, "#fffdf6"); for (let x = -W - 1; x <= W + 1; x++) for (let z = -1; z <= 5; z++) for (let y = -2; y < 0; y++) v.set(x, y, z, y === -1 ? "#fffdf6" : "#d8c8a4");
    return v;
  };
  PROPS["day-night-window"] = asProp(dayNightVox, 0.045, (THREE) => ({ emissive: new THREE.Color("#000000") }));
})(typeof window !== "undefined" ? window : globalThis);
