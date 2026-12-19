// What the eight newer tables have on them: four that open by themselves in their season (Christmas, Easter, Advent, Lent) and four earned
// with goals (Pilgrim's Road, Bell Tower, Mission Garden, Lighthouse). Same rules as decor-tables.js: props go in the free margins and bands.
import { candle, taper, banner, hangLamp, pot, flower, cross, bell, star, gift, ledge, bird } from "./decor-props.js";
import { adventWeek } from "./season.js";

const GOLD = "#e3b341";

export const SEASONS = {
  // Christmas: a lit tree, a crib with a star, a garland with blinking lights, gifts, snow
  christmas(k) {
    k.piece({ id: "tree", at: "L", t: 0.5, w: 52, h: 110 }, (p) => {
      p.S(10, 14, 10, 0, 0, 0, "#5e3a22");
      for (let i = 0; i < 4; i++) { const w = 46 - i * 10; p.S(w, 16, w * 0.9, 0, 12 + i * 20, 0, i % 2 ? "#2f7a3c" : "#1f5e2c"); }
      p.L(5, 20, 3, 0, 90, 0, "#fff2b0"); p.L(18, 5, 3, 0, 97, 0, "#fff2b0"); p.L(8, 8, 3.5, 0, 94, 0.5, "#ffffff");
      const cols = ["#ff5a4a", "#ffd75e", "#5ad0ff", "#ff8ad0"];
      [[-14, 22], [12, 30], [-4, 44], [10, 58], [-9, 66], [3, 80]].forEach(([x, y], i) => { const m = p.M(5, 5, 5, x, y, 11 - (y / 90) * 8, cols[i % 4]); p.anim((t) => m.scale.setScalar(5 * (0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6 + i * 1.7))))); });
    });
    k.piece({ id: "crib", at: "R", t: 0.5, w: 60, h: 76 }, (p) => {
      p.S(56, 5, 34, 0, 0, 0, "#d9b64a"); for (const x of [-26, 26]) p.S(5, 44, 5, x, 5, -12, "#6a4528"); p.S(60, 5, 38, 0, 49, 0, "#6a4528"); p.S(52, 4, 30, 0, 54, 0, "#8a5a30");
      p.S(18, 9, 11, 0, 5, 6, "#8a5a30"); p.S(14, 3, 8, 0, 14, 6, "#d9b64a"); p.S(9, 4, 5, 0, 14, 6, "#ffffff"); p.S(5, 4, 5, 0, 17, 6, "#e8b88a");
      p.S(9, 18, 7, -18, 5, 4, "#3d6fc4"); p.S(6, 6, 6, -18, 23, 4, "#e8b88a"); p.S(9, 20, 7, 18, 5, 4, "#8a5a30"); p.S(6, 6, 6, 18, 25, 4, "#e8b88a");
      star(p, 0, 74, { s: 0.9, hex: "#fff2b0" }); p.twinkle([[-8, 66], [9, 68]], "#ffffff", 3);
    });
    // a garland: a swag of pine boughs with red bows at the ends, hanging baubles and blinking lights
    k.piece({ at: "T", t: 0.5, w: 130, h: 34 }, (p) => {
      const sag = (u) => 22 - Math.sin(u * Math.PI) * 14;
      for (let i = 0; i < 13; i++) { const u = i / 12, x = -62 + i * 10.3, y = sag(u); p.S(13, 8, 10, x, y, 0, i % 2 ? "#2f7a3c" : "#1f5e2c"); p.S(9, 5, 8, x + (i % 2 ? 2 : -2), y + 6, 1, i % 2 ? "#3a8a48" : "#2f7a3c"); p.S(3, 3, 3, x + 3, y + 2, 5.5, "#d8332a"); }
      for (const sx of [-1, 1]) { p.S(7, 7, 5, sx * 62 - 5, 22, 5, "#c8262f"); p.S(7, 7, 5, sx * 62 + 5, 22, 5, "#c8262f"); p.S(5, 5, 6, sx * 62, 23, 6, "#9a1c24"); p.S(4, 9, 3, sx * 62 - 3, 12, 5, "#c8262f"); p.S(4, 9, 3, sx * 62 + 3, 12, 5, "#c8262f"); }
      [-36, -12, 12, 36].forEach((x, i) => { const y = sag((x + 62) / 124); p.S(1, 6, 1, x, y - 5, 4, "#d9b64a"); p.S(7, 7, 7, x, y - 12, 4, ["#c8262f", "#e3b341", "#1f5eaa", "#c8262f"][i]); p.L(2, 2, 1, x - 1, y - 7, 8, "#ffffff"); });
      for (let i = 0; i < 6; i++) { const m = p.M(4, 4, 4, -50 + i * 20, sag((-50 + i * 20 + 62) / 124) + 12, 6, ["#ff5a4a", "#ffd75e", "#5ad0ff"][i % 3]); p.anim((t) => m.scale.setScalar(4 * (0.4 + 0.6 * Math.max(0, Math.sin(t * 3 + i * 1.3))))); }
    });
    k.piece({ at: "B", t: 0.5, w: 84, h: 30 }, (p) => { gift(p, -26, 0); gift(p, 0, 0, { c: "#1f5eaa", w: 22, h: 18, rib: "#fff" }); gift(p, 25, 0, { c: "#2f7a3c", w: 16, h: 12 }); });
    k.drift({ n: 22, cols: ["#ffffff", "#e8f2ff"], size: [2, 4], speed: [14, 28], sway: 8, kind: "fall", twirl: true });
  },
  // Easter: lilies, a lamb on the grass, a basket of eggs, the empty cross with a white cloth, falling petals
  easter(k) {
    k.piece({ id: "lilies", at: "L", t: 0.5, w: 46, h: 66 }, (p) => { p.S(18, 16, 18, 0, 0, 0, "#e8e2d2"); p.S(22, 3, 22, 0, 16, 0, "#d6cfbc"); flower(p, -9, 18, { h: 34, bell: true, ph: 0 }); flower(p, 8, 18, { h: 44, bell: true, ph: 1.4 }); flower(p, 0, 18, { h: 28, bell: true, ph: 2.6 }); });
    k.piece({ at: "R", t: 0.5, w: 58, h: 44 }, (p) => {
      p.S(54, 3, 30, 0, 0, 0, "#7ccf6a");
      for (const [x, z] of [[-9, -5], [9, -5], [-9, 5], [9, 5]]) p.S(4, 9, 4, x, 3, z, "#3a3a3a");
      p.S(26, 14, 16, 0, 12, 0, "#fbfbf6"); for (const x of [-9, 0, 9]) p.S(10, 8, 12, x, 24, 0, "#ffffff");
      const h = p.G(16, 22, 0); h.S(11, 11, 10, 0, 0, 0, "#3a3a3a"); h.S(4, 8, 3, -3, 9, -3, "#3a3a3a"); h.S(4, 8, 3, 3, 9, 3, "#3a3a3a"); p.swing(h, { amp: 0.16, speed: 1.5, axis: "z" });
      p.S(6, 6, 6, -15, 16, 0, "#ffffff");
    });
    k.piece({ at: "T", t: 0.4, w: 70, h: 40 }, (p) => { p.S(50, 14, 24, 0, 0, 0, "#c9a06a"); for (const y of [4, 9]) p.S(52, 1.5, 25, 0, y, 0, "#a8804a"); p.S(54, 3, 28, 0, 14, 0, "#e3b341"); ["#e8453f", "#f2c64d", "#8bd0e8", "#f7a1c4", "#8ac04a"].forEach((c, i) => { p.S(8, 11, 8, -18 + i * 9, 16 + (i % 2) * 2, (i % 3) * 3 - 3, c); p.L(8.2, 2, 8.2, -18 + i * 9, 21 + (i % 2) * 2, (i % 3) * 3 - 3, "#ffffff"); }); });
    k.piece({ id: "cross", pw: 30, at: "B", t: 0.5, w: 60, h: 66 }, (p) => { cross(p, 0, 0, { h: 56, wood: "#8a6a3a" }); p.S(14, 28, 6.5, 0, 28, 0, "#ffffff"); p.S(24, 4, 6.5, 0, 56, 0, "#ffffff"); p.S(8, 18, 6.5, -8, 12, 0, "#f3f3f8"); });
    k.glow({ at: "T", t: 0.5, w: 130, h: 40, hex: "#ffe27a", alpha: 0.16 });
    k.drift({ n: 14, cols: ["#f7a1c4", "#ffffff", "#ffe27a", "#c8b8f0"], size: [2.5, 4], speed: [10, 20], sway: 10, kind: "fall", twirl: true });
  },
  // Advent: the wreath with the right candles lit for the week, a purple banner, a star lantern
  advent(k, { now = new Date() } = {}) {
    const week = adventWeek(now), cols = ["#6b3fa0", "#6b3fa0", "#e58ab8", "#6b3fa0"];
    k.piece({ id: "wreath", at: "L", t: 0.5, w: 78, h: 74, min: 0.4 }, (p) => {
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.S(12, 9, 12, Math.cos(a) * 28, 0, Math.sin(a) * 18, i % 2 ? "#2f7a3c" : "#1f5e2c"); if (i % 4 === 1) p.S(4, 4, 4, Math.cos(a) * 28, 9, Math.sin(a) * 18 + 4, "#d8332a"); }
      [[-24, 2], [-9, -12], [9, -12], [24, 2]].forEach(([x, z], i) => taper(p, x, 9, { h: 24 + (i % 2) * 4, wax: cols[i], lit: i < week, w: 8 }));
      p.S(24, 3, 3, 0, 8, 17, "#d8332a");
    });
    k.piece({ id: "banner", at: "R", t: 0, w: 40, h: 100, anchor: "top" }, (p) => banner(p, 0, 100, { w: 28, h: 90, col: "#5b2e82", trim: GOLD, emblem: "star" }));
    k.piece({ at: "R", t: 0.8, w: 36, h: 64 }, (p) => hangLamp(p, 0, 64, 20, { glass: "#8a5ac0", metal: GOLD }));
    k.piece({ at: "T", t: 0.5, w: 110, h: 46 }, (p) => { for (let i = 0; i < 4; i++) { taper(p, -42 + i * 28, 0, { h: 14 + (i % 2) * 6, wax: cols[i], lit: i < week, w: 7 }); } p.S(104, 2.5, 14, 0, -2.5, 0, "#4a3a5a"); });
    k.glow({ at: "L", t: 0.5, w: 70, h: 60, hex: "#ffd98a", alpha: 0.13 });
    k.drift({ n: 9, cols: ["#ffd98a", "#fff0c0"], size: [1.5, 2.5], speed: [8, 16], sway: 5, kind: "rise" });
  },
  // Lent: plain and quiet: a bare cross with a purple cloth, a bowl of ashes, a draped cloth, one candle, a dry branch
  lent(k) {
    k.piece({ id: "cross", at: "L", t: 0.5, w: 44, h: 96 }, (p) => { cross(p, 0, 0, { h: 80, wood: "#5a4030", arm: 38 }); p.S(9, 36, 7, -4, 40, 0, "#5b2e82"); p.S(8, 12, 7, 14, 44, 0, "#5b2e82"); p.S(8, 12, 7, -14, 44, 0, "#5b2e82"); });
    k.piece({ id: "ashes", at: "R", t: 0.6, w: 44, h: 36 }, (p) => { p.S(34, 10, 26, 0, 0, 0, "#6a6a72"); p.S(38, 3, 30, 0, 10, 0, "#8a8a94"); p.S(30, 2, 22, 0, 10, 0, "#3a3a40"); p.S(10, 1, 3, 0, 12, 2, "#8a8a90"); p.S(3, 1, 10, 0, 12, 2, "#8a8a90"); });
    k.piece({ id: "candle", at: "R", t: 0.15, w: 30, h: 60 }, (p) => candle(p, 0, 0, { h: 30, holder: "#8a8a94", wax: "#efe6d2" }));
    k.piece({ at: "T", t: 0.5, w: 120, h: 40, anchor: "top" }, (p) => { p.S(112, 3, 8, 0, 37, 0, "#6a4a2a"); for (let i = 0; i < 6; i++) { const c = p.G(-46 + i * 18.5, 37, 0); c.S(16, 26 + (i % 3) * 3, 2, 0, -30 - (i % 3) * 3, 0, i % 2 ? "#5b2e82" : "#6e3b98"); p.swing(c, { amp: 0.02, speed: 0.6, ph: i }); } });
    k.piece({ at: "B", t: 0.4, w: 80, h: 56 }, (p) => { candle(p, -14, 0, { h: 18, holder: "#8a8a94", wax: "#efe6d2" }); for (const [x, a] of [[18, 0.5], [24, -0.4], [30, 0.2]]) { const g = p.G(x, 0, 0); g.group.rotation.z = a; g.S(2, 26, 2, 0, 0, 0, "#4a3a2e"); g.S(8, 2, 2, 3, 14, 0, "#4a3a2e"); } });
    k.drift({ n: 5, cols: ["#c8c0d0", "#ffffff"], size: [1.5, 2.5], speed: [4, 8], sway: 3, kind: "rise" });
  },
  // Pilgrim's Road: a staff with a gourd and a scallop shell, a signpost, a map, boots, drifting leaves
  pilgrim(k) {
    k.piece({ id: "staff", at: "L", t: 0.5, w: 40, h: 108 }, (p) => {
      p.S(5, 100, 5, 0, 0, 0, "#6a4528"); p.S(9, 9, 9, 0, 100, 0, "#8a5a30"); p.S(14, 3, 3, 0, 80, 0, "#8a5a30");
      const g = p.G(0, 78, 0); g.S(2, 10, 2, 0, -10, 2, "#8a6a3a"); g.S(14, 16, 14, 0, -26, 4, "#d9b64a"); g.S(8, 6, 8, 0, -10, 4, "#d9b64a"); g.S(10, 4, 3, 0, -20, 11.5, "#a8822a"); p.swing(g, { amp: 0.12, speed: 1.2 });
      for (let i = 0; i < 5; i++) p.S(4, 12 - Math.abs(i - 2) * 1.5, 3, -8 + i * 4, 56, 4, "#f6ecd2"); p.S(14, 4, 3, 0, 52, 4, "#e4d4a8");
    });
    k.piece({ id: "signpost", at: "R", t: 0.5, w: 60, h: 86 }, (p) => {
      p.S(6, 80, 6, 0, 0, 0, "#6a4528"); p.S(40, 11, 3, 8, 56, 3, "#c9a06a"); p.S(8, 11, 3, 30, 56, 3, "#c9a06a"); p.S(36, 11, 3, -6, 38, 3, "#c9a06a"); p.S(8, 11, 3, -26, 38, 3, "#c9a06a");
      p.S(22, 22, 3, 0, 64, 3.2, "#1f5eaa"); for (let i = 0; i < 5; i++) p.L(3.4, 8 + (i === 2 ? 3 : 0), 1, -6 + i * 3, 69, 5, "#f2cf6b"); p.L(14, 3, 1, 0, 68, 5, "#f2cf6b");
    });
    k.piece({ at: "T", t: 0.4, w: 100, h: 38 }, (p) => { p.S(76, 2, 36, 0, 0, 0, "#efdcb0"); for (const x of [-40, 40]) p.S(6, 7, 36, x, 0, 0, "#d8c28a"); for (let i = 0; i < 8; i++) p.L(3, 1, 3, -28 + i * 8, 2.2, -8 + Math.sin(i * 0.9) * 8, "#c8262f"); p.L(9, 1, 3, 30, 2.2, 6, "#c8262f"); p.L(3, 1, 9, 30, 2.2, 6, "#c8262f"); p.L(10, 1, 8, -22, 2.2, 12, "#6aa04c"); });
    k.piece({ at: "B", t: 0.5, w: 66, h: 26 }, (p) => { for (const [x, c] of [[-16, "#6a4528"], [14, "#7a5030"]]) { p.S(14, 16, 14, x, 0, 0, c); p.S(14, 5, 24, x, 0, 6, "#3a2414"); p.S(12, 4, 6, x, 12, 6, "#5a3a20"); } });
    k.drift({ n: 12, cols: ["#c9a050", "#b0703a", "#d8b868"], size: [3, 4.5], speed: [10, 18], sway: 14, kind: "fall", twirl: true });
  },
  // Bell Tower: a bell swinging on its frame, a bell rope, a row of little bells, pigeons on a ledge
  belltower(k) {
    k.piece({ id: "bell", at: "L", t: 0.5, w: 54, h: 90 }, (p) => {
      for (const x of [-22, 22]) { p.S(6, 78, 6, x, 0, 0, "#6a4528"); p.S(5, 20, 4, x + (x < 0 ? 6 : -6), 0, 0, "#6a4528"); }
      p.S(56, 7, 10, 0, 78, 0, "#7a5230"); bell(p, 0, 78, { s: 1.5, amp: 0.2 });
    });
    k.piece({ id: "rope", at: "R", t: 0, w: 30, h: 96, anchor: "top" }, (p) => {
      p.S(10, 5, 6, 0, 91, 0, "#6a4528"); const c = p.G(0, 91, 0); c.S(3, 56, 3, 0, -56, 0, "#d8c8a0");
      c.S(8, 14, 8, 0, -76, 0, "#c8262f"); c.S(8, 6, 8, 0, -82, 0, "#f6f1e6"); c.S(8, 6, 8, 0, -88, 0, "#c8262f"); p.swing(c, { amp: 0.08, speed: 0.9 });
    });
    k.piece({ at: "T", t: 0.5, w: 110, h: 54, anchor: "top" }, (p) => { p.S(104, 5, 8, 0, 49, 0, "#7a5230"); [[-34, 0.7], [0, 1], [34, 0.7]].forEach(([x, s], i) => bell(p, x, 49, { s, ph: i * 1.7, amp: 0.25 })); });
    k.piece({ at: "B", t: 0.5, w: 90, h: 32 }, (p) => { ledge(p, 0, 0, 80, { c: "#9aa0ae" }); bird(p, -16, 7, { body: "#8a8f9e", head: "#9aa0b0", ph: 0 }); bird(p, 12, 7, { body: "#a8a8b4", head: "#b8b8c4", face: -1, ph: 2.2 }); });
    k.drift({ n: 8, cols: ["#fff0b0", "#ffffff"], size: [2, 3], speed: [10, 18], sway: 8, kind: "rise", twirl: true });
  },
  // Mission Garden: corn, Kateri's lilies, a turtle that walks, pumpkins, fireflies
  mission(k) {
    k.piece({ id: "corn", at: "L", t: 0.55, w: 46, h: 96 }, (p) => { [[-12, 82, 0], [4, 96, 1.2], [14, 74, 2.4]].forEach(([x, h, ph]) => { const g = p.G(x, 0, 0); g.S(3, h, 3, 0, 0, 0, "#6aa84f"); for (let j = 0; j < 3; j++) { g.S(14, 3, 2, (j % 2 ? 7 : -7), 14 + j * 18, 0, "#5a9a40"); } g.S(7, 18, 6, 4, h * 0.55, 3, "#e8c24a"); g.S(8, 10, 7, 4, h * 0.55 - 2, 3, "#8ac04a"); p.swing(g, { amp: 0.04, speed: 1.1, ph }); }); });
    k.piece({ id: "lilies", at: "R", t: 0.55, w: 46, h: 70 }, (p) => { pot(p, 0, 0, { w: 26, h: 14, c: "#a8764a" }); flower(p, -9, 14, { h: 36, bell: true, head: "#ffffff", ph: 0 }); flower(p, 7, 14, { h: 48, bell: true, head: "#ffffff", ph: 1.3 }); flower(p, 0, 14, { h: 28, bell: true, head: "#fde8f0", ph: 2.5 }); });
    k.piece({ at: "T", t: 0.5, w: 100, h: 28 }, (p) => {
      const t = p.G(0, 0, 0);
      t.S(30, 12, 24, 0, 5, 0, "#6a8a4a"); for (const [x, z] of [[-8, -6], [6, -6], [-8, 6], [6, 6]]) t.S(8, 2, 8, x, 12, z, "#4a6a2a"); t.S(8, 6, 8, 19, 8, 0, "#8aa86a"); t.S(4, 5, 4, -10, 0, -8, "#8aa86a"); t.S(4, 5, 4, 8, 0, -8, "#8aa86a"); t.S(4, 5, 4, -10, 0, 8, "#8aa86a"); t.S(4, 5, 4, 8, 0, 8, "#8aa86a"); t.S(3, 3, 3, -17, 6, 0, "#8aa86a");
      p.anim((tm) => { t.group.position.x = Math.sin(tm * 0.25) * 30; t.group.rotation.y = Math.cos(tm * 0.25) > 0 ? 0 : Math.PI; t.group.position.y = Math.abs(Math.sin(tm * 3)) * 1.2; });
    });
    k.piece({ at: "B", t: 0.5, w: 80, h: 30 }, (p) => { for (const [x, s, c] of [[-24, 1, "#e8832a"], [0, 1.3, "#f0a040"], [26, 0.9, "#d8742a"]]) { p.S(16 * s, 11 * s, 16 * s, x, 0, 0, c); p.S(3, 5, 3, x, 11 * s, 0, "#5a8a3a"); p.S(10, 2, 8, x + 5, 12 * s, 0, "#5aa04a"); } });
    k.drift({ n: 12, cols: ["#fff6a0", "#d8ff90"], size: [2.5, 3.5], speed: [4, 9], sway: 14, kind: "rise" });
  },
  // Lighthouse, Star of the Sea: a lighthouse with a turning beam, a sailboat, waves, gulls, sea spray
  lighthouse(k) {
    k.piece({ id: "lighthouse", at: "L", t: 0.5, w: 54, h: 118 }, (p, phone) => {
      for (let i = 0; i < 5; i++) { const w = 30 - i * 2.4; p.S(w, 17, w, 0, i * 17, 0, i % 2 ? "#f6f1e6" : "#c8262f"); }
      p.S(36, 4, 36, 0, 85, 0, "#2a2a30"); p.S(18, 4, 18, 0, 89, 0, "#2a2a30"); p.L(14, 14, 14, 0, 91, 0, "#fff2b0"); p.S(20, 3, 20, 0, 105, 0, "#2a2a30"); p.S(16, 8, 16, 0, 108, 0, "#c8262f"); p.S(4, 5, 4, 0, 116, 0, "#2a2a30");
      p.S(6, 10, 3, 0, 8, 12, "#2a2a30");
      const bw = phone ? 11 : 26, beam = p.T(bw, 6, 3, 14, 94, 0, "#fff3b0", 0.55), beam2 = p.T(bw, 6, 3, -14, 94, 0, "#fff3b0", 0.55); // (a narrow beam on a phone: the margin is thin)
      p.anim((t) => { const c = Math.cos(t * 1.1); beam.scale.x = bw * Math.abs(c); beam.position.x = Math.sign(c || 1) * (6 + bw / 2 * Math.abs(c)); beam2.scale.x = bw * Math.abs(c); beam2.position.x = -Math.sign(c || 1) * (6 + bw / 2 * Math.abs(c)); });
    });
    k.piece({ id: "boat", at: "R", t: 0.55, w: 56, h: 84 }, (p) => {
      const b = p.G(0, 4, 0);
      b.S(46, 8, 18, 0, 0, 0, "#8a4a2a"); b.S(36, 4, 14, 0, -3, 0, "#6a3a20"); b.S(52, 2, 20, 0, 8, 0, "#f6f1e6"); b.S(3, 56, 3, -4, 10, 0, "#6a4528");
      b.S(2, 40, 18, 8, 16, 0, "#fbf6e8"); b.S(2, 22, 12, -14, 14, 0, "#f3ecd8"); b.S(8, 6, 2, -4, 66, 0, "#c8262f");
      p.anim((t) => { b.group.rotation.z = Math.sin(t * 1.1) * 0.06; b.group.position.y = 4 + Math.sin(t * 1.7) * 2; });
      for (let i = 0; i < 4; i++) { const w = p.M(18, 6, 12, -22 + i * 15, -4, 4, i % 2 ? "#4a8fd0" : "#2b6cb0"); p.anim((t) => { w.position.y = 1 + Math.sin(t * 2.2 + i * 1.3) * 2.5; }); }
    });
    // two gulls: a round white body, a head with a yellow beak, a tail, and wings in a V with dark tips that flap
    k.piece({ at: "T", t: 0.5, w: 110, h: 36, tilt: 0 }, (p) => {
      [[-22, 0], [24, 2.4]].forEach(([x, ph], i) => {
        const g = p.G(x, 14, 0), wl = g.G(-4, 3, 0), wr = g.G(4, 3, 0), dir = i ? -1 : 1;
        g.S(13, 7, 8, 0, 0, 0, "#ffffff"); g.S(7, 6, 7, 9 * dir, 4, 0, "#ffffff"); g.S(5, 2, 3, 14 * dir, 6, 0, "#f2a030"); g.S(8, 4, 5, -9 * dir, 1, 0, "#dfe6f0"); g.L(1.6, 1.6, 1, 10 * dir, 8, 3.8, "#1a1a1a");
        wl.S(12, 3, 7, -6, 0, 0, "#ffffff"); wl.S(7, 3, 6, -15, 0, 0, "#4a5262"); wr.S(12, 3, 7, 6, 0, 0, "#f3f6fb"); wr.S(7, 3, 6, 15, 0, 0, "#4a5262");
        p.anim((t) => { g.group.position.set(x + Math.sin(t * 0.5 + ph) * 10, 14 + Math.sin(t * 0.9 + ph) * 5, 0); const f = Math.sin(t * 5 + ph) * 0.45; wl.group.rotation.z = -(0.4 + f); wr.group.rotation.z = 0.4 + f; });
      });
    });
    k.piece({ at: "B", t: 0.5, w: 120, h: 16 }, (p) => { for (let i = 0; i < 10; i++) { const w = p.M(14, 7, 10, -57 + i * 12.6, 0, 0, i % 2 ? "#4a8fd0" : "#2b6cb0"); p.anim((t) => { w.position.y = 3.5 + Math.sin(t * 2 + i * 0.9) * 3; }); } });
    k.drift({ n: 10, cols: ["#e4f4ff", "#bfe3f8"], size: [2, 3.5], speed: [10, 20], sway: 8, kind: "rise" });
  },
};
