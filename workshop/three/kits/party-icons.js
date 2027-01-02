// The party at the end of Icons and Sacred Art (icons-3d/party, Jan 2, 2027): an art square in the sun, where a great mosaic is made. The children just watch.
// Loaded last: after the kits of the lessons (icons, icon-places) and party.js, party-celebrate.js (the accordion), party-believe.js (the violin).
//   SETS["art-square"]   a paved square in a hill town; six real pictures of the lessons stand on tall easels (props art-frame on the marks pic-1 … pic-6, `images:` in the lesson); in the
//                        middle, in an arch of stone, a great mosaic: the cross in a starry sky, two deer at the streams, vines and doves (like the old churches of Ravenna and Rome).
//                        Three stars: only its drawing is on the plaster; then the tiles fly up out of two baskets, hundreds and hundreds, and make the picture while the song plays.
//                        One and two stars: it is finished. Marks: MARKS below. Shots: mom, wide, music, table, end (one calm drift, no cuts).
//   No cross on the floor where they dance: the floor has a flower and a ribbon of blue and gold.
//   PROPS["tile-basket"]: has a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore, LC = root.LessonCore;
  const { fineLayer, aside, mix, pick, hash } = LC.voxels || {};   // (a test opens each kit by itself)
  const clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, mod = (a, n) => ((a % n) + n) % n;
  const at = (x, z, face = 0, y = 0) => ({ pos: [x, y, z], face });
  const GOLD = ["#e2b444", "#d8a838", "#ecc258"], STONE = ["#eadcc4", "#e2d2b8", "#f0e4ce", "#dccab0"], OAK = ["#8a5c36", "#7c502e", "#96683e"], GRASS = ["#6fae58", "#64a24e", "#7ab862", "#5c9848"];

  // ───────── the picture of the mosaic, 72 by 44 tiles: the letter says what, `when` in which order it is laid ─────────
  const PW = 72, PH = 44, TILE = 0.09, CX = 35.5, CY = 26;
  const DEER = [   // it looks to the right, toward the water
    "............a..a....", "..........a.aa.a....", "..........aaa.aa....", "............aaa.....", "............dbbb....", "...........dbbkbb...", "..bbbbbbbbbbbb.bbbk.", ".dbbbbbbbbbbbbb.....", "wbbbwbbwbbbbbbb.....", "wbbbbbbbbbbbbb......",
    ".bbwbbbwbbbbb.......", ".bbbbwwwwbbbb.......", ".bbb....dbbb........", ".db.b....d.b........", ".d..b....d..b.......", ".d..b....d..b.......", ".h..h....h..h......."];
  const DOVE = ["......ww......", ".....www......", "s...wwww..ww..", "ss.wwwwwwwwkwo", ".sswwwwwwwww..", "...sswwwwws...", ".....ssss....."];
  const INK = { a: "#6a4a2a", b: "#c07a3c", d: "#8a5226", k: "#2a1c14", w: "#fbf5e6", h: "#3a281c", s: "#c4d4e6", o: "#e07a34" };
  const sprite = (rows, x0, top, flip) => (x, y) => { const r = rows[top - y], u = flip ? x0 + rows[0].length - 1 - x : x - x0, c = r?.[u]; return c && c !== "." ? INK[c] : null; };
  const deerL = sprite(DEER, 7, 23, false), deerR = sprite(DEER, PW - 27, 23, true), doveL = sprite(DOVE, 11, 37, false), doveR = sprite(DOVE, PW - 25, 37, true);
  /** [color, when] of a tile; when: 0 the border, 1 the grass and the water, 2 the deer and doves, 3 the vines, 4 the gold, 5 the sky of stars, 6 the cross */
  const tileAt = (x, y) => {
    const e = Math.min(x, y, PW - 1 - x, PH - 1 - y), run = e === x || e === PW - 1 - x ? y : x;
    if (e < 6) { const u = e === x || e === PW - 1 - x ? Math.abs(y - (PH - 1) / 2) : Math.abs(x - (PW - 1) / 2), w = mod(Math.floor(u), 8), up = [1, 1, 2, 3, 4, 4, 3, 2][w];   // a gold wave on blue, a red stone in each hollow
      return [e === 0 ? pick(["#8a2a24", "#7a2420"], x, y) : e === 5 ? "#f6eeda" : e === up ? "#f4c650" : (w === 0 && e === 3) || (w === 4 && e === 2) ? "#e04a3c" : pick(["#2f5fa8", "#2a5498", "#3664ae"], x, y), 0]; }
    const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy), m = Math.abs(dx);   // both halves are alike
    if (d < 11.2) {
      const arm = (m < 1.1 && dy > -7.6 && dy < 7.6) || (Math.abs(dy - 1.5) < 1.1 && m < 5.6), flare = (m < 2.1 && Math.abs(Math.abs(dy) - 7) < 0.6) || (Math.abs(dy - 1.5) < 2.1 && Math.abs(m - 5.5) < 0.6);
      if (arm || flare) { const gem = (m < 0.8 && mod(Math.round(dy + 8), 4) === 1 && !flare) || (Math.abs(dy - 1.5) < 0.6 && m > 3 && m < 4); return [gem ? pick(["#d83a3a", "#2f9a6a"], Math.round(m), y, 3) : pick(["#ffd860", "#f8cc4c", "#ffe48a"], x, y), 6]; }
      if (d > 10.2) return ["#8a2a24", 5]; if (d > 9.2) return ["#f6eeda", 5];
      return [mod(Math.round(m * 2) * 5 + y * 3, 19) === 0 && d < 8.6 ? "#ffeaa0" : pick(d < 5 ? ["#3a78c8", "#4080cc"] : ["#2a58a4", "#264f98", "#2e5eac"], x, y), 5];
    }
    const beast = deerL(x, y) || deerR(x, y) || doveL(x, y) || doveR(x, y); if (beast) return [beast, 2];
    // four streams run down from the foot of the cross to the grass
    if (y < 15) for (const [a, b] of [[1.5, 6], [3.5, 15]]) { const q = clamp((14 - y) / 8), c = a + (b - a) * q * q; if (Math.abs(m - c) < 1.5) return [pick(["#4a9ad8", "#7abce8", "#3a86c8", "#bfe2f6"], x, y), 1]; }
    if (y < 8 + Math.round(Math.sin(m * 0.5))) return [hash(x, y) < 0.09 ? pick(["#e8484a", "#f8f0e0", "#f4c040"], x, y) : pick(["#4f9a4a", "#5ca856", "#458c42"], x, y), 1];
    // a vine with a flower in its curl, on each side
    for (const [off, vy, R, way] of [[25, 27.4, 3.9, 1], [17, 27.6, 3.9, -1]]) { const u = m - off, v = y - vy, r = Math.hypot(u, v), a = mod((Math.atan2(v, u) * way) / (Math.PI * 2), 1), s = R - a * 1.9;
      if (r < 1.3) return [r < 0.8 ? "#fff0a0" : pick(["#e8484a", "#d83a44"], x, y), 3]; if (r < R + 0.5 && Math.abs(r - s) < 0.72) return [pick(["#3f8a44", "#4c9a50"], x, y), 3]; if (r > R && r < R + 1.5 && mod(Math.round(a * 16), 4) === 1) return ["#8ac85a", 3]; }
    return [pick(Math.floor(d / 2) % 2 ? ["#f2ca5c", "#efc452", "#f5d068"] : ["#ecbe4c", "#e8b844", "#f0c456"], x, y), 4];
  };
  const PICTURE = []; if (pick) for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const [c, when] = tileAt(x, y); PICTURE.push({ x, y, c, when }); }

  // a round basket of woven willow, full of little tiles of every color
  const basketVox = () => { const v = new Vox(); for (let y = 0; y <= 17; y++) { const R = 11 + y * 0.24; for (let x = -16; x <= 16; x++) for (let z = -16; z <= 16; z++) { const d = Math.hypot(x, z); if (d > R + 0.3 || (y > 0 && y < 15 && d < R - 1.7)) continue; const a = Math.round(Math.atan2(z, x) * 11);
      if (d < R - 1.7 && y > 14) { if (y - 15 <= 2 * (1 - d / R) + hash(x, z) * 1.3) v.set(x, y, z, pick(["#f0c450", "#3a78c8", "#d8443a", "#4f9a4a", "#f6eeda", "#e8a030", "#7abce8"], x >> 1, z >> 1, y)); } else if (y < 16) v.set(x, y, z, y === 15 ? "#a87a44" : mod(a + (y >> 1) * 2, 4) < 2 ? "#c89a5c" : "#b0824a"); } }
    for (const s of [-1, 1]) for (let q = -4; q <= 4; q++) v.set(q, 17 + Math.round(Math.sqrt(Math.max(0, 16 - q * q)) * 0.7), s * 15, "#a87a44"); return v; };
  const model = (THREE, vox, size, o = {}) => { const L = fineLayer(size); for (const [a, b, c, h] of vox.m.values()) L.set(a, b, c, h); return L.mesh(THREE, o); };
  PROPS["tile-basket"] = Object.assign((THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(model(THREE, basketVox(), spec?.size ?? 0.022)); return { group }; }, { vox: basketVox });

  // ───────── where everybody is ─────────
  const C = [0, 2.7], IN = 1.16, OUT = 2.45, ring = (r, deg, face) => { const a = deg * Math.PI / 180; return at(C[0] + Math.cos(a) * r, C[1] + 0.05 - Math.sin(a) * r, face); }, PIC = 1.92;
  const MARKS = {
    host: at(0, 2.7, 0.03),
    "in-1": ring(IN, -22, -0.35), "in-2": ring(IN, 38, -0.2), "in-3": ring(IN, 142, 0.2), "in-4": ring(IN, 202, 0.35),
    "out-1": ring(OUT, -18, -0.5), "out-2": ring(OUT, 14, -0.4), "out-3": ring(OUT, 44, -0.25), "out-4": ring(OUT, 74, -0.1), "out-5": ring(OUT, 106, 0.1), "out-6": ring(OUT, 136, 0.25), "out-7": ring(OUT, 166, 0.4), "out-8": ring(OUT, 198, 0.5),
    accordion: at(-3.75, 3.7, 0.4), drum: at(-4.8, 2.5, 0.45), violin: at(-5.7, 3.75, 0.65), "sing-1": at(-3.75, 1.25, 0.3), "sing-2": at(-5.8, 1.5, 0.45),
    "guest-1": at(4.25, 1.75, -0.15), "guest-2": at(5.4, 1.75, -0.35), "guest-3": at(6.5, 2.5, -0.6), "guest-4": at(6.8, 4.35, -0.6),
    take: at(3.35, 4.35, 0.6), "gap-f": at(1.6, 5.2), "gap-g": at(2.95, 4.75), hear: at(-2.75, 5.05, 0.5), mosaic: at(0, -11), feast: at(4.75, 3.2), things: at(4.55, 0.62),
    "pic-1": at(-7.55, -0.35, 0.3, PIC), "pic-2": at(-5.85, -0.8, 0.2, PIC), "pic-3": at(-4.15, -1.05, 0.1, PIC), "pic-4": at(4.15, -1.05, -0.1, PIC), "pic-5": at(5.85, -0.8, -0.2, PIC), "pic-6": at(7.55, -0.35, -0.3, PIC),
  };

  SETS["art-square"] = function (THREE, scene, opts = {}) {
    const still = !!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches, stars = opts.stars ?? 3, big = stars > 2 && !still, solids = [], names = [], solid = (n, x, z, w, d, h) => { solids.push([x, z, w, d, h]); names.push(n); };
    const marks = stars > 2 ? MARKS : { ...MARKS, mosaic: { pos: [0, 0, 14] } };
    const D = LC.party.dress(THREE, scene, opts, {}, { marks, still, solids, names, held: { accordion: ["accordion", [0, 0.02, 0.09], 0], violin: ["violin", [-0.03, 0, 0.05], 0] } }), { lib, glowAt, cloth } = D, F = fineLayer(0.02), k = new THREE.Color(), q = new THREE.Color();
    const have = (id, size, x, y, z, ry = 0, o = {}) => { const v = PROPS[id]?.vox?.(); if (!v) return null; const m = model(THREE, v, size, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    // ── a clear morning sky, clouds that drift
    const sky = new THREE.SphereGeometry(60, 40, 40), n = sky.attributes?.position?.count || 0, col = new Float32Array(n * 3), SKY = [[-1, "#fdf0d4"], [0, "#fdf0d4"], [0.08, "#dcecf4"], [0.24, "#a4d2f2"], [0.5, "#6cb0ea"], [1, "#4890da"]];
    for (let i = 0; i < n; i++) { const h = sky.attributes.position.getY(i) / 60; let j = 0; while (j < SKY.length - 2 && h > SKY[j + 1][0]) j++; k.set(SKY[j][1]).lerp(q.set(SKY[j + 1][1]), clamp((h - SKY[j][0]) / (SKY[j + 1][0] - SKY[j][0]))); col.set([k.r, k.g, k.b], i * 3); }
    if (n) sky.setAttribute("color", new THREE.BufferAttribute(col, 3)); const dome = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -5; dome.userData.ignoreBounds = true; scene.add(dome); scene.background = new THREE.Color("#dcecf4"); scene.fog = new THREE.Fog("#d4e6ee", 36, 110);
    const cl = [[-18, 12.5, -42, 1.3], [12, 14, -43, 1.6], [26, 10.5, -41, 1.0], [-32, 15.5, -44, 1.2]].map(([x, y, z, s]) => { const L = fineLayer(0.3); for (const [a, b, r] of [[0, 0, 1.6], [2.2, -0.1, 1.2], [-2.3, -0.15, 1.25], [0.7, 0.35, 1.1], [4.0, -0.2, 0.75], [-4.0, -0.25, 0.8]]) L.ball(a * s, b * s, 0, r * 1.7 * s, r * 0.5 * s, 0.9, (u, v) => (v < 0 ? "#dce8f2" : v < 2 ? "#f4f8fc" : "#ffffff")); const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); m.position.set(x, y, z); m.userData.ignoreBounds = true; scene.add(m); return [m, x]; });
    // ── far hills, each row paler, and the near hill with its town
    { const T = 0.25, G = fineLayer(T); for (const [z, h, s, c] of [[-38, 8.2, 2, ["#a8c4d4", "#9ebccd", "#b2ccda"]], [-29, 5.6, 5, ["#86b09a", "#7ca890", "#90baa4"]]]) for (let i = -150; i < 150; i++) { const x = i * T, t = h * (0.62 + 0.24 * Math.sin(x * 0.17 + s) + 0.12 * Math.sin(x * 0.43 + s * 2)) + hash(i >> 1, s) * 0.3; for (let r = 0; r < 8; r++) for (let e = 0; e < 5; e++) G.set(i, Math.round((t - r * 0.5) / T) - e, Math.round(z / T) + r, pick(c, i >> 2, r >> 1, e >> 1)); } scene.add(aside(G.mesh(THREE, { cast: false }), 1)); }
    const rise = (x, z) => smooth((-z - 7.2) / 5.2) * (1.5 + 0.35 * Math.sin(x * 0.42 + 1) + 0.03 * Math.abs(x)) + smooth((Math.abs(x) - 9.8) / 7) * smooth((4 - z) / 8) * 0.5;
    const paved = (x, z) => Math.hypot(x / 9.6, (z - 0.6) / 7.4) < 1;
    { const T = 0.16, G = fineLayer(T); for (let i = -120; i < 120; i++) for (let r = -124; r < 62; r++) { const x = (i + 0.5) * T, z = (r + 0.5) * T, h = Math.round(rise(x, z) / T), stone = paved(x, z), row = Math.floor(r / 4), joint = mod(r, 4) === 0 || mod(i + (row & 1) * 3, 6) === 0; for (let e = 0; e < (h > 0 ? 3 : 1); e++) G.set(i, h - 1 - e, r, e ? "#6a5a44" : stone ? (joint ? "#c8b698" : pick(["#dccbae", "#e4d5ba", "#d4c2a4", "#dfcdb4"], Math.floor((i + (row & 1) * 3) / 6), row)) : pick(GRASS, (i + r) >> 2, (i - r) >> 3)); } scene.add(G.mesh(THREE, { cast: false })); }
    [["town-house-tall", -14.2, -12.6, 0.07, 0.5], ["town-house-cottage", -11.2, -11.2, 0.066, 0.4], ["lesson-domed-church", -7.6, -12.4, 0.068, 0.24], ["town-house-corner", 5.2, -12.8, 0.066, -0.1], ["lesson-rome-basilica", 8.9, -12.2, 0.066, -0.3], ["town-house-twin-chimney", 12.4, -11.4, 0.068, -0.42], ["town-house-cottage", 15.6, -13.0, 0.066, -0.5]].forEach(([slug, x, z, s, ry]) => lib(slug, s, x, rise(x, z) - 0.1, z, ry)?.traverse?.((o) => { if (o.isMesh) { o.castShadow = false; o.userData.ignoreBounds = true; } }));
    for (const [x, z, s] of [[-9.6, -10.0, 0.05], [-5.0, -11.4, 0.052], [-12.9, -9.6, 0.05], [6.9, -10.2, 0.05], [10.9, -9.8, 0.05], [14.2, -10.2, 0.05], [-10.9, -4.4, 0.056], [11.1, -4.8, 0.058]]) have("holm-oak", s, x, rise(x, z) - 0.1, z, x, { cast: false });
    for (let i = 0; i < 560; i++) { const x = (hash(i, 11) - 0.5) * 32, z = -8 + hash(i, 12) * 16; if (paved(x * 0.985, z)) continue; const h = 0.05 + hash(i, 13) * 0.1, g0 = F.r(Math.round(rise(x, z) / 0.16) * 0.16), b = F.r(x), c = F.r(z); for (let y = 0; y < F.r(h); y++) F.set(b, g0 + y, c, pick(["#4a8a40", "#579a4a"], i, y)); if (i % 2 === 0) { const w = ["#e8484a", "#fff8ec", "#ffd060", "#5a8ae0"][(i >> 1) % 4]; for (const [a, d] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) F.set(b + a, g0 + F.r(h), c + d, a || d ? w : "#ffe070"); } }
    // ── the floor where they dance, laid in small stones: a flower of eight petals, a plait of blue and gold round it
    { const M = fineLayer(0.04), R = 80; for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, z); if (d > R) continue; const a = mod(Math.atan2(z, x) / (Math.PI * 2), 1), j = pick([0, 0.05, -0.05, 0.02], x >> 1, z >> 1), lay = (c) => mix(c, j); let c;
        if (d > 77) c = "#a8402c"; else if (d > 74) c = "#f6eeda"; else if (d > 58) { const w = Math.sin(a * Math.PI * 2 * 12) * 4.6, y = d - 66; c = Math.abs(y - w) < 1.9 ? "#f0c04a" : Math.abs(y + w) < 1.9 ? "#f6eeda" : Math.abs(y) < 1.7 && Math.abs(w) > 4 ? "#d8443a" : "#2f5fa8"; } else if (d > 55) c = "#f6eeda"; else if (d > 52) c = "#a8402c";
        else { const u = Math.abs(mod(a * 8, 1) - 0.5) * 2, v = Math.abs(mod(a * 8 + 0.5, 1) - 0.5) * 2, P = 48 * (1 - u ** 2.4), Q = 46 * (1 - v ** 2.4); c = d < 7 ? "#ffe070" : d < 9 ? "#a8402c" : d < P ? (d > P - 2.4 ? "#f6eeda" : d < P * 0.55 ? "#f08a4a" : "#d8543a") : d < Q ? (d > Q - 2.4 ? "#f6eeda" : "#4a8ac8") : pick(["#f0dcae", "#ead2a0"], x >> 1, z >> 1); } M.set(x, 0, z, lay(c)); }
      const m = M.mesh(THREE, { cast: false }); m.scale.y = 0.2; m.position.set(C[0], 0.002, C[1] + 0.05); scene.add(m); }
    // ── the great mosaic: two steps, a wall of cut stone with a round top, two columns, a shelf with lamps
    const GZ = -5.9, W0 = PW * TILE / 2, Y0 = 0.62, H0 = PH * TILE, face = GZ + 0.24;
    { const B = fineLayer(0.04), r = B.r, WW = W0 + 0.52, top = Y0 + H0 + 0.3;
      const block = (x, y) => { const row = Math.floor(y / 9), j = mod(y, 9) === 0 || mod(x + (row & 1) * 11, 22) === 0; return j ? "#cbb798" : pick(STONE, Math.floor((x + (row & 1) * 11) / 22), row); };
      for (let s = 0; s < 2; s++) B.box(-WW - 0.5 + s * 0.25, s * 0.16, GZ - 0.5, WW + 0.5 - s * 0.25, s * 0.16 + 0.16, GZ + 0.95 - s * 0.3, (x, y, z) => block(x, z + 40));
      for (let x = -r(WW); x < r(WW); x++) { const u = x / r(WW), crown = top + 0.95 * Math.sqrt(Math.max(0, 1 - u * u)); for (let y = r(0.32); y < r(crown); y++) { const e = r(crown) - y; for (let z = r(GZ - 0.25); z < r(GZ + 0.16); z++) { if (z > r(GZ - 0.25) + 1 && z < r(GZ + 0.16) - 2 && e > 2) continue; B.set(x, y, z, e < 3 ? "#f6ead2" : e < 5 ? GOLD[mod(x, 3)] : block(x, y)); } } }
      // a row of small flowers of colored stone in the round top
      for (let i = -4; i <= 4; i++) { const x = r(i * 0.66), y = r(top + 0.28 + 0.34 * Math.sqrt(Math.max(0, 1 - (i / 5) ** 2))); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b); if (d < 4.4) B.set(x + a, y + b, r(GZ + 0.16), d < 1.3 ? "#ffe070" : (a * b === 0 || Math.abs(a) === Math.abs(b)) ? (i & 1 ? "#d8543a" : "#3a78c8") : "#f6eeda"); } }
      for (const s of [-1, 1]) { const cx = s * (W0 + 0.28); for (let y = r(0.32); y < r(Y0 + H0 + 0.12); y++) { const h = y - r(0.32), t = r(Y0 + H0 + 0.12) - y, R = h < 4 || t < 5 ? 5.4 : 3.9; for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) { const d = Math.hypot(a, b); if (d <= R) B.set(r(cx) + a, y, r(GZ + 0.3) + b, h < 4 || t < 5 ? (t === 5 || h === 3 ? "#e8b838" : "#f6ead2") : mod(y * 1 + Math.round(Math.atan2(b, a) * 4) * 2, 14) < 5 ? "#e0a89a" : pick(["#c8745e", "#bc6a56"], y >> 2, a)); } } }
      B.box(-W0 - 0.08, Y0 - 0.1, GZ + 0.1, W0 + 0.08, Y0, GZ + 0.44, (x, y) => (mod(x, 6) < 3 ? "#f6ead2" : "#e8d8ba")); scene.add(aside(B.mesh(THREE), 1)); solid("the great mosaic", 0, GZ + 0.2, 2 * WW + 1, 1.5, 5.6); }
    // the plaster with the drawing: a line wherever one color meets another kind of thing
    { const U = TILE / 3, P = fineLayer(U), kind = (x, y) => { const t = PICTURE[y * PW + x]; return t ? (t.when === 2 ? 20 + (t.c === INK.w || t.c === INK.s ? 1 : 0) : t.when) : 0; }; for (const { x, y } of PICTURE) { const me = kind(x, y); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const line = (a === 2 && x < PW - 1 && kind(x + 1, y) !== me) || (b === 2 && y < PH - 1 && kind(x, y + 1) !== me); P.set((x - PW / 2) * 3 + a, y * 3 + b, 0, line ? "#b4603e" : pick(["#f4e8d2", "#f1e4cb", "#f7ecd9"], x >> 2, y >> 2)); } } const m = P.mesh(THREE, { cast: false }); m.position.set(0, Y0, face - 0.05); scene.add(m); }
    const TT = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: new THREE.Color("#241c10") }), tiles = D.many(new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.93, TILE * 0.93, 0.03), TT), PICTURE.length), LAY = [0, 4, 7, 10.5, 13.5, 20.5, 26], SPAN = [5, 4.5, 5, 4.5, 9, 6, 3.4];
    const home = PICTURE.map(({ x, y, c, when }, i) => { tiles.setColorAt(i, k.set(c)); const s = x < PW / 2 ? -1 : 1; return { x: (x + 0.5 - PW / 2) * TILE, y: Y0 + (y + 0.5) * TILE, z: face + 0.005 + hash(x, y) * 0.008, t: LAY[when] + (when === 0 ? (Math.abs(x - PW / 2) / PW + y / PH * 0.5) * SPAN[0] : hash(x, y, 5) * SPAN[when]), s, a: hash(x, y, 9), is: -1 }; });
    tiles.visible = true; const lay = (i, mode, u = 0) => { const h = home[i]; if (mode === 1) tiles.place(i, h.x, h.y, h.z, 0, 1); else if (mode === 0) tiles.place(i, 0, -5, GZ, 0, 0);
      else { const v = smooth(u), bx = h.s * (W0 + 1.25), by = 0.55, arc = Math.sin(u * Math.PI); tiles.place(i, bx + (h.x - bx) * v + Math.sin(u * 9 + h.a * 6) * 0.16 * arc, by + (h.y - by) * v + arc * (0.7 + h.a * 0.8), h.z + (1 - v) * 1.15 + arc * (0.5 + h.a * 0.7), (1 - u) * (6 + h.a * 8), 0.7 + 0.3 * u + arc * 0.5, (1 - u) * 5 * (h.a - 0.5)); } };
    home.forEach((h, i) => { h.is = big ? 0 : 1; lay(i, h.is); });
    for (const s of [-1, 1]) { have("tile-basket", 0.024, s * (W0 + 1.25), 0, GZ + 1.35, s); solid("a basket of tiles", s * (W0 + 1.25), GZ + 1.35, 0.8, 0.8, 0.45); }
    const halo = glowAt(0, Y0 + (CY + 0.5) * TILE, face + 0.25, 5.2); halo.material = halo.material.clone(); halo.material.uniforms.color.value = new THREE.Color("#ffe49a"); halo.material.uniforms.amt.value = big ? 0 : 0.16;
    const NG = 26, glint = D.many(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.01), new THREE.MeshBasicMaterial({ color: "#fffdf0", fog: false })), NG), gold = home.filter((h, i) => PICTURE[i].when === 4 || PICTURE[i].when === 6), GL = Array.from({ length: NG }, (_, i) => gold[Math.floor(hash(i, 31) * gold.length)]); glint.visible = true;
    // ── six tall easels for the real pictures
    for (let i = 1; i <= 6; i++) { const { pos: [x, , z], face: f } = MARKS[`pic-${i}`], E = fineLayer(0.02), wood = (a, b, c) => pick(OAK, a >> 1, b >> 3, c >> 1), rod = (x0, y0, z0, x1, y1, z1, w = 2) => { const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 0.02); for (let j = 0; j <= m; j++) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) { const u = j / m; E.set(E.r(x0 + (x1 - x0) * u) + a, E.r(y0 + (y1 - y0) * u), E.r(z0 + (z1 - z0) * u) + b, wood); } };
      rod(-0.52, 0, 0.06, -0.12, 2.9, -0.14, 3); rod(0.46, 0, 0.06, 0.08, 2.9, -0.14, 3); rod(0, 0, -0.85, 0, 2.86, -0.18, 3); E.box(-0.6, 1.06, -0.06, 0.6, 1.12, 0.12, wood); E.box(-0.44, 0.62, -0.04, 0.42, 0.68, 0.0, wood); E.ball(0, 2.95, -0.14, 0.06, 0.06, 0.06, (a, b, c) => pick(GOLD, a, b, c)); const m = E.mesh(THREE); m.position.set(x, 0, z - 0.03); m.rotation.y = f; scene.add(m); solid("an easel", x, z - 0.2, 1.3, 0.9, 2.9); }
    const shine = [1, 2, 3, 4, 5, 6].map((i) => { const { pos: [x, y, z], face: f } = MARKS[`pic-${i}`], h = glowAt(x - Math.sin(f) * 0.35, y, z - 0.45, 3.1); h.material = h.material.clone(); h.material.uniforms.color.value = new THREE.Color("#ffe0a0"); return h; });
    // ── two lines of small flags in the colors of the paint jars
    for (const s of [-1, 1]) { const x0 = s < 0 ? -8.9 : 3.0, x1 = s < 0 ? -3.0 : 8.9, LZ = -1.75, sag = (x) => 3.75 - 0.34 * (1 - ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2); for (const x of [x0, x1]) { F.box(x - 0.05, 0, LZ - 0.05, x + 0.05, 3.8, LZ + 0.05, (a, b) => (mod(b + a * 2, 24) < 12 ? "#a8402c" : "#f6eeda")); F.ball(x, 3.9, LZ, 0.1, 0.1, 0.1, (a, b, c) => pick(GOLD, a, b, c)); solid("a flag pole", x, LZ, 0.2, 0.2, 4); }
      for (let x = x0; x <= x1; x += 0.02) { F.set(Math.round(x / 0.02), F.r(sag(x)), F.r(LZ), "#7a6a5a"); const j = Math.floor((x - x0) / 0.36), u = Math.abs(((x - x0) / 0.36 - j) - 0.5) * 2; if (u < 0.84) for (let y = 1; y < 15 * (1 - u / 0.84) + 1; y++) F.set(Math.round(x / 0.02), F.r(sag(x)) - y, F.r(LZ), y < 2 ? "#fffaf0" : ["#d8443a", "#f0b030", "#3a78c8", "#4f9a4a", "#e07a34", "#7a5ab8"][mod(j, 6)]); } }
    // ── the two tables, a rug for the musicians, the drum
    { const Q = fineLayer(0.05), W = 32, H = 24; for (let x = -W; x < W; x++) for (let z = -H; z < H; z++) { const e = Math.min(x + W, W - 1 - x, z + H, H - 1 - z); if (x + W < 1 && (z & 1)) continue; const d = mod(Math.abs(x) + Math.abs(z), 12); Q.set(x, 0, z, e < 2 ? "#f6eeda" : e < 4 ? "#2f5fa8" : d < 2 ? "#f0c04a" : d < 4 ? "#f6eeda" : pick(["#a8402c", "#9c3a28"], x >> 1, z >> 1)); } const m = Q.mesh(THREE, { cast: false }); m.scale.y = 0.3; m.position.set(-4.75, 0.006, 2.9); scene.add(m); }
    if (stars > 1) { const g = PROPS["hand-drum"]?.(THREE).group, m = MARKS.drum; if (g) { g.position.set(m.pos[0] + Math.sin(m.face) * 0.47, 0.02, m.pos[2] + Math.cos(m.face) * 0.47); scene.add(g); } }
    const [fx, , fz] = MARKS.feast.pos, topY = cloth(fx, fz, 2.2, 0.9, 0.44); names.push("the feast table"); const dish = (slug, size, x, z, ry = 0) => lib(slug, size, fx + x, topY, fz + z, ry);
    dish("supper-berry-pie", 0.0165, 0.0, 0.0); dish("supper-braided-bread", 0.0165, 0.6, 0.18, 0.4); dish("lesson-milk-jug", 0.0115, -0.94, -0.18, 0.6); dish("supper-fruit-bowl", 0.0165, 0.86, -0.2); dish("supper-varenyky", 0.0165, -0.56, 0.2, 0.25); dish("supper-strawberry-cake", 0.0165, -0.46, -0.22, -0.2);
    const [hx, , hz] = MARKS.things.pos, ht = cloth(hx, hz, 2.0, 0.6, 0.5); names.push("the table of things from the lessons"); have("mary-statue", 0.0085, hx - 0.72, ht, hz, 0.15); have("color-jars", 0.0125, hx, ht, hz + 0.04); have("john-letter", 0.013, hx + 0.66, ht, hz + 0.02, -0.15);
    scene.add(aside(F.mesh(THREE), 1));
    // ── morning light
    const hemi = new THREE.HemisphereLight("#fff8ec", "#c8b494", 0.78), sun = new THREE.DirectionalLight("#fff0d0", 0.62); sun.position.set(-5.4, 9.6, 8.8); sun.target.position.set(0, 0, 1.2); sun.castShadow = true; if (sun.shadow) { sun.shadow.mapSize?.set(2048, 2048); Object.assign(sun.shadow.camera || {}, { left: -10, right: 10, top: 9.5, bottom: -9.5, near: 0.5, far: 36 }); sun.shadow.bias = -0.0006; } scene.add(hemi, sun, sun.target);
    const dog = LC.beastFree?.(THREE, scene, "dog-c", -7.9, 2.4, 0.7, 0.85, 0, null, [-7.4, 4.6]), walkers = stars > 1 && critters?.(THREE, scene, [{ is: "cat-neat-gray", from: [-7.8, 0, 6.6], to: [7.8, 0, 6.6], first: 12, every: 58, speed: 0.6, across: true }, { is: "goose-b", from: [7.8, 0, 6.7], to: [-7.8, 0, 6.7], first: 41, every: 58, speed: 0.55, across: true }, { is: "bird-b", from: [-15, 6.9, -7.6], to: [15, 7.6, -8.4], first: 5, every: 29, across: true }, { is: "bird-c", from: [15, 6.6, -7.6], to: [-15, 6.9, -8.4], first: 13, every: 41, across: true }]);
    // ── three stars: tile after tile the picture is made; it stays for a while in the next round, then the plaster is clean again for the next one
    const COME = 134, FLY = 2.6, GONE = 98;
    const make = (idle) => { const x = big ? D.since(COME) : -1, done = big ? (x < 0 ? 0 : smooth((x - 31) / 3) * (1 - smooth((x - GONE) / 4))) : 1;
      if (big) home.forEach((h, i) => { const y = x - h.t, off = x - GONE - h.a * 9; if (x < 0 || y < 0 || off > 1.6) { if (h.is !== 0) { h.is = 0; lay(i, 0); tiles.dirty = true; } } else if (off > 0) { h.is = 3; const u = off / 1.6; tiles.place(i, h.x, h.y - u * u * 1.4, h.z + 0.12 + u * 0.3, u * 3, 1 - u, u * 2); tiles.dirty = true; } else if (y >= FLY) { if (h.is !== 1) { h.is = 1; lay(i, 1); tiles.dirty = true; } } else { h.is = 2; lay(i, 2, y / FLY); tiles.dirty = true; } });
      if (tiles.dirty) { tiles.instanceMatrix.needsUpdate = true; tiles.dirty = false; }
      halo.material.uniforms.amt.value = done * (0.2 + Math.sin(idle * 1.6) * 0.04) + (big && x > 30 && x < 37 ? Math.sin((x - 30) / 7 * Math.PI) * 0.34 : 0);
      GL.forEach((h, i) => { const s = still ? 0 : done * Math.max(0, Math.sin(idle * (0.9 + hash(i, 32)) + i * 2.4) - 0.72) * 4.4; glint.place(i, h.x, h.y, h.z + 0.03, 0, s); }); glint.instanceMatrix.needsUpdate = true;
      shine.forEach((h, i) => { const y = x - 4 - i * 4, pop = big && y > 0 && y < 5 ? Math.sin(y / 5 * Math.PI) * 0.3 : 0; h.material.uniforms.amt.value = 0.12 + pop; }); };
    make(0);
    return { far: 110, still, solids, solidNames: names, marks,
      shots: ((S) => (still ? Object.fromEntries(Object.keys(S).map((m) => [m, S.wide])) : S))({ mom: { pos: [0.08, 2.35, 8.55], look: [0.02, 1.1, 2.3] }, wide: { pos: [0.05, 3.1, 15.3], look: [0, 2.35, 1.2] }, music: { pos: [-1.5, 2.8, 11.6], look: [-2.75, 1.55, 2.2] }, table: { pos: [1.9, 2.85, 11.6], look: [2.75, 1.55, 2.0] }, end: { pos: [0.05, 3.7, 12.6], look: [0.02, 2.55, -2.0] } }),
      direct(name, s, tl, t, a) { D.direct(name, s, tl, t, a); if (a.spec.plays === "accordion") { s.pose = "hold-wide"; a.inst?.children?.[0]?.userData.squeeze?.(0.5 - 0.5 * Math.cos((still ? 1 : D.beat()) * Math.PI / 2)); } },
      tick(t, idle) { D.frame(idle); dog?.(idle, 2); if (walkers) walkers(idle); cl.forEach(([m, x], i) => { m.position.x = x + Math.sin(idle * 0.03 + i) * 1.6; }); make(idle); },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
