// What each of the eleven first tables has on it (the eight newer ones are in decor-seasons.js). A builder gets the kit (decor-kit.js) and
// places props with k.piece({ at: "L"|"R"|"T"|"B", t, w, h }, draw): L and R are the margins beside the cards (tall things), T and B the bands above
// and below them (wide things). A piece that does not fit is skipped, so the same table dresses a 4-card board richly and an 8-pair board lightly.
// Order matters: the first pieces win the space. Rules: no sacred vessels on a game table (candles, books, crosses and lamps are fine).
import { candle, column, banner, hangLamp, pot, flower, loaf, openBook, cross, ledge, bird, beads } from "./decor-props.js";
import { SEASONS } from "./decor-seasons.js";

const GOLD = "#e3b341";

// On an upright phone every table shows exactly two props (the owner's rule, Dec 19: "keep cards big, fewer items on the table on mobile,
// maybe just two, one on each side"): [left, right] = the ids of the pieces below that stay. Each is drawn as big as its margin allows.
// "celestial" (Feast of All Saints) is the one table that keeps all its things on a phone. A piece may carry `pw` (a narrower design width
// for the phone: it can then be drawn bigger) and `pt` (where along the margin it sits, 0 top to 1 bottom).
export const PHONE = {
  parchment: ["quill", "candle"], oak: ["jug", "candle"], manuscript: ["bookstand", "goldpots"], byzantine: ["lamp", "icon"],
  marble: ["columnL", "columnR"], vigil: ["moon", "light"], rosewood: ["rosary", "crucifix"], stained: ["windowL", "windowR"],
  garden: ["herbs", "roses"], goldleaf: ["sticksL", "sticksR"],
  christmas: ["tree", "crib"], easter: ["cross", "lilies"], advent: ["wreath", "banner"], lent: ["cross", "candle"],
  pilgrim: ["staff", "signpost"], belltower: ["bell", "rope"], mission: ["corn", "lilies"], lighthouse: ["lighthouse", "boat"],
};
/** Is this an upright phone (narrow and tall)? Then a table shows only its PHONE pieces. */
export const isPhone = (W, H) => W <= 520 && H > W * 1.2;
export const BUILDERS = {
  // Sunlit Parchment: a quill in its inkwell, a candle, a rolled scroll with a wax seal
  parchment(k) {
    k.piece({ id: "quill", at: "L", t: 0.62, w: 40, h: 86 }, (p) => {
      p.S(22, 12, 22, 0, 0, 0, "#2b2a3a"); p.S(14, 4, 14, 0, 12, 0, "#3c3b52"); p.S(8, 2, 8, 0, 16, 0, "#0e0e18");
      const q = p.G(0, 14, 0);
      for (let i = 0; i < 10; i++) q.S(3, 9, 3, i * 1.3, i * 8, 0, "#6a4a2a");
      for (let i = 1; i < 9; i++) { const w = 12 - Math.abs(i - 5) * 1.4; q.S(w, 8, 2, i * 1.3 + w / 2 + 1, i * 8 + 2, 0, i % 2 ? "#f6f1e6" : "#e6dcc4"); q.S(w * 0.6, 7, 2, i * 1.3 - w * 0.4, i * 8 + 3, 0, "#efe6d0"); }
      p.swing(q, { amp: 0.05, speed: 0.9 });
    });
    k.piece({ id: "candle", at: "R", t: 0.3, w: 38, h: 70 }, (p) => candle(p, 0, 0, { h: 30 }));
    k.piece({ at: "T", t: 0.3, w: 100, h: 40 }, (p) => { p.S(70, 12, 14, 0, 0, 0, "#f3e6c4"); p.S(70, 3, 14, 0, 12, 0, "#fbf3dc"); for (const sx of [-1, 1]) { p.S(6, 16, 16, sx * 37, -2, 0, "#c9a06a"); p.S(4, 12, 12, sx * 41, 0, 0, "#8a6a3a"); } p.S(70, 3, 4, 0, 5, 7, "#b0262f"); p.S(14, 3, 14, 8, 11, 6, "#b0262f"); p.L(3, 1.2, 8, 8, 14.1, 6, "#ffb0a0"); p.L(8, 1.2, 3, 8, 14.1, 6, "#ffb0a0"); });
    k.piece({ at: "B", t: 0.7, w: 70, h: 30, anchor: "bottom" }, (p) => { p.S(40, 3, 26, 0, 0, 0, "#f6ecd2"); p.S(36, 3, 24, 3, 3, 0, "#fbf3dc"); p.S(10, 3, 10, 6, 6, 4, "#b0262f"); });
    k.drift({ n: 9, cols: ["#fff6d0", "#e8cf8a"], size: [1.5, 3], speed: [5, 11], sway: 4, kind: "rise" });
  },
  // Oak Refectory: a jug, a candle, a board of bread, an apple bowl, a few warm sparks
  oak(k) {
    k.glow({ at: "R", t: 0.4, w: 56, h: 70, hex: "#ffb454", alpha: 0.16 });
    k.piece({ id: "candle", at: "R", t: 0.4, w: 40, h: 76 }, (p) => candle(p, 0, 0, { h: 36, w: 12, holder: "#5a3a1c", size: 1.2 }));
    k.piece({ id: "jug", at: "L", t: 0.55, w: 40, h: 56 }, (p) => { p.S(22, 28, 22, 0, 0, 0, "#e0b27a"); p.S(22, 5, 22, 0, 10, 0, "#b8743a"); p.S(12, 8, 12, 0, 28, 0, "#e0b27a"); p.S(15, 3, 15, 0, 36, 0, "#b8743a"); p.S(5, 20, 5, 14, 12, 0, "#c88a50"); p.S(5, 4, 5, 11, 29, 0, "#c88a50"); });
    k.piece({ at: "T", t: 0.3, w: 110, h: 34 }, (p) => { p.S(86, 4, 28, 0, 0, 0, "#a8794a"); loaf(p, -22, 4); loaf(p, 8, 4, { w: 26, crust: "#c98a4a", top: "#e0b070" }); p.S(12, 12, 12, 32, 4, 0, "#d8c8a8"); p.S(8, 2, 8, 32, 16, 0, "#f8ecd0"); });
    k.piece({ at: "B", t: 0.7, w: 70, h: 30 }, (p) => { p.S(40, 10, 24, 0, 0, 0, "#8a5a2a"); for (const [x, c] of [[-10, "#d8332a"], [4, "#8ac04a"], [14, "#d8332a"]]) p.S(11, 11, 11, x, 8, 0, c); });
    k.drift({ n: 7, cols: ["#ffb84a", "#ffd890"], size: [1.5, 2.5], speed: [14, 24], sway: 5, kind: "rise" });
  },
  // Illuminated Scriptorium: a book on a stand, pots of gold leaf, a crimson and gold border, falling gold flecks
  manuscript(k) {
    k.piece({ id: "bookstand", at: "L", t: 0.55, w: 46, h: 74 }, (p) => { p.S(8, 36, 8, 0, 0, 0, "#6a4528"); p.S(30, 4, 20, 0, 0, 0, "#5a3a1c"); p.S(36, 5, 24, 0, 36, 0, "#7a5230"); openBook(p, 0, 41, { w: 30 }); });
    k.piece({ id: "goldpots", at: "R", t: 0.45, w: 44, h: 46 }, (p) => { for (const [x, z, h] of [[-9, 0, 12], [9, 2, 10]]) { p.S(14, h, 14, x, 0, z, "#d8c8a8"); p.S(10, 3, 10, x, h, z, GOLD); p.L(10, 1.2, 10, x, h + 3, z, "#fff0a0"); } p.S(3, 30, 3, 2, 8, -6, "#6a4a2a"); p.S(8, 14, 2, 4, 30, -6, "#f6f1e6"); });
    k.piece({ at: "T", t: 0.4, w: 120, h: 22 }, (p) => { p.S(110, 4, 12, 0, 0, 0, "#a62639"); for (let i = 0; i < 9; i++) { p.L(8, 2, 6, -48 + i * 12, 4, 0, i % 2 ? GOLD : "#fff0a0"); } p.S(112, 2, 14, 0, 4, 0, "#7a1c30"); });
    k.piece({ at: "B", t: 0.5, w: 90, h: 34 }, (p) => openBook(p, 0, 0, { w: 74 }));
    k.drift({ n: 9, cols: ["#f2cf6b", "#fff0a0", "#d4a637"], size: [1.5, 3], speed: [8, 16], sway: 6, kind: "fall", twirl: true });
  },
  // Byzantine: an icon lamp on a chain, a small gold icon with candles, a swinging censer with its smoke
  byzantine(k) {
    k.piece({ id: "lamp", at: "L", t: 0, w: 30, h: 88, anchor: "top" }, (p) => hangLamp(p, 0, 88, 52));
    k.piece({ id: "icon", at: "R", t: 0.55, w: 46, h: 72 }, (p) => {
      p.S(38, 48, 4, 0, 14, 0, GOLD); p.S(26, 8, 4, 0, 62, 0, GOLD); p.S(32, 40, 4.5, 0, 17, 0.4, "#1c2f66"); p.S(20, 6, 4.5, 0, 57, 0.4, "#1c2f66");
      p.L(16, 16, 1, 0, 36, 3, "#f2cf6b"); p.S(9, 10, 3, 0, 40, 3.4, "#d8a878"); p.S(18, 14, 3, 0, 20, 3, "#7a1c30"); p.L(4, 2, 1, -2, 45, 5.2, "#222"); p.L(4, 2, 1, 2, 45, 5.2, "#222");
      candle(p, -13, -2, { h: 8, size: 0.7, w: 6 }); candle(p, 13, -2, { h: 8, size: 0.7, w: 6 });
    });
    k.piece({ at: "T", t: 0.7, w: 40, h: 60, anchor: "top" }, (p) => {
      const c = p.G(0, 60, 0); c.S(1.5, 28, 1.5, 0, -28, 0, "#8a6a2a"); c.S(14, 6, 14, 0, -34, 0, GOLD); c.S(12, 10, 12, 0, -44, 0, GOLD); c.L(6, 2, 13, 0, -40, 0, "#3a2a10"); c.S(6, 6, 6, 0, -50, 0, GOLD);
      p.swing(c, { amp: 0.2, speed: 1.1 });
    });
    k.drift({ n: 9, cols: ["#e4e4f0", "#c8cce0"], size: [2.5, 5], speed: [10, 16], sway: 7, kind: "rise", at: ["L", "R", "T"] });
  },
  // Marble Cloister: two columns, a little fountain with falling water
  marble(k) {
    for (const at of ["L", "R"]) k.piece({ id: at === "L" ? "columnL" : "columnR", at, t: 0.5, w: 34, h: 130, min: 0.4 }, (p) => column(p, 0, 0, 130));
    k.piece({ at: "T", t: 0.5, w: 70, h: 48 }, (p) => { p.S(60, 5, 34, 0, 0, 0, "#e4e0d8"); p.S(44, 4, 26, 0, 5, 0, "#f2efe8"); p.L(36, 1.2, 20, 0, 9, 0, "#8cc8ee"); p.S(8, 18, 8, 0, 9, 0, "#e4e0d8"); p.S(24, 4, 18, 0, 27, 0, "#f2efe8"); p.L(18, 1.2, 12, 0, 31, 0, "#8cc8ee"); p.L(2.5, 10, 2.5, 0, 31, 0, "#bfe6ff"); });
    k.piece({ at: "B", t: 0.5, w: 70, h: 28 }, (p) => { p.S(54, 4, 24, 0, 0, 0, "#cfc8b4"); for (const x of [-14, 0, 14]) { p.S(7, 12, 7, x, 4, 0, "#5b8252"); p.S(11, 8, 11, x, 12, 0, "#6aa04c"); } });
    k.drift({ n: 9, cols: ["#bfe6ff", "#ffffff"], size: [2, 3], speed: [30, 48], sway: 1.5, kind: "fall", at: ["T", "L", "R"] });
  },
  // Starry Night Vigil: a moon, a red vigil light, many twinkling stars
  vigil(k) {
    k.piece({ id: "moon", at: "L", t: 0.08, w: 44, h: 44, tilt: 0 }, (p) => { // a crescent moon, built row by row (a big disc with a smaller one cut out, so the sky shows through)
      for (let y = -17; y < 17; y += 3) { const cy = y + 1.5, a = Math.sqrt(Math.max(0, 17 * 17 - cy * cy)), b = Math.sqrt(Math.max(0, 14 * 14 - cy * cy)); const x0 = -a, x1 = Math.min(a, 7 - b); if (7 - b > -a && b > 0) { if (x1 - x0 > 1) p.L(x1 - x0, 3, 3, (x0 + x1) / 2, 21 + y, 0, "#f4efd0"); } else p.L(a * 2, 3, 3, 0, 21 + y, 0, "#f4efd0"); }
      p.L(3, 3, 3, -6, 24, 1, "#d8cfa0"); p.L(3, 3, 3, -10, 14, 1, "#d8cfa0");
    });
    k.piece({ id: "light", at: "R", t: 0.55, w: 36, h: 56 }, (p) => { p.S(20, 3, 20, 0, 0, 0, "#6a4a2a"); p.L(16, 22, 16, 0, 3, 0, "#b81c2c"); p.S(18, 3, 18, 0, 25, 0, "#6a4a2a"); p.flame(0, 7, 0, { size: 1.1 }); p.L(12, 14, 1, 0, 6, 8.2, "#e83a48"); });
    const sprinkle = (r, n) => Array.from({ length: n }, () => [k.R(-r[0], r[0]), k.R(2, r[1])]);
    k.piece({ at: "L", t: 0.7, w: 46, h: 80 }, (p) => p.twinkle(sprinkle([20, 78], 6)));
    k.piece({ at: "R", t: 0.1, w: 46, h: 70 }, (p) => p.twinkle(sprinkle([20, 66], 6), "#ffe9a0"));
    k.piece({ at: "T", t: 0.5, w: 130, h: 36 }, (p) => p.twinkle(sprinkle([60, 34], 8)));
    k.piece({ at: "B", t: 0.4, w: 130, h: 36 }, (p) => p.twinkle(sprinkle([60, 34], 7), "#ffe9a0"));
    k.glow({ at: "R", t: 0.55, w: 54, h: 60, hex: "#ff6a5a", alpha: 0.14 });
    k.drift({ n: 8, cols: ["#fff6c8", "#ffe9a0"], size: [2, 3.5], speed: [3, 7], sway: 3, kind: "rise", twirl: true }); // (stars that drift up: the sky stays alive when a phone shows only two props)
  },
  // Monastery Rosewood: a rosary on a hook, a crucifix on a stand, candles
  rosewood(k) {
    k.piece({ id: "rosary", at: "L", t: 0, w: 38, h: 100, anchor: "top" }, (p) => {
      p.S(10, 4, 8, 0, 96, 0, GOLD);
      const c = p.G(0, 96, 0), pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = u * Math.PI * 2; pts.push([Math.sin(a) * 11, -4 - (1 - Math.cos(a)) * 12]); }
      beads(c, pts, { a: "#5a2a1c", b: GOLD, s: 4 });
      c.S(2, 14, 2, 0, -50, 0, "#5a2a1c"); beads(c, [[0, -36], [0, -41], [0, -46], [0, -52]], { a: "#5a2a1c", b: GOLD, s: 4 });
      c.S(5, 20, 3, 0, -78, 0, GOLD); c.S(14, 5, 3, 0, -66, 0, GOLD); p.swing(c, { amp: 0.09, speed: 1, ph: 1 });
    });
    k.piece({ id: "crucifix", at: "R", t: 0.55, w: 40, h: 90 }, (p) => { cross(p, 0, 0, { h: 70, wood: "#3a2014", arm: 30, base: "#2a160c" }); p.S(10, 3, 6, 0, 52, 3, GOLD); p.S(4, 14, 3, 0, 18, 3, GOLD); });
    k.piece({ at: "T", t: 0.5, w: 130, h: 22 }, (p) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([-56 + u * 112, 3 + Math.sin(u * Math.PI) * 8]); } beads(p, pts, { s: 4 }); });
    k.piece({ at: "B", t: 0.5, w: 78, h: 54 }, (p) => { candle(p, -20, 0, { h: 18, holder: "#c8a040", wax: "#efe0c0" }); candle(p, 20, 0, { h: 26, holder: "#c8a040", wax: "#efe0c0" }); });
    k.glow({ at: "L", t: 0.8, w: 50, h: 40, hex: "#ff9a5a", alpha: 0.1 });
    k.drift({ n: 5, cols: ["#ffcf8a"], size: [1.5, 2], speed: [6, 12], sway: 4, kind: "rise" });
  },
  // Cathedral Rose Window: two tall stained-glass windows and patches of colored light that breathe
  stained(k) {
    const pal = ["#e8453f", "#2a66bf", "#f2c64d", "#3d9a5a", "#8a4fc0"];
    const window_ = (p, off) => {
      p.S(40, 72, 5, 0, 0, 0, "#16181f"); p.S(30, 8, 5, 0, 72, 0, "#16181f"); p.S(18, 6, 5, 0, 80, 0, "#16181f");
      for (let r = 0; r < 6; r++) for (let c2 = 0; c2 < 3; c2++) p.L(10, 10, 1, -11 + c2 * 11, 4 + r * 11.4, 2.6, pal[(r + c2 * 2 + off) % 5]);
      p.L(10, 8, 1, 0, 73, 2.6, pal[(off + 2) % 5]); p.L(7, 5, 1, 0, 81, 2.6, pal[(off + 4) % 5]);
    };
    k.piece({ id: "windowL", at: "L", t: 0.5, w: 44, h: 90 }, (p) => window_(p, 0));
    k.piece({ id: "windowR", at: "R", t: 0.5, w: 44, h: 90 }, (p) => window_(p, 2));
    k.piece({ at: "T", t: 0.5, w: 120, h: 30 }, (p) => { for (let i = 0; i < 7; i++) { p.S(14, 20, 3, -48 + i * 16, 0, 0, "#16181f"); p.L(10, 16, 1, -48 + i * 16, 2, 1.8, pal[i % 5]); } });
    ["T", "B", "L", "R"].forEach((at, i) => k.glow({ at, t: 0.25 + 0.5 * (i % 2), w: 70, h: 56, hex: pal[(i * 2) % 5], alpha: 0.2, speed: 0.6 + i * 0.15 }));
    k.drift({ n: 8, cols: pal, size: [2, 3.5], speed: [6, 12], sway: 6, kind: "rise" });
  },
  // Cloister Garden Stone: pots of herbs and roses, a sparrow on a ledge, a butterfly, petals
  garden(k) {
    k.piece({ id: "herbs", at: "L", t: 0.6, w: 42, h: 64 }, (p) => { pot(p, 0, 0, { w: 26, h: 16 }); [[-8, 30, "#4a8a4a"], [0, 40, "#5ca365"], [8, 32, "#3e7a48"], [-3, 26, "#6aaa6a"]].forEach(([x, h, c], i) => { const g = p.G(x, 18, 0); g.S(2.5, h, 2.5, 0, 0, 0, c); for (let j = 0; j < 5; j++) g.S(7, 2.5, 2.5, (j % 2 ? 4 : -4), 6 + j * (h / 6), 0, c); p.swing(g, { amp: 0.05, speed: 1.2, ph: i }); }); });
    k.piece({ id: "roses", at: "R", t: 0.5, w: 44, h: 70 }, (p) => { pot(p, 0, 0, { w: 28, h: 16, c: "#b8764a" }); flower(p, -8, 18, { h: 34, head: "#e8537a", core: "#f2c64d", s: 1, ph: 0 }); flower(p, 6, 18, { h: 44, head: "#f7a1c4", core: "#f2c64d", ph: 1.4 }); flower(p, 0, 18, { h: 26, head: "#ffffff", core: "#f2c64d", ph: 2.4 }); });
    k.piece({ at: "T", t: 0.3, w: 80, h: 34 }, (p) => { ledge(p, 0, 0, 74); bird(p, -12, 7, { ph: 0 }); bird(p, 14, 7, { body: "#8a8a92", head: "#9a9aa2", face: -1, ph: 2 }); });
    k.piece({ at: "B", t: 0.5, w: 90, h: 36 }, (p) => {
      const b = p.G(0, 14, 0), w1 = b.G(0, 0, 0), w2 = b.G(0, 0, 0);
      b.S(2.5, 8, 2.5, 0, -4, 0, "#2a1c10"); w1.S(10, 12, 1.5, 5, -2, 0, "#f2a030"); w2.S(10, 12, 1.5, -5, -2, 0, "#f2a030"); w1.S(5, 6, 1.6, 6, 0, 0.2, "#fff"); w2.S(5, 6, 1.6, -6, 0, 0.2, "#fff");
      p.anim((t) => { b.group.position.set(Math.sin(t * 0.7) * 30, 14 + Math.sin(t * 1.9) * 6, 0); const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 9)); w1.group.scale.x = f; w2.group.scale.x = f; w1.group.position.x = 0; });
    });
    k.drift({ n: 10, cols: ["#f7a1c4", "#ffffff", "#f4c8d8"], size: [2.5, 4], speed: [10, 18], sway: 10, kind: "fall", twirl: true });
  },
  // Golden Reliquary: gold candlesticks, a crimson cushion with a crown, gold sparkles (no sacred vessels on a game table)
  goldleaf(k) {
    const sticks = (p) => { candle(p, 0, 0, { h: 40, holder: "#e8b838", wax: "#fff6dc", size: 1.1 }); p.S(40, 3, 4, 0, 14, 0, "#e8b838"); for (const x of [-20, 20]) { p.S(3, 14, 3, x, 12, 0, "#e8b838"); candle(p, x, 20, { h: 14, holder: "#e8b838", wax: "#fff6dc", size: 0.8, w: 7 }); } };
    k.piece({ id: "sticksL", at: "L", t: 0.45, w: 60, h: 112, min: 0.42 }, sticks);
    k.piece({ id: "sticksR", at: "R", t: 0.45, w: 60, h: 112, min: 0.42 }, sticks);
    k.piece({ at: "T", t: 0.5, w: 70, h: 40 }, (p) => { p.S(60, 10, 30, 0, 0, 0, "#9a1e2c"); p.S(62, 2, 32, 0, 10, 0, "#e8b838"); p.S(34, 8, 16, 0, 12, 0, "#e8b838"); for (const x of [-12, 0, 12]) p.S(8, 12, 8, x, 20, 0, "#e8b838"); for (const [x, c] of [[-12, "#ff5a7a"], [0, "#6ad0ff"], [12, "#ff5a7a"]]) p.L(4, 4, 2, x, 30, 4.2, c); });
    k.piece({ at: "B", t: 0.5, w: 80, h: 30 }, (p) => { for (const x of [-26, 0, 26]) { for (let i = 0; i < 4; i++) p.S(16, 3, 16, x + (i % 2), i * 3.2, 0, i % 2 ? "#e8b838" : "#f6d160"); } });
    k.drift({ n: 12, cols: ["#fff6b0", "#ffffff", "#f6d160"], size: [2, 3.5], speed: [6, 14], sway: 5, kind: "rise", twirl: true });
  },
  // Feast of All Saints: banners with a dove, a star and a cross, a dove in flight, rays of light
  celestial(k) {
    for (const [at, e, ph] of [["L", "dove", 0], ["R", "star", 1.5]]) k.piece({ at, t: 0, w: 40, h: 104, anchor: "top" }, (p) => banner(p, 0, 104, { w: 28, h: 96, col: "#1f4aa8", trim: "#f2cf6b", emblem: e, ph }));
    k.piece({ at: "L", t: 0.9, w: 40, h: 62 }, (p) => banner(p, 0, 62, { w: 26, h: 54, col: "#f6f1e6", trim: GOLD, emblem: "cross", ph: 3 }));
    k.piece({ at: "R", t: 0.9, w: 40, h: 62 }, (p) => banner(p, 0, 62, { w: 26, h: 54, col: "#f6f1e6", trim: GOLD, emblem: "crown", ph: 4 }));
    k.piece({ at: "T", t: 0.5, w: 70, h: 40, tilt: 0 }, (p) => {
      const d = p.G(0, 16, 0); d.S(24, 10, 10, 0, 0, 0, "#ffffff"); d.S(10, 9, 9, 15, 4, 0, "#ffffff"); d.S(5, 3, 4, 20, 6, 0, "#f2a030"); d.S(10, 5, 6, -17, 3, 0, "#eef2ff");
      const wings = [1, -1].map((s) => { const w = d.G(0, 8, s * 3); w.S(10, 18, 2, -2, 0, s * 2, "#ffffff"); w.S(7, 14, 2, -9, 0, s * 2, "#eef2ff"); return w; });
      p.anim((t) => { d.group.position.y = 16 + Math.sin(t * 1.6) * 3; const f = Math.sin(t * 5) * 0.5; wings[0].group.rotation.x = 0.5 + f; wings[1].group.rotation.x = -0.5 - f; });
    });
    k.glow({ at: "T", t: 0.5, w: 120, h: 40, hex: "#fff2b0", alpha: 0.2, speed: 0.5 });
    k.glow({ at: "B", t: 0.5, w: 120, h: 40, hex: "#fff2b0", alpha: 0.18, speed: 0.7 });
    k.drift({ n: 12, cols: ["#fff6c8", "#ffffff"], size: [2, 3.5], speed: [8, 16], sway: 6, kind: "rise", twirl: true });
  },
  ...SEASONS,
};
