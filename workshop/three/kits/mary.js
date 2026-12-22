// "Who Is Mary?" (believe-3d lesson 14, Dec 2026). Loaded after after-christmas, christmas, places-world, latin, the-cross, pentecost and how-we-live.
// Places and props only: the people are his.
//   SETS["mary-east-west"]  one hall with two shrines side by side, the same size: on the left an Eastern one (the icon of the
//                           Theotokos in a carved golden frame, an embroidered cloth over it, an oil lamp, thin candles), on the
//                           right a Roman Catholic one (a statue of Mary in a stone niche with twelve stars, stained glass,
//                           votive candles). Marks: east-1…east-3, west-1…west-3. Shots: wide, icon, statue.
//   SETS["mary-home"]       the house at Nazareth (after-christmas.js) with clay water jars inside, and an olive tree, a well and
//                           lavender outside its door. Extra shot: sky (room for a card above the people).
//   SETS["mary-heaven"]     heaven (places-world.js) with Mary beside Jesus. Marks: jesus, mary. Extra shots: sky, together.
//   SETS["mary-bethlehem"]  the cave at Bethlehem (christmas.js) with the swaddled baby (pentecost.js) for Mary's arms. Marks:
//                           mother (holding him: her pose must be `arms-crossed`), father. Extra shot: mother.
//   SETS["mary-cross"]      Good Friday (the-cross.js), its shots `wide` and `foot` a little lower and further back.
//   SETS["mary-room"]       the upper room (pentecost.js) with the extra shot ask.
//                           (`ask` and `ask-icon` in these sets: room on the screen for the answers of a question.)
//   PROPS["mary-statue"]    the statue of Mary by itself (`v`: the size of a block). Has a .vox.
//   PROPS["theotokos-icon"] the icon by itself (`v`: the size of a block). Has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const pick = (list, ...k) => list[Math.floor(hash(...k) * list.length)];
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, { cast, recv, rx, ry, rz, ...mo } = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };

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
    const face = (cx, cy, w, h, eye, z) => {                                // his face: a plain block face, two dark eyes with their shine, no mouth
      for (let x = -w; x <= w; x++) for (let y = -h; y <= h; y++) if (Math.abs(x) + Math.abs(y) < w + h - 1) put(cx + x, cy + y, z, y < -h + 2 ? SHADE : SKIN);
      for (const s of [-1, 1]) for (let i = 0; i < eye; i++) for (let j = 0; j < eye + 1; j++) put(cx + s * (Math.round(w * 0.5)) + i - (s < 0 ? eye - 1 : 0), cy + j - 1, z, i === (s < 0 ? 1 : 1) - 0 && j === eye ? "#ffffff" : EYE);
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

  // ───────── the statue of Mary: painted plaster, in as many blocks as the icon. A white dress with a blue sash, a blue mantle
  // over her head with a gold hem, her hands joined, on a low round base. His proportions: a big head, plain eyes, no mouth. ─────────
  const statueVox = () => {
    const solid = new Map(), K = (x, y, z) => x + "," + y + "," + z, set = (x, y, z, c) => solid.set(K(x, y, z), [x, y, z, c]);
    const WHITE = ["#f6f1e6", "#f1ebde", "#faf6ee"], FOLD = "#d9d0bf", BLUE = ["#4f7dbb", "#4a77b4", "#5583c1"], DEEP = "#3a6199", GOLD = "#e0b040", SKIN = "#e4b78e", SHADE = "#c8966c", HAIR = "#6b4528", EYE = "#2a1a10";
    const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
    for (let y = 0; y < 5; y++) { const r = y < 3 ? 15.5 : 14.3; for (let x = -16; x <= 16; x++) for (let z = -13; z <= 13; z++) if ((x / r) ** 2 + (z / (r * 0.8)) ** 2 <= 1) set(x, y, z, y === 3 ? GOLD : pick(["#e6dcc8", "#ddd2bc"], x >> 1, y, z >> 1)); }   // the base
    // the dress and the mantle, wide at the hem and narrow at the shoulders
    for (let y = 5; y <= 38; y++) {
      const k = (y - 5) / 33, rx = lerp(13.6, 10.6, k * 1.1), rz = lerp(9.8, 7.4, k * 1.2);
      for (let x = -17; x <= 17; x++) for (let z = -14; z <= 14; z++) {
        const ax = Math.abs(x), open = lerp(8.6, 4.6, k), inDress = (x / (rx - 1.6)) ** 2 + (z / (rz - 1.2)) ** 2 <= 1, inCloak = (x / rx) ** 2 + (z / rz) ** 2 <= 1;
        if (inCloak && (z < 0 || ax > open)) { const edge = z > 0 && ax <= open + 1, hem = y < 6; set(x, y, z, edge || hem ? GOLD : (x * 3 + z * 2 + 200) % 11 === 0 ? DEEP : pick(BLUE, x >> 1, y >> 2, z >> 1)); }
        else if (inDress) set(x, y, z, y === 5 ? GOLD : (ax === 3 || ax === 6) && y < 24 ? FOLD : pick(WHITE, x >> 1, y >> 1, z >> 1));
      }
    }
    // the head under the mantle: a rounded block, open at the front for her face
    const HY = 48;
    for (let x = -13; x <= 13; x++) for (let y = 36; y <= 62; y++) for (let z = -11; z <= 9; z++) {
      const q = (Math.abs(x) / 12.6) ** 3 + (Math.abs(y - HY - 0.5) / 13) ** 3 + (Math.abs(z + 1) / 10) ** 3; if (q > 1) continue;
      const f = Math.max(Math.abs(x) / 8.6, y > HY ? (y - HY) / 8.6 : (HY - y) / 8.2), g = (Math.min(1, Math.abs(x) / 8.6)) ** 4 + (Math.min(1, Math.abs(y - HY) / 8.6)) ** 4;
      if (z > 4 && f <= 1 && g <= 1.15) continue;
      if (z > 2 && y < HY - 7 && Math.abs(x) < 7) continue;                                                                      // open under her chin
      const edge = z === Math.max(...[9, 8, 7, 6, 5].filter((q2) => (Math.abs(x) / 12.6) ** 3 + (Math.abs(y - HY - 0.5) / 13) ** 3 + (Math.abs(q2 + 1) / 10) ** 3 <= 1)) && y > HY - 9 && (Math.abs(x) / 9.7) ** 4 + (Math.abs(y - HY) / 9.7) ** 4 <= 1.15;
      set(x, y, z, edge ? GOLD : (x * 2 + z * 3 + 300) % 13 === 0 && y < HY + 6 ? DEEP : pick(BLUE, x >> 1, y >> 2, z >> 1));
    }
    for (let x = -8; x <= 8; x++) for (let y = HY - 8; y <= HY + 8; y++) { if ((Math.abs(x) / 8.7) ** 4 + (Math.abs(y - HY) / 8.7) ** 4 > 1.15) continue;
      const parting = y > HY + 7 - Math.abs(x) * 0.0 || (Math.abs(x) >= 4 && y > HY + 5) || (Math.abs(x) >= 7 && y > HY + 1); for (let z = 2; z <= (parting ? 6 : 5); z++) set(x, y, z, parting ? HAIR : y < HY - 6 ? SHADE : SKIN); }
    for (const e of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) set((e < 0 ? -5 : 3) + i, HY - 2 + j, 5, i === 1 + (e > 0 ? 1 : 1) && j === 3 ? "#ffffff" : EYE);
    for (const e of [-1, 1]) for (let i = 0; i < 2; i++) set(e < 0 ? -6 + i : 5 + i, HY - 4, 5, "#e8b196");                                       // a little warmth on her cheeks
    // the sleeves from both sides, and her two hands joined and pointing up
    for (const e of [-1, 1]) for (let i = 0; i < 8; i++) for (let j = -2; j <= 2; j++) for (let l = -2; l <= 2; l++) { if (Math.abs(j) + Math.abs(l) > 3) continue; set(e * (11 - i), 22 + (i >> 1) + j, 6 + (i >> 1) + l, i > 6 ? GOLD : pick(WHITE, i, j, l)); }
    for (let y = 25; y <= 34; y++) { const w = y > 32 ? 1 : y > 30 ? 2 : 3; for (let x = -w; x <= w; x++) for (let z = 8; z <= 12 - (y > 31 ? 1 : 0); z++) set(x, y, z, x === 0 && z >= 11 ? SHADE : SKIN); }
    // a blue sash, tied, with its two ends hanging down the dress
    for (let y = 9; y <= 21; y++) for (const x of [-2, -1, 1, 2]) { let z = 13; while (z > 0 && !solid.has(K(x, y, z))) z--; set(x, y, z + 1, y < 11 ? GOLD : BLUE[y % 3]); }
    const v = new Vox();                                                    // only the blocks that can be seen
    for (const [x, y, z, c] of solid.values()) if ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([a, b, d]) => !solid.has(K(x + a, y + b, z + d)))) v.set(x, y, z, c);
    return v;
  };
  PROPS["mary-statue"] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(statueVox().mesh(THREE, spec?.v ?? 0.022)); return { group }; };
  PROPS["mary-statue"].vox = statueVox;

  // a jug of flowers: lilies and roses, the same on both sides
  const flowersVox = (seed) => {
    const v = new Vox(), P = [["#ffffff", "#f4eee0"], ["#e88aa8", "#f0a8bc"], ["#6a9ae0", "#8ab4ee"]];
    [3, 4, 5, 5, 4, 3, 3, 4].forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + 1) v.set(x, y, z, y === 3 ? "#d8a840" : y % 2 ? "#3f6aa8" : "#4674b4"); });
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = 1 + (i % 5) * 1.5, h = 11 + Math.floor(hash(i, seed) * 8) - (i % 5), fx = Math.round(Math.cos(a) * r), fz = Math.round(Math.sin(a) * r), [c, d] = P[(i + seed) % 3];
      for (let y = 8; y < h; y++) v.set(Math.round(fx * (y - 7) / (h - 7)), y, Math.round(fz * (y - 7) / (h - 7)), y % 3 ? "#4f8a45" : "#3f7638");
      for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) v.set(fx + x, h + y, fz + z, y ? d : c); v.set(fx, h, fz, "#f2c84a");
    }
    return v;
  };

  SETS["mary-east-west"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#2a2026");
    const box = boxer(THREE, scene), WZ = -2.6, V = 0.06, EX = -2.35, RX = 2.35, X1 = 80, YH = 78, flames = [];
    // the back wall in small blocks. East (left): painted plaster, a red hem below, a patterned band, a blue sky with gold stars.
    // West (right): courses of cut stone, with a pointed niche. A round stone pillar stands between the two.
    const wall = new Vox(), STONE = ["#d8ccb4", "#d0c4aa", "#e0d6c0", "#ccbfa4"], pointed = (x, y, cx, w, y0, y1) => { const dx = Math.abs(x + 0.5 - cx); if (y < y0 || dx > w) return false; return y <= y1 || Math.hypot(dx + w * 0.7, y - y1) <= w * 1.7; };
    const paint = (x, y) => {
        const u = ((x % 12) + 12) % 12, star = y > 30 && ((x + 200) % 12 === 5 || (x + 200) % 12 === 11) && y % 10 === ((x + 200) % 12 === 5 ? 3 : 8);
        return y < 2 ? "#5a3a2a" : y < 17 ? (y === 16 ? "#d8a840" : (x + 200 + (Math.round(Math.abs(((y * 0.5 + x) % 8 + 8) % 8 - 4)))) % 8 === 0 ? "#8a2430" : y < 5 && (x & 1) ? "#d8a840" : "#a02e3a")
          : y < 25 ? (y === 17 || y === 24 ? "#d8a840" : Math.abs(u - 5.5) + Math.abs(y - 20.5) < 3 ? "#e8c860" : Math.abs(u - 5.5) + Math.abs(y - 20.5) < 4.5 ? "#a02e3a" : "#f0e4c8")
            : star ? "#f0c860" : pick(["#2f4a86", "#2c457e", "#334f8e"], x >> 1, y >> 1);
    };
    const stone = (x, y) => { const row = Math.floor(y / 6), off = (row % 2) * 7; return y % 6 === 5 || (((x + off) % 14) + 14) % 14 === 13 ? "#b4a88e" : pick(STONE, Math.floor((x + off) / 14), row, 4); };
    for (let x = -X1; x < X1; x++) for (let y = 0; y < YH; y++) {
      if (x < 0) {
        wall.set(x, y, 0, paint(x, y));
      } else {
        if (pointed(x, y, RX / V, 12, 15, 39)) { wall.set(x, y, -5, y % 7 === 3 && x % 7 === 3 ? "#e8c860" : pick(["#8c3b46", "#863742", "#923f4a"], x >> 1, y >> 1)); continue; }
        const rim = pointed(x, y, RX / V, 14, 15, 39);
        wall.set(x, y, rim ? 1 : 0, rim ? ((x + y) % 5 === 0 ? "#b8a988" : "#efe6d2") : stone(x, y)); if (rim) for (let z = -4; z <= 0; z++) wall.set(x, y, z, "#ddd2ba");
      }
    }
    const wm = wall.mesh(THREE, V, { shadow: false }); wm.position.set(0, 0, WZ); wm.receiveShadow = true; scene.add(wm);
    // the side walls, plain and warm, and the floor: Eastern diamonds of red and cream, Western squares of gray and white
    for (const [side, rule] of [[-1, paint], [1, stone]]) { const w = new Vox(); for (let z = 0; z < 108; z++) for (let y = 0; y < YH; y++) w.set(0, y, z, rule(z - 80, y)); const m = w.mesh(THREE, V, { shadow: false }); m.position.set(side * 4.83 - V / 2, 0, WZ + V); m.receiveShadow = true; scene.add(m); }
    const floor = new Vox(); for (let x = -40; x < 40; x++) for (let z = 0; z < 54; z++) { if (x < 0) { const a = ((x + z) % 10 + 10) % 10, b = ((x - z) % 10 + 100) % 10; floor.set(x, 0, z, a === 0 || b === 0 ? "#c9a24a" : (Math.floor((x + z + 100) / 10) + Math.floor((x - z + 100) / 10)) & 1 ? "#9a4438" : "#dccbaa"); } else floor.set(x, 0, z, x % 6 === 5 || z % 6 === 5 ? "#8e8a84" : (Math.floor(x / 6) + Math.floor(z / 6)) & 1 ? "#a8a6a4" : "#e4e0d8"); }
    const fm = floor.mesh(THREE, 0.12, { shadow: false }); fm.position.set(0, -0.12, WZ + 0.03); fm.receiveShadow = true; scene.add(fm);
    // the pillar in the middle: a square foot, a round shaft, a carved top
    const pil = new Vox(); for (let y = 0; y < 78; y++) { const r = y < 4 ? 6 : y < 7 ? 5 : y > 68 ? 4 + (y - 68) * 0.4 : 3.7; for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) if (y < 4 ? Math.max(Math.abs(x), Math.abs(z)) <= r : Math.hypot(x, z) <= r) { if (y >= 4 && y < 70 && Math.hypot(x, z) < r - 1.6) continue; pil.set(x, y, z, y === 6 || y === 68 ? "#d8a840" : y > 68 && (Math.round(Math.atan2(z, x) * 4) & 1) ? "#cfc2a6" : pick(["#e6dcc6", "#e0d5bd"], x, y >> 2, z)); } }
    const pm = pil.mesh(THREE, V); pm.position.set(-V / 2, 0, WZ + 0.5); scene.add(pm);

    // ── East: the icon in its carved frame of gold, on a low stand with a cloth ──
    const IV = 0.0245, IY = 1.08, iz = WZ + 0.13, ic = iconMesh(THREE, IV); ic.position.set(EX, IY - 0.061, iz + 0.058); scene.add(ic);
    const fr = new Vox(), G = ["#d8a840", "#cc9a34", "#e4b850"];
    for (const s of [-1, 1]) for (let y = 0; y < 60; y++) for (let a = 0; a < 4; a++) for (let z = 0; z < 4; z++) { const x = s < 0 ? -27 + a : 23 + a, twist = (y + a + z * 2) % 6 < 2, cap = y < 4 || y > 55; if (!cap && (a === 0 || a === 3) && (z === 0 || z === 3)) continue; fr.set(x, y, z, cap ? G[2] : twist ? "#6e3a22" : G[(y >> 1) % 2]); }   // two twisted columns
    for (let x = -28; x < 28; x++) for (let y = 60; y < 84; y++) { const d = Math.hypot(x + 0.5, (y - 60) * 1.15); if (d > 28 || d < 20.5) { if (d < 20.5 && y < 62) for (let z = 0; z < 3; z++) fr.set(x, y, z, G[x & 1]); else if (d < 20.5) fr.set(x, y, 0, pick(["#8a1c28", "#94222e"], x, y)); continue; } const vine = Math.round(d + Math.sin(Math.atan2(y - 60, x) * 9) * 1.6) % 4 === 0; fr.set(x, y, 0, G[1]); fr.set(x, y, 1, G[1]); fr.set(x, y, vine ? 3 : 2, vine ? G[2] : "#8a3a26"); }
    for (let y = 66; y < 77; y++) fr.set(0, y, 1, G[2]), fr.set(-1, y, 1, G[2]); for (const [w, y] of [[2, 75], [5, 73]]) for (let x = -w; x < w; x++) fr.set(x, y, 1, G[2]); for (let x = -3; x < 3; x++) fr.set(x, 69 - Math.round((x + 3) / 3), 1, G[2]);   // the three-bar cross under the arch
    const frm = fr.mesh(THREE, 0.03, { mat: { emissive: new THREE.Color("#241804") } }); frm.position.set(EX, IY - 0.14, iz + 0.02); scene.add(frm);
    // the embroidered cloth over the top of the icon, its two ends hanging at the sides
    const cl = new Vox(), stitch = (x, y) => { const a = ((x % 6) + 6) % 6, b = y % 9; return b === 0 ? "#a82030" : Math.abs(a - 2.5) + Math.abs(b - 4.5) < 2.2 ? "#c02a38" : Math.abs(a - 2.5) + Math.abs(b - 4.5) < 3 && b > 4 ? "#2a2a30" : null; };
    for (const s of [-1, 1]) for (let a = 0; a < 9; a++) for (let y = 0; y < 62; y++) { const x = s * (28 + a) - (s < 0 ? 0 : 1); cl.set(x, y, a % 3 === 1 ? 1 : 0, y < 2 ? (a & 1 ? "#f8f4ea" : "#a82030") : y < 30 ? stitch(a, y) || "#f8f4ea" : "#f8f4ea"); }
    for (let x = -36; x < 36; x++) { const y = 62 + Math.round(4.5 * Math.cos(x / 36 * 1.57)); for (let k = 0; k < 7; k++) cl.set(x, y + k - 5, 2 + (k > 3 ? 1 : 0), k === 1 || k === 5 ? "#a82030" : "#f8f4ea"); }
    const cm = cl.mesh(THREE, 0.027); cm.position.set(EX + 0.0015, IY + 0.1225, iz + 0.127); scene.add(cm);
    // the shelf under it, with a cloth, two jugs of flowers, and a red oil lamp before the icon
    const shelf = (cx, top, front) => { box(2.0, 0.1, 0.62, top, cx, 0.86, WZ + 0.42); box(1.84, 0.78, 0.5, front, cx, 0.42, WZ + 0.38); };
    shelf(EX, "#7a4e2c", "#5e3a1e");
    box(1.5, 0.02, 0.64, "#f8f4ea", EX, 0.92, WZ + 0.42, { cast: false }); { const h = new Vox(); for (let x = -25; x < 25; x++) for (let y = 0; y < 13; y++) h.set(x, y, 0, stitch(x + 60, y) || "#f8f4ea"); const hm = h.mesh(THREE, 0.03, { shadow: false }); hm.position.set(EX, 0.55, WZ + 0.755); scene.add(hm); }
    for (const [cx, s] of [[EX, -1], [EX, 1], [RX, -1], [RX, 1]]) { const f = flowersVox(s > 0 ? 1 : 2).mesh(THREE, 0.026); f.position.set(cx + s * 0.82, 0.93, WZ + 0.5); scene.add(f); }
    const flame = (x, y, z, s = 1) => { const f = box(0.028 * s, 0.06 * s, 0.028 * s, "#ffcf6a", x, y + 0.03 * s, z, { cast: false, emissive: new THREE.Color("#ff9a2a") }); flames.push(f); return f; };
    box(0.1, 0.03, 0.1, "#d8a840", EX, 0.945, WZ + 0.62); box(0.075, 0.075, 0.075, "#c0202c", EX, 0.998, WZ + 0.62, { emissive: new THREE.Color("#7a1016") }); flame(EX, 1.036, WZ + 0.62, 0.9);
    // a brass stand of thin beeswax candles before it
    const stand = (cx) => { box(0.34, 0.04, 0.34, "#a8802a", cx, 0.02, WZ + 1.2); box(0.06, 0.5, 0.06, "#c9a640", cx, 0.29, WZ + 1.2); };
    stand(EX); box(0.62, 0.05, 0.34, "#c9a640", EX, 0.555, WZ + 1.2); for (let i = 0; i < 10; i++) { const x = EX - 0.24 + (i % 5) * 0.12, z = WZ + 1.12 + (i > 4 ? 0.16 : 0), h = 0.15 + hash(i, 3) * 0.07; box(0.022, h, 0.022, "#f2dfa8", x, 0.58 + h / 2, z, { cast: false }); flame(x, 0.58 + h, z, 0.7); }

    // ── West: the statue of Mary in the niche, twelve gold stars, stained glass on both sides ──
    box(2.0, 0.1, 0.62, "#e8e0d0", RX, 0.86, WZ + 0.42); box(1.84, 0.78, 0.5, "#cbbfa6", RX, 0.42, WZ + 0.38); for (const x of [-0.6, 0, 0.6]) { box(0.42, 0.5, 0.02, "#ddd3bd", RX + x, 0.43, WZ + 0.642, { cast: false }); box(0.05, 0.3, 0.02, "#d8a840", RX + x, 0.43, WZ + 0.655, { cast: false }); box(0.2, 0.05, 0.022, "#d8a840", RX + x, 0.48, WZ + 0.656, { cast: false }); }
    const SZ = WZ + 0.3, SY = 1.19, SV = 0.0225;
    box(0.86, 0.24, 0.62, "#e2d8c4", RX, 1.07, SZ + 0.03); box(0.94, 0.05, 0.7, "#d8a840", RX, 0.936, SZ + 0.035);
    const sm = statueVox().mesh(THREE, SV, { material: new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 22, specular: new THREE.Color("#2c2a28") }) }); sm.position.set(RX - SV / 2, SY, SZ + 0.02); scene.add(sm);
    const starM = new THREE.MeshPhongMaterial({ color: "#f0c040", emissive: "#7a560a", shininess: 60 }), sg = new THREE.BoxGeometry(0.034, 0.034, 0.034);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = new THREE.Mesh(sg, starM); m.position.set(RX + Math.cos(a) * 0.56 + dx * 0.034, SY + 1.1 + Math.sin(a) * 0.56 + dy * 0.034, WZ - 0.2); scene.add(m); } }
    for (const [s, k] of [[-1, "chalice"], [1, "dove"]]) {
      const w = PROPS[`latin-window-side-${k}`].vox().mesh(THREE, 0.062, { mat: { emissive: new THREE.Color("#5a5a66") }, shadow: false }); w.position.set(RX + s * 1.62, 1.12, WZ + 0.05); scene.add(w);
    }
    // the votive candles in their colored glasses
    stand(RX); const CUP = ["#d63c48", "#2d6ec8", "#e4ae30", "#3f9a5a"]; for (const [y, z] of [[0.555, 0.08], [0.68, -0.12]]) box(0.72, 0.05, 0.2, "#4b5362", RX, y, WZ + 1.2 + z); box(0.6, 0.12, 0.06, "#414854", RX, 0.62, WZ + 1.08);
    for (let i = 0; i < 10; i++) { const up = i > 4, x = RX - 0.28 + (i % 5) * 0.14, y = up ? 0.705 : 0.58, z = WZ + (up ? 1.08 : 1.28), c = CUP[(i * 3) % 4]; box(0.075, 0.085, 0.075, c, x, y + 0.0425, z, { cast: false, emissive: new THREE.Color(c).multiplyScalar(0.45) }); flame(x, y + 0.085, z, 0.75); }

    scene.add(new THREE.HemisphereLight("#fff4e2", "#7a6450", 0.72));
    const key = new THREE.DirectionalLight("#fff0d8", 0.42); key.position.set(0.6, 9, 4.5); key.target.position.set(0, 0, -1.4); key.castShadow = true; Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 }); scene.add(key, key.target);
    const glows = [EX, RX].map((x) => { const l = new THREE.PointLight("#ffcf8a", 0.45, 3.4, 1.5); l.position.set(x, 1.5, WZ + 1.7); scene.add(l); return l; });
    return {
      marks: {
        "east-1": { pos: [-3.55, 0, -0.75], face: 1.45 }, "east-2": { pos: [-2.75, 0, 0.2], face: 2.3 }, "east-3": { pos: [-1.1, 0, -0.75], face: -1.45 },
        "west-1": { pos: [1.1, 0, -0.75], face: 1.45 }, "west-2": { pos: [2.75, 0, 0.2], face: -2.3 }, "west-3": { pos: [3.55, 0, -0.75], face: -1.45 },
      },
      solids: [[EX, WZ + 0.42, 2.0, 0.62, 0.95], [RX, WZ + 0.42, 2.0, 0.62, 0.95], [EX, WZ + 1.2, 0.62, 0.34, 0.8], [RX, WZ + 1.2, 0.72, 0.4, 0.8], [0, WZ + 0.5, 0.72, 0.72, 4]],
      solidNames: ["the icon's stand", "the statue's stand", "the candle stand", "the candle rack", "the pillar"],
      shots: {
        wide: { pos: [0, 1.75, 6.5], look: [0, 1.4, -2.0] },
        icon: { pos: [EX + 0.25, 1.75, 0.75], look: [EX, 1.72, -2.4] },
        "ask-icon": { pos: [EX - 0.6, 2.05, 0.95], look: [EX - 0.95, 1.86, -2.4] },   // the icon to the right, room for the answers on the left
        ask: { pos: [0, 2.3, 6.5], look: [0, 0.6, -2.0] },                               // everyone's heads above the row of answers
        statue: { pos: [RX - 0.25, 1.85, 0.8], look: [RX, 1.7, -2.4] },
      },
      tick(t, idle) { flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 10 + i * 1.7) * 0.16; }); glows.forEach((l, i) => { l.intensity = 0.45 + Math.sin(idle * 7.3 + i * 2) * 0.04; }); },
    };
  };

  // ───────── the house at Nazareth, with his library's jars, tree, well and lavender (reused from How We Live) ─────────
  SETS["mary-home"] = function (THREE, scene, opts) {
    const base = SETS["nazareth-home"](THREE, scene, opts);
    const near = (o, x, z) => o.isMesh && Math.abs(o.position.x - x) < 0.02 && Math.abs(o.position.z - z) < 0.02;
    const old = [[1.9, -1.55], [1.9, -1.1], [0.8, -4.0], [1.9, -4.6], [1.5, -4.6], [2.3, -4.6]];       // the plain box jars, well and tree make room for the detailed ones
    [...scene.children].filter((o) => old.some(([x, z]) => near(o, x, z))).forEach((o) => scene.remove(o));
    const add = (kit, x, z, s, ry = 0) => { const g = PROPS[kit](THREE, {}).group; g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = ry; scene.add(g); };
    add("water-jar", 1.86, -1.5, 0.6, 0.3); add("water-jar", 1.9, -0.95, 0.42, 1.2);
    add("garden-well", 0.85, -4.7, 0.9, 0.2); add("olive-tree", 2.5, -5.4, 1, 0.5); add("lavender", 1.95, -3.2, 0.7, 0.1);
    return { ...base, shots: { ...base.shots, sky: { pos: [0.05, 1.25, 5.4], look: [0, 1.4, -1.2] }, yes: { pos: [0.0, 0.8, 3.1], look: [-0.1, 0.62, -0.4] }, ask: { pos: [0.0, 1.0, 3.7], look: [-0.1, 0.27, -0.4] } } };
  };

  // ───────── heaven: Mary beside Jesus, the saints around them ─────────
  // (the light beyond the gate is a clear blue sky here, so the halos are seen against it)
  SETS["mary-heaven"] = function (THREE, scene, opts) {
    const base = SETS.heaven(THREE, scene, opts), at = (x, y, z, face) => ({ pos: [x, y, z], face });
    scene.children.filter((o) => o.isMesh && o.geometry.type === "PlaneGeometry").forEach((o) => o.material.color.set("#5f9be0"));
    scene.children.forEach((o) => { if (o.isHemisphereLight || o.isDirectionalLight) o.intensity *= 0.86; });
    return {
      ...base,
      marks: { ...base.marks, jesus: at(-0.72, 0, -2.2, 0.12), mary: at(0.72, 0, -2.1, -0.3), "saint-l2": at(-2.45, 0.3, -1.7, 0.4), "saint-r2": at(2.45, 0.3, -1.7, -0.4), "saint-l3": at(-3.6, 0.6, -1.7, 0.45), "saint-r3": at(3.6, 0.6, -1.7, -0.45) },
      shots: { ...base.shots, sky: { pos: [0.3, 1.9, 7.0], look: [0, 2.25, -4.0] }, together: { pos: [0.15, 1.6, 5.5], look: [0, 1.0, -2.4] } },
    };
  };

  // ───────── the cave at Bethlehem (christmas.js): Mary holds her Child ─────────
  SETS["mary-bethlehem"] = function (THREE, scene, opts) {
    const base = SETS["bethlehem-cave"](THREE, scene, opts), AT = [-0.72, -0.1], TURN = 0.22, B = 0.15;
    // her Child, her two sleeves and her two hands under him, in one piece against her body (her pose is `arms-crossed`, so her
    // own arms come round behind him). It dips with her: every figure bobs one block on the same 0.6 s step (core.js, pose()).
    const arms = new THREE.Group(), put = boxer(THREE, arms), m = PROPS["swaddled-baby"].vox().mesh(THREE, 0.0185, { mat: { emissive: new THREE.Color("#3a352c") } });
    m.rotation.z = -0.12; m.position.set(-0.075, 0.45, 0.335); arms.add(m);
    for (const s of [-1, 1]) { put(0.13, 0.14, 0.2, "#ffd75e", s * 0.275, 0.335, 0.255); put(0.15, 0.1, 0.14, "#d8a878", s * 0.165, 0.292, 0.375); put(0.15, 0.06, 0.05, "#d8a878", s * 0.165, 0.345, 0.465); }
    arms.position.set(AT[0], 0, AT[1]); arms.rotation.y = TURN; scene.add(arms);
    const soft = new THREE.PointLight("#ffdcae", 0.55, 5, 1.2); soft.position.set(0.1, 1.5, 2.0); scene.add(soft);   // so their faces are easy to see
    return { ...base, marks: { ...base.marks, mother: { pos: [AT[0], 0, AT[1]], face: TURN }, father: { pos: [0.68, 0, -0.25], face: -0.5 } },
      shots: { ...base.shots, cave: { pos: [0.1, 1.5, 5.6], look: [0, 1.15, -0.9] }, mother: { pos: [0.05, 1.3, 3.6], look: [0, 0.56, -0.4] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); arms.position.y = -B * (Math.floor(idle / 0.6) % 2); } };
  };

  // ───────── Good Friday (the-cross.js), seen so that everyone stands above the words ─────────
  SETS["mary-cross"] = function (THREE, scene, opts) {
    const base = SETS["good-friday"](THREE, scene, opts);
    return { ...base, shots: { ...base.shots, wide: { pos: [-1.9, 1.9, 7.6], look: [-2.25, 1.55, -2.8] }, foot: { pos: [-2.3, 1.45, 5.0], look: [-2.35, 0.75, 0.0] } } };
  };

  // ───────── the upper room (pentecost.js), with a shot that keeps every face above a row of answers ─────────
  SETS["mary-room"] = function (THREE, scene, opts) {
    const base = SETS["pentecost-room"](THREE, scene, opts), w = base.shots.wide;
    return { ...base, shots: { ...base.shots, ask: { pos: [w.pos[0], w.pos[1] + 0.35, w.pos[2]], look: [w.look[0], w.look[1] - 1.0, w.look[2]] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
