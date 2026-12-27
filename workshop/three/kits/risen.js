// "Jesus Is Risen!" (believe-3d lesson 9, Dec 2026). Loaded after places-bible, places-world and town.
//   SETS["easter-garden"]    the garden tomb at dawn (calvary in places-bible.js). Marks: w1..w3 (the women), angel-tomb,
//                            mary-weep, mary-turn (she turns round to him), gardener (Jesus behind her).
//                            Held: jar1, jar2 (spices). Shots: women, meet. Part tomb.stone as before.
//   SETS["apostles-room"]    the upper room (places-bible.js) with no table: `night: false` for the morning. Marks: p1..p10
//                            (the apostles), risen, mary-in, mary-door. Held: fish (it waits on a small low table).
//                            Shots: wide, risen, news.
//   SETS["resurrection-icon"] the Eastern icon of the Resurrection as a place: Jesus on the broken doors of death before his
//                            blue mandorla, Adam and Eve in their open tombs, kings and prophets on the rocks. Marks: risen,
//                            adam, eve, l1..l3, r1..r3. Shots: wide, hands. Part icon.light: the light grows.
//   SETS["easter-church-night"], SETS["easter-church-day"]  the yard before his Byzantine church (prop open-church on mark
//                            church; his houses on house-l, house-r). Marks: priest, priest-turn, server-l, server-r, g1..g8 (the
//                            people, a path left open in the middle), in-1..in-3 (by the doors). Held: candle1..candle8,
//                            cross. Shots: wide, doors, faces.
//   PROPS["open-church"]     his church (hub/public/studio/lesson3d/church-byzantine.vox) with its gold doors on hinges.
//                            Part doors: they swing open and light shines out. `lit: true`: light in the windows.
//   PROPS["hand-candle"], ["hand-cross"], ["broken-doors"]: as .vox on his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);          // turned toward a point
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  /** Something a set offers to a hand. It waits under the ground (or at `rest`) till a cue `holds:` picks it up. */
  const heldThing = (THREE, scene, make, rest = null) => {
    const g = new THREE.Group(); make(g); scene.add(g);
    g.updateMatrixWorld(true);
    // its true size, voxel by voxel (Box3.setFromObject sees only one voxel of an instanced model)
    const B = new THREE.Box3(), m4 = new THREE.Matrix4(), one = new THREE.Box3();
    g.traverse((o) => { if (!o.isInstancedMesh) return; o.geometry.computeBoundingBox(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); B.union(one.copy(o.geometry.boundingBox).applyMatrix4(m4).applyMatrix4(o.matrixWorld)); } });
    if (B.isEmpty()) B.setFromObject(g);
    const mid = B.getCenter(new THREE.Vector3()); g.userData.box = B.getSize(new THREE.Vector3()); g.children.forEach((c) => c.position.sub(mid));   // held things are placed by their middle
    if (rest) g.userData.rest = rest;
    g.position.set(...(rest || [0, -9, 0])); return g;
  };
  const restAll = (held) => Object.values(held).forEach((g) => { g.position.set(...(g.userData.rest || [0, -9, 0])); g.quaternion.identity(); });

  // ───────── the garden tomb on Easter morning ─────────
  SETS["easter-garden"] = function (THREE, scene, opts) {
    const base = SETS.calvary(THREE, scene, { ...opts, time: "dawn" }), fine = root.LessonCore.fine;
    const held = Object.fromEntries(["jar1", "jar2"].map((k, i) => [k, heldThing(THREE, scene, (g) => fine.put(THREE, g, "jug", 0, 0, 0, { size: i ? 0.021 : 0.023 }))]));
    // the tomb is really open and really empty: the solid rock and its painted doorway become walls round a small room, with a
    // stone bench and the folded linen cloths on it (John 20:5-7)
    const tx = 3.0, tz = -2.6, box = boxer(THREE, scene), is = (o, w, h) => o.isMesh && o.geometry.parameters?.width === w && o.geometry.parameters?.height === h;
    for (const o of scene.children.filter((o) => (is(o, 4.4, 2.4) && Math.abs(o.position.x - tx) < 0.01) || is(o, 1.0, 1.3) || is(o, 0.96, 1.26))) { if (is(o, 0.96, 1.26)) o.visible = false; else scene.remove(o); }
    const ROCK = "#9a8e7a", IN = "#b8a07c";
    for (const s of [-1, 1]) box(1.7, 2.4, 2.0, ROCK, tx + s * 1.35, 1.2, tz - 0.6);
    box(1.0, 1.107, 2.0, ROCK, tx, 1.8465, tz - 0.6); box(1.0, 1.3, 0.3, IN, tx, 0.65, tz - 1.35, { recv: false }); box(1.0, 0.02, 1.7, "#a08a68", tx, 0.012, tz - 0.4, { cast: false });
    // the room is cut out of the rock: chisel marks on its walls, a bench, and the linen cloths folded on it, the face cloth by itself
    const { fineLayer, pick } = root.LessonCore.voxels, T = fineLayer(0.03), CUT = ["#a8906c", "#9e8662", "#b29a76", "#947c5a"], chisel = (a, y) => (pick(CUT, Math.floor((a + (Math.floor(y / 5) % 2) * 4) / 8), Math.floor(y / 5), 2));
    for (let y = 0; y < 43; y++) { for (let i = -16; i < 16; i++) { T.set(T.r(tx) + i, y, T.r(tz - 1.2), chisel(i + 40, y)); } for (let k = T.r(tz - 1.2); k < T.r(tz + 0.38); k++) for (const s of [-1, 1]) T.set(T.r(tx) + (s < 0 ? -17 : 16), y, k, chisel(k + 200, y)); }
    T.box(tx - 0.47, 0, tz - 1.19, tx + 0.47, 0.33, tz - 0.69, (x, y, z) => (y === 10 ? pick(["#cdbb9a", "#c4b290"], x >> 2, z >> 2) : pick(["#b8a684", "#ae9c7a"], x >> 3, y >> 2)));
    T.box(tx - 0.41, 0.33, tz - 1.08, tx + 0.09, 0.42, tz - 0.8, (x, y, z) => (y === 12 ? "#d8d0bc" : (x + z) % 9 === 0 ? "#e4dcc8" : "#f4eedf")); T.box(tx - 0.35, 0.42, tz - 1.05, tx - 0.02, 0.48, tz - 0.83, (x, y, z) => (z % 5 === 0 ? "#e0d8c4" : "#f8f3e6")); T.box(tx + 0.21, 0.33, tz - 1.02, tx + 0.39, 0.39, tz - 0.84, (x) => (x % 4 === 0 ? "#dcd4c0" : "#fbf7ec")); T.box(tx + 0.24, 0.39, tz - 0.99, tx + 0.36, 0.42, tz - 0.87, "#efe8d8");
    scene.add(T.mesh(THREE, { cast: false }));
    // no garden flower where someone stands
    const feet = [[2.0, -0.95], [1.15, -0.1], [0.25, 0.7], [4.45, -0.75], [2.1, 0.35], [0.3, 0.1]];
    for (const o of scene.children) { const g = o.geometry?.parameters; if (o.isMesh && g?.width <= 0.2 && g.height <= 0.2 && o.position.y < 0.35 && feet.some(([a, b]) => Math.hypot(o.position.x - a, o.position.z - b) < 0.42)) o.visible = false; }
    const inside = new THREE.PointLight("#ffe6b8", 0.32, 1.5, 1.2); inside.position.set(tx, 1.0, tz - 0.4); scene.add(inside);
    return {
      ...base, held,
      marks: {
        ...base.marks,
        w1: { pos: [2.0, 0, -0.95], face: 1.0 }, w2: { pos: [1.15, 0, -0.1], face: 0.75 }, w3: { pos: [0.25, 0, 0.7], face: 0.85 },
        "angel-tomb": { pos: [4.45, 0, -0.75], face: -0.75 },
        "mary-weep": { pos: [2.1, 0, 0.35], face: 0.75 }, "mary-turn": { pos: [1.95, 0, 0.4], face: -1.05 },
        gardener: { pos: [0.3, 0, 0.1], face: 1.0 },
      },
      shots: {
        ...base.shots,
        women: { pos: [2.8, 1.6, 5.3], look: [2.25, 0.8, -1.0] },
        inside: { pos: [3.12, 1.15, -0.55], look: [3.0, 0.55, -3.2] },
        meet: { pos: [1.45, 1.35, 4.4], look: [1.2, 0.76, 0.1] },
      },
      tick(t, idle, since) { base.tick?.(t, idle, since); restAll(held); },
    };
  };

  // ───────── the room where the apostles were ─────────
  SETS["apostles-room"] = function (THREE, scene, opts) {
    const base = SETS["upper-room"](THREE, scene, { ...opts, table: false }), fine = root.LessonCore.fine, box = boxer(THREE, scene);
    // a small low table with a clay dish and bread; the fish lies on the dish till someone takes it
    const X = 1.55, Z = 0.85, TOP = 0.36;
    box(0.86, 0.06, 0.56, "#7a5230", X, TOP - 0.03, Z); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.07, TOP - 0.06, 0.07, "#5e3a1e", X + sx * 0.36, (TOP - 0.06) / 2, Z + sz * 0.21);
    box(0.44, 0.024, 0.26, "#a8623a", X - 0.14, TOP + 0.012, Z); box(0.36, 0.012, 0.19, "#b87a4a", X - 0.14, TOP + 0.03, Z, { cast: false });
    fine.put(THREE, scene, "bread", X + 0.26, TOP, Z, { size: 0.016 });
    const fish = heldThing(THREE, scene, (g) => fine.put(THREE, g, "fish", 0, 0, 0, { size: 0.02 }), [X - 0.14, TOP + 0.125, Z]);
    fish.userData.arc = [0.24, 0.42];   // it swings before them from hand to hand, not through an arm or a chin
    const held = { fish };
    const face = new THREE.PointLight("#fff0d4", 0.68, 5.5, 1.2); face.position.set(0.1, 1.35, 1.5); scene.add(face);   // from the front, so faces before the lamps are clear
    const at = [[-3.4, -1.5], [-2.3, -1.6], [-1.2, -1.5], [1.2, -1.5], [2.3, -1.6], [3.4, -1.5], [-3.1, -0.2], [-1.95, -0.1], [2.75, -0.25], [1.5, -0.1]];
    return {
      ...base, held,
      marks: {
        ...base.marks,
        ...Object.fromEntries(at.map(([x, z], i) => [`p${i + 1}`, { pos: [x, 0, z], face: clamp(toward(x, z, 0, 1.6), -0.85, 0.85) }])),
        risen: { pos: [0, 0, -0.35], face: 0 },
        "mary-door": { pos: [-2.0, 0, 1.45], face: 1.8 }, "mary-in": { pos: [0.0, 0, 0.8], face: 0.35 },
      },
      solids: [[X, Z, 0.86, 0.56, TOP], [-5.05, 1.8, 0.4, 2.2, 0.4]], solidNames: ["the little table", "the bench"],
      shots: {
        ...base.shots,
        wide: { pos: [0.3, 2.35, 6.3], look: [0, 0.85, -0.8] },
        risen: { pos: [0.75, 1.5, 3.3], look: [0.35, 0.78, -0.5] },
        news: { pos: [0.2, 1.75, 4.7], look: [-0.15, 0.75, -0.4] },
      },
      tick(t, idle, since) { base.tick?.(t, idle, since); restAll(held); },
    };
  };

  // ───────── the Eastern icon of the Resurrection ─────────
  const BRONZE = ["#a8742e", "#96652a", "#b88238"], IRON = ["#5a5e68", "#6c707a"];
  /** The doors of death, thrown down crosswise, with their locks, keys and nails. (x, y, z) in voxels, flat on y 0..2. */
  const doorsVox = () => {
    const v = new Vox();
    const leaf = (a, y0) => {
      const c = Math.cos(a), s = Math.sin(a);
      for (let x = -40; x <= 40; x++) for (let z = -40; z <= 40; z++) {
        const u = x * c + z * s, w = -x * s + z * c;                    // along the leaf, across it
        if (Math.abs(u) > 30 || Math.abs(w) > 9.5) continue;
        const rim = Math.abs(u) > 28 || Math.abs(w) > 7.6 || Math.abs(u) < 1.2, stud = !rim && Math.abs(((u + 60) % 7) - 3.5) < 1.1 && Math.abs(((w + 35) % 5) - 2.5) < 1.1;
        for (let y = y0; y <= y0 + 1; y++) v.set(x, y, z, rim ? "#7a4f1e" : BRONZE[Math.floor(hash(x * 3 + y, z) * 3)]);
        if (rim || stud) v.set(x, y0 + 2, z, stud ? "#e0b050" : "#8a5c26");
      }
    };
    leaf(0.5, 0); leaf(-0.5, 3);
    return v;
  };
  const scatterVox = () => {                                             // a key, a padlock, nails and a bit of chain
    const v = new Vox(), g = "#d8a840", c = (x, y, z) => IRON[(x + y + z) & 1];
    for (let x = 0; x <= 9; x++) v.set(x, 0, 0, g); for (const [x, z] of [[8, 1], [8, 2], [6, 1]]) v.set(x, 0, z, g);
    for (let x = -4; x <= 0; x++) for (let z = -2; z <= 2; z++) { const d = Math.hypot(x + 2, z); if (d <= 2.4 && d > 1) v.set(x, 0, z, g); }
    for (let x = 14; x <= 20; x++) for (let z = 0; z <= 5; z++) for (let y = 0; y <= 1; y++) v.set(x, y, z, x === 17 && (z === 2 || z === 3) && y === 1 ? "#1a1a20" : c(x, y, z));
    for (let z = -4; z < 0; z++) { v.set(15, 0, z, "#8a8e98"); v.set(19, 0, z, "#8a8e98"); } for (let x = 15; x <= 19; x++) v.set(x, 0, -4, "#8a8e98");
    for (let k = 0; k < 5; k++) { const o = -10 + k * 4; for (let a = 0; a < 8; a++) { const q = a * Math.PI / 4; v.set(o + Math.round(Math.cos(q) * 2), k & 1, 9 + Math.round(Math.sin(q) * 1.4), IRON[k & 1]); } }
    for (const [x, z] of [[-9, 0], [22, 8], [-8, 4]]) for (let k = 0; k < 5; k++) v.set(x + k, 0, z + (k >> 1), k === 0 ? "#8a8e98" : IRON[0]);
    return v;
  };
  PROPS["broken-doors"] = function (THREE) {
    const group = new THREE.Group(), m = doorsVox().mesh(THREE, 0.03); m.position.y = -6 * 0.03; group.add(m); return { group };
  };
  PROPS["broken-doors"].vox = () => { const v = doorsVox(); for (const [x, y, z, c] of scatterVox().m.values()) v.set(x - 6, y, z + 30, c); return v; };

  SETS["resurrection-icon"] = function (THREE, scene) {
    scene.background = new THREE.Color("#d9a94e");                       // gold, as an icon has it
    const box = boxer(THREE, scene), R = ["#c08a58", "#b27c4c", "#cc9864", "#a87044"], P = 0.0;
    // gold leaf behind it all, in squares that differ a little
    const GOLD = ["#dcae52", "#d4a448", "#e2b65c", "#d8a94e"];
    for (let i = 0; i < 22; i++) for (let j = 0; j < 11; j++) box(1.0, 1.0, 0.1, GOLD[Math.floor(hash(i, j) * 4)], -10.5 + i, -1.5 + j, -5.2, { cast: false, recv: false });
    // two ledges of rock with the dark pit of death between them
    box(9, 1.6, 7, R[0], -5.45, P - 0.8, -0.5, { cast: false }); box(9, 1.6, 7, R[0], 5.45, P - 0.8, -0.5, { cast: false });
    box(2.1, 1.6, 2.4, R[1], 0, P - 0.801, -3.2, { cast: false }); box(2.2, 0.1, 7, "#0e0a14", 0, -1.5, -0.4, { cast: false }); box(2.2, 1.5, 0.05, "#1a1220", 0, -0.8, -1.99, { cast: false, recv: false });
    for (const s of [-1, 1]) box(0.05, 1.5, 5, "#2a1c26", s * 0.965, -0.82, 0.55, { cast: false, recv: false });
    box(2.1, 1.62, 1.6, R[2], 0, P - 0.812, 2.3, { cast: false });                            // the near edge of the pit
    // the rocks of the icon: tall split cliffs in steps, leaning in from both sides
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
      const h = 0.55 + k * 0.42 + hash(k, s + 3) * 0.25, w = 1.0 + hash(k, s + 5) * 0.4;
      box(w, h, 1.0 + hash(k, s + 6) * 0.3, R[(k + (s > 0 ? 1 : 0)) % 4], s * (2.1 + k * 0.62), P + h / 2, -3.35 - hash(k, s + 7) * 0.5);
      box(w * 0.72, 0.16, 0.8, R[2], s * (2.1 + k * 0.62) - s * 0.08, P + h + 0.08, -3.4 - hash(k, s + 7) * 0.5);
    }
    for (let i = 0; i < 24; i++) { const x = 1.6 + hash(i, 11) * 4, s = i & 1 ? 1 : -1; box(0.16 + hash(i, 12) * 0.22, 0.1 + hash(i, 13) * 0.12, 0.16 + hash(i, 14) * 0.2, R[i % 4], s * x, P + 0.05, 1.6 + hash(i, 15) * 1.1); }
    // the step the kings and prophets stand on
    for (const s of [-1, 1]) box(3.8, 0.36, 1.0, R[2], s * 3.25, P + 0.18, -2.35);
    // the mandorla: the light around him, in rings of blue with gold stars
    const mv = new Vox(), RING = ["#e6f2ff", "#9cc8f0", "#5a92d8", "#2f62b4", "#1f4588"];
    for (let x = -21; x <= 21; x++) for (let y = -30; y <= 30; y++) {
      const d = Math.hypot(x / 21.4, y / 30.4); if (d > 1) continue;
      const i = Math.min(4, Math.floor(d * 5)), rim = d > 0.955, star = i >= 2 && !rim && (x * 7 + y * 13 + 700) % 29 === 0;
      mv.set(x, y, 0, rim ? "#f0c95a" : star ? "#ffe9a0" : RING[i]);
    }
    const mand = mv.mesh(THREE, 0.05, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); mand.position.set(0, 1.1, -1.75); mand.castShadow = false; scene.add(mand);
    // rays of light from him, growing with the part
    const rayM = new THREE.MeshBasicMaterial({ color: "#fff6cf", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const rays = [0, 1, 2, 3, 8, 9, 10, 11].map((i) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.01), rayM); m.position.y = 1.35; g.add(m); g.rotation.z = (i + 0.5) * Math.PI / 6; g.position.set(0, 1.0, -1.68 + i * 0.002); scene.add(g); return g; });
    // the doors of death under his feet, their locks and keys falling into the pit
    const doors = PROPS["broken-doors"](THREE).group; doors.position.set(0, P, -0.55); scene.add(doors);
    const bits = scatterVox().mesh(THREE, 0.032, { mat: { emissive: new THREE.Color("#3a3024") } }); bits.position.set(-0.12, -0.42, 0.62); bits.rotation.x = 0.7; scene.add(bits);
    // two open tombs, their lids pushed aside
    for (const s of [-1, 1]) {
      const x = s * 1.47, z = -0.45, S = ["#c9c0b0", "#b8ae9c", "#d8d0c0"];
      box(1.0, 0.44, 0.09, S[0], x, 0.22, z + 0.46); box(1.0, 0.44, 0.09, S[1], x, 0.22, z - 0.46); for (const e of [-1, 1]) box(0.09, 0.44, 0.84, S[0], x + e * 0.455, 0.22, z);
      box(1.08, 0.05, 0.12, S[2], x, 0.462, z + 0.46); box(1.08, 0.05, 0.12, S[2], x, 0.462, z - 0.46); box(0.82, 0.2, 0.83, "#241a22", x, 0.1, z, { cast: false });   // they are rising: their arms reach over the edge, not through it
      for (const k of [-0.28, 0, 0.28]) box(0.1, 0.2, 0.02, S[1], x + k, 0.22, z + 0.51, { cast: false });
      box(1.05, 0.09, 0.9, S[2], x + s * 1.02, 0.36, z + 0.05, { rz: -s * 0.72 });
    }
    scene.add(new THREE.HemisphereLight("#fff4dc", "#8a6a4a", 0.74));
    const sun = new THREE.DirectionalLight("#fff0d0", 0.55); sun.position.set(1.0, 8, 3.5); sun.target.position.set(0, 0, -1); scene.add(sun.target); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 }); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.03; scene.add(sun);
    const light = new THREE.PointLight("#fff2c0", 0.2, 6, 1.3); light.position.set(0, 1.3, 0.7); scene.add(light);
    let on = 0;
    const row = (s) => [1.95, 3.15, 4.35].map((x, i) => ({ pos: [s * x, 0.36, -2.3 + i * 0.1], face: -s * (0.35 + i * 0.12) }));
    const L = row(-1), Q = row(1);
    return {
      marks: { risen: { pos: [0, 0, -0.62], face: 0 }, adam: { pos: [-1.3, 0.21, -0.42], face: Math.PI / 2 - 0.5 }, eve: { pos: [1.3, 0.21, -0.42], face: -Math.PI / 2 + 0.5 },
        l1: L[0], l2: L[1], l3: L[2], r1: Q[0], r2: Q[1], r3: Q[2] },
      solids: [], solidNames: [],
      shots: { wide: { pos: [0.25, 1.75, 5.6], look: [0, 0.85, -1.2] }, hands: { pos: [0.55, 1.45, 2.9], look: [0, 0.75, -0.7] } },
      parts: { "icon.light": { fade: 2.2, set(k) { on = smooth(k); } } },
      tick(t, idle) { rayM.opacity = on * (0.3 + Math.sin(idle * 1.3) * 0.06); rays.forEach((g, i) => { g.scale.y = 0.75 + 0.25 * on + Math.sin(idle * 0.9 + i * 2.1) * 0.05; }); light.intensity = 0.1 + on * 0.12; },
    };
  };

  // ───────── his Byzantine church, with doors that open ─────────
  PROPS["open-church"] = function (THREE, { spec }) {
    const m = spec?.vox; if (!m?.data) return { group: new THREE.Group() };
    const b = root.LessonCore.modelBytes(m.data), [sx, sy] = m.size, V = 0.15, X0 = 15, DOOR = 2;
    // the door's voxels come out of the model (gold, in the doorway; and the two handles before it) and hang on hinges
    const isDoor = (x, y, z, c) => (y === DOOR && z <= 8 && x >= X0 && x < X0 + 8 && m.pal[c].toLowerCase() === "#f0c85a") || (y === DOOR - 1 && z === 2 && (x === X0 + 2 || x === X0 + 5));
    const keep = [], leaf = [new Vox(), new Vox()];
    for (let i = 0; i + 3 < b.length; i += 4) {
      const [x, y, z, c] = [b[i], b[i + 1], b[i + 2], b[i + 3]];
      if (!isDoor(x, y, z, c)) { keep.push(x, y, z, c); continue; }
      const r = x >= X0 + 4 ? 1 : 0;
      leaf[r].set(r ? x - (X0 + 8) : x - X0, z, DOOR - y, m.pal[c]);     // measured from its hinge
    }
    // behind each handle his door has a hole: filled, so no light leaks through a closed door
    for (const [r, x] of [[0, 2], [1, -3]]) if (!leaf[r].m.has(`${x},2,0`)) leaf[r].set(x, 2, 0, "#f0c85a");
    const solid = PROPS.model(THREE, { spec: { ...spec, kit: "model", vox: { ...m, data: root.LessonCore.toB64(keep) } } });
    const group = solid.group;
    const wx = (x) => (x - Math.floor(sx / 2)) * V, wz = (y) => (sy - 1 - y - Math.floor(sy / 2)) * V, off = new THREE.Vector3();
    // where Vox.mesh puts a voxel: measured, so the doors fit the doorway whatever its rule is
    { const t = new Vox(); t.set(0, 0, 0, "#ffffff"); const q = t.mesh(THREE, V); q.updateMatrixWorld(true); new THREE.Box3().setFromObject(q).getCenter(off); }
    const hinges = leaf.map((v, r) => {
      const h = new THREE.Group(), q = v.mesh(THREE, V); q.position.x -= off.x - V / 2; q.position.z -= off.z; h.add(q);
      h.position.set(wx(r ? X0 + 8 : X0) + off.x - V / 2, 0, wz(DOOR) + off.z); group.add(h); return h;
    });
    // inside: a warm lit church seen through the doors: a red runner, the icon screen with its royal doors, candles
    const box = boxer(THREE, group), cx = wx(X0 + 4) + off.x - V / 2, back = wz(15), glowM = [];
    const lit = (c, k) => { const mat = new THREE.MeshBasicMaterial({ color: c }); mat.userData = { c: new THREE.Color(c), k }; glowM.push(mat); return mat; };
    const put = (w, h, d, mat, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); q.position.set(cx + x, y, z); group.add(q); };
    put(2.0, 2.2, 0.06, lit("#e0a850", 0.3), 0, 1.2, back); put(0.62, 1.3, 0.05, lit("#8a2230", 0.3), 0, 0.8, back + 0.06); put(0.05, 1.3, 0.05, lit("#ffdc80", 0.3), 0, 0.8, back + 0.09);
    for (const s of [-1, 1]) { put(0.44, 0.8, 0.05, lit(s < 0 ? "#2f4f9a" : "#9a2a30", 0.3), s * 0.62, 0.95, back + 0.06); put(0.2, 0.2, 0.05, lit("#ffe39a", 0.3), s * 0.62, 1.15, back + 0.09); put(0.06, 0.5, 0.06, lit("#f4ecd8", 0.4), s * 0.36, 0.45, back + 0.5); put(0.07, 0.12, 0.07, lit("#ffe9a0", 0.6), s * 0.36, 0.76, back + 0.5); }
    put(0.56, 0.012, 1.9, lit("#a82a34", 0.3), 0, 0.17, back + 1.05);
    const light = new THREE.PointLight("#ffd890", 0, 7, 1.3); light.position.set(cx, 0.95, wz(DOOR) + 0.55); group.add(light);
    let k = 0;
    const set = (v) => { k = smooth(v); hinges[0].rotation.y = k * 1.72; hinges[1].rotation.y = -k * 1.72; light.intensity = k * (spec.lit ? 1.0 : 0.15); glowM.forEach((q) => q.color.copy(q.userData.c).multiplyScalar(q.userData.k + (1 - q.userData.k) * k)); };
    set(0);
    return { group, parts: { ...solid.parts, doors: { fade: 1.8, set } } };
  };
  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  root.LessonCore.toB64 = (list) => { let s = ""; for (let i = 0; i < list.length; i += 3) { const n = (list[i] << 16) | ((list[i + 1] ?? 0) << 8) | (list[i + 2] ?? 0); s += B64[n >> 18] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63]; } return s; };

  // ───────── a candle and a cross for the hand ─────────
  const candleVox = () => {
    const v = new Vox(); for (let y = 0; y <= 17; y++) for (let x = 0; x <= 1; x++) for (let z = 0; z <= 1; z++) v.set(x, y, z, y > 15 && (x ^ z) ? "#fff8e4" : "#f2e6c4");
    for (let x = -3; x <= 4; x++) for (let z = -3; z <= 4; z++) { const d = Math.hypot(x - 0.5, z - 0.5); if (d <= 3.9 && d > 1) v.set(x, d > 3 ? 8 : 7, z, d > 3 ? "#c8362f" : "#e04a3e"); }   // a paper cup that catches the wax
    v.set(0, 18, 0, "#3a2a1a"); return v;
  };
  const flameVox = () => { const v = new Vox(); for (const [x, y, z, c] of [[0, 0, 0, "#ff9a2a"], [1, 0, 0, "#ffb347"], [0, 1, 0, "#ffc860"], [1, 1, 0, "#ffd878"], [0, 0, 1, "#ffb347"], [1, 0, 1, "#ff9a2a"], [0, 1, 1, "#ffd878"], [1, 1, 1, "#ffc860"], [0, 2, 0, "#ffe9a0"], [1, 2, 1, "#ffe9a0"], [0, 3, 0, "#fff6d0"]]) v.set(x, y, z, c); return v; };
  /** The soft light round a flame. It always faces the camera, however the hand that holds it turns. */
  const candleGlow = (THREE, size = 0.8, color = "#ffb95e") => new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, amt: { value: 0.85 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xyz += normalize(-mv.xyz) * 0.12; mv.xy += position.xy; gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  PROPS["hand-candle"] = function (THREE) {
    const group = new THREE.Group(), V = 0.022; group.add(candleVox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#3a2c14") } }));
    const f = flameVox().mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); f.position.y += 18.5 * V; f.castShadow = false; group.add(f);
    const halo = candleGlow(THREE); halo.position.set(V * 0.5, 20.5 * V, V * 0.5); group.add(halo);   // it glows (his note, Dec 21)
    return { group, flame: f, halo };
  };
  PROPS["hand-candle"].vox = () => { const v = candleVox(); for (const [x, y, z, c] of flameVox().m.values()) v.set(x, y + 19, z, c); return v; };
  const handCrossVox = () => {
    const v = new Vox(), G = (x, y) => (hash(x + 20, y) < 0.5 ? "#e0b048" : "#d2a03a"), bar = (x0, y0, x1, y1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = 0; z <= 1; z++) v.set(x, y, z, G(x, y)); };
    bar(-1, 0, 1, 24); bar(-7, 15, 7, 17); bar(-4, 20, 4, 21);
    for (let x = -4; x <= 4; x++) for (let k = 0; k < 2; k++) for (let z = 0; z <= 1; z++) v.set(x, 9 - Math.round(x / 3) + k, z, G(x, k));
    for (const [x, y] of [[-7, 16], [7, 16], [0, 24], [0, 16]]) v.set(x, y, 2, x === 0 && y === 16 ? "#b8222a" : "#3a6ab0");
    return v;
  };
  PROPS["hand-cross"] = function (THREE) { const group = new THREE.Group(); group.add(handCrossVox().mesh(THREE, 0.018, { mat: { emissive: new THREE.Color("#2a1c04") } })); return { group }; };
  PROPS["hand-cross"].vox = handCrossVox;

  // ───────── the churchyard: Easter night, or a Sunday morning ─────────
  function yard(THREE, scene, night) {
    scene.background = new THREE.Color(night ? "#141a3c" : "#9fd0f4"); scene.fog = new THREE.Fog(night ? "#141a3c" : "#bfe0f6", 16, 38);
    const box = boxer(THREE, scene);
    // a paved path to the doors, and a wide stone step
    const S = night ? ["#6a6a7a", "#5e5e6e", "#747484"] : ["#c2b498", "#b4a688", "#ccbfa4"];
    for (let j = 0; j < 14; j++) for (let i = 0; i < 4; i++) box(0.4, 0.03, 0.46, S[Math.floor(hash(i, j + 20) * 3)], 0.15 + (i - 1.5) * 0.42, 0.028 + hash(i, j) * 0.006, -2.62 + j * 0.48, { cast: false });
    // grass, tulips and daisies beside it, round bushes, real trees, hills behind (meadow in core.js; by moonlight at night)
    const was = scene.children.length;
    { const B = root.LessonCore.voxels.BLOOM, PP = [[-1.1, -2.1], [1.4, -2.1], [-1.5, -0.95], [-2.65, -0.75], [-1.7, 0.25], [-2.9, 0.55], [1.8, -0.95], [2.95, -0.75], [2.0, 0.25], [3.2, 0.55], [-1.3, 0.05], [1.6, 0.05]];
      root.LessonCore.voxels.meadow(THREE, scene, { x: [-13, 13], z: [-14, 6], tint: night ? "#6c78b4" : null, high: (x, z) => (Math.abs(x) > 6.4 ? Math.min(0.5, (Math.abs(x) - 6.4) * 0.16) : 0), tufts: 560,
        clear: (x, z) => Math.abs(x - 0.15) < 1.02 || (Math.abs(x) < 3.0 && z < -2.9 && z > -6.2) || PP.some(([a, b]) => Math.hypot(a - x, b - z) < 0.42),
        drifts: [[-1.75, 1.7, B[0]], [2.05, 1.7, B[1]], [-1.7, 3.0, B[1]], [2.0, 3.0, B[4]], [-1.75, 4.3, B[2]], [2.05, 4.3, B[0]], [-3.6, -1.9, B[2]], [3.8, -1.9, B[3]], [-4.2, 1.6, B[4]], [4.4, 1.6, B[2]], [-4.8, -0.2, B[1]], [5.0, 0.0, B[0]]],
        bushes: [[-1.9, -2.75, 0.24, "#fbf6ee"], [2.2, -2.75, 0.24, "#fbf6ee"], [-3.6, -3.2, 0.34, "#f0a0b8"], [3.9, -3.2, 0.34, "#f0a0b8"], [-5.6, -1.4, 0.4], [5.9, -1.2, 0.4]],
        trees: [[-4.4, -4.4, 0.085, 1], [4.9, -5.2, 0.1, 3], [-9.3, -3.2, 0.085, 4, "tree", "#f7b8cc"], [9.6, -2.6, 0.09, 5, "tree", "#f7b8cc"], [-11.0, -7.4, 0.11, 6], [11.2, -7.6, 0.11, 7], [-5.4, -8.6, 0.09, 2, "cypress"], [5.8, -9.0, 0.09, 5, "cypress"]] }); }
    for (const o of scene.children.slice(was)) o.userData.land = true;   // the ground: the finer version in fine-places.js brings its own
    if (night) {
      const m = new THREE.MeshBasicMaterial({ color: "#fff6d8", fog: false });
      for (let i = 0; i < 110; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), m); q.position.set((hash(i, 51) - 0.5) * 40, 3.5 + hash(i, 52) * 11, -17 - hash(i, 53) * 3); q.scale.setScalar(0.6 + hash(i, 54)); scene.add(q); }
      const moon = new Vox(); for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) if (x * x + y * y <= 70) moon.set(x, y, 0, hash(x + 30, y + 30) < 0.14 ? "#e4dcc0" : "#fbf4dc");
      const mm = moon.mesh(THREE, 0.11, { material: new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }) }); mm.position.set(7.0, 7.4, -15.5); scene.add(mm);   // Easter comes after the full moon
      scene.add(new THREE.HemisphereLight("#a4b0ec", "#3a4458", 0.72));
    } else {
      const c = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false });
      for (const [x, y, k] of [[-7, 7.4, 1.2], [5.8, 8.0, 1.0], [10.5, 6.3, 0.9], [-12, 5.8, 0.9]]) for (const [dx, dy, w] of [[0, 0, 2.6], [0.4, 0.45, 1.5], [-0.8, 0.3, 1.0]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w * k, 0.5 * k, 0.4), c); q.position.set(x + dx * k, y + dy * k, -17 - dy); scene.add(q); }
      scene.add(new THREE.HemisphereLight("#f0f8ff", "#8a9a6a", 0.72));
    }
    const sun = new THREE.DirectionalLight(night ? "#c4ccff" : "#fff2d8", night ? 0.34 : 0.6); sun.position.set(-1.6, 9, 4); sun.target.position.set(0, 0, -1); scene.add(sun.target); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 22 }); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.03; scene.add(sun);
    const warm = night ? [[-1.1, 0.9], [1.4, 0.9]].map(([x, z]) => { const l = new THREE.PointLight("#ffcc8a", 0.95, 6, 1.3); l.position.set(x, 1.45, z); scene.add(l); return l; }) : [];
    const held = {}, flames = [];
    if (night) {
      for (let i = 1; i <= 8; i++) held[`candle${i}`] = heldThing(THREE, scene, (g) => { const c = PROPS["hand-candle"](THREE); g.add(c.group); flames.push(c); }), held[`candle${i}`].userData.grip = [0.11, -0.154, 0.05];
      held.cross = heldThing(THREE, scene, (g) => g.add(PROPS["hand-cross"](THREE).group));
    }
    const g = [[-1.5, -0.95], [-2.65, -0.75], [-1.7, 0.25], [-2.9, 0.55], [1.8, -0.95], [2.95, -0.75], [2.0, 0.25], [3.2, 0.55]];
    // the two altar servers' candles glow, too (their candle is part of the figure: 3.5 child-size voxels before them, 6.5 up)
    if (night) for (const [x, z, f] of [[-1.1, -2.1, 0.9], [1.4, -2.1, -0.9]]) { const h = candleGlow(THREE, 0.95), a = -0.06, b = 0.42; h.position.set(x + Math.cos(f) * a + Math.sin(f) * b, 0.77, z - Math.sin(f) * a + Math.cos(f) * b); scene.add(h); }
    return {
      held,
      marks: {
        church: { pos: [0, 0, -4.2], face: 0 }, "house-l": { pos: [-7.6, 0, -8.4], face: 0.2 }, "house-r": { pos: [7.9, 0, -8.6], face: -0.2 },
        priest: { pos: [0.15, 0, -2.0], face: Math.PI }, "priest-turn": { pos: [0.15, 0, -1.7], face: 0 },
        "server-l": { pos: [-1.1, 0, -2.1], face: 0.9 }, "server-r": { pos: [1.4, 0, -2.1], face: -0.9 },
        ...Object.fromEntries(g.map(([x, z], i) => [`g${i + 1}`, { pos: [x, 0, z], face: x < 0 ? 1.15 + (i % 3) * 0.12 : -1.15 - (i % 3) * 0.12 }])),   // turned in to the path: their faces show
        "in-1": { pos: [-0.5, 0, -0.35], face: 2.8 }, "in-2": { pos: [0.75, 0, -0.35], face: -2.8 }, "in-3": { pos: [0.15, 0, 0.3], face: Math.PI },
      },
      solids: [[0, -4.35, 5.4, 2.7, 6]], solidNames: ["the church"],
      shots: {
        wide: { pos: [0.6, 1.75, 8.3], look: [0.1, 2.35, -3.2] },
        doors: { pos: [0.9, 1.75, 3.4], look: [0.12, 0.95, -2.8] },
        faces: { pos: [0.75, 1.85, 4.3], look: [0.15, 0.7, -1.0] },
      },
      tick(t, idle) {
        restAll(held);
        flames.forEach(({ flame: f, halo }, i) => { if (halo) halo.material.uniforms.amt.value = 0.92 + Math.sin(idle * 7 + i * 1.9) * 0.08; f.scale.y = 1 + Math.sin(idle * 9 + i * 2.3) * 0.12; f.rotation.z = Math.sin(idle * 5 + i * 1.7) * 0.05; });
        warm.forEach((l, i) => { l.intensity = 0.95 + Math.sin(idle * 7 + i * 2) * 0.05; });
      },
    };
  }
  SETS["easter-church-night"] = (THREE, scene) => yard(THREE, scene, true);
  SETS["easter-church-day"] = (THREE, scene) => yard(THREE, scene, false);
})(typeof window !== "undefined" ? window : globalThis);
