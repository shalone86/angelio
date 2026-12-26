// The icon screen of a Byzantine church with every icon painted in full, block by block, for a lesson that looks at the
// icons themselves (his note, Dec 23, 2026: "not all the time in all videos, but specifically for this scene").
//   LessonCore.paintedIcon(THREE, name, w): one of them, for a wall or a stand (the side walls: eight saints and the feasts).
// He liked them so much that every Byzantine church has them now: SETS["byzantine-church"] (east.js) hangs them itself.
//   LessonCore.iconScreen(THREE, scene): puts them on the screen. The page loads this kit with `east` and `mary` (kitNames).
//   Big icons, left to right: Saint Nicholas, the Theotokos, the holy doors, Jesus, Saint John the Baptist.
//   The row above: Annunciation, Nativity, Meeting in the temple, Theophany, the Mystical Supper (over the doors),
//   Transfiguration, Crucifixion, Resurrection, Pentecost.
//   PROPS["icon-…"]: each one by itself, with a .vox for the Drawings checklist.
// In the church each is drawn as one picture made from its blocks (light on the edges, shade under what stands out), so
// twelve icons cost no more than twelve flat boxes, and small blocks far away do not shimmer.
(function (root) {
  "use strict";
  const Core = root.LessonCore, { PROPS, Vox } = Core;
  const hash = (x, y, z = 0) => (((Math.imul(x + 111, 73856093) ^ Math.imul(y + 57, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const pick = (a, x, y) => a[Math.floor(hash(x, y, a.length) * a.length)];
  const GOLD = ["#dcae48", "#d6a640", "#e2b652"], LINE = "#ffd75e", EYE = "#1e1410", RED = "#a83a2a", SKIN = "#d8a878";

  const shade = (c, k = 0.74) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  /** A panel: the carved frame `f` wide, the gold ground, and what is painted on it (x from the left, y from the bottom). */
  const panel = (W, H, f) => {
    const v = new Vox(), P = (x, y, c, z = 1) => { x = Math.round(x); y = Math.round(y); if (x >= f && y >= f && x < W - f && y < H - f) v.set(x - (W >> 1), y, z, c); };
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      const e = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (e >= f) { v.set(x - (W >> 1), y, 0, e === f ? "#a87828" : pick(GOLD, x, y)); continue; }
      v.set(x - (W >> 1), y, 0, "#5a341c"); v.set(x - (W >> 1), y, 1, f > 3 && (e === 1 || e === 2) ? ((x + y) % 4 < 2 ? "#d8a840" : "#a87828") : f <= 3 && e === 1 ? "#d8a840" : "#6e4224");
    }
    const area = (x0, y0, x1, y1, c, z = 1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) P(x, y, typeof c === "function" ? c(x, y) : Array.isArray(c) ? pick(c, x, y) : c, z); };
    const disc = (cx, cy, rx, ry, c, z = 1, rim) => { for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d <= 1) P(x, y, rim && d > 1 - 1.1 / Math.min(rx, ry) ? rim : Array.isArray(c) ? pick(c, x, y) : c, z); } };
    const line = (x0, y0, x1, y1, c, z = 1, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) for (let k = 0; k < w; k++) P(x0 + (x1 - x0) * i / n + k, y0 + (y1 - y0) * i / n, c, z); };
    return { v, P, area, disc, line, W, H };
  };

  { const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000, pick = (list, ...k) => list[Math.floor(hash(...k) * list.length)];
  // ───────── the icon of the Theotokos: Mary in his colors (the deep red veil with three gold stars, the blue dress), showing us
  // her Son, who blesses. Gold ground, two halos (a cross in his), and the Greek letters for "Mother of God". ─────────
  const IW = 54, IH = 70;
  const SMALL = { M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"], P: ["###", "#.#", "###", "#..", "#.."], O: [".##.", "#..#", "####", "#..#", ".##."], Y: ["#.#", "#.#", ".#.", ".#.", ".#."] };
  const iconVox = () => {
    const v = new Vox(), VEIL = ["#7b2333", "#74202f", "#822838"], FOLD = "#5c1826", TRIM = "#ffd75e", BLUE = ["#2a4f8f", "#264882"], SKIN = "#d8a878", SHADE = "#c08e60", EYE = "#2a1a10", HAIR = "#3a2414";
    const put = (x, y, z, c) => v.set(x - 27, y, z, c);
    for (let x = 0; x < IW; x++) for (let y = 0; y < IH; y++) {           // the carved frame, a gold line inside it, the gold ground
      const e = Math.min(x, y, IW - 1 - x, IH - 1 - y);
      if (e < 4) { put(x, y, 0, "#5a341c"); put(x, y, 1, e === 1 || e === 2 ? ((x + y) % 4 < 2 ? "#d8a840" : "#a87828") : "#6e4224"); if (e === 3) put(x, y, 1, "#8a5a2e"); }
      else put(x, y, 0, e === 4 ? "#a87828" : pick(["#dcae48", "#d6a640", "#e2b652"], x, y));
    }
    const MX = 23, MY = 45, CX = 35, CY = 29;                              // the middle of her face, and of his
    const halo = (cx, cy, r, cross) => { for (let x = 5; x < IW - 5; x++) for (let y = 5; y < IH - 5; y++) { const d = Math.hypot(x - cx, y - cy); if (d <= r) put(x, y, 0, d > r - 1.2 ? "#a83a2a" : cross && (Math.abs(x - cx) <= 1 || (Math.abs(y - cy) <= 1)) ? "#b8482e" : "#f6d878"); } };
    halo(MX, MY, 17.6, false);
    // her veil and shoulders
    for (let x = 5; x < IW - 5; x++) for (let y = 5; y < IH - 5; y++) {
      const dx = x - MX, head = (dx / 13.2) ** 2 + ((y - MY) / 13.6) ** 2 <= 1 && y >= MY - 9;
      const half = y < 36 ? 10 + (36 - y) * 0.75 : 0, body = y < 37 && Math.abs(x - MX - 1.5) <= Math.min(23, half + 3);
      if (!head && !body) continue;
      const fold = body && !head && ((x * 2 + y) % 13 === 0 || (x * 2 - y + 90) % 17 === 0);
      put(x, y, 1, fold ? FOLD : pick(VEIL, x >> 1, y >> 1)); put(x, y, 0, FOLD);
    }
    halo(CX, CY, 10.6, true);                                              // (behind him, on her veil)
    for (let x = 5; x < IW - 5; x++) for (let y = 5; y < IH - 5; y++) { const d = Math.hypot(x - CX, y - CY); if (d <= 10.6) put(x, y, 1, d > 9.5 ? "#a83a2a" : Math.abs(x - CX) <= 1 || Math.abs(y - CY) <= 1 ? "#c8502e" : "#f6d878"); }
    // her face, framed by the blue cap and the gold edge of the veil
    const face = (cx, cy, w, h, eye, z) => {                                // his face: a plain block face, two dark eyes with their shine, close together (his note, Dec 22), no mouth
      for (let x = -w; x <= w; x++) for (let y = -h; y <= h; y++) if (Math.abs(x) + Math.abs(y) < w + h - 1) put(cx + x, cy + y, z, y < -h + 2 ? SHADE : SKIN);
      for (const s of [-1, 1]) for (let i = 0; i < eye; i++) for (let j = 0; j < eye + 1; j++) put(cx + s * 2 + i - (s < 0 ? eye - 1 : 0), cy + j - 1, z, i === (s < 0 ? 1 : 1) - 0 && j === eye ? "#ffffff" : EYE);
    };
    for (let x = -9; x <= 9; x++) for (let y = -9; y <= 8; y++) if (Math.hypot(x / 9.4, y / 9.4) <= 1) put(MX + x, MY - 1 + y, 2, Math.hypot(x / 8.4, y / 8.4) > 1 ? TRIM : BLUE[0]);
    face(MX, MY - 2, 7, 6, 3, 2);
    for (const [sx, sy] of [[MX, MY + 11], [MX - 13, 27]]) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(sx + a, sy + b, 2, TRIM);   // two stars; the third is on the shoulder the Child covers, as in the old icons
    // her blue dress at the neck, and the gold edge running down the veil
    for (let y = 22; y <= 34; y++) for (let x = -3; x <= 3; x++) if (Math.abs(x) <= (y - 21) * 0.32) put(MX - 1 + x, y, 2, pick(BLUE, x, y));
    for (let y = 21; y <= 34; y++) for (const s of [-1, 1]) put(Math.round(MX - 1 + s * ((y - 21) * 0.32 + 1.2)), y, 2, TRIM);
    // the Child: white and gold, his face, his hand raised to bless, a scroll in the other
    for (let y = 6; y <= CY - 6; y++) { const w = 5 + (CY - 6 - y) * 0.16; for (let x = -Math.round(w); x <= w; x++) { const g = (x * 2 + y + 60) % 9 === 0; put(CX + x, y, 2, y === 14 || y === 15 ? "#a83a2a" : g ? "#d8a840" : y % 2 ? "#f4efe2" : "#ece4d0"); } }
    for (let x = -6; x <= 6; x++) for (let y = -5; y <= 7; y++) if (Math.abs(x) + Math.abs(y) < 11) put(CX + x, CY + y, 2, HAIR);
    face(CX, CY - 1, 5, 4, 2, 3);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) put(CX - 6 - (i >> 1), 15 + i + j, 3, "#f4efe2");                                    // the sleeve of the hand that blesses
    for (const [a, b] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [0, 3], [1, 3], [0, 4], [1, 4]]) put(CX - 10 + a, 22 + b, 3, SKIN);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) put(CX + 3 + j, 12 + i, 3, i === 3 ? "#a83a2a" : "#fbf6e6");                         // the scroll
    // her hands: one shows him to us, the other holds him
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) put(13 + i, 11 + j + (i >> 1), 3, i < 2 ? TRIM : SKIN); for (const j of [0, 1]) for (let i = 0; i < 3; i++) put(22 + i, 16 + j, 3, SKIN);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) put(CX - 1 + i, 7 + j, 3, SKIN); for (let j = 0; j < 3; j++) put(CX + 5, 7 + j, 3, TRIM);
    // MP and OY, the letters on every icon of the Mother of God
    const write = (rows, x0, y0) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === "#") put(x0 + i, y0 - j, 1, "#8a1c24"); }));
    write(SMALL.M, 5, 64); write(SMALL.P, 11, 64); write(SMALL.O, 41, 64); write(SMALL.Y, 46, 64);
    return v;
  };
  const iconMesh = (THREE, V) => iconVox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#1c1408") } });
  PROPS["theotokos-icon"] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(iconMesh(THREE, spec?.v ?? 0.024)); return { group }; };
  PROPS["theotokos-icon"].vox = iconVox;
  }

  // ───────── the big icons: 54 x 70, the size of the Theotokos of mary.js ─────────
  const LETTER = { I: ["###", ".#.", ".#.", ".#.", "###"], C: [".##", "#..", "#..", "#..", ".##"], X: ["#.#", "#.#", ".#.", "#.#", "#.#"] };
  const big = (o) => {
    const a = panel(54, 70, 4), skin = o.skin || SKIN, dim = o.skin ? shade(o.skin, 0.82) : "#c08e60", { P, area, disc } = a, CX = 27, CY = 46;
    disc(CX, CY, 17.6, 17.6, "#f6d878", 0, RED);
    if (o.cross) for (let i = -16; i <= 16; i++) for (const k of [-1, 0, 1]) { if (i > 0) P(CX + k, CY + i, "#b8482e", 0); P(CX + i, CY + k, "#b8482e", 0); }
    // the shoulders and the robe, its folds, the cloak over one shoulder
    for (let y = 4; y <= 35; y++) { const half = Math.min(22, y > 31 ? 8 + (35 - y) * 2 : 14 + (32 - y) * 0.55); for (let x = -Math.round(half); x <= half; x++) {
      const over = o.cloak && o.cloakOn(x, y), fold = (x * 2 + y + 90) % 11 === 0 || (x * 2 - y + 120) % 17 === 0, edge = o.cloak && !over && (o.cloakOn(x + 1, y) || o.cloakOn(x - 1, y));
      P(CX + x, y, edge ? LINE : pick(over ? o.cloak : o.robe, (x + 60) >> 1, y >> 1), over ? 2 : 1); if (fold && !edge) P(CX + x, y, over ? o.cloakFold : o.fold, over ? 2 : 1); } }
    area(CX - 4, 31, CX + 4, 37, dim, 2);                                                             // the neck
    // the hair, the face, the beard: a plain block face, two dark eyes with their shine, no mouth
    if (o.long) for (let y = 28; y <= 47; y++) for (const s of [-1, 1]) area(CX + (s < 0 ? -11 : 8), y, CX + (s < 0 ? -8 : 11), y, (x) => ((x + (y >> 2)) % 3 === 0 ? o.hairDark : o.hair), 2);
    area(CX - 10, 41, CX + 10, 57, (x, y) => (hash(x, y >> 2) < 0.25 ? o.hairDark : o.hair), 2); area(CX - 8, 58, CX + 8, 59, o.hair, 2);
    area(CX - 8, 38, CX + 8, o.brow ?? 53, skin, 3); if (o.brow > 54) area(CX - 5, 56, CX + 5, o.brow, skin, 3);
    area(CX - 8, 38, CX - 8, 52, dim, 3); area(CX + 8, 38, CX + 8, 52, dim, 3);
    for (let y = o.beard; y <= 42; y++) { const w = y < 36 ? 8 - (36 - y) * 1.3 : 9; for (let x = -Math.round(w); x <= w; x++) P(CX + x, y, hash(x, y >> 1) < 0.25 ? o.hairDark : o.hair, 3); }
    area(CX - 9, 42, CX - 8, 47, o.hair, 3); area(CX + 8, 42, CX + 9, 47, o.hair, 3);
    for (const s of [-1, 1]) { const x0 = s < 0 ? CX - 5 : CX + 3; area(x0, 45, x0 + 2, 48, EYE, 3); P(x0 + 2, 48, "#ffffff", 3); area(x0, 50, x0 + 2, 50, o.hairDark, 3); }
    area(CX, 44, CX, 47, dim, 3);
    return Object.assign(a, { CX, CY, skin });
  };
  const hand = ({ area, skin = SKIN }, x, y, sleeve) => { area(x - 3, y - 7, x + 3, y - 3, sleeve, 3); area(x - 3, y - 3, x + 3, y - 3, LINE, 3); area(x - 2, y - 2, x + 2, y + 2, skin, 3); area(x - 2, y + 3, x - 1, y + 8, skin, 3); area(x, y + 3, x + 1, y + 7, shade(skin, 0.9), 3); area(x + 3, y, x + 3, y + 3, skin, 3); };   // raised to bless
  const book = ({ area, P, skin = SKIN }, x, y) => { area(x, y, x + 12, y + 16, "#a8202c", 3); area(x, y, x + 12, y, LINE, 3); area(x, y + 16, x + 12, y + 16, LINE, 3); area(x, y, x, y + 16, LINE, 3); area(x + 12, y, x + 12, y + 16, LINE, 3); area(x + 6, y + 3, x + 6, y + 13, LINE, 3); area(x + 3, y + 9, x + 9, y + 9, LINE, 3); for (const [i, j] of [[2, 2], [10, 2], [2, 14], [10, 14]]) P(x + i, y + j, "#58ace8", 3); area(x + 13, y + 4, x + 14, y + 7, skin, 3); area(x + 2, y - 2, x + 10, y - 1, skin, 3); };
  const write = ({ P }, word, x0, y0) => [...word].forEach((l, k) => LETTER[l].forEach((r, j) => [...r].forEach((c, i) => { if (c === "#") P(x0 + k * 4 + i, y0 - j, "#8a1c24", 1); })));

  const christ = () => { const a = big({ cross: true, long: true, hair: "#4a2c18", hairDark: "#3a2010", beard: 33, robe: ["#8a1c24", "#80181f", "#92222a"], fold: "#661118", cloak: ["#2a4f8f", "#264882", "#2f5698"], cloakFold: "#1c3868", cloakOn: (x, y) => x > 3 + (y - 20) * 0.35 });
    for (let y = 5; y <= 32; y++) a.area(a.CX - 9, y, a.CX - 8, y, LINE, 2); hand(a, 13, 15, ["#8a1c24", "#80181f"]); book(a, 31, 7); write(a, "IC", 6, 63); write(a, "XC", 41, 63); return a.v; };
  const nicholas = () => { const a = big({ hair: "#eeeae0", hairDark: "#cfc9ba", beard: 32, brow: 56, robe: ["#7a2a5a", "#702452", "#843064"], fold: "#561a3e" });
    for (let y = 6; y <= 30; y += 8) for (const x of [-15, -7, 8, 15]) { a.area(a.CX + x, y - 2, a.CX + x, y + 2, LINE, 1); a.area(a.CX + x - 2, y, a.CX + x + 2, y, LINE, 1); }        // the crosses woven in his vestment
    for (let y = 4; y <= 33; y++) { for (const s of [-1, 1]) if (y > 20) a.area(Math.round(a.CX + s * (y - 19) * 0.8) - 3, y, Math.round(a.CX + s * (y - 19) * 0.8) + 3, y, "#f6f1e4", 2); if (y <= 22) a.area(a.CX - 4, y, a.CX + 3, y, y === 5 || y === 7 ? "#8a1c24" : "#f6f1e4", 2); }   // the bishop's white omophorion
    for (const [x, y] of [[a.CX - 1, 15], [a.CX - 9, 28], [a.CX + 9, 28]]) { a.area(x, y - 3, x + 1, y + 3, "#8a1c24", 3); a.area(x - 2, y, x + 3, y + 1, "#8a1c24", 3); }
    hand(a, 12, 14, ["#7a2a5a", "#702452"]); book(a, 34, 6); return a.v; };
  const baptist = () => { const a = big({ long: true, hair: "#5a3418", hairDark: "#40230e", beard: 29, robe: ["#a87a48", "#9a6e3e", "#b48552"], fold: "#7c5428", cloak: ["#3f6b3c", "#386236", "#477544"], cloakFold: "#284a28", cloakOn: (x, y) => x > 1 + (y - 20) * 0.4 || x < -13 });
    for (let y = 5; y < 30; y += 3) for (let x = -12; x < 3; x += 3) a.P(a.CX + x + (y % 2), y, "#7c5428", 1);                                                                // the camel hair
    for (const [dx, dy] of [[-12, 34], [11, 34], [-12, 30], [12, 30], [-11, 55], [11, 55], [-6, 60], [5, 60]]) a.area(a.CX + dx, dy, a.CX + dx + 1, dy + 3, "#5a3418", 2);          // wild hair of the desert
    a.area(8, 5, 9, 58, "#8a5a2e", 2); a.area(4, 51, 13, 52, "#8a5a2e", 2); hand(a, 14, 16, ["#a87a48", "#9a6e3e"]);                                                               // his staff with a cross
    a.area(34, 6, 44, 21, "#fbf6e6", 3); for (let y = 8; y <= 19; y += 3) a.area(36, y, 42, y, "#8a6a4a", 3); a.area(33, 5, 45, 5, "#d8c8a0", 3); a.area(33, 22, 45, 22, "#d8c8a0", 3); a.area(45, 11, 46, 15, SKIN, 3); return a.v; };

  // ───────── the saints on the side walls ─────────
  const omophorion = (a) => { for (let y = 4; y <= 33; y++) { for (const s of [-1, 1]) if (y > 20) a.area(Math.round(a.CX + s * (y - 19) * 0.8) - 3, y, Math.round(a.CX + s * (y - 19) * 0.8) + 3, y, "#f6f1e4", 2); if (y <= 22) a.area(a.CX - 4, y, a.CX + 3, y, y === 5 || y === 7 ? "#2a1a10" : "#f6f1e4", 2); } for (const [x, y] of [[a.CX - 1, 15], [a.CX - 9, 28], [a.CX + 9, 28]]) { a.area(x, y - 3, x + 1, y + 3, "#2a1a10", 3); a.area(x - 2, y, x + 3, y + 1, "#2a1a10", 3); } };
  const smallCross = (a, x, y, c = LINE) => { a.area(x, y, x + 1, y + 13, c, 3); a.area(x - 3, y + 8, x + 4, y + 9, c, 3); a.area(x - 2, y - 2, x + 3, y + 2, a.skin, 3); };                       // a martyr's cross, held
  const crown = (a) => { a.area(a.CX - 9, 56, a.CX + 9, 60, LINE, 3); for (const x of [-9, -4, 0, 4, 9]) a.area(a.CX + x, 61, a.CX + x, 62, LINE, 3); for (const [x, c] of [[-6, "#a8202c"], [0, "#58ace8"], [6, "#a8202c"]]) a.area(a.CX + x, 58, a.CX + x + 1, 59, c, 3); };
  const over = (x, y) => x > 2 + (y - 20) * 0.35;
  const SAINTS = {
    peter: () => { const a = big({ hair: "#b8b2a6", hairDark: "#96907f", beard: 34, robe: ["#2f6a8a", "#296080", "#377596"], fold: "#1e4a64", cloak: ["#c89a30", "#bc8f2a", "#d2a43a"], cloakFold: "#94701e", cloakOn: over }); hand(a, 13, 15, ["#2f6a8a", "#296080"]);
      for (const k of [0, 5]) { a.area(35 + k, 8, 36 + k, 22, k ? "#cdd3dc" : LINE, 3); a.area(33 + k, 20, 38 + k, 24, k ? "#cdd3dc" : LINE, 3); a.area(35 + k, 21, 36 + k, 23, "#8a6a20", 3); a.area(37 + k, 8, 38 + k, 9, k ? "#cdd3dc" : LINE, 3); a.area(37 + k, 12, 38 + k, 13, k ? "#cdd3dc" : LINE, 3); } a.area(33, 14, 43, 17, a.skin, 3); return a.v; },      // the two keys
    paul: () => { const a = big({ hair: "#3a2414", hairDark: "#281608", beard: 28, brow: 57, robe: ["#2f5a4a", "#295043", "#376554"], fold: "#1d3c31", cloak: ["#9a2f36", "#8e2930", "#a5383f"], cloakFold: "#6c1d23", cloakOn: over }); hand(a, 13, 15, ["#2f5a4a", "#295043"]); book(a, 32, 7); return a.v; },
    basil: () => { const a = big({ hair: "#2e1c10", hairDark: "#1e1008", beard: 24, robe: ["#f0e8d4", "#e8dfc8", "#f6efde"], fold: "#cbbf9f" }); omophorion(a); hand(a, 12, 14, ["#f0e8d4", "#e8dfc8"]); book(a, 34, 6); return a.v; },
    michael: () => { const a = big({ hair: "#7a4a22", hairDark: "#5e3616", long: true, robe: ["#2a4f8f", "#264882", "#2f5698"], fold: "#1c3868", cloak: ["#b8342e", "#aa2d28", "#c43e36"], cloakFold: "#80201c", cloakOn: over });
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = s < 0 ? 13 - i : 41 + i; a.area(x, 12 + i, x, 40 + (i < 5 ? i * 2 : 16 - i * 2), i % 3 === 1 ? "#a8743f" : "#e6cf9a", 1); }
      a.area(a.CX - 9, 55, a.CX + 9, 56, LINE, 3); a.area(12, 5, 13, 40, "#8a5a2e", 3); a.area(11, 41, 14, 46, "#cdd3dc", 3); a.area(9, 18, 15, 22, a.skin, 3); a.disc(40, 16, 6.4, 6.4, "#58ace8", 3, LINE); a.area(40, 12, 40, 20, LINE, 3); a.area(37, 17, 43, 17, LINE, 3); return a.v; },
    george: () => { const a = big({ hair: "#6a3f1e", hairDark: "#4e2c12", robe: ["#b8902a", "#aa8424", "#c49c34"], fold: "#856418", cloak: ["#b8342e", "#aa2d28", "#c43e36"], cloakFold: "#80201c", cloakOn: over }); for (let y = 6; y < 30; y += 4) for (let x = -14; x < 2; x += 4) a.area(a.CX + x, y, a.CX + x + 1, y + 1, LINE, 1); a.area(42, 5, 43, 60, "#8a5a2e", 3); a.area(41, 58, 44, 62, "#cdd3dc", 3); a.area(39, 16, 45, 20, a.skin, 3); smallCross(a, 14, 14); return a.v; },
    paraskevi: () => { const a = big({ hair: "#b8302c", hairDark: "#8c211f", long: true, robe: ["#f4efe2", "#eae2d0", "#fbf7ec"], fold: "#cfc4aa", cloak: ["#b8302c", "#ac2a28", "#c43a34"], cloakFold: "#7e1c1c", cloakOn: (x, y) => Math.abs(x) > 6 + (30 - y) * 0.25 }); a.area(a.CX - 8, 51, a.CX + 8, 53, "#3a2414", 3); a.area(a.CX - 10, 54, a.CX + 10, 54, LINE, 3); smallCross(a, 14, 14);
      a.area(35, 9, 43, 12, LINE, 3); a.area(37, 7, 41, 8, "#b8862a", 3); a.area(44, 11, 45, 12, LINE, 3); a.area(33, 11, 34, 15, "#b8862a", 3); a.area(44, 13, 45, 17, "#ff9a2a", 3); a.area(44, 14, 44, 15, "#fff2b0", 3); a.area(36, 4, 42, 6, a.skin, 3); return a.v; },   // her red veil, a martyr's cross, a little oil lamp
    chrysostom: () => { const a = big({ hair: "#5a3a1e", hairDark: "#40280f", beard: 13, robe: ["#d8b24a", "#cca640", "#e2be5a"], fold: "#a8842e" }); omophorion(a); hand(a, 12, 14, ["#d8b24a", "#cca640"]); book(a, 34, 6); return a.v; },   // a short beard and a bishop's stole with crosses, as in the old icons (Dec 2026)
    macrina: () => { const a = big({ hair: "#2a2a30", hairDark: "#1c1c22", long: true, robe: ["#6a4a3a", "#604234", "#745242"], fold: "#4a3024", cloak: ["#2a2a30", "#242429", "#323238"], cloakFold: "#17171b", cloakOn: (x, y) => Math.abs(x) > 6 + (30 - y) * 0.25 }); smallCross(a, 14, 14);
      a.area(34, 6, 44, 21, "#fbf6e6", 3); for (let y = 8; y <= 19; y += 3) a.area(36, y, 42, y, "#8a6a4a", 3); a.area(33, 5, 45, 5, "#d8c8a0", 3); a.area(33, 22, 45, 22, "#d8c8a0", 3); a.area(45, 11, 46, 15, a.skin, 3); return a.v; },   // a nun's black veil, a cross, the scroll she taught from
    catherine: () => { const a = big({ hair: "#3a2010", hairDark: "#28140a", long: true, skin: "#b07a4a", robe: ["#2f7a5a", "#296e50", "#378665"], fold: "#1e533c", cloak: ["#a8342e", "#9a2d28", "#b43e36"], cloakFold: "#74201c", cloakOn: (x, y) => Math.abs(x) > 6 + (30 - y) * 0.25 }); crown(a); smallCross(a, 14, 14); book(a, 32, 7); return a.v; },
    theodosius: () => { const a = big({ hair: "#8a7a66", hairDark: "#6e604e", beard: 24, robe: ["#6a4a34", "#60422e", "#74523a"], fold: "#48301f", cloak: ["#2a2a30", "#242429", "#323238"], cloakFold: "#17171b", cloakOn: (x, y) => Math.abs(x) > 7 + (30 - y) * 0.3 }); hand(a, 13, 15, ["#6a4a34", "#60422e"]); a.area(34, 7, 45, 13, "#c48444", 3); a.area(35, 14, 44, 16, "#b8763a", 3); a.area(34, 10, 45, 10, "#e8c078", 3); a.area(39, 7, 40, 16, "#e8c078", 3); a.area(35, 4, 44, 6, a.skin, 3); return a.v; },   // a grey-brown beard, the black mantle of a monk, a loaf for the hungry
    sergius: () => { const a = big({ hair: "#8a5a34", hairDark: "#6e4526", beard: 27, robe: ["#7a5a38", "#6e5030", "#846442"], fold: "#523a22", cloak: ["#5a3f2a", "#513824", "#634730"], cloakFold: "#3a2818", cloakOn: (x, y) => Math.abs(x) > 7 + (30 - y) * 0.3 }); for (let y = 4; y <= 22; y++) a.area(a.CX - 3, y, a.CX + 3, y, "#2f4a3a", 2); a.area(a.CX - 1, 6, a.CX, 18, "#c23a34", 2); a.area(a.CX - 3, 13, a.CX + 2, 14, "#c23a34", 2); hand(a, 13, 15, ["#7a5a38", "#6e5030"]); a.area(34, 6, 44, 21, "#fbf6e6", 3); for (let y = 8; y <= 19; y += 3) a.area(36, y, 42, y, "#8a6a4a", 3); a.area(33, 5, 45, 5, "#d8c8a0", 3); a.area(33, 22, 45, 22, "#d8c8a0", 3); a.area(45, 11, 46, 15, a.skin, 3); return a.v; },   // the green stole of a monk with its red cross, a scroll
    josaphat: () => { const a = big({ hair: "#6a4426", hairDark: "#4e3018", beard: 20, robe: ["#a02c34", "#92262e", "#ae343c"], fold: "#701c22" }); omophorion(a); a.area(a.CX - 9, 53, a.CX + 9, 62, "#26262e", 3); a.area(a.CX - 10, 61, a.CX + 10, 62, "#34343e", 3); for (const x of [-11, 10]) a.area(a.CX + x, 34, a.CX + x + 1, 58, "#26262e", 2); a.area(a.CX - 1, 55, a.CX, 59, LINE, 3); a.area(a.CX - 2, 57, a.CX + 1, 57, LINE, 3); hand(a, 12, 14, ["#a02c34", "#92262e"]); book(a, 34, 6); return a.v; },   // the black hat and veil of a monk-bishop, the white stole with crosses, the Gospel
    olga: () => { const a = big({ hair: "#f4efe2", hairDark: "#ddd4be", long: true, robe: ["#2a4f8f", "#264882", "#2f5698"], fold: "#1c3868", cloak: ["#c89a30", "#bc8f2a", "#d2a43a"], cloakFold: "#94701e", cloakOn: (x, y) => Math.abs(x) > 6 + (30 - y) * 0.25 }); crown(a); smallCross(a, 14, 14); a.area(34, 9, 45, 16, "#e8dfc8", 3); a.area(38, 17, 41, 21, "#e8dfc8", 3); a.area(36, 17, 43, 17, "#a8432f", 3); a.area(39, 22, 40, 26, LINE, 3); a.area(38, 24, 41, 24, LINE, 3); a.area(35, 6, 44, 8, a.skin, 3); return a.v; },   // she holds a little church
    moses: () => { const a = big({ hair: "#e4dfd2", hairDark: "#c2bcac", beard: 33, skin: "#6a4024", robe: ["#5a4632", "#523f2c", "#634e39"], fold: "#3c2d1f", cloak: ["#2c2a30", "#26242a", "#343238"], cloakFold: "#17161a", cloakOn: (x, y) => Math.abs(x) > 5 + (30 - y) * 0.2 }); hand(a, 13, 15, ["#5a4632", "#523f2c"]); a.area(34, 6, 44, 21, "#fbf6e6", 3); for (let y = 8; y <= 19; y += 3) a.area(36, y, 42, y, "#8a6a4a", 3); a.area(33, 5, 45, 5, "#d8c8a0", 3); a.area(33, 22, 45, 22, "#d8c8a0", 3); a.area(45, 11, 46, 15, a.skin, 3); return a.v; },
  };

  // ───────── the feasts: 38 x 50 ─────────
  const LOOK = { jesus: { hair: "#4a2c18", beard: true, long: true, cross: true, robe: ["#8a1c24", "#92222a"], cloak: ["#2a4f8f", "#2f5698"] }, mary: { veil: ["#7b2333", "#822838"], robe: ["#2a4f8f", "#264882"] }, angel: { hair: "#8a5a2a", robe: ["#f4efe2", "#e8dfc8"], cloak: ["#c8a030", "#d8b040"], wings: true } };
  /** A person: feet at y, the head's middle at cx. `h`: how tall the robe is. */
  const who = (a, cx, y, h, o, z = 1) => {
    const { P, area, disc } = a, hy = y + h, skin = o.skin || SKIN;
    if (o.wings) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) area(cx + (s < 0 ? -5 - i : 4 + i), hy - 9 + i, cx + (s < 0 ? -5 - i : 4 + i), hy + 1 + (i < 4 ? i : 6 - i), i % 2 ? "#f4e6c0" : "#c98a4a", z);
    if (o.halo !== false) { disc(cx - 0.5, hy + 4, 6.6, 6.6, "#fbe596", z, RED); if (o.cross) { area(cx - 1, hy + 8, cx, hy + 10, "#c8502e", z); area(cx - 7, hy + 4, cx + 6, hy + 5, "#c8502e", z); } }
    for (let j = 0; j < h; j++) { const w = 4 + (h - j) * 0.14; for (let x = -Math.round(w); x < w; x++) { const over = o.cloak && x > -1 + (j - h * 0.4) * 0.3; P(cx + x, y + j, o.veil && (Math.abs(x + 0.5) > 2 || j > h - 4) ? pick(o.veil, x, j) : (x * 3 + j + 60) % 7 === 0 ? shade(pick(over ? o.cloak : o.robe, x, j)) : pick(over ? o.cloak : o.robe, x, j), z + 1); } }
    area(cx - 4, hy, cx + 3, hy + 7, o.veil ? o.veil[0] : o.hair, z + 1); if (o.long) { area(cx - 5, hy - 2, cx - 4, hy + 5, o.hair, z + 1); area(cx + 3, hy - 2, cx + 4, hy + 5, o.hair, z + 1); }
    area(cx - 3, hy, cx + 2, hy + 5, skin, z + 2); if (o.veil) area(cx - 3, hy + 6, cx + 2, hy + 6, LINE, z + 1);
    if (o.beard) { area(cx - 3, hy - (o.beardLong ? 2 : 1), cx + 2, hy + 1, o.hair, z + 2); }
    for (const x of [cx - 3, cx + 1]) { area(x, hy + 2, x + 1, hy + 3, EYE, z + 2); P(x + 1, hy + 3, "#ffffff", z + 2); }
  };
  const arm = (a, x0, y0, x1, y1, c, z = 3) => { a.line(x0, y0, x1, y1, c, z, 2); a.area(x1, y1, x1 + 1, y1 + 1, SKIN, z); };
  const dove = (a, x, y) => { a.disc(x, y, 4.6, 4.6, "#cfe4fb", 1, "#6aa2e0"); a.area(x - 3, y, x + 3, y, "#ffffff", 2); a.area(x - 1, y - 2, x + 1, y + 2, "#ffffff", 2); };
  const rock = (a, y0, y1, l, r, c = ["#a8875a", "#9c7a4e", "#b49468"]) => { for (let y = y0; y <= y1; y++) for (let x = Math.round(l(y)); x <= r(y); x++) a.P(x, y, (x + y * 2) % 9 === 0 ? shade(c[0]) : pick(c, x >> 1, y >> 1), 1); };
  const beard = (hair, robe, cloak, o) => ({ hair, beard: true, robe, cloak, ...o });
  const feast = (draw, W = 38) => () => { const a = panel(W, 50, 2); draw(a); return a.v; };

  const FEASTS = {
    annunciation: feast((a) => {
      a.area(20, 2, 35, 34, ["#c8b48a", "#bfa97e"], 0); a.area(20, 34, 35, 36, "#a8432f", 1); a.area(23, 20, 26, 30, "#4a5a7a", 1);                                // her house
      a.area(2, 2, 35, 5, ["#6a7a4a", "#5e6e42"], 1); a.area(20, 6, 32, 9, "#a8432f", 1); a.area(20, 10, 32, 10, LINE, 1);
      dove(a, 21, 43); for (const k of [0, 1, 2]) a.line(23 + k, 39, 25 + k * 2, 34, "#fbf6e6", 1);
      who(a, 10, 5, 19, LOOK.angel); arm(a, 14, 18, 18, 21, "#e8dfc8"); who(a, 27, 8, 14, LOOK.mary); arm(a, 23, 14, 25, 17, "#7b2333"); }),
    nativity: feast((a) => {
      a.area(2, 38, 35, 47, ["#24386a", "#2a4078"], 0); rock(a, 2, 40, (y) => 2 + Math.max(0, y - 18) * 0.62, (y) => 35 - Math.max(0, y - 18) * 0.62);
      a.disc(19, 20, 12, 13, "#241a22", 2);                                                                                                                         // the cave
      a.line(19, 44, 19, 34, "#fff0a8", 3); for (const [x, y] of [[-3, 0], [3, 0], [0, 3], [0, -3], [-2, 2], [2, 2], [-2, -2], [2, -2], [-1, 0], [1, 0], [0, 0], [0, 1], [0, -1], [-2, 0], [2, 0]]) a.P(19 + x, 43 + y, "#fff0a8", 3);
      a.area(9, 25, 14, 30, "#8a5a34", 3); a.area(10, 27, 11, 28, EYE, 3); a.P(9, 31, "#e8dfc8", 3); a.P(14, 31, "#e8dfc8", 3); a.area(24, 25, 29, 30, "#8f8a88", 3); a.area(27, 27, 28, 28, EYE, 3); a.area(24, 31, 25, 33, "#8f8a88", 3); a.area(28, 31, 29, 33, "#8f8a88", 3);     // the ox and the donkey
      who(a, 13, 6, 12, LOOK.mary, 3); who(a, 30, 3, 11, beard("#8a8078", ["#7a5a2e", "#846234"], ["#5a7a4a", "#648452"]), 3);
      a.area(19, 9, 26, 12, "#7a4e2c", 5); a.disc(22.5, 16.5, 4.6, 4.6, "#fbe596", 5, RED); a.area(19, 13, 26, 14, "#e2c060", 5); a.area(20, 14, 25, 19, "#fbf6e6", 6); a.area(21, 15, 24, 18, SKIN, 6); a.area(21, 16, 21, 17, EYE, 6); a.area(24, 16, 24, 17, EYE, 6); }),
    meeting: feast((a) => {
      a.area(2, 2, 35, 5, ["#b8a078", "#ad956c"], 1); for (const x of [8, 28]) a.area(x, 6, x + 1, 38, "#a8432f", 1); for (let i = 0; i < 8; i++) a.area(7 + i, 39 + i, 30 - i, 39 + i, i % 3 ? "#a8432f" : LINE, 1);   // the temple's canopy
      a.area(14, 5, 23, 14, "#8a1c24", 1); a.area(14, 14, 23, 14, LINE, 1); a.area(18, 7, 19, 12, LINE, 2); a.area(17, 10, 20, 10, LINE, 2);
      who(a, 9, 4, 18, LOOK.mary); who(a, 29, 4, 19, beard("#eeeae0", ["#4a6a4a", "#527452"], ["#9a5a2a", "#a46432"], { beardLong: true, long: true }));
      a.area(21, 15, 27, 16, SKIN, 4); a.disc(19.5, 23.5, 4.8, 4.8, "#fbe596", 3, RED); for (let y = 14; y <= 20; y++) a.area(17, y, 22, y, y % 3 ? "#fbf6e6" : "#d8a840", 4); a.area(17, 21, 22, 26, "#4a2c18", 4); a.area(18, 21, 21, 25, SKIN, 5); a.area(18, 22, 18, 23, EYE, 5); a.area(21, 22, 21, 23, EYE, 5); arm(a, 12, 14, 15, 15, "#7b2333", 4); }),
    theophany: feast((a) => {
      rock(a, 2, 30, () => 2, (y) => 9 - (y - 8) * 0.12); rock(a, 2, 30, (y) => 28 + (y - 8) * 0.12, () => 35);
      a.area(9, 2, 28, 26, (x, y) => ((x + Math.round(Math.sin(y * 0.9) * 2)) % 5 === 0 ? "#a8dcf8" : y % 4 ? "#3f7fc0" : "#4a8ccc"), 1);                             // the Jordan
      dove(a, 19, 42); for (const x of [18, 19, 20]) a.line(x, 37, x, 34, "#fbf6e6", 1);
      who(a, 19, 6, 16, { ...LOOK.jesus, robe: ["#d8a878", "#d2a070"], cloak: null }, 2); a.area(15, 9, 22, 13, "#fbf6e6", 4);
      who(a, 7, 12, 15, beard("#5a3418", ["#a87a48", "#9a6e3e"], ["#3f6b3c", "#477544"], { long: true })); arm(a, 10, 23, 14, 30, "#9a6e3e", 5); who(a, 30, 10, 16, { ...LOOK.angel, wings: false }); a.area(25, 13, 29, 20, "#c8504a", 4);
      for (const [x, y] of [[12, 4], [25, 6]]) { a.area(x, y, x + 2, y, "#f0a050", 2); a.P(x + 3, y + 1, "#f0a050", 2); a.P(x + 3, y - 1, "#f0a050", 2); } }),
    transfiguration: feast((a) => {
      rock(a, 2, 22, (y) => 2 + Math.max(0, y - 14) * 1.2, (y) => 35 - Math.max(0, y - 14) * 1.2); a.disc(19, 31, 9.5, 14.5, "#4478c8", 1); a.disc(19, 31, 7.4, 12, "#6aa2e0", 1); a.disc(19, 31, 5.2, 9, "#cfe4fb", 1);
      for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4 + 0.39; a.line(19 + Math.cos(t) * 7, 31 + Math.sin(t) * 9, 19 + Math.cos(t) * 12, 31 + Math.sin(t) * 16, "#fff6d0", 1); }
      who(a, 19, 21, 13, { ...LOOK.jesus, robe: ["#ffffff", "#f4efe2"], cloak: ["#f8f4e8", "#ffffff"] }, 2);
      who(a, 7, 17, 13, beard("#cfc9ba", ["#4a6a4a", "#527452"], ["#b08040", "#a87838"], { long: true })); who(a, 31, 17, 13, beard("#4a2c18", ["#7a3a5a", "#824262"], ["#4a6a9a", "#5272a2"])); a.area(24, 21, 27, 26, "#9a9a9a", 4);
      [[7, "#8a8078", ["#c8a030", "#d0aa3a"]], [19, "#4a2c18", ["#a8432f", "#b04c38"]], [31, "#6a4420", ["#3f6b3c", "#477544"]]].forEach(([x, hair, robe], i) => who(a, x, 2, 5, { hair, beard: i !== 1, robe }, 4)); }),
    crucifixion: feast((a) => {
      a.area(2, 2, 35, 6, ["#8a6a44", "#7e603c"], 1); for (let x = 2; x <= 35; x++) a.area(x, 7, x, 19 + (x % 7 === 0 ? 2 : 0), ["#b8a078", "#ad956c"], 0);
      a.area(18, 5, 20, 46, "#5a341c", 1); a.area(7, 31, 31, 33, "#5a341c", 1); a.area(15, 42, 23, 44, "#5a341c", 1); for (let i = -5; i <= 5; i++) a.area(19 + i, 11 - Math.round(i * 0.3), 19 + i, 12 - Math.round(i * 0.3), "#5a341c", 1);   // the cross with three bars
      a.area(8, 31, 30, 32, SKIN, 2); for (let y = 12; y <= 31; y++) { const w = y > 24 ? 3 : 2; a.area(19 - w, y, 18 + w, y, y >= 19 && y <= 23 ? "#fbf6e6" : (x) => (x === 19 - w ? "#c08e60" : SKIN), 3); }
      a.disc(18.5, 37, 6.4, 6.4, "#fbe596", 2, RED); a.area(15, 33, 22, 40, "#4a2c18", 3); a.area(16, 33, 21, 38, SKIN, 4); a.area(16, 33, 21, 34, "#4a2c18", 4); a.area(16, 36, 17, 36, EYE, 4); a.area(20, 36, 21, 36, EYE, 4);
      who(a, 7, 5, 15, LOOK.mary); arm(a, 9, 14, 6, 17, "#822838"); who(a, 31, 5, 15, { hair: "#5a3a1e", robe: ["#3a6a5a", "#427262"], cloak: ["#a8432f", "#b04c38"] }); arm(a, 29, 14, 31, 17, "#a8432f"); }),
    resurrection: feast((a) => {
      rock(a, 2, 34, () => 2, (y) => 9 - (y - 10) * 0.2); rock(a, 2, 34, (y) => 28 + (y - 10) * 0.2, () => 35); a.area(9, 2, 28, 12, "#1a141c", 1);
      a.disc(19, 27, 11, 19, "#4478c8", 1); a.disc(19, 27, 8.6, 16, "#6aa2e0", 1); a.disc(19, 27, 6, 12.5, "#cfe4fb", 1);
      for (let i = 0; i < 14; i++) { a.area(11 + i, 3 + Math.round(i * 0.45), 12 + i, 6 + Math.round(i * 0.45), i % 5 === 0 ? LINE : "#8a5a2e", 2); a.area(26 - i, 3 + Math.round(i * 0.45), 27 - i, 6 + Math.round(i * 0.45), i % 5 === 0 ? LINE : "#7a4e2c", 2); }   // the broken doors
      who(a, 19, 12, 18, { ...LOOK.jesus, robe: ["#ffffff", "#f4efe2"], cloak: ["#f0d890", "#f6e2a0"] }, 2);
      who(a, 7, 6, 13, beard("#cfc9ba", ["#4a6a8a", "#527292"], ["#7a8a5a", "#829262"], { beardLong: true, long: true })); who(a, 31, 6, 13, { veil: ["#b83a32", "#c0443c"], robe: ["#8a2a24", "#92322c"] }); arm(a, 15, 25, 11, 17, "#f4efe2", 5); arm(a, 22, 25, 26, 17, "#f0d890", 5); }),
    pentecost: feast((a) => {
      a.area(2, 2, 35, 5, ["#b8a078", "#ad956c"], 1); a.disc(19, 48, 10, 8, "#4478c8", 1, "#cfe4fb"); for (const x of [7, 12, 17, 21, 26, 31]) a.line(19 + (x - 19) * 0.45, 40, x, 37, "#cfe4fb", 1);
      a.area(13, 5, 25, 15, "#1a141c", 1); a.area(13, 15, 25, 16, LINE, 1);
      const C = [["#8a8078", ["#c8a030", "#d0aa3a"]], ["#4a2c18", ["#2a4f8f", "#325797"]], ["#1a1210", ["#a8432f", "#b04c38"]], ["#5a3a1e", ["#3f6b3c", "#477544"]], ["#6a4420", ["#7a3a5a", "#824262"]], ["#2a1a10", ["#b08040", "#b88848"]]];
      [[13, 20], [25, 20], [6, 13], [32, 13], [6, 3], [32, 3]].forEach(([x, y], i) => { who(a, x, y, i < 2 ? 8 : i < 4 ? 8 : 7, { hair: C[i][0], beard: i % 2 === 0, robe: C[i][1] }, 1 + i); });
      who(a, 19, 7, 11, LOOK.mary, 7);
      for (const [x, y] of [[13, 37], [25, 37], [6, 30], [32, 30], [6, 19], [32, 19], [19, 27]]) { a.area(x - 1, y, x, y + 1, "#e8481e", 9); a.P(x, y + 2, "#ffb02a", 9); } }),
  };
  const supper = feast((a) => {
    a.area(2, 34, 107, 47, ["#c8b48a", "#bfa97e"], 0); for (let x = 2; x < 108; x += 15) { a.area(x, 34, x + 1, 47, "#a88a5a", 1); } for (let x = 2; x <= 107; x++) a.area(x, 43 + Math.round(2 * Math.sin(x * 0.21)), x, 45 + Math.round(2 * Math.sin(x * 0.21)), "#a8432f", 1);   // the upper room, a red cloth hung across it
    const H = ["#8a8078", "#4a2c18", "#1a1210", "#6a4420", "#cfc9ba", "#5a3a1e"], R = [["#c8a030", "#d0aa3a"], ["#3f6b3c", "#477544"], ["#a8432f", "#b04c38"], ["#4a6a9a", "#5272a2"], ["#7a3a5a", "#824262"], ["#b08040", "#b88848"]];
    [16, 31, 44, 66, 79, 94].forEach((x, i) => who(a, x, 18, 12, { hair: H[i], beard: i % 3 !== 1, robe: R[(i + 2) % 6] }));
    [9, 23, 37, 73, 87, 101].forEach((x, i) => who(a, x, 10, 12, { hair: H[(i + 3) % 6], beard: i % 2 === 0, robe: R[i], halo: i !== 4 }, 3));                                  // Judas has no halo, as in the old icons
    who(a, 55, 10, 17, LOOK.jesus, 6);
    a.area(4, 3, 105, 13, (x, y) => (y === 5 ? "#a8432f" : (x + (y >> 1)) % 12 === 0 ? "#d8ceb8" : "#f8f3e6"), 9); a.area(3, 14, 106, 16, "#fffdf6", 9);                         // the table and its white cloth
    for (const x of [13, 27, 41, 69, 83, 97]) { a.area(x - 2, 15, x + 2, 16, "#c98a4a", 10); a.area(x - 1, 17, x + 1, 17, "#dba05e", 10); }
    a.area(49, 15, 53, 16, "#dba05e", 10); a.area(50, 17, 52, 17, "#e6b070", 10); a.area(59, 15, 61, 15, LINE, 10); a.P(60, 16, LINE, 10); a.area(58, 17, 62, 20, LINE, 10); a.area(59, 20, 61, 20, "#6a1428", 10);
    arm(a, 50, 21, 50, 19, "#8a1c24", 11); arm(a, 60, 23, 59, 22, "#2a4f8f", 11); }, 110);

  const ALL = { "icon-christ-teacher": christ, "icon-saint-nicholas": nicholas, "icon-john-baptist": baptist, ...Object.fromEntries(Object.entries(FEASTS).map(([k, f]) => [`icon-${k}`, f])), "icon-mystical-supper": supper, ...Object.fromEntries(Object.entries(SAINTS).map(([k, f]) => [`icon-saint-${k}`, f])) };
  for (const [name, vox] of Object.entries(ALL)) { PROPS[name] = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.v ?? 0.02)); return { group }; }; PROPS[name].vox = vox; }

  /** One picture made from an icon's blocks: `S` dots for each, light along the top and left edges, shade beside whatever stands higher. */
  const made = new Map();                                                   // each icon is painted once, however many churches a lesson has
  const picture = (THREE, name, draw, S) => { if (!made.has(name)) made.set(name, paintPicture(THREE, draw(), S)); return made.get(name); };
  const paintPicture = (THREE, vox, S) => {
    const top = new Map(); let x0 = 1e9, x1 = -1e9, y1 = 0;
    for (const [x, y, z, c] of vox.m.values()) { const k = x * 1000 + y, t = top.get(k); if (!t || t[0] <= z) top.set(k, [z, c]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const W = x1 - x0 + 1, H = y1 + 1, data = new Uint8Array(W * S * H * S * 4), dots = new Uint8ClampedArray(data.buffer), z = (x, y) => top.get(x * 1000 + y)?.[0] ?? -1;
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      const t = top.get((x + x0) * 1000 + y); if (!t) continue; const n = parseInt(t[1].slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, up = z(x + x0, y + 1) > t[0], left = z(x + x0 - 1, y) > t[0];
      for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) {
        let k = 1; if (j === S - 1) k = up ? 0.62 : 1.1; else if (i === 0) k = left ? 0.7 : 1.06; else if (j === 0 || i === S - 1) k = 0.9; else if (up && j >= S - 2) k = 0.8;
        const o = ((y * S + j) * W * S + x * S + i) * 4; dots[o] = r * k; dots[o + 1] = g * k; dots[o + 2] = b * k; dots[o + 3] = 255; } }
    const tex = new THREE.DataTexture(data, W * S, H * S, THREE.RGBAFormat); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
    return { tex, W, H };
  };
  /** One painted icon as a flat picture `w` wide, its bottom edge at 0, facing us: for a wall or a stand. */
  Core.paintedIcon = (THREE, name, w, S = 4) => { const { tex, W, H } = picture(THREE, name, PROPS[name].vox, S), h = w * H / W, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.16, color: "#f4f0ea" })); m.position.y = h / 2; m.receiveShadow = true; const g = new THREE.Group(); g.add(m); return g; };
  Core.iconScreen = (THREE, scene) => {
    const Z = -2.83, box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); };
    const hang = (name, draw, w, x, y, S) => { const { tex, W, H } = picture(THREE, name, draw, S), h = w * H / W; box(w, h, 0.05, "#5a341c", x, y + h / 2, Z);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12, color: w > 1.5 ? "#b0a89c" : w < 1 ? "#dcd6cc" : "#f4f0ea" })); m.position.set(x, y + h / 2, Z + 0.029); m.receiveShadow = true; scene.add(m); };
    for (const x of [-3.025, -1.675, 1.675, 3.025]) { box(1.2, 1.82, 0.05, "#6e4526", x, 1.035, Z - 0.07); box(1.2, 0.8, 0.05, "#6e4526", x, 2.5, Z - 0.07); }                       // the carved wood behind them
    box(1.84, 0.8, 0.05, "#6e4526", 0, 2.5, Z - 0.07);
    [[nicholas, -3.025], [PROPS["theotokos-icon"].vox, -1.675], [christ, 1.675], [baptist, 3.025]].forEach(([draw, x]) => hang("big" + x, draw, 1.12, x, 0.36, 6));
    const row = ["annunciation", "nativity", "meeting", "theophany", "transfiguration", "crucifixion", "resurrection", "pentecost"], X = [-3.325, -2.725, -1.975, -1.375, 1.375, 1.975, 2.725, 3.325];
    row.forEach((k, i) => hang("icon-" + k, FEASTS[k], 0.57, X[i], 2.125, 8)); hang("supper", supper, 1.65, 0, 2.125, 8);
  };
})(typeof window !== "undefined" ? window : globalThis);
