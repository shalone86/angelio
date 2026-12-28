// The party at the end of How We Live (live-3d/party, Dec 2026): the long table in Brother's cloister garden, where everybody has a place. The children just watch.
// Loaded last: after how-we-live, lent-easter (the watering can) and party.js. How people move (`party:`): the words are in party-pray.js.
//   SETS["live-party"]    the cloister of how-we-live.js on a golden afternoon: one long table with a flower garland, food from many lands, and an empty place kept for whoever
//                           comes; Saint Francis in stone with his birds; two olive trees; swags of leaves and flowers. Marks: see MARKS. Shots: friar, wide, table.
//   More words for `party:` in this set, all of them small kindnesses or games on the beat:
//     [0, chain, 1]        in the long dance, twice round a long ring before the table; the number is the place in RING below
//     [0, sit]            sits down on the bench behind him (`bench: true`), or on the chair he stands at (`chair: true`)
//     [0, toss]           throws the ball to the other one who tosses, and catches it (Leo and Max share it now)
//     [0, water]          waters the flowers
//     [0, birds]          holds out his hands, and a blue bird comes down on them
//     [0, cross, latin]   the Latin sign of the cross
//   `wheels: true`: she sits in her wheelchair, whose wheels turn as far as it rolls. `tune: organ | bass | drum`: stands at that instrument.
//   The bread basket goes from hand to hand along the whole table and back to where it stood: BREAD below.
//   PROPS.wheelchair, ["portative-organ"], ["upright-bass"], ["francis-statue"], ["flower-swag"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, WARM, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const turnTo = (a, b, k) => a + (mod(b - a + Math.PI, Math.PI * 2) - Math.PI) * k;
  const WOOD = ["#8a5230", "#7e4a2a", "#965c38"], GOLD = ["#e2b444", "#d6a636", "#eec25a"];
  const disc = (v, r, y, c, hole = -1, cx = 0, cz = 0) => { for (let x = -Math.ceil(r); x <= r; x++) for (let z = -Math.ceil(r); z <= r; z++) { const d = Math.hypot(x, z); if (d <= r && d > hole) v.set(cx + x, y, cz + z, typeof c === "function" ? c(x, y, z) : c); } };

  // ───────── new things ─────────
  // a wheelchair for a child: a bright blue frame, a red seat and back, big wheels with a rim to push, spokes with ribbons, small front wheels, a foot rest
  const chairVox = () => {
    const v = new Vox(), B = mix("#2f6fc0", 0.05), R = mix("#c8453a", 0.05), D = "#3a3f4a";
    v.box(-13, 9, -8, 12, 10, 9, R); for (const x of [-14, 13]) { v.box(x, 8, -9, x, 9, 10, B); v.box(x, 9, -10, x, 25, -9, B); v.box(x, 26, -13, x, 26, -9, B); v.box(x, 25, -15, x, 26, -12, D); v.box(x, 3, 10, x, 8, 10, B); v.box(x, 3, 10, x, 3, 15, B); v.box(x, 16, -8, x, 16, 4, D); v.box(x, 10, 4, x, 15, 4, B); }
    v.box(-13, 13, -10, 12, 24, -9, (x, y) => ((x + 40) % 6 < 1 ? "#e8bc4a" : R(x, y, 0))); v.box(-13, 25, -10, 12, 25, -10, "#e8bc4a");
    v.box(-12, 3, 12, 11, 3, 17, D); for (const x of [-12, 11]) for (let y = 0; y <= 4; y++) for (let z = -2; z <= 2; z++) if (Math.hypot(y - 2, z) <= 2.3) v.set(x, y, 7 + z, Math.hypot(y - 2, z) < 1 ? "#d8dce2" : "#2a2a30");
    return v;
  };
  const wheelVox = () => {                                                                            // one big wheel in the x = 0 plane, its hub at the origin
    const v = new Vox(), R = 11; for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) { const d = Math.hypot(y, z), a = Math.atan2(y, z), sp = Math.abs(mod(a + Math.PI / 8, Math.PI / 4) - Math.PI / 8) * d < 0.62; if (d > R + 0.2) continue;
      if (d > R - 1.4) { v.set(0, y, z, "#2a2a30"); v.set(1, y, z, "#34343c"); } else if (d > R - 2.6) v.set(0, y, z, "#d8dce2"); else if (d < 1.6) { v.set(0, y, z, "#d8dce2"); v.set(1, y, z, "#e8bc4a"); } else if (sp) v.set(0, y, z, d > 4 && d < 7 ? ["#e8574a", "#f0c040", "#4f9a48", "#7a5ac0"][Math.round(mod(a, Math.PI * 2) / (Math.PI / 4)) % 4] : "#c4c9d0"); }
    return v;
  };
  const wholeChair = () => { const v = chairVox(); for (const s of [-1, 1]) for (const [x, y, z, c] of wheelVox().m.values()) v.set(s < 0 ? -16 - x : 15 + x, y + 11, z - 3, c); return v; };
  // a portative organ, the little one of the Middle Ages: two rows of bright pipes from long to short, a carved case, a row of keys, bellows behind, on a small stand
  const organVox = () => {
    const v = new Vox(), W = mix("#7a4a28", 0.07), L = "#9a6438";
    for (const x of [-15, 13]) for (const z of [-6, 4]) v.box(x, 0, z, x + 2, 9, z + 2, W); v.box(-14, 4, -5, 14, 5, -4, W); v.box(-17, 10, -8, 17, 11, 8, L);
    v.box(-15, 12, -6, 15, 18, 5, (x, y, z) => (z === 5 && y > 13 && y < 17 && Math.abs(mod(x, 8) - 4) + Math.abs(y - 15) < 3 ? "#e2b444" : y === 18 || y === 12 ? L : W(x, y, z)));
    for (let k = 0; k < 14; k++) { const h = 16 - Math.round(k * 0.78), x = -14 + k * 2; for (const [z, c, d] of [[3, "#e6c264", 0], [1, "#cfa646", 1]]) { v.box(x, 19, z, x + 1, 19 + h - d, z + 1, (a, y) => (y === 22 ? "#4a3418" : y > 18 + h - d ? "#f4dc90" : a === x ? c : "#b88c34")); } }
    for (const x of [-16, 15]) v.box(x, 12, 2, x, x < 0 ? 37 : 26, 3, W); for (let k = 0; k < 30; k++) v.box(-15 + k, 33 - Math.round(k * 0.36), 4, -15 + k, 34 - Math.round(k * 0.36), 5, k % 5 === 2 ? "#c8303a" : L);
    v.box(-12, 14, -9, 12, 14, -7, "#5a3418"); for (let k = 0; k < 12; k++) v.box(-12 + k * 2, 15, -9, -11 + k * 2, 15, -7, k % 3 === 1 ? "#2c2420" : "#f4ead0"); return v;
  };
  // an upright bass: a waisted body of red-brown wood with a light edge, f-holes, a bridge, four strings, a long neck and a scroll, on its pin
  const bassVox = () => {
    const v = new Vox(), half = (y) => (y < 22 ? 9.6 * Math.sqrt(Math.max(0, 1 - ((y - 11) / 11.4) ** 2)) : 0), upper = (y) => 7.4 * Math.sqrt(Math.max(0, 1 - ((y - 25) / 9.4) ** 2));
    v.box(-1, 0, -1, 0, 3, 0, "#c4c9d0"); for (let y = 3; y <= 37; y++) { const w = Math.max(half(y - 2), upper(y - 1), y > 16 && y < 26 ? 5.2 : 0); for (let x = -10; x <= 9; x++) { const d = Math.abs(x + 0.5); if (d > w) continue; const rim = d > w - 1.2; for (let z = -4; z <= 2; z++) if (z < 2 || !rim) v.set(x, y, z, z === 2 ? pick(["#a8522a", "#b05a30", "#a04c26"], x >> 1, y >> 3) : z === 1 && rim ? "#e0b070" : pick(["#7a3418", "#823a1c"], x, y >> 1, z)); } }
    for (const s of [-1, 1]) for (const [x, y] of [[4, 16], [3, 17], [3, 18], [3, 19], [3, 20], [2, 21]]) v.set(s < 0 ? -x - 1 : x, y, 2, "#2c1810");
    v.box(-3, 15, 3, 2, 16, 3, "#e8c890"); v.box(-2, 5, 3, 1, 12, 3, "#2c2018"); v.box(-2, 24, 3, 1, 52, 3, "#2c2018"); v.box(-2, 35, 0, 1, 53, 2, "#7a3418"); for (const x of [-2, -1, 0, 1]) for (let y = 12; y <= 52; y++) v.set(x, y, 4, y % 40 === 0 ? "#fff" : "#e8e0cc");
    v.box(-2, 54, 0, 1, 59, 2, "#6a2c14"); v.box(-2, 58, 1, 1, 60, 4, "#823a1c"); for (const [x, y] of [[-4, 55], [-4, 58], [3, 55], [3, 58]]) { v.set(x, y, 1, "#e2b444"); v.set(x < 0 ? -3 : 2, y, 1, "#e2b444"); } return v;
  };
  // Saint Francis in pale stone: his habit with the cord and its three knots, a hood, arms held out, doves on his hands and shoulder, a thin gold ring behind his head
  const francisVox = () => {
    const v = new Vox(), S = (x, y, z) => pick(["#d6cdb8", "#cec4ac", "#ddd5c2", "#c6bba2"], x >> 1, y >> 1, z >> 1), H = mix("#b8ab92", 0.05), F = mix("#e6decc", 0.03);
    v.box(-13, 0, -11, 12, 3, 10, ashlar(WARM, "x", 4, 8)); v.box(-11, 4, -9, 10, 12, 8, ashlar(WARM, "x", 4, 7)); v.box(-12, 13, -10, 11, 14, 9, "#d8ccae"); for (let i = 0; i < 60; i++) { const x = Math.floor(hash(i, 2) * 26) - 13, y = Math.floor(hash(i, 3) * 9); v.set(x, y, y > 3 ? 9 : 11, pick(LEAF, i, 1)); if (i % 6 === 0) v.set(x, y + 1, y > 2 ? 9 : 11, "#f0a0b8"); }
    for (let y = 15; y <= 42; y++) { const k = (y - 15) / 27, rx = 8.8 - k * 2.6 + (y > 38 ? -0.8 : 0), rz = 6.8 - k * 1.8; for (let x = -10; x <= 9; x++) for (let z = -8; z <= 7; z++) { const X = x + 0.5, Z = z + 0.5, d = Math.hypot(X / rx, Z / rz); if (d > 1 || d < 0.6) continue; const fold = y < 28 && mod(Math.round(Math.atan2(Z, X) * 6), 3) === 0; v.set(x, y, z, y === 29 || y === 30 ? "#f0e8d4" : fold ? H(x, y, z) : S(x, y, z)); } }
    for (const [y, x] of [[28, 3], [27, 3], [26, 3], [25, 2], [24, 3], [23, 3], [22, 2], [21, 3], [20, 3], [19, 2]]) { v.box(3, y, 6, 3, y, 7, "#f0e8d4"); if (x === 2) v.box(2, y, 7, 4, y, 7, "#e2d8c0"); }
    for (const s of [-1, 1]) { for (let k = 0; k <= 9; k++) v.box(s < 0 ? -8 - k : 5 + k, 35 - Math.round(k * 0.35), -2 + (k >> 2), s < 0 ? -6 - k : 7 + k, 39 - Math.round(k * 0.35), 2 + (k >> 2), S); const hx = s < 0 ? -20 : 17; v.box(hx, 33, 1, hx + 2, 35, 4, F); }
    disc(v, 7.6, 41, H); disc(v, 7.2, 42, H); disc(v, 6.2, 43, H);                                       // the hood on his shoulders
    v.box(-6, 43, -5, 5, 55, 5, F); v.box(-7, 47, -6, 6, 56, 3, H); v.box(-6, 57, -6, 5, 58, 5, H); v.box(-7, 54, 3, 6, 56, 5, H); v.box(-3, 57, -3, 2, 58, 2, F); v.box(-5, 47, 4, 4, 53, 6, F); v.box(-5, 44, 5, 4, 47, 6, H); v.box(-2, 47, 6, 1, 47, 7, F); for (const x of [-4, 2]) v.box(x, 50, 6, x + 1, 51, 6, "#8a7f6a");
    for (let x = -12; x <= 11; x++) for (let y = 40; y <= 63; y++) { const d = Math.hypot(x + 0.5, y - 51.5); if (d <= 11.6 && d > 9.6) v.set(x, y, -7, GOLD[(x + y) % 3 === 0 ? 2 : 0]); }
    const dove = (x, y, z, s) => { v.box(x - 1, y, z - 2, x + 1, y + 2, z + 2, "#f6f2e8"); v.box(x - 1, y + 2, z + 1, x + 1, y + 4, z + 3, "#fbf8f0"); v.set(x, y + 3, z + 4, "#e0a040"); v.box(x - 1, y + 1, z - 5, x + 1, y + 1, z - 3, "#ddd6c6"); v.set(x + s, y + 3, z + 3, "#3a3632"); v.box(x + s * 2, y + 1, z - 2, x + s * 2, y + 2, z + 1, "#e6e0d2"); };
    dove(-19, 36, 2, 1); dove(18, 36, 2, -1); dove(7, 43, 0, 1); return v;
  };
  // a swag of leaves and flowers between two hooks, `len` blocks wide and `sag` deep, with ribbons at its ends
  const swagVox = (len = 60, sag = 12, drop = 0) => {
    const v = new Vox(), h = len / 2; for (let i = 0; i <= len; i++) { const k = i / len, y = Math.round(k * drop - sag * 4 * k * (1 - k)), r = 1.7 + Math.sin(k * Math.PI) * 1.1; for (let a = -3; a <= 3; a++) for (let c = -2; c <= 2; c++) if (Math.hypot(a, c) < r - hash(i, a, c) * 0.9) v.set(Math.round(i - h), y + a, c, pick(LEAF, i, a, c));
      if (i % 5 === 2) { const c = BLOOM[(i * 7) % 6]; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) v.set(Math.round(i - h) + a, y + b + (i % 2), 3, a || b ? c : "#f4dc70"); } }
    for (const [x, y, s] of [[-h, 0, 1], [h, drop, -1]]) for (let k = 0; k < 9; k++) { v.set(Math.round(x) + s * (k >> 2), y - 2 - k, 1, "#f4ead0"); v.set(Math.round(x) + s * ((k >> 2) + 2), y - 2 - Math.min(k, 7), 1, "#e8a83a"); } return v;
  };
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  const CV = 0.0245;
  // the wolf of Gubbio, who stopped being fierce when Saint Francis called him "Brother Wolf": thick grey fur, a pale chest, a bushy tail, and a garland of
  // flowers the children made. Nose to +z; each leg is its own piece, so he walks
  const WOLF = { legs: [[-4, 7], [4, 7], [-4, -9], [4, -9]] }, wolfVox = (part = "all") => { const v = new Vox(), F = (x, y, z) => (y > 17 ? pick(["#6f747e", "#666b75", "#777c86"], x, y, z >> 1) : pick(["#8d929b", "#858a94", "#979ca4"], x, y >> 1, z)), pale = (x, y, z) => pick(["#e6e2d8", "#dcd8cc"], x, y, z);
    if (part === "all" || part === "leg") for (const [lx, lz] of part === "leg" ? [[0, 0]] : WOLF.legs) { v.box(lx - 1, 2, lz - 1, lx + 1, 10, lz + 1, (x, y, z) => (y < 6 ? pale(x, y, z) : F(x, y, z))); v.box(lx - 1, 0, lz - 1, lx + 1, 1, lz + 2, "#cfcabd"); }
    if (part === "leg") return v;
    for (let z = -12; z <= 10; z++) for (let x = -6; x <= 6; x++) for (let y = 8; y <= 20; y++) { const w = z > 3 ? 6 : 5, h = z > 3 ? 6.2 : 5.2, c = z > 3 ? 14.4 : 14; if (Math.hypot(x / w, (y - c) / h) <= 1 && Math.abs(z + 1) < 11.6 - Math.hypot(x, y - c) * 0.22) v.set(x, y, z, y < 11 || (z > 7 && Math.abs(x) < 4 && y < 17) ? pale(x, y, z) : F(x, y, z)); }
    for (let i = 0; i < 13; i++) { const r = i < 2 ? 1.4 : i < 9 ? 2.7 : 2.7 - (i - 8) * 0.55, cy = 16 - i * 0.55, cz = -12 - i * 0.85; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (Math.hypot(x, y) <= r) v.set(x, Math.round(cy + y), Math.round(cz), i > 9 ? pale(x, y, i) : F(x, Math.round(cy + y), i)); }   // the tail, low and friendly
    v.box(-5, 17, 9, 5, 25, 15, (x, y, z) => (Math.abs(x) > 3 && y < 21 ? pale(x, y, z) : F(x, y + 4, z))); v.box(-4, 26, 10, 4, 26, 14, F); v.box(-6, 18, 9, 6, 21, 11, pale);
    v.box(-2, 17, 16, 2, 20, 20, (x, y, z) => (y > 19 ? F(x, 20, z) : pale(x, y, z))); v.box(-1, 20, 20, 1, 21, 21, "#26222a"); v.box(-1, 17, 21, 1, 17, 21, "#c86a6a");
    for (const s of [-1, 1]) { v.box(s * 3 - 1, 27, 10, s * 3 + 1, 28, 11, F); v.set(s * 3, 29, 10, "#5a5f69"); v.set(s * 3, 30, 10, "#5a5f69"); v.set(s * 3, 28, 12, "#d8a8a0"); v.box(s * 3 - (s < 0 ? 0 : 1), 21, 16, s * 3 + (s < 0 ? 1 : 0), 22, 16, "#2a1a10"); v.set(s * 3, 22, 16, "#f4d27a"); v.box(s * 3 - 1, 23, 16, s * 3 + 1, 23, 16, pale); }
    for (let a = 0; a < 26; a++) { const t = a / 26 * Math.PI * 2, x = Math.round(Math.cos(t) * 6.6), y = Math.round(15.6 + Math.sin(t) * 6.4), z = 8 + Math.round(Math.sin(t) * -1.6); v.set(x, y, z, pick(LEAF, a, 1)); v.set(x, y, z + 1, a % 2 ? pick(LEAF, a, 2) : BLOOM[(a >> 1) % 6]); if (a % 4 === 0) { const c = BLOOM[(a >> 2) % 6]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) v.set(x + dx, y + dy, z + 2, c); v.set(x, y, z + 2, "#f4dc70"); } }
    return v; };
  // the parish pony of the games (golden, white socks, cream mane, red saddle) for his notes "The horse design needs a detail upgrade", then "maybe too detailed now"
  // (Dec 23, 2026): a real horse's shape in blocks twice the wolf's, flat colors, so he fits the plain animals beside him. Each leg and the tail move
  const PONY = { u: 0.061, hip: 8, legs: [[-2, 4], [2, 4], [-2, -6], [2, -6]], tail: [0, 13, -9] }, ponyVox = (part = "all") => { const v = new Vox(), C = "#d99d4c", D = "#c98d40", H = "#faf5ec", S = "#e9dfc8", R = "#a8322e", G = "#f2c14e";
    const leg = (X, Z) => { v.box(X - 1, 5, Z - 1, X + 1, 8, Z + 1, D); v.box(X - 1, 2, Z - 1, X + 1, 4, Z + 0, D); v.box(X - 1, 1, Z - 1, X + 1, 2, Z, H); v.box(X - 1, 0, Z - 1, X + 1, 0, Z + 1, "#4a3626"); };
    const tail = (X, Y, Z) => { v.box(X - 1, Y - 1, Z - 1, X + 1, Y, Z, H); v.box(X - 1, Y - 7, Z - 2, X + 1, Y - 2, Z - 1, H); v.box(X - 1, Y - 7, Z - 2, X + 1, Y - 6, Z - 2, S); v.box(X, Y - 9, Z - 2, X, Y - 8, Z - 2, S); };
    if (part === "leg") { leg(0, 0); return v; } if (part === "tail") { tail(0, 0, 0); return v; } if (part === "all") { for (const [x, z] of PONY.legs) leg(x, z); tail(...PONY.tail); }
    const round = (x0, y0, z0, x1, y1, z1, c) => v.box(x0, y0, z0, x1, y1, z1, c) || 0, cut = (x0, y0, z0, x1, y1, z1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if ((x === x0 || x === x1) + (y === y0 || y === y1) + (z === z0 || z === z1) < 2) v.set(x, y, z, c); };
    cut(-4, 7, -9, 4, 14, 6, C); round(-3, 7, -8, 3, 7, 5, D); cut(-3, 8, 5, 3, 13, 7, C);   // barrel, haunches and chest, soft at the edges
    round(-2, 12, 3, 2, 15, 7, C); round(-2, 15, 4, 2, 17, 8, C); cut(-2, 16, 5, 2, 21, 10, C); round(-2, 17, 6, 2, 20, 9, C);   // the neck goes up and forward, then the head
    round(-1, 16, 10, 1, 19, 13, C); round(-1, 16, 12, 1, 18, 14, "#e8b976"); round(0, 19, 10, 0, 19, 12, H); v.box(0, 18, 10, 0, 20, 10, H); for (const s of [-1, 1]) { v.set(s, 18, 14, "#8a5a40"); v.box(s * 2, 18, 9, s * 2, 19, 9, "#241b14"); v.set(s * 2, 19, 8, "#fffaf2"); v.box(s * 2, 21, 6, s * 2, 23, 6, "#b37b30"); }   // blaze, nostrils, eyes, ears
    v.box(-1, 15, 15 - 12, 1, 18, 4, H); v.box(-1, 14, 2, 1, 16, 3, H); v.box(-1, 18, 4, 1, 22, 5, H); v.box(-1, 22, 6, 1, 22, 8, H); v.box(0, 21, 10, 0, 21, 11, H); for (const s of [-1, 1]) { v.box(s * 3, 16, 4, s * 3, 20, 5, H); v.box(s * 3, 14, 3, s * 3, 16, 5, S); v.box(s * 2, 14, 2, s * 2, 17, 3, H); }   // the mane, down both sides
    for (const s of [-1, 1]) { v.box(s * 5, 9, -5, s * 5, 13, 0, R); v.box(s * 5, 9, -5, s * 5, 9, 0, G); v.box(s * 2, 16, 11, s * 2, 19, 11, R); } v.box(-4, 14, -5, 4, 14, 0, R); v.box(-3, 15, -5, 3, 15, 0, R); v.box(-2, 16, -4, 2, 16, -1, "#7a3b2e"); v.box(-2, 17, -4, 2, 17, -4, "#7a3b2e"); v.box(-1, 17, -1, 1, 17, -1, "#7a3b2e"); v.box(-1, 20, 11, 1, 20, 11, R);   // blanket with a gold hem, saddle, halter
    return v; };
  PROPS["parish-pony"] = Object.assign((THREE, { spec } = {}) => { const a = root.LessonCore.voxels.horseIn(THREE, ponyVox, { D: spec?.size ?? PONY.u, acts: [["look", 2.6], ["nod", 2.6], ["paw", 3.2], ["shake", 1.8], ["look", 2.4], ["graze", 6], ["call", 2.4]] }); return { group: a.group, tick(t, idle) { a.tick(idle, 1); } }; }, { vox: ponyVox });
  PROPS["gubbio-wolf"] = asProp(wolfVox, 0.031);
  PROPS.wheelchair = asProp(wholeChair, CV); PROPS["portative-organ"] = asProp(organVox, 0.0185); PROPS["upright-bass"] = asProp(bassVox, 0.0205); PROPS["francis-statue"] = asProp(francisVox, 0.0265); PROPS["flower-swag"] = asProp(() => swagVox(), 0.04);

  // ───────── where people stand ─────────
  const at = (x, z, face = 0) => ({ pos: [x, 0, z], face }), TZ = 1.98, TW = 7.0, TD = 0.92, TH = 0.46, BACK = 1.24, STEP = 0.14, up = (x, z, face) => ({ pos: [x, STEP, z], face });   // the guests stand on a boardwalk behind the table, so their hands are over it
  const MARKS = {
    host: at(0, 3.72, 0),
    "t-1": up(-3.0, BACK, 0.2), "t-2": up(-1.95, BACK, 0.12), "t-3": up(-0.95, BACK, 0.06), "t-4": up(0.95, BACK, -0.06), "t-5": up(2.0, BACK, -0.12), "t-6": up(3.0, BACK, -0.2),
    chair: at(4.2, 1.85, -0.5), "gran-dance": at(3.9, 3.0, -0.3), "nia-dance": at(2.97, 3.3, -0.12), "nia-by": at(3.36, 2.92, -0.2),
    "mia-home": at(-2.15, 4.2, 0.3), "mia-table": at(-4.12, 1.9, 0.75), "mia-turn": at(-3.75, 2.95), "mia-lane": at(-2.6, 3.1), "ben-home": at(-3.05, 4.3, 0.35),
    "kid-home": at(-1.0, 4.6, 0.15), "zoe-home": at(1.0, 4.6, -0.15), "ana-home": at(1.98, 3.95, -0.25), "ana-take": at(2.42, 2.95, Math.PI), "ana-give": at(-3.3, 2.9, -2.3), "lane-r": at(2.3, 2.95), "lane-m": at(0, 2.9), "lane-l": at(-2.6, 2.95),
    "toss-l": at(4.45, 4.4, 0.6), "toss-r": at(5.65, 4.3, -0.6),
    organ: at(-5.02, 1.05, 0.2), bass: at(-5.7, 3.0, 0.45), drum: at(-4.8, 3.95, 0.3), water: at(6.05, 2.5, -0.35),
  };
  // the long dance: a long ring before the table that passes by where the dancers stand, so nobody has to cross to join it or to leave it
  const OVAL = { x: -0.42, z: 4.1, a: 2.45, b: 0.68 }, PATH = [], N = 720; let LAP = 0;
  { let was = null; for (let i = 0; i <= N; i++) { const u = (i / N) * Math.PI * 2, p = [OVAL.x + OVAL.a * Math.sin(u), OVAL.z + OVAL.b * Math.cos(u)]; if (was) LAP += Math.hypot(p[0] - was[0], p[1] - was[1]); PATH.push([p[0], p[1], LAP]); was = p; } }
  const along = (d) => { d = mod(d, LAP); let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; PATH[m][2] <= d ? (lo = m) : (hi = m); } const A = PATH[lo], B = PATH[hi], k = (d - A[2]) / (B[2] - A[2] || 1); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]; };
  // where each one is on the ring: at home (the nearest point of it), and once it moves (evenly apart; the third is the wheelchair and the fourth pushes it)
  const RING = ["host", "kid-home", "mia-home", "ben-home", "zoe-home", "ana-home"].map((m) => { const [x, , z] = MARKS[m].pos; let best = 1e9, d = 0; for (const p of PATH) { const e = Math.hypot(p[0] - x, p[1] - z); if (e < best) { best = e; d = p[2]; } } return d > LAP * 0.6 ? d - LAP : d; }), DANCE = RING.slice(); RING[3] = DANCE[3] = RING[2] - 0.82;
  /** Where place `n` of the ring is, x beats after the dance began and `left` before it ends: two whole rounds. */
  const inLine = (n, x, left) => { const T = x + left, e = 6, v = (2 * LAP) / (T - e), s = x < e ? (v * x * x) / (2 * e) : x > T - e ? v * (T - e - (left * left) / (2 * e)) : v * (x - e / 2); return along(s + lerp(RING[n], DANCE[n], smooth(x / 5) * smooth(left / 5))); };
  // the bread: who has it from which beat on (a person, or a place on the table)
  const BREADS = [[0, [2.6, 2.14]], [98, "ana"], [112, "mia"], [116, "coldman"], [120, "mum"], [124, "richman"], [128, [0.0, 1.8]], [131, "veiled"], [135, "priest"], [139, "papa"], [143, [2.6, 2.14]]];
  const TOSS = [[8, 56], [150, 178]], ROUND = 192 * 60 / 104, BALL = [5.05, 0.13, 4.7];

  SETS["live-party"] = function (THREE, scene, opts = {}) {
    const base = SETS["cloister-class"](THREE, scene, opts), still = !!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const F = fineLayer(0.02), stars = opts.stars ?? 3, here = (n) => !opts.cast || !!opts.cast[n], BREAD = BREADS.filter(([, w]) => typeof w !== "string" || here(w)), solids = [...base.solids], names = [...base.solidNames], D = root.LessonCore.party.dress(THREE, scene, opts, base, { marks: MARKS, still, solids, names }), { lib } = D;
    const put = (vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    // ── a golden afternoon: blue overhead, honey low down
    const sky = new THREE.SphereGeometry(24, 40, 30), n = sky.attributes?.position?.count || 0, col = new Float32Array(n * 3), k = new THREE.Color(), q = new THREE.Color();
    const SKY = [[-1, "#fff0c4"], [0.02, "#ffeebc"], [0.14, "#fbe3b0"], [0.3, "#d8e2d4"], [0.5, "#9fd0ec"], [1, "#5fa6e0"]];
    for (let i = 0; i < n; i++) { const h = sky.attributes.position.getY(i) / 24; let j = 0; while (j < SKY.length - 2 && h > SKY[j + 1][0]) j++; k.set(SKY[j][1]).lerp(q.set(SKY[j + 1][1]), clamp((h - SKY[j][0]) / (SKY[j + 1][0] - SKY[j][0]))); col.set([k.r, k.g, k.b], i * 3); }
    if (n) sky.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dome = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -5; dome.userData.ignoreBounds = true; scene.add(dome);
    scene.background = new THREE.Color("#ffeebc"); scene.fog = new THREE.Fog("#f6e2b4", 20, 60);
    if (scene.children?.length) for (const o of scene.children) if (o.isLight) { if (o.isHemisphereLight) { o.color.set("#fff0d4"); o.groundColor.set("#b89a72"); o.intensity = 0.6; } else if (o.isDirectionalLight) { o.color.set("#ffdfa6"); o.intensity = 0.66; o.position.set(-5.2, 9.2, 6.4); o.target.position.set(0, 0, 0.6); Object.assign(o.shadow.camera, { left: -9.5, right: 9.5, top: 9.5, bottom: -9.5 }); } }
    // ── the long table: linen with a vine along its edge, on wooden legs; benches behind it
    { const W = Math.round(TW / 0.04), DD = Math.round(TD / 0.04), H = Math.round(TH / 0.02), hang = 11, L = fineLayer(0.02);
      const edge = (u, y) => { const a = y - (H - hang), w = Math.round(Math.sin(u / 5) * 1.6) + 5; if (a === 0) return u % 2 ? "#e8c25a" : null; if (a === 1) return "#e8c25a"; if (a === w) return "#4f8a44"; if (mod(u, 16) === 8 && Math.abs(a - 5) < 3) return "#d8574a"; if ((mod(u, 16) === 7 || mod(u, 16) === 9) && a === 5) return "#d8574a"; if (mod(u, 8) === 3 && a === w + 1) return "#6aa450"; return "#f8f3e4"; };
      for (let x = -W; x < W; x++) for (let z = -DD; z < DD; z++) { const e = Math.min(x + W, W - 1 - x, z + DD, DD - 1 - z); L.set(x, H - 1, z, e === 3 || e === 5 ? "#8fb06a" : e === 4 ? ((x + z) % 6 === 0 ? "#d8574a" : "#dfe8c8") : Math.abs(z) < 7 ? (Math.abs(z) > 5 ? "#e8c25a" : pick(["#8fb87a", "#86b072"], x >> 2, z >> 2)) : pick(["#faf6ea", "#f5efdf"], x >> 2, z >> 2)); }
      for (let y = H - hang; y < H - 1; y++) { for (let x = -W; x < W; x++) for (const z of [-DD, DD - 1]) { const c = edge(x + W, y); if (c) L.set(x, y, z, c); } for (let z = -DD; z < DD; z++) for (const x of [-W, W - 1]) { const c = edge(z + DD, y); if (c) L.set(x, y, z, c); } }
      for (const a of [-1, -0.34, 0.34, 1]) for (const b of [-1, 1]) for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) for (let y = 0; y < H - 1; y++) L.set(Math.round(a * (W - 9)) + x - 2, y, b * (DD - 7) + z - 2, pick(WOOD, x, y >> 2, z));
      const m = L.mesh(THREE); m.position.set(0, 0, TZ); scene.add(m); solids.push([0, TZ, TW, TD, TH]); names.push("the long table");
      F.box(-3.6, STEP - 0.04, 0.86, 3.6, STEP, 1.62, (x, y, z) => (z % 8 === 0 ? "#6a4528" : pick(["#a87848", "#9e7042", "#b08250"], x >> 5, z >> 3))); for (const x of [-3.5, -1.7, 0, 1.7, 3.5]) F.box(x - 0.05, 0, 0.9, x + 0.05, STEP - 0.04, 1.58, "#6a4528");
      for (const s of [-1, 1]) { for (let x = s < 0 ? -3.5 : 0.45; x < (s < 0 ? -0.45 : 3.5) - 0.01; x += 0.02) for (let z = 0; z < 0.22; z += 0.02) F.set(F.r(x), F.r(0.2 + STEP), F.r(0.8 + z), pick(WOOD, F.r(x) >> 4, 1, F.r(z) >> 2)); for (const x of [0.6, 1.95, 3.3]) F.box(s * x - 0.04, STEP, 0.84, s * x + 0.04, 0.2 + STEP, 0.98, mix("#6e4526", 0.08)); } }
    // ── food from many lands, jugs, flowers
    const dish = (slug, size, x, z, ry = 0) => lib(slug, size, x, TH, TZ + z, ry);
    dish("supper-borscht", 0.0165, -2.75, 0.12); dish("supper-tacos", 0.0165, -2.05, 0.02, 0.2); dish("supper-varenyky", 0.0165, -1.4, 0.16, -0.1); dish("supper-braided-bread", 0.018, -0.72, 0.04, 0.2); dish("supper-fruit-bowl", 0.02, 0, 0.17); dish("supper-berry-pie", 0.0165, 0.72, 0.18, 0.4); dish("supper-spaghetti", 0.0165, 1.35, 0.02); dish("supper-corn", 0.0165, 1.98, 0.16, 0.2); dish("supper-roast-chicken", 0.0165, 3.02, 0.02, -0.3);
    dish("lesson-milk-jug", 0.0115, -3.25, -0.2, 0.6); dish("lesson-milk-jug", 0.0115, 0.42, -0.1, 0.2); for (const [x, z] of [[-2.35, 0.32], [-1.0, 0.33], [1.68, 0.32], [3.36, 0.2]]) dish("lesson-flower-vase", 0.0115, x, z, x);
    for (const [x, z] of [[-3.1, 0.34], [-1.75, 0.36], [-0.42, 0.36], [3.15, 0.36], [1.15, 0.36], [0.42, 0.36]]) dish("dish-citrus-spritzer", 0.0095, x, z, x);
    // the empty place, kept for whoever comes: a stool with a cushion, a plate, a rose
    const EX = 1.75, EZ = 2.63; F.box(EX - 0.17, 0.2, EZ - 0.15, EX + 0.17, 0.24, EZ + 0.15, mix("#8a5632", 0.07)); for (const a of [-1, 1]) for (const b of [-1, 1]) F.box(EX + a * 0.13 - 0.02, 0, EZ + b * 0.11 - 0.02, EX + a * 0.13 + 0.02, 0.2, EZ + b * 0.11 + 0.02, "#6e4526"); F.box(EX - 0.15, 0.24, EZ - 0.13, EX + 0.15, 0.28, EZ + 0.13, (x, y, z) => ((x + z) % 7 === 0 ? "#f0d060" : "#c0453a")); solids.push([EX, EZ, 0.36, 0.32, 0.28]); names.push("the empty place's stool");
    // ── Grandma's chair, with a woven back
    const G = MARKS.chair, gx = G.pos[0] - Math.sin(G.face) * 0.34, gz = G.pos[2] - Math.cos(G.face) * 0.34, C = fineLayer(0.02); C.box(-0.3, 0.14, -0.2, 0.3, 0.18, 0.24, mix("#8a5632", 0.07)); C.box(-0.28, 0.18, -0.18, 0.28, 0.22, 0.22, (x, y, z) => ((x + z) % 8 < 2 ? "#e8bc4a" : "#4a6fb0")); for (const x of [-0.28, 0.24]) { C.box(x, 0, -0.2, x + 0.04, 0.95, -0.16, "#6e4526"); C.box(x, 0, 0.18, x + 0.04, 0.14, 0.22, "#6e4526"); } for (const y of [0.35, 0.55, 0.75, 0.9]) C.box(-0.28, y, -0.19, 0.28, y + 0.06, -0.16, mix("#96623a", 0.06));
    { const m = C.mesh(THREE); m.position.set(gx, 0, gz - 0.0); m.rotation.y = G.face; scene.add(m); }
    // ── Saint Francis and his birds, flowers at his feet; pots to water
    put(francisVox(), 0.0265, 5.35, 0, 1.12, -0.3); solids.push([5.35, 1.12, 0.75, 0.65, 1.6]); names.push("Saint Francis' statue");
    for (const [x, z, s] of [[5.6, 3.1, 0], [6.25, 3.25, 1]]) { const P = fineLayer(0.03); P.ball(0, 0.13, 0, 0.21, 0.17, 0.21, mix("#b8683a", 0.05)); P.box(-0.2, 0.22, -0.2, 0.2, 0.28, 0.2, mix("#a85a30", 0.05)); for (let i = 0; i < 9; i++) { const X = -0.12 + (i % 3) * 0.12, Z = -0.12 + Math.floor(i / 3) * 0.12, h = 0.36 + hash(i, s, 8) * 0.12; P.box(X, 0.28, Z, X + 0.03, h, Z + 0.03, "#4a7a3a"); P.ball(X, 0.32, Z, 0.07, 0.05, 0.07, (a, b, c) => pick(LEAF, a, b, c)); P.box(X - 0.03, h, Z - 0.03, X + 0.06, h + 0.06, Z + 0.06, mix(BLOOM[(i + s * 2) % 6], 0.08)); } const m = P.mesh(THREE); m.position.set(x, 0, z); scene.add(m); solids.push([x, z, 0.4, 0.4, 0.5]); names.push("a pot of flowers"); }
    // ── olive trees and swags of flowers
    for (const s of [-1, 1]) { const o = PROPS["olive-tree"](THREE, { spec: { size: 0.085 } }).group; o.position.set(s * 6.75, 0, 0.1); o.rotation.y = s; scene.add(o); solids.push([s * 6.75, 0.1, 0.4, 0.4, 1.4]); names.push("an olive tree"); }
    put(swagVox(160, 15), 0.04, 0, 2.62, 0.46); for (const s of [-1, 1]) put(swagVox(44, 6, s * 5), 0.04, s * 4.1, 2.62 + (s < 0 ? 0.2 : 0), 0.46);
    // ── a low border of flowers along the front of the terrace
    { const L = fineLayer(0.04); for (let i = 0; i < 330; i++) { const x = -6.6 + i * 0.04, h = 2 + Math.round(hash(i, 41) * 2); for (let z = 0; z < 7; z++) if (hash(i, z, 42) > 0.25) for (let y = 0; y < h - (z === 0 || z === 6 ? 1 : 0); y++) L.set(L.r(x), y, L.r(6.62) + z, pick(LEAF, i, y, z)); if (i % 4 === 1) { const z = L.r(6.62) + 1 + Math.floor(hash(i, 43) * 5), c = BLOOM[Math.floor(hash(i >> 4, 44) * 6)]; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) L.set(L.r(x) + a, h, z + b, a || b ? c : "#f4dc70"); } }
      scene.add(aside(L.mesh(THREE), 2)); }
    // ── the instruments of the three musicians
    { const front = (m, d, side = 0) => [m.pos[0] + Math.sin(m.face) * d + Math.cos(m.face) * side, 0, m.pos[2] + Math.cos(m.face) * d - Math.sin(m.face) * side];
      if (here("organist")) { const o = PROPS["portative-organ"](THREE).group; o.position.set(...front(MARKS.organ, 0.57)); o.rotation.y = MARKS.organ.face; scene.add(o); } if (here("bassist")) { const b = PROPS["upright-bass"](THREE).group; b.position.set(...front(MARKS.bass, 0.36, -0.52)); b.rotation.set(-0.06, MARKS.bass.face + 0.2, 0); scene.add(b); } if (here("drummer")) { const d = PROPS["hand-drum"](THREE).group; d.position.set(...front(MARKS.drum, 0.53)); scene.add(d); } }
    scene.add(aside(F.mesh(THREE), 1));
    // ── moving things: the wheelchair, the bread, the ball, the watering can and its drops, the birds
    const chair = new THREE.Group(), wheels = []; { const L = (vox) => { const l = fineLayer(CV); for (const [a, b, c, h] of vox.m.values()) l.set(a, b, c, h); return l.mesh(THREE); }; chair.add(L(chairVox())); for (const s of [-1, 1]) { const g = new THREE.Group(), m = L(wheelVox()); if (s < 0) m.scale.x = -1; g.add(m); g.position.set(s * 15 * CV, 11 * CV, -3 * CV); chair.add(g); wheels.push(g); } } chair.userData.ignoreBounds = true; scene.add(chair);
    const bread = lib("lesson-bread-basket", 0.0225, ...[2.6, TH, 2.14]) || new THREE.Group(), ballM = put((() => { const v = new Vox(); for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, y, z); if (d <= 5.2 && d > 3.6) v.set(x, y, z, y === 0 ? "#ffffff" : (Math.atan2(z, x) + Math.PI) % 2.1 < 1.05 ? "#e8574a" : "#3a78c2"); } return v; })(), 0.025, ...BALL);
    const can = here("gardener") ? PROPS["watering-can"]?.(THREE).group : null, drops = []; if (can) { can.userData.ignoreBounds = true; scene.add(can); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.03, 0.018), new THREE.MeshBasicMaterial({ color: i % 3 ? "#8fd0f4" : "#d4f0ff" })); m.userData.ignoreBounds = true; scene.add(m); drops.push(m); } }
    const bird = (is, size, IN, OUT, from, spot, to) => { const a = root.LessonCore.animal?.(THREE, is, { size }); if (!a) return null; a.group.userData.ignoreBounds = true; a.group.visible = false; scene.add(a.group); return { a, IN, OUT, from, spot, to }; };
    let palm = [0, 0.7, 3.9]; const birds = [bird("bird-b", 0.8, [97, 104], [122, 128], [-7.5, 3.6, 2.2], () => palm, [7.5, 4, 1.6]), bird("bird-c", 0.8, [100, 107], [146, 152], [8, 4, 0.5], () => [1.72, 0.28, EZ], [-8, 4.2, 0.5]), bird("bird-c", 0.75, [102, 109], [144, 150], [8, 3.6, 2], () => [-1.85, 0, 3.4], [-8, 4, 1])].filter(Boolean);
    const walkers = stars > 1 && critters?.(THREE, scene, [{ is: "rabbit-a", from: [-6.2, 0, 5.75], to: [6.2, 0, 5.75], first: 9, every: 2 * ROUND, across: true }, { is: "cat-neat-calico", from: [6.2, 0, 5.75], to: [-6.2, 0, 5.75], first: ROUND + 8, every: 2 * ROUND, speed: 0.75, across: true }, { is: "bird-b", from: [-14, 4.4, -3], to: [14, 5, -3.4], first: 6, every: ROUND, across: true }]);
    const lamb = stars > 1 ? root.LessonCore.animal?.(THREE, "sheep-a", { size: 0.75 }) : null; if (lamb) { lamb.group.position.set(6.2, 0, 1.5); lamb.group.rotation.y = -0.3; scene.add(lamb.group); solids.push([6.2, 1.5, 0.5, 0.6, 0.6]); names.push("the lamb"); }
    // ── three stars: at the end of the round all the creatures come to the party, Brother Wolf first, and a flock of birds flies round over the garden
    const COME = 130, SPEED = 0.52, parade = [], flock = [], beast = (is, size) => root.LessonCore.animal?.(THREE, is, { size });
    if (stars > 2 && !still) {
      const L = (v, U) => { const l = fineLayer(U); for (const [a, b, c, h] of v.m.values()) l.set(a, b, c, h); return l.mesh(THREE); };
      const sculpted = (vox, { legs, hip = 10, tail, u: U = 0.031 }, hind, swing, at) => { const g = new THREE.Group(), body = L(vox("body"), U), hang = (part, x, y, z, dy) => { const p = new THREE.Group(), m = L(vox(part), U); m.position.y = -dy * U; p.add(m); p.position.set(x * U, y * U, z * U); return p; }, L4 = legs.map(([x, z], i) => hang(i > 1 ? hind : "leg", x, hip, z, hip)), T = tail && hang("tail", ...tail, 0); g.add(body, ...L4); if (T) body.add(T);
        parade.push({ g, move: "walk", ...at, walk: (ph) => { const w = Math.sin(ph) * swing; L4.forEach((p, i) => { p.rotation.x = i === 0 || i === 3 ? w : -w; }); body.position.y = Math.abs(w) * 0.02; body.rotation.z = w * 0.03; if (T) { T.rotation.z = Math.sin(ph * 0.5) * 0.3; T.rotation.x = 0.24 + Math.sin(ph * 0.5 + 1) * 0.22; } } }); };
      sculpted(wolfVox, WOLF, "leg", 0.45, { gap: 0, z: 5.62 });
      let gap = 1.25; for (const [is, size, room, z] of [["sheep-a", 0.8, 1.0, 5.72], ["rabbit-a", 1, 0.75, 5.5], ["goat-c", 1, 1.15, 5.66], ["duck-c", 1, 0.62, 5.55], ["duck-b", 1, 0.5, 5.7], ["duck-b", 1, 0.95, 5.55], ["cow-b", 0.8, 1.35, 5.75], ["dog-a", 1, 1.05, 5.6], ["cat-a", 0.9, 0.95, 5.7], ["pig-a", 1, 1.1, 5.62], ["goose-b", 1, 0.8, 5.6], ["chicken-b", 1, 0.95, 5.6]]) { const a = beast(is, size); if (a) parade.push({ g: a.group, a, gap, z, move: /rabbit/.test(is) ? "hop" : "walk", walk: a.walk, two: /duck|goose|chicken/.test(is) }); gap += room; }
      sculpted(ponyVox, PONY, "leg", 0.4, { gap: gap + 0.22, z: 5.78 });
      for (let i = 0; i < 9; i++) { const a = beast(i % 3 ? "bird-b" : "bird-c", 0.95); if (a) { if (a.parts?.legs) a.parts.legs.visible = false; flock.push(a); parade.push({ bird: i, a, g: a.group }); } }
      for (const p of parade) { p.g.userData.ignoreBounds = true; p.g.visible = false; scene.add(p.g); }
    }
    const creatures = (idle) => { if (!parade.length) return; const x = D.since(COME); for (const p of parade) {
      if (p.bird != null) { const u = (x - 6 - p.bird * 0.55) / 50; p.g.visible = u > 0 && u < 1; if (!p.g.visible) continue; const A = -Math.PI * 0.9 + u * Math.PI * 6, out = 5.2 + 11 * (smooth((0.14 - u) / 0.14) + smooth((u - 0.86) / 0.14)), at = (q) => [Math.cos(q) * out, 3.5 + Math.sin(q * 2 + p.bird) * 0.22 + (p.bird % 3) * 0.28, 0.2 + Math.sin(q) * out * 0.42], [X, Y, Z] = at(A), [X2, , Z2] = at(A + 0.05); p.g.position.set(X, Y, Z); p.g.rotation.set(0, Math.atan2(X2 - X, Z2 - Z), 0.18); const f = Math.sin(idle * 13 + p.bird * 1.7) * 0.7; for (const [k, d] of [["wingL", -1], ["wingR", 1]]) if (p.a.parts[k]) { p.a.parts[k].rotation.z = d * (Math.PI / 2 + f); p.a.parts[k].scale.set(1, 1.7, 1); } continue; }
      const X = -8.2 + (x * SPEED - p.gap); p.g.visible = x >= 0 && X > -8.2 && X < 8.4; if (!p.g.visible) continue; const hop = p.move === "hop" ? mod(x * SPEED / 0.42, 1) : 0; p.g.position.set(X, p.move === "hop" ? Math.sin(hop * Math.PI) * 0.13 : p.two ? Math.abs(Math.sin(x * Math.PI)) * 0.02 : 0, p.z); p.g.rotation.set(0, Math.PI / 2, p.two ? Math.sin(x * Math.PI) * 0.07 : 0); if (p.move !== "hop") p.walk?.(x * Math.PI); if (p.a?.parts?.tail) p.a.parts.tail.rotation.x = -0.15 + Math.sin(idle * 4 + p.gap) * 0.2; } };
    let rounds = 0, lastBeat = 0;
    // ── gold dust in the sun
    const NM = 46, motes = still ? null : new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), new THREE.MeshBasicMaterial({ color: "#fff0b0", transparent: true, opacity: 0.75 }), NM), M4 = new THREE.Matrix4(); if (motes) { motes.frustumCulled = false; motes.userData.ignoreBounds = true; scene.add(motes); }

    // ───────── who does what beyond the common steps ─────────
    const who = {}, hold = (name, b) => { let i = BREAD.length - 1; while (i > 0 && b < BREAD[i][0]) i--; const now = BREAD[i][1] === name, next = BREAD[i + 1]; return now ? Math.min(b - BREAD[i][0], (next ? next[0] : 192) - b) > -1 : next && next[1] === name && next[0] - b < 0.9; };
    const ballAt = (b) => { for (const [b0, b1] of TOSS) if (b >= b0 && b < b1) { const x = b - b0, left = b1 - b, A = [4.45 + Math.sin(0.6) * 0.4, 0.36, 4.4 + Math.cos(0.6) * 0.38], B = [5.65 - Math.sin(0.6) * 0.4, 0.36, 4.3 + Math.cos(0.6) * 0.38], u = x / 2, i = Math.floor(u), f = u - i, P = i % 2 ? B : A, Q = i % 2 ? A : B, g = smooth(x / 1.5) * smooth(left / 1.5), fly = f < 0.2 ? 0 : (f - 0.2) / 0.8, p = [0, 1, 2].map((j) => lerp(P[j], Q[j], fly)); p[1] += Math.sin(fly * Math.PI) * 0.42; return { p: p.map((c, j) => lerp(BALL[j], c, g)), f, to: i % 2 ? "l" : "r" }; } return { p: BALL, f: 0, to: null }; };
    const direct = (name, s, tl, t, a) => {
      const c = a.spec; D.direct(name, s, tl, t, a); who[name] = a;
      const b = D.beat(), P = a.plan, sec = 60 / tl.loop.bpm; let i = P.length - 1; while (i > 0 && b < P[i].b0) i--; const g = P[i], x = b - g.b0, left = g.b1 - b, was = P[(i + P.length - 1) % P.length];
      if (g.what === "chain") {
        const p = inLine(g.arg, x, left), p2 = inLine(g.arg, Math.min(x + 0.4, g.b1 - g.b0), Math.max(0, left - 0.4)), p0 = inLine(g.arg, Math.max(0, x - 0.4), left + 0.4), kin = smooth(x / 3.5), kout = smooth(left / 2.5), w = kin * kout;
        const way = Math.atan2(p2[0] - p0[0], p2[1] - p0[1]); s.pos[0] = lerp(g.p0[0], p[0], w); s.pos[2] = lerp(g.p0[2], p[1], w); s.pos[1] = 0;
        s.face = turnTo(turnTo(was.f, way, smooth(x / 3)), g.f, smooth(1 - left / 3)); if (x > 0.3 && left > 0.3) s.walk = { phase: b * Math.PI }; if (c.pushes && w > 0.6) { s.pose = "hold-out"; s.carrying = true; } }
      if (g.what === "sit" && (c.bench || c.chair)) { const w = smooth(x / 1.6) * smooth(left / 1.6), d = c.chair ? 0.25 : 0.3; s.pos[0] -= Math.sin(g.f) * d * w; s.pos[2] -= Math.cos(g.f) * d * w; s.pos[1] = g.p0[1] + (c.chair ? 0.22 : 0.215) * smooth((w - 0.35) / 0.4); s.pose = w > 0.45 ? "sit" : "stand"; s.head = [-0.04 * w, Math.sin(b * Math.PI / 8 + a.group.id) * 0.16 * w]; s.roll = Math.sin(b / 4 * Math.PI * 2 + a.group.id) * 0.03 * w; if (g.arg === "pray") s.head = [0.2 * w, 0]; }
      if (g.what === "cross" && g.arg === "latin") s.pose = "cross";
      if (g.what === "toss") { const B = ballAt(b), near = B.to && ((B.to !== c.side && B.f < 0.3) || (B.to === c.side && B.f > 0.72)); s.pose = near ? "hold-out" : "stand"; s.roll = Math.sin(b * Math.PI / 2 + (c.side === "l" ? 0 : 2)) * 0.035; }
      if (g.what === "birds") { const w = smooth(x / 1.5) * smooth(left / 1.5); s.pose = w > 0.5 ? "hold-out" : "stand"; s.head = [0.06 * w, 0]; s.clock = b * 0.15; }
      if (g.what === "water") { s.pose = "hold-one"; s.head = [0.12, 0]; s.roll = Math.sin(b * Math.PI / 4) * 0.03; }
      if (c.tune) { s.head = [0.05, Math.sin(b * Math.PI / 8) * 0.14]; s.roll = Math.sin(b * Math.PI / 2) * 0.03; s.pose = g.what === "pray" ? s.pose : c.tune === "organ" ? "hold-low" : "hold-one"; if (g.what === "pray") { s.head = [0.16, 0]; s.roll = 0; } }
      if (hold(name, b)) { s.pose = s.walk ? "hold-out" : /^woman/.test(c.body) ? "hold-low" : "hold-out"; s.carrying = true; s.roll *= 0.5; }
      if (c.wheels) { const roll = g.what === "sway" || g.what === "hop" || g.what === "clap" ? Math.sin(b * Math.PI / 4) * 0.5 * smooth(x / 2) * smooth(left / 2) : 0; s.face += roll; s.walk = null; s.pose = "sit"; s.pos[1] = 0.262; s.roll = Math.sin(b * Math.PI / 2) * 0.02; s.tilt = 0; if (g.what === "pray" || g.what === "cross") s.head = [0.2 * smooth(x / 2), 0];
        chair.position.set(s.pos[0], 0, s.pos[2]); chair.rotation.y = s.face; const at0 = a.was || [s.pos[0], s.pos[2], s.face], go = (s.pos[0] - at0[0]) * Math.sin(s.face) + (s.pos[2] - at0[1]) * Math.cos(s.face), turn = mod(s.face - at0[2] + Math.PI, Math.PI * 2) - Math.PI; if (Math.abs(go) < 0.5) wheels.forEach((w, j) => { w.rotation.x += (go + (j ? -1 : 1) * turn * 0.37) / (11 * CV); }); a.was = [s.pos[0], s.pos[2], s.face]; }
    };
    const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), handOf = (name, v) => { const a = who[name]; if (!a) return v.set(0, 1, 0); a.group.updateMatrixWorld(true); if (a.spec.wheels) return a.group.localToWorld(v.set(0, 0.3, 0.42)); a.hand.getWorldPosition(v); return v.add(V3.set(Math.sin(a.group.rotation.y) * 0.1, 0.05, Math.cos(a.group.rotation.y) * 0.1)); }, V3 = new THREE.Vector3();
    const spot = (w, v) => (typeof w === "string" ? handOf(w, v) : v.set(w[0], TH, w[1]));
    return { ...base, still, solids, solidNames: names, marks: { ...base.marks, ...MARKS },
      shots: ((S) => (still ? Object.fromEntries(Object.keys(S).map((m) => [m, S.wide])) : S))({ friar: { pos: [0, 2.85, 10.5], look: [0, 0.95, 2.4] }, wide: { pos: [0.1, 4.1, 14.4], look: [0.05, 1.15, 1.5] }, table: { pos: [1.15, 3.15, 12.3], look: [1.2, 0.95, 2.0] }, end: stars > 2 ? { pos: [0.05, 3.7, 13.6], look: [0, 1.5, 1.8] } : { pos: [0, 2.85, 10.5], look: [0, 0.95, 2.4] } }),
      direct,
      tick(t, idle) {
        const b = D.beat(); D.frame(idle); base.tick?.(t, idle); { if (b < lastBeat - 100) rounds++; lastBeat = b; if (walkers) walkers((rounds + b / 192) * ROUND); creatures(idle); }   // a rabbit in one round of the song, a cat in the next, always in the wide view
        // the bread, from hand to hand
        { let i = BREAD.length - 1; while (i > 0 && b < BREAD[i][0]) i--; spot(BREAD[i][1], V1); const y = V1.y; if (i) { const w = smooth((b - BREAD[i][0]) / 1.1 + 0.0); if (w < 1) { spot(BREAD[i - 1][1], V2); V1.lerpVectors(V2, V1, w); V1.y += Math.sin(w * Math.PI) * 0.12; } } bread.position.copy(V1); }
        const B = here("leo") && here("max") ? ballAt(b) : { p: BALL, to: null }; ballM.position.set(...B.p); ballM.rotation.x = b * 0.8; if (B.to == null) ballM.rotation.x = 0;
        if (can && who.gardener) { const a = who.gardener, f = a.group.rotation.y; a.group.updateMatrixWorld(true); a.hand.getWorldPosition(V1); const pour = 0.5 + 0.12 * Math.sin(b * Math.PI / 4), on = (mod(b, 192) < 62 || b > 100) ? 1 : 0; can.position.set(V1.x + Math.sin(f) * 0.12, V1.y - 0.06, V1.z + Math.cos(f) * 0.12); can.rotation.set(0, f - Math.PI / 2, -pour * on, "YXZ");
          drops.forEach((m, j) => { const u = mod(b * 0.6 + j / 12, 1), r = 0.33 + u * 0.12; m.visible = !!on; m.position.set(can.position.x + Math.sin(f) * r + (hash(j, 5) - 0.5) * 0.1, Math.max(0.3, can.position.y + 0.06 - u * u * 0.4), can.position.z + Math.cos(f) * r + (hash(j, 6) - 0.5) * 0.1); }); }
        if (who.friar) { handOf("friar", V1); palm = [V1.x, V1.y + 0.03, V1.z]; }
        for (const { a, IN, OUT, from, spot: S, to } of birds) { const on = b >= IN[0] && b < OUT[1]; a.group.visible = on; if (!on) continue; const p = S(), fly = b < IN[1] || b >= OUT[0], A = b < IN[1] ? from : p, Z = b < IN[1] ? p : to, u = b < IN[1] ? (b - IN[0]) / (IN[1] - IN[0]) : (b - OUT[0]) / (OUT[1] - OUT[0]), w = b < IN[1] ? 1 - (1 - u) ** 2 : u * u;
          if (fly) { a.group.position.set(lerp(A[0], Z[0], w), lerp(A[1], Z[1], w) + Math.sin(w * Math.PI) * 0.35, lerp(A[2], Z[2], w)); a.group.rotation.y = Math.atan2(Z[0] - A[0], Z[2] - A[2]); } else { const h = mod(b, 2); a.group.position.set(p[0], p[1] + (h > 1.5 ? Math.sin((h - 1.5) * 2 * Math.PI) * 0.05 : 0), p[2]); a.group.rotation.y = 0.35 * Math.sin(Math.floor(b / 4) * 2.1); }
          const f = fly ? Math.sin(idle * 14) * 0.7 : 0; if (a.parts.legs) a.parts.legs.visible = !fly; for (const [part, d] of [["wingL", -1], ["wingR", 1]]) if (a.parts[part]) { a.parts[part].rotation.z = fly ? d * (Math.PI / 2 + f) : 0; a.parts[part].scale.set(1, fly ? 1.7 : 1, 1); } }
        if (lamb) { if (lamb.parts?.head) lamb.parts.head.rotation.x = 0.1 + Math.sin(b * Math.PI / 2) * 0.12; lamb.body.position.y = Math.abs(Math.sin(b * Math.PI / 2)) * 0.012; if (lamb.parts?.tail) lamb.parts.tail.rotation.x = Math.sin(idle * 5) * 0.2; }
        if (motes) { for (let i = 0; i < NM; i++) { const u = mod(idle * 0.02 + hash(i, 31), 1); M4.makeTranslation((hash(i, 32) - 0.5) * 12 + Math.sin(idle * 0.3 + i) * 0.3, 0.4 + u * 2.6, -1 + hash(i, 33) * 6 + Math.cos(idle * 0.23 + i * 2) * 0.3); M4.scale(V3.setScalar(Math.sin(u * Math.PI) + 0.001)); motes.setMatrixAt(i, M4); } motes.instanceMatrix.needsUpdate = true; }
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
