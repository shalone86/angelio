// The Days After Christmas: the lesson's own kit, added to the shared ones in ../core.js. Loaded after core.js.
// Code-made (places and one prop: his rule allows that; the people are his).
//   SETS["jerusalem-gate"]  outside the wall of Jerusalem by day: the city gate, towers, an olive tree, rocks.
//                           Marks: stephen, heaven (high up: put `angel-glory` there). Shots: wide, stephen, heaven.
//   SETS["egypt-road"]      a camp by the desert road at night: a lean-to with a blanket, a small fire, palms, far
//                           pyramids, stars. Marks: sleeper, mary, angel, glory, wake, joseph-up, joseph-go,
//                           mary-go. Shots: wide, dream, road.
//   SETS["nazareth-home"]   the Holy Family's home by day, open to the camera: Joseph's workbench and tools, a table
//                           set for a meal, water jars, a loom, a doorway to the sunny yard. Marks: joseph, mary.
//                           Shots: wide, family, bench.
//   PROPS["wake-tap"]       nothing to see: a tap box over the angel and the sleeper (hit and spot `angel`).
(function (root) {
  "use strict";
  const { SETS, PROPS } = root.LessonCore;
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const boxer = (THREE, scene) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; scene.add(m); return m;
  };
  // one light from nearly overhead, with a set shadow camera: whole shadows, never cut off (docs/lesson-fixes.md)
  const sun = (THREE, scene, color, power, at, to) => {
    const key = new THREE.DirectionalLight(color, power); key.position.set(...at); key.target.position.set(...to); scene.add(key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 18 }); key.shadow.bias = -0.002; key.shadow.normalBias = 0.03;
    scene.add(key); return key;
  };
  const palm = (box, x, z, h, lean = 0) => {
    for (let i = 0; i < 6; i++) box(0.16 - i * 0.012, h / 6 + 0.005, 0.16 - i * 0.012, i % 2 ? "#6a4a2a" : "#5a3e22", x + lean * i * 0.05, h / 12 + i * h / 6, z);
    const tx = x + lean * 0.3, ty = h + 0.02;
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2 + x;
      for (let s = 1; s <= 3; s++) box(0.3, 0.05, 0.14, s === 3 ? "#2f5a34" : "#3a6a3c", tx + Math.cos(a) * s * 0.24, ty - (s - 1) * (s - 1) * 0.07, z + Math.sin(a) * s * 0.24, { ry: -a });
    }
    box(0.2, 0.12, 0.2, "#3a6a3c", tx, ty + 0.03, z);
  };

  // ───────── Jerusalem, outside the gate (Saint Stephen) ─────────
  SETS["jerusalem-gate"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8cdee");
    scene.fog = new THREE.Fog("#c8dcee", 14, 34);
    const box = boxer(THREE, scene);
    const STONE = "#d8c49a", STONE2 = "#cbb588", DARK = "#a8946a", WZ = -3.4, H = 3.4;
    box(30, 0.1, 22, "#c9b07a", 0, -0.05, 0, { cast: false });                              // dry ground
    box(2.2, 0.012, 9, "#b89c68", 0, 0.006, 1.0, { cast: false });                          // the road out of the gate
    for (let i = 0; i < 26; i++) {                                                          // stones and tufts of dry grass
      const x = (hash(i, 1) - 0.5) * 11, z = (hash(i, 2) - 0.5) * 6 + 0.4; if (Math.abs(x) < 1.5) continue;
      const g = hash(i, 3) < 0.45;
      box(g ? 0.1 : 0.16 + hash(i, 4) * 0.14, g ? 0.14 : 0.1 + hash(i, 5) * 0.08, g ? 0.1 : 0.16, g ? "#8a9a4a" : "#b0a080", x, g ? 0.07 : 0.05, z);
    }
    // the wall: two long pieces and the stones over the gate (the gate is a real opening)
    box(5.4, H, 0.7, STONE, -3.6, H / 2, WZ, { recv: false }); box(5.4, H, 0.7, STONE, 3.6, H / 2, WZ, { recv: false });
    box(1.8, H - 2.1, 0.7, STONE2, 0, (H + 2.1) / 2, WZ, { recv: false });
    box(2.0, 0.16, 0.76, DARK, 0, 2.18, WZ, { recv: false });                               // the lintel
    for (const x of [-0.98, 0.98]) box(0.16, 2.1, 0.76, DARK, x, 1.05, WZ, { recv: false }); // the gate posts
    for (let x = -6.0; x <= 6.01; x += 0.6) box(0.34, 0.3, 0.72, STONE2, x, H + 0.15, WZ - 0.001, { recv: false });   // battlements
    for (const x of [-2.2, 2.2]) {                                                          // two towers
      box(1.3, H + 1.0, 1.1, STONE2, x, (H + 1.0) / 2, WZ + 0.1, { recv: false });
      for (const dx of [-0.48, 0, 0.48]) box(0.3, 0.28, 1.12, STONE, x + dx, H + 1.14, WZ + 0.1, { recv: false });
      box(0.2, 0.5, 0.06, "#4a3a2a", x, 2.7, WZ + 0.66, { recv: false });                   // a window slit
    }
    for (const x of [-0.46, 0.46]) box(0.9, 2.0, 0.08, "#6e4526", x * 2.6, 1.0, WZ - 0.7, { ry: x > 0 ? -1.1 : 1.1 });   // the doors, swung open inward
    box(8, 2.6, 0.3, "#c4ae82", 0, 1.3, WZ - 5, { cast: false, recv: false });               // houses inside the city, seen through the gate
    for (let i = 0; i < 5; i++) box(1.2, 0.8 + hash(i, 9) * 1.2, 1.0, i % 2 ? "#d2bc90" : "#c0a878", -3 + i * 1.5, 2.9 + hash(i, 9) * 0.5, WZ - 4.4 - hash(i, 8), { cast: false, recv: false });
    // an olive tree and a low field wall
    box(0.26, 1.2, 0.26, "#6a5438", 3.6, 0.6, -1.3); box(0.16, 0.5, 0.16, "#6a5438", 3.75, 1.3, -1.25);
    for (const [dx, dy, dz, s] of [[0, 1.75, 0, 1.2], [-0.5, 1.55, 0.1, 0.8], [0.5, 1.6, -0.1, 0.9], [0.1, 2.15, 0, 0.7]]) box(s, s * 0.6, s, dy > 2 ? "#7a9060" : "#6a8052", 3.7 + dx, dy, -1.3 + dz);
    for (let i = 0; i < 6; i++) box(0.5, 0.3 + hash(i, 12) * 0.12, 0.3, i % 2 ? "#b8a47c" : "#a89468", -4.6 + i * 0.52, 0.17, -0.9 + hash(i, 13) * 0.06);
    box(0.5, 0.34, 0.4, "#a89878", -2.2, 0.17, 0.9); box(0.3, 0.2, 0.28, "#b8a888", -1.8, 0.1, 1.2);     // two big rocks
    scene.add(new THREE.HemisphereLight("#dce8ff", "#c8a870", 0.78));
    sun(THREE, scene, "#fff0d0", 0.62, [1.2, 8, 3.2], [0, 0, -0.8]);
    return {
      marks: {
        stephen: { pos: [0, 0, -0.5], face: 0.25 },
        heaven: { pos: [0.9, 2.7, -1.6] },
      },
      solids: [[-3.6, WZ, 5.4, 0.7, H], [3.6, WZ, 5.4, 0.7, H], [3.6, -1.3, 0.5, 0.5, 2], [-2.2, 0.9, 0.5, 0.4, 0.34]],
      solidNames: ["the city wall", "the city wall", "the olive tree", "a rock"],
      shots: {
        wide: { pos: [0.3, 1.7, 5.2], look: [0, 1.25, -1.5] },
        stephen: { pos: [0.55, 1.2, 1.9], look: [0, 0.85, -0.5] },
        heaven: { pos: [-1.1, 1.0, 2.7], look: [0.35, 1.55, -1.0] },
      },
    };
  };

  // ───────── the road to Egypt, at night (the angel wakes Joseph) ─────────
  SETS["egypt-road"] = function (THREE, scene) {
    scene.background = new THREE.Color("#0c1436");
    scene.fog = new THREE.Fog("#0c1436", 16, 40);
    const box = boxer(THREE, scene);
    box(40, 0.1, 30, "#5a5068", 0, -0.05, -2, { cast: false });                             // sand under the moon
    box(13, 0.012, 1.5, "#6a5e70", 3.0, 0.006, 0.2, { cast: false, ry: 0.08 });              // the road
    for (let i = 0; i < 7; i++) box(5 + hash(i, 1) * 4, 0.5 + hash(i, 2) * 0.7, 2.6, i % 2 ? "#4a4260" : "#524866", -9 + i * 3.2, 0.2, -6.5 - hash(i, 3) * 2, { cast: false });   // dunes
    for (const [x, z, s] of [[7.5, -13, 3.4], [10.6, -14.5, 2.4]]) for (let k = 0; k < 7; k++) box(s * (1 - k / 7), s / 7 * 0.75, s * (1 - k / 7), k % 2 ? "#3c3656" : "#44405e", x, 0.7 + k * s / 7 * 0.75, z, { cast: false, recv: false });   // far pyramids
    const starMat = new THREE.MeshBasicMaterial({ color: "#fff6d8" }), stars = [];
    for (let i = 0; i < 90; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), starMat);
      s.position.set((hash(i, 21) - 0.5) * 40, 3.2 + hash(i, 22) * 9, -17 - hash(i, 23) * 3); s.scale.setScalar(0.6 + hash(i, 24) * 1.2); scene.add(s); stars.push(s);
    }
    const moonM = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.1), new THREE.MeshBasicMaterial({ color: "#eef0ff" })); moonM.position.set(-6.5, 8.2, -18); scene.add(moonM);
    palm(box, -3.3, -2.2, 2.3, 1); palm(box, -2.5, -2.9, 1.8, -1); palm(box, 2.4, -2.6, 2.1, 1);
    // the lean-to: four posts, a striped cloth, a blanket and a bundle under it
    for (const [x, z, h] of [[-2.35, -1.75, 1.45], [-0.85, -1.75, 1.45], [-2.35, -0.55, 1.15], [-0.85, -0.55, 1.15]]) box(0.07, h, 0.07, "#5a3e22", x, h / 2, z);
    for (let i = 0; i < 5; i++) { const m = box(0.34, 0.03, 1.36, i % 2 ? "#8a4a3a" : "#c8b08a", -2.36 + i * 0.38, 1.33, -1.15); m.rotation.x = 0.245; }
    box(1.2, 0.03, 0.62, "#7a5a8a", -1.6, 0.016, -1.05, { cast: false }); box(1.1, 0.032, 0.1, "#c8a85a", -1.6, 0.017, -1.05, { cast: false });   // the blanket
    box(0.3, 0.2, 0.26, "#8a6a4a", -2.15, 0.1, -1.6); box(0.2, 0.26, 0.2, "#a8623a", -0.95, 0.13, -1.62);              // a bundle, a water jar
    // a small fire, burned low
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; box(0.1, 0.07, 0.1, "#6a6470", -0.4 + Math.cos(a) * 0.22, 0.035, 1.1 + Math.sin(a) * 0.22); }
    const ember = box(0.16, 0.06, 0.16, "#e8541a", -0.4, 0.05, 1.1, { cast: false, emissive: new THREE.Color("#ff6a1a") });
    const flame = box(0.07, 0.12, 0.07, "#ffb347", -0.4, 0.13, 1.1, { cast: false, emissive: new THREE.Color("#ff9a2a") });
    const fire = new THREE.PointLight("#ff9a4a", 1.1, 6, 1.5); fire.position.set(-0.4, 0.5, 1.1); scene.add(fire);
    const fill = new THREE.PointLight("#c8d4ff", 0.6, 9, 1.3); fill.position.set(-1.0, 2.2, 2.2); scene.add(fill);     // on their faces
    scene.add(new THREE.HemisphereLight("#a8b4e8", "#4a4458", 0.72));
    sun(THREE, scene, "#c8d4ff", 0.34, [-1.2, 8, 2.6], [0, 0, -0.8]);                        // the moon
    return {
      marks: {
        sleeper: { pos: [-1.6, 0.03, -1.05], face: Math.PI / 2 },
        mary: { pos: [-0.35, 0, -1.25], face: 0.35 },
        angel: { pos: [-2.95, 0, -0.95], face: 1.35 }, glory: { pos: [-3.0, 0, -1.2] }, wake: { pos: [-2.2, 0, -0.9] },
        "joseph-up": { pos: [-1.3, 0, -0.1], face: 1.2 },
        "joseph-go": { pos: [5.2, 0, 0.45], face: Math.PI / 2 }, "mary-go": { pos: [4.6, 0, -0.95], face: Math.PI / 2 },
      },
      solids: [[-0.4, 1.1, 0.5, 0.5, 0.1]],
      solidNames: ["the fire"],
      shots: {
        wide: { pos: [-0.5, 1.7, 3.9], look: [-1.0, 0.75, -1.2] },
        dream: { pos: [-1.2, 1.5, 2.5], look: [-1.75, 0.6, -1.0] },
        road: { pos: [0.9, 1.6, 3.4], look: [4.3, 0.8, -1.0] },
      },
      tick(t, idle) {
        const f = 1 + Math.sin(idle * 11) * 0.14 + Math.sin(idle * 17.3) * 0.08;
        flame.scale.y = f; fire.intensity = 1.1 * f; ember.material.emissiveIntensity = 0.8 + Math.sin(idle * 5) * 0.2;
        stars.forEach((s, i) => { if (i % 5 === 0) s.visible = Math.sin(idle * 1.3 + i) > -0.85; });
      },
    };
  };

  // ───────── the home at Nazareth, by day (the Holy Family) ─────────
  SETS["nazareth-home"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8cdee");
    const box = boxer(THREE, scene);
    const WALL = "#e2d2b0", WALL2 = "#d4c4a0", WOOD = "#7a4e2c", DWOOD = "#5e3a1e", H = 2.9, WZ = -2.5, DX = 1.9, DW = 1.0, DT = 2.0;
    box(6.6, 0.1, 5.4, "#b89a72", 0, -0.05, 0.1, { cast: false });                          // the earth floor
    box(16, 0.1, 8, "#c9b07a", 0, -0.052, -6.4, { cast: false });                           // the yard outside
    // the back wall round the doorway (pieces never share a face), and the side walls: they take no shadows
    const l = DX - DW / 2, r = DX + DW / 2;
    box(l + 3.3, H, 0.2, WALL, (l - 3.3) / 2, H / 2, WZ, { recv: false });
    box(3.3 - r, H, 0.2, WALL, (r + 3.3) / 2, H / 2, WZ, { recv: false });
    box(DW, H - DT, 0.2, WALL, DX, (H + DT) / 2, WZ, { recv: false });
    box(DW + 0.2, 0.1, 0.26, DWOOD, DX, DT + 0.05, WZ, { recv: false });
    for (const x of [l - 0.05, r + 0.05]) box(0.1, DT, 0.26, DWOOD, x, DT / 2, WZ, { recv: false });
    box(0.2, H, 5.2, WALL2, -3.2, H / 2, 0, { recv: false }); box(0.2, H, 5.2, WALL2, 3.2, H / 2, 0, { recv: false });
    for (let i = 0; i < 5; i++) box(6.4, 0.12, 0.12, DWOOD, 0, H - 0.06, -2.1 + i * 1.0, { cast: false, recv: false });   // roof beams
    // out in the yard: a fig tree, a well, far hills
    box(0.22, 1.0, 0.22, "#6a5438", 2.3, 0.5, -5.2); for (const [dx, dy, s] of [[0, 1.4, 1.1], [-0.4, 1.2, 0.7], [0.4, 1.25, 0.8]]) box(s, s * 0.6, s, "#5a8a4a", 2.3 + dx, dy, -5.2);
    box(0.7, 0.45, 0.7, "#b8a888", 1.2, 0.225, -4.4); box(0.5, 0.02, 0.5, "#3a5a7a", 1.2, 0.46, -4.4, { cast: false });
    for (let i = 0; i < 5; i++) box(5, 1.2 + hash(i, 31) * 1.4, 1, i % 2 ? "#a8b888" : "#98a878", -8 + i * 4, 0.5, -10 - hash(i, 32), { cast: false, recv: false });
    // Joseph's workbench with his tools, a board in the vise, shavings, planks against the wall
    box(1.7, 0.08, 0.6, WOOD, -1.7, 0.78, -1.9); for (const [dx, dz] of [[-0.78, -0.24], [0.78, -0.24], [-0.78, 0.24], [0.78, 0.24]]) box(0.08, 0.74, 0.08, DWOOD, -1.7 + dx, 0.37, -1.9 + dz);
    box(1.5, 0.04, 0.08, DWOOD, -1.7, 0.3, -1.66);
    box(0.9, 0.05, 0.2, "#d8b888", -1.9, 0.845, -1.85, { ry: 0.12 });                        // a board he is planing
    box(0.26, 0.09, 0.09, "#8a5a2a", -1.55, 0.915, -1.84, { ry: 0.12 }); box(0.05, 0.05, 0.05, "#5a5a62", -1.5, 0.98, -1.84);   // the plane
    box(0.05, 0.05, 0.3, DWOOD, -1.05, 0.845, -1.8, { ry: 0.5 }); box(0.14, 0.09, 0.09, "#6a6a72", -1.0, 0.845, -1.69, { ry: 0.5 });   // a mallet
    for (let i = 0; i < 9; i++) box(0.06, 0.02, 0.05, "#e8d0a0", -2.4 + hash(i, 41) * 1.5, 0.012 + (i % 3) * 0.004, -1.35 + hash(i, 42) * 0.5, { cast: false, ry: hash(i, 43) * 3 });   // shavings
    for (let i = 0; i < 3; i++) { const m = box(0.2, 1.7, 0.05, i % 2 ? "#c8a878" : "#b8945e", -2.95 + 0.012 * i, 0.85, -0.6 + i * 0.3); m.rotation.z = -0.16; }   // planks
    box(1.3, 0.05, 0.2, DWOOD, -1.7, 1.75, WZ + 0.2, { recv: false });                       // a tool shelf: a saw, a square, a jar of pegs
    box(0.5, 0.14, 0.03, "#8a8a92", -2.0, 1.845, WZ + 0.2); box(0.12, 0.1, 0.05, DWOOD, -2.3, 1.825, WZ + 0.2);
    box(0.24, 0.03, 0.03, "#c8a878", -1.5, 1.79, WZ + 0.2); box(0.03, 0.2, 0.03, "#c8a878", -1.61, 1.875, WZ + 0.2); box(0.12, 0.16, 0.12, "#a8623a", -1.2, 1.855, WZ + 0.2);
    // the table set for a meal: bread, a bowl, three cups; two stools and a small one
    box(1.1, 0.06, 0.7, WOOD, 0.3, 0.52, 0.5); for (const [dx, dz] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]]) box(0.07, 0.49, 0.07, DWOOD, 0.3 + dx, 0.245, 0.5 + dz);
    box(0.24, 0.08, 0.16, "#c8904a", 0.15, 0.59, 0.45); box(0.18, 0.06, 0.18, "#a8623a", 0.55, 0.58, 0.6);
    for (const [dx, dz] of [[-0.25, 0.7], [0.0, 0.3], [0.7, 0.4]]) box(0.06, 0.08, 0.06, "#b87a4a", 0.3 + dx * 0.6, 0.59, 0.2 + dz * 0.6);
    box(0.3, 0.3, 0.3, DWOOD, -0.55, 0.15, 0.55); box(0.3, 0.3, 0.3, DWOOD, 1.15, 0.15, 0.55); box(0.24, 0.2, 0.24, DWOOD, 0.3, 0.1, 1.15);
    box(2.0, 0.012, 1.5, "#a8584a", 0.3, 0.006, 0.55, { cast: false }); box(1.7, 0.014, 1.2, "#d8b87a", 0.3, 0.007, 0.55, { cast: false });   // a woven mat
    // by the right wall: water jars, a loom with cloth on it, a shelf of bowls, a hanging oil lamp
    box(0.36, 0.55, 0.36, "#a8623a", 2.75, 0.275, -2.0); box(0.24, 0.1, 0.24, "#8a4a2a", 2.75, 0.6, -2.0); box(0.28, 0.4, 0.28, "#b8724a", 2.4, 0.2, -2.1);
    for (const z of [-0.6, 0.5]) box(0.08, 1.5, 0.08, DWOOD, 2.9, 0.75, z); box(0.08, 0.08, 1.3, DWOOD, 2.9, 1.5, -0.05); box(0.08, 0.08, 1.3, DWOOD, 2.9, 0.3, -0.05);
    box(0.03, 0.75, 1.0, "#4a6a9a", 2.88, 1.08, -0.05, { cast: false }); box(0.032, 0.1, 1.0, "#e8dcc0", 2.88, 0.95, -0.05, { cast: false });
    box(0.2, 0.05, 1.1, DWOOD, 3.0, 1.9, 1.5, { recv: false }); for (let i = 0; i < 3; i++) box(0.14, 0.09, 0.16, i % 2 ? "#b8724a" : "#c8a878", 3.0, 1.97, 1.15 + i * 0.35);
    box(0.02, 0.5, 0.02, "#3a3028", 0.3, H - 0.37, 0.0, { cast: false }); box(0.16, 0.06, 0.12, "#a8623a", 0.3, H - 0.65, 0.0, { cast: false });
    box(1.2, 0.05, 0.22, DWOOD, 0.2, 1.5, WZ + 0.21, { recv: false });                       // a shelf: scrolls and jars
    for (let i = 0; i < 3; i++) box(0.3, 0.07, 0.07, i % 2 ? "#e8dcc0" : "#d8c8a0", -0.15, 1.56 + i * 0.072, WZ + 0.2 + (i % 2) * 0.01, { cast: false });
    box(0.16, 0.24, 0.16, "#a8623a", 0.3, 1.645, WZ + 0.21); box(0.14, 0.16, 0.14, "#c8a878", 0.6, 1.605, WZ + 0.21);
    box(0.5, 0.4, 0.06, "#b89a72", 0.2, 2.2, WZ + 0.13, { cast: false, recv: false }); box(0.12, 0.05, 0.08, "#a8623a", 0.2, 2.07, WZ + 0.18, { cast: false });   // a lamp in its niche
    const nl = box(0.03, 0.06, 0.03, "#ffb347", 0.25, 2.12, WZ + 0.18, { cast: false, emissive: new THREE.Color("#ff9a2a") });
    box(0.3, 0.2, 0.3, "#c8a85a", -0.75, 2.2, -1.9, { cast: false }); box(0.02, 0.5, 0.02, "#3a3028", -0.75, 2.55, -1.9, { cast: false });   // a basket hung from a beam
    box(0.6, 0.3, 0.4, "#7a5a3a", -2.6, 0.15, 1.6); box(0.62, 0.04, 0.42, DWOOD, -2.6, 0.32, 1.6);                     // a chest
    box(0.9, 0.012, 0.5, "#6a8a5a", -0.9, 0.006, -1.0, { cast: false });                                               // a small mat by the bench
    scene.add(new THREE.HemisphereLight("#fff4dc", "#b89a72", 0.8));
    const door = new THREE.PointLight("#fff0c8", 0.6, 7, 1.2); door.position.set(DX, 1.6, WZ + 0.6); scene.add(door);   // daylight in at the door
    sun(THREE, scene, "#fff0d0", 0.42, [0.8, 8, 2.4], [0, 0, -0.6]);
    return {
      marks: {
        joseph: { pos: [-1.5, 0, -1.2], face: 0.35 },
        mary: { pos: [0.75, 0, -0.75], face: -0.3 },
      },
      solids: [[-1.7, -1.9, 1.7, 0.6, 0.8], [0.3, 0.5, 1.1, 0.7, 0.55], [2.75, -2.0, 0.4, 0.4, 0.6], [-2.6, 1.6, 0.6, 0.4, 0.3], [0, WZ, 6.6, 0.2, H]],
      solidNames: ["the workbench", "the table", "the water jar", "the chest", "the wall"],
      shots: {
        wide: { pos: [0.1, 1.8, 4.2], look: [0, 0.9, -1.4] },
        family: { pos: [0.1, 1.4, 2.4], look: [-0.35, 0.75, -1.0] },
        bench: { pos: [-0.2, 1.5, 1.5], look: [-1.6, 0.8, -1.7] },
      },
    };
  };

  PROPS["wake-tap"] = function (THREE) {
    const group = new THREE.Group();
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 1.7), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.7; group.add(hit);
    const spot = new THREE.Object3D(); spot.position.set(-0.3, 1.25, 0.4); group.add(spot);
    return { group, hits: { angel: hit }, spots: { angel: spot } };
  };
})(typeof window !== "undefined" ? window : globalThis);
