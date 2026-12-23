// Saint Nicholas: the lesson's own kit, added to the shared ones in ../core.js. Loaded after core.js. Code-made (a
// room and a prop: his rule allows that; the people are his).
//   SETS["myra-house"]      a poor family's one room at night, open to the camera; a window in the back wall with the
//                           street and the stars behind it. Marks: father, d1, d2, d3 (inside), nick-out (outside the
//                           window), gold (the window's middle). Shots: wide, window, family.
//   PROPS["nicholas-gold"]  three bags of gold that fly in through the window onto the little table under it. Put it
//                           at mark `gold`. Tap `window`; parts bag1, bag2, bag3 (one bag each).
//   PROPS["nicholas-shoes"] a child's pair of shoes left out for Saint Nicholas (December 6). Put it at mark
//                           `window-floor` (the prayer corner). Part `treats`: coins, an orange and a candy cane grow in.
(function (root) {
  "use strict";
  const { SETS, PROPS } = root.LessonCore;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const WX = 1.25, WZ = -2.4, SILL = 0.62, TOP = 1.5, WW = 1.0;      // the window: its middle, the wall, sill and top, width

  SETS["myra-house"] = function (THREE, scene) {
    scene.background = new THREE.Color("#141a3a");
    const box = (w, h, d, color, x, y, z, o = {}) => {
      const { cast, recv, ...mo } = o;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
      m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; scene.add(m); return m;
    };
    const WALL = "#b89a78", WALL2 = "#a88a68", H = 2.9;
    // the floor: packed earth inside, the street outside
    box(6.4, 0.1, 5.2, "#8a6a4a", 0, -0.05, 0.1, { cast: false });
    box(14, 0.36, 6, "#3a3a4a", 0, 0.12, -5.52, { cast: false });   // the street stands a step higher than the floor, so he is seen at the window
    // the back wall, with the window's hole (pieces round it never share a face)
    const l = WX - WW / 2, r = WX + WW / 2;
    box(l + 3.2, H, 0.2, WALL, (l - 3.2) / 2, H / 2, WZ, { recv: false });                       // left of the window
    box(3.2 - r, H, 0.2, WALL, (r + 3.2) / 2, H / 2, WZ, { recv: false });                       // right of it
    box(WW, SILL, 0.2, WALL, WX, SILL / 2, WZ, { recv: false });                                  // under it
    box(WW, H - TOP, 0.2, WALL, WX, (H + TOP) / 2, WZ, { recv: false });                          // over it
    box(WW + 0.16, 0.06, 0.3, "#6e4526", WX, SILL + 0.03, WZ);                   // the sill
    // the wood stands 5 mm proud of the wall inside the hole: with the same faces the two flickered (Dec 23)
    for (const x of [l - 0.035, r + 0.035]) box(0.08, TOP - SILL + 0.06, 0.25, "#6e4526", x, (SILL + TOP) / 2 + 0.03, WZ);
    box(WW + 0.16, 0.08, 0.26, "#6e4526", WX, TOP + 0.035, WZ);
    for (const [x, ry] of [[l - 0.335, 0], [r + 0.335, 0]]) { const s = box(0.5, TOP - SILL, 0.04, "#5a7a5a", x, (SILL + TOP) / 2, WZ + 0.13); s.rotation.y = ry; }   // open shutters
    // the walls take no shadows: a light from overhead only stripes them (his note, Dec 19)
    // the side walls
    box(0.2, H, 5.0, WALL2, -3.1, H / 2, 0, { recv: false });
    box(0.2, H, 5.0, WALL2, 3.1, H / 2, 0, { recv: false });
    // a poor room, but a home: a shelf with jars, a wooden cross, a bench, a water jar, a woven mat, a bed roll
    box(1.5, 0.05, 0.24, "#6e4526", -1.6, 1.55, WZ + 0.22);
    [["#a8623a", -2.1, 0.22], ["#c8a878", -1.75, 0.16], ["#7a5a3a", -1.45, 0.2], ["#b8844a", -1.15, 0.14]].forEach(([c, x, h]) => box(0.16, h, 0.16, c, x, 1.575 + h / 2, WZ + 0.22));
    box(0.07, 0.5, 0.04, "#5a3a1e", -0.2, 2.05, WZ + 0.12); box(0.3, 0.07, 0.04, "#5a3a1e", -0.2, 2.15, WZ + 0.125);
    box(1.3, 0.07, 0.36, "#6e4526", -2.3, 0.4, 1.3); for (const z of [0.8, 1.8]) box(0.3, 0.4, 0.07, "#5a3a1e", -2.3, 0.2, z);   // a bench by the left wall
    box(0.34, 0.5, 0.34, "#a8623a", 2.55, 0.25, -1.9); box(0.22, 0.12, 0.22, "#8a4a2a", 2.55, 0.56, -1.9);             // the water jar
    box(2.2, 0.012, 1.3, "#9a5a4a", -1.3, 0.006, -0.6, { cast: false }); box(1.9, 0.014, 1.0, "#c89a6a", -1.3, 0.007, -0.6, { cast: false });   // the mat
    box(1.5, 0.14, 0.6, "#c8b89a", 2.2, 0.07, 0.9); box(0.4, 0.1, 0.5, "#e8dcc0", 2.7, 0.19, 0.9);                     // a bed roll and its pillow
    box(0.5, 0.36, 0.3, "#7a5a3a", 2.5, 0.18, -0.6); box(0.52, 0.04, 0.32, "#5a3a1e", 2.5, 0.38, -0.6);                 // a small chest
    // the little table under the window, where the gold lands
    box(0.9, 0.05, 0.5, "#7a4e2c", WX, 0.45, WZ + 0.5); for (const [dx, dz] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) box(0.06, 0.43, 0.06, "#5e3a1e", WX + dx, 0.215, WZ + 0.5 + dz);
    // an oil lamp on a wall bracket: the room's one light
    box(0.3, 0.04, 0.2, "#5a3a1e", -0.9, 1.3, WZ + 0.2); box(0.14, 0.07, 0.1, "#a8623a", -0.9, 1.355, WZ + 0.2);
    const flame = box(0.035, 0.07, 0.035, "#ffb347", -0.83, 1.43, WZ + 0.2, { cast: false, emissive: new THREE.Color("#ff9a2a") });
    const lamp = new THREE.PointLight("#ffc880", 1.5, 9, 1.3); lamp.position.set(-0.9, 1.7, -1.4); scene.add(lamp);
    const fill = new THREE.PointLight("#ffd8a8", 0.7, 7, 1.4); fill.position.set(-0.8, 1.8, 1.8); scene.add(fill);   // on the family's faces
    // outside: houses across the street, their windows dark; stars; the moon's light on the one at the window
    [["#3a3448", -3.4, 2.6], ["#443a4a", -0.9, 3.1], ["#3a3a50", 1.7, 2.7], ["#40364a", 4.2, 3.2]].forEach(([c, x, h]) => box(2.3, h, 1.4, c, x, h / 2, -7.2));
    for (let i = 0; i < 70; i++) box(0.05, 0.05, 0.05, "#fff6d0", -9 + hash(i, 1) * 18, 3.2 + hash(i, 2) * 4.5, -9.5, { cast: false, emissive: new THREE.Color("#fff0b0") });
    const moon = new THREE.PointLight("#c8d4ff", 0.55, 6, 1.3); moon.position.set(WX - 0.4, 1.9, -2.2); scene.add(moon);
    scene.add(new THREE.HemisphereLight("#a8b0d8", "#5a4a3a", 0.6));
    const key = new THREE.DirectionalLight("#ffd8a8", 0.32); key.position.set(-0.6, 7, 2.2); key.target.position.set(-0.4, 0, -0.8); scene.add(key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048);                 // from nearly overhead: short, whole shadows (his note, Dec 19: they were cut off)
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 }); key.shadow.bias = -0.002; key.shadow.normalBias = 0.03;
    scene.add(key);
    return {
      marks: {
        father: { pos: [-0.75, 0, -1.25], face: 0.9 },
        d1: { pos: [-1.7, 0, -1.6], face: 0.7 }, d2: { pos: [-2.45, 0, -0.6], face: 1.0 }, d3: { pos: [-1.3, 0, -0.2], face: 0.9 },
        "nick-out": { pos: [WX, 0.3, WZ - 0.75], face: 0 },                  // outside, at the window
        "nick-far": { pos: [WX + 3.2, 0.3, WZ - 1.0], face: -Math.PI / 2 },  // down the street: he walks up from here
        gold: { pos: [WX, SILL + 0.06, WZ] },
      },
      solids: [[WX, WZ + 0.5, 0.9, 0.5, 0.5], [-2.3, 1.3, 0.4, 1.3, 0.45], [2.55, -1.9, 0.36, 0.36, 0.6], [2.2, 0.9, 1.5, 0.6, 0.2], [2.5, -0.6, 0.5, 0.3, 0.4], [0, WZ, 6.4, 0.2, H]],
      solidNames: ["the little table", "the bench", "the water jar", "the bed roll", "the chest", "the wall"],
      shots: {
        wide: { pos: [0.1, 1.75, 3.7], look: [0, 0.85, -1.7] },
        window: { pos: [0.7, 1.25, 0.5], look: [WX, 1.0, WZ - 0.3] },
        family: { pos: [0.5, 1.55, 2.7], look: [-1.5, 0.7, -0.9] },
        table: { pos: [0.6, 1.2, 0.2], look: [WX, 0.55, WZ + 0.5] },
      },
      tick(t, idle) { flame.scale.y = 1 + Math.sin(idle * 11) * 0.18; lamp.intensity = 1.5 + Math.sin(idle * 9) * 0.05; },
    };
  };

  PROPS["nicholas-gold"] = function (THREE, { glow }) {
    const group = new THREE.Group();
    const hit = new THREE.Mesh(new THREE.BoxGeometry(WW + 0.2, TOP - SILL + 0.2, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, (TOP - SILL) / 2 - 0.06, 0); group.add(hit);
    const spot = new THREE.Object3D(); spot.position.set(0, (TOP - SILL) / 2, 0.1); group.add(spot);
    const cloth = new THREE.MeshLambertMaterial({ color: "#8a5a2a" }), tie = new THREE.MeshLambertMaterial({ color: "#5a3a1e" });
    const gold = new THREE.MeshLambertMaterial({ color: "#f2c21a", emissive: new THREE.Color("#7a5a00") });
    const ends = [[-0.26, -0.13, 0.5], [0.02, -0.13, 0.42], [0.28, -0.13, 0.54]];       // where each bag lands on the table (from the sill)
    const bags = ends.map((end, i) => {
      const g = new THREE.Group();
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.13), cloth); a.position.y = 0.065;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.09), tie); b.position.y = 0.145;
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.1), gold); c.position.y = 0.175;       // coins showing at its mouth
      for (const m of [a, b, c]) { m.castShadow = true; g.add(m); }
      const sh = glow("#ffd75e", 0.3); sh.position.y = 0.16; g.add(sh);
      g.visible = false; group.add(g);
      return { g, sh, end, k: 0, i };
    });
    const part = (bag) => ({ fade: 1.0, set(k, idle) {
      bag.k = k; bag.g.visible = k > 0.001;
      const p = smooth(k), [ex, ey, ez] = bag.end;
      bag.g.position.set(ex * p, 0.25 + (ey - 0.25) * p + Math.sin(p * Math.PI) * 0.32, -0.45 + (ez + 0.45) * p);
      bag.g.rotation.z = (1 - p) * (bag.i - 1) * 0.6;
      bag.sh.material.uniforms.amt.value = k > 0.001 ? 0.45 + Math.sin((idle || 0) * 3 + bag.i) * 0.12 : 0;
    } });
    return { group, hits: { window: hit }, spots: { window: spot }, parts: { bag1: part(bags[0]), bag2: part(bags[1]), bag3: part(bags[2]) } };
  };

  PROPS["nicholas-shoes"] = function (THREE, { glow }) {
    const group = new THREE.Group();
    const mat = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
    const box = (to, w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; to.add(b); return b; };
    const leather = mat("#8a3a2a"), dark = mat("#4a2018"), inside = mat("#2a1410");
    const fills = [-0.075, 0.075].map((x) => {
      box(group, 0.11, 0.02, 0.24, dark, x, 0.01, 0);                       // the sole
      box(group, 0.1, 0.05, 0.1, leather, x, 0.045, 0.065);                 // the toe
      for (const dx of [-0.045, 0.045]) box(group, 0.015, 0.09, 0.13, leather, x + dx, 0.065, -0.05);   // the sides of the opening
      box(group, 0.1, 0.09, 0.015, leather, x, 0.065, -0.11);               // the heel
      box(group, 0.075, 0.012, 0.115, inside, x, 0.026, -0.05);             // dark inside, until the treats come
      const g = new THREE.Group(); g.position.set(x, 0.03, -0.05); group.add(g); return g;
    });
    const gold = mat("#f2c21a", { emissive: new THREE.Color("#7a5a00") });
    // right shoe: gold coins heaped over the top
    [[-0.015, 0.075, 0.02, 0], [0.02, 0.09, -0.015, 0.5], [0, 0.105, 0.005, 1.1], [-0.02, 0.085, -0.03, 0.3]].forEach(([x, y, z, r]) => { const c = box(fills[1], 0.05, 0.014, 0.05, gold, x, y, z); c.rotation.y = r; });
    // left shoe: an orange, and a candy cane leaning out
    box(fills[0], 0.066, 0.066, 0.066, mat("#f08a1e"), 0, 0.085, 0.01); box(fills[0], 0.018, 0.012, 0.018, mat("#3f7a3a"), 0, 0.124, 0.01);
    const cane = new THREE.Group(); cane.position.set(0.012, 0.02, -0.04); cane.rotation.x = -0.25; fills[0].add(cane);
    for (let i = 0; i < 8; i++) box(cane, 0.022, 0.024, 0.022, mat(i % 2 ? "#d8262f" : "#f6f1e8"), 0, 0.012 + i * 0.024, 0);
    box(cane, 0.022, 0.024, 0.022, mat("#f6f1e8"), 0, 0.204, 0); box(cane, 0.022, 0.024, 0.022, mat("#d8262f"), -0.022, 0.204, 0);   // the crook
    box(cane, 0.022, 0.024, 0.022, mat("#f6f1e8"), -0.044, 0.204, 0); box(cane, 0.022, 0.024, 0.022, mat("#d8262f"), -0.044, 0.18, 0);
    const sh = glow("#ffd75e", 0.5); sh.position.set(0, 0.16, 0); group.add(sh);
    for (const g of fills) g.scale.setScalar(0.001);
    group.scale.setScalar(1.3);
    const treats = { fade: 0.9, set(k, idle) {
      const p = smooth(k), pop = p + Math.sin(p * Math.PI) * 0.18;           // they grow in with a little pop
      for (const g of fills) { g.visible = k > 0.001; g.scale.setScalar(Math.max(0.001, pop)); }
      sh.material.uniforms.amt.value = k > 0.001 ? p * (0.4 + Math.sin((idle || 0) * 3) * 0.1) : 0;
    } };
    return { group, parts: { treats } };
  };
})(typeof window !== "undefined" ? window : globalThis);
