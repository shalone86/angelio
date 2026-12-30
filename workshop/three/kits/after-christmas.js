// The Days After Christmas: the lesson's own kit, added to the shared ones in ../core.js. Loaded after core.js.
// Code-made (places and one prop: his rule allows that; the people are his).
//   SETS["jerusalem-gate"]  outside the wall of Jerusalem by day: the city gate, towers, an olive tree, rocks.
//                           Marks: stephen, heaven (high up: put `angel-glory` there). Shots: wide, stephen, heaven.
//   SETS["egypt-road"]      a camp by the desert road at night: a lean-to with a blanket, a small fire, palms, far
//                           pyramids, stars. Marks: sleeper, baby-z, mary-z (asleep), mary, angel, glory, wake, joseph-up, joseph-go,
//                           mary-go. Shots: wide, dream, road.
//   SETS["nazareth-home"]   the Holy Family's home by day, open to the camera: one small room of field stones
//                           under a reed roof: Joseph's plank bench, a clay oven, a hand mill, jars, mats. Marks: joseph, mary, angel.
//                           Shots: wide, family, bench, yes (low, on Mary and her visitor).
//   PROPS["wake-tap"]       nothing to see: a tap box over the angel and the sleeper (hit and spot `angel`).
(function (root) {
  "use strict";
  const { Vox } = root.LessonCore;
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
    box(2.0, 0.16, 0.77, DARK, 0, 2.174, WZ, { recv: false });                               // the lintel
    for (const x of [-0.965, 0.965]) box(0.17, 2.1, 0.76, DARK, x, 1.05, WZ, { recv: false }); // the gate posts, a little into the opening: in one plane with the wall's end they flickered (his note, Dec 22)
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
    scene.fog = new THREE.Fog("#141c44", 14, 44);
    const box = boxer(THREE, scene), G = 0.2, pick = (list, a, b) => list[Math.floor(hash(a, b) * list.length) % list.length];
    const put = (v, size, x, y, z, ry = 0, o = {}) => { const m = v.mesh(THREE, size, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    // the desert (his note, Dec 22: more detail): sand with wind ripples and a worn road going off to the right; behind the
    // camp the Nile with reeds and the moon on it; past the river, dunes, a village with lit windows and the pyramids
    const roadZ = (x) => 0.2 - (x - 3) * 0.03 + Math.sin(x * 0.5) * 0.12, bankN = (x) => -5.9 + Math.sin(x * 0.33) * 0.35, bankF = (x) => -8.9 + Math.sin(x * 0.27 + 2) * 0.45;
    const dune = (x, z) => { const d = bankF(x) - z; return d < 0.4 ? 0 : Math.max(0, Math.round(Math.min(1, d / 5) * (3.4 + Math.sin(x * 0.42 + z * 0.2) * 2.3 + Math.sin(x * 0.17 - z * 0.5 + 1) * 2.2))); };
    const land = new Vox(), water = new Vox();
    for (let ix = -80; ix <= 100; ix++) for (let iz = -88; iz <= 34; iz++) {
      const x = (ix + 0.5) * G, z = (iz + 0.5) * G, n = hash(ix, iz + 300), wet = z < bankN(x) && z > bankF(x);
      if (wet) { water.set(ix, -2, iz, n < 0.16 ? "#3a4a86" : n < 0.6 ? "#26356c" : "#223062"); continue; }
      const h = dune(x, z), low = Math.min(dune(x - G, z), dune(x + G, z), dune(x, z + G), dune(x, z - G)), bank = z < bankN(x) + 0.5 && z > bankF(x) - 0.5, r = Math.abs(z - roadZ(x)), road = r < 0.78 && x > -4.4;
      const ripple = Math.sin(z * 5.2 + Math.sin(x * 0.8) * 1.6) > 0.72;
      for (let y = Math.max(-1, Math.min(low, h - 1)); y <= h - 1; y++) land.set(ix, y, iz, h > 0 ? (y < h - 1 ? "#453d5c" : pick(["#57507a", "#514a72", "#5d5680"], ix, iz)) : bank ? pick(["#40504e", "#3a4a4a", "#475652"], ix, iz) : road ? (Math.abs(r - 0.42) < 0.11 ? "#625670" : pick(["#74687a", "#6e6276", "#7a6e80"], ix, iz)) : ripple ? "#524862" : pick(["#5a5068", "#5e546c", "#584e66"], ix, iz));
    }
    const landM = land.mesh(THREE, G, { shadow: false }); landM.receiveShadow = true; scene.add(landM); scene.add(root.LessonCore.voxels.liveWater(THREE, water.mesh(THREE, G, { shadow: false }), { deep: "#1c2a5c", light: "#3a4c8c", sky: "#6a7ab8", sun: "#dfe6ff", flow: [0.18, 0] }));
    const reeds = new Vox();                                                                        // papyrus along both banks
    for (let i = 0; i < 230; i++) { const x = -9.5 + hash(i, 41) * 22, far = hash(i, 42) < 0.35, z = (far ? bankF(x) : bankN(x)) + (hash(i, 43) - 0.5) * 0.5, a = Math.round(x / 0.05), c = Math.round(z / 0.05), h = 9 + Math.floor(hash(i, 44) * 11);
      for (let y = -3; y < h; y++) reeds.set(a, y, c, y % 5 ? "#3c5a48" : "#35503f"); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) reeds.set(a + p, h, c + q, "#5a7a52"); reeds.set(a, h, c, "#6a8a5a"); }
    scene.add(reeds.mesh(THREE, 0.05, { shadow: false }));
    const pyramid = (n) => { const v = new Vox(); for (let y = 0; y < n; y++) { const r = n - y; for (let a = -r; a < r; a++) { for (const [x, z, c] of [[a, r - 1, 1], [a, -r, 0], [r - 1, a, 0], [-r, a, 2]]) v.set(x, y, z, pick([["#4a4468", "#463f62"], ["#6a6390", "#645d88"], ["#7d76a6", "#77709e"]][c], x + y * 7, z)); } } return v; };
    put(pyramid(15), 0.27, 7.2, 0.3, -14.2, 0.12, { shadow: false }); put(pyramid(11), 0.25, 11.6, 0.3, -13.4, 0.12, { shadow: false }); put(pyramid(8), 0.22, 3.2, 0.4, -15.4, 0.12, { shadow: false });
    const homes = new Vox(), lit = new Vox();                                                      // a mud-brick village over the river
    [[-46, -52, 9, 8, 7], [-36, -56, 8, 11, 7], [-27, -51, 8, 7, 7], [-56, -57, 9, 9, 7], [-18, -56, 7, 8, 6]].forEach(([hx, hz, w, h, d], i) => {
      for (let x = 0; x < w; x++) for (let y = -2; y <= h; y++) for (let z = 0; z < d; z++) if (x === 0 || z === 0 || x === w - 1 || z === d - 1 || y === h - 1) if (y < h || x === 0 || x === w - 1 || z === d - 1) homes.set(hx + x, y, hz + z, z === d - 1 && x > w - 4 && x < w - 1 && y < 4 ? "#2c2440" : pick(["#6a5c78", "#645672", "#70627e"], x + hx + y * 5, z));
      for (const wx of i % 2 ? [2] : [1, w - 3]) for (let y = 4; y < 6; y++) lit.set(hx + wx, y, hz + d, "#ffcf7a");
    });
    const homesM = homes.mesh(THREE, G, { shadow: false }); homesM.position.set(0.013, 0, -0.013); scene.add(homesM, lit.mesh(THREE, G, { mat: { emissive: new THREE.Color("#ffb347"), fog: false }, shadow: false }));
    const small = new Vox();                                                                       // stones, dry grass and little desert flowers
    for (let i = 0; i < 190; i++) { const x = -7 + hash(i, 51) * 18, z = -5.2 + hash(i, 52) * 9.4; if (Math.abs(z - roadZ(x)) < 0.85 || (x > -3.4 && x < 0.9 && z > -3 && z < 2.3)) continue; const a = Math.round(x / 0.04), c = Math.round(z / 0.04);
      if (hash(i, 53) < 0.45) { const r = 1 + Math.floor(hash(i, 54) * 3); for (let p = -r; p <= r; p++) for (let q = -r; q <= r; q++) for (let y = 0; y <= r; y++) if (Math.hypot(p, y * 1.3, q) <= r + 0.3) small.set(a + p, y, c + q, pick(["#6a6078", "#5f566e", "#746a84"], p + a + y, q + c)); }
      else for (const [p, q, h] of [[0, 0, 5], [1, 0, 3], [-1, 1, 4], [0, -1, 3], [1, 1, 2]]) for (let y = 0; y < h; y++) small.set(a + p, y, c + q, y === h - 1 && hash(i, 55) < 0.35 ? "#c8b8dc" : "#4c5e58"); }
    scene.add(small.mesh(THREE, 0.04, { shadow: false }));
    const starMat = new THREE.MeshBasicMaterial({ color: "#fff6d8" }), stars = [];
    for (let i = 0; i < 170; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), starMat), a = (hash(i, 21) - 0.5) * 2.9;
      s.position.set(Math.sin(a) * 21, 3.6 + hash(i, 22) * 11, -Math.cos(a) * 21 + 1); s.scale.setScalar(0.6 + hash(i, 24) * 1.2); scene.add(s); stars.push(s);
    }
    const moonV = new Vox(); for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) if (Math.hypot(x, y) < 8.4) moonV.set(x, y, 0, [[-3, 3, 2], [3, 1, 1.6], [-1, -4, 1.8], [4, -4, 1.2]].some(([a, b, r]) => Math.hypot(x - a, y - b) < r) ? "#ccd2f0" : "#f2f4ff");
    put(moonV, 0.075, -6.5, 8.2, -18, 0, { shadow: false, mat: { emissive: new THREE.Color("#c8ccee"), fog: false } });
    // date palms: a ringed trunk and drooping leaves made of small blocks (the fuller palm from the Jerusalem square)
    const palmV = (seed) => { const v = new Vox(); let x = 0; for (let y = -1; y < 40; y++) { x = Math.round(Math.sin(y / 40 * 1.5) * (seed % 2 ? 4 : -4)); const r = y < 3 ? 2.4 : 1.6; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b <= r * r) v.set(x + a, y, b, y % 4 === 0 ? "#4c3a2c" : pick(["#6a4e38", "#624832"], a + y, b)); }
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + 0.2 + seed, L = 15; for (let s = 1; s <= L; s++) { const px = x + Math.cos(a) * s, pz = Math.sin(a) * s, py = 40 + Math.round(3 * Math.sin(s / L * 2.6) - (s / L) ** 2 * 7), w = s < 3 ? 0 : s > L - 3 ? 1 : 2; for (let q = -w; q <= w; q++) v.set(Math.round(px - Math.sin(a) * q), py - Math.abs(q), Math.round(pz + Math.cos(a) * q), pick(["#33593c", "#3a6444", "#2e5236"], s + k, q)); } }
      for (let k = 0; k < 14; k++) v.set(x + Math.round(Math.cos(k * 1.9) * 2), 37 - (k % 3), Math.round(Math.sin(k * 1.9) * 2), "#8a5a34"); return v; };
    for (const [x, z, s, q] of [[-3.5, -2.5, 0.056, 1], [-2.5, -3.3, 0.046, 2], [2.4, -2.9, 0.052, 3], [6.2, -3.9, 0.06, 4], [6.9, -3.2, 0.044, 5], [-6.4, -4.2, 0.058, 6], [9.6, -4.4, 0.055, 7]]) put(palmV(q), s, x, 0, z, q * 1.3);
    // the lean-to: four posts, a striped cloth, a blanket and a bundle under it
    for (const [x, z, h] of [[-2.35, -2.2, 1.5], [-0.85, -2.2, 1.5], [-2.35, -0.45, 1.15], [-0.85, -0.45, 1.15]]) box(0.07, h, 0.07, "#5a3e22", x, h / 2, z);
    for (let i = 0; i < 5; i++) { const m = box(0.34, 0.03, 1.95, i % 2 ? "#8a4a3a" : "#c8b08a", -2.36 + i * 0.38, 1.36, -1.32); m.rotation.x = 0.197; }
    box(1.3, 0.03, 1.62, "#7a5a8a", -1.6, 0.016, -1.32, { cast: false }); box(1.2, 0.032, 0.1, "#c8a85a", -1.6, 0.017, -1.32, { cast: false });   // the blanket
    box(0.3, 0.2, 0.26, "#8a6a4a", -0.45, 0.1, -2.1); box(0.2, 0.26, 0.2, "#a8623a", -0.1, 0.13, -2.0);              // a bundle, a water jar
    box(1.35, 0.03, 0.66, "#8a6a4a", -1.3, 0.016, 0.5, { cast: false }); box(1.25, 0.032, 0.08, "#5a7a6a", -1.3, 0.017, 0.5, { cast: false });   // Joseph's own mat, by the fire
    // a small fire, burned low
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; box(0.1, 0.07, 0.1, "#6a6470", 0.1 + Math.cos(a) * 0.22, 0.035, 1.5 + Math.sin(a) * 0.22); }
    for (const [ry, y] of [[0.5, 0.05], [2.2, 0.08]]) { const m = box(0.34, 0.07, 0.07, "#4a2e1c", 0.1, y, 1.5); m.rotation.y = ry; }
    const burn = root.LessonCore.livingFire(THREE, scene, 0.1, 0.1, 1.5, 0.4);
    const fire = new THREE.PointLight("#ff9a4a", 1.1, 6, 1.5); fire.position.set(0.1, 0.5, 1.5); scene.add(fire);
    const fill = new THREE.PointLight("#c8d4ff", 0.6, 9, 1.3); fill.position.set(-1.0, 2.2, 2.2); scene.add(fill);     // on their faces
    scene.add(new THREE.HemisphereLight("#a8b4e8", "#4a4458", 0.72));
    sun(THREE, scene, "#c8d4ff", 0.34, [-1.2, 8, 2.6], [0, 0, -0.8]);                        // the moon
    return {
      marks: {
        // Joseph sleeps apart, on his own mat by the fire, like a guard at the door (his OK, Dec 19: Mary ever-virgin, Joseph her guardian)
        sleeper: { pos: [-1.3, 0.03, 0.5], face: Math.PI / 2 }, "baby-z": { pos: [-1.75, -0.049, -0.95], face: Math.PI / 2 }, "child-z": { pos: [-1.22, 0.14, -0.86] }, "mary-z": { pos: [-1.6, 0.03, -1.5], face: Math.PI / 2 },
        mary: { pos: [-0.3, 0, -1.2], face: 0.35 },
        angel: { pos: [-2.75, 0, 0.45], face: 1.5 }, glory: { pos: [-2.85, 0, 0.2] }, wake: { pos: [-2.0, 0, 0.5] },
        "joseph-up": { pos: [-1.3, 0, 0.5], face: 1.2 },
        "joseph-go": { pos: [13.4, 0, 1.7], face: Math.PI / 2 }, "mary-go": { pos: [13.4, 0, 0.7], face: Math.PI / 2 },   // well past the side of the picture (his note, Dec 22: they walk all the way off)
      },
      solids: [[0.1, 1.5, 0.5, 0.5, 0.1]],
      solidNames: ["the fire"],
      shots: {
        wide: { pos: [-0.5, 1.7, 3.9], look: [-1.0, 0.75, -1.2] },
        dream: { pos: [-0.7, 1.6, 3.3], look: [-1.8, 0.55, -0.3] },
        road: { pos: [0.9, 1.6, 3.4], look: [4.3, 0.8, -1.0] },
      },
      tick(t, idle) {
        const f = 1 + Math.sin(idle * 11) * 0.14 + Math.sin(idle * 17.3) * 0.08;
        burn(idle); fire.intensity = 1.1 * f;
        stars.forEach((s, i) => { if (i % 5 === 0) s.visible = Math.sin(idle * 1.3 + i) > -0.85; });
      },
    };
  };

  // ───────── the home at Nazareth, by day (the Holy Family) ─────────
  // His note, Dec 19: "much smaller and look more rustic and ancient". One small room of rough field stones under a
  // roof of crooked poles and reeds; an earth floor; a clay oven, a hand mill, jars, sleeping mats; Joseph's bench is
  // a plank on two stumps. Nothing planed smooth, nothing painted.
  SETS["nazareth-home"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8cdee");
    const box = boxer(THREE, scene);
    const MUD = "#b8a07a", MUD2 = "#a8906c", STONES = ["#a89878", "#9a8a6c", "#b4a484", "#8e8064", "#a39272"], WOOD = "#6a4a2a", DWOOD = "#4e3418";
    const H = 2.25, WZ = -2.0, HX = 2.2, DX = 1.25, DW = 0.8, DT = 1.65;
    box(4.6, 0.1, 4.0, "#9a7e58", 0, -0.05, -0.1, { cast: false });                          // the trodden earth floor
    box(16, 0.1, 8, "#c9b07a", 0, -0.052, -5.9, { cast: false });                           // the yard outside
    // the back wall round the low doorway, and the side walls: mud and stone (walls take no shadows)
    const l = DX - DW / 2, r = DX + DW / 2;
    box(l + HX + 0.1, H, 0.3, MUD, (l - HX - 0.1) / 2, H / 2, WZ, { recv: false });
    box(HX + 0.1 - r, H, 0.3, MUD, (r + HX + 0.1) / 2, H / 2, WZ, { recv: false });
    box(DW, H - DT, 0.3, MUD, DX, (H + DT) / 2, WZ, { recv: false });
    box(DW + 0.5, 0.18, 0.36, DWOOD, DX + 0.03, DT + 0.07, WZ, { recv: false, ry: 0.02 });   // a rough beam over the door, a little below the wall's edge (level with it, the two undersides flickered)
    box(0.3, H, 3.8, MUD2, -HX - 0.15, H / 2, -0.1, { recv: false }); box(0.3, H, 3.8, MUD2, HX + 0.15, H / 2, -0.1, { recv: false });
    // field stones showing in the walls, each a different size, standing a little proud of the mud
    for (let i = 0; i < 70; i++) {
      const w = 0.22 + hash(i, 51) * 0.3, h = 0.14 + hash(i, 52) * 0.16, c = STONES[i % 5], out = 0.02 + hash(i, 55) * 0.03;
      const x = -HX + 0.2 + hash(i, 53) * (2 * HX - 0.4), y = 0.1 + hash(i, 54) * (H - 0.25);
      if (x > l - 0.3 && x < r + 0.3 && y < DT + 0.3) continue;                              // not across the doorway
      if (Math.abs(x + 0.2) < 0.4 && Math.abs(y - 1.55) < 0.35) continue;                     // nor the lamp's niche
      box(w, h, 0.1, c, x, y, WZ + 0.11 + out, { cast: false, recv: false });
    }
    for (const side of [-1, 1]) for (let i = 0; i < 34; i++) {
      const d = 0.22 + hash(i, 61 + side) * 0.3, h = 0.14 + hash(i, 62 + side) * 0.16, out = 0.02 + hash(i, 65) * 0.03;
      box(0.1, h, d, STONES[(i + 2) % 5], side * (HX - 0.04 - out), 0.1 + hash(i, 64 + side) * (H - 0.25), -1.7 + hash(i, 63 + side) * 3.2, { cast: false, recv: false });
    }
    box(2 * HX + 0.6, 0.17, 0.28, "#8a7654", 0, H + 0.08, WZ, { cast: false, recv: false }); for (const x of [-1, 1]) box(0.28, 0.17, 3.7, "#7e6b4c", x * (HX + 0.15), H + 0.08, -0.1, { cast: false, recv: false });   // mud up to the reeds: a strip of sky showed
    // the roof: crooked poles, and reeds laid over them
    box(4.9, 0.08, 4.0, "#8a7a4a", 0, H + 0.2, -0.1, { cast: false, recv: false });
    for (let i = 0; i < 6; i++) box(4.8, 0.1 + hash(i, 71) * 0.05, 0.11 + hash(i, 72) * 0.05, i % 2 ? WOOD : DWOOD, 0, H + 0.08, -1.75 + i * 0.66 + hash(i, 73) * 0.1, { cast: false, recv: false, ry: (hash(i, 74) - 0.5) * 0.05 });
    for (let i = 0; i < 14; i++) box(0.05, 0.14 + hash(i, 76) * 0.12, 0.05, "#a8985a", -2.0 + hash(i, 75) * 4.0, H + 0.04, 1.72, { cast: false, recv: false });   // reed ends hanging at the front
    // a cloth pulled aside at the doorway; outside: a fig tree, a stone well, far hills
    box(0.22, DT - 0.1, 0.05, "#8a5a4a", l + 0.11, (DT - 0.1) / 2 + 0.05, WZ + 0.19, { cast: false, recv: false });
    {   // through the door (it was one flat green slab): a well, a fig tree to the side, a path, and Nazareth's little white houses climbing the hill behind
      const v = root.LessonCore.voxels, F = v.fineLayer(0.05), h = v.hash, P = (q, a, b) => q[Math.floor(h(a, b, 9) * q.length)], X0 = 1.9;
      for (let x = -60; x <= 60; x++) for (let k = 0; k < 5; k++) { const top = Math.round(14 + k * 7 + Math.sin(x * 0.07 + k * 1.7) * 3 + (k === 4 ? Math.sin(x * 0.05) * 5 : 0)); for (let y = 0; y <= top; y++) F.set(x, y, -k * 14, y >= top - 1 ? P(["#a9b878", "#9cae6c", "#b6c284"], x >> 1, k) : P(k > 2 ? ["#b9bd8c", "#aeb584"] : ["#c4ae7c", "#b8a270", "#ccb888"], x >> 2, y >> 1)); }
      for (const [hx, k, w, t] of [[-20, 1, 14, 10], [2, 1, 12, 12], [22, 1, 14, 9], [-8, 2, 12, 11], [13, 2, 11, 10], [-30, 2, 13, 10], [32, 2, 12, 12], [0, 3, 10, 9], [-19, 3, 10, 10], [22, 3, 11, 9]]) { const y0 = 13 + k * 7, z0 = -k * 14 + 1; for (let x = 0; x < w; x++) for (let y = 0; y < t; y++) for (let z = 0; z < 8; z++) F.set(hx + x, y0 + y, z0 + z, y === t - 1 ? "#cdb68e" : z === 7 && x > w / 2 && x < w / 2 + 4 && y < 6 ? "#6a4a2e" : z === 7 && x > 1 && x < 4 && y > 4 && y < 8 ? "#4a3a30" : P(["#efe4cc", "#e6d8bc", "#f4ecd8"], (x + hx) >> 2, y >> 1)); for (let x = 0; x < w; x += 1) F.set(hx + x, y0 + t, z0 + 7, "#d8c49c"); }
      for (const [x, k, r] of [[-3, 1, 5], [17, 1, 5], [8, 2, 4], [-14, 2, 4], [14, 3, 4], [-33, 1, 6]]) F.ball(x * 0.05, (15 + k * 7) * 0.05 + r * 0.03, -k * 0.7 + 0.35, r * 0.05, r * 0.05, r * 0.045, (a, b, c) => P(["#6f9458", "#5f8449", "#7da266"], a, b + c), 0.25);
      const far = F.mesh(THREE, { cast: false, recv: false }); far.position.set(X0, -0.1, -7.2); scene.add(far);
      const T = v.fineLayer(0.05), tx = 2.75, tz = -4.6; T.box(tx - 0.1, 0, tz - 0.1, tx + 0.1, 1.05, tz + 0.1, (x, y, z) => P(["#6a5438", "#7a6244", "#5e4a30"], x + z, y >> 2)); for (const [dx, dy, dz, r] of [[0, 1.45, 0, 0.6], [-0.45, 1.25, 0.1, 0.42], [0.45, 1.3, 0, 0.45]]) T.ball(tx + dx, dy, tz + dz, r, r * 0.8, r * 0.85, (a, b, c) => (h(a, b, c) > 0.97 ? "#7a4a78" : P(["#5a8a4a", "#6a9a56", "#4c7a40"], a + c, b)), 0.25);
      const wx = 1.15, wz = -4.0; for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) { const d = Math.hypot(x, z); if (d > 8.2) continue; for (let y = 0; y < 9; y++) if (d > 5.6) T.set(T.r(wx) + x, y, T.r(wz) + z, P(["#b8a888", "#c6b898", "#a89876"], Math.round(Math.atan2(z, x) * 4 + (y >> 1)), y >> 1)); else if (y === 6) T.set(T.r(wx) + x, y, T.r(wz) + z, h(x >> 1, z >> 1) > 0.8 ? "#8fc4dc" : "#3f7f9f"); }
      scene.add(T.mesh(THREE));
    }
    // a niche in the wall with a clay lamp
    box(0.5, 0.4, 0.06, "#8a7654", -0.2, 1.55, WZ + 0.17, { cast: false, recv: false }); box(0.14, 0.05, 0.1, "#a8623a", -0.2, 1.4, WZ + 0.22, { cast: false });
    const nl = box(0.03, 0.06, 0.03, "#ffb347", -0.14, 1.455, WZ + 0.22, { cast: false, emissive: new THREE.Color("#ff9a2a") });
    // Joseph's bench: a thick plank on two stumps; a board, a mallet, an adze; shavings; lumber by the wall; tools on pegs
    box(1.3, 0.1, 0.5, WOOD, -1.3, 0.62, -1.45, { ry: 0.03 }); box(0.32, 0.57, 0.32, DWOOD, -1.8, 0.285, -1.45, { ry: 0.3 }); box(0.3, 0.57, 0.3, "#5a3e20", -0.8, 0.285, -1.45, { ry: 0.6 });
    box(0.8, 0.05, 0.18, "#c8a878", -1.4, 0.695, -1.4, { ry: 0.14 });
    box(0.05, 0.05, 0.28, DWOOD, -0.85, 0.695, -1.4, { ry: 0.5 }); box(0.13, 0.09, 0.09, "#7a6a5a", -0.8, 0.7, -1.3, { ry: 0.5 });
    for (let i = 0; i < 10; i++) box(0.06, 0.02, 0.05, "#e0c898", -1.9 + hash(i, 41) * 1.3, 0.012 + (i % 3) * 0.004, -1.0 + hash(i, 42) * 0.45, { cast: false, ry: hash(i, 43) * 3 });
    for (const [y, x, z, c] of [[0.04, -2.06, -0.42, "#8a6438"], [0.04, -1.93, -0.4, "#7a5a34"], [0.125, -2.05, -0.44, "#96703f"], [0.125, -1.94, -0.41, "#84603a"], [0.21, -2.0, -0.4, "#a07a48"]]) box(0.12, 0.08, 1.0, c, x, y, z);   // his lumber, stacked flat along the wall (poles that leaned there looked like a crooked beam: his note, Dec 28)
    for (const [x, w, h, c] of [[-1.75, 0.34, 0.1, "#7a7a80"], [-1.3, 0.06, 0.34, DWOOD], [-0.95, 0.2, 0.2, "#8a6a3a"]]) { box(0.04, 0.04, 0.12, DWOOD, x, 1.5, WZ + 0.2, { recv: false }); box(w, h, 0.03, c, x, 1.47 - h / 2, WZ + 0.22, { cast: false, recv: false }); }
    // the clay oven in the corner, with bread on a flat stone; a hand mill; water jars; a basket
    for (let k = 0; k < 4; k++) box(0.62 - k * 0.11, 0.14, 0.62 - k * 0.11, k % 2 ? "#a8704a" : "#9a6442", 1.72, 0.07 + k * 0.14, 1.0);
    box(0.22, 0.16, 0.05, "#2a1a14", 1.72, 0.12, 0.685, { cast: false }); const emb = box(0.14, 0.05, 0.03, "#e8541a", 1.72, 0.08, 0.668, { cast: false, emissive: new THREE.Color("#ff6a1a") });
    box(0.4, 0.04, 0.3, "#8a8274", 1.25, 0.02, 1.25, { ry: 0.3 }); box(0.2, 0.05, 0.2, "#c8904a", 1.25, 0.065, 1.25, { ry: 0.3 }); box(0.17, 0.045, 0.17, "#b8803e", 1.26, 0.11, 1.25, { ry: 0.8 });
    box(0.36, 0.1, 0.36, "#8e8478", -1.75, 0.05, 0.95); box(0.3, 0.09, 0.3, "#7e7468", -1.75, 0.145, 0.95, { ry: 0.4 }); box(0.04, 0.12, 0.04, DWOOD, -1.65, 0.25, 0.95);
    box(0.34, 0.5, 0.34, "#a8623a", 1.9, 0.25, -1.55); box(0.22, 0.1, 0.22, "#8a4a2a", 1.9, 0.55, -1.55); box(0.26, 0.36, 0.26, "#b8724a", 1.9, 0.18, -1.1);
    box(0.34, 0.2, 0.34, "#b89a5a", -1.85, 0.1, 0.3); box(0.36, 0.03, 0.36, "#a88a4a", -1.85, 0.215, 0.3);
    // where they eat and sleep: a reed mat with a low board, bread, a bowl and cups; sleeping mats rolled by the wall
    box(1.5, 0.012, 1.1, "#b8a468", 0.15, 0.006, 0.55, { cast: false }); for (let i = 0; i < 6; i++) box(1.5, 0.014, 0.03, "#a08c52", 0.15, 0.007, 0.1 + i * 0.18, { cast: false });
    box(0.7, 0.08, 0.45, WOOD, 0.15, 0.04, 0.55, { ry: 0.05 });
    box(0.2, 0.06, 0.14, "#c8904a", 0.0, 0.11, 0.5); box(0.16, 0.06, 0.16, "#a8623a", 0.32, 0.11, 0.6); for (const [dx, dz] of [[-0.2, 0.14], [0.1, -0.12], [0.3, 0.1]]) box(0.05, 0.07, 0.05, "#b87a4a", 0.15 + dx, 0.115, 0.55 + dz);
    box(0.24, 0.24, 0.9, "#b8a468", 0.55, 0.12, -1.7, { ry: 1.5708 }); box(0.2, 0.2, 0.8, "#8a5a4a", 0.5, 0.33, -1.7, { ry: 1.5708 });
    scene.add(new THREE.HemisphereLight("#fff0d8", "#a88a62", 0.74));
    const door = new THREE.PointLight("#fff0c8", 0.7, 6, 1.2); door.position.set(DX, 1.3, WZ + 0.7); scene.add(door);   // daylight in at the door
    const front = new THREE.PointLight("#ffe8c8", 0.35, 7, 1.3); front.position.set(0, 1.7, 2.4); scene.add(front);    // on their faces
    sun(THREE, scene, "#fff0d0", 0.36, [0.6, 8, 2.2], [0, 0, -0.5]);
    return {
      marks: {
        joseph: { pos: [-1.05, 0, -0.75], face: 0.35 },
        mary: { pos: [0.55, 0, -0.55], face: -0.25 },
        angel: { pos: [-0.85, 0, -0.2], face: 0.6 },                        // a visitor (Gabriel), clear of the workbench, turned to Mary
      },
      solids: [[-1.3, -1.45, 1.4, 0.5, 0.7], [0.15, 0.55, 0.7, 0.45, 0.1], [1.72, 1.0, 0.62, 0.62, 0.56], [1.9, -1.35, 0.36, 0.8, 0.6], [-1.75, 0.95, 0.36, 0.36, 0.2], [0, WZ, 4.6, 0.3, H]],
      solidNames: ["the workbench", "the low board", "the oven", "the water jars", "the hand mill", "the wall"],
      shots: {
        wide: { pos: [0.05, 1.5, 3.9], look: [0, 0.85, -1.2] },
        family: { pos: [0.1, 1.3, 2.1], look: [-0.25, 0.7, -0.7] },
        yes: { pos: [0.0, 0.66, 2.5], look: [-0.1, 0.55, -0.4] },             // low, so hands joined on the chest show under the chin
        bench: { pos: [0.5, 1.4, 1.3], look: [-1.1, 0.7, -1.3] },
      },
      tick(t, idle) { nl.scale.y = 1 + Math.sin(idle * 10) * 0.2; emb.material.emissiveIntensity = 0.7 + Math.sin(idle * 4) * 0.3; },
    };
  };

  PROPS["wake-tap"] = function (THREE) {
    const group = new THREE.Group();
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 1.7), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.7; group.add(hit);
    const spot = new THREE.Object3D(); spot.position.set(-0.3, 1.25, 0.4); group.add(spot);
    return { group, hits: { angel: hit }, spots: { angel: spot } };
  };
})(typeof window !== "undefined" ? window : globalThis);
