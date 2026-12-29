// The Saints lessons "Brave Martyrs" (saints-martyrs-3d, Dec 2026): Lawrence, George, Lucy, Paraskevi, Cecilia and Ignatius. Loaded last: after how-we-live (its fine-block
// tools), places, life-of-jesus, doing-good, heaven-home, peter-paul, party-live (the pony) and saints, whose places it wraps.
//   SETS["lawrence-rome"]  the street of old-rome. Marks: lawrence, pope, basket (PROPS bread-basket), p1…p5 (people who are poor). Shots: wide, ask, bread.
//   SETS["treasure-hall"]  a Roman hall (throne-hall): the ruler stands before his throne. Marks: ruler, visitor, visitor-in, show-poor (visitor, turned to the crowd), guard-1, guard-2, r1…r8 (a crowd
//                          that comes with the visitor). Shots: wide, talk, crowd, ask. Options as throne-hall.
//   SETS["george-camp"]    a Roman camp in dry country (damascus-road without its light): leather tents, a standard. Marks: george, give, pony, s1, s2, n1…n4
//                          (people who are poor). Shots: wide, george, ask.
//   SETS["martyrs-heaven"] heaven-saints with marks close to Jesus: jesus, martyr, h1…h6. Shots: wide, pair, ask.
//   SETS["dragon-lake"]    the legend of Saint George: a green shore (saints-shore) with a dragon and a city with towers over the water. Marks: george-in, george,
//                          pony, princess, princess-lead, dragon. Parts: dragon.calm (the smoke stops, its head goes down like a lamb's), dragon.away (the legend
//                          is over: the dragon is gone). Shots: wide, dragon, ask. Tap: PROPS["dragon-spot"] (dragon.dragon) at the mark dragon.
//   SETS["lucy-harbor"]    Syracuse by the sea (paul-harbor). Marks: lucy, mother, give, s1…s4, n1…n4. Shots: wide, lucy, ask.
//   SETS["agatha-tomb"]    Saint Agatha's tomb at Catania, under a stone roof on columns; Mount Etna with snow and smoke far behind. Marks: lucy, mother, lucy-in,
//                          mother-in, v1…v3. Shots: wide, tomb, ask.
//   SETS["lucia-morning"]  a living room before dawn in December, snow outside. Marks: lucia, lucia-in, c1…c3, mom, dad, candle (PROPS light-candle). Shots: wide, lucia, ask.
//   SETS["paraskevi-home"]  her parents' house (perpetua-house). Marks: father, mother. Held: baby. Shots: wide, ask.
//   SETS["paraskevi-road"]  before a town by a lake (nicaea-lake without the donkey). Marks: in, para, give, n1…n4, l1, l2. Shots: wide, near, ask.
//   SETS["paraskevi-hall"]  treasure-hall with room for her to step close to the emperor. Marks: ruler, visitor, near, guard-1, guard-2. Shots: wide, talk, ask.
//   SETS["icon-corner"]     the Byzantine church, close to the icon on the little table. Option feast: icon-…. Marks: k1, k2, mom, dad, gran, lamp.
//                           Shots: wide, icon, lamp, ask.
//   SETS["cecilia-wedding"] the wedding court of Cana without its stone jars. Marks: cecilia, groom, band-1, band-2, g1…g5. Held: tambourine, hand-drum. Part song.heart: a small gold light
//                           over Cecilia's heart, and golden notes rise from it. Shots: wide, song, ask.
//   SETS["cecilia-house"]   roman-house. Marks: cecilia, valerian, valerian-in, angel. Part crowns.come: two crowns of roses and lilies come down in light. Shots: wide, crowns, ask.
//   SETS["cecilia-font"]    carthage-font with a shot for a question. SETS["choir-church"]: the Latin church (communion-west) with a little organ. Marks: organist, organ, c1…c6.
//                           Part choir.notes: golden notes rise from the organ. Shots: wide, organ, ask.
//   SETS["antioch-supper"]  house-supper. SETS["ignatius-harbor"]: paul-harbor. Marks: ignatius, s1, s2, f1…f3. SETS["ignatius-letter"]: paul-letter, tap PROPS["letter-spot"]
//                           (letter.letter). SETS["ignatius-rome"]: old-rome. Marks: ignatius, s1, s2, r1…r5. Held: wheat, loaf. SETS["ignatius-ephesus"]: john-ephesus.
//   PROPS["icon-lamp"] (tap flame), ["flower-crown"], ["wheat-sheaf"], ["gold-note"], ["choir-organ"] (tap organ), ["letter-spot"].
//   PROPS["george-dragon"], ["dragon-spot"], ["roman-tent"], ["agatha-sarcophagus"], ["light-candle"] (tap flame).
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, sun, asProp, hash, treeVox, cypressVox, oliveVox, jarVox } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const mod = (a, n) => ((a % n) + n) % n, soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const look = (x, z, tx, tz, y = 0) => ({ pos: [x, y, z], face: Math.atan2(tx - x, tz - z) });
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const skin = (THREE, v, size, o) => { const L = fineLayer(size); for (const [a, b, c, q] of v.m.values()) L.set(a, b, c, q); return L.mesh(THREE, o); };
  const put = (THREE, into, v, size, x, y, z, ry = 0, o) => { const m = skin(THREE, v, size, o); m.position.set(x, y, z); m.rotation.y = ry; into.add(m); return m; };
  const spot = (THREE, group, name, box, pos) => { const hit = new THREE.Mesh(new THREE.BoxGeometry(...box), new THREE.MeshBasicMaterial({ visible: false })), s = new THREE.Group(); hit.position.set(...pos); s.position.set(...pos); group.add(hit, s); return { hits: { [name]: hit }, spots: { [name]: s } }; };

  // ───────── the dragon of the legend: round and green, a cream belly, small wings, orange fins along its back ─────────
  // Each part is drawn round its own joint, so the head bows, the tail and the wings move. It looks toward +z.
  const DRAGON = { u: 0.048, neck: [0, 17, 11], tail: [0, 12, -15], wing: [6, 21, 2] };
  const G = ["#5fae52", "#56a34a", "#69b85c", "#4e9843"], CREAM = ["#f4e6b0", "#ecdca2", "#f8edc0"], FIN = ["#ee8a3c", "#e27c30"], HORN = "#f6ecd2";
  const dragonVox = (part = "all") => {
    const v = new Vox(), g = (x, y, z) => ((x * 3 + y * 5 + z * 7 + 900) % 23 === 0 ? "#478c3d" : pick(G, x >> 1, y >> 1, z >> 1)), all = part === "all", O = (p) => (all ? DRAGON[p] : [0, 0, 0]);
    const ball = (cx, cy, cz, rx, ry, rz, c) => { for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let z = Math.floor(cz - rz); z <= cz + rz; z++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); };
    const fin = (y, z, h) => { for (let k = 0; k < h; k++) for (let a = -Math.floor((h - k) / 2); a <= Math.floor((h - k) / 2); a++) v.set(0, y + k, z + a, pick(FIN, k, a)); };
    if (all || part === "body") {
      ball(0, 13, -2, 9.4, 9, 16.4, (x, y, z) => (y < 8 && Math.abs(x) < 6 ? (mod(z, 4) === 0 ? "#dcc98a" : pick(CREAM, x >> 1, z >> 1)) : g(x, y, z)));
      for (const [sx, z] of [[-1, 6], [1, 6], [-1, -9], [1, -9]]) { ball(sx * 6.5, 8, z, 4.2, 5.6, 4.6, g); for (let x = -3; x <= 3; x++) for (let y = 0; y <= 5; y++) for (let q = -3; q <= 3; q++) if (Math.hypot(x, q) < 3.6) v.set(sx * 7 + x, y, z + q, g(sx * 7 + x, y, z + q)); for (const t of [-2, 0, 2]) for (const q of [4, 5]) for (let y = 0; y < (q === 4 ? 2 : 1); y++) v.set(sx * 7 + t, y, z + q, HORN); }
      for (const [y, z, h] of [[21, 8, 4], [22, 3, 5], [22, -2, 5], [21, -7, 5], [19, -12, 4]]) fin(y, z, h);
    }
    if (all || part === "head") {
      const [ox, oy, oz] = O("neck"), T = (x, y, z, c) => v.set(ox + x, oy + y, oz + z, c), B = (cx, cy, cz, rx, ry, rz, c) => ball(ox + cx, oy + cy, oz + cz, rx, ry, rz, c);
      for (let k = 0; k <= 12; k++) { const t = k / 12; B(0, t * 14, t * 6 - Math.sin(t * 3.1) * 1.5, 4.9 - t * 0.9, 3, 4.6 - t * 0.7, (x, y, z) => (z - oz > t * 6 + 2 && Math.abs(x - ox) < 3 ? (mod(y, 3) === 0 ? "#dcc98a" : pick(CREAM, x, y >> 1)) : g(x, y, z))); }
      B(0, 18, 8, 7.4, 6.4, 7, g); B(0, 15.4, 14, 5.6, 4, 6.2, (x, y, z) => (y - oy < 14 ? pick(CREAM, x >> 1, z >> 1) : g(x, y, z)));                                     // the head, the snout with a cream chin
      for (let x = -5; x <= 5; x++) for (let z = 8; z <= 21; z++) for (const y of [13]) if (v.m.has(`${ox + x},${oy + y},${oz + z}`)) T(x, y, z, "#3c7434");                                          // the smile, low and closed
      for (const s of [-1, 1]) {
        for (let y = 18; y <= 22; y++) for (let a = 0; a < 4; a++) for (let z = 12; z <= 14; z++) if (!((y === 18 || y === 22) && (a === 0 || a === 3))) T(s * (2 + a), y, z, "#fffdf4");
        for (let y = 19; y <= 21; y++) for (const a of [1, 2]) T(s * (2 + a), y, 15, "#241c1a"); T(s * 3, 21, 16, "#ffffff"); T(s * 2, 18, 19, "#2f5c28"); T(s * 2, 17, 20, "#2f5c28");              // eyes with a shine, nostrils
        for (let k = 0; k < 6; k++) for (let a = 0; a < (k < 4 ? 2 : 1); a++) T(s * (4 + a + (k >> 2)), 23 + k, 5 - (k >> 1), k % 2 ? "#e6d8b4" : HORN);                                                      // horns
        for (let k = 0; k < 6; k++) for (let a = 0; a < 5 - Math.abs(k - 2); a++) T(s * (7 + a), 15 + k, 5 - (a >> 1), pick(FIN, k, a));                                                                 // ear fins
      }
      for (const [y, z, h] of [[24, 6, 4], [20, 1, 4], [14, -3, 4], [8, -4, 4]]) for (let k = 0; k < h; k++) for (let a = 0; a <= h - k; a++) T(0, y + k - (z < 0 ? 2 : 0), z - a, pick(FIN, k, a));
    }
    if (all || part === "tail") {
      const [ox, oy, oz] = O("tail");
      for (let k = 0; k <= 34; k++) { const t = k / 34, r = 5.6 * (1 - t) + 1.2, x = Math.sin(t * 2.6) * 11, y = -8 * soft(t * 1.4) + 9 * soft((t - 0.6) * 2.5) + (r > 4 ? 0 : 0), z = -t * 24 + soft((t - 0.6) * 2.5) * 5; ball(ox + x, Math.max(oy + y, all ? r - 0.4 : -99), oz + z, r, r, r, g); if (k % 6 === 3 && k < 30) for (let q = 0; q < 3; q++) v.set(Math.round(ox + x), Math.round(oy + y + r) + q, Math.round(oz + z), pick(FIN, q, k)); }
      const X = ox + Math.sin(2.6) * 11, Y = oy + 1, Z = oz - 19; for (let k = 0; k < 7; k++) for (let a = -(k < 3 ? k + 1 : 6 - k); a <= (k < 3 ? k + 1 : 6 - k); a++) for (const q of [0, 1]) v.set(Math.round(X + a), Math.round(Y + k), Math.round(Z + q), pick(FIN, k, a));   // the tip, like a leaf
    }
    for (const s of all ? [-1, 1] : part === "wing-l" ? [-1] : part === "wing-r" ? [1] : []) {
      const [ax, ay, az] = all ? DRAGON.wing : [0, 0, 0];
      for (let a = 0; a <= 20; a++) { const top = Math.round(12 * Math.sin(Math.min(1, a / 14) * 1.57) - Math.max(0, a - 14) * 0.9), low = Math.round(-1 + a * 0.12 + 3.2 * Math.abs(Math.sin(a * 0.45))); for (let y = low; y <= top; y++) { const bone = y >= top - 1 || mod(a, 7) === 6; v.set(s * (ax + a), ay + y, az - (a >> 2), bone ? g(a, y, 1) : pick(["#f2a65a", "#ec9a4c", "#f6b26a"], a >> 1, y >> 1)); if (y >= top - 1) v.set(s * (ax + a), ay + y, az - (a >> 2) + 1, g(a, y, 2)); } }
      v.set(s * (ax + 14), ay + 13, az - 3, HORN); v.set(s * (ax + 14), ay + 14, az - 3, HORN);
    }
    return v;
  };
  PROPS["george-dragon"] = asProp ? asProp(dragonVox, DRAGON.u) : () => {}; PROPS["george-dragon"].vox = dragonVox;
  PROPS["dragon-spot"] = (THREE) => { const group = new THREE.Group(); return { group, ...spot(THREE, group, "dragon", [1.5, 2.2, 1.9], [0, 1.05, 0.3]) }; };
  /** The dragon with its joints. tick(idle, calm): calm 0 sways and puffs smoke, 1 has its head down, its tail wagging. */
  const dragon = (THREE) => {
    const u = DRAGON.u, group = new THREE.Group(), body = skin(THREE, dragonVox("body"), u), parts = {}; group.add(body);
    for (const [name, key, s] of [["head", "neck", 1], ["tail", "tail", 1], ["wing-l", "wing", -1], ["wing-r", "wing", 1]]) { const p = new THREE.Group(), [x, y, z] = DRAGON[key]; p.position.set(s * x * u, y * u, z * u); p.add(skin(THREE, dragonVox(name), u)); group.add(p); parts[name] = p; }
    const puffs = [0, 1, 2, 3, 4, 5].map((i) => { const L = fineLayer(0.04); L.ball(0, 0, 0, 0.12, 0.1, 0.12, (x, y, z) => pick(["#e8e6e2", "#dcdad6", "#f2f0ec"], x, y, z)); const m = L.mesh(THREE, { cast: false, recv: false, mat: { transparent: true, opacity: 0.8, emissive: new THREE.Color("#55504c") } }); m.userData.ignoreBounds = true; group.add(m); return m; });
    return { group, tick(idle, calm) {
      const w = 1 - calm; body.scale.y = 1 + Math.sin(idle * 1.6) * 0.012;
      parts.head.rotation.set(0.08 + calm * 0.62 + Math.sin(idle * 1.1) * 0.05 * w + Math.sin(idle * 1.6) * 0.015, Math.sin(idle * 0.7) * 0.2 * w, 0);
      parts.tail.rotation.y = Math.sin(idle * (1.0 + calm * 3.2)) * (0.1 + calm * 0.1);
      for (const [n, s] of [["wing-l", -1], ["wing-r", 1]]) parts[n].rotation.z = s * (0.1 + Math.sin(idle * 1.8) * 0.12 * w - calm * 0.35);
      puffs.forEach((m, i) => { const k = mod(idle * 0.42 + i / 6, 1); m.visible = calm < 0.4; m.material.opacity = 0.75 * w * Math.sin(Math.PI * k); m.scale.setScalar(0.5 + k * 1.3); m.position.set((i & 1 ? 0.1 : -0.1) + Math.sin(i * 2 + k * 3) * 0.08, 34 * u + k * 0.7, 32 * u + k * 0.5); });
    } };
  };

  // ───────── a Roman soldiers' tent: goatskin panels sewn together, a ridge pole, ropes and pegs, the door flap tied back ─────────
  const tentVox = () => {
    const v = new Vox(), L = ["#a87848", "#9e6e40", "#b28352", "#946638"], W = 18, H = 27, D = 22;
    for (let z = -D; z <= D; z++) for (let y = 0; y <= H; y++) { const w = y < 7 ? W : Math.round(W * (1 - (y - 7) / (H - 6))); for (const s of [-1, 1]) for (let t = 0; t < (y < 7 ? 1 : 2); t++) v.set(s * Math.max(0, w - t), y, z, mod(z, 11) === 0 || y === 7 ? "#7c5230" : pick(L, z >> 2, y >> 2, s)); if (Math.abs(z) === D) for (let x = -w; x <= w; x++) { if (z > 0 && Math.abs(x) < 7 - Math.max(0, y - 12) * 0.6) continue; v.set(x, y, z, mod(x, 9) === 0 && Math.abs(x) > 6 ? "#7c5230" : pick(L, x >> 2, y >> 2, 3)); } }
    for (let z = -D - 3; z <= D + 3; z++) v.set(0, H + 1, z, "#6a4426"); for (const s of [-1, 1]) for (let y = 0; y <= H + 3; y++) v.set(0, y, s * (D + 2), "#6a4426");
    for (const s of [-1, 1]) { for (let y = 0; y <= 13; y++) for (let k = 0; k < 2; k++) v.set(s * (7 + k), y, D + 1, y === 6 ? "#c8a060" : "#8a5e38"); for (const z of [-16, 0, 16]) { for (let k = 0; k <= 6; k++) v.set(s * (W + k), 7 - k, z, "#d8c49a"); for (let y = 0; y < 3; y++) v.set(s * (W + 7), y, z, "#6a4426"); } }
    for (let x = -6; x <= 6; x++) for (let z = -D + 2; z <= D - 2; z++) v.set(x, 0, z, mod(z, 6) < 2 ? "#8a3a34" : "#c8a878"); for (let x = -5; x <= 5; x++) for (let y = 1; y <= 4; y++) for (let z = -14; z <= -6; z++) v.set(x, y, z, y > 3 ? "#d8cbb0" : "#7a5030");
    return v;
  };
  if (asProp) PROPS["roman-tent"] = asProp(tentVox, 0.062);
  /** A legion's standard: a red cloth with a gold fringe on a tall pole, gold rings below it. */
  const standardVox = () => { const v = new Vox(); for (let y = 0; y <= 74; y++) for (const x of [0, 1]) for (const z of [0, 1]) v.set(x, y, z, y > 71 ? "#f0cc60" : pick(["#6e4526", "#643e22"], y >> 2)); for (let x = -11; x <= 12; x++) for (const z of [2, 3]) v.set(x, 68, z, "#e2b444"); for (let x = -9; x <= 10; x++) for (let y = 46; y <= 67; y++) v.set(x, y, 2 + (mod(x, 6) < 3 ? 0 : 1), y < 48 ? (x & 1 ? "#e2b444" : "#c89a30") : y > 65 || Math.abs(x - 0.5) > 8 ? "#e2b444" : Math.hypot(x - 0.5, y - 57) < 5.4 && Math.hypot(x - 0.5, y - 57) > 3.4 ? "#e2b444" : pick(["#a8262e", "#9c2028", "#b22e34"], x >> 1, y >> 1)); for (const y0 of [38, 29]) for (let x = -4; x <= 5; x++) for (let y = -4; y <= 5; y++) { const d = Math.hypot(x - 0.5, y - 0.5); if (d < 4.6) v.set(x, y0 + y, 2, d < 2.2 ? "#c89a30" : "#ecc258"); } return v; };

  // ───────── Saint Agatha's tomb: a marble chest with wavy flutes, a wreath in the middle, a lid like a roof ─────────
  const tombVox = () => {
    const v = new Vox(), M = ["#f4efe6", "#ebe5da", "#f9f6ef", "#e4ddd0"], m = (x, y, z) => pick(M, x >> 2, y >> 1, z >> 2), X = 40, Z = 17;
    for (let x = -X - 2; x <= X + 2; x++) for (let z = -Z - 2; z <= Z + 2; z++) for (let y = 0; y <= 2; y++) if (Math.abs(x) > X - 2 || Math.abs(z) > Z - 2 || y === 0) v.set(x, y, z, m(x, y, z));
    for (let x = -X; x <= X; x++) for (let z = -Z; z <= Z; z++) for (let y = 3; y <= 27; y++) {
      if (Math.abs(x) < X - 1 && Math.abs(z) < Z - 1) continue; const front = z === Z, frame = y < 6 || y > 24 || Math.abs(x) > X - 4, r = Math.hypot(x, y - 15);
      if (front && !frame && r > 10.4) { const wave = mod(Math.round(Math.abs(x) + Math.sin((y - 6) / 18 * 6.283) * 2.4), 5); if (wave < 2) { v.set(x, y, z - 1, "#cfc6b6"); continue; } }
      if (front && r <= 10.4 && r > 7.2) { v.set(x, y, z, "#d8b85a"); v.set(x, y, z + 1, pick(["#7a9a58", "#6c8c4c", "#8aaa66"], x >> 1, y >> 1)); continue; }
      if (front && r <= 7.2 && (Math.abs(x) < 1 || Math.abs(y - 16) < 1) && r < 5.6) { v.set(x, y, z, "#d8a838"); continue; }
      v.set(x, y, z, m(x, y, z));
    }
    for (let k = 0; k <= 9; k++) for (let x = -X - 2; x <= X + 2; x++) for (let z = -(Z + 2 - Math.max(0, k - 2) * 2.4 | 0); z <= (Z + 2 - Math.max(0, k - 2) * 2.4 | 0); z++) v.set(x, 28 + k, z, k > 2 && mod(x, 8) === 0 ? "#d2c9ba" : m(x, k + 40, z));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 6; k++) for (let a = 0; a < 6 - k; a++) for (let b = 0; b < 4; b++) v.set(sx * (X + 2 - a), 31 + k, sz * (Z + 2 - b), m(a, k, b));
    return v;
  };
  if (asProp) PROPS["agatha-sarcophagus"] = asProp(tombVox, 0.0225);

  // a brass candlestick with one tall candle, burning: to tap
  const BRASS = ["#e2b444", "#d8a838", "#ecc258"], candleStickVox = (lit = true) => { const v = new Vox(), ring = (y, r, c) => { for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); }, b = (x, y, z) => pick(BRASS, x, y, z); [[0, 8.4], [1, 8], [2, 5], [3, 3], [4, 2], [5, 2], [6, 3.2], [7, 3.6], [8, 3.2], [9, 2], [10, 2], [11, 2], [12, 3], [13, 5], [14, 5.4]].forEach(([y, r]) => ring(y, r, b)); for (let y = 15; y <= 40; y++) ring(y, y > 38 ? 2.2 : 2.9, y === 40 ? "#fff3c8" : pick(["#fdf6e2", "#f8eed2"], y >> 2)); for (let y = 30; y <= 38; y++) v.set(3, y, 0, "#fffdf2"); v.set(0, 41, 0, "#4a3a2a"); if (lit) [[42, 1.5, "#ff9a2a"], [43, 2, "#ffb347"], [44, 2, "#ffb347"], [45, 1.5, "#ffcf6a"], [46, 1, "#ffcf6a"], [47, 0.5, "#ffcf6a"]].forEach(([y, r, c]) => ring(y, r, c)); return v; };
  const glowDisc = (THREE, into, x, y, z, r, amt, color = "#ffc870") => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, amt: { value: amt } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 c; uniform float amt; varying vec2 u; void main(){ float a = amt * pow(max(0.0, 1.0 - length(u)), 2.0); gl_FragColor = vec4(c * a, a); }" })); m.position.set(x, y, z); m.userData.ignoreBounds = true; m.renderOrder = 6; into.add(m); return m; };
  PROPS["light-candle"] = function (THREE, { spec } = {}) {
    const u = spec?.size ?? 0.0165, group = new THREE.Group(), fl = new Vox(), base = new Vox(); for (const [x, y, z, c] of candleStickVox().m.values()) (y > 41 ? fl : base).set(x, y > 41 ? y - 42 : y, z, c);
    group.add(skin(THREE, base, u)); const f = skin(THREE, fl, u, { cast: false, recv: false }); f.material = new THREE.MeshBasicMaterial({ vertexColors: true }); f.position.y = 42 * u; group.add(f); const g = glowDisc(THREE, group, 0, 44.5 * u, 0.05, 0.42, 0.7);
    return { group, ...spot(THREE, group, "flame", [0.42, 1.0, 0.42], [0, 0.45, 0]), tick(t, idle) { f.scale.set(1, 1 + Math.sin(idle * 7) * 0.09, 1); g.material.uniforms.amt.value = 0.68 + Math.sin(idle * 5) * 0.06; } };
  };
  PROPS["light-candle"].vox = () => candleStickVox();

  // ───────── Lawrence: the street in Rome, and the ruler's hall ─────────
  SETS["lawrence-rome"] = function (THREE, scene, opts) {
    const base = SETS["old-rome"](THREE, scene, opts), L = [-0.25, 0.1];
    return { ...base,
      marks: { ...base.marks, lawrence: at(...L, 0.45), pope: look(-1.55, -0.25, 0.2, 0.9), basket: at(-0.95, 0.75, 0.2), p1: at(0.72, 0.4, -0.95), p2: at(1.25, -0.75, -0.55), p3: at(1.85, 0.5, -0.8), p4: at(2.5, -0.45, -0.7), p5: at(0.45, -1.1, -0.35) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.7, 5.6], look: [0.1, 1.15, -0.8] }, bread: { pos: [-0.6, 1.35, 3.4], look: [-0.45, 0.6, 0.1] }, ask: { pos: [0.1, 1.95, 6.0], look: [0.1, 0.35, -0.6] } } };
  };
  SETS["treasure-hall"] = function (THREE, scene, opts) {
    const base = SETS["throne-hall"](THREE, scene, { style: "roman", ...opts }), R = [1.5, -0.75], V = [0.15, -0.35], marks = { ruler: at(...R, -0.7), visitor: at(...V, 0.8), "visitor-in": at(-3.0, 1.2, 1.3), "show-poor": at(...V, -0.75), "guard-1": at(1.32, -3.65, -0.1, 0.54), "guard-2": at(-1.32, -3.65, 0.1, 0.54) };
    [[-0.75, 0.2], [-0.72, -1.2], [-1.45, -0.55], [-1.6, 0.55], [-2.3, -0.1], [-1.6, -1.75], [-2.45, -1.2], [-2.5, 0.85]].forEach(([x, z], i) => { marks[`r${i + 1}`] = at(x, z, 0.42 + (i % 3) * 0.14); });
    scene.traverse((o) => { if (o.isPointLight && o.color.getHexString() === "ff9a4a") o.color.set("#ffdcb4"); });   // the fire bowls stand close to the guards: a softer light on their faces
    return { ...base, marks: { ...base.marks, ...marks },
      shots: { ...base.shots, wide: { pos: [0.1, 1.9, 5.5], look: [0.0, 1.35, -1.8] }, talk: { pos: [0.8, 1.45, 3.5], look: [0.82, 0.9, -0.7] }, crowd: { pos: [-0.35, 1.8, 4.9], look: [-0.4, 0.95, -0.9] }, ask: { pos: [-0.2, 2.0, 5.6], look: [-0.2, 0.35, -0.7] } } };
  };

  // ───────── George: the camp, and the lake of the legend ─────────
  if (asProp) PROPS["roman-standard"] = asProp(standardVox, 0.034);
  SETS["george-camp"] = function (THREE, scene, opts) {
    const base = SETS["damascus-road"](THREE, scene, opts), g = [-0.35, 0.2];
    [[-3.15, -2.35, 0.55], [3.35, -2.5, -0.5]].forEach(([x, z, r]) => put(THREE, scene, tentVox(), 0.062, x, 0.002, z, r)); put(THREE, scene, standardVox(), 0.034, -1.5, 0, -2.35, 0.15);
    return { ...base, parts: {},
      marks: { ...base.marks, george: at(...g, 0.25), give: at(...g, 0.85), pony: at(1.5, -1.95, -0.75), s1: look(-1.35, -0.55, 0.2, 1.5), s2: look(-2.3, 0.1, 0, 1.2), n1: at(0.6, 0.5, -0.95), n2: at(1.15, -0.45, -0.6), n3: at(1.75, 0.55, -0.8), n4: at(2.3, -0.5, -0.65) },
      solids: [...(base.solids || []), [-3.15, -2.35, 2.7, 3.2, 1.7], [3.35, -2.5, 2.7, 3.2, 1.7], [-1.5, -2.35, 0.3, 0.3, 2.4]], solidNames: [...(base.solidNames || []), "a tent", "a tent", "the standard"],
      shots: { ...base.shots, wide: { pos: [0.0, 1.75, 5.7], look: [0.05, 1.15, -0.9] }, george: { pos: [0.25, 1.4, 3.6], look: [0.2, 0.75, -0.2] }, ask: { pos: [0.0, 2.0, 6.0], look: [0.05, 0.3, -0.7] } } };
  };
  // the city of the king: white walls and round towers with blue roofs on a green hill
  const cityVox = () => {
    const v = new Vox(), W = ["#efe6d4", "#e6dcc8", "#f5eee0"], B = ["#4a78b0", "#416ca2", "#5686be"], st = (x, y, z) => (y % 5 === 0 || (x + z + ((y / 5) | 0) * 3 + 600) % 8 === 0 ? "#d4c8b2" : pick(W, x >> 1, y >> 1, z >> 1));
    for (let x = -64; x <= 64; x++) for (let z = -22; z <= 16; z++) { const h = Math.round(18 * Math.sqrt(Math.max(0, 1 - (x / 64) ** 2 - (z / 24) ** 2))); for (let y = Math.max(0, h - 4); y < h; y++) v.set(x, y, z, pick(y === h - 1 ? ["#8cba62", "#84b25a", "#96c46c"] : ["#a89a80", "#9c8e74"], x >> 1, y, z >> 1)); }
    const wall = (x0, x1, z, y0, h) => { for (let x = x0; x <= x1; x++) { for (let y = y0; y <= y0 + h; y++) for (const q of [0, 1]) v.set(x, y, z + q, st(x, y, z)); if (mod(x, 4) < 2) for (let y = 1; y <= 2; y++) v.set(x, y0 + h + y, z + 1, st(x, y, z)); } };
    const tower = (cx, cz, r, y0, h, cap) => { for (let x = -r - 1; x <= r + 1; x++) for (let z = -r - 1; z <= r + 1; z++) { const d = Math.hypot(x, z); if (d <= r + 0.3 && d > r - 1.6) for (let y = 0; y <= h; y++) v.set(cx + x, y0 + y, cz + z, z > 0 && Math.abs(x) < 1.2 && mod(y, 12) > 6 && mod(y, 12) < 11 && y > 8 ? "#5a6a88" : st(cx + x, y, cz + z)); if (d <= r + 1.2) v.set(cx + x, y0 + h + 1, cz + z, "#dccfb4"); } for (let k = 0; k <= cap; k++) { const q = (r + 1.4) * (1 - k / cap); for (let x = -r - 2; x <= r + 2; x++) for (let z = -r - 2; z <= r + 2; z++) if (Math.hypot(x, z) <= q) v.set(cx + x, y0 + h + 2 + k, cz + z, pick(B, x + k, k >> 1, z)); } for (let k = 0; k < 6; k++) v.set(cx, y0 + h + 2 + cap + k, cz, "#d8b04a"); for (let a = 1; a < 6; a++) for (let b = 0; b < 3 - (a >> 1); b++) v.set(cx + a, y0 + h + 6 + cap - b, cz, "#d8404a"); };
    wall(-40, 40, 8, 10, 12); for (let x = -4; x <= 4; x++) for (let y = 9; y <= 18; y++) if (Math.hypot(x, Math.max(0, y - 14)) <= 4.4) for (const q of [8, 9]) v.set(x, y, q, x === 0 ? "#4a2c18" : "#7a4e2c");
    for (const [x, z, r, y, h, c] of [[-40, 8, 5, 6, 22, 12], [40, 8, 5, 6, 22, 12], [-10, 8, 4, 10, 20, 9], [10, 8, 4, 10, 20, 9], [0, -8, 7, 16, 38, 18], [-18, -6, 5, 15, 26, 13], [19, -7, 5, 15, 30, 13]]) tower(x, z, r, y, h, c);
    for (const [x, z, h, i] of [[-29, 0, 10, 0], [28, 0, 11, 1], [-9, 0, 13, 2], [9, 1, 12, 3]]) { for (let a = -4; a <= 4; a++) for (let b = -3; b <= 3; b++) for (let y = 0; y <= h; y++) v.set(x + a, 13 + y, z + b, b === 3 && Math.abs(a) === 2 && mod(y, 6) > 3 ? "#5a6a88" : pick([["#f2d8a8", "#ecd0a0"], ["#eab890", "#e4b086"]][i & 1], a, y >> 1)); for (let k = 0; k <= 5; k++) for (let a = -5; a <= 5; a++) for (let b = -4 + k; b <= 4 - k; b++) v.set(x + a, 14 + h + k, z + b, pick(["#c25a3c", "#b44e32"], a, k)); }
    return v;
  };
  SETS["dragon-lake"] = function (THREE, scene, opts) {
    const base = SETS["saints-shore"](THREE, scene, opts); let calm = 0, away = 0;
    for (const o of scene.children) if ((o.isMesh || o.type === "Group") && o.position.x > -0.2 && o.position.x < 5.2 && o.position.z < -3.0 && o.position.z > -6.4 && o.position.y < 1.2 && o.position.y > -0.3 && !(o.position.x === 0 && o.position.z === 0)) o.visible = false;   // no fishing boat, nets and baskets in the legend
    put(THREE, scene, cityVox(), 0.105, 3.4, -0.35, -21.5, -0.08, { cast: false });
    // the marsh by the lake: reeds with brown heads, flat green pads, a few bones of fish? no: only stones and mud
    const F = fineLayer(0.05); for (let i = 0; i < 110; i++) { const x = 0.6 + hash(i, 61) * 5.4, z = -4.75 - hash(i, 62) * 0.95, h = 0.45 + hash(i, 63) * 0.55, s = hash(i, 64) > 0.5 ? 0.05 : -0.05; F.box(x, -0.1, z, x + 0.05, h * 0.6, z + 0.05, pick(["#5c8a3c", "#6c9a48", "#4e7c34"], i)); F.box(x + s, h * 0.6, z, x + s + 0.05, h, z + 0.05, "#7aa652"); if (i % 3 === 0) F.box(x + s, h, z, x + s + 0.05, h + 0.15, z + 0.05, "#7a4c2a"); }
    for (const [x, z, r] of [[3.75, -3.7, 0.3], [0.55, -3.75, 0.24], [4.4, -3.0, 0.22]]) F.ball(x, r * 0.3, z, r, r * 0.75, r * 0.85, (a, b, c) => pick(["#a8a49a", "#9a968c", "#b6b2a8"], a >> 1, b >> 1, c >> 1), 0.12); scene.add(aside(F.mesh(THREE)));
    const D = [2.05, -2.35], beast = dragon(THREE); beast.group.position.set(D[0], 0, D[1]); beast.group.rotation.y = -0.72; scene.add(beast.group);
    return { ...base, ground: undefined, solids: [...(base.solids || []).filter((q) => q[0] < -1 || q[0] > 5), [D[0], D[1], 1.3, 1.5, 1.6]], solidNames: [...(base.solids || []).map((q, i) => [q, (base.solidNames || [])[i]]).filter(([q]) => q[0] < -1 || q[0] > 5).map(([, n]) => n), "the dragon"],
      marks: { ...base.marks, "george-in": at(-3.3, 0.6, 1.3), george: at(-0.62, -0.4, 0.75), pony: at(-1.55, -2.0, 0.85), princess: at(3.15, -0.45, -0.55), "princess-lead": at(2.75, -0.15, -0.6), dragon: at(...D, -0.72) },
      parts: { ...base.parts, "dragon.calm": { fade: 1.6, set(k) { calm = k; } }, "dragon.away": { fade: 0.8, set(k) { away = k; } } },
      shots: { ...base.shots, wide: { pos: [0.9, 1.9, 5.0], look: [0.85, 1.2, -1.9] }, dragon: { pos: [0.75, 1.6, 3.7], look: [0.85, 0.9, -1.5] }, ask: { pos: [0.9, 2.1, 5.3], look: [0.85, 0.35, -1.5] } },
      tick(t, idle) { base.tick?.(t, idle); beast.tick(idle, soft(calm)); beast.group.visible = away < 0.99; beast.group.scale.setScalar(Math.max(0.01, 1 - soft(away))); } };
  };
  SETS["martyrs-heaven"] = function (THREE, scene, opts) {
    const base = SETS["heaven-saints"](THREE, scene, opts), M = base.marks;
    return { ...base, marks: { ...M, martyr: { ...M.jesus, face: -0.35 }, jesus: { ...M.mary, face: 0.3 }, h1: M.f2, h2: M.m2, h3: M.f5, h4: M.m3, h5: M.k2, h6: M.k6, h7: M.f6, h8: M.f1,
      // with Our Lady there: she is always right beside Jesus, at his right hand (his note, Dec 28, 2026), and the saint is on his other side
      "mary-by": { ...M.mary, pos: [-1.24, M.mary.pos[1], M.mary.pos[2]], face: 0.12 }, "jesus-by": { ...M.jesus, pos: [0.02, M.jesus.pos[1], M.jesus.pos[2]], face: 0.02 }, "martyr-by": { ...M.mary, pos: [1.34, M.mary.pos[1], M.mary.pos[2]], face: -0.22 }, "angel-l": { ...M.m1, pos: [-2.62, M.m1.pos[1], M.m1.pos[2]] }, "angel-r": { ...M.m4, pos: [2.72, M.m4.pos[1], M.m4.pos[2]] }, "front-r": { ...M.f6, pos: [3.3, M.f6.pos[1], 0] } },
      shots: { ...base.shots, beside: { pos: [0.08, 1.95, 4.6], look: [0.05, 1.45, -1.1] }, wide: { pos: [0.1, 2.3, 6.6], look: [0.05, 1.35, -1.2] }, card: { pos: [0.1, 2.0, 5.4], look: [0.05, 1.3, -0.9] }, ask: { pos: [0.1, 2.4, 7.2], look: [0.05, 0.75, -1.2] } } };
  };

  // ───────── Lucy: the harbor of Syracuse, Agatha's tomb, a December morning ─────────
  SETS["lucy-harbor"] = function (THREE, scene, opts) {
    const base = SETS["paul-harbor"](THREE, scene, opts), g = [-0.3, 0.2];
    return { ...base,
      marks: { ...base.marks, lucy: at(0.45, 0.25, -0.2), mother: at(-0.8, 0.0, 0.4), give: at(...g, 0.8), by: at(-1.6, -0.1, 0.5), s1: look(2.35, -0.55, 0.3, 1.2), s2: look(-2.4, -0.45, 0, 1.2), n1: at(0.65, 0.5, -0.95), n2: at(1.25, -0.4, -0.6), n3: at(1.8, 0.55, -0.8), n4: at(2.45, -0.4, -0.65) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.72, 5.6], look: [0.05, 1.2, -1.0] }, lucy: { pos: [0.1, 1.4, 3.7], look: [0.05, 0.85, -0.2] }, ask: { pos: [0.1, 1.95, 6.0], look: [0.05, 0.35, -0.7] } } };
  };
  SETS["agatha-tomb"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8d8f4"); scene.fog = new THREE.Fog("#e2ecee", 24, 74);
    const A = fineLayer(0.05), P = fineLayer(0.1), far = fineLayer(0.4), C = fineLayer(0.05);
    // the sky, pale at the horizon
    { const g = new THREE.PlaneGeometry(110, 26, 1, 24), p = g.attributes.position, S = ["#f8eeda", "#dcecf0", "#a8d8f2", "#78bcea", "#58a6e0"].map((c) => new THREE.Color(c)), out = []; for (let i = 0; i < p.count; i++) { const k = (p.getY(i) / 26 + 0.5) * 4, a = Math.min(3, Math.floor(k)), q = S[a].clone().lerp(S[a + 1], k - a); out.push(q.r, q.g, q.b); } g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(out), 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); m.position.set(0, 9, -48); m.userData.ignoreBounds = true; scene.add(m); }
    // Mount Etna, wide and high, snow at the top and ridges of dark lava; green hills and orchards at its foot
    const E = [13, -40], tall = (x, z) => { const d = Math.hypot((x - E[0]) / 25, (z - E[1]) / 13); return d >= 1 ? -1 : 11.6 * Math.pow(1 - d, 1.35) + 0.5 * Math.sin(x * 0.9 + z) * (1 - d) + 0.35 * Math.sin(x * 2.3) * (1 - d); };
    for (let i = -66; i < 92; i++) for (let k = -100; k < -66; k++) { const x = (i + 0.5) * 0.4, z = (k + 0.5) * 0.4, h = Math.round(Math.min(10.3, tall(x, z)) / 0.4), f = Math.round(Math.min(10.3, tall(x, z + 0.4)) / 0.4); if (h < 0) continue; for (let y = Math.max(0, Math.min(f, h - 1)); y < h; y++) { const e = y * 0.4 + Math.sin(x * 1.3) * 0.7 + hash(i >> 1, k >> 1) * 0.7; far.set(i, y - 1, k, e > 7.4 ? pick(["#ffffff", "#f2f6fa", "#e8eef6"], i >> 1, y, k) : e > 4.4 ? pick(["#8c8698", "#827c90", "#9690a2"], i >> 1, y >> 1, k) : pick(["#8caa80", "#82a076", "#98b48a"], i >> 1, y >> 1, k)); } }
    for (const [x, z, w, h, c] of [[-20, -30, 13, 3.6, "#9cb884"], [-3, -28, 12, 2.4, "#a8c288"], [16, -28, 14, 2.9, "#9cba7e"]]) root.LessonCore.voxels.farHill(far, x, -0.6, z, w, h, 4, (a, y, b) => mix(c, 0.06)(a >> 1, y, b >> 1));
    const smoke = [0, 1, 2, 3].map((i) => { const L = fineLayer(0.4); for (const [a, b, r] of [[0, 0, 1], [1, 0.2, 0.8], [-0.8, 0.1, 0.7]]) L.ball(a, b, 0, r * 1.1, r * 0.7, r * 0.7, "#ffffff"); const m = L.mesh(THREE, { cast: false, recv: false, mat: { transparent: true, opacity: 0.8, fog: false, emissive: new THREE.Color("#8a8e98") } }); m.userData.ignoreBounds = true; scene.add(m); return m; });
    // small white houses of Catania among the hills
    for (let i = 0; i < 13; i++) { const x = -15 + i * 2.5 + hash(i, 5), z = -21 - hash(i, 6) * 3, w = 1.1 + hash(i, 7) * 0.7, h = 0.9 + hash(i, 8) * 0.7; P.box(x, -0.2, z, x + w, h, z + 0.9, mix(["#fbf6ea", "#f4e6cc", "#f6ddb8"][i % 3], 0.03)); for (let k = 0; k < 4; k++) P.box(x - 0.1, h + k * 0.1, z - 0.1 + k * 0.1, x + w + 0.1, h + 0.1 + k * 0.1, z + 1.1 - k * 0.15, (a, b, c) => pick(["#c0603c", "#b45634", "#cc6e48"], a, b, c)); P.box(x + 0.3, h - 0.5, z + 0.9, x + 0.5, h - 0.2, z + 0.95, "#5a6a78"); }
    // the ground: a meadow, and a court of pale stones before the tomb
    const court = (x, z) => Math.abs(x) < 2.75 + Math.sin(z * 2) * 0.06 && z > -2.6 || Math.abs(x) < 0.75, GR = ["#8cb862", "#84b05a", "#96c26c", "#7ea854"], SL = ["#e2d6be", "#d6cab0", "#eadfca", "#ccc0a6"];
    for (let i = -160; i < 160; i++) for (let k = -120; k < 90; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1; if (!court(x, z)) P.set(i, -1, k, pick(GR, i >> 1, k >> 1)); }
    for (let i = -56; i < 56; i++) for (let k = -240; k < 100; k++) { const x = (i + 0.5) * 0.05, z = (k + 0.5) * 0.05; if (!court((Math.floor(i / 2) + 0.5) * 0.1, (Math.floor(k / 2) + 0.5) * 0.1)) continue; const row = Math.floor(k / 11), u = i + (row & 1 ? 7 : 0); A.set(i, -1, k, mod(k, 11) === 0 || mod(u, 15) === 0 ? "#b4a78c" : mix(pick(SL, Math.floor(u / 15), row, 1), 0.02)(i >> 1, 0, k >> 1)); }
    P.box(-20, -0.35, -34, 24, -0.2, -11.9, (x, y, z) => pick(GR, x >> 2, z >> 2));
    // the shelter over the tomb: two steps, four fluted columns, beams with a carved band, a gable and tiles
    const Z0 = -3.05, HX = 1.75, HZ = 1.05, M = ["#f2ecdf", "#e9e2d2", "#f8f4ea", "#e2dac8"], st = (x, y, z) => (mod(y, 8) === 0 || mod(x + z + (Math.floor(y / 8) & 1) * 7, 14) === 0 ? "#d4cab6" : pick(M, x >> 2, y >> 2, z >> 2));
    C.box(-HX - 0.35, 0, Z0 - HZ - 0.3, HX + 0.35, 0.1, Z0 + HZ + 0.45, st); C.box(-HX - 0.15, 0.1, Z0 - HZ - 0.15, HX + 0.15, 0.2, Z0 + HZ + 0.25, st);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (HX - 0.12), z = Z0 + sz * (HZ - 0.1), X = C.r(x), Q = C.r(z); C.box(x - 0.2, 0.2, z - 0.2, x + 0.2, 0.3, z + 0.2, "#e2dac8"); for (let y = 6; y < 44; y++) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d < (y < 8 || y > 41 ? 3.9 : 3.1)) C.set(X + a, y, Q + b, y > 7 && y < 42 && d > 2.2 && (a + b) & 1 ? "#d8cfbd" : pick(M, a, y >> 2, b)); } C.box(x - 0.23, 2.2, z - 0.23, x + 0.23, 2.32, z + 0.23, "#ece4d4"); }
    C.box(-HX - 0.1, 2.32, Z0 - HZ - 0.05, HX + 0.1, 2.62, Z0 + HZ + 0.1, (x, y, z) => (y === C.r(2.6) - 1 || y === C.r(2.34) ? "#d8a838" : y === 49 && mod(x, 6) < 3 ? "#a84a44" : pick(M, x >> 2, y, z >> 2)));
    for (let k = 0; k < 16; k++) { const w = HX + 0.3 - k * 0.13; C.box(-w, 2.62 + k * 0.05, Z0 - HZ - 0.15, w, 2.67 + k * 0.05, Z0 + HZ + 0.2, (x, y, z) => (Math.abs(x + 0.5) * 0.05 > w - 0.18 ? pick(["#c0633a", "#b05530", "#cc7044"], x, z >> 2) : pick(M, x >> 2, y, z))); } for (let x = -3; x <= 3; x++) for (let y = -4; y <= 4; y++) if (x === 0 || y === 1) C.set(x, 59 + y, C.r(Z0 + HZ + 0.2), "#d8a838");
    // a back wall painted like the old rooms: a red band, a garden with birds
    C.box(-HX + 0.3, 0.2, Z0 - HZ + 0.05, HX - 0.3, 2.32, Z0 - HZ + 0.15, (x, y) => (y < 14 ? pick(["#a8483a", "#9e4034"], x >> 2, y >> 2) : y < 16 ? "#f0dcae" : y > 43 ? "#a8483a" : (Math.abs(mod(x, 18) - 9) < 1 && y < 32) ? "#6a5030" : Math.hypot(mod(x, 18) - 9, (y - 33) * 0.9) < 6 ? pick(["#6a9a58", "#5c8c4c", "#7aaa66", "#d8583a"], x, y >> 1) : pick(["#cfe6ee", "#c6e0ea"], x >> 2, y >> 2)));
    scene.add(aside(A.mesh(THREE, { cast: false })), P.mesh(THREE, { cast: false }), far.mesh(THREE, { cast: false, recv: false }), C.mesh(THREE)); put(THREE, scene, tombVox(), 0.0225, 0, 0.2, Z0);
    const lamps = []; for (const [x, y, z, r] of [[-0.55, 0.2 + 38 * 0.0225, Z0, 0.3], [0.55, 0.2 + 38 * 0.0225, Z0, -0.3]]) { const l = PROPS["oil-lamp"]?.(THREE, {}); if (l) { l.group.position.set(x, y, z); l.group.rotation.y = r; scene.add(l.group); lamps.push(l); } lamps.push({ g: glowDisc(THREE, scene, x, y + 0.14, z + 0.2, 0.42, 0.5) }); }
    // flowers people brought, a garland on the steps; trees, jars
    const B = fineLayer(0.03); for (let i = 0; i < 46; i++) { const x = -1.35 + hash(i, 31) * 2.7, z = Z0 + 0.62 + hash(i, 32) * 0.36, h = 0.06 + hash(i, 33) * 0.1, c = ["#e8574a", "#fbf6ee", "#f4b8c8", "#f0d060", "#c09ae0"][i % 5]; if (Math.abs(x) < 0.16) continue; B.box(x, 0.2, z, x + 0.03, 0.2 + h, z + 0.03, "#5a8a44"); B.ball(x, 0.2 + h + 0.03, z, 0.05, 0.04, 0.05, c); }
    for (let i = 0; i < 260; i++) { const x = -8 + hash(i, 41) * 16, z = -7 + hash(i, 42) * 9.5, h = 0.06 + hash(i, 43) * 0.12; if (Math.abs(x) < 2.95 || Math.hypot(Math.abs(x) - 3.9, z + 2.4) < 0.5) continue; B.box(x, 0, z, x + 0.03, h, z + 0.03, pick(["#5a9040", "#6a9e4a"], i)); if (i % 2) B.ball(x, h + 0.02, z, 0.045, 0.035, 0.045, ["#e8574a", "#f0d060", "#fbf6ee", "#b07ad0"][(i >> 1) % 4]); } scene.add(aside(B.mesh(THREE), 1.5));
    for (const [x, z, s, q] of [[-2.65, -4.6, 0.075, 1], [-3.35, -5.6, 0.078, 2], [-7.0, -6.8, 0.08, 3], [9.6, -6.0, 0.08, 4]]) put(THREE, scene, cypressVox(q, 44), s, x, 0, z, q);
    for (const [x, z, q] of [[-5.0, -4.2, 3], [6.6, -3.6, 7], [-8.6, -3.2, 5], [9.6, -2.6, 9]]) put(THREE, scene, oliveVox(q), 0.075, x, -0.04, z, q); for (const [x, z, s] of [[-2.35, -1.75, 0.02], [2.35, -1.8, 0.022]]) put(THREE, scene, jarVox(), s, x, 0, z, x);
    scene.add(new THREE.HemisphereLight("#f8f8f4", "#b8b088", 0.76)); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.2, 3.6); scene.add(fill); sun(THREE, scene, "#fff0cc", 0.56, [-3.2, 9, 5.0], [0, 0, -1.4], 7);
    return {
      marks: { lucy: at(0.58, -0.7, -0.5), mother: at(-0.62, -0.75, 0.5), "lucy-in": at(4.6, 1.3, -1.9), "mother-in": at(3.3, 1.35, -1.9), "lucy-pray": at(0.45, -0.95, 0.42), "mother-pray": at(-0.45, -0.95, 0.42), v1: at(-1.9, -0.95, 1.2), v2: at(2.15, -0.95, -1.15), v3: look(-2.2, 0.15, -0.2, -1.2) },
      solids: [[0, Z0, 2 * HX + 0.7, 2 * HZ + 0.75, 1.4], [-2.35, -1.75, 0.4, 0.4, 0.7], [2.35, -1.8, 0.4, 0.4, 0.7]], solidNames: ["the tomb", "a jar", "a jar"],
      shots: { wide: { pos: [0.2, 1.95, 5.6], look: [0.05, 1.5, -2.4] }, tomb: { pos: [0.35, 1.45, 2.7], look: [0.05, 0.85, -1.6] }, ask: { pos: [0.2, 2.05, 5.6], look: [0.05, 0.55, -1.8] } },
      tick(t, idle) { for (const l of lamps) if (l.g) l.g.material.uniforms.amt.value = 0.48 + Math.sin(idle * 6 + l.g.position.x) * 0.06; else l.tick?.(t, idle); smoke.forEach((m, i) => { const k = mod(idle * 0.03 + i / 4, 1); m.position.set(E[0] + 0.4 + k * 5.5, 10.2 + k * 2.6, E[1]); m.scale.setScalar(0.45 + k * 1.1); m.material.opacity = 0.8 * Math.sin(Math.PI * k); }); },
    };
  };
  SETS["lucia-morning"] = function (THREE, scene, opts) {
    const before = scene.children.length, base = SETS["living-room"](THREE, scene, opts), WZ = -2.6, wx = -0.95;
    // before dawn: the garden outside is dark blue and white with snow, the room is lit by candles and a lamp
    for (const o of scene.children.slice(before)) { if (o.isHemisphereLight) { o.intensity = 0.5; o.color.set("#ffe6c4"); o.groundColor.set("#8a6a54"); } else if (o.isPointLight) { o.intensity = 0.62; o.color.set("#ffcf90"); } else if (o.isDirectionalLight) { o.intensity = 0.24; o.color.set("#ffd6a0"); } }
    const out = fineLayer(0.1), S = ["#c8d6f0", "#bccce8", "#d4e0f6"]; out.box(-6.5, 0.4, -4.9, 5, 6.2, -4.8, (x, y) => (y > 14 ? pick(["#22305e", "#26356a", "#1f2c58"], x >> 3, y >> 2) : pick(["#7088b8", "#7a92c0"], x >> 1, y >> 1))); for (let x = -65; x < 50; x++) { const h = 11 + Math.round(Math.sin(x * 0.13) * 1.6 + Math.sin(x * 0.31) * 0.8); for (let y = 4; y < h; y++) out.set(x, y, -47, pick(S, x >> 1, y >> 1)); }
    for (let i = 0; i < 9; i++) out.set(-30 + Math.floor(hash(i, 1) * 40), 16 + Math.floor(hash(i, 2) * 12), -48, "#fff4d0");
    for (const [x, h] of [[-15, 13], [-4, 11]]) for (let y = 0; y < h; y++) { const tier = Math.floor(y / 4), up = y % 4, w = Math.max(0, Math.round(5.4 - tier * 1.5 - up * 0.9)); for (let a = -w; a <= w; a++) out.set(x + a, 9 + y, -46, Math.abs(a) === w || (up === 3 && w < 3) ? "#e6eefc" : pick(["#2f5a50", "#28504a", "#386858"], a, y)); }
    const m = out.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#1c2440") } }); m.position.z = 0.0; scene.add(m);
    const flakes = []; const fg = new THREE.BoxGeometry(0.035, 0.035, 0.035), fm = new THREE.MeshBasicMaterial({ color: "#ffffff" }); for (let i = 0; i < 34; i++) { const f = new THREE.Mesh(fg, fm); f.userData.ignoreBounds = true; scene.add(f); flakes.push(f); }
    for (const o of scene.children.slice(before)) if (o.isMesh && o.position.z < -5) o.visible = false;                 // the summer apple tree
    const glows = [glowDisc(THREE, scene, 0.98, 0.95, -1.4, 0.8, 0.25)];
    return { ...base, parts: {},
      marks: { ...base.marks, lucia: at(0.24, -0.34, 0.1), "lucia-in": at(2.95, 0.85, -1.2), c1: at(-0.85, -0.6, 0.35), c2: at(1.2, -0.85, -0.3), c3: at(-1.55, -0.35, 0.6), mom: at(2.15, -1.05, -0.5), dad: at(-1.85, -0.75, 0.5), candle: at(-0.35, 0.45, 0) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.75, 4.5], look: [0.0, 1.05, -1.4] }, lucia: { pos: [0.15, 1.5, 3.5], look: [0.12, 0.92, -0.7] }, candle: { pos: [0.0, 1.35, 3.5], look: [0.0, 0.62, 0.1] }, ask: { pos: [0.1, 1.95, 4.7], look: [0, 0.4, -0.9] } },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); flakes.forEach((f, i) => { const k = mod(idle * (0.05 + hash(i, 9) * 0.03) + hash(i, 7), 1); f.position.set(wx - 1.2 + hash(i, 8) * 2.4 + Math.sin(idle * 0.6 + i) * 0.06, 2.6 - k * 2.0, WZ - 0.8 - hash(i, 6) * 1.2); }); glows[0].material.uniforms.amt.value = 0.24 + Math.sin(idle * 4) * 0.02; } };
  };

  // ───────── Paraskevi: her parents' house, the road, the emperor's hall, her icon ─────────
  const askShot = (pos, look) => ({ pos, look });
  SETS["paraskevi-home"] = function (THREE, scene, opts) {
    const base = SETS["perpetua-house"](THREE, scene, { ...opts, table: [-2.15, -1.2] }), { putBack } = root.LessonCore.voxels, baby = new THREE.Group(), m = PROPS["swaddled-baby"].vox().mesh(THREE, 0.025); m.material = m.material.clone(); m.material.color.set("#cfc8bc");
    m.rotation.z = -0.2; m.position.set(-0.15, 0.17, 0.29); baby.add(m); baby.position.set(0, -9, 0); baby.userData.home = [0, -9, 0]; baby.userData.box = new THREE.Vector3(0.8, 0.3, 0.26); baby.userData.grip = [0, -0.06, 0.02]; scene.add(baby);
    return { ...base, marks: { ...base.marks, father: at(-0.6, 0.78, 0.35), mother: at(0.6, 0.8, -0.2) }, held: { ...base.held, baby },
      shots: { ...base.shots, wide: { pos: [0, 1.7, 5.5], look: [0, 0.98, -0.2] }, near: { pos: [0.1, 1.55, 4.75], look: [0.02, 0.72, 0.3] }, ask: askShot([0, 1.95, 5.9], [0, 0.3, -0.2]) },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); putBack({ baby }); } };
  };
  SETS["paraskevi-road"] = function (THREE, scene, opts) {
    const base = SETS["nicaea-lake"](THREE, scene, { ...opts, donkey: false }), P = [-0.35, 0.25];   // (the bishop's donkey stays at home)
    return { ...base, ground: undefined, marks: { ...base.marks, in: at(-4.9, 1.1, 1.45), para: at(...P, 0.35), give: at(...P, 0.85), n1: at(0.75, 0.5, -0.95), n2: at(1.35, -0.5, -0.6), n3: at(1.95, 0.5, -0.85), n4: at(2.65, -0.45, -0.7), l1: at(-1.4, -0.85, 0.6), l2: at(-2.5, -0.55, 0.85) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.85, 5.9], look: [0.1, 1.22, -1.0] }, near: { pos: [0.3, 1.5, 4.1], look: [0.35, 0.82, -0.2] }, ask: askShot([0.1, 2.0, 6.1], [0.1, 0.35, -0.8]) } };
  };
  SETS["paraskevi-hall"] = function (THREE, scene, opts) {
    const base = SETS["treasure-hall"](THREE, scene, opts), R = base.marks.ruler.pos;
    return { ...base, marks: { ...base.marks, visitor: at(-0.55, -0.2, 0.7), "guard-1": at(-2.0, -1.6, 0.3), "guard-2": at(2.3, -1.6, -0.35), near: at(R[0] - 1.12, R[2] + 0.3, 0.72) },
      shots: { ...base.shots, wide: { pos: [0.25, 1.85, 5.4], look: [0.2, 1.3, -1.6] }, talk: { pos: [0.55, 1.45, 3.7], look: [0.62, 0.88, -0.6] }, ask: askShot([0.3, 2.0, 5.6], [0.3, 0.35, -0.7]) } };
  };
  // a lamp that burns before an icon: a red glass with oil on a brass stand with three feet
  const iconLampVox = (part = "all") => {
    const v = new Vox(), b = (x, y, z) => pick(BRASS, x, y, z), ring = (y, r, c, r0 = -1) => { for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { const d = Math.hypot(x, z); if (d <= r && d > r0) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); } };
    if (part !== "flame") {
      for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.52; for (let i = 0; i <= 8; i++) for (const q of [0, 1]) v.set(Math.round(Math.cos(a) * (1 + i)), Math.max(0, 6 - i) + q, Math.round(Math.sin(a) * (1 + i)), b); }
      for (let y = 5; y <= 44; y++) ring(y, y % 13 === 6 ? 2.9 : y % 13 === 5 || y % 13 === 7 ? 2.2 : 1.3, b);
      [[45, 2.4], [46, 4.2], [47, 5.6]].forEach(([y, r]) => ring(y, r, b));
      [[48, 4.6], [49, 5.4], [50, 5.9], [51, 6.1], [52, 6.1], [53, 5.9]].forEach(([y, r]) => ring(y, r, (x, _, z) => (x < -2 && z > 2 ? "#f08a7a" : pick(["#c42a30", "#b42228", "#d0363a"], x, y, z)), y > 49 ? r - 1.6 : -1));
      ring(54, 6.3, b, 4.4); ring(52, 4.4, "#e8b84a");
    }
    if (part !== "body") for (const [y, r, c] of [[53, 1.2, "#ff9a2a"], [54, 1.6, "#ffb347"], [55, 1.6, "#ffc860"], [56, 1.1, "#ffe08a"], [57, 0.6, "#fff2b0"], [58, 0.6, "#fff2b0"]]) ring(y, r, c);
    return v;
  };
  PROPS["icon-lamp"] = function (THREE, { spec } = {}) {
    let lit = spec?.dark ? 0 : 1; const u = spec?.size ?? 0.0165, group = new THREE.Group(), fl = new Vox(); group.add(skin(THREE, iconLampVox("body"), u)); for (const [x, y, z, c] of iconLampVox("flame").m.values()) fl.set(x, y - 53, z, c);
    const f = skin(THREE, fl, u, { cast: false, recv: false }); f.material = new THREE.MeshBasicMaterial({ vertexColors: true }); f.position.y = 53 * u; group.add(f); const g = glowDisc(THREE, group, 0, 55 * u, 0.12, 0.44, 0.6);
    return { group, ...spot(THREE, group, "flame", [0.44, 1.15, 0.44], [0, 0.6, 0]), parts: { burn: { fade: 0.7, set(k) { lit = spec?.dark ? k : 1; } } }, tick(t, idle) { f.visible = lit > 0.01; f.scale.set(lit, lit * (1 + Math.sin(idle * 7) * 0.1), lit); g.visible = lit > 0.01; g.material.uniforms.amt.value = lit * (0.58 + Math.sin(idle * 5) * 0.06); } };   // `dark: true`: not lit until its part `burn` (his note, Dec 24)
  };
  PROPS["icon-lamp"].vox = () => iconLampVox();
  SETS["icon-corner"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), warm = new THREE.PointLight("#ffe6c4", 0.22, 7, 1.1); warm.position.set(0.2, 2.2, 1.6); scene.add(warm);
    return { ...base, marks: { ...base.marks, lamp: at(0.72, -0.95, 0), k1: at(-1.0, -0.5, 0.5), k2: at(1.5, -0.45, -0.5), mom: at(-1.85, -0.95, 0.5), dad: at(2.45, -0.95, -0.5), gran: at(-2.85, -0.45, 0.65) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.85, 4.3], look: [0.05, 1.2, -1.6] }, icon: { pos: [0.12, 1.3, 0.2], look: [0.05, 0.88, -1.3] }, lamp: { pos: [0.55, 1.4, 2.2], look: [0.45, 0.72, -1.0] }, ask: askShot([0.1, 2.0, 4.6], [0.05, 0.35, -1.1]) } };
  };

  // ───────── Cecilia: golden notes, the wedding, the crowns of flowers, the choir ─────────
  const NOTE = (two) => { const v = new Vox(), G = "#f2c84a", H = "#ffe28a", head = (cx) => { for (let x = -2; x <= 2; x++) for (let y = -1; y <= 2; y++) if (!((x === -2 || x === 2) && (y === -1 || y === 2))) for (const z of [0, 1]) v.set(cx + x, y, z, y > 0 && x < 1 ? H : G); }; head(0); for (let y = 2; y <= 12; y++) for (const z of [0, 1]) v.set(2, y, z, G); if (two) { head(8); for (let y = 2; y <= 12; y++) for (const z of [0, 1]) v.set(10, y, z, G); for (let x = 2; x <= 10; x++) for (const y of [11, 12]) for (const z of [0, 1]) v.set(x, y, z, H); } else for (const [x, y] of [[3, 11], [4, 10], [5, 9], [5, 8], [3, 12], [4, 11]]) for (const z of [0, 1]) v.set(x, y, z, H); return v; };
  PROPS["gold-note"] = asProp ? asProp(() => NOTE(true), 0.02) : () => {}; PROPS["gold-note"].vox = () => NOTE(true);
  /** Notes that rise from a point and fade away. tick(idle, k): k 0 to 1 is how much song there is. */
  const notes = (THREE, scene, [x, y, z], n = 7, wide = 0.55, high = 1.15, u = 0.0145) => {
    const list = Array.from({ length: n }, (_, i) => { const m = skin(THREE, NOTE(i % 3 === 0), u, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }); m.userData.ignoreBounds = true; m.visible = false; scene.add(m); return m; });
    return (idle, k) => list.forEach((m, i) => { const q = mod(idle * 0.17 + i / n, 1), s = i % 2 ? 1 : -1; m.visible = k > 0.02; m.material.opacity = k * Math.min(1, q * 5) * Math.min(1, (1 - q) * 3.2); m.position.set(x + s * (0.16 + wide * q * (0.45 + hash(i, 3) * 0.55)) + Math.sin(idle * 1.3 + i * 2) * 0.05, y + q * high, z + 0.12 + hash(i, 5) * 0.12); m.rotation.z = Math.sin(idle * 1.1 + i) * 0.16; });
  };
  SETS["cecilia-wedding"] = function (THREE, scene, opts) {
    const base = SETS["cana-wedding"](THREE, scene, { ...opts, jars: false }), C = [-0.05, 0.02]; let k = 0;
    const g = glowDisc(THREE, scene, C[0], 0.62, C[1] + 0.42, 0.42, 0), fly = notes(THREE, scene, [C[0], 1.0, C[1] + 0.3], 8, 0.75, 1.0);
    const { heldVox, putBack } = root.LessonCore.voxels, held = { tambourine: heldVox(THREE, scene, PROPS.tambourine.vox(), 0.0165), "hand-drum": heldVox(THREE, scene, PROPS["hand-drum"].vox(), 0.0185) }; held.tambourine.userData.grip = [0, 0.02, 0.05]; held["hand-drum"].userData.grip = [0, -0.1, 0.05];
    return { ...base, held: { ...base.held, ...held }, parts: { "song.heart": { fade: 1.6, set(v) { k = soft(v); } } },
      marks: { ...base.marks, cecilia: at(...C, 0), groom: at(-1.35, -0.4, 0.4), "band-1": at(2.1, -0.25, -0.55), "band-2": at(3.35, 0.1, -0.7), g1: at(-2.75, -0.55, 0.65), g2: at(-3.75, 0.0, 0.75), g3: at(1.25, -1.6, -0.35), g4: at(2.75, -1.08, -0.6), g5: at(-2.35, 0.55, 0.85) },
      shots: { ...base.shots, wide: { pos: [0.1, 2.0, 6.0], look: [0.05, 1.15, -1.1] }, song: { pos: [0.1, 1.55, 3.9], look: [0.05, 1.0, -0.2] }, ask: askShot([0.1, 2.15, 6.2], [0.05, 0.4, -0.9]) },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); putBack(held); fly(idle, k); held.tambourine.children[0].rotation.z = Math.sin(idle * 9) * 0.14; g.material.uniforms.amt.value = k * (0.6 + Math.sin(idle * 2.6) * 0.14); } };
  };
  // a crown of red roses and white lilies on a ring of green leaves
  const flowerCrownVox = () => { const v = new Vox(), R = 13; for (let i = 0; i < 80; i++) { const a = i / 80 * 6.2832; for (const [r, y] of [[R, 0], [R - 1, 0], [R, 1], [R + 1, hash(i, 2) > 0.5 ? 1 : 0]]) v.set(Math.round(Math.cos(a) * r), y, Math.round(Math.sin(a) * r), pick(["#4f8a3c", "#5f9c48", "#437a34"], i, r, y)); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, x = Math.round(Math.cos(a) * R), z = Math.round(Math.sin(a) * R); if (i % 2) { for (const [p, y, q] of [[0, 2, 0], [1, 2, 0], [-1, 2, 0], [0, 2, 1], [0, 2, -1], [1, 1, 1], [-1, 1, -1], [1, 1, -1], [-1, 1, 1]]) v.set(x + p, y, z + q, pick(["#d8323a", "#c4262e", "#e2464a"], p, y, q)); v.set(x, 3, z, "#e86a6a"); } else { for (const [p, y, q] of [[0, 1, 0], [1, 2, 0], [-1, 2, 0], [0, 2, 1], [0, 2, -1], [2, 3, 0], [-2, 3, 0], [0, 3, 2], [0, 3, -2]]) v.set(x + p, y, z + q, "#fdfbf4"); v.set(x, 2, z, "#f4d25a"); v.set(x, 3, z, "#f0b83a"); } } return v; };
  PROPS["flower-crown"] = asProp ? asProp(flowerCrownVox, 0.0205) : () => {}; PROPS["flower-crown"].vox = flowerCrownVox;
  SETS["cecilia-house"] = function (THREE, scene, opts) {
    const base = SETS["roman-house"](THREE, scene, opts), A = [[-0.72, 0.15], [0.78, 0.15]]; let k = 0;
    const crowns = A.map(([x, z]) => { const g = new THREE.Group(); g.add(skin(THREE, flowerCrownVox(), 0.0205)); g.position.set(x, 3, z); g.userData.ignoreBounds = true; g.visible = false; scene.add(g); return g; }), glow = A.map(([x, z]) => glowDisc(THREE, scene, x, 1.5, z - 0.3, 0.75, 0));
    scene.fog = null;   // (its garden is lit by day, not by the classroom's dark fog)
    return { ...base, parts: { ...base.parts, "crowns.come": { fade: 3.2, set(v) { k = soft(v); } } },
      marks: { ...base.marks, cecilia: at(...A[0], 0.35), valerian: at(...A[1], -0.35), "valerian-in": at(3.9, 0.6, -1.4), angel: at(0.03, -1.3, 0) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.75, 5.1], look: [0.05, 1.12, -0.9] }, crowns: { pos: [0.05, 1.6, 4.0], look: [0.03, 1.02, -0.3] }, ask: askShot([0.1, 1.95, 5.3], [0.05, 0.32, -0.6]) },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); crowns.forEach((g, i) => { g.visible = k > 0.01; g.position.y = 1.34 + (1 - k) * 1.4 + Math.sin(idle * 1.3 + i) * 0.018; g.rotation.set(0.12, idle * 0.25 + i, 0); g.scale.setScalar(0.25 + 0.75 * k); glow[i].position.y = g.position.y; glow[i].material.uniforms.amt.value = 0.42 * Math.sin(Math.PI * Math.min(1, k * 0.86)) + 0.2 * k; }); } };
  };
  SETS["cecilia-font"] = function (THREE, scene, opts) {   // only one person is baptized here, so the water pours in one place
    const base = SETS["carthage-font"](THREE, scene, opts), second = scene.children.find((o) => o.isInstancedMesh && o.userData.at?.[0] > 0);
    return { ...base, marks: { ...base.marks, b1: at(-1.4, -1.3, 0.5, 0.2) }, tick(t, idle, ...r) { base.tick?.(t, idle, ...r); if (second) second.visible = false; }, shots: { ...base.shots, near: { pos: [-0.45, 2.0, 4.4], look: [-0.45, 0.62, -0.9] }, ask: askShot([0, 2.5, 6.3], [0, 0.1, -0.8]) } };
  };
  PROPS["choir-organ"] = (THREE) => { const group = new THREE.Group(), o = PROPS["portative-organ"](THREE).group; o.rotation.y = Math.PI; group.add(o); return { group, ...spot(THREE, group, "organ", [0.75, 0.85, 0.5], [0, 0.42, 0]) }; };
  SETS["choir-church"] = function (THREE, scene, opts) {
    const base = SETS["communion-west"](THREE, scene, opts), O = [-1.55, 0.35]; let k = 0; const fly = notes(THREE, scene, [O[0], 0.85, O[1]], 8, 0.7, 1.15, 0.016), warm = new THREE.PointLight("#ffe8c8", 0.12, 7, 1.1); warm.position.set(0.2, 2.3, 3.0); scene.add(warm);
    return { ...base, parts: { ...base.parts, "choir.notes": { fade: 1.2, set(v) { k = soft(v); } } },
      marks: { ...base.marks, organ: at(...O, 0.18), organist: at(O[0] - 0.11, O[1] - 0.7, 0.18), c1: at(-0.15, 0.1, -0.1), c2: at(0.75, 0.1, -0.15), c3: at(1.65, 0.05, -0.25), c4: at(0.3, -0.85, -0.05), c5: at(1.42, -0.95, -0.15), c6: at(2.45, -0.5, -0.35) },
      shots: { ...base.shots, wide: { pos: [0.1, 1.85, 5.0], look: [0.05, 1.15, -1.2] }, organ: { pos: [-0.6, 1.5, 3.8], look: [-0.7, 0.85, 0.0] }, ask: askShot([0.1, 1.95, 4.75], [0.05, 0.35, -0.7]) },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); fly(idle, k); } };
  };

  // ───────── Ignatius: with old John, in Antioch, at the harbor, the letters, Rome ─────────
  SETS["ignatius-ephesus"] = function (THREE, scene, opts) { const base = SETS["john-ephesus"](THREE, scene, opts); scene.fog = null; return { ...base, marks: { ...base.marks, john: at(-0.75, 0.2, 0.7), young: at(0.7, 0.5, -0.7), f1: at(2.0, -0.2, -0.7), f2: at(-2.05, 0.1, 0.8) }, shots: { ...base.shots, wide: { pos: [0.1, 1.9, 5.4], look: [0.05, 1.05, -0.8] } } }; };
  SETS["antioch-supper"] = function (THREE, scene, opts) { const base = SETS["house-supper"](THREE, scene, opts); return { ...base, shots: { ...base.shots, near: { pos: [0.4, 1.95, 4.3], look: [0.35, 0.95, -1.1] }, ask: askShot([-0.42, 2.45, 6.1], [-0.42, 0.5, -0.8]) } }; };
  SETS["ignatius-harbor"] = function (THREE, scene, opts) {
    const base = SETS["paul-harbor"](THREE, scene, opts);
    return { ...base, marks: { ...base.marks, ignatius: at(0.05, 0.3, 0), "ignatius-in": at(5.3, 0.25, -1.4), s1: at(-1.32, -0.6, 0.15), "s1-in": at(4.0, -0.6, -1.4), s2: at(1.3, -0.45, -0.15), "s2-in": at(6.6, -0.45, -1.4), f1: at(-2.25, 0.3, 0.95), f2: at(-3.1, -0.35, 0.95), f3: at(-2.45, -1.4, 0.7) },
      shots: { ...base.shots, wide: { pos: [-0.35, 1.75, 5.7], look: [-0.4, 1.22, -1.0] }, ask: askShot([-0.35, 1.95, 6.0], [-0.4, 0.35, -0.7]) } };
  };
  PROPS["letter-spot"] = (THREE) => { const group = new THREE.Group(); return { group, ...spot(THREE, group, "letter", [1.0, 0.3, 0.6], [0, 0.05, 0]) }; };
  SETS["ignatius-letter"] = function (THREE, scene, opts) {
    const base = SETS["paul-letter"](THREE, scene, opts), [TX, TZ, , , TH] = base.solids[0];
    return { ...base, marks: { ...base.marks, writer: base.marks.paul, letter: at(TX, TZ, 0, TH) }, shots: { ...base.shots, wide: { pos: [0.12, 1.7, 4.2], look: [0.02, 0.98, -0.4] }, card: { pos: [0.12, 1.75, 4.5], look: [0.02, 1.18, -0.4] }, ask: askShot([0.12, 1.95, 4.6], [0.02, 0.3, -0.3]) } };
  };
  // a sheaf of ripe wheat, tied with a cord
  const wheatVox = () => { const v = new Vox(), S = ["#d8a840", "#cc9a34", "#e2b650"], K = ["#eac468", "#dcae48", "#f2d284"]; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34) * 3.4, dx = Math.cos(a) * r, dz = Math.sin(a) * r, h = 22 + Math.floor(hash(i, 4) * 6); for (let y = 0; y <= h + 6; y++) { const t = (y - 10) / 16, w = 0.75 + t * t * (y > 10 ? 1.25 : 0.7), x = Math.round(dx * w), z = Math.round(dz * w); if (y <= h) v.set(x, y, z, pick(S, i, y >> 2)); else { v.set(x, y, z, pick(K, i, y)); if (y < h + 6) { v.set(x + (y & 1 ? 1 : -1), y, z, pick(K, i, y, 2)); } } } } for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= 3.6) for (const y of [9, 10, 11]) v.set(x, y, z, y === 10 ? "#a8432f" : "#8a5a2e"); return v; };
  PROPS["wheat-sheaf"] = asProp ? asProp(wheatVox, 0.02) : () => {}; PROPS["wheat-sheaf"].vox = wheatVox;
  SETS["ignatius-rome"] = function (THREE, scene, opts) {
    const base = SETS["old-rome"](THREE, scene, opts), { heldVox, putBack } = root.LessonCore.voxels, held = { wheat: heldVox(THREE, scene, wheatVox(), 0.0145) }; held.wheat.userData.grip = [0, -0.2, 0.04];
    return { ...base, held: { ...base.held, ...held },
      marks: { ...base.marks, ignatius: at(0.0, 0.3, 0), "s1": at(-2.75, -0.95, 0.35), "s2": at(2.75, -0.95, -0.35), r1: at(-1.15, -0.2, 0.7), r2: at(1.15, -0.2, -0.7), r3: at(-2.05, 0.35, 0.95), r4: at(2.05, 0.35, -0.95), r5: at(0.75, -1.25, -0.3) },
      shots: { ...base.shots, wide: { pos: [0, 1.75, 5.8], look: [0, 1.22, -1.0] }, card: { pos: [0, 1.8, 5.4], look: [0, 1.4, -0.8] }, ask: askShot([0, 1.95, 6.0], [0, 0.35, -0.7]) },
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); putBack(held); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
