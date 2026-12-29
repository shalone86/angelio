// "Why Did Jesus Die on the Cross?" (believe-3d lesson 8, Dec 2026). Loaded after places-bible, east and latin.
//   SETS["last-supper"]   the upper room (places-bible.js) with everyone seated on cushions round the low table: the marks are
//                         one block lower, so robes rest on the floor. Extra shot: bread.
//   SETS["good-friday"]   Calvary (places-bible.js) on Good Friday: slow dark clouds, one soft light on the middle cross.
//                         Mary, John and two women turned so we see their faces. Extra shots: foot, thief.
//   SETS["mass-today"]    the Latin church (latin.js) by day: the red missal open on the altar, the servers clear of the priest's
//                         open arms. Extra shot: people (over the rows).
//   PROPS["flower-cross"] the Cross on the tetrapod on a tray of flowers, as Eastern churches set it out to be venerated (the
//                         Exaltation of the Cross). `table: false`: only the cross and its flowers. Has a .vox.
//   SETS["cross-church"]  the Byzantine church (east.js) with people venerating the Cross. Extra marks: before-cross,
//                         priest-cross. Extra shot: venerate.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;

  SETS["last-supper"] = function (THREE, scene, opts) {
    const base = SETS["upper-room"](THREE, scene, opts), marks = { ...base.marks }, COL = ["#8a3a3a", "#3f5a8a", "#7a6a2a", "#5a4a7a"];
    ["jesus", ...Array.from({ length: 12 }, (_, i) => `a${i + 1}`)].forEach((k, i) => {
      const { pos: [x, , z], face } = marks[k]; marks[k] = { pos: [x, k === "jesus" ? 0 : -0.15, z], face };          // Jesus a little higher, so his blessing hand shows
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09 + i * 0.001, 0.8), new THREE.MeshLambertMaterial({ color: COL[i % 4] }));
      c.position.set(x, 0.045, z); c.receiveShadow = true; scene.add(c);
    });
    // the loaf Jesus takes (`holds: { bread: jesus }`): it lies before him on the table till then
    const bread = new THREE.Group(); root.LessonCore.fine.put(THREE, bread, "bread", 0, 0, 0, { size: 0.025 }); scene.add(bread);
    bread.children[0].position.y -= new THREE.Box3().setFromObject(bread).getCenter(new THREE.Vector3()).y;      // held things are placed by their middle
    const rest = bread.userData.rest = [0.34, 0.437, -0.48];
    return { ...base, marks, held: { bread }, tick(t, idle) { base.tick?.(t, idle); bread.position.set(...rest); bread.quaternion.identity(); },
      shots: { ...base.shots, wide: { pos: [0.2, 2.75, 7.4], look: [0, 0.55, -0.7] }, bread: { pos: [0.15, 1.85, 2.5], look: [0, 0.66, -1.2] } } };
  };

  SETS["good-friday"] = function (THREE, scene, opts) {
    const base = SETS.calvary(THREE, scene, { ...opts, time: "dusk" });
    // the city itself behind its wall, in place of the plain strip of evening sky (it read as a red wall): flat roofs, small
    // dark windows with a few lamps lit, a dome or two, and the Temple standing tallest
    scene.children.filter((o) => o.isMesh && o.position.z === -19).forEach((o) => scene.remove(o));
    const C = ["#75685e", "#6b5e56", "#7f7166", "#655a56"], put = (w, h, d, c, x, y, z, glow) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glow ? new THREE.MeshBasicMaterial({ color: c, fog: false }) : new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); scene.add(m); };
    for (let i = 0; i < 26; i++) {
      const w = 1.0 + hash(i, 21) * 0.9, h = 2.7 + hash(i, 22) * 1.5, x = -2.2 + (i % 13) * 1.35 + (i > 12 ? 0.6 : 0), z = (i > 12 ? -14.6 : -13.3) - (i % 4) * 0.12,   /* never level with the house beside it: their windows flickered */ H = h + (i > 12 ? 0.7 : 0);
      if (Math.abs(x - 9.2) < 2.6 && i > 12) continue;
      put(w, H, 1.0, C[i % 4], x, H / 2, z); put(w + 0.12, 0.1, 1.12, "#584c4a", x, H + 0.05, z);
      if (i % 5 === 2) { put(w * 0.6, 0.22, 0.6, C[(i + 1) % 4], x, H + 0.21, z); put(w * 0.38, 0.18, 0.4, C[(i + 1) % 4], x, H + 0.4, z); }
      if (H > 2.9) for (const dx of [-0.25, 0.25]) put(0.16, 0.24, 0.02, hash(i, dx * 40 + 60) < 0.3 ? "#ffcf80" : "#3a3038", x + dx * w, H - 0.38, z + 0.515, hash(i, dx * 40 + 60) < 0.3);
    }
    put(3.6, 5.0, 1.4, "#8a7c70", 9.2, 2.5, -15.4); put(4.0, 0.24, 1.6, "#a08a5a", 9.2, 5.1, -15.4); for (let i = 0; i < 4; i++) put(0.26, 1.5, 0.2, "#9a8c7e", 8.0 + i * 0.8, 4.2, -14.62); put(0.7, 1.3, 0.04, "#3a3038", 9.2, 4.1, -14.68);
    // low hills on the other side
    for (let i = 0; i < 14; i++) { const h = 0.8 + hash(i, 41) * 1.1 + (i < 9 ? 0.5 : 0); put(2.3, h, 2.4, i % 2 ? "#5c5264" : "#64586a", -20 + i * 1.35, h / 2, -15 - hash(i, 42) * 1.5); }
    // long dark clouds drifting behind the hill
    const clouds = [];
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group(), w = 3 + hash(i, 3) * 4, mat = new THREE.MeshBasicMaterial({ color: i % 2 ? "#463658" : "#6a5480", fog: false });
      for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(w * (1 - k * 0.2), 0.32, 0.5), mat); m.position.set((hash(i, k + 5) - 0.5) * w * 0.4, k * 0.29, -k * 0.03); m.userData.cloud = true; g.add(m); }
      g.position.set(-14 + i * 3.6, 5.0 + hash(i, 9) * 3.4, -17 - i * 0.12); scene.add(g); clouds.push([g, g.position.x]);
    }
    const lamp = new THREE.PointLight("#ffe6c0", 0.85, 6.5, 1.5); lamp.position.set(-2.3, 4.7, -1.4); scene.add(lamp);
    return {
      ...base,
      marks: {
        ...base.marks,
        mary: { pos: [-3.2, 0, 0.2], face: 0.75 }, john: { pos: [-1.5, 0, 0.2], face: -0.75 },
        "woman-1": { pos: [-4.5, 0, 0.45], face: 1.1 }, "woman-2": { pos: [-0.2, 0, 0.35], face: -0.9 },
      },
      shots: {
        ...base.shots,
        wide: { pos: [-1.2, 2.1, 7.0], look: [-1.7, 2.0, -2.8] },
        foot: { pos: [-2.2, 1.35, 3.7], look: [-2.35, 0.8, 0.0] },
        cross: { pos: [-1.9, 3.0, 2.6], look: [-2.3, 3.45, -3.4] },
        thief: { pos: [-1.2, 3.0, 2.4], look: [-1.5, 3.3, -3.4] },
      },
      tick(t, idle) { base.tick?.(t, idle); clouds.forEach(([g, x], i) => { g.position.x = x + Math.sin(idle * 0.03 + i) * 1.4; }); },
    };
  };

  SETS["mass-today"] = function (THREE, scene, opts) {
    const base = SETS["latin-church"](THREE, scene, { season: "white", ...opts }), P = base.room.P, mv = new Vox();
    // the missal, tilted toward the priest, as in midnight-mass.js
    mv.box(-5, 0, -3, 4, 0, 3, "#8a1c24"); mv.box(-4, 1, -3, -1, 1, 2, "#fbf6ea"); mv.box(0, 1, -3, 3, 1, 2, "#fbf6ea");
    mv.box(-1, 1, -3, 0, 1, 3, "#b0222c"); mv.box(1, 1, 3, 1, 1, 3, "#d4a436");
    const mm = mv.mesh(THREE, 0.04, { mat: { emissive: new THREE.Color("#141008") } }); mm.rotation.x = -0.2; mm.position.set(opts?.gifts ? 0.28 : 0, P + 0.67, -2.98); scene.add(mm);   // `gifts`: the book makes room for the chalice and paten
    return {
      ...base,
      marks: { ...base.marks, "server-l": { pos: [-0.95, P, -3.85], face: 0.3 }, "server-r": { pos: [1.2, P, -3.8], face: -0.3 } },
      shots: { ...base.shots, people: { pos: [0.5, 2.9, 5.0], look: [0, 0.9, -1.6] } },
    };
  };

  // ───────── the Cross on its tray of flowers ─────────
  const WOOD = "#7a4a28", GOLD = "#d8a840", LEAF = ["#4f8a45", "#3f7638"], PETAL = [["#d8344a", "#f2788a"], ["#f4f0e6", "#ffffff"], ["#e8b830", "#f6d870"], ["#8a5ac2", "#b08ae0"]];
  const crossVox = () => {
    const v = new Vox();
    const bar = (x0, y0, x1, y1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = -1; z <= 1; z++) v.set(x, y, z, (x === x0 || x === x1) && z === 1 && x1 - x0 > 6 ? GOLD : WOOD); };
    bar(-1, 0, 1, 40); bar(-10, 28, 10, 30); bar(-5, 34, 5, 36);                      // the post, the arms, the title board
    for (let x = -6; x <= 6; x++) { const y = 13 - Math.round(x / 3); for (let k = 0; k < 3; k++) for (let z = -1; z <= 1; z++) v.set(x, y + k, z, Math.abs(x) === 6 && z === 1 ? GOLD : WOOD); }   // the slanted footrest
    for (let x = -1; x <= 1; x++) v.set(x, 40, 1, GOLD);
    for (let x = -13; x <= 13; x++) for (let z = -8; z <= 8; z++) if ((x / 13.5) ** 2 + (z / 8.5) ** 2 <= 1) {
      v.set(x, 0, z, GOLD); const r = (x / 13.5) ** 2 + (z / 8.5) ** 2;
      if (r > 0.12 || Math.abs(z) > 2) v.set(x, 1, z, LEAF[(x + z) & 1]);
    }
    let n = 0;
    for (let x = -11; x <= 11; x += 4) for (let z = -6; z <= 6; z += 4) {                 // little round flowers: a ring of petals and a bright middle
      const fx = x + ((z / 4) & 1 ? 1 : 0); if ((fx / 12) ** 2 + (z / 7) ** 2 > 1 || (Math.abs(fx) < 4 && Math.abs(z) < 4)) continue;
      const [a, b] = PETAL[n++ % 4], h = 2 + (n % 2);
      for (let y = 2; y < h; y++) v.set(fx, y, z, LEAF[0]);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) v.set(fx + dx, h, z + dz, a);
      v.set(fx, h, z, b); v.set(fx, h + 1, z, b);
    }
    return v;
  };
  PROPS["flower-cross"] = function (THREE, { spec, glow } = {}) {
    const group = new THREE.Group(), table = spec?.table !== false, V = 0.04;
    if (table) {
      group.add(PROPS.tetrapod.vox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#1a0806") } }));
      for (const x of [-5, 5]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.025), new THREE.MeshBasicMaterial({ color: "#ffc860" })); f.position.set((x + 0.5) * V, 20 * V + 0.025, 4.5 * V); group.add(f); if (glow) { const g = glow("#ffcf7a", 0.25); g.position.copy(f.position); group.add(g); } }
      const l = new THREE.PointLight("#ffd9a0", 0.55, 2.6, 1.5); l.position.set(0, 1.5, 0.6); group.add(l);
    }
    const own = spec?.cells, v = own?.length ? new Vox() : crossVox(); if (own?.length) own.forEach(([x, y, z, c]) => v.set(x, y, z, c));
    const c = v.mesh(THREE, table ? 0.021 : 0.03); c.position.y = table ? 16 * V : 0; group.add(c);
    return { group };
  };
  PROPS["flower-cross"].vox = crossVox;

  SETS["cross-church"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts);
    return {
      ...base,
      marks: { ...base.marks, "before-cross": { pos: [0.0, 0, -0.25], face: Math.PI }, "priest-cross": { pos: [-0.75, 0, -2.3], face: 0.55 } },
      shots: { ...base.shots, venerate: { pos: [2.75, 1.6, -0.35], look: [-0.2, 0.72, -0.72] }, "venerate-all": { pos: [3.6, 3.1, -0.4], look: [-0.1, 0.2, 0.0] } },   // all: everyone bowing to the floor before the Cross
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
