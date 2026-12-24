// Weapons and gear for soldiers of many times (his ask, Dec 23, 2026), for saints and Church history. Props only: the soldiers are
// figures (SOLDIERS in tools/char-variation.py). Blocks in the METALS colors of core.js shine.
//   To carry:   `gear: [roman-spear, roman-shield]` on a cast entry whose figure is an `-armed-idle` one: the weapon stands in his right
//               hand, the shield hangs before his left arm, and both walk and bob along with him.
//   To lay down, lean or hand over: any of them is an ordinary prop too (`props: { sword: { kit: longsword, mark: table } }`, `holds:`).
//   PROPS, weapons: roman-sword, long-roman-sword, roman-javelin, roman-spear, vine-staff, chi-rho-standard, war-spear, battle-axe, longsword,
//     knight-lance, longbow, crusader-banner, joan-banner, curved-sword, spanish-sword, katana, naginata, hussar-lance, swiss-halberd
//   PROPS, shields: roman-shield, oval-shield, chi-rho-shield, round-shield, kite-shield, cross-shield, red-long-shield, knight-shield, small-steel-shield
//   SETS["parade-ground"]: open dry ground (damascus-road without its light). Marks: r1…r4 (a rank), f1…f4 (closer), g1…g9 (a row of things), rack.
//               Shots: wide, near, left, right, low.
//   PROPS, standing by themselves: arrow-quiver, war-dagger, weapon-rack, roman-helmet, knight-helmet
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const S1 = "#c3cbd6", S2 = "#a8b2bf", S3 = "#8a94a2", MAIL = "#6f7885", BZ = "#cf9752", BZ2 = "#ad7b3b", G1 = "#e9ba42", G2 = "#c8992d";
  const WOOD = ["#8a5f38", "#7f5631", "#956a41"], DARK = ["#5e4028", "#553923", "#674830"], LEATHER = ["#6b4226", "#613b21"], WHITE = ["#f4efe2", "#ece6d6"], U = 0.03;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const of = (list) => (x, y, z) => list[Math.floor(hash(x, y, z) * list.length)];
  const wood = of(WOOD), dark = of(DARK), leather = of(LEATHER), white = of(WHITE);
  /** gear: { hand, grip }: grip in blocks up from the bottom, where the hand holds it. A shield's half width and depth keep it off his cheek. */
  const add = (name, build, gear) => {
    const vox = () => { const v = new Vox(); build(v); return v; };
    const P = (THREE, { spec } = {}) => { const group = new THREE.Group(), own = spec?.cells; let v = vox(); if (own?.length) { v = new Vox(); own.forEach(([x, y, z, c]) => v.set(x, y, z, c)); } group.add(v.mesh(THREE, spec?.size ?? U)); return { group }; };
    P.vox = vox; if (gear) P.gear = { hand: gear.hand || "weapon", grip: (gear.grip ?? 0) * U, half: (gear.half ?? 0) * U, depth: (gear.depth ?? 0) * U }; PROPS[name] = P;
  };
  // the parts weapons are made of
  const pole = (v, y0, y1, c = wood) => v.box(-1, y0, -1, 0, y1, 0, c);
  /** A blade from y0 up: half as wide as `w`, its middle a shade darker, narrowing to a point over `tip` rows. bend(y): sideways, for a curve. */
  const blade = (v, y0, len, w, tip, bend = () => 0) => { for (let i = 0; i < len; i++) { const left = len - 1 - i, h = Math.min(w, Math.floor(left * w / tip)), b = Math.round(bend(i)); for (let x = -h; x <= h; x++) v.set(x + b, y0 + i, 0, Math.abs(x) === h && h ? S1 : S2); } };
  const hilt = (v, { grip = 5, guard = 3, metal = S3, wrap = leather, knob = metal } = {}) => { v.box(-1, 0, -1, 1, 1, 1, knob); v.box(0, 2, 0, 0, 1 + grip, 0, wrap); v.box(0, 2, -1, 0, 1 + grip, -1, wrap); v.box(-guard, 2 + grip, -1, guard, 2 + grip, 0, metal); return 3 + grip; };
  /** A leaf-shaped spear point on a pole ending at y. */
  const point = (v, y, len = 9, w = 2) => { v.box(-1, y, -1, 0, y + 1, 0, S3); for (let i = 0; i < len; i++) { const h = Math.round(Math.sin(Math.min(1, (i + 1.5) / (len * 0.42)) * Math.PI / 2) * w * Math.min(1, (len - i) / (len * 0.5))); for (let x = -h - 1; x <= h; x++) v.set(x, y + 2 + i, -1, x === -1 || x === 0 ? S2 : S1), v.set(x, y + 2 + i, 0, x === -1 || x === 0 ? S2 : S1); } };
  /** A flag hanging from the pole to its left side (away from the face), waving; paint(i, j) colors column i, row j from the top. */
  const flag = (v, y1, w, h, paint) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const c = paint(i, j); if (c) v.set(-2 - i, y1 - j - Math.round(i * 0.08), Math.round(Math.sin(i * 0.55) * 1.1), typeof c === "function" ? c(i, j, 0) : c); } };

  // ───────── weapons ─────────
  add("roman-sword", (v) => { const y = hilt(v, { grip: 5, guard: 3, metal: dark, wrap: white, knob: dark }); blade(v, y, 19, 2, 5); }, { grip: 4 });
  add("long-roman-sword", (v) => { const y = hilt(v, { grip: 5, guard: 3, metal: BZ2, wrap: white, knob: BZ2 }); blade(v, y, 27, 1, 4); }, { grip: 4 });
  add("roman-javelin", (v) => { pole(v, 0, 32); v.box(-2, 30, -2, 1, 33, 1, dark); v.box(-1, 34, -1, -1, 47, -1, S3); point(v, 47, 4, 1); }, { grip: 20 });
  add("roman-spear", (v) => { v.box(-1, 0, -1, 0, 1, 0, S3); pole(v, 2, 45); point(v, 46, 9, 2); }, { grip: 20 });
  add("vine-staff", (v) => { for (let y = 0; y < 27; y++) { const b = Math.round(Math.sin(y * 0.42)); v.box(-1 + b, y, -1, b, y, 0, dark); if (y % 8 === 5) v.set(b + 1, y, 0, dark); } v.box(-2, 25, -2, 1, 27, 1, dark); }, { grip: 12 });
  // Constantine's standard: a gilt pole, a purple banner on a crossbar, and on top a wreath with the first two letters of "Christ" in Greek
  add("chi-rho-standard", (v) => {
    pole(v, 0, 63, (x, y, z) => ((y >> 2) % 4 ? G1 : G2)); v.box(-10, 61, 0, 9, 62, 1, G2);
    for (let x = -9; x <= 8; x++) for (let y = 44; y <= 60; y++) { const edge = x === -9 || x === 8 || y <= 45; v.set(x, y, 1, edge ? (y === 44 ? (x % 2 ? G1 : null) || G2 : G1) : (x + y) % 9 === 0 && y % 3 === 0 ? G2 : of(["#6a2a7a", "#622570", "#733184"])(x, y, 1)); }
    for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) { const r = Math.hypot(x, y); if (r > 5.6 && r < 7.4) v.set(x, 71 + y, 0, (x * 3 + y) % 4 ? G1 : G2); if (Math.abs(Math.abs(x) - Math.abs(y)) < 1 && Math.abs(x) <= 3) v.set(x, 71 + y, 0, G1); }
    for (let y = -5; y <= 5; y++) v.set(0, 71 + y, 0, G1); for (const [x, y] of [[1, 5], [2, 5], [3, 4], [3, 3], [2, 2], [1, 2]]) v.set(x, 71 + y, 1, G1);
  }, { grip: 17 });
  add("war-spear", (v) => { pole(v, 0, 45, dark); v.box(-2, 43, -1, 1, 43, 0, S3); point(v, 46, 11, 2); }, { grip: 20 });
  add("battle-axe", (v) => { pole(v, 0, 33, wood); v.box(-1, 34, -1, 0, 35, 0, S3); for (let i = 0; i < 8; i++) { const h = 2 + Math.floor(i * 0.62); for (let y = -h; y <= h - 1; y++) for (const z of i < 5 ? [-1, 0] : [0]) v.set(-2 - i, 30 + y, z, i >= 6 ? S1 : i >= 4 ? S2 : S3); } v.box(1, 28, -1, 2, 31, 0, S3); }, { grip: 13 });
  add("longsword", (v) => { const y = hilt(v, { grip: 7, guard: 5, metal: S3 }); blade(v, y, 31, 1, 5); }, { grip: 5 });
  add("knight-lance", (v) => {
    pole(v, 0, 60, (x, y) => ((y >> 2) % 2 ? "#c0242e" : "#f1ede2")); for (let i = 0; i < 4; i++) v.box(-1 - (3 - i), 15 + i, -1 - (3 - i), 3 - i, 15 + i, 3 - i, S2); point(v, 61, 6, 1);
    flag(v, 59, 13, 9, (i, j) => (i > 8 && Math.abs(j - 4) < i - 8 ? null : Math.abs(j - 4) < 1 || i === 4 ? "#c0242e" : "#f1ede2"));
  }, { grip: 12 });
  add("longbow", (v) => { for (let y = -24; y <= 24; y++) { const b = Math.round(7 * (1 - (y / 24) ** 2)); v.box(-b - 1, y + 24, 0, -b, y + 24, 1, Math.abs(y) < 4 ? leather : wood); v.set(1, y + 24, 0, "#efe6cf"); } }, { grip: 24 });
  add("crusader-banner", (v) => { pole(v, 0, 58, wood); v.box(-2, 59, -2, 1, 61, 1, G1); flag(v, 57, 22, 17, (i, j) => (Math.abs(j - 8) < 2 || Math.abs(i - 9) < 2 ? "#c0242e" : white)); }, { grip: 20 });
  // Joan's white banner with golden lilies and, in the middle, the names of Jesus and Mary: at this size only a bar of gold
  add("joan-banner", (v) => {
    pole(v, 0, 58, wood); point(v, 59, 5, 1); const lily = (i, j, a, b) => { const x = Math.abs(i - a), y = j - b; return (x === 0 && y >= -2 && y <= 2) || (x === 1 && y === 0) || (x === 2 && (y === -1)) || (x === 1 && y === 2); };
    flag(v, 57, 27, 17, (i, j) => { const cut = i > 19 && Math.abs(j - 8) < (i - 19) * 0.9; if (cut) return null; if (j === 0 || j === 16) return "#2f5590"; return [[4, 5], [4, 12], [11, 4], [11, 13], [18, 5], [18, 12]].some(([a, b]) => lily(i, j, a, b)) ? G1 : j === 8 && i > 2 && i < 17 && i % 3 ? G2 : white; });
  }, { grip: 20 });
  add("curved-sword", (v) => { const y = hilt(v, { grip: 5, guard: 3, metal: G1, wrap: dark, knob: G1 }); blade(v, y, 27, 1, 5, (i) => -((i / 26) ** 2) * 6); }, { grip: 4 });
  add("spanish-sword", (v) => { const y = hilt(v, { grip: 5, guard: 4, metal: S3, wrap: dark }); for (let i = 0; i < 6; i++) v.set(2 + (i > 0 && i < 5 ? 1 : 0), 2 + i, 0, S2); v.set(-3, y, 0, S2); v.set(3, y, 0, S2); blade(v, y, 32, 1, 9); }, { grip: 4 });
  add("katana", (v) => { v.box(-1, 0, -1, 1, 0, 1, G2); for (let y = 1; y <= 8; y++) v.box(0, y, -1, 0, y, 0, y % 2 ? "#23262e" : "#efe9dc"); v.box(-2, 9, -2, 2, 9, 1, G2); blade(v, 10, 28, 1, 4, (i) => -((i / 27) ** 2) * 3); }, { grip: 5 });
  add("naginata", (v) => { pole(v, 0, 40, (x, y) => (y > 34 ? "#23262e" : dark(x, y, 0))); v.box(-2, 41, -2, 1, 41, 1, G2); blade(v, 42, 17, 1, 4, (i) => -((i / 16) ** 2) * 4); }, { grip: 20 });
  add("hussar-lance", (v) => {
    pole(v, 0, 68, (x, y) => ((y >> 3) % 2 ? "#c0242e" : "#d8a83a")); for (const y of [13, 21]) v.box(-2, y, -2, 1, y, 1, G1); for (let x = -3; x <= 2; x++) for (let y = 22; y <= 25; y++) for (let z = -3; z <= 2; z++) if (Math.hypot(x + 0.5, z + 0.5) < 3.2) v.set(x, y, z, G2);
    point(v, 69, 6, 1); flag(v, 67, 26, 12, (i, j) => (i > 12 && Math.abs(j - 5.5) < (i - 12) * 0.42 ? null : j < 6 ? "#f4efe2" : "#c0242e"));
  }, { grip: 17 });
  add("swiss-halberd", (v) => { pole(v, 0, 50, dark); point(v, 51, 10, 1); for (let i = 0; i < 8; i++) for (let y = -4 + Math.floor(i / 3); y <= 4 - (i < 3 ? 1 : 0); y++) v.set(-2 - i, 46 + y, 0, i >= 6 ? S1 : S2); for (let i = 0; i < 4; i++) for (let y = -2 + Math.ceil(i / 2); y <= 2 - Math.ceil(i / 2) + 1; y++) v.set(1 + i, 46 + y - Math.floor(i / 2), 0, S2); v.box(-1, 38, -1, 0, 41, 0, S3); for (let y = 36; y < 40; y++) for (const [x, z] of [[-2, -1], [1, 0], [-1, 1], [0, -2]]) v.set(x, y, z, y % 2 ? "#c0242e" : "#e8b030"); }, { grip: 20 });

  // ───────── shields: the middle at 0; the front toward +z, a little rounded ─────────
  /** inside(x, y) → how far from the rim (0 or less: outside); paint(x, y, d) its face; curve: how round it is. */
  const shield = (name, w, h, inside, paint, { rim = S3, curve = 40, boss = 0 } = {}) => add(name, (v) => {
    for (let x = -w; x <= w; x++) for (let y = -h; y <= h; y++) { const d = inside(x, y); if (d <= 0) continue; const z = -Math.round((x * x) / curve); v.set(x, y + h, z - 1, dark); v.set(x, y + h, z, d <= 1.05 ? (typeof rim === "function" ? rim(x, y, z) : rim) : paint(x, y, d)); }
    if (boss) for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) { const r = Math.hypot(x, y); if (r <= boss) { v.set(x, y + h, 1, r > boss - 1.1 ? S3 : S2); if (r <= boss - 1.4) v.set(x, y + h, 2, S1); } }
  }, { hand: "shield", grip: h, half: w, depth: Math.round(w * w / curve) + 1.5 });
  const oval = (a, b) => (x, y) => (1 - Math.hypot(x / a, y / b)) * Math.min(a, b), rect = (a, b) => (x, y) => Math.min(a - Math.abs(x), b - Math.abs(y)) + 1;
  const kite = (a, up, down) => (x, y) => (y >= 0 ? (1 - Math.hypot(x / a, y / up)) * a : (a * (1 - (-y / down) ** 1.7) - Math.abs(x)) * 0.9);
  const heater = (a, up, down) => (x, y) => (y >= 0 ? Math.min(a - Math.abs(x), up - y) + 0.6 : (a * (1 - (-y / down) ** 2.1) - Math.abs(x)) * 0.85 + 0.3);
  const chiRho = (x, y) => (x === 0 && y >= -7 && y <= 7) || (Math.abs(Math.abs(x) - Math.abs(y - 0)) < 1 && Math.abs(x) <= 5) || [[1, 7], [2, 7], [3, 6], [3, 5], [3, 4], [2, 3], [1, 3]].some(([a, b]) => a === x && b === y);
  const RED = of(["#a8242e", "#a02029", "#b02a34"]);
  shield("roman-shield", 9, 15, rect(9, 15), (x, y) => { const a = Math.abs(x), b = Math.abs(y); return (a === b && a >= 4 && a <= 7) || (b === 0 && a >= 4) || (a <= 1 && b >= 5 && b <= 12 && (b < 11 || a === 0)) || (a === 3 && (b === 10 || b === 9)) || (a === 2 && b === 11) ? G1 : RED(x, y, 0); }, { rim: BZ, curve: 22, boss: 3.4 });
  shield("oval-shield", 11, 15, oval(11.6, 15.6), (x, y, d) => (d < 2.6 ? "#e8d8b0" : (Math.atan2(y, x) * 8 / Math.PI + 16) % 2 < 1 && d < 6 ? "#e8d8b0" : of(["#2f5590", "#2a4d84", "#345c99"])(x, y, 0)), { rim: BZ2, boss: 3.6 });
  shield("chi-rho-shield", 11, 15, oval(11.6, 15.6), (x, y, d) => (chiRho(x, y) ? G1 : d < 2.6 ? "#f1e6c8" : of(["#7a2f6a", "#722a62", "#843674"])(x, y, 0)), { rim: G2 });
  shield("round-shield", 11, 11, oval(11.7, 11.7), (x, y) => ((x > 0) === (y > 0) ? of(["#c9a24a", "#c09a42"])(x, y, 0) : of(["#4a6a3a", "#446234", "#507242"])(x, y, 0)), { rim: leather, boss: 3.6 });
  shield("kite-shield", 9, 16, kite(9.6, 12, 17), (x, y, d) => (Math.abs(x) < 1 || Math.abs(y - 3) < 1 ? G1 : d < 2.4 ? "#efe6cf" : of(["#2f7a7a", "#2a7070", "#358585"])(x, y, 0)), { rim: G2, curve: 26 });
  shield("cross-shield", 9, 16, kite(9.6, 12, 17), (x, y) => (Math.abs(x) < 2 || Math.abs(y - 3) < 2 ? "#c0242e" : white(x, y, 0)), { rim: S3, curve: 26, boss: 0 });
  shield("red-long-shield", 9, 16, kite(9.6, 12, 17), (x, y, d) => (d < 2.4 ? "#e8b84a" : Math.hypot(x, y - 3) > 4.2 && Math.hypot(x, y - 3) < 5.8 ? "#e8b84a" : RED(x, y, 0)), { rim: S3, curve: 26, boss: 3.2 });
  shield("knight-shield", 9, 12, heater(9.4, 10, 12.4), (x, y) => ((x >= 0) === (y >= 0) ? of(["#2a4a9a", "#26448e", "#2f52a6"])(x, y, 0) : "#e8b84a"), { rim: S2, curve: 30 });
  shield("small-steel-shield", 8, 8, oval(8.7, 8.7), (x, y, d) => (Math.round(d) % 3 === 0 ? S3 : S2), { rim: G2, boss: 3.2 });

  // ───────── things that stand or lie by themselves ─────────
  add("arrow-quiver", (v) => { for (let y = 0; y < 18; y++) for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const r = Math.hypot(x, z); if (r < 3.4 && (r > 2.2 || y < 2)) v.set(x, y, z, y % 8 < 2 ? G2 : leather); } for (const [x, z, h, c] of [[-1, -1, 25, "#c0242e"], [1, 0, 27, "#f4efe2"], [0, 1, 24, "#2f5590"], [-1, 1, 26, "#e8b84a"], [1, -1, 24, "#c0242e"]]) { v.box(x, 3, z, x, h, z, wood); for (let y = h - 4; y <= h - 1; y++) { v.set(x - 1, y, z, c); v.set(x + 1, y, z, c); } } });
  add("war-dagger", (v) => { const y = hilt(v, { grip: 4, guard: 2, metal: BZ2, knob: BZ2 }); blade(v, y, 11, 1, 4); }, { grip: 3 });
  /** A helmet on a wooden stand, his people's size. */
  const onStand = (name, paint, extra) => add(name, (v) => {
    v.box(-5, 0, -5, 4, 1, 4, dark); v.box(-1, 2, -1, 0, 8, 0, wood);
    for (let x = -9; x <= 8; x++) for (let y = 0; y <= 17; y++) for (let z = -9; z <= 8; z++) { const r = Math.hypot((x + 0.5) / 8.4, Math.max(0, y - 8) / 9.4, (z + 0.5) / 8.8); if (r > 1 || r < 0.86) continue; const c = paint(x, y, z); if (c) v.set(x, 8 + y, z, c); }
    if (extra) extra(v);
  });
  onStand("roman-helmet", (x, y, z) => (y < 8 && z > 3 && Math.abs(x + 0.5) < 5 ? null : y < 3 && z > -4 && z < 2 ? null : y === 8 && z > -2 ? BZ : y < 8 ? S3 : (x + z) % 7 === 0 ? S3 : S2), (v) => { v.box(-6, 17, 8, 5, 17, 10, S2); v.box(-8, 8, -11, 7, 8, -8, S3); v.box(-2, 25, -2, 1, 26, 1, BZ); });
  onStand("knight-helmet", (x, y, z) => (y >= 8 && y <= 9 && z > 3 && Math.abs(x + 0.5) > 1 ? "#15161b" : y < 6 && y > 1 && z > 5 && (x + 20) % 3 === 0 && y % 2 ? "#15161b" : x === 0 || x === -1 ? S1 : y === 11 && z > 0 ? G2 : S2));
  // a rack for a guardroom or a king's hall: spears, swords and an axe standing in it
  add("weapon-rack", (v) => {
    const put = (name, x, y, z, turn) => { for (const [a, b, c, col] of PROPS[name].vox().m.values()) v.set(x + (turn ? c : a), y + b, z + (turn ? a : c), col); };
    for (const x of [-27, 26]) { v.box(x - 1, 0, -5, x + 1, 1, 6, dark); v.box(x - 1, 2, -1, x + 1, 38, 1, dark); }
    v.box(-27, 1, -2, 26, 3, 4, wood); v.box(-27, 28, -3, 26, 30, -1, wood); v.box(-27, 36, -3, 26, 37, -1, wood);
    put("roman-spear", -21, 4, 1); put("war-spear", -13, 4, 1); put("longsword", -4, 5, 1); put("battle-axe", 9, 4, 1); put("roman-sword", 14, 8, 1); put("swiss-halberd", 22, 4, 1);
  });

  // ───────── a place to drill ─────────
  SETS["parade-ground"] = function (THREE, scene, opts) {
    const base = SETS["damascus-road"](THREE, scene, opts), at = (x, z, face = 0) => ({ pos: [x, 0, z], face }), marks = { ...base.marks }, X = [-2.2, -0.75, 0.75, 2.2];
    X.forEach((x, i) => { marks[`r${i + 1}`] = at(x, -0.9, -x * 0.1); marks[`f${i + 1}`] = at(x * 0.92, 0.35, -x * 0.1); marks[`s${i + 1}`] = at(x, -0.9, Math.PI / 2); });
    [-2.4, -1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8, 2.4].forEach((x, i) => { marks[`g${i + 1}`] = at(x, -0.2); });
    marks.rack = at(0, -2.3);
    return { ...base, parts: {}, marks, shots: { ...base.shots, wide: { pos: [0, 1.6, 4.9], look: [0, 0.92, -0.6] }, near: { pos: [0, 1.4, 5.0], look: [0, 0.78, 0] }, left: { pos: [-1.55, 1.2, 3.5], look: [-1.5, 0.75, 0] }, right: { pos: [1.55, 1.2, 3.5], look: [1.5, 0.75, 0] }, low: { pos: [0, 1.1, 3.9], look: [0, 0.75, -0.2] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
