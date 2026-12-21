// Little props shared by several tables (decor-tables.js). Each draws into a piece `p` (decor-kit.js): x centered on 0, y up from the base,
// sizes are design pixels (a candle is about 50 tall). Nothing here is a light: flames and glass are flat unlit blocks.

/** A candle in a holder; the flame flickers. Height of the stand is 16. */
export function candle(p, x, y, { h = 30, wax = "#f7ecd2", holder = "#d9a93a", size = 1, flame = "#ffb02e", w = 9 } = {}) {
  p.S(18, 3, 18, x, y, 0, holder); p.S(5, 10, 5, x, y + 3, 0, holder); p.S(15, 3, 15, x, y + 13, 0, holder);
  p.S(w, h, w, x, y + 16, 0, wax); p.S(2, 4, 2, x, y + 16 + h, 0, "#2a2018"); p.flame(x, y + 19 + h, 0, { size, hex: flame });
}
/** A plain pillar candle with no holder (used in wreaths and on shelves). */
export function taper(p, x, y, { h = 24, wax = "#f7ecd2", lit = true, w = 8, flame = "#ffb02e" } = {}) {
  p.S(w, h, w, x, y, 0, wax); p.S(2, 3, 2, x, y + h, 0, "#2a2018"); if (lit) p.flame(x, y + h + 2, 0, { size: 0.9, hex: flame });
}
/** A fluted column with a base and a capital. */
export function column(p, x, y, h, { c = "#f4f1ea", edge = "#d6d0c2", gold = "#d4a637" } = {}) {
  p.S(26, 6, 26, x, y, 0, edge); p.S(20, 4, 20, x, y + 6, 0, c); p.S(14, h - 22, 14, x, y + 10, 0, c);
  for (const dx of [-5, 0, 5]) p.S(2, h - 24, 15, x + dx, y + 11, 0, edge);
  p.S(20, 4, 20, x, y + h - 12, 0, c); p.S(26, 5, 26, x, y + h - 8, 0, edge); p.S(30, 3, 30, x, y + h - 3, 0, c); p.S(30, 1.5, 30, x, y + h, 0, gold);
}
/** A cloth banner hung from a rod; it sways. The pivot sits at the rod. */
export function banner(p, x, yTop, { w = 26, h = 70, col = "#7a1c30", trim = "#e3b341", emblem = "cross", swing = 0.07, ph = 0 } = {}) {
  p.S(w + 8, 3, 5, x, yTop, 0, trim); p.S(3, 3, 3, x - w / 2 - 4, yTop, 0, trim); p.S(3, 3, 3, x + w / 2 + 4, yTop, 0, trim);
  const c = p.G(x, yTop, 0);
  c.S(w, h - 14, 3, 0, -h + 14, 0, col); c.S(w * 0.5, 7, 3, -w * 0.25, -h + 7, 0, col); c.S(w * 0.5, 7, 3, w * 0.25, -h + 7, 0, col); c.S(w * 0.25, 7, 3, 0, -h, 0, col);
  c.S(2, h - 12, 3.5, -w / 2, -h + 14, 0.3, trim); c.S(2, h - 12, 3.5, w / 2, -h + 14, 0.3, trim);
  const e = (bw, bh, bx, by, hex = trim) => c.S(bw, bh, 3.6, bx, -h * 0.5 + by, 0.4, hex);
  if (emblem === "cross") { e(4, 22, 0, -11); e(14, 4, 0, 2); }
  else if (emblem === "star") { e(3, 20, 0, -10); e(18, 3, 0, 2); e(7, 7, 0, -2, "#fff2b0"); }
  else if (emblem === "dove") { e(14, 6, 0, 0, "#fff"); e(6, 8, -5, 4, "#fff"); e(6, 8, 5, 4, "#fff"); e(4, 4, 8, 0, "#fff"); }
  else if (emblem === "crown") { e(18, 5, 0, -4); for (const dx of [-7, 0, 7]) e(4, 8, dx, 1); }
  else if (emblem === "lily") { e(2, 20, 0, -18, "#5aa860"); e(9, 7, 0, 3, "#fff"); e(5, 10, -6, 0, "#fff"); e(5, 10, 6, 0, "#fff"); }
  p.swing(c, { amp: swing, speed: 1.1, ph });
  return c;
}
/** A lamp on a chain that swings gently; a red (or gold) flame inside. Pivot at the top. */
export function hangLamp(p, x, yTop, len = 30, { metal = "#d4a637", glass = "#c8262f", ph = 0, amp = 0.1 } = {}) {
  const c = p.G(x, yTop, 0);
  c.S(2, len, 2, 0, -len, 0, "#8a6a2a");
  c.S(18, 3, 18, 0, -len - 3, 0, metal); c.S(14, 10, 14, 0, -len - 13, 0, metal); c.L(10, 8, 10, 0, -len - 12, 1, glass);
  c.S(18, 3, 18, 0, -len - 16, 0, metal); c.S(6, 6, 6, 0, -len - 22, 0, metal);
  c.flame(0, -len - 12, 1, { size: 0.7, hex: "#ffd75e", core: "#fff" });
  p.swing(c, { amp, speed: 1.0, ph });
  return c;
}
/** A flowerpot (clay) of a given width. */
export function pot(p, x, y, { w = 20, h = 14, c = "#c25a38", rim = "#a24a2e" } = {}) { p.S(w - 4, h, w - 4, x, y, 0, c); p.S(w, 4, w, x, y + h, 0, rim); }
/** A stem with leaves and a flower head, sways slightly. */
export function flower(p, x, y, { h = 36, head = "#ffffff", core = "#f2c64d", stem = "#4c9a55", s = 1, ph = 0, bell = false } = {}) {
  const c = p.G(x, y, 0);
  c.S(2, h, 2, 0, 0, 0, stem); c.S(6, 3, 2, -4, h * 0.35, 0, stem); c.S(6, 3, 2, 4, h * 0.55, 0, stem);
  if (bell) { c.S(9 * s, 9 * s, 9 * s, 0, h - 4, 0, head); c.S(5 * s, 5 * s, 5 * s, 0, h - 8, 0, head); c.S(3, 3, 3, 0, h + 3, 0, core); }
  else { for (const [dx, dy] of [[-5, 0], [5, 0], [0, 5], [0, -5]]) c.S(5 * s, 5 * s, 3, dx * s, h + dy * s - 2, 0, head); c.S(5 * s, 5 * s, 4, 0, h - 2, 0.3, core); }
  p.swing(c, { amp: 0.06, speed: 1.3, ph });
}
/** A loaf of bread. */
export function loaf(p, x, y, { w = 30, h = 14, crust = "#b9763a", top = "#d49a55" } = {}) { p.S(w, h * 0.6, h, x, y, 0, crust); p.S(w * 0.82, h * 0.5, h * 0.8, x, y + h * 0.5, 0, top); for (const dx of [-0.25, 0, 0.25]) p.S(2, 2, h * 0.7, x + dx * w, y + h * 0.95, 0, crust); }
/** A closed or open book. */
export function book(p, x, y, { w = 36, h = 6, d = 26, cover = "#7a1c30", page = "#f6ecd2", gold = "#e3b341" } = {}) { p.S(w, h, d, x, y, 0, cover); p.S(w - 3, h - 2, d - 2, x + 1, y + 1, 0, page); p.S(w, h * 0.5, d, x - 0, y, 0, cover); p.S(3, h, d, x - w / 2 + 1, y, 0, gold); }
/** An open book seen from the front: two pages and lines of text. */
export function openBook(p, x, y, { w = 64, cover = "#7a1c30", page = "#fbf3dc", ink = "#7a5a3a", initial = "#c8262f", gold = "#e3b341" } = {}) {
  p.S(w + 6, 4, 34, x, y, 0, cover); p.S(w / 2 - 1, 5, 30, x - w / 4, y + 4, 0, page); p.S(w / 2 - 1, 5, 30, x + w / 4, y + 4, 0, page); p.S(2, 6, 30, x, y + 4, 0, "#b89c68");
  for (let i = 0; i < 4; i++) { p.S(w / 2 - 12, 1, 2, x - w / 4 + 2, y + 9.2, -10 + i * 6, ink); p.S(w / 2 - 12, 1, 2, x + w / 4 - 2, y + 9.2, -10 + i * 6, ink); }
  p.S(7, 1.2, 7, x - w / 2 + 6, y + 9.2, -11, initial); p.S(3, 1.2, 3, x + w / 2 - 8, y + 9.2, 8, gold);
}
/** A plain wooden cross standing on a little base. */
export function cross(p, x, y, { h = 60, wood = "#6a4528", arm = 26, base = "#4a3020" } = {}) {
  p.S(18, 5, 14, x, y, 0, base); p.S(6, h, 5, x, y + 5, 0, wood); p.S(arm, 6, 5, x, y + 5 + h * 0.62, 0, wood);
}
/** A bell on a yoke; the bell swings under it. */
export function bell(p, x, yTop, { c = "#c49532", hi = "#e8c85a", s = 1, ph = 0, amp = 0.2 } = {}) {
  const g = p.G(x, yTop, 0);
  g.S(5 * s, 5 * s, 5 * s, 0, -5 * s, 0, "#6a4a2a");
  g.S(22 * s, 8 * s, 18 * s, 0, -14 * s, 0, c); g.S(16 * s, 8 * s, 14 * s, 0, -9 * s - 5 * s, 0, c); g.S(26 * s, 4 * s, 22 * s, 0, -24 * s, 0, hi); g.S(4 * s, 3 * s, 4 * s, 0, -27 * s, 0, "#6a4a2a");
  g.S(3 * s, 3 * s, 3 * s, 0, -26 * s, 0, "#3a2a18");
  p.swing(g, { amp, speed: 1.6, ph });
  return g;
}
/** A star made of blocks (a plus with a bright core). */
export function star(p, x, y, { s = 1, hex = "#fff2b0", core = "#ffffff" } = {}) { p.L(4 * s, 22 * s, 3, x, y - 11 * s, 0, hex); p.L(22 * s, 4 * s, 3, x, y - 2 * s, 0, hex); p.L(10 * s, 10 * s, 3, x, y - 5 * s, 0.5, core); }
/** A small gift box with a ribbon. */
export function gift(p, x, y, { w = 18, h = 14, c = "#c8262f", rib = "#f2d36b" } = {}) { p.S(w, h, w, x, y, 0, c); p.S(3, h + 0.4, w + 0.4, x, y, 0, rib); p.S(w + 0.4, h + 0.4, 3, x, y, 0, rib); p.S(8, 4, 4, x - 3, y + h, 0, rib); p.S(8, 4, 4, x + 3, y + h, 0, rib); }
/** A stone ledge or shelf. */
export function ledge(p, x, y, w, { c = "#cfc8b4", d = 14 } = {}) { p.S(w, 5, d, x, y, 0, c); p.S(w, 2, d + 1, x, y + 5, 0, "#e4dfd0"); }

