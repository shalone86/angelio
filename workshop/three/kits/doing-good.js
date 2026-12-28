// How We Live, lessons 6 to 8 (Dec 2026): the works of mercy, the virtues, and sin, sorrow and forgiveness. Loaded after
// places-bible, places-world, town and how-we-live (it draws with that kit's tools). Places and props only: the people are his.
//   SETS["mercy-street"]   a snowy street of his town houses by day, snow on their roofs: a table with a pot of soup and bread.
//                          Marks: server (behind the table), helper (before it), giver (next to the man), man, coat-giver.
//                          Shots: wide, give. Held: soup, coat.
//   SETS["living-room"]    a family's living room by day: a sofa, a lamp, a window on the garden, a small table with a vase.
//                          Marks: sofa-l, sofa-r (sitting), by-vase, mom, near-mom, door-in. Shots: wide, vase, sofa, talk.
//                          Part vase.fall: the vase falls and breaks. `vase: broken`: it lies broken; part vase.clean: the pieces are gone. `cat: true`: a cat lies
//                          on the rug, swishes its tail and stretches. Held: bouquet.
//   SETS["fathers-house"]  the house of the father in the story of the lost son (Luke 15:11-32): stone, a stair to the flat roof, a
//                          grapevine over the door, olive trees, and a road over the hills. Marks: father, father-meet, far,
//                          son-meet, father-hug, son-hug (both in `hold-out`: a hug). Shots: wide, road, meet.
//   SETS["sick-visit"]     the bedroom of `sick-day`. More marks: visit, visit-2. Shot: visit. Held: flowers.
//   PROPS["flower-bouquet"], PROPS["warm-coat"] (folded), PROPS["flower-vase"], PROPS["soup-pot"]: each with a .vox.
//   PROPS["growing-plant"] a sunflower in a clay pot. Parts: sprout, tall, bloom.   `full: true`: in bloom from the start. `short: true`: a low one, to stand in front of someone.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, furnish, animal } = root.LessonCore;
  if (!root.LessonCore.voxels) return;   // load how-we-live before this kit
  const { fineLayer, aside, mix, pick, ashlar, heldVox, putBack, boxer, sun, asProp, hash, toward, treeVox, cypressVox, oliveVox, jarVox, soupVox, LEAF, BLOOM } = root.LessonCore.voxels;
  const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const mk = (x, z, tx, tz, y = 0) => ({ pos: [x, y, z], face: toward(x, z, tx, tz) });
  const put = (THREE, scene, vox, size, x, y, z, ry = 0) => { const m = vox.mesh(THREE, size); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  // ───────── things ─────────
  const blossom = (v, x, y, z, c, mid = "#f8d84a", r = 2) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let d = -r; d <= r; d++) { const q = Math.hypot(a, b, d); if (q <= r + 0.25) v.set(x + a, y + b, z + d, b >= r - 0.5 && Math.hypot(a, d) < 1.1 ? mid : mix(c, 0.07)(x + a, y + b, z + d)); } };
  const bouquetVox = () => {                                                // stems below, wrapped in paper with a ribbon, flowers on top
    const v = new Vox(), PAPER = ["#f6ead2", "#efe0c2", "#faf1de"];
    for (let y = 0; y <= 6; y++) for (const [x, z] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) v.set(x, y, z, pick(["#4f8a44", "#437a3c", "#5f9a50"], x, y, z));
    for (let y = 7; y <= 17; y++) { const R = 1.8 + (y - 7) * 0.42; for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d <= R + 0.3 && (d > R - 1.2 || y < 9)) v.set(x, y, z, y === 9 || y === 10 ? "#d8455a" : pick(PAPER, x + z, y >> 1, 2)); else if (d <= R) v.set(x, y, z, "#4f8a44"); } }
    for (const [x, z] of [[-3, 4], [-2, 4], [2, 4], [3, 4], [-3, 5], [3, 5]]) for (const y of [9, 11]) v.set(x, y, z, "#e85a6e");      // the bow
    v.set(0, 10, 4, "#b83248"); v.set(0, 9, 4, "#b83248");
    [[0, 23, 0, 0], [-5, 21, 1, 1], [5, 21, 0, 2], [0, 21, 5, 3], [1, 21, -5, 4], [-4, 20, -4, 5], [4, 20, 5, 1], [-4, 20, 5, 4], [5, 20, -4, 0]].forEach(([x, y, z, c]) => { for (let k = 17; k < y; k++) v.set(x, k, z, "#4f8a44"); blossom(v, x, y, z, BLOOM[c]); });
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 3 + (i % 5); v.set(Math.round(Math.cos(a) * r), 18 + (i % 3), Math.round(Math.sin(a) * r), pick(LEAF, i, 1, 2)); }
    return v;
  };
  const coatVox = () => {                                                    // folded: body, two sleeves across it, a woolly collar, buttons
    const v = new Vox(), B = ["#2f6fb0", "#2b66a4", "#3478ba", "#2c6aa8"];
    for (let x = -11; x <= 11; x++) for (let z = -8; z <= 8; z++) for (let y = 0; y <= 7; y++) { const e = (Math.abs(x) === 11 ? 1 : 0) + (Math.abs(z) === 8 ? 1 : 0) + (y === 0 || y === 7 ? 1 : 0); if (e > 1) continue; v.set(x, y, z, y === 3 && (Math.abs(x) >= 10 || Math.abs(z) >= 7) ? "#234f80" : pick(B, x, y >> 1, z)); }
    for (const s of [-1, 1]) for (let k = 0; k <= 13; k++) for (let w = -2; w <= 2; w++) for (const y of [8, 9]) { const x = s * 10 - s * Math.round(k * 0.62), z = -4 + Math.round(k * 0.7) + w; if (z <= 7) v.set(x, y, z, k > 11 ? "#e8dcc4" : pick(["#3a7ec0", "#3576b6", "#4086c8"], x, y, z)); }
    for (let x = -6; x <= 6; x++) for (let z = -8; z <= -5; z++) for (let y = 8; y <= 10; y++) if (hash(x, y, z) > (y === 10 ? 0.35 : 0)) v.set(x, y, z, pick(["#f4ead6", "#e8dcc4", "#fbf4e6"], x, y, z));
    for (const z of [-2, 1, 4]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) v.set(a, 8, z + b, "#f0c84a");
    return v;
  };
  const vaseVox = (flowers = true) => {
    const v = new Vox(), R = [4, 5, 6, 7, 7, 7, 6, 5, 4, 3, 3, 4, 5];
    R.forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d <= r + 0.3 && (d > r - 1.4 || y === 0)) v.set(x, y, z, y === 4 ? (Math.floor((Math.atan2(z, x) + 3.15) * 3) % 2 ? "#f0c84a" : "#fbf6ea") : y === 3 || y === 5 ? "#e8b83a" : y === 12 ? "#2a5a98" : mix("#3f7ac0", 0.06)(x, y, z)); } });
    if (flowers) [[0, 24, 0, 0], [-5, 21, 1, 4], [5, 22, 0, 1], [0, 20, 5, 2], [-3, 21, -4, 3], [4, 19, -4, 5]].forEach(([x, y, z, c]) => { for (let k = 5; k < y; k++) { const t = k / y; v.set(Math.round(x * t), k, Math.round(z * t), "#4f8a44"); } blossom(v, x, y, z, BLOOM[c]); for (const s of [-1, 1]) v.set(Math.round(x * 0.7) + s, 15, Math.round(z * 0.7), "#5f9a50"); });
    return v;
  };
  const shardsVox = () => {                                                  // the broken vase: curved pieces, water, the flowers lying about
    const v = new Vox();
    for (let x = -14; x <= 12; x++) for (let z = -8; z <= 9; z++) if ((x / 13) ** 2 + (z / 8.5) ** 2 < 0.8 + hash(x >> 1, 3, z >> 1) * 0.3) v.set(x, 0, z, pick(["#a9d4ee", "#9ccbe8", "#b8dcf2"], x, 0, z));
    [[-9, -3, 4], [-3, 3, 5], [5, -4, 4], [9, 3, 3], [1, -1, 3], [-7, 5, 3]].forEach(([x, z, r], i) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.abs(a) + Math.abs(b) * (i % 2 ? 0.7 : 1.2) > r) continue; const h = Math.round((a * a + b * b) / (r * 1.6)); v.set(x + a, 1 + h, z + b, (a + b * 2 + 20) % 7 === 0 ? "#f0c84a" : mix("#3f7ac0", 0.08)(a, i, b)); if (!h) v.set(x + a, 1, z + b, "#fbf6ea"); } });
    [[-12, 7, 1, 0], [3, 8, -1, 4], [12, -5, 1, 1], [-2, -7, -1, 3]].forEach(([x, z, s, c]) => { for (let k = 0; k < 9; k++) v.set(x + s * k, 1, z + (k >> 2), "#4f8a44"); blossom(v, x, 2, z, BLOOM[c]); });
    return v;
  };
  const potVox = () => {                                                     // a big pot of soup with two handles and a ladle
    const v = new Vox();
    for (let y = 0; y <= 13; y++) for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { const d = Math.hypot(x, z), R = y === 0 ? 9 : 10; if (d <= R + 0.2 && (d > R - 1.4 || y === 0)) v.set(x, y, z, y === 13 ? "#d8dce2" : y === 11 ? "#8a929e" : mix("#a8b0ba", 0.05)(x, y >> 2, z)); else if (d < R && y === 11) { const h = hash(x, 2, z); v.set(x, y, z, h > 0.88 ? "#e8782e" : h > 0.78 ? "#5a9a48" : h > 0.6 ? "#f6e0a0" : "#d8923a"); } }
    for (const s of [-1, 1]) for (const [x, y, z] of [[11, 9, -2], [12, 9, -2], [12, 9, -1], [12, 9, 0], [12, 9, 1], [12, 9, 2], [11, 9, 2]]) v.set(s * x, y, z, "#5a626e");
    for (let k = 0; k <= 11; k++) v.set(3 + (k >> 1), 11 + k, -3, "#7a4e2c");
    return v;
  };
  const loafVox = () => { const v = new Vox(); for (let x = -7; x <= 7; x++) for (let z = -3; z <= 3; z++) for (let y = 0; y <= 4; y++) if ((x / 7.6) ** 2 + (z / 3.7) ** 2 + (y / 5.2) ** 2 <= 1) v.set(x, y, z, y >= 3 && (x + 21) % 4 === 0 ? "#f0d49a" : mix("#c8843e", 0.07)(x, y, z)); return v; };
  // the plant, in four ages: 0 the pot with earth, 1 a sprout, 2 a tall stem with leaves, 3 the sunflower
  const plantVox = (age, low = 0) => {                                          // low: rows taken off the stem
    const v = new Vox();
    if (age === 0) {
      for (let y = 0; y <= 13; y++) { const r = y > 10 ? 9 : 5.5 + y * 0.24; for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2 && (d > r - 1.5 || y === 0)) v.set(x, y, z, y === 11 ? "#a5542e" : y === 5 && (x + z) & 1 ? "#f0d8b0" : mix("#c2683c", 0.06)(x, y, z)); else if (d < r && (y === 11 || y === 10)) v.set(x, y, z, pick(["#5a4030", "#4e3626", "#684a36"], x, y, z)); } }
      return v;
    }
    const leaf = (x0, y0, s, n, w = 2) => { for (let k = 0; k < n; k++) for (let a = -w; a <= w; a++) if (Math.abs(a) <= Math.min(k, n - 1 - k, w)) v.set(x0 + s * (k + 1), y0 + Math.round(Math.sin(k / n * 2.6) * 2.4), a, a === 0 ? "#6aa858" : pick(LEAF, k, y0, a)); };
    if (age === 1) { for (let y = 11; y <= 17; y++) v.set(0, y, 0, "#6cb04e"); leaf(0, 17, 1, 5, 1); leaf(0, 17, -1, 5, 1); return v; }
    const top = (age === 2 ? 38 : 46) - low;
    for (let y = 11; y <= top; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) v.set(a, y, b, pick(["#5a9a48", "#4f8c40", "#66a654"], a, y >> 1, b));
    if (low) { leaf(1, 14, 1, 9, 2); leaf(0, 16, -1, 9, 2); } else { leaf(1, 18, 1, 10, 3); leaf(0, 22, -1, 10, 3); leaf(1, 28, 1, 8, 2); if (age > 2) leaf(0, 33, -1, 8, 2); }
    if (age === 2) { for (let x = -3; x <= 4; x++) for (let y = 38; y <= 45; y++) for (let z = -3; z <= 4; z++) if (Math.hypot(x - 0.5, (y - 41) * 0.8, z - 0.5) <= 3.4) v.set(x, y - low, z, y > 42 && hash(x, y, z) > 0.4 ? "#f0c03a" : pick(LEAF, x, y, z)); return v; }
    for (let x = -13; x <= 14; x++) for (let y = 34; y <= 61; y++) {           // the flower's face looks at us
      const dx = x - 0.5, dy = y - 47.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), petal = 9.2 + 3.6 * Math.abs(Math.cos(a * 6));
      if (d <= 6.2) { for (let z = 2; z <= (d < 4.6 ? 5 : 4); z++) v.set(x, y - low, z, d > 5 ? "#7a4a22" : (x + y) & 1 ? "#5a3418" : "#6b4020"); }
      else if (d <= petal) { v.set(x, y - low, 3, d > petal - 1.6 ? "#f8d24a" : pick(["#f0b428", "#f4bc34", "#eaa820"], Math.floor(a * 4), Math.round(d), 1)); if (d < 8.4) v.set(x, y - low, 2, "#d8981c"); }
    }
    return v;
  };
  Object.assign(PROPS, { "flower-bouquet": asProp(bouquetVox, 0.0145), "warm-coat": asProp(coatVox, 0.0165), "flower-vase": asProp(vaseVox, 0.016), "soup-pot": asProp(potVox, 0.018) });
  PROPS["growing-plant"] = function (THREE, { spec } = {}) {
    const group = new THREE.Group(), S = spec?.size ?? 0.021, ages = [0, 1, 2, 3].map((a) => { const m = plantVox(a, spec?.short ? 19 : 0).mesh(THREE, S), g = new THREE.Group(); g.position.y = a ? 11 * S : 0; m.position.y = -g.position.y; g.add(m); group.add(g); return g; });
    const K = { sprout: 0, tall: 0, bloom: 0 }, full = !!spec?.full;
    const show = () => { const k = [1, K.sprout * (1 - K.tall), K.tall * (1 - K.bloom), K.bloom]; ages.forEach((g, i) => { if (!i) return; const on = full ? (i === 3 ? 1 : 0) : k[i]; g.visible = on > 0.01; g.scale.setScalar(0.35 + 0.65 * on); }); };
    show();
    return { group, parts: Object.fromEntries(Object.keys(K).map((n) => [n, { fade: 1.1, set(k) { K[n] = smooth(k); show(); } }])) };
  };
  PROPS["growing-plant"].vox = () => { const v = plantVox(0); for (const [a, b, c, q] of plantVox(3).m.values()) v.set(a, b, c, q); return v; };

  // ───────── a snowy street ─────────
  const SNOW = ["#f4f8fc", "#eaf1f8", "#f8fbfe", "#e2ebf4"];
  const firVox = (H = 46, seed = 1) => {                                      // a fir with snow on its branches
    const v = new Vox(); v.box(-1, 0, -1, 1, 8, 1, mix("#6a4528", 0.08));
    for (let y = 5; y <= H; y++) { const step = (y - 5) % 8, r = (H - y) * 0.36 * (1 - step * 0.055) + (step < 2 ? 1.6 : 0); for (let x = -18; x <= 18; x++) for (let z = -18; z <= 18; z++) { const d = Math.hypot(x, z); if (d <= r && d > r - 3 && hash(x + seed, y, z) > 0.1) v.set(x, y, z, step === 1 && hash(x, y, z + seed) > 0.3 ? pick(SNOW, x, y, z) : pick(["#2f6b44", "#2a6240", "#38784c", "#245838"], x, y, z)); } }
    for (let y = H; y <= H + 2; y++) v.set(0, y, 0, "#f4f8fc");
    return v;
  };
  SETS["mercy-street"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#c4daec"); scene.fog = new THREE.Fog("#dbe7f1", 14, 40);
    const A = fineLayer(0.1), B = fineLayer(0.05), far = fineLayer(0.4), HX = [-7.55, -3.65, 0.4, 4.45, 9.1], HZ = -5.7;
    // his town houses, each with snow lying on every top of roof and chimney
    const HOUSES = ["town-house-cottage", "town-house-twin-chimney", "town-house-narrow-box", "town-house-stacked-annex", "town-house-corner"];
    HOUSES.forEach((slug, i) => {
      const vox = opts.models?.[slug]; if (!vox) return;
      const { group, parts } = PROPS.model(THREE, { spec: { vox, lit: true, warm: true } }); group.position.set(HX[i], 0, HZ); scene.add(group); parts?.glow?.set(1);
      const b = root.LessonCore.modelBytes(vox.data), [sx, sy, sz] = vox.size, top = new Map(), S = 0.15, L = fineLayer(S / 2);
      for (let k = 0; k + 3 < b.length; k += 4) { const key = b[k] * 512 + b[k + 1]; if (!((top.get(key) ?? -1) >= b[k + 2])) top.set(key, b[k + 2]); }
      for (const [key, z] of top) { const x = Math.floor(key / 512), y = key % 512; if (z < sz * 0.38) continue; const X = (x - Math.floor(sx / 2)) * 2 - 1, Z = (sy - 1 - y - Math.floor(sy / 2)) * 2 - 1, Y = z * 2 + 2; for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) { L.set(X + a, Y, Z + c, pick(SNOW, X + a, 1, Z + c)); if (hash(X + a, i, Z + c) > 0.45) L.set(X + a, Y + 1, Z + c, "#fbfdff"); } }
      const m = L.mesh(THREE, { mat: { emissive: new THREE.Color("#1a2028") } }); m.position.set(HX[i], 0.003, HZ + 0.005); scene.add(m);   // on top of the roof, not level with it (that shimmered)
    });
    // the ground: trodden snow, a swept brick pavement along the houses, a snow bank at its edge
    const swept = (x, z) => z > -4.35 + 0.06 * Math.sin(x * 3) && z < -3.35 + 0.08 * Math.sin(x * 2.3), lane = (x, z) => z > -2.5 && z < 0.7;
    for (let i = -190; i < 190; i++) for (let k = -124; k < 96; k++) {
      const x = (i + 0.5) * 0.05, z = (k + 0.5) * 0.05;
      if (swept(x, z)) { const row = Math.floor(k / 3), u = i + (row % 2 ? 3 : 0); B.set(i, -1, k, ((k % 3) + 3) % 3 === 0 || ((u % 6) + 6) % 6 === 0 ? "#9a8f88" : pick(["#a8705a", "#9c6650", "#b47c64", "#a26a54"], Math.floor(u / 6), row)); continue; }
      const step = lane(x, z) && hash(i >> 2, 4, k >> 1) > 0.93;
      B.set(i, -1, k, step ? "#cfdcea" : pick(SNOW, i >> 2, 1, k >> 2));
      if (!lane(x, z) && !step) { const h = z < -2.5 && z > -3.35 ? Math.round(2.4 * Math.sin(((z + 3.35) / 0.85) * Math.PI) + hash(i >> 2, 7, k >> 2) * 1.2) : z > 0.7 ? Math.round(Math.min(1, (z - 0.7) * 1.2) * (1.3 + Math.sin(x * 1.4) + hash(i >> 3, 2, k >> 3))) : 0; for (let y = 0; y < h; y++) B.set(i, y, k, pick(SNOW, i >> 1, y, k >> 1)); }
    }
    // two street lamps, wreathed; a bench with snow on its back
    for (const x of [-4.4, 2.9]) { const z = -2.85; B.box(x - 0.15, 0, z - 0.15, x + 0.15, 0.2, z + 0.15, "#2f3640"); B.box(x - 0.05, 0.2, z - 0.05, x + 0.05, 2.35, z + 0.05, "#39424e"); for (const y of [0.55, 1.5]) B.box(x - 0.1, y, z - 0.1, x + 0.1, y + 0.05, z + 0.1, "#2f3640"); B.box(x - 0.2, 2.35, z - 0.2, x + 0.2, 2.4, z + 0.2, "#2f3640"); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(x + a * 0.15 - 0.025, 2.4, z + b * 0.15 - 0.025, x + a * 0.15 + 0.025, 2.75, z + b * 0.15 + 0.025, "#2f3640"); for (let k = 0; k < 4; k++) B.box(x - 0.25 + k * 0.05, 2.75 + k * 0.05, z - 0.25 + k * 0.05, x + 0.25 - k * 0.05, 2.8 + k * 0.05, z + 0.25 - k * 0.05, k === 3 ? "#f4f8fc" : "#2f3640");
      for (let a = 0; a < 20; a++) { const t = a / 20 * Math.PI * 2; B.box(x + Math.cos(t) * 0.17 - 0.04, 1.9 + Math.sin(t) * 0.17 - 0.04, z + 0.06, x + Math.cos(t) * 0.17 + 0.04, 1.9 + Math.sin(t) * 0.17 + 0.04, z + 0.14, a % 5 === 2 ? "#d8303a" : pick(["#2f6b44", "#38784c"], a, 1)); } B.box(x - 0.1, 1.68, z + 0.12, x + 0.1, 1.76, z + 0.18, "#d8303a"); }
    const lampG = fineLayer(0.05); for (const x of [-4.4, 2.9]) lampG.box(x - 0.1, 2.4, -2.95, x + 0.1, 2.7, -2.75, "#ffe9b0"); scene.add(lampG.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#a8843a") } }));
    const bx = 1.75, bz = -2.35; for (let k = 0; k < 3; k++) B.box(bx - 0.6, 0.35, bz - 0.2 + k * 0.15, bx + 0.6, 0.4, bz - 0.1 + k * 0.15, mix("#a8743f", 0.07)); for (let k = 0; k < 2; k++) B.box(bx - 0.6, 0.55 + k * 0.17, bz - 0.25, bx + 0.6, 0.67 + k * 0.17, bz - 0.2, mix("#a8743f", 0.07)); B.box(bx - 0.6, 0.84, bz - 0.25, bx + 0.6, 0.89, bz - 0.2, "#f4f8fc"); for (const s of [-1, 1]) { const x = bx + s * 0.48; B.box(x - 0.05, 0, bz - 0.25, x + 0.05, 0.85, bz - 0.2, "#3a3f48"); B.box(x - 0.05, 0, bz + 0.1, x + 0.05, 0.35, bz + 0.15, "#3a3f48"); }
    // the table: a red cloth with a white hem over wooden legs, a pot of soup, bowls and bread
    const tx = -1.95, tz = -1.45, TY = 0.55; for (const a of [-0.65, 0.65]) for (const b of [-0.22, 0.22]) B.box(tx + a - 0.05, 0, tz + b - 0.05, tx + a + 0.05, TY - 0.05, tz + b + 0.05, "#7a5232"); B.box(tx - 0.75, TY - 0.05, tz - 0.3, tx + 0.75, TY, tz + 0.3, "#c23a3e"); B.box(tx - 0.75, TY - 0.3, tz + 0.3, tx + 0.75, TY, tz + 0.35, (x, y) => (y === B.r(TY - 0.3) ? "#fbf6ea" : ((x >> 1) + (y >> 1)) & 1 ? "#c23a3e" : "#d8585a")); for (const s of [-1, 1]) B.box(tx + s * 0.775 - 0.025, TY - 0.3, tz - 0.3, tx + s * 0.775 + 0.025, TY, tz + 0.35, (x, y, z) => (y === B.r(TY - 0.3) ? "#fbf6ea" : ((z >> 1) + (y >> 1)) & 1 ? "#c23a3e" : "#d8585a"));
    put(THREE, scene, potVox(), 0.018, tx - 0.48, TY, tz - 0.03); put(THREE, scene, loafVox(), 0.017, tx + 0.42, TY, tz + 0.12, 0.4); put(THREE, scene, loafVox(), 0.017, tx + 0.55, TY, tz - 0.12, -0.2); put(THREE, scene, soupVox(), 0.012, tx - 0.02, TY, tz + 0.12);
    // steam from the pot, slow and small
    const puffs = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.4, depthWrite: false })); m.userData.ignoreBounds = true; scene.add(m); return m; });
    for (const [x, z, h, s] of [[-5.9, -1.5, 46, 0.06], [5.5, -1.9, 52, 0.06], [7.2, 0.2, 44, 0.065], [-7.6, 0.4, 50, 0.062]]) put(THREE, scene, firVox(h, h), s, x, 0, z, h);
    far.box(-34, -0.4, -34, 34, -0.05, 12, (x, y, z) => pick(SNOW, x >> 1, 2, z >> 1)); for (const [hx, hz, hw, hh, c] of [[-18, -26, 14, 6.5, "#d4e0ec"], [16, -27, 15, 7.4, "#dbe6f0"], [0, -30, 18, 6, "#e2ebf4"]]) root.LessonCore.voxels.farHill(far, hx, 0, hz, hw, hh, 6, (x, y, z) => mix(c, 0.03)(x >> 2, y >> 1, z >> 2));
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; scene.add(aside(A.mesh(THREE)), B.mesh(THREE), land);
    const flakes = Array.from({ length: 90 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.028), new THREE.MeshBasicMaterial({ color: "#ffffff" })); m.userData.ignoreBounds = true; scene.add(m); return m; });
    scene.add(new THREE.HemisphereLight("#f2f7ff", "#b8b4b4", 0.66)); sun(THREE, scene, "#ffe8c8", 0.52, [-4, 8, 6], [0, 0, -1.8], 8);
    const held = { soup: heldVox(THREE, scene, soupVox(), 0.017), coat: heldVox(THREE, scene, coatVox(), 0.0165) }; held.soup.userData.grip = [0, 0, 0]; held.soup.userData.arc = [0.1, 0.2]; held.coat.userData.grip = [0, 0, 0]; held.coat.userData.arc = [0.1, 0.2];
    
    return { held,
      marks: { server: { pos: [tx + 0.1, 0, tz - 0.9], face: 0.25 }, helper: { pos: [-0.62, 0, -0.6], face: 0.7 }, giver: { pos: [0.46, 0, -0.72], face: 0.85 }, man: { pos: [1.4, 0, -1.05], face: -0.62 }, "coat-start": { pos: [0.12, 0, -1.7], face: 0.6 }, "coat-giver": { pos: [0.42, 0, -1.2], face: 0.85 }, "mum-back": { pos: [-0.5, 0, -1.62], face: 0.62 } },
      shots: { wide: { pos: [0.0, 2.0, 4.7], look: [-0.15, 1.25, -2.0] }, give: { pos: [0.4, 1.45, 2.85], look: [0.4, 0.72, -1.2] } },
      solids: [[tx, tz, 1.6, 0.7, 0.9], [bx, bz, 1.2, 0.5, 0.9], [-4.4, -2.85, 0.4, 0.4, 2.9], [2.9, -2.85, 0.4, 0.4, 2.9], [0, -5.6, 20, 1.9, 4]], solidNames: ["the soup table", "the bench", "a street lamp", "a street lamp", "the houses"],
      tick(t, idle) {
        putBack(held);
        puffs.forEach((m, i) => { const k = (idle * 0.22 + i / 5) % 1; m.position.set(tx - 0.48 + Math.sin(idle * 0.8 + i * 2) * 0.05, TY + 0.26 + k * 0.5, tz - 0.03); m.scale.setScalar(0.6 + k); m.material.opacity = 0.42 * (1 - k) * Math.min(1, k * 6); });
        flakes.forEach((f, i) => { const k = (idle * 0.09 + hash(i, 1, 2)) % 1; f.position.set(-5 + hash(i, 3, 4) * 10 + Math.sin(idle * 0.7 + i) * 0.12, 4.2 - k * 4.2, -4 + hash(i, 5, 6) * 5.4); });
      } };
  };

  // ───────── a cat at rest: it lies on the rug, breathes, looks about and swishes its tail, and now and then gets up on its
  // back legs for a long stretch (his note, Dec 22). It is his cat (`animal`), its head put on a pivot. Returns { group, tick } ─────────
  const REST = 11, STRETCH = 3.4;                                          // seconds from stretch to stretch, and how long one takes
  function restingCat(THREE, id = "cat-a") {
    const cat = animal(THREE, id), { body, parts: P } = cat, U = body.scale.x, head = new THREE.Group(); head.position.set(0, 3, 1.2);
    for (const m of body.children.filter((c) => c.isMesh && c.position.z > 1.4 && c.position.y > 2.6)) { m.position.sub(head.position); head.add(m); }
    body.add(head); P.tail.rotation.order = "YXZ"; head.rotation.order = "YXZ";
    const wave = (t, a, b) => smooth((t - a) / 0.7) * (1 - smooth((t - b) / 0.7));
    return { group: cat.group, tick(idle) {
      const c = idle % REST, k = wave(c, REST - STRETCH, REST - 0.8), look = wave(c, 1.2, 3.4) - wave(c, 4.4, 6.4), pitch = 0.34 * k;
      body.rotation.x = pitch; body.position.y = (-1.1 + 1.02 * k + Math.sin(idle * 2.1) * 0.035 * (1 - k)) * U;
      for (const i of [1, 3]) P["leg" + i].rotation.x = -Math.PI / 2 - pitch + 0.06;            // the front paws lie out before it
      for (const i of [0, 2]) { P["leg" + i].rotation.x = -(Math.PI / 2 - 0.06) * (1 - k) - pitch * k; P["leg" + i].position.x = (i ? 1 : -1) * (0.86 - 0.18 * k); }
      head.rotation.set(-0.5 * k + Math.sin(idle * 1.05) * 0.03, look * 0.5, 0);
      P.tail.rotation.set(-1.92 + 1.5 * k, Math.sin(idle * 1.9) * 0.55 + Math.sin(idle * 0.7) * 0.2, 0);
    } };
  }

  // ───────── a living room by day ─────────
  SETS["living-room"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#a8d4f4");
    const A = fineLayer(0.05), G = fineLayer(0.025), far = fineLayer(0.2), HX = 3.2, WZ = -2.6, H = 3.8, wx = -0.95, WW = 1.5, S0 = 0.95, S1 = 2.35;
    // floor boards, laid in rows; a papered wall over white panels
    A.box(-HX, -0.05, WZ, HX, 0, 3.2, (x, y, z) => { const row = Math.floor(z / 5), u = x + (row * 17) % 40; return ((z % 5) + 5) % 5 === 0 || ((u % 40) + 40) % 40 === 0 ? "#a07038" : pick(["#c89456", "#be8a4c", "#d09e62", "#b88244"], Math.floor(u / 40), row, 2); });
    const paper = (u, y) => (y < 19 ? (y === 18 ? "#e6dcc6" : y === 0 || y === 1 || y === 2 ? "#ece2cc" : ((u % 16) + 16) % 16 < 1 || y === 4 || y === 15 ? "#e2d7bf" : "#f8f1e1") : (((u % 14) + 14) % 14 === 0 && y % 14 === 6) || (((u % 14) + 14) % 14 === 7 && y % 14 === 13) ? "#e6b678" : ((u % 14) + 14) % 14 < 7 ? "#f3dcae" : "#f0d6a4");
    A.box(-HX, 0, WZ - 0.15, HX, H, WZ, (x, y) => paper(x, y)); A.cut(wx - WW / 2, S0, WZ - 0.15, wx + WW / 2, S1, WZ);
    for (const s of [-1, 1]) A.box(s > 0 ? HX : -HX - 0.15, 0, WZ, s > 0 ? HX + 0.15 : -HX, H, 3.2, (x, y, z) => paper(z, y));
    // the window: frame, bars, sill with a plant; outside a garden with a fence and an apple tree
    A.box(wx - WW / 2 - 0.1, S0 - 0.1, WZ, wx + WW / 2 + 0.1, S0, WZ + 0.15, "#fffaf0"); for (const s of [-1, 1]) A.box(wx + s * (WW / 2 + 0.05) - 0.05, S0, WZ, wx + s * (WW / 2 + 0.05) + 0.05, S1, WZ + 0.05, "#fffaf0"); A.box(wx - WW / 2 - 0.1, S1, WZ, wx + WW / 2 + 0.1, S1 + 0.1, WZ + 0.05, "#fffaf0"); G.box(wx - 0.025, S0, WZ - 0.075, wx + 0.025, S1, WZ - 0.025, "#fffaf0"); G.box(wx - WW / 2, 1.7, WZ - 0.075, wx + WW / 2, 1.75, WZ - 0.025, "#fffaf0");
    far.box(-9, 0.2, -12, 7, 0.4, WZ - 0.6, (x, y, z) => pick(["#7cbc58", "#74b250", "#86c662"], x >> 1, 1, z >> 1)); for (let x = -8; x < 6; x += 0.6) far.box(x, 0.4, -7, x + 0.4, 1.4, -6.8, "#fbf8f0"); far.box(-8, 0.8, -7.2, 6, 1.0, -7, "#ece4d2"); far.ball(-6, 0, -14, 7, 3, 3, (x, y, z) => mix("#8cbc7a", 0.05)(x >> 2, y, z >> 2)); far.ball(3, 0, -15, 7, 3.6, 3, (x, y, z) => mix("#84b472", 0.05)(x >> 2, y, z >> 2));
    put(THREE, scene, treeVox(2), 0.075, wx - 0.75, 0.38, -5.8, 0.5);
    furnish.curtains(THREE, scene, wx, WW + 0.1, S0 - 0.1, S1 + 0.14, WZ + 0.14, { color: "#4f8a8a" }); furnish.plant(THREE, scene, wx - 0.5, WZ + 0.08, { kind: "fern", size: 0.3, y: S0 });
    // the sofa: a wooden frame, cushions with piping, two pillows
    const sx = -0.95, sz = -1.75, W = 1.05, C = ["#c8584a", "#c25244", "#ce6050"], cloth = (x, y, z) => pick(C, x >> 1, y >> 1, z >> 1);
    A.box(sx - W, 0.1, sz - 0.4, sx + W, 0.25, sz + 0.35, cloth); for (const a of [-1, 1]) for (const b of [-0.35, 0.3]) A.box(sx + a * (W - 0.1) - 0.05, 0, sz + b - 0.05, sx + a * (W - 0.1) + 0.05, 0.1, sz + b + 0.05, "#5e3a1e");
    for (const s of [-1, 1]) { G.box(sx + (s < 0 ? -W + 0.2 : 0.0125), 0.25, sz - 0.2, sx + (s < 0 ? -0.0125 : W - 0.2), 0.35, sz + 0.375, (x, y, z) => (y === G.r(0.34) ? "#d86a58" : cloth(x >> 1, y >> 1, z >> 1))); A.box(sx + (s < 0 ? -W : W - 0.2), 0.25, sz - 0.4, sx + (s < 0 ? -W + 0.2 : W), 0.6, sz + 0.35, cloth); A.box(sx + (s < 0 ? -W : W - 0.2), 0.6, sz - 0.35, sx + (s < 0 ? -W + 0.2 : W), 0.65, sz + 0.3, "#d86a58"); }
    A.box(sx - W, 0.25, sz - 0.45, sx + W, 0.95, sz - 0.2, (x, y, z) => (y === A.r(0.9) ? "#d86a58" : x === A.r(sx) ? "#a8463a" : cloth(x, y, z)));
    for (const [s, c] of [[-1, "#f0c050"], [1, "#4f8a8a"]]) G.box(sx + s * 0.68 - 0.14, 0.35, sz - 0.19, sx + s * 0.68 + 0.14, 0.62, sz - 0.08, (x, y) => ((x + y) % 5 === 0 ? "#fff4dc" : c));
    // a lamp and a small round table with the vase
    const vx = 0.98, vz = -1.8, VY = 0.6; for (let y = 0; y < 24; y++) { const r = y < 2 ? 0.22 : y < 22 ? 0.05 : 0.34; G.ball(vx, y * 0.025 + 0.0125, vz, r, 0.013, r, mix(y < 22 ? "#7a4e2c" : "#8a5a34", 0.06)); } G.box(vx - 0.18, VY, vz - 0.18, vx + 0.18, VY + 0.025, vz + 0.18, (x, y, z) => ((x + z) & 1 ? "#fbf6ea" : "#f0e8d6"));
    furnish.bookcase(THREE, scene, 2.55, WZ + 0.17, { w: 0.95, h: 1.75, seed: 7, top: "flowers" }); furnish.rug(THREE, scene, 0.15, 0.05, 3.2, 1.9, { colors: ["#4f8a8a", "#f6ead2", "#c8584a"] });
    furnish.clock(THREE, scene, 0.55, 2.35, WZ + 0.005, { rim: "#8a5a34" }); furnish.holyPicture(THREE, scene, 1.25, 1.95, WZ + 0.005, { kind: "heart", w: 0.34 }); furnish.photo(THREE, scene, 0.55, 1.75, WZ + 0.013, { seed: 4 }); furnish.photo(THREE, scene, 0.82, 1.5, WZ + 0.013, { w: 0.22, h: 0.26, seed: 9 }); furnish.plant(THREE, scene, -2.75, -2.1, { kind: "tall" });
    G.box(1.725, 1.75, WZ, 1.775, 2.25, WZ + 0.05, "#5e3a1e"); G.box(1.6, 2.05, WZ, 1.9, 2.1, WZ + 0.05, "#5e3a1e"); G.box(1.7375, 1.85, WZ + 0.05, 1.7625, 2.08, WZ + 0.075, "#f0e2c4"); G.box(1.65, 2.0625, WZ + 0.05, 1.85, 2.0875, WZ + 0.075, "#f0e2c4");
    scene.add(A.mesh(THREE), aside(G.mesh(THREE), 0.6), far.mesh(THREE, { cast: false }));
    scene.add(new THREE.HemisphereLight("#fffaf0", "#b89a78", 0.72)); sun(THREE, scene, "#fff0d0", 0.42, [1.6, 7.5, 5], [0, 0, -0.8], 5); const fill = new THREE.PointLight("#fff2dc", 0.35, 9, 1.3); fill.position.set(0.3, 2.2, 2.6); scene.add(fill);
    // the vase: on its table, then falling, then in pieces on the floor
    const vase = new THREE.Group(), vm = vaseVox().mesh(THREE, 0.016); vm.position.y = -0.1; vase.add(vm); scene.add(vase); const bits = shardsVox().mesh(THREE, 0.018); const BX = vx - 0.14, BZ = vz + 0.86; bits.position.set(BX, 0.026, BZ); bits.rotation.y = 0.3; scene.add(bits);
    let fall = opts.vase === "broken" ? 1 : 0, clean = 0;
    let cat = null; if (opts.cat) { cat = restingCat(THREE); cat.group.position.set(-0.72, 0.02, -0.72); cat.group.rotation.y = 0.6; scene.add(cat.group); }
    const held = { bouquet: heldVox(THREE, scene, bouquetVox(), 0.0145) }; held.bouquet.userData.grip = [0.02, -0.12, 0.075]; held.bouquet.userData.arc = [0.12, 0.1];
    const SEAT = 0.35;
    return { held,
      marks: { "sofa-l": { pos: [sx - 0.4, SEAT, sz + 0.12], face: 0.12 }, "sofa-r": { pos: [sx + 0.42, SEAT, sz + 0.12], face: -0.12 }, "by-vase": { pos: [0.28, 0, -1.02], face: 0.45 }, play: { pos: [-1.5, 0, -0.55], face: 1.1 }, mom: { pos: [1.72, 0, -0.62], face: -0.6 }, "mom-in": { pos: [3.0, 0, 0.6], face: -1.4 }, "mom-near": { pos: [1.15, 0, -0.62], face: -0.62 }, leo: { pos: [0.1, 0, -0.62], face: 0.62 }, "leo-near": { pos: [0.72, 0, -0.55], face: 0.72 }, "leo-in": { pos: [-2.7, 0, 0.3], face: 1.2 } },
      shots: { wide: { pos: [0.35, 1.9, 4.5], look: [0.1, 1.05, -1.6] }, vase: { pos: [0.75, 1.5, 2.6], look: [0.8, 0.68, -1.1] }, sofa: { pos: [-0.35, 1.3, 1.45], look: [-0.92, 0.72, -1.7] }, talk: { pos: [0.6, 1.45, 3.0], look: [0.6, 0.72, -0.5] } },
      solids: [[sx, sz, 2 * W, 0.85, 0.9], [vx, vz, 0.68, 0.68, 0.62], [2.55, WZ + 0.2, 0.95, 0.4, 1.8]], solidNames: ["the sofa", "the little table", "the bookcase"],
      parts: opts.vase === "broken" ? { "vase.clean": { fade: 0.5, set(k) { clean = k; } } } : { "vase.fall": { fade: 0.7, set(k) { fall = k; } } },
      tick(t, idle) {
        putBack(held);
        const e = fall, x = vx + (BX - vx) * e, z = vz + (BZ - vz) * e; vase.visible = e < 0.97; vase.position.set(x, 0.1 + VY + 0.026 - (VY - 0.06) * e * e, z); vase.rotation.set(0.9 * e, 0, 1.5 * e);
        bits.visible = e >= 0.97 && clean < 0.98; bits.scale.setScalar(Math.max(0.02, 1 - clean));
        if (cat) cat.tick(idle);
      } };
  };

  // a visit to someone sick: the bedroom of `sick-day` with flowers to bring. Held: flowers
  SETS["sick-visit"] = function (THREE, scene, opts) {
    const base = SETS["sick-day"](THREE, scene, opts), held = { flowers: heldVox(THREE, scene, bouquetVox(), 0.0145) }; held.flowers.userData.grip = [0.02, -0.12, 0.05];
    return { ...base, held, marks: { ...base.marks, visit: { pos: [0.22, 0, -0.75], face: -0.75 }, "visit-2": { pos: [1.1, 0, -1.15], face: -0.7 } }, shots: { ...base.shots, visit: { pos: [-0.35, 1.8, 2.5], look: [-0.45, 0.72, -1.3] } }, tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  // ───────── the father's house ─────────
  SETS["fathers-house"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#a4d2f2"); scene.fog = new THREE.Fog("#dde8e4", 22, 62);
    const V = 0.1, A = fineLayer(V), B = fineLayer(0.05), far = fineLayer(0.4), glass = null, X0 = -5.4, X1 = -1.6, F = -2.6, D = 3.2, H = 2.6, DX = -2.75;
    const STONE = ["#e2d2ae", "#d8c6a0", "#eadcba", "#ccb88e", "#d2c098"], wall = ashlar(STONE, "x", 4, 9), side = ashlar(STONE, "z", 4, 9), quoin = ashlar(["#f0e4c8", "#e8dab8"], "x", 6, 8);
    // the walls in cut stone, with paler corners; a door with an arch, two windows with shutters
    B.box(X0, 0, F - 0.2, X1, H, F, (x, y, z) => (x < B.r(X0) + 7 || x > B.r(X1) - 8 ? quoin(x, y, z) : wall(x, y, z))); for (const x of [X0, X1 - 0.2]) B.box(x, 0, F - D, x + 0.2, H, F - 0.2, side);
    const arch = (x, y) => y < 1.3 || Math.hypot(x - DX, y - 1.3) < 0.48;
    B.box(DX - 0.65, 0, F, DX + 0.65, 1.95, F + 0.05, (x, y) => { const X = (x + 0.5) * 0.05 - DX, Y = (y + 0.5) * 0.05, d = Y < 1.3 ? Math.abs(X) : Math.hypot(X, Y - 1.3); return ((Y < 1.3 ? y : Math.floor(Math.atan2(Y - 1.3, X) * 6)) % 6 === 0) ? "#cbb68c" : d < 0.62 ? "#f0e4c8" : "#e8dab8"; });
    B.cut(DX - 0.65, 0, F, DX + 0.65, 2.0, F + 0.05, (x, y) => (y < 1.3 ? Math.abs(x - DX) : Math.hypot(x - DX, y - 1.3)) > 0.63); B.cut(DX - 0.5, 0, F - 0.2, DX + 0.5, 1.9, F + 0.05, arch);
    B.box(X0 + 0.2, 0, F - 1.6, X1 - 0.2, H, F - 1.55, (x, y, z) => mix("#9a7a50", 0.05)(x >> 3, y >> 2, z)); B.box(X0 + 0.2, 0, F - 1.55, X1 - 0.2, 0.05, F - 0.2, (x) => (x & 1 ? "#a8906a" : "#b49a72"));          // inside: a warm dark room
    for (let u = 0; u < 9; u++) B.box(DX - 0.52 + 0.0, 0, F - 0.25 - u * 0.05, DX - 0.47, 1.5, F - 0.2 - u * 0.05, (x, y, z) => (y % 12 === 5 ? "#3a3028" : mix("#7a4e2c", 0.08)(1, y >> 3, z)));      // the door stands open
    for (const wx of [-4.35]) { const y0 = 1.1, y1 = 1.85; B.box(wx - 0.4, y0 - 0.1, F, wx + 0.4, y1 + 0.1, F + 0.05, "#f0e4c8"); B.cut(wx - 0.3, y0, F - 0.2, wx + 0.3, y1, F + 0.05); B.box(wx - 0.3, y0, F - 0.2, wx + 0.3, y1, F - 0.15, "#5a4630"); for (let k = -1; k <= 1; k++) B.box(wx + k * 0.15 - 0.025, y0, F - 0.1, wx + k * 0.15 + 0.025, y1, F - 0.05, "#8a5a34"); for (const s of [-1, 1]) B.box(wx + s * 0.55 - 0.15, y0 - 0.05, F, wx + s * 0.55 + 0.15, y1 + 0.05, F + 0.05, (x, y) => (y % 4 === 0 ? "#2f6a72" : "#3f8088")); B.box(wx - 0.45, y0 - 0.15, F, wx + 0.45, y0 - 0.05, F + 0.15, "#d8c6a0"); for (let i = 0; i < 6; i++) B.box(wx - 0.35 + i * 0.12, y0 - 0.05, F + 0.05, wx - 0.27 + i * 0.12, y0 + 0.08 + (i % 2) * 0.05, F + 0.13, i % 2 ? pick(LEAF, i, 1) : BLOOM[i % 6]); }
    // the flat roof with a low wall round it, beam ends under it, a striped awning on poles; a stair up the side
    A.box(X0 - 0.1, H, F - D, X1 + 0.1, H + 0.2, F + 0.1, (x, y, z) => pick(["#d8c6a0", "#ccb88e"], x >> 1, y, z >> 1)); for (let x = X0 + 0.2; x < X1; x += 0.42) B.box(x, H - 0.15, F, x + 0.12, H - 0.03, F + 0.2, "#7a5232"); B.box(X0 - 0.1, H + 0.2, F, X1 + 0.1, H + 0.65, F + 0.1, (x, y, z) => (y > B.r(H + 0.58) ? "#f0e4c8" : wall(x, y, z))); for (const x of [X0 - 0.1, X1]) B.box(x, H + 0.2, F - D, x + 0.1, H + 0.65, F, side);
    for (const [x, z] of [[-4.9, F - 0.5], [-3.2, F - 0.5], [-4.9, F - 1.9], [-3.2, F - 1.9]]) B.box(x - 0.05, H + 0.2, z - 0.05, x + 0.05, H + 1.75, z + 0.05, "#8a5a34"); for (let k = 0; k < 34; k++) B.box(-5.1, H + 1.75 + Math.sin(k / 33 * Math.PI) * -0.12, F - 2.05 + k * 0.05, -3.0, H + 1.8 + Math.sin(k / 33 * Math.PI) * -0.12, F - 2.0 + k * 0.05, (x) => (Math.floor(x / 5) % 2 ? "#c8584a" : "#f4e8cc"));
    for (let k = 0; k < 13; k++) B.box(X1, 0, F - 0.35 - k * 0.2 - 0.2, X1 + 0.6, 0.2 + k * 0.2, F - 0.35 - k * 0.2, side);
    // the grapevine: two posts and beams before the door, leaves and grapes hanging
    for (const x of [DX - 1.0, DX + 1.0]) B.box(x - 0.05, 0, F + 0.95, x + 0.05, 2.1, F + 1.05, mix("#7a5232", 0.08)); B.box(DX - 1.2, 2.1, F + 0.95, DX + 1.2, 2.2, F + 1.05, "#7a5232"); for (let i = 0; i < 6; i++) B.box(DX - 1.05 + i * 0.4, 2.2, F, DX - 0.97 + i * 0.4, 2.28, F + 1.2, "#8a6038");
    for (let i = 0; i < 74; i++) { const x = DX - 1.2 + hash(i, 1) * 2.4, z = F + 0.1 + hash(i, 2) * 1.1; B.ball(x, 2.33, z, 0.14, 0.07, 0.14, (p, q, r) => pick(LEAF, p, q, r), 0.35); if (i % 7 === 0) for (let k = 0; k < 4; k++) B.ball(x, 2.18 - k * 0.05, z, 0.09 - k * 0.018, 0.04, 0.09 - k * 0.018, (p, q, r) => ((p + q + r) & 1 ? "#6a3a8a" : "#7d4aa0")); }
    for (const s of [-1]) for (let y = 0; y < 42; y++) B.box(DX + s * 1.0 + Math.sin(y * 0.3) * 0.08 - 0.03, y * 0.05, F + 1.0 + Math.cos(y * 0.3) * 0.08 - 0.03, DX + s * 1.0 + Math.sin(y * 0.3) * 0.08 + 0.03, y * 0.05 + 0.05, F + 1.0 + Math.cos(y * 0.3) * 0.08 + 0.03, y % 5 === 0 ? pick(LEAF, y, 1) : "#6a4a2c");
    // jars and a bench by the wall
    put(THREE, scene, jarVox(), 0.034, -4.95, 0, F + 0.42); put(THREE, scene, jarVox(), 0.027, -4.5, 0, F + 0.45, 0.6);
    // the land: a worn road that comes over the hills from far away to the door
    const road = (z) => 1.1 + Math.sin((z + 2) * 0.33) * 1.5 + (z < -7 ? (-7 - z) * 0.18 : 0), yard = (x, z) => (x + 2.6) ** 2 / 5.2 + (z + 0.9) ** 2 / 2.7 < 1, isRoad = (x, z) => Math.abs(x - road(z)) < 0.62 + Math.sin(z * 2.7) * 0.07 && z < 0.8 || (z > -1.75 && z < -0.55 + Math.sin(x * 2) * 0.08 && x > -2.6 && x < 1.6) || yard(x, z);
    const high = (x, z) => { const h = z < -4.5 ? (-4.5 - z) * 0.16 + 0.35 * Math.sin(x * 0.5 + z * 0.3) * Math.min(1, (-4.5 - z) / 3) : 0; return Math.max(0, Math.round((z < -4.5 && x > -6 && x < -1 && z > -6.4 ? 0 : h) / V)); };
    const GR = ["#8cb65a", "#82ac50", "#96c064", "#7aa44a"], ST = ["#dcc69a", "#d2bb8c", "#e4d0a8", "#cab282"];
    for (let i = -120; i < 120; i++) for (let k = -170; k < 60; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, h = high(x, z), r = isRoad(x, z), c = r ? pick(ST, i >> 1, 3, k >> 1) : pick(GR, i >> 2, h, k >> 2); for (let y = Math.max(-1, h - 3); y < h; y++) A.set(i, y, k, c); if (!h) A.set(i, -1, k, c);
      if (!r && hash(i, 5, k) > 0.985 && z > -9) { const y = h * V; B.box(x - 0.02, y, z - 0.02, x + 0.03, y + 0.12, z + 0.03, "#6a9a44"); if (hash(i, 6, k) > 0.45) { B.box(x - 0.05, y + 0.12, z - 0.05, x + 0.05, y + 0.17, z + 0.05, BLOOM[Math.floor(hash(i, 7, k) * 6)]); B.box(x - 0.02, y + 0.17, z - 0.02, x + 0.03, y + 0.2, z + 0.03, "#f8d84a"); } } }
    // a low wall of field stones, wheat, olive trees and cypresses
    for (let x = 2.6; x < 9; x += 0.32) for (let r = 0; r < 3; r++) { const y = r * 0.15, w = 0.17; B.ball(x + (r % 2) * 0.16, y + 0.08, -3.1 + hash(r, Math.round(x * 9)) * 0.05, w, 0.09, 0.15, pick(["#c4bca8", "#b4ac98", "#d2cab6", "#a8a08c"], Math.round(x * 9), r)); }
    for (let i = 0; i < 260; i++) { const x = 3.0 + hash(i, 1, 1) * 6, z = -6.9 + hash(i, 2, 2) * 3.3, y = high(x, z) * V, h = 0.42 + hash(i, 3, 3) * 0.16; B.box(x, y, z, x + 0.05, y + h, z + 0.05, "#d8b04a"); B.box(x - 0.02, y + h - 0.02, z - 0.02, x + 0.07, y + h + 0.14, z + 0.07, i % 3 ? "#e8c45a" : "#c89a34"); }
    const T = [oliveVox(3), oliveVox(7)], CY = cypressVox(2, 58); for (const [x, z, i, s] of [[-7.2, -1.2, 0, 0.075], [4.4, -1.9, 1, 0.07], [6.9, -0.6, 0, 0.078], [-2.4, -9.5, 1, 0.08], [6.4, -10.5, 0, 0.085]]) put(THREE, scene, T[i], s, x, high(x, z) * V - 0.03, z, x); for (const [x, z] of [[-6.3, -4.1], [-7.1, -5.0], [-1.5, -8.6]]) put(THREE, scene, CY, 0.055, x, high(x, z) * V - 0.03, z, z);
    far.box(-40, -0.5, -44, 40, -0.1, 12, (x, y, z) => pick(GR, x >> 1, 2, z >> 1)); for (const [hx, hz, hw, hh, c] of [[-20, -30, 16, 7.5, "#a4c084"], [18, -31, 17, 8.4, "#9cba80"], [1, -36, 20, 9, "#b0c894"]]) { root.LessonCore.voxels.farHill(far, hx, 0, hz, hw, hh, 8, (x, y, z) => mix(c, 0.045)(x >> 2, y >> 1, z >> 2)); for (let i = 0; i < 14; i++) { const a = hash(i, hw, 3) * 6.28, q = 0.2 + hash(i, 4, 5) * 0.55, y = hh * Math.sqrt(1 - q * q); far.ball(hx + Math.cos(a) * hw * q, y + 0.5, hz + Math.sin(a) * 8 * q, 0.8, 0.9, 0.8, (a2, b, c2) => pick(["#6a8a58", "#5f8050", "#789a64"], a2, b, c2)); } }
    const sky = fineLayer(0.4); for (const [x, y, z, s] of [[-8, 13, -34, 1.2], [9, 14.5, -35, 1.3], [22, 12, -30, 1.1]]) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) sky.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, "#ffffff");
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; scene.add(aside(A.mesh(THREE)), B.mesh(THREE), land, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
    scene.add(new THREE.HemisphereLight("#f6f8ff", "#b8a878", 0.72)); sun(THREE, scene, "#fff0cc", 0.62, [4, 9, 6], [-0.6, 0, -1.6], 9);
    const fz = -7.6, top = (x, z) => { let m = 0; for (const a of [-0.3, 0, 0.3]) for (const b of [-0.3, -0.15, 0, 0.15, 0.3]) m = Math.max(m, high(x + a, z + b)); return m * V; },
      at = (x, z) => [-0.15, -0.075, 0, 0.075, 0.15].reduce((n, d) => n + top(x, z + d), 0) / 5;       // where feet stand: on the step, eased
    return {
      marks: { father: { pos: [DX + 0.15, 0, F + 0.7], face: 0.9 }, "father-meet": { pos: [-0.52, 0, -1.1], face: 0.72 }, far: { pos: [road(fz), at(road(fz), fz), fz], face: -0.4 }, near: mk(road(-4.4), -4.4, 0.6, -1.1), "son-meet": { pos: [0.52, 0, -1.1], face: -0.72 }, "father-hug": { pos: [-0.375, 0, -1.1], face: 1.35 }, "son-hug": { pos: [0.375, 0, -1.1], face: -1.35 }, servant: mk(-3.75, F + 0.75, 0.4, -1.1) },
      shots: { wide: { pos: [0.1, 1.9, 4.9], look: [-0.9, 1.3, -2.4] }, road: { pos: [-0.5, 1.7, 1.2], look: [0.95, 0.8, -4.6] }, meet: { pos: [0.1, 1.35, 2.5], look: [0.05, 0.78, -1.15] } },
      solids: [[(X0 + X1) / 2, F - D / 2, X1 - X0, D, H]], solidNames: ["the father's house"], ground: at,
      tick() {} };
  };
})(typeof window !== "undefined" ? window : globalThis);
