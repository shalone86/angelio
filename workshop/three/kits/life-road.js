// Which Way, Lord? (Dec 26, 2026; docs/wip/vocation-adventure-scenes.md): the game's own places. His wife's idea, his picks:
// roads seen from above at a slant, everything else like the lessons. Loaded after town.js, constantine-free.js and how-we-live.js.
//   SETS["life-road"]       a road through a meadow that splits in three: a cottage, a church, a town house at the ends. `church: west`: the
//                           village church in place of the domed one. Marks: start, middle, boy, girl, to-1…to-3 (walk there), end-1…end-3.
//                           Shot: wide. `iso`: how to see it slanted from above (an orthographic camera, the game's).
//   SETS["carpenter-shop"]  a carpenter's workshop: a bench, tools on the wall, planks, a cradle nearly done. Marks: master, maker, door, visitor.
//                           Shots: wide, bench.
//   SETS["soldier-camp"]    a soldiers' camp today, on a freezing night: two canvas tents, a fire in a barrel, crates, falling snow. Marks: guard,
//                           cold, fire-l, fire-r, pal-1, pal-2. Shots: wide, near.
//   PROPS["little-baby"]    the swaddled baby in his own family's colors: `skin`, `hair`.
//   SETS["gospel-ambo"], SETS["gospel-east"]: a deacon reads the Gospel: at the Latin church's ambo, and at the Gospel stand before the icon screen,
//                           both facing the people, the open book before him. Mark: reader, p1…p4 (the people). Shot: read.
//   SETS["hermit-forest"], ["hermit-cave"], ["hermit-desert"]   a hermit alone: Radonezh's woods, Benedict's cave, Anthony's desert. Options: `build: true`
//                           (he builds: parts home.chapel, home.roof, home.garden, each grows as its part goes 0 to 1), `night: true` (dark, stars, wind;
//                           parts night.lamp, night.visit: a bear, a raven, a lizard). Marks: hermit, g1…g3 (people who came). Shots: wide, near.
//   SETS["easter-village"]  the blessing of baskets (lent-easter.js) with a village round it; the church is a prop on mark `church`.
//   SETS["river-flood"]     a storm, a river rising, a church on a dry hill. Parts: river.rise, river.wall, river.boat. Marks: me, n, k1, k2, heap,
//                           wall-1, wall-2, foot, up-1…up-4, in-1, in-2. Shots: wide, hill, river.
//   PROPS: sandbag, hermit-garden, night-raven, sand-lizard, gospel-stand, work-bench, canvas-tent, fire-barrel, each with a .vox for the Drawings checklist.
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;   // load how-we-live before this kit
  const C = root.LessonCore, { SETS, PROPS, Vox } = C, { fineLayer, aside, mix, pick, sun, asProp, hash, toward, treeVox } = C.voxels;
  const mk = (x, z, face = 0, y = 0) => ({ pos: [x, y, z], face }), mod = (a, n) => ((a % n) + n) % n;
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o) => { const m = vox.mesh(THREE, size, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  // ───────── things ─────────
  const OAK = ["#b98650", "#c08d57", "#b07c47", "#c6945e"], DARK = ["#7a5230", "#825a36", "#734b2a"];
  const grain = (list, k = 0) => (x, y, z) => pick(list, (x + k) >> 3, y, z >> 1);
  /** The bench: thick top, four legs, a shelf, a wooden vise; on it a hand plane, a hammer, a mallet and curls of wood. 2.5 cm blocks. */
  const benchVox = () => {
    const v = new Vox(); v.box(-38, 19, -13, 37, 22, 12, grain(OAK)); v.box(-38, 17, -12, 37, 18, 11, grain(DARK));
    for (const x of [-35, 31]) for (const z of [-11, 7]) v.box(x, 0, z, x + 3, 16, z + 3, grain(DARK)); v.box(-34, 6, -9, 33, 7, 8, grain(DARK, 2));
    v.box(-30, 13, 13, -20, 20, 14, grain(OAK, 1)); v.box(-27, 16, 15, -26, 17, 18, "#8a94a2"); v.box(-30, 15, 19, -23, 18, 20, grain(DARK));   // the vise
    v.box(-12, 23, 2, 0, 24, 6, grain(DARK)); v.box(-10, 25, 3, -9, 28, 5, "#6a3f22"); v.box(-5, 25, 3, -4, 27, 5, "#8a94a2"); v.box(-3, 25, 3, -1, 27, 5, "#6a3f22");   // the plane
    v.box(8, 23, 4, 20, 23, 5, grain(OAK, 3)); v.box(20, 23, 2, 23, 25, 7, "#8a94a2");                                   // the hammer
    v.box(-20, 23, -8, 2, 24, -4, grain(["#dcb27a", "#d4a86e", "#e2ba84"]));                                             // the board he is planing
    for (let i = 0; i < 16; i++) { const x = -18 + Math.floor(hash(i, 3) * 40), z = -3 + Math.floor(hash(i, 8) * 14); v.box(x, 23, z, x + 1, 23, z, "#eccb94"); if (i % 3 === 0) v.set(x + 1, 24, z, "#f2d6a4"); }
    return v;
  };
  /** An army tent: olive canvas over a ridge, a lit open door with the flaps tied back, guy ropes and pegs. 6 cm blocks. */
  const canvasVox = () => {
    const v = new Vox(), T = ["#66703f", "#6c7644", "#5f693a", "#727c4a"], top = 26, W = 21, D = 24;
    for (let z = -D; z <= D; z++) for (let x = -W; x <= W; x++) {
      const h = Math.abs(x) >= W - 1 ? 9 : Math.round(top - (Math.abs(x) / W) * 13), end = Math.abs(z) === D, door = z === D && Math.abs(x) < 7 && true;
      for (let y = 0; y <= h; y++) { if (!(y >= h - 1 || end || Math.abs(x) >= W - 1)) continue; if (door && y < 17 - Math.max(0, Math.abs(x) - 4)) continue;
        v.set(x, y, z, y >= h - 1 && mod(z, 12) === 0 ? "#525c30" : pick(T, x >> 2, y >> 1, z >> 2)); }
    }
    for (const s of [-1, 1]) { for (let y = 0; y < 15; y++) v.box(s * 7, y, D + 1, s * (y > 8 ? 9 : 10), y, D + 1, pick(["#7c8652", "#748049"], y >> 1, s)); v.box(s * 7 + (s > 0 ? 0 : -3), 8, D + 2, s * 7 + (s > 0 ? 3 : 0), 8, D + 2, "#d8c79a");   // the flaps, tied back
      for (const z of [-20, 0, 20]) for (let k = 0; k < 9; k++) v.set(s * (W + 1 + k), 9 - k, z, "#c8b88e"); }
    v.box(0, 0, -D + 2, 0, top - 2, -D + 2, "#6a4a2a"); v.box(-6, 0, -8, 6, 0, D - 2, "#8a7a58"); v.box(3, 1, -14, 14, 4, -4, "#d8d0bc"); v.box(3, 5, -14, 7, 6, -10, "#f4f0e4"); v.box(8, 5, -14, 14, 5, -4, "#7a8450");   // a cot inside
    return v;
  };
  /** An old steel barrel with holes punched in it, for a fire. 3 cm blocks. */
  const barrelVox = () => {
    const v = new Vox(); for (let y = 0; y <= 20; y++) for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) { const d = Math.hypot(x, z); if (d > 8.3 || (d < 6.9 && y > 1)) continue; const a = Math.atan2(z, x), hole = y > 3 && y < 16 && mod(y, 5) < 2 && mod(Math.round(a * 8 / Math.PI), 4) === 0;
      v.set(x, y, z, hole ? "#ff9a3a" : mod(y, 7) === 6 ? "#54483f" : pick(["#6a5548", "#745c4c", "#5e4b40", "#7e5a42"], x >> 1, y >> 1, z >> 1)); }
    for (const [x, z, r] of [[-3, 0, 0], [2, 2, 1], [1, -3, 0]]) v.box(x - 2, 17, z - 1, x + 2, 20 + r, z + 1, grain(DARK)); return v;
  };
  PROPS["work-bench"] = asProp(benchVox, 0.025); PROPS["canvas-tent"] = asProp(canvasVox, 0.062); PROPS["fire-barrel"] = asProp(barrelVox, 0.03);

  // The baby in arms (pentecost.js), in his family's colors: `skin`, `hair`, `blanket`.
  if (PROPS["swaddled-baby"]?.vox) PROPS["little-baby"] = (THREE, { spec = {} } = {}) => {
    const v = PROPS["swaddled-baby"].vox(), to = { "#f2c9a4": spec.skin, "#8a5a34": spec.hair }, group = new THREE.Group();
    for (const c of v.m.values()) c[3] = to[String(c[3]).toLowerCase()] ?? c[3];
    const m = v.mesh(THREE, spec.v ?? 0.025); m.rotation.z = -0.2; m.position.set(-0.15, 0.17, 0.29); group.add(m);   // across both arms, as the lessons hold him
    group.userData.box = new THREE.Vector3(0.8, 0.3, 0.26); group.userData.grip = [0, -0.06, 0.02]; return { group };
  };

  /** The Gospel book lying open, tipped toward the reader: `tip` blocks higher at the people's side. Red cover, gold edge, two pages of writing, a ribbon. */
  const openBook = (v, y0, tip = 5) => {
    for (let x = -12; x <= 12; x++) for (let z = -8; z <= 8; z++) {
      const y = y0 + Math.round((z + 8) / 16 * tip), ax = Math.abs(x), edge = ax >= 11 || Math.abs(z) >= 8, up = ax === 0 ? 0 : ax < 3 ? 1 : 2;
      v.set(x, y, z, edge ? (ax >= 11 && Math.abs(z) >= 7 ? "#f0c860" : "#d4a436") : "#9a1f2c"); if (y > y0) v.set(x, y - 1, z, "#8a1a26"); if (edge || ax > 10 || Math.abs(z) > 7) continue;
      for (let k = 1; k <= up + 1; k++) v.set(x, y + k, z, k <= up ? "#e6d8b4" : ax < 2 ? "#e9dcbc" : (z & 1) && z > -6 && z < 6 && ax > 2 && ax < 10 && !((x * 3 + z * 5) % 7 === 0) ? "#6a4a36" : z === 6 && ax > 2 && ax < 6 ? "#b0222c" : "#fbf4e0");
    }
    for (let z = -7; z <= 3; z++) v.set(0, y0 + Math.round((z + 8) / 16 * tip) + 2, z, "#c8283a"); return v;
  };
  /** The stand the Gospel is read from: a carved wooden foot and post under a red and gold cloth, the book open on top. 2 cm blocks. */
  const gospelStandVox = () => {
    const v = new Vox(), R = ["#8f2430", "#87202c", "#982834"], G = "#d8ac3e", L = "#f0c860", H = 25;
    v.box(-12, 0, -9, 12, 1, 9, grain(DARK)); v.box(-10, 2, -7, 10, 3, 7, grain(OAK)); v.box(-3, 4, -3, 3, H, 3, grain(DARK)); v.box(-4, 11, -4, 4, 12, 4, grain(OAK, 2));
    for (let x = -13; x <= 13; x++) for (let z = -9; z <= 9; z++) { const y = H + Math.round((z + 9) / 18 * 5); v.set(x, y, z, pick(R, x >> 1, z >> 1)); v.set(x, y - 1, z, DARK[1]); }
    // the cloth hangs in front, a gold cross on it and a fringe
    for (let x = -11; x <= 11; x++) for (let y = 8; y <= H + 5; y++) { const fold = Math.cos(x * 0.9) > 0.72, hem = y <= 10 || Math.abs(x) >= 10; if (y === 8 && x & 1) continue;
      const cross = (Math.abs(x) <= 1 && y >= 14 && y <= 25) || (Math.abs(x) <= 4 && y >= 20 && y <= 22); v.set(x, y, 10, hem ? (y === 8 ? L : G) : cross ? L : fold ? "#7a1a26" : pick(R, x, y >> 1)); }
    return openBook(v, H + 1, 5);
  };
  PROPS["gospel-stand"] = asProp(gospelStandVox, 0.02);
  const FOLK = { p1: mk(-1.55, 1.05, 2.9), p2: mk(-0.75, 1.55, 3.05), p3: mk(0.95, 1.55, -3.05), p4: mk(1.75, 1.05, -2.9) };
  SETS["gospel-ambo"] = function (THREE, scene, opts) {
    const base = SETS["gospel-west"](THREE, scene, opts), r = base.marks.reader;                                   // the book lies open on the ambo already (latin.js)
    return { ...base, marks: { ...base.marks, ...FOLK, reader: { ...r, pos: [r.pos[0], r.pos[1] + 0.06, r.pos[2]] } }, shots: { ...base.shots, read: { pos: [0.75, 2.75, 0.1], look: [1.6, 1.25, -2.7] } } };
  };
  SETS["gospel-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, { ...opts, props: { ...opts?.props, stand: { mark: "tetrapod" } } }), z = -1.55;   // the Gospel stand in the place of the little icon table
    const A = fineLayer(0.05); A.box(-0.75, 0, z - 0.95, 0.75, 0.15, z + 0.4, (x, y, w) => (y > 1 ? (Math.abs(x + 0.5) > 13 ? "#d8ac3e" : pick(["#8f2430", "#87202c", "#982834"], x >> 1, w >> 1)) : pick(DARK, x >> 3, y, w >> 2))); scene.add(A.mesh(THREE));   // the ambo: one low step with a red carpet
    put(THREE, scene, gospelStandVox(), 0.02, 0, 0.15, z + 0.12);
    return { ...base, marks: { ...base.marks, ...FOLK, reader: mk(0, z - 0.42, 0, 0.15) }, shots: { ...base.shots, read: { pos: [0.75, 2.0, 1.1], look: [0.05, 0.85, -1.7] } } };
  };

  // Half a sandwich, to share (his cut-out food, learn-sandwich.vox): `{ kit: half-sandwich, model: learn-sandwich }`, held in a hand.
  PROPS["half-sandwich"] = (THREE, o) => {
    const { group: g } = PROPS.model(THREE, { ...o, spec: { ...o.spec, size: 0.22 / Math.max(...o.spec.vox.size) } }), group = new THREE.Group(); group.add(g); g.position.set(0, 0, 0);
    group.userData.box = new THREE.Vector3(0.2, 0.02, 0.2); group.userData.grip = [0, 0, 0]; return { group };
  };

  // ───────── the road ─────────
  const ROADS = [[[0, 26], [0, 0.6]], [[0, 0.6], [-7, 0.6]], [[0, 0.6], [0.3, -7.2]], [[0, 0.6], [8.2, 0.6]], [[8.2, 0.6], [8.2, -1.6]]];
  const toRoad = (x, z) => Math.min(...ROADS.map(([[a, b], [p, q]]) => { const t = Math.max(0, Math.min(1, ((x - a) * (p - a) + (z - b) * (q - b)) / ((p - a) ** 2 + (q - b) ** 2))); return Math.hypot(x - a - t * (p - a), z - b - t * (q - b)); }));
  SETS["life-road"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#8fc963"); scene.fog = null;
    scene.add(new THREE.HemisphereLight("#ffffff", "#a8b890", 0.74)); sun(THREE, scene, "#fff2d8", 0.6, [-6, 18, 14], [0, 0, 0], 15).shadow.camera.far = 60;
    const S = 0.25, G = fineLayer(S), F = fineLayer(0.1), n = 104;
    for (let i = -n; i < n; i++) for (let k = -n; k < n; k++) {
      const x = (i + 0.5) * S, z = (k + 0.5) * S, d = toRoad(x, z), r = hash(i, k), way = d < 0.92 + r * 0.22;
      G.set(i, -1, k, way ? pick(["#dcbc8a", "#d3b27e", "#e4c898"], i, k) : pick(["#86c25a", "#80bc54", "#8cc760", "#88c45c"], i >> 1, k >> 1));
      if (!way && d > 1.3 && r > 0.985) { const q = Math.round(x / 0.1), w = Math.round(z / 0.1); F.set(q, 0, w, "#4f9a3e"); F.set(q, 1, w, pick(["#ff6b6b", "#ffd34d", "#ffffff", "#c792ea"], i, k, 5)); }
    }
    scene.add(G.mesh(THREE, { cast: false }), F.mesh(THREE));
    const model = (slug, x, z, ry, size) => { const vox = opts.models?.[slug]; if (!vox) return; const { group } = PROPS.model(THREE, { spec: { vox, size, merged: true } }); group.position.set(x, 0, z); group.rotation.y = ry; scene.add(group); return group; }, homes = [];
    homes[0] = model("town-house-cottage", -8.9, 0.6, Math.PI / 2, 0.15);
    // built on all four sides (the village church was a front and one wall: "only partially built", his note, Dec 26)
    homes[1] = opts.church === "west" ? model("lesson-latin-parish", 0.3, -9.4, 0, 0.13) : model("lesson-domed-church", 0.3, -9.4, 0, 0.1);
    homes[2] = model("town-house-long", 8.2, -3.6, 0, 0.15);
    for (const [slug, x, z, s, r] of [["lesson-fir-tree", -4.6, -4.4, 0.055, 0], ["lesson-fir-tree", -6.2, -6.6, 0.06, 1], ["lesson-fir-tree", -5.3, -10.6, 0.055, 1], ["lesson-fir-tree", 5.9, -10.8, 0.055, 3], ["lesson-fir-tree", -9.4, -5.4, 0.06, 2], ["lesson-fir-tree", 12.4, -5.6, 0.055, 2],
      ["lesson-fruit-tree", -7.4, 5.2, 0.065, 0], ["lesson-fruit-tree", -9.0, -11.4, 0.07, 1], ["lesson-fruit-tree", 12.6, 1.8, 0.065, 2], ["lesson-fruit-tree", -3.6, 9.4, 0.065, 1], ["lesson-fruit-tree", 4.2, -2.6, 0.055, 1],
      ["lesson-birch-tree", -12.4, 4.4, 0.065, 2], ["lesson-birch-tree", 9.6, -11.6, 0.065, 1], ["lesson-birch-tree", -12, -1.8, 0.06, 0]]) model(slug, x, z, r, s);
    const C1 = Math.PI / 4;                                                     // facing whoever is looking
    return {
      marks: { start: mk(0, 7.4, Math.PI), middle: mk(0, 1.0, C1), boy: mk(-1.3, 2.2, C1), girl: mk(1.3, -0.4, C1), "to-1": mk(-5.6, 0.6, -Math.PI / 2), "to-2": mk(0.25, -5.4, Math.PI), "to-3": mk(8.2, -0.6, Math.PI) },
      shots: { wide: { pos: [15, 13.5, 15], look: [0, 0, -1] } }, far: 90, still: true,
      iso: { pos: [24, 20.5, 23], look: [0, 0.6, -1], half: 7.4, wide: 10.2, ends: [[-8.9, 4.4, 0.6], [0.3, 5.9, -9.4], [8.2, 4.4, -3.6]],
        homes: homes.map((g) => { if (!g) return null; g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g).expandByScalar(0.25); }) },   // a tap anywhere on a building takes its road (his note, Dec 26)
    };
  };

  // ───────── Easter in the village ─────────
  /** `basket-blessing` with a village round it (his note, Dec 26: "almost nothing there, just two trees"): houses, trees, a picket fence, tulips, hills,
      the church on its mark is the family's own. The holy water goes on for 16 seconds. */
  SETS["easter-village"] = function (THREE, scene, opts = {}) {
    const base = SETS["basket-blessing"](THREE, scene, opts), model = (slug, x, z, ry, size) => { const vox = opts.models?.[slug]; if (!vox) return; const { group } = PROPS.model(THREE, { spec: { vox, size, merged: true } }); group.position.set(x, 0, z); group.rotation.y = ry; scene.add(group); };
    model("town-house-cottage", -6.1, -5.8, 0.35, 0.13); model("town-house-tall", -9.6, -8.4, 0.3, 0.12); model("town-house-corner", 6.6, -6.2, -0.35, 0.12); model("town-house-twin-chimney", 10.4, -8.6, -0.3, 0.13);
    for (const [slug, x, z, s, r] of [["lesson-fir-tree", -4.2, -10.2, 0.05, 1], ["lesson-fir-tree", 4.4, -10.6, 0.05, 2], ["lesson-birch-tree", -7.7, -11, 0.055, 0], ["lesson-birch-tree", 7.8, -11, 0.055, 1], ["lesson-fruit-tree", -8.3, -4.6, 0.055, 1], ["lesson-fruit-tree", 8.9, -4.9, 0.055, 3]]) model(slug, x, z, r, s);
    const F = fineLayer(0.05), H = fineLayer(0.4); F.box(0.05, 0, -1.2, 0.95, 0.3, -0.45, (x, y, z) => (y > 4 ? pick(["#c9c2b2", "#d2cbbb", "#beb7a7"], x >> 2, z >> 2) : pick(["#a9a294", "#b2ab9d"], x >> 2, y >> 1, z >> 2)));   // the stone step the priest blesses from, so his arm is seen over the baskets
    for (const [a, b] of [[-8.8, -2.7], [2.7, 8.8]]) for (let x = a; x < b; x += 0.25) { F.box(x, 0, -3.35, x + 0.1, 0.5 + (Math.round(x * 4) % 2 ? 0 : 0.05), -3.3, "#f8f4ea"); F.box(x, 0.15, -3.4, x + 0.25, 0.2, -3.35, "#e6dfcc"); F.box(x, 0.35, -3.4, x + 0.25, 0.4, -3.35, "#e6dfcc"); }
    for (const [a, b] of [[-6.4, -2.7], [2.7, 6.6]]) for (let x = a, i = 0; x < b; x += 0.2, i++) { const z = -3.12 + hash(i, 2) * 0.16, h = 0.2 + hash(i, 5) * 0.1, c = ["#e8485a", "#f7c531", "#ffffff", "#e98ab8", "#a06ac8"][Math.floor(hash(i, a * 3) * 5)]; F.box(x, 0, z, x + 0.05, h, z + 0.05, "#4f8f45"); F.box(x - 0.05, h, z - 0.05, x + 0.1, h + 0.1, z + 0.1, c); F.box(x - 0.05, h + 0.1, z, x, h + 0.15, z + 0.05, c); F.box(x + 0.05, h + 0.1, z, x + 0.1, h + 0.15, z + 0.05, c); }
    for (let x = -70; x <= 70; x++) for (let k = 0; k < 2; k++) { const h = Math.round((k ? 5 : 3) + Math.sin(x * 0.1 + k * 2) * 1.7 + Math.sin(x * 0.27 + k) * 0.8); for (let y = -1; y <= h; y++) H.set(x, y, k ? -52 : -42, pick(k ? ["#a9cf96", "#b2d6a0", "#a0c88c"] : ["#8fc277", "#98ca80", "#87ba6e"], x >> 1, y)); }
    scene.add(aside(F.mesh(THREE)), H.mesh(THREE, { cast: false })); const water = base.parts["baskets.water"];
    return { ...base, parts: { ...base.parts, "baskets.water": { ...water, fade: 16 } }, shots: { ...base.shots, wide: { pos: [0.5, 2.0, 6.7], look: [0.12, 1.4, -2.0] } } };
  };

  // ───────── the river is rising ─────────
  /** A bag of sand, tied at one end. 2.5 cm blocks. */
  const bagVox = () => { const v = new Vox(), C1 = ["#cdb888", "#c4ae7c", "#d6c294"]; for (let x = -8; x <= 8; x++) for (let y = 0; y <= 5; y++) for (let z = -5; z <= 5; z++) if ((x / 8.6) ** 4 + ((y - 2.5) / 3.3) ** 4 + (z / 5.5) ** 4 <= 1) v.set(x, y, z, Math.abs(x) === 6 && y > 3 ? "#a8915e" : pick(C1, x >> 1, y >> 1, z >> 1)); v.box(9, 2, -1, 10, 3, 1, "#b8a270"); v.box(9, 1, -2, 9, 4, 2, "#8a6a40"); return v; };
  PROPS["sandbag"] = (THREE) => { const group = new THREE.Group(), m = bagVox().mesh(THREE, 0.025); m.position.y = -0.07; group.add(m); group.userData.box = new THREE.Vector3(0.44, 0.15, 0.27); group.userData.grip = [0, -0.02, 0.12]; return { group }; };
  PROPS["sandbag"].vox = bagVox;
  /** The watering can (lent-easter.js) as somebody carries it: the spout out and away from him, never toward his face (his note, Dec 26). */
  if (PROPS["watering-can"]) PROPS["can-in-hand"] = (THREE, o) => { const group = new THREE.Group(), g = PROPS["watering-can"](THREE, o ?? {}).group; g.rotation.y = -2.2; g.position.y = -0.12; group.add(g); group.userData.box = new THREE.Vector3(0.24, 0.24, 0.24); group.userData.grip = [0.03, -0.1, 0.02]; return { group }; };
  // folded coat and loaf, a little farther from the chest that holds them
  for (const [name, of, grip] of [["coat-in-hand", "warm-coat", [0, 0, 0.17]], ["loaf-in-hand", "lent-loaf", [0, 0, 0.18]]]) if (PROPS[of]) PROPS[name] = (THREE, o) => { const r = PROPS[of](THREE, o ?? {}); r.group.userData.grip = grip; return r; };
  /** The Latin wedding with the first two rows of pews cleared, so the guests stand on the floor and not in the wood. */
  SETS["wedding-guests"] = function (THREE, scene, opts) {
    const base = SETS["wedding-west"](THREE, scene, opts), row = (x, z) => Math.abs(x) > 0.36 && Math.abs(x) < 2.75 && z > -0.2 && z < 1.95;
    for (const o of [...scene.children]) if (o.isMesh && o.geometry.type === "BoxGeometry" && row(o.position.x, o.position.z) && o.position.y > 0.05 && o.position.y < 0.95) scene.remove(o);
    const keep = base.solids.map((q, i) => !(base.solidNames[i] === "a pew" && row(q[0], q[1]))); return { ...base, solids: base.solids.filter((_, i) => keep[i]), solidNames: base.solidNames.filter((_, i) => keep[i]) };
  };
  /** A village by a river in a storm. Parts: `river.rise` (the water comes up to the top of the bank), `river.wall` (three rows of sandbags, and the water stops
      behind them), `river.boat` (a boat comes to help). The church (`church: west`) stands dry on a hill on the left; walk to `foot`, then to `up-1`…`up-4`. */
  SETS["river-flood"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#7488a0"); scene.fog = new THREE.Fog("#8294a8", 10, 34); const S = 0.1, G = fineLayer(S), B = fineLayer(0.05);
    const soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, hill = (x) => soft((-1.9 - x) / 2.4), mid = (x) => -3.7 - Math.max(0, -x - 0.4) * 1.5, H = 1.1, rampY = (x) => H * Math.max(0, Math.min(1, (-1.9 - x) / 2.4));
    for (let i = -110; i < 110; i++) for (let k = -150; k < 55; k++) { const x = (i + 0.5) * S, z = (k + 0.5) * S, d = z - mid(x), lane = x < 4.6 && x > -4.7 && Math.abs(z + 0.25) < 0.75 + hash(i, k) * 0.1;
      let y = Math.abs(d) < 1.75 ? -7 : Math.abs(d) < 1.95 ? -3 : -1; if (d < -1.95) y = 1 + Math.round(Math.min(5, -d - 2) * 0.6); else if (d > 1.95) y = Math.round(rampY(x) / S) - 1;
      const c = Math.abs(d) < 1.95 ? pick(["#6a553c", "#735d42"], i, k) : lane ? pick(["#b39a70", "#aa9066", "#bca47a"], i >> 1, k >> 1) : pick(["#5c8f4c", "#558646", "#649852", "#5f924e"], i >> 1, k >> 1); for (let q = Math.max(-8, y - 3); q <= y; q++) G.set(i, q, k, q === y ? c : "#6a553c"); if (!lane && !(x < -4 && Math.abs(z) < 0.8) && Math.abs(d) > 2.1 && hash(i, k, 4) > 0.985) G.set(i, y + 1, k, "#4c7c3e"); }
    scene.add(G.mesh(THREE)); const model = (slug, x, y, z, ry, size) => { const vox = opts.models?.[slug]; if (!vox) return null; const { group } = PROPS.model(THREE, { spec: { vox, size, merged: true } }); group.position.set(x, y, z); group.rotation.y = ry; scene.add(group); return group; };
    model(opts.church === "west" ? "lesson-latin-parish" : "church-byzantine", -5.3, H, -2.9, 0.3, 0.085); model("town-house-cottage", 5.7, 0, -0.9, -0.5, 0.115); model("town-house-tall", 1.0, 0.3, -7.6, 0.1, 0.11); model("town-house-corner", 4.9, 0.35, -8.0, -0.15, 0.11);
    for (const [slug, x, y, z, s, r] of [["lesson-fir-tree", -1.6, 0.25, -10.4, 0.05, 0], ["lesson-fir-tree", 8.2, 0.3, -8.2, 0.055, 1], ["lesson-birch-tree", 3.1, 0.3, -10.6, 0.05, 2], ["lesson-fruit-tree", -7.6, H, -1.6, 0.05, 1], ["lesson-fir-tree", -8.4, H, -4.6, 0.05, 2]]) model(slug, x, y, z, r, s);
    // the water, with foam and leaves running down it
    const W = fineLayer(S), river = new THREE.Group(); for (let i = -110; i < 110; i++) for (let k = -150; k < 0; k++) { const x = (i + 0.5) * S, d = (k + 0.5) * S - mid(x); if (Math.abs(d) < 1.96) W.set(i, 0, k, pick(["#4a7390", "#446b87", "#527c99", "#4c7692"], (i + Math.round(Math.sin(k * 0.5) * 3)) >> 2, k >> 1)); } river.add(root.LessonCore.voxels.liveWater(THREE, W.mesh(THREE, { cast: false }), { deep: "#345a76", light: "#6a90aa", sky: "#a8bccc", sun: "#dfeaf2", flow: [0.9, 0.05], shine: 0.7 })); scene.add(river);
    const M = new THREE.Matrix4(), foam = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.03, 0.06), new THREE.MeshLambertMaterial({ color: "#c4dbe8" }), 44); foam.frustumCulled = false; river.add(foam);
    const RN = 170, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.22, 0.012), new THREE.MeshBasicMaterial({ color: "#d4e4f2", transparent: true, opacity: 0.55, depthWrite: false }), RN); rain.frustumCulled = false; rain.userData.ignoreBounds = true; scene.add(rain);
    // the wall: three rows of bags along the bank, and a heap to take them from
    const bag = bagVox(), rows = [0, 1, 2].map((r) => { const g = new THREE.Group(); for (let i = 0; i < 15 - r; i++) { const m = bag.mesh(THREE, 0.025); m.position.set(-1.35 + i * 0.43 + r * 0.215, 0, -1.52 + (i % 2) * 0.02); m.rotation.y = (hash(i, r) - 0.5) * 0.16; g.add(m); } g.position.y = r * 0.145; g.visible = false; scene.add(g); return g; });
    for (const [x, y, z, a] of [[3.35, 0, -0.55, 0.3], [3.8, 0, -0.62, -0.2], [3.55, 0, -0.25, 0.1], [3.55, 0.145, -0.5, 0.9]]) put(THREE, scene, bag, 0.025, x, y, z, a);
    const boat = new THREE.Group(); if (PROPS["lake-boat"]) boat.add(PROPS["lake-boat"](THREE, { spec: { mast: false } }).group); boat.scale.setScalar(0.62); scene.add(boat); boat.visible = false;
    const lamp = new THREE.PointLight("#ffc070", 0.9, 7, 1.3); lamp.position.set(-4.5, H + 1.3, -1.5); scene.add(lamp); B.box(-4.55, H, -1.75, -4.5, H + 1.2, -1.7, "#4a3a2c"); B.box(-4.6, H + 1.2, -1.8, -4.45, H + 1.4, -1.65, "#ffd890"); scene.add(B.mesh(THREE));
    scene.add(new THREE.HemisphereLight("#dbe6f4", "#6a7258", 0.72)); sun(THREE, scene, "#e4ecf8", 0.42, [-3.4, 8, 5.4], [0, 0, -0.8], 8);
    let rise = 0, wall = 0, come = 0;
    return { marks: { me: mk(0.35, -0.35, 0.1), n: mk(1.62, -0.42, -0.35), k1: mk(-0.66, -0.1, 0.4), k2: mk(-1.56, -0.4, 0.55), heap: mk(2.75, -0.3, -1.0), "wall-1": mk(-0.3, -0.75, 0.5), "wall-2": mk(2.8, -0.8, -0.4), foot: mk(-1.8, -0.2, -1.4), "foot-2": mk(-0.9, -0.1, -1.4), "foot-3": mk(0.08, -0.1, -1.4), "up-1": mk(-5.6, 0.05, 0.1, H), "up-2": mk(-6.65, -0.1, 0.25, H), "up-3": mk(-4.36, 0.1, -0.2, H), "up-4": mk(-7.55, 0.05, 0.35, H), "in-1": mk(4.6, 0.6, -1.2), "in-2": mk(3.0, 0.25, -0.8) },
      shots: { wide: { pos: [0.2, 2.1, 5.3], look: [0.1, 0.85, -1.6] }, hill: { pos: [-5.5, 2.7, 6.0], look: [-5.85, 1.75, -1.2] }, river: { pos: [0.7, 2.2, 3.9], look: [0.8, 0.45, -2.2] } },
      solids: [[1.65, -1.52, 6.4, 0.35, 0.5], [3.55, -0.45, 0.9, 0.6, 0.4], [5.7, -0.9, 2.6, 2.0, 2]], solidNames: ["the sandbags", "the heap of bags", "the house"],
      parts: { "river.rise": { fade: 9, set(v) { rise = v; } }, "river.wall": { fade: 6, set(v) { wall = v; } }, "river.boat": { fade: 6, set(v) { come = v; } } },
      tick(t, idle) {
        const top = -0.62 + soft(rise) * 0.46 + soft(wall * 1.5 - 0.5) * 0.36; river.position.y = top + Math.sin(idle * 1.4) * 0.012;
        for (let i = 0; i < 44; i++) { const x = mod(hash(i, 1) * 14 + idle * (1.1 + hash(i, 2) * 0.9), 14) - 3.2; foam.setMatrixAt(i, M.makeTranslation(x, 0.1, mid(x) + (hash(i, 3) - 0.5) * 3.2 + Math.sin(idle + i) * 0.05)); } foam.instanceMatrix.needsUpdate = true;
        rows.forEach((g, r) => { const k = soft(wall * 3.4 - r); g.visible = k > 0.01; g.scale.set(1, Math.max(0.01, k), 1); });
        const c = soft(come); boat.visible = come > 0.01; boat.position.set(7.8 - c * 5.6, top + 0.02 + Math.sin(idle * 1.9) * 0.03, -3.5); boat.rotation.set(Math.sin(idle * 1.6) * 0.03, Math.PI, Math.sin(idle * 1.3) * 0.04);
        for (let i = 0; i < RN; i++) rain.setMatrixAt(i, M.makeTranslation(-6 + hash(i, 1) * 12, 5 - mod(hash(i, 2) * 5 + idle * (3.4 + hash(i, 3)), 5), -6 + hash(i, 4) * 8.5)); rain.instanceMatrix.needsUpdate = true;
      } };
  };

  // ───────── the carpenter's workshop ─────────
  SETS["carpenter-shop"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8dcf6"); scene.fog = new THREE.Fog("#cfeaf4", 16, 50);
    const Z = -2.7, X = 3.5, H = 3.4, A = fineLayer(0.05), P = fineLayer(0.025), W = [-1.0, 1.05, 1.15, 2.35];
    A.box(-X - 0.2, -0.05, Z - 0.2, X + 0.2, 0, 4.8, (x, y, z) => (mod(x, 9) === 0 ? "#8a6a48" : pick(["#b4916a", "#ab8860", "#bc9a74"], Math.floor(x / 9), z >> 4)));   // floor boards
    const wall = (u, y) => (mod(y, 7) === 0 ? "#a67c50" : pick(["#cfa574", "#c99e6c", "#d5ad7e", "#c4986a"], u >> 4, Math.floor(y / 7)));
    A.box(-X - 0.2, 0, Z - 0.2, X + 0.2, H, Z, (x, y) => wall(x, y)); for (const s of [-1, 1]) A.box(s < 0 ? -X - 0.2 : X, 0, Z, s < 0 ? -X : X + 0.2, H, 4.8, (x, y, z) => wall(z + 5, y + 3));
    const B = fineLayer(0.05); B.box(-X - 0.2, H, Z - 0.2, X + 0.2, H + 0.1, 4.8, "#a87e52"); for (const x of [-2.6, -0.9, 0.8, 2.5]) B.box(x, H - 0.22, Z, x + 0.2, H, 4.8, (p, y, z) => pick(DARK, 1, y, z >> 3));
    // a wide window over the bench: green hills and a tree outside
    A.cut(W[0], W[2], Z - 0.3, W[1], W[3], Z + 0.1);
    for (const [a, b, c, d] of [[W[0] - 0.1, W[2] - 0.1, W[1] + 0.1, W[2]], [W[0] - 0.1, W[3], W[1] + 0.1, W[3] + 0.1], [W[0] - 0.1, W[2], W[0], W[3]], [W[1], W[2], W[1] + 0.1, W[3]]]) A.box(a, b, Z - 0.1, c, d, Z + 0.1, "#6e4a2c");
    for (const x of [-0.3, 0.35]) A.box(x, W[2], Z - 0.1, x + 0.05, W[3], Z - 0.05, "#6e4a2c"); A.box(W[0], 1.72, Z - 0.1, W[1], 1.77, Z - 0.05, "#6e4a2c");
    const out = fineLayer(0.1); for (let x = -90; x < 90; x++) for (let z = -110; z < -32; z++) { const h = Math.round(4 + Math.sin(x * 0.06) * 3 + Math.max(0, (-z - 55) * 0.2)); out.set(x, h, z, pick(["#8cc460", "#82ba58", "#98ce6a"], x >> 2, z >> 2)); }
    scene.add(out.mesh(THREE, { cast: false })); put(THREE, scene, treeVox(4, "#d8402e"), 0.07, 0.9, 0.3, -6.4, 1);
    // tools on the back wall, each on its own peg: saws, hammers, a square, chisels in a rack
    const wz = Z + 0.02, tool = (x, y, w, h, c, d = 0.05) => P.box(x, y, wz, x + w, y + h, wz + d, c), STEEL = "#8a94a2", LITE = "#a8b2bf";
    P.box(-3.2, 1.0, Z, -1.35, 2.5, Z + 0.025, (x, y) => (x % 4 === 0 && y % 4 === 0 ? "#6a4a2c" : "#8f6a42"));
    for (const [x, y, l] of [[-3.05, 2.05, 0.85], [-3.05, 1.72, 0.7]]) { for (let i = 0; i < l * 40; i++) { const h = 0.2 - (i / (l * 40)) * 0.1; P.box(x + 0.18 + i / 40, y + 0.2 - h, wz + 0.02, x + 0.205 + i / 40, y + 0.2 + (i % 2 ? 0 : 0.0), wz + 0.045, i % 7 === 0 ? LITE : STEEL); } P.box(x, y, wz, x + 0.2, y + 0.22, wz + 0.075, "#8a4a26"); P.cut(x + 0.075, y + 0.075, wz, x + 0.125, y + 0.15, wz + 0.1); }
    for (const [x, c] of [[-1.95, "#a8332a"], [-1.65, "#c98f4a"]]) { tool(x + 0.05, 1.72, 0.05, 0.5, c); tool(x - 0.05, 2.2, 0.25, 0.12, STEEL, 0.1); }
    tool(-3.05, 1.12, 0.05, 0.42, STEEL); tool(-3.05, 1.12, 0.35, 0.05, STEEL); for (let i = 0; i < 6; i++) { const x = -2.5 + i * 0.14; tool(x, 1.36, 0.05, 0.16, ["#c0392b", "#d8a24a", "#2f7fb8"][i % 3], 0.075); tool(x, 1.12, 0.05, 0.24, LITE); } tool(-2.58, 1.33, 0.95, 0.04, "#6a4528", 0.09);
    // right: planks leaning in the corner, a shelf with paint, the cradle he is making; a crucifix over the window
    for (let i = 0; i < 5; i++) { const x = 2.45 + i * 0.17; P.box(x, 0, Z + 0.32 - i * 0.02, x + 0.13, 1.9 + hash(i, 4) * 0.6, Z + 0.37 - i * 0.02, (p, y) => pick(OAK, p >> 1, y >> 4, i)); }
    P.box(1.45, 1.55, Z, 2.35, 1.6, Z + 0.24, "#6e4a2c"); for (let i = 0; i < 5; i++) { const x = 1.52 + i * 0.165; P.box(x, 1.6, Z + 0.06, x + 0.125, 1.76, Z + 0.18, ["#e8574a", "#f0b632", "#4a90c8", "#5aa64e", "#f4efe2"][i]); P.box(x, 1.75, Z + 0.06, x + 0.125, 1.775, Z + 0.18, "#c8ced6"); }
    P.box(-0.01, 2.62, Z, 0.06, 3.08, Z + 0.05, "#5a3820"); P.box(-0.14, 2.88, Z, 0.19, 2.95, Z + 0.05, "#5a3820");
    for (let i = 0; i < 70; i++) { const x = -1.6 + hash(i, 1) * 3.2, z = -0.2 + hash(i, 2) * 1.5; P.box(x, 0, z, x + 0.05, 0.025, z + 0.025, pick(["#f0d6a4", "#e8c98e", "#f6e0b6"], i, 3)); }
    scene.add(A.mesh(THREE), aside(B.mesh(THREE, { cast: false })), aside(P.mesh(THREE), 2));
    put(THREE, scene, benchVox(), 0.025, 0, 0, -0.35); const empty = PROPS["baby-cradle"]?.empty; if (empty) put(THREE, scene, empty(), 0.02, 2.25, 0, 0.1, -0.5);   // his cradle (what-is-prayer.js), no baby yet
    scene.add(new THREE.HemisphereLight("#fff6e8", "#b08a62", 0.62)); sun(THREE, scene, "#fff0d2", 0.5, [2.2, 6.5, 4.6], [0, 0, -0.8], 5.5);
    return { marks: { master: mk(-0.62, -1.34, 0.12), maker: mk(0.55, -1.34, -0.12), visitor: mk(1.55, 0.75, -2.3), door: mk(-3.0, 0.9, 1.4), front: mk(-1.7, 0.6, 0.5) },
      shots: { wide: { pos: [0.1, 1.75, 4.1], look: [0.05, 0.95, -1.1] }, bench: { pos: [0.1, 1.55, 2.4], look: [0, 0.82, -0.9] } },
      solids: [[0, -0.35, 1.9, 0.66, 0.6], [2.25, 0.1, 0.8, 0.6, 0.5]], solidNames: ["the bench", "the cradle"] };
  };

  // ───────── a soldiers' camp today ─────────
  SETS["soldier-camp"] = function (THREE, scene) {
    scene.background = new THREE.Color("#1c2a4a"); scene.fog = new THREE.Fog("#24345a", 10, 34);
    const SNOW = ["#c4d2ea", "#bccbe6", "#ccd9ee", "#b6c6e2"], G = fineLayer(0.1), T = fineLayer(0.2);
    for (let i = -160; i < 160; i++) for (let k = -170; k < 60; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, trod = Math.abs(z + 0.3) < 1.7 && Math.abs(x) < 3.4, h = trod ? 0 : Math.max(0, Math.round((Math.hypot(x * 0.6, z + 0.3) - 2.6) * 0.45 + Math.sin(x * 1.3 + z * 0.7) * 0.9 + hash(i >> 2, k >> 2) * 0.7)); const c = trod && hash(i >> 1, k >> 1, 3) > 0.8 ? "#a9b8d4" : pick(SNOW, i >> 2, k >> 2); G.set(i, -1, k, c); for (let y = 0; y < Math.min(h, 9); y++) G.set(i, y, k, c); }
    // fir trees behind, white with snow; stars over them
    for (const [x, z, s] of [[-7.5, -9, 1.1], [-4.8, -10.5, 1.3], [-1.9, -9.4, 1], [0.9, -11, 1.35], [3.6, -9.6, 1.05], [6.6, -10.2, 1.25], [9.4, -9, 1.1]]) { for (let y = 0; y < 22 * s; y++) { const q = y % 5, r = Math.max(0.4, (22 * s - y) * 0.36 * (1 - q * 0.12)); for (let a = -Math.ceil(r); a <= r; a++) for (let b = -Math.ceil(r); b <= r; b++) { const d = Math.hypot(a, b); if (d <= r && d > r - 1.6) T.set(Math.round(x / 0.2) + a, y + 3, Math.round(z / 0.2) + b, q === 0 && hash(a, b, y) > 0.35 ? "#dfe8f6" : pick(["#1f4a3a", "#25543f", "#1b4234"], a, y, b)); } } T.box(x - 0.2, 0, z - 0.2, x + 0.2, 0.8, z + 0.2, "#4a3424"); }
    const P = fineLayer(0.05), crate = (x, z, w, h, d, y = 0) => { P.box(x, y, z, x + w, y + h, z + d, (a, b, c) => (mod(b, 5) === 4 ? "#4c5530" : pick(["#6a7442", "#626c3c", "#707a48"], a >> 3, b >> 2, c >> 3))); P.box(x - 0.0, y + h, z, x + w, y + h + 0.05, z + d, "#d4e0f2"); };
    crate(-2.9, -1.75, 0.75, 0.45, 0.5); crate(-2.75, -1.7, 0.5, 0.35, 0.4, 0.5); crate(2.75, -1.35, 0.7, 0.42, 0.5);
    P.box(1.0, 0, -1.9, 1.1, 2.0, -1.8, "#5a4028"); P.box(0.85, 1.95, -1.9, 1.1, 2.0, -1.8, "#5a4028"); P.box(0.8, 1.6, -1.95, 1.0, 1.65, -1.75, "#2f3640"); P.box(0.8, 1.85, -1.95, 1.0, 1.9, -1.75, "#2f3640");
    scene.add(G.mesh(THREE), T.mesh(THREE, { cast: false }), aside(P.mesh(THREE)));
    const lamp = fineLayer(0.05); lamp.box(0.85, 1.65, -1.9, 0.95, 1.85, -1.8, "#ffd98a"); scene.add(lamp.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#ffb84a") } }));
    put(THREE, scene, canvasVox(), 0.062, -2.55, 0, -4.1, 0.35); put(THREE, scene, canvasVox(), 0.062, 2.75, 0, -4.4, -0.3);
    for (const [x, z] of [[-2.4, -3.4], [2.6, -3.7]]) { const l = new THREE.PointLight("#ffb45a", 0.7, 4, 1.5); l.position.set(x, 0.9, z); scene.add(l); }
    const FX = 0.2, FZ = -0.75; put(THREE, scene, barrelVox(), 0.03, FX, 0, FZ); const fire = C.sky?.livingFire(THREE, scene, FX, 0.56, FZ, 0.62), warm = new THREE.PointLight("#ff9a4a", 1.25, 6.5, 1.3); warm.position.set(FX, 1.25, FZ + 0.45); scene.add(warm);
    scene.add(new THREE.HemisphereLight("#a8bce6", "#54648c", 0.62)); sun(THREE, scene, "#bccdf2", 0.42, [-3.4, 7.5, 5.2], [0, 0, -0.8], 6);
    const stars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.02), new THREE.MeshBasicMaterial({ color: "#eef4ff", fog: false }), 70), M = new THREE.Matrix4(); for (let i = 0; i < 70; i++) { M.makeScale(1, 1, 1).setPosition(-15 + hash(i, 1) * 30, 4.8 + hash(i, 2) * 7, -16); stars.setMatrixAt(i, M); } scene.add(stars);
    const snow = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: "#ffffff" }), 120); snow.frustumCulled = false; scene.add(snow);
    return { marks: { guard: mk(1.35, -0.35, -0.75), cold: mk(-2.9, 0.35, 1.35), near: mk(-0.55, 0.2, 0.9), "guard-near": mk(0.55, 0.2, -0.9), "fire-l": mk(-0.7, -0.45, 0.75), "fire-r": mk(1.05, -0.35, -0.75), "pal-1": mk(-1.6, -1.35, 0.7), "pal-2": mk(1.75, -1.35, -0.6) },
      shots: { wide: { pos: [0.0, 1.7, 4.4], look: [0, 0.95, -1.2] }, near: { pos: [0.05, 1.35, 3.1], look: [0.05, 0.75, -0.4] } },
      solids: [[FX, FZ, 0.55, 0.55, 0.7], [-2.5, -1.5, 0.9, 0.6, 0.9], [3.1, -1.1, 0.8, 0.6, 0.5]], solidNames: ["the fire", "crates", "a crate"],
      tick(t, idle) { fire?.(idle); warm.intensity = 1.2 + Math.sin(idle * 9) * 0.07 + Math.sin(idle * 5.3) * 0.08; for (let i = 0; i < 120; i++) { M.makeScale(1, 1, 1).setPosition(-5 + mod(hash(i, 4) * 10 + Math.sin(idle * 0.5 + i) * 0.25, 10), 4 - mod(hash(i, 5) * 4 + idle * (0.35 + hash(i, 6) * 0.2), 4), -4 + hash(i, 7) * 6); snow.setMatrixAt(i, M); } snow.instanceMatrix.needsUpdate = true; } };
  };
  // ───────── a hermit's home ─────────
  /** A kitchen garden in a frame of logs: cabbages, carrots, beans on poles. 2.5 cm blocks; `part`: "bed" or "plants". */
  const plotVox = (part = "all") => {
    const v = new Vox(), W = 34, D = 17, EARTH = ["#6a4a30", "#73523a", "#5f4229"], LEAF = ["#5f9a42", "#6fae4c", "#548c3a", "#7cba58"];
    if (part !== "plants") {
      for (let x = -W; x <= W; x++) for (let z = -D; z <= D; z++) { const ex = Math.abs(x) > W - 3, ez = Math.abs(z) > D - 3; if (ex || ez) { const r = ex ? Math.abs(x) - W + 1 : Math.abs(z) - D + 1; for (let y = 0; y < 7; y++) if (!(r && (y === 0 || y === 6))) v.set(x, y, z, (ex && Math.abs(z) > D - 1) || (ez && Math.abs(x) > W - 1) ? "#d8b078" : pick(DARK, (ex ? z : x) >> 3, y >> 1)); } else for (let y = 0; y < (mod(z + D, 9) < 6 ? 5 : 4); y++) v.set(x, y, z, pick(EARTH, x >> 1, y, z >> 1)); }
    }
    if (part !== "bed") {
      for (let i = 0; i < 6; i++) { const cx = -27 + i * 11; for (let x = -4; x <= 4; x++) for (let y = 0; y <= 5; y++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x, y * 1.05, z); if (d > 4.4 || d < 2.6) continue; v.set(cx + x, 5 + y, 9 + z, y > 3 ? "#d4ecae" : d > 3.7 && mod(x * 2 + z * 3, 5) === 0 ? "#bfe08e" : pick(["#8ac46a", "#7cb85c", "#98cf78"], x + i, y, z)); } }   // cabbages
      for (let i = 0; i < 9; i++) { const x = -28 + i * 7; v.box(x, 4, 0, x + 1, 5, 1, "#e8862e"); for (const [a, h, b] of [[0, 4, 0], [1, 5, 1], [-1, 3, 1], [2, 3, 0], [0, 4, 2]]) { for (let y = 0; y < h; y++) v.set(x + a, 6 + y, b, pick(LEAF, i, y, a + 2)); v.set(x + a + (a < 1 ? -1 : 1), 5 + h, b, "#8ac85e"); } }   // carrots
      for (let i = 0; i < 4; i++) { const cx = -24 + i * 16; for (const [dx, dz] of [[-3, -2], [3, -2], [0, 3]]) for (let y = 0; y < 27; y++) v.set(Math.round(cx + dx * (1 - y / 26)), 4 + y, Math.round(-9 + dz * (1 - y / 26)), "#b98650");   // beans, up their three poles
        for (let y = 0; y < 24; y++) { const a = y * 0.9 + i, r = 3.4 * (1 - y / 27) + 0.6, x = Math.round(cx + Math.cos(a) * r), z = Math.round(-9 + Math.sin(a) * r); v.set(x, 5 + y, z, pick(LEAF, y, i)); v.set(x + 1, 5 + y, z, pick(LEAF, y, i + 3)); if (y % 5 === 2) v.box(x, 3 + y, z + 1, x, 5 + y, z + 1, "#a8d860"); if (y % 7 === 4) v.set(x, 5 + y, z + 1, "#f0705a"); } }
    }
    return v;
  };
  /** A raven, blue-black, a crumb of light in his eye. 1.5 cm blocks; `part`: "wing" (the one on his left side) or "body". */
  const ravenVox = (part = "all") => {
    const v = new Vox(), K = ["#1e2230", "#262b3c", "#1a1d29", "#2c3350"], ball = (cx, cy, cz, a, b, c, col) => { for (let x = Math.floor(cx - a); x <= cx + a; x++) for (let y = Math.floor(cy - b); y <= cy + b; y++) for (let z = Math.floor(cz - c); z <= cz + c; z++) if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 + ((z - cz) / c) ** 2 <= 1) v.set(x, y, z, col(x, y, z)); };
    if (part !== "wing") {
      const ink = (x, y, z) => pick(K, x >> 1, y >> 1, z >> 1);
      ball(0, 11, 0, 5.4, 5.6, 9.2, ink); ball(0, 19, 7, 4.2, 4.4, 4.8, ink); ball(0, 15, 5, 4.4, 4.2, 4.6, ink);
      for (let i = 0; i < 9; i++) v.box(-3 + (i > 6 ? 1 : 0), 10 - (i >> 1), -9 - i, 3 - (i > 6 ? 1 : 0), 11 - (i >> 1), -9 - i, pick(K, i, 1));                             // the tail
      for (let i = 0; i < 6; i++) { const w = i < 3 ? 1 : 0; v.box(-w, 18, 12 + i, w, i < 4 ? 19 : 18, 12 + i, i < 2 ? "#3a3f4c" : "#2c303b"); }                              // the beak
      for (const s of [-1, 1]) { v.set(s * 4, 20, 9, "#f4f0e4"); v.set(s * 4, 20, 10, "#0c0d12"); v.box(s * 2, 0, 0, s * 2, 6, 0, "#3a3532"); v.box(s * 2, 0, 1, s * 2, 0, 3, "#3a3532"); v.set(s * 3, 0, 2, "#3a3532"); v.set(s, 0, 2, "#3a3532"); }
    }
    if (part !== "body") for (const s of part === "wing" ? [1] : [-1, 1]) for (let z = -11; z <= 6; z++) for (let y = 0; y < 8 - Math.max(0, Math.round(-z * 0.45)); y++) v.set(s * 6, 14 - y - Math.max(0, Math.round(-z * 0.2)), z, y % 3 === 2 ? "#3c4668" : pick(K, z >> 1, y));
    return v;
  };
  /** A small sand lizard with a stripe down his back. 1.2 cm blocks. */
  const lizardVox = () => {
    const v = new Vox(), T = ["#c8a45c", "#b8944c", "#d4b26c"], wig = (z) => Math.round(Math.sin(z * 0.22) * 2.4 * Math.min(1, Math.max(0, -z) / 14));
    for (let z = -34; z <= 20; z++) { const w = z > 14 ? 3 - Math.max(0, z - 17) : z > 9 ? 2.4 : z > -10 ? 3.4 - Math.abs(z) * 0.06 : Math.max(0, 2.4 - (-z - 10) * 0.1), h = z > 9 ? 4 : z > -10 ? 4 : Math.max(1, 4 - (-z - 10) * 0.14); for (let x = -Math.round(w); x <= Math.round(w); x++) for (let y = 0; y < h; y++) if (!(Math.abs(x) >= Math.round(w) && y >= h - 1 && w > 1)) v.set(x + wig(z), 2 + y, z, x === 0 && y >= h - 1 ? "#5f8a3e" : y === 0 ? "#efe0b4" : mod(z, 6) < 2 && y >= h - 2 ? "#8a6a34" : pick(T, x + 5, y, z >> 1)); }
    for (const s of [-1, 1]) { v.set(s * 3, 5, 15, "#12100c"); v.set(s * 3, 6, 15, "#f4e8c0"); for (const [z, d] of [[7, 1], [-7, -1]]) { v.box(s * 4, 2, z, s * 6, 3, z + 1, T[1]); v.box(s * 6, 0, z + d, s * 7, 2, z + d + 1, T[0]); v.set(s * 8, 0, z + d + 1, T[2]); v.set(s * 8, 0, z + d - 1, T[2]); } }
    return v;
  };
  if (asProp) { PROPS["hermit-garden"] = asProp(plotVox, 0.025); PROPS["night-raven"] = asProp(ravenVox, 0.015); PROPS["sand-lizard"] = asProp(lizardVox, 0.012); }
  const soft = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  /** Only the outside faces (see town.js `merged`), at a place that can move and grow. */
  const block = (THREE, scene, vox, size, x, z, ry = 0) => { const L = fineLayer(size), g = new THREE.Group(); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); g.add(L.mesh(THREE)); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };
  /** A model cut in two at a height: the walls, and the roof that comes down on them. */
  const cut = (vox, at) => { const low = new Vox(), top = new Vox(); for (const [x, y, z, q] of vox.m.values()) (y < at ? low : top).set(x, y, z, q); return [low, top]; };
  const HERMIT = {
    forest: { base: "radonezh-forest", house: ["rus-house", 0.04, -3.75, -2.75, 0.45, 0.42], chapel: ["rus-church", 0.046, 0.95, -4.3, -0.08], plot: [2.75, -1.25, -0.22], hermit: [-0.45, 0.1, 0.35], guests: { g1: mk(1.6, 0.45, -0.8), g2: mk(2.8, 0.4, -0.9), g3: mk(-1.75, 0.45, 0.9) }, wide: { pos: [0.35, 1.9, 5.6], look: [0.35, 1.2, -1.2] }, near: { pos: [0.35, 1.5, 3.9], look: [0.4, 0.75, -0.2] } },
    cave: { base: "benedict-cave", chapel: ["wayside-shrine", 0.028, 2.75, -0.5, -0.25], plot: [-2.55, 0.35, 0.3], hermit: [-0.35, -0.1, 0.2], guests: { g1: mk(0.92, 0.3, -0.7), g2: mk(2.1, 0.4, -0.9), g3: mk(-1.3, 0.6, 0.9) }, wide: { pos: [0.1, 1.75, 5.2], look: [0.1, 1.3, -1.0] }, near: { pos: [0.1, 1.45, 3.7], look: [0.1, 0.75, -0.3] } },
    desert: { base: "desert-cells", house: ["desert-cell", 0.056, -3.0, -2.6, 0.4, 0.6], chapel: ["desert-cell", 0.046, 0.95, -4.3, -0.06], plot: [3.3, -1.35, 0], hermit: [-0.5, 0.1, 0.3], guests: { g1: mk(0.8, 0.2, -0.7), g2: mk(2.0, 0.25, -0.9), g3: mk(-1.75, 0.35, 0.9) }, wide: { pos: [0.1, 1.85, 5.6], look: [0.1, 1.1, -1.2] }, near: { pos: [0.1, 1.45, 3.7], look: [0.1, 0.75, -0.3] } },
  };
  for (const [where, H] of Object.entries(HERMIT)) SETS[`hermit-${where}`] = function (THREE, scene, opts = {}) {
    const base = SETS[H.base](THREE, scene, { ...opts, bare: true }), V = (n) => PROPS[n]?.vox?.(), want = !!opts.build, K = { chapel: want ? 0 : 1, roof: want ? 0 : 1, garden: want ? 0 : 1, lamp: 0, visit: 0 }, parts = {};
    let roof, roofY = 0; const [cs, csz, cx, cz, cr] = H.chapel, church = V(cs) && block(THREE, scene, V(cs), csz, cx, cz, cr);
    if (H.house && V(H.house[0])) { const [n, size, x, z, ry, part] = H.house, vox = V(n), h = Math.max(...[...vox.m.values()].map((q) => q[1])), [low, top] = cut(vox, Math.round(h * part)); block(THREE, scene, low, size, x, z, ry); roof = block(THREE, scene, top, size, x, z, ry); roofY = 2.4; }
    const plot = block(THREE, scene, plotVox("bed"), 0.025, H.plot[0], H.plot[1], H.plot[2]), greens = block(THREE, scene, plotVox("plants"), 0.025, H.plot[0], H.plot[1], H.plot[2]);
    for (const k of ["chapel", "roof", "garden"]) parts[`home.${k}`] = { fade: k === "garden" ? 2.6 : 1.7, set(v) { if (want) K[k] = v; } };
    // night: moonlight, stars, leaves in the wind; somebody comes to see who lives here
    let night = null; const [hx, hz] = H.hermit;
    if (opts.night) {
      scene.background = new THREE.Color("#141d3c"); scene.fog = new THREE.Fog("#1b2648", 7, 26); const hide = [];
      scene.traverse((o) => { if (o.isHemisphereLight) { o.color.set("#8ea4e0"); o.groundColor?.set("#3a4670"); o.intensity *= 0.85; } else if (o.isDirectionalLight) { o.color.set("#b4c6ff"); o.intensity *= 0.62; } else if (o.isMesh && (o.material.isShaderMaterial || (o.material.isMeshBasicMaterial && o.geometry.type === "PlaneGeometry"))) hide.push(o); }); hide.forEach((o) => (o.visible = false));
      const M = new THREE.Matrix4(), stars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.02), new THREE.MeshBasicMaterial({ color: "#eef4ff", fog: false }), 90); for (let i = 0; i < 90; i++) stars.setMatrixAt(i, M.makeTranslation(-20 + hash(i, 1) * 40, 5 + hash(i, 2) * 10, -21)); stars.userData.ignoreBounds = true; stars.frustumCulled = false; scene.add(stars);
      const leaves = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.02, 0.06), new THREE.MeshLambertMaterial({ color: where === "desert" ? "#c8b080" : "#6f8a5a" }), 46); leaves.frustumCulled = false; leaves.userData.ignoreBounds = true; scene.add(leaves);
      const lamp = new THREE.PointLight("#ffb45a", 0, 7, 1.2); lamp.position.set(hx + 0.45, 0.95, hz + 0.6); scene.add(lamp);
      let who = null; if (where !== "forest") { const g = new THREE.Group(), bird = where === "cave", size = bird ? 0.017 : 0.017; g.add((bird ? ravenVox("body") : lizardVox()).mesh(THREE, size)); const wings = bird ? [1, -1].map((s) => { const w = new THREE.Group(), m = ravenVox("wing").mesh(THREE, size); m.position.set(-0.09, -0.24, 0); w.add(m); w.position.set(s * 0.09, 0.24, 0); w.scale.x = s; g.add(w); return w; }) : []; scene.add(g); who = { g, wings, bird }; }
      night = { M, leaves, lamp, who }; parts["night.lamp"] = { fade: 0.9, set(v) { K.lamp = v; } }; parts["night.visit"] = { fade: where === "forest" ? 5.5 : where === "cave" ? 2.8 : 3.6, set(v) { K.visit = v; if (where === "forest") base.parts["woods.bear"].set(v); } };
    }
    const spot = { hermit: mk(H.hermit[0], H.hermit[1], H.hermit[2]), ...H.guests };
    return { ...base, parts: { ...base.parts, ...parts }, marks: { ...base.marks, ...spot }, shots: { ...base.shots, wide: H.wide, near: H.near },
      solids: [...(base.solids ?? []), [H.plot[0], H.plot[1], 1.75, 0.9, 0.3], [cx, cz, 1.2, 1.0, 1]], solidNames: [...(base.solidNames ?? []), "the kitchen garden", "the chapel"],
      tick(t, idle, dt, cast) {
        base.tick?.(t, idle, dt, cast);
        if (church) { const k = soft(K.chapel); church.visible = k > 0.01; church.scale.set(1, Math.max(0.01, k + Math.sin(k * Math.PI) * 0.08), 1); }
        if (roof) { const k = soft(K.roof); roof.visible = k > 0.01; roof.position.y = (1 - k) * roofY; }
        const g = soft(K.garden * 2), h = soft(K.garden * 1.6 - 0.6); plot.visible = g > 0.01; plot.scale.set(1, Math.max(0.01, g), 1); greens.visible = h > 0.01; greens.scale.set(1, Math.max(0.01, h), 1);
        if (!night) return; const { M, leaves, lamp, who } = night; lamp.intensity = K.lamp * (1.5 + Math.sin(idle * 9) * 0.08 + Math.sin(idle * 5.3) * 0.1);
        for (let i = 0; i < 46; i++) { const u = mod(hash(i, 4) * 12 + idle * (1.7 + hash(i, 5)), 12) - 6; leaves.setMatrixAt(i, M.makeRotationY(idle * 3 + i).setPosition(u, 0.25 + hash(i, 6) * 2.4 + Math.sin(idle * 2.4 + i) * 0.18, -2.5 + hash(i, 7) * 4)); } leaves.instanceMatrix.needsUpdate = true;
        if (who) { const k = soft(K.visit), P0 = who.bird ? [3.4, 2.3, -0.6] : [3.0, 0, 0.75], P1 = who.bird ? [hx + 0.95, 0, hz + 0.42] : [hx + 0.9, 0, hz + 0.5]; who.g.visible = K.visit > 0.005;
          who.g.position.set(P0[0] + (P1[0] - P0[0]) * k, P0[1] * (1 - k), P0[2] + (P1[2] - P0[2]) * k); const go = K.visit > 0.005 && K.visit < 0.985;
          if (who.bird) { who.g.rotation.y = -1.35 + 0.35 * k; const f = go ? 0.75 + Math.sin(idle * 17) * 0.75 : 0; who.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * f)); if (!go) who.g.position.y = Math.max(0, Math.sin(idle * 1.4) - 0.93) * 0.7; } else who.g.rotation.y = -1.7 + (go ? Math.sin(idle * 13) * 0.22 : 0.3); }
      } };
  };
})(typeof window !== "undefined" ? window : globalThis);
