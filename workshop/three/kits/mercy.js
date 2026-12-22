// "Why Are There Sinners in the Church?" (believe-3d lesson 13, Dec 2026). Loaded after places-bible, places-world, east, latin,
// places, the-cross, life-of-jesus, pentecost, risen, the-church and how-we-live. Places and props only: the people are his.
//   SETS["matthews-house"]   the supper Matthew gave for Jesus (Matthew 9): the room of places-bible.js by day, plastered, with
//                            striped hangings, a table full of food, and the tax collector's coins and scales. Marks: jesus,
//                            a1..a12 (round the table), grumble-1, grumble-2 (standing by the wall). Shots: wide, card, table.
//   SETS["mercy-green"]      the green with the two churches (the-church.js) with a place for Jesus on the step. Mark: lord.
//   SETS["night-courtyard"]  the square of pentecost.js at night: the high priest's courtyard, with a charcoal fire. Marks: jesus
//                            (at the top of the steps), guard-1, guard-2, peter, peter-turn, maid, warm-1, warm-3. Shots: wide,
//                            card, fire, look.
//   SETS["lake-breakfast"]   the shore of the Sea of Galilee (life-of-jesus.js), a charcoal fire with fish and bread (John 21).
//                            Marks: risen, peter, d1..d4. Shot: wide.
//   SETS["toy-yard"]         the schoolyard (how-we-live.js) with two children and a toy. Marks: taker, owner, friend, tell, grown.
//                            Held: truck. Shots: wide, toy, tell.
//   SETS["saints-heaven"]    heaven (places-world.js) with the blue light of the icons round Jesus. Marks as there.
//   SETS["stole-confession"] confession in the Byzantine church (places.js): the priest close beside, the end of his stole laid
//                            over the bowed head. Part stole.on. Marks: penitent, confessor. Shot: confession.
//   PROPS["christ-icon"]     an icon of Christ in a wooden frame. Has a .vox.
//   SETS["kneeling-confession"] confession in the Latin church (latin.js): a kneeler with a screen, the priest on his chair beside it.
//                            Marks: penitent, confessor. Shot: confession.
//   PROPS["confession-screen"] the kneeler with its wooden screen. Has a .vox.
//   PROPS["charcoal-fire"]   glowing coals in a ring of stones (`fish: true`: fish on a grill). Has a .vox.
//   PROPS["supper-table"]    a short table with bread, fruit and a cup, for the picture. PROPS["fruit-dish"]: its dish, with a .vox.
//   PROPS["toy-truck"]       a red toy truck. Has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const at = (x, z, tx, tz, y = 0) => ({ pos: [x, y, z], face: toward(x, z, tx, tz) });
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };

  // ───────── a red toy truck, 26 blocks long ─────────
  const truckVox = () => {
    const v = new Vox(), RED = ["#d8382e", "#cf3229", "#e0443a"], red = (x, y, z) => RED[Math.floor(hash(x, y, z) * 3)];
    for (let x = -13; x <= 12; x++) for (let z = -5; z <= 5; z++) v.set(x, 3, z, "#3a3f48");                          // the frame
    for (let x = 4; x <= 12; x++) for (let y = 4; y <= 12; y++) for (let z = -5; z <= 5; z++) {                       // the cab, its nose lower
      if (x > 9 && y > 8) continue; const shell = x === 4 || x === 12 || x === 9 || y === 4 || y === 12 || y === 8 || Math.abs(z) === 5; if (!shell) continue;
      const glass = y >= 9 && y <= 11 && ((x === 9 && Math.abs(z) <= 4) || (Math.abs(z) === 5 && x >= 6 && x <= 8)); v.set(x, y, z, glass ? "#a8dcf4" : red(x, y, z));
    }
    for (const z of [-4, -3, 3, 4]) v.set(13, 6, z, "#ffe9a0"); for (let z = -4; z <= 4; z++) v.set(13, 4, z, "#c8ccd4");   // lamps and bumper
    for (let z = -2; z <= 2; z++) v.set(13, 6, z, z & 1 ? "#c8ccd4" : "#8a8e98");
    for (let x = -13; x <= 2; x++) for (let y = 4; y <= 9; y++) for (let z = -5; z <= 5; z++) if (y === 4 || x === -13 || x === 2 || Math.abs(z) === 5) v.set(x, y, z, y === 9 ? "#f6c848" : y === 7 && Math.abs(z) === 5 && x > -12 && x < 1 ? "#ffffff" : "#f0b62e");   // a yellow bed
    for (const wx of [-8, 7]) for (const s of [-1, 1]) for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) { const d = Math.hypot(x, y); if (d <= 3.3) for (const z of [5, 6]) v.set(wx + x, 3 + y, s * z, d < 1.2 ? "#f4f0e4" : d < 2 ? "#8a8e98" : "#23262c"); }
    return v;
  };
  PROPS["toy-truck"] = function (THREE) { const group = new THREE.Group(); group.add(truckVox().mesh(THREE, 0.018)); return { group }; };
  PROPS["toy-truck"].vox = truckVox;

  // ───────── a charcoal fire ─────────
  const COAL = ["#2a2422", "#38302c", "#1e1a1a"], HOT = ["#ff7a22", "#ff9a34", "#e8501a", "#ffc258"];
  const coalsVox = (lit) => {                                            // lit: only the glowing ones; else stones and dark coals
    const v = new Vox();
    if (!lit) for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2, r = 12.2 + hash(i, 1) * 0.8, cx = Math.cos(a) * r, cz = Math.sin(a) * r, s = 2.1 + hash(i, 2) * 0.7, c = ["#8f877b", "#7d766c", "#a09789", "#6f6960"][i % 4];
      for (let x = -3; x <= 3; x++) for (let y = 0; y <= 4; y++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, (y - 1) * 1.1, z) <= s) v.set(Math.round(cx + x), y, Math.round(cz + z), c); }
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) {
      const d = Math.hypot(x, z); if (d > 9.6) continue; const h = Math.round(3.4 * (1 - (d / 10) ** 2) + hash(x >> 1, z >> 1, 5) * 1.4);
      for (let y = 0; y <= h; y++) { const hot = y >= h - 1 && hash(x >> 1, y, z >> 1) < 0.58 * (1.15 - d / 12); if (hot === !!lit) v.set(x, y, z, hot ? HOT[Math.floor(hash(x, y, z) * 4)] : COAL[Math.floor(hash(x, y, z) * 3)]); }
    }
    return v;
  };
  const grillVox = () => { const v = new Vox(); for (let k = -9; k <= 9; k += 3) for (let a = -11; a <= 11; a++) v.set(k, 7, a, "#4a4644"); for (const s of [-10, 10]) for (let a = -10; a <= 10; a++) v.set(a, 6, s, "#3a3634"); for (const [x, z] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) for (let y = 0; y <= 5; y++) v.set(x, y, z, "#3a3634"); return v; };
  PROPS["charcoal-fire"] = function (THREE, { spec = {} } = {}) {
    const group = new THREE.Group(), S = 0.026, fine = root.LessonCore.fine; group.add(coalsVox(false).mesh(THREE, S));
    const hot = coalsVox(true).mesh(THREE, S, { shadow: false, material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); group.add(hot);
    const tongues = Array.from({ length: spec.fish ? 7 : 13 }, (_, i) => {
      const h = (spec.fish ? 0.045 : 0.1) + hash(i, 31) * 0.06, m = new THREE.Mesh(new THREE.BoxGeometry(0.035, h, 0.035), new THREE.MeshBasicMaterial({ color: HOT[i % 4], transparent: true, opacity: 0.88 }));
      m.geometry.translate(0, h / 2, 0); const a = i * 2.4, r = 0.03 + (i % 5) * 0.032; m.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r); group.add(m); return m;
    });
    if (spec.fish) { const grill = grillVox().mesh(THREE, S); grill.position.set(0.005, 0.004, 0.006); group.add(grill); if (fine) for (const [z, r] of [[-0.14, 0.1], [0.02, -0.08], [0.16, 0.05]]) fine.put(THREE, group, "fish", -0.02, 8.02 * S, z, { size: 0.0135, ry: r }); }
    const amt = spec.light ?? 1.0, light = new THREE.PointLight("#ff9a4a", amt, spec.reach ?? 4.2, 1.5); light.position.set(0, 0.55, 0.1); group.add(light);
    return { group, tick(t, idle) { const f = 1 + Math.sin(idle * 9) * 0.08 + Math.sin(idle * 15.3) * 0.05; light.intensity = amt * f; tongues.forEach((m, i) => { m.scale.y = 0.7 + 0.5 * Math.abs(Math.sin(idle * (4 + i % 3) + i * 1.9)); }); } };
  };
  PROPS["charcoal-fire"].vox = () => { const v = coalsVox(false); for (const [x, y, z, c] of [...coalsVox(true).m.values(), ...grillVox().m.values()]) v.set(x, y, z, c); return v; };
  const fireAt = (THREE, scene, x, z, spec) => { const p = PROPS["charcoal-fire"](THREE, { spec }); p.group.position.set(x, 0, z); scene.add(p.group); return p; };

  // ───────── supper at Matthew's house ─────────
  // a clay dish heaped with fruit: pomegranates and figs, or dates and apricots
  const fruitVox = (kind) => {
    const v = new Vox(), C = kind ? ["#e8962e", "#f0a83c", "#6a3a1e", "#7a4622"] : ["#c8283a", "#d8404a", "#5a2f5e", "#6a3a70"];
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) for (let y = 0; y <= 3; y++) { const d = Math.hypot(x, z), r = 6 + y * 1.4; if (d <= r && (d > r - 1.6 || y === 0)) v.set(x, y, z, y === 3 ? "#c8703e" : "#a8562e"); }
    for (const [i, [cx, cy, cz]] of [[-4, 4, 2], [3, 4, 4], [4, 4, -3], [-3, 4, -4], [0, 4, 0], [-1, 7, 2], [2, 7, -1], [-6, 4, -1]].entries()) { const r = i % 3 === 2 ? 2.1 : 2.7; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, y, z) <= r) v.set(cx + x, cy + y, cz + z, C[(i % 3 === 2 ? 2 : 0) + (hash(x, y, z) < 0.3 ? 1 : 0)]); if (!kind && r > 2.5) v.set(cx, cy + 3, cz, "#8a4a2a"); }
    return v;
  };
  PROPS["fruit-dish"] = function (THREE) { const group = new THREE.Group(); group.add(fruitVox(0).mesh(THREE, 0.0135)); return { group }; };
  PROPS["fruit-dish"].vox = () => fruitVox(0);
  // a short table with supper on it, for the lesson's picture
  PROPS["supper-table"] = function (THREE) {
    const group = new THREE.Group(), box = boxer(THREE, group), fine = root.LessonCore.fine, T = 0.42;
    box(2.5, 0.07, 0.74, "#7a4e2c", 0, T, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.1, T - 0.03, 0.1, "#5e3a1e", a * 1.12, (T - 0.03) / 2, b * 0.28);
    box(2.2, 0.014, 0.76, "#f0e8d8", 0, T + 0.041, 0, { cast: false }); box(2.2, 0.16, 0.014, "#e6dcc6", 0, T - 0.03, 0.385, { cast: false }); for (let i = 0; i < 15; i++) box(0.09, 0.04, 0.012, i & 1 ? "#a8423a" : "#2f6a72", -1.02 + i * 0.146, T - 0.07, 0.396, { cast: false });
    const Y = T + 0.05, put = (k, x, z, o) => fine.put(THREE, group, k, x, Y, z, o);
    put("bread", -0.32, 0.12, { size: 0.02 }); put("cup", 0, -0.02, { size: 0.021 }); put("grapes", 0.33, 0.14, { size: 0.02 }); put("jug", 0.98, -0.1, { size: 0.021 }); put("basket-bread", -0.98, 0.0, { size: 0.02 });
    [[-0.66, 0.1, 0], [0.66, 0.1, 1]].forEach(([x, z, k]) => { const m = fruitVox(k).mesh(THREE, 0.0155); m.position.set(x, Y + 0.008, z); group.add(m); });
    return { group };
  };
  SETS["matthews-house"] = function (THREE, scene, opts) {
    const base = SETS["last-supper"](THREE, scene, { ...opts, night: false }), box = boxer(THREE, scene), fine = root.LessonCore.fine;
    const NEW = { c8b490: "#ead9ba", b8a480: "#d8c29c" };                // plastered walls, not bare stone
    scene.traverse((o) => { const c = o.material?.color, k = c && NEW[c.getHexString()]; if (k && !o.isInstancedMesh) c.set(k); });
    for (const o of scene.children) if (o.geometry?.parameters?.width === 0.92 && (Math.abs(o.position.x) > 4.6 ? o.position.x < 0 : o.position.x < -3.7 || o.position.z > 0.5)) o.visible = false;   // no cushion where nobody sits
    const STR = ["#a8423a", "#e8c87a", "#2f6a72", "#e8c87a", "#7a3a5a"];
    for (const cx of [-1.65, 1.65]) {                                     // striped hangings between the windows
      const w = 1.5, n = 25;
      for (let i = 0; i < n; i++) { const x = cx - w / 2 + (i + 0.5) * w / n; box(w / n, 0.72, 0.03, STR[(i >> 1) % 5], x, 1.86, -2.33 + (i % 2) * 0.006, { cast: false }); box(0.02, 0.07, 0.02, "#e8c87a", x, 1.465, -2.328, { cast: false }); }
      box(w + 0.16, 0.05, 0.06, "#5e3a1e", cx, 2.245, -2.32, { cast: false });
    }
    for (const o of scene.children) if (o.isMesh && o.position.z === -2.1) o.visible = false;                    // no tall jars behind the people at the ends
    // everyone sits higher, on a long bench, so the whole face stays over the table and the food even on the low beat
    const UP = 0.38, marks = { ...base.marks }; for (const k of ["jesus", ...Array.from({ length: 12 }, (_, i) => `a${i + 1}`)]) { const { pos: [x, y, z], face } = marks[k]; marks[k] = { pos: [x, (k === "jesus" ? 0 : -0.15) + UP, z], face }; }
    marks.a8 = { pos: [4.72, -0.15 + UP, -0.62], face: -0.75 };
    for (const o of scene.children) if (o.geometry?.parameters?.width === 0.92) o.position.y += o.position.x === 0 ? 0.285 : 0.13;
    box(7.7, 0.2, 0.74, "#7a5a3a", 0.65, 0.1, -1.55); box(0.8, 0.2, 0.7, "#7a5a3a", 4.75, 0.1, -0.5);
    // the room goes on toward us, so its floor and roof fill the picture
    for (let i = -6; i < 6; i++) for (let j = 4; j < 11; j++) box(0.9, 0.1, 0.9, (i + j) & 1 ? "#a89474" : "#9c8868", i * 0.9 + 0.45, -0.052, j * 0.9 + 0.2, { cast: false });
    box(11.1, 0.1, 6, "#8a7a5a", 0, 2.96, 6.9, { cast: false, recv: false }); for (let i = 7; i < 12; i++) box(10.8, 0.16, 0.18, i % 2 ? "#5e3a1e" : "#6a4a2a", 0, 2.82, -2.2 + i * 0.9, { cast: false, recv: false });
    // more food: Matthew gave a great feast
    [[-2.25, -0.32, 0], [0.42, -0.3, 1], [2.9, -0.3, 0], [-0.4, -0.72, 1]].forEach(([x, z, k]) => { const m = fruitVox(k).mesh(THREE, 0.0135); m.position.set(x, 0.394, z); scene.add(m); });
    fine.put(THREE, scene, "basket-bread", 1.68, 0.388, -0.32, { size: 0.016 }); fine.put(THREE, scene, "fish", -1.62, 0.392, -0.3, { size: 0.016, ry: 0.2 });
    // the tax collector's table: scales, stacks of coins
    const v = new Vox(), [TX, TZ, T] = [4.72, 2.75, 0.62];
    box(0.62, 0.05, 1.0, "#7a4e2c", TX, T, TZ); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, T - 0.03, 0.06, "#5e3a1e", TX + a * 0.26, (T - 0.03) / 2, TZ + b * 0.44);
    for (const [x, z, h] of [[-6, -19, 7], [1, -20, 4], [7, -17, 9], [-3, -13, 3], [4, -11, 5]]) for (let y = 0; y < h; y++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.4) v.set(x + a, y, z + b, y & 1 ? "#c8963a" : "#e8b84a");
    for (let y = 0; y <= 20; y++) v.set(0, y, 10, "#8a6a2a"); for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) v.set(a, 0, 10 + b, "#8a6a2a"); for (let a = -9; a <= 9; a++) v.set(0, 20, 10 + a, "#a8823a");
    for (const s of [-9, 9]) { for (let y = 9; y < 20; y++) v.set(0, y, 10 + s, "#6a5220"); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.hypot(a, b) < 4.3) v.set(a, 8, 10 + s + b, "#c8a04a"); }
    const m = v.mesh(THREE, 0.017); m.position.set(TX, T + 0.034, TZ); scene.add(m);
    const face = new THREE.PointLight("#fff0d4", 0.5, 7, 1.2); face.position.set(0, 1.6, 2.4); scene.add(face);
    return { ...base,
      marks: { ...marks, "grumble-1": { pos: [-4.62, 0, -0.75], face: 0.75 }, "grumble-2": { pos: [-3.72, 0, -1.55], face: 0.55 } },
      solids: [...base.solids, [TX, TZ, 0.62, 1.0, T]], solidNames: [...base.solidNames, "the tax table"],
      shots: { ...base.shots, wide: { pos: [0.1, 2.2, 9.0], look: [0.05, 0.95, -0.7] }, card: { pos: [0.1, 2.0, 8.8], look: [0.05, 1.55, -0.7] }, table: { pos: [0.0, 1.72, 3.75], look: [0, 0.75, -1.1] }, ask: { pos: [0.1, 2.15, 8.7], look: [0.05, -0.8, -0.7] } } };
  };

  // ───────── the green before the two churches ─────────
  SETS["mercy-green"] = function (THREE, scene, opts) {
    const base = SETS["church-green"](THREE, scene, opts), box = boxer(THREE, scene);
    box(1.5, 0.26, 0.86, "#b8b2a6", 0, 0.43, -2.42); box(1.6, 0.05, 0.94, "#cfc9bc", 0, 0.585, -2.42);   // one more step, so he is seen over his friends
    return { ...base, marks: { ...base.marks, lord: { pos: [0, 0.61, -2.36], face: 0 } }, shots: { ...base.shots, card: { pos: [3.55, 2.2, 13.0], look: [3.6, 4.62, -3.0] }, ask: { pos: [-1.5, 2.6, 10.8], look: [-2.4, 2.0, -3.0] } } };
  };

  // ───────── the courtyard at night ─────────
  SETS["night-courtyard"] = function (THREE, scene, opts) {
    const base = SETS["jerusalem-square"](THREE, scene, opts), box = boxer(THREE, scene), P = base.marks.peter.pos;
    scene.background = new THREE.Color("#182450"); scene.fog = new THREE.Fog("#1c2a56", 12, 40);
    scene.traverse((o) => { if (o.isHemisphereLight) { o.color.set("#8ea2e0"); o.groundColor.set("#4a4260"); o.intensity = 0.62; } if (o.isDirectionalLight) { o.color.set("#b8c8ff"); o.intensity = 0.3; } });
    const stars = Array.from({ length: 70 }, (_, i) => { const s = 0.05 + hash(i, 4) * 0.06, m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial({ color: "#fff2cc", fog: false })); m.position.set((hash(i, 1) - 0.5) * 40, 6.5 + hash(i, 2) * 9, -23 - hash(i, 3) * 3); scene.add(m); return m; });
    const lamps = [-0.82, 0.82].map((x) => { box(0.12, 0.05, 0.16, "#a8623a", x, P[1] + 1.2, -3.44); return box(0.05, 0.09, 0.05, "#ffc258", x, P[1] + 1.28, -3.42, { cast: false, emissive: new THREE.Color("#ff9a2a") }); });   // two lamps by the door
    const door = new THREE.PointLight("#ffcf90", 0.75, 3.6, 1.3); door.position.set(-0.3, P[1] + 1.5, -1.5); scene.add(door);
    const front = new THREE.PointLight("#ffd8b0", 0.5, 4.5, 1.2); front.position.set(-0.2, 1.4, 2.4); scene.add(front);   // so Peter's face is seen when he turns from the fire
    const F = [1.5, 0.95], fire = fireAt(THREE, scene, ...F, { light: 1.15, reach: 4.4 }), J = [-0.55, P[2]], R = [0.55, 0.3];
    return { ...base,
      marks: { jesus: at(...J, R[0] + 0.3, R[1] + 0.8, P[1]), "guard-1": { pos: [-1.95, P[1], P[2] - 0.1], face: 0.45 }, "guard-2": { pos: [1.5, P[1], P[2] - 0.12], face: -0.2 },
        peter: at(...R, F[0], F[1] + 0.35), "peter-turn": { pos: [R[0], 0, R[1]], face: -0.35 },
        maid: at(1.75, -0.25, R[0] + 0.1, R[1] + 0.5), "warm-1": at(2.62, 0.35, F[0] - 0.4, F[1] + 0.9), "warm-3": at(-2.3, 0.3, 0.5, 1.2) },
      solids: [...(base.solids || []), [...F, 0.7, 0.7, 0.2]], solidNames: [...(base.solidNames || []), "the fire"],
      shots: { wide: { pos: [0.4, 2.5, 6.3], look: [0.35, 0.95, -1.1] }, card: { pos: [0.4, 2.2, 6.9], look: [0.3, 1.75, -1.1] }, fire: { pos: [1.2, 1.75, 5.2], look: [1.2, 0.62, 0.2] }, look: { pos: [0.1, 1.75, 5.6], look: [0.15, 0.72, -0.6] } },
      tick(t, idle) { fire.tick(t, idle); lamps.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 10 + i * 2) * 0.2; }); stars.forEach((m, i) => m.scale.setScalar(0.75 + 0.35 * Math.sin(idle * 1.1 + i * 2.3))); } };
  };

  // ───────── breakfast by the lake ─────────
  SETS["lake-breakfast"] = function (THREE, scene, opts) {
    const base = SETS["galilee-day"](THREE, scene, opts), fine = root.LessonCore.fine, F = [1.18, -3.2], J = [0.6, -4.2], R = [1.76, -4.2];
    for (const o of scene.children) if (o.type === "Group" && o.position.x > -0.8 && o.position.x < 5 && o.position.z > -5 && o.position.z < -2.4) o.visible = false;      // the net and baskets lie where they eat now
    for (const o of scene.children) { const g = o.geometry?.parameters; if (o.isMesh && g && g.width < 0.8 && g.height < 0.4 && o.position.y < 0.3 && o.position.x > -2.6 && o.position.x < 4.4 && o.position.z > -5.2 && o.position.z < -2.6) o.visible = false; }   // no stone or flower under their feet
    const fire = fireAt(THREE, scene, ...F, { fish: true, light: 0.35, reach: 2.2 });
    fine.put(THREE, scene, "basket-bread", F[0] + 0.78, 0, F[1] + 0.05, { size: 0.02, ry: 0.4 });
    fine.put(THREE, scene, "basket-fish", F[0] + 1.75, 0, F[1] - 0.05, { size: 0.024, ry: 0.8 });   // the great catch
    return { ...base,
      marks: { ...base.marks, risen: at(...J, R[0], R[1] + 1.0), peter: at(...R, J[0], J[1] + 0.9), d1: at(2.85, -4.35, J[0], J[1] + 1), d2: at(3.75, -3.9, J[0], J[1] + 1), d3: at(-1.0, -4.75, R[0], R[1] + 1), d4: at(-2.1, -4.85, R[0], R[1] + 1) },
      solids: [...(base.solids || []), [...F, 0.7, 0.7, 0.25]], solidNames: [...(base.solidNames || []), "the fire"],
      shots: { ...base.shots, wide: { pos: [0.95, 2.45, 1.7], look: [0.9, 0.6, -4.3] }, ask: { pos: [0.95, 2.45, 2.2], look: [0.9, -0.75, -4.1] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); fire.tick(t, idle); } };
  };

  // ───────── the toy ─────────
  SETS["toy-yard"] = function (THREE, scene, opts) {
    const base = SETS.schoolyard(THREE, scene, opts); scene.children[scene.children.length - 1].visible = false;   // its ball (the last thing the yard adds): they play with the truck
    const truck = new THREE.Group(), m = truckVox().mesh(THREE, 0.018); m.position.y = -6 * 0.018; truck.add(m);
    truck.userData.box = new THREE.Vector3(0.48, 0.24, 0.24); truck.userData.arc = [0.12, 0.3]; truck.userData.grip = [0, -0.1, 0.1];   // between the two hands of his hold-wide (hold-out put it through them)
    truck.position.set(0, -9, 0); scene.add(truck);
    const A = [-0.62, -0.35], B = [0.5, -0.35];
    return { ...base, held: { ...(base.held || {}), truck },
      marks: { ...base.marks, taker: at(...A, B[0], B[1] + 1.1), owner: at(...B, A[0], A[1] + 1.1), friend: { pos: [-1.75, 0, -1.25], face: 0.6 }, tell: at(-0.55, -0.3, 0.5, 0.35), grown: at(0.55, -0.45, -0.55, 0.45) },
      shots: { ...base.shots, wide: { pos: [0.4, 1.75, 4.3], look: [0.3, 0.95, -0.9] }, toy: { pos: [-0.25, 1.5, 3.4], look: [-0.3, 0.55, -0.5] }, tell: { pos: [0.0, 1.5, 3.2], look: [0.0, 0.62, -0.4] }, ask: { pos: [-0.5, 1.5, 3.7], look: [-1.05, 0.66, -0.4] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); truck.position.set(0, -9, 0); truck.quaternion.identity(); } };
  };

  // ───────── heaven ─────────
  SETS["saints-heaven"] = function (THREE, scene, opts) {
    const base = SETS.heaven(THREE, scene, opts), v = new Vox(), RING = ["#cfe4fb", "#9cc8f0", "#6aa2e0", "#4478c8"];
    for (let x = -30; x <= 30; x++) for (let y = -40; y <= 40; y++) { const d = Math.hypot(x / 30.4, y / 40.4); if (d > 1) continue; const rim = d > 0.955, i = Math.min(3, Math.floor(d * 4)); v.set(x, y, 0, rim ? "#f0c95a" : i > 0 && (x * 7 + y * 13 + 700) % 37 === 0 ? "#ffe9a0" : RING[3 - i]); }
    const m = v.mesh(THREE, 0.034, { shadow: false, material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); m.position.set(0, 0.95, -3.35); scene.add(m);   // the blue light round Jesus, as icons show it: his halo is seen against it
    return { ...base, marks: { ...base.marks, "saint-l3": { pos: [-3.72, 0.61, -1.22], face: 0.7 } } };
  };

  // ───────── Confession in the Byzantine church ─────────
  // an icon of Christ, painted block by block (31 x 41): gold ground, the halo with its cross, the blessing hand and the Gospel book
  const christIconVox = () => {
    const v = new Vox(), P = (x, y, c, z = 0) => v.set(x, y, z, c), W = ["#7a4e2c", "#6e4526", "#835634"];
    for (let x = -17; x <= 17; x++) for (let y = 0; y <= 44; y++) for (const z of [-2, -1]) { P(x, y, W[Math.floor(hash(x >> 2, y >> 1) * 3)], z); if (Math.abs(x) > 15 || y < 2 || y > 42) P(x, y, W[Math.floor(hash(x >> 2, y >> 1) * 3)], 0); }
    for (let x = -15; x <= 15; x++) for (let y = 2; y <= 42; y++) {
      const X = Math.abs(x), hx = Math.hypot(x, y - 29);
      let c = hash(x >> 1, y >> 1, 9) < 0.2 ? "#e2b040" : "#ecbe50";                                                   // gold
      if (hx < 12.6) c = hx > 11.5 ? "#a8342e" : (X <= 1 || Math.abs(y - 30) <= 1) ? "#b8443a" : "#fbe08a";           // the halo and its cross
      if (y <= 19 && X <= 6 + (19 - y) * 0.9) c = x > 1 + (y - 10) * 0.35 ? "#2f56a0" : "#9a2f36";                     // red tunic, blue mantle
      if (y <= 19 && X <= 6 + (19 - y) * 0.9 && Math.abs(x - 1 - (y - 10) * 0.35) < 0.9) c = "#e8b84a";
      if (y >= 18 && y <= 37 && X <= (y > 34 ? 5 : y > 22 ? 7 : 6)) c = "#4a2c18";                                      // long brown hair
      if (y >= 22 && y <= 34 && X <= 4) c = "#e0ac78";                                                                 // the face
      if (y >= 20 && y <= 25 && X <= 4 && (X >= 3 || y <= 23)) c = "#5a3820"; if (y === 24 && X <= 2) c = "#5a3820"; if (y === 23 && X <= 1) c = "#b8605a";   // beard, lips
      if ((y === 29 || y === 30) && (X === 2 || X === 3)) c = X === 2 || y === 29 ? "#1e1410" : "#ffffff"; if (y === 32 && X >= 2 && X <= 3) c = "#4a2c18"; if (x === 0 && y >= 26 && y <= 29) c = "#c88e5c";
      if (x >= -11 && x <= -8 && y >= 9 && y <= 13) c = "#e0ac78"; if ((x === -10 || x === -9) && y >= 14 && y <= 17) c = "#e0ac78";     // the blessing hand
      if (x >= 4 && x <= 12 && y >= 4 && y <= 14) c = x === 4 || x === 12 || y === 4 || y === 14 ? "#e8b84a" : x === 8 || y === 10 ? "#e8b84a" : "#a8202c";   // the Gospel book
      P(x, y, c);
    }
    return v;
  };
  PROPS["christ-icon"] = function (THREE) { const group = new THREE.Group(); group.add(christIconVox().mesh(THREE, 0.02)); return { group }; };
  PROPS["christ-icon"].vox = christIconVox;
  // the end of the priest's stole, laid over a bowed head: violet cloth with gold edges and crosses
  const stoleVox = () => {                                                 // its path (x across, y up), block by block: over the head, down to his chest
    const v = new Vox(), W = 7, path = [];
    for (let x = 0; x <= 28; x++) path.push([x, 0]);
    for (let k = 1; k <= 17; k++) path.push([28 + Math.round(k * 0.75), -k]);
    path.forEach(([x, y], u) => { for (let w = -W; w <= W; w++) { const e = Math.abs(w) >= W - 1, X = ((u + 57) % 13) - 6, cross = (w === 0 && Math.abs(X) <= 3) || (Math.abs(w) <= 2 && X === 1); v.set(x, y, w, u === 0 ? (w & 1 ? "#f0d070" : "#c8963a") : e || cross ? "#e0b44a" : hash(w, u) < 0.12 ? "#7646a8" : "#6a3a9a"); } });
    return v;
  };
  // a kneeler with a wooden screen on it, for someone who faces +x
  const kneelerVox = () => {
    const v = new Vox(), W = ["#7a4e2c", "#714726", "#835634"], wood = (x, y, z) => W[Math.floor(hash(x >> 2, y, z >> 1) * 3)];
    for (let z = -12; z <= 12; z++) { for (let x = -16; x <= -4; x++) for (let y = 0; y <= 3; y++) if (y === 3 || Math.abs(z) > 10 || x === -16) v.set(x, y, z, y === 3 && Math.abs(z) < 11 && x > -16 ? (hash(x, z) < 0.15 ? "#93303a" : "#8a2a32") : wood(x, y, z)); for (let x = 0; x <= 5; x++) v.set(x, 22 + (x >> 1) * 0, z, wood(x, 22, z)); }
    for (let y = 0; y <= 44; y++) for (const z of [-12, -11, 11, 12]) for (const x of [2, 3]) v.set(x, y, z, wood(x, y, z));
    for (let z = -10; z <= 10; z++) for (let y = 4; y <= 21; y++) v.set(3, y, z, Math.abs(z) > 8 || y < 7 || y > 18 ? "#5e3a1e" : (Math.abs(z) <= 1 && y >= 8 && y <= 17) || (Math.abs(z) <= 3 && (y === 14 || y === 15)) ? "#d4a436" : wood(3, y, z));   // a panel with a cross
    for (let z = -12; z <= 12; z++) for (const y of [43, 44]) for (const x of [2, 3]) v.set(x, y, z, "#5e3a1e");
    for (let z = -10; z <= 10; z++) for (let y = 23; y <= 42; y++) if ((y + z + 40) % 4 === 0 || (y - z + 40) % 4 === 0) v.set(2, y, z, "#c8a870");                 // the lattice
    return v;
  };
  PROPS["confession-screen"] = function (THREE) { const group = new THREE.Group(); group.add(kneelerVox().mesh(THREE, 0.024)); return { group }; };
  PROPS["confession-screen"].vox = kneelerVox;
  SETS["kneeling-confession"] = function (THREE, scene, opts) {
    const base = SETS["latin-church"](THREE, scene, { season: "violet", ...opts }), box = boxer(THREE, scene), Z = -0.75, KX = 0.72, CX = 1.98, row = (x, z) => x > 0.38 && x < 2.35 && z > 0.1 && z < 3.5;
    const k = PROPS["confession-screen"](THREE).group; k.position.set(KX + 0.42, 0, Z); scene.add(k);
    for (const o of [...scene.children]) if (o.isMesh && o.geometry.type === "BoxGeometry" && row(o.position.x, o.position.z) && o.position.y > 0.2 && o.position.y < 0.8) scene.remove(o);   // the pews on this side are cleared away, so both of them are seen
    const keep = base.solids.map((q, i) => !(base.solidNames[i] === "a pew" && row(q[0], q[1])));
    const st = new THREE.Group(); st.position.set(CX, 0.205, Z); st.rotation.y = -0.8; scene.add(st);                                        // the violet stole on the priest's shoulders
    { const b = boxer(THREE, st); for (const x of [-0.15, 0.15]) { b(0.09, 0.3, 0.02, "#6a3a9a", x, 0.29, 0.162, { cast: false }); b(0.09, 0.03, 0.022, "#e0b44a", x, 0.17, 0.163, { cast: false }); b(0.03, 0.08, 0.022, "#e0b44a", x, 0.25, 0.163, { cast: false }); } }
    box(0.62, 0.05, 0.6, "#8a2a32", CX + 0.06, 0.175, Z); box(0.66, 0.15, 0.64, "#6e4526", CX + 0.06, 0.075, Z); box(0.07, 1.0, 0.66, "#6e4526", CX + 0.44, 0.5, Z); box(0.03, 0.5, 0.5, "#8a2a32", CX + 0.4, 0.68, Z, { cast: false });   // the priest's chair
    return { ...base,
      marks: { ...base.marks, penitent: { pos: [KX - 0.02, 0.09, Z], face: 1.05 }, confessor: { pos: [CX, 0.205, Z], face: -0.8 } },
      solids: base.solids.filter((_, i) => keep[i]), solidNames: base.solidNames.filter((_, i) => keep[i]),
      shots: { ...base.shots, confession: { pos: [1.2, 1.45, 2.5], look: [1.35, 0.6, -0.9] } } };
  };
  SETS["stole-confession"] = function (THREE, scene, opts) {
    const base = SETS["east-confession"](THREE, scene, opts), PEN = [1.72, -0.2], PR = [2.66, -0.42], IC = [0.5, 0.0], HEAD = 0.872, box = boxer(THREE, scene);   // HEAD: the top of his head; the cloth goes down with it on every bob
    const g = new THREE.Group(); g.add(stoleVox().mesh(THREE, 0.019)); g.visible = false; scene.add(g);
    // the icon of Christ he stands before, on a stand under a red cloth, turned so that he and we both see it
    const st = new THREE.Group(); st.position.set(IC[0], 0, IC[1]); st.rotation.y = 0.45; scene.add(st);
    { const b = boxer(THREE, st); b(0.56, 0.42, 0.36, "#8a2a32", 0, 0.21, 0); b(0.58, 0.05, 0.38, "#d4a436", 0, 0.035, 0); b(0.58, 0.05, 0.38, "#d4a436", 0, 0.4, 0); b(0.05, 0.24, 0.012, "#e8b84a", 0, 0.21, 0.186, { cast: false }); b(0.16, 0.05, 0.012, "#e8b84a", 0, 0.25, 0.187, { cast: false }); b(0.64, 0.04, 0.42, "#6e4526", 0, 0.445, 0); }
    const icon = PROPS["christ-icon"](THREE).group; icon.position.set(0, 0.468, 0.02); icon.rotation.x = -0.12; st.add(icon);
    let on = 0;
    return { ...base,
      marks: { ...base.marks, penitent: { pos: [PEN[0], 0, PEN[1]], face: -0.95 }, confessor: { pos: [PR[0], 0, PR[1]], face: -0.6 } },
      solids: [...base.solids, [IC[0], IC[1], 0.64, 0.42, 1.3]], solidNames: [...base.solidNames, "the icon of Christ"],
      shots: { ...base.shots, confession: { pos: [1.4, 1.75, 3.05], look: [1.6, 0.58, -0.35] } },
      parts: { ...(base.parts || {}), "stole.on": { fade: 0.9, set(k) { on = smooth(k); } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); g.visible = on > 0.02; g.rotation.y = 0.22; g.position.set(PEN[0] - 0.19, HEAD - (Math.floor(idle / 0.6) % 2) * 0.12 + (1 - on) * 0.2, PEN[1] + 0.04); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
