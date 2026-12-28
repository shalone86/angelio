// Lent, Holy Week and Easter (How We Celebrate 22, 23, 24). Loads after how-we-live.js, sacraments.js, risen.js and church-life.js.
//   SETS["lent-desert"]        the wilderness, with boulders and thorn bushes. Marks: pray-rock. Shots: wide, pray. Part desert.sun.
//   SETS["ash-wednesday"]      the Latin church in violet. Marks: priest-c, receiver, next-1, next-2, marked-1, marked-2. Held: ash-dish. Shot: ashes.
//   SETS["forgiveness-sunday"] the Byzantine church, people bowing two by two. Marks: pair-1l … pair-3r. Shot: bow.
//   SETS["lent-table"]         a family's plain supper with an alms box. Marks: dad, mom, kid, sis. Shots: wide, alms. Held: coin. Part table.coin.
//   SETS["spring-garden"]      a flower bed before the cloister. Marks: digger, helper. Shots: wide, flowers. Parts spring.grow, spring.bloom.
//   SETS["palm-sunday"]        the Jerusalem square with cloaks and branches on the road. The donkey walks under whoever stands on the mark `rider`
//                              (figure `jesus-riding-idle`; cue `walk: rider-go`). Marks: rider, rider-go, l1…l5, r1…r5. Held: palm-1 … palm-6. Shots: wide, road.
//   SETS["palm-church"]        the churchyard on Palm Sunday. Marks: front-l, front-r. Held: palm, willow. Shots: doors, hold.
//   SETS["feet-washing"]       the supper room with a stool, a basin, a jug and a towel. Marks: washer, seat, by-1 … by-5. Shots: wide, wash.
//   SETS["shroud-church"]      the Byzantine church with the shroud on its table among flowers. Marks: priest-s, kneeler, wait-1 … wait-3. Shots: wide, shroud.
//   SETS["quiet-tomb"]         the closed tomb at evening. Marks: watch-1, watch-2. Shots: tomb, friends.
//   SETS["new-fire"]           a Latin churchyard at night. Marks: priest-v, server-v, g1 …. Held: candle1 … candle8. Parts fire.flames, fire.candles. Shots: wide, faces.
//   SETS["easter-vigil"]       the Latin church at night with the great candle. Marks: priest-v, pew-l, pew-l2, pew-r. Held: candle-a, candle-b, candle-c. Shot: candle.
//   SETS["basket-blessing"]    the churchyard with Easter baskets on a long table. Marks: priest-k, k1 … k6. Shots: wide, bless, basket. Parts baskets.egg, baskets.water.
//   SETS["red-sea"]            the sea standing up on both sides of a sandy path. Marks: moses, e1 … e6, e1-go, e2-go. Shots: wide, path. Part sea.part.
//   PROPS: palm-branch, pussy-willow, alms-box, ash-dish, wash-basin, holy-shroud, paschal-candle, easter-basket, easter-egg, watering-can.
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;
  const { SETS, PROPS, Vox } = root.LessonCore, { heldVox, putBack, boxer, asProp, fineLayer, mix, pick, hash, sun, jarVox } = root.LessonCore.voxels;
  const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  /** A Vox drawn as one light skin (only its outside faces). */
  const skin = (THREE, vox, size, o) => { const L = fineLayer(size); for (const [x, y, z, c] of vox.m.values()) L.set(x, y, z, c); return L.mesh(THREE, o); };
  const at = (into, mesh, x, y, z, ry = 0) => { mesh.position.set(x, y, z); mesh.rotation.y = ry; into.add(mesh); return mesh; };
  const disc = (v, r, y, c, r0 = -1) => { for (let x = -Math.ceil(r); x <= r; x++) for (let z = -Math.ceil(r); z <= r; z++) { const d = Math.hypot(x, z); if (d <= r && d > r0) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); } };

  // ───────── the pieces ─────────
  // a palm branch: a long stem, its leaves folded up on both sides
  const palmVox = (seed = 0) => {
    const v = new Vox(), G = ["#5a9a3e", "#6aac48", "#4c8a36", "#7ab852"];
    for (let y = 0; y <= 34; y++) { const x = Math.round((y / 34) ** 2 * 3 * (seed % 2 ? -1 : 1)); v.set(x, y, 0, y < 9 ? "#8aa04a" : "#7f9a44"); if (y < 9) v.set(x + 1, y, 0, "#7a9040");
      if (y > 8 && y % 2 === 0) { const L = Math.round(9 * Math.sin((y - 6) / 30 * Math.PI)) + 1; for (const s of [-1, 1]) for (let k = 1; k <= L; k++) v.set(x + s * k, y + Math.round(k * 0.75), k > 5 ? 1 : 0, pick(G, y, k, s + seed)); } }
    return v;
  };
  // pussy willow: red-brown twigs with soft grey buds, tied with a ribbon
  const willowVox = () => {
    const v = new Vox();
    [[0, 0, 33], [-0.22, 0.05, 28], [0.24, -0.06, 30], [-0.1, -0.14, 25], [0.12, 0.16, 27]].forEach(([dx, dz, h], i) => { for (let y = 0; y <= h; y++) { const x = Math.round(Math.max(0, y - 7) * dx), z = Math.round(Math.max(0, y - 7) * dz); v.set(x, y, z, y % 3 ? "#7a3f2c" : "#6a3424");
      if (y > 11 && (y + i * 2) % 5 === 0) { const s = (y + i) % 2 ? 1 : -1; v.box(Math.min(x + s, x + s * 2), y, z, Math.max(x + s, x + s * 2), y + 2, z + 1, (a, b, c) => pick(["#e6e4de", "#d6d4ce", "#f4f2ec"], a, b, c)); v.set(x + s, y - 1, z, "#5a3a24"); } } });
    v.box(-1, 5, -1, 1, 7, 1, "#d8434a"); v.box(-3, 5, 1, -2, 6, 1, "#e85a5e"); v.box(2, 5, 1, 3, 6, 1, "#e85a5e"); return v;
  };
  const almsVox = () => {
    const v = new Vox(), P = mix("#6b3fa0", 0.05);
    v.box(-8, 0, -6, 7, 12, 5, P); for (const y of [0, 12]) for (let x = -8; x <= 7; x++) for (let z = -6; z <= 5; z++) if (x === -8 || x === 7 || z === -6 || z === 5) v.set(x, y, z, "#e8c25a");
    v.box(-3, 12, -1, 2, 12, 0, "#1c1026");                                             // the slot on top
    v.box(-1, 3, 5, 0, 9, 5, "#f4ead0"); v.box(-3, 6, 5, 2, 7, 5, "#f4ead0"); return v;
  };
  const ashVox = () => { const v = new Vox(); disc(v, 4, 0, "#b8892a"); disc(v, 6, 1, "#c89a34"); disc(v, 7.3, 2, "#d9ac44", 5.6); disc(v, 7.3, 3, "#eac25c", 6.2); disc(v, 5.7, 2, (x, y, z) => pick(["#4a4644", "#56514e", "#3c3937"], x, y, z)); disc(v, 2.6, 3, (x, y, z) => pick(["#5e5956", "#4e4a47"], x, y, z)); return v; };
  const basinVox = () => { const v = new Vox(), C = mix("#b8683a", 0.06); disc(v, 8, 0, C); disc(v, 11, 1, C); disc(v, 13, 2, C, 9); disc(v, 14, 3, C, 11.6); disc(v, 14.6, 4, C, 12.6); disc(v, 15.3, 5, mix("#cf8450", 0.05), 12.9); disc(v, 12.7, 4, (x, y, z) => (hash(x >> 1, z >> 1) > 0.8 ? "#cdeefa" : pick(["#7cc4e4", "#86cce8", "#72bbdc"], x, 0, z))); disc(v, 11.6, 3, "#5aa4c8"); return v; };
  const towelVox = () => { const v = new Vox(); v.box(-7, 0, -5, 6, 1, 4, mix("#f4efe2", 0.02)); v.box(-7, 2, -5, 6, 3, 3, mix("#fbf8ee", 0.02)); for (const x of [-5, 4]) v.box(x, 0, -5, x, 3, 4, "#7a9ac0"); return v; };
  const stoolVox = () => { const v = new Vox(), W = mix("#8a5a32", 0.07); v.box(-11, 5, -10, 10, 6, 9, W); for (const x of [-10, 7]) for (const z of [-9, 6]) v.box(x, 0, z, x + 2, 4, z + 2, "#6e4526"); return v; };
  // The shroud (plashchanytsia): Jesus laid out, sewn on deep red cloth with a gold border. Lies flat: x is its length, z its width.
  const shroudVox = () => {
    const v = new Vox(), W = 32, D = 17, RED = ["#7a1626", "#841a2c", "#701222"], put = (x, z, c, y = 1) => v.set(x, y, z, c);
    for (let x = -W; x < W; x++) for (let z = -D; z < D; z++) { const e = Math.min(x + W, W - 1 - x, z + D, D - 1 - z); put(x, z, e < 1 ? "#a87a20" : e < 4 ? (e === 2 && (x + z) % 4 === 0 ? "#fbe6a0" : "#d9ac44") : e < 5 ? "#a87a20" : pick(RED, x, 1, z)); }
    for (const [x, z] of [[-26, -9], [-26, 8], [25, -9], [25, 8]]) for (let k = -2; k <= 2; k++) { put(x + k, z, "#e8c25a"); put(x, z + k, "#e8c25a"); }
    const S = "#e2b085", S2 = "#cf9a6c", H = "#3a2414", C = "#f4ead0", C2 = "#d8ccaa";
    for (let x = -26; x <= -10; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x + 18, z); if (d <= 7.4) put(x, z, d > 6.3 ? "#b8862c" : "#f0c85a"); }          // the halo
    for (let x = -22; x <= -13; x++) for (let z = -4; z <= 3; z++) if (Math.hypot((x + 17.5) / 5, (z + 0.5) / 4.4) <= 1) put(x, z, x < -19 || Math.abs(z + 0.5) > 3 ? H : x > -15.5 && Math.abs(z + 0.5) < 3 ? H : S);   // hair, face, beard
    put(-18, -2, "#5a3a24"); put(-18, 1, "#5a3a24"); put(-16, -1, S2); put(-16, 0, S2);                                      // closed eyes, the nose
    for (let x = -12; x <= 24; x++) { const w = x < 0 ? 6 : x < 10 ? 5 : 3; for (let z = -w; z < w; z++) if (x < -1 || x > 9) put(x, z, z === -w || z === w - 1 || (x > 9 && (z === 0 || z === -1)) ? S2 : S); else put(x, z, (x + z * 2) % 5 === 0 ? C2 : C); }   // the body, and the white cloth round it
    for (let x = -9; x <= 1; x++) { put(x, -5, S2); put(x, 4, S2); } for (const [x, z] of [[0, -3], [0, 2], [1, -2], [1, 1], [2, -1], [2, 0]]) { put(x, z, S); }   // his hands crossed
    for (const [x, z] of [[1, -1], [1, 0], [23, -2], [23, 1]]) put(x, z, "#a8323a");
    for (let x = 25; x <= 26; x++) for (const z of [-2, 1]) put(x, z, S);
    return v;
  };
  const paschalVox = () => {
    const v = new Vox(), R = "#b8222a", G = "#d9a52c"; for (let y = 0; y <= 58; y++) disc(v, 3.3, y, (x, b, z) => (hash(x, b >> 2, z) > 0.86 ? "#fff8e6" : "#f4ead0"));
    v.box(-1, 28, 3, 1, 42, 3, R); v.box(-3, 35, 3, 3, 37, 3, R); v.set(0, 36, 4, G); for (const [x, y] of [[0, 41], [0, 30], [-2, 36], [2, 36]]) v.set(x, y, 4, G);   // the cross and its five grains
    for (const [x, y] of [[-1, 45], [-1, 46], [0, 47], [1, 46], [1, 45], [0, 46], [-1, 44], [1, 44]]) v.set(x, y, 3, G);                      // Alpha above
    for (const [x, y] of [[-1, 24], [1, 24], [-1, 25], [1, 25], [0, 26], [-2, 23], [2, 23], [-1, 23], [1, 23]]) v.set(x, y, 3, G);               // Omega below
    for (const y of [8, 9, 52, 53]) disc(v, 3.8, y, G, 2.6); v.set(0, 59, 0, "#3a2a1a"); return v;
  };
  const standVox = () => { const S = new Vox(); disc(S, 9, 0, "#8a6424"); disc(S, 7.4, 1, "#c8963a"); disc(S, 5, 2, "#d9ac44"); for (let y = 3; y <= 17; y++) disc(S, y === 9 || y === 10 ? 3.4 : 2.1, y, y === 9 || y === 10 ? "#e8c25a" : "#c8963a"); disc(S, 5.4, 18, "#d9ac44"); disc(S, 6, 19, "#e8c25a", 3.2); disc(S, 5, 19, "#c8963a"); return S; };
  const eggVox = (c1 = "#c8322c", c2 = "#f4d060", half = 0) => {
    const v = new Vox(), R = [3, 4.4, 5.3, 5.9, 6.2, 6.3, 6.2, 5.9, 5.5, 5, 4.3, 3.4, 2.3, 1.1];
    R.forEach((r, y) => { const jag = (x, z) => 7 + (Math.round(Math.atan2(z, x) * 4) % 2 ? 1 : 0); for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d > r || (half && d < r - 1.6 && y > 0 && y < 13)) continue; const j = jag(x, z); if (half === 1 && y >= j) continue; if (half === 2 && y < j) continue; const a = Math.round((Math.atan2(z, x) + Math.PI) * 3.2); v.set(x, y, z, d < r - 1.3 ? "#fbf4e4" : y === 6 || y === 9 ? c2 : (y === 7 || y === 8) && a % 2 ? "#ffffff" : c1); } });
    return v;
  };
  const chickVox = () => {
    const v = new Vox(), Y = mix("#ffd84a", 0.05); for (let x = -4; x <= 4; x++) for (let y = 0; y <= 6; y++) for (let z = -4; z <= 4; z++) if (Math.hypot(x / 4.3, (y - 3) / 3.7, z / 4.3) <= 1) v.set(x, y, z, Y);
    for (let x = -3; x <= 3; x++) for (let y = 6; y <= 12; y++) for (let z = -3; z <= 3; z++) if (Math.hypot(x / 3.5, (y - 9) / 3.5, z / 3.5) <= 1) v.set(x, y, z, Y);
    for (const s of [-1, 1]) { v.set(s * 2, 10, 3, "#1a1410"); v.box(s * 5, 2, -1, s * 5, 5, 1, "#f4c430"); } v.box(-1, 8, 4, 1, 8, 5, "#f08a2c"); v.set(0, 9, 4, "#f08a2c"); v.box(0, 13, 0, 0, 14, 0, "#f4c430"); return v;
  };
  // an Easter basket: woven willow, a stitched cloth, paska bread with a cross, a butter lamb, red eggs, a candle
  const basketVox = (seed = 0) => {
    const v = new Vox(), W = 15, D = 10, wv = (x, y, z) => ((x + z + (y >> 1) * 2) >> 1) % 2 ? "#b07c40" : "#8f5f2c";
    v.box(-W + 2, 0, -D + 2, W - 2, 0, D - 2, "#7a5026");
    for (let y = 0; y <= 9; y++) { const g = y > 5 ? 1 : 0; for (let x = -W + 1 - g; x <= W - 1 + g; x++) for (let z = -D + 1 - g; z <= D - 1 + g; z++) if (Math.abs(x) === W - 1 + g || Math.abs(z) === D - 1 + g) v.set(x, y, z, y === 9 ? "#c89252" : wv(x, y, z)); }
    for (let a = 0; a <= 60; a++) { const t = a / 60 * Math.PI, x = Math.round(Math.cos(t) * W), y = 9 + Math.round(Math.sin(t) * 19); v.box(x, y, -1, x, y, 1, (p, q, r) => ((q + r + p) % 3 ? "#a8743a" : "#8a5a2a")); }
    v.box(-W + 2, 6, -D + 2, W - 2, 7, D - 2, "#f7f2e6"); const st = ["#c8322c", "#2f5aa8", "#3f8a3e"][seed % 3];
    for (let x = -9; x <= 9; x++) for (let y = 1; y <= 9; y++) if (y >= Math.abs(x) - 1) v.set(x, y, D + 1, y === 9 || y === Math.max(1, Math.abs(x) - 1) || (y > 4 && y < 8 && (x + y) % 4 === 0) || (y === 6 && x % 4 === 0) ? st : "#fbf8ee");   // the cloth hangs over the front
    for (let y = 7; y <= 15; y++) disc(v, y < 9 ? 5.6 : y < 14 ? 6.2 : 4.6, y, (x, b, z) => (b > 13 ? "#d9943e" : pick(["#b87430", "#c27e36", "#ae6c2a"], x, b, z)));                    // the bread
    for (let k = -4; k <= 4; k++) { v.set(k, 16, 0, "#f0c070"); v.set(0, 16, k, "#f0c070"); }
    for (const [x, z, c] of [[-10, 5, "#c8322c"], [-10, 0, "#d8453c"], [-9, -5, seed % 2 ? "#3f6fb0" : "#c8322c"], [10, 6, "#d8453c"]]) for (let y = 0; y < 5; y++) disc2(v, x, 8 + y, z, [1.6, 2.3, 2.3, 1.8, 0.9][y], c);
    v.box(8, 8, -5, 12, 10, 1, "#fff0a8"); v.box(8, 10, 0, 11, 13, 3, "#fff4bc"); v.set(8, 12, 3, "#2a1a10"); v.set(11, 12, 3, "#2a1a10"); v.box(9, 11, 4, 10, 11, 4, "#e8b84a");   // a lamb of butter
    v.box(-6, 8, -8, -5, 20, -7, "#f4ead0"); v.box(-6, 21, -8, -5, 23, -7, "#ffb347"); return v;
  };
  const disc2 = (v, cx, y, cz, r, c) => { for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) <= r) v.set(cx + x, y, cz + z, c); };
  const canVox = () => { const v = new Vox(), B = mix("#4a8ab0", 0.05); for (let y = 0; y <= 10; y++) disc(v, 5.4, y, y === 0 || y === 10 ? "#366a8a" : B, y > 1 ? 3.8 : -1); disc(v, 4, 8, "#7cc4e4"); for (let k = 0; k <= 7; k++) v.box(5 + k, 3 + k, -1, 6 + k, 4 + k, 0, "#3f7a9c"); v.box(12, 10, -2, 14, 13, 1, "#366a8a"); for (let k = 0; k <= 8; k++) v.box(-6 - Math.round(Math.sin(k / 8 * Math.PI) * 3), 2 + k, -1, -5 - Math.round(Math.sin(k / 8 * Math.PI) * 3), 2 + k, 0, "#366a8a"); return v; };
  PROPS["palm-branch"] = asProp(palmVox, 0.02); PROPS["pussy-willow"] = asProp(willowVox, 0.018); PROPS["alms-box"] = asProp(almsVox, 0.017); PROPS["ash-dish"] = asProp(ashVox, 0.018);
  PROPS["wash-basin"] = asProp(basinVox, 0.018); PROPS["holy-shroud"] = asProp(shroudVox, 0.021); PROPS["paschal-candle"] = asProp(paschalVox, 0.021); PROPS["easter-basket"] = asProp(basketVox, 0.02);
  PROPS["easter-egg"] = asProp(eggVox, 0.02); PROPS["watering-can"] = asProp(canVox, 0.021);

  // a flame of small blocks with a soft light round it (the light is his hand candle's)
  const flame = (THREE, size = 1) => {
    const g = new THREE.Group(), f = new THREE.Group(), hc = PROPS["hand-candle"](THREE), V = 0.024 * size;
    const v = new Vox(); for (const [y, r, c] of [[0, 1.5, "#ff9a2a"], [1, 1.9, "#ffb040"], [2, 1.5, "#ffc860"], [3, 1.1, "#ffe08a"], [4, 0.5, "#fff4c0"]]) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, c);
    const m = v.mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); m.castShadow = false; f.add(m); hc.halo.position.set(0, 2.5 * V, 0); hc.halo.scale.setScalar(size); g.add(f, hc.halo);
    return { group: g, tick(idle, i = 0, k = 1) { g.visible = k > 0.02; f.scale.set(k, k * (1 + Math.sin(idle * 9 + i * 2.3) * 0.12), k); f.rotation.z = Math.sin(idle * 5 + i * 1.7) * 0.05; hc.halo.material.uniforms.amt.value = k * (0.88 + Math.sin(idle * 7 + i * 1.9) * 0.08); } };
  };

  // ───────── Lent ─────────
  SETS["lent-desert"] = function (THREE, scene, opts) {
    const base = SETS.wilderness(THREE, scene, opts), L = fineLayer(0.05), R = ["#b8926a", "#ac8660", "#c29c74", "#a07a56"], rock = (x, z, r, h) => L.ball(x, h * 0.35, z, r, h * 0.75, r * 0.85, (a, b, c) => pick(R, a >> 1, b >> 1, c >> 1), 0.18);
    rock(-1.25, -1.7, 0.75, 0.9); rock(-0.55, -2.0, 0.45, 0.5); rock(1.9, -2.3, 0.95, 1.25); rock(2.7, -1.6, 0.4, 0.42); rock(-2.9, 0.1, 0.35, 0.34); rock(1.7, 0.9, 0.24, 0.22);
    for (const [x, z, s] of [[-2.2, -0.6, 1], [1.45, -0.5, 0.8], [3.2, 0.2, 1.1], [-3.5, -1.9, 1.2]]) for (let i = 0; i < 16; i++) { const a = hash(i, x * 10, 3) * 6.28, l = (0.2 + hash(i, z * 10, 5) * 0.22) * s; for (let k = 0; k <= 8; k++) { const q = k / 8; L.set(L.r(x + Math.cos(a) * l * q), L.r(l * 1.3 * Math.sin(q * 1.9)), L.r(z + Math.sin(a) * l * q), q > 0.6 && i % 3 === 0 ? "#8a9a5a" : pick(["#7a5a3a", "#6a4c30"], i, k)); } }
    scene.add(L.mesh(THREE));
    const warm = new THREE.PointLight("#ffd890", 0, 9, 1.2); warm.position.set(1.2, 2.2, 1.4); scene.add(warm); let k = 0; const place = () => { warm.intensity = 0.15 + smooth(k) * 0.45; }; place();
    return { ...base, marks: { ...base.marks, "pray-rock": { pos: [0.05, 0, -0.5], face: 0.12 } }, solids: [...(base.solids || []), [-1.25, -1.7, 1.4, 1.2, 0.9], [1.9, -2.3, 1.8, 1.5, 1.2]], solidNames: [...(base.solidNames || []), "a rock", "a rock"],
      shots: { ...base.shots, wide: { pos: [0.4, 1.75, 5.0], look: [0.15, 1.15, -2.0] }, pray: { pos: [0.75, 1.15, 2.5], look: [0.05, 0.72, -0.6] } },
      parts: { ...base.parts, "desert.sun": { fade: 9, set(v) { k = v; place(); } } } };
  };
  SETS["ash-wednesday"] = function (THREE, scene, opts) {
    const base = SETS["communion-west"](THREE, scene, { ...opts, season: "violet" }), held = { "ash-dish": heldVox(THREE, scene, ashVox(), 0.018) }; held["ash-dish"].userData.grip = [0, -0.02, 0.03];
    return { ...base, held, marks: { ...base.marks, "priest-c": { pos: [-0.42, 0, -0.35], face: 0.85 }, receiver: { pos: [0.42, 0, 0.05], face: -0.3 }, "next-1": { pos: [1.4, 0, -0.15], face: -0.6 }, "next-2": { pos: [2.42, 0, -0.45], face: -0.6 }, "marked-1": { pos: [-1.55, 0, 0.05], face: 0.35 }, "marked-2": { pos: [-2.35, 0, 0.35], face: 0.5 } },
      shots: { ...base.shots, ashes: { pos: [0.1, 1.75, 3.75], look: [0.08, 0.8, -0.3] } }, tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };
  SETS["forgiveness-sunday"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), P = (x, z, f) => ({ pos: [x, 0, z], face: f });
    return { ...base, marks: { ...base.marks, "pair-1l": P(-0.62, 0.1, 1.05), "pair-1r": P(0.62, 0.1, -1.05), "pair-2l": P(-2.7, -0.1, 0.9), "pair-2r": P(-1.7, -0.05, -0.8), "pair-3l": P(1.75, -0.05, 0.8), "pair-3r": P(2.7, -0.1, -0.9) }, shots: { ...base.shots, bow: { pos: [0.2, 1.85, 5.3], look: [0.0, 0.9, -0.6] } } };
  };
  SETS["lent-table"] = function (THREE, scene, opts) {
    const base = SETS.family(THREE, scene, opts), held = {}, BX = -0.58, BZ = -0.45, Y = 0.505;
    const coinV = () => { const v = new Vox(); for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (Math.hypot(x, y) <= 3.3) v.set(x, y, 0, Math.hypot(x, y) > 2.3 ? "#c8921e" : "#f0c040"); return v; };
    held.coin = heldVox(THREE, scene, coinV(), 0.016); at(scene, skin(THREE, almsVox(), 0.017), BX, Y, BZ, 0.12);
    const drop = coinV().mesh(THREE, 0.016); scene.add(drop); let k = 0;
    return { ...base, held, marks: { ...base.marks, kid: { pos: [-1.3, 0, -0.42], face: 1.25 }, mom: { pos: [0.55, 0, -1.67], face: 0 }, dad: { pos: [-0.55, 0, -1.65], face: 0 } }, shots: { ...base.shots, alms: { pos: [0.35, 1.4, 1.7], look: [-0.6, 0.72, -0.6] } },
      parts: { ...base.parts, "table.coin": { fade: 1.3, set(v) { k = v; } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); drop.visible = k > 0 && k < 0.99; const a = smooth(Math.min(1, k * 1.6)), b = Math.max(0, (k - 0.62) / 0.38); drop.position.set(-0.95 + (BX + 0.95) * a, 0.72 + Math.sin(a * Math.PI) * 0.14 + 0.08 * a - b * 0.16, BZ + 0.02); drop.rotation.y = 0; } };
  };
  SETS["spring-garden"] = function (THREE, scene, opts) {
    const base = SETS["cloister-class"](THREE, scene, opts), CX = 0.05, CZ = 2.5, V = 0.03, bed = fineLayer(V), P = (x, z, f) => ({ pos: [x, 0, z], face: f });
    bed.box(CX - 1.05, 0, CZ - 0.42, CX + 1.05, 0.15, CZ + 0.42, mix("#8a5a32", 0.08)); bed.box(CX - 0.99, 0.09, CZ - 0.36, CX + 0.99, 0.15, CZ + 0.36, (x, y, z) => pick(["#5e4632", "#523c2a", "#6a5038", "#5a4230"], x, y, z)); bed.box(CX - 0.99, 0.15, CZ - 0.33, CX + 0.99, 0.18, CZ + 0.33, (x, y, z) => (hash(x, z) > 0.55 ? "#62492f" : "#553e2a")); scene.add(bed.mesh(THREE));
    at(scene, skin(THREE, canVox(), 0.021), 1.42, 0, 2.62, -0.5);
    const plants = [], weeds = [], C = ["#e8574a", "#f0d060", "#fbf6ee", "#b07ad0", "#f0a0b8", "#f08a3c"];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) {
      const x = CX - 0.84 + i * 0.28 + (j ? 0.1 : -0.04), z = CZ - 0.18 + j * 0.34, h = 5 + Math.floor(hash(i, j, 4) * 4), s = new Vox(), b = new Vox(), c = C[(i * 2 + j * 3) % 6];
      for (let y = 0; y <= h; y++) s.set(0, y, 0, "#4e8a3a"); for (const [y, d] of [[1, 1], [3, -1]]) for (let k = 1; k <= 3; k++) s.set(d * k, y + (k >> 1), k > 2 ? 1 : 0, k > 2 ? "#6aac48" : "#5a9a3e");
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; for (let r = 1; r <= 3; r++) b.set(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * 0.9), 0, r === 3 ? mix(c, 0.08)(k, r, i) : c); } b.box(-1, -1, 1, 1, 1, 1, c === "#f0d060" ? "#b8622a" : "#ffd84a"); b.box(-1, -1, -1, 1, 1, -1, "#4e8a3a");
      const g = new THREE.Group(), sm = skin(THREE, s, 0.021), bm = b.mesh(THREE, 0.024); bm.position.y = h * 0.021 + 0.03; bm.rotation.x = -0.35; g.add(sm, bm); g.position.set(x, 0.18, z); g.rotation.y = (hash(i, j, 9) - 0.5) * 0.7; scene.add(g); plants.push({ g, bm, i: i * 2 + j });
    }
    for (let i = 0; i < 6; i++) { const w = new Vox(); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; for (let r = 0; r <= 4; r++) w.set(Math.round(Math.cos(a) * r), Math.round(r * 1.1 - (r > 3 ? 1 : 0)), Math.round(Math.sin(a) * r), r > 2 ? "#a8a04a" : "#8a8a3e"); } const m = skin(THREE, w, 0.019); m.position.set(CX - 0.72 + i * 0.29, 0.18, CZ + (i % 2 ? 0.02 : -0.05)); scene.add(m); weeds.push(m); }
    let grow = 0, bloom = 0; const place = () => { weeds.forEach((m, i) => { const k = smooth(grow * 2.2 - i * 0.22); m.visible = k < 0.98; m.scale.setScalar(Math.max(0.02, 1 - k)); m.position.y = 0.18 + Math.sin(k * Math.PI) * 0.1; }); plants.forEach(({ g, bm, i }) => { const k = 0.25 + 0.75 * smooth(grow * 1.6 - 0.3 - (i % 5) * 0.06), b = smooth(bloom * 1.7 - (i % 7) * 0.11); g.scale.setScalar(k); bm.visible = b > 0.02; bm.scale.setScalar(Math.max(0.02, b)); }); }; place();
    return { ...base, marks: { ...base.marks, digger: P(-0.62, 1.55, 0.3), helper: P(0.62, 1.65, -0.25) }, solids: [...base.solids, [CX, CZ, 2.1, 0.84, 0.2]], solidNames: [...base.solidNames, "the flower bed"],
      shots: { ...base.shots, wide: { pos: [0.6, 1.75, 5.9], look: [0.0, 0.82, 1.6] }, flowers: { pos: [0.45, 1.3, 4.5], look: [0.05, 0.5, 2.1] } },
      parts: { ...base.parts, "spring.grow": { fade: 6, set(v) { grow = v; place(); } }, "spring.bloom": { fade: 3.5, set(v) { bloom = v; place(); } } } };
  };

  // ───────── Holy Week ─────────
  SETS["palm-sunday"] = function (THREE, scene, opts) {
    const base = SETS["jerusalem-square"](THREE, scene, opts), held = {}, UP = 0.045, SIT = UP + 0.45;       // the donkey walks on the cloaks; his seat is on its back
    for (let i = 1; i <= 6; i++) { held[`palm-${i}`] = heldVox(THREE, scene, palmVox(i), 0.021); const g = held[`palm-${i}`]; if (i < 5) { g.userData.grip = [0.24, -0.26, 0.17]; g.children[0].rotation.z = -0.75; g.children[0].position.applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.75); } else g.userData.grip = [0.12, -0.2, 0.14]; }   // the men hold theirs leaning out, clear of their faces
    // cloaks, each with its own stripes, and palm branches lying on the road
    const road = fineLayer(0.02), S = [["#a8423a", "#e8c25a"], ["#3f6a8a", "#efe2c4"], ["#7a5a3a", "#c8a878"], ["#6a4a7a", "#d8b8e0"], ["#4a7a5a", "#efe2c4"]];
    [[-1.35, 0.0, 0.5], [-0.45, 0.1, -0.2], [0.35, 0.75, 0.4], [1.15, 0.85, -0.3], [-0.6, 0.95, 0.15]].forEach(([x, z, r], i) => { for (let a = -22; a <= 22; a++) for (let b = -15; b <= 15; b++) { const c = S[i], px = Math.round(x / 0.02 + a * Math.cos(r) - b * Math.sin(r)), pz = Math.round(z / 0.02 + a * Math.sin(r) + b * Math.cos(r)); for (const [ox, oz] of [[0, 0], [1, 0]]) road.set(px + ox, 0, pz + oz, Math.abs(b) === 15 || Math.abs(a) % 9 < 2 ? c[1] : c[0]); } });
    const rm = road.mesh(THREE, { cast: false }); rm.position.y = 0.012; scene.add(rm);
    [[-0.9, 0.6, 1.2], [0.1, -0.35, 2.4], [0.9, 0.3, 0.4], [0.1, 1.35, -0.7], [1.3, 1.35, 1.9], [-1.5, 0.75, 0.2]].forEach(([x, z, r], i) => { const g = new THREE.Group(), m = skin(THREE, palmVox(i), 0.021); m.rotation.x = -Math.PI / 2; m.position.z = 0.35; g.add(m); g.position.set(x, 0.045, z); g.rotation.y = r; scene.add(g); });
    // the donkey, its legs on their own so it walks
    const all = PROPS["riding-donkey"].vox(), D = 0.045, body = new Vox(), legs = [[-11, -4], [8, -4], [-11, 2], [8, 2]].map(([x, z]) => ({ x, z, v: new Vox() }));
    for (const [x, y, z, c] of all.m.values()) { const l = y <= 7 && legs.find((q) => x >= q.x && x <= q.x + 2 && z >= q.z && z <= q.z + 2 && x > -13); (l ? l.v : body).set(x, l ? y - 8 : y, l ? z : z, c); }
    const ass = new THREE.Group(), inner = new THREE.Group(); inner.add(body.mesh(THREE, D)); const hips = legs.map((l) => { const h = new THREE.Group(), v = new Vox(); for (const [x, y, z, c] of l.v.m.values()) v.set(x - l.x - 1, y, z, c); h.add(v.mesh(THREE, D)); h.position.set((l.x + 1) * D, 8 * D, 0); inner.add(h); return h; }); ass.add(inner); scene.add(ass);
    const marks = { ...base.marks, rider: { pos: [-1.75, SIT, -0.35], face: 1.12 }, "rider-go": { pos: [0.05, SIT, 0.5], face: 1.12 } }; let was = null;
    for (const [k, x, z, f] of [["l1", -1.5, -1.5, 0.35], ["l2", -2.75, -1.35, 0.6], ["l3", -0.35, -1.45, 0.1], ["l4", -3.35, -0.2, 0.95], ["l5", -2.75, 1.0, 1.2], ["r1", 0.75, -1.3, -0.35], ["r2", 1.85, -1.1, -0.6], ["r3", 1.95, 0.1, -0.95], ["r4", 3.1, -0.5, -0.9], ["r5", 2.75, 1.05, -1.2]]) marks[k] = { pos: [x, 0, z], face: f };
    return { ...base, marks, held, ground: () => SIT, shots: { ...base.shots, wide: { pos: [0.3, 2.3, 6.3], look: [0.0, 1.0, -0.6] }, road: { pos: [0.75, 1.75, 4.6], look: [0.15, 0.72, 0.2] } },
      tick(t, idle, since, cast) {
        base.tick?.(t, idle, since, cast); putBack(held);
        const who = cast && Object.values(cast).find((a) => a.marks === marks && a.home === "rider"), g = who?.group, x = g ? g.position.x : marks.rider.pos[0], z = g ? g.position.z : marks.rider.pos[2], f = g ? g.rotation.y : marks.rider.face, go = Math.hypot(marks["rider-go"].pos[0] - x, marks["rider-go"].pos[2] - z) > 0.01 && Math.hypot(marks.rider.pos[0] - x, marks.rider.pos[2] - z) > 0.01;
        ass.position.set(x + Math.sin(f) * 0.17, UP, z + Math.cos(f) * 0.17); ass.rotation.y = f - Math.PI / 2; hips.forEach((h, i) => { h.rotation.z = go ? Math.sin(idle * 5 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.3 : 0; }); was = go;
      } };
  };
  SETS["palm-church"] = function (THREE, scene, opts) {
    const base = SETS["easter-church-day"](THREE, scene, opts), held = { palm: heldVox(THREE, scene, palmVox(0), 0.0195), willow: heldVox(THREE, scene, willowVox(), 0.018) }; held.palm.userData.grip = [0.16, -0.16, 0.08]; held.willow.userData.grip = [0.12, -0.14, 0.05];
    for (let i = 1; i <= 4; i++) { held[`branch-${i}`] = heldVox(THREE, scene, i % 2 ? palmVox(i) : willowVox(), 0.02); held[`branch-${i}`].userData.grip = [0.13, -0.18, 0.05]; }
    return { ...base, held, marks: { ...base.marks, "front-l": { pos: [-0.55, 0, 0.55], face: 0.35 }, "front-r": { pos: [0.8, 0, 0.55], face: -0.25 } }, shots: { ...base.shots, doors: { pos: [0.7, 1.9, 5.2], look: [0.12, 1.15, -2.0] }, hold: { pos: [0.4, 1.35, 3.1], look: [0.12, 0.72, 0.1] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };
  SETS["feet-washing"] = function (THREE, scene, opts) {
    const base = SETS["eucharist-supper"](THREE, scene, opts), M = base.marks, SX = 0.72, SZ = 0.9; at(scene, skin(THREE, stoolVox(), 0.0215), SX, 0, SZ, -0.7); at(scene, skin(THREE, basinVox(), 0.018), 0.08, 0, 1.51, 0); at(scene, skin(THREE, jarVox(), 0.02), -0.02, 0, 0.3, 0.4); at(scene, skin(THREE, towelVox(), 0.02), 1.5, 0, 1.15, -0.4);
    return { ...base, marks: { ...M, washer: { pos: [-0.62, 0, 1.0], face: 0.95 }, seat: { pos: [SX, 0, SZ], face: -0.7 }, "by-1": M.a3, "by-2": M.a4, "by-3": M.a2, "by-4": M.a5, "by-5": M.jesus },
      solids: [...(base.solids || []), [0.08, 1.51, 0.5, 0.5, 0.1]], solidNames: [...(base.solidNames || []), "the basin"],
      shots: { ...base.shots, wide: { pos: [0.3, 2.35, 5.9], look: [0.05, 0.75, -0.2] }, wash: { pos: [0.15, 1.45, 4.3], look: [0.05, 0.5, 0.8] } } };
  };
  SETS["shroud-church"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), X = 0, Z = 0.55, H = 0.5, L = fineLayer(0.025), P = (x, z, f) => ({ pos: [x, 0, z], face: f });
    L.box(X - 0.78, 0, Z - 0.42, X + 0.78, H, Z + 0.42, (x, y, z) => (y === 0 || y > 17 ? "#d9ac44" : ((x >> 2) + (y >> 2)) % 2 ? "#f2ecdc" : "#eae2ce")); scene.add(L.mesh(THREE)); at(scene, skin(THREE, shroudVox(), 0.021), X, H, Z);
    const F = fineLayer(0.022), G = ["#4f8a44", "#437a3c", "#5f9a50"], B = ["#ffffff", "#fbf0f4", "#f4b8c8", "#ffffff", "#f8e8a0"];
    const bunch = (x, z, y0) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.09 : 0, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = y0 + 0.12 + hash(i, x * 50, z * 9) * 0.1; F.box(px - 0.01, y0, pz - 0.01, px + 0.01, h, pz + 0.01, G[i % 3]); F.ball(px, h, pz, 0.05, 0.04, 0.05, B[(i + Math.round(x * 5) + 20) % 5]); } };
    for (const x of [-0.9, 0.9]) for (const z of [-0.3, 0.3]) bunch(X + x, Z + z, 0); for (const x of [-0.55, -0.18, 0.2, 0.57]) bunch(X + x, Z + 0.52, 0); scene.add(F.mesh(THREE));
    const fl = [], C = fineLayer(0.022); for (const s of [-1, 1]) { const x = X + s * 0.92, z = Z - 0.52; C.box(x - 0.08, 0, z - 0.08, x + 0.08, 0.05, z + 0.08, "#b8892a"); C.box(x - 0.03, 0.05, z - 0.03, x + 0.03, 0.72, z + 0.03, "#d9ac44"); C.box(x - 0.07, 0.72, z - 0.07, x + 0.07, 0.75, z + 0.07, "#b8892a"); C.box(x - 0.025, 0.75, z - 0.025, x + 0.025, 0.95, z + 0.025, "#f4ead0"); const f = flame(THREE, 0.8); f.group.position.set(x, 0.96, z); scene.add(f.group); fl.push(f); } scene.add(C.mesh(THREE));
    return { ...base, marks: { ...base.marks, "priest-s": P(0, -0.35, 0), kneeler: P(-1.55, 0.6, 1.1), "wait-1": P(1.75, -0.05, -0.8), "wait-2": P(2.35, 0.75, -1.1), "wait-3": P(-2.45, -0.75, 0.75) }, solids: [...base.solids, [X, Z, 1.56, 0.84, 0.55]], solidNames: [...base.solidNames, "the shroud's table"],
      shots: { ...base.shots, wide: { pos: [0.35, 2.25, 4.7], look: [0, 0.85, -0.2] }, shroud: { pos: [0.3, 2.35, 3.3], look: [0, 0.55, 0.3] } }, tick(t, idle, since) { base.tick?.(t, idle, since); fl.forEach((f, i) => f.tick(idle, i)); } };
  };
  SETS["quiet-tomb"] = function (THREE, scene, opts) {
    const base = SETS["good-friday"](THREE, scene, opts);
    for (const o of scene.children) { const g = o.geometry?.parameters; if (o.isMesh && g?.width <= 0.12 && g.height <= 0.2 && o.position.y < 0.3 && [[1.3, 0.25], [0.2, 0.7]].some(([a, b]) => Math.hypot(o.position.x - a, o.position.z - b) < 0.55)) o.visible = false; }
    return { ...base, marks: { ...base.marks, "watch-1": { pos: [1.3, 0, 0.25], face: 0.95 }, "watch-2": { pos: [0.2, 0, 0.7], face: 0.8 } }, parts: {}, shots: { ...base.shots, tomb: { pos: [1.7, 1.75, 5.4], look: [1.85, 0.95, -1.5] }, friends: { pos: [2.0, 1.35, 3.9], look: [1.05, 0.75, 0.2] } } };
  };
  SETS["new-fire"] = function (THREE, scene, opts) {
    const base = SETS["easter-church-night"](THREE, scene, opts), held = { ...base.held }, X = 0.15, Z = 0.05, fl = [], M = { ...base.marks }; delete held.cross; for (const o of [...scene.children]) if (o.isMesh && o.material?.isShaderMaterial && o.geometry?.type === "PlaneGeometry") scene.remove(o);
    const pit = new Vox(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, x = Math.round(Math.cos(a) * 11), z = Math.round(Math.sin(a) * 11); pit.box(x - 2, 0, z - 2, x + 1, 3 + (i % 2), z + 1, (p, q, r) => pick(["#6b6660", "#5a5550", "#77716a"], p >> 1, q >> 1, r + i)); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; for (let q = 0; q <= 9; q++) { const x = Math.round(Math.cos(a) * (9 - q)), z = Math.round(Math.sin(a) * (9 - q)); pit.box(x, 1 + Math.round(q * 0.9), z, x + 1, 2 + Math.round(q * 0.9), z + 1, (p, y, r) => (y > 6 ? "#2a1c14" : pick(["#5e3f24", "#6e4a2a"], p, y, r))); } } disc(pit, 8, 0, (x, y, z) => pick(["#2a201a", "#3a2a20", "#c8481c"], x, y, z)); at(scene, skin(THREE, pit, 0.03), X, 0.032, Z);
    const burn = root.LessonCore.livingFire(THREE, scene, X, 0.16, Z, 1.25);           // tongues of living fire (it was five yellow lumps)
    const glow = new THREE.PointLight("#ff9a4a", 0, 7, 1.2); glow.position.set(X, 0.95, Z + 0.35); scene.add(glow);
    const pf = flame(THREE, 1.5), PX = 0.5, PZ = -1.08; at(scene, skin(THREE, standVox(), 0.026), PX, 0.03, PZ); at(scene, skin(THREE, paschalVox(), 0.0165), PX, 0.03 + 20 * 0.026, PZ); pf.group.position.set(PX, 0.55 + 60 * 0.0165, PZ); scene.add(pf.group);   // the tall Easter candle, beside the fire: right behind it the two flames ran together
    const wicks = Array.from({ length: 8 }, (_, i) => held[`candle${i + 1}`]).map((h) => { const c = h && h.children[h.children.length - 1]; return c ? c.children.slice(1) : []; });
    Object.assign(M, { "priest-v": { pos: [-0.62, 0, -0.72], face: 0.35 }, "server-v": { pos: [0.95, 0, -0.75], face: -0.35 } }); let on = 0, lit = 0; for (const k of ["g3", "g7"]) M[k] = { ...M[k], pos: [M[k].pos[0] * 0.92, 0, 0.55] };
    return { ...base, held, marks: M, solids: [...base.solids, [X, Z, 0.8, 0.8, 0.3]], solidNames: [...base.solidNames, "the fire"], shots: { ...base.shots, wide: { pos: [0.6, 1.85, 6.2], look: [0.12, 1.25, -1.8] }, faces: { pos: [0.6, 1.7, 4.4], look: [0.15, 0.72, -0.3] } },
      parts: { ...base.parts, "fire.flames": { fade: 2.6, set(v) { on = smooth(v); } }, "fire.candles": { fade: 3.2, set(v) { lit = v; } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); burn(idle, on); glow.intensity = on * (1.05 + Math.sin(idle * 9) * 0.1); pf.tick(idle, 5, smooth(on * 2 - 1)); wicks.forEach((w, i) => w.forEach((m) => { m.visible = lit * 8.5 > i + 0.5; })); } };
  };
  SETS["easter-vigil"] = function (THREE, scene, opts) {
    const base = SETS["communion-west"](THREE, scene, { ...opts, season: "white" }), held = {}, fl = [], P = (x, z, f, y = 0) => ({ pos: [x, y, z], face: f }), CX = 0.1, CZ = -0.45; scene.traverse((o) => { if (o.isLight) o.intensity *= 0.62; });
    for (const k of ["a", "b", "c"]) { const g = held[`candle-${k}`] = new THREE.Group(), c = PROPS["hand-candle"](THREE); g.add(c.group); c.group.position.set(-0.011, -0.24, -0.011); scene.add(g); g.userData = { box: new THREE.Vector3(0.1, 0.5, 0.1), home: [0, -9, 0], grip: [0.11, -0.154, 0.05] }; fl.push(c.flame); }
    at(scene, skin(THREE, standVox(), 0.03), CX, 0, CZ); at(scene, skin(THREE, paschalVox(), 0.0175), CX, 0.6, CZ, 0.12);
    const F = fineLayer(0.022); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = CX + Math.cos(a) * 0.36, z = CZ + Math.sin(a) * 0.36, h = 0.12 + hash(i, 5) * 0.09; F.box(x - 0.01, 0, z - 0.01, x + 0.01, h, z + 0.01, "#4f8a44"); F.ball(x, h, z, 0.055, 0.05, 0.055, i % 3 ? "#ffffff" : "#ffe48a"); F.ball(x, 0.03, z, 0.05, 0.03, 0.05, "#5f9a50"); } scene.add(F.mesh(THREE));
    const pf = flame(THREE, 1.6); pf.group.position.set(CX, 0.6 + 60 * 0.0175, CZ); scene.add(pf.group); const L = new THREE.PointLight("#ffc87a", 1.0, 7, 1.2); L.position.set(CX, 1.75, CZ + 0.4); scene.add(L);
    return { ...base, held, marks: { ...base.marks, "priest-v": P(1.15, -0.75, -0.25), "pew-l": P(-1.75, -0.2, 0.75), "pew-l2": P(-0.95, 0.3, 0.6), "pew-r": P(1.75, 0.55, -0.75) }, solids: [...base.solids, [CX, CZ, 0.7, 0.7, 1.6]], solidNames: [...base.solidNames, "the Paschal candle"], shots: { ...base.shots, candle: { pos: [0.25, 1.75, 4.1], look: [0.05, 0.98, -0.6] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); for (const g of Object.values(held)) { g.position.set(0, -9, 0); g.quaternion.identity(); } fl.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 2.3) * 0.12; }); pf.tick(idle, 2); L.intensity = 1.0 + Math.sin(idle * 7) * 0.05; } };
  };

  // ───────── Easter ─────────
  SETS["basket-blessing"] = function (THREE, scene, opts) {
    const base = SETS["easter-church-day"](THREE, scene, opts), X = 0.15, Z = 0.1, H = 0.46, W = 1.35, T = fineLayer(0.025), P = (x, z, f) => ({ pos: [x, 0, z], face: f });
    T.box(X - W, H - 0.05, Z - 0.4, X + W, H, Z + 0.4, "#f7f2e6"); for (const x of [X - W + 0.06, X + W - 0.11]) for (const z of [Z - 0.34, Z + 0.29]) T.box(x, 0, z, x + 0.05, H - 0.05, z + 0.05, "#7a4e2c"); T.box(X - W, H - 0.25, Z + 0.4, X + W, H, Z + 0.425, (x, y) => (y === 9 ? "#c8322c" : y === 11 || y === 12 ? (((x + y) >> 1) % 3 === 0 ? "#c8322c" : "#f7f2e6") : y === 10 && x % 4 === 0 ? "#c8322c" : "#f7f2e6")); scene.add(T.mesh(THREE));
    [[-1.0, -0.02, 0], [0.98, 0.0, 1], [-0.32, -0.12, 2]].forEach(([x, z, s]) => at(scene, skin(THREE, basketVox(s), s === 2 ? 0.0185 : 0.0195), X + x, H, Z + z, (s - 1) * 0.12));
    const EX = X + 0.33, EZ = Z + 0.2, E = 0.017, lo = skin(THREE, eggVox("#c8322c", "#f4d060", 1), E), hi = skin(THREE, eggVox("#c8322c", "#f4d060", 2), E), chick = skin(THREE, chickVox(), 0.0125), egg = new THREE.Group(); egg.add(lo, hi, chick); egg.position.set(EX, H, EZ); scene.add(egg); let k = 0;
    const more = eggVox("#d8453c", "#ffffff"), blue = eggVox("#3f6fb0", "#f4d060"); at(scene, skin(THREE, more, 0.0125), X - 0.6, H, Z + 0.28); at(scene, skin(THREE, blue, 0.0125), X + 0.02, H, Z + 0.1); at(scene, skin(THREE, eggVox("#c8322c", "#ffe48a"), 0.0125), X + 0.12, H, Z + 0.3);
    const marks = { ...base.marks, "priest-k": P(X + 0.33, -0.85, 0), k1: P(-1.75, 0.45, 1.0), k2: P(-2.1, -0.95, 0.6), k3: P(2.05, 0.45, -1.0), k4: P(2.65, -1.0, -0.7), k5: P(-1.0, -0.95, 0.4), k6: P(1.65, -1.0, -0.5) }, feet = ["priest-k", "k1", "k2", "k3", "k4", "k5", "k6"].map((n) => marks[n].pos);
    for (const o of scene.children) { const g = o.geometry?.parameters; if (o.isMesh && g?.width <= 0.12 && g.height <= 0.14 && o.position.y < 0.2 && (feet.some((p) => Math.hypot(o.position.x - p[0], o.position.z - p[2]) < 0.5) || (Math.abs(o.position.x - X) < W + 0.12 && Math.abs(o.position.z - Z) < 0.55))) o.visible = false; }
    // holy water: each time his arm comes down (his second frame, every 1.2 s) drops fly from the sprinkler over the baskets
    const wet = new THREE.MeshLambertMaterial({ color: "#7cc4ee", emissive: new THREE.Color("#2a6a98"), transparent: true, opacity: 0.95 }), PK = marks["priest-k"].pos; let blessing = 0;
    const drops = Array.from({ length: 42 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.036), wet); m.scale.setScalar(0.75 + hash(i, 5) * 0.7); m.visible = false; scene.add(m); return m; });
    const water = (idle) => drops.forEach((m, i) => {
      const k = ((idle % 1.2) - 0.6 - hash(i, 8) * 0.12) / 0.45, tx = X - 1.05 + hash(i, 1) * 2.1, tz = Z - 0.28 + hash(i, 2) * 0.6, sx = PK[0] - 0.36, sz = PK[2] + 0.5; m.visible = blessing > 0 && blessing < 1 && k > 0 && k < 1; if (!m.visible) return;
      m.position.set(sx + (tx - sx) * k, 0.62 + (H + 0.08 - 0.62) * k + Math.sin(k * Math.PI) * (0.17 + hash(i, 3) * 0.15), sz + (tz - sz) * k);
    });
    return { ...base, marks, solids: [...base.solids, [X, Z, W * 2, 0.8, 0.5]], solidNames: [...base.solidNames, "the table"], shots: { ...base.shots, wide: { pos: [0.55, 1.95, 6.6], look: [0.12, 1.5, -2.0] }, bless: { pos: [0.45, 1.9, 4.4], look: [0.14, 0.75, -0.3] }, basket: { pos: [0.5, 1.4, 2.0], look: [0.28, 0.6, 0.0] } },
      parts: { ...base.parts, "baskets.egg": { fade: 5.2, set(v) { k = v; } }, "baskets.water": { fade: 5.4, set(v) { blessing = v; } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); water(idle); const w = k > 0.22 && k < 0.5 ? Math.sin(k * 130) * 0.09 : 0, o = smooth((k - 0.5) / 0.2), u = smooth((k - 0.55) / 0.3); egg.rotation.z = w; hi.position.set(o * 0.17, Math.sin(o * Math.PI) * 0.14 - o * 0.112, o * 0.02); hi.rotation.z = -o * 0.35; chick.visible = o > 0; chick.position.y = 0.015 + u * 0.075 + (u >= 1 ? Math.abs(Math.sin(idle * 3)) * 0.012 : 0); } };
  };
  SETS["red-sea"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8d4ec"); scene.fog = new THREE.Fog("#d8e6e4", 16, 44);
    const land = fineLayer(0.2), SAND = ["#e0c088", "#d6b47a", "#e8ca94", "#dcbc82"], P = (x, z, f) => ({ pos: [x, 0, z], face: f });
    land.box(-26, -0.4, -26, 26, 0, 24, (x, y, z) => pick(SAND, x >> 1, 1, z >> 1)); const far = fineLayer(0.4), DUNE = ["#c8a070", "#bc9464", "#d2ac7c", "#b48a5c"], PALE = ["#c4a494", "#b8988a", "#ceb09e"]; root.LessonCore.voxels.farRange(far, [-1, 1].flatMap((s) => [{ z: s * 24, flip: s > 0, d: 13, C: DUNE, seed: s, x0: -30, x1: 30, top: (x) => 2.9 + 1.1 * Math.sin(x * 0.31 + s) + 0.7 * Math.abs(Math.sin(x * 0.62 + 1)) + 0.25 * Math.sin(x * 1.9) }, { z: s * 29.6, flip: s > 0, d: 12, C: PALE, seed: s + 3, x0: -32, x1: 32, top: (x) => 5.6 + 1.5 * Math.sin(x * 0.23 + s * 2) + 1.1 * Math.abs(Math.sin(x * 0.5)) + 0.4 * Math.sin(x * 1.6) }])); scene.add(far.mesh(THREE, { cast: false, recv: false }));
    const lm = land.mesh(THREE); lm.position.y = -0.001; scene.add(lm);
    // the sea floor: wet sand, shells, stones and seaweed
    const V = 0.05, floor = fineLayer(V); for (let x = -36; x < 36; x++) for (let z = -290; z < -10; z += 1) if (hash(x >> 2, z >> 2) > 0.5) floor.set(x, 0, z, pick(["#c4a470", "#b89864", "#ccae7a"], x >> 1, z >> 1));
    for (let i = 0; i < 60; i++) { const s = i & 1 ? 1 : -1, x = s * (1.15 + hash(i, 1) * 0.35), z = -0.9 - hash(i, 2) * 11; if (i % 3 === 0) floor.ball(x, 0.04, z, 0.08, 0.07, 0.08, pick(["#8a8478", "#7a7468"], i, 1)); else if (i % 3 === 1) { for (let y = 0; y < 5; y++) floor.set(floor.r(x) + (y % 2), y, floor.r(z), "#3f8a5a"); } else floor.box(x, 0.03, z, x + 0.09, 0.07, z + 0.06, ["#f4b8c8", "#fbf0e0", "#f0a070"][i % 9 >> 1 || 0]); } const fm = floor.mesh(THREE); fm.position.y = 0.006; scene.add(fm);
    // two walls of water, each with a wavy top, foam, and fish
    const B = ["#2f8ac0", "#2a7fb4", "#3a96ca", "#2476aa"], wall = (s) => { const w = fineLayer(0.1), Z0 = -120, N = 120; for (let z = 0; z < N; z++) for (let d = 0; d < (s < 0 ? 13 : 12); d++) { const face = Math.round(Math.sin(z * 0.23 + s) * 1.3 + Math.sin(z * 0.09) * 1.2), top = 27 + Math.round(Math.sin(z * 0.17 + d * 0.3) * 1.6 + Math.sin(d * 0.21) * 1.3) - Math.max(0, 8 - (N - z)) * 1; for (let y = 0; y <= top; y++) { if (d > 2 && y < top - (d > 10 ? 7 : 1) && z > 0 && z < N - 2) continue; const x = d + 2 + face * (d < 3 ? 1 : 0); for (let e = 0; e <= (d === 2 && y >= top - 1 ? Math.max(0, -face) : 0); e++) w.set(s > 0 ? x + e : -x - e, y, Z0 + z - 3, y >= top - (hash(z, d, 7) > 0.5 ? 1 : 0) ? (hash(z >> 1, d, 9) > (d < 5 ? 0.25 : 0.8) ? pick(["#ffffff", "#e4f4fa", "#c8e8f4"], z, y, d) : "#7cc4e4") : y > top - 4 ? "#6cbce0" : (y + (z >> 1)) % 9 === 0 && hash(z >> 2, y) > 0.4 ? "#5cb0da" : pick(B, z >> 1, y >> 1, d)); } } return w.mesh(THREE, { recv: false }); };
    // the sea goes on to both sides as far as we can see (his note, Dec 28: "it looks like a small river"): living water on top, a rolling face with foam toward the shore
    const wide = (s) => { const Q = 0.2, T = fineLayer(Q), F = fineLayer(Q), X1 = 170, Z1 = -62, Z2 = -2, tall = (i, k) => Math.round(13 + Math.sin(k * 0.34 + i * 0.3) * 0.7 + Math.sin(i * 0.17 + k * 0.1) * 0.8 - Math.max(0, 4 - (Z2 - k)) * (0.8 + 0.3 * Math.sin(i * 0.21)));
      for (let i = 7; i < X1; i++) for (let k = Z1; k < Z2; k++) { const x = s > 0 ? i : -i - 1, h = tall(i, k); if (k > Z2 - 4) for (let y = k === Z2 - 1 ? 0 : Math.max(0, tall(i, k + 1) - 1); y <= h; y++) F.set(x, y, k, y >= h - (hash(i, k, 7) > 0.5 ? 1 : 0) ? (hash(i >> 1, k, 9) > 0.35 ? pick(["#ffffff", "#e4f4fa", "#c8e8f4"], y, k, i) : "#7cc4e4") : y > h - 3 ? "#6cbce0" : (y + (i >> 2)) % 5 === 0 && hash(i >> 2, y) > 0.4 ? "#5cb0da" : pick(B, i, y >> 1, 3)); else { T.set(x, h, k, "#4a9ec0"); for (let e = 1; e < (i < 8 ? 5 : 2); e++) T.set(x, h - e, k, "#4a9ec0"); } }
      const g = new THREE.Group(), t = root.LessonCore.voxels.liveWater(THREE, T.mesh(THREE, { cast: false, recv: false }), { deep: "#2a86bc", light: "#74c4e6", flow: [0.05, 0.12], near: 20, far: 60 }), m = F.mesh(THREE, { cast: false, recv: false }); t.userData.ignoreBounds = m.userData.ignoreBounds = true; g.add(t, m); return g; };
    const W = [-1, 1].map((s) => { const g = new THREE.Group(); g.add(wall(s), wide(s)); scene.add(g); return { g, s }; });
    const fishV = (c1, c2) => { const v = new Vox(); for (let x = -5; x <= 4; x++) for (let y = -3; y <= 3; y++) if (Math.hypot(x / 5.4, y / 3.2) <= 1) v.box(x, y, -1, x, y, 1, x % 3 === 0 ? c2 : c1); v.box(-8, -3, 0, -6, 3, 0, c2); v.box(-1, 3, 0, 2, 4, 0, c2); v.set(3, 1, 2, "#1a1410"); v.set(3, 1, -2, "#1a1410"); return v; };
    const fish = [["#f08a3c", "#fff0d8", -1, 1.4, -2.2], ["#f0d060", "#e8a030", 1, 0.95, -3.0], ["#d86a9a", "#fbd0e0", -1, 0.8, -4.6], ["#f08a3c", "#fff0d8", 1, 1.75, -4.8], ["#6ad0b0", "#e8fff4", 1, 1.3, -1.7], ["#f0d060", "#e8a030", -1, 1.9, -6.2]].map(([a, b, s, y, z], i) => { const m = fishV(a, b).mesh(THREE, 0.034); m.castShadow = false; W[s < 0 ? 0 : 1].g.add(m); return { m, s, y, z, i }; });
    scene.add(new THREE.HemisphereLight("#f0f8ff", "#b8a078", 0.78)); sun(THREE, scene, "#fff0d0", 0.6, [1.6, 9, 6], [0, 0, -1], 8); let k = 0;
    const calm = fineLayer(0.1); calm.box(-1.5, 0, -12.3, 1.5, 0.2, -0.7, "#4a9ec0"); const lid = root.LessonCore.voxels.liveWater(THREE, calm.mesh(THREE, { cast: false, recv: false }), { deep: "#2a86bc", light: "#74c4e6", flow: [0.05, 0.12], near: 20, far: 60 }); lid.userData.ignoreBounds = true; scene.add(lid);   // the calm sea before Moses lifts his staff: it sinks away as the walls rise
    const place = () => { const q = smooth(k); lid.position.y = 0.03 - q * 2.4; lid.visible = q < 0.13; fm.scale.y = 0.3 + 0.7 * q; W.forEach(({ g, s }) => { g.position.set(s * (-0.2 + q * 1.35), 0, 0); g.scale.y = 0.07 + 0.93 * q; }); }; place();
    const cloud = fineLayer(0.4); for (const [x, y, z, s] of [[-9, 10, -24, 1], [8, 12, -26, 1.2], [-6, 11, 24, 1], [9, 10, 25, 1.1]]) for (const [dx, dy, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9]]) cloud.ball(x + dx * s, y + dy * s, z, r * s * 1.2, r * s * 0.7, r * s, "#ffffff"); scene.add(cloud.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
    return { marks: { moses: P(-1.45, 0.45, 1.9), e1: P(-0.35, 1.5, 2.6), e2: P(0.75, 1.35, -2.7), e3: P(1.75, 0.85, -2.0), e4: P(-2.1, 1.35, 2.0), e5: P(2.7, 1.3, -2.0), e6: P(-3.0, 0.8, 1.7), "e1-go": P(-0.45, -2.6, 3.0), "e2-go": P(0.5, -2.0, -3.0) }, solids: [], solidNames: [],
      shots: { wide: { pos: [0.5, 2.35, 6.0], look: [0, 1.15, -1.6] }, path: { pos: [0.35, 1.75, -6.6], look: [0, 0.95, 0.2] } },
      parts: { "sea.part": { fade: 4.5, set(v) { k = v; place(); } } },
      tick(t, idle) { fish.forEach(({ m, s, y, z, i }) => { const a = idle * 0.35 + i * 1.9; m.position.set(s * (0.02 + Math.sin(a * 2) * 0.03), y + Math.sin(a * 2.2) * 0.06, z + Math.sin(a) * 0.7); m.rotation.y = Math.PI / 2 * (Math.cos(a) > 0 ? -1 : 1); m.visible = k > 0.8; }); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
