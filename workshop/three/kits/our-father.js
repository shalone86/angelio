// "The Our Father" (pray-3d lesson 4, Dec 2026). Loaded last, after life-of-jesus and how-we-live (its fine-block tools), the-church (the
// parish church) and risen (his Byzantine church). Places and props only: the people are his.
//   SETS["our-father-hill"]  the hill by the lake (how-we-live.js `beatitude-hill`) with the crowd turned so we see their faces. Marks:
//                            jesus, h1..h5 (standing), k1..k4 (children in front). Shots: wide, card, jesus.
//   SETS["world-hill"]       one green hill with homes from four lands on it (Mexico, Ukraine, Kenya, Korea), an Eastern and a Roman Catholic
//                            church at the top, and one path that joins them all: people of every land praying "our" Father. Marks: b1..b7
//                            (grown-ups, the back row), f1..f6 (children in front), east, latin (the churches). Shots: wide, near, card.
//                            Part world.evening: the sun goes down behind the hill, everything turns gold, the windows light up.
//   SETS["altar-close"]      the altar at Mass (the-church.js `one-faith-latin`). Extra shot: altar (the priest and the gifts).
//   SETS["our-father-churches"]  ways-to-pray.js `east-west-prayer` with its shots a little further back.
//   SETS["bread-supper"]     the family supper (believe.js) with a great braided loaf in the middle of the table.
//   PROPS["adobe-house"], PROPS["thatched-cottage"], PROPS["round-hut"], PROPS["tiled-hanok"]: the four homes. PROPS["flower-knoll"], PROPS["braided-loaf"],
//                            PROPS["bread-table"] (the loaf on its table): for the lesson's picture. Each has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, aside, mix, pick, treeVox, cypressVox, sun, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n;
  const soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const V = 0.05;

  // ───────── four homes, 5 cm a block. The front wall's face is at z 0, the middle at x 0, the floor at y 0 ─────────
  // Each one is drawn into `v` (set(x, y, z, color)); glass goes into `g`, so it can light up in the evening.
  const tools = (v, g) => {
    const box = (x0, y0, z0, x1, y1, z1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); };
    /** Four walls two blocks thick, with holes where `hole(x, y)` says so in the front. */
    const walls = (X, D, H, tone, hole) => { for (let y = 0; y < H; y++) { for (let x = -X; x <= X; x++) for (const z of [-1, -2]) { if (!hole(x, y)) v.set(x, y, z, tone(x, y, z)); } for (let x = -X; x <= X; x++) v.set(x, y, -D, tone(x, y, 7)); for (let z = -D; z <= -1; z++) for (const s of [-1, 1]) v.set(s * X, y, z, tone(z, y, s)); } };
    const glass = (x0, y0, x1, y1, bars) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) bars(x - x0, y - y0) ? v.set(x, y, -2, bars(x - x0, y - y0)) : g.set(x, y, -2, pick(["#a8d0e4", "#9cc6de", "#b6daea"], x >> 1, y >> 1)); };
    return { box, walls, glass };
  };

  // Mexico: warm adobe with a stepped top, beams that stick out, a blue door, bougainvillea, a row of cut-paper flags
  function adobe(v, g) {
    const { box, walls, glass } = tools(v, g), X = 32, D = 40, H = 36, CLAY = ["#e09a56", "#da9250", "#e6a462", "#d68c4a"], BLUE = ["#2f6fae", "#2a66a2", "#3579ba"];
    const door = (x, y) => Math.abs(x + 9) <= 10 && (y < 21 || Math.hypot(x + 9, y - 21) < 10.4), win = (x, y) => x >= 11 && x <= 23 && y >= 13 && y <= 26;
    walls(X, D, H, (x, y) => (y < 6 ? pick(["#b8482e", "#b0422a", "#c05034"], x >> 2, y >> 1) : pick(CLAY, x >> 2, y >> 1)), (x, y) => door(x, y) || win(x, y));
    for (let x = -X; x <= X; x++) { const up = Math.abs(x) > 24 ? 6 : Math.abs(x) < 9 ? 5 : 2; box(x, H, -3, x, H + up, -1, (a, y) => (y === H + up ? "#f4e2c0" : pick(CLAY, a >> 2, y >> 1))); }
    for (let z = -D; z < -3; z++) for (const s of [-1, 1]) box(s * X, H, z, s * X, H + (z < -D + 6 ? 6 : 2), z, (a, y) => pick(CLAY, z >> 2, y >> 1)); box(-X, H, -D, X, H + 3, -D, CLAY[1]); box(-X + 1, H - 1, -D + 1, X - 1, H - 1, -3, "#c8a878");
    for (let i = 0; i < 9; i++) { const x = -28 + i * 7; box(x, H - 4, 0, x + 1, H - 3, 3, (a, b, c) => (c === 3 ? "#a8784a" : "#6e4526")); }                                                    // the roof beams
    for (let x = -21; x <= 3; x++) for (let y = 0; y <= 34; y++) { const X9 = Math.abs(x + 9), d = y < 21 ? X9 : Math.hypot(x + 9, y - 21); if (d > 10.4 && d <= 12.4) box(x, y, 0, x, y, 0, pick(["#f6ead0", "#efe0c0"], x >> 1, y >> 2)); if (d <= 10.4) { const e = d > 9 || X9 < 1, k = mod(x + 9, 5) === 0 || mod(y, 11) === 0; v.set(x, y, -2, e ? "#1f4f80" : k ? "#255a90" : pick(BLUE, x >> 2, y >> 2)); } }
    v.set(-7, 13, -1, "#f0c850"); v.set(-11, 13, -1, "#f0c850"); box(-21, 0, 0, 3, 1, 5, (x, y, z) => pick(["#c8b490", "#bca884", "#d2c09c"], x >> 2, z >> 1));
    box(9, 11, 0, 25, 12, 1, "#f6ead0"); box(9, 27, 0, 25, 28, 0, "#f6ead0"); for (const x of [9, 10, 24, 25]) box(x, 13, 0, x, 26, 0, "#f6ead0"); glass(11, 13, 23, 26, (a, b) => (a === 6 || b === 7 ? "#7a4a2a" : null));
    for (let x = 10; x <= 24; x++) { box(x, 8, 1, x, 10, 4, mix("#b8683a", 0.06)); if (x % 2) box(x, 11, 2, x, 11 + (x % 3), 3, pick(LEAF, x, 1)); if (x % 3 === 0) box(x, 13, 2, x + 1, 14, 4, x % 2 ? "#e8574a" : "#f6c83a"); }
    for (let i = 0; i < 240; i++) { const t = hash(i, 1), y = 4 + t * 38, x = -X + 1 + (hash(i, 2) - 0.5) * 9 + (y > 28 ? hash(i, 3) * 26 * soft((y - 28) / 8) : 0), z = hash(i, 4) * 2.6; box(Math.round(x), Math.round(y), Math.round(z), Math.round(x) + 1, Math.round(y) + 1, Math.round(z), hash(i, 5) > 0.42 ? pick(["#e0409a", "#d0308a", "#f060b0"], i, 6) : pick(LEAF, i, 7)); }   // the bougainvillea
    const nopal = (cx, cz, s) => { box(cx - 4, 0, cz - 3, cx + 4, 5, cz + 3, (x, y) => (y === 5 ? "#a85a30" : y === 2 ? "#e8c25a" : "#c0683a")); for (const [a, b, r] of [[0, 11, 5], [-4, 18, 4], [4, 17, 4], [6, 23, 3], [-6, 24, 3], [0, 21, 3]]) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) if (Math.hypot(x, y * 0.85) <= r) { v.set(cx + a * s + x, b + y, cz, pick(["#5a9a5a", "#4f8e50", "#66a866"], x >> 1, y >> 1, b)); v.set(cx + a * s + x, b + y, cz - 1, "#4f8e50"); } for (const [a, b] of [[6, 27], [-6, 28], [-4, 23], [0, 25]]) box(cx + a * s, b, cz - 1, cx + a * s + 1, b + 1, cz, "#f0506a"); };
    nopal(27, 6, 1);
  }

  // Ukraine: whitewashed walls, a deep roof of thatch, blue shutters with painted flowers, a wattle fence with sunflowers
  function cottage(v, g) {
    const { box, walls, glass } = tools(v, g), X = 34, D = 38, H = 31, WHITE = ["#fbf8f0", "#f6f2e8", "#fefcf6"], STRAW = ["#cfa95c", "#c49d50", "#dab66a", "#b98f46"];
    const wins = [[-26, -15], [15, 26]], door = (x, y) => Math.abs(x) <= 10 && y < 28, win = (x, y) => y >= 11 && y <= 22 && wins.some(([a, b]) => x >= a && x <= b);
    walls(X, D, H, (x, y) => (y < 5 ? pick(["#5a86b8", "#547eb0", "#628ec0"], x >> 2, y >> 1) : y === 5 ? "#3f6a9c" : pick(WHITE, x >> 2, y >> 2)), (x, y) => door(x, y) || win(x, y));
    for (const [a, b] of wins) { glass(a, 11, b, 22, (p, q) => (p === 5 || p === 6 || q === 6 ? "#fbf8f0" : null)); box(a - 1, 10, 0, b + 1, 10, 1, "#3a6ea8"); box(a - 1, 23, 0, b + 1, 24, 0, "#3a6ea8"); for (const [p, q] of [[a - 6, a - 1], [b + 1, b + 6]]) for (let x = p; x <= q; x++) for (let y = 11; y <= 22; y++) { const e = x === p || x === q || y === 11 || y === 22, u = Math.abs(x - (p + q) / 2) + Math.abs(y - 16.5); box(x, y, 0, x, y, 0, e ? "#2f5e94" : u < 1.6 ? "#f6d04a" : u < 3.2 ? "#e8574a" : "#4a80ba"); } }
    for (let x = -12; x <= 12; x++) for (let y = 0; y <= 29; y++) if (Math.abs(x) > 10 || y > 27) box(x, y, 0, x, y, 0, "#3a6ea8"); else v.set(x, y, -2, Math.abs(x) < 1 || y % 9 === 0 ? "#6a4426" : pick(["#8f6038", "#875a33", "#98683e"], x >> 1, y >> 3)); v.set(5, 13, -1, "#e8c25a"); box(-13, 0, 0, 13, 1, 5, (x, y, z) => pick(["#c4b698", "#b8aa8c", "#d0c2a4"], x >> 2, z >> 1));
    for (let k = 0; k < 30; k++) { const hx = X + 6 - Math.round(k * 0.62), z0 = 6 - Math.round(k * 0.86), z1 = -D - 6 + Math.round(k * 0.86); for (let x = -hx; x <= hx; x++) for (let z = z1; z <= z0; z++) { if (hx - Math.abs(x) > 2 && z0 - z > 2 && z - z1 > 2 && k < 28) continue; if (k === 0 && hash(x, z, 4) < 0.35) continue; const lip = z0 - z <= hx - Math.abs(x) ? x : z; v.set(x, H - 2 + k, z, k % 8 === 7 ? "#a87f3c" : pick(STRAW, lip, k >> 2)); } }   // the thatch, tied in rows
    for (let x = -22; x <= 22; x++) box(x, H + 27, -D / 2 - 1, x, H + 29, -D / 2 + 1, pick(["#a87f3c", "#b98f46"], x >> 1, 1)); for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) for (let k = -3; k < 5; k++) v.set(i * 7 + k * s, H + 28 + k, -D / 2 + 2, "#7a5a30");
    box(16, H + 14, -26, 22, H + 32, -20, (x, y, z) => (y > H + 30 ? "#c8c0b0" : pick(["#f4efe2", "#ece6d6"], x >> 1, y >> 1, z >> 1)));                                                     // the chimney
    for (let x = -36; x <= -14; x++) box(x, 0, 14, x, 11, 14, (a, y) => (mod(a, 6) === 0 ? "#6e4a28" : mod(y + (Math.floor(a / 6) & 1) * 2, 4) < 2 ? "#9a7040" : "#86603a")); for (let x = -36; x <= -14; x += 6) box(x, 12, 14, x, 14, 14, "#6e4a28");   // the wattle fence
    for (const [x, h] of [[-33, 25], [-27, 30], [-20, 23], [-15, 27]]) { box(x, 0, 11, x, h, 11, "#4f8a44"); for (const [d, y] of [[1, 9], [-1, 13], [1, 17]]) box(d > 0 ? x + 1 : x - 3, y, 11, d > 0 ? x + 3 : x - 1, y + 1, 12, "#5f9a50"); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d <= 4.3) v.set(x + a, h + 1 + b, 12, d < 2 ? "#6a4222" : (a + b) & 1 ? "#f6c430" : "#ffd84a"); if (d < 1.6) v.set(x + a, h + 1 + b, 13, "#5a381c"); } }
  }

  // Kenya: a round house of red clay with a painted band, a tall cone of grass, clay jars by the door
  function hut(v, g) {
    const R = 27, H = 28, CLAY = ["#c07a48", "#b87242", "#c88450", "#b06a3c"], GRASS = ["#cdb06a", "#c2a45e", "#d8bc78", "#b69650"], { box } = tools(v, g), Z = -R;
    for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d > R + 0.4 || d < R - 1.8) continue; const a = Math.atan2(x, z), u = Math.round((a / Math.PI) * 60), dr = Math.abs(x) <= 10 && z > 0, wn = Math.abs(Math.abs(a) - 0.95) < 0.17 && z > 0;
      for (let y = 0; y < H; y++) { if (dr && y < 25) continue; if (wn && y > 12 && y < 21) { if (d < R - 0.6) g.set(x, y, Z + z, "#a8d0e4"); continue; } const p = mod(u, 10), q = y - 5, tri = q >= 0 && q < 8 && Math.abs(p - 5) <= q * 0.6; let c = pick(CLAY, u >> 1, y >> 2); if (y < 3) c = "#7a4428"; if (y === 4 || y === 13) c = "#f6ecd6"; if (y >= 5 && y < 13) c = tri ? "#f2e6cc" : p === 0 ? "#2e2420" : "#8a3a24"; if (wn && (y === 12 || y === 21)) c = "#5a3822"; v.set(x, y, Z + z, c); } }
    for (let y = 0; y < 25; y++) for (let x = -12; x <= 12; x++) { const zf = Math.round(Math.sqrt(R * R - 100)) + Z; if (Math.abs(x) > 10 || y > 23) box(x, y, zf, x, y, zf + 2, "#5a3822"); else { const dm = Math.abs(mod(x, 10) - 5) + Math.abs(mod(y, 12) - 6); v.set(x, y, zf - 1, Math.abs(x) < 1 ? "#4a2e1a" : dm < 2 ? "#f0c04a" : dm < 4 ? "#a8402a" : pick(["#8a5a34", "#82532f"], x >> 1, y >> 3)); } } v.set(4, 12, Z + 26, "#e8c25a");
    for (let k = 0; k <= 38; k++) { const r = 35 * (1 - k / 40) ** 0.92 + 1; for (let x = -36; x <= 36; x++) for (let z = -36; z <= 36; z++) { const d = Math.hypot(x, z); if (d > r || d < r - 2.6) continue; if (k === 0 && hash(x, z) < 0.4) continue; v.set(x, H - 3 + k, Z + z, k % 9 === 8 ? "#9a7a3c" : pick(GRASS, Math.round(Math.atan2(x, z) * 16), k >> 2)); } }
    for (let y = 0; y < 5; y++) box(-2 + (y > 2 ? 1 : 0), H + 35 + y, Z - 2, 2 - (y > 2 ? 1 : 0), H + 35 + y, Z + 2, "#8a4a2a");
    const jar = (cx, cz, r, c) => { for (let y = 0; y <= r * 2 + 3; y++) { const w = y < r * 2 ? r * Math.sin((0.18 + (y / (r * 2)) * 0.72) * Math.PI) + 0.4 : y === r * 2 + 3 ? r * 0.62 : r * 0.42; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.hypot(x, z) <= w) v.set(cx + x, y, cz + z, y === r || y === r + 2 ? "#f2e6cc" : y === r + 1 ? "#2e2420" : pick(c, x, y)); } };
    jar(19, 6, 5, ["#b8643a", "#ae5c34"]); jar(27, 1, 4, ["#8a4428", "#824024"]); jar(-20, 5, 4, ["#c07a48", "#b87242"]);
  }

  // Korea: a hanok on a stone base: dark wooden posts, white walls, paper doors, a curved roof of gray tiles
  function hanok(v, g) {
    const { box } = tools(v, g), X = 37, D = 34, B = 6, H = 27, POST = ["#7a4a30", "#70432a", "#845236"], TILE = ["#5c646e", "#545c66", "#66707a", "#4e5660"], posts = [-37, -13, 11, 35];
    box(-X - 5, 0, -D - 3, X + 5, B - 1, 6, (x, y, z) => (mod(x + (y >> 1) * 5, 11) === 0 || mod(y, 3) === 0 ? "#a09a90" : pick(["#c0b9ac", "#b6afa2", "#cac3b6"], x >> 3, y >> 1, z >> 3))); box(-10, 0, 7, 10, 2, 11, mix("#b6afa2", 0.05));
    for (let y = B; y < B + H; y++) { for (let z = -D; z <= -2; z++) for (const s of [-X, X]) v.set(s, y, z, mod(z, 11) === 0 || y > B + H - 4 ? POST[1] : "#f6f0e2"); for (let x = -X; x <= X; x++) v.set(x, y, -D, "#f0ead8"); }
    for (let x = -X; x <= X; x++) for (let y = B; y < B + H; y++) { const beam = y > B + H - 4 || y < B + 2, mid = x > -11 && x < 11, h = y - B; if (beam) { box(x, y, -3, x, y, -1, pick(POST, x >> 3, y)); continue; }
      const p = mod(x - (mid ? 0 : 1), mid ? 11 : 12), fr = mid ? p === 0 : h < 9; if (!mid && h < 9) { v.set(x, y, -2, h === 8 ? POST[1] : pick(["#f8f2e4", "#f2ecdc"], x >> 2, y >> 1)); continue; }                    // white plaster under the windows
      const lat = fr || mod(x, 3) === 0 || mod(h, 5) === 3; lat ? v.set(x, y, -2, fr ? POST[1] : "#a87a50") : g.set(x, y, -2, "#fbf4e0"); }                                                                  // paper on a wooden lattice
    for (const x of posts) box(x, B, -3, x + 2, B + H - 1, 0, pick(POST, x, 1)); v.set(-1, B + 12, -1, "#e8c25a"); v.set(1, B + 12, -1, "#e8c25a");
    const RX = X + 11, zc = -D / 2, RZ = D / 2 + 10, top = (x, z) => { const u = Math.abs(z - zc) / RZ, e = Math.abs(x) / RX; return Math.round(B + H + 21 * (1 - u) ** 1.35 + 7 * e ** 3.2 * (0.35 + 0.65 * u)); };
    for (let x = -RX; x <= RX; x++) for (let z = Math.round(zc - RZ); z <= Math.round(zc + RZ); z++) { const y = top(x, z), edge = z === Math.round(zc + RZ) || z === Math.round(zc - RZ), rib = mod(x, 4) < 2; for (let k = edge ? -2 : -3; k <= 0; k++) v.set(x, y + k, z, edge ? (rib ? "#c8ccd0" : "#4a525c") : k < -1 ? "#7a4a30" : pick(TILE, x >> 2, z >> 1)); if (rib) v.set(x, y + 1, z, edge ? "#d8dcde" : pick(["#6e7882", "#666f7a"], x >> 2, z >> 1)); }
    for (let x = -RX; x <= RX; x++) { const y = top(x, zc); box(x, y + 1, Math.round(zc) - 2, x, y + 4, Math.round(zc) + 1, (a, b) => (b === y + 4 ? "#4a525c" : b === y + 2 ? "#e4e2da" : "#59616b")); } for (const s of [-1, 1]) box(s * RX - 1, top(RX, zc) + 5, Math.round(zc) - 2, s * RX + 1, top(RX, zc) + 7, Math.round(zc) + 1, "#4a525c");
    for (const x of [-30, 29]) { box(x, 0, 11, x + 6, 6, 16, (a, y) => (y === 6 ? "#2f3a4a" : mix("#4a3a34", 0.08)(a, y, 1))); for (let i = 0; i < 22; i++) box(x + 1 + Math.floor(hash(i, x) * 5), 7 + Math.floor(hash(i, 3) * 6), 12 + Math.floor(hash(i, 5) * 4), x + 1 + Math.floor(hash(i, x) * 5), 7 + Math.floor(hash(i, 3) * 6), 12 + Math.floor(hash(i, 5) * 4), i % 3 ? pick(LEAF, i, 2) : "#f0a0b8"); }
  }
  const HOMES = { "adobe-house": adobe, "thatched-cottage": cottage, "round-hut": hut, "tiled-hanok": hanok };
  for (const [name, draw] of Object.entries(HOMES)) {
    PROPS[name] = function (THREE, { spec } = {}) { const size = spec?.size ?? V, a = fineLayer(size), b = fineLayer(size), group = new THREE.Group(); draw(a, b); const lit = b.mesh(THREE, { mat: { emissive: new THREE.Color("#000000") } }); group.add(a.mesh(THREE), lit); group.userData.glass = lit; return { group }; };
    PROPS[name].vox = () => { const v = new Vox(); draw(v, v); return v; };
  }

  // a flat-topped acacia: a leaning trunk that forks, three wide plates of leaves
  const acaciaVox = () => {
    const v = new Vox(), bark = mix("#6a4c32", 0.1);
    for (let y = 0; y < 26; y++) { const x = Math.round(y * 0.12); v.box(x - 1, y, -1, x + (y < 4 ? 2 : 0), y, y < 4 ? 1 : 0, bark); } for (let k = 0; k < 14; k++) { v.box(3 + k, 24 + (k >> 1), 0, 4 + k, 25 + (k >> 1), 0, bark); v.box(2 - k, 22 + (k >> 1), 0, 3 - k, 23 + (k >> 1), 0, bark); v.set(3, 25 + (k >> 1), k >> 1, bark); }
    for (const [cx, cy, cz, r] of [[16, 33, 0, 12], [-11, 31, 1, 11], [3, 37, -1, 15]]) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z) / r; if (d > 1 - hash(x + cx, z) * 0.16) continue; const h = Math.round(3.4 * (1 - d * d)); for (let y = -1; y <= h; y++) if (y < 1 || y > h - 2) v.set(cx + x, cy + y, cz + z, y === h ? pick(["#8ab04e", "#7ea446", "#96bc5a"], x >> 1, z >> 1) : "#5e8438"); }
    return v;
  };

  // ───────── one hill for everybody ─────────
  SETS["world-hill"] = function (THREE, scene, opts = {}) {
    const DAY = new THREE.Color("#a6d6f6"), EVE = new THREE.Color("#f8c98a"), FOG = new THREE.Color("#cfe8f6"), FOGE = new THREE.Color("#f6cf9a");
    scene.background = DAY.clone(); scene.fog = new THREE.Fog("#cfe8f6", 24, 60);
    const homes = [["adobe-house", -5.95, -4.0, 0.42, 0.3], ["thatched-cottage", -5.35, -9.5, 0.3, 1.6], ["round-hut", 6.0, -3.9, -0.42, 0.3], ["tiled-hanok", 5.35, -9.6, -0.3, 1.6]], CH = [[-2.65, -13.4], [2.85, -13.4]], CY = 2.0;
    // the ground, in steps of 0.1: level where people stand, then up the hill; a level place under every home
    const G = fineLayer(0.1), F = fineLayer(0.05);
    const raw = (x, z) => 2.0 * soft((-2.6 - z) / 8.4) + 0.5 * soft((Math.abs(x) - 6.5) / 5) * soft((1 - z) / 4) + 0.05 * Math.sin(x * 1.9) * Math.cos(z * 1.6) * soft((-2.8 - z) / 1.5);
    const high = (x, z) => { let h = raw(x, z); for (const [, hx, hz, , y] of homes) { const k = soft((Math.hypot((x - hx) / 1.25, z - hz + 0.8) - 1.75) / 0.7); h = y * (1 - k) + h * k; } for (const [cx, cz] of CH) { const k = soft((Math.hypot((x - cx) / 1.2, z - cz) - 2.3) / 0.8); h = CY * (1 - k) + h * k; } return z < -0.42 ? Math.max(3, Math.round(h / 0.1)) : 0; };   // a low grassy step where the grown-ups stand, so every face is seen
    const seg = (x, z, ax, az, bx, bz) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); };
    const ways = [[0, 9, 0, -9.2, 0.62], [0, -9.2, -2.2, -11.6, 0.45], [0, -9.2, 2.4, -11.6, 0.45], [0, -3.6, -4.8, -3.6, 0.32], [0, -3.6, 4.7, -3.7, 0.32], [0, -7.9, -5.0, -8.6, 0.32], [0, -7.9, 5.2, -8.6, 0.32]];
    const path = (x, z) => ways.some(([a, b, c, d, w]) => seg(x, z, a, b, c, d) < w + 0.07 * Math.sin(x * 5 + z * 3));
    const GR = ["#7cb458", "#74ab50", "#85bd61", "#6da24a"], HI = ["#8cc064", "#84b85c", "#94c86c", "#7cb054"], ST = ["#dccfb0", "#d0c2a0", "#e4d9be", "#c6b896"];
    for (let i = -150; i < 150; i++) for (let k = -170; k < 80; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, h = high(x, z), c = path(x, z) ? (mod(i + (Math.floor(k / 4) & 1) * 3, 6) === 0 || mod(k, 4) === 0 ? "#b4a684" : pick(ST, Math.floor((i + (Math.floor(k / 4) & 1) * 3) / 6), Math.floor(k / 4))) : pick(h > 5 ? HI : GR, i >> 2, k >> 2, h); for (let y = Math.max(-1, h - 5); y < Math.max(h, 0); y++) G.set(i, y, k, c); if (!h) G.set(i, -1, k, c); }
    // drifts of flowers on the slope and at the very front; never where people stand
    const free = (x, z) => !path(x, z) && !(Math.abs(x) < 5.6 && z > -2.2 && z < 2.6) && homes.every(([, hx, hz]) => Math.abs(x - hx) > 2.5 || z > hz + 1.0 || z < hz - 2.6);
    [[-2.6, -3.2, 0], [2.5, -3.1, 1], [-1.9, -5.6, 2], [2.0, -5.5, 3], [-3.2, -6.6, 4], [3.2, -6.8, 5], [-1.4, -8.9, 1], [1.5, -8.8, 0], [-6.9, -1.6, 1], [6.9, -1.4, 4], [-4.2, 3.3, 5], [4.1, 3.2, 3], [-2.1, 3.5, 2], [2.2, 3.6, 0], [-6.6, 1.6, 3], [6.5, 1.8, 2], [0.95, -10.6, 4], [-0.9, -10.6, 2]].forEach(([fx, fz, c], n) => { for (let i = 0; i < 22; i++) { const a = hash(i, n, 1) * 6.28, q = Math.sqrt(hash(i, n, 2)) * 0.95, x = fx + Math.cos(a) * q, z = fz + Math.sin(a) * q * 0.7; if (!free(x, z)) continue; const y = high(x, z) * 0.1, t = 0.1 + hash(i, n, 3) * 0.1; F.box(x, y, z, x + 0.05, y + t, z + 0.05, "#5a8a40"); F.box(x - 0.05, y + t, z - 0.05, x + 0.1, y + t + 0.05, z + 0.1, BLOOM[c]); F.box(x, y + t + 0.05, z, x + 0.05, y + t + 0.1, z + 0.05, c === 1 ? "#d88a2a" : "#f8d84a"); } });
    const ground = G.mesh(THREE, { cast: false }); ground.position.y = -0.004; scene.add(ground, aside(F.mesh(THREE)));
    // the homes, and a tree from each land beside them
    const glass = [], solids = [], solidNames = [];
    for (const [kit, x, z, ry, y] of homes) { const h = PROPS[kit](THREE).group; h.position.set(x, y - 0.004, z); h.rotation.y = ry; scene.add(h); glass.push(h.userData.glass); solids.push([x, z - 0.9, 3.4, 2.2, 3]); solidNames.push("a home"); }
    for (const [cx, cz] of CH) { solids.push([cx, cz, 5, 3, 6]); solidNames.push("a church"); }
    const tree = (vox, size, x, z, ry = 0) => { const L = fineLayer(size); for (const [a, b, c, k] of vox.m.values()) L.set(a, b, c, k); const m = L.mesh(THREE); m.position.set(x, high(x, z) * 0.1 - 0.03, z); m.rotation.y = ry; scene.add(m); };
    tree(acaciaVox(), 0.07, 7.9, -5.6, 0.4); tree(treeVox(5, "#f7b8cc"), 0.07, 3.55, -9.9, 1); tree(treeVox(2), 0.07, -3.2, -9.4, 2); tree(treeVox(3, "#f0a030"), 0.065, -8.2, -5.0, 0.6); tree(cypressVox(3), 0.07, 0.1, -14.6); tree(cypressVox(5), 0.06, -6.3, -14.2); tree(cypressVox(6), 0.06, 6.7, -14.2); tree(treeVox(7), 0.075, -9.4, -11.5, 3); tree(treeVox(8), 0.075, 9.8, -11.5, 4);
    // hills and mountains far off, soft clouds
    const far = fineLayer(0.4); for (let x = -70; x <= 70; x++) for (const [z, b, a, c] of [[-56, 11, 5, ["#b4cfd8", "#aec9d2"]], [-49, 6, 3, ["#a6cc98", "#9ec490", "#aed4a0"]]]) { const h = Math.round(b + Math.sin(x * 0.11 + z) * a * 0.6 + Math.sin(x * 0.27 + z) * a * 0.35); for (let y = 0; y <= h; y++) if (y > h - 9) far.set(x, y, z, pick(c, x >> 1, y >> 1)); }
    const fm = far.mesh(THREE, { cast: false, recv: false }); scene.add(fm);
    const puffs = [[-11, 9.6, 1.2], [-2.6, 10.6, 0.9], [7.4, 9.4, 1.25], [15, 10.4, 1]].map(([x, y, s], n) => { const L = fineLayer(0.14); for (const [d, e, r] of [[0, 0, 1], [1.0, -0.12, 0.72], [-1.05, -0.15, 0.66], [0.4, 0.34, 0.7]]) L.ball(d * s, e * s, 0, r * s * 0.95, r * s * 0.5, r * s * 0.5, "#ffffff"); const m = L.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#8a8a8a"), fog: false } }); m.position.set(x, y, -19.5); scene.add(m); return [m, x, n]; });
    // the evening sun behind the hill: only light, low between the two churches
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = ((1.0-smoothstep(0.11,0.125,d))*0.55 + pow(max(0.0,1.0-d),2.6)*0.75)*amt; gl_FragColor = vec4(vec3(1.0,0.86,0.5)*a, a); }", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); disc.position.set(0.1, 5.0, -19.0); disc.userData.ignoreBounds = true; disc.visible = false; scene.add(disc);
    const hemi = new THREE.HemisphereLight("#f2f8ff", "#94b070", 0.8), key = sun(THREE, scene, "#fff4da", 0.6, [3, 11, 6], [0, 0, -3], 9); scene.add(hemi);
    const C = { sky: new THREE.Color("#f2f8ff"), skyE: new THREE.Color("#ffe6c4"), sun: new THREE.Color("#fff4da"), sunE: new THREE.Color("#ffc880"), glass: new THREE.Color("#ffb850"), puff: new THREE.Color("#ffffff"), puffE: new THREE.Color("#ffdcb4") };
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-c", from: [10, 7.2, -11], to: [-10, 7.8, -10.6], first: 4, every: 21 }]) : () => {};
    const back = [-4.3, -2.9, -1.48, 0, 1.48, 2.9, 4.3], front = [-3.55, -2.2, -0.76, 0.76, 2.2, 3.55];
    return {
      parts: { "world.evening": { fade: 5, set(k) { k = soft(k); scene.background.copy(DAY).lerp(EVE, k); scene.fog.color.copy(FOG).lerp(FOGE, k); hemi.color.copy(C.sky).lerp(C.skyE, k); hemi.intensity = 0.8 - 0.06 * k; key.color.copy(C.sun).lerp(C.sunE, k); key.intensity = 0.6 + 0.08 * k; disc.visible = k > 0.01; disc.material.uniforms.amt.value = k; for (const m of glass) m.material.emissive.copy(C.glass).multiplyScalar(k * 0.75); for (const [m] of puffs) m.material.color.copy(C.puff).lerp(C.puffE, k); } } },
      marks: { east: { pos: [CH[0][0], CY, CH[0][1]], face: 0 }, latin: { pos: [CH[1][0], CY, CH[1][1]], face: 0 },
        ...Object.fromEntries(back.map((x, i) => [`b${i + 1}`, at(x, -1.3 + Math.abs(x) * 0.08, -x * 0.06, 0.3)])), ...Object.fromEntries(front.map((x, i) => [`f${i + 1}`, at(x, 0.5 + Math.abs(x) * 0.08, -x * 0.07)])) },
      solids, solidNames,
      shots: { wide: { pos: [0, 2.9, 9.6], look: [0, 1.75, -3.0] }, near: { pos: [0, 2.05, 7.6], look: [0, 1.08, -1.0] }, card: { pos: [0, 2.6, 9.6], look: [0, 2.3, -3.0] } },
      tick(t, idle) { beasts(idle); for (const [m, x, n] of puffs) m.position.x = x + Math.sin(idle * 0.03 + n) * 0.8; },
    };
  };

  // for the lesson's picture: a round green knoll with flowers; a small table with one great braided loaf on a linen cloth
  const knollVox = () => { const v = new Vox(), R = 26; for (let x = -R - 8; x <= R + 8; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x / 1.25, z), h = Math.round(13 * soft((R - d) / 17)); if (d > R) continue; for (let y = Math.max(0, h - 3); y <= h; y++) v.set(x, y, z, pick(["#7cb458", "#74ab50", "#8cc064", "#85bd61"], x >> 1, z >> 1, h)); if (d > 15 && hash(x, z, 9) > 0.965) { v.set(x, h + 1, z, "#5a8a40"); v.set(x, h + 2, z, "#5a8a40"); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) v.set(x + a, h + 3, z + b, BLOOM[Math.floor(hash(x, z, 4) * 6)]); v.set(x, h + 3, z, "#f8d84a"); } } return v; };
  const loafVox = () => {                                                    // three fat strands crossing: rows of round lobes, left and right in turn, dark in the folds
    const v = new Vox();
    for (let k = -7; k <= 7; k++) { const e = Math.sqrt(Math.max(0.12, 1 - (k / 8.2) ** 2)), cx = k * 4.4, cz = (mod(k, 2) ? 1 : -1) * 4.6 * e, rx = 6.4 * (0.6 + 0.4 * e), ry = 11.5 * e, rz = 7.6 * e;
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = 0; y <= ry; y++) for (let z = Math.floor(cz - rz); z <= cz + rz; z++) { const t = (x - cx) * 0.8 + (z - cz) * (mod(k, 2) ? 0.6 : -0.6), d = Math.hypot((x - cx) / rx, y / ry, (z - cz) / rz); if (d > 1) continue; const lit = y / ry - Math.abs(t) / 7; v.set(x, y, z, y < 2 ? "#a8642a" : lit > 0.62 ? (hash(x, y, z) > 0.94 ? "#fff0c8" : pick(["#eab868", "#e4ae5c"], x >> 1, z >> 1)) : lit > 0.25 ? "#d2923e" : lit > -0.1 ? "#bd7a30" : "#9c5a24"); } }
    return v;
  };
  const tableVox = () => { const v = new Vox(), X = 46, Z = 20; for (const x of [-X + 3, X - 6]) for (const z of [-Z + 3, Z - 6]) v.box(x, 0, z, x + 3, 23, z + 3, mix("#7a4a2a", 0.08)); for (let x = -X; x <= X; x++) for (let z = -Z; z <= Z; z++) { v.set(x, 24, z, "#8a5632"); v.set(x, 25, z, "#8a5632"); } const st = (u, y) => { const a = mod(u, 10) - 5, b = y - 5; return y === 0 || y === 10 ? "#c0303a" : Math.abs(a) + Math.abs(b) < 2 ? "#2a2a30" : Math.abs(a) + Math.abs(b) === 3 ? "#c0303a" : "#fbf8f0"; }; for (let x = -X - 1; x <= X + 1; x++) { for (let z = -Z - 1; z <= Z + 1; z++) v.set(x, 26, z, (x + z) % 9 ? "#fbf8f0" : "#f1ebde"); for (let y = 0; y < 14; y++) for (const z of [-Z - 1, Z + 1]) v.set(x, 12 + y, z, y < 11 ? st(x, y) : "#fbf8f0"); } for (let z = -Z; z <= Z; z++) for (let y = 0; y < 14; y++) for (const x of [-X - 1, X + 1]) v.set(x, 12 + y, z, y < 11 ? st(z, y) : "#fbf8f0"); return v; };
  const simple = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  PROPS["flower-knoll"] = simple(knollVox, 0.05); PROPS["braided-loaf"] = simple(loafVox, 0.02);
  PROPS["bread-table"] = simple(() => { const v = tableVox(); for (const [x, y, z, c] of loafVox().m.values()) v.set(x, y + 27, z, c); return v; }, 0.022);

  // the altar at Mass, with the whole priest and the gifts before him (one-faith-latin, `gifts: true`)
  // the family's supper (believe.js) with one great braided loaf in the middle: our daily bread
  SETS["bread-supper"] = function (THREE, scene, opts) {
    const base = SETS.family(THREE, scene, opts), loaf = loafVox().mesh(THREE, 0.0076); loaf.position.set(-0.08, 0.517, -0.44); scene.add(loaf); return base;
  };

  SETS["altar-close"] = function (THREE, scene, opts) {
    const base = SETS["one-faith-latin"](THREE, scene, opts);
    return { ...base, shots: { ...base.shots, altar: { pos: [-2.35, 1.8, -1.45], look: [-0.1, 1.12, -3.15] } } };
  };

  // the two churches side by side (ways-to-pray `east-west-prayer`), seen from a little further back so the whole family is in the picture
  SETS["our-father-churches"] = function (THREE, scene, opts) {
    const base = SETS["east-west-prayer"](THREE, scene, opts);
    return { ...base, shots: { ...base.shots, wide: { pos: [0, 2.05, 7.5], look: [0, 1.1, -2.0] }, east: { pos: [-2.0, 1.75, 3.95], look: [-2.68, 0.92, -2.2] }, west: { pos: [2.0, 1.75, 3.95], look: [2.68, 0.92, -2.2] } } };
  };

  // ───────── the hill by the lake, and everybody's faces ─────────
  SETS["our-father-hill"] = function (THREE, scene, opts) {
    const base = SETS["beatitude-hill"](THREE, scene, opts);
    return { ...base,
      marks: { ...base.marks, h1: at(-0.35, -2.75, -0.95), h2: at(1.0, -2.95, -1.0), h3: at(2.75, -3.2, -0.95), h4: at(1.62, -1.55, -0.95), h5: at(3.05, -1.55, -0.95), k1: at(-0.75, -1.35, -0.95), k2: at(0.42, -1.25, -0.95), k3: at(-0.05, 0.0, -1.0), k4: at(1.35, 0.0, -0.95) },
      shots: { ...base.shots, wide: { pos: [-0.2, 2.35, 5.6], look: [-0.55, 1.1, -2.4] }, card: { pos: [-0.2, 2.6, 6.2], look: [-0.4, 1.5, -2.4] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