/** A small bird on a ledge: its head bobs. */
export function bird(p, x, y, { body = "#9a6a3a", head = "#b0804a", ph = 0, face = 1 } = {}) {
  p.S(14, 10, 16, x, y, 0, body); p.S(4, 8, 10, x - face * 7, y + 3, 0, "#6a4a2a"); p.S(4, 5, 8, x - face * 10, y + 2, 0, "#6a4a2a");
  const h = p.G(x + face * 6, y + 9, 0); h.S(9, 9, 9, 0, 0, 0, head); h.S(4, 2.5, 3, face * 6, 3, 0, "#e8a030"); h.S(2, 2, 2, face * 2.5, 5, 4.6, "#111");
  p.swing(h, { amp: 0.28, speed: 3.1, ph, axis: "x" });
}
/** A little chain of beads along a curve. */
export function beads(p, pts, { a = "#5a2a1c", b = "#e3b341", s = 4 } = {}) { pts.forEach(([x, y], i) => p.S(s, s, s, x, y, 0, i % 5 === 4 ? b : a)); }


/** A stack of three books lying down. */
export function bookStack(p, x, y, { cols = ["#7a1c30", "#1f4aa8", "#2f6a3c"], gold = "#e3b341" } = {}) {
  cols.forEach((c, i) => { const w = 34 - i * 4; p.S(w, 7, 24 - i * 2, x + (i % 2) * 2 - 1, y + i * 7, 0, c); p.S(w - 2, 3.5, 22 - i * 2, x + 1 + (i % 2) * 2 - 1, y + i * 7 + 1.7, 1.2, "#f6ecd2"); p.S(w, 1.4, 25 - i * 2, x + (i % 2) * 2 - 1, y + i * 7 + 2.5, 0, gold); });
}
/** A little stone urn with a plant in it. */
export function urn(p, x, y, { c = "#d8d2c0", leaf = "#5b8a4a", bloom = null } = {}) {
  p.S(18, 4, 18, x, y, 0, c); p.S(12, 8, 12, x, y + 4, 0, c); p.S(22, 12, 22, x, y + 12, 0, c); p.S(24, 3, 24, x, y + 24, 0, "#ece7d8");
  for (let i = 0; i < 4; i++) p.S(5, 12 + (i % 2) * 6, 4, x - 8 + i * 5.3, y + 27, 0, leaf); if (bloom) for (let i = 0; i < 3; i++) p.S(5, 5, 4, x - 6 + i * 6, y + 40, 1, bloom);
}
/** A row of small flames-less votive stands (brass) with a single candle. */
export function votive(p, x, y, { glass = "#b81c2c", flame = true } = {}) { p.S(18, 3, 18, x, y, 0, "#6a4a2a"); p.L(14, 18, 14, x, y + 3, 0, glass); p.S(16, 3, 16, x, y + 21, 0, "#6a4a2a"); if (flame) p.flame(x, y + 6, 0, { size: 1 }); }
