// The Saints lessons "Teachers, Monks and Missionaries" (saints-teachers-3d, Dec 2026): Brigid, Macrina and Martin of Tours. Loaded last: after how-we-live (its fine-block
// tools), places, places-world, healing-and-marriage, how-we-pray, is-it-pagan, party-pray, early-martyrs, saints and brave-martyrs, whose places it wraps.
//   SETS["irish-dairy"]    green Irish fields with stone walls: a round house with a thatched roof, his Jersey cow, a butter churn, a table with butter. Marks: brigid, churn-by, cook,
//                          n1…n4 (people who are poor), in-1…in-4. Held: butter. Shots: wide, near, ask.
//   SETS["kildare-oak"]    the same fields: a great oak and a little wooden church under it. Marks: brigid, s1…s6. Shots: wide, near, ask.
//   SETS["chief-bed"]      a chieftain's house (nazareth-home): a bed with furs, a hearth, rushes on the floor. Marks: bed (somebody lying), brigid, by-bed, friend. Held: rushes,
//                          rush-cross. Shots: wide, cross, ask.
//   SETS["rush-table"]     a living room, a low table with rushes on it. Marks: mom, k1…k3, cross (PROPS rush-cross-spot). Held: rush-cross. Shots: wide, table, ask.
//   SETS["macrina-house"]  her parents' big house (paraskevi-home). Marks: macrina, mother, father, c1…c6, peter, basil, basil-in. Held: baby, scroll. Shots: wide, near, ask.
//   SETS["macrina-monastery"] the terrace before a monastery (rope-monastery) with a long table of bread. Marks: macrina, mother, s1, s2, peter, n1…n4, in-1…in-4. Held: loaf, loaf-2.
//   SETS["macrina-evening"] a small room in the evening (monk-cell, east): Marks: bed (lying), gregory, sister, lamp. Shots: wide, near, lamp, ask.
//   SETS["macrina-heaven"] martyrs-heaven with marks for her three brothers: b1…b3.
//   SETS["amiens-gate"]    the gate of a Roman city in the snow. Marks: martin-in, martin, beggar, w1…w4. Held: sword, cloak. Shots: wide, near, ask.
//   SETS["martin-camp"]    a Roman camp in green country: two leather tents, a standard. Held: boot. Marks: martin, helper, s1, s2. SETS["martin-dream"]: a small room at night. Marks: bed (lying), jesus, a1, a2. Part dream.come.
//   SETS["loire-huts"]     a green river bank (saints-shore) with the monks' wooden huts. Marks: martin, m1, m2, t1…t4, in-1…in-4. Shots: wide, near, ask.
//   SETS["lantern-lane"]   souling-lane with lanterns. Held: lantern-1…lantern-3. Marks: k1…k4, mom, dad, lantern (PROPS martin-lantern, tap light). Shots: wide, lantern, ask.
//   PROPS["butter-churn"], ["butter-table"], ["round-house"], ["oak-church"], ["great-oak"], ["rush-cross"], ["rush-bundle"], ["city-gate"], ["martin-lantern"], ["rush-cross-spot"].
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, animal } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, heldVox, putBack, sun, asProp, hash, treeVox, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const mod = (a, n) => ((a % n) + n) % n, soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const skin = (THREE, v, size, o) => { const L = fineLayer(size); for (const [a, b, c, q] of v.m.values()) L.set(a, b, c, q); return L.mesh(THREE, o); };
  const put = (THREE, into, v, size, x, y, z, ry = 0, o) => { const m = skin(THREE, v, size, o); m.position.set(x, y, z); m.rotation.y = ry; into.add(m); return m; };
  const spot = (THREE, group, name, box, pos) => { const hit = new THREE.Mesh(new THREE.BoxGeometry(...box), new THREE.MeshBasicMaterial({ visible: false })), s = new THREE.Group(); hit.position.set(...pos); s.position.set(...pos); group.add(hit, s); return { hits: { [name]: hit }, spots: { [name]: s } }; };
  const glowDisc = (THREE, into, x, y, z, r, amt, color = "#ffc870") => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, amt: { value: amt } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float a = amt * pow(max(0.0, 1.0 - length(u)), 2.0); gl_FragColor = vec4(c * a, a); }" })); m.position.set(x, y, z); m.userData.ignoreBounds = true; m.renderOrder = 6; into.add(m); return m; };
  const OAKW = ["#8a6038", "#7e5630", "#966a40", "#74502c"], STRAW = ["#d2b266", "#c4a356", "#dcc07a", "#b8964a"], GREY = ["#a9a69c", "#9b988e", "#b7b4aa", "#8e8b82"];

  // ───────── a butter churn: a tall tub of oak staves with willow hoops, the long handle standing in its lid ─────────
  const churnVox = () => { const v = new Vox(); for (let y = 0; y <= 38; y++) { const r = 9.6 - y * 0.085, hoop = y === 5 || y === 6 || y === 20 || y === 21 || y === 33 || y === 34; for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) { const d = Math.hypot(x, z); if (d > r + (hoop ? 0.7 : 0) || (d < r - 1.7 && y > 0 && y < 36)) continue; const a = Math.floor((Math.atan2(z, x) + Math.PI) * 3.2); v.set(x, y, z, hoop && d > r - 0.4 ? (y & 1 ? "#5a3a1e" : "#6a4626") : y >= 36 ? pick(["#a87a4a", "#9c7042"], x >> 1, z >> 2) : pick(OAKW, a, y >> 4)); } } for (let y = 37; y <= 64; y++) for (const x of [-1, 0]) for (const z of [-1, 0]) v.set(x, y, z, pick(["#c89a62", "#bc8e56"], y >> 2, x)); for (let x = -4; x <= 3; x++) for (const z of [-1, 0]) v.set(x, 65, z, "#b0824c"); for (const [x, z] of [[2, 2], [-3, 1], [1, -3]]) v.set(x, 37, z, "#fff3c4"); return v; };
  // the butter: twelve small pats and a big one in the middle, for Jesus and the twelve apostles, on a scrubbed table
  const butterTableVox = () => {
    const v = new Vox(), X = 30, Z = 15, T = 25;
    for (let x = -X; x <= X; x++) for (let z = -Z; z <= Z; z++) for (let y = T - 2; y <= T; y++) v.set(x, y, z, mod(z, 8) === 0 ? "#8a6a44" : pick(["#c09a68", "#b68f5e", "#caa574"], x >> 3, Math.floor(z / 8)));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = 0; y < T - 2; y++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v.set(sx * (X - 3 - a), y, sz * (Z - 2 - b), pick(OAKW, a, y >> 3));
    for (let x = -X + 3; x <= X - 3; x++) for (const z of [-1, 0]) v.set(x, 8, z, "#7e5630");
    const pat = (cx, cz, r, h) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) for (let y = 0; y <= h; y++) { const q = Math.hypot(x, z) / (r + 0.3), e = y / (h + 0.6); if (q * q + e * e * 0.9 <= 1) v.set(cx + x, T + 2 + y, cz + z, y === h || q < 0.4 ? "#fff0a8" : pick(["#f8dc78", "#f4d468", "#fbe48c"], x, y, z)); } for (let x = -r - 1; x <= r + 1; x++) for (let z = -r - 1; z <= r + 1; z++) if (Math.hypot(x, z) <= r + 1.2) v.set(cx + x, T + 1, cz + z, "#6f9a52"); };   // each on a leaf
    for (let i = 0; i < 6; i++) { pat(-25 + (i < 3 ? i * 7 : 22 + i * 7 - 7), 9, 2, 3); pat(-25 + (i < 3 ? i * 7 : 22 + i * 7 - 7), -8, 2, 3); } pat(0, 0, 6, 7);
    return v;
  };
  // an Irish round house: a ring of field stones and woven hazel, a deep cone of thatch tied down with ropes, a wide door
  const houseVox = (wood = false) => {
    const v = new Vox(), R = 30, H = 34, DW = 11, DH = 30;
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d > R + 0.4 || d < R - 2.4) continue; const a = Math.round((Math.atan2(x, z) / Math.PI) * 94); for (let y = 0; y < H; y++) { if (z > 0 && Math.abs(x) <= DW && y < DH) continue; const jamb = z > 0 && Math.abs(x) <= DW + 3 && y < DH + 3; v.set(x, y, z, jamb ? pick(["#6a4626", "#5e3c20"], x, y >> 3) : wood ? (mod(a, 5) === 0 ? "#5e4024" : pick(OAKW, Math.floor(a / 5), y >> 4)) : y < 13 ? (mod(y, 5) === 0 || mod(a + Math.floor(y / 5) * 4, 8) === 0 ? "#7e7b72" : pick(GREY, Math.floor((a + Math.floor(y / 5) * 4) / 8), Math.floor(y / 5))) : mod(a, 9) === 0 ? "#6e4c2a" : (mod(y, 4) < 2) === (mod(Math.floor(a / 9), 2) === 0) ? pick(["#b08a56", "#a57f4c"], a >> 2, y) : pick(["#8e6a3c", "#846234"], a >> 2, y)); } }
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) if (Math.hypot(x, z) < R - 2) v.set(x, 0, z, pick(["#8a6e4a", "#7e6442"], x >> 2, z >> 2));
    for (let y = 1; y < DH; y++) for (let x = -DW; x <= DW; x++) { v.set(x, y, R - 14, "#2c2018"); } for (let y = 1; y < DH - 1; y++) for (let k = 0; k < 12; k++) v.set(-DW - 1 - (k >> 2), y, R - 2 + k, y === 6 || y === 22 ? "#4e341c" : pick(["#9a6c3c", "#8e6234", "#a67646"], k >> 1, y >> 3));       // dark inside; the door stands open
    const RR = R + 9; for (let k = 0; k <= 46; k++) { const r = RR * (1 - k / 47) ** 0.94 + 0.6; for (let x = -RR - 1; x <= RR + 1; x++) for (let z = -RR - 1; z <= RR + 1; z++) { const d = Math.hypot(x, z); if (d > r || d < r - 3) continue; if (k === 0 && hash(x, z) < 0.45) continue; const a = Math.round(Math.atan2(x, z) * 16); v.set(x, H - 5 + k, z, k % 11 === 10 ? "#8a6a34" : mod(a, 17) === 0 && k < 44 ? "#a07c3e" : k > 2 && hash(a, k >> 1, 9) > 0.93 ? "#8f9a4c" : pick(STRAW, a, k >> 2)); } }
    for (let y = 0; y < 6; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 3 - y * 0.35) v.set(x, H + 41 + y, z, "#8a6a34");
    return v;
  };
  // the great oak: a thick trunk with roots, arms that spread wide, round heaps of leaves, a few gold ones
  const oakVox = () => {
    const v = new Vox(), B = ["#6e5236", "#64492f", "#785b3e", "#594027"], b = (x, y, z) => (mod(x * 2 + z + (y >> 2), 7) === 0 ? "#4c3522" : pick(B, x, y >> 2, z));
    const limb = (x0, y0, z0, x1, y1, z1, r0, r1) => { const n = 46; for (let i = 0; i <= n; i++) { const t = i / n, cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t + Math.sin(t * 3.14) * 3, cz = z0 + (z1 - z0) * t, r = r0 + (r1 - r0) * t; for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) if (y >= 0 && Math.hypot(x - cx, y - cy, z - cz) <= r) v.set(x, y, z, b(x, y, z)); } };
    for (let y = 0; y <= 40; y++) { const r = 7 + (y < 10 ? (10 - y) ** 1.5 * 0.13 : 0); for (let x = -14; x <= 14; x++) for (let z = -14; z <= 14; z++) { const a = Math.atan2(z, x), q = r + (y < 9 ? Math.max(0, Math.cos(a * 5)) * (9 - y) * 0.5 : 0) + Math.cos(a * 7 + y * 0.1) * 0.5; if (Math.hypot(x, z) <= q) v.set(x, y, z, b(x, y, z)); } }
    const ends = [[-31, 56, 3], [30, 58, -2], [-17, 68, -9], [16, 70, 8], [2, 76, -2], [-8, 60, 16], [12, 60, -16]]; for (const [x, y, z] of ends) limb(0, 32, 0, x, y, z, 5, 2);
    const heaps = [[-36, 62, 2, 15], [35, 64, -2, 15], [-20, 76, -8, 16], [19, 78, 8, 16], [0, 86, 0, 18], [-9, 66, 18, 13], [13, 66, -18, 13], [-28, 70, 10, 12], [28, 72, 10, 12], [4, 72, 14, 13]];
    for (const [cx, cy, cz, r] of heaps) for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) { const d = Math.hypot(x - cx, (y - cy) * 1.25, z - cz); if (d > r - hash(x, y, z) * 2.2 || d < r - 4.2) continue; const lit = (y - cy) / r + hash(x >> 1, y >> 1, z >> 1) * 0.8; v.set(x, y, z, hash(z, x, y) > 0.985 ? "#d8b84a" : lit > 0.85 ? "#8cba52" : lit > 0.35 ? "#6fa244" : lit > -0.2 ? "#578a3a" : "#447232"); }
    return v;
  };
  // the little church of the oak: upright planks, a steep roof of wooden shingles, a ringed cross on the gable and over the door
  const churchVox = () => {
    const v = new Vox(), X = 26, H = 44, D = 62, W = (u, y) => (mod(u, 7) === 0 ? "#5a3d22" : pick(["#9a6e40", "#8e6438", "#a67848"], Math.floor(u / 7), y >> 4)), DW = 10, DH = 34;
    const gable = (y) => (y <= H ? X : Math.round(X * (1 - (y - H) / 44)));
    for (let y = 0; y <= H + 43; y++) { const w = gable(y); for (let x = -w; x <= w; x++) { const arch = Math.abs(x) <= DW && y <= DH - (Math.abs(x) > 7 ? (Math.abs(x) - 7) * 2 : 0); if (arch && y > 0) { v.set(x, y, -3, x === 0 ? "#4a2e18" : y === 8 || y === 26 ? "#3a3a40" : pick(["#7a4e2a", "#6e4424"], x >> 2, y >> 3)); continue; } const win = y > 52 && y < 62 && Math.abs(x) < 4; if (win) { v.set(x, y, -2, x === 0 || y === 57 ? "#5a3d22" : "#f6dc92"); continue; } v.set(x, y, 0, y === H || y < 3 ? "#5a3d22" : W(x + 60, y)); v.set(x, y, -D, W(x + 60, y)); } }
    for (let z = -D; z <= 0; z++) for (let y = 0; y <= H; y++) for (const s of [-X, X]) { const win = mod(z, 22) > 8 && mod(z, 22) < 14 && y > 18 && y < 32; v.set(s - (win ? Math.sign(s) : 0), y, z, win ? "#f6dc92" : y === H || y < 3 ? "#5a3d22" : W(z + 70, y)); }
    for (let k = 0; k <= 50; k++) for (let z = -D - 5; z <= 5; z++) { const x = Math.round((X + 5) * (1 - k / 50)), y = H - 6 + k; for (const s of [-1, 1]) for (let t = 0; t < 3; t++) v.set(s * Math.max(0, x - t), y, z, k % 5 === 4 ? "#5c4a3a" : hash(z >> 2, k, s + 3) > 0.9 ? "#8a9a5a" : pick(["#85705a", "#7a6650", "#907a64"], (z + (Math.floor(k / 5) & 1) * 3) >> 2, Math.floor(k / 5), s)); }
    const cross = (cx, cy, z, s, c) => { for (let k = -5 * s; k <= 5 * s; k++) for (let t = 0; t < 2; t++) { v.set(cx + t, cy + k, z, c); if (Math.abs(k) <= 3 * s + 1) v.set(cx + k, cy + s + t, z, c); } for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) { const d = Math.hypot(x, y); if (d <= 3.6 && d > 2.5) v.set(cx + x, cy + s + y, z, c); } };
    cross(0, H + 53, 3, 2, "#e2b85a"); cross(0, 43, 1, 1, "#e2b85a"); for (let x = -13; x <= 13; x++) for (let z = 1; z <= 6; z++) v.set(x, 0, z, pick(GREY, x >> 2, z >> 1));
    return v;
  };
  // Brigid's cross of green rushes: a woven square, four arms each a step to the side, their ends tied
  const rushCrossVox = () => {
    const v = new Vox(), G = ["#8fae52", "#7d9c44", "#a2be66", "#b8c878"], A = 20, c = (n, k) => pick(G, n, k >> 2);
    for (let k = -5; k <= 5; k++) for (let j = -5; j <= 5; j++) { const q = Math.max(Math.abs(k), Math.abs(j)); v.set(k, j, 0, q % 2 ? "#6c8a3a" : c(k + 9, j)); if (q < 5) v.set(k, j, 1, Math.abs(k) > Math.abs(j) ? c(q, j) : c(q + 4, k)); }
    for (let i = 0; i <= 5; i++) for (let k = 5; k <= A; k++) { const z = i & 1; const tie = k === A - 3 || k === A - 4, col = tie ? "#a8432f" : c(i, k); v.set(k, i, z, col); v.set(-k, -i, z, col); v.set(-i, k, z, col); v.set(i, -k, z, col); if (tie) { v.set(k, i, 1 - z, col); v.set(-k, -i, 1 - z, col); v.set(-i, k, 1 - z, col); v.set(i, -k, 1 - z, col); } }
    const o = new Vox(); for (const [x, y, z, q] of v.m.values()) o.set(x, y + A, z, q); return o;
  };
  const rushesVox = () => { const v = new Vox(), G = ["#8fae52", "#7d9c44", "#a2be66", "#6c8a3a"]; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 2.9, y = Math.round(Math.cos(a) * r) + 3, z = Math.round(Math.sin(a) * r), l = 17 + Math.floor(hash(i, 5) * 6); for (let x = -l; x <= l; x++) v.set(x, y + (Math.abs(x) > 13 ? Math.round((hash(i, 8) - 0.4) * 2) : 0), z, Math.abs(x) < 2 ? "#a8432f" : pick(G, i, x >> 3)); } return v; };
  // the gate of Amiens: grey-white stone with bands of red tile, two round towers with tiled caps, snow on every ledge
  const SNOW = ["#f4f8fc", "#eaf1f8", "#f8fbfe", "#e2ebf4"];
  const gateVox = () => {
    const v = new Vox(), T = ["#d6d0c2", "#cac3b3", "#e0dbce", "#bfb8a8"], st = ashlar(T, "x", 5, 10), c = (x, y, z) => (mod(y, 24) > 20 ? (mod(y, 2) ? "#b4624a" : "#a4553e") : st(x, y, z)), DW = 17, DH = 34;
    const open = (x, y) => Math.abs(x) <= DW && (y <= DH || Math.hypot(x, y - DH) <= DW);
    for (let x = -150; x <= 150; x++) for (let y = 0; y <= 78; y++) { if (open(x, y)) continue; const rim = Math.abs(x) < DW + 5 && y < DH + DW + 5 && (y <= DH || Math.hypot(x, y - DH) <= DW + 5); for (const z of rim ? [0, 1] : [0]) v.set(x, y, z, rim ? (Math.floor((y > DH ? Math.atan2(y - DH, x) * 10 : y / 5) + 50) % 2 ? "#b4624a" : "#e4ded0") : c(x, y, z)); }
    for (let y = 1; y <= DH + DW; y++) for (const s of [-1, 1]) if (open(s * DW, y)) for (let z = -16; z <= 0; z++) v.set(s * (DW + 1), y, z, st(z, y, 0));
    for (let x = -150; x <= 150; x++) { for (let z = -8; z <= 2; z++) { v.set(x, 79, z, "#d9d3c6"); if (mod(x, 14) >= 8) v.set(x, 80, z, pick(SNOW, x, z)); } if (mod(x, 14) < 8) for (let y = 80; y <= 88; y++) for (const z of [1, 2]) v.set(x, y, z, y > 87 ? pick(SNOW, x, y) : c(x, y + 3, z)); if (mod(x, 14) < 8) v.set(x, 89, 1, "#f8fbfe"); }
    for (const s of [-1, 1]) { const cx = s * 44, R = 20;            // two square towers, a tiled roof under the snow on each
      for (let x = -R; x <= R; x++) for (let y = 0; y <= 104; y++) { const win = (y > 56 && y < 72 && Math.abs(x) < 3) || (y > 84 && y < 97 && Math.abs(Math.abs(x) - 9) < 4), q = win ? "#3a3c48" : c(x + 100, y, 0); v.set(cx + x, y, win ? R - 2 : R, q); for (const e of [-1, 1]) v.set(cx + e * R, y, x, c(x + 100, y, 0)); if (win) for (const w of [R - 1, R]) if (y === 57 || y === 85) v.set(cx + x, y, w, pick(SNOW, x)); }
      for (let x = -R - 3; x <= R + 3; x++) for (let z = -R - 3; z <= R + 3; z++) { const d = Math.max(Math.abs(x), Math.abs(z)); if (d > R - 1) { if (d <= R + 2) { v.set(cx + x, 78, z, "#e4ded0"); v.set(cx + x, 79, z, pick(SNOW, x, z)); } v.set(cx + x, 104, z, "#e4ded0"); } }
      for (let k = 0; k <= 26; k++) { const r = Math.round((R + 5) * (1 - k / 27)); for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.max(Math.abs(x), Math.abs(z)); if (d > r - 2) v.set(cx + x, 105 + k, z, k > 1 && hash(x >> 2, z >> 2, k >> 2) > 0.22 ? pick(SNOW, x, k, z) : pick(["#b8623a", "#a85632"], Math.floor((Math.abs(x) > Math.abs(z) ? z : x) / 3), k)); } } }
    return v;
  };
  // a boy's lantern for Saint Martin's day: colored paper round a little light, hanging from a stick
  const lampVox = (hue) => { const v = new Vox(); for (let y = 0; y <= 15; y++) { const r = y === 0 || y === 15 ? 4 : y < 3 || y > 12 ? 5 : 6; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d > r + 0.4 || (d < r - 1 && y > 0 && y < 15)) continue; const a = Math.floor((Math.atan2(x, z) + Math.PI) / 0.785), star = mod(a, 2) === 0 && y > 4 && y < 11; v.set(x, y, z, y === 0 || y === 15 ? "#6a4426" : star ? "#fff0b0" : pick(hue, a, y >> 2)); } } return v; };
  const HUES = [["#f0803a", "#f49048"], ["#58a8d8", "#6cb6e2"], ["#e05a6a", "#ea6c7a"]];
  const poleLampVox = (i = 0) => { const v = new Vox(); for (const [x, y, z, c] of lampVox(HUES[i]).m.values()) v.set(x, y, z, c); for (let y = 16; y <= 21; y++) v.set(0, y, 0, "#3a2a1e"); for (let k = 0; k <= 15; k++) for (const q of [0, 1]) v.set(-k, 22 - (k >> 2) + q, 0, q ? "#a87a48" : "#8a6038"); return v; };
  if (asProp) { PROPS["butter-churn"] = asProp(churnVox, 0.0165); PROPS["butter-table"] = asProp(butterTableVox, 0.022); PROPS["round-house"] = asProp(() => houseVox(), 0.055); PROPS["great-oak"] = asProp(oakVox, 0.06); PROPS["oak-church"] = asProp(churchVox, 0.05); PROPS["rush-cross"] = asProp(rushCrossVox, 0.014); PROPS["rush-bundle"] = asProp(rushesVox, 0.014); PROPS["city-gate"] = asProp(gateVox, 0.05); }
  PROPS["rush-cross-spot"] = (THREE) => { const group = new THREE.Group(), m = skin(THREE, rushCrossVox(), 0.0165); m.rotation.x = -0.22; group.add(m); return { group, ...spot(THREE, group, "cross", [0.75, 0.75, 0.3], [0, 0.34, 0]) }; };
  PROPS["martin-lantern"] = (THREE) => { const group = new THREE.Group(); group.add(skin(THREE, lampVox(HUES[0]), 0.03, { mat: { emissive: new THREE.Color("#7a3c10") } })); const g = glowDisc(THREE, group, 0, 0.24, 0.22, 0.62, 0.6); return { group, ...spot(THREE, group, "light", [0.55, 0.62, 0.5], [0, 0.25, 0]), tick(t, idle) { g.material.uniforms.amt.value = 0.56 + Math.sin(idle * 5) * 0.07; } }; };
  PROPS["martin-lantern"].vox = () => lampVox(HUES[0]);

  // ───────── Ireland: rolling green fields in small steps, stone walls between them, soft clouds that drift ─────────
  const GREEN = ["#6fae4c", "#66a444", "#79b856", "#5f9c40"];
  const eire = (THREE, scene, { path = () => 9, keep = [] } = {}) => {
    scene.background = new THREE.Color("#b4d8ee"); scene.fog = new THREE.Fog("#cfe4ee", 16, 46);
    const A = fineLayer(0.1), B = fineLayer(0.3), F = fineLayer(0.05);
    for (let i = -95; i < 95; i++) for (let k = -62; k < 48; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, d = path(x, z); A.set(i, -1, k, d < 0.34 ? pick(["#c8ac7a", "#bc9f6c", "#d2b888"], i >> 1, k >> 1) : d < 0.5 && hash(i, k) > 0.5 ? "#a8a060" : pick(GREEN, i >> 2, k >> 2)); }
    const hill = (x, z) => { const b = Math.max(0, -z - 6.2); return Math.min(6.6, b * 0.17 + Math.max(0, Math.sin(x * 0.17 + 1.1)) * b * 0.11 + Math.max(0, Math.sin(x * 0.31 - z * 0.12)) * Math.min(1.1, b * 0.09)); };
    for (let i = -110; i < 110; i++) for (let k = -104; k < -20; k++) { const x = (i + 0.5) * 0.3, z = (k + 0.5) * 0.3, y = Math.round(hill(x, z) / 0.3), fx = Math.floor((x + z * 0.25 + 60) / 5.2), fz = Math.floor((z - x * 0.12 + 60) / 4.4), edge = mod(x + z * 0.25 + 60, 5.2) < 0.3 || mod(z - x * 0.12 + 60, 4.4) < 0.3, C = [["#6fae4c", "#67a546"], ["#82b85a", "#7aaf52"], ["#5c9a48", "#549042"], ["#98bc5e", "#8fb256"]][mod(fx * 3 + fz * 5, 4)]; for (let q = -1; q <= 0; q++) B.set(i, y + q - 1, k, q ? "#5a8a40" : pick(C, i >> 1, k >> 1)); if (edge) B.set(i, y, k, pick(GREY, i, k)); }
    const land = B.mesh(THREE, { cast: false }); land.position.y = -0.02; scene.add(land);
    const clear = (x, z, r = 0.5) => keep.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + r) && path(x, z) > 0.55;
    // the near stone wall, its stones laid dry, moss on top; grass and small flowers
    for (let i = -188; i < 188; i++) { const x = i * 0.05; if (path(x, -4.6) < 0.8) continue; const h = 9 + Math.round(hash(i >> 3, 2) * 2); for (let y = 0; y < h; y++) for (let d = 0; d < 6; d++) F.set(i, y, -95 + d, y === h - 1 && hash(i >> 2, d >> 1, 3) > 0.6 ? "#7a9a4e" : mod(y, 3) === 0 && hash(i >> 2, y) > 0.35 || mod(i + (y / 3 | 0) * 5, 9) === 0 ? "#76736a" : pick(GREY, (i + (y / 3 | 0) * 5) / 9 | 0, y / 3 | 0)); }
    for (let i = 0; i < 520; i++) { const x = -9 + hash(i, 21) * 18, z = -4.3 + hash(i, 22) * 8.4; if (!clear(x, z, 0.1) || (Math.abs(x) < 2.8 && z > -1.4 && z < 1.4)) continue; const h = 0.05 + hash(i, 23) * 0.12; F.box(x, 0, z, x + 0.05, h, z + 0.05, pick(["#5a9240", "#83bc58"], i)); if (i % 4 === 0) F.box(x, h, z, x + 0.05, h + 0.05, z + 0.05, pick(["#fbf6ee", "#f4d85a", "#e8c8e8", "#fbf6ee"], i)); }
    scene.add(aside(A.mesh(THREE)), F.mesh(THREE));
    const clouds = [[-9, 8.4, -30, 1], [3, 9.6, -32, 1.3], [12, 7.8, -30, 0.9]].map(([x, y, z, s], i) => { const L = fineLayer(0.3); for (const [a, b, r] of [[0, 0, 1.5], [1.7, -0.1, 1.15], [-1.8, -0.15, 1.2], [0.7, 0.55, 1.1], [3, -0.3, 0.7], [-3, -0.35, 0.75]]) L.ball(a * s, b * s, 0, r * 1.25 * s, r * 0.62 * s, 0.9, (p, q, w) => (q < 0 ? "#dfe9f2" : "#ffffff")); const m = L.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#30343a") } }); m.position.set(x, y, z); m.userData.ignoreBounds = true; m.userData.x = x; scene.add(m); return m; });
    scene.add(new THREE.HemisphereLight("#f4f8ff", "#8a9a70", 0.72)); sun(THREE, scene, "#fff0d0", 0.62, [-5, 9, 6], [0, 0, -1.2], 9);
    return { tick(t, idle) { clouds.forEach((m, i) => { m.position.x = m.userData.x + Math.sin(idle * 0.03 + i * 2) * 1.6; }); } };
  };
  const cowAt = (THREE, scene, id, x, z, face, size = 1) => root.LessonCore.beastFree(THREE, scene, id, x, z, face, size);   // alive, in its place (core.js ACTS)
  root.LessonCore.ireland = { eire, cowAt };   // for the other kits (history-saints.js)
  SETS["irish-dairy"] = function (THREE, scene) {
    const T = [-1.0, -0.95], land = eire(THREE, scene, { path: (x, z) => Math.abs(z - (-2.2 + Math.max(0, x + 3.6) * 0.62)) * (x > -4 ? 0.85 : 9), keep: [[-3.7, -2.9, 2.2], [3.3, -2.45, 1.3], [T[0], T[1], 0.9]] });
    put(THREE, scene, houseVox(), 0.055, -3.75, 0, -2.95, 0.55); put(THREE, scene, churnVox(), 0.0165, 0.98, 0, -0.62); put(THREE, scene, butterTableVox(), 0.022, T[0], 0, T[1], 0.06); put(THREE, scene, treeVox(4, "#6fa244"), 0.085, 5.7, 0, -3.6, 0.4);
    const cow = cowAt(THREE, scene, "cow-b", 3.2, -2.35, -0.95, 0.95), sheep = cowAt(THREE, scene, "sheep-a", 1.35, -3.35, 0.7, 0.85), hen = cowAt(THREE, scene, "chicken-b", -2.35, -0.85, 1.1), held = { butter: heldVox(THREE, scene, (() => { const v = new Vox(); for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) for (let y = 0; y <= 7; y++) if ((x * x + z * z) / 38 + (y * y) / 56 <= 1) v.set(x, y + 1, z, y > 5 ? "#fff0a8" : pick(["#f8dc78", "#f4d468", "#fbe48c"], x, y, z)); for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) if (Math.hypot(x, z) <= 8) v.set(x, 0, z, "#a87848"); return v; })(), 0.0165) };
    return { held, marks: { brigid: at(0.36, -0.12, 0), "brigid-churn": at(0.3, -0.42, 0.45), give: at(0.05, 0.2, 0.42), cook: at(-1.75, -0.2, 0.75), n1: at(1.08, 0.6, -0.7), n2: at(1.8, -0.5, -0.6), n3: at(2.45, 0.5, -0.8), n4: at(-2.6, 0.55, 0.85), "in-1": at(4.7, 1.0, -1.5), "in-2": at(5.4, -0.3, -1.5), "in-3": at(6.6, 1.0, -1.5) },
      shots: { wide: { pos: [0.0, 1.85, 5.7], look: [0.0, 1.2, -1.2] }, card: { pos: [0, 1.85, 6.1], look: [0, 1.5, -1.2] }, near: { pos: [0.15, 1.5, 3.9], look: [0.12, 0.78, -0.3] }, ask: { pos: [0.0, 2.05, 6.0], look: [0.0, 0.35, -0.8] } },
      solids: [[-3.75, -2.95, 3.4, 3.4, 2.4], [T[0], T[1], 1.35, 0.7, 0.6], [0.98, -0.62, 0.34, 0.34, 1.0], [3.2, -2.35, 1.3, 1.5, 1.3], [1.35, -3.35, 0.8, 0.9, 0.8]], solidNames: ["the round house", "the butter table", "the churn", "the cow", "a sheep"],
      tick(t, idle) { land.tick(t, idle); cow(idle); sheep(idle, 2); hen(idle, 4); putBack(held); } };
  };
  SETS["kildare-oak"] = function (THREE, scene) {
    const land = eire(THREE, scene, { path: (x, z) => (z > -3.6 ? Math.abs(x - 1.9 + (z + 3.4) * 0.42) * 0.9 : 9), keep: [[-2.6, -2.7, 1.1], [2.0, -5.0, 2.0]] });
    put(THREE, scene, oakVox(), 0.062, -2.6, 0, -2.75, 0.4); put(THREE, scene, churchVox(), 0.05, 2.05, 0, -3.35, -0.12);
    const s1 = cowAt(THREE, scene, "sheep-b", 5.0, -2.2, -0.9, 0.85), s2 = cowAt(THREE, scene, "goose-b", -4.6, -0.6, 0.9);
    return { marks: { brigid: at(0.0, 0.15, 0), s1: at(-1.05, -0.4, 0.35), s2: at(1.05, -0.4, -0.35), s3: at(-2.2, 0.25, 0.7), s4: at(2.05, 0.15, -0.7), s5: at(-3.05, -0.35, 0.8), s6: at(3.05, -0.35, -0.8), "s1-in": at(-4.4, 1.0, 1.4), "s2-in": at(4.6, 1.0, -1.4) },
      shots: { wide: { pos: [0.0, 1.95, 6.2], look: [0.0, 1.55, -1.6] }, card: { pos: [0, 2.0, 6.6], look: [0, 1.95, -1.6] }, near: { pos: [0.05, 1.5, 4.0], look: [0.03, 0.85, -0.3] }, ask: { pos: [0.0, 2.1, 6.1], look: [0.0, 0.4, -0.9] } },
      solids: [[-2.6, -2.75, 1.1, 1.1, 4], [2.05, -4.95, 3.1, 3.5, 4], [5.0, -2.2, 0.9, 0.9, 0.8]], solidNames: ["the oak", "the church", "a sheep"],
      tick(t, idle) { land.tick(t, idle); s1(idle, 1); s2(idle, 3); } };
  };
  // a low bed of oak with a straw mattress, a fur and a checked wool blanket (its head at -x)
  const bedVox = () => { const v = new Vox(), X = 34, Z = 17; for (let x = -X; x <= X; x++) for (let z = -Z; z <= Z; z++) { for (let y = 7; y <= 9; y++) if (Math.abs(z) > Z - 3 || Math.abs(x) > X - 3 || y === 7) v.set(x, y, z, pick(OAKW, x >> 3, y)); if (Math.abs(x) < X - 2 && Math.abs(z) < Z - 2) for (let y = 8; y <= 14; y++) v.set(x, y, z, y > 13 ? pick(["#efe4cc", "#e6dabe"], x >> 2, z >> 2) : pick(STRAW, x >> 1, y)); } for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = 0; y <= (sx < 0 ? 24 : 15); y++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v.set(sx * (X - a), y, sz * (Z - b), pick(OAKW, a, y >> 2)); for (let z = -Z + 3; z <= Z - 3; z++) for (let y = 10; y <= 21; y++) for (const q of [0, 1]) v.set(-X + q, y, z, y > 19 || mod(z, 6) === 0 ? "#64441f" : pick(OAKW, z >> 2, y >> 3)); for (let x = -X + 4; x <= -X + 13; x++) for (let z = -10; z <= 10; z++) for (let y = 15; y <= 17; y++) if (!(y === 17 && (x === -X + 4 || x === -X + 13 || Math.abs(z) === 10))) v.set(x, y, z, pick(["#fbf6ea", "#f2ead8"], x >> 1, z >> 1)); return v; };
  const coverVox = () => { const v = new Vox(); for (let x = -2; x <= 32; x++) for (let z = -18; z <= 18; z++) { const e = Math.abs(z) / 18, h = Math.round(8.5 * Math.sqrt(Math.max(0, 1 - e * e * 0.92))) - (x > 28 ? (x - 28) : 0); for (const y of [h, h - 1]) v.set(x, 14 + Math.max(0, y), z, x < 3 ? pick(["#8a6a48", "#7c5e3e", "#98785a"], x, z >> 1) : (mod(x, 8) < 2 || mod(z, 8) < 2) ? (mod(x, 8) < 2 && mod(z, 8) < 2 ? "#d8b04a" : "#2f5a48") : pick(["#4f8a5a", "#478052"], x >> 1, z >> 1)); if (Math.abs(z) === 18) for (let y = 9; y <= 14; y++) v.set(x, y, z, mod(x, 8) < 2 ? "#2f5a48" : "#4f8a5a"); } return v; };
  if (asProp) { PROPS["oak-bed"] = asProp(bedVox, 0.027); PROPS["bed-cover"] = asProp(coverVox, 0.027); }   // also the beds of the hospital (kits/teachers-monks-2.js)
  SETS["chief-bed"] = function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS["nazareth-home"](THREE, scene, opts), B = [-1.0, -0.85], held = { rushes: heldVox(THREE, scene, rushesVox(), 0.0135), "rush-cross": heldVox(THREE, scene, rushCrossVox(), 0.0135) }; held.rushes.userData.grip = held["rush-cross"].userData.grip = [-0.1, 0, 0.13];
    for (const o of scene.children) if (!before.has(o) && !o.isLight && o.position.y < 1.3 && o.position.y > 0.004 && Math.abs(o.position.x) < 2.05 && o.position.z > -1.8) o.visible = false;   // the carpenter's things make room (walls and floor stay)
    put(THREE, scene, bedVox(), 0.027, ...[B[0], 0, B[1]]); put(THREE, scene, coverVox(), 0.027, B[0], 0.012, B[1]);
    const L = fineLayer(0.04); for (let i = 0; i < 210; i++) { const x = -2.05 + hash(i, 31) * 4.0, z = -1.6 + hash(i, 32) * 3.0, w = 0.16 + hash(i, 33) * 0.3, turn = hash(i, 34) > 0.5; L.box(x, 0, z, x + (turn ? w : 0.04), 0.04, z + (turn ? 0.04 : w), pick(["#a8b25e", "#98a450", "#b8bc70", "#c4b878"], i)); }
    for (let k = 0; k < 11; k++) { const a = k * 0.571, x = 1.45 + Math.cos(a) * 0.36, z = -1.0 + Math.sin(a) * 0.32; L.ball(x, 0.07, z, 0.11, 0.1, 0.11, (p, q, r) => pick(GREY, p >> 1, q >> 1, r >> 1)); } for (const [a, z] of [[-0.18, -1.02], [0.02, -0.92]]) L.box(1.45 + a, 0.04, z, 1.45 + a + 0.3, 0.12, z + 0.08, "#4e3420"); scene.add(L.mesh(THREE));
    const fire = root.LessonCore.livingFire(THREE, scene, 1.45, 0.12, -1.0, 0.5), warm = new THREE.PointLight("#ffb46a", 0.55, 4.5, 1.4); warm.position.set(1.4, 0.8, -0.6); scene.add(warm);
    return { ...base, held, marks: { bed: at(B[0] - 0.04, B[1], Math.PI / 2, 0.41), brigid: at(0.55, -0.3, -0.5), "brigid-in": at(3.4, 0.9, -1.4), friend: at(1.58, 0.42, -0.8), friend2: at(-1.9, 0.35, 1.5) },
      shots: { wide: { pos: [0.1, 1.7, 3.85], look: [-0.02, 0.76, -0.9] }, card: { pos: [0.05, 1.7, 4.2], look: [0, 1.15, -0.9] }, cross: { pos: [0.05, 1.45, 2.8], look: [-0.1, 0.72, -0.6] }, ask: { pos: [0.05, 1.95, 4.2], look: [0, 0.3, -0.7] } },
      solids: [[B[0], B[1], 1.9, 0.95, 0.5], [1.45, -1.0, 0.8, 0.7, 0.4]], solidNames: ["the bed", "the hearth"],
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); fire(idle); warm.intensity = 0.55 + Math.sin(idle * 7) * 0.05; putBack(held); } };
  };
  SETS["rush-table"] = function (THREE, scene, opts) {
    const base = SETS["living-room"](THREE, scene, opts), T = [0.05, 0.1], held = { "rush-cross": heldVox(THREE, scene, rushCrossVox(), 0.0125), "rush-cross-2": heldVox(THREE, scene, rushCrossVox(), 0.0125), rushes: heldVox(THREE, scene, rushesVox(), 0.0105) }; for (const [k, h] of Object.entries(held)) h.userData.grip = [-0.1, k === "rushes" ? 0.1 : -0.12, 0.34];
    const v = new Vox(), X = 34, Z = 17, Y = 20; for (let x = -X; x <= X; x++) for (let z = -Z; z <= Z; z++) if (!(Math.abs(x) > X - 3 && Math.abs(z) > Z - 3 && Math.abs(x) + Math.abs(z) > X + Z - 3)) for (let y = Y - 2; y <= Y; y++) v.set(x, y, z, y < Y ? "#9a6a3c" : pick(["#d8ae78", "#cfa46e", "#e0b884"], x >> 4, z >> 2)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = 0; y < Y - 2; y++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v.set(sx * (X - 5 - a), y, sz * (Z - 4 - b), "#9a6a3c"); put(THREE, scene, v, 0.024, T[0], 0, T[1]);
    const loose = fineLayer(0.012); for (let i = 0; i < 26; i++) { const x = -0.72 + hash(i, 41) * 0.5, z = -0.3 + hash(i, 42) * 0.55; loose.box(x, 0, z, x + 0.3 + hash(i, 43) * 0.15, 0.012, z + 0.012, pick(["#8fae52", "#7d9c44", "#a2be66"], i)); } const lm = loose.mesh(THREE); lm.position.set(T[0], 0.508, T[1]); scene.add(lm);
    return { ...base, held: { ...base.held, ...held }, marks: { ...base.marks, cross: at(T[0] + 0.1, T[1] - 0.05, 0, 0.505), k1: at(-1.3, 0.25, 0.5), k2: at(1.4, 0.3, -0.5), k3: at(-0.42, -0.85, 0.1), mom: at(0.92, -0.92, -0.2), dad: at(-0.85, -0.92, 0.2) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.75, 4.5], look: [0.08, 0.98, -0.9] }, table: { pos: [0.3, 1.3, 2.6], look: [0.25, 0.62, 0.0] }, ask: { pos: [0.1, 2.0, 4.8], look: [0.08, 0.35, -0.6] } },
      solids: [...(base.solids || []), [T[0], T[1], 1.65, 0.85, 0.5]], solidNames: [...(base.solidNames || []), "the craft table"], tick(t, idle, ...r) { base.tick?.(t, idle, ...r); putBack(held); } };
  };

  // ───────── Macrina ─────────
  const scrollVox = () => { const v = new Vox(); for (let x = -10; x <= 10; x++) for (let y = 0; y <= 13; y++) v.set(x, y, 0, y % 3 === 1 && Math.abs(x) < 8 && hash(x >> 1, y) > 0.2 ? "#7a5a3a" : pick(["#f6ecd2", "#efe3c4"], x >> 2, y >> 1)); for (const x of [-12, -11, 11, 12]) for (let y = -3; y <= 16; y++) for (const z of [0, 1]) v.set(x, y, z, y < 0 || y > 13 ? "#8a5a30" : "#e4d6b0"); return v; };
  SETS["macrina-house"] = function (THREE, scene, opts) {
    const base = SETS["paraskevi-home"](THREE, scene, opts), held = { scroll: heldVox(THREE, scene, scrollVox(), 0.0145) };
    return { ...base, held: { ...base.held, ...held }, marks: { ...base.marks, macrina: at(-0.35, 0.95, 0.3), "macrina-teach": at(-0.55, 0.85, 0.8), peter: at(0.5, 0.95, -0.75), mother: at(0.72, 0.72, -0.25), "mother-back": at(0.42, -0.3, 0), father: at(-1.4, 0.55, 0.45), c1: at(-1.45, 0.4, 0.5), c2: at(2.35, 0.45, -0.7), c3: at(-2.25, 0.8, 0.7), c4: at(1.75, -0.35, -0.35), c5: at(-0.55, -0.55, 0.2), c6: at(-1.95, -0.25, 0.5), "basil-in": at(4.4, 1.0, -1.5), basil: at(1.6, 0.95, -0.6) },
      shots: { ...base.shots, wide: { pos: [0.05, 1.75, 5.5], look: [0.03, 1.02, -0.2] }, near: { pos: [0.1, 1.5, 4.2], look: [0.1, 0.75, 0.3] }, ask: { pos: [0.05, 1.95, 5.9], look: [0.03, 0.3, -0.2] } },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); putBack(held); } };
  };
  const loafVox = () => { const v = new Vox(); for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) for (let y = 0; y <= 6; y++) if ((x * x + z * z) / 66 + (y * y) / 42 <= 1) v.set(x, y, z, y > 3 && (Math.abs(x) < 1 || Math.abs(z) < 1) ? "#f2d49a" : pick(["#c98a48", "#bd7e3e", "#d49854"], x >> 1, y, z >> 1)); return v; };
  SETS["macrina-monastery"] = function (THREE, scene, opts) {
    const base = SETS["rope-monastery"](THREE, scene, opts), T = [-1.55, 0.05], held = { loaf: heldVox(THREE, scene, loafVox(), 0.0165), "loaf-2": heldVox(THREE, scene, loafVox(), 0.0165) }, v = new Vox(), X = 40, Z = 14, Y = 24;
    const ropes = scene.children.filter((o) => /^m\d$/.test(o.userData.at || ""));
    scene.children.forEach((o) => { if (o.isLight) return; const b = new THREE.Box3().setFromObject(o); if (b.min.x > -4.6 && b.max.x < -2.9 && b.max.y < 1) o.visible = false; });   // the little table with the prayer rope stays home
    for (let x = -X; x <= X; x++) for (let z = -Z; z <= Z; z++) for (let y = Y - 2; y <= Y; y++) v.set(x, y, z, Math.abs(x) < X - 4 && y === Y ? (Math.abs(z) > Z - 3 ? "#a8432f" : pick(["#fbf6ea", "#f4ecdc"], x >> 3, z >> 2)) : pick(OAKW, x >> 4, z >> 2)); for (let x = -X + 4; x <= X - 4; x++) for (let y = Y - 7; y < Y; y++) v.set(x, y, Z + 1, y === Y - 7 ? "#a8432f" : "#fbf6ea"); for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = 0; y < Y - 2; y++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v.set(sx * (X - 2 - a), y, sz * (Z - 2 - b), "#7e5630");
    put(THREE, scene, v, 0.024, T[0], 0, T[1]); [[-0.75, 0.05], [-0.42, -0.1], [-0.1, 0.08], [0.24, -0.08], [0.56, 0.08], [-0.58, 0.02, 0.1], [0.4, 0.0, 0.1]].forEach(([x, z, y = 0], i) => put(THREE, scene, loafVox(), 0.0175, T[0] + x, 0.6 + y, T[1] + z, i));
    return { ...base, parts: base.parts, held, marks: { ...base.marks, macrina: at(-0.12, 0.25, 0.75), mother: at(-0.95, -0.9, 0.2), s1: at(-1.95, -1.15, 0.25), s2: at(-2.95, -0.75, 0.45), peter: at(0.55, -0.75, 0.1), n1: at(0.85, 0.55, -0.95), n2: at(1.45, -0.4, -0.6), n3: at(2.1, 0.6, -0.85), n4: at(2.65, -0.4, -0.7), "in-1": at(4.8, 1.0, -1.5), "in-2": at(5.5, -0.2, -1.5), "in-3": at(6.3, 1.0, -1.5), "in-4": at(7.0, -0.2, -1.5) },
      solids: [...(base.solids || []).filter((q) => q[0] > -3), [T[0], T[1], 1.95, 0.7, 0.6]], solidNames: [...(base.solids || []).map((q, i) => [q, (base.solidNames || [])[i]]).filter(([q]) => q[0] > -3).map(([, n]) => n), "the bread table"],
      shots: { ...base.shots, wide: { pos: [0.05, 1.8, 5.5], look: [0.05, 1.3, -1.2] }, near: { pos: [0.25, 1.5, 3.9], look: [0.2, 0.8, 0.0] }, ask: { pos: [0.05, 2.0, 5.8], look: [0.05, 0.35, -0.7] } }, tick(t, idle, ...r) { base.tick?.(t, idle, ...r); for (const g of ropes) g.visible = false; putBack(held); } };   // no prayer ropes hanging in the air: the marks have moved
  };
  SETS["macrina-evening"] = function (THREE, scene, opts) {
    const base = SETS["monk-cell"](THREE, scene, { ...opts, style: "east", night: true }), warm = new THREE.PointLight("#ffd8a0", 0.5, 5.5, 1.2); warm.position.set(-0.2, 1.6, 0.9); scene.add(warm);
    return { ...base, marks: { ...base.marks, bed: at(-1.75, -0.62, 0, 0.52), gregory: at(-0.62, -0.75, -0.55), sister: at(0.42, -0.95, -0.55), "sister-2": at(1.08, 0.3, -0.95), lamp: at(-1.02, 0.12, 0) },
      shots: { ...base.shots, wide: { pos: [0.25, 1.75, 3.6], look: [-0.35, 0.88, -0.8] }, card: { pos: [0.1, 1.6, 3.5], look: [0, 1.15, -0.9] }, near: { pos: [-0.35, 1.7, 2.1], look: [-1.0, 0.72, -0.75] }, lamp: { pos: [-0.25, 1.35, 2.8], look: [-0.4, 0.7, -0.2] }, ask: { pos: [0.15, 1.95, 3.7], look: [-0.25, 0.35, -0.6] } } };
  };

  SETS["macrina-heaven"] = function (THREE, scene, opts) { const base = SETS["martyrs-heaven"](THREE, scene, opts); return { ...base, marks: { ...base.marks, b1: at(-2.5, 0.2, 0.3), b2: at(1.95, 0.25, -0.25), b3: at(2.95, 0.05, -0.35) } }; };   // room for her three brothers

  // ───────── Martin ─────────
  const clothVox = () => { const v = new Vox(); for (let x = -9; x <= 9; x++) for (let y = 0; y <= 21; y++) { const z = Math.round(Math.sin(x * 0.7) * 1.3); for (const q of [z, z + 1]) v.set(x, y, q, y < 2 ? "#8e2422" : pick(["#b8322e", "#ac2c2a", "#c43c36"], (x + 20) >> 1, y >> 2)); } return v; };
  const bootVox = () => { const v = new Vox(), B = ["#7a4a2a", "#6e4224", "#865432"]; for (let y = 0; y <= 14; y++) for (let x = -3; x <= 3; x++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x / 3.4, z / 4.2); if (d <= 1 && (d > 0.62 || y < 3)) v.set(x, y, z, y === 14 || y === 9 ? "#c8964a" : pick(B, x, y >> 2, z)); } for (let y = 0; y <= 5; y++) for (let x = -3; x <= 3; x++) for (let z = 4; z <= 9 - (y > 3 ? 2 : 0); z++) v.set(x, y, z, y === 0 ? "#4a2c18" : pick(B, x, y, z)); return v; };
  SETS["martin-camp"] = function (THREE, scene, opts) {
    const land = eire(THREE, scene, { path: (x, z) => (z > -3.8 ? Math.abs(x - 0.35 - Math.sin(z * 0.9) * 0.3) : 9), keep: [[-3.15, -2.35, 1.7], [3.35, -2.5, 1.7], [-1.35, -2.5, 0.4]] }), held = { boot: heldVox(THREE, scene, bootVox(), 0.0165) };
    const prop = (id, x, z, r) => { const q = PROPS[id]?.(THREE); if (q) { q.group.position.set(x, 0, z); q.group.rotation.y = r; scene.add(q.group); } }; prop("roman-tent", -3.15, -2.35, 0.55); prop("roman-tent", 3.35, -2.5, -0.5); prop("roman-standard", -1.35, -2.5, 0.15);
    put(THREE, scene, treeVox(5, "#5f9f48"), 0.09, 6.1, 0, -3.7, 1); put(THREE, scene, treeVox(2, "#6fa244"), 0.085, -6.0, 0, -3.6, 2);
    return { held, marks: { martin: at(-0.4, 0.3, 0.45), helper: at(0.65, 0.35, -0.55), s1: at(-1.55, -0.45, 0.4), s2: at(1.75, -0.5, -0.4), s3: at(2.6, 0.1, -0.7) },
      solids: [[-3.15, -2.35, 2.7, 3.2, 1.7], [3.35, -2.5, 2.7, 3.2, 1.7], [-1.35, -2.5, 0.3, 0.3, 2.4]], solidNames: ["a tent", "a tent", "the standard"],
      shots: { wide: { pos: [0.05, 1.75, 5.5], look: [0.08, 1.15, -0.9] }, card: { pos: [0.05, 1.8, 5.9], look: [0.08, 1.5, -0.9] }, near: { pos: [0.15, 1.4, 3.6], look: [0.12, 0.75, 0.0] }, ask: { pos: [0.0, 2.0, 6.0], look: [0.05, 0.3, -0.7] } }, tick(t, idle) { land.tick(t, idle); putBack(held); } };
  };
  SETS["amiens-gate"] = function (THREE, scene) {
    scene.background = new THREE.Color("#c2d4e6"); scene.fog = new THREE.Fog("#d6e2ee", 13, 38);
    const S = 0.05, G = fineLayer(S), far = fineLayer(0.4), GZ = -2.75, M = [-0.4, 0.2]; put(THREE, scene, gateVox(), S, 0, 0, GZ, 0, { recv: false });
    for (let i = -150; i < 150; i++) for (let k = -150; k < 92; k++) { const x = (i + 0.5) * S, z = (k + 0.5) * S, half = z < GZ ? 0.8 : 0.85 + (z - GZ) * 0.12, road = Math.abs(x) < half + 0.1 * Math.sin(z * 4), stone = road && hash(i >> 3, k >> 2, 6) > 0.42; G.set(i, -1, k, stone ? (mod(i, 8) === 0 || mod(k, 4) === 0 ? "#9aa0a8" : pick(["#b8bcc2", "#acb0b8", "#c4c8ce"], i >> 3, k >> 2)) : pick(SNOW, i >> 2, 1, k >> 2)); if (!road) { const h = Math.round(Math.min(1, (Math.abs(x) - half) * 1.1) * (1.2 + Math.sin(x * 1.7 + z) * 0.9 + hash(i >> 2, k >> 2, 7) * 1.3) * (z > -0.8 && z < 1.0 && Math.abs(x) < 3.4 ? 0.3 : 1) + (z > GZ && z < GZ + 0.35 ? (GZ + 0.35 - z) * 14 : 0)); for (let y = 0; y < h; y++) G.set(i, y, k, pick(SNOW, i >> 1, y, k >> 1)); } }
    // the street inside: houses with snowy roofs, a fire far off
    for (const [x, z, h, c] of [[-1.7, -6.4, 2.6, "#e0c8a0"], [1.7, -6.8, 3.0, "#d8b48c"], [-0.2, -10.0, 3.2, "#e6d4b4"]]) { const L = fineLayer(0.1), w = 1.05; L.box(-w, 0, -1, w, h, 1, (a, b, d) => (d === 9 && mod(a + 50, 8) < 3 && mod(b, 11) > 5 && b > 8 ? "#f6cf7a" : mix(c, 0.04)(a >> 1, b >> 1, 0))); for (let k = 0; k < 7; k++) L.box(-w - 0.2 + k * 0.17, h + k * 0.1, -1.2, w + 0.2 - k * 0.17, h + k * 0.1 + 0.1, 1.2, (a, b, d) => pick(SNOW, a, b, d)); const m = L.mesh(THREE); m.position.set(x, 0, z); scene.add(m); }
    const fir = SETS["mercy-street"] && (() => { const v = new Vox(); v.box(-1, 0, -1, 1, 8, 1, mix("#6a4528", 0.08)); for (let y = 5; y <= 50; y++) { const q = (y - 5) % 8, r = (50 - y) * 0.36 * (1 - q * 0.055) + (q < 2 ? 1.6 : 0); for (let x = -19; x <= 19; x++) for (let z = -19; z <= 19; z++) { const d = Math.hypot(x, z); if (d <= r && d > r - 3 && hash(x, y, z) > 0.1) v.set(x, y, z, q === 1 && hash(x, y, z + 1) > 0.3 ? pick(SNOW, x, y, z) : pick(["#2f6b44", "#2a6240", "#38784c", "#245838"], x, y, z)); } } return v; })();
    if (fir) for (const [x, z, s] of [[-4.6, -1.35, 0.055], [4.75, -1.3, 0.06], [6.1, 0.3, 0.05], [-6.2, 0.1, 0.06]]) put(THREE, scene, fir, s, x, 0, z, x);
    far.box(-34, -0.4, -34, 34, -0.05, 14, (x, y, z) => pick(SNOW, x >> 1, 2, z >> 1)); const land = far.mesh(THREE, { cast: false }); land.position.y = -0.07; scene.add(land, G.mesh(THREE));
    const flakes = Array.from({ length: 110 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: "#ffffff" })); m.userData.ignoreBounds = true; scene.add(m); return m; });
    scene.add(new THREE.HemisphereLight("#eef4ff", "#a8a8b4", 0.7)); sun(THREE, scene, "#ffe6c4", 0.5, [-4, 8, 6], [0, 0, -1.6], 8);
    const held = { cloak: heldVox(THREE, scene, clothVox(), 0.0165) }, blade = PROPS["long-roman-sword"]?.vox?.(); if (blade) { held.sword = heldVox(THREE, scene, blade, 0.0165); held.sword.userData.grip = [0, 0.08, 0]; }
    return { held, marks: { martin: at(...M, 0.55), "martin-in": at(-4.6, 1.5, 1.4), beggar: at(0.68, 0.28, -0.6), w1: at(-1.75, -0.65, 0.7), w2: at(1.95, -0.65, -0.7), w3: at(-2.75, -0.45, 0.7), w4: at(2.85, -0.1, -0.85), "w1-in": at(0.3, -7.6, 0.1), "w2-in": at(0.4, -4.6, 0.1) },
      shots: { wide: { pos: [0.0, 1.85, 5.6], look: [0.0, 1.35, -1.4] }, card: { pos: [0, 1.9, 6.0], look: [0, 1.7, -1.4] }, near: { pos: [0.15, 1.4, 3.3], look: [0.12, 0.75, 0.0] }, ask: { pos: [0.0, 2.05, 5.9], look: [0.0, 0.35, -0.7] } },
      solids: [[-2.3, GZ, 2.4, 1.6, 5], [2.3, GZ, 2.4, 1.6, 5], [-4.6, -1.35, 0.5, 0.5, 2.5], [4.75, -1.3, 0.5, 0.5, 2.5]], solidNames: ["a gate tower", "a gate tower", "a fir", "a fir"],
      tick(t, idle) { putBack(held); flakes.forEach((f, i) => { const k = (idle * 0.085 + hash(i, 1, 2)) % 1; f.position.set(-5.5 + hash(i, 3, 4) * 11 + Math.sin(idle * 0.7 + i) * 0.12, 4.6 - k * 4.6, -2.2 + hash(i, 5, 6) * 5.2); }); } };
  };
  SETS["martin-dream"] = function (THREE, scene, opts) {
    const base = SETS["monk-cell"](THREE, scene, { ...opts, night: true }); let k = 0;
    const glow = [glowDisc(THREE, scene, 0.55, 1.05, -1.62, 1.9, 0, "#ffe2a0"), glowDisc(THREE, scene, 0.55, 1.15, -1.6, 1.0, 0, "#fff6da")], lamp = new THREE.PointLight("#ffe6b0", 0, 6, 1.1); lamp.position.set(0.5, 1.7, 0.6); scene.add(lamp);
    const puffs = [[-0.35, 0.5], [0.1, 0.62], [0.6, 0.68], [1.1, 0.62], [1.5, 0.48]].map(([x, s], i) => { const L = fineLayer(0.05); for (const [a, b, r] of [[0, 0, 0.3], [0.26, -0.03, 0.22], [-0.26, -0.03, 0.22], [0.06, 0.12, 0.22]]) L.ball(a, b, 0, r, r * 0.62, r * 0.8, (p, q) => (q < 0 ? "#dfe6f4" : "#fffdf6")); const m = L.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#6a6250"), transparent: true, opacity: 0 } }); m.position.set(x, 0.1, -0.15 + (i % 2) * 0.12); m.userData.x = x; m.scale.setScalar(s * 1.5); m.userData.ignoreBounds = true; scene.add(m); return m; });
    scene.children.forEach((o) => { if (o.isLight || o.userData.ignoreBounds) return; const b = new THREE.Box3().setFromObject(o); if (b.min.x > 0.7 && b.max.x < 2.3 && b.max.y > 0.03 && b.max.y < 1.2 && b.min.z > -1.72) o.visible = false; });   // a soldier's lodging: no writing desk and no stool
    return { ...base, parts: { ...base.parts, "dream.come": { fade: 1.8, set(v) { k = soft(v); } } },
      marks: { ...base.marks, bed: at(-1.75, -0.62, 0, 0.52), jesus: at(0.55, -0.6, -0.12, 0.12), a1: at(-0.35, -1.1, -0.2, 0.12), a2: at(1.45, -0.95, -0.6, 0.12) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.7, 3.7], look: [-0.1, 0.95, -0.9] }, dream: { pos: [0.3, 1.5, 3.0], look: [0.15, 0.85, -0.8] }, ask: { pos: [0.05, 1.95, 3.8], look: [-0.05, 0.35, -0.6] } },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); glow[0].material.uniforms.amt.value = (0.5 + Math.sin(idle * 1.4) * 0.04) * k; glow[1].material.uniforms.amt.value = 0.4 * k; lamp.intensity = 0.75 * k; puffs.forEach((m, i) => { m.visible = k > 0.01; m.material.opacity = 0.94 * k; m.position.x = m.userData.x + Math.sin(idle * 0.5 + i) * 0.04; }); } };
  };
  SETS["martin-font"] = function (THREE, scene, opts) { const base = SETS["cecilia-font"](THREE, scene, opts); return { ...base, marks: { ...base.marks, w4: at(1.5, -1.75, -0.5) } }; };
  SETS["loire-huts"] = function (THREE, scene, opts) {
    const base = SETS["saints-shore"](THREE, scene, opts), hut = houseVox(true), clear = (q) => q[0] < -1 || q[0] > 5;
    for (const o of scene.children) if ((o.isMesh || o.type === "Group") && o.position.x > -0.2 && o.position.x < 7.6 && o.position.z < -2.3 && o.position.z > -6.4 && o.position.y < 1.2 && o.position.y > -0.3 && !(o.position.x === 0 && o.position.z === 0)) o.visible = false;   // no boat, nets and olive trees by the Loire
    put(THREE, scene, hut, 0.044, 3.35, 0, -3.3, -0.35); put(THREE, scene, hut, 0.036, 5.9, 0, -2.4, -0.7); put(THREE, scene, treeVox(3, "#5f9f48"), 0.09, 1.15, 0, -4.1, 1);
    return { ...base, ground: undefined, solids: [...(base.solids || []).filter(clear), [3.35, -3.3, 2.8, 2.8, 2.4], [5.9, -2.4, 2.3, 2.3, 2]], solidNames: [...(base.solids || []).map((q, i) => [q, (base.solidNames || [])[i]]).filter(([q]) => clear(q)).map(([, n]) => n), "a monk's hut", "a monk's hut"],
      marks: { ...base.marks, martin: at(1.05, 0.35, -0.35), m1: at(1.95, -0.75, -0.6), m2: at(2.85, -0.2, -0.75), t1: at(-0.3, 0.1, 0.6), t2: at(-1.35, -0.55, 0.6), t3: at(-1.45, 0.75, 0.85), "in-1": at(-2.6, 1.0, 1.4), "in-2": at(-4.0, -0.3, 1.4), "in-3": at(-4.4, 1.6, 1.4) },
      shots: { ...base.shots, wide: { pos: [0.85, 1.85, 5.4], look: [0.85, 1.2, -1.5] }, near: { pos: [0.6, 1.5, 3.8], look: [0.55, 0.8, -0.1] }, ask: { pos: [0.85, 2.05, 5.7], look: [0.85, 0.35, -0.9] } } };
  };
  SETS["lantern-lane"] = function (THREE, scene, opts) {
    const base = SETS["souling-lane"](THREE, scene, opts), held = {}, glows = [];
    HUES.forEach((_, i) => { const h = (held[`lantern-${i + 1}`] = heldVox(THREE, scene, poleLampVox(i), 0.0165)); h.userData.grip = [0.12, -0.16, 0.24]; h.traverse((o) => { if (o.material?.color) { o.material = o.material.clone(); o.material.emissive = new THREE.Color("#4a2a10"); } }); glows.push(glowDisc(THREE, h, 0.18, -0.06, 0.14, 0.42, 0.5)); });
    const L = new THREE.PointLight("#ffcf90", 0.7, 6, 1.2); L.position.set(-0.4, 1.4, 2.0); scene.add(L);
    return { ...base, held: { ...base.held, ...held }, marks: { ...base.marks, k1: at(-1.55, 0.55, 0.45), k2: at(-0.55, 0.75, 0.15), k3: at(0.5, 0.7, -0.15), k4: at(-2.55, -0.2, 0.6), mom: at(1.5, 0.2, -0.4), dad: at(2.5, 0.05, -0.5), "k1-in": at(-5.2, 0.9, 1.4), "k2-in": at(-4.2, 1.1, 1.4), "k3-in": at(-3.2, 1.0, 1.4), lantern: at(1.08, 0.95, 0) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.85, 5.3], look: [0.05, 1.15, -1.2] }, lantern: { pos: [0.9, 1.15, 3.3], look: [0.75, 0.55, 0.6] }, ask: { pos: [0.1, 2.0, 5.6], look: [0.05, 0.35, -0.5] } },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); putBack(held); glows.forEach((g, i) => { g.material.uniforms.amt.value = 0.46 + Math.sin(idle * 5 + i * 2) * 0.06; }); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
