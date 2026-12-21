// Jesus' Life and Miracles: the lesson's own kit, added to the shared ones in ../core.js. Loaded after core.js and the
// kits it borrows from: after-christmas (Nazareth), christmas (the sheep), jesse-tree (the hills), places-bible (Galilee, the
// fine props and the boat). Code-made (places and props: his rule allows that; the people are his).
//   SETS["nazareth-boy"]   the Holy Family's home (kits/after-christmas.js) with a place for the boy Jesus at Joseph's
//                          bench. Extra mark: boy. Extra shot: work (the two at the bench).
//   SETS["galilee-day"]    the Sea of Galilee shore (kits/places-bible.js). Extra marks: caller, fisher-1, fisher-2 (by the
//                          net), fisher-3, fisher-4 (by the boat); giver, helper, boy, food (on the ground), sit-1..sit-8
//                          (a crowd sitting on the grass). Extra shots: call, called (closer), feed, food.
//   SETS["parable-hills"]  the green hills (kits/jesse-tree.js). Extra marks: teller, ear-1..ear-5 (listeners);
//                          shepherd, search, lost. Extra shots: telling, looking, found.
//   SETS["storm-boat"]     a fishing boat on the lake in a storm: high waves, rain, dark clouds, everything rocking.
//                          Part `sea.calm`: the rain stops, the waves lie down, the sun comes out. Marks: asleep (a lying
//                          figure, on the deck at the back), back (standing there), m1..m4 (on the benches). Shots:
//                          wide, back, friends.
//   PROPS["loaves-fish"]   five loaves and two fish on a cloth. Part `baskets`: twelve baskets of bread appear.
//   PROPS["lost-sheep"]    one sheep by itself. Part `found`: it turns round and hops for joy.
//   PROPS["lake-boat"]    the boat alone (`mast: false`: the hull only, for the thumbnail).
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);          // turned toward a point

  SETS["nazareth-boy"] = function (THREE, scene, opts) {
    const base = SETS["nazareth-home"](THREE, scene, opts);
    return {
      ...base,
      marks: { ...base.marks, boy: { pos: [-0.27, 0, -0.75], face: -0.35 } },
      shots: { ...base.shots, work: { pos: [-0.35, 1.45, 1.95], look: [-0.7, 0.6, -1.0] } },
    };
  };

  SETS["galilee-day"] = function (THREE, scene, opts) {
    const base = SETS.galilee(THREE, scene, opts), J = [2.2, -2.7];
    const sit = [[0.55, -2.3], [0.15, -1.55], [-0.1, -0.7], [0.0, 0.3], [4.4, 0.3], [4.5, -0.7], [4.25, -1.55], [3.95, -2.35]];
    return {
      ...base,
      marks: {
        ...base.marks,
        caller: { pos: [-0.42, 0, -4.6], face: 0.95 },
        "fisher-1": { pos: [0.55, 0, -4.75], face: -0.75 }, "fisher-2": { pos: [1.38, 0, -4.8], face: -0.8 },
        "fisher-3": { pos: [2.2, 0, -4.25], face: -0.7 }, "fisher-4": { pos: [3.12, 0, -4.3], face: -0.75 },
        giver: { pos: [J[0], 0, J[1]], face: 0 }, helper: { pos: [3.12, 0, -2.7], face: -0.35 }, boy: { pos: [1.3, 0, -2.6], face: 0.45 },
        food: { pos: [J[0], 0, -1.75] },
        ...Object.fromEntries(sit.map(([x, z], i) => [`sit-${i + 1}`, { pos: [x, 0, z], face: facing(x, z, ...J) }])),
      },
      shots: {
        ...base.shots,
        call: { pos: [1.35, 1.9, 0.7], look: [1.35, 0.7, -4.9] },
        called: { pos: [0.2, 1.4, -1.7], look: [0.2, 0.65, -4.7] },
        feed: { pos: [2.2, 2.7, 4.0], look: [2.2, 0.45, -1.5] },
        food: { pos: [2.2, 1.7, 0.5], look: [2.2, 0.55, -2.3] },
      },
    };
  };

  SETS["parable-hills"] = function (THREE, scene, opts) {
    const base = SETS.hills(THREE, scene, opts), T = [-1.3, -0.95];
    const ears = [[-0.35, -2.5], [1.55, -0.3], [0.5, -2.45], [1.35, -2.05], [2.0, -1.25]];
    // a thorny bush and rocks where the sheep strayed
    const v = new Vox();
    for (let x = -5; x <= 5; x++) for (let y = 0; y <= 6; y++) for (let z = -3; z <= 3; z++) if (x * x / 26 + (y - 2) * (y - 2) / 18 + z * z / 10 <= 1 && hash(x * 7 + y, z * 5) > 0.22) v.set(x, y, z, hash(x + y * 3, z) < 0.5 ? "#55703a" : "#637f44");
    if (opts?.lost) {
      const bush = v.mesh(THREE, 0.08); bush.position.set(2.45, 0, -1.5); scene.add(bush);
      for (const [x, z, w, h, d, r] of [[1.65, -1.75, 0.42, 0.26, 0.34, 0.4], [2.95, -0.75, 0.34, 0.2, 0.3, 1.1]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: "#a8a08e" })); m.position.set(x, h / 2, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; scene.add(m); }
    }
    return {
      ...base,
      marks: {
        ...base.marks,
        teller: { pos: [T[0], 0, T[1]], face: 1.0 },
        ...Object.fromEntries(ears.map(([x, z], i) => [`ear-${i + 1}`, { pos: [x, 0, z], face: facing(x, z, ...T) }])),
        shepherd: { pos: [-1.2, 0, -0.6], face: 0.7 }, search: { pos: [0.8, 0, -0.55], face: 1.45 },
        lost: { pos: [2.05, 0, -0.75], face: 0 },
      },
      shots: {
        ...base.shots,
        telling: { pos: [0.5, 1.75, 3.0], look: [0.1, 0.65, -1.3] },
        looking: { pos: [-0.1, 1.7, 4.0], look: [0.0, 0.6, -0.9] },
        found: { pos: [1.5, 1.15, 1.9], look: [1.6, 0.5, -0.7] },
      },
    };
  };

  // ───────── the boat in the storm ─────────
  const S = 0.075, TURN = -0.22, BOAT_Y = -0.32;                        // the Galilee boat, big enough for five; how deep it sits
  const onBoat = (vx, vy, vz) => {                                       // a place on it, from its own voxels
    const x = (vx - 1.5) * S, z = (vz - 0.5) * S;
    return [x * Math.cos(TURN) + z * Math.sin(TURN), BOAT_Y + (vy + 2) * S, -x * Math.sin(TURN) + z * Math.cos(TURN)];
  };
  SETS["storm-boat"] = function (THREE, scene) {
    const DARK = new THREE.Color("#3e4a60"), BRIGHT = new THREE.Color("#a8d8f4");
    scene.background = DARK.clone(); scene.fog = new THREE.Fog("#3e4a60", 11, 34);
    const world = new THREE.Group(); scene.add(world);                   // the lake and the sky: they stay level while the boat rocks
    root.LessonCore.fine.put(THREE, scene, "boat", 0, BOAT_Y, 0, { size: S, ry: TURN });
    // a cushion on the deck at the back (Mark 4:38)
    const cu = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.34), new THREE.MeshLambertMaterial({ color: "#b8683a" }));
    cu.position.set(...onBoat(27, 11.5, 0.5)); cu.rotation.y = TURN; cu.castShadow = cu.receiveShadow = true; scene.add(cu);
    // the lake: blocks that rise and fall; the tops of high waves are white
    const NX = 72, NZ = 52, G = 0.36, dummy = new THREE.Object3D(), col = new THREE.Color();
    const sea = new THREE.InstancedMesh(new THREE.BoxGeometry(G, 0.9, G), new THREE.MeshLambertMaterial({ color: "#ffffff" }), NX * NZ);
    sea.receiveShadow = true; sea.frustumCulled = false; world.add(sea);
    const cells = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const x = (i - NX / 2 + 0.5) * G, z = 5.2 - j * G, bx = x * Math.cos(TURN) - z * Math.sin(TURN), bz = x * Math.sin(TURN) + z * Math.cos(TURN);
      const hull = (bx / 2.35) ** 2 + (bz / 0.76) ** 2;                  // inside the hull the water stays under the floor boards
      cells.push({ x, z, hold: clamp((hull - 1) / 2.5), under: hull < 1, h: hash(i, j) });
    }
    const S1 = new THREE.Color("#24405e"), S2 = new THREE.Color("#2e5072"), C1 = new THREE.Color("#3f86c4"), C2 = new THREE.Color("#4c94d0"), FOAM = new THREE.Color("#dfeaf2");
    // rain
    const N = 300, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.34, 0.014), new THREE.MeshBasicMaterial({ color: "#a8bcd4", transparent: true, opacity: 0.6 }), N);
    rain.frustumCulled = false; world.add(rain);
    // clouds, and hills on the far shore
    const cloudMat = new THREE.MeshLambertMaterial({ color: "#5a6478" }), clouds = [];
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.7 + hash(i, k) * 1.6, 0.6 + hash(i, k + 9) * 0.6, 1.2), cloudMat); m.position.set((k - 2) * 1.0, hash(i, k + 20) * 0.7, hash(i, k + 30) * 0.8); g.add(m); }
      g.position.set(-13 + i * 3.3, 4.6 + hash(i, 50) * 1.2, -9 - hash(i, 51) * 3); world.add(g); clouds.push(g);
    }
    for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.4 + hash(i, 61) * 1.8, 1.6), new THREE.MeshLambertMaterial({ color: i % 2 ? "#7a906a" : "#8aa07a" })); m.position.set(-20 + i * 4, 0.3, -15 - hash(i, 62)); world.add(m); }
    const sky = new THREE.HemisphereLight("#b8c8e0", "#3a4a5a", 0.7); scene.add(sky);
    const key = new THREE.DirectionalLight("#fff0d0", 0.25); key.position.set(1.5, 9, 4); scene.add(key, key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); key.shadow.bias = -0.002; key.shadow.normalBias = 0.03;
    const front = new THREE.PointLight("#ffe8c8", 0.75, 9, 1.2); front.position.set(0, 2.6, 4.2); scene.add(front);   // on their faces
    let calm = 0;
    const at = (vx, vy, vz, face) => ({ pos: onBoat(vx, vy, vz), face });
    return {
      marks: {
        asleep: at(21.8, 11, 0.5, TURN - Math.PI / 2), back: at(23.5, 11, 0.5, -0.55),
        m1: at(-14, 9, 0.5, 0.6), m2: at(-25, 11, 0.5, 0.75), m3: at(-2.2, 9, 4, 0.5), m4: at(8.4, 9, 0.5, 0.35),
      },
      shots: {
        wide: { pos: [0.1, 2.3, 6.0], look: [0, 1.0, -0.2] },
        back: { pos: [1.0, 1.9, 3.3], look: [1.0, 1.0, 0.2] },
        friends: { pos: [-0.3, 1.9, 3.9], look: [0.2, 1.0, 0] },
      },
      parts: { "sea.calm": { fade: 3.2, set(k) { calm = smooth(k); } } },
      tick(t, idle) {
        const wild = 1 - calm, amp = 0.03 + wild * 0.26;
        const roll = Math.sin(idle * 1.15) * 0.05 * (0.12 + wild * 0.88), pitch = Math.sin(idle * 0.8 + 1) * 0.022 * (0.1 + wild * 0.9);
        scene.rotation.set(pitch, 0, roll); world.rotation.set(-pitch, 0, -roll);
        cells.forEach((c, i) => {
          const w = Math.sin(c.x * 0.85 + idle * 1.9) * 0.6 + Math.sin(c.z * 1.05 - idle * 1.35 + c.x * 0.3) * 0.5 + (c.h - 0.5) * 0.22;
          const y = c.under ? -0.95 : -0.45 + w * amp * (0.35 + 0.65 * c.hold);
          dummy.position.set(c.x, y, c.z); dummy.updateMatrix(); sea.setMatrixAt(i, dummy.matrix);
          col.copy(c.h < 0.5 ? S1 : S2).lerp(c.h < 0.5 ? C1 : C2, calm);
          const f = clamp((w - 0.72) * 2.4) * wild * (0.5 + c.h * 0.5); if (f > 0) col.lerp(FOAM, f);
          sea.setColorAt(i, col);
        });
        sea.instanceMatrix.needsUpdate = true; if (sea.instanceColor) sea.instanceColor.needsUpdate = true;
        rain.visible = wild > 0.03; rain.material.opacity = 0.6 * wild;
        for (let i = 0; i < N && rain.visible; i++) {
          const q = (hash(i, 3) + idle * (1.1 + hash(i, 4) * 0.4)) % 1, y = 6 - q * 6.4;
          dummy.position.set((hash(i, 1) - 0.5) * 15 - (6 - y) * 0.22, y, 3.6 - hash(i, 2) * 10); dummy.rotation.z = -0.22; dummy.updateMatrix(); rain.setMatrixAt(i, dummy.matrix);
        }
        dummy.rotation.z = 0; rain.instanceMatrix.needsUpdate = true;
        scene.background.copy(DARK).lerp(BRIGHT, calm); scene.fog.color.copy(scene.background);
        cloudMat.color.set("#5a6478").lerp(col.set("#ffffff"), calm);
        clouds.forEach((g, i) => { g.position.y = 4.6 + hash(i, 50) * 1.2 + calm * 1.6; g.scale.setScalar(1 - calm * 0.45); g.position.x = -13 + i * 3.3 + Math.sin(idle * 0.15 + i) * 0.5; });
        sky.intensity = 0.7 + calm * 0.2; key.intensity = 0.25 + calm * 0.42;
      },
    };
  };
  PROPS["lake-boat"] = function (THREE, { spec } = {}) {
    const group = new THREE.Group();
    if (spec?.mast !== false) { root.LessonCore.fine.put(THREE, group, "boat", 0, 0, 0, { size: S }); return { group }; }
    const v = root.LessonCore.fine.model("boat");                       // `mast: false`: the hull alone, so big faces fit over it (the thumbnail)
    for (const [k, [x, y, z]] of v.m) if (y > 16 || ((x === -4 || x === -3) && (z === 0 || z === 1) && y > 1)) v.m.delete(k);
    const m = v.mesh(THREE, S); m.position.set(-1.5 * S, 2 * S, -0.5 * S); group.add(m); return { group };
  };
  PROPS["lake-boat"].vox = () => {                                       // for his checklist: 64 long at most, so one column and the oar's tip are left out
    const v = new Vox();
    for (const [x, y, z, c] of root.LessonCore.fine.model("boat").m.values()) if (x !== 12 && x <= 32) v.set(x > 12 ? x - 1 : x, y, z, c);
    return v;
  };

  // ───────── five loaves and two fish ─────────
  const LOAVES = [[-0.42, 0.14], [-0.1, 0.2], [-0.27, -0.13], [0.06, -0.14], [0.22, 0.16]], FISHES = [[0.42, -0.13, 0.5], [0.52, 0.12, 0.2]];
  PROPS["loaves-fish"] = function (THREE) {
    const group = new THREE.Group(), fine = root.LessonCore.fine;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.014, 0.78), new THREE.MeshLambertMaterial({ color: "#f4efe2" })); cloth.position.y = 0.007; cloth.receiveShadow = true; group.add(cloth);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.016, 0.78), new THREE.MeshLambertMaterial({ color: "#3f6fb0" })); h.position.set(s * 0.6, 0.008, 0); h.receiveShadow = true; group.add(h); }
    LOAVES.forEach(([x, z], i) => fine.put(THREE, group, "bread", x, 0.015, z, { size: 0.019, ry: i * 0.7 }));
    FISHES.forEach(([x, z, r]) => fine.put(THREE, group, "fish", x, 0.015, z, { size: 0.017, ry: r }));
    const baskets = Array.from({ length: 12 }, (_, i) => { const g = fine.put(THREE, group, "basket-bread", (i % 6 - 2.5) * 0.5 + (i > 5 ? 0.06 : 0), 0, 0.82 + Math.floor(i / 6) * 0.52, { size: 0.026, ry: i * 1.3 }); g.visible = false; return g; });
    return { group, parts: { baskets: { fade: 2.6, set(k) {
      baskets.forEach((g, i) => { const q = clamp(k * 3.2 - i * 0.18); g.visible = q > 0; g.scale.setScalar(Math.max(0.001, smooth(q) + Math.sin(q * Math.PI) * 0.15)); });
    } } } };
  };
  PROPS["loaves-fish"].vox = () => {
    const out = new Vox(), add = (kind, ox, oz) => { for (const [x, y, z, c] of root.LessonCore.fine.model(kind).m.values()) out.set(x + ox, y + 1, z + oz, c); };
    out.box(-30, 0, -21, 29, 0, 20, "#f4efe2"); for (const x of [-27, 25]) out.box(x, 0, -21, x + 1, 0, 20, "#3f6fb0");
    [[-17, 10], [0, 11], [-16, -10], [1, -8], [17, -10]].forEach(([x, z]) => add("bread", x, z)); add("fish", 9, -1); add("fish", 9, 10);
    return out;
  };

  // ───────── the lost sheep: one from the Christmas flock ─────────
  PROPS["lost-sheep"] = function (THREE) {
    const group = new THREE.Group(), g = PROPS.flock.sheepVox(Vox, 14).mesh(THREE, 0.07); group.add(g);
    let found = 0;
    return { group, parts: { found: { fade: 1.2, set(k) { found = smooth(k); } } }, tick(t, idle) {
      g.rotation.y = 0.5 + found * (Math.PI - 0.5); g.rotation.z = Math.sin(idle * 0.6) * 0.02;
      g.position.y = Math.max(0, Math.sin(idle * 6)) * 0.09 * found + Math.max(0, Math.sin(idle * 0.8)) * 0.01;
    } };
  };
  PROPS["lost-sheep"].vox = () => PROPS.flock.sheepVox(Vox, 14);
})(typeof window !== "undefined" ? window : globalThis);
