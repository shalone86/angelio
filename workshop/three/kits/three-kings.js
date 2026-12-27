// How We Celebrate Three Kings Day: the lesson's own kit, added to the shared ones in ../core.js. Loaded after core.js
// and kits/epiphany.js (its room). Code-made (rooms and props: his rule allows that; the people are his).
//   SETS["kings-corner"]     the Epiphany prayer corner (kits/epiphany.js) with a place for the king cake on the table.
//                            Extra mark: cake. Extra shot: cake.
//   SETS["kings-street"]     a town street on the evening of January 5: his houses along the back (marks h1..h5, for
//                            `{ kit: model, model: town-house-… }` from kits/town.js), strings of lights, the
//                            crowd at the front. Marks: k1..k3 (the kings, middle of the street), k1-in..k3-in (off to the
//                            right, where they come from), c1..c4 (children watching, at the front), sweets (the
//                            street's middle). Shots: wide, parade, crowd.
//   SETS["kings-street-day"] the same street by day, for the star singers. Extra marks: door (a house door, facing the
//                            street), s1..s3 (the star singers at the door), star (beside them), host (the family at the
//                            door). Shots: wide, door, singers, lintel.
//   PROPS["king-cake"]       a ring cake on a plate, with candied fruit and sugar. Put it at mark `cake`. Tap `cake`;
//                            part `slice`: a slice slides out and the little baby Jesus inside shines. Part `crown`: a
//                            paper crown appears beside the plate.
//   PROPS["kings-shoes"]     the Saint Nicholas shoes (kits/nicholas.js), left out on the night of January 5, with a little
//                            hay bale (Garden Givers') for the camels. Put it at mark `window-floor`. Part `gifts`: the
//                            hay is gone and three of Garden Givers' presents grow in.
//   PROPS["singer-star"]     the Bethlehem star (kits/christmas.js) on a pole, turning. Its parts are the star's own.
//   PROPS["kings-sweets"]    sweets thrown from the parade. Put it at mark `sweets`. Part `toss`: they fly out and land.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const CAKE = [0.62, 0.78, -1.35];                                  // on the right end of the prayer table

  // ───────── the room: the Epiphany prayer corner, with a place for the cake ─────────
  SETS["kings-corner"] = function (THREE, scene, opts) {
    const base = SETS["epiphany-corner"](THREE, scene, opts);
    return {
      ...base,
      marks: { ...base.marks, cake: { pos: CAKE } },
      shots: { ...base.shots, cake: { pos: [0.95, 1.45, -0.2], look: [CAKE[0], CAKE[1] + 0.08, CAKE[2]] } },
    };
  };

  // ───────── the street: one builder, night (the parade) or day (the star singers) ─────────
  function street(THREE, scene, night) {
    scene.background = new THREE.Color(night ? "#16183a" : "#9fd0f0");
    const box = (w, h, d, color, x, y, z, o = {}) => {
      const { cast, recv, ...mo } = o;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
      m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; scene.add(m); return m;
    };
    const glowing = (c) => ({ cast: false, emissive: new THREE.Color(c) });
    // the street: cobbles, and a pavement at the front where the children stand
    box(18, 0.1, 9, "#6a6a72", 0, -0.05, -1.5, { cast: false });
    for (let i = 0; i < 160; i++) box(0.34, 0.012, 0.22, hash(i, 1) < 0.5 ? "#7a7a84" : "#5e5e68", -8 + hash(i, 2) * 16, 0.002 + i * 0.00006, -5 + hash(i, 3) * 6.4, { cast: false });
    box(18, 0.16, 2.0, "#9a948a", 0, 0.08, 2.3, { cast: false });
    // the houses across the street are his (props `{ kit: model }` on marks h1..h5); a dark lane behind them
    box(18, 0.1, 4, "#4a4a54", 0, -0.04, -7.6, { cast: false });
    const lights = [];
    // the other side of the street, behind the camera: seen when it turns to the children at the front
    { const HC = night ? ["#4a4468", "#5a4a5c", "#46506e", "#5c5448"] : ["#e2cfae", "#d8a890", "#b8c4d8", "#e8dcc0"], RC = night ? ["#3a2a3c", "#2e3450"] : ["#a85632", "#5a6478"];
      for (let i = 0; i < 18; i++) { const x = -27 + i * 3, h = 2.7 + hash(i, 31) * 1.5, z = 11.4 + hash(i, 32) * 0.6; box(2.9, h, 1.6, HC[i % 4], x, h / 2, z, { cast: false });
        for (let k = 0; k < 5; k++) box(3.1, 0.24, 1.9 - k * 0.36, RC[i & 1], x, h + 0.1 + k * 0.22, z, { cast: false });
        for (const dx of [-0.8, 0.8]) for (const y of [1.0, 2.1]) if (y < h - 0.4) { const on = night && hash(i * 4 + (dx > 0 ? 1 : 0), y * 10) > 0.35; box(0.66, 0.76, 0.06, night ? "#2a2438" : "#f4ecdc", x + dx, y, z - 0.81, { cast: false }); for (const q of [-0.14, 0.14]) for (const r of [-0.17, 0.17]) box(0.22, 0.28, 0.08, on ? "#ffd890" : night ? "#232a4c" : "#a8d0e8", x + dx + q, y + r, z - 0.82, on ? glowing("#a07020") : { cast: false }); }
        box(0.6, 1.3, 0.08, ["#5a3a28", "#2f5a4a", "#7a3030"][i % 3], x, 0.65, z - 0.82, { cast: false }); }
      box(58, 0.1, 9, night ? "#565660" : "#8a8a92", 0, -0.052, 7.6, { cast: false });
      for (let i = 0; i < (night ? 60 : 0); i++) box(0.05, 0.05, 0.05, "#fff6d0", -13 + hash(i, 35) * 26, 5.4 + hash(i, 36) * 4, 14, glowing("#fff0b0")); }
    // strings of little lights across the street, from house to house
    for (let s = 0; s < 3; s++) for (let i = 0; i < 26; i++) {
      const x = -7.5 + i * 0.6, y = 3.0 - Math.sin((i / 25) * Math.PI) * 0.5 + s * 0.05, z = -4.2 + s * 1.9;
      const c = ["#ff6a5a", "#ffd35c", "#6ad07a", "#6aa8ff"][(i + s) % 4];
      lights.push(box(0.07, 0.07, 0.07, c, x, y, z, night ? glowing(c) : { cast: false }));
    }
    // street lamps along the front
    for (const x of [-5.5, 5.5]) {
      box(0.08, 2.4, 0.08, "#2a2a30", x, 1.2, 1.5);
      box(0.24, 0.28, 0.24, night ? "#ffe0a0" : "#e8e4d8", x, 2.5, 1.5, night ? glowing("#ffb84a") : { cast: false });
      if (night) { const l = new THREE.PointLight("#ffcf8a", 0.9, 6, 1.5); l.position.set(x, 2.3, 1.3); scene.add(l); }
    }
    if (night) {
      for (let i = 0; i < 80; i++) box(0.05, 0.05, 0.05, "#fff6d0", -11 + hash(i, 5) * 22, 4.6 + hash(i, 6) * 4, -9, { cast: false, emissive: new THREE.Color("#fff0b0") });
      scene.add(new THREE.HemisphereLight("#8a90c8", "#4a3a3a", 0.75));
      const fill = new THREE.PointLight("#ffd8a8", 0.8, 10, 1.2); fill.position.set(0.5, 2.6, -1.2); scene.add(fill);
    } else {
      scene.add(new THREE.HemisphereLight("#e8f4ff", "#8a7a5a", 1.0));
    }
    const sun = new THREE.DirectionalLight(night ? "#c8d0ff" : "#fff2d8", night ? 0.3 : 0.9);
    sun.position.set(-3, 8, 4); sun.target.position.set(0, 0, -1.5); scene.add(sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 0.5, far: 20 }); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.03;
    scene.add(sun);
    return {
      marks: {
        k1: { pos: [-1.1, 0, -1.6], face: 0.25 }, k2: { pos: [0.1, 0, -1.9], face: 0 }, k3: { pos: [1.3, 0, -1.6], face: -0.25 },
        "k1-in": { pos: [5.4, 0, -1.6], face: -Math.PI / 2 }, "k2-in": { pos: [6.7, 0, -1.9], face: -Math.PI / 2 }, "k3-in": { pos: [8.0, 0, -1.6], face: -Math.PI / 2 },
        c1: { pos: [-3.0, 0.16, 1.7], face: Math.PI - 0.5 }, c2: { pos: [-2.1, 0.16, 2.0], face: Math.PI - 0.4 }, c3: { pos: [2.1, 0.16, 1.9], face: Math.PI + 0.4 }, c4: { pos: [3.0, 0.16, 1.7], face: Math.PI + 0.5 },
        sweets: { pos: [0, 0, 0.4] },
        h1: { pos: [-7.55, 0, -5.7], face: 0 }, h2: { pos: [-3.65, 0, -5.7], face: 0 }, h3: { pos: [0.4, 0, -5.7], face: 0 },
        h4: { pos: [4.45, 0, -5.7], face: 0 }, h5: { pos: [9.1, 0, -5.7], face: 0 },
        door: { pos: [0.85, 0, -4.63], face: 0 },   // over the door of the house on h3 (town-house-narrow-box: its door is 3 voxels right of the middle)
        s1: { pos: [-0.15, 0, -3.3], face: Math.PI - 0.3 }, s2: { pos: [0.55, 0, -3.05], face: Math.PI }, s3: { pos: [1.3, 0, -3.15], face: Math.PI + 0.25 },
        star: { pos: [-0.65, 0, -3.25], face: 0.2 },
        host: { pos: [1.85, 0, -4.3], face: -2.5 },
      },
      solids: [[0, -5.6, 18, 1.6, 4]],
      solidNames: ["the houses"],
      shots: {
        wide: { pos: [0.2, 3.3, 7.6], look: [0.2, 0.9, -2.2] },
        parade: { pos: [-1.2, 1.3, 1.0], look: [1.4, 1.0, -1.8] },
        crowd: { pos: [0.3, 1.3, -0.3], look: [-2.6, 0.75, 1.9] },
        door: { pos: [0.7, 1.6, 0.6], look: [0.8, 1.1, -4.2] },
        singers: { pos: [-1.4, 1.2, -0.8], look: [0.6, 0.85, -3.6] },
        lintel: { pos: [0.85, 1.9, -2.4], look: [0.85, 1.45, -4.6] },
      },
      tick(t, idle) { if (night) lights.forEach((m, i) => { m.visible = Math.sin(idle * 2.2 + i * 1.7) > -0.85; }); },
    };
  }
  SETS["kings-street"] = (THREE, scene) => street(THREE, scene, true);
  SETS["kings-street-day"] = (THREE, scene) => street(THREE, scene, false);

  // ───────── the king cake: a ring of sweet bread, candied fruit and sugar; the baby Jesus hidden inside ─────────
  // Voxels (0.02 m), so it can go on his Drawings checklist as a .vox ("3D lessons: props", tools/lesson3d-props.mjs).
  const CV = 0.02, SLICE = [0.1, 0.75];                                 // the slice: from this angle to that (radians)
  const inSlice = (x, z) => { const a = Math.atan2(z, x); return a >= SLICE[0] && a <= SLICE[1]; };
  function cakeVox(part) {                                             // part: "plate", "ring", "slice" or "all"
    const v = new Vox(), want = (x, z) => part === "all" || (part === "slice") === inSlice(x, z);
    const FRUIT = ["#d8262f", "#3f9a3a", "#f2b632", "#e0702a", "#d8262f", "#3f9a3a"];
    if (part === "plate" || part === "all") for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) if (Math.hypot(x, z) <= 12.3) v.set(x, 0, z, Math.hypot(x, z) > 11.2 ? "#e2ddd0" : "#f4f0e6");
    if (part === "plate") return v;
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) {
      const r = Math.hypot(x, z); if (r < 4.6 || r > 10.2 || !want(x, z)) continue;
      const edge = r > 9.3 || r < 5.4, top = edge ? 3 : 4;
      for (let y = 1; y <= top; y++) v.set(x, y, z, y === top ? (hash(x + 40, z + 40) < 0.5 ? "#a8682a" : "#b8743a") : (hash(x + y, z) < 0.5 ? "#c98a3e" : "#d4964a"));
      const h = hash(x * 3 + 7, z * 5 + 3);
      if (h < 0.22) v.set(x, top + 1, z, "#fbf6ea");                    // sugar
      else if (h < 0.31 && !edge) v.set(x, top + 1, z, FRUIT[Math.floor(hash(x, z * 7) * FRUIT.length)]);   // candied fruit
    }
    return v;
  }
  function babyVox() {                                                 // the little baby Jesus, wrapped in white
    const v = new Vox();
    v.box(0, 0, 0, 3, 1, 1, "#fbf6ea"); v.box(4, 0, 0, 5, 1, 1, "#f0c69a"); v.set(5, 2, 0, "#7a4a22"); v.set(4, 2, 1, "#7a4a22");
    return v;
  }
  function crownVox() {                                                // a gold paper crown
    const v = new Vox(), gold = (x, y, z) => (hash(x, y + 9, z) < 0.5 ? "#f2c21a" : "#ffd84a");
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2, x = Math.round(Math.cos(a) * 4.5), z = Math.round(Math.sin(a) * 4.5), h = i % 4 === 0 ? 5 : 3;
      for (let y = 0; y < h; y++) v.set(x, y, z, gold);
    }
    return v;
  }
  function firstCake(THREE, { glow }) {   // the cake he liked (Dec 21, 2026): bread pieces set in a ring, not voxels
    const group = new THREE.Group();
    const mat = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
    const box = (to, w, h, d, m, x, y, z, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = true; b.receiveShadow = true; to.add(b); return b; };
    const plate = mat("#f4f0e6"), bread = mat("#c98a3e"), crust = mat("#a8682a"), sugar = mat("#fbf6ea");
    const fruit = [mat("#d8262f"), mat("#3f9a3a"), mat("#f2b632"), mat("#e0702a")];
    box(group, 0.46, 0.015, 0.46, plate, 0, 0.0075, 0);
    const N = 16, R = 0.15, SLICE = 3;                                 // the ring, piece by piece; pieces 0..2 are the slice
    const slice = new THREE.Group(); group.add(slice);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R, to = i < SLICE ? slice : group;
      box(to, 0.085, 0.06, 0.07, bread, x, 0.045, z, -a);
      box(to, 0.08, 0.012, 0.065, crust, x, 0.081, z, -a);
      box(to, 0.03, 0.012, 0.03, sugar, x + 0.01, 0.092, z, -a);
      if (i % 2 === 0) box(to, 0.03, 0.02, 0.03, fruit[(i / 2) % 4], x - 0.015, 0.095, z + 0.01, -a);
    }
    // the little baby Jesus, wrapped in white, hidden in the slice
    const baby = new THREE.Group(); baby.position.set(Math.cos(0.4) * R, 0.09, Math.sin(0.4) * R); baby.scale.setScalar(1.7); group.add(baby);
    box(baby, 0.05, 0.022, 0.026, mat("#fbf6ea"), 0, 0, 0); box(baby, 0.02, 0.02, 0.02, mat("#f0c69a"), 0.03, 0.004, 0);
    const halo = glow("#ffd75e", 0.25); baby.add(halo); baby.visible = false;
    // a paper crown, gold, beside the plate
    const crown = new THREE.Group(); crown.position.set(-0.3, 0.012, 0.08); group.add(crown);
    const gold = mat("#f2c21a", { emissive: new THREE.Color("#5a4000") });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; box(crown, 0.045, 0.05, 0.008, gold, Math.cos(a) * 0.06, 0.025, Math.sin(a) * 0.06, -a + Math.PI / 2); box(crown, 0.018, 0.03, 0.008, gold, Math.cos(a) * 0.06, 0.064, Math.sin(a) * 0.06, -a + Math.PI / 2); }
    crown.visible = false;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.55), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.1; group.add(hit);
    const spot = new THREE.Object3D(); spot.position.set(0, 0.2, 0); group.add(spot);
    group.scale.setScalar(1.2);
    return {
      group, hits: { cake: hit }, spots: { cake: spot },
      parts: {
        slice: { fade: 1.0, set(k, idle) {
          const p = smooth(k);
          slice.position.set(Math.cos(0.4) * 0.16 * p, 0, Math.sin(0.4) * 0.16 * p + 0.06 * p);
          baby.visible = k > 0.001; baby.position.y = 0.06 + 0.1 * p;
          halo.material.uniforms.amt.value = k > 0.001 ? p * (0.5 + Math.sin((idle || 0) * 3) * 0.12) : 0;
        } },
        crown: { fade: 0.8, set(k) { crown.visible = k > 0.001; crown.scale.setScalar(Math.max(0.001, smooth(k))); } },
      },
    };
  }
  const ownVox = (cells) => { const v = new Vox(); cells.forEach(([x, y, z, c]) => v.set(x, y, z, c)); return v; };
  PROPS["king-cake"] = function (THREE, { glow, spec }) {
    if (!spec?.cells?.length) return firstCake(THREE, { glow });        // the lesson's cake; the voxel one below is its .vox for his checklist
    const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
    const slice = new THREE.Group(); body.add(slice);
    if (spec?.cells?.length) body.add(ownVox(spec.cells).mesh(THREE, CV));   // his own king cake (Drawings checklist) wins: no slice then
    else { body.add(cakeVox("plate").mesh(THREE, CV)); body.add(cakeVox("ring").mesh(THREE, CV)); slice.add(cakeVox("slice").mesh(THREE, CV)); }
    const mid = (SLICE[0] + SLICE[1]) / 2, R = 7.3 * CV;
    const baby = new THREE.Group(); baby.add(babyVox().mesh(THREE, CV * 0.9)); baby.position.set(Math.cos(mid) * R - 0.05, 0.05, Math.sin(mid) * R); body.add(baby);
    const halo = glow("#ffd75e", 0.25); halo.position.set(0.05, 0.03, 0); baby.add(halo); baby.visible = false;
    const crown = new THREE.Group(); crown.add(crownVox().mesh(THREE, CV)); crown.position.set(-0.36, 0.02, 0.1); body.add(crown); crown.visible = false;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.55), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.1; group.add(hit);
    const spot = new THREE.Object3D(); spot.position.set(0, 0.2, 0); group.add(spot);
    body.scale.setScalar(1.2);
    return {
      group, hits: { cake: hit }, spots: { cake: spot },
      parts: {
        slice: { fade: 1.0, set(k, idle) {
          const p = smooth(k);
          slice.position.set(Math.cos(mid) * 0.14 * p, 0, Math.sin(mid) * 0.14 * p);
          baby.visible = k > 0.001; baby.position.y = 0.05 + 0.06 * p;
          halo.material.uniforms.amt.value = k > 0.001 ? p * (0.5 + Math.sin((idle || 0) * 3) * 0.12) : 0;
        } },
        crown: { fade: 0.8, set(k) { crown.visible = k > 0.001; crown.scale.setScalar(Math.max(0.001, smooth(k))); } },
      },
    };
  };
  PROPS["king-cake"].vox = () => { const v = cakeVox("all"); babyVox().m.forEach(([x, y, z, c]) => v.set(x + 4, y + 5, z + 2, c)); crownVox().m.forEach(([x, y, z, c]) => v.set(x - 18, y + 1, z, c)); return v; };

  // Boxes from the repo's own props, [w, h, d, x, y (its bottom), z, color] (hub/public/games/diorama/garden-props.js):
  const PRESENT = [   // Garden Givers' present: the red box, its gold ribbon and bow
    [1.6, 1.6, 1.6, 0, 0, 0, "#c8262f"], [1.65, 1.65, 0.25, 0, 0, 0, "#ffe14d"], [0.25, 1.65, 1.65, 0, 0, 0, "#ffe14d"],
    [0.6, 0.3, 0.3, -0.3, 1.65, 0, "#ffe14d"], [0.6, 0.3, 0.3, 0.3, 1.65, 0, "#ffe14d"], [0.25, 0.25, 0.25, 0, 1.65, 0, "#ffe14d"],
  ];
  const HAY_BALE = [  // Garden Givers' hay bale
    [3.6, 2.0, 2.4, 0, 0, 0, "#e3b341"], [3.7, 0.25, 2.5, 0, 0.6, 0, "#b8872a"], [3.7, 0.25, 2.5, 0, 1.3, 0, "#b8872a"],
  ];
  function boxes(THREE, list, scale, recolor = {}) {
    const g = new THREE.Group();
    for (const [w, h, d, x, y, z, c] of list) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w * scale, h * scale, d * scale), new THREE.MeshLambertMaterial({ color: recolor[c] ?? c }));
      m.position.set(x * scale, (y + h / 2) * scale, z * scale); m.castShadow = true; m.receiveShadow = true; g.add(m);
    }
    return g;
  }

  // ───────── the shoes left out for the kings: the Saint Nicholas shoes, a little hay bale for the camels ─────────
  PROPS["kings-shoes"] = function (THREE, ctx) {
    const group = new THREE.Group();
    const shoes = PROPS["nicholas-shoes"](THREE, ctx); group.add(shoes.group);   // the same shoes (kits/nicholas.js); their treats stay hidden
    const hay = boxes(THREE, HAY_BALE, 0.045); hay.position.set(0.3, 0, 0.0); hay.rotation.y = 0.3; group.add(hay);
    const gifts = [[{}, -0.1, 0.2, 1.0], [{ "#c8262f": "#3f9a3a", "#ffe14d": "#f6f1e8" }, 0.1, 0.22, 0.85], [{ "#c8262f": "#7a3aa8" }, 0.0, 0.36, 0.75]].map(([rc, x, z, k]) => {
      const g = boxes(THREE, PRESENT, 0.07 * k, rc); g.position.set(x, 0, z); g.scale.setScalar(0.001); g.visible = false; group.add(g); return g;
    });
    const sh = ctx.glow("#ffd75e", 0.5); sh.position.set(0, 0.14, 0.2); group.add(sh);
    return { group, parts: { gifts: { fade: 1.0, set(k, idle) {
      const p = smooth(k), pop = p + Math.sin(p * Math.PI) * 0.18;
      hay.scale.setScalar(Math.max(0.001, 1 - p)); hay.visible = p < 0.999;
      gifts.forEach((g, i) => { g.visible = k > 0.001; g.scale.setScalar(Math.max(0.001, clamp(pop * 1.2 - i * 0.1))); });
      sh.material.uniforms.amt.value = k > 0.001 ? p * (0.4 + Math.sin((idle || 0) * 3) * 0.1) : 0;
    } } } };
  };

  // ───────── the star singers' star: the Bethlehem star (kits/christmas.js) on a pole, with ribbons ─────────
  PROPS["singer-star"] = function (THREE, ctx) {
    const group = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.35, 0.035), new THREE.MeshLambertMaterial({ color: "#6e4526" }));
    pole.position.y = 0.675; pole.castShadow = true; group.add(pole);
    const star = PROPS["bethlehem-star"](THREE, ctx);
    const head = new THREE.Group(); head.position.y = 1.55; head.scale.setScalar(0.45); head.add(star.group); group.add(head);
    ["#d8262f", "#3f9a3a", "#2f6ad8"].forEach((c, i) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.008), new THREE.MeshLambertMaterial({ color: c })); r.position.set((i - 1) * 0.04, 1.33, 0); group.add(r); });
    return { group, parts: star.parts || {}, tick(t, idle) { head.rotation.y = Math.sin(idle * 0.8) * 0.5; star.tick?.(t, idle); } };
  };

  // ───────── sweets thrown from the parade: wrapped sweets (voxels, 0.016 m) that fly out and land on the street ─────────
  function sweetVox(c) {                                               // one sweet in its twisted wrapper
    const v = new Vox(); v.box(-1, 0, -1, 1, 1, 0, c); v.set(0, 2, 0, c);
    for (const x of [-2, 2]) { v.set(x, 0, -1, "#f6f1e8"); v.set(x, 1, 0, "#f6f1e8"); v.set(x * 1.5, 0, 0, "#f6f1e8"); }
    return v;
  }
  const SWEETS = ["#d8262f", "#f2b632", "#3f9a3a", "#2f6ad8", "#e85aa8", "#f08a1e"];
  PROPS["kings-sweets"] = function (THREE, { spec } = {}) {
    const group = new THREE.Group(), pieces = [];
    const models = spec?.cells?.length ? [ownVox(spec.cells)] : SWEETS.map((c) => sweetVox(c));   // his own sweets win
    for (let i = 0; i < 36; i++) {
      const g = new THREE.Group(); g.add(models[i % models.length].mesh(THREE, 0.022, { mat: { emissive: new THREE.Color(SWEETS[i % SWEETS.length]).multiplyScalar(0.2) } }));
      g.visible = false; group.add(g);
      pieces.push({ g, from: [(hash(i, 1) - 0.5) * 2.6, 1.6, -1.8 + hash(i, 9) * 0.3], to: [(hash(i, 2) - 0.5) * 4.2, 0.02, 0.3 + hash(i, 3) * 1.5], delay: hash(i, 4) * 0.45, spin: hash(i, 5) * 6 });
    }
    return { group, parts: { toss: { fade: 2.2, set(k) {
      for (const p of pieces) {
        const q = clamp((k - p.delay) / 0.55); p.g.visible = q > 0;
        const [fx, fy, fz] = p.from, [tx, ty, tz] = p.to;
        p.g.position.set(fx + (tx - fx) * q, fy + (ty - fy) * q + Math.sin(q * Math.PI) * 1.1, fz + (tz - fz) * q);
        p.g.rotation.set(q * p.spin, q * p.spin * 0.7, 0);
      }
    } } } };
  };
  PROPS["kings-sweets"].vox = () => { const v = new Vox(); SWEETS.forEach((c, i) => sweetVox(c).m.forEach(([x, y, z, cc]) => v.set(x + (i % 3) * 7, y, z + Math.floor(i / 3) * 5, cc))); return v; };
})(typeof window !== "undefined" ? window : globalThis);
