// "The Glory Be" (pray-3d lesson 6, Dec 2026). Loaded last: after how-we-live (its fine-block tools), christmas, life-of-jesus (the
// sheep) and ways-to-pray (the two churches). Places and props only: the people are his.
//   SETS["glory-field"]     the shepherds' hill by Bethlehem on the night Jesus was born: a stone sheepfold, an olive tree, the town
//                           with its lamps lit, the stars. Marks: sky-1…sky-7 (the angels, high up; they float a little), shep-1…shep-3,
//                           flock, fire. Shots: wide, sky. Part field.glory: the glory of the Lord, a great golden light with slow rays.
//   SETS["glory-candles"]   a small stone chapel: three candles on one stand, all the same, burning close together, under a round
//                           window of three joined rings. Marks: left, right. Shot: wide. Part candles.glow: their light grows.
//   SETS["glory-hill"]      a green hilltop of today over a valley with a village and its church. It starts under a sky full of stars;
//                           part hill.dawn brings the sunrise and the day. Marks: kid-1, kid-2, mom, dad. Shots: wide, far, card.
//   SETS["glory-together"]  the Eastern church and the Roman one side by side (east-west-prayer) with room for angels over them.
//                           Marks: e-1…e-4, w-1…w-4, up-1…up-4. Shots: wide, east, west, card. Part together.glory: soft golden light and sparks.
//   PROPS["three-candles"], ["three-rings-window"], ["glory-bethlehem"] (the little town on its hill, for a picture). Each has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, treeVox, cypressVox, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const GOLD = ["#d8a840", "#cc9a34", "#e4b850"];
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  /** A soft light, always turned to us. `amt` can change. */
  const glowAt = (THREE, scene, x, y, z, size, amt, color, fwd = 0.1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) }, amt: { value: amt } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xyz += normalize(-mv.xyz) * ${fwd.toFixed(2)}; mv.xy += position.xy; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set(x, y, z); m.userData.ignoreBounds = true; m.renderOrder = fwd ? 3 : -5; scene.add(m); return m;   // (fwd 0: a light behind the people, drawn before the see-through angels)
  };
  const overhead = (THREE, scene, color, power, pos, to, r = 6) => { const k = new THREE.DirectionalLight(color, power); k.position.set(...pos); k.target.position.set(...to); k.castShadow = true; Object.assign(k.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 26 }); scene.add(k, k.target); return k; };
  const copy = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const asProp = (vox, size, mat) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(), own = spec?.cells, v = own?.length ? new Vox() : vox(); if (own?.length) own.forEach(([x, y, z, c]) => v.set(x, y, z, c)); group.add(v.mesh(THREE, spec?.size ?? size, mat ? { mat: mat(THREE) } : {})); return { group }; }; P.vox = vox; return P; };

  // ───────── the sky: three colors from the hills up, from night to day, and stars that twinkle ─────────
  function sky(THREE, scene, night, day) {
    const u = { k: { value: 0 } }; ["a", "b", "c"].forEach((n, i) => { u[n + 0] = { value: new THREE.Color(night[i]) }; u[n + 1] = { value: new THREE.Color(day[i]) }; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(150, 70), new THREE.ShaderMaterial({ uniforms: u, depthWrite: false,
      vertexShader: "varying float y; void main(){ y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float k; uniform vec3 a0; uniform vec3 b0; uniform vec3 c0; uniform vec3 a1; uniform vec3 b1; uniform vec3 c1; varying float y; void main(){ vec3 a = mix(a0,a1,k), b = mix(b0,b1,k), c = mix(c0,c1,k); float h = (y + 9.0) / 8.0; vec3 q = h < 1.0 ? mix(a, b, smoothstep(0.0, 1.0, h)) : mix(b, c, smoothstep(0.0, 1.0, (h - 1.0) / 1.1)); gl_FragColor = vec4(q, 1.0); }" }));
    m.position.set(0, 7, -31.2); m.renderOrder = -10; m.userData.ignoreBounds = true; scene.add(m);
    const stars = [0, 1, 2].map((g) => { const m4 = new THREE.Matrix4(), n = 150, s = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: ["#ffffff", "#ffe9b0", "#cfe0ff"][g], fog: false, transparent: true, depthWrite: false }), n);
      for (let i = 0; i < n; i++) { const big = hash(i, g, 46) > 0.93 ? 1.9 : 1, r = (0.06 + hash(i, g, 43) * 0.11) * big; m4.makeScale(r, r, 0.05); m4.setPosition(-30 + hash(i, g, 41) * 60, 1.5 + hash(i, g, 42) * 25, -31); s.setMatrixAt(i, m4); }
      s.frustumCulled = false; s.renderOrder = -9; s.userData.ignoreBounds = true; scene.add(s); return s; });
    return (k, idle) => { u.k.value = k; scene.background.lerpColors(u.b0.value, u.b1.value, k); stars.forEach((s, i) => { s.material.opacity = (1 - smooth(k * 1.5)) * (0.78 + 0.22 * Math.sin(idle * (0.7 + i * 0.3) + i * 2)); s.visible = k < 0.67; }); };
  }

  // ───────── a hill in small blocks: level where people stand, rolling beyond, with grass and flowers ─────────
  function hilltop(THREE, scene, { flat = [2.9, 1.5], cz = -0.2, back = 0, grass, soil, tuft, bloom, stones, keep = [], seed = 0 }) {
    const G = fineLayer(0.1), F = fineLayer(0.045);
    const top = (x, z) => { const d = Math.hypot(x / flat[0], (z - cz) / (z > cz ? flat[1] * 1.7 : flat[1])), n = 0.22 * Math.sin(x * 1.1 + 1 + seed) * Math.cos(z * 0.9) + 0.1 * Math.sin(x * 2.7 + z * 2.1); return d < 1 ? 0 : (back - Math.pow(d - 1, 1.3) * 0.62) * smooth((d - 1) * 1.2) + n * smooth((d - 1) * 1.6); };
    for (let i = -92; i < 92; i++) for (let k = -64; k < 62; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, h = Math.round(top(x, z) * 10); if (h < -48) continue;
      for (let y = h - 5; y < h; y++) G.set(i, y, k, y === h - 1 ? pick(grass, (i + (hash(i, k) > 0.7 ? 1 : 0)) >> 1, 1 + seed, k >> 1) : pick(soil, i >> 1, y, k >> 1)); }
    const Y = (x, z) => Math.round(top(x, z) * 10) / 10, clear = (x, z, r = 0.55) => keep.every(([a, b, q]) => Math.hypot(x - a, z - b) > (q || r));
    for (let i = 0; i < 620; i++) { const x = -8 + hash(i, 21, seed) * 16, z = -4.5 + hash(i, 22, seed) * 9.5; if (!clear(x, z)) continue; const y = Y(x, z), n = 1 + Math.floor(hash(i, 23) * 3), low = Math.hypot(x / 3, z / 2) < 1;
      F.box(x, y, z, x + 0.045, y + (low ? 1 : n) * 0.045, z + 0.045, pick(tuft, i, 1)); if (bloom && hash(i, 24) > 0.42) F.box(x - 0.045 * (i & 1), y + (low ? 1 : n) * 0.045, z, x + 0.05, y + (low ? 1 : n) * 0.045 + 0.05, z + 0.05, bloom[i % bloom.length]); }
    for (const [x, z, r] of stones || []) F.ball(x, Y(x, z) + r * 0.3, z, r, r * 0.75, r * 0.85, (a, b, c) => pick(["#a8a296", "#9a9488", "#b4aea0", "#8e887e"], a >> 2, b >> 2, c >> 2), 0.14);
    scene.add(G.mesh(THREE, { cast: false }), aside(F.mesh(THREE)));
    return Y;
  }
  /** Far hills, one behind the other: [x, z, half width, half depth, height, color]. */
  const ridges = (L, list, low) => { for (const [cx, cz, hw, hd, hh, c] of list) L.ball(cx, low, cz, hw, hh, hd, (x, y, z) => mix(c, 0.05)(x >> 1, y, z >> 1)); };

  // ───────── a flat-roofed town of old Bethlehem on its hill (also a small one for a picture) ─────────
  function oldTown(V2, lamps, houses, dim = 1) {
    houses.forEach(([x, y, z, w, h, d, tone], i) => {
      const wall = ["#e2d2ae", "#d8c69e", "#ecdebe", "#cfbb92"][tone & 3], st = (a, b, c) => mix(wall, 0.07)(a >> 1, b, c >> 1);
      V2.box(x, y - 1.2, z, x + w, y + h, z + d, st); V2.box(x - 0.08, y + h, z - 0.08, x + w + 0.08, y + h + 0.12, z + d + 0.08, mix("#b89c70", 0.05)); V2.cut(x + 0.14, y + h + 0.05, z + 0.14, x + w - 0.14, y + h + 0.2, z + d - 0.14);
      const f = z + d, n = w > 1.3 ? 2 : 1; for (let k = 0; k < n; k++) { const wx = x + w * (n === 1 ? 0.62 : 0.25 + k * 0.45); (hash(i, k, 9) > 0.22 ? lamps : V2).box(wx, y + h * 0.48, f, wx + 0.22, y + h * 0.48 + 0.3, f + 0.07, hash(i, k, 9) > 0.22 ? "#ffcf6a" : "#4a3a38"); }
      if (i % 2 === 0) V2.box(x + w * 0.18, y, f, x + w * 0.18 + 0.28, y + 0.52, f + 0.07, "#6a4a30");
      if (i % 3 === 1) V2.box(x + w * 0.5, y + h, z + 0.2, x + w * 0.9, y + h + 0.42, z + d * 0.6, st);
    });
  }
  const TOWN = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - (r > 2 ? 2 : 0); i++) TOWN.push([-4.6 + i * 1.62 + (r % 2) * 0.6 + (r > 2 ? 1.6 : 0) + hash(i, r, 31) * 0.3, r * 0.72 + hash(i, r, 32) * 0.12, -r * 1.05, 1.15 + hash(i, r, 33) * 0.4, 0.72 + hash(i, r, 34) * 0.42, 0.95, i + r]);

  SETS["glory-field"] = function (THREE, scene) {
    scene.background = new THREE.Color("#141a44"); scene.fog = new THREE.Fog("#26305e", 20, 74);
    const paint = sky(THREE, scene, ["#4a4a8e", "#22296a", "#0f1440"], ["#e0a860", "#6a4a8a", "#1c2058"]);
    const FOLD = []; for (let i = 0; i <= 22; i++) { const a = -0.15 + (i / 22) * 2.35; FOLD.push([2.35 + Math.cos(a) * 1.75, -1.35 - Math.sin(a) * 1.15]); }
    const Y = hilltop(THREE, scene, { flat: [3.4, 1.7], cz: -0.1, back: 0.2, seed: 3, grass: ["#5f8a56", "#567f50", "#6a945c", "#4f7649"], soil: ["#7a6a58", "#6e604f", "#86765f"], tuft: ["#78a066", "#6a925c", "#88ae72"], bloom: ["#f0ecd8", "#d8c0f0", "#f0dc98"], stones: [[-3.7, -0.6, 0.42], [-3.2, 1.15, 0.24], [3.9, 0.9, 0.32], [0.6, -2.6, 0.34], [-1.9, -2.5, 0.28]], keep: [[-1.75, 0.1], [-0.55, -0.55], [0.35, 0.25], [-0.75, 0.75, 0.55], [2.3, -0.4, 0.9], [2.6, -1.3, 0.9]] });
    // the sheepfold: a low ring of stones laid one on the other, open toward us
    const W = fineLayer(0.05); for (const [x, z] of FOLD) { let y = Y(x, z) - 0.05; for (let r = 0; r < 4; r++) { const w = 0.3 - r * 0.02 + hash(r, W.r(x)) * 0.05; W.box(x - w / 2 + (r % 2) * 0.05, y, z - 0.13, x + w / 2 + (r % 2) * 0.05, y + 0.14, z + 0.13, (a, b, c) => mix(pick(["#b8ac98", "#a89c88", "#c4b8a2", "#988c7a"], W.r(x) >> 1, r, 3), 0.05)(a >> 1, b, c >> 1)); y += 0.15; } }
    scene.add(aside(W.mesh(THREE), 1.7));
    // an old olive tree on the left
    const tr = fineLayer(0.07), tX = -3.35, tZ = -1.7; for (let y = 0; y < 18; y++) { const w = y < 3 ? 3 : 2, b = Math.round(Math.sin(y * 0.33) * 1.8); for (let x = -w; x < w; x++) for (let z = -w; z < w; z++) if (Math.hypot(x + 0.5, z + 0.5) <= w + 0.1) tr.set(x + b, y, z, pick(["#7a6656", "#6c594b", "#857262"], x, y >> 1, z)); } for (let k = 0; k < 8; k++) for (const [s, q] of [[-1, 0], [1, 1]]) tr.box((s * k * 0.75 + 0.8) * 0.07, (14 + k) * 0.07, (q - 0.5) * 0.14, (s * k * 0.75 + 2.6) * 0.07, (16 + k) * 0.07, (q + 0.5) * 0.14, "#75614f");
    for (const [x, y, z, r] of [[0.1, 2.0, 0, 0.68], [-0.62, 1.68, 0.12, 0.5], [0.72, 1.74, -0.08, 0.52], [0.1, 1.78, 0.5, 0.46], [-0.1, 1.74, -0.5, 0.46]]) tr.ball(x, y, z, r, r * 0.72, r, (a, b, c) => { const u = (b * 0.07 - y) / r + hash(a, b, c) * 0.7; return u > 0.6 ? "#a8bc94" : u > 0.15 ? "#829a70" : "#5c7452"; }, 0.42);
    { const m = tr.mesh(THREE); m.position.set(tX, Y(tX, tZ) - 0.05, tZ); scene.add(m); }
    // Bethlehem on the next hill, its lamps lit; darker hills behind it
    const far = fineLayer(0.4), V2 = fineLayer(0.1), lamps = fineLayer(0.1); ridges(far, [[-20, -28, 15, 3, 7.0, "#2c3468"], [2, -28, 14, 3, 5.6, "#313a70"], [22, -28, 14, 3, 7.4, "#2a3264"], [-14, -21, 11, 5, 4.6, "#34486a"], [10, -21, 13, 5, 5.0, "#3a5070"]], -4.4);
    oldTown(V2, lamps, TOWN); const town = new THREE.Group(); town.add(V2.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#1c1c34") } }), aside(lamps.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#ffb84a"), fog: false } }), 4)); town.position.set(7.4, -0.35, -15.6); scene.add(town);
    scene.add(far.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#0c1230") } }));
    // the glory of the Lord (Luke 2:9): a great light in the sky, slow rays, sparks of gold, and its light on the field
    const CY = 3.35, CZ = -4.9, big = glowAt(THREE, scene, 0, CY, CZ, 15, 0, "#ffc860", 0), core = glowAt(THREE, scene, 0, CY, CZ, 6.5, 0, "#ffe2a0", 0), rays = new THREE.Group(); rays.position.set(0, CY, CZ - 0.2); scene.add(rays);
    const rayMat = new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }", fragmentShader: "uniform float amt; varying vec2 vUv; void main(){ float e = 1.0 - abs(vUv.x - 0.5) * 2.0; float a = e * pow(1.0 - vUv.y, 1.4) * amt; gl_FragColor = vec4(vec3(1.0,0.86,0.5) * a, a); }", transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    for (let i = 0; i < 18; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(i % 2 ? 0.55 : 0.9, i % 2 ? 6 : 8.5), rayMat); r.position.y = (i % 2 ? 3 : 4.25); r.userData.ignoreBounds = true; const p = new THREE.Group(); p.add(r); p.rotation.z = (i * Math.PI) / 9; rays.add(p); }
    const N = 90, sm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.045, 0.045), new THREE.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, depthWrite: false }), N), m4 = new THREE.Matrix4(); sm.frustumCulled = false; sm.userData.ignoreBounds = true; scene.add(sm);
    const hemi = new THREE.HemisphereLight("#a8b4f0", "#54506e", 0.74); scene.add(hemi); const key = overhead(THREE, scene, "#dfe6ff", 0.5, [-2.6, 9, 4.6], [0, 0, -0.4], 6), cNight = new THREE.Color("#dfe6ff"), cGlory = new THREE.Color("#ffe4a8");
    const shine = new THREE.PointLight("#ffe4b8", 0, 11, 1.0); shine.position.set(0, 3.4, 0.6); scene.add(shine);
    const marks = { "shep-1": at(-1.75, 0.1, 0.95), "shep-2": at(0.35, 0.25, -0.75), "shep-3": at(-0.55, -0.55, 0.2), fire: at(-0.75, 0.75, 0), flock: at(2.35, -0.55, 0.4) };
    const sit = [[0, 3.55], [-1.25, 3.05], [1.25, 3.05], [-2.4, 3.6], [2.4, 3.6], [-3.55, 2.95], [3.55, 2.95]].map(([x, y], i) => { const m = (marks[`sky-${i + 1}`] = at(x, -3.3 - Math.abs(x) * 0.12, -x * 0.12, y - 0.6)); return { m, y: y - 0.6 }; });
    let g = 0;
    return { marks, solids: [[tX, tZ, 0.5, 0.5, 2]], solidNames: ["the olive tree"],
      shots: { wide: { pos: [0.1, 1.75, 6.0], look: [0.1, 0.98, -1.2] }, sky: { pos: [0, 1.45, 7.0], look: [0, 1.72, -2.0] } },
      parts: { "field.glory": { fade: 2, set(k) { g = smooth(k); } } },
      tick(t, idle) { paint(g * 0.62, idle); big.material.uniforms.amt.value = g * (0.62 + Math.sin(idle * 1.3) * 0.04); core.material.uniforms.amt.value = g * (0.5 + Math.sin(idle * 1.9) * 0.05); rayMat.uniforms.amt.value = g * 0.34; rays.rotation.z = idle * 0.05;
        key.color.lerpColors(cNight, cGlory, g); key.intensity = 0.5 + g * 0.22; hemi.intensity = 0.74 + g * 0.1; shine.intensity = g * 0.42; sit.forEach(({ m, y }, i) => { m.pos[1] = y + Math.sin(idle * 0.9 + i * 1.4) * 0.05; });
        sm.visible = g > 0.02; if (sm.visible) { for (let i = 0; i < N; i++) { const p = mod(idle * (0.05 + hash(i, 3) * 0.05) + hash(i, 1), 1), s = g * Math.sin(p * Math.PI) * (0.6 + hash(i, 5)); m4.makeScale(s, s, s); m4.setPosition(-5 + hash(i, 2) * 10 + Math.sin(idle * 0.6 + i) * 0.12, 4.8 - p * 3.6, -4.2 + hash(i, 4) * 2.6); sm.setMatrixAt(i, m4); } sm.instanceMatrix.needsUpdate = true; } } };
  };
  // the town alone, on a round green hill, for a picture
  const townVox = () => { const v = new Vox(), L = { box(x0, y0, z0, x1, y1, z1, c) { const r = (a) => Math.round(a / 0.13); for (let x = r(x0); x < Math.max(r(x1), r(x0) + 1); x++) for (let y = r(y0); y < Math.max(r(y1), r(y0) + 1); y++) for (let z = r(z0); z < Math.max(r(z1), r(z0) + 1); z++) if (y >= -6) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); }, cut() {} };
    for (let x = -40; x <= 44; x++) for (let z = -30; z <= 18; z++) { const h = Math.round((1 - ((x - 2) / 43) ** 2 - ((z + 6) / 25) ** 2) * 15) - 10; if (h >= -8) for (let y = Math.max(-8, h - 3); y <= Math.min(h, -1); y++) v.set(x, y, z, pick(["#5a8a58", "#649660", "#527f52", "#6fa068"], x >> 1, 1, z >> 1)); }
    oldTown(L, L, TOWN.map(([x, y, z, w, h, d, t]) => [x, y, z, w, h, d, t])); return v; };
  PROPS["glory-bethlehem"] = asProp(townVox, 0.045, (THREE) => ({ emissive: new THREE.Color("#241c18") }));

  // ───────── three candles, all the same, on one golden stand; they lean together, so the flames burn side by side ─────────
  const TIPS = [[-7, 1], [7, 1], [0, -2]], H0 = 21, H1 = 47;
  const standVox = () => {
    const v = new Vox(), g = (x, y, z) => pick(GOLD, x >> 1, y, z >> 1), disc = (y, r, c = g, cz = 0, cx = 0) => { for (let x = -14; x <= 14; x++) for (let z = -14; z <= 14; z++) if (Math.hypot(x, z) <= r) v.set(cx + x, y, cz + z, typeof c === "function" ? c(x, y, z) : c); };
    disc(0, 10.4); disc(1, 10.4, (x, y, z) => (Math.hypot(x, z) > 8.6 && mod(Math.round(Math.atan2(z, x) * 5), 3) === 0 ? "#b0303c" : g(x, y, z))); disc(2, 8.2); disc(3, 5.4); disc(4, 3.4);
    for (let y = 5; y < 17; y++) disc(y, y === 10 || y === 11 ? 3.5 : y === 9 || y === 12 ? 2.8 : 1.7, y === 10 || y === 11 ? (x, yy, z) => (mod(Math.round(Math.atan2(z, x) * 3), 3) === 0 ? "#3a62b8" : g(x, yy, z)) : g);
    for (const [tx, tz] of TIPS) { const a = 1.7, bx = tx * a, bz = tz * a;
      for (let k = 0; k <= 12; k++) { const f = k / 12, y = Math.round(15 + 4 * f * f); for (let q = -1; q <= 1; q++) for (let w = 0; w < 2; w++) v.set(Math.round(bx * f) + (Math.abs(tx) > 1 ? 0 : q), y + w, Math.round(bz * f) + (Math.abs(tx) > 1 ? q : 0), g(k, y, q)); }   // a curved arm to each cup
      disc(19, 2.9, g, Math.round(bz), Math.round(bx)); disc(20, 3.6, g, Math.round(bz), Math.round(bx));
      for (let y = H0; y <= H1; y++) { const f = (y - H0) / (H1 - H0), cx = Math.round(bx + (tx - bx) * f), cz = Math.round(bz + (tz - bz) * f); for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 2.3) v.set(cx + x, y, cz + z, y === H1 ? "#fff6dc" : mod(y, 9) === 4 ? "#e8c050" : pick(["#f8efd8", "#f2e6c8", "#fcf6e6"], x + cx, y >> 1, z)); }
      v.set(tx, H1 + 1, tz, "#4a3a2a"); }
    return v;
  };
  PROPS["three-candles"] = asProp(standVox, 0.02);
  const flameVox = (() => { const v = new Vox(); for (let y = 0; y < 11; y++) { const r = [1.4, 2.1, 2.5, 2.5, 2.2, 1.9, 1.5, 1.2, 0.9, 0.6, 0.5][y]; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const d = Math.hypot(x, z); if (d <= r) v.set(x, y, z, y < 2 ? "#ff9a3a" : d > r - 0.9 && y < 8 ? "#ffc24a" : y > 7 ? "#ffd878" : "#fff4c8"); } } return v; });
  /** The candles with their three flames. Returns what moves. */
  const burning = (THREE, group, V) => TIPS.map(([x, z], i) => { const f = new THREE.Group(), m = flameVox().mesh(THREE, V, { shadow: false }); m.material = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: m.material.vertexColors }); f.add(m); f.position.set(x * V, (H1 + 2) * V, z * V); group.add(f); return { f, i }; });
  PROPS["three-candles-lit"] = function (THREE, { spec } = {}) { const V = spec?.size ?? 0.02, b = PROPS["three-candles"](THREE, { spec: { ...spec, size: V } }), fl = burning(THREE, b.group, V), hg = glowAt(THREE, b.group, 0, (H1 + 6) * V, 0.1, V * 95, 0.75, "#ffb64a"); return { group: b.group, tick(t, idle) { fl.forEach(({ f, i }) => { f.scale.y = 1 + Math.sin(idle * 7 + i * 2) * 0.08; }); hg.material.uniforms.amt.value = 0.75 + Math.sin(idle * 5) * 0.05; } }; };

  // ───────── a round window: three golden rings joined, on blue and red glass (an old sign of the Holy Trinity) ─────────
  const ringsVox = () => {
    const v = new Vox(), R = 31, r = 11.6, c = [[0, 8.2], [-7.2, -4.4], [7.2, -4.4]];
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y); if (d > R) continue;
      if (d > 26.5) { for (let z = -2; z <= (d > 28.5 ? 2 : 1); z++) v.set(x, y, z, mod(Math.floor((Math.atan2(y, x) / Math.PI) * 14), 2) ? "#e6dac0" : "#d6c8aa"); continue; }
      const ds = c.map(([a, b]) => Math.hypot(x - a, y - b)), n = ds.filter((q) => q < r).length, near = ds.findIndex((q) => Math.abs(q - r) < 1.7);
      if (near >= 0) { v.set(x, y, 0, Math.abs(ds[near] - r) < 0.8 ? "#ffe89a" : "#eec04a"); v.set(x, y, 1, Math.abs(ds[near] - r) < 0.8 ? "#ffe89a" : "#dcaa3a"); continue; }
      const a = Math.floor((Math.atan2(y, x) / Math.PI) * 12), lead = d > 21.4 && d < 22.6; if (lead) { v.set(x, y, 0, "#3a3440"); continue; }
      v.set(x, y, 0, d >= 22.6 ? (mod(a, 2) ? "#c83a4a" : "#e8b84a") : n === 3 ? pick(["#fffbe8", "#fff4cc"], x >> 1, y >> 1) : n ? pick(["#6aa8ec", "#5a98e0", "#7ab6f4"], x >> 1, y >> 1) : pick(["#2f56a8", "#28499a", "#3a62b8", "#30509e"], x >> 1, y >> 1)); }
    return v;
  };
  PROPS["three-rings-window"] = asProp(ringsVox, 0.03, (THREE) => ({ emissive: new THREE.Color("#3a3a44") }));

  SETS["glory-candles"] = function (THREE, scene) {
    scene.background = new THREE.Color("#1c1620");
    const B = fineLayer(0.05), WZ = -1.75, W = 3.6, H = 4.2, stone = ashlar(["#b8a68e", "#ae9c84", "#c2b199", "#a5937c"], "x", 6, 14), side = ashlar(["#a8967e", "#9e8c75", "#b2a089"], "z", 6, 14);
    const arch = (X, Y, w, y1) => (Y < y1 ? Math.abs(X) - w : Math.hypot(X, Y - y1) - w), WY = 3.02, WR = 0.8;
    for (let x = B.r(-W); x < B.r(W); x++) for (let y = 0; y < B.r(H); y++) { const z = B.r(WZ), X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05, n = arch(X, Y, 1.42, 2.45);
      if (n < 0) { const s = mod(x + (Math.floor(y / 8) % 2) * 5, 10) === 4 && mod(y, 8) === 4; B.set(x, y, z - 6, y < 14 ? pick(["#7a2430", "#842a36"], x >> 2, y >> 2) : y === 14 ? GOLD[2] : s ? "#f0c860" : pick(["#26407e", "#2b468a", "#223a74"], x >> 1, y >> 1)); if (n > -0.06) for (let k = -6; k < 0; k++) B.set(x, y, z + k, "#d8c8a8"); }
      else if (n < 0.24) { const seg = Y < 2.45 ? Math.floor(y / 7) : Math.floor(Math.atan2(Y - 2.45, X) * 5); for (let k = -6; k < 3; k++) B.set(x, y, z + k, n > 0.18 ? "#b09c7a" : seg & 1 ? "#eadcc0" : "#dfcfae"); }
      else { const nn = Math.abs(Math.abs(X) - 2.55), nk = arch(Math.abs(X) - 2.55, Y - 1.0, 0.38, 0.95); if (Y > 1.0 && nk < 0) { B.set(x, y, z - 4, pick(["#8a7a92", "#82728a"], x >> 1, y >> 1)); if (nk > -0.05) for (let k = -4; k < 0; k++) B.set(x, y, z + k, "#cbb996"); } else B.set(x, y, z, Y > 1.0 && nk < 0.1 ? "#d8c8a8" : stone(x, y, 1)); if (nn < 0.5 && y >= 18 && y < 20) for (let k = 0; k < 3; k++) B.set(x, y, z + k, "#dccaa8"); } }
    for (const s of [-1, 1]) for (let z = B.r(WZ); z < B.r(3.4); z++) for (let y = 0; y < B.r(H); y++) B.set(s < 0 ? B.r(-W) - 1 : B.r(W), y, z, side(0, y, z));
    for (const s of [-1, 1]) for (let y = 0; y < B.r(H); y++) { const r = y < 5 || y > 72 ? 5.2 : 3.4; for (let x = -6; x < 6; x++) for (let z = -6; z < 6; z++) if (Math.hypot(x + 0.5, z + 0.5) < r) B.set(B.r(s * 1.85) + x, y, B.r(WZ + 0.3) + z, y === 5 || y === 72 ? GOLD[0] : pick(["#e0d0b0", "#d8c8a6", "#e8dabc"], x >> 1, y >> 2, z >> 1)); }
    // the floor: warm tiles with a star of blue and gold where the table stands
    const F = fineLayer(0.1); for (let x = -36; x < 36; x++) for (let z = -18; z < 34; z++) { const a = mod(x, 8), b = mod(z, 8), e = Math.abs(a - 3.5) + Math.abs(b - 3.5); F.set(x, -1, z, a === 7 || b === 7 ? "#8a5a40" : e < 1.6 ? "#e0b44a" : e < 3 ? "#3a5a9a" : (Math.floor(x / 8) + Math.floor(z / 8)) & 1 ? "#c88a5c" : "#b87a50"); }
    // the table: dark wood under a white cloth with a gold border and red cross-stitch
    const P = fineLayer(0.03), TZ = -0.55; P.box(-0.78, 0, TZ - 0.36, 0.78, 0.5, TZ + 0.36, mix("#6a4228", 0.08)); P.box(-0.84, 0.5, TZ - 0.42, 0.84, 0.57, TZ + 0.42, "#fbf6ea");
    for (let x = P.r(-0.84); x < P.r(0.84); x++) for (let y = 0; y < 10; y++) { const m = mod(x, 9), q = Math.abs(m - 4) + Math.abs(y - 5); if (y === 0 && mod(x, 3) === 0) continue; P.set(x, P.r(0.5) - 1 - (9 - y) - 0, P.r(TZ + 0.42), y < 2 ? GOLD[x & 1] : q < 1.5 ? "#2f56a0" : q < 3 ? "#b82a3a" : "#fbf6ea"); }
    for (const s of [-1, 1]) for (let z = P.r(TZ - 0.42); z < P.r(TZ + 0.42); z++) for (let y = 0; y < 10; y++) { const q = Math.abs(mod(z, 9) - 4) + Math.abs(y - 5); P.set(s < 0 ? P.r(-0.84) - 1 : P.r(0.84), P.r(0.5) - 10 + y, z, y < 2 ? GOLD[z & 1] : q < 3 ? "#b82a3a" : "#fbf6ea"); }
    // two pots of white lilies in the side niches
    for (const s of [-1, 1]) { const x0 = s * 2.55, z0 = WZ - 0.02, y0 = 1.0; P.ball(x0, y0 + 0.13, z0, 0.13, 0.14, 0.1, mix("#3a6a9a", 0.08)); for (let i = 0; i < 9; i++) { const a = i * 0.72, h = 0.34 + hash(i, 3) * 0.3, x = x0 + Math.cos(a) * 0.17 * (0.4 + hash(i, 5)); P.box(x, y0 + 0.2, z0, x + 0.03, y0 + h, z0 + 0.03, "#4f8a44"); P.ball(x + 0.015, y0 + h + 0.03, z0 + 0.02, 0.065, 0.055, 0.05, i % 3 ? "#fbf8ee" : "#f6e8c0"); } }
    scene.add(aside(B.mesh(THREE)), F.mesh(THREE, { cast: false }), P.mesh(THREE));
    const win = PROPS["three-rings-window"](THREE, { spec: { size: WR / 31 } }).group; win.position.set(0, WY, WZ - 0.2); scene.add(win); const winMat = win.children[0].material, wGlow = glowAt(THREE, scene, 0, WY, WZ + 0.02, 3.6, 0.2, "#a8c8ff", 0);
    const V = 0.0225, stand = PROPS["three-candles"](THREE, { spec: { size: V } }).group; stand.position.set(0, 0.57, TZ); scene.add(stand); const fl = burning(THREE, stand, V), FY = 0.57 + (H1 + 6) * V;
    const halo = glowAt(THREE, scene, 0, FY, TZ + 0.12, 1.7, 0.6, "#ffb64a"), wide = glowAt(THREE, scene, 0, FY, TZ + 0.1, 5.2, 0, "#ff9f3a");
    scene.add(new THREE.HemisphereLight("#e4dcec", "#7a5a48", 0.62)); overhead(THREE, scene, "#ffe6c4", 0.34, [0.6, 9, 4.4], [0, 0, 0], 5);
    const lamp = new THREE.PointLight("#ffb866", 0.4, 6.5, 1.0); lamp.position.set(0, FY + 0.25, TZ + 1.7); scene.add(lamp);
    let k = 0;
    return { marks: { left: at(-1.36, 0.15, 0.75), right: at(1.36, 0.15, -0.75) }, solids: [[0, TZ, 1.75, 0.9, 1]], solidNames: ["the table with the candles"],
      shots: { wide: { pos: [0, 1.7, 5.3], look: [0, 1.4, -0.8] } },
      parts: { "candles.glow": { fade: 1.6, set(v) { k = smooth(v); } } },
      tick(t, idle) { const f = 1 + Math.sin(idle * 7.1) * 0.03 + Math.sin(idle * 11.3) * 0.02; fl.forEach(({ f: q, i }) => { q.scale.set(1, 1 + Math.sin(idle * 7 + i * 2.1) * 0.07, 1); q.rotation.z = Math.sin(idle * 2.3 + i) * 0.03; });
        halo.material.uniforms.amt.value = (0.4 + k * 0.2) * f; wide.material.uniforms.amt.value = (0.1 + k * 0.2) * f; lamp.intensity = (0.4 + k * 0.25) * f; winMat.emissiveIntensity = 0.7 + k * 0.5; wGlow.material.uniforms.amt.value = 0.1 + k * 0.12; } };
  };

  // ───────── a hilltop today: the stars, and then the sunrise ─────────
  SETS["glory-hill"] = function (THREE, scene) {
    scene.background = new THREE.Color("#141a48"); scene.fog = new THREE.Fog("#2c3a78", 22, 80);
    const paint = sky(THREE, scene, ["#5a5aa8", "#2a3482", "#10164a"], ["#ffc27a", "#ffd9a8", "#6fb2ec"]);
    const Y = hilltop(THREE, scene, { flat: [3.1, 1.6], cz: -0.1, back: -0.1, seed: 8, grass: ["#6aa050", "#5f9548", "#76ac58", "#578a42"], soil: ["#86684a", "#785c40", "#927452"], tuft: ["#86b860", "#78aa54", "#98c670"], bloom: ["#ffffff", "#f8d850", "#f090b0", "#b890e8", "#f07850"], stones: [[3.35, 0.75, 0.26], [-3.3, 1.2, 0.22], [2.75, -1.55, 0.3]], keep: [[-0.62, 0.35], [0.62, 0.35], [-1.75, -0.15], [1.75, -0.15]] });
    copy(THREE, scene, treeVox(5, "#e8503a"), 0.075, -3.55, Y(-3.55, -1.35) - 0.05, -1.35, 0.4); copy(THREE, scene, cypressVox(3, 52), 0.06, 3.75, Y(3.75, -1.9) - 0.05, -1.9); copy(THREE, scene, cypressVox(6, 44), 0.06, 4.5, Y(4.5, -1.5) - 0.05, -1.5);
    // the valley: hills one behind the other, a river, a village and its church
    const far = fineLayer(0.4), LY = -5.2; far.box(-46, LY - 0.4, -31, 46, LY, -3, (x, y, z) => { const c = Math.sin(z * 0.21) * 6 + 8 + z * 0.05, d = Math.abs(x + c); return d < 3 ? pick(["#7ab8e8", "#8cc6f0", "#6cacde"], x, z) : pick(["#7ab05c", "#86ba64", "#6ea452", "#a8c468", "#d8c878"], x >> 3, z >> 2); });
    ridges(far, [[-22, -29.4, 16, 1.2, 8.6, "#6a8ab0"], [1, -29.6, 16, 1, 6.6, "#7494b8"], [23, -29.4, 15, 1.2, 9.0, "#6484aa"], [-19, -27, 12, 2.4, 6.2, "#5a9068"], [18, -27, 12, 2.4, 6.4, "#528862"], [-31, -17, 12, 7, 6, "#4f8a4e"], [31, -17, 12, 7, 6, "#4a8449"]], LY);
    const T = fineLayer(0.15), lamps = fineLayer(0.15), roofs = ["#c0603a", "#b05434", "#cc7048", "#8a5a8a"];
    const house = (x, z, w, d, h, i) => { T.box(x, LY, z, x + w, LY + h, z + d, mix(["#f4ead4", "#f0dcc0", "#e8e4dc", "#f6e2c8"][i & 3], 0.03)); for (let k = 0; k < 7; k++) T.box(x - 0.15, LY + h + k * 0.15, z - 0.15 + k * d * 0.075, x + w + 0.15, LY + h + (k + 1) * 0.15, z + d + 0.15 - k * d * 0.075, (a, b, c) => pick([roofs[i & 3], mix(roofs[i & 3], 0.08)(a >> 1, b, 0)], a >> 1, b)); for (let q = 0; q < Math.max(1, Math.floor(w / 0.9)); q++) (hash(i, q, 5) > 0.25 ? lamps : T).box(x + 0.3 + q * 0.9, LY + h * 0.45, z + d, x + 0.6 + q * 0.9, LY + h * 0.45 + 0.45, z + d + 0.15, hash(i, q, 5) > 0.25 ? "#ffd070" : "#5a7a9a"); T.box(x + w * 0.7, LY + h + 0.5, z + d * 0.4, x + w * 0.7 + 0.3, LY + h + 1.35, z + d * 0.4 + 0.3, "#a86a50"); };
    for (let i = 0; i < 19; i++) house(-3.8 + (i % 7) * 2.35 + Math.floor(i / 7) * 0.9 + hash(i, 61) * 0.6 + (i % 7 > 2 ? 2.6 : 0), -21.5 - Math.floor(i / 7) * 3.1, 1.5 + hash(i, 62) * 0.8, 1.6, 1.25 + hash(i, 63) * 0.7, i);
    { const x = 3.3, z = -22; T.box(x, LY, z - 2.6, x + 2.4, LY + 2.6, z + 1.2, mix("#f6efe0", 0.03)); for (let k = 0; k < 9; k++) T.box(x - 0.15 + k * 0.15, LY + 2.6 + k * 0.15, z - 2.75, x + 2.55 - k * 0.15, LY + 2.75 + k * 0.15, z + 1.35, (a, b, c) => pick(["#7a5a9a", "#6e508e"], b, c >> 1)); T.box(x + 0.45, LY, z + 1.2, x + 1.95, LY + 5.1, z + 2.7, mix("#faf4e6", 0.03)); for (let k = 0; k < 12; k++) T.box(x + 0.35 + k * 0.065, LY + 5.1 + k * 0.18, z + 1.1 + k * 0.065, x + 2.05 - k * 0.065, LY + 5.28 + k * 0.18, z + 2.8 - k * 0.065, "#7a5a9a"); T.box(x + 1.12, LY + 7.2, z + 1.9, x + 1.28, LY + 8.6, z + 2.05, "#f0c040"); T.box(x + 0.8, LY + 7.95, z + 1.9, x + 1.6, LY + 8.1, z + 2.05, "#f0c040"); lamps.box(x + 0.95, LY + 3.7, z + 2.7, x + 1.45, LY + 4.5, z + 2.85, "#ffd070"); T.box(x + 0.9, LY, z + 2.7, x + 1.5, LY + 1.35, z + 2.85, "#8a5230"); }
    for (let i = 0; i < 46; i++) { const x = -20 + hash(i, 71) * 40, z = -30 + hash(i, 72) * 15, r = 0.55 + hash(i, 73) * 0.45; if (x > -5.5 && x < 17 && z < -19) continue; if (Math.abs(x + Math.sin((z / 0.4) * 0.21) * 2.4 + 3.2 + z * 0.05) < 2.2) continue; T.ball(x, LY + r * 0.9, z, r, r * 1.15, r, (a, b, c) => pick(["#4a8a44", "#5a9a50", "#3f7a3c", "#6aa858"], a, b, c)); }
    scene.add(far.mesh(THREE, { cast: false, recv: false }), aside(T.mesh(THREE, { cast: false, recv: false }), 3)); const lm = aside(lamps.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#ffb84a"), fog: false } }), 7); scene.add(lm);
    // the sun comes up behind the far hills
    const sunL = fineLayer(0.2); sunL.ball(0, 0, 0, 2.5, 2.5, 0.4, (x, y) => (Math.hypot(x, y) > 10.6 ? "#ffd878" : Math.hypot(x, y) > 7 ? "#ffe69a" : "#fff6cc")); const sun = sunL.mesh(THREE, { cast: false, recv: false }); sun.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); sun.position.set(-6.5, -5.93, -30.8); scene.add(sun); const sg = glowAt(THREE, scene, -6.5, -6, -30.9, 28, 0, "#ffb04a", 0);
    // birds that fly over the valley in the morning
    const birds = [0, 1, 2, 3, 4].map((i) => { const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: "#ffffff" }), w = [-1, 1].map((s) => { const p = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.16), mat); b.position.x = s * 0.17; p.add(b); g.add(p); return { p, s }; }); const b = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.38), mat); g.add(b); g.visible = false; g.userData.ignoreBounds = true; scene.add(g); return { g, w, i }; });
    const hemi = new THREE.HemisphereLight("#a8b8f4", "#585878", 0.72); scene.add(hemi); const key = overhead(THREE, scene, "#dfe6ff", 0.52, [-3.2, 9, 4.4], [0, 0, 0], 6), warm = new THREE.PointLight("#ffe0b8", 0.35, 6, 1.2); warm.position.set(0, 1.8, 2.8); scene.add(warm);
    const C = (h) => new THREE.Color(h), mixC = (into, a, b, k) => into.lerpColors(a, b, k), cs = { k0: C("#dfe6ff"), k1: C("#fff0cc"), h0: C("#a8b8f4"), h1: C("#fff6e8"), g0: C("#585878"), g1: C("#8a9a68"), f0: C("#2c3a78"), f1: C("#ffd9b0") };
    let d = 0;
    return { marks: { "kid-1": at(-0.62, 0.35, 0.3), "kid-2": at(0.62, 0.35, -0.3), mom: at(-1.75, -0.15, 0.5), dad: at(1.75, -0.15, -0.5) }, solids: [[-3.55, -1.35, 0.4, 0.4, 2]], solidNames: ["the apple tree"],
      shots: { wide: { pos: [0, 1.45, 5.2], look: [0, 1.05, -0.6] }, far: { pos: [0.4, 2.2, 6.9], look: [0, 1.35, -1.6] }, card: { pos: [0, 1.7, 6.4], look: [0, 1.75, -1.6] } },
      parts: { "hill.dawn": { fade: 5.5, set(k) { d = smooth(k); } } },
      tick(t, idle) { paint(d, idle); sun.position.y = -4.63 + d * 7.93; sun.visible = d > 0.01; sg.position.y = sun.position.y; sg.material.uniforms.amt.value = d * 0.75; mixC(key.color, cs.k0, cs.k1, d); key.intensity = 0.52 + d * 0.24; mixC(hemi.color, cs.h0, cs.h1, d); mixC(hemi.groundColor, cs.g0, cs.g1, d); hemi.intensity = 0.72 - d * 0.08; warm.intensity = 0.35 - d * 0.2; mixC(scene.fog.color, cs.f0, cs.f1, d); scene.fog.far = 80 + d * 40; lm.material.emissiveIntensity = 1 - d * 0.85;
        for (const { g, w, i } of birds) { const p = mod(idle * 0.045 + i * 0.045, 1); g.visible = d > 0.35; g.position.set(-15 + p * 30, 4.2 + i * 0.35 + Math.sin(idle * 0.8 + i) * 0.3, -14 - (i % 3)); g.rotation.y = Math.PI / 2; const f = Math.sin(idle * 7 + i * 1.3) * 0.6; for (const { p: q, s } of w) q.rotation.z = s * f; } } };
  };

  // ───────── both churches, and the angels over them ─────────
  SETS["glory-together"] = function (THREE, scene, opts) {
    const base = SETS["east-west-prayer"](THREE, scene, opts), A = [[-3.16, 3.4], [-1.66, 3.4], [1.52, 3.4], [2.98, 3.4]], marks = { ...base.marks }, up = A.map(([x, y], i) => { const m = (marks[`up-${i + 1}`] = at(x, -1.75, 0, y - 0.55)); return { m, y: y - 0.55 }; });
    // a ceiling over both, so the walls do not end in the dark: blue with gold stars, and dark beams
    const L = fineLayer(0.1); for (let x = -52; x < 52; x++) for (let z = -34; z < 47; z++) { if (x < 0) L.set(x, 47, z, mod(x, 6) === 3 && mod(z + (Math.floor(x / 6) & 1) * 3, 6) === 3 ? "#f0c860" : pick(["#2b4580", "#273f76", "#2f4a88"], x >> 1, z >> 1)); else { L.set(x, 47, z, pick(["#8a6240", "#80593a", "#946a46"], x >> 3, z >> 2)); } if (mod(z, 14) < 2) for (let y = 45; y < 47; y++) L.set(x, y, z, x < 0 ? GOLD[(x + z) & 1] : pick(["#5e3e24", "#664428"], x >> 2, y)); }
    scene.add(aside(L.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#141016") } }), 1.3));
    const glows = A.map(([x, y]) => glowAt(THREE, scene, x, y, -2.1, 2.7, 0, "#ffd070", 0)), N = 80, sm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: "#ffe6a0", transparent: true, depthWrite: false }), N), m4 = new THREE.Matrix4(); sm.frustumCulled = false; sm.userData.ignoreBounds = true; scene.add(sm);
    const lamps = [-2.55, 2.55].map((x) => { const l = new THREE.PointLight("#ffd890", 0, 6, 1.2); l.position.set(x, 3.0, 0.4); scene.add(l); return l; });
    let g = 0;
    Object.assign(marks, { "e-1": at(-4.1, -0.65, 0.7), "e-2": at(-3.0, -0.25, 0.5), "e-3": at(-1.08, -0.65, -0.7), "e-4": at(-2.1, -0.25, -0.5), "w-1": at(1.05, -0.65, 0.7), "w-2": at(2.08, -0.25, 0.5), "w-3": at(3.0, -0.25, -0.5), "w-4": at(4.1, -0.65, -0.7) });
    return { ...base, marks, parts: { ...base.parts, "together.glory": { fade: 2, set(k) { g = smooth(k); } } },
      shots: { ...base.shots, wide: { pos: [0, 2.15, 7.7], look: [0, 1.68, -2.0] }, card: { pos: [0, 2.2, 7.7], look: [0, 1.9, -2.0] }, east: { pos: [-2.4, 1.6, 4.3], look: [-2.55, 0.86, -1.6] }, west: { pos: [2.4, 1.6, 4.3], look: [2.55, 0.86, -1.6] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); up.forEach(({ m, y }, i) => { m.pos[1] = y + Math.sin(idle * 0.9 + i * 1.5) * 0.045; }); glows.forEach((q, i) => { q.material.uniforms.amt.value = g * (0.26 + Math.sin(idle * 1.5 + i) * 0.05); }); lamps.forEach((l) => { l.intensity = g * 0.35; });
        sm.visible = g > 0.02; if (sm.visible) { for (let i = 0; i < N; i++) { const p = mod(idle * (0.045 + hash(i, 3) * 0.04) + hash(i, 1), 1), s = g * Math.sin(p * Math.PI) * (0.6 + hash(i, 5)); m4.makeScale(s, s, s); m4.setPosition(-4.8 + hash(i, 2) * 9.6 + Math.sin(idle * 0.6 + i) * 0.1, 4.3 - p * 3.3, -1.9 + hash(i, 4) * 1.6); sm.setMatrixAt(i, m4); } sm.instanceMatrix.needsUpdate = true; } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
