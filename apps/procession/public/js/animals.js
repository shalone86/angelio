// A copy of apps/porter/public/js/animals.js, itself Angelio's hub/public/games/diorama/animals.js (test/copies.test.js keeps them the same).
// Sculpted 3D voxel animal catalog shared between Monastery Porter (apps/porter) and Voxel Diorama (hub/public/games/diorama).
// Pure data + Three.js mesh builder: all boxes face +z with feet resting on y = 0.

const eyes = (ex, ey, ez, col = "#1d1e24", w = 0.42, h = 0.52, emissive = false, sclera = false) => {
  const out = [];
  for (const sx of [-1, 1]) {
    if (sclera) out.push([w + 0.28, h + 0.14, 0.18, sx * ex, ey - 0.04, ez - 0.05, "#fffaf2"]);
    out.push([w, h, 0.25, sx * ex, ey, ez, col, emissive]);
  }
  return out;
};

const legs = (xs, zs, w, h, d, legCol, hoofCol, hoofH = 0.55) => {
  const out = [];
  for (const x of xs) for (const z of zs) {
    out.push([w, h - hoofH, d, x, hoofH, z, legCol]);
    out.push([w + 0.06, hoofH, d + 0.06, x, 0, z, hoofCol]);
  }
  return out;
};

const pairX = (fn) => [-1, 1].flatMap(fn);

/** Voxels per game unit in the .vox the Drawings page hands out for each animal (a copy of ANIMAL_VOX_SCALE in hub/public/js/voxwrite.js,
 * the master; each game's test checks they match). His drawn models load at 1 voxel = 1 unit, so a game shrinks them by 1 / this. */
export const VOX_SCALE = { goat: 2, sheep: 3, cow: 2, pig: 3, dog: 3, cat: 3, chicken: 3, duck: 3, goose: 3, rabbit: 3, horse: 2, bug: 6, bird: 5, squirrel: 5, raccoon: 4 };

/** A goose from a palette (c): the same long-necked, folded-wing shape in every colour so each one reads as a goose at a glance.
 * The 9th item of a box names a part that moves on its own (see `parts` on the variant: head = the neck and head, wingL / wingR). */
const GOOSE_PARTS = { head: [0, 2.9, 1.9], wingL: [-1.6, 3.2, 1.0], wingR: [1.6, 3.2, 1.0] };
const gooseBoxes = (c) => [
  ...pairX((sx) => [
    [0.42, 1.0, 0.42, sx * 0.75, 0.25, -0.1, c.leg],
    [1.3, 0.25, 1.5, sx * 0.75, 0, 0.35, c.foot ?? c.leg],
  ]),
  [2.9, 2.0, 4.4, 0, 1.25, 0, c.body], [2.96, 0.8, 3.2, 0, 1.25, 0.3, c.belly], [2.5, 1.9, 1.3, 0, 1.9, 2.0, c.chest ?? c.body],
  ...pairX((sx) => {
    const part = sx < 0 ? "wingL" : "wingR";
    return [[0.5, 1.8, 3.4, sx * 1.6, 1.5, -0.3, c.wing, false, part], [0.54, 0.45, 3.3, sx * 1.62, 1.45, -0.3, c.wingEdge ?? c.wing, false, part]];
  }),
  [1.5, 0.9, 1.5, 0, 2.5, -2.5, c.tail ?? c.wing], [1.6, 0.5, 0.45, 0, 2.3, -3.0, c.rump ?? c.tail ?? c.wing],
  [1.1, 1.7, 1.1, 0, 2.9, 2.2, c.neck, false, "head"], [1.0, 1.4, 1.0, 0, 4.5, 2.55, c.neck, false, "head"],
  [1.5, 1.3, 1.7, 0, 5.5, 3.0, c.head ?? c.neck, false, "head"], [0.95, 0.5, 1.4, 0, 5.7, 4.25, c.bill, false, "head"],
  ...(c.extra ?? []),
  ...pairX((sx) => [[0.3, 0.45, 0.45, sx * 0.78, 6.1, 3.45, "#16161a", false, "head"]]),
];

