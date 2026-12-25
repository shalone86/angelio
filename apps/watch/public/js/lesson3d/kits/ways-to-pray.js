// "Ways to Pray" (pray-3d lesson 2, Dec 2026). Loaded last, after how-we-pray (the garden), how-we-live (its fine-block tools), mary and mercy (the two
// icons) and latin (the stained glass). Places and props only: the people are his.
//   SETS["candle-corner"]    a family's prayer corner at night: the icon of Christ and the icon of the Theotokos under an
//                            embroidered cloth, a red oil lamp, candles in sand, a Bible, the moon in the window. Marks: child (kneeling
//                            alone before the icons), f1, f2, f4, f5 (a family round them). Shots: wide, child, family.
//   SETS["farmer-chapel"]    (option pews: false) a small stone village church long ago: an altar with the tabernacle, the red lamp, a tall window with the
//                            sun coming in, the farmer's straw hat on the pew and his rake by the wall. Marks: farmer, priest.
//                            Shots: wide, look.
//   SETS["east-west-prayer"] an Eastern church and a Roman one side by side, the same size: an icon screen with its royal doors;
//                            an altar with the tabernacle and stained glass. Marks: e1, e2, e4, e5, w1, w2, w4, w5. Shots: wide, east, west, card.
//   SETS["mountain-night"]   the top of a mountain in Galilee at night: rocks, thyme and an olive tree, the moon on the lake far
//                            below, a village with its lamps lit. Mark: jesus (level ground). Shots: wide, near.
//   PROPS["straw-hat"]       the farmer's hat. PROPS["prayer-candles"] a brass tray of sand with thin candles. Each has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n;
  const GOLD = ["#d8a840", "#cc9a34", "#e4b850"], WOOD = ["#7a4e2c", "#714726", "#835634", "#6c4222"], RED = ["#8a2430", "#94293a", "#80202c"];
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const plank = (w = 5) => (x, y, z) => (mod(y, w) === 0 ? "#5a361c" : pick(WOOD, x >> 3, Math.floor(y / w), z));
  /** The soft light round a flame: always turned to us. */
  const glowAt = (THREE, scene, x, y, z, size = 0.6, amt = 0.6, color = "#ffb95e") => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) }, amt: { value: amt } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xyz += normalize(-mv.xyz) * 0.12; mv.xy += position.xy; gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set(x, y, z); scene.add(m); return m;
  };
  const flame = (THREE, scene, list, x, y, z, s = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.026 * s, 0.06 * s, 0.026 * s), new THREE.MeshBasicMaterial({ color: "#ffd98a" })); m.position.set(x, y + 0.03 * s, z); scene.add(m); list.push(m); return m; };
  const flicker = (list, idle) => list.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 1.7) * 0.16; });
  const overhead = (THREE, scene, color, power, pos, to, r = 6) => { const k = new THREE.DirectionalLight(color, power); k.position.set(...pos); k.target.position.set(...to); k.castShadow = true; Object.assign(k.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 24 }); scene.add(k, k.target); return k; };
  const putProp = (THREE, scene, kit, spec, x, y, z, ry = 0, s = 1) => { const g = PROPS[kit](THREE, { spec }).group; g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g); return g; };
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };

  // ───────── the farmer's straw hat: a wide woven brim, a round crown, a faded blue band ─────────
  const strawVox = () => {
    const v = new Vox(), S = ["#e2c274", "#d8b664", "#ecce84", "#cdaa58"];
    for (let x = -13; x <= 13; x++) for (let z = -13; z <= 13; z++) {
      const d = Math.hypot(x, z), a = Math.atan2(z, x), c = S[(Math.floor(d) + Math.floor((a + 3.2) * 6)) & 3];
      if (d <= 13.2 && d > 5.6) v.set(x, d > 12 ? 1 : 0, z, d > 12.2 ? S[3] : c);
      for (let y = 0; y < 9; y++) { const r = y < 6 ? 6.6 : y === 6 ? 6 : y === 7 ? 5 : 3.4; if (d <= r && (d > r - 1.5 || y >= 7)) v.set(x, y, z, y === 1 || y === 2 ? (mod(Math.floor(a * 6), 2) ? "#5a7aa8" : "#527098") : c); }
    }
    return v;
  };
  PROPS["straw-hat"] = asProp(strawVox, 0.019);
  // ───────── a round brass tray of sand with thin beeswax candles (the flames are lit in the set) ─────────
  const CANDLES = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = i ? 3 + (i % 3) * 2.2 : 0; return [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), 9 + Math.floor(hash(i, 5) * 6)]; });
  const trayVox = () => {
    const v = new Vox(), B = ["#c9a040", "#bc9236", "#d6ae4c"];
    for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) { const d = Math.hypot(x, z); if (d <= 11.2) { if (d > 6 && d < 8) v.set(x, 0, z, B[1]); v.set(x, 1, z, pick(B, x, z)); if (d > 10) { v.set(x, 2, z, B[0]); v.set(x, 3, z, B[2]); } else v.set(x, 2, z, pick(["#e0cfa4", "#d6c494", "#e8d8b0"], x, z, 2)); } }
    for (const [x, z, h] of CANDLES) for (let y = 3; y < 3 + h; y++) v.set(x, y, z, y === 2 + h ? "#ffb347" : y & 1 ? "#f0d99a" : "#e8cf8c");
    return v;
  };
  PROPS["prayer-candles"] = asProp(trayVox, 0.018);
  const candleTray = (THREE, scene, flames, x, y, z, s = 0.018) => { const m = trayVox().mesh(THREE, s); m.position.set(x, y, z); scene.add(m); for (const [a, b, h] of CANDLES) flame(THREE, scene, flames, x + (a + 0.5) * s, y + (3 + h) * s, z + (b + 0.5) * s, 0.8); glowAt(THREE, scene, x, y + 0.3, z, 0.9, 0.42); };

  // red cross-stitch on white linen
  const stitch = (x, y) => { const a = mod(x, 8), b = mod(y, 10), d = Math.abs(a - 3.5) + Math.abs(b - 4.5); return b === 9 ? "#a82030" : d < 1.6 ? "#2a2a30" : d < 3.2 ? "#c02a38" : d > 6.4 ? "#c02a38" : "#f8f4ea"; };
  // a crucifix's or a tabernacle's little parts: boxes counted in blocks round a middle
  const parts = (L, ox, oy, oz) => (x0, y0, d0, x1, y1, d1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = -d0; z <= d1; z++) L.set(ox + x, oy + y, oz + z, typeof c === "function" ? c(x, y, z) : c); };
  /** The tabernacle: a little golden house with two doors, a cross on each, a stepped roof with a cross. */
  const tabernacle = (tab) => {
    tab(-12, 0, 9, 11, 1, 9, "#e8decb"); tab(-10, 2, 7, 9, 21, 7, (x, y) => GOLD[(x + y) & 1]); tab(-11, 22, 8, 10, 23, 8, GOLD[2]);
    for (let k = 0; k < 8; k++) tab(-9 + k, 24 + k, 7 - k, 8 - k, 24 + k, 7 - k, (x, y) => GOLD[(x + y) & 1 ? 1 : 2]);
    for (let x = -8; x <= 7; x++) for (let y = 3; y <= 20; y++) { const X = Math.abs(x + 0.5), edge = X > 7 || y === 3 || y === 20 || X < 1, cr = (Math.abs(X - 4) < 1 && y > 6 && y < 17) || (Math.abs(X - 4) < 2.6 && y > 11 && y < 14); tab(x, y, -8, x, y, 8, cr ? "#fff2b8" : edge ? "#a87a24" : pick(["#e4b850", "#dcae48"], x, y)); }
  };
  const flowers = (P, X, y, z, pot) => { P.ball(X, y, z, 0.12, 0.14, 0.12, mix(pot, 0.05)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.04 + (i % 5) * 0.045; P.ball(X + Math.cos(a) * r, y + 0.17 + (4 - (i % 5)) * 0.05 + hash(i, 2) * 0.05, z + Math.sin(a) * r, 0.05, 0.045, 0.05, i % 3 === 0 ? pick(LEAF, i, 4) : ["#fbf6ee", "#f0d060", "#fbf6ee", "#e88aa8"][i % 4]); } };

  // ───────── the prayer corner at night ─────────
  SETS["candle-corner"] = function (THREE, scene) {
    scene.background = new THREE.Color("#141226");
    const B = fineLayer(0.05), P = fineLayer(0.03), W = 3.6, WZ = -2.1, H = 3.3, flames = [];
    const PL = ["#c98f5e", "#c48a59", "#ce9563"], wall = (u, y, k) => {                                // warm plaster over a paneled foot, a painted band of flowers
      if (y < 2) return "#4e2e18"; if (y < 17) { const a = mod(u, 14); return y === 16 ? "#5a361c" : a === 0 || a === 13 || y === 2 || y === 15 ? "#5e3a20" : a === 1 || a === 12 || y === 3 || y === 14 ? "#8a5a34" : pick(WOOD, u >> 2, y >> 2, k); }
      if (y >= 47 && y < 54) { const a = mod(u, 14), d = Math.abs(a - 6.5) + Math.abs(y - 50); return y === 47 || y === 53 ? "#8a2f2a" : d < 1.6 ? "#f0c860" : d < 3.4 ? "#b03a34" : Math.abs(y - 50) < 1 ? "#4f7a48" : "#ecd9b4"; }
      return pick(PL, u >> 2, y >> 2, k); };
    const wx0 = -2.95, wx1 = -1.65, wy0 = 1.15, wy1 = 2.25;                                             // the window on the left
    for (let x = B.r(-W); x < B.r(W); x++) for (let y = 0; y < B.r(H); y++) { const X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05; if (X > wx0 && X < wx1 && Y > wy0 && Y < wy1) continue; for (let k = -2; k < 0; k++) B.set(x, y, B.r(WZ) + k, wall(x, y, 1)); }
    for (const s of [-1, 1]) for (let z = B.r(WZ); z < B.r(4.6); z++) for (let y = 0; y < B.r(H); y++) B.set(s < 0 ? B.r(-W) - 1 : B.r(W), y, z, wall(z, y, 2));
    B.box(-W, H, WZ - 0.1, W, H + 0.1, 4.6, (x, y, z) => pick(WOOD, x >> 1, 1, z >> 4)); for (const z of [-1.2, 0.2, 1.6, 3.0]) B.box(-W, H - 0.2, z, W, H, z + 0.2, (x, y) => pick(["#5a361c", "#523018", "#643e22"], x >> 2, y));
    B.box(-W, -0.1, WZ - 0.1, W, 0, 4.6, (x, y, z) => { const r = Math.floor(x / 5); return mod(x, 5) === 0 || mod(z + r * 11, 34) === 0 ? "#6e4526" : pick(["#a8703e", "#a06838", "#b07844", "#986234"], r, Math.floor((z + r * 11) / 34), 3); });
    // the window: a deep sill, wooden bars, curtains, and the night outside
    for (const [a, b, c, d] of [[wx0 - 0.1, wy0 - 0.1, wx1 + 0.1, wy0], [wx0 - 0.1, wy1, wx1 + 0.1, wy1 + 0.1], [wx0 - 0.1, wy0, wx0, wy1], [wx1, wy0, wx1 + 0.1, wy1]]) B.box(a, b, WZ - 0.1, c, d, WZ + 0.05, mix("#8a5c34", 0.06));
    B.box((wx0 + wx1) / 2 - 0.025, wy0, WZ - 0.1, (wx0 + wx1) / 2 + 0.025, wy1, WZ - 0.05, "#8a5c34"); B.box(wx0, 1.7, WZ - 0.1, wx1, 1.75, WZ - 0.05, "#8a5c34");
    for (const s of [-1, 1]) { const x = s < 0 ? wx0 - 0.2 : wx1 - 0.12; for (let i = 0; i < 11; i++) for (let y = P.r(0.95); y < P.r(2.42); y++) P.set(P.r(x) + i, y, P.r(WZ + 0.12) + (i % 4 < 2 ? 1 : 0), y < P.r(1.0) ? "#e0b44a" : (i + (y >> 2)) % 7 === 0 ? "#4a6aa4" : "#3a5890"); }
    P.box(wx0 - 0.3, 2.42, WZ + 0.1, wx1 + 0.3, 2.47, WZ + 0.18, "#5a361c");
    const night = fineLayer(0.1); night.box(-6, -1, WZ - 3.4, 1, 5, WZ - 3.3, (x, y) => (hash(x, y, 4) > 0.985 ? "#fdf6d8" : y > 24 ? "#1c2a5c" : "#26386e")); night.ball(-3.75, 2.2, WZ - 3.1, 0.34, 0.34, 0.1, (x, y) => (hash(x, y, 9) > 0.8 ? "#e6dfc0" : "#fbf6de"));
    for (let i = 0; i < 26; i++) night.ball(-5 + i * 0.22, 0.75 + hash(i, 3) * 0.3, WZ - 2.4, 0.3, 0.35 + hash(i, 4) * 0.3, 0.2, (x, y, z) => pick(["#1c3a34", "#20423a", "#18322e"], x, y, z));
    scene.add(night.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#3a4468") } })); glowAt(THREE, scene, -3.75, 2.2, WZ - 2.9, 1.7, 0.35, "#cfdcff");
    // the icons: Christ on the right and the Theotokos on the left, as on an icon screen, a cross above, the linen cloth over both
    const IY = 1.17; putProp(THREE, scene, "christ-icon", {}, 0.47, IY, WZ + 0.06); putProp(THREE, scene, "theotokos-icon", { v: 0.0137 }, -0.47, IY - 0.02, WZ + 0.03);
    const L = fineLayer(0.02), z0 = L.r(WZ + 0.13), half = 50, IT = L.r(IY + 0.94);
    for (let x = -half; x < half; x++) { const y = IT + Math.round(5 * Math.cos((x / half) * 1.57)); for (let k = -7; k < 4; k++) L.set(x, y + k, z0, stitch(x + 200, k + 8)); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let y = 0; y < 58; y++) L.set(s < 0 ? -half - i : half - 1 + i, IT + 3 - y, z0 + (i % 4 === 1 ? 1 : 0), y > 55 ? (i & 1 ? "#a82030" : "#f8f4ea") : stitch(i, y));
    for (const [a, b, c, d] of [[-2, 0, 2, 26], [-8, 15, 8, 19], [-5, 21, 5, 23]]) L.box(a * 0.02, IY + 1.1 + b * 0.02, WZ + 0.02, c * 0.02, IY + 1.1 + d * 0.02, WZ + 0.08, (x, y) => GOLD[(x + y) & 1]);
    // the chest under them: carved doors, a white cloth, a jug of flowers, the Bible open on its stand, the candles, the red lamp
    B.box(-0.95, 0, WZ + 0.05, 0.95, 0.85, WZ + 0.55, (x, y) => { const a = mod(x, 19); return y < 2 || y > 14 ? "#5a361c" : a < 2 || a > 16 || y < 4 || y > 12 ? "#6c4222" : Math.abs(a - 9) + Math.abs(y - 8) < 3 ? "#c8963a" : Math.abs(a - 9) + Math.abs(y - 8) < 5 ? "#5e3a20" : "#8a5c34"; });
    P.box(-1.02, 0.85, WZ + 0.05, 1.02, 0.88, WZ + 0.6, "#f8f4ea"); for (let x = P.r(-0.99); x < P.r(0.99); x++) for (let k = 0; k < 10; k++) if (k < 8 || x & 1) P.set(x, P.r(0.85) - k, P.r(WZ + 0.6), k > 7 ? "#f8f4ea" : stitch(x + 80, k));
    candleTray(THREE, scene, flames, 0.0, 0.88, WZ + 0.36);
    const book = fineLayer(0.02); for (let x = -10; x < 10; x++) for (let k = 0; k < 14; k++) { const y = 2 + Math.round(k * 0.8), c = Math.abs(x + 0.5) < 1 ? "#d8c8a0" : k % 3 === 1 && Math.abs(x + 0.5) > 1.6 && Math.abs(x + 0.5) < 8.6 ? "#8a7a62" : "#fbf4e2"; book.set(x, y, -k, x === -10 || x === 9 ? "#e8dcc0" : c); book.set(x, y - 1, -k, "#8a2430"); }
    { const m = book.mesh(THREE); m.position.set(0.62, 0.88, WZ + 0.42); scene.add(m); }
    P.ball(-0.66, 0.99, WZ + 0.33, 0.09, 0.11, 0.09, mix("#4a78b0", 0.06)); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.03 + (i % 4) * 0.035; P.ball(-0.66 + Math.cos(a) * r, 1.13 + (3 - (i % 4)) * 0.045, WZ + 0.33 + Math.sin(a) * r, 0.045, 0.04, 0.045, i % 4 === 3 ? pick(LEAF, i, 2) : BLOOM[i % 6]); }
    const LY = 1.72, LZ = WZ + 0.42; P.box(-0.06, LY, LZ - 0.06, 0.06, LY + 0.09, LZ + 0.06, "#c0202c"); P.box(-0.09, LY + 0.09, LZ - 0.09, 0.09, LY + 0.12, LZ + 0.09, GOLD[2]); P.box(-0.03, LY - 0.06, LZ - 0.03, 0.03, LY, LZ + 0.03, GOLD[1]);
    for (let y = P.r(LY + 0.21); y < P.r(H); y++) if (y % 3) P.set(0, y, P.r(LZ), GOLD[0]); flame(THREE, scene, flames, 0.01, LY + 0.12, LZ + 0.01, 1.1); glowAt(THREE, scene, 0, LY + 0.12, LZ, 0.7, 0.6, "#ff8a5a");
    // the room: a bookcase, a basket of toys, a rug, family pictures
    B.box(1.75, 0, WZ, 3.1, 2.1, WZ + 0.4, (x, y) => (y % 13 < 1 || x === B.r(1.75) || x === B.r(3.1) - 1 ? "#5e3a20" : "#4a2c18")); for (let r = 0; r < 3; r++) B.cut(1.8, 0.05 + r * 0.65, WZ + 0.1, 3.05, 0.6 + r * 0.65, WZ + 0.5);
    for (let r = 0; r < 3; r++) for (let x = 1.83, i = 0; x < 2.96; i++) { const w = 0.03 + Math.floor(hash(i, r, 6) * 3) * 0.03, h = 0.3 + hash(i, r, 7) * 0.18, c = ["#a83a3a", "#3a6a9a", "#4f8a50", "#c8963a", "#7a4a8a", "#d8c8a0"][Math.floor(hash(i, r, 9) * 6)]; if (hash(i, r, 8) > 0.12) P.box(x, 0.06 + r * 0.65, WZ + 0.12, x + w, 0.06 + r * 0.65 + h, WZ + 0.36, (a, y) => (y % 11 === 4 ? "#e8d088" : c)); x += w + 0.004; }
    B.box(2.5, 0, WZ + 0.65, 3.1, 0.3, WZ + 1.15, (x, y, z) => ((x + y + z) & 1 ? "#c89a5a" : "#b08248")); for (const [x, z, c] of [[2.65, 0.8, "#e8574a"], [2.88, 0.9, "#3a78c2"], [2.75, 1.0, "#f0b632"]]) P.ball(x, 0.34, WZ + z, 0.1, 0.1, 0.1, c);
    const rug = fineLayer(0.05); for (let x = -40; x < 40; x++) for (let z = -22; z < 26; z++) { const e = Math.min(x + 40, 39 - x, z + 22, 25 - z), d = Math.abs(mod(x, 16) - 7.5) + Math.abs(mod(z + 6, 16) - 7.5); rug.set(x, 0, z, e < 1 ? "#e8d8b0" : e < 3 ? "#2f4a7a" : e < 4 ? "#e0b44a" : d < 2 ? "#f0d890" : d < 5 ? "#2f4a7a" : d < 6.2 ? "#e0b44a" : pick(RED, x >> 1, z >> 1)); }
    { const m = rug.mesh(THREE, { cast: false }); m.position.set(0, -0.032, 0.25); scene.add(m); }
    for (const [x, y, c] of [[2.05, 2.36, "#5a9ad0"], [2.75, 2.33, "#e8a0b0"]]) { P.box(x - 0.2, y - 0.16, WZ, x + 0.2, y + 0.16, WZ + 0.05, "#6c4222"); P.box(x - 0.16, y - 0.12, WZ + 0.05, x + 0.16, y + 0.12, WZ + 0.08, (a, b) => (b < P.r(y - 0.03) ? "#7fae58" : hash(a, b) > 0.85 ? "#fbf6ee" : c)); }
    scene.add(B.mesh(THREE), aside(P.mesh(THREE)), L.mesh(THREE));
    scene.add(new THREE.HemisphereLight("#d8cce4", "#8a6248", 0.72)); overhead(THREE, scene, "#ffe2b8", 0.34, [0.4, 9, 2.6], [0, 0, -0.8], 5);
    const warm = [[0, 1.45, WZ + 1.0, 0.8, 4.6], [0.4, 1.7, 2.6, 0.75, 7]].map(([x, y, z, p, r]) => { const l = new THREE.PointLight("#ffc27a", p, r, 1.3); l.position.set(x, y, z); l.userData.p = p; scene.add(l); return l; });
    const moon = new THREE.PointLight("#9fb8ff", 0.4, 3.2, 1.4); moon.position.set(-2.4, 1.8, WZ + 0.9); scene.add(moon);
    const f = (x, z, turn = 0) => at(x, z, toward(x, z, 0, -2.2) + turn);
    return {
      marks: { child: at(-0.8, -0.75, 1.35), f1: at(-1.75, -0.45, 1.3), f2: at(-1.2, -1.05, 1.3), f4: at(1.2, -1.05, -1.3), f5: at(1.75, -0.45, -1.3) },
      solids: [[0, WZ + 0.3, 1.9, 0.6, 1], [2.45, WZ + 0.2, 1.35, 0.4, 2], [2.8, WZ + 0.9, 0.6, 0.5, 0.4]], solidNames: ["the chest", "the bookcase", "the basket"],
      shots: { wide: { pos: [0.5, 1.75, 4.1], look: [-0.1, 1.05, -1.4] }, child: { pos: [0.95, 1.5, 2.2], look: [-0.25, 0.66, -1.5] }, family: { pos: [0, 1.75, 3.7], look: [0, 0.85, -1.2] } },
      tick(t, idle) { flicker(flames, idle); warm.forEach((l, i) => { l.intensity = l.userData.p * (1 + Math.sin(idle * 6.1 + i * 2) * 0.035); }); },
    };
  };

  // ───────── the farmer's church ─────────
  SETS["farmer-chapel"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#2a241e");
    const B = fineLayer(0.05), P = fineLayer(0.03), W = 3.3, WZ = -2.5, H = 3.9, flames = [], stone = ashlar(["#cfc2a6", "#c6b899", "#d8ccb2", "#bdae8e"], "x", 6, 14), side = ashlar(["#c4b698", "#bbac8c", "#cec1a4", "#b2a382"], "z", 6, 14);
    const niche = (X, Y) => { const dx = Math.abs(X), r = 0.95; return Y < 0.3 ? 9 : Y < 2.2 ? dx - r : Math.hypot(dx, Y - 2.2) - r; };
    for (let x = B.r(-W); x < B.r(W); x++) for (let y = 0; y < B.r(H); y++) { const n = niche((x + 0.5) * 0.05, (y + 0.5) * 0.05), z = B.r(WZ);
      if (n < 0) { const star = mod(x + (Math.floor(y / 8) % 2) * 5, 10) === 5 && mod(y, 8) === 4; B.set(x, y, z - 7, star ? "#f0c860" : pick(["#2f4a7c", "#2c4574", "#334f84"], x >> 1, y >> 1)); if (n > -0.06) for (let k = -7; k < 0; k++) B.set(x, y, z + k, "#d8ccb0"); continue; }
      if (n < 0.2) { for (let k = -7; k < 2; k++) B.set(x, y, z + k, n > 0.14 ? "#b8a988" : y > 44 && mod(Math.round(Math.atan2(y - 44, x) * 9), 3) === 0 ? "#c8baa0" : "#e6dcc4"); continue; }
      for (let k = -2; k < (y < 6 ? 1 : 0); k++) B.set(x, y, z + k, stone(x, y, 1)); }
    // side walls; on the right a tall window with the sun in it
    const win = (Z, Y) => { const dz = Math.abs(Z + 0.75), r = 0.42; return Y < 1.3 ? 9 : Y < 2.55 ? dz - r : Math.hypot(dz, Y - 2.55) - r; };
    for (let z = B.r(WZ); z < B.r(4.4); z++) for (let y = 0; y < B.r(H); y++) { B.set(B.r(-W) - 1, y, z, side(0, y, z)); const n = win((z + 0.5) * 0.05, (y + 0.5) * 0.05); if (n < 0) continue; B.set(B.r(W), y, z, side(0, y, z)); if (n < 0.1) B.set(B.r(W) - 1, y, z, "#e6dcc4"); }
    const glass = fineLayer(0.05); for (let z = B.r(-1.2); z < B.r(-0.3); z++) for (let y = B.r(1.3); y < B.r(3); y++) if (win((z + 0.5) * 0.05, (y + 0.5) * 0.05) < 0) glass.set(B.r(W) + 1, y, z, mod(y + z, 6) === 0 || mod(y - z, 6) === 0 ? "#6a5a40" : pick(["#ffe9a8", "#ffdc84", "#f6e6b8", "#f0c878"], y >> 1, z >> 1));
    scene.add(glass.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#8a7038") } }));
    B.box(-W, H, WZ - 0.1, W, H + 0.1, 4.4, (x, y, z) => pick(WOOD, x >> 2, 1, z >> 4)); for (const z of [-1.9, -0.4, 1.1, 2.6]) { B.box(-W, H - 0.25, z, W, H, z + 0.25, (x, y) => pick(["#5a361c", "#523018", "#643e22"], x >> 2, y)); for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = s * (W - 0.1 - k * 0.05); B.box(x - 0.05, H - 0.7 + k * 0.05, z + 0.05, x + 0.05, H - 0.58 + k * 0.05, z + 0.2, "#5a361c"); } }
    const flags = (x, y, z) => { const r = Math.floor(z / 9), u = x + (mod(r, 2) ? 6 : 0) + r * 3; return mod(z, 9) === 0 || mod(u, 12) === 0 ? "#8a7e68" : pick(["#b4a68a", "#aa9c80", "#beb094", "#a29478"], Math.floor(u / 12), r, 5); };
    B.box(-W, -0.1, WZ - 0.1, W, 0, 4.4, flags);
    // two steps, the altar of stone with its white cloth and candles, the tabernacle in the niche, the lamp that says Jesus is here
    B.box(-1.6, 0, WZ, 1.6, 0.1, WZ + 1.35, mix("#d6cab0", 0.04)); B.box(-1.4, 0.1, WZ, 1.4, 0.2, WZ + 1.1, mix("#cabd9f", 0.04));
    B.box(-1.05, 0.2, WZ + 0.05, 1.05, 1.0, WZ + 0.6, (x, y) => { const a = mod(x, 14); return y > 17 || y < 6 ? "#e8decb" : a < 2 ? "#e8decb" : a === 2 || a === 13 || y === 6 || y === 17 ? "#b8a988" : Math.abs(a - 7.5) < 1 || (Math.abs(y - 13) < 1 && Math.abs(a - 7.5) < 3) ? "#d8a840" : "#d2c6ae"; });
    P.box(-1.11, 0.99, WZ + 0.03, 1.11, 1.03, WZ + 0.66, "#fbf8f0"); for (let x = P.r(-1.08); x < P.r(1.08); x++) for (let k = 0; k < 7; k++) if (k < 5 || mod(x, 4) < 2) P.set(x, P.r(0.99) - k, P.r(WZ + 0.66), k > 2 && mod(x + k, 3) === 0 ? "#e6dfcc" : "#fbf8f0");
    const T = fineLayer(0.025), tab = parts(T, 0, 41, T.r(WZ + 0.34)); tabernacle(tab);
    tab(-1, 32, 1, 0, 41, 0, GOLD[2]); tab(-4, 37, 1, 3, 38, 0, GOLD[2]);
    for (const s of [-1, 1]) for (let y = 2; y < 22; y++) for (let i = 0; i < 3; i++) { const x = s < 0 ? -12 + i : 11 - i, d = 9 - (i % 2); tab(x, y, -d, x, y, d, y < 4 ? "#d8a840" : i % 2 ? "#f4efe2" : "#fffaf0"); }      // the white veil drawn to both sides
    scene.add(T.mesh(THREE, { mat: { emissive: new THREE.Color("#3a2a08") } })); glowAt(THREE, scene, 0, 1.38, WZ + 0.5, 1.9, 0.3, "#ffd98a");
    for (const x of [-0.85, -0.6, 0.6, 0.85]) { P.box(x - 0.06, 1.03, WZ + 0.27, x + 0.06, 1.06, WZ + 0.39, GOLD[0]); P.box(x - 0.015, 1.06, WZ + 0.315, x + 0.015, 1.21, WZ + 0.345, GOLD[1]); const h = Math.abs(x) > 0.7 ? 0.36 : 0.27; P.box(x - 0.03, 1.21, WZ + 0.3, x + 0.03, 1.21 + h, WZ + 0.36, "#f8f0d8"); flame(THREE, scene, flames, x, 1.22 + h, WZ + 0.33, 1); glowAt(THREE, scene, x, 1.26 + h, WZ + 0.33, 0.5, 0.45); }
    const LX = -1.5, LY = 1.95, LZ = WZ + 0.85; P.box(LX - 0.075, LY, LZ - 0.075, LX + 0.075, LY + 0.18, LZ + 0.075, "#d42636"); P.box(LX - 0.1, LY + 0.18, LZ - 0.1, LX + 0.1, LY + 0.21, LZ + 0.1, GOLD[2]); P.box(LX - 0.05, LY - 0.06, LZ - 0.05, LX + 0.05, LY, LZ + 0.05, GOLD[1]);
    for (const dx of [-0.08, 0.08]) for (let k = 0; k < 9; k++) P.set(P.r(LX + dx * (1 - k / 9)), P.r(LY + 0.21) + k, P.r(LZ), GOLD[0]); for (let y = P.r(LY + 0.48); y < P.r(H); y++) if (y % 3) P.set(P.r(LX), y, P.r(LZ), "#9a7a34"); glowAt(THREE, scene, LX, LY + 0.09, LZ, 0.85, 0.75, "#ff4a3a");
    for (const s of [-1, 1]) flowers(P, s * 1.24, 0.34, WZ + 0.5, "#4a78b0");
    // pews with carved ends, the straw hat on the first one; the farmer's rake leans in the corner (`pews: false`: an open floor, knights-friars.js)
    if (opts.pews !== false) {
    for (const [z, x0, x1] of [[1.0, 0.75, 3.0], [2.3, 0.75, 3.0], [2.3, -3.0, -0.75]]) { B.box(x0, 0.35, z, x1, 0.42, z + 0.4, plank(9)); B.box(x0, 0.4, z + 0.35, x1, 0.85, z + 0.42, plank(4)); for (const x of [x0, x1 - 0.1]) B.box(x, 0, z - 0.05, x + 0.1, 0.9, z + 0.45, (a, y, c) => (y > 15 ? "#5a361c" : pick(WOOD, 1, y >> 1, c >> 1))); }
    putProp(THREE, scene, "straw-hat", {}, 1.25, 0.41, 1.2, 0.4);
    const rake = new THREE.Group(), R = fineLayer(0.03); R.box(-0.015, 0, -0.015, 0.015, 1.55, 0.015, mix("#a8794a", 0.06)); R.box(-0.24, 1.55, -0.03, 0.24, 1.61, 0.03, mix("#8a5c34", 0.06)); for (let i = 0; i < 6; i++) R.box(-0.225 + i * 0.09, 1.57, 0.03, -0.195 + i * 0.09, 1.6, 0.17, "#a8794a"); rake.add(R.mesh(THREE)); rake.position.set(2.75, 0, WZ + 0.62); rake.rotation.x = -0.32; scene.add(rake);
    }
    scene.add(B.mesh(THREE), aside(P.mesh(THREE)));
    const beam = new THREE.BufferGeometry(), q = [[3.28, 1.4, -1.1], [3.28, 2.9, -0.75], [-0.9, 0.9, 0.0], [-0.2, 0.0, -0.4]]; beam.setAttribute("position", new THREE.BufferAttribute(new Float32Array([...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]]), 3));
    const bm = new THREE.Mesh(beam, new THREE.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); scene.add(bm);
    scene.add(new THREE.HemisphereLight("#fff4e2", "#8a765a", 0.84)); overhead(THREE, scene, "#ffe8bc", 0.52, [2.6, 9, 2.2], [0, 0, -0.8], 5);
    const front = new THREE.PointLight("#ffe6c0", 0.6, 7, 1.3); front.position.set(1.0, 1.9, 2.4); scene.add(front); const glow = new THREE.PointLight("#ffcf8a", 0.55, 4, 1.4); glow.position.set(0, 1.7, WZ + 1.2); scene.add(glow); const red = new THREE.PointLight("#ff5a4a", 0.35, 1.6, 1.6); red.position.set(LX, LY + 0.05, LZ + 0.2); scene.add(red);
    return {
      marks: { farmer: at(-0.55, -0.45, 1.4), priest: at(-2.1, -0.75, 1.2) },
      solids: [[0, WZ + 0.55, 3.2, 1.1, 1.4], [1.87, 1.2, 2.25, 0.5, 0.9]], solidNames: ["the altar", "a pew"],
      shots: { wide: { pos: [0.9, 1.7, 3.7], look: [-0.55, 1.0, -1.7] }, look: { pos: [0.95, 1.5, 3.1], look: [0.15, 1.2, -1.7] } },
      tick(t, idle) { flicker(flames, idle); red.intensity = 0.35 + Math.sin(idle * 3.1) * 0.05; bm.material.opacity = 0.1 + Math.sin(idle * 0.5) * 0.015; },
    };
  };

  // ───────── an Eastern church and a Roman one, side by side ─────────
  SETS["east-west-prayer"] = function (THREE, scene) {
    scene.background = new THREE.Color("#241c22");
    const B = fineLayer(0.05), P = fineLayer(0.03), WZ = -3.0, EX = -2.55, RX = 2.55, W = 5.1, H = 4.7, flames = [], stone = ashlar(["#d8ccb4", "#d0c4aa", "#e0d6c0", "#ccbfa4"], "x", 7, 16), sideStone = ashlar(["#ccc0a8", "#c4b89e", "#d4cab4", "#c0b398"], "z", 7, 16);
    const sky = (x, y) => (mod(x + (Math.floor(y / 9) % 2) * 6, 12) === 5 && mod(y, 9) === 4 ? "#f0c860" : pick(["#2f4a86", "#2c457e", "#334f8e"], x >> 1, y >> 1));
    const arch = (X, Y, w, y1) => (Y < y1 ? Math.abs(X) - w : Math.hypot(X, Y - y1) - w);
    // the back walls. East: blue with gold stars. West: cut stone with a round apse of red and gold behind the altar
    for (let x = B.r(-W); x < B.r(W); x++) for (let y = 0; y < B.r(H); y++) { const z = B.r(WZ), X = (x + 0.5) * 0.05, Y = (y + 0.5) * 0.05;
      if (x < 0) { B.set(x, y, z - 1, sky(x, y)); continue; }
      const n = arch(X - RX, Y, 1.05, 2.75); if (n < 0) { B.set(x, y, z - 8, y < 20 ? "#8c3b46" : y === 20 ? "#e0b44a" : mod(x, 9) === 4 && mod(y, 9) === 4 ? "#f0c860" : pick(["#a04450", "#98404a", "#a84a56"], x >> 1, y >> 1)); if (n > -0.06) for (let k = -8; k < 0; k++) B.set(x, y, z + k, "#ddd2ba"); continue; }
      if (n < 0.2) { for (let k = -8; k < 2; k++) B.set(x, y, z + k, n > 0.13 ? "#c0b294" : "#efe6d2"); continue; }
      B.set(x, y, z - 1, stone(x, y, 1)); if (y < 5) B.set(x, y, z, "#c4b696"); }
    for (let z = B.r(WZ); z < B.r(4.6); z++) for (let y = 0; y < B.r(H); y++) { B.set(B.r(-W) - 1, y, z, y < 18 ? (y === 17 ? "#e0b44a" : pick(RED, z >> 2, y >> 2)) : sky(z, y)); B.set(B.r(W), y, z, sideStone(0, y, z)); }
    // the floors: red and cream diamonds, gray and white squares; one long step before both
    const F = fineLayer(0.1); for (let x = -51; x < 51; x++) for (let z = -31; z < 46; z++) { if (x < 0) { const a = mod(x + z, 12), b = mod(x - z, 12); F.set(x, -1, z, a === 0 || b === 0 ? "#c9a24a" : (Math.floor((x + z) / 12) + Math.floor((x - z) / 12)) & 1 ? "#9a4438" : "#dccbaa"); } else F.set(x, -1, z, x % 7 === 6 || mod(z, 7) === 6 ? "#8e8a84" : (Math.floor(x / 7) + Math.floor(z / 7)) & 1 ? "#a8a6a4" : "#e4e0d8"); }
    B.box(-W, 0, WZ, -0.35, 0.15, WZ + 1.2, (x, y, z) => (y === 2 ? pick(["#d8c8a4", "#d0be98", "#e0d2b0"], x >> 3, z >> 3) : "#b8a680")); B.box(0.35, 0, WZ, W, 0.15, WZ + 1.2, (x, y, z) => (y === 2 ? pick(["#dcd6ca", "#d4cec0", "#e4dfd4"], x >> 3, z >> 3) : "#b4ac9c"));
    // the pillar between them
    for (let y = 0; y < B.r(H); y++) { const r = y < 4 ? 8 : y < 7 ? 6.6 : y > 84 ? 5 + (y - 84) * 0.4 : 5; for (let x = -9; x < 9; x++) for (let z = -9; z < 9; z++) { const d = y < 4 ? Math.max(Math.abs(x + 0.5), Math.abs(z + 0.5)) : Math.hypot(x + 0.5, z + 0.5); if (d <= r) B.set(x, y, B.r(WZ + 0.55) + z, y === 6 || y === 84 ? "#d8a840" : y > 84 && mod(Math.round(Math.atan2(z, x) * 4), 2) ? "#cfc2a6" : pick(["#e6dcc6", "#e0d5bd", "#eae2ce"], x >> 1, y >> 2, z >> 1)); } }

    // ── East: the icon screen. Carved wood and gold, the royal doors in the middle, Christ on the right, the Theotokos on the left
    const S = fineLayer(0.03), sx = S.r(EX), sz = S.r(WZ + 0.5), HWs = 68, SB = 5, top = 92, carve = (x, y) => (mod(x + y, 6) < 2 ? "#e4b850" : mod(x - y, 6) < 2 ? "#a87a24" : "#7a4a24");
    for (let x = -HWs; x < HWs; x++) for (let y = SB; y < top; y++) { const X = Math.abs(x + 0.5), door = X < 16 && (y < 62 || Math.hypot(X, y - 62) < 16); if (door) continue; const rail = y < SB + 4 || (y > 74 && y < 79) || y >= top - 3, foot = y < 26; for (let k = -2; k < 0; k++) S.set(sx + x, y, sz + k, rail ? carve(x, y) : foot ? (mod(x, 17) < 2 || y === 25 ? "#c8963a" : Math.abs(mod(x, 17) - 9.5) + Math.abs(y - 17) < 5 ? "#c8963a" : pick(["#6a3a22", "#633620", "#714026"], x >> 2, y >> 2)) : pick(["#7a2a30", "#74262c", "#822e34"], x >> 1, y >> 1)); }
    for (const c of [-66, -19, 18, 65]) for (let y = SB; y < 75; y++) for (let a = -2; a <= 2; a++) for (let k = 0; k < 4; k++) if (Math.abs(a) < 2 || (k > 0 && k < 3)) S.set(sx + c + a, y, sz + k, y < SB + 4 || y > 70 ? GOLD[2] : mod(y + a + k * 2, 7) < 2 ? "#6e3a22" : GOLD[(y >> 1) & 1]);
    for (let x = -HWs - 2; x < HWs + 2; x++) for (const [y, k] of [[74, 3], [75, 4], [78, 3], [top - 3, 3], [top - 2, 4], [top - 1, 4]]) for (let q = 0; q < k; q++) S.set(sx + x, y, sz + q, carve(x, y));
    for (let x = -18; x < 18; x++) for (let y = SB; y < 80; y++) { const X = Math.abs(x + 0.5), e = y < 62 ? 16 - X : 16 - Math.hypot(X, y - 62); if (e <= 0) { if (e > -2 && y < 74) for (let k = 0; k < 2; k++) S.set(sx + x, y, sz + k, GOLD[(x + y) & 1]); continue; }     // the royal doors: a gold lattice of vines, two icons on each, a red curtain behind
      if (y > 56) { S.set(sx + x, y, sz - 4, mod(x, 4) < 2 ? "#a02838" : "#8a2030"); if (y < 59 + Math.round((16 - X) * 0.5)) S.set(sx + x, y, sz - 1, GOLD[2]); continue; }
      const ic = X > 3 && X < 13 && ((y > 12 && y < 28) || (y > 34 && y < 52)); let c = X < 1 ? "#8a6420" : e < 2 || y < SB + 2 ? "#a87a24" : mod(Math.round(X + 3 * Math.sin(y * 0.5)), 5) === 0 ? "#fbe08a" : "#d8a840";
      if (ic) { const px = X - 8, base = y < 30 ? 13 : 35, py = y - base, hd = Math.hypot(px, py - (y < 30 ? 10 : 11)); c = hd < 1.8 ? "#d8a878" : hd < 3.4 ? "#fbe08a" : py < 8 && Math.abs(px) < 1.6 + (8 - py) * 0.28 ? ((x < 0) === (y < 30) ? "#2f56a0" : "#a83a3a") : "#e8c25a"; if (X < 4 || X > 12 || py < 1) c = "#7a4a24"; }
      S.set(sx + x, y, sz - 1, c); }
    for (let i = 0; i < 8; i++) { const cx = -59.5 + i * 17, rb = ["#a83a3a", "#2f6a5a", "#2f56a0", "#7a4a8a", "#c0702a", "#3a7a8a", "#8a2430", "#4f7a3a"][i], hr = ["#4a2c18", "#d8d8d8", "#2a1c14", "#8a5a2a", "#d0d0d0", "#3a2414", "#5a3a1e", "#c8c8c8"][i];   // the row of saints above
      for (let x = -6; x <= 6; x++) for (let y = 0; y < 11; y++) { const hd = Math.hypot(x, y - 7), e = Math.abs(x) === 6 || y === 0 || y === 10; let c = e ? "#7a4a24" : hd < 3.6 ? "#fbe08a" : "#e2b040"; if (!e && hd < 2.1) c = y > 7.4 ? hr : "#d8a878"; if (!e && y < 5 && Math.abs(x) < 4 - y * 0.35) c = Math.abs(x) < 1 ? "#f0e0b0" : rb; S.set(Math.round(sx + cx) + x, 78 + y, sz, c); } }
    for (const [x0, y0, x1, y1] of [[-1, 0, 1, 26], [-7, 16, 7, 18], [-4, 21, 4, 23]]) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let k = 0; k < 2; k++) S.set(sx + x, top + y, sz + k, GOLD[(x + y) & 1 ? 2 : 0]); for (let x = -4; x <= 4; x++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) S.set(sx + x, top + 8 + j - Math.round(x / 2), sz + k, GOLD[2]);
    scene.add(S.mesh(THREE, { mat: { emissive: new THREE.Color("#1c1204") } }));
    putProp(THREE, scene, "christ-icon", {}, EX + 1.27, 0.86, WZ + 0.53, 0, 1.44); putProp(THREE, scene, "theotokos-icon", { v: 0.0186 }, EX - 1.27, 0.86, WZ + 0.505);
    for (const s of [-1, 1]) { const x = EX + s * 1.27, y = 2.36, z = WZ + 0.88; P.box(x - 0.06, y, z - 0.06, x + 0.06, y + 0.09, z + 0.06, "#c0202c"); P.box(x - 0.09, y + 0.09, z - 0.09, x + 0.09, y + 0.12, z + 0.09, GOLD[2]); for (let k = P.r(y + 0.18); k < P.r(H); k++) if (k % 3) P.set(P.r(x), k, P.r(z), GOLD[1]); flame(THREE, scene, flames, x, y + 0.12, z, 1); glowAt(THREE, scene, x, y + 0.1, z, 0.6, 0.55, "#ff9a5a"); }

    // ── West: the altar with its cloth, the tabernacle, the crucifix, tall windows, candles
    B.box(RX - 0.95, 0.15, WZ + 0.35, RX + 0.95, 1.0, WZ + 0.95, (x, y) => { const a = mod(x - B.r(RX), 13); return y < 5 || y > 17 ? "#efe6d2" : a < 2 ? "#e4dac4" : (Math.abs(a - 7) < 1 && y > 7 && y < 16) || (y > 11 && y < 14 && Math.abs(a - 7) < 3) ? "#d8a840" : "#d6cab2"; });
    P.box(RX - 1.02, 0.99, WZ + 0.33, RX + 1.02, 1.03, WZ + 1.0, "#fbf8f0"); for (let x = P.r(RX - 0.99); x < P.r(RX + 0.99); x++) for (let k = 0; k < 7; k++) if (k < 5 || mod(x, 4) < 2) P.set(x, P.r(0.99) - k, P.r(WZ + 1.0), k > 2 && mod(x + k, 3) === 0 ? "#e6dfcc" : "#fbf8f0");
    const T = fineLayer(0.025), tab = parts(T, T.r(RX), T.r(1.05), T.r(WZ + 0.05)); tabernacle(tab); tab(-14, -34, 7, 13, -1, 9, (x) => (mod(x, 9) === 0 ? "#cfc2a6" : "#e8decb"));
    for (const [x0, y0, x1, y1] of [[-2, 40, 1, 86], [-16, 66, 15, 69]]) tab(x0, y0, 4, x1, y1, -2, mix("#5e3a20", 0.08));                                                           // the crucifix over it
    tab(-2, 48, 1, 1, 66, 0, "#d8b088"); tab(-3, 56, 1, 2, 59, 1, "#f4efe2"); for (const s of [-1, 1]) for (let k = 0; k < 12; k++) tab(s < 0 ? -3 - k : 2 + k, 65 + (k >> 2), 1, s < 0 ? -3 - k : 2 + k, 66 + (k >> 2), 0, "#d8b088"); tab(-2, 68, 1, 1, 72, 1, "#d8b088"); tab(-3, 71, 1, 2, 74, 0, "#4a2c18");
    scene.add(T.mesh(THREE, { mat: { emissive: new THREE.Color("#2a1e08") } }));
    for (const x of [-0.8, -0.58, 0.58, 0.8]) { const X = RX + x, z = WZ + 0.62, h = Math.abs(x) > 0.7 ? 0.36 : 0.27; P.box(X - 0.06, 1.03, z - 0.06, X + 0.06, 1.06, z + 0.06, GOLD[0]); P.box(X - 0.03, 1.06, z - 0.03, X + 0.03, 1.12, z + 0.03, GOLD[1]); P.box(X - 0.03, 1.12, z - 0.03, X + 0.03, 1.12 + h, z + 0.03, "#f8f0d8"); flame(THREE, scene, flames, X, 1.13 + h, z, 1); glowAt(THREE, scene, X, 1.18 + h, z, 0.5, 0.45); }
    for (const [s, k] of [[-1, "chalice"], [1, "dove"]]) { const w = PROPS[`latin-window-side-${k}`].vox().mesh(THREE, 0.068, { mat: { emissive: new THREE.Color("#5a5a66") }, shadow: false }); w.position.set(RX + s * 1.78, 1.45, WZ + 0.02); scene.add(w); }
    { const x = RX + 1.32, y = 2.0, z = WZ + 0.75; P.box(x - 0.075, y, z - 0.075, x + 0.075, y + 0.18, z + 0.075, "#d42636"); P.box(x - 0.1, y + 0.18, z - 0.1, x + 0.1, y + 0.21, z + 0.1, GOLD[2]); for (let k = P.r(y + 0.24); k < P.r(H); k++) if (k % 3) P.set(P.r(x), k, P.r(z), GOLD[1]); glowAt(THREE, scene, x, y + 0.09, z, 0.7, 0.65, "#ff4a3a"); }
    for (const s of [-1, 1]) flowers(P, RX + s * 1.4, 0.29, WZ + 0.8, "#c8963a");
    scene.add(aside(B.mesh(THREE)), P.mesh(THREE), F.mesh(THREE, { cast: false }));
    // a stand of candles before the icon screen, as Easterners light them
    const cs = fineLayer(0.03); cs.box(-0.15, 0, -0.15, 0.15, 0.06, 0.15, GOLD[1]); cs.box(-0.03, 0.06, -0.03, 0.03, 0.6, 0.03, GOLD[0]); cs.ball(0, 0.36, 0, 0.07, 0.06, 0.07, GOLD[2]); { const m = cs.mesh(THREE); m.position.set(EX, 0, WZ + 1.5); scene.add(m); } candleTray(THREE, scene, flames, EX, 0.6, WZ + 1.5);
    scene.add(new THREE.HemisphereLight("#fff4e2", "#7a6450", 0.66)); overhead(THREE, scene, "#fff0d8", 0.42, [0.8, 10, 4.2], [0, 0, -1.2], 7);
    const glows = [EX, RX].map((x) => { const l = new THREE.PointLight("#ffcf8a", 0.42, 4.4, 1.4); l.position.set(x, 1.9, WZ + 2.0); scene.add(l); return l; });
    return {
      marks: { e1: at(-3.85, -0.55, 1.25), e2: at(-3.2, -1.2, 1.3), e4: at(-1.95, -1.2, -1.3), e5: at(-1.1, -0.55, -1.25),
        w1: at(1.15, -0.55, 1.25), w2: at(1.95, -1.2, 1.3), w4: at(3.15, -1.2, -1.3), w5: at(3.85, -0.55, -1.25) },
      solids: [[EX, WZ + 0.5, 4.3, 0.4, 3], [RX, WZ + 0.65, 2.1, 0.7, 1.1], [EX, WZ + 1.5, 0.42, 0.42, 0.9], [0, WZ + 0.55, 0.8, 0.8, 4]], solidNames: ["the icon screen", "the altar", "the candle stand", "the pillar"],
      shots: { wide: { pos: [0, 1.95, 6.7], look: [0, 1.15, -2.0] }, east: { pos: [-2.2, 1.7, 3.3], look: [-2.72, 1.0, -2.2] }, west: { pos: [2.2, 1.7, 3.3], look: [2.72, 1.0, -2.2] }, card: { pos: [0, 2.3, 6.9], look: [0, 2.0, -2.0] } },
      tick(t, idle) { flicker(flames, idle); glows.forEach((l, i) => { l.intensity = 0.42 + Math.sin(idle * 7.3 + i * 2) * 0.03; }); },
    };
  };

  // ───────── the mountain at night ─────────
  SETS["mountain-night"] = function (THREE, scene) {
    scene.background = new THREE.Color("#16224e"); scene.fog = new THREE.Fog("#2a3a6e", 22, 70);
    const G = fineLayer(0.1), F = fineLayer(0.05), far = fineLayer(0.4), soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    const top = (x, z) => { const flat = Math.hypot((x - 0.1) / 2.5, (z - 0.2) / 1.9), n = 0.28 * Math.sin(x * 1.3 + 1) * Math.cos(z * 1.1) + 0.14 * Math.sin(x * 3.1 + z * 2.3); return flat < 1 ? 0 : -Math.pow(flat - 1, 1.25) * 1.5 + n * soft((flat - 1) * 1.6); };
    for (let i = -78; i < 78; i++) for (let k = -46; k < 62; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, h = Math.round(top(x, z) * 10); if (h < -52) continue; const rocky = hash(i >> 2, k >> 2, 3) * 0.55 + hash(i >> 3, k >> 3, 8) * 0.45 + Math.min(0.3, -h * 0.02) > 0.62;
      for (let y = Math.max(-54, h - 6); y < h; y++) G.set(i, y, k, rocky ? pick(["#8a8696", "#7e7a8c", "#96929e", "#747084"], i >> 1, y >> 1, k >> 1) : y === h - 1 ? pick(["#5a7a58", "#527052", "#62845e", "#4c684e"], i >> 1, 1, k >> 1) : "#6a6474"); }
    const Y = (x, z) => Math.round(top(x, z) * 10) / 10;
    for (const [x, z, r] of [[-2.35, -0.9, 0.55], [-2.9, -0.1, 0.38], [2.5, -1.2, 0.42], [1.75, 1.35, 0.26], [-1.55, 1.75, 0.24], [3.2, 0.5, 0.5]]) F.ball(x, Y(x, z) + r * 0.32, z, r, r * 0.78, r * 0.85, (a, b, c) => pick(["#9a96a6", "#8e8a9c", "#a6a2b0", "#827e92"], a >> 1, b >> 1, c >> 1), 0.14);
    for (let i = 0; i < 210; i++) { const x = -5 + hash(i, 21) * 10, z = -3 + hash(i, 22) * 7, d = Math.hypot(x - 0.1, z + 0.1); if (d < 0.95) continue; const y = Y(x, z), n = 1 + Math.floor(hash(i, 23) * 3); F.box(x, y, z, x + 0.05, y + n * 0.05, z + 0.05, pick(["#6a8c62", "#5c7c58", "#789a6c"], i, 1)); if (hash(i, 24) > 0.55) F.box(x, y + n * 0.05, z, x + 0.05, y + n * 0.05 + 0.05, z + 0.05, ["#e8e4f4", "#b8a0e0", "#f0dc98"][i % 3]); }
    // an old olive tree, silver in the moonlight
    const tr = fineLayer(0.07), tX = 2.35, tZ = -0.35; for (let y = 0; y < 17; y++) { const w = y < 3 ? 3 : 2, b = Math.round(Math.sin(y * 0.35) * 1.6); for (let x = -w; x < w; x++) for (let z = -w; z < w; z++) if (Math.hypot(x + 0.5, z + 0.5) <= w + 0.1) tr.set(x + b, y, z, pick(["#6a5a58", "#5e4e4e", "#766664"], x, y >> 1, z)); } for (let k = 0; k < 8; k++) for (const [s, q] of [[-1, 0], [1, 1]]) tr.box((s * k * 0.75 + 0.8) * 0.07, (14 + k) * 0.07, (q - 0.5) * 0.14, (s * k * 0.75 + 2.6) * 0.07, (16 + k) * 0.07, (q + 0.5) * 0.14, "#6a5a58");
    for (const [x, y, z, r] of [[0.1, 1.95, 0, 0.62], [-0.55, 1.65, 0.12, 0.46], [0.68, 1.7, -0.08, 0.48], [0.1, 1.72, 0.45, 0.42], [-0.1, 1.7, -0.45, 0.42]]) tr.ball(x, y, z, r, r * 0.72, r, (a, b, c) => { const u = (b * 0.07 - y) / r + hash(a, b, c) * 0.7; return u > 0.6 ? "#a8bcb0" : u > 0.15 ? "#7e988a" : "#587064"; }, 0.42);
    { const m = tr.mesh(THREE); m.position.set(tX, Y(tX, tZ) - 0.05, tZ); scene.add(m); }
    // far below: the lake with the moon on it, dark hills, a village with its lamps lit
    const MX = -5.2, MYy = 8.6, MZ = -33, LY = -5.6; far.box(-40, LY - 0.4, -34, 44, LY, 0, (x, y, z) => { const wx = x * 0.4 - MX * (0.35 - z * 0.4 * 0.0165), path = Math.abs(wx) < 1.0 + hash(x, 1, z) * 1.6 + Math.max(0, z * 0.4 + 30) * 0.05; return path && hash(x, 2, z) > 0.35 ? pick(["#c8d4f4", "#a8bae8", "#dfe6fb"], x, z) : pick(["#22366e", "#263c78", "#1f3266"], x >> 1, z); });
    for (const [cx, cz, hw, hd, hh, c] of [[-24, -30, 13, 5, 5.0, "#26386a"], [-7, -32, 13, 4, 3.4, "#2c4076"], [11, -31, 15, 5, 5.0, "#263a6c"], [27, -28, 12, 6, 6.2, "#22345f"], [-30, -14, 9, 10, 5, "#1e3054"], [27, -13, 9, 9, 4.6, "#1e3054"]]) far.ball(cx, LY, cz, hw, hh, hd, (x, y, z) => mix(c, 0.05)(x >> 1, y, z >> 1));
    const lamps = fineLayer(0.15), V2 = fineLayer(0.15); for (let i = 0; i < 17; i++) { const x = 5.5 + (i % 9) * 1.35 + hash(i, 31) * 0.5, z = -25.6 - Math.floor(i / 9) * 1.4, y = LY + 0.35 + Math.floor(i / 9) * 1.15 + hash(i, 32) * 0.3, w = 0.8 + hash(i, 33) * 0.4, h = 0.75 + hash(i, 34) * 0.5; V2.box(x, y - 0.6, z, x + w, y + h, z + 0.9, mix("#6a74a0", 0.06)); V2.box(x - 0.1, y + h, z - 0.1, x + w + 0.1, y + h + 0.15, z + 1.05, "#525c88"); if (hash(i, 35) > 0.2) lamps.box(x + w * 0.35, y + 0.2, z + 0.9, x + w * 0.35 + 0.3, y + 0.55, z + 1.05, "#ffcf6a"); }
    scene.add(G.mesh(THREE, { cast: false }), aside(F.mesh(THREE)), far.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#101a3a") } }), V2.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#141c3c") } }), lamps.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#ffb84a"), fog: false } }));
    // the moon and the stars
    const moon = fineLayer(0.12); moon.ball(0, 0, 0, 1.5, 1.5, 0.3, (x, y) => (Math.hypot(x + 4, y - 3) < 2.8 || Math.hypot(x - 5, y + 4) < 2.2 || Math.hypot(x - 2, y - 7) < 1.8 ? "#e2dcc4" : "#fdf8e4")); const mm = moon.mesh(THREE, { cast: false, recv: false }); mm.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); mm.position.set(MX, MYy, MZ); scene.add(mm); glowAt(THREE, scene, MX, MYy, MZ + 1, 11, 0.42, "#b8ccff");
    const stars = [0, 1, 2].map((g) => { const m4 = new THREE.Matrix4(), n = 70, s = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: ["#ffffff", "#ffeec0", "#d8e4ff"][g], fog: false, transparent: true }), n); for (let i = 0; i < n; i++) { let x = -26 + hash(i, g, 41) * 52; const y = 0.5 + hash(i, g, 42) * 17, r = 0.07 + hash(i, g, 43) * 0.12; if (Math.hypot(x - MX, y - MYy) < 2.8) x += 7; m4.makeScale(r, r, 0.05); m4.setPosition(x, y, -34); s.setMatrixAt(i, m4); } s.frustumCulled = false; scene.add(s); return s; });
    scene.add(new THREE.HemisphereLight("#aebcf0", "#4a4a6e", 0.72)); overhead(THREE, scene, "#dfe8ff", 0.62, [-3.4, 9, 4.0], [0, 0, 0], 6); const near = new THREE.PointLight("#ffe6c0", 0.42, 5, 1.3); near.position.set(-0.6, 1.7, 2.4); scene.add(near);
    return {
      marks: { jesus: at(0.05, 0.0, -0.5) }, solids: [[tX, tZ, 0.4, 0.4, 2], [-2.35, -0.9, 1, 0.9, 0.8]], solidNames: ["the olive tree", "a rock"],
      shots: { wide: { pos: [0.9, 1.75, 5.0], look: [-0.2, 1.18, -1.5] }, near: { pos: [0.3, 1.25, 3.7], look: [-0.05, 0.78, -0.5] } },
      tick(t, idle) { stars.forEach((s, i) => { s.material.opacity = 0.78 + 0.22 * Math.sin(idle * (0.7 + i * 0.3) + i * 2); }); },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
