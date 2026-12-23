// "Clean Monday and Great Lent" (celebrate-3d 30, Dec 2026). Loaded after lent-easter.js, sacraments.js and icon-screen.js.
//   SETS["forgiveness-vespers"] the Byzantine church on the evening of Forgiveness Sunday, seen from beside the icon screen, so that we look at
//                               everyone's faces: violet cloths, dusk in the windows, tall candles. Marks: priest-v, dad-v → dad-turn, son-v → son-turn,
//                               sis-a → sis-a-turn, sis-b → sis-b-turn, back-1, back-2 → back-1-turn…, back-3. Shots: enter, card (room for the quote), faces.
//   SETS["clean-kitchen"]       a scrubbed Byzantine kitchen on a spring morning: icon corner with an embroidered cloth, open window, tiled oven,
//                               a table with the food of the Great Fast. Marks: mom-k, bro, sis-k, dad-k. Held: beans (lies on the table), apple.
//                               Shots: wide, table. 
//   SETS["fast-prayer"]         the Byzantine church on a weekday of the Great Fast, with room for everyone to bow to the ground.
//                               Marks: priest-w, w1…w6. Shots: wide, card (room for the quote), bow (from in front of them, by the left wall).
//   SETS["presanctified"]       the same church in the evening at Holy Communion (sacraments.js `communion-east`), in violet, by candlelight.
//                               Held: chalice, red-cloth. Marks: cloth-l, line-1…5. Shot: gifts.
//   PROPS: bean-bowl, olive-bowl, apple-bowl, lent-loaf, scrub-bucket, each with a .vox for the Drawings checklist.
// The bows are poses of the sheets `*-prostrate-poses` (tools/char-variation.py): kneel, bless (hands down), peek (forehead on the floor), sit (a low bow, standing).
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels || !root.LessonCore.SETS["communion-east"]) return;   // load how-we-live and sacraments before this kit
  const { SETS, PROPS, Vox } = root.LessonCore, { fineLayer, aside, mix, pick, heldVox, putBack, boxer, sun, asProp, hash, LEAF } = root.LessonCore.voxels;
  const at = (x, z, face = Math.PI, y = 0) => ({ pos: [x, y, z], face }), mod = (a, n) => ((a % n) + n) % n, TURN = Math.PI / 2;
  const GOLD = "#d4a436", GOLD2 = "#a87c20", LIGHT = "#f0c860";

  // ───────── the food of the Great Fast, and a bucket ─────────
  /** A round clay bowl: a foot, a curved wall, a painted band. */
  const bowl = (v, R, H, clay, band) => { for (let y = 0; y < H; y++) { const r = y === 0 ? R * 0.5 : R * Math.sqrt(0.32 + 0.68 * (y / (H - 1))); for (let x = -R - 1; x <= R + 1; x++) for (let z = -R - 1; z <= R + 1; z++) { const d = Math.hypot(x, z); if (d > r + 0.2 || (y > 1 && d < r - 1.6 && y > H - 3)) continue; v.set(x, y, z, y === H - 1 ? clay[1] : y === H - 3 ? (mod(Math.round(Math.atan2(z, x) * 7), 3) ? band : clay[1]) : pick(clay, x >> 1, y >> 1, z >> 1)); } } };
  const beanVox = () => {
    const v = new Vox(); bowl(v, 11, 9, ["#b8623a", "#c87048", "#ae5a34"], "#f4e2b8");
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { const d = Math.hypot(x, z); if (d > 9.6) continue; const h = 7 + Math.round(2.6 * (1 - (d / 10) ** 2)); for (let y = 6; y <= h; y++) v.set(x, y, z, "#7a3a24"); const c = ["#f2e8d4", "#a8442e", "#8a3424", "#e8d8b4", "#6a2a1e"][Math.floor(hash(x >> 1, z >> 1, 3) * 5)]; if (hash(x, z, 8) > 0.22) v.set(x, h + (hash(x >> 1, z >> 1, 6) > 0.6 ? 1 : 0), z, c); }
    for (const [x, z] of [[-3, 1], [-2, 1], [-2, 2], [4, -3], [5, -3], [1, -5]]) v.set(x, 11, z, "#5a9a3e");                                   // a little parsley
    return v;
  };
  const oliveVox = () => {
    const v = new Vox(); bowl(v, 8, 7, ["#e8dcc0", "#f2e8d0", "#ded0b0"], "#3f7a9a");
    for (const [x, z, y, k] of [[-4, -3, 6, 0], [0, -4, 6, 1], [4, -2, 6, 0], [-5, 1, 6, 1], [-1, 0, 7, 0], [3, 2, 6, 1], [-2, 4, 6, 0], [2, 5, 6, 0], [1, 1, 8, 1], [-3, 2, 7, 1], [2, -2, 7, 0]]) { const C = k ? ["#4a3a5a", "#5a486c"] : ["#7a8a3a", "#8c9c48"]; for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) v.set(x + a, y + b, z + c, a === 0 && b === 1 ? C[1] : C[0]); v.set(x + 2, y + 1, z + 1, k ? "#7a6a90" : "#b83a2a"); }
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) <= 6) v.set(x, 5, z, "#5a6a2c");
    return v;
  };
  const appleInto = (v, x0, y0, z0, r, c) => { for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, y * 1.08, z); if (d > r + 0.2 || (y > r - 2 && Math.hypot(x, z) < 1.2)) continue; v.set(x0 + x, y0 + r + y, z0 + z, x < -1 && y > 0 && z > 0 && d > r - 0.9 ? c[2] : hash(x, y >> 1, z) > 0.8 ? c[1] : c[0]); } v.box(x0, y0 + r * 2 - 1, z0, x0, y0 + r * 2 + 1, z0, "#5a3a20"); v.box(x0 + 1, y0 + r * 2 + 1, z0, x0 + 2, y0 + r * 2 + 1, z0, "#5a9a3e"); };
  const RED = ["#d03a34", "#e05a44", "#f08a78"], GREEN = ["#9ab83e", "#b0c850", "#d0e088"];
  const oneApple = () => { const v = new Vox(); appleInto(v, 0, 0, 0, 5, RED); return v; };
  const appleVox = () => {
    const v = new Vox();
    for (let y = 0; y < 7; y++) { const r = 11 + y * 0.45; for (let x = -15; x <= 15; x++) for (let z = -15; z <= 15; z++) { const d = Math.hypot(x, z); if (d > r || (y > 0 && d < r - 1.7)) continue; const a = Math.round(Math.atan2(z, x) * 9); v.set(x, y, z, y === 6 ? "#8a5a2c" : (a + y) & 1 ? "#c8924e" : "#b07c3c"); } }   // a woven basket
    [[-6, -4, 0], [5, -5, 1], [0, 5, 0], [-7, 4, 1], [7, 4, 0]].forEach(([x, z, k]) => appleInto(v, x, 2, z, 4, k ? GREEN : RED)); appleInto(v, 0, 8, -1, 4, RED); return v;
  };
  const loafVox = () => {
    const v = new Vox(); for (let x = -17; x <= 17; x++) for (let z = -13; z <= 13; z++) { if (Math.max(0, Math.abs(x) - 13) + Math.max(0, Math.abs(z) - 9) > 5) continue; v.set(x, 0, z, pick(["#c4925c", "#bb8952", "#cd9c67"], x >> 3, 0, z >> 1)); v.set(x, 1, z, pick(["#c4925c", "#bb8952", "#cd9c67"], x >> 3, 1, z >> 1)); }
    for (let x = -11; x <= 11; x++) for (let z = -9; z <= 9; z++) { const d = Math.hypot(x / 11.2, z / 9.2); if (d > 1) continue; const h = Math.round(9.5 * Math.sqrt(1 - d * d)); for (let y = 0; y <= h; y++) v.set(x, 2 + y, z, y === h ? ((Math.abs(x) === 3 || x === 0 ? 0 : 1) || Math.abs(z) > 6 ? pick(["#b8743a", "#c07c40", "#aa6a32"], x >> 1, y, z >> 1) : "#f0d8a0") : "#c88a4a"); }
    return v;
  };
  const bucketVox = () => {
    const v = new Vox(); for (let y = 0; y < 17; y++) { const r = 7.4 + y * 0.16; for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) { const d = Math.hypot(x, z); if (d > r || (y > 1 && d < r - 1.5 && y !== 13)) continue; const s = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 9)); v.set(x, y, z, d < r - 1.5 ? (hash(x >> 1, z >> 1) > 0.5 ? "#e8f4fa" : "#a8d4e8") : y === 3 || y === 12 ? "#8a929a" : ["#b07c48", "#a5723f", "#bb8852"][s % 3]); } }
    for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI; v.set(Math.round(Math.cos(a) * 10), 16 + Math.round(Math.sin(a) * 7), 0, "#6a7078"); }
    for (const [x, z, y] of [[-3, 1, 14], [2, -2, 14], [0, 3, 15], [4, 2, 14], [-1, -4, 14]]) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v.set(x + a, y, z + b, "#ffffff");
    v.box(8, 14, -2, 13, 21, 3, "#fbf6ea"); v.box(9, 6, 3, 13, 14, 4, (x, y) => (y % 4 === 0 ? "#4f86c8" : "#fbf6ea")); return v;                // a cloth over the edge
  };
  PROPS["bean-bowl"] = asProp(beanVox, 0.0165); PROPS["olive-bowl"] = asProp(oliveVox, 0.0165); PROPS["apple-bowl"] = asProp(appleVox, 0.0145); PROPS["lent-loaf"] = asProp(loafVox, 0.0155); PROPS["scrub-bucket"] = asProp(bucketVox, 0.021);

  // ───────── the church in the Great Fast ─────────
  const VIOLET = { "9a1c28": "#4a2a5a", "8a1822": "#543066" };
  /** A wall of the church made ready: narrow arched windows between the icons, an embroidered cloth over each lower icon, a red
   *  oil lamp before it. `wall`: left, right or back. Drawn flat (u along the wall, y up, d out from it) and turned to its place. */
  const dress = (THREE, scene, wall, evening, flames) => {
    const V = 0.025, L = fineLayer(V), G = fineLayer(V), g = new THREE.Group(), box = boxer(THREE, g), R = (a) => Math.round(a / V);
    const side = wall !== "back", icons = side ? [-1.6, 0.2, 2.0, 3.8] : [-2.55, 2.55], wins = side ? [-0.7, 1.1, 2.9, 4.75] : [-1.62, 1.62], W = side ? 0.8 : 0.9;
    if (wall === "left") { g.position.x = -3.9; g.rotation.y = Math.PI / 2; } else if (wall === "right") { g.position.x = 3.9; g.rotation.y = -Math.PI / 2; } else { g.position.z = 5.7; g.rotation.y = Math.PI; }
    const U = (a) => (wall === "right" ? a : -a);                                                                    // z along the wall, as seen from inside
    const stitch = (u, y) => { const i = mod(u, 10) - 5, j = y - 5; return y < 1 || y === 10 ? "#a8242c" : Math.abs(i) + Math.abs(j) < 2 ? "#4a2a5a" : Math.abs(i) + Math.abs(j) === 3 || (Math.abs(i) === 4 && Math.abs(j) < 2) ? "#c0303a" : null; };
    for (const a of icons) {
      const x = R(U(a)), top = R(1.15 + 1.2), half = R(W / 2) + 3;                                                    // the cloth: over the top, its two ends hanging at the sides
      for (let u = -half; u <= half; u++) { const q = Math.abs(u), edge = q > half - 5, y1 = top + 2 - Math.round((q / half) ** 2 * 4), y0 = edge ? R(1.42) : y1 - 4; for (let y = y0; y <= y1; y++) for (let d = 0; d < (edge ? 3 : 7); d++) if (edge || d > 4 || y === y1) L.set(x + u, y, d, edge && y - y0 < 12 ? stitch(u + 30, y - y0) || "#fdfaf2" : y === y1 - 3 && !edge ? "#c0303a" : "#fdfaf2"); }
      const ly = R(0.93); L.box(x * V - 0.02, ly * V + 0.02, 0, x * V + 0.02, ly * V + 0.06, 0.2, GOLD); for (let y = 0; y < 6; y++) for (let m = -3; m <= 3; m++) for (let n = -3; n <= 3; n++) if (Math.hypot(m, n) <= 1.6 + y * 0.32) L.set(x + m, ly + 2 + y, 9 + n, y < 1 ? GOLD2 : y === 5 ? LIGHT : pick(["#c02434", "#b01c2c"], m, y, n));
      flames.push(box(0.035, 0.075, 0.035, "#ffb347", (x + 0.5) * V, (ly + 9.4) * V, 9.5 * V, { cast: false, emissive: new THREE.Color("#ff9a2a") }));
    }
    for (const a of wins) {                                                                                          // a round-topped window in a carved frame, small panes
      const x = R(U(a)), w = side ? 9 : 8, y0 = R(1.35), y1 = R(2.55);
      for (let u = -w - 3; u <= w + 3; u++) for (let y = y0 - 3; y <= y1 + w + 3; y++) {
        const rr = y > y1 ? Math.hypot(u, y - y1) : Math.abs(u), inn = rr <= w && y >= y0; if (rr > w + 3) continue;
        if (!inn) { L.set(x + u, y, 0, "#a8763c"); L.set(x + u, y, 1, rr > w + 2 || y < y0 - 1 ? LIGHT : "#b98548"); if (y < y0) for (let d = 2; d < 5; d++) L.set(x + u, y, d, "#c99a5a"); continue; }
        if (u === 0 || mod(y - y0, 11) === 10) { L.set(x + u, y, 0, "#6a4424"); L.set(x + u, y, 1, "#7a5230"); continue; }
        const k = (y - y0) / (y1 + w - y0), star = evening && k > 0.45 && hash(x + u, y, 4) > 0.985;
        G.set(x + u, y, 0, star ? "#fff6d0" : evening ? ["#e88a5a", "#c86a72", "#8a5a94", "#5a5098", "#3e4488", "#303a78"][Math.min(5, Math.floor(k * 6))] : ["#fdf0c8", "#e8f2ec", "#cfe9f6", "#b8e0f6", "#a8d6f4", "#9ccef0"][Math.min(5, Math.floor(k * 6))]);
      }
    }
    const pane = G.mesh(THREE, { cast: false }); pane.material = new THREE.MeshBasicMaterial({ vertexColors: true }); g.add(L.mesh(THREE, { cast: false }), pane); g.position.y = 0.002; scene.add(g);
    if (!side) return; const warm = new THREE.PointLight("#ffc890", evening ? 0.4 : 0.3, 4.5, 1.2); warm.position.set(U(1.1), 1.9, 1.3); g.add(warm);
  };

  /** Violet cloths, the candle stand out of the way, tall candles by the icon screen, and dusk if it is evening. */
  const lenten = (THREE, scene, base, { evening = false, table = null, away = -5.05, tall = [[-1.45, -2.45], [1.45, -2.45]], walls = [] } = {}) => {
    const c = new THREE.Color();
    scene.traverse((o) => {
      if (o.isInstancedMesh && o.instanceColor) { let hit = false; for (let i = 0; i < o.count; i++) { o.getColorAt(i, c); const to = VIOLET[c.getHexString()]; if (to) { o.setColorAt(i, c.set(to)); hit = true; } } if (hit) { o.instanceColor.needsUpdate = true; if (o.material.emissive) o.material.emissive.set("#0c0612"); if (table) o.parent.position.set(table[0], 0, table[1]); } }
      if (o.isMesh && o.position.x > 1.2 && o.position.x < 2.05 && o.position.z > -2.2 && o.position.z < -1.65 && o.position.y > 0.3 && o.position.y < 1.3) o.position.x += away;
      if (evening && o.isMesh && o.material?.isMeshBasicMaterial) { if (o.geometry.type === "PlaneGeometry" && o.material.color.getHexString() === "ffe6a8") o.material.color.set("#4a5490"); if (o.geometry.type === "CylinderGeometry") o.visible = false; }
      if (evening && o.isSpotLight) o.intensity = 0.12;
      if (evening && o.isHemisphereLight) { o.color.set("#cdb8d8"); o.intensity = 0.46; }
      if (o.isPointLight && Math.abs(o.position.x - 1.65) < 0.01) o.position.x += away;
    });
    const V = 0.025, L = fineLayer(V), flames = [], box = boxer(THREE, scene);
    // tall brass candles on both sides of the royal doors
    for (const [x, z] of tall) {
      L.box(x - 0.15, 0, z - 0.15, x + 0.15, 0.05, z + 0.15, GOLD2); L.box(x - 0.1, 0.05, z - 0.1, x + 0.1, 0.1, z + 0.1, GOLD);
      for (let y = 4; y < 36; y++) { const r = y % 11 === 5 ? 2.6 : y % 11 === 4 || y % 11 === 6 ? 1.9 : 1.2; for (let a = -3; a <= 2; a++) for (let b = -3; b <= 2; b++) if (Math.hypot(a + 0.5, b + 0.5) <= r) L.set(L.r(x) + a, y, L.r(z) + b, a < -0.5 ? LIGHT : GOLD); }
      for (let a = -5; a <= 4; a++) for (let b = -5; b <= 4; b++) if (Math.hypot(a + 0.5, b + 0.5) <= 4.8) L.set(L.r(x) + a, 36, L.r(z) + b, GOLD);
      for (let y = 37; y < 52; y++) for (let a = -2; a <= 1; a++) for (let b = -2; b <= 1; b++) if (Math.hypot(a + 0.5, b + 0.5) < 2) L.set(L.r(x) + a, y, L.r(z) + b, y % 5 === 0 ? "#eadcae" : "#f6eccc");
      flames.push(box(0.045, 0.1, 0.045, "#ffb347", x, 1.35, z, { cast: false, emissive: new THREE.Color("#ff9a2a") }));
    }
    // violet cloths with a gold hem hanging under the two big icons beside the doors
    for (const x of [-1.675, 1.675]) for (let u = -17; u <= 17; u++) for (let y = 0; y < 13; y++) L.set(L.r(x) + u, 4 + y, L.r(-2.74) + (mod(u, 7) < 3 ? 1 : 0), y < 2 || y === 12 ? GOLD : (Math.abs(u) <= 1 && y > 3 && y < 11) || (Math.abs(u) <= 3 && (y === 7 || y === 8)) ? GOLD : pick(["#4a2a5a", "#543066", "#44264f"], u >> 1, y >> 1));
    for (const w of walls) dress(THREE, scene, w, evening, flames);
    scene.add(aside(L.mesh(THREE)));
    const glow = new THREE.PointLight(evening ? "#ffc890" : "#fff0dc", evening ? 0.62 : 0.46, 8, 1.1); glow.position.set(0.4, 2.3, 2.4); scene.add(glow);
    base.parts?.["church.candles"]?.set(1);                                    // the thin candles on their stand are lit
    const solids = base.solids.map((q, i) => (i === 0 ? [q[0] + away, ...q.slice(1)] : base.solidNames[i] === "the tetrapod" && table ? [table[0], table[1], ...q.slice(2)] : q));
    return { solids: [...solids, ...tall.map(([x, z]) => [x, z, 0.3, 0.3, 1.3])], solidNames: [...base.solidNames, ...tall.map(() => "a tall candle")],
      flicker(idle) { flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 8 + i * 2.1) * 0.16; }); if (evening) glow.intensity = 0.62 + Math.sin(idle * 6) * 0.02; } };
  };

  SETS["forgiveness-vespers"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), L = lenten(THREE, scene, base, { evening: true, table: [-2.9, -2.2], walls: ["left", "back"] });
    return { ...base, parts: {}, solids: L.solids, solidNames: L.solidNames,
      marks: { ...base.marks, "priest-v": at(-1.75, -0.8, 0.95),
        "dad-v": at(-2.7, 1.1), "son-v": at(-1.95, 2.0), "sis-a": at(-1.0, 0.75), "sis-b": at(-0.2, 1.65), "back-1": at(-0.5, 2.9), "back-2": at(0.35, 3.2), "back-3": at(-2.4, 3.6),
        // two by two, each turned a little toward us, so that both faces show
        "dad-turn": at(-2.7, 1.2, 1.21), "son-turn": at(-1.95, 2.1, -2.93), "sis-a-turn": at(-1.0, 0.85, 1.21), "sis-b-turn": at(-0.2, 1.75, -2.93), "back-1-turn": at(-0.6, 3.0, 1.75), "back-2-turn": at(0.35, 3.3, -2.85) },
      shots: { ...base.shots, enter: { pos: [3.5, 2.85, -2.5], look: [-0.85, 0.75, 0.75] }, card: { pos: [3.5, 2.3, -2.5], look: [-0.95, 1.33, 0.6] }, faces: { pos: [3.45, 2.65, -2.42], look: [-0.85, 0.62, 0.75] } },
      tick(t, idle, since, cast) { base.tick?.(t, idle, since, cast); L.flicker(idle); } };
  };

  SETS["fast-prayer"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), L = lenten(THREE, scene, base, { table: [2.6, -2.2], away: 1.85, walls: ["right", "back", "left"] });
    return { ...base, parts: {}, solids: L.solids, solidNames: L.solidNames,
      marks: { ...base.marks, "priest-w": at(0.45, -0.75),
        w1: at(2.6, 0.6), w2: at(-1.35, 0.95), w3: at(-0.25, 0.75), w4: at(1.0, 0.75), w5: at(0.4, 2.35), w6: at(1.75, 2.35) },
      shots: { ...base.shots, wide: { pos: [-3.4, 2.9, 5.2], look: [0.9, 0.45, -1.0] }, card: { pos: [-3.5, 1.95, -2.5], look: [0.5, 1.12, 0.9] }, bow: { pos: [-3.5, 2.2, -2.45], look: [0.35, 0.55, 1.0] } },
      tick(t, idle, since, cast) { base.tick?.(t, idle, since, cast); L.flicker(idle); } };
  };

  /** The red cloth held under the chin at Holy Communion, with a gold hem. */
  const clothVox = () => { const v = new Vox(); for (let x = -17; x <= 17; x++) for (let z = -8; z <= 8; z++) { const y = -Math.round(3.4 * (1 - (x / 17) ** 2)); v.set(x, y, z, Math.abs(z) === 8 || Math.abs(x) === 17 ? LIGHT : pick(["#b02434", "#a01e2e", "#ba2c3c"], x >> 1, z >> 1)); } return v; };
  SETS["presanctified"] = function (THREE, scene, opts) {
    const base = SETS["communion-east"](THREE, scene, opts), L = lenten(THREE, scene, base, { evening: true }), held = { "red-cloth": heldVox(THREE, scene, clothVox(), 0.0165) };
    held["red-cloth"].userData.grip = [0, -0.02, 0.09];
    return { ...base, parts: {}, solids: L.solids, solidNames: L.solidNames, held: { ...base.held, ...held },
      marks: { ...base.marks, "priest-g": at(-1.15, 0.05, 1.05), "cloth-l": at(-0.22, -0.4, 0.35), taker: at(0.62, 0.45, -1.25), "line-1": at(1.62, 0.8, -1.2), "line-2": at(2.35, 0.7, -1.2), "line-3": at(-2.7, 0.2, 1.0), "line-4": at(-2.4, -0.95, 0.9), "line-5": at(1.45, -0.7, -0.8), "line-6": at(-1.5, 1.15, 1.1) },
      shots: { ...base.shots, gifts: { pos: [0.2, 2.25, 5.4], look: [0.1, 0.9, -0.2] } },
      tick(t, idle, since, cast) { base.tick?.(t, idle, since, cast); putBack(held); L.flicker(idle); } };
  };

  // ───────── the clean kitchen ─────────
  SETS["clean-kitchen"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8dcf6"); scene.fog = new THREE.Fog("#cfeaf4", 16, 60);
    const Z = -2.8, X = 3.4, H = 3.6, a = 0.35, b = 2.05, Y0 = 1.05, Y1 = 2.3, A = fineLayer(0.05), P = fineLayer(0.025), OAK = ["#c4925c", "#bb8952", "#cd9c67", "#b37f49"];
    // floor of clean clay tiles, white walls, a sage-green board wall below with a painted border of leaves
    A.box(-X - 0.2, -0.05, Z - 0.2, X + 0.2, 0, 4.8, (x, y, z) => { const i = Math.floor(x / 10), j = Math.floor(z / 10); return mod(x, 10) === 0 || mod(z, 10) === 0 ? "#e2c8a4" : pick(["#d8896a", "#d08062", "#de9274", "#d48668"], i, j); });
    const face = (u, y, side) => (y === 0 || y === 1 ? "#6f9478" : y === 18 ? "#fbf8ee" : y < 18 ? (mod(u, 5) === 0 ? "#86aa8c" : pick(["#9cbf9f", "#97ba9a"], Math.floor(u / 5), 1, side)) : y === 20 || y === 24 ? "#c8483c" : y > 20 && y < 24 ? (mod(u, 8) === 0 && y === 22 ? "#e0b040" : mod(u + y, 8) < 2 || mod(u - y, 8) < 2 ? "#5a9a5a" : "#fbf6e8") : pick(["#fbf5e6", "#f8f1e0", "#fdf8ec"], u >> 2, y >> 2, side));
    A.box(-X - 0.2, 0, Z - 0.2, X + 0.2, H, Z, (x, y) => face(x, y, 0)); for (const s of [-1, 1]) A.box(s < 0 ? -X - 0.2 : X, 0, Z, s < 0 ? -X : X + 0.2, H, 4.8, (x, y, z) => face(z + 3, y, 1));
    const R = fineLayer(0.05); R.box(-X - 0.2, H, Z - 0.2, X + 0.2, H + 0.1, 4.8, "#f4ecd8"); for (const x of [-2.5, -0.9, 0.7, 2.3]) R.box(x, H - 0.2, Z, x + 0.2, H, 4.8, (p, y, z) => pick(OAK, 1, y, z >> 3));
    // the open window: white shutters folded back, a flower box, spring outside
    A.cut(a, Y0, Z - 0.3, b, Y1, Z + 0.1);
    for (const [x0, y0, x1, y1] of [[a - 0.1, Y0, a, Y1], [b, Y0, b + 0.1, Y1], [a - 0.15, Y1, b + 0.15, Y1 + 0.1]]) A.box(x0, y0, Z, x1, y1, Z + 0.05, "#ffffff"); A.box(a - 0.15, Y0 - 0.1, Z - 0.2, b + 0.15, Y0, Z + 0.2, (x, y) => (y === 20 ? "#ffffff" : "#ece6d8"));
    for (const s of [-1, 1]) { const g = new THREE.Group(), S = fineLayer(0.025), w = 0.78; S.box(0, 0, 0, w, Y1 - Y0 - 0.02, 0.04, (x, y) => { const e = x < 3 || x > 27 || y < 3 || y > 45 || Math.abs(y - 25) < 2 || Math.abs(x - 15) < 1; return e ? "#fdfdfa" : "#c4e4f2"; }); const m = S.mesh(THREE); m.scale.x = s < 0 ? -1 : 1; if (s < 0) m.material.side = THREE.DoubleSide; g.add(m); g.position.set(s < 0 ? a - 0.02 : b + 0.02, Y0 + 0.01, Z + 0.07); g.rotation.y = s < 0 ? 0.32 : -0.32; scene.add(g); }
    for (let i = 0; i < 9; i++) { const x = a + 0.12 + i * 0.185; P.ball(x, Y0 + 0.1, Z - 0.08, 0.08, 0.08, 0.07, (p, y, z) => pick(LEAF, p >> 1, y >> 1, z >> 1), 0.3); P.ball(x + 0.03, Y0 + 0.18, Z - 0.04, 0.05, 0.05, 0.05, ["#e8574a", "#fbf6ee", "#f0d060"][i % 3]); }
    const out = fineLayer(0.1); for (let x = -90; x < 130; x++) for (let z = -150; z < -32; z += 1) { const h = Math.round(2 + Math.sin(x * 0.05) * 3 + Math.max(0, (-z - 60) * 0.16) + Math.sin(z * 0.07 + x * 0.03) * 2.4); if (h > -4) for (let y = h - 1; y <= h; y++) out.set(x, y, z, pick(["#8cc460", "#82ba58", "#98ce6a", "#7ab252"], x >> 2, z >> 2)); }
    for (const [x, z, y] of [[0.9, -6.6, 0.3], [3.4, -8.4, 0.6], [-1.6, -9.0, 0.8]]) { out.box(x - 0.1, y, z - 0.1, x + 0.1, y + 1.5, z + 0.1, "#7a5232"); for (const [dx, dy, r] of [[0, 2.0, 0.85], [-0.6, 1.7, 0.6], [0.6, 1.75, 0.6]]) out.ball(x + dx, y + dy, z, r, r * 0.85, r, (p, q, w) => pick(["#fbe4ea", "#f6c8d6", "#ffffff", "#f2b4c8"], p, q, w), 0.25); }
    const om = out.mesh(THREE, { cast: false }); scene.add(om); for (const [x, y, z, s] of [[-1.5, 5.2, -22, 1], [6, 6.4, -26, 1.3]]) for (const [dx, dy, w] of [[0, 0, 2.6], [0.4, 0.5, 1.4], [-1.2, -0.1, 1.3]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w * s, 0.6 * s, 0.6), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false })); m.position.set(x + dx * s, y + dy * s, z + dx * 0.05); scene.add(m); }
    // the icon corner, left: the two icons under embroidered cloths, a red oil lamp, a shelf with palm willows and a prayer book
    const stitch = (u, y) => { const i = mod(u, 10) - 5, j = y - 5; return y < 1 || y === 10 ? "#a8242c" : Math.abs(i) + Math.abs(j) < 2 ? "#1e1a1a" : Math.abs(i) + Math.abs(j) === 3 || (Math.abs(i) === 4 && Math.abs(j) < 2) ? "#c0303a" : null; };
    const IX = [-1.62, -0.72], IY = 1.45; for (const [k, x] of IX.entries()) { const n = ["christ-icon", "theotokos-icon"][k]; if (PROPS[n]) { const i = PROPS[n](THREE, { spec: k ? { v: 0.0125 } : {} }).group; i.position.set(x, IY - 0.08, Z + 0.06); scene.add(i); }
      for (let u = -17; u <= 17; u++) { const q = Math.abs(u), top = P.r(IY + 1.04) - Math.round((q / 17) ** 2 * 4), end = q > 13 ? P.r(IY + 0.12) : top - 3; for (let y = end; y <= top; y++) P.set(P.r(x) + u, y, P.r(Z) + (q > 13 ? 1 : 7), (q > 13 && y - end < 11 ? stitch(u + 30, y - end) : y === top - 2 ? "#c0303a" : null) || "#fdfaf2"); if (q === 13 || q === 14) for (let w = 1; w < 8; w++) for (let y = top - 2; y <= top; y++) P.set(P.r(x) + u, y, P.r(Z) + w, "#fdfaf2"); } }
    const sx = (IX[0] + IX[1]) / 2; A.box(IX[0] - 0.4, IY - 0.15, Z, IX[1] + 0.4, IY - 0.1, Z + 0.3, (x, y, z) => pick(OAK, x >> 3, y, z >> 1)); P.box(IX[0] - 0.4, IY - 0.27, Z + 0.3, IX[1] + 0.4, IY - 0.1, Z + 0.325, (x, y) => stitch(x, y - P.r(IY - 0.27)) || "#fdfaf2");
    P.box(sx - 0.07, IY - 0.1, Z + 0.1, sx + 0.07, IY - 0.05, Z + 0.24, GOLD); P.ball(sx, IY + 0.03, Z + 0.17, 0.07, 0.08, 0.07, "#b8242e"); const flame = boxer(THREE, scene)(0.035, 0.08, 0.035, "#ffb347", sx, IY + 0.15, Z + 0.17, { cast: false, emissive: new THREE.Color("#ff9a2a") });
    P.box(IX[0] - 0.36, IY - 0.1, Z + 0.06, IX[0] - 0.24, IY + 0.075, Z + 0.24, "#7a4a9a");
    // the tiled oven, left wall, scrubbed white, with a pot; the sideboard under the window with plates standing in a row
    A.box(-X, 0, Z, -2.35, 1.0, Z + 1.0, (x, y, z) => { const i = mod(y % 8 === 0 ? 0 : (z === 55 ? 0 : 1) * (x + z), 8), j = mod(y, 8); return i === 0 || j === 0 ? "#dfe4e4" : (Math.floor(y / 8) & 1) === (Math.floor((x + z) / 8) & 1) && Math.abs(i - 4) + Math.abs(j - 4) < 3 ? (Math.abs(i - 4) + Math.abs(j - 4) < 1 ? "#e0b040" : "#4a86b0") : "#fbfdfc"; });
    A.box(-X, 1.0, Z, -2.3, 1.05, Z + 1.05, "#c8b89a"); A.box(-X, 1.05, Z, -2.6, H, Z + 0.7, (x, y, z) => pick(["#f6f0e0", "#f2ebd8"], x >> 2, y >> 2, z >> 2)); P.box(-3.05, 0.3, Z + 1.0, -2.65, 0.65, Z + 1.03, (x, y) => (x === P.r(-3.05) || x === P.r(-2.65) - 1 || y === 12 || y === 25 ? "#5a6066" : "#3a4046")); P.box(-2.95, 0.55, Z + 1.03, -2.75, 0.58, Z + 1.06, LIGHT);
    P.ball(-2.62, 1.2, Z + 0.85, 0.2, 0.17, 0.17, (x, y) => (y > P.r(1.29) ? "#d86048" : "#c84a38")); P.box(-2.65, 1.36, Z + 0.82, -2.59, 1.42, Z + 0.88, LIGHT);
    A.box(0.1, 0, Z, 2.4, 0.8, Z + 0.45, (x, y) => (mod(x - 2, 11) === 0 || y < 2 || y === 15 ? "#a87440" : mod(x - 2, 11) === 1 || mod(x - 2, 11) === 10 || y === 2 || y === 14 ? "#b98550" : pick(["#cf9f6c", "#c99866"], x >> 2, y >> 2))); A.box(0.05, 0.8, Z, 2.45, 0.85, Z + 0.5, "#e8d8b8"); for (let i = 0; i < 4; i++) P.box(0.4 + i * 0.55 + 0.07, 0.42, Z + 0.45, 0.4 + i * 0.55 + 0.12, 0.47, Z + 0.48, LIGHT);
    // copper pots on hooks, to the right of the window; a broom by the wall
    P.box(2.4, 2.32, Z, 3.3, 2.37, Z + 0.06, "#8a5a30"); [[2.62, 0.13], [2.98, 0.16]].forEach(([x, r]) => { P.box(x - 0.012, 2.05, Z + 0.05, x + 0.012, 2.32, Z + 0.08, "#a8663a"); P.ball(x, 1.95, Z + 0.08, r, r, 0.05, (p, y) => ((p + y) % 9 === 0 ? "#f0b078" : "#d08448")); });
    P.box(3.05, 0.35, Z + 0.1, 3.1, 1.75, Z + 0.15, "#c49a60"); P.box(2.92, 0.0, Z + 0.06, 3.22, 0.38, Z + 0.2, (x, y) => (y === 13 || y === 14 ? "#c8483c" : x % 2 ? "#e0c070" : "#d0ae5c"));
    // the table: a white linen cloth with red stitches along its edge
    const T = [-1.15, 1.15, -0.75, 0.15], TOP = 0.56; for (const x of [T[0] + 0.08, T[1] - 0.18]) for (const z of [T[2] + 0.08, T[3] - 0.18]) A.box(x, 0, z, x + 0.1, TOP - 0.05, z + 0.1, OAK[3]);
    P.box(T[0], TOP - 0.05, T[2], T[1], TOP, T[3], (x, y, z) => (mod(x, 12) === 0 && mod(z, 12) === 0 ? "#e8e0cc" : "#fdfaf0")); for (let y = 0; y < 11; y++) { for (let x = P.r(T[0]); x < P.r(T[1]); x++) P.set(x, P.r(TOP) - 13 + y, P.r(T[3]) - 1, stitch(x, y) || "#fbf6ea"); for (const e of [P.r(T[0]), P.r(T[1]) - 1]) for (let z = P.r(T[2]); z < P.r(T[3]); z++) P.set(e, P.r(TOP) - 13 + y, z, stitch(z, y) || "#fbf6ea"); }
    scene.add(aside(A.mesh(THREE)), P.mesh(THREE), aside(R.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#4a4030") } }), 2));
    const put = (name, x, z, ry = 0, y = TOP) => { const g = PROPS[name](THREE, {}).group; g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
    put("lent-loaf", 0.74, -0.42, 0.3); put("olive-bowl", 0.24, -0.05); put("apple-bowl", -0.7, -0.24); put("scrub-bucket", 2.78, -1.75, -0.4, 0);
    const held = { beans: heldVox(THREE, scene, beanVox(), 0.0165, [-0.16, TOP + 0.003, -0.42]), apple: heldVox(THREE, scene, oneApple(), 0.0165) }; held.beans.userData.back = true; held.beans.userData.grip = [0, -0.02, 0]; held.apple.userData.grip = [0.04, 0, 0.03];
    scene.add(new THREE.HemisphereLight("#fff8ea", "#c8a888", 0.72)); sun(THREE, scene, "#ffedc8", 0.42, [3.2, 8, 5], [0, 0, -0.8], 5); const day = new THREE.PointLight("#fff0cc", 0.2, 5, 1.2); day.position.set(1.2, 1.9, Z + 0.9); scene.add(day);
    return {
      held, marks: { "mom-start": at(0.35, -1.95, -0.3), "mom-k": at(-0.1, -1.25, 0), bro: at(1.72, 0.12, -0.35), "sis-k": at(2.52, 0.25, -0.75), "dad-k": at(-1.7, -0.6, 0.8) },
      solids: [[0, -0.3, 2.3, 0.9, 0.56], [-2.87, Z + 0.5, 1.05, 1.0, 1.05], [1.25, Z + 0.23, 2.3, 0.45, 0.85], [2.78, -1.75, 0.45, 0.45, 0.5]], solidNames: ["the table", "the oven", "the sideboard", "the bucket"],
      shots: { wide: { pos: [0.6, 2.45, 4.5], look: [0.25, 1.02, -1.0] }, table: { pos: [0.6, 2.2, 3.85], look: [0.56, 0.82, -0.7] } },
      tick(t, idle) { putBack(held); flame.scale.y = 1 + Math.sin(idle * 9) * 0.15; },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