// ───────── cats and dogs, sculpted from small blocks: the same ones as in the lessons ─────────
// pets:begin (copied from workshop/three/core.js by tools/pets.mjs; don't edit by hand)
const SQ = 3;
function sculptor(re = (c) => c) {
  const P = {}, part = (n) => (P[n] ??= { at: [0, 0, 0], m: new Map() }), shade = (hex, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
  const S = {
    P, c: (hex, k = 1) => shade(re(hex), k), at(n, x, y, z) { part(n).at = [x, y, z]; return S; },
    set(n, i, j, k, c) { part(n).m.set(i + "," + j + "," + k, [i, j, k, c]); },
    blob(n, x, y, z, rx, ry, rz, c, p = 4, keep) { const f = Math.floor, m = part(n).m; for (let i = f((x - rx) * SQ); i <= f((x + rx) * SQ); i++) for (let j = f((y - ry) * SQ); j <= f((y + ry) * SQ); j++) for (let k = f((z - rz) * SQ); k <= f((z + rz) * SQ); k++) { const a = (i + 0.5) / SQ, b = (j + 0.5) / SQ, d = (k + 0.5) / SQ; if (Math.abs((a - x) / rx) ** p + Math.abs((b - y) / ry) ** p + Math.abs((d - z) / rz) ** p > 1 || (keep && !keep(a, b, d, i, j, k))) continue; const col = typeof c === "function" ? c(a, b, d, i, j, k) : c; if (col) m.set(i + "," + j + "," + k, [i, j, k, col]); } return S; },
    box(n, x0, y0, z0, x1, y1, z1, c) { const r = (v) => Math.round(v * SQ); for (let i = r(x0); i < Math.max(r(x1), r(x0) + 1); i++) for (let j = r(y0); j < Math.max(r(y1), r(y0) + 1); j++) for (let k = r(z0); k < Math.max(r(z1), r(z0) + 1); k++) S.set(n, i, j, k, typeof c === "function" ? c((i + 0.5) / SQ, (j + 0.5) / SQ, (k + 0.5) / SQ) : c); return S; },
    two(f) { for (const s of [-1, 1]) f(s, (a, b) => (s > 0 ? [a, b] : [-b, -a])); return S; },
    chain(n, a, b, ra, rb, c, p = 4, N = 5) { for (let i = 0; i < N; i++) { const t = i / (N - 1), q = (u, v) => u + (v - u) * t; S.blob(n, q(a[0], b[0]), q(a[1], b[1]), q(a[2], b[2]), q(ra[0], rb[0]), q(ra[1], rb[1]), q(ra[2], rb[2]), c, p); } return S; },
    /** Draw on the front of what is there (nostrils, a mouth, a blaze). */
    face(n, x0, y0, x1, y1, c) { const r = (v) => Math.round(v * SQ), top = new Map(); for (const v of part(n).m.values()) if (v[0] >= r(x0) && v[0] < r(x1) && v[1] >= r(y0) && v[1] < Math.max(r(y1), r(y0) + 1)) { const q = top.get(v[0] + "," + v[1]); if (!q || q[2] < v[2]) top.set(v[0] + "," + v[1], v); } for (const v of top.values()) v[3] = c; return S; },
    /** Recolor what is there. */
    paint(n, f) { for (const v of part(n).m.values()) v[3] = f((v[0] + 0.5) / SQ, (v[1] + 0.5) / SQ, (v[2] + 0.5) / SQ, v[3], v) || v[3]; return S; },
    /** The four legs, each with its hoof or paw; `top`: what the thigh is made of. */
    legs(x, zs, hip, r, c, hoof, { up = 0.6, thigh = c, toe = 0 } = {}) { let n = 0; for (const s of [-1, 1]) for (const z of zs) { const L = "leg" + n++; S.at(L, s * x, hip, z); S.box(L, s * x - r, 0, z - r, s * x + r, hip + 0.35, z + r, c); S.box(L, s * x - r, 0, z - r, s * x + r, up, z + r + toe, hoof); S.blob(L, s * x, hip + 0.1, z, r + 0.24, 0.75, r + 0.3, thigh, 3.4); } return S; },
    /** A bird's leg and foot, a block clear of the other: webbed, or with three toes and a spur. */
    web(n, s, h, c, toes) { const x = (i) => (s > 0 ? i : -1 - i); for (let j = 0; j < h * SQ; j++) S.set(n, x(2), j, 0, c); for (const i of [1, 2, 3]) for (let k = toes ? (i === 2 ? -2 : 1) : -1; k <= (i === 2 ? 3 : 2); k++) S.set(n, x(i), 0, k, toes ? c : k === 2 && i === 2 ? S.c(c, 0.9) : c); return S; },
    /** Eyes at the front corners of a face: `w` half its width, `z` its front, `y` the bottom of the eye. */
    eyes(w, y, z, dark, lid, { white = "#fffaf2", h = 2, front = false } = {}) { const W = Math.round(w * SQ), Y = Math.round(y * SQ), Z = Math.round(z * SQ), H = S.P.head.at; S.lids = []; for (const s of [-1, 1]) { const i = (q) => (s > 0 ? W - 1 - q : -W + q); for (let j = 0; j < h; j++) { S.set("head", i(0), Y + j, Z - 1, dark); if (front) S.set("head", i(1), Y + j, Z - 1, white); S.set("head", i(0), Y + j, Z - 2, white); } S.lids.push([s * (W - 1) / SQ - H[0], (Y + h / 2) / SQ - H[1], (Z - 1) / SQ - H[2], 2.14 / SQ, (h + 0.1) / SQ, 2.14 / SQ, shade(lid, parseInt(lid.slice(1, 3), 16) < 90 ? 1.6 : 0.84)]); } return S; },
  };
  return S;
}
/** The cats and dogs (his picks, Dec 28): three cats (the old cat's shape in small blocks, a fluffy one, a kitten) in eight coats, and three dogs. */
const PETS = (() => {
  const T = 1 / 3;
  const lids = (S, list) => { const H = S.P.head.at; S.lids = list.map(([x, y, z, h, c, w = 1]) => [x - H[0], y - H[1], z - H[2], (w + .14) * T, (h + .1) * T, 1.14 * T, c]); };
  // a box with its long edges trimmed by one block
  const slab = (S, n, x0, y0, z0, x1, y1, z1, c, cut = () => false) => { const r = (v) => Math.round(v * 3), [a, b, d, e, f, g] = [x0, y0, z0, x1, y1, z1].map(r); for (let i = a; i < e; i++) for (let j = b; j < f; j++) for (let k = d; k < g; k++) { const X = i === a || i === e - 1, Y = j === f - 1, B = j === b, Z = k === d || k === g - 1; if (cut(X, Y, B, Z, k === g - 1)) continue; S.set(n, i, j, k, typeof c === "function" ? c((i + .5) / 3, (j + .5) / 3, (k + .5) / 3, i, j, k) : c); } };
  const COATS = {
    ginger: { f: "#e08a38", d: "#c4702a", w: "#f7f1e6", eye: "#fff08a", stripes: 1 }, tuxedo: { f: "#32353d", d: "#282a31", w: "#f8f6f0", eye: "#9ff06b", bib: 1 },
    gray: { f: "#8d929c", d: "#6b707b", w: "#f1f1ee", eye: "#b8f07a", stripes: 1 }, calico: { f: "#f6efe2", d: "#e08a38", w: "#fffaf0", eye: "#ffe07a", patch: ["#e08a38", "#3a3430"] },
    siamese: { f: "#ecdcc0", d: "#5a4030", w: "#ecdcc0", eye: "#7fd0ff", points: "#5a4030", nose: "#2e1f18" }, black: { f: "#2b2c33", d: "#23242a", w: "#2b2c33", eye: "#ffd84a" }, white: { f: "#f6f2ea", d: "#e6e0d4", w: "#fffdf8", eye: "#86d4ff" }, brown: { f: "#9a6b42", d: "#6f4a2c", w: "#f3e6d0", eye: "#d8f07a", stripes: 1 } };
  const paint = (o) => (x, y, z, i, j, k) => { if (o.bib && z > .9 && y < 2.67 && Math.abs(x) < .68) return o.w; if (o.patch) { const p = Math.sin(x * 1.1 + z * 1.5 + 1) + Math.sin(y * 1.3 - z * 1.1); if (p > .95) return o.patch[0]; if (p < -1.0) return o.patch[1]; return o.f; } if (o.stripes && y > 2.0 && (((k % 4) + 4) % 4 === 1)) return o.d; return o.f; };
  const headPaint = (o) => (x, y, z, i, j, k) => (o.stripes && y > 4.3 && z > 1.6 && (i === 0 || i === -1) ? o.d : o.patch && x > 0 && y > 3.6 + Math.max(0, 1.6 - z) ? o.patch[0] : o.patch && x < -T && y > 3.3 + Math.max(0, z - 1.5) * 1.4 ? o.patch[1] : o.f);
  const ears = (S, o, y, tall, z = 1.33) => S.two((s, b) => { const c = o.points || (o.patch ? o.patch[s > 0 ? 0 : 1] : o.f), [x0, x1] = b(T, 1), [a, d] = b(2 * T, 1); S.box("head", x0, y, z, x1, y + T, z + 2 * T, c); S.box("head", a, y + T, z, d, y + (tall ? 3 : 2) * T, z + T * (tall ? 1 : 2), c); S.box("head", a, y, z + T, d, y + T, z + 2 * T, "#f0a0b0"); S.box("head", ...(s > 0 ? [T, y, z + T, 2 * T] : [-2 * T, y, z + T, -T]), y + T, z + 2 * T, c); });
  const eyes = (S, o, y, z, h = 2, pupil) => { const l = []; for (const s of [-1, 1]) { const i = s > 0 ? 1 : -2; for (let j = 0; j < h; j++) S.set("head", i, Math.round(y * 3) + j, Math.round(z * 3) - 1, o.eye); if (pupil) for (let j = 0; j < h; j++) S.set("head", s > 0 ? 2 : -3, Math.round(y * 3) + j, Math.round(z * 3) - 1, "#1b1c22"); l.push([s * (pupil ? 2 : 1.5) * T, y + h * T / 2, z - T / 2, h, S.c(o.f, parseInt(o.f.slice(1, 3), 16) < 90 ? 1.6 : .84), pupil ? 2 : 1]); } lids(S, l); };
  const leg = (S, o, zs, r0 = 2) => { let n = 0; const c = o.points || o.f, p = o.points || o.w; for (const s of [-1, 1]) for (const z of zs) { const L = "leg" + n++, x0 = s > 0 ? T : -1, x1 = s > 0 ? 1 : -T; S.at(L, s * .67, 1.4, z); S.box(L, x0, 0, z - T, x1, 1.67, z + T, c); S.box(L, x0, 0, z - T, x1, T, z + T, p); } };
  // B. the old cat's own shape, in small blocks
  const neat = (C) => (S) => { const o = COATS[C]; leg(S, o, [-1.33, 1.33]);
    slab(S, "body", -1, 1.33, -2, 1, 3.33, 2, paint(o), (X, Y, B, Z) => (X && Y) || (X && B) || (Z && (X || Y)));
    S.at("head", 0, 2.9, 1.1); slab(S, "head", -1, 2.67, .67, 1, 4.67, 2.67, headPaint(o), (X, Y, B, Z) => (X && Y) || (X && B && Z));
    slab(S, "head", -2 * T, 2.67, 2.67, 2 * T, 3.67, 3, o.points || o.w); S.box("head", -T, 3.33, 2.67, T, 3.67, 3, o.nose || "#eb889c"); S.box("head", -T, 2.67, 2.67, T, 3, 3, S.c(o.points || o.w, .84));
    eyes(S, o, 3.67, 2.67); ears(S, o, 4.67, 0);
    S.at("tail", 0, 2.9, -1.9); for (const [y, z, h] of [[2.67, -2.33, 2], [3, -2.67, 4], [4.33, -2.67, 1], [4.33, -3, 1]]) S.box("tail", -T / 2 - .17, y, z, T / 2 + .17, y + h * T, z + T, o.points || o.f); S.box("tail", -T, 4.67, -3, T, 5.33, -2.67, o.points || o.w); };
  // C. the fluffy cat: cheeks, a ruff and a plume for a tail
  const fluffy = (C) => (S) => { const o = COATS[C], c = paint(o); leg(S, o, [-1.33, 1.33]);
    S.blob("body", 0, 2.4, -.1, 1.3, 1.15, 2.1, c, 3); S.blob("body", 0, 2.3, 1.45, 1.05, 1.05, .8, o.points ? o.f : o.w, 2.8);
    S.at("head", 0, 3, 1.1); S.blob("head", 0, 3.75, 1.6, 1.36, 1.1, 1.1, headPaint(o), 3.4); S.two((s) => S.blob("head", s * 1.2, 3.2, 1.8, .5, .45, .55, o.f, 3)); slab(S, "head", -2 * T, 2.67, 2.67, 2 * T, 3.67, 3, o.points || o.w); S.box("head", -T, 3.33, 2.67, T, 3.67, 3, o.nose || "#eb889c"); S.box("head", -T, 2.67, 2.67, T, 3, 3, S.c(o.points || o.w, .84));
    slab(S, "head", -1, 3.33, 2.33, 1, 4.33, 2.67, headPaint(o)); slab(S, "head", -2 * T, 3.33, 2.67, 2 * T, 3.67, 3, o.points || o.w); S.box("head", -T, 3.33, 2.67, T, 3.67, 3, o.nose || "#eb889c"); eyes(S, o, 3.67, 2.67); ears(S, o, 4.67, 0);
    S.at("tail", 0, 2.7, -1.9); S.chain("tail", [0, 2.8, -2.1], [0, 4.6, -3.0], [.5, .5, .5], [.75, .7, .7], o.points || o.f, 2.8, 6); S.blob("tail", 0, 5.2, -3.0, .5, .55, .5, o.points || o.w, 2.8); };
  // D. the kitten: a big head on a small body
  const kitten = (C) => (S) => { const o = COATS[C]; leg(S, o, [-1, 1]);
    slab(S, "body", -1, 1, -1.67, 1, 2.67, 1.33, paint(o), (X, Y, B, Z) => (X && Y) || (X && B) || (Z && (X || Y)));
    S.at("head", 0, 2.4, .8); slab(S, "head", -4 * T, 2.33, 0, 4 * T, 4.67, 2.33, headPaint(o), (X, Y, B, Z) => (X && Y) || (X && B) || (X && Z) || (Y && Z)); slab(S, "head", -2 * T, 2.33, 2.33, 2 * T, 3, 2.67, o.points || o.w); S.box("head", -T, 2.67, 2.33, T, 3, 2.67, o.nose || "#eb889c");
    { const l = []; for (const s of [-1, 1]) { for (const i of [1, 2]) for (let j = 0; j < 3; j++) S.set("head", s > 0 ? i : -1 - i, 9 + j, 6, i === 1 && j < 2 ? "#1b1c22" : o.eye); l.push([s * 2 * T, 3.5, 2.33 - T / 2, 3, S.c(o.f, parseInt(o.f.slice(1, 3), 16) < 90 ? 1.6 : .84), 2]); } lids(S, l); }
    ears(S, { ...o }, 4.67, 0, .67); S.at("tail", 0, 2.3, -1.5); for (const [y, z, h] of [[2, -2, 2], [2.33, -2.33, 4]]) S.box("tail", -T, y, z, T, y + h * T, z + T, o.points || o.f); S.box("tail", -T, 3.67, -2.33, T, 4, -2, o.points || o.w); };
  const dog = (o) => (S) => { S.legs(.9, [-1.6, 1.5], 1.65, .34, o.leg, o.paw, { up: .45, toe: .33 }); S.blob("body", 0, 3.1, -.1, 1.3, 1.2, 2.4, o.coat, 3.6); S.blob("body", 0, 3.1, 1.7, 1.15, 1.15, .85, (x, y, z) => (z > 1.8 || y < 2.9 ? o.chest : o.coat(x, y, z)), 3.2);
    S.at("head", 0, 3.7, 1.5); S.blob("head", 0, 3.8, 1.6, 1.0, .75, .95, o.neck, 3.6); S.blob("head", 0, 4.9, 2.0, 1.3, 1.15, 1.2, o.head, 4.2); if (o.blaze) S.face("head", -T, 5, T, 6.1, o.blaze); S.blob("head", 0, 4.4, 3.4, .72, .6, .8, o.muzzle, 4); S.box("head", -T, 4.67, 4, T, 5, 4.34, "#241d19"); if (o.tongue) S.box("head", -T, 3.67, 3.67, T, 4, 4.34, o.tongue);
    S.two((s, b) => { const [a, c] = b(4 * T, 5 * T); S.box("head", a, 4, 1.67, c, 5.67, 2.67, o.ear); S.box("head", a, 3.67, 1.67, c, 4, 2.33, o.ear); const [p, q] = b(1, 5 * T); S.box("head", p, 5.67, 1.67, q, 6, 2.33, o.ear); });
    S.eyes(1, 4.67, 3.33, "#231c18", o.lid, { front: true }); S.at("tail", 0, 3.7, -2.2); S.chain("tail", [0, 3.7, -2.3], [0, 5.0, -3.0], [.4, .4, .4], [.36, .4, .36], o.tail, 3.4, 6); S.blob("tail", 0, 5.4, -3.05, .36, .4, .36, o.tip, 3.4); };
  const out = { "cat-a": neat("ginger"), "cat-b": neat("tuxedo") };
  for (const [k, f] of Object.entries({ neat, fluffy, kitten })) for (const C of Object.keys(COATS)) if (k !== "neat" || (C !== "ginger" && C !== "tuxedo")) out[`cat-${k}-${C}`] = f(C);
  out["dog-a"] = dog({ leg: "#bd7b38", paw: "#f4efe2", coat: (x, y) => (y < 2.3 ? "#f5ead6" : "#c88642"), chest: "#f5ead6", neck: "#c88642", head: "#c88642", muzzle: "#f5ead6", ear: "#7d4a22", tail: "#c88642", tip: "#c88642", tongue: "#e86b7f", lid: "#c88642" });
  out["dog-c"] = dog({ leg: "#f5efe6", paw: "#d8cfc2", coat: (x, y, z) => (y > 2.6 && z < 1 && z > -1.8 ? "#362f2c" : y > 3.3 ? "#b86b32" : "#f5efe6"), chest: "#f5efe6", neck: "#b86b32", head: "#b86b32", blaze: "#f5efe6", muzzle: "#f5efe6", ear: "#4d2f1a", tail: "#b86b32", tip: "#ffffff", lid: "#b86b32" });
  out["dog-b"] = (S) => {
      const f = S.c("#e3b26f"), b = S.c("#c9924d"), leg = S.c("#d8a45e"), w = S.c("#fbf3e3"), e = S.c("#7d4f28"), m = S.c("#4c382a");
      S.legs(0.9, [-1.7, 1.5], 1.7, 0.34, leg, S.c("#f7ecd7"), { up: 0.45, toe: 0.33 }); S.blob("body", 0, 3.25, -0.1, 1.35, 1.2, 2.5, (x, y, z) => (y > 4.0 && z < 1.2 ? b : y < 2.4 ? w : f), 3.6); S.blob("body", 0, 3.35, 1.75, 1.2, 1.2, 0.9, (x, y, z) => (z > 1.9 || y < 3 ? w : f), 3.2);
      S.at("head", 0, 3.9, 1.5); S.blob("head", 0, 3.95, 1.6, 1.05, 0.75, 0.95, f, 3.6); S.box("head", -1.0, 3.67, 0.8, 1.0, 4.0, 2.67, S.c("#c83838")); S.box("head", -0.34, 3.33, 2.67, 0.34, 3.67, 3.0, S.c("#e9ba42")); S.blob("head", 0, 5.15, 2.0, 1.3, 1.15, 1.2, f, 4.2); S.blob("head", 0, 4.6, 3.45, 0.72, 0.58, 0.85, (x, y) => (y < 4.4 ? w : m), 4); S.box("head", -0.34, 4.8, 4.2, 0.34, 5.13, 4.34, S.c("#241d19"));
      S.two((s, b2) => { for (const [a, c, y] of [[0.34, 1.33, 6.0], [0.34, 1.0, 6.33], [0.67, 1.0, 6.67]]) { const [x0, x1] = b2(a, c); S.box("head", x0, y, 1.33, x1, y + 0.33, 2.0, e); } });
      S.eyes(1, 5.0, 3.33, "#231c18", f, { front: true }); S.at("tail", 0, 3.8, -2.3); S.chain("tail", [0, 3.8, -2.4], [0, 4.8, -3.3], [0.45, 0.45, 0.45], [0.55, 0.6, 0.55], b, 3.4, 5); S.blob("tail", 0, 5.4, -3.35, 0.36, 0.42, 0.4, w, 3);
    };
  return out;
})();
// pets:end
const petCache = new Map();
/** A cat's or dog's boxes: its small blocks joined into as few boxes as they go, in the same shape as the hand-made ones below. A cat's eyes shine. */
function petBoxes(id) {
  if (petCache.has(id)) return petCache.get(id);
  const S = sculptor(), at = new Map(), out = []; PETS[id](S);
  for (const p of Object.values(S.P)) for (const [k, v] of p.m) at.set(k, v);
  const cells = [...at.values()].sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[0] - b[0]), done = new Set(), key = (i, j, k) => i + "," + j + "," + k;
  const free = (i, j, k, c) => { const q = key(i, j, k); return !done.has(q) && at.get(q)?.[3] === c; };
  for (const [i, j, k, c] of cells) {
    if (done.has(key(i, j, k))) continue;
    let w = 1, d = 1, h = 1; const row = (a, b) => { for (let x = 0; x < w; x++) if (!free(i + x, a, b, c)) return false; return true; }, slab = (a) => { for (let z = 0; z < d; z++) if (!row(a, k + z)) return false; return true; };
    while (free(i + w, j, k, c)) w++; while (row(j, k + d)) d++; while (slab(j + h)) h++;
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) done.add(key(i + x, j + y, k + z));
    out.push([w / SQ, h / SQ, d / SQ, (i + w / 2) / SQ, j / SQ, (k + d / 2) / SQ, c, EYES.has(c)]);
  }
  petCache.set(id, out); return out;
}
const EYES = new Set(["#fff08a", "#9ff06b", "#b8f07a", "#ffe07a", "#7fd0ff", "#ffd84a", "#86d4ff", "#d8f07a"]);
const pet = (v) => ({ ...v, sculpt: true, get boxes() { return petBoxes(this.id); } });
const COAT_NAMES = { ginger: "Ginger", tuxedo: "Tuxedo", gray: "Gray Tabby", calico: "Calico", siamese: "Siamese", black: "Black", white: "White", brown: "Brown Tabby" };
/** The cats beyond the first two: three shapes in eight coats. */
const moreCats = () => [["neat", "Cat", "A sleek cat with bright eyes and a tall tail."], ["fluffy", "Cat", "Round cheeks, a white chest and a big fluffy tail."], ["kitten", "Kitten", "A big head, big eyes and little paws."]].flatMap(([shape, noun, blurb]) =>
  Object.entries(COAT_NAMES).filter(([c]) => shape !== "neat" || (c !== "ginger" && c !== "tuxedo")).map(([c, name]) => pet({ id: `cat-${shape}-${c}`, kind: "cat", variant: `${shape}-${c}`, name: shape === "fluffy" ? `Fluffy ${name} Cat` : `${name} ${noun}`, rarity: "special", sound: "cat", porterScale: shape === "kitten" ? 0.8 : 0.85, blurb })));

