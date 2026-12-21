// Jesus' Life and Miracles: the lesson's own kit, added to the shared ones in ../core.js. Loaded after core.js and the
// kits it borrows from: after-christmas (Nazareth), jesse-tree (the hills), places-bible (Galilee, the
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
//   PROPS["sheep-flock"]   five of his sheep (core.js ANIMALS sheep-a, sheep-b), walking a few steps now and then.
//   PROPS["lost-sheep"]    one of them by itself. Part `found`: it looks round and walks to its shepherd.
//   PROPS["lake-boat"]    the boat alone (`mast: false`: the hull only, for the thumbnail).
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);          // turned toward a point

  // ───────── the lake and its far shore (his note, Dec 21: the water looked like loose voxels, the hills like a gray wall) ─────────
  /** Water that looks like water: one smooth surface with rolling waves, ripples, the sky on it, sun glints and foam.
   *  w × d meters, its middle at (x, z), resting at y. hull: { turn, rx, rz } keeps it out of a boat at the origin.
   *  shore: the z of a beach at its near edge (foam laps there). set(clock, wild): wild 0 calm … 1 storm. */
  function lake(THREE, parent, { w = 40, d = 30, x = 0, y = 0, z = 0, hull = null, shore = null, seg = [220, 170] } = {}) {
    const U = {
      t: { value: 0 }, wild: { value: 0 }, amp: { value: 0.03 }, hull: { value: new THREE.Vector3(hull?.turn ?? 0, hull?.rx ?? 0, hull?.rz ?? 0) }, shore: { value: shore ?? 1e4 },
      deep: { value: new THREE.Color() }, light: { value: new THREE.Color() }, sky: { value: new THREE.Color() }, haze: { value: new THREE.Color() }, near: { value: 20 }, far: { value: 60 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: `uniform float t, wild, amp; uniform vec3 hull; varying vec3 vP; varying vec3 vN; varying float vH, vD, vB;
        // each wave: direction, length, speed, height; its slope gives the shading
        void add(vec2 dir, float k, float sp, float a, vec2 p, inout float h, inout vec2 s){ float f = dot(dir, p) * k + t * sp; h += sin(f) * a; s += dir * k * cos(f) * a; }
        void main(){
          vec4 q = modelMatrix * vec4(position, 1.0); vec2 p = q.xz; float h = 0.0; vec2 s = vec2(0.0);
          add(vec2(0.96, 0.28), 0.85, 1.7, 0.50, p, h, s); add(vec2(-0.42, 0.91), 1.15, 1.3, 0.34, p, h, s);
          add(vec2(0.70, -0.71), 2.1, 2.1, 0.15, p, h, s); add(vec2(0.10, 1.0), 3.3, 2.6, 0.07, p, h, s);
          float c = cos(hull.x), n = sin(hull.x); vec2 b = vec2(p.x * c - p.y * n, p.x * n + p.y * c);
          vB = hull.y > 0.0 ? dot(b / hull.yz, b / hull.yz) : 1e3;
          float hold = 0.35 + 0.65 * clamp((vB - 1.0) / 2.5, 0.0, 1.0), a = amp * hold;     // lower against the boat
          q.y += h * a; vH = h; vN = normalize(vec3(-s.x * a, 1.0, -s.y * a)); vP = q.xyz;
          vec4 v = viewMatrix * q; vD = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform float t, wild, shore, near, far; uniform vec3 deep, light, sky, haze; varying vec3 vP; varying vec3 vN; varying float vH, vD, vB;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }
        void main(){
          if (vB < 1.0) discard;                                       // dry inside the boat
          vec2 p = vP.xz; float e = 0.06, fade = 1.0 / (1.0 + vD * 0.05);
          vec2 q1 = p * 2.3 + vec2(t * 0.45, t * 0.3), q2 = p * 5.1 - vec2(t * 0.55, -t * 0.4);
          #define N(o) (noise(q1 + (o) * 2.3) * 0.7 + noise(q2 + (o) * 5.1) * 0.3)
          float n0 = N(vec2(0.0)); vec2 g = vec2(N(vec2(e, 0.0)) - n0, N(vec2(0.0, e)) - n0) / e;
          vec3 nn = normalize(vN - vec3(g.x, 0.0, g.y) * (0.16 + wild * 0.10) * fade);
          vec3 v = normalize(cameraPosition - vP), sun = normalize(vec3(0.25, 0.62, -0.74));
          float fres = 0.05 + 0.8 * pow(1.0 - max(dot(nn, v), 0.0), 3.0);
          vec3 c = mix(deep, light, clamp(0.42 + vH * 0.32 + (n0 - 0.5) * 0.5, 0.0, 1.0));
          c = mix(c, sky, clamp(fres, 0.0, 0.75));
          c += vec3(1.0, 0.96, 0.85) * pow(max(dot(reflect(-sun, nn), v), 0.0), 90.0) * (0.75 - wild * 0.6);   // the sun on the ripples
          float lace = noise(p * 6.0 + vec2(t * 0.5, -t * 0.3)) * 0.6 + noise(p * 13.0 - t * 0.4) * 0.4;
          float crest = smoothstep(0.62, 1.05, vH) * wild, side = (1.0 - smoothstep(1.0, 1.32, vB)) * 0.6, beach = 1.0 - smoothstep(0.0, 0.55, shore + sin(p.x * 1.3 + t * 0.9) * 0.10 + sin(p.x * 0.5 - t * 0.6) * 0.10 - p.y);
          c = mix(c, vec3(0.93, 0.97, 1.0) * mix(1.0, 0.82, wild), clamp((crest + side + beach) * smoothstep(0.38, 0.62, lace), 0.0, 0.9));
          c = mix(c, haze, smoothstep(near, far, vD));
          gl_FragColor = vec4(c, 1.0); }`,
    });
    const geo = new THREE.PlaneGeometry(w, d, seg[0], seg[1]); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.frustumCulled = false; parent.add(m);
    return { mesh: m, U };
  }
  /** The other side of the lake: a sandy edge, then green hills rising in soft steps to a ridge, with trees and a few white
   *  houses. z: its water line; high: the ridge in meters. */
  function farShore(THREE, parent, { z = -30, y = 0, w = 76, high = 4, cell = 0.55 } = {}) {
    const NX = Math.round(w / cell), NZ = 20, dummy = new THREE.Object3D(), col = new THREE.Color(), step = cell * 0.4;
    const hill = (x, j) => { const u = j / (NZ - 1); return smooth(u * 1.15) * high * (0.62 + 0.24 * Math.sin(x * 0.17 + 1.0) + 0.17 * Math.sin(x * 0.41 + 2.2 + u) + 0.07 * Math.sin(x * 0.93 + u * 4)); };
    const list = [], put = (x, y0, zz, sx, sy, sz, c) => list.push([x, y0, zz, sx, sy, sz, c]);
    const G = ["#7fae5c", "#74a453", "#8ab765", "#6b9a4e"], FAR = new THREE.Color("#8fb49a");
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const x = (i - NX / 2 + 0.5) * cell, zz = z - j * cell, h = Math.max(step * 0.5, Math.round(hill(x, j) / step) * step), k = hash(i, j);
      put(x, y + h / 2 - 0.3, zz, cell, h + 0.6, cell, j === 0 ? (k < 0.5 ? "#dccb9c" : "#d2c08e") : "#" + col.set(G[Math.floor(k * 4)]).lerp(FAR, (j / NZ) * 0.55).getHexString());
      if (j > 2 && k > 0.93) { const s = 0.5 + hash(j, i) * 0.5; put(x, y + h + 0.3 * s, zz, 0.75 * s, 0.9 * s, 0.75 * s, k > 0.965 ? "#5b8a48" : "#668f58"); put(x, y + h + 0.85 * s, zz, 0.45 * s, 0.4 * s, 0.45 * s, "#6f9d58"); }
      if (j === 2 && Math.abs(x - 7) < 4.5 && k > 0.5) { const s = 0.45 + hash(j + 5, i) * 0.3; put(x, y + h + s * 0.4, zz, s, s * 0.8, s, k > 0.75 ? "#f4ecd8" : "#e8dabb"); put(x + s * 0.1, y + h + s * 0.3, zz + s * 0.5, s * 0.2, s * 0.4, 0.03, "#7a5a3e"); }
    }
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" }), list.length);
    list.forEach(([a, b, c, sx, sy, sz, cc], i) => { dummy.position.set(a, b, c); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, col.set(cc)); });
    m.frustumCulled = false; parent.add(m); return m;
  }

  SETS["nazareth-boy"] = function (THREE, scene, opts) {
    const base = SETS["nazareth-home"](THREE, scene, opts);
    return {
      ...base,
      marks: { ...base.marks, boy: { pos: [-0.27, 0, -0.75], face: -0.35 } },
      shots: { ...base.shots, work: { pos: [-0.35, 1.45, 1.95], look: [-0.7, 0.6, -1.0] } },
    };
  };

  SETS["galilee-day"] = function (THREE, scene, opts) {
    const base = SETS.galilee(THREE, scene, { ...opts, lake: false }), J = [2.2, -2.7];
    const water = lake(THREE, scene, { w: 64, d: 26, z: -19.1, y: -0.065, shore: -6.35, seg: [200, 80] });
    farShore(THREE, scene, { z: -31, y: -0.1, high: 5.2 });
    water.U.deep.value.set("#2f74b0"); water.U.light.value.set("#5fb0dc"); water.U.sky.value.set("#bfe2f8"); water.U.haze.value.set("#c8e0f4"); water.U.near.value = 26; water.U.far.value = 70; water.U.amp.value = 0.045;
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
      tick(t, idle) { base.tick?.(t, idle); water.U.t.value = idle; },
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
    const water = lake(THREE, world, { w: 40, d: 24, z: -6.6, hull: { turn: TURN, rx: 2.35, rz: 0.76 } }), W = water.U;
    W.near.value = 11; W.far.value = 34;
    const dummy = new THREE.Object3D(), col = new THREE.Color(), S1 = new THREE.Color("#16304c"), S2 = new THREE.Color("#3f6888"), C1 = new THREE.Color("#2c6fae"), C2 = new THREE.Color("#5cb0de"), K1 = new THREE.Color("#7d90a8"), K2 = new THREE.Color("#c4e6fa");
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
    farShore(THREE, world, { z: -17.5, y: -0.05, w: 56, high: 2.7, cell: 0.4 });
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
        W.t.value = idle; W.wild.value = wild; W.amp.value = amp; W.deep.value.copy(S1).lerp(C1, calm); W.light.value.copy(S2).lerp(C2, calm); W.sky.value.copy(K1).lerp(K2, calm);
        rain.visible = wild > 0.03; rain.material.opacity = 0.6 * wild;
        for (let i = 0; i < N && rain.visible; i++) {
          const q = (hash(i, 3) + idle * (1.1 + hash(i, 4) * 0.4)) % 1, y = 6 - q * 6.4;
          dummy.position.set((hash(i, 1) - 0.5) * 15 - (6 - y) * 0.22, y, 3.6 - hash(i, 2) * 10); dummy.rotation.z = -0.22; dummy.updateMatrix(); rain.setMatrixAt(i, dummy.matrix);
        }
        dummy.rotation.z = 0; rain.instanceMatrix.needsUpdate = true;
        scene.background.copy(DARK).lerp(BRIGHT, calm); scene.fog.color.copy(scene.background); W.haze.value.copy(scene.background);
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

  // ───────── his sheep (the Diorama's and Monastery Porter's Woolly Lamb and Fluffy Ewe), and they walk ─────────
  // A few steps, a stand, a turn, and back again: each on its own clock, so the flock never moves as one.
  PROPS["sheep-flock"] = function (THREE) {
    const group = new THREE.Group(), LC = root.LessonCore, T = 15;
    const list = [[0, 0, 0.3], [1.0, -0.75, -0.5], [-0.75, -1.0, 2.6], [1.5, 0.5, 1.9], [0.3, -1.8, 0.9]].map(([x, z, face], i) => {
      const a = LC.animal(THREE, i % 2 ? "sheep-b" : "sheep-a", { size: i % 2 ? 1 : 0.88 }); group.add(a.group); return { a, x, z, face, off: i * 3.7 + 1, far: 0.5 };
    });
    return { group, pieces: list.map((l) => l.a.group), tick(t, idle) {
      for (const { a, x, z, face, off, far } of list) {
        const k = (idle + off) % T, out = clamp((k - 1) / 2.4), turn = smooth((k - 6.2) / 1.1), back = clamp((k - 7.5) / 2.4), home = smooth((k - 13) / 1.1);
        const at = (smooth(out) - smooth(back)) * far, go = (out > 0 && out < 1) || (back > 0 && back < 1) ? 1 : (turn > 0 && turn < 1) || (home > 0 && home < 1) ? 0.5 : 0;
        a.group.position.set(x + Math.sin(face) * at, 0, z + Math.cos(face) * at); a.group.rotation.y = face + (turn + home) * Math.PI; a.walk(idle * 8, go);
      }
    } };
  };
  // Part `found`: it looks round and walks to its shepherd (toward -x from its mark).
  PROPS["lost-sheep"] = function (THREE) {
    const group = new THREE.Group(), a = root.LessonCore.animal(THREE, "sheep-a"); group.add(a.group);
    let found = 0;
    return { group, parts: { found: { fade: 2.6, set(k) { found = k; } } }, tick(t, idle) {
      const turn = smooth(found / 0.4), go = clamp((found - 0.3) / 0.7);
      a.group.rotation.y = 0.5 + turn * (-Math.PI / 2 - 0.5) + (1 - turn) * Math.sin(idle * 0.7) * 0.25; a.group.position.x = -0.36 * smooth(go);
      a.walk(idle * 8, found > 0 && found < 1 ? 1 : Math.sin(idle * 0.7) > 0.75 ? 0.35 : 0);
    } };
  };
})(typeof window !== "undefined" ? window : globalThis);
