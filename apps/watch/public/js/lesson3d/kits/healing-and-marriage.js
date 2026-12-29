// "What Is Confession?", "Anointing of the Sick" and "What Is Marriage?" (celebrate-3d 16 to 18, Dec 2026).
// Loaded after sacraments.js, doing-good.js and mercy.js. The churches, the lake and the bedroom are the ones we have; new are:
//   SETS["capernaum-house"] the crowded house where four friends let a man down through the roof (Mark 2). The front is open. Part
//                           `mat.down` lowers the mat and whoever lies on mark `mat`; part `mat.gone` takes the mat and ropes away.
//                           Marks: jesus, mat, up (where he stands afterward), out, roof-1..4, c1..c8. Held: roll (the rolled-up mat). Shots: wide, roof, forgive, up.
//   SETS["healing-shore"]   the lake shore (life-of-jesus.js `galilee-day`) with mats for the sick. Marks: healer, helper-2, on-mat, near-1..6.
//                           Held: flask (a clay flask of oil). Shots: heal, oil.
//   SETS["kneeling-absolution"] kneeling-confession (mercy.js) with the people to the left. Shot: absolve.
//   SETS["sorry-prayer"]    bedtime-prayer (how-we-live.js) from higher up. Shot: sorry.
//   SETS["anointing-room"]  the family bedroom ready for the priest, with the oil in his hand. Held: oil, flowers. Marks: priest-by, near-bed. Shot: anoint.
//   SETS["anointing-east"]  the Byzantine church set up for Holy Anointing: a table with a bowl of wheat, candles and the oil lamp,
//                           a chair for the sick person. Part `gospel.on`: the Gospel Book goes onto the head of the sick person. Marks: sick, priest-g, priest-2, kin-1..5. Shots: anointing, gospel.
//   SETS["wedding-west"]    latin-wedding (places.js) with the couple turned to each other. Held: ring. Shot: promise.
//   SETS["crowning-day"]    east-crowning (places.js) with voxel crowns. Part `crown.on`. Shots: faces, crowned.
//   SETS["cana-wedding"]    the courtyard in Cana: a house with a stair, a wedding canopy, tables of food, lamps on lines, six stone jars.
//                           Parts: jars.fill (the water rises), jars.wine (it turns red). Held: pitcher, cup.
//                           Marks: jesus, mary, bride, groom, servant-1, servant-2, steward, g1..g8. Shots: wide, couple, jars, ask, taste.
//   PROPS["stone-water-jar"], PROPS["gospel-book"], PROPS["oil-flask"], PROPS["oil-stock"], PROPS["sleeping-mat"], PROPS["anointing-bowl"],
//   PROPS["wedding-crown"], PROPS["wedding-ring"]: have a .vox (Drawings checklist).
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;   // load how-we-live before this kit
  const { SETS, PROPS, Vox, fine } = root.LessonCore, { fineLayer, aside, mix, pick, ashlar, heldVox, putBack, boxer, sun, asProp, hash, toward, cypressVox, oliveVox, jarVox, LEAF, BLOOM } = root.LessonCore.voxels;
  const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const GOLD = "#d4a436", GOLD2 = "#a87c20", LIGHT = "#f0c860";
  const PLASTER = ["#ead9ba", "#e6d3b0", "#eedfc4", "#e2cda8"], EARTH = ["#c4a478", "#bd9c70", "#caac82", "#b79468"], PAVE = ["#dccba4", "#d4c096", "#e2d4b2", "#ccb68a"];
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const jar = (R, col) => { const v = new Vox(); R.forEach((r, y) => { for (let x = -Math.ceil(r); x <= r; x++) for (let z = -Math.ceil(r); z <= r; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2 && (y === 0 || d > r - 2.8)) v.set(x, y, z, col(x, y, z, d, r)); } }); return v; };

  // ───────── the props ─────────
  /** One of the six stone jars of Cana: cut from pale limestone, a foot, two carved bands, two square handles. */
  const stoneJarVox = () => {
    const R = [7, 7.4, 6, 5.6, 7, 8.4, 9.4, 10.2, 10.8, 11.2, 11.4, 11.6, 11.6, 11.6, 11.6, 11.6, 11.4, 11.4, 11.2, 11.2, 11, 11, 10.8, 11.6, 12, 12];
    const v = jar(R, (x, y, z, d, r) => { const a = Math.floor((Math.atan2(z, x) + Math.PI) * 6); if (y === 8 || y === 12 || y === 20) return "#b3a78c"; if (y === 10) return a % 2 ? "#c6bba0" : "#a89c80"; if (y > 23) return "#e6dcc4"; return d < r - 0.8 ? "#a99e86" : pick(["#d9cfb6", "#d6ccb2", "#dcd2ba"], Math.floor(a / 3), y >> 2, 1); });
    for (const s of [-1, 1]) for (let y = 14; y <= 19; y++) for (let z = -2; z <= 2; z++) { v.set(s * 12, y, z, "#cfc4a8"); if (y > 16) v.set(s * 13, y, z, "#d9cfb6"); }
    return v;
  };
  /** The Gospel Book of an altar: a red cover plated with gold, a cross in the middle, a round picture at each corner. */
  const gospelVox = () => {
    const v = new Vox(), W = 11, H = 14;
    for (let x = -W; x <= W; x++) for (let z = -H; z <= H; z++) {
      const ax = Math.abs(x), az = Math.abs(z), edge = ax === W || az === H, corner = Math.hypot(ax - 7, az - 10), crossv = ax <= 1 && az <= 7, crossh = az <= 1 && ax <= 5;
      for (const y of [0, 5]) v.set(x, y, z, edge ? GOLD : corner < 1.2 ? "#2f5a8a" : corner < 2.6 ? LIGHT : crossv || crossh ? LIGHT : (ax + az) % 7 === 0 ? "#c8923a" : "#9a1f2c");
      if (crossv && crossh) v.set(x, 6, z, "#b8263a"); else if (crossv || crossh) v.set(x, 6, z, GOLD);
      for (let y = 1; y <= 4; y++) if (x === -W) v.set(x, y, z, "#8a1a26"); else if (ax < W && az < H) v.set(x, y, z, y % 2 ? "#f4ead0" : "#e6d8b4");
    }
    for (const z of [-8, 8]) v.box(W, 1, z - 1, W, 4, z + 1, GOLD);                                                  // two clasps
    return v;
  };
  /** A small clay flask with a cork and a band of leaves: the olive oil the apostles carried. */
  const flaskVox = () => {
    const v = jar([4, 5.4, 6.4, 7, 7.2, 7.2, 7, 6.4, 5.4, 4, 2.6, 2.4, 2.4, 2.4, 3.2, 3.2], (x, y, z, d, r) => (y === 6 ? ((x + z + 40) % 3 ? "#4f7a3a" : "#e8d8a8") : y === 5 || y === 7 ? "#8a4426" : x + z < -r * 0.6 ? "#d08a5a" : mix("#b8683c", 0.07)(x, y, z)));
    v.box(-1, 15, -1, 1, 17, 1, "#c8a070"); for (const s of [-1, 1]) for (let y = 8; y <= 14; y++) v.set(s * (y < 9 || y > 13 ? 4 : 5), y, 0, "#a05a34"); return v;
  };
  /** The priest's oil stock: a little round gold box with a cross, its lid open and the oil shining in it. */
  const oilStockVox = () => {
    const v = jar([6, 6.4, 6.4, 6.4, 6.4, 6.8], (x, y, z, d, r) => (y === 5 || y === 0 ? LIGHT : x + z < -r * 0.6 ? LIGHT : GOLD));
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) < 5) v.set(x, 4, z, hash(x, 1, z) > 0.75 ? "#f4e08a" : "#d8b83a");
    for (let x = -6; x <= 6; x++) for (let y = 6; y <= 18; y++) if (Math.hypot(x, y - 12) <= 6.4) { v.set(x, y, -8, GOLD2); v.set(x, y, -7, (x === 0 && Math.abs(y - 12) <= 4) || (y === 13 && Math.abs(x) <= 3) ? "#fff2c0" : GOLD); }   // the lid
    v.box(-1, 5, -7, 1, 6, -7, GOLD2); return v;
  };
  const matInto = (L, w, d, off = [0, 0, 0]) => { for (let x = -w; x <= w; x++) for (let z = -d; z <= d; z++) { const c = Math.abs(x) > w - 2 ? "#8a4a32" : (Math.floor((x + 60) / 6) % 4 === 0) ? "#a8583a" : (x + z) & 1 ? "#d8bc88" : "#c8a870"; L.set(x + off[0], off[1], z + off[2], c); } return L; };
  const matVox = () => { const v = new Vox(); matInto(v, 24, 12); for (let z = -12; z <= 12; z += 2) for (const s of [-1, 1]) v.set(s * 25, 0, z, "#e8d8b0"); return v; };
  /** The mat rolled up and tied with cord. */
  const rollVox = () => { const v = new Vox(); for (let x = -12; x <= 12; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(y, z); if (d > 4.3) continue; v.set(x, y, z, Math.abs(x) === 12 ? (Math.round(d) % 2 ? "#a88850" : "#d8bc88") : Math.abs(Math.abs(x) - 6) < 1 ? "#6a4426" : Math.floor((x + 60) / 3) % 4 === 0 ? "#a8583a" : (x + y + z) & 1 ? "#d8bc88" : "#c8a870"); } return v; };
  /** The bowl of wheat of the Byzantine anointing: a glass of oil and wine in the middle, seven candles standing in the wheat. */
  const bowlVox = () => {
    const v = jar([6, 7, 9, 11, 12.4, 13.2, 13.8, 14], (x, y, z, d, r) => (y === 7 || y === 0 ? LIGHT : y === 4 && Math.floor((Math.atan2(z, x) + 3.15) * 4) % 2 ? GOLD2 : x + z < -r * 0.6 ? "#e2b84a" : GOLD));
    for (let x = -13; x <= 13; x++) for (let z = -13; z <= 13; z++) { const d = Math.hypot(x, z); if (d < 13) v.set(x, d < 9 ? 7 : 6, z, pick(["#e0b860", "#d0a048", "#ecca78", "#c08c3a"], x, 2, z)); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.4, x = Math.round(Math.cos(a) * 9), z = Math.round(Math.sin(a) * 9); v.box(x, 7, z, x + 1, 19, z + 1, "#f6ecd0"); v.box(x, 20, z, x, 21, z, "#ffb03a"); v.set(x, 22, z, "#ffe08a"); }
    for (let y = 8; y <= 14; y++) for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const d = Math.hypot(x, z); if (d <= 3.3 && (d > 2.3 || y < 13)) v.set(x, y, z, d > 2.3 ? (y === 14 ? "#e8f4f8" : y < 12 ? "#d89a3a" : "#c8e0ea") : y < 11 ? "#9a2030" : "#e0b030"); }
    return v;
  };
  /** A wedding crown of the Byzantine churches: a gold band with stones, arches, a red cap and a cross. */
  const crownVox = (stone = "#b8263a") => {
    const v = new Vox();
    for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { const d = Math.hypot(x, z); if (d > 9.3) continue; const a = Math.round((Math.atan2(z, x) + Math.PI) / (Math.PI / 8)) % 16;
      if (d > 7.6) for (let y = 0; y <= (a % 2 ? 7 : 5); y++) v.set(x, y, z, y === 0 || y === 4 ? GOLD2 : y === 2 && a % 2 === 0 ? (a % 4 ? "#2f6ab0" : stone) : y > 5 ? LIGHT : GOLD);
      const h = Math.round(4 + Math.sqrt(Math.max(0, 72 - d * d)) * 0.75); if (d <= 7.6) { v.set(x, h, z, Math.abs(x) <= 1 || Math.abs(z) <= 1 ? GOLD : "#9a1f2c"); for (const q of [1, 2, 3]) if (h - q > 3) v.set(x, h - q, z, "#8a1a26"); } }
    v.box(-1, 11, -1, 1, 12, 1, LIGHT); v.box(0, 13, 0, 0, 18, 0, LIGHT); v.box(-2, 16, 0, 2, 16, 0, LIGHT); return v;
  };
  /** A gold wedding ring with a stone. */
  const ringVox = () => { const v = new Vox(); for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) { const d = Math.hypot(x, y); if (d <= 6.2 && d > 3.9) for (const z of [-1, 0]) v.set(x, y, z, x + y < -4 ? LIGHT : d > 5.6 ? GOLD2 : GOLD); } v.box(-1, 6, -1, 1, 8, 0, "#e8f4ff"); v.set(0, 9, 0, "#ffffff"); return v; };
  PROPS["wedding-ring"] = asProp(ringVox, 0.017);
  PROPS["stone-water-jar"] = asProp(stoneJarVox, 0.03); PROPS["gospel-book"] = asProp(gospelVox, 0.0165); PROPS["oil-flask"] = asProp(flaskVox, 0.018); PROPS["oil-stock"] = asProp(oilStockVox, 0.014);
  PROPS["sleeping-mat"] = asProp(matVox, 0.03); PROPS["anointing-bowl"] = asProp(bowlVox, 0.016); PROPS["wedding-crown"] = asProp(crownVox, 0.02);

  // ───────── hills, far houses and sky behind the towns of Galilee ─────────
  const country = (THREE, scene, houses = true) => {
    const far = fineLayer(0.4), sky = fineLayer(0.4);
    far.box(-36, -0.4, -30, 36, -0.05, 9, (x, y, z) => pick(["#cdbb8c", "#c4b080", "#d4c296"], x >> 2, 2, z >> 2));
    for (const [hx, hz, hw, hd, hh] of [[-17, -21, 12, 7, 7], [15, -23, 13, 7, 8.4], [0, -28, 17, 6, 6.6]]) {
      far.ball(hx, 0, hz, hw, hh, hd, (x, y, z) => (y % 3 === 0 ? "#b8b07c" : pick(["#9aa868", "#a4b070", "#90a060"], x >> 3, y, z >> 3)));
      for (let i = 0; i < 16; i++) { const a = hash(i, hw, 3) * 6.28, q = 0.2 + hash(i, hd, 5) * 0.62, x = hx + Math.cos(a) * hw * q, z = hz + Math.sin(a) * hd * q, y = hh * Math.sqrt(Math.max(0, 1 - q * q));
        if (i % 3 || !houses) far.ball(x, y + 0.5, z, 0.8, 0.9, 0.8, (p, b, c) => pick(["#6f8a54", "#7a9660", "#648048"], p, b, c));
        else { const w = 0.9, c = pick(["#ece0c4", "#e4d4b0", "#f0e8d4"], i, hw); far.box(x - w, y - 1, z - 0.8, x + w, y + 1.6, z + 0.8, c); far.box(x - w - 0.2, y + 1.6, z - 1, x + w + 0.2, y + 2, z + 1, "#c8b48a"); far.box(x - 0.2, y + 0.3, z + 0.8, x + 0.2, y + 1.1, z + 0.85, "#7a5a38"); } }
    }
    for (const [x, y, z, s] of [[-8, 11.5, -26, 1.1], [7, 13, -28, 1.3], [17, 11, -22, 1]]) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) sky.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, "#ffffff");
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.1;
    scene.add(land, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
  };

  // ───────── the house in Capernaum: through the roof ─────────
  SETS["capernaum-house"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a4d0f0");
    const A = fineLayer(0.05), HX = 3.8, WZ = -2.3, H = 2.45, RT = 2.7, RF = 0.35, HOLE = [-0.8, 0.8, -1.0, 0.12], MAT = [0, -0.42];
    country(THREE, scene);
    // the floor: trodden earth with flat stones, a step at the open front
    A.box(-HX - 0.3, -0.1, WZ - 0.3, HX + 0.3, 0, 3.4, (x, y, z) => { const u = ((x % 16) + 16) % 16, w = ((z + (Math.floor(x / 16) & 1) * 7) % 14 + 14) % 14; return u < 1 || w < 1 ? "#9a7c54" : pick(["#c4aa7c", "#bca074", "#ccb388", "#b4986a"], Math.floor(x / 16), Math.floor((z + (Math.floor(x / 16) & 1) * 7) / 14), 2); });
    // thick walls: plaster over field stones, bare stones showing low down and at the corners
    const wall = (along) => (x, y, z) => { const u = along === "x" ? x : z, bare = y < 9 + Math.round(hash(u >> 2, 1) * 5) || hash(u >> 3, y >> 3, 7) > 0.93; return bare ? ashlar(["#b8a27a", "#a8906a", "#c4b08a", "#9c8560"], along, 5, 9)(x, y, z) : pick(PLASTER, u >> 3, y >> 3, 4); };
    A.box(-HX - 0.3, 0, WZ - 0.3, HX + 0.3, H, WZ, wall("x")); for (const s of [-1, 1]) A.box(s < 0 ? -HX - 0.3 : HX, 0, WZ, s < 0 ? -HX : HX + 0.3, H, RF, wall("z"));
    // the doorway, and two small windows with wooden bars: real openings
    A.cut(1.85, 0, WZ - 0.4, 2.85, 1.75, WZ + 0.1); A.cut(-2.7, 1.2, WZ - 0.4, -2.0, 1.85, WZ + 0.1); A.cut(-0.4, 1.35, WZ - 0.4, 0.3, 1.95, WZ + 0.1);
    A.box(1.75, 0, WZ - 0.05, 1.85, 1.85, WZ + 0.05, "#6a4528"); A.box(2.85, 0, WZ - 0.05, 2.95, 1.85, WZ + 0.05, "#6a4528"); A.box(1.75, 1.75, WZ - 0.05, 2.95, 1.9, WZ + 0.05, "#7a5232");
    for (const [a, b, y0, y1] of [[-2.7, -2.0, 1.2, 1.85], [-0.4, 0.3, 1.35, 1.95]]) { for (let x = a + 0.1; x < b; x += 0.2) A.box(x, y0, WZ - 0.15, x + 0.05, y1, WZ - 0.1, "#7a5232"); A.box(a - 0.05, y0 - 0.1, WZ - 0.05, b + 0.05, y0, WZ + 0.1, "#8a5e38"); }
    // the roof: beams, a layer of reeds, packed clay on top, a low edge; and the hole the four friends dug
    const inHole = (x, z, m = 0) => x > HOLE[0] - m && x < HOLE[1] + m && z > HOLE[2] - m && z < HOLE[3] + m;
    for (let i = 0; i < 9; i++) { const x = -3.6 + i * 0.9; if (x > HOLE[0] && x < HOLE[1]) A.box(x - 0.07, H - 0.15, WZ, x + 0.07, H, HOLE[2], mix("#6a4528", 0.1)); else A.box(x - 0.07, H - 0.15, WZ, x + 0.07, H, RF + 0.1, mix("#6a4528", 0.1)); }
    A.box(-HX - 0.35, H, WZ - 0.35, HX + 0.35, H + 0.1, RF, (x, y, z) => pick(["#c8a860", "#b89850", "#d4b870", "#a88a44"], x, y, z >> 3));
    A.box(-HX - 0.35, H + 0.1, WZ - 0.35, HX + 0.35, RT, RF - 0.05, (x, y, z) => pick(EARTH, x >> 2, y, z >> 2));
    A.cut(HOLE[0], H - 0.2, HOLE[2], HOLE[1], RT + 0.3, HOLE[3]);
    for (let i = 0; i < 90; i++) { const s = hash(i, 3), t = hash(i, 5) * 1.0, side = i % 4, x = side < 2 ? (side ? HOLE[1] : HOLE[0]) + (side ? 1 : -1) * (0.02 + s * 0.12) : HOLE[0] + t * 1.6, z = side < 2 ? HOLE[2] + t * 1.1 : side === 2 ? HOLE[2] - 0.02 - s * 0.14 : HOLE[3] + s * 0.08; const r = 0.05 + hash(i, 9) * 0.07; if (!inHole(x, z, 0.0)) A.box(x - r / 2, RT, z - r / 2, x + r / 2, RT + r, z + r / 2, pick(["#c4a478", "#b79468", "#c8a860"], i, 2)); }   // broken clay and reeds round it
    for (const x of [-HX - 0.35, HX + 0.2]) A.box(x, RT, WZ - 0.35, x + 0.15, RT + 0.18, RF - 0.05, pick(PLASTER, 1, 2)); A.box(-HX - 0.35, RT, WZ - 0.35, HX + 0.35, RT + 0.18, WZ - 0.2, PLASTER[1]);
    scene.add(aside(A.mesh(THREE)));
    // the things of a home: a shelf with pots, jars, a niche lamp, herbs drying, a chest, a basket of bread, a woven rug
    const box = boxer(THREE, scene), jarv = jarVox();
    box(1.5, 0.05, 0.26, "#7a5232", -1.2 + 2.0, 1.05, WZ + 0.13); [["#a8623a", 0.25, 0.2], ["#c8a878", 0.55, 0.15], ["#8a5a3a", 0.85, 0.22], ["#b8844a", 1.2, 0.16]].forEach(([c, x, h], i) => { box(0.15, h, 0.15, c, x, 1.075 + h / 2, WZ + 0.14); box(0.09, 0.05, 0.09, c, x, 1.1 + h, WZ + 0.14); });
    put(THREE, scene, jarv, 0.04, -3.4, 0, -1.9, 0.3); put(THREE, scene, jarv, 0.032, -3.45, 0, -1.25, 1.2); put(THREE, scene, jarv, 0.036, 3.4, 0, -1.8, 2.0);
    for (let i = 0; i < 5; i++) { box(0.02, 0.16, 0.02, "#a08a5a", -3.2 + i * 0.32, 2.18, WZ + 0.1, { cast: false }); box(0.12, 0.2, 0.1, pick(["#7a9a5a", "#8aa86a", "#a88ac8", "#c89a4a"], i, 4), -3.2 + i * 0.32, 2.02, WZ + 0.1, { cast: false }); }
    fine.put(THREE, scene, "basket-bread", 3.35, 0, -0.95, { size: 0.026 });
    for (let i = 0; i < 34; i++) { const q = 0.03 + hash(i, 21) * 0.05; box(q, q * 0.7, q, pick(["#c4a478", "#b79468", "#c8a860", "#a88a44"], i, 5), -0.9 + hash(i, 22) * 1.8, q * 0.35, -1.0 + hash(i, 23) * 1.3); }   // clay and reeds that fell from the roof
    // the light that comes in with him, through the hole
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.5, H, 1.0), new THREE.MeshBasicMaterial({ color: "#fff4c8", transparent: true, opacity: 0.1, depthWrite: false })); beam.position.set(0, H / 2, -0.44); beam.userData.ignoreBounds = true; scene.add(beam);
    // the mat on its four ropes
    const mat = new THREE.Group(), mm = matVox().mesh(THREE, 0.0265); mat.add(mm); mat.position.set(MAT[0], 0, MAT[1]); scene.add(mat);
    const HANDS = [[-0.62, -1.18], [-1.05, -0.2], [0.62, -1.18], [1.05, -0.2]], TOP = RT + 0.34;
    const ropes = HANDS.map(([hx, hz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1, 0.03), new THREE.MeshLambertMaterial({ color: "#b89a62" })); scene.add(m); return { m, hx, hz, cx: Math.sign(hx) * 0.62, cz: MAT[1] + (hz < -0.4 ? -0.28 : 0.28) }; });
    const marks = {
      jesus: { pos: [-1.25, 0, -0.55], face: 1.0 }, mat: { pos: [MAT[0], 0, MAT[1]], face: Math.PI / 2 }, up: { pos: [0.1, 0, 0.1], face: -0.35 }, out: { pos: [0.95, 0, 1.6], face: 0.4 },
      "roof-1": { pos: [-0.62, RT, -1.5], face: 0.25 }, "roof-2": { pos: [-1.36, RT, -0.35], face: 1.2 }, "roof-3": { pos: [0.62, RT, -1.5], face: -0.25 }, "roof-4": { pos: [1.36, RT, -0.35], face: -1.2 },
      ...Object.fromEntries([[-2.35, -1.5], [-3.1, -0.45], [-2.3, 0.45], [1.25, -1.45], [2.35, -2.95], [1.95, -0.95], [2.85, -0.2], [2.1, 0.55]].map(([x, z], i) => [`c${i + 1}`, { pos: [x, 0, z], face: toward(x, z, i === 4 ? 1.6 : 0, i === 4 ? 0 : -0.45) }])),
    };
    let down = 0, gone = 0;
    const place = () => {
      const y = 0.03 + (1 - smooth(down)) * (RT + 0.02); marks.mat.pos[1] = y + 0.03; mat.position.y = y; mat.visible = gone < 0.5;
      for (const r of ropes) { const a = new THREE.Vector3(r.cx, y + 0.02, r.cz), b = new THREE.Vector3(r.hx, TOP, r.hz), d = b.clone().sub(a); r.m.position.copy(a).addScaledVector(d, 0.5); r.m.scale.y = d.length(); r.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); r.m.visible = gone < 0.5; }
    };
    place();
    const held = { roll: heldVox(THREE, scene, rollVox(), 0.026) }; held.roll.userData.grip = [0, -0.05, 0.1];
    scene.add(new THREE.HemisphereLight("#fff8ec", "#a08a68", 0.82)); sun(THREE, scene, "#fff0cc", 0.52, [1.6, 10, 6.5], [0, 0, -0.6], 6);
    const fill = new THREE.PointLight("#ffe8c0", 0.55, 9, 1.2); fill.position.set(0, 1.7, 2.8); scene.add(fill);
    return { marks, held,
      solids: [[-3.4, -1.9, 0.6, 0.6, 0.8], [3.4, -1.8, 0.6, 0.6, 0.8], [3.35, -0.95, 0.4, 0.4, 0.3]], solidNames: ["a jar", "a jar", "the bread basket"],
      shots: { wide: { pos: [0.1, 2.75, 7.9], look: [0, 1.78, -0.6] }, roof: { pos: [0.25, 4.9, 3.3], look: [0, 2.75, -0.6] }, forgive: { pos: [0.5, 1.7, 3.4], look: [-0.35, 0.62, -0.5] }, "forgive-card": { pos: [0.6, 1.9, 4.1], look: [0.25, 1.25, -0.5] }, up: { pos: [0.3, 1.7, 4.4], look: [0.0, 0.78, -0.4] } },
      parts: { "mat.down": { fade: 5, set(k) { down = k; place(); } }, "mat.gone": { fade: 0.2, set(k) { gone = k; place(); } } },
      tick() { putBack(held); } };
  };

  // ───────── the sick by the lake ─────────
  SETS["healing-shore"] = function (THREE, scene, opts) {
    const base = (SETS["tobias-road"] || SETS["beatitude-hill"] || SETS["galilee-day"])(THREE, scene, { ...opts, path: false, back: 1.4, keep: [[2.35, -1.75, 1.05], [3.55, -1.05, 0.5], [1.2, -0.5, 0.4], [3.1, -0.85, 0.35], [1.4, -2.6, 0.5], [1.3, -1.9, 0.5], [2.6, -2.75, 0.5], [-0.35, -1.6, 0.5], [0.12, -2.95, 0.5], [3.95, -1.7, 0.5], [5.0, -2.1, 0.5], [3.45, -3.0, 0.5], [-1.3, -1.9, 0.5]] }), held = { flask: heldVox(THREE, scene, flaskVox(), 0.016) }, X = 2.35, Z = -1.75; held.flask.userData.grip = [0, 0.02, 0.13];
    put(THREE, scene, matVox(), 0.0265, X, 0.012, Z); const roll = rollVox(); put(THREE, scene, roll, 0.026, 3.55, 0.115, -1.05, 0.5); fine.put(THREE, scene, "basket", 1.2, 0, -0.5, { size: 0.022 }); fine.put(THREE, scene, "jug", 3.1, 0, -0.85, { size: 0.026, ry: 0.7 });
    for (const o of scene.children) if (o.isMesh && o.geometry?.parameters?.width < 0.08 && Math.abs(o.position.x - X) < 0.95 && Math.abs(o.position.z - Z) < 0.8) o.visible = false;   // no flowers through the mat
    const near = [[-0.35, -1.6], [0.12, -2.95], [3.95, -1.7], [5.0, -2.1], [3.45, -3.0], [-1.3, -1.9]];   // nobody hides a face
    return { ...base, held,
      marks: { ...base.marks, healer: { pos: [1.4, 0, -2.6], face: 0.6 }, anointer: { pos: [1.3, 0, -1.9], face: 1.25 }, "helper-2": { pos: [2.6, 0, -2.75], face: -0.1 }, "on-mat": { pos: [X, 0.045, Z], face: Math.PI / 2 }, "up-2": { pos: [X - 0.08, 0, Z + 0.15], face: -0.5 }, ...Object.fromEntries(near.map(([x, z], i) => [`near-${i + 1}`, { pos: [x, 0, z], face: toward(x, z, 2.1, -1.95) }])) },
      solids: [...(base.solids || []), [1.2, -0.5, 0.35, 0.35, 0.25]], solidNames: [...(base.solidNames || (base.solids || []).map(() => "something")), "a basket"],
      shots: { ...base.shots, heal: { pos: [1.8, 2.4, 4.0], look: [1.8, 0.75, -2.1] }, oil: { pos: [2.65, 1.9, 2.75], look: [2.6, 0.65, -2.0] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  // the kneeling confession, with room at the top right for a quote card
  SETS["kneeling-absolution"] = function (THREE, scene, opts) { const base = SETS["kneeling-confession"](THREE, scene, opts); return { ...base, shots: { ...base.shots, absolve: { pos: [1.75, 1.45, 2.7], look: [2.0, 0.75, -0.9] } } }; };

  // a child at his bed, seen from high enough that the bed does not hide his face
  SETS["sorry-prayer"] = function (THREE, scene, opts) { const base = SETS["bedtime-prayer"](THREE, scene, opts); return { ...base, shots: { ...base.shots, sorry: { pos: [-1.75, 2.35, 0.75], look: [0.35, 0.55, -0.85] } } }; };

  // ───────── the priest at the bedside ─────────
  SETS["anointing-room"] = function (THREE, scene, opts) {
    const base = SETS["sick-visit"](THREE, scene, { ...opts, sick: true }), held = { oil: heldVox(THREE, scene, oilStockVox(), 0.0125) };
    return { ...base, held: { ...base.held, ...held },
      marks: { ...base.marks, "priest-by": { pos: [0.0, 0, -1.4], face: -1.25 }, "near-bed": { pos: [0.02, 0, -0.55], face: -1.75 }, "near-2": { pos: [0.75, 0, 0.1], face: -1.9 }, "far-side": { pos: [-2.72, 0, -0.85], face: 1.75 } },
      shots: { ...base.shots, anoint: { pos: [-2.0, 1.95, 1.25], look: [-0.72, 0.72, -1.5] }, room: { pos: [1.0, 2.35, 3.7], look: [-0.75, 0.72, -1.0] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  // ───────── Holy Anointing in the Byzantine church ─────────
  SETS["anointing-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), box = boxer(THREE, scene), held = {}, SEATY = 0.21, BOOKY = 1.43, SX = 0.1, SZ = 0.45, TX = -1.75, TZ = 0.35, book = new THREE.Group(); let on = 0; book.add(gospelVox().mesh(THREE, 0.0165)); scene.add(book);
    // the table: a gold-edged cloth, the bowl of wheat with seven candles, a cross
    const L = fineLayer(0.025), W = 15, D = 11, TOPY = 28;
    for (let x = -W; x <= W; x++) for (let z = -D; z <= D; z++) { L.set(x, TOPY, z, Math.abs(x) >= W - 1 || Math.abs(z) >= D - 1 ? "#ecd9a0" : "#fbf6ea"); if (Math.abs(x) === W || Math.abs(z) === D) for (let y = 4; y < TOPY; y++) L.set(x, y, z, y < 7 ? GOLD : y === 9 ? LIGHT : (Math.abs(z) === D && ((Math.abs(x) <= 1 && y > 12 && y < 25) || (Math.abs(x) <= 4 && y > 18 && y < 21))) ? GOLD : (x + z) % 6 === 0 ? "#f0e8d2" : "#f8f2e4"); }
    const tbl = L.mesh(THREE); tbl.position.set(TX, 0, TZ); scene.add(tbl); const bowl = put(THREE, scene, bowlVox(), 0.016, TX, 0.725, TZ);
    const flames = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283 + 0.4; return box(0.026, 0.05, 0.026, "#ffc040", TX + (Math.round(Math.cos(a) * 9) + 0.6) * 0.016, 0.725 + 21.5 * 0.016, TZ + (Math.round(Math.sin(a) * 9) + 0.6) * 0.016, { cast: false, recv: false, emissive: new THREE.Color("#ff9a20") }); });
    // the chair for the sick, with a cushion and a carved back
    const C = fineLayer(0.03), wood = mix("#7a4e2c", 0.08); for (const x of [-12, 11]) for (const z of [-9, 8]) for (let y = 0; y < 5; y++) for (const a of [0, 1]) for (const b of [0, 1]) C.set(x + a, y, z + b, y === 1 ? GOLD2 : wood);
    for (let x = -12; x <= 12; x++) for (let z = -9; z <= 9; z++) { C.set(x, 5, z, wood); if (Math.abs(x) < 12 && Math.abs(z) < 9) C.set(x, 6, z, Math.abs(x) === 11 || Math.abs(z) === 8 ? GOLD : "#8a2a32"); }
    for (let y = 6; y < 36; y++) for (let x = -12; x <= 12; x++) if (Math.abs(x) > 10 || y > 32 || y === 16 || Math.abs(x) % 5 === 0) C.set(x, y, -10, y === 35 && Math.abs(x) > 10 ? GOLD : wood);
    const chair = C.mesh(THREE); chair.position.set(SX, 0, SZ); chair.rotation.y = -0.15; scene.add(chair);
    const fill = new THREE.PointLight("#fff0dc", 0.42, 7, 1.1); fill.position.set(0, 2.3, 3.6); scene.add(fill);
    return { ...base, held: { ...base.held, ...held },
      marks: { ...base.marks, sick: { pos: [SX, SEATY, SZ + 0.05], face: -0.15 }, "priest-g": { pos: [-0.98, 0, 0.72], face: 1.05 }, "priest-over": { pos: [SX - 0.03, 0.42, SZ - 0.72], face: 0 }, "priest-2": { pos: [1.0, 0, 0.05], face: -0.75 }, "kin-1": { pos: [1.75, 0, 0.75], face: -1.0 }, "kin-2": { pos: [2.85, 0, 0.95], face: -1.0 }, "kin-3": { pos: [-2.8, 0, 0.75], face: 0.95 }, "kin-4": { pos: [1.9, 0, -0.15], face: -0.6 }, "kin-5": { pos: [-2.75, 0, -0.1], face: 0.9 } },
      parts: { ...(base.parts || {}), "gospel.on": { fade: 1.8, set(k) { on = smooth(k); } } },
      solids: [...(base.solids || []), [TX, TZ, 0.78, 0.58, 1.1]], solidNames: [...(base.solidNames || []), "the oil table"],
      shots: { ...base.shots, anointing: { pos: [0.1, 2.15, 4.6], look: [0, 0.78, 0.0] }, gospel: { pos: [0.5, 2.35, 3.3], look: [0.05, 0.98, 0.2] }, oil: { pos: [-1.5, 1.6, 2.0], look: [-1.75, 0.85, 0.3] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); const p = on, q = 1 - p; book.position.set((TX + 0.12) * q + SX * p, 0.735 * q + (BOOKY - (Math.floor(idle / 0.6) % 2) * 0.0765) * p + Math.sin(p * Math.PI) * 0.35, (TZ + 0.42) * q + (SZ + 0.02) * p); book.rotation.y = -0.15 * p; book.visible = on > 0; flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 1.7) * 0.2; }); } };
  };

  // ───────── the two weddings today: the couple where we can see their faces ─────────
  SETS["wedding-west"] = function (THREE, scene, opts) {
    const base = SETS["latin-wedding"](THREE, scene, opts), held = { ring: heldVox(THREE, scene, ringVox(), 0.017) };
    const fill = new THREE.PointLight("#fff0dc", 0.4, 6, 1.1); fill.position.set(0, 2.0, 1.6); scene.add(fill);
    return { ...base, held: { ...(base.held || {}), ...held }, marks: { ...base.marks, bride: { pos: [-0.56, 0, -0.62], face: 0.62 }, groom: { pos: [0.56, 0, -0.62], face: -0.62 },
        ...Object.fromEntries([1, 2].flatMap((r) => ["b", "c", "d", "e"].map((k, i) => [`pew${r}-${k}`, { pos: [[-1.75, -0.85, 0.85, 1.75][i], 0, r * 1.1 - 0.315], face: Math.PI }]))) },
      shots: { ...base.shots, promise: { pos: [0.3, 2.15, 2.0], look: [0.62, 0.95, -0.9] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  /** The Byzantine crowning, seen from the icon screen. Part `crown.on` sets the two crowns on their heads; they go down with every bob. */
  SETS["crowning-day"] = function (THREE, scene, opts) {
    const base = SETS["east-crowning"](THREE, scene, opts), AT = [[-0.66, -0.42], [0.66, -0.42]], TABLE = [1.55, 0.77, -1.2]; let on = 0;
    const crowns = AT.map((_, i) => { const g = new THREE.Group(); g.add(crownVox(i ? "#b8263a" : "#2f8a5a").mesh(THREE, 0.031)); scene.add(g); return g; });
    const fill = new THREE.PointLight("#fff0dc", 0.55, 7, 1.1); fill.position.set(0.8, 2.2, -2.0); scene.add(fill);
    return { ...base, marks: { ...base.marks, bride: { pos: [-0.66, 0, -0.45], face: Math.PI - 0.15 }, groom: { pos: [0.66, 0, -0.45], face: Math.PI + 0.1 } },
      shots: { ...base.shots, faces: { pos: [2.0, 1.85, -2.75], look: [-0.15, 0.95, -0.35] }, crowned: { pos: [0.75, 1.75, -2.6], look: [0.05, 1.0, -0.3] } },
      parts: { ...(base.parts || {}), "crown.on": { fade: 2.4, set(k) { on = k; } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); const low = (Math.floor(idle / 0.6) % 2) * 0.075;
        crowns.forEach((g, i) => { const p = smooth(on * 1.25 - i * 0.25), x0 = TABLE[0] + (i ? 0.12 : -0.12), y1 = 1.225 - low; g.position.set(x0 + (AT[i][0] - x0) * p, TABLE[1] + (y1 - TABLE[1]) * p + Math.sin(p * Math.PI) * 0.45, TABLE[2] + (AT[i][1] - TABLE[2]) * p); g.scale.setScalar(0.4 + 0.6 * p); }); } };
  };

  // ───────── the wedding at Cana ─────────
  SETS["cana-wedding"] = function (THREE, scene, opts) {
    scene.background = new THREE.Color("#9fcdf0"); scene.fog = new THREE.Fog("#dfe8ee", 22, 60);
    const A = fineLayer(0.05), Z = -3.9, box = boxer(THREE, scene); country(THREE, scene);
    // the courtyard: worn paving, a ring of darker stone in the middle
    A.box(-6.6, -0.1, Z - 0.2, 6.6, 0, 3.8, (x, y, z) => { const n = 13, row = Math.floor(z / n), o = (row & 1) * 6, u = (((x + o) % n) + n) % n, w = ((z % n) + n) % n, d = Math.hypot(x, z + 18); if (d > 33 && d < 37) return pick(["#b87a5a", "#ac6e50", "#c08864"], x >> 2, z >> 2); return u === 0 || w === 0 ? "#b8a274" : pick(PAVE, Math.floor((x + o) / n), row, 3); });
    // the house: plaster over stone, an arched door, windows with shutters, an outside stair to the roof
    const wall = (x, y, z) => { const bare = y < 8 + Math.round(hash(x >> 2, 1) * 5) || hash(x >> 3, y >> 3, 9) > 0.95; return bare ? ashlar(["#c8b48c", "#b8a27a", "#d2c09a", "#ac9670"], "x", 5, 10)(x, y, z) : pick(["#f2e8d2", "#eee2c8", "#f5ecd8", "#eaddc0"], x >> 3, y >> 3, 4); };
    const solidWall = (x0, x1, h, zf) => { A.box(x0, 0, zf - 0.3, x1, h, zf, wall); A.box(x0 - 0.05, h, zf - 0.35, x1 + 0.05, h + 0.1, zf + 0.05, "#d8c49a"); for (let x = x0; x < x1 - 0.3; x += 0.6) A.box(x, h + 0.1, zf - 0.25, x + 0.35, h + 0.3, zf - 0.05, pick(PLASTER, Math.round(x * 5), 1)); for (let x = x0 + 0.3; x < x1; x += 0.6) A.box(x, h - 0.2, zf, x + 0.1, h - 0.1, zf + 0.15, "#6a4528"); };
    solidWall(-3.4, 3.4, 2.9, Z); solidWall(-6.6, -3.4, 2.1, Z + 0.35); solidWall(3.4, 6.6, 2.3, Z + 0.3);
    const opening = (cx, w, y0, h, zf, fillc) => { const r = w / 2; for (let x = A.r(cx - r); x < A.r(cx + r); x++) for (let y = A.r(y0); y < A.r(y0 + h); y++) { const X = (x + 0.5) * 0.05 - cx, Y = (y + 0.5) * 0.05 - (y0 + h - r); if (Y > 0 && Math.hypot(X, Y) > r) continue; for (let k = 1; k <= 3; k++) A.del(x, y, A.r(zf) - k); A.set(x, y, A.r(zf) - 4, fillc(x, y)); } 
      for (let k = 0; k <= 24; k++) { const a = Math.PI * k / 24, x = A.r(cx + Math.cos(a) * (r + 0.05)), y = A.r(y0 + h - r + Math.sin(a) * (r + 0.05)); for (const q of [0, 1]) A.set(x + Math.round(Math.cos(a) * q), y + Math.round(Math.sin(a) * q), A.r(zf), k % 3 ? "#d2b884" : "#c0a270"); } };
    opening(-2.35, 1.0, 0, 1.75, Z, (x, y) => ((x % 5) + 5) % 5 === 0 ? "#4e6a78" : y % 11 === 0 ? "#3f5a68" : "#5a7a8a"); for (const y of [0.7]) A.box(-2.02, y, Z - 0.15, -1.97, y + 0.1, Z - 0.1, GOLD);
    for (const [cx, y0, zf] of [[2.3, 1.05, Z], [-5.0, 0.95, Z + 0.35], [5.1, 1.0, Z + 0.3]]) { opening(cx, 0.6, y0, 0.8, zf, () => "#5a4634"); for (const s of [-1, 1]) A.box(cx + (s < 0 ? -0.65 : 0.4), y0, zf, cx + (s < 0 ? -0.4 : 0.65), y0 + 0.7, zf + 0.05, (x, y) => (y % 3 === 0 ? "#4a6a78" : "#6a8a98")); A.box(cx - 0.35, y0 - 0.1, zf, cx + 0.35, y0, zf + 0.15, "#c8a878"); for (let i = 0; i < 9; i++) A.box(cx - 0.35 + i * 0.08, y0, zf + 0.05, cx - 0.3 + i * 0.08, y0 + 0.05 + hash(i, 3) * 0.1, zf + 0.1, i % 2 ? pick(BLOOM, i, 2) : pick(LEAF, i, 2)); }
    for (let k = 0; k < 9; k++) A.box(3.5 + k * 0.28, 0, Z + 0.3, 3.8 + k * 0.28, 0.22 * (k + 1), Z + 0.85, (x, y, z) => (y === A.r(0.22 * (k + 1)) - 1 ? "#e4d4ae" : wall(x, y, z)));   // the stair
    // vines on the walls
    for (let i = 0; i < 900; i++) { const s = i % 3, x = s === 0 ? -6.5 + hash(i, 1) * 2.4 : s === 1 ? -0.95 + hash(i, 1) * 2.0 : -3.35 + hash(i, 1) * 0.7, y = 2.95 - hash(i, 2) ** 1.5 * (s === 1 ? 0.7 : 1.7), zf = s === 0 ? Z + 0.35 : Z; if (s === 0 && y > 2.15) continue; A.set(A.r(x), A.r(y), A.r(zf), hash(i, 7) > 0.72 ? pick(["#c84a8a", "#e070a8", "#b83a7a"], i, 5) : pick(LEAF, i, 6)); }
    scene.add(aside(A.mesh(THREE)));
    // the wedding canopy: four carved posts, a striped cloth with a fringe, garlands of flowers
    const K = fineLayer(0.04), CX = -1.3, CZ = -2.55, HW = 1.15, HD = 0.75, CH = 2.15;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let y = 0; y < 54; y++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (Math.abs(a) + Math.abs(b) < 2 || y % 13 < 2) K.set(K.r(CX + sx * HW) + a, y, K.r(CZ + sz * HD) + b, y % 13 < 2 ? GOLD : mix("#8a5a34", 0.08));
    for (let x = K.r(CX - HW - 0.1); x <= K.r(CX + HW + 0.1); x++) for (let z = K.r(CZ - HD - 0.1); z <= K.r(CZ + HD + 0.1); z++) { const u = (x * 0.04 - CX) / HW, y = K.r(CH) + 5 - Math.round(Math.abs(Math.sin(u * Math.PI)) * 3), st = Math.floor((x + 300) / 5) % 3, c = st === 0 ? "#b8323a" : st === 1 ? "#f6ecd4" : "#e8c060"; K.set(x, y, z, c); if (z === K.r(CZ + HD + 0.1)) for (let k = 1; k <= 5 + ((x + 300) % 5 === 2 ? 2 : 0); k++) K.set(x, y - k, z, k === 5 ? GOLD : c); }
    for (let i = 0; i < 260; i++) { const t = hash(i, 1), x = CX - HW + t * 2 * HW, y = CH - 0.08 - Math.sin(((t * 3) % 1) * Math.PI) * 0.22 + (hash(i, 3) - 0.5) * 0.1, z = CZ + HD + 0.16; K.set(K.r(x), K.r(y), K.r(z), i % 3 ? pick(LEAF, i, 2) : pick(["#ffffff", "#f0a0b8", "#e8574a", "#f0d060"], i, 4)); }
    for (const sx of [-1, 1]) for (let i = 0; i < 90; i++) { const a = i * 0.45, y = 0.3 + i / 90 * 1.75; K.set(K.r(CX + sx * HW + Math.cos(a) * 0.09), K.r(y), K.r(CZ + HD + Math.sin(a) * 0.09), i % 4 ? pick(LEAF, i, 3) : pick(["#ffffff", "#f0a0b8", "#e8574a"], i, 8)); }
    scene.add(K.mesh(THREE));
    box(2.2, 0.014, 1.5, "#a83a3a", CX, 0.007, CZ + 0.05, { cast: false }); box(2.0, 0.016, 1.3, "#d8a848", CX, 0.008, CZ + 0.05, { cast: false }); box(1.86, 0.018, 1.16, "#8a2a32", CX, 0.009, CZ + 0.05, { cast: false });   // the carpet
    // two tables of food at the sides
    const tableAt = (x, z, w, d) => { box(w, 0.06, d, "#7a4e2c", x, 0.52, z); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.07, 0.5, 0.07, "#5e3a1e", x + a * (w / 2 - 0.08), 0.25, z + b * (d / 2 - 0.08)); box(w - 0.1, 0.012, d + 0.03, "#f6eeda", x, 0.557, z, { cast: false }); for (const s of [-1, 1]) box(w - 0.1, 0.16, 0.012, "#f6eeda", x, 0.478, z + s * (d / 2 + 0.012), { cast: false }); box(w - 0.1, 0.02, 0.03, "#b8323a", x, 0.42, z + d / 2 + 0.02, { cast: false }); };
    tableAt(-3.9, -2.2, 2.2, 0.75); tableAt(3.75, -2.1, 2.2, 0.75);
    const T = 0.565, dish = (k, x, z, size = 0.019, ry = 0) => fine.put(THREE, scene, k, x, T, z, { size, ry });
    [["lamb", -3.9, -2.2, 0.024], ["bread", -4.6, -2.05, 0.02], ["grapes", -3.25, -2.05, 0.021], ["bowl-olives", -4.35, -2.42, 0.02], ["jug", -3.4, -2.42, 0.022], ["cup", -3.05, -2.35, 0.018], ["bread", -4.8, -2.4, 0.018], ["fish", 3.7, -1.95, 0.022], ["bowl-herbs", 4.3, -2.2, 0.02], ["bread", 3.1, -2.05, 0.02], ["grapes", 4.65, -1.95, 0.021], ["jug", 3.35, -2.35, 0.022], ["bowl-sauce", 4.0, -2.35, 0.02], ["cup", 2.85, -2.3, 0.018], ["cup", 4.55, -2.35, 0.018]].forEach(([k, x, z, s], i) => dish(k, x, z, s, i * 0.7));
    // lamps on lines across the yard, trees at the corners, pots of flowers
    const glows = []; for (const [x0, x1, y, z] of [[-6.2, -1.2, 2.45, -2.0], [1.2, 6.2, 2.45, -2.0]]) for (let i = 0; i <= 24; i++) { const t = i / 24, x = x0 + (x1 - x0) * t, Y = y - Math.sin(t * Math.PI) * 0.35; box((x1 - x0) / 24 + 0.02, 0.015, 0.015, "#6a5236", x, Y, z, { cast: false }); if (i % 5 === 2) { box(0.13, 0.05, 0.13, "#a8623a", x, Y - 0.16, z, { cast: false }); box(0.012, 0.13, 0.012, "#6a5236", x, Y - 0.07, z, { cast: false }); glows.push(box(0.05, 0.07, 0.05, "#ffc040", x, Y - 0.1, z, { cast: false, recv: false, emissive: new THREE.Color("#ffa020") })); } }
    put(THREE, scene, oliveVox(5), 0.085, -5.9, 0, -0.9, 0.4); put(THREE, scene, oliveVox(8), 0.075, 6.0, 0, -0.7, 1.4); for (const [x, s, h] of [[-4.6, 3, 62], [-6.1, 4, 54], [4.9, 6, 66], [6.0, 7, 56]]) put(THREE, scene, cypressVox(s, h), 0.085, x, 0, Z - 1.5, 0);
    for (const [x, z] of [[-2.95, -3.5], [0.3, -3.5], [3.0, -3.45]]) { box(0.3, 0.26, 0.3, "#b8683c", x, 0.13, z); box(0.34, 0.05, 0.34, "#a05a34", x, 0.27, z); for (let i = 0; i < 26; i++) box(0.05, 0.05, 0.05, i % 2 ? pick(LEAF, i, 3) : pick(["#e8574a", "#f0a0b8", "#ffffff", "#f0d060"], i, 9), x + (hash(i, 1) - 0.5) * 0.32, 0.32 + hash(i, 2) * 0.24, z + (hash(i, 3) - 0.5) * 0.32, { cast: false }); }
    // the six stone jars, with what is in them
    const JARS = opts?.jars === false ? [] : [[2.0, -0.45], [2.85, -0.5], [3.7, -0.4], [2.35, 0.35], [3.2, 0.32], [4.05, 0.4]], stone = stoneJarVox(), BLUE = new THREE.Color("#58ace8"), RED = new THREE.Color("#5e0c22");
    const tops = JARS.map(([x, z], i) => { put(THREE, scene, stone, 0.03, x, 0, z, i * 0.9); const lining = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.3, 0.42, 20, 1, true), new THREE.MeshLambertMaterial({ color: "#cfc5aa", side: THREE.DoubleSide })); lining.position.set(x + 0.015, 0.48, z + 0.015); scene.add(lining); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 20), new THREE.MeshLambertMaterial({ color: BLUE.clone(), emissive: new THREE.Color("#0c2438") })); m.position.set(x + 0.015, 0.29, z + 0.015); scene.add(m); return m; });
    let fillK = 0, wine = 0;
    const held = { pitcher: heldVox(THREE, scene, flaskVox(), 0.024), cup: heldVox(THREE, scene, fine.model("cup"), 0.02) }; held.pitcher.userData.grip = [0, -0.02, 0]; held.cup.userData.grip = [0, 0, 0];
    scene.add(new THREE.HemisphereLight("#ffffff", "#c8a878", 0.74)); sun(THREE, scene, "#ffeec4", 0.6, [3.0, 10, 6], [0, 0, -1.2], 8);
    const fill = new THREE.PointLight("#ffe8c0", 0.35, 9, 1.2); fill.position.set(0, 2.0, 2.6); scene.add(fill);
    const at = (x, z, tx, tz) => ({ pos: [x, 0, z], face: toward(x, z, tx, tz) });
    return { held,
      marks: { bride: { pos: [-1.86, 0.02, -2.35], face: 0.32 }, groom: { pos: [-0.77, 0.02, -2.35], face: 0.0 }, jesus: at(1.0, -0.75, 1.5, 0.9), mary: at(-0.1, -0.75, 0.5, 0.6), "servant-1": at(2.35, -1.33, 2.3, 0.6), "servant-2": at(3.28, -1.28, 3.0, 0.6), steward: at(-2.3, -0.3, -1.4, 1.4),
        g1: at(-3.05, -1.2, -1.3, -1.4), g2: at(-4.05, -1.05, -1.3, -0.8), g3: at(-3.35, -0.35, -1.0, 0.6), g4: at(0.6, -2.7, -0.4, -1.6), g5: at(1.75, -2.75, 0.4, -1.4), g6: at(-5.2, -0.95, -1.5, 0.2), g7: at(-4.3, -0.1, -1.5, 0.9), g8: at(2.6, -3.0, 0.8, -1.4) },
      solids: [[-3.9, -2.2, 2.2, 0.8, 0.8], [3.75, -2.1, 2.2, 0.8, 0.8], ...JARS.map(([x, z]) => [x, z, 0.72, 0.72, 0.78])], solidNames: ["a table", "a table", ...JARS.map(() => "a stone jar")],
      shots: { wide: { pos: [0.1, 2.5, 6.9], look: [0, 1.0, -1.3] }, couple: { pos: [-1.0, 1.55, 0.55], look: [-1.25, 0.95, -2.4] }, jars: { pos: [2.5, 2.55, 3.3], look: [2.6, 0.45, -0.35] }, ask: { pos: [0.6, 1.55, 1.9], look: [0.5, 0.75, -0.9] }, taste: { pos: [-1.75, 1.45, 2.1], look: [-2.2, 0.76, -0.4] } },
      parts: { "jars.fill": { fade: 5, set(k) { fillK = smooth(k); } }, "jars.wine": { fade: 2.6, set(k) { wine = smooth(k); } } },
      tick(t, idle) { putBack(held); glows.forEach((g, i) => { g.scale.y = 1 + Math.sin(idle * 8 + i * 2.1) * 0.18; }); tops.forEach((m, i) => { m.position.y = 0.3 + fillK * 0.37 + Math.sin(idle * 1.8 + i) * 0.003; m.material.color.copy(BLUE).lerp(RED, wine); m.material.emissive.set(wine > 0.5 ? "#2a040c" : "#0c2438"); }); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