export const ANIMAL_VARIANTS = [
  // ── Goats (A, B, C) ──
  {
    id: "goat-a", kind: "goat", variant: "A", name: "Alpine Kid", rarity: "common", sound: "goat", porterScale: 1.0,
    blurb: "A perky cream goat with swept horns and a tuft beard.",
    boxes: [
      ...legs([-0.95, 0.95], [-1.7, 1.6], 0.65, 2.0, 0.65, "#ded7c6", "#3d3935", 0.5),
      [2.6, 2.4, 4.4, 0, 2.0, 0, "#f5f0e4"], [2.1, 2.2, 1.6, 0, 3.1, 1.7, "#ede6d6"],
      [2.2, 2.2, 2.1, 0, 4.7, 2.3, "#f7f3ea"], [1.5, 1.25, 1.3, 0, 4.5, 3.6, "#ded4c2"],
      [1.1, 0.35, 0.25, 0, 5.15, 4.2, "#4b3c34"], [0.55, 1.4, 0.65, 0, 3.25, 3.4, "#8b7968"],
      ...pairX((sx) => [
        [0.48, 1.6, 0.48, sx * 0.65, 6.85, 2.1, "#7d7265"],
        [0.45, 0.6, 0.45, sx * 0.65, 8.2, 1.75, "#5c5348"],
        [0.9, 0.55, 0.45, sx * 1.45, 6.1, 1.9, "#e6ddd0"],
      ]),
      [0.6, 1.1, 0.9, 0, 4.0, -2.4, "#8b7968"],
      ...eyes(0.72, 5.7, 3.35, "#d89e28", 0.42, 0.44, false, true),
    ],
  },
  {
    id: "goat-b", kind: "goat", variant: "B", name: "Meadow Billy", rarity: "special", sound: "goat", porterScale: 1.0,
    blurb: "A warm tan saddle goat with curved horns and floppy ears.",
    boxes: [
      ...legs([-1.0, 1.0], [-1.8, 1.6], 0.68, 2.1, 0.68, "#cabba6", "#2e2824", 0.55),
      [2.8, 2.5, 4.6, 0, 2.1, 0, "#cbbba4"], [2.9, 1.4, 2.6, 0, 3.3, 0.9, "#f3ede2"],
      [1.9, 2.3, 1.7, 0, 3.3, 1.9, "#efe7d8"], [2.1, 2.1, 2.2, 0, 4.9, 2.4, "#f3ede2"],
      [1.4, 1.2, 1.2, 0, 4.8, 3.6, "#d9c2a3"], [0.7, 1.6, 0.8, 0, 3.4, 3.6, "#755f4c"],
      ...pairX((sx) => [
        [0.45, 1.4, 0.55, sx * 0.7, 6.9, 2.1, "#665b50"],
        [0.45, 0.9, 1.1, sx * 0.7, 7.6, 1.5, "#665b50"],
        [0.4, 1.1, 0.6, sx * 1.25, 5.2, 2.0, "#baa992"],
      ]),
      [0.65, 1.3, 0.7, 0, 4.2, -2.5, "#755f4c"],
      ...eyes(0.72, 5.9, 3.45, "#231e1b", 0.4, 0.45, false, true),
    ],
  },
  {
    id: "goat-c", kind: "goat", variant: "C", name: "Bell Goat", rarity: "rare", sound: "goat", porterScale: 1.0,
    blurb: "A charcoal-and-cream mountain goat wearing a brass bell.",
    boxes: [
      ...legs([-0.95, 0.95], [-1.7, 1.65], 0.65, 2.1, 0.65, "#423a35", "#241e1a", 0.55),
      [2.6, 2.5, 4.5, 0, 2.1, 0, "#ede8de"], [2.7, 2.1, 1.9, 0, 2.6, 1.35, "#423a35"],
      [1.9, 2.5, 1.5, 0, 3.6, 1.9, "#423a35"], [2.1, 2.2, 2.0, 0, 5.3, 2.3, "#ede8de"],
      [1.5, 0.45, 2.05, 0, 6.2, 2.35, "#423a35"], [1.3, 1.2, 1.2, 0, 5.1, 3.5, "#e0d6c6"],
      [0.55, 1.5, 0.6, 0, 3.7, 3.4, "#241e1a"], [0.75, 0.65, 0.6, 0, 4.1, 2.9, "#d4a634"],
      ...pairX((sx) => [
        [0.45, 2.0, 0.45, sx * 0.65, 7.2, 2.0, "#756a5e"],
        [0.9, 0.5, 0.4, sx * 1.35, 6.4, 1.95, "#423a35"],
      ]),
      [0.55, 1.2, 0.8, 0, 4.3, -2.4, "#423a35"],
      ...eyes(0.7, 6.2, 3.28, "#231e1b", 0.38, 0.42, false, true),
    ],
  },

  // ── Sheep (A, B) ──
  {
    id: "sheep-a", kind: "sheep", variant: "A", name: "Woolly Lamb", rarity: "common", sound: "sheep", porterScale: 1.0,
    blurb: "A woolly little lamb wandering the meadow.",
    boxes: [
      ...legs([-1.15, 1.15], [-1.5, 1.4], 0.65, 1.7, 0.65, "#363840", "#1e1f24", 0.45),
      [3.6, 2.9, 4.6, 0, 1.7, 0, "#f5f1e6"], [3.9, 2.2, 3.8, 0, 2.0, 0, "#fffaf0"],
      [2.2, 1.2, 2.2, 0, 4.3, 1.6, "#fffaf0"], [2.1, 2.0, 1.9, 0, 2.9, 2.2, "#363840"],
      [1.4, 1.1, 0.9, 0, 2.9, 3.1, "#4c4e59"],
      ...pairX((sx) => [[1.0, 0.65, 0.55, sx * 1.45, 3.8, 2.0, "#363840"]]),
      [1.2, 1.2, 0.9, 0, 3.2, -2.5, "#fffaf0"],
      ...eyes(0.62, 3.85, 3.16, "#14151a", 0.36, 0.44, false, true),
    ],
  },
  {
    id: "sheep-b", kind: "sheep", variant: "B", name: "Fluffy Ewe", rarity: "special", sound: "sheep", porterScale: 1.0,
    blurb: "A cloud-soft storybook sheep with fluffy wool bangs.",
    boxes: [
      ...legs([-1.2, 1.2], [-1.55, 1.45], 0.7, 1.65, 0.7, "#3a3634", "#242120", 0.4),
      [3.8, 3.0, 4.6, 0, 1.65, 0, "#fbf6eb"], [4.3, 2.1, 3.5, 0, 2.1, -0.1, "#f2eadb"],
      [3.0, 0.7, 3.4, 0, 4.5, -0.2, "#fffdf8"], [2.3, 2.2, 2.0, 0, 3.0, 2.25, "#3a3634"],
      [1.8, 0.9, 1.4, 0, 4.9, 2.0, "#fffdf8"],
      ...pairX((sx) => [[0.55, 1.1, 0.65, sx * 1.25, 3.2, 2.0, "#3a3634"]]),
      [1.3, 1.3, 1.0, 0, 3.0, -2.6, "#fbf6eb"],
      ...eyes(0.68, 3.95, 3.25, "#19191c", 0.36, 0.44, false, true),
    ],
  },

  // ── Cows (A, B) ──
  {
    id: "cow-a", kind: "cow", variant: "A", name: "Holstein Cow", rarity: "special", sound: "cow", porterScale: 1.08,
    blurb: "A spotted dairy cow with a gentle pink snout.",
    boxes: [
      ...legs([-1.5, 1.5], [-2.5, 2.3], 0.9, 2.6, 0.9, "#f4f2ec", "#2e2e34", 0.65),
      [4.4, 3.9, 7.2, 0, 2.6, 0, "#f7f5f0"], [4.5, 2.1, 2.6, -0.1, 3.9, -0.8, "#25262c"],
      [2.6, 2.0, 2.2, 1.1, 3.0, 1.7, "#25262c"], [2.3, 0.9, 1.8, 0, 2.4, -0.6, "#f0b4be"],
      [3.2, 3.0, 2.6, 0, 4.5, 4.1, "#f7f5f0"], [2.5, 1.7, 1.6, 0, 4.2, 5.6, "#f0b4be"],
      ...pairX((sx) => [
        [0.4, 0.4, 0.25, sx * 0.65, 5.1, 6.4, "#c97485"],
        [0.6, 1.3, 0.6, sx * 1.1, 7.3, 3.9, "#e6d8bd"],
        [1.0, 0.65, 0.5, sx * 1.9, 6.4, 3.7, "#25262c"],
      ]),
      [0.5, 2.6, 0.5, 0, 3.3, -3.7, "#f4f2ec"], [0.7, 0.9, 0.7, 0, 2.7, -3.9, "#25262c"],
      ...eyes(0.95, 6.0, 5.4, "#1c1c20", 0.48, 0.52, false, true),
    ],
  },
  {
    id: "cow-b", kind: "cow", variant: "B", name: "Jersey Cow", rarity: "rare", sound: "cow", porterScale: 1.08,
    blurb: "A warm caramel Jersey cow wearing a golden bell.",
    boxes: [
      ...legs([-1.45, 1.45], [-2.5, 2.2], 0.88, 2.6, 0.88, "#d88a4a", "#3a271a", 0.6),
      [4.3, 3.8, 7.2, 0, 2.6, 0, "#d88a4a"], [4.4, 1.9, 2.4, 0, 3.5, 0.3, "#fbf7ee"],
      [2.8, 2.7, 1.8, 0, 3.8, 2.9, "#c47536"], [3.0, 3.0, 2.7, 0, 4.6, 4.2, "#d88a4a"],
      [2.3, 1.6, 1.5, 0, 4.4, 5.6, "#f3d5bd"], [0.95, 0.75, 0.7, 0, 3.4, 3.9, "#e3b341"],
      ...pairX((sx) => [
        [0.5, 1.1, 0.5, sx * 1.0, 7.4, 4.0, "#f0e5d1"],
        [1.1, 0.65, 0.6, sx * 1.8, 6.5, 3.8, "#8c5024"],
      ]),
      [0.45, 2.4, 0.45, 0, 3.5, -3.7, "#d88a4a"], [0.65, 0.85, 0.65, 0, 2.9, -3.9, "#4a2c16"],
      ...eyes(0.9, 6.1, 5.55, "#241911", 0.48, 0.52, false, true),
    ],
  },

  // ── Pigs (A, B, C) ──
  {
    id: "pig-a", kind: "pig", variant: "A", name: "Rosy Piglet", rarity: "common", sound: "pig", porterScale: 0.96,
    blurb: "A cheerful pink piglet with a curly tail and flat snout.",
    boxes: [
      ...legs([-1.1, 1.1], [-1.5, 1.4], 0.72, 1.35, 0.72, "#f29fb2", "#6e4c44", 0.42),
      [3.5, 2.9, 5.0, 0, 1.35, 0, "#f6adc0"], [3.0, 2.6, 2.2, 0, 1.85, 2.3, "#f8b8c8"],
      [1.75, 1.25, 1.0, 0, 2.15, 3.4, "#eb7f99"],
      ...pairX((sx) => [
        [0.32, 0.42, 0.25, sx * 0.42, 2.6, 3.85, "#9c3e55"],
        [0.7, 1.0, 0.55, sx * 1.1, 4.1, 2.1, "#eb7f99"],
      ]),
      [0.45, 0.95, 0.45, 0, 3.1, -2.7, "#eb7f99"], [0.65, 0.45, 0.45, 0.35, 3.85, -2.9, "#eb7f99"],
      ...eyes(0.88, 3.3, 3.4, "#231f20", 0.4, 0.48, false, true),
    ],
  },
  {
    id: "pig-b", kind: "pig", variant: "B", name: "Muddy Pig", rarity: "special", sound: "pig", porterScale: 0.96,
    blurb: "Rolled in a happy puddle on its way to the gate!",
    boxes: [
      ...legs([-1.15, 1.15], [-1.5, 1.4], 0.75, 1.35, 0.75, "#f5adc0", "#4f3a36", 0.42),
      [3.7, 3.0, 5.2, 0, 1.35, 0, "#f7b5c5"], [3.8, 1.4, 2.0, 0, 2.4, -0.6, "#8c5c42"],
      [3.1, 2.7, 2.2, 0, 1.9, 2.3, "#f7b5c5"], [1.8, 1.3, 1.1, 0, 2.2, 3.4, "#ea809c"],
      ...pairX((sx) => [
        [0.34, 0.42, 0.25, sx * 0.42, 2.65, 3.9, "#943b52"],
        [0.75, 0.7, 0.9, sx * 1.15, 3.9, 2.7, "#ea809c"],
      ]),
      [0.45, 1.1, 0.5, 0, 3.2, -2.75, "#ea809c"],
      ...eyes(0.88, 3.35, 3.4, "#231f20", 0.4, 0.46, false, true),
    ],
  },
  {
    id: "pig-c", kind: "pig", variant: "C", name: "Belted Pig", rarity: "rare", sound: "pig", porterScale: 0.96,
    blurb: "A rosy farm pig wearing a crisp white Hampshire belt.",
    boxes: [
      ...legs([-1.1, 1.1], [-1.5, 1.45], 0.72, 1.45, 0.72, "#73483e", "#33221d", 0.45),
      [3.5, 2.9, 5.0, 0, 1.45, 0, "#e88a9d"], [3.6, 2.95, 1.9, 0, 1.45, 0.3, "#faf2ee"],
      [2.9, 2.5, 2.2, 0, 2.1, 2.3, "#e88a9d"], [1.65, 1.2, 1.0, 0, 2.4, 3.4, "#d1627b"],
      ...pairX((sx) => [[0.7, 1.1, 0.5, sx * 1.0, 4.35, 2.1, "#73483e"]]),
      [0.45, 0.9, 0.45, 0, 3.2, -2.65, "#73483e"],
      ...eyes(0.85, 3.5, 3.4, "#231f20", 0.38, 0.45, false, true),
    ],
  },

  // ── Dogs (A, B, C) ──
  pet({
    id: "dog-a", kind: "dog", variant: "A", name: "Parish Pup", rarity: "common", sound: "dog", porterScale: 0.96,
    blurb: "The friendly monastery pup with floppy ears and a wagging tail!",
  }),
  pet({
    id: "dog-b", kind: "dog", variant: "B", name: "Shepherd Dog", rarity: "rare", sound: "dog", porterScale: 1.0,
    blurb: "A loyal golden-and-sable watch dog in a bright red collar.",
  }),
  pet({
    id: "dog-c", kind: "dog", variant: "C", name: "Abbey Hound", rarity: "special", sound: "dog", porterScale: 0.96,
    blurb: "A tricolored beagle hound with a white-tipped tail.",
  }),

  // ── Cats (A, B, and the rest) ──
  pet({
    id: "cat-a", kind: "cat", variant: "A", name: "Ginger Tabby", rarity: "common", sound: "cat", porterScale: 0.85,
    blurb: "A sunny orange kitty with white mittens and golden eyes.",
  }),
  pet({
    id: "cat-b", kind: "cat", variant: "B", name: "Tuxedo Cat", rarity: "rare", sound: "cat", porterScale: 0.85,
    blurb: "Dressed in a neat black-and-white coat with bright emerald eyes.",
  }),
  ...moreCats(),

  // ── Chickens (A, B, C) ──
  {
    id: "chicken-a", kind: "chicken", variant: "A", name: "White Hen", rarity: "common", sound: "bird", porterScale: 0.85,
    blurb: "A plump white hen with folded wings and a bright red comb.",
    boxes: [
      ...pairX((sx) => [
        [0.38, 1.35, 0.38, sx * 0.65, 0.25, 0.1, "#e39d28"],
        [0.95, 0.28, 1.15, sx * 0.65, 0, 0.35, "#e39d28"],
        [0.45, 1.5, 2.2, sx * 1.45, 1.95, -0.1, "#ede3cf"],
      ]),
      [2.6, 2.3, 3.2, 0, 1.55, 0, "#fbf7ee"], [1.75, 1.75, 1.75, 0, 3.25, 1.0, "#fbf7ee"],
      [0.45, 0.75, 1.1, 0, 4.9, 0.95, "#d62d28"], [0.45, 0.4, 0.4, 0, 5.4, 1.15, "#d62d28"],
      [0.65, 0.55, 0.85, 0, 3.65, 2.1, "#f2aa24"], [0.45, 0.65, 0.45, 0, 3.0, 1.9, "#d62d28"],
      [0.95, 1.55, 1.15, 0, 2.8, -1.7, "#e3b56f"],
      ...eyes(0.85, 4.15, 1.4, "#1e1f24", 0.25, 0.38, false, false),
    ],
  },
  {
    id: "chicken-b", kind: "chicken", variant: "B", name: "Red Hen", rarity: "special", sound: "bird", porterScale: 0.85,
    blurb: "A russet farm hen with glossy teal tail feathers.",
    boxes: [
      ...pairX((sx) => [
        [0.38, 1.35, 0.38, sx * 0.65, 0.25, 0.1, "#df9822"],
        [0.9, 0.28, 1.1, sx * 0.65, 0, 0.35, "#df9822"],
        [0.45, 1.55, 2.2, sx * 1.5, 2.0, -0.1, "#a85624"],
      ]),
      [2.7, 2.35, 3.3, 0, 1.55, 0, "#c87138"], [1.8, 1.8, 1.75, 0, 3.25, 1.0, "#d47e42"],
      [0.48, 0.85, 1.25, 0, 4.95, 0.95, "#cf2924"], [0.65, 0.5, 0.85, 0, 3.65, 2.1, "#f5be32"],
      [0.45, 0.65, 0.45, 0, 3.0, 1.9, "#cf2924"], [0.85, 1.9, 1.25, 0, 2.9, -1.8, "#2c4c3b"],
      ...eyes(0.88, 4.2, 1.4, "#1e1f24", 0.25, 0.38, false, false),
    ],
  },
  {
    id: "chicken-c", kind: "chicken", variant: "C", name: "Speckled Rooster", rarity: "rare", sound: "bird", porterScale: 0.88,
    blurb: "Wakes the courtyard early with a proud dark tail plume.",
    boxes: [
      ...pairX((sx) => [
        [0.38, 1.4, 0.38, sx * 0.62, 0.25, 0.1, "#e89c24"],
        [0.95, 0.28, 1.15, sx * 0.62, 0, 0.35, "#e89c24"],
        [0.48, 1.4, 2.1, sx * 1.4, 2.05, -0.1, "#383634"],
      ]),
      [2.5, 2.2, 3.2, 0, 1.6, 0, "#f5f1e8"], [1.75, 1.85, 1.7, 0, 3.45, 1.15, "#f5f1e8"],
      [0.5, 0.95, 1.35, 0, 5.2, 1.05, "#db2929"], [0.7, 0.55, 0.9, 0, 3.9, 2.2, "#f0b428"],
      [0.5, 0.75, 0.5, 0, 3.2, 2.0, "#db2929"], [0.9, 2.0, 1.2, 0, 3.0, -1.75, "#383634"],
      ...eyes(0.86, 4.4, 1.55, "#19191c", 0.26, 0.38, false, false),
    ],
  },

  // ── Ducks (A, B, C) ──
  {
    id: "duck-a", kind: "duck", variant: "A", name: "Pond Duck", rarity: "common", sound: "duck", porterScale: 0.85,
    blurb: "A white-and-emerald pond duck looking for breadcrumbs.",
    boxes: [
      ...pairX((sx) => [
        [0.36, 1.0, 0.36, sx * 0.65, 0.24, 0, "#e67f22"],
        [1.1, 0.25, 1.25, sx * 0.65, 0, 0.35, "#e67f22"],
        [0.4, 1.2, 2.5, sx * 1.38, 1.6, -0.1, "#c8bfa8"],
      ]),
      [2.5, 1.95, 3.8, 0, 1.2, 0, "#f5f1e8"], [1.75, 1.55, 1.4, 0, 2.45, 1.45, "#f5f1e8"],
      [1.9, 1.75, 1.8, 0, 3.45, 1.65, "#237846"], [1.4, 0.45, 1.2, 0, 3.7, 2.85, "#f2b824"],
      [1.3, 0.8, 0.9, 0, 2.4, -2.1, "#f5f1e8"],
      ...eyes(0.92, 4.35, 2.0, "#191a1d", 0.26, 0.38, false, true),
    ],
  },
  {
    id: "duck-b", kind: "duck", variant: "B", name: "Sunny Duckling", rarity: "special", sound: "duck", porterScale: 0.82,
    blurb: "A bright yellow duckling waddling beside the well.",
    boxes: [
      ...pairX((sx) => [
        [0.36, 1.05, 0.36, sx * 0.65, 0.24, 0, "#e87820"],
        [1.1, 0.25, 1.25, sx * 0.65, 0, 0.35, "#e87820"],
        [0.42, 1.25, 2.5, sx * 1.45, 1.65, -0.1, "#f2dc72"],
      ]),
      [2.6, 2.0, 3.9, 0, 1.2, 0, "#fff29c"], [1.9, 1.8, 1.85, 0, 3.2, 1.55, "#fff29c"],
      [1.5, 0.48, 1.2, 0, 3.45, 2.8, "#f07e22"], [1.2, 0.85, 0.9, 0, 2.45, -2.1, "#fff29c"],
      ...eyes(0.92, 4.1, 1.95, "#1b1c20", 0.28, 0.4, false, false),
    ],
  },
  {
    id: "duck-c", kind: "duck", variant: "C", name: "Mallard Drake", rarity: "rare", sound: "duck", porterScale: 0.86,
    blurb: "A colorful mallard drake with blue wing feathers and white collar.",
    boxes: [
      ...pairX((sx) => [
        [0.36, 1.05, 0.36, sx * 0.65, 0.24, 0, "#e87e22"],
        [1.1, 0.25, 1.25, sx * 0.65, 0, 0.35, "#e87e22"],
        [0.42, 1.2, 2.4, sx * 1.45, 1.6, -0.1, "#3d62a8"],
      ]),
      [2.6, 1.95, 3.8, 0, 1.2, 0, "#9c948c"], [2.1, 1.4, 1.6, 0, 1.95, 1.2, "#753f28"],
      [1.78, 0.45, 1.5, 0, 3.1, 1.45, "#f7f4ec"], [1.9, 1.8, 1.8, 0, 3.5, 1.55, "#1f6e3f"],
      [1.4, 0.45, 1.2, 0, 3.75, 2.75, "#f0c22e"], [0.9, 0.8, 0.9, 0, 2.6, -2.1, "#2f2f35"],
      ...eyes(0.92, 4.4, 1.95, "#191a1d", 0.26, 0.38, false, true),
    ],
  },

  // ── Geese (A, B, C, D): the flock that waddles across Procession's road ──
  {
    id: "goose-a", kind: "goose", variant: "A", name: "Grey Goose", rarity: "common", sound: "goose", porterScale: 0.85, parts: GOOSE_PARTS,
    blurb: "A grey-brown greylag goose with an orange bill and orange feet.",
    boxes: gooseBoxes({ body: "#8d8072", belly: "#d6cdbd", wing: "#6d6154", wingEdge: "#b7ab99", neck: "#a89b8b", bill: "#f08a1c", leg: "#ee8a22", rump: "#f1ede4" }),
  },
  {
    id: "goose-b", kind: "goose", variant: "B", name: "White Farm Goose", rarity: "special", sound: "goose", porterScale: 0.85, parts: GOOSE_PARTS,
    blurb: "A snowy farmyard goose with an orange bill and a little knob on top.",
    boxes: gooseBoxes({ body: "#f6f3ec", belly: "#fffdf8", wing: "#e3ded1", wingEdge: "#fbf8f1", neck: "#f6f3ec", bill: "#f39a1f", leg: "#ee8a22", rump: "#fffdf8",
      extra: [[0.7, 0.5, 0.6, 0, 6.2, 3.7, "#e8801a", false, "head"]] }),
  },
  {
    id: "goose-c", kind: "goose", variant: "C", name: "Canada Goose", rarity: "rare", sound: "goose", porterScale: 0.85, parts: GOOSE_PARTS,
    blurb: "A brown Canada goose with a black neck and head and a white chin strap.",
    boxes: gooseBoxes({ body: "#8a6a49", belly: "#eadfca", wing: "#6d5236", wingEdge: "#a5855f", neck: "#1f1f24", bill: "#1b1b1f", leg: "#2b2b30", tail: "#1f1f24", rump: "#f7f4ec",
      extra: pairX((sx) => [[0.3, 0.95, 1.0, sx * 0.72, 5.15, 3.0, "#f7f4ec", false, "head"]]) }),
  },
  {
    id: "goose-d", kind: "goose", variant: "D", name: "Gosling", rarity: "special", sound: "goose", porterScale: 0.6,
    parts: { head: [0, 2.2, 1.2], wingL: [-1.35, 2.8, 0.2], wingR: [1.35, 2.8, 0.2] },
    blurb: "A small fluffy yellow gosling who follows its mum everywhere.",
    boxes: [
      ...pairX((sx) => [[0.45, 0.8, 0.45, sx * 0.7, 0.2, 0, "#f08a1c"], [1.2, 0.22, 1.3, sx * 0.7, 0, 0.3, "#f08a1c"]]),
      [2.7, 2.1, 3.0, 0, 1.0, 0, "#f5d84f"], [2.8, 0.9, 2.4, 0, 1.0, 0.3, "#fbeb90"], [2.3, 1.6, 1.1, 0, 1.5, 1.4, "#f8e06a"],
      ...pairX((sx) => {
        const part = sx < 0 ? "wingL" : "wingR";
        return [[0.45, 1.3, 2.0, sx * 1.4, 1.5, -0.1, "#e2bc36", false, part]];
      }),
      [1.2, 0.8, 1.0, 0, 2.1, -1.8, "#f5d84f"],
      [1.3, 1.1, 1.3, 0, 2.2, 1.6, "#f8e06a", false, "head"], [1.8, 1.6, 1.8, 0, 3.2, 1.9, "#f8e06a", false, "head"],
      [0.9, 0.4, 0.9, 0, 3.4, 3.1, "#f08a1c", false, "head"],
      ...pairX((sx) => [[0.3, 0.45, 0.45, sx * 0.92, 3.95, 2.35, "#16161a", false, "head"]]),
    ],
  },

  // ── Rabbits (A, B, C) ──
  {
    id: "rabbit-a", kind: "rabbit", variant: "A", name: "Cottontail Bunny", rarity: "common", sound: "pop", porterScale: 0.84,
    blurb: "A gentle bunny with pink inner ears and a fluffy white tail.",
    boxes: [
      ...pairX((sx) => [
        [0.65, 0.45, 1.55, sx * 0.85, 0, -0.45, "#c4bbb0"],
        [0.55, 1.1, 0.55, sx * 0.65, 0, 1.1, "#c4bbb0"],
        [0.55, 2.2, 0.5, sx * 0.62, 4.0, 0.85, "#dcd5c8"],
        [0.28, 1.55, 0.18, sx * 0.62, 4.15, 1.05, "#f2b0bf"],
      ]),
      [2.5, 2.25, 3.4, 0, 0.45, -0.1, "#dcd5c8"], [2.2, 1.95, 2.0, 0, 2.15, 1.15, "#dcd5c8"],
      [0.6, 0.42, 0.25, 0, 2.75, 2.18, "#f08ea6"], [0.95, 0.95, 0.95, 0, 0.9, -1.9, "#ffffff"],
      ...eyes(0.72, 3.25, 2.15, "#231e1f", 0.38, 0.44, false, true),
    ],
  },
  {
    id: "rabbit-b", kind: "rabbit", variant: "B", name: "Lop-Eared Bunny", rarity: "special", sound: "pop", porterScale: 0.84,
    blurb: "A cinnamon lop bunny with soft floppy ears.",
    boxes: [
      ...pairX((sx) => [
        [0.7, 0.45, 1.6, sx * 0.88, 0, -0.45, "#a87a52"],
        [0.55, 1.1, 0.55, sx * 0.68, 0, 1.15, "#a87a52"],
        [0.55, 2.1, 0.75, sx * 1.22, 2.05, 0.95, "#a17249"],
      ]),
      [2.6, 2.35, 3.5, 0, 0.45, -0.1, "#be8f64"], [1.9, 1.4, 1.2, 0, 1.1, 1.3, "#f7f0e6"],
      [2.25, 2.0, 2.05, 0, 2.2, 1.2, "#be8f64"], [0.6, 0.42, 0.25, 0, 2.8, 2.25, "#eb889e"],
      [1.0, 1.0, 1.0, 0, 0.95, -1.95, "#fffcf5"],
      ...eyes(0.72, 3.3, 2.22, "#231c18", 0.4, 0.44, false, true),
    ],
  },
  {
    id: "rabbit-c", kind: "rabbit", variant: "C", name: "Dutch Bunny", rarity: "rare", sound: "pop", porterScale: 0.84,
    blurb: "A crisp black-and-white tuxedo bunny who loves hopping by the roses.",
    boxes: [
      ...pairX((sx) => [
        [0.65, 0.45, 1.5, sx * 0.85, 0, -0.5, "#34353c"],
        [0.55, 1.3, 0.55, sx * 0.65, 0, 1.1, "#f7f5f0"],
        [0.52, 2.2, 0.48, sx * 0.6, 4.15, 0.9, "#34353c"],
      ]),
      [2.5, 2.3, 3.4, 0, 0.6, -0.1, "#34353c"], [2.58, 2.35, 1.45, 0, 0.6, 0.9, "#f7f5f0"],
      [2.2, 1.95, 2.0, 0, 2.3, 1.2, "#34353c"], [0.7, 1.4, 0.3, 0, 2.75, 2.2, "#f7f5f0"],
      [0.55, 0.38, 0.25, 0, 2.85, 2.3, "#f08ea6"], [0.95, 0.95, 0.95, 0, 1.05, -1.9, "#ffffff"],
      ...eyes(0.72, 3.35, 2.18, "#1e1f24", 0.38, 0.44, false, true),
    ],
  },

  // ── Horses (B, C) ──
  {
    id: "horse-b", kind: "horse", variant: "B", name: "Dapple Steed", rarity: "rare", sound: "horse", porterScale: 1.08,
    blurb: "A silver dapple horse wearing a neat leather bridle.",
    boxes: [
      ...legs([-1.1, 1.1], [-2.9, 2.6], 0.88, 3.4, 0.88, "#dcd3c2", "#b8aa96", 0.65),
      [3.4, 3.1, 7.6, 0, 3.4, 0, "#eee8dc"], [3.5, 1.2, 1.6, 0, 4.7, -1.2, "#c8bfb0"],
      [2.1, 3.2, 1.9, 0, 5.2, 2.75, "#eee8dc"], [0.65, 3.5, 1.2, 0, 5.5, 1.7, "#b8afa2"],
      [2.15, 2.2, 2.4, 0, 7.4, 3.8, "#eee8dc"], [1.55, 1.5, 1.7, 0, 7.1, 5.45, "#d8cebe"],
      [2.25, 0.45, 2.6, 0, 7.2, 4.4, "#8a4228"],
      ...pairX((sx) => [[0.48, 1.15, 0.55, sx * 0.75, 9.5, 3.5, "#c8bfb0"]]),
      [0.75, 3.1, 0.95, 0, 3.3, -4.1, "#b8afa2"],
      ...eyes(0.9, 8.65, 4.95, "#231e1b", 0.36, 0.46, false, true),
    ],
  },
  {
    id: "horse-c", kind: "horse", variant: "C", name: "Palomino Pony", rarity: "rare", sound: "horse", porterScale: 1.08,
    blurb: "A golden palomino with white socks and a maroon parish saddle.",
    boxes: [
      ...legs([-1.1, 1.1], [-2.9, 2.6], 0.88, 3.4, 0.88, "#d99d4c", "#423020", 0.65),
      ...[-1.1, 1.1].flatMap((x) => [-2.9, 2.6].map((z) => [0.92, 0.75, 0.92, x, 0.65, z, "#faf5ec"])),
      [3.4, 3.1, 7.6, 0, 3.4, 0, "#d99d4c"], [3.5, 1.9, 2.4, 0, 4.7, -0.4, "#7a3b2e"],
      [2.1, 3.2, 1.9, 0, 5.2, 2.75, "#d99d4c"], [0.65, 3.5, 1.2, 0, 5.5, 1.7, "#faf5ec"],
      [2.15, 2.2, 2.4, 0, 7.4, 3.8, "#d99d4c"], [1.55, 1.5, 1.7, 0, 7.1, 5.45, "#e8b976"],
      ...pairX((sx) => [[0.48, 1.15, 0.55, sx * 0.75, 9.5, 3.5, "#b37b30"]]),
      [0.75, 3.2, 0.95, 0, 3.2, -4.1, "#faf5ec"],
      ...eyes(0.9, 8.65, 4.95, "#241b14", 0.36, 0.46, false, true),
    ],
  },
];

