// The Teachers and Knights party (saints-knights-3d/party, Dec 2026): the second party of the Saints, for the twelve lessons of "Teachers, Monks and Missionaries" and
// "Knights, Friars and Queens". Loaded last: after heaven-home (its gates), teachers-monks, teachers-monks-2, knights-friars, knights-friars-2, party.js and party-live.js.
//   SETS["knights-party"]  before the gates of heaven (heaven-gates, with open grass). Twelve banners hang on the wall, one for every lesson (SIGNS, in the lessons' order).
//                          Jesus and the Virgin Mary stand before the doors. A feast table, Saint Dunstan's harp, a drum, a tambourine.
//                          2 stars: friends, angels, Saint Brigid's cow and a dog. 3 stars: the gates open, a golden crown comes down over each saint, and then all the crowns
//                          fly to Jesus and go round over his head ("Crown him with many crowns", Revelation 4:10 and 19:12); Saint Martin's horse, Saint Sergius's bear and the
//                          farm animals walk by. Marks: MARKS. Shots: host, wide, music, things, table, end.
//   PROPS["knight-banner"]: a banner (spec.sign 0 to 11) with a .vox for the Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore, LC = root.LessonCore, P = LC.party || {};
  const { fineLayer, pick } = LC.fineTools || {};   // (a test opens each kit by itself)
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const at = (x, z, face = 0, y = 0) => ({ pos: [x, y, z], face }), UP = 0.5;
  const C = [0, 3.2], RING = 1.72, GOLD = ["#e2b444", "#d6a636", "#eec25a"];
  const MARKS = {
    host: at(0, 3.15, 0.03), jesus: at(0.72, -1.05, -0.04, UP), mary: at(-0.62, -1.05, 0.04, UP),
    harp: at(-4.7, 1.5, 0.45), drum: at(-3.2, 1.25, 0.3), tambourine: at(-4.75, 3.55, 0.75),
    "table-1": at(4.1, 1.5, -0.2), "table-2": at(5.25, 1.45, -0.35), "table-3": at(3.0, 1.35, 0), "lane-t": at(2.86, 2.6, 0.5), "lane-f": at(2.86, 4.6, 0.1), "by-table": at(6.35, 2.35, -0.55),
    "wall-l1": at(-1.95, -1.1, 0.12, UP), "wall-l2": at(-3.15, -1.1, 0.2, UP), "wall-l3": at(-6.3, 0.5, 0.4), "wall-r1": at(2.05, -1.1, -0.12, UP), "wall-r2": at(3.25, -1.1, -0.2, UP), "wall-r3": at(6.3, 0.35, -0.4),
  };
  for (let i = 0; i < 6; i++) { const a = ([-12, 26, 66, 114, 154, 192][i] * Math.PI) / 180; MARKS[`ring-${i + 1}`] = at(C[0] + Math.cos(a) * RING, C[1] - Math.sin(a) * RING, [-0.35, -0.25, -0.1, 0.1, 0.25, 0.35][i]); }   // open in front

  // ───────── one sign for every lesson, on its own cloth: [cloth, darker cloth, drawing] ─────────
  const bread = (x, y) => ((x + y) % 7 === 0 ? "#b87a34" : "#d89a48");
  const SIGNS = [
    ["#2f7a4a", "#276a3f", ({ B, L, put }) => { const S = (x, y) => ((x + y) % 3 === 0 ? "#c8a04a" : "#eccb74"); B(12, 1, 17, 28, S); B(1, 12, 28, 17, S); for (let x = 5; x < 25; x++) for (let y = 5; y < 25; y++) { const d = Math.abs(x - 14.5) + Math.abs(y - 14.5); if (d < 9) put(x, y, Math.floor(d / 2) % 2 ? "#c8a04a" : "#f4dc92"); } for (const [a, b, c, d] of [[12, 3, 17, 4], [12, 25, 17, 26], [3, 12, 4, 17], [25, 12, 26, 17]]) B(a, b, c, d, "#8a3a2a"); }],   // Brigid: her cross of rushes
    ["#3f6a9a", "#355c88", ({ B, L }) => { B(2, 6, 27, 23, "#7a3f22"); B(4, 8, 13, 24, "#fdf6e2"); B(16, 8, 25, 24, "#fdf6e2"); B(14, 7, 15, 24, "#e0cfa4"); for (let y = 11; y < 23; y += 3) { B(6, y, 11, y, "#8a6a4a"); B(18, y, 23, y, y === 20 ? "#c8303a" : "#8a6a4a"); } }],   // Macrina: the book she taught her brothers from
    ["#f0e4c8", "#e4d6b4", ({ B, L }) => { for (let y = 3; y < 26; y++) { const w = 4 + (26 - y) * 0.36; B(Math.round(12 - w), y, 12, y, (x) => (x % 4 === 0 ? "#a02228" : "#c8323a")); B(17, y, Math.round(17 + w), y, (x) => (x % 4 === 0 ? "#a02228" : "#c8323a")); } B(5, 24, 12, 26, "#e2b444"); B(17, 24, 24, 26, "#e2b444"); B(14, 6, 15, 24, "#cfd8e2"); B(14, 3, 15, 5, "#e8eef4"); B(11, 24, 18, 25, "#e2b444"); B(14, 26, 15, 29, "#7a4a24"); }],   // Martin: a cloak cut in two
    ["#8a2c4a", "#7a2540", ({ B, O, L }) => { O(14.5, 17, 13, 10, "#e8b83a"); O(14.5, 17, 11.4, 8.4, "#ffd96a"); L(9, 9, 5, 2, 4, "#e8b83a"); B(13, 11, 16, 24, "#fffdf4"); B(9, 17, 20, 20, "#fffdf4"); }],   // John Chrysostom, the Golden Mouth: golden words
    ["#4a3a7a", "#40316c", ({ B, O }) => { O(14.5, 3.5, 2.6, 2.6, "#a87a24"); for (let y = 5; y < 24; y++) { const w = y < 8 ? 12 : y < 18 ? 9 - (y - 8) * 0.12 : 8 - (y - 17) * 0.9; B(Math.round(14.5 - w), y, Math.round(14.5 + w), y, (x) => (x < 14.5 - w * 0.45 ? "#ffe08a" : x > 14.5 + w * 0.5 ? "#c8922e" : "#ecb83e")); } B(2, 5, 27, 6, "#a87a24"); B(13, 24, 16, 28, "#a87a24"); }],   // Dunstan: his bell
    ["#d8e6f4", "#c8d8ea", ({ B, O }) => { B(6, 1, 23, 13, (x, y) => (y % 3 === 0 ? "#6e4424" : "#94602f")); B(12, 1, 17, 8, "#4a2a16"); for (let k = 0; k < 5; k++) B(5 + k, 14 + k, 24 - k, 14 + k, "#6e4424"); O(14.5, 21, 5, 4, "#e8b83a"); B(13, 24, 16, 25, "#e8b83a"); B(14, 25, 15, 29, "#d09a2a"); B(12, 27, 17, 27, "#d09a2a"); B(8, 9, 9, 11, "#ffe8a0"); B(20, 9, 21, 11, "#ffe8a0"); }],   // Olga: the first church of Kyiv
    ["#8a5a30", "#7c5029", ({ B, O, L }) => { for (let a = 0; a < 16; a++) L(14.5, 18.5, 14.5 + Math.cos(a * Math.PI / 8) * (a % 2 ? 9 : 10.6), 18.5 + Math.sin(a * Math.PI / 8) * (a % 2 ? 9 : 10.6), 2, "#f0c444"); O(14.5, 18.5, 6.4, 6.4, "#e2a82e"); O(14.5, 18.5, 4.8, 4.8, "#fffdf4"); B(13, 4, 16, 9, "#e2a82e"); O(14.5, 6.5, 3, 1.6, "#f0c444"); B(8, 1, 21, 3, "#e2a82e"); }],   // Clare: Jesus in the Eucharist, whom she held up
    ["#c8403a", "#b83732", ({ O, L }) => { O(14.5, 13, 12.6, 9.4, "#a8682c"); O(14.5, 13.6, 11.6, 8.4, bread); L(9, 13, 20, 13, 2, "#f8e4b0"); L(14.5, 8.5, 14.5, 19, 2, "#f8e4b0"); for (const x of [8, 14, 20]) L(x, 24, x + 1, 28, 2, "#fff4e0"); }],   // Theodosius: he baked the bread
    ["#f4e8d4", "#eadbc0", ({ O, L, B }) => { for (const [x, y] of [[8, 19], [21, 19], [14.5, 11]]) L(14.5, 1, x, y, 2, "#3f8a3c"); O(9, 7, 4, 2, "#4a9a48"); O(20, 7, 4, 2, "#4a9a48"); for (const [x, y] of [[8, 21], [21, 21], [14.5, 13]]) { O(x, y, 5.6, 5.2, "#c82a40"); O(x, y, 3.8, 3.5, "#e8506a"); O(x, y, 1.8, 1.7, "#a01e34"); } }],   // Elizabeth of Hungary: her roses
    ["#a8322e", "#982b28", ({ B, O }) => { const S = "#f4e2b8", D = "#d8bc84"; for (let k = 0; k < 11; k++) { const w = 1.6 + k * 0.28; B(Math.round(14.5 - w), 17 + k, Math.round(14.5 + w), 17 + k, S); B(Math.round(14.5 - w), 14 - k, Math.round(14.5 + w), 14 - k, S); B(17 + k, Math.round(16 - w), 17 + k, Math.round(16 + w), S); B(12 - k, Math.round(16 - w), 12 - k, Math.round(16 + w), S); } B(12, 12, 17, 19, S); O(14.5, 15.5, 2.4, 2.4, "#c8403a"); for (const [x, y] of [[9, 21], [20, 21], [9, 10], [20, 10]]) O(x, y, 1.7, 1.7, D); }],   // Nerses: the cross of Armenia
    ["#2f4fa8", "#284596", ({ O, L, B, put }) => { O(14.5, 17, 3.4, 11, "#f0c444"); for (const s of [-1, 1]) for (let i = 0; i <= 40; i++) { const u = i / 40, x = 14.5 + s * (2.4 + 8.6 * Math.sin(u * 2.3)), y = 9 + u * 12 - Math.max(0, u - 0.7) * 22; O(x, y, 1.9, 1.9, "#f0c444"); } B(8, 8, 21, 10, "#d8a42e"); O(14.5, 4.5, 2, 3.8, "#f0c444"); O(9.6, 4.6, 1.8, 2, "#f0c444"); O(19.4, 4.6, 1.8, 2, "#f0c444"); }],   // Joan: the lily of France on her standard
    ["#cfe0d0", "#bdd2be", ({ O, B }) => { for (const x of [6.5, 22.5]) { O(x, 23, 4, 4, "#6a4226"); O(x, 23, 2, 2, "#c8966a"); } O(14.5, 14, 12, 11.4, (x, y) => ((x + y * 2) % 9 === 0 ? "#6a4226" : "#7e5230")); O(14.5, 9, 6, 5, "#d8ac7c"); O(14.5, 11.6, 2.4, 1.6, "#2c1810"); B(14, 7, 15, 10, "#5a3018"); B(11, 6, 18, 6, "#5a3018"); for (const x of [8, 19]) { B(x, 15, x + 2, 18, "#20140c"); B(x, 18, x, 18, "#ffffff"); } }],   // Sergius: his friend the bear
  ];
  const signs = P.drawing ? SIGNS.map(([, , d]) => P.drawing(d)) : [];
  /** A banner 38 wide and 62 high on a wooden rod: a cloth with a gold hem and two tails, the sign in the middle. Its top is y 0. */
  const bannerVox = (i = 0) => { const v = new Vox(), [a, b] = SIGNS[i], s = signs[i];
    for (let x = -19; x < 19; x++) for (let y = -60; y < 0; y++) { const tail = -46 - 13 * Math.abs(Math.abs(x + 0.5) / 9.5 - 1 < 0 ? 1 - Math.abs(Math.abs(x + 0.5) - 9.5) / 9.5 : 1 - Math.abs(Math.abs(x + 0.5) - 9.5) / 9.5); if (y < tail) continue;
      const hem = x < -17 || x > 16 || y > -3 || y < tail + 2, q = s?.(x + 15, y + 40), fold = mod(x + 19, 12) < 2; v.set(x, y, 0, hem ? GOLD[mod(x + y, 3)] : q || (y < -43 && Math.hypot(Math.abs(x + 0.5) - 9.5, y + 48) < 1.8 ? "#eec25a" : fold ? b : a)); if (q) v.set(x, y, 1, q); }
    for (let x = -22; x < 22; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) v.set(x, y, z, Math.abs(x + 0.5) > 20 ? "#e2b444" : pick(["#6a3e20", "#7a4a28"], x >> 1, y)); return v; };
  const BU = 0.0255; PROPS["knight-banner"] = Object.assign((THREE, { spec } = {}) => { const group = new THREE.Group(), m = bannerVox(spec?.sign ?? 0).mesh(THREE, spec?.size ?? BU); m.position.y = 61 * (spec?.size ?? BU); group.add(m); return { group }; }, { vox: () => bannerVox(11) });

  SETS["knights-party"] = function (THREE, scene, opts = {}) {
    const base = SETS["heaven-gates"](THREE, scene, { ...opts, lawn: true }), still = !!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches, stars = opts.stars ?? 3, here = (n) => !opts.cast || !!opts.cast[n];
    const solids = [[-6.9, -2.6, 9.4, 0.9, 2.8], [6.9, -2.6, 9.4, 0.9, 2.8], [0, -2.6, 2.6, 0.4, 2.7], [0, -1.1, 7.8, 1.3, UP]], names = ["the wall of heaven", "the wall of heaven", "the gates", "the step"];
    const held = { "saxon-harp": [() => PROPS["saxon-harp"](THREE, { spec: {} }).group, [0.16, -0.44, 0.17], 0, 0.045] };
    const D = P.dress(THREE, scene, opts, base, { marks: MARKS, still, solids, names, held }), { lib } = D;
    const skin = (vox, U, o) => { const L = fineLayer(U); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); return L.mesh(THREE, o); }, box = new THREE.Box3();

    // ── twelve banners on the wall, six on each side of the gates; they sway a little
    const banners = SIGNS.map((_, i) => { const g = new THREE.Group(), side = i < 6 ? -1 : 1, k = i < 6 ? 5 - i : i - 6, m = skin(bannerVox(i), BU); g.add(m); g.position.set(side * (2.86 + k * 1.18), 2.56, -2.36); g.name = `banner ${i + 1}`; scene.add(g); return g; });
    // ── a red carpet with gold edges from the gates to the dance, thin as cloth
    { const L = fineLayer(0.04); for (let x = -22; x < 22; x++) for (let z = -56; z < 26; z++) { const e = Math.min(x + 22, 21 - x), d = Math.abs(mod(x, 11) - 5) + Math.abs(mod(z, 16) - 8); L.set(x, 0, z, e < 1 ? "#a87a24" : e < 3 ? GOLD[mod(x + z, 3)] : d < 2 ? "#f0c868" : d < 4 ? "#8a1e28" : pick(["#b02c34", "#a82830"], x >> 1, z >> 1)); } const m = L.mesh(THREE, { cast: false }); m.scale.y = 0.3; m.position.y = 0.05; scene.add(m); }
    // ── a broad step of white stone before the gates, with gold edges and roses along its foot; the carpet goes up over it
    { const L = fineLayer(0.05), W = 78, F = fineLayer(0.04); for (let x = -W; x < W; x++) for (let y = 0; y < 10; y++) for (let z = -35; z < -9; z++) { if (y > 4 && z > -11) continue; const e = y === 9 || (y === 4 && z > -12), red = Math.abs(x + 0.5) < 17, j = mod(x + (y > 4 ? 0 : 6), 12) === 0; L.set(x, y, z, red && (e || z === -10 || (z === -12 && y > 4)) ? (Math.abs(x + 0.5) > 15 ? GOLD[mod(x + z, 3)] : pick(["#b02c34", "#a82830"], x >> 1, z >> 1)) : e ? (z > -13 && (y === 9 || z === -10) ? GOLD[mod(x, 3)] : j || mod(z, 9) === 0 ? "#d8cba8" : pick(["#f4ecd8", "#efe5cc", "#f8f2e2"], x >> 2, z >> 2)) : j ? "#d8cba8" : pick(["#f4ecd8", "#eadfc4"], x >> 2, y)); }
      scene.add(L.mesh(THREE)); for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const x = s * (1.05 + i * 0.122), h = 0.12 + (mod(i * 7, 5)) * 0.03; F.box(x, 0, -0.42, x + 0.04, h, -0.38, "#3f8a3c"); F.box(x - 0.04, h, -0.46, x + 0.08, h + 0.08, -0.34, ["#c82a40", "#f4c0cc", "#fff4ec"][mod(i, 3)]); F.box(x, h + 0.04, -0.34, x + 0.04, h + 0.08, -0.3, "#f0c444"); } scene.add(F.mesh(THREE)); }
    // ── the feast table, the drum
    { const TX = 4.6, TZ = 2.55, H = D.cloth(TX, TZ, 2.3, 0.86, 0.58); names.push("the feast table"); const dish = (slug, size, x, z, ry = 0) => lib(slug, size, TX + x, H, TZ + z, ry);
      dish("supper-braided-bread", 0.018, -0.82, 0.12, 0.2); dish("supper-roast-chicken", 0.0165, -0.22, -0.06, 0.2); dish("supper-fruit-bowl", 0.02, 0.32, 0.12); dish("supper-berry-pie", 0.0165, 0.84, -0.16, 0.3); dish("lesson-soul-cakes", 0.012, 0.84, 0.22, -0.2);
      dish("lesson-milk-jug", 0.0115, -0.95, -0.24, 0.5); dish("lesson-flower-vase", 0.0125, 0.3, -0.27); for (const [x, z] of [[-0.5, 0.3], [-0.08, 0.32]]) dish("dish-citrus-spritzer", 0.0095, x, z, x); }
    if (here("nerses")) { const m = MARKS.drum, d = PROPS["hand-drum"](THREE).group; d.position.set(m.pos[0] + Math.sin(m.face) * 0.53, 0, m.pos[2] + Math.cos(m.face) * 0.53); scene.add(d); }

    // ── two stars: Saint Brigid's cow and a dog; small animals go by
    const live = stars > 1 && !still ? [LC.beastFree?.(THREE, scene, "cow-b", -7.4, 1.2, 0.8, 0.85), LC.beastFree?.(THREE, scene, "dog-b", 6.2, 4.4, -0.7, 0.85, 0, null, [5.4, 5.0])].filter(Boolean) : [];
    const ROUND = 103, walkers = stars > 1 && critters?.(THREE, scene, [{ is: "rabbit-a", from: [-7.8, 0, 6.0], to: [7.8, 0, 6.0], first: 9, every: 2 * ROUND, across: true }, { is: "cat-neat-siamese", from: [7.8, 0, 6.0], to: [-7.8, 0, 6.0], first: ROUND + 8, every: 2 * ROUND, speed: 0.75, across: true }, { is: "bird-b", from: [-14, 4.6, -3.4], to: [14, 5.2, -3.8], first: 6, every: ROUND, across: true }]);

    // ── three stars: the gates open, the crowns come down and fly to Jesus, the animals walk by
    const CROWNS = 92, FLY = 124, COME = 104, who = {}; let crowns = null, walk = null; const gates = (k) => base.parts["gates.open"]?.set(k);
    if (stars > 2 && !still) {
      const vox = PROPS["gold-crown"]?.vox?.(); if (vox) crowns = D.many(skin(vox, 0.021, { cast: false, mat: { emissive: new THREE.Color("#5a3c08") } }), 12);
      const big = (kit, U, o, gap, z) => { const v = PROPS[kit]?.vox?.(); return v && { ...P.walker(THREE, P.cellsOf(v), U, o), gap, z }; };
      walk = P.parade(scene, [big("bay-horse", 0.062, { hip: 6 }, 0, 6.1), big("brown-bear", 0.044, { hip: 6 }, 2.0, 6.05), P.small(THREE, "cow-b", 0.8, 3.6, 6.1), P.small(THREE, "goose-b", 1, 4.7, 5.95), P.small(THREE, "goose-b", 1, 5.35, 6.05), P.small(THREE, "goose-b", 1, 6.0, 5.95), P.small(THREE, "sheep-a", 0.8, 7.0, 6.05), P.small(THREE, "goat-c", 1, 8.1, 6.0), P.small(THREE, "dog-b", 1, 9.2, 6.05), P.small(THREE, "duck-c", 1, 10.1, 5.95), P.small(THREE, "duck-b", 1, 10.7, 6.05)].filter(Boolean));
    }
    const height = (a) => { if (a.tall) return a.tall; box.makeEmpty(); a.group.updateMatrixWorld(true); a.group.traverse((o) => { if (o.isMesh && !o.material.transparent && !o.material.isShaderMaterial) box.expandByObject(o); }); return (a.tall = Math.min(1.75, Math.max(0.9, box.max.y - a.group.position.y))); };
    const surprise = (idle) => {
      const x = D.since(CROWNS), open = x < 0 ? 0 : smooth(x / 10) * (1 - smooth((x - 84) / 8)); gates(open);
      if (crowns) { const list = Object.values(who).filter((a) => a.spec.saint), J = who.jesus; crowns.visible = x >= 0 && x < 94; if (crowns.visible) { for (let i = 0; i < 12; i++) { const a = list[i], u = x - i * 0.7; if (!a || u < 0) { crowns.place(i, 0, -9, 0, 0, 0); continue; }
          const down = 1 - (1 - clamp(u / 12)) ** 3, A = [a.group.position.x, a.group.position.y + height(a) + 0.12 + (1 - down) * 5 + Math.sin(idle * 1.6 + i) * 0.025, a.group.position.z], q = (i / 12) * Math.PI * 2 + idle * 0.45, r = 1.5, jp = { x: J ? J.group.position.x : 0, z: J ? J.group.position.z : -1 }, Bp = [jp.x + Math.cos(q) * r, 2.68 - Math.sin(q) * 0.36, jp.z + 0.1 + Math.sin(q) * r * 0.45];
          const f = smooth((x - (FLY - CROWNS) - i * 0.5) / 10), up = smooth((x - 86) / 8), arc = Math.sin(f * Math.PI) * 1.1; crowns.place(i, A[0] + (Bp[0] - A[0]) * f, A[1] + (Bp[1] - A[1]) * f + arc + up * 5, A[2] + (Bp[2] - A[2]) * f, idle * 0.6 + i, 1 - up * 0.6); } crowns.instanceMatrix.needsUpdate = true; } }
      walk?.(D.since(COME), idle); };

    const direct = (name, s, tl, t, a) => { D.direct(name, s, tl, t, a); who[name] = a; };
    let rounds = 0, last = 0;
    const host = { pos: [0.1, 2.75, 9.6], look: [0, 1.2, 1.9] }, wide = { pos: [0.1, 3.7, 13.6], look: [0, 1.55, 1.0] };
    const shots = { host, wide, music: { pos: [-1.5, 2.9, 11.4], look: [-3.0, 1.05, 1.9] }, things: { pos: [0.05, 3.0, 9.8], look: [0, 1.6, -0.9] }, table: { pos: [2.1, 2.9, 11.6], look: [3.1, 1.05, 1.9] }, end: stars > 2 ? { pos: [0.05, 3.7, 14.0], look: [0, 1.75, 1.4] } : host };
    return { ...base, parts: {}, still, solids, solidNames: names, marks: { ...base.marks, ...MARKS }, shots: { ...base.shots, ...(still ? Object.fromEntries(Object.keys(shots).map((k) => [k, wide])) : shots) }, direct,
      tick(t, idle, ...r) { base.tick?.(t, idle, ...r); D.frame(idle); const b = D.beat(); if (b < last - 100) rounds++; last = b; if (walkers) walkers((rounds + b / 192) * ROUND); live.forEach((f) => f(idle, 1)); banners.forEach((g, i) => { g.rotation.x = 0.02 + Math.sin(idle * 1.1 + i * 0.7) * 0.02; }); surprise(idle); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
