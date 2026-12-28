// Finer versions of older places, in small blocks (the owner's note, Dec 27, 2026: "the background needs detail"). The first ones stay as
// they are for the lessons made with them; marks, shots, parts and held things are the same. Loaded after how-we-live (and the kit of the first one).
//   SETS["last-supper-fine"], ["apostles-room-fine"], ["forty-days-fine"]   the upper room with coursed stone walls, a tiled floor, a woven rug, a shelf of
//                              jars, dried herbs, and Jerusalem's roofs through the windows. Option `night` as in upper-room.
//   SETS["good-friday-fine"]   the hill of the Cross as broken rock, dry grass and thorn, olive trees, the city behind its wall at dusk.
//   SETS["beatitude-land"]     beatitude-hill (how-we-live) with land beyond the field on the right: rolling hills, a village, orchards.
//   SETS["resurrection-icon-fine"]   the icon's split cliffs in small stepped blocks, with pale edges and small plants, before gold leaf.
//   SETS["easter-church-day-fine"], ["easter-church-night-fine"]   the churchyard with leafy trees, a mown lawn, flower beds, a low stone wall and far hills.
(function (root) {
  "use strict";
  const { SETS } = root.LessonCore, K = root.LessonCore.voxels; if (!K) return;
  const { fineLayer, aside, pick, hash, treeVox, cypressVox, oliveVox, jarVox } = K, md = (a, n) => ((a % n) + n) % n, cl = (x) => Math.max(0, Math.min(1, x));
  const put = (THREE, scene, vox, size, x, y, z, ry = 0) => { const m = vox.mesh(THREE, size); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const kids = (scene, before) => scene.children.filter((o) => !before.has(o)), size = (o) => o.geometry?.parameters || {}, hex = (o) => o.material?.color?.getHexString?.();

  // ───────── the upper room ─────────
  const room = (name, o0 = {}) => function (THREE, scene, opts = {}) {
    const before = new Set(scene.children), base = SETS[name](THREE, scene, opts), day = opts.night === false || o0.day, WZ = -2.45, HX = 5.4, H = 2.9;
    for (const o of kids(scene, before)) { if (o.userData.land) { o.visible = false; continue; } if (!o.isMesh) continue; const g = size(o), c = hex(o);
      if ((g.width === 0.9 && g.depth === 0.9) || (g.depth === 0.06 && o.position.z < -2.3) || (g.width === 3.4 && g.depth === 1.6) || ((c === "a8623a" || c === "8a4a2a") && Math.abs(o.position.z + 2.1) < 0.01 && Math.abs(o.position.x) > 4)) o.visible = false; }
    const V = 0.05, W = fineLayer(V), F = fineLayer(V), S = fineLayer(0.03), C = fineLayer(0.2), wins = [-3.3, 0, 3.3], ST = ["#c8b48e", "#bfaa84", "#d0bd98", "#b8a27c", "#c4af88"], MORT = "#a8936e";
    // stones in rows of different lengths, set a little in and out, with arches of cut stone round the windows
    const stone = (u, y, seed) => { const row = Math.floor(y / 5), off = Math.floor(hash(row, seed) * 9), n = 8 + Math.floor(hash(row, seed + 1) * 5), a = Math.floor((u + off) / n), j = md(u + off, n) === 0 || md(y, 5) === 0; return { j, c: j ? MORT : pick(ST, a, row, seed), out: !j && hash(a, row, seed + 2) > 0.62 }; };
    for (let i = -108; i < 108; i++) for (let y = 0; y < 57; y++) {
      const x = (i + 0.5) * V, h = (y + 0.5) * V, wx = wins.reduce((a, b) => (Math.abs(x - b) < Math.abs(x - a) ? b : a)), dx = Math.abs(x - wx), arch = 1.86 + Math.sqrt(Math.max(0, 0.34 * 0.34 - dx * dx)); if (dx < 0.35 && h > 1.2 && h < Math.max(1.9, arch) && h < 2.2) continue;
      const frame = dx < 0.52 && h > 1.12 && h < 2.42 && Math.hypot(dx, Math.max(0, h - 1.86)) < 0.53, q = stone(i, y, 3);
      W.set(i, y, 0, frame ? (md(y, 4) === 0 && dx > 0.34 ? "#b8a27a" : pick(["#dccaa4", "#d4c098"], i >> 2, y >> 2)) : q.c); if (frame || q.out) W.set(i, y, 1, frame ? pick(["#dccaa4", "#d4c098"], i >> 2, y >> 2) : q.c);
    }
    for (const wx of wins) W.box(wx - 0.5, 1.12, 0, wx + 0.5, 1.2, 0.2, "#d8c49c");
    const walls = W.mesh(THREE, { cast: false }); walls.position.z = WZ + 0.006; scene.add(walls);
    for (const s of [-1, 1]) { const L = fineLayer(V); for (let k = -48; k < 76; k++) for (let y = 0; y < 57; y++) { const q = stone(k, y, 20 + s); L.set(0, y, k, q.c); if (q.out) L.set(-s, y, k, q.c); } const m = L.mesh(THREE, { cast: false }); m.position.x = s * (HX - 0.04) - (s > 0 ? V : 0); scene.add(m); }
    // the floor: square tiles worn at the edges, and a rug from the loom
    for (let i = -108; i < 108; i++) for (let k = -50; k < 80; k++) { const a = Math.floor(i / 11), b = Math.floor(k / 11), j = md(i, 11) === 0 || md(k, 11) === 0; F.set(i, -1, k, j ? "#8a7658" : hash(i, k) > 0.94 ? "#a08a68" : pick(["#b49c78", "#ab9370", "#bca582", "#a68e6a"], a, b, 5)); }
    const floor = F.mesh(THREE, { cast: false }); floor.position.y = 0.004; scene.add(floor);
    const R = fineLayer(0.05); for (let i = -34; i < 34; i++) for (let k = 16; k < 48; k++) { const e = Math.min(i + 34, 33 - i, k - 16, 47 - k), u = md(i, 12) - 6, w = md(k - 16, 12) - 6, d = Math.abs(u + 0.5) + Math.abs(w + 0.5); R.set(i, 0, k, e === 0 ? "#e2cda0" : e < 3 ? (md(i + k, 4) < 2 ? "#3f5a72" : "#d8b45a") : d < 3 ? "#e0bc62" : d < 5 ? "#3f5a72" : d < 6 ? "#e2cda0" : "#96423a"); }
    for (let k = 16; k < 48; k += 2) for (const s of [-1, 1]) R.set(s > 0 ? 35 : -36, 0, k, "#e2cda0"); const rug = R.mesh(THREE, { cast: false }); rug.scale.y = 0.4; rug.position.y = 0.004; scene.add(rug);
    // on the back wall: a shelf with jars and bowls, herbs hung up to dry; big jars on the floor
    for (const [x, w] of [[-1.65, 1.2], [1.65, 1.2]]) { S.box(x - w / 2, 1.5, WZ + 0.1, x + w / 2, 1.56, WZ + 0.36, "#7a5230"); for (const s of [-1, 1]) S.box(x + s * w * 0.4 - 0.03, 1.32, WZ + 0.1, x + s * w * 0.4 + 0.03, 1.5, WZ + 0.2, "#64401f");
      [[-0.42, "#a8623a", 0.1], [-0.14, "#c8a878", 0.085], [0.14, "#8a4a2a", 0.095], [0.42, "#b87a4a", 0.08]].forEach(([d, c, r], n) => { S.ball(x + d, 1.56 + r, WZ + 0.23, r, r * 1.1, r * 0.9, (a, b, q) => (md(b, 5) === 0 ? "#e2cda0" : c)); S.box(x + d - r * 0.45, 1.56 + r * 1.9, WZ + 0.18, x + d + r * 0.45, 1.56 + r * 2.4, WZ + 0.27, c); }); }
    for (const x of [-4.55, 4.5]) for (let n = 0; n < 3; n++) { const a = x + (n - 1) * 0.24; S.box(a, 2.0, WZ + 0.13, a + 0.03, 2.35, WZ + 0.16, "#c8b48a"); S.ball(a + 0.015, 1.9, WZ + 0.17, 0.09, 0.17, 0.07, (p, q, r) => pick(n === 1 ? ["#b09ac0", "#9a84ac", "#7a8a58"] : ["#8a9a5c", "#7a8a4e", "#a0ae70"], p, q, r), 0.45); }
    scene.add(aside(S.mesh(THREE, { cast: false, under: true })));
    for (const [x, z, k, r] of [[-4.95, -2.0, 0.045, 0.4], [-4.4, -2.08, 0.034, 1.2], [4.95, -2.0, 0.042, 2.2], [4.42, -2.1, 0.03, 0.2]]) put(THREE, scene, jarVox(), k, x, 0, z, r);
    // Jerusalem's flat roofs outside, with lamps in the windows at night
    const N = day ? ["#e0cca4", "#d4be94", "#e8d6b2"] : ["#3c4270", "#353a64", "#444a7a"];
    for (let n = 0; n < 30; n++) { const x = -13 + n * 0.9, w = 0.8 + hash(n, 1) * 0.8, h = 1.0 + hash(n, 2) * 1.1 + (n % 7 === 3 ? 0.6 : 0), z = -9 - (n % 3) * 1.2; C.box(x, 0, z, x + w, h, z + 0.8, (a, b, c) => pick(N, a >> 1, b >> 1, n)); if (n % 7 === 3) C.ball(x + w / 2, h, z + 0.4, 0.5, 0.45, 0.4, day ? "#cfa86a" : "#4a4f80"); C.box(x + w * 0.4, h - 0.6, z + 0.8, x + w * 0.4 + 0.2, h - 0.2, z + 1.0, day ? "#8a7258" : hash(n, 5) > 0.45 ? "#ffd27a" : "#23284c"); }
    const city = C.mesh(THREE, { cast: false, recv: false, material: undefined, mat: day ? {} : { emissive: new THREE.Color("#20264a") } }); scene.add(city);
    return base;
  };
  if (SETS["last-supper"]) SETS["last-supper-fine"] = room("last-supper"); if (SETS["apostles-room"]) SETS["apostles-room-fine"] = room("apostles-room"); if (SETS["forty-days"]) SETS["forty-days-fine"] = room("forty-days", { day: true });

  // ───────── the hill of the Cross, at dusk ─────────
  if (SETS["good-friday"]) SETS["good-friday-fine"] = function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS["good-friday"](THREE, scene, opts), hx = -2.6, hz = -3.2, ROCK = ["9a8e7a", "8a7e6a", "a69a86", "7e7260"], tone = ["#a0947f", "#8f836e", "#ada18b", "#847864", "#988b76"], GREEN = ["6a5438", "7a9060", "6a8052", "5a8a4a"];
    for (const o of kids(scene, before)) { if (o.userData.land) { o.visible = false; continue; } if (!o.isMesh || o.userData.cloud) continue; const g = size(o), c = hex(o), p = o.position; if (g.width === 40 && g.depth === 30) { p.y -= 0.12; continue; }   // the plain ground lay level with the new one, and the two flickered (his note, Dec 27)
      const stone = ROCK.includes(c) && p.x < 0.9 && p.z < 0.2, tuft = (g.width || 9) <= 0.071 && p.y < 0.2, path = g.width === 1.4 && g.depth === 5, far = p.z <= -11.9 && g.height && g.depth, foot = stone && p.y > 1.8; if ((stone && !foot) || tuft || path || far || GREEN.includes(c)) o.visible = false; }
    const G = fineLayer(0.1), B = fineLayer(0.1), F = fineLayer(0.04), C = fineLayer(0.15), D = fineLayer(0.3);
    const way = (x, z) => Math.abs(x - (0.35 + 0.42 * Math.max(0, 2.6 - z) + Math.sin(z * 1.3) * 0.12)) < 0.55 && z > -1.7;
    for (let i = -190; i < 190; i++) for (let k = -120; k < 72; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, w = way(x, z); G.set(i, -1, k, w ? pick(["#9a8c74", "#918368", "#a3957c"], i >> 1, k >> 1) : hash(i >> 2, k >> 2, 5) > 0.55 ? pick(["#7a7a58", "#70704f", "#828260"], i >> 1, k >> 1) : pick(["#887c62", "#7f7359", "#90846a"], i >> 1, k >> 1)); }
    // the hill, broken rock that climbs to a flat top as wide as the three crosses
    const top = 1.8, high = (x, z) => { const u = Math.max(0, Math.abs(x - hx - 0.3) - 2.05), w = Math.max(0, z > hz - 0.4 ? z - hz - 0.1 : hz - 1.6 - z), d = Math.hypot(u * 1.15, w), n = (hash(Math.floor(x * 2.4), Math.floor(z * 2.6), 7) - 0.5) * 0.5 * cl(d * 3); return d < 0.05 ? top : Math.max(0, Math.round((top * (1 - d / 2.05) + n) / 0.2) * 0.2 + (d < 1.9 && hash(Math.floor(x * 5), Math.floor(z * 5), 9) > 0.7 ? 0.1 : 0)); };
    for (let i = -72; i < 6; i++) for (let k = -72; k < -8; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, h = Math.min(18, Math.round(high(x, z) / 0.1)); for (let y = 0; y < h; y++) if (y >= h - 1 || B.r(high(x, z + 0.1)) <= y || B.r(high(x + 0.1, z)) <= y || B.r(high(x - 0.1, z)) <= y) B.set(i, y, k, hash(i >> 1, y, k >> 1) > 0.965 ? "#7c8458" : md(y + (i >> 4), 5) === 0 ? "#7a6e5b" : pick(tone, i >> 2, y >> 1, k >> 2)); }
    // the rock of the tomb, rough, with bushes in its cracks
    for (let i = 8; i < 52; i++) for (let j = 0; j < 24; j++) { const x = (i + 0.5) * 0.1, y = (j + 0.5) * 0.1; if (Math.abs(x - 3) < 0.78 && y < 1.55) continue; if (hash(i >> 2, j >> 1, 11) >= 0.45) B.set(i, j, -22, hash(i >> 1, j, 12) < 0.05 ? "#7c8458" : pick(tone, i >> 2, j >> 1, 13)); }
    for (const [x, y, z, q] of [[1.3, 2.4, -2.7, 0.3], [4.7, 2.4, -2.8, 0.34], [2.1, 2.85, -2.9, 0.24], [4.1, 2.85, -3.1, 0.26], [-5.3, 0.3, -1.6, 0.25], [0.1, 0.2, -1.9, 0.24], [-4.7, 0.9, -2.1, 0.18]]) B.ball(x, y + q * 0.4, z, q, q * 0.7, q, (a, b, c) => pick(["#76845a", "#68764e", "#849264"], a, b, c), 0.35);
    const feet = [[-3.2, 0.2], [-1.5, 0.2], [-4.5, 0.45], [-0.2, 0.35]];
    for (let i = 0; i < 520; i++) { const x = -7 + hash(i, 1, 9) * 14, z = -1.2 + hash(i, 2, 9) * 5.6; if (way(x, z) || feet.some(([a, b]) => Math.hypot(x - a, z - b) < 0.5) || (x > 0.7 && z < -1.5) || high(x, z) > 0) continue; const h = 0.06 + hash(i, 3, 9) * 0.13, c = ["#8a8a5c", "#7a7a50", "#98966a"][i % 3]; F.box(x, 0, z, x + 0.03, h, z + 0.03, c); F.box(x + 0.05, 0, z + 0.03, x + 0.08, h * 0.7, z + 0.06, c); if (i % 11 === 0) F.box(x - 0.02, h, z - 0.02, x + 0.05, h + 0.05, z + 0.05, ["#d8b8c8", "#e8e0d0", "#d8b860"][i % 3]); if (i % 13 === 0) { const q = 0.07 + hash(i, 4, 9) * 0.1; F.ball(x + 0.2, q * 0.4, z, q * 1.2, q * 0.8, q, (a, b, d) => pick(tone, a >> 1, b >> 1, d >> 1), 0.12); } }
    // Jerusalem behind its wall: flat roofs, small windows, a few lamps, domes, and the Temple standing tallest
    const WL = ["#7c6e66", "#74665f", "#84766c"], HS = [["#7a6c66", "#74665f"], ["#857669", "#7d6e62"], ["#6e625f", "#685c5a"], ["#8c7c6e", "#847465"]];
    for (let i = C.r(-3.4); i < C.r(16); i++) { for (let y = 0; y < C.r(2.1) + (md(i, 6) < 3 ? 2 : 0); y++) for (let q = 0; q < 2; q++) C.set(i, y, C.r(-12) + q, md(y, 3) === 0 && md(i + (y % 2) * 3, 5) === 0 ? "#655953" : pick(WL, i >> 2, y >> 1)); }
    for (const x of [-3.2, 3.4, 11]) for (let i = C.r(x); i < C.r(x + 1.4); i++) for (let y = 0; y < C.r(2.9) + (md(i, 4) < 2 ? 1 : 0); y++) for (let q = 0; q < 5; q++) C.set(i, y, C.r(-12) + q, pick(WL, i >> 1, y >> 1, 2));
    const house = (x, z, w, h, n) => { const c = HS[n % 4]; for (let i = C.r(x); i < C.r(x + w); i++) for (let y = 0; y < C.r(h); y++) for (let q = -2; q < 1; q++) if (q === 0 || y >= C.r(h) - 1) { const u = i - C.r(x), win = q === 0 && md(u, 4) === 2 && md(C.r(h) - y, 6) === 3 && u < C.r(w) - 1; C.set(i, y, C.r(z) + q, win ? (hash(i, y, n) > 0.62 ? "#ffd084" : "#463c44") : y === C.r(h) - 1 ? "#96867a" : c[hash(i >> 1, y >> 1, n) > 0.5 ? 1 : 0]); } if (n % 5 === 2) C.ball(x + w / 2, h, z - 0.1, w * 0.36, w * 0.36, 0.3, "#94826e"); };
    for (let n = 0; n < 32; n++) house(-3.2 + (n % 16) * 1.2 + (n > 15 ? 0.6 : 0), n > 15 ? -15.2 : -13.8, 0.95 + hash(n, 21) * 0.5, 2.9 + hash(n, 22) * 1.3 + (n > 15 ? 1.0 : 0), n);
    for (let i = C.r(7.2); i < C.r(11.2); i++) for (let y = 0; y < C.r(5.7); y++) for (let q = 0; q < 2; q++) { const u = i - C.r(7.2), door = u > 10 && u < 16 && y < C.r(4.6), gold = y > C.r(5.7) - 3; if (q && !(md(u, 5) < 2 && !door) && !gold) continue; C.set(i, y, C.r(-16) + q, door ? "#3a3038" : gold ? (md(u, 3) ? "#c09a50" : "#a8843e") : pick(["#a2948a", "#9a8c82"], u >> 1, y >> 2)); }
    for (let i = -80; i < -8; i++) for (let k = 0; k < 2; k++) { const x = i * 0.3, h = 1.5 + Math.sin(x * 0.5) * 0.5 + Math.sin(x * 1.3 + 1) * 0.3 + k * 0.9; for (let y = 0; y < h / 0.3; y++) D.set(i, y, -46 - k * 5, pick(k ? ["#5a4e68", "#564a64"] : ["#66586e", "#605268"], i >> 1, y)); }
    const rock = B.mesh(THREE); rock.position.set(0.004, 0.004, 0.004);   // a hair off the tomb's own stones, which flickered through
    scene.add(G.mesh(THREE, { cast: false }), rock, aside(F.mesh(THREE)), C.mesh(THREE, { cast: false, recv: false }), D.mesh(THREE, { cast: false, recv: false }));
    [[5.7, -0.6, 5, 0.075], [0.85, -5.6, 9, 0.075], [6.6, -3.6, 13, 0.08], [-7.6, -2.6, 17, 0.08], [-6.8, -6.4, 21, 0.075]].forEach(([x, z, s, k], i) => put(THREE, scene, oliveVox(s), k, x, 0, z, i * 1.7));
    return base;
  };

  // ───────── the hillside by the sea, with land that goes on (his note, Dec 27: "the world kinda just disappears on the right") ─────────
  if (SETS["beatitude-hill"]) SETS["beatitude-land"] = function (THREE, scene, opts) {
    const base = SETS["beatitude-hill"](THREE, scene, opts), V = 0.2, G = fineLayer(V), H = fineLayer(0.1), F = fineLayer(0.06), GR = ["#7cb058", "#74a850", "#84b860", "#6c9e4a"], FAR = ["#86b46c", "#7eac66", "#90bc76"], FIELD = ["#c8b868", "#a8c060", "#8cb458", "#d4c47a"], WALL = ["#ecdcb8", "#e2cfa6", "#f2e6c8"];
    // the field rolls up into hills, higher the farther they are; the shore bends with them
    const shore = (x) => -5.0 - Math.max(0, x - 15) * 0.55 - Math.sin(x * 0.7) * 0.25, up = (x, z) => { const d = Math.max(0, x - 12.6), e = cl((z - shore(x)) / 4); return Math.max(0, Math.min(4.6, d * 0.17) * (0.72 + 0.2 * Math.sin(x * 0.42 + z * 0.3) + 0.16 * Math.sin(z * 0.62 + 1)) * e); };
    for (let i = 64; i < 180; i++) for (let k = -90; k < 92; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V; if (z < shore(x)) continue; const h = Math.round(up(x, z) / V), sand = z < shore(x) + 0.7, a = Math.floor(x / 3.2 + Math.sin(z * 0.4) * 0.3), b = Math.floor(z / 2.6), plot = h > 3 && hash(a, b, 4) > 0.55, row = md(i + k, 3) === 0;
      const c = sand ? "#d8c89a" : plot ? (row ? "#8a9a50" : FIELD[Math.floor(hash(a, b, 6) * 4)]) : pick(x > 24 ? FAR : GR, i >> 1, k >> 1, h); for (let y = Math.max(-1, h - 3); y < Math.max(0, h); y++) G.set(i, y, k, c); if (!h) G.set(i, -1, k, c); }
    // a village on the slope: flat roofs, small windows, doors toward the sea
    [[18.6, -0.6, 1.1, 0.9], [20.0, 0.7, 1.2, 1.1], [19.4, 2.3, 1.0, 0.8], [21.4, -1.0, 1.1, 1.2], [21.8, 1.9, 1.3, 1.0], [23.2, 0.4, 1.2, 1.3], [20.8, 3.7, 1.1, 0.9], [23.4, 3.2, 1.0, 1.1]].forEach(([x, z, w, h], n) => { const y0 = Math.min(up(x, z), up(x - w / 2, z - 0.5), up(x - w / 2, z + 0.5)) - 0.1, X0 = H.r(x - w / 2), X1 = H.r(x + w / 2), Z0 = H.r(z - 0.55), Z1 = H.r(z + 0.55), Y0 = H.r(y0), Y1 = H.r(y0 + h + 0.3);
      for (let i = X0; i < X1; i++) for (let k = Z0; k < Z1; k++) for (let y = Y0; y < Y1 + (i === X0 || k === Z0 || k === Z1 - 1 || i === X1 - 1 ? 1 : 0); y++) { if (i > X0 && i < X1 - 1 && k > Z0 && k < Z1 - 1 && y < Y1 - 1) continue; const f = i === X0, m = k - Z0, t = Y1 - y, door = f && m > 6 && m < 10 && y < Y0 + 8, win = f && (m === 2 || m === 3) && (t === 5 || t === 6); H.set(i, y, k, door ? "#7a4e2c" : win ? "#4a4038" : y >= Y1 ? "#d2bc90" : pick(WALL, i >> 1, y >> 1, (k >> 1) + n)); } });
    for (let n = 0; n < 150; n++) { const x = 12.9 + hash(n, 61) * 9, z = -3.8 + hash(n, 62) * 12, y = Math.round(up(x, z) / V) * V, t = 0.12 + hash(n, 63) * 0.14; if (x > 17.6 && z > -1.8 && z < 4.6) continue; F.box(x, y, z, x + 0.06, y + t, z + 0.06, "#5a8a40"); if (n % 2) F.box(x - 0.06, y + t, z - 0.06, x + 0.12, y + t + 0.06, z + 0.12, ["#e8574a", "#f0d060", "#fbf6ee", "#b07ad0"][Math.floor(hash(n >> 3, 64) * 4)]); }
    scene.add(G.mesh(THREE, { cast: false }), H.mesh(THREE, { cast: false }), aside(F.mesh(THREE)));
    [[13.6, -2.7, 0.08, 21], [14.8, 1.4, 0.085, 22], [16.4, -1.2, 0.08, 23], [16.2, 4.4, 0.085, 24], [18.0, 5.8, 0.09, 25], [22.6, -3.2, 0.09, 26], [25.2, 1.6, 0.1, 27], [25.6, 5.4, 0.1, 28]].forEach(([x, z, k, q], i) => put(THREE, scene, oliveVox(q), k, x, up(x, z) - 0.1, z, i * 1.4));
    [[19.4, -2.2, 0.07, 3], [22.4, 5.4, 0.075, 5], [24.8, -1.4, 0.08, 7]].forEach(([x, z, k, q]) => put(THREE, scene, cypressVox(q), k, x, up(x, z) - 0.1, z));
    const sky = [[24, 9.6, -6, 0.6], [27, 10.4, 5, 0.5], [-9, 6.4, -36, 0.7], [7, 7.4, -37, 0.6]].map(([x, y, z, q]) => { const C = fineLayer(0.2); for (const [a, b, r] of [[0, 0, 1.5], [1.7, 0.35, 1.9], [3.6, 0, 1.4], [-1.6, -0.15, 1.0]]) C.ball(a * q, b * q, 0, r * q, r * q * 0.62, 0.7, (i, j) => (j < 0 ? "#dfe9f2" : "#ffffff"), 0.1); const m = C.mesh(THREE, { cast: false, recv: false, under: true, mat: { fog: false, emissive: new THREE.Color("#6a7078") } }); m.position.set(x, y, z); if (z > -10) m.rotation.y = -Math.PI / 2; scene.add(m); return [m, x, z]; });
    return { ...base, tick(t, idle) { base.tick?.(t, idle); sky.forEach(([m, x, z], i) => { const d = Math.sin(idle * 0.05 + i) * 0.8; if (z > -10) m.position.z = z + d; else m.position.x = x + d; }); } };
  };

  // ───────── the icon of the Resurrection ─────────
  if (SETS["resurrection-icon"]) SETS["resurrection-icon-fine"] = function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS["resurrection-icon"](THREE, scene, opts), RC = ["c08a58", "b27c4c", "cc9864", "a87044"];
    for (const o of kids(scene, before)) { if (!o.isMesh) continue; const g = size(o), p = o.position; if ((g.width === 1 && g.height === 1 && p.z < -5) || (RC.includes(hex(o)) && p.y > 0 && g.height && !(g.width === 3.8))) o.visible = false; }
    const G = fineLayer(0.25), B = fineLayer(0.1), F = fineLayer(0.05), T = ["#c08a58", "#b68050", "#ca9662", "#ac7448"], PALE = ["#ecc890", "#e4bc80", "#f2d4a0"];
    for (let i = -48; i < 48; i++) for (let j = -6; j < 44; j++) { const a = i >> 2, b = j >> 2; G.set(i, j, 0, md(i, 4) === 0 || md(j, 4) === 0 ? "#c4943e" : hash(i, j) > 0.9 ? "#f0cc78" : pick(["#dcae52", "#d4a448", "#e2b65c", "#d8a94e"], a, b)); }
    const gold = G.mesh(THREE, { cast: false, recv: false }); gold.position.z = -5.35; scene.add(gold);
    // the cliffs: towers of rock cut in steps, each step with a pale lit edge, as the icon painters draw them
    for (const s of [-1, 1]) for (let n = 0; n < 11; n++) { const x0 = 1.75 + n * 0.5, H = 0.7 + n * 0.36 + hash(n, s + 3) * 0.4, z0 = -3.1 - (n % 3) * 0.35, w = 0.72 + hash(n, s + 5) * 0.3; let lean = 0;
      for (let y = 0; y < B.r(H); y++) { const st = Math.floor(y / 5), cut = st * 0.045, edge = md(y, 5) === 4 || y === B.r(H) - 1; lean = -s * st * 0.05; for (let i = B.r(-w / 2 + cut); i <= B.r(w / 2 - cut); i++) for (let k = -5; k <= 4 - (st >> 1); k++) { const front = k === 4 - (st >> 1); if (!front && !edge && Math.abs(i) < B.r(w / 2 - cut)) continue; if (edge && front && hash(i, st, n) > 0.75) continue; B.set(B.r(s * x0 + lean) + i, y, B.r(z0) + k, edge ? pick(PALE, i, st, n) : md(i * 2 + y, 11) === 0 ? "#94603a" : pick(T, i >> 1, y >> 1, n)); } } }
    // the ledges' tops, cracked and worn, and the steps for the kings and prophets
    for (const s of [-1, 1]) for (let i = 11; i < 98; i++) for (let k = -36; k < 30; k++) { const c = md(i + Math.round(Math.sin(k * 0.3) * 3), 17) === 0 || md(k + Math.round(Math.sin(i * 0.2) * 3), 14) === 0; B.set(s > 0 ? i : -i - 1, -1, k, c ? "#a06a40" : pick(T, i >> 2, k >> 2, s + 2)); }
    for (const s of [-1, 1]) for (let i = F.r(1.35); i < F.r(5.15); i++) for (let k = F.r(-2.85); k < F.r(-1.84); k++) { const fr = k >= F.r(-1.84) - 2; if (fr) for (let y = 0; y < 7; y++) F.set(s > 0 ? i : -i - 1, y, k, y === 6 ? pick(PALE, i >> 1, y) : md(i + (y > 3 ? 5 : 0), 10) === 0 || y === 3 ? "#a06a40" : pick(T, i >> 2, y >> 1, 8)); }
    for (let n = 0; n < 60; n++) { const s = n & 1 ? 1 : -1, x = s * (1.7 + hash(n, 11) * 4.2), z = 1.0 + hash(n, 15) * 1.7; if (n % 3) { const q = 0.05 + hash(n, 12) * 0.1; F.ball(x, q * 0.4, z, q * 1.2, q * 0.8, q, (a, b, c) => pick(T, a >> 1, b >> 1, c >> 1), 0.12); } else for (let m = 0; m < 5; m++) { const a = x + (hash(n, m) - 0.5) * 0.24, h = 0.1 + hash(n, m, 2) * 0.12; F.box(a, 0, z + (m % 2) * 0.05, a + 0.05, h, z + (m % 2) * 0.05 + 0.05, pick(["#6a8a4a", "#7c9a58"], n, m)); if (m === 2) F.box(a, h, z, a + 0.05, h + 0.05, z + 0.05, n % 2 ? "#e8574a" : "#fbf2dc"); } }
    // the pit of death under the broken doors goes down in layers of rock that get darker, so it reads as deep (his note, Dec 27: "a black spot")
    // (near the top its back wall stays behind the oval of light, or the two flicker)
    const PIT = fineLayer(0.1), rock0 = new THREE.Color(), deep = new THREE.Color("#2c1c30"), down = (x, y, z, c) => "#" + rock0.set(c).lerp(deep, cl(-y * 0.1 / 1.35)).getHexString();
    for (let y = -1; y >= -14; y--) { const st = Math.floor(-y / 4) * 0.5, b = (a, q) => Math.round(st + hash(a >> 1, y >> 1, q) * 1.2);
      for (let k = -19; k < 15; k++) for (const s of [-1, 1]) { const n = b(k, s + 40), e = y > -5 && k < -16 ? 8 : 8 - n; for (let i = e; i <= 9; i++) PIT.set(s > 0 ? i : -i - 1, y, k, down(i, y, k, md(y, 4) === 0 ? "#8a5a38" : pick(T, k >> 2, y >> 1, s + 5))); }
      for (let i = -10; i < 10; i++) { const n = b(i, 47); for (let q = 0; q <= (y > -5 ? 0 : n); q++) PIT.set(i, y, -19 + q, down(i, y, 0, md(y, 4) === 0 ? "#8a5a38" : pick(T, i >> 2, y >> 1, 9))); } }
    for (let i = -10; i < 10; i++) for (let k = -19; k < 15; k++) PIT.set(i, -15 + (hash(i >> 1, k >> 1, 51) > 0.7 ? 1 : 0), k, pick(["#3a2638", "#34223a", "#402a3c"], i >> 1, k >> 1));
    const pit = PIT.mesh(THREE, { cast: false }); pit.position.set(0, -0.002, 0); scene.add(pit);
    const rock = B.mesh(THREE); rock.position.y = 0.004; scene.add(rock, aside(F.mesh(THREE)));
    return base;
  };

  // ───────── the churchyard ─────────
  const yard = (name, night) => function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS[name](THREE, scene, opts), wood = ["5a4030"], leaf = night ? ["3a6248", "2f543e"] : ["6cae54", "5c9c48"];
    for (const o of kids(scene, before)) { if (o.userData.land) { o.visible = false; continue; } if (!o.isMesh) continue; const g = size(o), c = hex(o); if (wood.includes(c) || leaf.includes(c) || (g.height === 0.012 && o.position.y < 0.05) || g.height === 0.13 || (g.width === 0.11 && g.height === 0.08) || (o.material.isMeshBasicMaterial && g.depth === 0.4) || g.height === 0.03) o.visible = false; }
    const G = fineLayer(0.1), S = fineLayer(0.05), F = fineLayer(0.04), L = fineLayer(0.4), GR = night ? ["#34523f", "#2f4b3a", "#3a5a46"] : ["#72aa50", "#69a049", "#7bb458"], way = (x, z) => Math.abs(x - 0.15) < 0.84 && z > -2.9;
    for (let i = -160; i < 160; i++) for (let k = -170; k < 80; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1; if (way(x, z)) continue; const m = Math.floor((x + z * 0.35) / 0.9) & 1; G.set(i, -1, k, hash(i, k) > 0.9 ? GR[2] : pick(m ? GR : [GR[1], GR[1], GR[0]], i >> 1, k >> 1)); }
    // the path: worn stones, close together
    const SC = night ? ["#6a6a7a", "#5e5e6e", "#747484", "#666678"] : ["#c8ba9c", "#bcae8e", "#d2c4a8", "#b4a686"];
    for (let i = S.r(-0.69); i < S.r(0.99); i++) for (let k = S.r(-2.9); k < S.r(6.6); k++) { const row = Math.floor(k / 8), u = i + (row & 1 ? 5 : 0), n = 9 + (row % 3), e = md(u, n) === 0 || md(k, 8) === 0, side = i < S.r(-0.69) + 2 || i >= S.r(0.99) - 2; S.set(i, 0, k, side ? (md(k, 6) === 0 ? "#8a7e6a" : night ? "#7c7c8c" : "#dccfb4") : e ? (night ? "#454556" : "#94876c") : pick(SC, Math.floor(u / n), row, 3)); }
    // beds of flowers along it, a low stone wall behind the lawn, and far hills
    const stand = [[-1.1, -2.1], [1.4, -2.1], [-1.5, -0.95], [-2.65, -0.75], [-1.7, 0.25], [-2.9, 0.55], [1.8, -0.95], [2.95, -0.75], [2.0, 0.25], [3.2, 0.55]], clear = (x, z) => stand.some(([a, b]) => Math.hypot(x - a, z - b) < 0.5);
    for (let n = 0; n < 420; n++) { const s = n & 1 ? 1 : -1, bed = n % 3, x = bed ? 0.15 + s * (1.02 + hash(n, 31) * 0.42) : (hash(n, 33) - 0.5) * 15, z = bed ? 1.0 + hash(n, 32) * 4.6 : -3 + hash(n, 32) * 8; if (way(x, z) || clear(x, z) || (Math.abs(x) < 3 && z < -2.6)) continue; const h = 0.07 + hash(n, 34) * (bed ? 0.13 : 0.06); F.box(x, 0, z, x + 0.03, h, z + 0.03, night ? "#476e50" : pick(["#5a9240", "#6aa44c"], n, 1)); F.box(x + 0.05, 0, z + 0.03, x + 0.08, h * 0.6, z + 0.06, night ? "#3d6246" : "#5a9240"); if (bed || n % 9 === 0) { const c = ["#ffffff", "#f2a0b4", "#ffd85e", "#e8604e", "#b48ae0"][md(Math.floor(z * 1.6) + (s > 0 ? 2 : 0), 5)]; F.box(x - 0.04, h, z - 0.04, x + 0.08, h + 0.04, z + 0.08, c); F.box(x, h + 0.04, z, x + 0.04, h + 0.08, z + 0.04, c === "#ffd85e" ? "#c87a2a" : "#ffd85e"); } }
    for (const [a, b] of [[-15, -3.6], [3.8, 15]]) for (let i = G.r(a); i < G.r(b); i++) for (let y = 0; y < 7; y++) for (let k = 0; k < 2; k++) G.set(i, y, G.r(-6.6) + k, y === 6 ? (night ? "#7a7a8c" : "#d4c8b0") : md(y, 3) === 0 || md(i + (y > 3 ? 3 : 0), 6) === 0 ? (night ? "#50505f" : "#9c907a") : pick(night ? ["#64647a", "#5c5c70"] : ["#bcae94", "#b2a488", "#c4b69c"], Math.floor(i / 6), y >> 1));
    // two ranges with depth, folds and little trees (they were flat walls)
    for (const [row, h0, c, tree] of [[0, 2.9, night ? ["#26345a", "#233054", "#2a3962"] : ["#8cbc84", "#84b47e", "#94c48a"], night ? ["#1f3050", "#1b2a48"] : ["#6ea268", "#649a60"]], [1, 4.9, night ? ["#1f2a50", "#1d284c", "#222e56"] : ["#a4cca8", "#9ec6a4", "#acd2ae"], null]]) {
      const deep = 15, high = (i, j) => { const x = i * 0.4, u = j / deep; return Math.max(1, Math.round((h0 * (0.64 + 0.24 * Math.sin(x * 0.21 + row * 2) + 0.12 * Math.sin(x * 0.47 + row)) * (1 - 0.34 * Math.abs(Math.sin(x * 0.27 + row * 3 + u * 1.4)) * (1 - u)) * Math.sin(Math.min(1, u * 1.1 + 0.14) * Math.PI / 2)) / 0.4)); };
      for (let i = -66; i < 66; i++) for (let j = 0; j <= deep; j++) { const h = high(i, j), low = Math.min(j ? high(i, j - 1) : 0, high(i - 1, j), high(i + 1, j), h - 1), z = -34 - row * 17 - j;
        for (let y = low; y < h; y++) L.set(i, y, z, pick(c, i >> 2, y >> 1, j >> 1));
        if (tree && j > 1 && hash(i, 61, j) < 0.045) for (const [p, q, r] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1]]) L.set(i + p, h + q, z + r, tree[q]); }
    }
    const lawn = G.mesh(THREE, { cast: false }), path = S.mesh(THREE, { cast: false }); lawn.position.y = 0.004; path.position.y = -0.012; scene.add(lawn, path, aside(F.mesh(THREE)), L.mesh(THREE, { cast: false, recv: false, mat: { fog: false } }));
    // his leafy trees, dimmed by the night's own light, cypresses behind the houses, and clouds that drift
    [[-4.5, -4.6, 0.082, 1], [5.0, -5.3, 0.09, 2], [-9.3, -3.4, 0.082, 3], [9.4, -3.0, 0.085, 4], [-12, -8, 0.095, 5], [12.2, -8.6, 0.095, 6]].forEach(([x, z, k, s]) => { const m = put(THREE, scene, treeVox(s, s % 2 ? "#f7c8d6" : "#ffffff"), k, x, 0, z, s * 1.3); if (night) m.material.color.set("#7a94a0"); });
    [[-5.6, -9.6, 0.075, 3], [5.7, -9.8, 0.07, 5], [-10.4, -10.4, 0.08, 7], [10.6, -10.6, 0.08, 9]].forEach(([x, z, k, s]) => { const m = put(THREE, scene, cypressVox(s), k, x, 0, z); if (night) m.material.color.set("#7a94a0"); });
    const sky = night ? [] : [[-8, 7.6, 0.6], [6.4, 8.4, 0.52], [12, 6.6, 0.45], [-14, 6.2, 0.46]].map(([x, y, s]) => { const C = fineLayer(0.2); for (const [a, b, q] of [[0, 0, 1.5], [1.7, 0.35, 1.9], [3.6, 0, 1.4], [-1.6, -0.15, 1.0], [5.0, -0.2, 0.8]]) C.ball(a * s, b * s, 0, q * s, q * s * 0.62, 0.7, (i, j) => (j < 0 ? "#dce8f2" : "#ffffff"), 0.1); const m = C.mesh(THREE, { cast: false, recv: false, under: true, mat: { fog: false, emissive: new THREE.Color("#6a7078") } }); m.position.set(x, y, -17.5); scene.add(m); return [m, x]; });
    return { ...base, solids: [...base.solids, [-4.5, -4.6, 0.4, 0.4, 2], [5.0, -5.3, 0.4, 0.4, 2]], solidNames: [...base.solidNames, "a tree", "a tree"], tick(t, idle) { base.tick(t, idle); sky.forEach(([m, x], i) => { m.position.x = x + ((idle * 0.07 + i) % 9) - 1; }); } };
  };
  if (SETS["easter-church-day"]) { SETS["easter-church-day-fine"] = yard("easter-church-day", false); SETS["easter-church-night-fine"] = yard("easter-church-night", true); }
})(typeof window !== "undefined" ? window : globalThis);
