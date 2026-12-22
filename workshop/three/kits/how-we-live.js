// The How We Live course (live-3d, Dec 2026). Loaded after believe, places-bible, places-world and christmas.
//   SETS["cloister-class"]  home base: the paved terrace before a monastery's garden (SETS.monastery), where Brother teaches.
//                           Marks as in the classroom: host, host-aside, board, board-side, kid, class-a, class-b.
//                           Shots: wide, host, class, board, end.
//   SETS["temple-court"]    the court of the Temple in Jerusalem, where Jesus was asked about the greatest commandment (Matthew
//                           21:23, 22:36). Marks: jesus, scribe, t1…t8 (people listening). Shots: wide, jesus, ask.
//   SETS["jericho-road"]    the lonely road from Jerusalem down to Jericho, among bare rocks (Luke 10:30). Marks: hurt (a lying
//                           figure), in, in-2, in-3, past, past-2 (the ones who walk by), helper, donkey. Shots: wide, help.
//   SETS.schoolyard         the schoolyard of SETS.day by itself. Marks: play-1…play-3, alone, beside (next to `alone`), join.
//                           Shots: wide, alone, together. Part yard.ball: the ball is out of the game (0 bouncing, 1 waiting).
//   SETS["bedtime-prayer"]  the family bedroom (places-world.js) from across the bed. Marks: kneel-1, kneel-2, stand-1, stand-2.
//                           Shot: praying.
//   SETS.sinai              the wilderness (places-bible.js) with the two stone tables on a rock. Marks: moses, i1…i6 (Israel).
//                           Shots: wide, tables. Part mount.fire as before.
//   PROPS["stone-tables"]   the two tables of the Law: I to III, and IV to X (the Catholic numbering, East and West). Has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  const sun = (THREE, scene, color, power, at, to, r = 7) => {
    const key = new THREE.DirectionalLight(color, power); key.position.set(...at); key.target.position.set(...to); scene.add(key, key.target);
    key.castShadow = true; Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 26 }); return key;
  };

  // ───────── the monastery terrace: Brother's open-air class ─────────
  SETS["cloister-class"] = function (THREE, scene, opts) {
    const base = SETS.monastery(THREE, scene, opts), box = boxer(THREE, scene);
    // paving stones before the garden, every one a little different; none lies on another
    for (let i = -6; i < 6; i++) for (let j = 0; j < 7; j++) {
      const c = ["#cfc2a8", "#c6b89c", "#d6cab2", "#beb092"][Math.floor(hash(i, j) * 4)];
      box(0.77, 0.03, 0.67, c, i * 0.8 + 0.4, -0.012, 0.62 + j * 0.7, { cast: false });
    }
    // two clay pots of flowers and a stone bench, clear of everybody
    for (const [x, z] of [[-2.75, 0.55], [2.75, 0.55]]) {
      box(0.34, 0.3, 0.34, "#b8683a", x, 0.165, z); box(0.4, 0.07, 0.4, "#a85a30", x, 0.345, z); box(0.3, 0.02, 0.3, "#5a4430", x, 0.38, z, { cast: false });
      for (let i = 0; i < 9; i++) { const dx = ((i % 3) - 1) * 0.1, dz = (Math.floor(i / 3) - 1) * 0.1, h = 0.14 + hash(i, 3) * 0.12; box(0.06, h, 0.06, i % 2 ? "#4f8a44" : "#5f9a50", x + dx, 0.38 + h / 2, z + dz); if (i % 2 === 0) box(0.1, 0.09, 0.1, ["#e8574a", "#f0d060", "#ffffff", "#b07ad0"][(i / 2 + (x > 0 ? 1 : 0)) % 4], x + dx, 0.42 + h, z + dz, { cast: false }); }
    }
    // outside the cloister, where the class shot looks past its end: a low field wall, cypresses and far hills
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) box(0.5, 0.42 + hash(i, 31) * 0.14, 0.66, ["#b8ac94", "#a89c84", "#c4b8a0"][i % 3], s * 7.2, 0.2, -0.6 + i * 0.68);
      for (let i = 0; i < 4; i++) { const x = s * (8.6 + hash(i, 33) * 1.2), z = -0.8 + i * 2.1, h = 2.4 + hash(i, 34) * 1.1; box(0.24, 0.6, 0.24, "#5a4430", x, 0.3, z, { cast: false }); box(0.86, h, 0.86, i % 2 ? "#3f6a44" : "#477448", x, 0.5 + h / 2, z, { cast: false }); box(0.5, 0.6, 0.5, "#4f7c4e", x, 0.7 + h, z, { cast: false }); }
      for (let i = 0; i < 5; i++) box(4, 1.8 + hash(i, 35) * 1.8, 6, i % 2 ? "#8fae84" : "#9ab88e", s * 21, 0.9, -8 + i * 5, { cast: false, recv: false });
    }
    const H = [-0.2, 1.35];
    return {
      ...base,
      marks: {
        ...base.marks,
        board: { pos: [-1.55, 0, 0.95], face: 0.35 },
        host: { pos: [H[0], 0, H[1]], face: -0.05 }, "host-aside": { pos: [0.1, 0, 0.75], face: 0.1 },
        "board-side": { pos: [-0.5, 0, 1.6], face: -1.8 },
        kid: { pos: [1.45, 0, 1.9], face: -1.1 },
        "class-a": { pos: [1.55, 0, 3.45], face: -2.2 }, "class-b": { pos: [0.6, 0, 3.8], face: -2.6 },
      },
      shots: {
        wide: { pos: [1.05, 1.95, 6.4], look: [-0.15, 1.05, 1.0] },
        host: { pos: [-1.0, 1.3, 3.95], look: [-0.12, 0.86, 1.35] },
        board: { pos: [-2.2, 1.55, 4.0], look: [-1.1, 0.95, 1.1] },
        class: { pos: [2.4, 1.65, 5.1], look: [-0.7, 0.8, 1.5] },
        end: { pos: [1.1, 2.35, 7.2], look: [-0.1, 1.25, 1.2] },
      },
      solids: [...(base.solids || []), [-2.75, 0.55, 0.4, 0.4, 0.5], [2.75, 0.55, 0.4, 0.4, 0.5]],
      solidNames: [...(base.solidNames || []), "a flower pot", "a flower pot"],
    };
  };

  // ───────── the Temple court in Jerusalem ─────────
  SETS["temple-court"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a4cdf0"); scene.fog = new THREE.Fog("#d4e4f0", 18, 46);
    const box = boxer(THREE, scene), W = ["#eadfc6", "#e2d5b8", "#f0e7d2", "#dccfb0"], GOLD = "#dcae44";
    box(44, 0.1, 34, "#d2c4a4", 0, -0.08, -6, { cast: false });
    for (let i = -9; i < 9; i++) for (let j = -7; j < 5; j++) box(0.96, 0.03, 0.96, W[Math.floor(hash(i, j) * 4)], i + 0.5, -0.015, j + 0.5, { cast: false });
    // the porch: a long roof on tall columns, on three steps; shade and a wall behind them
    const Z = -5.2;
    for (let k = 0; k < 3; k++) box(17 - k * 0.3, 0.14, 2.9 - k * 0.3, W[(k + 1) % 4], 0, 0.07 + k * 0.14, Z - 0.5 - k * 0.1);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const x = s * (1.75 + i * 1.5);
      box(0.52, 0.16, 0.52, W[3], x, 0.5, Z); for (let k = 0; k < 5; k++) box(0.36 - (k % 2) * 0.012, 0.46, 0.36 - (k % 2) * 0.012, W[(k + i) % 3], x, 0.81 + k * 0.46, Z);
      box(0.48, 0.12, 0.48, GOLD, x, 2.94, Z); box(0.58, 0.12, 0.58, W[2], x, 3.06, Z);
      if (i < 4) box(1.42, 2.6, 0.1, i % 2 ? "#c4b48e" : "#bcab84", x + s * 0.75, 1.72, Z - 1.5, { recv: false });
    }
    for (const s of [-1, 1]) { box(7.1, 0.5, 0.7, W[1], s * 4.95, 3.37, Z, { recv: false }); box(7.2, 0.1, 0.8, GOLD, s * 4.95, 3.67, Z, { cast: false, recv: false }); box(7.0, 0.16, 2.2, W[3], s * 4.95, 3.8, Z - 0.8, { recv: false }); for (let i = 0; i < 9; i++) box(0.34, 0.26, 0.3, W[i % 3], s * (1.75 + i * 0.8), 4.01, Z + 0.05, { recv: false }); }
    // the Temple itself behind, white and gold, seen through the opening: steps, a high front, four columns, the great doors
    const T = -12.5;
    for (let k = 0; k < 5; k++) box(7.4 - k * 0.5, 0.2, 2.0 - k * 0.3, W[k % 4], 0, 0.1 + k * 0.2, T + 2.0 - k * 0.12, { recv: false });
    box(7.6, 7.2, 1.6, "#f4eddc", 0, 3.6, T, { recv: false }); box(7.9, 0.3, 1.8, GOLD, 0, 7.3, T, { recv: false }); box(7.7, 0.22, 1.72, GOLD, 0, 5.6, T + 0.001, { recv: false });
    for (let i = -5; i <= 5; i++) box(0.4, 0.4, 0.5, i % 2 ? "#f4eddc" : GOLD, i * 0.72, 7.65, T + 0.5, { recv: false });
    for (const x of [-2.6, -1.5, 1.5, 2.6]) { box(0.5, 4.2, 0.4, "#fbf6e8", x, 3.1, T + 0.95, { recv: false }); box(0.66, 0.26, 0.5, GOLD, x, 5.3, T + 0.95, { recv: false }); }
    box(1.9, 3.6, 0.2, "#6a4a26", 0, 2.8, T + 0.82, { recv: false }); box(2.3, 0.3, 0.3, GOLD, 0, 4.75, T + 0.9, { recv: false });
    for (const s of [-1, 1]) { box(0.86, 3.4, 0.06, GOLD, s * 0.47, 2.75, T + 0.95, { recv: false, emissive: new THREE.Color("#3a2808") }); for (let k = 0; k < 3; k++) box(0.5, 0.7, 0.04, "#c0902e", s * 0.47, 1.75 + k * 1.02, T + 1.0, { cast: false, recv: false }); }
    // the city's hills far off; two tall water jars by the porch
    for (let i = 0; i < 9; i++) box(5, 1.6 + hash(i, 8) * 1.8, 2, i % 2 ? "#c8bc96" : "#bcb088", -20 + i * 5, 0.8, -20, { cast: false, recv: false });
    for (const [x, z] of [[-3.7, -3.1], [4.0, -3.0]]) { box(0.34, 0.12, 0.34, "#a8623a", x, 0.06, z); box(0.44, 0.4, 0.44, "#b8703f", x, 0.32, z); box(0.26, 0.16, 0.26, "#a8623a", x, 0.6, z); box(0.34, 0.06, 0.34, "#c07a48", x, 0.71, z); }
    scene.add(new THREE.HemisphereLight("#ffffff", "#c8b48a", 0.8)); sun(THREE, scene, "#fff2d4", 0.62, [2.5, 11, 5], [0, 0, -1.5]);
    const J = [0, -1.35], ears = [[-1.35, -1.75], [-2.05, -0.9], [-2.4, 0.05], [-1.45, 0.35], [2.15, -1.35], [2.75, -0.5], [2.2, 0.35], [-2.9, -1.6]];
    return {
      marks: {
        jesus: { pos: [J[0], 0, J[1]], face: 0.3 }, scribe: { pos: [1.1, 0, -0.55], face: toward(1.1, -0.55, ...J) + 0.35 },
        ...Object.fromEntries(ears.map(([x, z], i) => [`t${i + 1}`, { pos: [x, 0, z], face: toward(x, z, ...J) }])),
      },
      solids: [[-3.7, -3.1, 0.44, 0.44, 0.75], [4.0, -3.0, 0.44, 0.44, 0.75]], solidNames: ["a water jar", "a water jar"],
      shots: {
        wide: { pos: [0.4, 2.1, 5.2], look: [0, 1.25, -1.8] },
        jesus: { pos: [-0.35, 1.35, 1.75], look: [0.25, 0.9, -1.2] },
        ask: { pos: [-0.9, 1.5, 2.2], look: [0.55, 0.8, -0.95] },
      },
    };
  };

  // ───────── the road down to Jericho ─────────
  SETS["jericho-road"] = function (THREE, scene) {
    scene.background = new THREE.Color("#b8dcf2"); scene.fog = new THREE.Fog("#ecdfc4", 16, 44);
    const box = boxer(THREE, scene), R = ["#c09a6c", "#b48e62", "#cca878", "#a88258"];
    box(48, 0.1, 34, "#cda66e", 0, -0.05, -6, { cast: false });
    // the road, worn by feet: flat patches, each at its own height
    for (let i = 0; i < 26; i++) box(1.5 + hash(i, 1) * 0.8, 0.02, 1.7 + hash(i, 2) * 0.4, i % 2 ? "#dcbd88" : "#d6b57e", -13 + i * 1.04, 0.002 + i * 0.0012, -0.95 + Math.sin(i * 0.5) * 0.14, { cast: false });
    // bare rocky hills in steps, near ones and paler far ones, closing in on the road
    const hill = (cx, cz, w, d, tall, cell, seed, pale) => {
      const nx = Math.round(w / cell), nz = Math.round(d / cell), st = cell * 0.55;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const u = (i + 0.5) / nx * 2 - 1, v = (j + 0.5) / nz * 2 - 1, r = Math.hypot(u, v);
        let h = tall * Math.pow(Math.max(0, 1 - r), 1.05) + (hash(i + seed, j + seed) - 0.5) * tall * 0.28 * (1 - r); h = Math.round(h / st) * st; if (h < st) continue;
        const c = "#" + new THREE.Color(R[Math.floor(hash(i, j, seed) * 4)]).lerp(new THREE.Color("#e8dcc4"), pale).getHexString();
        box(cell, h, cell, c, cx + (i + 0.5 - nx / 2) * cell, h / 2, cz + (j + 0.5 - nz / 2) * cell, { cast: !pale, recv: !pale });
      }
    };
    hill(-6.6, -6.4, 9.5, 6.4, 4.6, 0.62, 3, 0); hill(5.6, -7.2, 10.5, 6.6, 5.4, 0.62, 9, 0); hill(-1.0, -16, 22, 8, 7.5, 1.2, 5, 0.4); hill(14, -17, 18, 8, 8, 1.2, 7, 0.45); hill(-16, -17, 18, 8, 8.6, 1.2, 8, 0.45);
    for (let i = 0; i < 26; i++) { const x = (hash(i, 11) - 0.5) * 13, z = i % 2 ? -2.6 - hash(i, 12) * 1.2 : 1.3 + hash(i, 12) * 0.9; if (z > 0 && Math.abs(x) < 2.6) continue; box(0.2 + hash(i, 13) * 0.4, 0.14 + hash(i, 14) * 0.24, 0.2 + hash(i, 15) * 0.3, R[i % 4], x, 0.09, z, { ry: hash(i, 16) }); }
    for (const [x, z] of [[-3.3, -2.7], [2.7, -2.9], [3.8, 1.2], [-3.9, 1.1]]) for (let k = 0; k < 5; k++) box(0.06, 0.3 + hash(k, x * 10 | 0) * 0.2, 0.06, k % 2 ? "#8a8a4a" : "#9a944e", x + (k - 2) * 0.09, 0.18, z + Math.sin(k * 2) * 0.09, { rz: (k - 2) * -0.16 });
    // his empty bag, thrown down
    box(0.3, 0.12, 0.22, "#8a5a36", 1.62, 0.06, 0.5, { ry: 0.5 }); box(0.12, 0.05, 0.16, "#6e4526", 1.8, 0.03, 0.62, { ry: 0.9 });
    scene.add(new THREE.HemisphereLight("#fff6e4", "#c8a070", 0.76)); sun(THREE, scene, "#ffeccc", 0.6, [3, 11, 4], [0, 0, -1]);
    return {
      marks: {
        hurt: { pos: [0.35, 0.02, 0.45], face: Math.PI / 2 },
        in: { pos: [-3.4, 0, -1.0], face: Math.PI / 2 }, "in-2": { pos: [-3.6, 0, -1.1], face: Math.PI / 2 },
        past: { pos: [4.6, 0, -1.55], face: Math.PI / 2 }, "past-2": { pos: [4.4, 0, -1.5], face: Math.PI / 2 },
        notice: { pos: [-0.7, 0, -1.35], face: 0.75 }, "notice-2": { pos: [-0.5, 0, -1.3], face: 0.7 },
        helper: { pos: [0.85, 0, -0.24], face: -0.35 }, "in-3": { pos: [-3.4, 0, -0.55], face: Math.PI / 2 }, donkey: { pos: [-1.3, 0, -1.6], face: 0.12 },
      },
      shots: { wide: { pos: [0.2, 1.95, 4.7], look: [0.1, 0.75, -0.9] }, help: { pos: [0.75, 1.85, 2.9], look: [0.1, 0.45, 0.0] } },
    };
  };

  // ───────── the schoolyard ─────────
  SETS.schoolyard = function (THREE, scene, opts) {
    const base = SETS.day(THREE, scene, opts), S = 85, box = boxer(THREE, scene);
    // the grass goes on past the fence, with trees along it, so no shot sees the end of the world
    for (const o of [...scene.children]) { if (o.isDirectionalLight) { o.position.set(S + 3, 8, 4); o.target.position.set(S, 0, -1); scene.add(o.target); o.castShadow = true; Object.assign(o.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 22 }); } if (o.isMesh && o.material.color?.getHexString() === "7cc35a") o.material.color.set("#69a84e"); }
    box(60, 0.05, 40, "#64a04a", S, -0.07, -6, { cast: false });
    for (let i = 0; i < 9; i++) { const x = S - 14 + i * 3.5, z = -7.5 - hash(i, 5) * 2; box(0.3, 1.2, 0.3, "#7a4b28", x, 0.6, z, { cast: false }); box(1.7, 1.3, 1.5, i % 2 ? "#4f9a42" : "#458a3a", x, 1.8, z, { cast: false }); box(1.1, 0.8, 1.0, "#5aa84c", x + 0.1, 2.8, z, { cast: false }); }
    box(1.3, 0.07, 0.4, "#a8743f", S + 3.0, 0.4, -2.2); for (const dx of [-0.5, 0.5]) box(0.1, 0.36, 0.34, "#6e4526", S + 3.0 + dx, 0.18, -2.2);   // a bench
    const v = new Vox(); for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, y, z); if (d <= 5.2 && d > 3.6) v.set(x, y, z, Math.abs(y) <= 0 ? "#ffffff" : (Math.atan2(z, x) + Math.PI) % 2.1 < 1.05 ? "#e8574a" : "#3a78c2"); }
    const ball = v.mesh(THREE, 0.026); scene.add(ball);
    let still = 0;
    const A = [-1.7, -1.0], C = [0.35, -1.0], mk = (x, z, tx, tz) => ({ pos: [S + x, 0, z], face: toward(x, z, tx, tz) });
    return {
      ...base,
      marks: { ...base.marks, "play-1": mk(...A, ...C), "play-2": mk(-0.7, -2.1, -0.4, -0.6), "play-3": mk(0.4, -1.15, ...A), alone: { pos: [S + 2.55, 0, -0.75], face: -0.35 }, beside: mk(1.75, -0.6, 2.55, -0.75), join: mk(1.3, -1.7, -0.5, -0.3) },
      shots: {
        wide: { pos: [S + 0.5, 1.9, 4.6], look: [S + 0.4, 1.0, -1.6] },
        alone: { pos: [S + 1.9, 1.35, 2.2], look: [S + 2.0, 0.7, -0.8] },
        together: { pos: [S + 0.2, 1.6, 3.0], look: [S - 0.1, 0.75, -1.1] },
      },
      solids: [[S + 3.0, -2.2, 1.3, 0.4, 0.45]], solidNames: ["the bench"],
      parts: { ...base.parts, "yard.ball": { fade: 0.6, set(k) { still = k; } } },
      tick(t, idle) {
        base.tick?.(t, idle);
        // thrown back and forth between the first and third child, with one bounce; or lying on the grass
        const u = (idle * 0.42) % 2, k = u < 1 ? u : 2 - u, x = -1.35 + k * 1.4, y = 0.13 + Math.abs(Math.cos(k * Math.PI)) * 0.42;
        ball.position.set(S + x * (1 - still) - 0.55 * still, y * (1 - still) + 0.135 * still, -0.75 * (1 - still) - 0.55 * still); ball.rotation.z = -idle * 2.2 * (1 - still);
      },
    };
  };

  // ───────── the two tables of the Law ─────────
  const NUM = { I: [[0, 0, 0, 4]], V: [[0, 2, 0, 4], [1, 0, 1, 1], [2, 2, 2, 4]], X: [[0, 0, 0, 1], [0, 3, 0, 4], [1, 2, 1, 2], [2, 0, 2, 1], [2, 3, 2, 4]] };
  const wide = (s) => [...s].reduce((n, c) => n + (c === "I" ? 2 : 4), -1);
  const tablesVox = () => {
    const v = new Vox(), stone = (x, y, z) => ["#c4bcae", "#bfb7a8", "#c9c1b3", "#bcb3a4"][Math.floor(hash(x, y, z) * 4)];
    const slab = (x0, rows) => {
      const W = 21, H = 62;
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
        const dx = x - (W - 1) / 2, top = H - 10.5; if (y > top && Math.hypot(dx, y - top) > 10.6) continue;                       // round at the top
        for (let z = 0; z < 4; z++) v.set(x0 + x, y, z, stone(x0 + x, y, z));
      }
      const step = 54 / rows.length;
      rows.forEach((r, i) => {                                                                                                        // the numbers, cut into the stone
        const nx = x0 + Math.round((W - wide(r)) / 2), ny = Math.round(55 - (i + 0.5) * step - 1.5); let x = nx;
        for (const c of r) { for (const [a, b, c2, d] of NUM[c]) for (let X = a; X <= c2; X++) for (let Y = b; Y <= d; Y++) { v.set(x + X, ny + Y, 3, "#5a5044"); } x += c === "I" ? 2 : 4; }
      });
    };
    slab(-22, ["I", "II", "III"]); slab(2, ["IV", "V", "VI", "VII", "VIII", "IX", "X"]);
    return v;
  };
  PROPS["stone-tables"] = function (THREE, { spec } = {}) {
    const group = new THREE.Group(), own = spec?.cells, v = own?.length ? new Vox() : tablesVox(); if (own?.length) own.forEach(([x, y, z, c]) => v.set(x, y, z, c));
    group.add(v.mesh(THREE, 0.0145)); return { group };
  };
  PROPS["stone-tables"].vox = tablesVox;

  // ───────── bedtime prayers ─────────
  // The family bedroom (places-world.js) seen across the bed, so the ones who kneel beside it are seen from the front.
  SETS["bedtime-prayer"] = function (THREE, scene, opts) {
    const base = SETS["family-bedroom"](THREE, scene, opts), W = -Math.PI / 2;
    const soft = new THREE.PointLight("#ffd8a0", 1.1, 7, 1.3); soft.position.set(-1.4, 1.9, 0.6); scene.add(soft);     // the lamp on their faces
    return {
      ...base,
      marks: { ...base.marks, "kneel-1": { pos: [0.22, 0, -0.95], face: W }, "kneel-2": { pos: [0.22, 0, -0.1], face: W }, "stand-1": { pos: [1.02, 0, -1.02], face: W + 0.05 }, "stand-2": { pos: [1.02, 0, 0.32], face: W - 0.2 } },
      shots: { ...base.shots, praying: { pos: [-2.5, 1.75, 1.35], look: [0.35, 0.6, -0.65] } },
    };
  };

  SETS.sinai = function (THREE, scene, opts) {
    const base = SETS.wilderness(THREE, scene, opts), box = boxer(THREE, scene), X = 0.72, Z = -1.05;
    box(1.25, 0.34, 0.6, "#a8845c", X, 0.17, Z); box(0.95, 0.16, 0.5, "#b8946a", X + 0.02, 0.42, Z - 0.02); box(0.4, 0.22, 0.4, "#9c7a54", X + 0.72, 0.11, Z + 0.14, { ry: 0.4 });   // the rock they stand on
    const t = tablesVox().mesh(THREE, 0.0145); t.position.set(X + 0.01, 0.5, Z - 0.02); t.rotation.x = -0.1; scene.add(t);
    const M = [-0.55, -0.95], folk = [[-1.75, -0.35], [-2.45, -1.15], [-1.5, 0.75], [2.05, -0.3], [2.75, -1.1], [1.75, 0.8]];
    return {
      ...base,
      marks: { ...base.marks, moses: { pos: [M[0], 0, M[1]], face: 0.12 }, ...Object.fromEntries(folk.map(([x, z], i) => [`i${i + 1}`, { pos: [x, 0, z], face: toward(x, z, 0.1, -1.0) }])) },
      solids: [[X, Z, 1.25, 0.6, 0.5]], solidNames: ["the rock"],
      shots: { ...base.shots, wide: { pos: [0.3, 1.9, 5.0], look: [0, 1.75, -3.0] }, mount: { pos: [0.6, 1.7, 5.4], look: [0, 9.3, -22] }, tables: { pos: [0.45, 1.25, 1.55], look: [0.3, 0.82, -1.0] } },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
