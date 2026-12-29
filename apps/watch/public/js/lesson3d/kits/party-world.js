// The party of the Saints of the Whole World (saints-world-3d/party, Dec 2026): the third party of the Saints, for the thirteen lessons from 1600 to today.
// Loaded last: after heaven-home (its garden on a hill), whole-world … whole-world-5, party.js, party-live.js and party-modern.js (the thumb piano).
//   SETS["nations-party"]  the garden of heaven under one great tree of life, "and the leaves of the tree are for the healing of the nations" (Revelation 22:2). Thirteen round
//                          golden fruits hang from it, one for every lesson (SIGNS, in the lessons' order). Jesus and the Virgin Mary stand on the step under the tree.
//                          A feast table with food from many lands, a steel drum, a thumb piano, a tambourine.
//                          2 stars: more saints and martyrs, Carlo's dogs, small animals. 3 stars: the fruits light up one after another, a rainbow comes over the tree, white
//                          doves fly round, and animals of the whole world walk by, an elephant first. Marks: MARKS. Shots: host, wide, music, things, table, end.
//   PROPS["steel-drum"], PROPS["fruit-lantern"] (spec.sign 0 to 12): each with a .vox for the Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore, LC = root.LessonCore, P = LC.party || {};
  const { fineLayer, pick } = LC.fineTools || {};   // (a test opens each kit by itself)
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const at = (x, z, face = 0, y = 0) => ({ pos: [x, y, z], face });
  const C = [0, 3.2], RING = 1.72, GOLD = ["#e2b444", "#d6a636", "#eec25a"];
  const MARKS = {
    host: at(0, 3.15, 0.03),
    steel: at(-3.35, 1.3, 0.3), thumb: at(-4.75, 1.75, 0.5), tambourine: at(-4.85, 3.55, 0.75),
    "table-1": at(4.1, 1.5, -0.2), "table-2": at(5.25, 1.45, -0.35), "table-3": at(3.0, 1.35, 0), "lane-t": at(2.86, 2.6, 0.5), "lane-f": at(2.86, 4.6, 0.1),
    "side-l": at(-6.3, 0.7, 0.45), "side-r": at(6.45, 1.0, -0.45),
    "step-l1": at(-1.95, -1.1, 0.12, 0.55), "step-l2": at(-3.15, -1.1, 0.2, 0.55), "step-r1": at(2.05, -1.1, -0.12, 0.55), "step-r2": at(3.25, -1.1, -0.2, 0.55),
    "high-l1": at(-1.3, -2.4, 0.06, 1.2), "high-l2": at(-2.6, -2.4, 0.14, 1.2), "high-l3": at(-3.9, -2.4, 0.22, 1.2), "high-r1": at(1.4, -2.4, -0.06, 1.2), "high-r2": at(2.7, -2.4, -0.14, 1.2), "high-r3": at(4.0, -2.4, -0.22, 1.2),
  };
  for (let i = 0; i < 6; i++) { const a = ([-12, 26, 66, 114, 154, 192][i] * Math.PI) / 180; MARKS[`ring-${i + 1}`] = at(C[0] + Math.cos(a) * RING, C[1] - Math.sin(a) * RING, [-0.35, -0.25, -0.1, 0.1, 0.25, 0.35][i]); }   // open in front

  // ───────── one sign for every lesson: [the fruit's color, its darker color, drawing] ─────────
  const crown = ({ B, O }, x, y, c, d) => { B(x - 5, y, x + 5, y + 2, d); for (let k = -5; k <= 5; k++) B(x + k, y + 3, x + k, y + 3 + (Math.abs(k) % 5 === 0 ? 4 : Math.abs(Math.abs(k) - 2.5) < 1 ? 1 : 2), c); for (const k of [-5, 0, 5]) O(x + k, y + 8, 1.2, 1.2, c); };
  const SIGNS = [
    ["#5a7ab8", "#4c6aa6", (T) => { crown(T, 8, 13, "#ffffff", "#dfe6f0"); crown(T, 21, 8, "#e8404a", "#b82a34"); }],   // Maximilian Kolbe: the white crown and the red
    ["#7a4a9a", "#6a3e88", ({ B, O }) => { B(8, 3, 21, 13, "#fdf6e4"); B(13, 3, 16, 9, "#7a4a24"); for (const x of [8, 21]) { O(x, 16, 2.6, 3, "#e8b83a"); B(x, 19, x, 21, "#e8b83a"); } O(14.5, 18, 4.4, 4, "#e8b83a"); B(14, 21, 15, 27, "#e8b83a"); B(12, 24, 17, 25, "#e8b83a"); B(8, 13, 21, 13, "#d8b888"); }],   // Josaphat: one Church, East and West
    ["#f0a04a", "#e09040", ({ B, O, L }) => { O(21, 21, 4, 4, "#fff0a8"); B(14, 3, 15, 14, "#6a3e20"); L(14.5, 9, 9, 15, 2, "#6a3e20"); L(14.5, 9, 20, 15, 2, "#6a3e20"); O(14.5, 17.5, 11, 3.6, "#3f7a3a"); O(10, 19, 5, 2.4, "#4f9048"); B(5, 2, 24, 3, "#a8642c"); }],   // Josephine Bakhita: an acacia of Sudan
    ["#8ac8e8", "#78b8da", ({ B, O, L, put }) => { O(13, 13, 7, 5.6, "#c8854a"); O(19, 18.5, 4.4, 4.2, "#d8985a"); O(12, 11.4, 5, 3.2, "#f4d8a8"); L(7, 13, 2, 17, 3, "#a86a34"); O(11, 14, 4.4, 2.8, "#a86a34"); B(23, 18, 25, 19, "#f0b030"); B(20, 19, 21, 20, "#20140c"); put(21, 20, "#ffffff"); L(12, 7, 12, 4, 1, "#a05a28"); L(15, 7, 15, 4, 1, "#a05a28"); }],   // Mariam: her little bird
    ["#d8e0ea", "#c6d0de", ({ B, O }) => { B(3, 8, 26, 25, "#4a5262"); B(5, 10, 24, 23, "#2f6ab8"); O(14.5, 16.5, 4.8, 4.8, "#fffdf4"); B(14, 14, 15, 19, "#e2b444"); B(12, 16, 17, 17, "#e2b444"); B(12, 5, 17, 7, "#6a7486"); B(7, 3, 22, 4, "#4a5262"); }],   // Carlo: his web page of the miracles of the Eucharist
    ["#2f5a4a", "#274e40", ({ B, O }) => { O(14.5, 21, 5, 6.6, "#ffb040"); O(14.5, 20, 3.2, 4.6, "#ffe48a"); O(14.5, 9, 9.6, 5, "#c87a3a"); B(5, 11, 24, 12, "#e09a54"); O(14.5, 13, 4, 1.4, "#8a4a20"); B(10, 2, 19, 4, "#a8602c"); }],   // Charbel: the lamp that burned with water
    ["#e8c04a", "#dab03e", ({ B, O, L }) => { O(14.5, 9.6, 8.6, 7, "#a8642c"); O(14.5, 14, 6.2, 2.2, "#6a3a18"); O(14.5, 14, 5.2, 1.5, "#8ad0f4"); B(7, 7, 22, 8, "#f4e0b0"); for (const [x, y] of [[9, 21], [14, 25], [20, 21]]) { O(x, y, 2, 2.2, "#4aa8e8"); B(x, y + 2, x, y + 3, "#4aa8e8"); } }],   // Charles Lwanga: the gourd he baptized with
    ["#c83a5a", "#b8324f", ({ B, O }) => { B(13, 5, 16, 21, "#e2b444"); O(14.5, 4, 7, 2.4, "#d09a2a"); O(14.5, 13, 4, 1.6, "#d09a2a"); O(14.5, 20, 9, 2.2, "#f0c858"); for (const x of [6, 14.5, 23]) { O(x, 24.4, 1.5, 2.8, "#ffb040"); O(x, 24, 0.8, 1.6, "#fff2b0"); } }],   // Alphonsa: a lamp of Kerala
    ["#7ab86a", "#6caa5c", ({ B, O }) => { O(14.5, 4, 2.4, 2.4, "#8a6a2a"); for (let y = 6; y < 22; y++) { const w = y < 8 ? 11 : y < 17 ? 8.4 - (y - 8) * 0.12 : 7 - (y - 17) * 1.0; B(Math.round(14.5 - w), y, Math.round(14.5 + w), y, (x) => (x < 14.5 - w * 0.4 ? "#ffe9a8" : x > 14.5 + w * 0.5 ? "#c8922e" : "#ecbc48")); } B(3, 6, 26, 7, "#a87a24"); B(13, 22, 16, 27, "#8a5a30"); }],   // Elizabeth Ann Seton: her school bell
    ["#f2dcc0", "#e6ceb0", ({ B, O, L }) => { const S = (x, y) => (mod(y, 5) < 2 ? "#3f7ab8" : "#f8f4ea"); B(10, 9, 17, 26, S); O(17, 8, 8, 4.6, S); O(12, 8, 3, 4, "#c8403a"); O(23.5, 7.5, 2.4, 3.4, "#c8403a"); B(9, 25, 18, 27, "#c8403a"); L(4, 26, 12, 14, 1, "#a8a8b4"); L(23, 26, 14, 14, 1, "#a8a8b4"); }],   // Rafqa: the socks she knitted
    ["#a8d8d0", "#96c8c0", ({ O, L }) => { const H = (cx, cy, r, c) => { O(cx - r * 0.5, cy + r * 0.32, r * 0.58, r * 0.56, c); O(cx + r * 0.5, cy + r * 0.32, r * 0.58, r * 0.56, c); for (let k = 0; k <= r * 1.25; k++) L(cx - r * 0.98 * (1 - k / (r * 1.25)), cy + r * 0.2 - k, cx + r * 0.98 * (1 - k / (r * 1.25)), cy + r * 0.2 - k, 1.6, c); }; H(14.5, 15.5, 11, "#e03a52"); H(14.5, 15, 5, "#ffc0cc"); }],   // Gianna Molla: a mother's heart and her baby's
    ["#b8322e", "#a82a28", ({ B, O }) => { O(14.5, 22, 3.4, 3.4, "#fffdf4"); B(14, 20, 15, 24, "#e2b444"); B(13, 22, 16, 22, "#e2b444"); O(14.5, 14.5, 7, 5.4, "#ecbc48"); B(7, 16, 22, 19, "#b8322e"); B(8, 15, 21, 16, "#f8d878"); B(13, 5, 16, 10, "#d09a2a"); O(14.5, 7.6, 3, 1.4, "#f0c858"); B(9, 3, 20, 4, "#d09a2a"); }],   // Ignatius Maloyan: the bread and the cup he gave
    ["#3f8ac8", "#357cb8", (T) => { crown(T, 14.5, 14, "#ffd75e", "#d8a42e"); T.B(13, 14, 16, 16, "#c83a40"); for (let x = 1; x < 29; x++) { T.B(x, 3, x, Math.round(7 + Math.sin(x * 0.75) * 1.4), "#a8dcf6"); T.B(x, 2, x, Math.round(4 + Math.sin(x * 0.75 + 2) * 1.2), "#d8f0fc"); } }],   // the martyrs of Libya: a crown by the sea
  ];
  const signs = P.drawing ? SIGNS.map(([, , d]) => P.drawing(d)) : [];
  /** A round fruit like a lantern, its sign in a window of gold, two leaves on top. (0, 0) is its middle. */
  const fruitVox = (i = 0) => { const v = new Vox(), [a, b] = SIGNS[i], s = signs[i], R = 21; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y); if (d > R + 0.3) continue; const T = Math.max(1, Math.round(Math.sqrt(Math.max(0, 1 - (d / (R + 1)) ** 2)) * 6)), q = d < 17.4 ? s?.(x + 15, y + 15) : null;
      const c = d > 19.6 ? "#c8902c" : d > 17.4 ? GOLD[mod(x + y, 3)] : d < 16 && q ? q : x + y > 12 ? a : mod(x * 2 + y, 17) === 0 ? b : a; for (let z = -T; z <= T; z++) if (z === T || z === -T || d > R - 2) v.set(x, y, z, z < T && d > 17.4 ? "#c8902c" : c); if (q && d < 16) v.set(x, y, T + 1, q); }
    v.box(-1, 21, -1, 0, 25, 0, "#6a4424"); for (const e of [-1, 1]) for (let k = 0; k < 9; k++) for (let w = -Math.round(2.4 * Math.sin((k + 1) / 10 * Math.PI)); w <= 2.4 * Math.sin((k + 1) / 10 * Math.PI); w++) v.set(e * (k + 1) - (e > 0 ? 0 : 1), 24 + Math.round(k * 0.3), w, k % 3 === 1 && w === 0 ? "#8ac858" : "#4f9a44"); return v; };
  // a steel drum on its stand: a bowl of bright steel with round notes hammered in, tilted to the player
  const steelVox = () => { const v = new Vox(), R = 15; for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d > R + 0.3) continue; const dip = Math.round(4.5 * (1 - (d / R) ** 2)), top = 18 - dip; let c = pick(["#c4ccd8", "#b4bcca", "#d2dae4"], x >> 1, z >> 1);
      for (let k = 0; k < 8; k++) { const q = k / 8 * Math.PI * 2, e = Math.hypot(x - Math.cos(q) * 10.4, z - Math.sin(q) * 10.4); if (e < 3.1) c = e > 2.1 ? "#8a94a6" : "#eaf0f8"; } { const e = d; if (e < 3.3) c = e > 2.2 ? "#8a94a6" : "#eaf0f8"; } if (d > R - 1.2) c = "#eef2f8"; v.set(x, top + (d > R - 1.2 ? 1 : 0), z, c); if (d > R - 1.4) for (let y = 8; y < 19; y++) v.set(x, y, z, y > 16 ? "#eef2f8" : y > 13 ? "#e8484a" : y > 10 ? "#f0c040" : "#2f9a5a"); }
    for (const [x, z] of [[-12, -9], [12, -9], [0, 14]]) { v.box(x - 1, 0, z - 1, x, 9, z, "#5a4a42"); v.box(x - 2, 0, z - 2, x + 1, 1, z + 1, "#3a2e28"); } for (let k = -11; k < 12; k++) v.box(k, 3, -10, k, 4, -9, "#5a4a42"); return v; };
  const prop = (vox, size) => Object.assign((THREE, { spec } = {}) => { const group = new THREE.Group(), m = vox(spec?.sign ?? 0).mesh(THREE, spec?.size ?? size); group.add(m); return { group }; }, { vox: () => vox(0) });
  const FU = 0.0205, SU = 0.0205; PROPS["fruit-lantern"] = prop(fruitVox, FU); PROPS["fruit-lantern"].vox = () => fruitVox(3); PROPS["steel-drum"] = prop(steelVox, SU);

  /** The great tree: a thick trunk with roots and boughs, wide masses of leaves lit from above, blossoms and small fruits of twelve kinds. In blocks of 0.12 m, its foot at y 0. */
  const FRUIT = ["#e8503a", "#f4c93a", "#f08a3c", "#c83a6a", "#a8d048", "#8a4ac0", "#f2b0c0", "#d8602e", "#f8e08a", "#b82a34", "#6a8ae0", "#ffffff"];
  const greatTree = () => { const v = new Vox(), BARK = ["#7a5030", "#6c4629", "#885a38", "#5e3c22"], put = (cx, cy, cz, r) => { for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) if (Math.hypot(x - cx, y - cy, z - cz) <= r) v.set(x, y, z, pick(BARK, x >> 1, y >> 2, z)); };
    for (let y = 0; y < 34; y++) put(Math.sin(y * 0.16) * 0.8, y, 0, 6.6 - Math.min(y, 22) * 0.13 + Math.max(0, 7 - y) * 0.5); for (const s of [-1, 1]) { for (let k = 0; k < 34; k++) put(s * k, 25 + k * 0.36 - k * k * 0.004, Math.sin(k * 0.2) * 1.5, 3.4 - k * 0.055); for (let k = 0; k < 9; k++) put(s * (5 + k), 1.6 - k * 0.2, 2 + k * 0.4, 2.3 - k * 0.15); }
    const balls = [[0, 46, 0, 17], [-17, 43, 2, 14], [17, 43, 2, 14], [-33, 39, 1, 12.5], [33, 39, 1, 12.5], [-46, 34, 2, 9.5], [46, 34, 2, 9.5], [-9, 55, -2, 12], [10, 55, -2, 12], [-25, 50, -2, 11], [25, 50, -2, 11], [-9, 38, 6, 9], [9, 38, 6, 9], [-26, 37, 7, 9], [26, 37, 7, 9]];
    const L = ["#a8d45e", "#7cbc4c", "#5aa344", "#418a3c", "#327236"], inside = (x, y, z, m = 0) => balls.some(([cx, cy, cz, r]) => Math.hypot(x - cx, (y - cy) * 1.35, z - cz) < r - m);
    for (const [cx, cy, cz, r] of balls) for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) { const d = Math.hypot(x - cx, (y - cy) * 1.35, z - cz); if (d > r + hash(x >> 1, y >> 1, z >> 1) * 1.2 - 0.6 || inside(x, y, z, 2.4)) continue; const lit = (y - cy) * 1.35 / r + hash(x >> 1, y >> 1, z >> 1) * 0.7; v.set(x, y, z, L[lit > 0.85 ? 0 : lit > 0.5 ? 1 : lit > 0.05 ? 2 : lit > -0.35 ? 3 : 4]); }
    let n = 0; for (const [cx, cy, cz, r] of balls) for (let i = 0; i < 13; i++) { const a = -0.3 + (i / 13) * 3.7, t = -0.7 + mod(i * 5, 13) / 13 * 1.4, q = Math.sqrt(1 - t * t) * (r - 0.2), x = Math.round(cx + Math.cos(a) * q), y = Math.round(cy + t * r * 0.74), z = Math.round(cz + Math.sin(a) * q); if (inside(x, y, z, 1.6)) continue; const c = FRUIT[n++ % 12]; for (let p = 0; p < 8; p++) v.set(x + (p & 1), y + ((p >> 1) & 1), z + (p >> 2), c); }
    return v; };

  SETS["nations-party"] = function (THREE, scene, opts = {}) {
    const base = SETS["heaven-saints"](THREE, scene, { ...opts, lawn: true, hedge: false }), still = !!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches, stars = opts.stars ?? 3, here = (n) => !opts.cast || !!opts.cast[n];
    const solids = [...(base.solids || []), [0, -1.15, 9.4, 1.2, 0.45], [0, -2.6, 9.8, 1.4, 1.1], [0, -4.4, 2.2, 1.8, 3]], names = [...(base.solidNames || (base.solids || []).map(() => "the garden")), "the first step", "the second step", "the great tree"];
    const D = P.dress(THREE, scene, opts, base, { marks: MARKS, still, solids, names, held: { "thumb-piano": ["thumb-piano", [0, 0.05, 0.11], 0] } }), { lib, glowAt } = D;
    const skin = (vox, U, o) => { const L = fineLayer(U); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); return L.mesh(THREE, o); };

    // ── the great tree behind the steps, and the thirteen fruits that hang from it on golden cords
    { const m = skin(greatTree(), 0.12); m.position.set(0, 0, -4.7); m.name = "the tree of life"; scene.add(m); }
    const cord = new THREE.MeshLambertMaterial({ color: "#d8a83a" }), fruits = SIGNS.map((_, i) => { const k = i - 6, x = k * 0.98, y = 3.02 + (i % 2) * 0.62 - Math.abs(k) * 0.045, z = -2.35 + Math.abs(k) * 0.03, top = 4.7 - Math.abs(k) * 0.12, g = new THREE.Group(), glowMat = new THREE.Color("#000000");
      const m = skin(fruitVox(i), FU, { mat: { emissive: glowMat } }), len = top - y - 24 * FU, line = new THREE.Mesh(new THREE.BoxGeometry(0.018, len, 0.018), cord); m.position.y = y - top; line.position.y = -len / 2; g.add(m, line); g.position.set(x, top, z); g.name = `fruit ${i + 1}`; scene.add(g); const glow = glowAt(x, y, z - 0.12, 1.9); glow.visible = false; return { g, m, glow, i }; });
    // ── a round carpet of flowers where they dance: rings of petals from every land
    { const L = fineLayer(0.05), R = 58; for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d > R) continue; const a = mod(Math.atan2(z, x) / (Math.PI * 2), 1), ring = [[8, "#f4c93a", 6], [18, "#e8574a", 8], [28, "#ffffff", 13], [38, "#f08a3c", 13], [48, "#a86ad8", 26], [59, "#3f8a3c", 26]].find(([r]) => d <= r), t = Math.abs(Math.cos(a * Math.PI * ring[2])); if (hash(x, z, 5) < 0.1 + (d > 50 ? 0.25 : 0)) continue;
        L.set(x, 0, z, d < 8 ? (d < 3 ? "#8a5230" : "#f4c93a") : mod(d, 10) > 8.4 ? "#5aa344" : t > 0.55 ? ring[1] : pick(["#f7a8c0", "#ffd86a", "#fbf6ee"], Math.floor(a * ring[2]), ring[0])); } const m = L.mesh(THREE, { cast: false }); m.scale.y = 0.4; m.position.set(C[0], 0.004, C[1]); scene.add(m); }

    // ── the feast table with food from many lands; the steel drum
    { const TX = 4.6, TZ = 2.55, H = D.cloth(TX, TZ, 2.3, 0.86, 0.58); names.push("the feast table"); const dish = (slug, size, x, z, ry = 0) => lib(slug, size, TX + x, H, TZ + z, ry);
      dish("supper-tacos", 0.0165, -0.84, 0.12, 0.2); dish("supper-varenyky", 0.0165, -0.3, -0.1, 0.1); dish("supper-fruit-bowl", 0.02, 0.26, 0.12); dish("supper-spaghetti", 0.0165, 0.82, 0.12, -0.2); dish("supper-braided-bread", 0.0165, 0.8, -0.24, 0.3);
      dish("lesson-milk-jug", 0.0115, -0.98, -0.26, 0.5); dish("lesson-flower-vase", 0.0125, 0.24, -0.27); for (const [x, z] of [[-0.48, 0.3], [0.0, 0.33], [0.5, 0.32]]) dish("dish-citrus-spritzer", 0.0095, x, z, x); }
    if (here("charles")) { const m = MARKS.steel, d = PROPS["steel-drum"](THREE).group; d.position.set(m.pos[0] + Math.sin(m.face) * 0.6, 0, m.pos[2] + Math.cos(m.face) * 0.6); d.rotation.y = m.face; scene.add(d); }

    // ── two stars: Carlo's dogs; small animals go by
    const live = stars > 1 && !still ? [LC.beastFree?.(THREE, scene, "dog-b", 6.2, 4.5, -0.7, 0.85, 0, null, [5.4, 5.1]), LC.beastFree?.(THREE, scene, "dog-b", -6.6, 4.4, 0.7, 0.75, 0, { "#d89a5a": "#e8e0d2" }, [-5.9, 5.1])].filter(Boolean) : [];
    const ROUND = 103, walkers = stars > 1 && critters?.(THREE, scene, [{ is: "rabbit-a", from: [-7.8, 0, 6.0], to: [7.8, 0, 6.0], first: 9, every: 2 * ROUND, across: true }, { is: "cat-fluffy-ginger", from: [7.8, 0, 6.0], to: [-7.8, 0, 6.0], first: ROUND + 8, every: 2 * ROUND, speed: 0.75, across: true }, { is: "bird-b", from: [-14, 2.6, 0.4], to: [14, 3.0, 0], first: 6, every: ROUND, across: true }]);

    // ── three stars: the fruits light up, the rainbow, the doves, the animals of the whole world
    const LIGHT = 92, BOW = 104, COME = 108; let bow = null, walk = null; const doves = [];
    if (stars > 2 && !still) {
      bow = new THREE.Mesh(new THREE.RingGeometry(8.4, 10.6, 96, 1, 0, Math.PI), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: "varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "varying vec2 p; uniform float k; void main(){ float r = (length(p) - 8.4) / 2.2, a = atan(p.y, p.x) / 3.14159; vec3 c = r < 0.143 ? vec3(0.62,0.36,0.86) : r < 0.286 ? vec3(0.36,0.42,0.92) : r < 0.429 ? vec3(0.3,0.7,0.95) : r < 0.571 ? vec3(0.38,0.82,0.42) : r < 0.714 ? vec3(1.0,0.88,0.3) : r < 0.857 ? vec3(1.0,0.6,0.24) : vec3(0.95,0.32,0.32); float on = smoothstep(a - 0.06, a + 0.02, k * 1.1); gl_FragColor = vec4(c, 0.8 * on * smoothstep(0.0, 0.08, a) * smoothstep(1.0, 0.92, a)); }" }));
      bow.position.set(0, -0.6, -9.5); bow.scale.set(1.12, 0.98, 1); bow.userData.ignoreBounds = true; bow.visible = false; scene.add(bow);
      const el = opts.models?.["learn-elephant"], big = (kit, U, o, gap, z) => { const v = PROPS[kit]?.vox?.(); return v && { ...P.walker(THREE, P.cellsOf(v), U, o), gap, z }; };
      walk = P.parade(scene, [el?.data && { ...P.walker(THREE, P.modelCells(el), 0.058, { hip: 8, trunk: true }), gap: 0, z: 6.1 }, big("llama", 0.026, { hip: 16 }, 2.3, 6.05), P.small(THREE, "cow-b", 0.8, 3.6, 6.1), big("bay-horse", 0.058, { hip: 6 }, 5.1, 6.05), P.small(THREE, "goat-c", 1, 6.5, 6.0), P.small(THREE, "sheep-a", 0.8, 7.6, 6.05), P.small(THREE, "sheep-b", 0.8, 8.7, 5.95), P.small(THREE, "chicken-b", 1, 9.6, 6.05), P.small(THREE, "rabbit-a", 1, 10.3, 5.95), P.small(THREE, "duck-c", 1, 11.0, 6.05), P.small(THREE, "duck-b", 1, 11.6, 5.95)].filter(Boolean));
      for (let i = 0; i < 9; i++) { const a = LC.animal?.(THREE, "bird-c", { size: 1.35 }); if (a) { a.group.traverse((o) => { if (o.isMesh && o.material?.color) { o.material = o.material.clone(); o.material.emissive = new THREE.Color("#8a8a90"); } }); if (a.parts?.legs) a.parts.legs.visible = false; a.group.userData.ignoreBounds = true; a.group.visible = false; scene.add(a.group); doves.push(a); } }
    }
    const surprise = (idle) => {
      const x = D.since(LIGHT); fruits.forEach(({ g, m, glow, i }) => { const u = x < 0 ? 0 : smooth((x - i * 1.6) / 2.2) * (1 - smooth((x - 88) / 6)), pop = x < 0 ? 0 : Math.max(0, 1 - Math.abs(x - i * 1.6 - 1.4) / 1.4); g.rotation.z = Math.sin(idle * 0.9 + i * 0.8) * 0.035; m.material.emissive.setRGB(0.42 * u, 0.36 * u, 0.24 * u); m.scale.setScalar(1 + pop * 0.22); glow.visible = u > 0.02; if (glow.visible) glow.scale.setScalar(u * (1 + pop * 0.4) * (1 + Math.sin(idle * 1.7 + i) * 0.05)); });
      if (bow) { const b = D.since(BOW); bow.visible = b >= 0 && b < 84; bow.material.uniforms.k.value = b < 0 ? 0 : b < 60 ? smooth(b / 18) : 1 - smooth((b - 70) / 12); }
      walk?.(D.since(COME), idle); const y0 = D.since(BOW); doves.forEach((a, i) => { const u = (y0 - 4 - i * 0.55) / 60; a.group.visible = u > 0 && u < 1; if (!a.group.visible) return; const A = -Math.PI * 0.9 + u * Math.PI * 6, out = 5.2 + 11 * (smooth((0.14 - u) / 0.14) + smooth((u - 0.86) / 0.14)), spot = (q) => [Math.cos(q) * out, 4.15 + Math.sin(q * 2 + i) * 0.2 + (i % 3) * 0.2, 1.7 + Math.sin(q) * out * 0.42], [X, Y, Z] = spot(A), [X2, , Z2] = spot(A + 0.05);
        a.group.position.set(X, Y, Z); a.group.rotation.set(0, Math.atan2(X2 - X, Z2 - Z), 0.18); const f = Math.sin(idle * 9 + i * 1.3) * 0.7; for (const k of ["wingL", "wingR", "wing0", "wing1"]) if (a.parts?.[k]) a.parts[k].rotation.z = /L|0/.test(k) ? f : -f; }); };

    let rounds = 0, last = 0;
    const host = { pos: [0.1, 2.75, 9.6], look: [0, 1.3, 1.9] }, wide = { pos: [0.1, 3.3, 14.0], look: [0, 1.95, 1.0] };
    const shots = { host, wide, music: { pos: [-1.5, 2.9, 11.4], look: [-3.0, 1.15, 1.9] }, things: { pos: [0.05, 2.7, 10.4], look: [0, 2.1, -0.9] }, table: { pos: [2.1, 2.9, 11.6], look: [3.1, 1.15, 1.9] }, end: stars > 2 ? { pos: [0.05, 3.2, 14.6], look: [0, 2.1, 1.0] } : host };
    return { ...base, still, solids, solidNames: names, marks: { ...base.marks, ...MARKS }, shots: { ...base.shots, ...(still ? Object.fromEntries(Object.keys(shots).map((k) => [k, wide])) : shots) }, direct: D.direct,
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); D.frame(idle); const b = D.beat(); if (b < last - 100) rounds++; last = b; if (walkers) walkers((rounds + b / 192) * ROUND); live.forEach((f) => f(idle, 1)); surprise(idle); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