export const variantsOf = (kind) => ANIMAL_VARIANTS.filter((a) => a.kind === kind);
export const animalVariantById = (id) => ANIMAL_VARIANTS.find((a) => a.id === id) ?? null;

/** Build a centered Three.js Group for a sculpted animal variant; optional `fit` caps max footprint (Diorama tiles). */
export function buildAnimalGroup(THREE, variant, { box, mat, basicMat = null, fit = null } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Group();
  const list = variant?.boxes ?? [];
  const parts = {}; // pieces that move on their own (a goose's neck and wings), each turning about its own pivot
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;

  // a cat or dog of small blocks: every box of one color is drawn in one go, so it costs less than the big-block one did
  const sets = variant?.sculpt && THREE.InstancedMesh ? new Map() : null;
  if (sets) {
    for (const b of list) { const k = b[6] + (b[7] ? "!" : ""); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(b); }
    const m4 = new THREE.Matrix4();
    for (const bs of sets.values()) { const m = new THREE.InstancedMesh(box, bs[0][7] && basicMat ? basicMat(bs[0][6]) : mat(bs[0][6]), bs.length); bs.forEach(([w, h, d, x, y, z], i) => { m4.makeScale(w, h, d); m4.setPosition(x, y + h / 2, z); m.setMatrixAt(i, m4); }); m.frustumCulled = false; body.add(m); }
  }
  for (const [w, h, d, x, y, z, col, emissive, part] of list) {
    const mesh = sets ? null : new THREE.Mesh(box, emissive && basicMat ? basicMat(col) : mat(col));
    mesh?.scale.set(w, h, d);
    const piv = part ? variant.parts?.[part] : null;
    if (!mesh) { /* drawn above */ } else if (piv) {
      if (!parts[part]) { parts[part] = new THREE.Group(); parts[part].position.set(piv[0], piv[1], piv[2]); body.add(parts[part]); }
      mesh.position.set(x - piv[0], y + h / 2 - piv[1], z - piv[2]);
      parts[part].add(mesh);
    } else {
      mesh.position.set(x, y + h / 2, z);
      body.add(mesh);
    }
    minX = Math.min(minX, x - w / 2); maxX = Math.max(maxX, x + w / 2);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y + h);
    minZ = Math.min(minZ, z - d / 2); maxZ = Math.max(maxZ, z + d / 2);
  }

  const cx = list.length ? (minX + maxX) / 2 : 0;
  const cz = list.length ? (minZ + maxZ) / 2 : 0;
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - Math.min(0, minY));
  const spanZ = Math.max(1, maxZ - minZ);
  const scale = fit ? Math.min(1.28, fit / Math.max(spanX, spanZ)) : 1;

  body.position.set(-cx * scale, 0, -cz * scale);
  body.scale.setScalar(scale);
  g.add(body);
  g.userData.frames = [];
  g.userData.parts = parts;
  g.userData.scale = variant?.porterScale ?? 1;
  g.userData.bounds = { w: spanX * scale, h: spanY * scale, d: spanZ * scale };
  return g;
}
