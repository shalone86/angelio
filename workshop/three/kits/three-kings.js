// How We Celebrate Three Kings Day: the lesson's own kit, added to the shared ones in ../core.js. Loaded after core.js
// and kits/epiphany.js (its room). Code-made (rooms and props: his rule allows that; the people are his).
//   SETS["kings-corner"]     the Epiphany prayer corner (kits/epiphany.js) with a place for the king cake on the table.
//                            Extra mark: cake. Extra shot: cake.
//   SETS["kings-street"]     a town street on the evening of January 5: houses with lit windows, strings of lights, the
//                            crowd at the front. Marks: k1..k3 (the kings, middle of the street), k1-in..k3-in (off to the
//                            right, where they come from), c1..c4 (children watching, at the front), sweets (the
//                            street's middle). Shots: wide, parade, crowd.
//   SETS["kings-street-day"] the same street by day, for the star singers. Extra marks: door (a house door, facing the
//                            street), s1..s3 (the star singers at the door), star (beside them), host (the family at the
//                            door). Shots: wide, door, singers, lintel.
//   PROPS["king-cake"]       a ring cake on a plate, with candied fruit and sugar. Put it at mark `cake`. Tap `cake`;
//                            part `slice`: a slice slides out and the little baby Jesus inside shines. Part `crown`: a
//                            paper crown appears beside the plate.
//   PROPS["kings-shoes"]     a child's shoes left out on the night of January 5, with a heap of hay and a bowl of water for
//                            the camels. Put it at mark `window-floor`. Part `gifts`: the hay and water are gone, and
//                            three wrapped gifts grow in.
//   PROPS["singer-star"]     the star singers' gold star on a pole, turning. Part `shine`: it glows.
//   PROPS["kings-sweets"]    sweets thrown from the parade. Put it at mark `sweets`. Part `toss`: they fly out and land.
(function (root) {
  "use strict";
  const { SETS, PROPS } = root.LessonCore;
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
    for (let i = 0; i < 160; i++) box(0.34, 0.012, 0.22, hash(i, 1) < 0.5 ? "#7a7a84" : "#5e5e68", -8 + hash(i, 2) * 16, 0.006, -5 + hash(i, 3) * 6.4, { cast: false });
    box(18, 0.16, 2.0, "#9a948a", 0, 0.08, 2.3, { cast: false });
    // the houses across the street: colored fronts, roofs, windows (lit at night), and doors
    const lights = [];
    const fronts = [["#c8785a", -6.2, 3.4], ["#e0c07a", -3.6, 3.0], ["#8aa8c8", -1.0, 3.6], ["#d8a8a0", 1.6, 3.1], ["#a8c890", 4.2, 3.5], ["#e8d8b8", 6.8, 3.2]];
    fronts.forEach(([c, x, h], i) => {
      box(2.5, h, 1.6, c, x, h / 2, -5.6);
      box(2.7, 0.3, 1.8, "#7a3a2a", x, h + 0.15, -5.6);
      for (const [wx, wy] of [[-0.6, h - 0.9], [0.6, h - 0.9], [0.6, 1.15]]) {
        box(0.5, 0.6, 0.05, night ? "#ffd88a" : "#4a6a8a", x + wx, wy, -4.78, night ? glowing("#e8a040") : { cast: false });
        box(0.6, 0.06, 0.1, "#f2efe6", x + wx, wy - 0.33, -4.75, { cast: false });
      }
      if (i !== 3) box(0.6, 1.2, 0.05, "#5a3a22", x - 0.6, 0.6, -4.78, { cast: false });        // a door (house 3's is the real one)
    });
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
        door: { pos: [1.0, 0, -4.76], face: 0 },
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
        door: { pos: [0.6, 1.6, 0.6], look: [0.8, 1.2, -4.2] },
        singers: { pos: [-1.4, 1.2, -0.8], look: [0.6, 0.85, -3.6] },
        lintel: { pos: [0.95, 2.7, -3.3], look: [1.0, 2.2, -4.75] },
      },
      tick(t, idle) { if (night) lights.forEach((m, i) => { m.visible = Math.sin(idle * 2.2 + i * 1.7) > -0.85; }); },
    };
  }
  SETS["kings-street"] = (THREE, scene) => street(THREE, scene, true);
  SETS["kings-street-day"] = (THREE, scene) => street(THREE, scene, false);

  // ───────── the king cake: a ring of sweet bread, candied fruit and sugar; the baby Jesus hidden inside ─────────
  PROPS["king-cake"] = function (THREE, { glow }) {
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
  };

  // ───────── the shoes left out for the kings, with hay and water for the camels ─────────
  PROPS["kings-shoes"] = function (THREE, { glow }) {
    const group = new THREE.Group();
    const mat = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
    const box = (to, w, h, d, m, x, y, z, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = true; b.receiveShadow = true; to.add(b); return b; };
    const leather = mat("#2f4a8a"), dark = mat("#1a2448");
    for (const x of [-0.075, 0.075]) {
      box(group, 0.11, 0.02, 0.24, dark, x, 0.01, 0);
      box(group, 0.1, 0.05, 0.1, leather, x, 0.045, 0.065);
      for (const dx of [-0.045, 0.045]) box(group, 0.015, 0.09, 0.13, leather, x + dx, 0.065, -0.05);
      box(group, 0.1, 0.09, 0.015, leather, x, 0.065, -0.11);
    }
    // the hay, a heap of straws, and a little bowl of water
    const hay = new THREE.Group(); hay.position.set(0.3, 0, 0.02); group.add(hay);
    for (let i = 0; i < 26; i++) box(hay, 0.012, 0.012, 0.14, mat(hash(i, 8) < 0.5 ? "#e0c060" : "#c8a040"), (hash(i, 1) - 0.5) * 0.14, 0.01 + hash(i, 2) * 0.05, (hash(i, 3) - 0.5) * 0.1, hash(i, 4) * 3);
    const bowl = new THREE.Group(); bowl.position.set(0.3, 0, -0.17); group.add(bowl);
    box(bowl, 0.12, 0.04, 0.12, mat("#c8c8d0"), 0, 0.02, 0); const water = box(bowl, 0.1, 0.005, 0.1, mat("#6aa8e8", { emissive: new THREE.Color("#1a3a6a") }), 0, 0.04, 0);
    // the kings' gifts: three little wrapped boxes, each with its ribbon
    const gifts = [["#d8262f", "#f2c21a", -0.08, 0.18, 0.1], ["#3f9a3a", "#f6f1e8", 0.09, 0.16, 0.08], ["#7a3aa8", "#f2c21a", 0.0, 0.25, 0.07]].map(([c, r, x, z, s]) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
      box(g, s, s, s, mat(c), 0, s / 2, 0); box(g, s + 0.004, s + 0.004, 0.016, mat(r), 0, s / 2, 0); box(g, 0.016, s + 0.004, s + 0.004, mat(r), 0, s / 2, 0);
      box(g, 0.04, 0.02, 0.016, mat(r), -0.012, s + 0.01, 0); box(g, 0.04, 0.02, 0.016, mat(r), 0.012, s + 0.01, 0);
      g.scale.setScalar(0.001); g.visible = false; return g;
    });
    const sh = glow("#ffd75e", 0.5); sh.position.set(0, 0.14, 0.15); group.add(sh);
    group.scale.setScalar(1.3);
    return { group, parts: { gifts: { fade: 1.0, set(k, idle) {
      const p = smooth(k), pop = p + Math.sin(p * Math.PI) * 0.18;
      hay.scale.setScalar(Math.max(0.001, 1 - p)); hay.visible = p < 0.999;
      water.visible = p < 0.5;
      gifts.forEach((g, i) => { g.visible = k > 0.001; g.scale.setScalar(Math.max(0.001, clamp(pop * 1.2 - i * 0.1))); });
      sh.material.uniforms.amt.value = k > 0.001 ? p * (0.4 + Math.sin((idle || 0) * 3) * 0.1) : 0;
    } } } };
  };

  // ───────── the star singers' star: gold, on a pole, turning ─────────
  PROPS["singer-star"] = function (THREE, { glow, Vox }) {
    const group = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.35, 0.035), new THREE.MeshLambertMaterial({ color: "#6e4526" }));
    pole.position.y = 0.675; pole.castShadow = true; group.add(pole);
    const s = new Vox();
    for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) {
      const a = Math.atan2(y, x), r = Math.hypot(x, y), spike = 3.4 + 5.4 * Math.pow(Math.abs(Math.cos(a * 4)), 8);   // eight points
      if (r <= spike) { s.set(x, y, 0, r < 2.5 ? "#fffbe6" : "#ffd35c"); if (r < 3.5) s.set(x, y, 1, "#ffe48a"); }
    }
    const head = new THREE.Group(); head.position.y = 1.52; group.add(head);
    const m = s.mesh(THREE, 0.024, { mat: { emissive: new THREE.Color("#a07a10") } }); head.add(m);
    for (const c of ["#d8262f", "#3f9a3a", "#2f6ad8"]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.008), new THREE.MeshLambertMaterial({ color: c })); r.position.set((["#d8262f", "#3f9a3a", "#2f6ad8"].indexOf(c) - 1) * 0.04, -0.32, 0); head.add(r); }   // ribbons
    const g = glow("#ffd77a", 0.6); head.add(g); g.material.uniforms.amt.value = 0.2;
    let on = 0;
    return { group, parts: { shine: { fade: 0.8, set(k) { on = k; } } },
      tick(t, idle) { head.rotation.y = Math.sin(idle * 0.8) * 0.5; g.material.uniforms.amt.value = 0.2 + on * (0.6 + Math.sin(idle * 2.4) * 0.12); } };
  };

  // ───────── sweets thrown from the parade: they fly out and land on the street ─────────
  PROPS["kings-sweets"] = function (THREE) {
    const group = new THREE.Group(), cols = ["#d8262f", "#f2c21a", "#3f9a3a", "#2f6ad8", "#e85aa8", "#f08a1e"];
    const pieces = [];
    for (let i = 0; i < 36; i++) {
      const c = cols[i % cols.length];
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.04), new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(0.25) }));
      body.castShadow = true; g.add(body);
      for (const dx of [-0.045, 0.045]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshLambertMaterial({ color: "#f6f1e8" })); w.position.x = dx; g.add(w); }   // the twisted wrapper ends
      g.visible = false; group.add(g);
      const from = [(hash(i, 1) - 0.5) * 2.6, 1.6, -1.8 + hash(i, 9) * 0.3];
      const to = [(hash(i, 2) - 0.5) * 4.2, 0.02, 0.3 + hash(i, 3) * 1.5];
      pieces.push({ g, from, to, delay: hash(i, 4) * 0.45, spin: hash(i, 5) * 6 });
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
})(typeof window !== "undefined" ? window : globalThis);
