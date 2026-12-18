// Music Town: a living voxel town that moves with the music (prototype, round 2, Dec 17, 2026; not in the app yet).
// Plain script. Needs THREE (three r128), ArcadeMusic, LessonMusic, seasonOn and window.TOWN_DATA (see make-voxel-town.mjs).
//
// How it works, in short: every frame we read the music's clock (beats since the song started) and which part of the
// song is playing (Main Theme, Breakdown or a solo). Everyone in town has a job and a short list of things to do next
// (walk somewhere, go inside, hand something over, chat, sit, fish, row…), chosen at random from what their job allows.
// The music bends it: in a solo a few people near the square gather round the musician, in a breakdown everyone slows
// down and the lanterns rise, and on the beat the kids hop, the bell swings, the oars pull and the fish bite.
// People walk around props, not through them (each prop is a circle they steer round). Animals are his animal models
// cut into body, legs, wings and tail, so legs really walk and wings really flap. Nothing here changes his models.
(() => {
  "use strict";
  const D = window.TOWN_DATA;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (x) => x * x * (3 - 2 * x);
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const angTo = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz); // a model faces +z; this turns it toward (tx, tz)
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // ── voxel models → geometry (only the faces you can see, colored per vertex) ──
  const DIRS = [
    { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
    { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0] },
  ];
  const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const geoCache = new Map();
  function geoFrom(pos, nor, col, idx) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(pos.length / 3 > 65000 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    return g;
  }
  /** One frame of a packed model as a BufferGeometry, centered on x and z, standing on y = 0, facing +z. */
  function geoOf(key, f = 0, recolor = null, recolorKey = "") {
    const ck = key + "|" + f + "|" + recolorKey;
    if (geoCache.has(ck)) return geoCache.get(ck);
    const m = D.models[key], fr = m.frames[Math.min(f, m.frames.length - 1)], s = fr.s, v = fr.v;
    const cells = [];
    for (let i = 0; i < v.length; i += 4) cells.push([v[i], v[i + 2], -v[i + 1], v[i + 3]]);
    const taken = new Set(cells.map(([x, y, z]) => x + "," + y + "," + z));
    const pos = [], nor = [], col = [], idx = [];
    const ox = s[0] / 2 - 0.5, oz = -(s[1] / 2 - 0.5);
    for (const [x, y, z, c] of cells) {
      let hex = m.pal[c] || "#ff00ff";
      if (recolor && recolor[hex.toLowerCase()]) hex = recolor[hex.toLowerCase()];
      const rgb = rgbOf(hex);
      for (const { n, u, v: w } of DIRS) {
        if (taken.has((x + n[0]) + "," + (y + n[1]) + "," + (z + n[2]))) continue;
        const base = pos.length / 3, cx = x - ox, cy = y + 0.5, cz = z - oz;
        for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          pos.push(cx + 0.5 * n[0] + 0.5 * (su * u[0] + sv * w[0]), cy + 0.5 * n[1] + 0.5 * (su * u[1] + sv * w[1]), cz + 0.5 * n[2] + 0.5 * (su * u[2] + sv * w[2]));
          nor.push(n[0], n[1], n[2]); col.push(rgb[0], rgb[1], rgb[2]);
        }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const g = geoFrom(pos, nor, col, idx);
    geoCache.set(ck, g);
    return g;
  }
  /** Boxes [w, h, d, x, y, z, color] (feet on y = 0) as one geometry, moved so (ox, oy, oz) is its origin. */
  function boxesGeo(list, ox = 0, oy = 0, oz = 0, recolor = null) {
    const pos = [], nor = [], col = [], idx = [];
    for (const [w, h, d, x, y, z, c0] of list) {
      const c = (recolor && recolor[c0]) || c0, rgb = rgbOf(c), cx = x - ox, cy = y + h / 2 - oy, cz = z - oz;
      for (const { n, u, v } of DIRS) {
        const base = pos.length / 3, half = [w / 2, h / 2, d / 2];
        for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          pos.push(cx + half[0] * (n[0] + su * u[0] + sv * v[0]), cy + half[1] * (n[1] + su * u[1] + sv * v[1]), cz + half[2] * (n[2] + su * u[2] + sv * v[2]));
          nor.push(n[0], n[1], n[2]); col.push(rgb[0], rgb[1], rgb[2]);
        }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    return geoFrom(pos, nor, col, idx);
  }
  /** A model's voxel (x, y, z) in its own scene space (as geoOf places it). */
  function voxelAt(key, [x, y, z]) { const s = D.models[key].frames[0].s; return new THREE.Vector3(x - (s[0] / 2 - 0.5), z + 0.5, -y + (s[1] / 2 - 0.5)); }

  // ── renderer, scene, camera, light ──
  const canvas = $("town");
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#4a3b7a", 260, 720);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.5, 1800);
  const hemi = new THREE.HemisphereLight("#ffffff", "#5a4a40", 0.8);
  const sun = new THREE.DirectionalLight("#fff0d4", 0.6);
  sun.position.set(-40, 80, 50);
  scene.add(hemi, sun);
  const voxMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
  const basic = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });
  const dummy = new THREE.Object3D();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();

  /** Put a model in the town. Returns its holder (a group, so it can turn and bob); the mesh is holder.userData.mesh. */
  function place(key, { x = 0, z = 0, y = 0, ry = 0, s = 1, f = 0, parent = scene, recolor = null, recolorKey = "" } = {}) {
    const holder = new THREE.Group(), mesh = new THREE.Mesh(geoOf(key, f, recolor, recolorKey), voxMat);
    holder.add(mesh); holder.position.set(x, y, z); holder.rotation.y = ry; holder.scale.setScalar(s);
    parent.add(holder);
    holder.userData.mesh = mesh;
    return holder;
  }
  /** Many plain boxes of one look, cheaply: [[x, y, z, w, h, d, color], …] (y is the bottom). */
  function boxField(list) {
    const m = new THREE.InstancedMesh(box, lam("#ffffff"), list.length);
    list.forEach(([x, y, z, w, h, d, c], i) => {
      dummy.position.set(x, y + h / 2, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(w, h, d); dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, new THREE.Color(c));
    });
    scene.add(m);
    return m;
  }

  // ── sky: a dome with a top and bottom color, drifting box clouds all round, stars, halo rings ──
  const SKY_R = 1200;
  const skyGeo = new THREE.SphereGeometry(SKY_R, 24, 14);
  skyGeo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  scene.add(sky); sky.userData.noBlock = true;
  function paintSky(top, bottom) {
    const a = new THREE.Color(top), b = new THREE.Color(bottom), p = skyGeo.attributes.position, c = skyGeo.attributes.color, t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const k = clamp(p.getY(i) / SKY_R * 1.6 + 0.12); t.copy(b).lerp(a, ease(k)); c.setXYZ(i, t.r, t.g, t.b); }
    c.needsUpdate = true;
  }
  const CLOUDS = 16, clouds = new THREE.InstancedMesh(box, basic("#ffffff", { transparent: true, opacity: 0.92 }), CLOUDS * 4);
  clouds.frustumCulled = false; scene.add(clouds); clouds.userData.noBlock = true;
  const cloudParts = [];
  for (let c = 0; c < CLOUDS; c++) [[0, 0, 22, 6], [-9, -1, 14, 5], [10, -1, 15, 5], [3, 4, 12, 5]].forEach(([dx, dy, w, h]) => cloudParts.push([(c / CLOUDS) * Math.PI * 2, 95 + (c * 19) % 40, 330 + (c * 53) % 160, dx, dy, w, h]));
  const NSTAR = 200, stars = new THREE.InstancedMesh(box, basic("#fffbe0", { fog: false }), NSTAR);
  stars.frustumCulled = false; scene.add(stars); stars.userData.noBlock = true;
  const starPos = [];
  for (let i = 0; i < NSTAR; i++) { const a = i * 2.399, e = 0.12 + ((i * 0.618) % 1) * 0.75, r = 780; starPos.push([Math.sin(a) * Math.cos(e) * r, 40 + Math.sin(e) * r * 0.75, Math.cos(a) * Math.cos(e) * r, i]); }
  const haloRings = new THREE.Group(); scene.add(haloRings);
  [[60, 0.9], [86, 0.55], [112, 0.35]].forEach(([r, o], i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 2.4 - i * 0.4, 8, 80), basic("#ffe18a", { transparent: true, opacity: o, fog: false, depthWrite: false }));
    ring.position.set(0, 110, -420); haloRings.add(ring);
  });
  const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(54, 40), basic("#fff3c0", { transparent: true, opacity: 0.4, fog: false, depthWrite: false }));
  glowDisc.position.set(0, 110, -422); haloRings.add(glowDisc);

  // ── the land: grass, the cobbled square, dirt paths, the beach and the sea ──
  const SHORE = 121, PIER_Y = 2.2, PIER_END = 182, PIER_W = 3.4, WATER_Y = 0.35;
  const grassMat = lam("#5f8a4f");
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(SHORE + 1100, 2400), grassMat);
  grass.rotation.x = -Math.PI / 2; grass.position.x = (SHORE - 1100) / 2 - 1; scene.add(grass);
  const sandMat = lam("#e6cf96");
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(26, 2400), sandMat);
  sand.rotation.x = -Math.PI / 2; sand.position.set(SHORE - 12, 0.05, 0); scene.add(sand);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(6, 2400), lam("#cdb27a"));
  wet.rotation.x = -Math.PI / 2; wet.position.set(SHORE + 1, 0.06, 0); scene.add(wet);
  const seaGeo = new THREE.PlaneGeometry(900, 1400, 70, 90);
  seaGeo.rotateX(-Math.PI / 2); seaGeo.translate(SHORE + 2 + 450, WATER_Y, 0);
  const seaMat = new THREE.MeshPhongMaterial({ color: "#3f9fd6", flatShading: true, shininess: 70, specular: "#bfe8ff" });
  const sea = new THREE.Mesh(seaGeo, seaMat); scene.add(sea); sea.userData.noBlock = true;
  const seaBase = Float32Array.from(seaGeo.attributes.position.array);
  const cobbleSpots = [];
  for (let x = -34; x <= 34; x += 2) for (let z = -48; z <= 34; z += 2) { const d = Math.hypot(x, z * 1.05); if (d < 33 || (Math.abs(x) < 5 && z < -20)) cobbleSpots.push([x + (Math.abs(z) % 4 ? 1 : 0), z]); }
  const cobbleCols = ["#b7aa97", "#a89a86", "#c4b8a5", "#9d907d"];
  boxField(cobbleSpots.map(([x, z], i) => [x, 0, z, 1.8, 0.24, 1.8, cobbleCols[(i * 7 + (i >> 3)) % 4]]));
  const FLOOR = 0.26;
  // dirt paths: east to the beach and market, west to the monastery and farm, south to the park
  const pathSpots = [], dirt = ["#b89a6c", "#a88c60", "#c2a676"];
  const road = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2.4); for (let i = 0; i <= n; i++) { const k = i / n; for (const off of [-2.4, 0, 2.4]) { const dx = (z1 - z0), dz = -(x1 - x0), L = Math.hypot(dx, dz) || 1; pathSpots.push([lerp(x0, x1, k) + dx / L * off, lerp(z0, z1, k) + dz / L * off]); } } };
  road(33, 0, SHORE - 14, 0); road(-33, 0, -70, 0); road(0, 33, 0, 64); road(70, 0, 70, -26); road(-70, 0, -70, 34); road(-40, -44, -58, -66); road(40, -44, 58, -66);
  boxField(pathSpots.map(([x, z], i) => [x, 0, z, 2.3, 0.16, 2.3, dirt[i % 3]]));

  // ── what people steer round: circles { x, z, r } ──
  const OB = [];
  const block = (x, z, r) => OB.push({ x, z, r });

  // ── the town: his Bell Tower tower and houses, the Diorama's props, and the new pieces ──
  const glowMat = basic("#ffd36b"), glows = [];
  function addGlows(holder, key) {
    for (const p of D.glows[key] || []) { const m = new THREE.Mesh(box, glowMat); m.position.copy(voxelAt(key, p)); m.scale.setScalar(1.08); m.visible = false; holder.userData.mesh.add(m); glows.push(m); }
  }
  const tower = place("tower", { x: 0, z: -66, s: 1.3 }); addGlows(tower, "tower"); block(0, -66, 13);
  const CHURCH_DOOR = { x: 0, z: -50 }, CHURCH_DOOR0 = { x: 0, z: -50 };
  // houses: [x, z, look, the point the front faces]
  const HOUSE_LIST = [
    [-30, -40, 0, 0, 0], [-44, -22, 1, 0, 0], [-48, 4, 2, 0, 0], [30, -40, 3, 0, 0], [44, -22, 4, 0, 0], [48, 4, 5, 0, 0], [-16, -46, 1, 0, 0], [16, -46, 2, 0, 0],
    [-40, -84, 3, -40, -50], [40, -84, 0, 40, -50], [-76, -72, 5, -58, -50], [76, -74, 1, 58, -50],
    [-96, -42, 4, -76, -14], [-90, 52, 5, -66, 40], [86, 34, 2, 66, 6], [74, 62, 0, 50, 46], [-38, 78, 3, -20, 54], [36, 80, 4, 18, 56],
  ];
  const houses = HOUSE_LIST.map(([x, z, look, fx, fz], i) => {
    const ry = angTo(x, z, fx, fz), h = place("house", { x, z, s: 2.6, f: look, ry }); addGlows(h, "house"); block(x, z, 11);
    return { i, x, z, ry, h, door: { x: x + Math.sin(ry) * 13, z: z + Math.cos(ry) * 13 }, inside: 0 };
  });
  // the bakery: a table of bread by the left houses
  const BAKERY = { x: -28, z: -12 };
  const bakeryRy = angTo(BAKERY.x, BAKERY.z, 0, 0);
  place("table", { x: BAKERY.x, z: BAKERY.z, ry: bakeryRy }); block(BAKERY.x, BAKERY.z, 4);
  for (const dx of [-2, 0, 2]) place("bread", { x: BAKERY.x + dx * 0.9, z: BAKERY.z + dx * 0.4, y: 4, s: 0.45, ry: 0.9 });
  const fountain = place("fountain", { x: 0, z: 0, s: 1.15 }); block(0, 0, 9.2);
  // the bell post, with his Bell Tower bell hanging in it (the bell swings on the beat)
  const BELL = { x: 26, z: -12 };
  place("bell-post", { x: BELL.x, z: BELL.z, ry: -0.5 }); block(BELL.x, BELL.z, 6.5);
  const bellPivot = new THREE.Group(); bellPivot.position.set(BELL.x, 14.2, BELL.z); bellPivot.rotation.y = -0.5; scene.add(bellPivot);
  place("bell", { y: -5.6, s: 0.34, parent: bellPivot });
  const BENCHES = [[8, -29], [20, -23], /* the square's two on its open north side (his ask, Dec 17: everyone gathered in the south) */ [-6, 52], [6, 52], [104, -26], [104, 26]];
  const seats = [];
  BENCHES.forEach(([x, z]) => {
    const ry = x > 90 ? Math.PI / 2 : z > 40 ? Math.PI : angTo(x, z, 0, 0);
    place("bench", { x, z, ry }); block(x, z, 3.4);
    for (const s of [-2.5, 2.5]) seats.push({ x: x + Math.cos(ry) * s + Math.sin(ry) * 0.6, z: z - Math.sin(ry) * s + Math.cos(ry) * 0.6, ry, who: null });
  });
  const LAMPS = [[-22, 20], [22, 20], [-24, -28], [24, -28], [60, 5], [96, 5], [-58, 5], [6, 40], [-6, 64]];
  const lampGlow = [];
  LAMPS.forEach(([x, z]) => { place("lamp", { x, z }); block(x, z, 1.2); const g = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8), basic("#ffe7a0", { transparent: true, opacity: 0.35, depthWrite: false })); g.position.set(x, 12.6, z); scene.add(g); lampGlow.push(g); });
  const FLOWERS = { x: 18, z: 13 };
  for (const [dx, dz] of [[-2, 0], [1.5, -1], [0, 2]]) place("lilies", { x: FLOWERS.x + dx, z: FLOWERS.z + dz, s: 0.5 });
  block(FLOWERS.x, FLOWERS.z, 2.6);
  const TREES = [[-38, 24], [38, 24], [-58, -14], [58, -14], [-26, 44], [26, 44], [-18, 60], [20, 66], [-8, -40], [8, -40],
    [-110, 10], [-112, -70], [-60, -100], [60, -100], [100, -60], [96, 60], [-120, 70], [-30, 100], [30, 104], [0, 92], [-84, 0], [84, -6], [-50, 66], [56, 80]];
  const treeHolders = TREES.map(([x, z], i) => { block(x, z, 2.6); return place("tree", { x, z, s: 1.2 + (i % 3) * 0.15, ry: i }); });
  // the market: three stalls by the east road, sellers behind, customers in front
  const STALLS = [
    { x: 58, z: -30, item: "bread", awn: null, sell: "🍞" },
    { x: 76, z: -30, item: "bouquet", awn: { "#c8323a": "#2f6fb0" }, sell: "💐" },
    { x: 94, z: -30, item: "basket", awn: { "#c8323a": "#3f8f4f" }, sell: "🐟" },
  ];
  STALLS.forEach((st, i) => {
    place("stall", { x: st.x, z: st.z, recolor: st.awn, recolorKey: "awn" + i }); block(st.x, st.z, 7);
    for (const dx of [-3, 0, 3]) place(st.item, { x: st.x + dx, z: st.z + 1, y: 5, s: 0.45 });
    st.front = { x: st.x, z: st.z + 9 }; st.back = { x: st.x, z: st.z - 6.5 };
  });
  // the monastery garden: beds the monks tend, by the monastery (a house on the west road)
  const BEDS = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) BEDS.push({ x: -100 + c * 9, z: -17 + r * 13 }); // rows far enough apart for a kneeling monk
  boxField(BEDS.map((b) => [b.x, 0, b.z, 7, 0.7, 3.2, "#6b4a2b"]));
  BEDS.forEach((b, i) => { place(i % 3 ? "lilies" : "flower-box", { x: b.x - 1.5, z: b.z, y: 0.7, s: 0.42 }); place("lilies", { x: b.x + 1.8, z: b.z, y: 0.7, s: 0.4 }); block(b.x, b.z, 3); });
  // the farm: a pasture with a fence, by the barn
  const PASTURE = { x0: -112, x1: -62, z0: 22, z1: 46 };
  const fence = [];
  for (let x = PASTURE.x0 - 2; x <= PASTURE.x1 + 2; x += 4) for (const z of [PASTURE.z0 - 2, PASTURE.z1 + 2]) if (!(z === PASTURE.z0 - 2 && x > -78 && x < -66)) fence.push([x, 0, z, 0.8, 3.2, 0.8, "#8a5a36"], [x + 2, 1.6, z, 4, 0.5, 0.4, "#a8744a"]);
  for (let z = PASTURE.z0 - 2; z <= PASTURE.z1 + 2; z += 4) for (const x of [PASTURE.x0 - 2, PASTURE.x1 + 2]) fence.push([x, 0, z, 0.8, 3.2, 0.8, "#8a5a36"], [x, 1.6, z + 2, 0.4, 0.5, 4, "#a8744a"]);
  boxField(fence);
  // the park, the beach and the pier
  const PARK = { x0: -24, x1: 24, z0: 34, z1: 62 };
  const BEACH = { x0: SHORE - 20, x1: SHORE - 3, z0: -70, z1: 70 };
  const pierBits = [];
  for (let x = SHORE - 8; x <= PIER_END; x += 1.4) pierBits.push([x, PIER_Y - 0.45, 0, 1.25, 0.45, x > PIER_END - 10 ? 12 : PIER_W * 2 + 1.2, (Math.round(x / 1.4) % 2) ? "#9a6a40" : "#86592f"]);
  for (let x = SHORE - 6; x <= PIER_END; x += 7) for (const z of [-PIER_W - 0.6, PIER_W + 0.6]) pierBits.push([x, -4, z, 0.9, PIER_Y + 3.6, 0.9, "#6e4528"]);
  for (const z of [-5.6, 5.6]) pierBits.push([PIER_END, -4, z, 0.9, PIER_Y + 5.2, 0.9, "#6e4528"]);
  const deckN = pierBits.findIndex((b) => b[1] < 0); // the deck boards are walked on; the posts are in the way
  boxField(pierBits.slice(0, deckN)).userData.noBlock = true; boxField(pierBits.slice(deckN));
  const castle = place("sandcastle", { x: 108, z: 40, s: 0.9 }); block(108, 40, 4);
  castle.userData.grow = 0.3;
  // a picnic on the beach (his ask, Dec 18): a checked blanket and a basket; two people sit on it (see "picnic")
  const PICNIC = { x: 104, z: -36 };
  const rug = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) rug.push([PICNIC.x - 4 + i * 2, 0.05, PICNIC.z - 3 + j * 2, 2, 0.12, 2, (i + j) % 2 ? "#e8e2d4" : "#c8423c"]);
  rug.push([PICNIC.x, 0.17, PICNIC.z, 2.2, 1.4, 1.6, "#a8743c"], [PICNIC.x, 1.57, PICNIC.z, 2.4, 0.3, 1.8, "#8a5a2c"], [PICNIC.x - 0.9, 0.17, PICNIC.z + 0.95, 0.8, 0.5, 0.8, "#d94a3a"]);
  boxField(rug); block(PICNIC.x, PICNIC.z, 5);
  // the water's height under a point (the sea moves)
  const waveAt = (x, z, t) => WATER_Y + Math.sin(x * 0.07 + t * 1.1) * 0.32 + Math.sin(z * 0.11 - t * 0.8) * 0.24;

  // ── seasons ──
  const LEAVES = {
    green: ["#3f8f4f", "#4fa35a", "#357a43"], dark: ["#2c5e3c", "#356b45", "#264f33"], snow: ["#2c5e3c", "#eef4f7", "#264f33"],
    olive: ["#7f9472", "#8fa37f", "#6c8060"], blossom: ["#ffb7cf", "#6fbf5a", "#ffd6e3"], fall: ["#d9631e", "#e6a024", "#b8321e"], gold: ["#e6b43c", "#d98a2a", "#c9a227"],
  };
  const SEASONS = {
    advent: { label: "Advent", emoji: "🕯️", sky: ["#121845", "#5a4590"], fog: "#3b3270", hemi: ["#a9b4ff", "#3a3050", 0.62], sun: ["#ffd9a0", 0.28], grass: "#3c5a4c", sea: "#2a4a86", leaves: "dark", stars: 1, windows: true, lanterns: 0.35, fall: null, note: "Twilight, lanterns, the Advent wreath", hello: ["🕯️", "👋", "🙏"] },
    christmas: { label: "Christmas", emoji: "⭐", sky: ["#0d1b3a", "#3c5f92"], fog: "#2c4670", hemi: ["#cfe0ff", "#5a6a80", 0.7], sun: ["#e9f0ff", 0.3], grass: "#e9eff4", sea: "#2c5c8e", leaves: "snow", stars: 1, windows: true, lanterns: 0, fall: "snow", note: "Snow, golden windows, the Nativity and star", hello: ["🎄", "⭐", "Christ is born!", "Glorify Him!"] },
    lent: { label: "Lent", emoji: "✝️", sky: ["#3a2350", "#c08aa6"], fog: "#7a5a80", hemi: ["#e8c8e8", "#4a3a50", 0.7], sun: ["#ffc8a8", 0.45], grass: "#5c7553", sea: "#5a5a9a", leaves: "olive", stars: 0.3, windows: true, lanterns: 0, fall: null, note: "Purple dusk, candles, olive trees", hello: ["🙏", "✝️", "👋"] },
    easter: { label: "Easter", emoji: "🌅", sky: ["#ffcf7a", "#fff4d0"], fog: "#ffe9b8", hemi: ["#fff6e0", "#8a7a50", 0.95], sun: ["#fff0c0", 0.85], grass: "#7cc25c", sea: "#43a8e0", leaves: "blossom", stars: 0, windows: false, lanterns: 0, fall: "petals", note: "Golden morning, flowers, white and gold banners", hello: ["Christ is risen!", "Indeed He is risen!", "🌸", "🥚"] },
    fall: { label: "Fall", emoji: "🍂", sky: ["#ff9f5a", "#ffe0ac"], fog: "#ffcf98", hemi: ["#fff0d8", "#7a5a40", 0.9], sun: ["#ffd09a", 0.7], grass: "#8f9a4c", sea: "#3f8cc0", leaves: "fall", stars: 0, windows: false, lanterns: 0, fall: "leaves", note: "Amber and red trees, falling leaves", hello: ["🍂", "🍎", "👋"] },
    allsaints: { label: "All Saints", emoji: "😇", sky: ["#2a2a6e", "#f0c46a"], fog: "#8a6a7a", hemi: ["#fff0c8", "#4a4060", 0.8], sun: ["#ffe2a0", 0.55], grass: "#6a8a55", sea: "#3f6aa8", leaves: "gold", stars: 0.6, windows: true, lanterns: 0, fall: "leaves", halo: true, note: "Halo sky, saints with their symbols", hello: ["😇", "🙏", "👋"] },
  };
  const seasonProps = {}; // built the first time each season shows
  const seasonActors = [];
  function halo(holder, y) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.28, 6, 20), basic("#ffd54a"));
    r.rotation.x = Math.PI / 2.4; r.position.set(0, y, -0.4); holder.add(r);
    return r;
  }
  function buildSeasonProps(id) {
    const g = new THREE.Group(); scene.add(g);
    const P = (key, o) => place(key, { ...o, parent: g });
    if (id === "advent") {
      P("advent-wreath", { x: 0, z: 6.3, y: 3.4, s: 0.42 });
      LAMPS.forEach(([x, z]) => P("hanging-lantern", { x: x + 1.6, z, y: 6.5, s: 0.5 }));
    }
    if (id === "christmas") {
      P("christmas-tree", { x: -26, z: 8, s: 1.25 });
      P("bethlehem-star", { x: 0, z: -56, y: 76, s: 1.4 });
      P("manger", { x: -16, z: -28, s: 0.55 });
      P("baby", { x: -16, z: -28, y: 1.2, s: 0.5 });
      [["maryV", -20, -27], ["josephV", -12, -27], ["shepherdV", -9, -22], ["magiY", -23, -22], ["magiO", -25, -18], ["magiB", -21, -17]].forEach(([k, x, z]) => { const lk = randLook(k === "magiO"); P(k, { x, z, y: FLOOR, ry: angTo(x, z, -16, -28) + 0.4 * Math.sign(x + 16), recolor: lk.map, recolorKey: lk.key }); });
      P("angel", { x: -16, z: -32, y: 9, s: 0.95 });
    }
    if (id === "lent") {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; P("votive", { x: Math.sin(a) * 7.6, z: Math.cos(a) * 7.6, y: 3.45, s: 0.55 }); }
      P("veiled-cross", { x: -6, z: -46, s: 0.6 });
      P("palms", { x: 6, z: -46, s: 0.6 });
    }
    if (id === "easter") {
      P("easter-banner", { x: -8, z: -47, s: 0.75 }); P("easter-banner", { x: 8, z: -47, s: 0.75 });
      P("paschal-candle", { x: 0, z: -44, s: 0.6 });
      [[-30, 16], [30, 8], [-6, 22], [8, 24], [-36, -8]].forEach(([x, z]) => P("lilies", { x, z, s: 0.5 }));
      [[-44, -16], [44, -16]].forEach(([x, z]) => P("flower-box", { x, z: z + 4, y: 3, s: 0.6, ry: angTo(x, z, 0, 0) }));
    }
    if (id === "fall") {
      [[-38, -14], [38, -14], [-24, 28], [26, 30], [-70, 10], [66, 14]].forEach(([x, z]) => P("pumpkins", { x, z, s: 0.55, ry: angTo(x, z, 0, 0) }));
    }
    if (id === "allsaints") {
      P("saints-banner", { x: -9, z: -47, s: 0.75 }); P("saints-banner", { x: 9, z: -47, s: 0.75 });
      // His saints (his character variations)
      ["stGeorge", "stFrancis", "stPeter", "stLucy", "stNicholas", "stTherese", "stPatrick", "stOlga"].forEach((k, i) => {
        const x = -21 + i * 6, z = -33 + (i % 2) * 2, lk = randLook(k === "stPeter" || k === "stNicholas");
        const h = P(k, { x, z, y: FLOOR, recolor: lk.map, recolorKey: lk.key });
        seasonActors.push({ h, x, z, bob: x * 0.3 });
      });
    }
    return g;
  }

  // falling things (snow, leaves, petals) and rising lanterns
  const NFALL = 420, fall = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ color: "#ffffff" }), NFALL);
  fall.frustumCulled = false; scene.add(fall); fall.userData.noBlock = true;
  const fallSeed = Array.from({ length: NFALL }, (_, i) => [((i * 97.3) % 300) - 150, ((i * 53.1) % 80), ((i * 41.7) % 260) - 150, i]);
  const NLAN = 60, lanterns = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1.4, 1.1), basic("#ffb347", { fog: false }), NLAN);
  lanterns.frustumCulled = false; scene.add(lanterns); lanterns.userData.noBlock = true;
  const lanSeed = Array.from({ length: NLAN }, (_, i) => [((i * 61.7) % 160) - 80, (i * 0.137) % 1, ((i * 29.3) % 130) - 80]);

  let season = "advent", lanternLevel = 0;
  function setSeason(id) {
    season = id;
    const S = SEASONS[id];
    paintSky(S.sky[0], S.sky[1]);
    scene.fog.color.set(S.fog);
    hemi.color.set(S.hemi[0]); hemi.groundColor.set(S.hemi[1]); hemi.intensity = S.hemi[2];
    sun.color.set(S.sun[0]); sun.intensity = S.sun[1];
    grassMat.color.set(S.grass);
    sandMat.color.set(id === "christmas" ? "#eef0ee" : "#e6cf96");
    seaMat.color.set(S.sea);
    stars.visible = S.stars > 0;
    haloRings.visible = !!S.halo;
    glows.forEach((m) => (m.visible = S.windows));
    lampGlow.forEach((m) => (m.visible = S.windows));
    clouds.material.color.set(S.stars > 0.5 ? "#8e90c8" : "#ffffff");
    const pal = LEAVES[S.leaves], map = Object.fromEntries(D.leaf.map((c, i) => [c, pal[i]]));
    treeHolders.forEach((h) => (h.userData.mesh.geometry = geoOf("tree", 0, map, S.leaves)));
    Object.entries(seasonProps).forEach(([k, g]) => (g.visible = k === id));
    if (!seasonProps[id]) seasonProps[id] = buildSeasonProps(id);
    seasonActors.forEach((a) => (a.h.visible = id === "allsaints"));
    const fc = { snow: ["#ffffff"], leaves: S.leaves === "gold" ? LEAVES.gold : LEAVES.fall, petals: ["#ffc2d6", "#ffffff", "#ffe08a"] }[S.fall] || ["#ffffff"];
    fall.visible = !!S.fall;
    for (let i = 0; i < NFALL; i++) fall.setColorAt(i, new THREE.Color(fc[i % fc.length]));
    if (fall.instanceColor) fall.instanceColor.needsUpdate = true;
    paintSeasons(); paintShelves(); paintCards();
    buildSolid(); // the season's props are in the way too
  }

  // ── talk bubbles (emoji over heads), drawn as page elements that follow a 3D point ──
  const bubbleLayer = $("bubbles"), bubbles = [];
  function say(obj, text, secs = 2.2, y = 11, must = false) {
    if (!obj || !bubbleLayer || !text) return;
    if (!must && Math.random() < 0.75) return; // his ask (Dec 17), twice: a quarter of the bubbles there were
    if (!must && bubbles.filter((b) => b.obj).length >= 5) return;
    let b = bubbles.find((x) => x.obj === obj) || bubbles.find((x) => !x.obj);
    if (!b) { if (bubbles.length >= 24) b = bubbles.reduce((p, q) => (p.until < q.until ? p : q)); else { const el = document.createElement("div"); el.className = "bubble out"; bubbleLayer.appendChild(el); b = { el }; bubbles.push(b); } }
    b.obj = obj; b.y = y; b.until = performance.now() / 1000 + secs; b.el.textContent = text; b.el.className = "bubble";
  }
  function paintBubbles(now, w, h) {
    for (const b of bubbles) {
      if (!b.obj) continue;
      if (now > b.until || !b.obj.visible) { b.el.className = "bubble out"; if (now > b.until + 0.4) b.obj = null; continue; }
      b.obj.getWorldPosition(tmp); tmp.y += b.y * (b.obj.scale.y || 1); tmp.project(cam);
      const onScreen = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      b.el.style.opacity = onScreen ? "" : "0";
      b.el.style.transform = "translate(" + ((tmp.x * 0.5 + 0.5) * w) + "px," + ((-tmp.y * 0.5 + 0.5) * h) + "px) translate(-50%,-100%)";
    }
  }

  // ── animals: his animal models cut into body, legs, wings and tail, so they really walk and flap ──
  const LEGGED = new Set(["dog", "cat", "goat", "sheep", "cow", "pig", "horse", "rabbit", "squirrel", "chicken", "duck", "goose", "bird"]);
  const WINGED = new Set(["bird", "chicken", "duck", "goose"]);
  const TAILED = new Set(["dog", "cat", "goat", "cow", "pig", "horse", "squirrel", "sheep"]);
  const GULL = { "#3678c4": "#f4f4f0", "#2a60a6": "#9aa3ad", "#478ee0": "#f4f4f0", "#f2efe8": "#ffffff", "#23262e": "#f4f4f0", "#2a2d36": "#f0b828", "#363a45": "#f0a030" };
  function rigAnimal(id, { s = 0.7, recolor = null } = {}) {
    const A = D.boxes[id], list = A.boxes, kind = A.kind;
    const holder = new THREE.Group(), body = new THREE.Group(); holder.add(body); scene.add(holder);
    const legs = [], wings = [], parts = {};
    let tail = null;
    const isLeg = (b) => LEGGED.has(kind) && b[4] <= 0.62 && b[0] <= 1.3 && b[2] <= 1.3 && !b[8];
    const isWing = (b) => WINGED.has(kind) && !A.parts && !isLeg(b) && b[0] <= 0.55 && Math.abs(b[3]) >= 0.8 && b[2] >= 1.0;
    const legBoxes = list.filter(isLeg), rest = [];
    const zs = legBoxes.map((b) => b[5]), zMid = zs.length ? (Math.min(...zs) + Math.max(...zs)) / 2 : 0, zSpread = zs.length ? Math.max(...zs) - Math.min(...zs) : 0;
    const legGroups = new Map(), wingGroups = new Map(), partGroups = new Map();
    for (const b of list) {
      if (isLeg(b)) { const k = Math.sign(b[3]) + "," + (zSpread > 0.8 ? Math.sign(b[5] - zMid) : 0); (legGroups.get(k) || legGroups.set(k, []).get(k)).push(b); }
      else if (b[8] && A.parts?.[b[8]]) (partGroups.get(b[8]) || partGroups.set(b[8], []).get(b[8])).push(b);
      else if (isWing(b)) { const k = Math.sign(b[3]); (wingGroups.get(k) || wingGroups.set(k, []).get(k)).push(b); }
      else rest.push(b);
    }
    if (TAILED.has(kind)) {
      const cand = rest.filter((b) => b[0] <= 1.0 && b[6] && b[5] < -1).sort((p, q) => (p[5] - p[2] / 2) - (q[5] - q[2] / 2))[0];
      if (cand) { rest.splice(rest.indexOf(cand), 1); const piv = [cand[3], cand[4] + cand[1] * 0.85, cand[5] + cand[2] / 2]; const g = new THREE.Group(); g.position.set(...piv); g.add(new THREE.Mesh(boxesGeo([cand], ...piv, recolor), voxMat)); body.add(g); tail = g; }
    }
    body.add(new THREE.Mesh(boxesGeo(rest, 0, 0, 0, recolor), voxMat));
    for (const [k, bs] of legGroups) {
      const piv = [bs.reduce((a, b) => a + b[3], 0) / bs.length, Math.max(...bs.map((b) => b[4] + b[1])), bs.reduce((a, b) => a + b[5], 0) / bs.length];
      const g = new THREE.Group(); g.position.set(...piv); g.add(new THREE.Mesh(boxesGeo(bs, ...piv, recolor), voxMat)); body.add(g);
      const [sx, sz] = k.split(",").map(Number);
      legs.push({ g, phase: (sx > 0) !== (sz > 0) ? Math.PI : 0 });
    }
    for (const [sx, bs] of wingGroups) {
      const b0 = bs[0], piv = [sx * (Math.abs(b0[3]) - b0[0] / 2), b0[4] + b0[1] * 0.92, b0[5]];
      const g = new THREE.Group(); g.position.set(...piv); g.add(new THREE.Mesh(boxesGeo(bs, ...piv, recolor), voxMat)); body.add(g);
      wings.push({ g, side: sx });
    }
    for (const [name, bs] of partGroups) {
      const piv = A.parts[name], g = new THREE.Group(); g.position.set(...piv); g.add(new THREE.Mesh(boxesGeo(bs, ...piv, recolor), voxMat)); body.add(g);
      parts[name] = g; if (name !== "head") wings.push({ g, side: name === "wingL" ? -1 : 1 });
    }
    holder.scale.setScalar(s * (A.scale || 1));
    return { id, kind, holder, body, legs, wings, tail, parts };
  }

  // ── how each person looks: his models are painted with marker colors, and every person here gets their own
  // hair, skin, eyes and clothes (the same lists as the arcade games' looks.js). Priests' vestments follow the season.
  const HAIR = ["#1b1410", "#2e1d12", "#4a2c1a", "#6b4226", "#8a3b1e", "#a8692f", "#d9b25f", "#e8cf8a"];
  const GRAY_HAIR = ["#8f8f8f", "#b3b0aa", "#d8d4cc", "#ece9e2"];
  const SKIN = ["#f6d7b8", "#efc6a0", "#e2b085", "#cf9a6c", "#b97f55", "#9a6442", "#7a4c31", "#5a3622"];
  const EYES = ["#3b2414", "#5a3a1e", "#2a1a10", "#2f6db5", "#3f7a4a", "#7a5a2a", "#5f7180"];
  const CLOTHES = ["#c8262f", "#2e5fa8", "#2f8a4c", "#e3b341", "#f4efe2", "#6b3fa0", "#e07a2e", "#1f3a5f", "#2a8a8a", "#e58fb3", "#7a5a3a", "#3a3a40"];
  const BELTS = ["#4a2c1a", "#1b1410", "#a8692f", "#f4efe2", "#c8262f", "#2e5fa8"];
  const SHOES = ["#1b1410", "#4a2c1a", "#6b4226", "#f4efe2", "#1f3a5f", "#c8262f"];
  const VESTMENT = { advent: "#6b3fa0", christmas: "#f4efe2", lent: "#6b3fa0", easter: "#f4efe2", fall: "#2f8a4c", allsaints: "#f4efe2" };
  const OLD = /^(grandpa|grandma|oldMan|oldWoman|grandmaVeil|grandmaP|usherOld)/;
  let lookN = 0;
  function randLook(older = false) {
    const hair = pick(older ? GRAY_HAIR : HAIR), skin = pick(SKIN), eyes = pick(EYES), shirt = pick(CLOTHES), dress = pick(CLOTHES.filter((c) => c !== shirt));
    const map = { "#255359": hair, "#0066ff": eyes, "#0b346e": eyes, "#cccc99": skin, "#fad689": skin, "#ffcc99": shirt, "#ff9966": dress, "#ff9999": pick(BELTS), "#ffcccc": pick(SHOES) };
    return { map, key: "look" + lookN++ };
  }
  const lookOf = (a) => { a.look.map["#ff77a8"] = a.look.map["#ffcc66"] = VESTMENT[season]; return a.look; };

  // ── the people ──
  // Pose frames in his "<body>-poses" files: 0 stand, 2-3 walk, 4 kneel, 5 sit, 6 wave, 7 reach, 11 hold. His other
  // people come as an idle file (2 frames) and a walk file (2 to 8 frames).
  const POSE = { stand: 0, kneel: 4, sit: 5, wave: 6, reach: 7, hold: 11 };
  const WALK_OF = { monk: "monkWalk", nun: "nunWalk", rpriest: "rpriestWalk", server: "serverWalk", mayor: "mayorWalk", pizza: "pizzaWalk", repair: "repairWalk",
    gardenerG: "gardenerGWalk", gardenerB: "gardenerBWalk", keeper: "keeperWalk", hosp: "hospWalk", usherOld: "usherOldWalk", porterSis: "porterSisWalk", shepherdV: "shepherdVWalk", clown: "clownWalk" };
  const posed = (key) => D.models[key].frames.length >= 12;
  const ITEM_LOOK = { bread: [0.4, 3.2], basket: [0.42, 2.6], bouquet: [0.5, 3.0] };
  const actors = [];
  function person(key, role, opts = {}) {
    const look = randLook(OLD.test(key));
    const h = place(key, { x: opts.x ?? 0, z: opts.z ?? 0, y: FLOOR, recolor: look.map, recolorKey: look.key });
    const a = { key, look, walkKey: WALK_OF[key] || null, role, h, mesh: h.userData.mesh, x: opts.x ?? 0, z: opts.z ?? 0, y: FLOOR, face: 0, ry: 0, poke: -9, kid: key === "child" || key === "girl",
      speed: key === "child" || key === "girl" ? 11 : OLD.test(key) ? 6 : 8.5, todo: [], task: null, walked: 0, seed: Math.random() * 10, item: null, itemMesh: null, gather: false, ...opts };
    a.r = roomOf(key); a.lvl = a.r > 3.6 ? 2 : 1;
    h.userData.actor = a; a.mesh.userData.actor = a;
    actors.push(a);
    return a;
  }
  function hold(a, item) {
    a.item = item;
    if (!item) { if (a.itemMesh) a.itemMesh.visible = false; return; }
    const [s, y] = ITEM_LOOK[item] || [0.4, 3];
    if (!a.itemMesh) a.itemMesh = place(item, { x: -2.3, y, z: 2.1, s, parent: a.mesh });
    a.itemMesh.userData.mesh.geometry = geoOf(item); a.itemMesh.scale.setScalar(s); a.itemMesh.position.y = y; a.itemMesh.visible = true;
  }
  const isFree = (b) => b && !b.hidden && !b.busy && b.role === "resident" && !b.gather;

  // ── walking (Dec 17, round 3): everyone takes up their real room ──
  // The props' real shapes are drawn into a grid of 1-unit cells from their voxels, and a distance field says how far
  // each cell is from the nearest prop. People and animals find a way round with A* on that grid, push out of props by
  // the field, and push apart from each other by their real size (half their model's width).
  const GX0 = -165, GZ0 = -155, GW = 360, GH = 290, NC = GW * GH;
  const SOLID = new Uint8Array(NC), FIELD = new Float32Array(NC), WALK = new Uint8Array(NC);
  const LEVEL = [0, 3.2, 4.0]; // room from props a path keeps: level 1 for most, 2 for the wide ones
  const cellOf = (x, z) => { const i = Math.floor(x - GX0), j = Math.floor(z - GZ0); return i < 0 || j < 0 || i >= GW || j >= GH ? -1 : j * GW + i; };
  const cellX = (c) => GX0 + (c % GW) + 0.5, cellZ = (c) => GZ0 + Math.floor(c / GW) + 0.5;
  const landAt = (x, z) => x <= SHORE || (x <= PIER_END && Math.abs(z) <= (x > PIER_END - 10 ? 5.6 : PIER_W));
  let solidReady = false;
  function buildSolid() {
    SOLID.fill(0);
    scene.updateMatrixWorld(true);
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], IM = new THREE.Matrix4(), M = new THREE.Matrix4();
    const mark = (x, z) => { const c = cellOf(x, z); if (c >= 0) SOLID[c] = 1; };
    function tri(a, b, c) {
      if (Math.max(a.y, b.y, c.y) < 0.6 || Math.min(a.y, b.y, c.y) > 7.5) return; // only what's at body height
      for (const [p, q] of [[a, b], [b, c], [c, a]]) { const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 0.5)); for (let k = 0; k <= n; k++) mark(p.x + (q.x - p.x) * k / n, p.z + (q.z - p.z) * k / n); }
      const x0 = Math.floor(Math.min(a.x, b.x, c.x)), x1 = Math.ceil(Math.max(a.x, b.x, c.x)), z0 = Math.floor(Math.min(a.z, b.z, c.z)), z1 = Math.ceil(Math.max(a.z, b.z, c.z));
      const d = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(d) < 1e-6) return;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const px = x + 0.5, pz = z + 0.5, l1 = ((b.z - c.z) * (px - c.x) + (c.x - b.x) * (pz - c.z)) / d, l2 = ((c.z - a.z) * (px - c.x) + (a.x - c.x) * (pz - c.z)) / d;
        if (l1 >= 0 && l2 >= 0 && l1 + l2 <= 1) mark(px, pz);
      }
    }
    (function walk(o) {
      if (!o.visible || o.userData.noBlock || o.userData.actor || o.userData.animal) return;
      if (o.isMesh && o.geometry?.attributes?.position) {
        const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count;
        const count = o.isInstancedMesh ? o.count : 1;
        for (let inst = 0; inst < count; inst++) {
          if (o.isInstancedMesh) { o.getMatrixAt(inst, IM); M.multiplyMatrices(o.matrixWorld, IM); } else M.copy(o.matrixWorld);
          for (let t = 0; t + 2 < n; t += 3) { for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(P, I ? I.getX(t + k) : t + k).applyMatrix4(M); tri(v[0], v[1], v[2]); }
        }
      }
      for (const ch of o.children) walk(ch);
    })(scene);
    for (const o of OB) for (let x = -o.r; x <= o.r; x += 0.5) for (let z = -o.r; z <= o.r; z += 0.5) if (x * x + z * z <= o.r * o.r) mark(o.x + x, o.z + z);
    makeField();
    // the doors: the first open spot in front of each house and the church
    for (const H of houses) { H.door = null; let best = null, bf = 0; for (const turn of [0, 0.5, -0.5, 1]) { for (let d = 6; d < 30 && !H.door; d += 0.5) { const t = H.ry + turn * Math.PI, x = H.x + Math.sin(t) * d, z = H.z + Math.cos(t) * d, f = fieldAt(x, z); if (f >= 4.2) H.door = { x, z }; else if (f > bf) { bf = f; best = { x, z }; } } if (H.door) break; } H.shut = !H.door && bf < 3.6; H.door ||= best || { x: H.x + Math.sin(H.ry) * 13, z: H.z + Math.cos(H.ry) * 13 }; } // front first; a side if the front is blocked; else the roomiest spot
    for (let z = CHURCH_DOOR0.z; z < CHURCH_DOOR0.z + 30; z += 0.5) if (fieldAt(0, z) >= 4.2) { CHURCH_DOOR.z = z; break; }
    if (!solidReady) { // the ones who stand at a job start just outside their prop
      solidReady = true;
      for (const a of actors) if (WORKERS.includes(a.role)) pushOut(a);
      // a house with no room in front of its door stands empty; whoever lived there moves out of town (the outskirts have room)
      let k = 0; const open = houses.filter((h) => !h.shut && h.i >= 8);
      for (const a of actors) if (a.role === "resident" && houses[a.home].shut) { const h = open[k++ % open.length]; a.home = h.i; a.x = h.door.x; a.z = h.door.z; }
    }
    // ...and then they stand there all day, so walkers go round them like a prop, not bump into them
    for (const a of actors) if (WORKERS.includes(a.role)) { const r = a.r * 0.7; for (let x = -r; x <= r; x += 0.5) for (let z = -r; z <= r; z += 0.5) if (x * x + z * z <= r * r) mark(a.x + x, a.z + z); }
    makeField();
  }
  const WORKERS = ["baker", "seller", "gardener", "ringer", "feeder", "greeter"]; // the sandcastle kids come and go (see shift)
  function makeField() {
    // distance to the nearest prop (two passes), then which cells each size can walk on
    for (let c = 0; c < NC; c++) FIELD[c] = SOLID[c] ? 0 : 1e6;
    const D2 = Math.SQRT2;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const c = j * GW + i; let f = FIELD[c]; if (!f) continue;
      if (i > 0) f = Math.min(f, FIELD[c - 1] + 1);
      if (j > 0) { f = Math.min(f, FIELD[c - GW] + 1); if (i > 0) f = Math.min(f, FIELD[c - GW - 1] + D2); if (i < GW - 1) f = Math.min(f, FIELD[c - GW + 1] + D2); }
      FIELD[c] = f;
    }
    for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) {
      const c = j * GW + i; let f = FIELD[c]; if (!f) continue;
      if (i < GW - 1) f = Math.min(f, FIELD[c + 1] + 1);
      if (j < GH - 1) { f = Math.min(f, FIELD[c + GW] + 1); if (i < GW - 1) f = Math.min(f, FIELD[c + GW + 1] + D2); if (i > 0) f = Math.min(f, FIELD[c + GW - 1] + D2); }
      FIELD[c] = f;
    }
    for (let c = 0; c < NC; c++) {
      const f = FIELD[c] ? FIELD[c] - 0.5 : 0; FIELD[c] = f;
      WALK[c] = !landAt(cellX(c), cellZ(c)) ? 0 : f >= LEVEL[2] ? 2 : f >= LEVEL[1] ? 1 : 0;
    }
    // the pier is narrow: anyone may walk along its middle
    for (let x = SHORE - 2; x <= PIER_END; x += 0.5) { const c = cellOf(x, 0); if (c >= 0 && SOLID[c] === 0) WALK[c] = 2; }
  }
  function fieldAt(x, z) {
    const fx = x - GX0 - 0.5, fz = z - GZ0 - 0.5, i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= GW - 1 || j >= GH - 1) return 0;
    const u = fx - i, w = fz - j, c = j * GW + i;
    return (FIELD[c] * (1 - u) + FIELD[c + 1] * u) * (1 - w) + (FIELD[c + GW] * (1 - u) + FIELD[c + GW + 1] * u) * w;
  }
  const walkable = (x, z, lvl) => { const c = cellOf(x, z); return c >= 0 && WALK[c] >= lvl; };
  /** The nearest spot (a cell's middle) where something of this level fits, near (x, z). */
  function nearestFree(x, z, lvl, maxR = 40) {
    const ci = Math.floor(x - GX0), cj = Math.floor(z - GZ0);
    for (let r = 0; r <= maxR; r++) {
      let best = -1, bd = 1e9;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        const c = j * GW + i; if (WALK[c] < lvl) continue;
        const d = (cellX(c) - x) ** 2 + (cellZ(c) - z) ** 2; if (d < bd) { bd = d; best = c; }
      }
      if (best >= 0) return { x: cellX(best), z: cellZ(best) };
    }
    return null;
  }
  /** Can something of this level walk straight from one spot to another? */
  // Walkers just passing by go round the square, not through it (his ask, Dec 17: the square was too crowded).
  let avoidSq = false;
  function clearLine(ax, az, bx, bz, lvl) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5), keepOut = avoidSq && !inSquare(ax, az);
    for (let k = 1; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (!walkable(x, z, lvl) || (keepOut && inSquare(x, z))) return false; }
    return true;
  }
  // A* on the grid (8 ways, no cutting corners), then the path pulled tight into a few turns
  const AG = new Float32Array(NC), AFROM = new Int32Array(NC), ASEEN = new Uint32Array(NC), ADONE = new Uint32Array(NC);
  let aRun = 0;
  const BUSY = new Uint32Array(NC); // cells someone is standing on, for a way round them (stamped per plan)
  const HEAP_I = new Int32Array(1 << 19), HEAP_K = new Float32Array(1 << 19);
  function findWay(sx, sz, tx, tz, lvl, round = null) {
    let s = cellOf(sx, sz), t = cellOf(tx, tz);
    if (s < 0 || t < 0) return null;
    if (WALK[s] < lvl) { const f = nearestFree(sx, sz, lvl, 12); if (!f) return null; s = cellOf(f.x, f.z); }
    if (WALK[t] < lvl) return null;
    aRun++;
    if (round) for (const q of round) { // a way round people standing still: their spots cost a lot (not walls, so there's always a way)
      const R = q.r + round.r; for (let z = Math.floor(q.z - R); z <= q.z + R; z++) for (let x = Math.floor(q.x - R); x <= q.x + R; x++) {
        if (Math.hypot(x + 0.5 - q.x, z + 0.5 - q.z) > R) continue; const c = cellOf(x + 0.5, z + 0.5); if (c >= 0) BUSY[c] = aRun;
      }
    }
    const tI = t % GW, tJ = Math.floor(t / GW);
    const hOf = (c) => { const dx = Math.abs(c % GW - tI), dz = Math.abs(Math.floor(c / GW) - tJ); return Math.max(dx, dz) + 0.4142 * Math.min(dx, dz); };
    let n = 0;
    const push = (c, k) => { if (n >= HEAP_I.length) return; let i = n++; while (i > 0) { const p = (i - 1) >> 1; if (HEAP_K[p] <= k) break; HEAP_I[i] = HEAP_I[p]; HEAP_K[i] = HEAP_K[p]; i = p; } HEAP_I[i] = c; HEAP_K[i] = k; };
    const pop = () => { const top = HEAP_I[0], lc = HEAP_I[--n], lk = HEAP_K[n]; let i = 0; for (;;) { let ch = 2 * i + 1; if (ch >= n) break; if (ch + 1 < n && HEAP_K[ch + 1] < HEAP_K[ch]) ch++; if (HEAP_K[ch] >= lk) break; HEAP_I[i] = HEAP_I[ch]; HEAP_K[i] = HEAP_K[ch]; i = ch; } HEAP_I[i] = lc; HEAP_K[i] = lk; return top; };
    AG[s] = 0; ASEEN[s] = aRun; AFROM[s] = -1; push(s, hOf(s));
    let pops = 0, found = false;
    while (n > 0 && pops++ < 60000) {
      const c = pop(); if (ADONE[c] === aRun) continue; ADONE[c] = aRun;
      if (c === t) { found = true; break; }
      const ci = c % GW, cj = Math.floor(c / GW);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        const nc = j * GW + i; if (WALK[nc] < lvl || ADONE[nc] === aRun) continue;
        if (di && dj && (WALK[cj * GW + i] < lvl || WALK[j * GW + ci] < lvl)) continue;
        const g = AG[c] + (di && dj ? Math.SQRT2 : 1) * (avoidSq && inSquare(cellX(nc), cellZ(nc)) ? 12 : 1) * (BUSY[nc] === aRun ? 25 : 1);
        if (ASEEN[nc] === aRun && AG[nc] <= g) continue;
        ASEEN[nc] = aRun; AG[nc] = g; AFROM[nc] = c; push(nc, g + hOf(nc));
      }
    }
    if (!found) return null;
    const cells = []; for (let c = t; c !== -1; c = AFROM[c]) cells.push(c);
    cells.reverse();
    const pts = [];
    let ax = sx, az = sz, i = 0;
    while (i < cells.length - 1) {
      let k = i + 1;
      while (k + 1 < cells.length && clearLine(ax, az, cellX(cells[k + 1]), cellZ(cells[k + 1]), lvl)) k++;
      if (k === cells.length - 1) break;
      ax = cellX(cells[k]); az = cellZ(cells[k]); pts.push({ x: ax, z: az }); i = k;
    }
    return pts; // the turns; the goal itself comes after them
  }
  function onLand(a) {
    if (a.x > SHORE) {
      const pierW = a.x > PIER_END - 10 ? 5.6 : PIER_W;
      if (Math.abs(a.z) <= pierW && a.x <= PIER_END) return;
      if (a.x < SHORE + 3 && Math.abs(a.z) < pierW + 3) { a.z = clamp(a.z, -pierW, pierW); return; }
      a.x = SHORE;
    }
    a.x = clamp(a.x, -150, PIER_END); a.z = clamp(a.z, -140, 120);
  }
  /** Out of any prop: step along the distance field until there's room for this body. */
  function pushOut(a, r = a.r ?? 2) {
    if (!solidReady) return;
    if (a.x > SHORE - 1 && Math.abs(a.z) < 7) r = Math.min(r, 3.4); // on the pier, between the posts
    for (let k = 0; k < 3; k++) {
      const d = fieldAt(a.x, a.z); if (d >= r - 0.05) return;
      const gx = fieldAt(a.x + 0.5, a.z) - fieldAt(a.x - 0.5, a.z), gz = fieldAt(a.x, a.z + 0.5) - fieldAt(a.x, a.z - 0.5), L = Math.hypot(gx, gz);
      if (d < 0.3 || L < 1e-3) { const f = nearestFree(a.x, a.z, 1, 25); if (f) { a.x = f.x; a.z = f.z; } return; }
      a.x += gx / L * (r - d); a.z += gz / L * (r - d);
    }
  }
  const meet = (a, b) => (a.r ?? 2) + (b.r ?? 2) + 1.2; // how close two can stand to talk or hand something over
  let planBudget = 8;
  /** Walk toward (tx, tz), round props and people. Returns true while still on the way. */
  function walkTo(a, tx, tz, dt, speed, near) {
    avoidSq = !!a.role && !a.gather && !inSquare(tx, tz); // people only; animals keep their own patches
    try { return walkOn(a, tx, tz, dt, speed, near); } finally { avoidSq = false; }
  }
  function walkOn(a, tx, tz, dt, speed = a.speed, near = 0.6) {
    const lvl = a.lvl || 1;
    if (solidReady && !walkable(tx, tz, lvl)) { const f = nearestFree(tx, tz, lvl); if (f) { tx = f.x; tz = f.z; } } // a spot inside a prop means "next to it"
    const left = Math.hypot(tx - a.x, tz - a.z);
    if (left < near) { a.path = null; return false; }
    // stuck (pushed back every step) for 5 seconds: give up on that spot
    const key = Math.round(tx / 3) + "," + Math.round(tz / 3);
    if (a.wKey !== key) { a.wKey = key; a.wBest = left; a.wT = 0; a.path = null; a.pathOk = false; a.detour = false; }
    if (a.detourT > 0) a.detourT -= dt;
    if (a.detour && !(a.path && a.path.length)) a.detour = false;
    else if (left < a.wBest - 0.3) { a.wBest = left; a.wT = 0; }
    else if ((a.wT += dt) > 5) return false;
    // the way: straight if nothing's in the way, otherwise A* (a few plans a frame)
    if (solidReady && !a.pathOk) {
      if (clearLine(a.x, a.z, tx, tz, lvl)) { a.path = []; a.pathOk = true; }
      else if (planBudget > 0) { planBudget--; a.path = findWay(a.x, a.z, tx, tz, lvl); a.pathOk = true; if (!a.path) { a.wT = 99; return false; } }
    }
    let gx = tx, gz = tz;
    if (a.path && a.path.length) {
      while (a.path.length && (Math.hypot(a.path[0].x - a.x, a.path[0].z - a.z) < 1.5 || !a.detour && (a.path.length > 1 ? clearLine(a.x, a.z, a.path[1].x, a.path[1].z, lvl) : clearLine(a.x, a.z, tx, tz, lvl)))) a.path.shift();
      if (a.path.length) { gx = a.path[0].x; gz = a.path[0].z; }
    }
    let dx = gx - a.x, dz = gz - a.z, d = Math.hypot(dx, dz);
    // step round people and animals in the way (not the one we're walking to)
    if (d > 0.01) {
      let ux = dx / d, uz = dz / d, sx = 0, sz = 0;
      for (const q of BODIES) {
        if (q.ref === a || Math.hypot(q.x - tx, q.z - tz) < q.r + 1) continue;
        const rx = q.x - a.x, rz = q.z - a.z, rd = Math.hypot(rx, rz), reach = (a.r ?? 2) + q.r + 4;
        if (rd > reach || rd < 0.01) continue;
        const ahead = (rx * ux + rz * uz) / rd; if (ahead < 0.2) continue;
        const side = (ux * rz - uz * rx) > 0 ? -1 : 1, w = (1 - rd / reach) * ahead * (q.still ? 2.6 : 1.6); // round someone standing, not into them
        sx += -uz * side * w; sz += ux * side * w;
      }
      ux += sx; uz += sz; const L = Math.hypot(ux, uz) || 1; dx = ux / L * d; dz = uz / L * d;
    }
    // never step into someone: try the way, then a little to either side, then wider; if all are taken, wait a moment
    const st = Math.min(d, speed * dt), ux = dx / d, uz = dz / d, ar = a.r ?? 2;
    const into = (x, z) => {
      for (const q of BODIES) {
        if (q.ref === a || q.ref === a.lead || Math.hypot(q.x - tx, q.z - tz) < q.r + 1) continue;
        const rr = ar + q.r - 0.2, nd = Math.hypot(q.x - x, q.z - z);
        if (nd < rr && nd < Math.hypot(q.x - a.x, q.z - a.z) - 0.001) return true;
      }
      return false;
    };
    let ok = null;
    for (const t of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4]) {
      const c = Math.cos(t), s = Math.sin(t), vx = ux * c - uz * s, vz = ux * s + uz * c;
      if (!into(a.x + vx * st, a.z + vz * st) && (!solidReady || t === 0 || walkable(a.x + vx * st, a.z + vz * st, lvl))) { ok = [vx, vz]; break; }
    }
    if (!ok && (a.blockT = (a.blockT || 0) + dt) < 1.5) { a.face = Math.atan2(ux, uz); return true; } // someone's in the way: wait a moment
    if (!ok && solidReady && planBudget > 0 && !(a.detourT > 0)) { // still blocked: plan a way round whoever's standing there
      planBudget--; a.detourT = 3;
      const round = BODIES.filter((q) => q.ref !== a && (q.still || q.fixed) && Math.hypot(q.x - tx, q.z - tz) > q.r + 1 && Math.hypot(q.x - a.x, q.z - a.z) < 30); round.r = ar;
      const w = findWay(a.x, a.z, tx, tz, lvl, round); if (w && w.length) { a.path = w; a.pathOk = true; a.detour = true; a.blockT = 0; return true; }
    }
    if (ok) a.blockT = 0; else ok = [ux, uz]; // still blocked after the wait: squeeze past (the one standing doesn't budge)
    a.x += ok[0] * st; a.z += ok[1] * st; a.walked += st; a.stepAt = FRAME;
    a.face = Math.atan2(ok[0], ok[1]);
    return true;
  }
  // everyone on the ground takes up room: people and animals push apart and never stand inside each other
  let BODIES = [], FRAME = 0;
  const ghost = (a) => a.task && a.task.do === "inside" && a.task.phase; // stepping through a door
  // phase 0: the start of the frame (remember where everyone was); 1: the first push this frame (who stayed put since)
  const stillNow = (o, phase) => { if (phase === 0) { o._fx = o.x; o._fz = o.z; } else if (phase === 1) o._still = Math.hypot(o.x - (o._fx ?? o.x), o.z - (o._fz ?? o.z)) < 0.01; return !!o._still; };
  function gatherBodies(phase = 2) {
    BODIES = [];
    for (const a of actors) {
      if (a.role === "musician") { if (a.h.visible && a.show > 0.3) BODIES.push({ ref: a, x: a.x, z: a.z, r: 4.6, fixed: true }); continue; }
      if (!a.hidden && a.h.visible && !a.inBoat && !ghost(a)) BODIES.push({ ref: a, x: a.x, z: a.z, r: a.r, still: stillNow(a, phase), fixed: !!(a.pinned || a.noBump || (a.role === "fetch" && !a.gather)) }); // the pup comes to her, not her to it
    }
    for (const n of animals) if (!n.hidden && !n.fly && n.brain !== "swim" && n.brain !== "bird") BODIES.push({ ref: n, x: n.x, z: n.z, r: n.r, still: stillNow(n, phase), fixed: false });
  }
  // His ask (Dec 18): someone walking shouldn't shove a person who's standing still, and nobody should zip about when
  // a few get jumbled. So walkers never step into anyone (walkOn tries to either side, else waits), and when two do
  // touch, the one who's moving gives way to the one standing.
  function separate(round) {
    gatherBodies(round === 0 ? 1 : 2);
    for (let it = 0; it < 4; it++) for (let i = 0; i < BODIES.length; i++) for (let j = i + 1; j < BODIES.length; j++) {
      const p = BODIES[i], q = BODIES[j]; if (p.fixed && q.fixed) continue;
      const dx = q.x - p.x, dz = q.z - p.z, r = p.r + q.r; if (Math.abs(dx) > r || Math.abs(dz) > r) continue;
      let d = Math.hypot(dx, dz), nx = dx / d, nz = dz / d; if (d < 0.001) { d = 0.001; nx = Math.cos(i + j); nz = Math.sin(i + j); }
      if (d >= r) continue;
      const push = r - d, kp = p.fixed ? 0 : q.fixed ? 1 : p.still && !q.still ? 0 : q.still && !p.still ? 1 : 0.5, kq = 1 - kp;
      p.x -= nx * push * kp; p.z -= nz * push * kp; q.x += nx * push * kq; q.z += nz * push * kq;
    }
    for (const b of BODIES) if (!b.fixed) { b.ref.x = b.x; b.ref.z = b.z; }
  }
  /** How much room a model takes at body height. */
  function roomOf(key) {
    const fr = D.models[key].frames[0], v = fr.v, cx = fr.s[0] / 2 - 0.5, cy = fr.s[1] / 2 - 0.5; let r = 0;
    for (let i = 0; i < v.length; i += 4) if (v[i + 2] <= 7.5) r = Math.max(r, Math.hypot(v[i] - cx, v[i + 1] - cy) + 0.5);
    return clamp(r + 0.4, 1.2, 5); // it turns, so the room is a circle round its widest corner
  }


  // ── things to do. Each task: { do, … }; run() returns { pose, moving } until it sets task.done. ──
  const POIS = [
    () => ({ x: rnd(-26, 26), z: rnd(-28, -12) }), /* the square: its open north side */ () => ({ x: rnd(PARK.x0, PARK.x1), z: rnd(PARK.z0, PARK.z1) }), () => ({ x: rnd(BEACH.x0, BEACH.x1), z: rnd(-50, 50) }),
    () => ({ x: rnd(52, 98), z: rnd(-20, -12) }), () => ({ x: rnd(-10, 10), z: rnd(-46, -40) }), () => ({ x: rnd(-70, -60), z: rnd(-10, 14) }), () => ({ x: SHORE + rnd(4, 40), z: rnd(-2, 2) }),
  ];
  const HELLO = ["👋", "😊", "🙂", "☀️", "🎵", "😄", "👍"], THANKS = ["🙏", "❤️", "😊", "Thank you!"], CHAT = ["😄", "☀️", "🎵", "🐟", "🌸", "😂", "👍", "⛪", "🍞", "🐶", "🙏", "🤗"];
  const GIFT = { bread: "🍞", bouquet: "💐", basket: "🧺" };
  // The square has room for a few walkers at once (plus the people who work there). His ask (Dec 17): it was too
  // crowded, people kept bumping; the outskirts stay as they are. A walker whose next errand is in a full square picks
  // another one.
  const SQUARE = { x0: -40, x1: 40, z0: -32, z1: 30 }, SQUARE_ROOM = 1;
  const inSquare = (x, z) => x > SQUARE.x0 && x < SQUARE.x1 && z > SQUARE.z0 && z < SQUARE.z1;
  const aimOf = (t) => !t ? null : t.do === "go" || t.do === "buy" ? t : t.do === "give" ? t.to : t.do === "chat" ? t.with : t.do === "sit" ? t.seat : null;
  function squareFull(me) {
    let n = 0;
    for (const b of actors) {
      if (b === me || b.pinned || b.hidden || b.role === "musician" || b.inBoat) continue;
      const t = aimOf(b.task); if (inSquare(b.x, b.z) || (t && inSquare(t.x, t.z))) n++;
    }
    return n >= SQUARE_ROOM;
  }
  function roomy(a, choose) {
    for (let i = 0; i < 6; i++) { const t = choose(), p = aimOf(t); if (!p || !inSquare(p.x, p.z) || !squareFull(a)) return t; }
    const p = pick(POIS.slice(1))(); return { do: "go", x: p.x, z: p.z, then: { do: "wait", t: rnd(2, 6), pose: "stand" } };
  }
  // things worth stopping to watch (so the town isn't the same every minute): the boats, the sandcastle, the tag game, the sheep, the monks' garden
  const WATCH = [
    () => ({ x: SHORE - rnd(5, 9), z: rnd(-40, 40), face: { x: SHORE + 50, z: 0 }, say: pick(["⛵", "🌊", "😊"]) }),
    () => ({ x: 108 + rnd(-10, -7), z: 40 + rnd(-6, 6), face: { x: 108, z: 40 }, say: pick(["🏰", "😮", "👏"]) }),
    () => ({ x: PARK.x1 + rnd(3, 7), z: rnd(PARK.z0 + 4, PARK.z1 - 4), face: { x: 0, z: 48 }, say: pick(["😆", "👏"]) }),
    () => ({ x: -70 + rnd(-6, 6), z: 26 + rnd(-3, 3), face: { x: -86, z: 40 }, say: pick(["🐑", "😊"]) }),
    () => ({ x: -66 + rnd(-4, 4), z: rnd(-14, 14), face: { x: -86, z: 0 }, say: pick(["🌻", "🙏"]) }),
  ];
  function nextResidentTask(a, calm) {
    const r = Math.random(), home = houses[a.home];
    if (a.item) return { do: "inside", house: a.home, t: rnd(12, 26) };
    if (calm || r < 0.12) { const seat = seats.find((s, k) => !s.who && !seats[k ^ 1].who); /* one to a bench: his people are wide */ if (seat) return { do: "sit", seat, t: rnd(10, 22) }; }
    if (r < 0.3) return { do: "inside", house: a.home, t: rnd(10, 30) };
    if (r < 0.48) { const st = Math.random() < 0.35 ? { x: BAKERY.x + Math.sin(bakeryRy) * 5, z: BAKERY.z + Math.cos(bakeryRy) * 5, item: "bread", seller: baker, sell: "🍞" } : (() => { const s = pick(STALLS); return { x: s.front.x, z: s.front.z, item: s.item, seller: s.seller, sell: s.sell }; })(); return { do: "buy", ...st }; }
    if (r < 0.62) { const to = pick(actors.filter((b) => b !== a && isFree(b) && dist(a, b) < 120)); if (to) return { do: "give", to, item: pick(["bread", "bouquet", "basket"]), t0: null }; }
    if (r < 0.78) { const w = actors.filter((b) => b !== a && isFree(b) && dist(a, b) < 50).sort((p, q) => dist(a, p) - dist(a, q))[0]; if (w) return { do: "chat", with: w }; }
    if (r < 0.9) { const w = pick(WATCH)(); return { do: "go", x: w.x, z: w.z, then: { do: "wait", t: rnd(6, 14), face: w.face, say: w.say, pose: a.kid && Math.random() < 0.4 ? "wave" : "stand" } }; }
    const p = pick(POIS)();
    return { do: "go", x: p.x, z: p.z, then: { do: "wait", t: rnd(2, 6), pose: Math.random() < 0.2 && a.kid ? "wave" : "stand" } };
    void home;
  }
  function run(a, task, dt, now, M) {
    const sp = a.speed * (M.calm ? 0.6 : 1);
    switch (task.do) {
      case "go": {
        const moving = walkTo(a, task.x, task.z, dt, sp);
        if (!moving) task.done = true;
        return { pose: "stand", moving };
      }
      case "wait": {
        if (task.say && !task.said) { task.said = true; say(a.h, typeof task.say === "string" ? task.say : pick(CHAT)); }
        task.left ??= task.t; task.left -= dt; if (task.left <= 0) task.done = true;
        if (task.face) a.face = angTo(a.x, a.z, task.face.x, task.face.z);
        return { pose: task.pose || "stand" };
      }
      case "inside": {
        const H = houses[task.house], door = H.door;
        if (!task.phase) { if (walkTo(a, door.x, door.z, dt, sp)) return { moving: true }; task.phase = 1; task.k = 0; }
        if (task.phase === 1) { // step in through the door
          task.k += dt * 1.8; a.face = H.ry + Math.PI; const k = clamp(task.k);
          a.x = lerp(door.x, H.x + Math.sin(H.ry) * 8, k); a.z = lerp(door.z, H.z + Math.cos(H.ry) * 8, k); a.scale = 1 - k * 0.9;
          if (k >= 1) { task.phase = 2; task.left = task.t; a.hidden = true; H.inside++; if (a.item) hold(a, null); say(H.h, pick(["💡", "🏠", "🍲", "😴", "🎵"]), 1.4, 26); }
          return { moving: true };
        }
        if (task.phase === 2) { task.left -= dt; if (task.left <= 0 || a.callOut) { task.phase = 3; task.k = 0; a.hidden = false; H.inside--; } return {}; }
        task.k += dt * 1.8; a.face = H.ry; const k = clamp(task.k);
        a.x = lerp(H.x + Math.sin(H.ry) * 8, door.x, k); a.z = lerp(H.z + Math.cos(H.ry) * 8, door.z, k); a.scale = 0.1 + k * 0.9;
        if (k >= 1) { a.scale = 1; task.done = true; }
        return { moving: true };
      }
      case "sit": {
        const s = task.seat;
        if (s.who && s.who !== a) { task.done = true; return {}; }
        s.who = a;
        if (!task.seated) { if (walkTo(a, s.x + Math.sin(s.ry) * 2.4, s.z + Math.cos(s.ry) * 2.4, dt, sp)) return { moving: true }; task.seated = true; task.left = task.t; }
        a.x = s.x; a.z = s.z; a.face = s.ry; a.pinned = true; a.noBump = true;
        task.left -= dt; if (task.left <= 0 && !M.calm) { task.done = true; s.who = null; a.pinned = false; a.noBump = false; a.x += Math.sin(s.ry) * 2.6; a.z += Math.cos(s.ry) * 2.6; }
        if (Math.random() < dt * 0.05) say(a.h, pick(CHAT));
        return { pose: posed(a.key) ? "sit" : "stand", y: posed(a.key) ? 1.2 : 0 };
      }
      case "buy": {
        const seller = task.seller;
        if (!task.there) { if (walkTo(a, task.x, task.z, dt, sp)) return { moving: true }; task.there = true; task.left = 2.4; say(a.h, pick(HELLO)); }
        a.face = angTo(a.x, a.z, seller.x, seller.z); seller.face = angTo(seller.x, seller.z, a.x, a.z); seller.serving = now;
        task.left -= dt;
        if (task.left < 1.4 && !task.got) { task.got = true; say(seller.h, task.sell); hold(a, task.item); }
        if (task.left <= 0) { say(a.h, pick(THANKS)); task.done = true; }
        return { pose: task.got ? "hold" : "stand" };
      }
      case "give": {
        const to = task.to;
        task.age = (task.age || 0) + dt;
        if (!to || to.hidden || task.age > 40) { task.done = true; return {}; }
        if (!task.item0) { task.item0 = true; hold(a, task.item); }
        if (!task.met) {
          if (dist(a, to) > meet(a, to)) { if (!walkTo(a, to.x, to.z, dt, sp, meet(a, to) - 0.5) && dist(a, to) > meet(a, to) + 3) { task.done = true; if (to.task?.do === "recv") { to.task.done = true; to.busy = false; } return {}; } /* no way there: give up */ if (dist(a, to) < 24 && !task.waved) { task.waved = true; say(a.h, pick(HELLO)); to.busy = true; to.task = { do: "recv", from: a }; } return { moving: true, pose: "hold" }; }
          task.met = true; task.left = 2.6; say(a.h, GIFT[task.item]);
        }
        a.face = angTo(a.x, a.z, to.x, to.z);
        task.left -= dt;
        if (task.left < 1.5 && a.item) { hold(a, null); hold(to, task.item); say(to.h, pick(THANKS)); }
        if (task.left <= 0) { task.done = true; to.busy = false; if (to.task?.do === "recv") to.task.done = true; }
        return { pose: a.item ? "hold" : "wave" };
      }
      case "recv": {
        const g = task.from; if (!g || g.task?.do !== "give") { task.done = true; a.busy = false; return {}; }
        a.face = angTo(a.x, a.z, g.x, g.z);
        return { pose: a.item ? "hold" : "stand" };
      }
      case "chat": {
        const w = task.with; task.age = (task.age || 0) + dt;
        if (!w || w.hidden || task.age > 30) { task.done = true; return {}; }
        if (!task.met) {
          if (!task.asked) { task.asked = true; w.busy = true; w.task = { do: "chatwith", with: a }; }
          if (dist(a, w) > meet(a, w)) { walkTo(a, w.x, w.z, dt, sp, meet(a, w) - 0.5); return { moving: true }; }
          task.met = true; task.left = rnd(5, 8); task.turn = 0;
        }
        a.face = angTo(a.x, a.z, w.x, w.z); w.face = angTo(w.x, w.z, a.x, a.z);
        task.left -= dt; task.tick = (task.tick || 0) - dt;
        if (task.tick <= 0) { task.tick = 1.6; const hello = SEASONS[season].hello; say((task.turn++ % 2 ? w : a).h, task.turn < 2 ? pick(hello) : pick(CHAT), 1.5); }
        if (task.left <= 0) { task.done = true; w.busy = false; if (w.task?.do === "chatwith") w.task.done = true; }
        return { pose: task.turn % 4 === 1 ? "wave" : "stand" };
      }
      case "chatwith": {
        const w = task.with; if (!w || w.task?.do !== "chat") { task.done = true; a.busy = false; return {}; }
        a.face = angTo(a.x, a.z, w.x, w.z);
        return { pose: "stand" };
      }
      default: task.done = true; return {};
    }
  }

  // ── who lives here and what they do ──
  let homeN = 0;
  // The houses round the square stand empty (his ask, Dec 17: about 6 people in the square); everyone lives on the outskirts.
  const HOMES = houses.filter((h, i) => i >= 8);
  const resident = (key, o = {}) => { const h = HOMES[homeN++ % HOMES.length]; return person(key, "resident", { x: h.door.x, z: h.door.z, home: h.i, ...o }); };
  ["man", "grandpa", "oldMan", "womanVeil", "girl", "child", "grandmaVeil", "woman", "oldWoman", "beard", "womanHat", "child"].forEach((k) => resident(k));
  // workers
  const baker = person("hosp", "baker", { x: BAKERY.x - Math.sin(bakeryRy) * 4, z: BAKERY.z - Math.cos(bakeryRy) * 4, pinned: true });
  hold(baker, "bread");
  STALLS.forEach((st, i) => { st.seller = person(["man", "womanHat", "beardP"][i], "seller", { x: st.back.x, z: st.back.z, pinned: true, stall: st }); });
  const gardener = person("gardenerG", "gardener", { x: FLOWERS.x - 3.4, z: FLOWERS.z + 2.4, pinned: true });
  const ringer = person("ringerV", "ringer", { x: BELL.x - 4, z: BELL.z + 6, pinned: true });
  const grandma = person("grandmaP", "feeder", { x: -4, z: -16, pinned: true }); // the north side, near the benches (the south has the band and the flowers)
  const priest = person("priest", "priest", { x: CHURCH_DOOR.x, z: CHURCH_DOOR.z });
  const server = person("serverP", "follower", { x: CHURCH_DOOR.x + 3, z: CHURCH_DOOR.z + 3, lead: priest, gap: 6.5 });
  const rpriest = person("rpriestP", "rpriest", { x: 40, z: 6 });
  const mail = person("pizza", "mail", { x: 60, z: 4, knockSay: ["🍕", "📦"] }); hold(mail, "basket");
  person("repair", "mail", { x: -60, z: 8, knockSay: ["🔧", "🛠️"], round: 4 });
  person("mayor", "stroll", { x: 60, z: 30 });
  person("clown", "stroll", { x: 0, z: 46, park: true });
  person("keeper", "stroll", { x: -12, z: -36 });
  person("usherOld", "greeter", { x: CHURCH_DOOR.x - 6, z: CHURCH_DOOR.z + 1, pinned: true });
  const monks = [person("monkP", "monk", { x: -86, z: -6 }), person("monkBrown", "monk", { x: -78, z: 8 }), person("monkOrth", "monk", { x: -92, z: 4 })];
  const nun = person("nunP", "nun", { x: 70, z: -14, stop: 2 }); // starts on her round, east of the square
  const line = [person("child", "follower", { lead: nun, gap: 7.5, x: 77, z: -14 }), person("girl", "follower", { x: 84, z: -14, gap: 6.5 }), person("child", "follower", { x: 91, z: -14, gap: 6.5 })];
  line[1].lead = line[0]; line[2].lead = line[1];
  const tag = [person("child", "tag", { x: -10, z: 44 }), person("girl", "tag", { x: 8, z: 50 }), person("child", "tag", { x: 0, z: 56 })];
  let itKid = tag[0];
  const fetcher = person("girl", "fetch", { x: 14, z: 40 });
  const builders = [person("child", "builder", { x: 104, z: 40, pinned: true }), person("girl", "builder", { x: 111, z: 37, pinned: true })];
  const picnic = [person("woman", "picnic", { x: PICNIC.x, z: PICNIC.z - 2.6, pinned: true, noBump: true }), person("beard", "picnic", { x: PICNIC.x, z: PICNIC.z + 2.6, pinned: true, noBump: true })];
  const shepherd = person("shepherdV", "shepherd", { x: -86, z: 34 });
  const fishers = [person("oldMan", "fisher", { x: PIER_END - 2, z: -4.2, pinned: true, noBump: true }), person("child", "fisher", { x: PIER_END - 2, z: 4.2, pinned: true, noBump: true })];
  // they keep hours (see shift): staggered so the pier and the sandcastle are seldom both empty
  fishers.forEach((a, i) => { a.spot = { x: a.x, z: a.z, on: true, t: 25 + i * 40 + rnd(0, 30), noBump: !!a.noBump }; });
  const rowers = [person("beardP", "rower", { noBump: true }), person("womanVeil", "rower", { noBump: true })];
  // the musicians: one shows by the fountain for each solo
  const STAGE = { x: 0, z: 12.5 };
  const musicians = {
    leadSolo: person("stCecilia", "musician", { name: "St. Cecilia", x: STAGE.x, z: STAGE.z, noBump: true, pinned: true }),
    bass: person("beard", "musician", { name: "the bassist", x: STAGE.x, z: STAGE.z, noBump: true, pinned: true }),
    drums: person("man", "musician", { name: "the drummer", x: STAGE.x, z: STAGE.z, noBump: true, pinned: true }),
  };
  musicians.perc = musicians.drums;
  place("harp", { x: 3.6, z: 1.2, s: 0.6, ry: -0.4, parent: musicians.leadSolo.mesh });
  place("upright-bass", { x: 3.2, z: 1.0, s: 0.6, ry: -0.3, parent: musicians.bass.mesh });
  const drum = place("drum", { x: 0, z: 3.4, s: 0.7, parent: musicians.drums.mesh });
  Object.values(musicians).forEach((m) => { m.h.visible = false; m.show = 0; });

  // boats, oars, fishing rods, the ball, a jumping fish
  const wood = lam("#8a5a36");
  const boats = rowers.map((r, i) => {
    const g = new THREE.Group(); scene.add(g); g.userData.noBlock = true;
    const hull = place("rowboat", { s: 1.15, parent: g });
    const oars = [-1, 1].map((sx) => { const piv = new THREE.Group(); piv.position.set(sx * 3.9, 2.9, 0.5); const o = new THREE.Mesh(box, wood); o.scale.set(0.35, 0.35, 9); o.position.set(sx * 3.4, -1.2, 0); o.rotation.z = sx * 0.35; piv.add(o); g.add(piv); return piv; });
    g.add(r.h); r.h.position.set(0, 0.9, -0.6); r.inBoat = true;
    return { g, hull, oars, rower: r, cx: 168, cz: i ? 44 : -40, rx: 30 - i * 6, rz: 20 + i * 4, a: i * 2.5, dir: i ? -1 : 1, v: 0 };
  });
  const rods = fishers.map((f) => {
    const rod = new THREE.Mesh(box, lam("#3b2a1a")); rod.scale.set(0.3, 0.3, 11); scene.add(rod); rod.userData.noBlock = true;
    const lineM = new THREE.Mesh(box, basic("#f4f4f0")); scene.add(lineM); lineM.userData.noBlock = true;
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), lam("#e0302a")); scene.add(bob); bob.userData.noBlock = true;
    return { f, rod, line: lineM, bob, next: rnd(6, 14), bite: 0, catchT: -9 };
  });
  const fishMesh = new THREE.Group(); scene.add(fishMesh); fishMesh.visible = false;
  [[1.2, 0.7, 2.4, 0, 0, 0, "#f08a28"], [0.2, 1.0, 0.9, 0, 0, -1.5, "#f0a848"], [0.3, 0.3, 0.3, 0.45, 0.15, 0.8, "#111111"]].forEach(([w, h, d, x, y, z, c]) => { const m = new THREE.Mesh(box, lam(c)); m.scale.set(w, h, d); m.position.set(x, y, z); fishMesh.add(m); });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), lam("#e8442e")); scene.add(ball); ball.position.set(14, 0.8, 42); ball.userData.noBlock = true;

  // animals
  const animals = [];
  const animal = (id, brain, o = {}) => { const r = rigAnimal(id, o); const a = { ...r, brain, x: o.x ?? 0, z: o.z ?? 0, y: 0, walked: 0, face: rnd(0, 6), ry: 0, step: rnd(0, 6), speed: o.speed ?? 6, poke: -9, todo: null, region: o.region, ...o }; a.holder.position.set(a.x, 0, a.z); { const sz = new THREE.Box3().setFromObject(a.holder).getSize(new THREE.Vector3()); a.r = clamp(Math.max(sz.x, sz.z) * 0.7, 0.6, 4.6); a.lvl = a.r > 3.6 ? 2 : 1; /* heads go down to graze */ } a.holder.userData.animal = a; a.holder.traverse((m) => { if (m.isMesh) m.userData.animal = a; }); animals.push(a); return a; };
  const pup = animal("dog-a", "fetch", { x: 10, z: 46, speed: 15 });
  animal("dog-b", "wander", { x: 30, z: 20, region: { x0: -40, x1: 60, z0: -30, z1: 60 }, speed: 10 });
  animal("dog-c", "follow", { x: 62, z: 8, lead: mail, gap: 6.5, speed: 12 });
  animal("cat-a", "cat", { x: -40, z: 14, region: { x0: -60, x1: -10, z0: -20, z1: 30 }, speed: 7 });
  animal("cat-b", "cat", { x: 50, z: -10, region: { x0: 30, x1: 100, z0: -40, z1: 20 }, speed: 7 });
  animal("rabbit-a", "hop", { x: -10, z: 58, region: PARK, speed: 8, s: 0.6 });
  animal("rabbit-c", "hop", { x: -80, z: -20, region: { x0: -104, x1: -66, z0: -22, z1: 12 }, speed: 8, s: 0.6 });
  animal("squirrel-a", "scurry", { x: 24, z: 60, s: 0.55, speed: 18 });
  animal("squirrel-b", "scurry", { x: -30, z: 40, s: 0.55, speed: 18 });
  for (const [id, x, z] of [["chicken-a", -74, 30], ["chicken-c", -70, 36], ["chicken-a", -78, 40]]) animal(id, "peck", { x, z, region: { x0: -86, x1: -64, z0: 24, z1: 44 }, speed: 5, s: 0.5 });
  for (const [id, x, z] of [["sheep-a", -96, 30], ["sheep-b", -100, 40], ["goat-a", -90, 42], ["cow-a", -106, 28], ["pig-a", -84, 26], ["horse-c", -104, 40]]) animal(id, "graze", { x, z, region: PASTURE, speed: 3.5, s: id === "cow-a" || id === "horse-c" ? 0.6 : 0.7 });
  for (const [id, x, z] of [["duck-a", 140, 12], ["duck-c", 146, 20], ["duck-a", 150, 8]]) animal(id, "swim", { x, z, region: { x0: SHORE + 8, x1: SHORE + 40, z0: 8, z1: 40 }, speed: 3, s: 0.5 });
  animal("goose-a", "waddle", { x: 112, z: -20, region: { x0: BEACH.x0, x1: BEACH.x1, z0: -50, z1: -5 }, speed: 4, s: 0.55 });
  const gosling = animal("goose-d", "follow", { x: 114, z: -24, speed: 5, s: 0.55, gap: 3.5 });
  gosling.lead = animals[animals.length - 2];
  // birds: songbirds land around grandma and on roofs; gulls circle the sea and sit on the pier
  const birds = [];
  for (let i = 0; i < 4; i++) birds.push(animal(i % 2 ? "bird-c" : "bird-b", "bird", { s: 0.55, x: rnd(-30, 30), z: rnd(-30, 30), fly: true, alt: 30, song: true }));
  for (let i = 0; i < 4; i++) birds.push(animal("bird-b", "bird", { s: 0.75, recolor: GULL, x: 150 + i * 6, z: rnd(-40, 40), fly: true, alt: 34, gull: true }));
  const ANIMAL_SAYS = { dog: ["🐶 Woof!", "🐾", "🦴"], cat: ["🐱 Meow", "😺", "💤"], rabbit: ["🐰", "🥕"], chicken: ["🐔 Cluck!", "🥚"], duck: ["🦆 Quack!"], goose: ["Honk!"], sheep: ["🐑 Baa!"], goat: ["🐐 Meh!"], cow: ["🐮 Moo!"], pig: ["🐷 Oink!"], horse: ["🐴 Neigh!"], bird: ["🐦 Tweet!", "🎵"], squirrel: ["🐿️", "🌰"] };

  // ── the music clock ──
  let ctx = null, cur = null, paused = false, started = false;
  const SEC_LABEL = { melody: "🎵 Main Theme", breakdown: "🌙 Breakdown", leadSolo: "🎻 Band Solo", bass: "🎸 Bass Solo", drums: "🥁 Drum Solo", perc: "🪇 Percussion", idle: "🎵 Town is waiting for music", paused: "⏸ Paused" };
  function clockNow(wall) {
    if (cur && ctx && !paused && ctx.currentTime >= cur.t0) {
      const t = ctx.currentTime - cur.t0, take = Math.floor(t / cur.len);
      return { beat: t / cur.spb, sec: cur.secs[take] || cur.secs[cur.secs.length - 1] || "melody", bpb: cur.bpb, live: true };
    }
    return { beat: wall * (72 / 60), sec: paused ? "paused" : "idle", bpb: 4, live: false };
  }

  // ── one person's frame ──
  function frameOf(a, name, moving, now) {
    if (posed(a.key)) return [a.key, moving ? (Math.floor(a.walked / 1.7) & 1 ? 3 : 2) : POSE[name] ?? 0];
    if (moving && a.walkKey) { const n = D.models[a.walkKey].frames.length; return [a.walkKey, Math.floor(a.walked / (n > 2 ? 0.9 : 1.7)) % n]; }
    const n = D.models[a.key].frames.length; return [a.key, Math.floor(now * 1.3 + a.seed) % n];
  }
  // His ask (Dec 17): everyone ended up south of the fountain, because every free person in town came for every solo.
  // Now a few come (up to 3, mostly the nearest), a different few each solo, and the rest carry on.
  let listenSec = null, listeners = new Set();
  function pickListeners() {
    const d = (b) => Math.hypot(b.x - STAGE.x, b.z - STAGE.z);
    const near = actors.filter((b) => (b.role === "resident" || b.role === "tag" || b.role === "fetch") && !b.hidden && !b.busy && !(b.task && b.task.do === "inside" && b.task.phase) && d(b) < 55);
    return near.map((b) => [b, d(b) + rnd(0, 25)]).sort((p, q) => p[1] - q[1]).slice(0, 3).map((p) => p[0]);
  }
  function gatherSpot(a) { // a ring round the musician, kids in front
    const all = actors.filter((b) => b.gather), crowd = [...all.filter((b) => b.kid), ...all.filter((b) => !b.kid)];
    let i = crowd.indexOf(a), R = 12;
    for (;;) { const n = Math.floor(2.6 * R / 7) + 1; if (i < n) { const ang = n > 1 ? -1.3 + 2.6 * i / (n - 1) : 0; return { x: STAGE.x + Math.sin(ang) * R, z: STAGE.z + Math.cos(ang) * R }; } i -= n; R += 7; }
  }
  function stepPerson(a, dt, now, M) {
    let pose = "stand", moving = false, y = 0, tilt = 0, lean = 0;
    const r = a.role;
    if (r === "me") return meStep(a, dt, now);
    if (a.waitFor) { // you tapped them: they stop and wait for you (a while)
      if (a.waitFor.goal?.who !== a || now > a.waitUntil || !walk) a.waitFor = null;
      else { a.face = angTo(a.x, a.z, me.x, me.z); return { pose: "stand" }; }
    }
    // in a solo, the free people near the square come round the musician (and go back to what they were doing after)
    const canGather = (r === "resident" || r === "tag" || r === "fetch") && !a.hidden && !a.busy && !(a.task && (a.task.do === "inside" && a.task.phase)) && Math.hypot(a.x, a.z) < 75;
    if (M.solo && listeners.has(a) && (canGather || a.gather)) {
      if (!a.gather) { a.gather = true; if (a.task?.do === "sit") { a.task.seat.who = null; a.pinned = a.noBump = false; a.task = null; } }
      const g = gatherSpot(a); moving = walkTo(a, g.x, g.z, dt, a.speed * 1.2);
      if (!moving) { a.face = angTo(a.x, a.z, STAGE.x, STAGE.z); pose = a.kid && (M.bi >> 2) % 2 ? "wave" : "stand"; y = M.live ? 0.5 * Math.abs(Math.sin(Math.PI * M.b)) : 0; }
      return { pose, moving, y };
    }
    a.gather = false;
    if (r === "resident" || r === "mailbox") {
      if (!a.task || a.task.done) { a.busy = false; a.task = a.todo.shift() || roomy(a, () => nextResidentTask(a, M.calm)); }
      const o = run(a, a.task, dt, now, M); if (a.task.done && a.task.then) a.todo.unshift(a.task.then);
      return { pose: o.pose || "stand", moving: !!o.moving, y: o.y || 0 };
    }
    if (r === "baker" || r === "seller") {
      const st = a.stall;
      if (!(now - (a.serving || -9) < 3)) a.face = r === "baker" ? bakeryRy : 0;
      pose = now - (a.serving || -9) < 2 ? "reach" : (M.bi % 8 < 1 && M.live ? "wave" : "stand");
      if (Math.random() < dt * 0.04) say(a.h, st ? st.sell : "🍞");
      return { pose };
    }
    if (r === "gardener") { a.face = angTo(a.x, a.z, FLOWERS.x, FLOWERS.z); return { pose: M.solo ? "wave" : "kneel", tilt: M.calm ? 0 : Math.sin(M.b * Math.PI) * 0.06 }; }
    if (r === "ringer") { a.face = angTo(a.x, a.z, BELL.x, BELL.z); return { pose: !M.calm && M.live && (M.bi % 2 === 0) && M.frac < 0.5 ? "reach" : "stand" }; }
    if (r === "feeder") { // grandma tosses crumbs on the beat; songbirds come down round her
      a.face = 0.4; lean = M.live && M.frac < 0.3 && M.bi % 2 === 0 ? 0.12 : 0;
      if (Math.random() < dt * 0.06) say(a.h, pick(["🍞", "🐦", "😊"]));
      return { pose: "stand", lean };
    }
    if (r === "priest") { // church → square → bless someone → back → inside the church a while
      if (!a.task || a.task.done) {
        const st = a.state = ((a.state ?? -1) + 1) % 4;
        if (st === 0) a.task = { do: "go", x: pick([-1, 1]) * rnd(8, 16), z: rnd(-44, -38) }; // the church steps, not the square (his ask: fewer people there)
        else if (st === 1) { const w = actors.filter((b) => b.role === "resident" && !b.hidden && !b.busy && !inSquare(b.x, b.z) && dist(a, b) < 60)[0]; a.task = w ? { do: "bless", w } : { do: "wait", t: 3, pose: "wave" }; }
        else if (st === 2) a.task = { do: "go", x: CHURCH_DOOR.x, z: CHURCH_DOOR.z };
        else a.task = { do: "wait", t: rnd(26, 40), pose: "stand", hide: true };
      }
      if (a.task.do === "bless") {
        const w = a.task.w; a.task.age = (a.task.age || 0) + dt;
        if (dist(a, w) > meet(a, w) + 0.3 && a.task.age < 20) { walkTo(a, w.x, w.z, dt, a.speed, meet(a, w)); return { moving: true }; }
        if (!a.task.said) { a.task.said = true; a.task.left = 2.4; say(a.h, "✝️"); w.busy = true; setTimeout(() => say(w.h, "🙏"), 700); }
        a.face = angTo(a.x, a.z, w.x, w.z); w.face = angTo(w.x, w.z, a.x, a.z);
        a.task.left -= dt; if (a.task.left <= 0) { a.task.done = true; w.busy = false; }
        return { pose: "wave" };
      }
      a.hidden = !!a.task.hide && a.task.do === "wait";
      const o = run(a, a.task, dt, now, M);
      return { pose: o.pose || "stand", moving: !!o.moving };
    }
    if (r === "greeter") { a.face = 0; const near = actors.some((b) => !b.hidden && b !== a && dist(a, b) < 9); if (near && Math.random() < dt * 0.3) say(a.h, pick(["👋", "Welcome!", "🙂"])); return { pose: "stand" }; }
    if (r === "rpriest" || r === "stroll" || r === "mail" || r === "nun" || r === "monk" || r === "shepherd") {
      if (!a.task || a.task.done) a.task = a.todo.shift() || (r === "stroll" || r === "rpriest" || r === "nun" ? roomy(a, () => plan(a)) : plan(a));
      if (a.task.do === "knock") return knock(a, a.task, dt);
      if (a.task.do === "tend") { a.task.left ??= a.task.t; a.task.left -= dt; if (a.task.left <= 0) a.task.done = true; a.face = angTo(a.x, a.z, a.task.x, a.task.z); return { pose: "kneel", lean: posed(a.key) ? 0 : 0.2 + Math.sin(M.b * Math.PI) * 0.08 }; }
      const o = run(a, a.task, dt, now, M); if (a.task.done && a.task.then) a.todo.unshift(a.task.then);
      return { pose: o.pose || "stand", moving: !!o.moving, y: o.y || 0 };
    }
    if (r === "follower") {
      const L = a.lead; if (!L) return {};
      if (L.hidden) { a.hidden = true; a.x = L.x; a.z = L.z; return {}; }
      a.hidden = false;
      const back = { x: L.x - Math.sin(L.ry) * Math.max(a.gap, meet(a, L)), z: L.z - Math.cos(L.ry) * Math.max(a.gap, meet(a, L)) };
      if (dist(a, back) > 0.9) moving = walkTo(a, back.x, back.z, dt, Math.max(a.speed, L.speed) * (dist(a, back) > 6 ? 1.15 : 1));
      if (!moving) a.face = L.ry;
      return { pose: L === nun && !moving && Math.random() < dt * 0.2 ? "wave" : "stand", moving, y: a.kid && moving && M.down && M.frac < 0.4 ? 1.2 * Math.sin(Math.PI * M.frac / 0.4) : 0 };
    }
    if (r === "tag") { // the kid who's "it" chases the nearest; a catch swaps who's it
      const others = tag.filter((k) => k !== a);
      if (a === itKid) {
        const t = others.sort((p, q) => dist(a, p) - dist(a, q))[0];
        moving = walkTo(a, t.x, t.z, dt, 14.5, meet(a, t) - 0.6);
        if (dist(a, t) < meet(a, t) && now - (a.tagged || -9) > 2) { itKid = t; t.tagged = now; say(a.h, "😆 Tag!"); say(t.h, pick(["😲", "😂"])); }
      } else {
        const it = itKid, dx = a.x - it.x, dz = a.z - it.z, d = Math.hypot(dx, dz) || 1;
        const tx = clamp(a.x + dx / d * 10 + Math.sin(now + a.seed) * 6, PARK.x0, PARK.x1), tz = clamp(a.z + dz / d * 10 + Math.cos(now * 0.7 + a.seed) * 6, PARK.z0, PARK.z1);
        moving = d < 22 ? walkTo(a, tx, tz, dt, 13) : walkTo(a, (PARK.x0 + PARK.x1) / 2 + Math.sin(now * 0.4 + a.seed) * 14, (PARK.z0 + PARK.z1) / 2 + Math.cos(now * 0.3 + a.seed) * 8, dt, 6);
      }
      return { pose: "stand", moving, y: M.live && M.down && M.frac < 0.35 ? 1.2 * Math.sin(Math.PI * M.frac / 0.35) : 0 };
    }
    if (r === "fetch") return fetchStep(a, dt, now, M);
    if (a.spot) { const o = shift(a, dt, now, M); if (o) return o; }
    if (r === "picnic") { // they stay all day: chat, share the basket, look at the sea
      const o = a === picnic[0] ? picnic[1] : picnic[0]; a.face = angTo(a.x, a.z, o.x, o.z);
      if (Math.random() < dt * 0.04) say(a.h, pick(["🥪", "🍎", "😊", "🌊", "🧃", "☀️"]));
      return { pose: posed(a.key) ? "sit" : "kneel", y: 0.15, tilt: Math.sin(M.b * Math.PI + a.seed) * 0.03 };
    }
    if (r === "builder") { a.face = angTo(a.x, a.z, castle.position.x, castle.position.z); if (Math.random() < dt * 0.05) say(a.h, pick(["🏰", "😄", "🐚"])); return { pose: M.solo ? "wave" : "kneel", tilt: Math.sin(M.b * Math.PI + a.seed) * 0.05 }; }
    if (a.spot) { const o = shift(a, dt, now, M); if (o) return o; }
    if (r === "fisher") {
      a.face = Math.PI / 2;
      if (Math.random() < dt * 0.03) { say(a.h, pick(["🐟", "🎣", "🐠", "😮"])); a.caught = now; }
      return { pose: now - (a.caught || -9) < 1.2 ? "reach" : "sit", y: PIER_Y - FLOOR + 0.3 };
    }
    if (r === "rower") return { pose: "sit" };
    if (r === "musician") {
      a.face = 0; pose = a === musicians.drums ? (M.bi & 1 ? "reach" : "stand") : "stand";
      if (a === musicians.drums) drum.scale.setScalar(0.7 * (1 + 0.06 * M.pulse));
      return { pose, y: M.live ? 0.35 * M.pulse : 0, tilt: Math.sin(M.b * Math.PI) * 0.07 };
    }
    return {};
  }
  // plans for the walking jobs
  function plan(a) {
    const r = a.role;
    if (r === "rpriest") { // walks the town and says hello; blesses the boats from the pier
      if (Math.random() < 0.3) return { do: "go", x: SHORE + rnd(20, 50), z: 0, then: { do: "wait", t: 5, pose: "wave", face: { x: 200, z: 0 } } };
      const w = actors.filter((b) => isFree(b) && dist(a, b) < 80)[0];
      if (w && Math.random() < 0.6) return { do: "chat", with: w };
      const p = pick(POIS.slice(1))(); return { do: "go", x: p.x, z: p.z }; // the square has enough walkers
    }
    if (r === "stroll") { // the mayor, the clown and the groundskeeper walk about and say hello
      const w = actors.filter((b) => isFree(b) && dist(a, b) < 60)[0];
      if (w && Math.random() < 0.45) return { do: "chat", with: w };
      if (a.park) return { do: "go", x: rnd(PARK.x0, PARK.x1), z: rnd(PARK.z0, PARK.z1), then: { do: "wait", t: rnd(2, 5), pose: "wave" } };
      const p = pick(POIS.slice(1))(); return { do: "go", x: p.x, z: p.z, then: { do: "wait", t: rnd(2, 6), pose: "stand" } };
    }
    if (r === "mail") { const open = houses.filter((h) => !h.shut && h.i >= 8); /* only where people live */ a.round = ((a.round ?? -1) + 1) % open.length; return { do: "knock", house: open[(a.round * 7) % open.length] }; }
    if (r === "nun") { // a walk round town with the kids, stopping to teach
      const STOPS = [[52, 20], [96, -10], [70, -14], [92, 40], [60, 44]]; // a loop on the east side: never across the square or through the park
      a.stop = ((a.stop ?? -1) + 1) % STOPS.length; const [x, z] = STOPS[a.stop];
      return { do: "go", x, z, then: { do: "wait", t: 5, pose: "stand", say: true } };
    }
    if (r === "monk") {
      if (Math.random() < 0.15) { const st = STALLS[2]; return { do: "go", x: st.front.x - 3, z: st.front.z, then: { do: "wait", t: 3, face: st.seller } }; }
      if (a.bed) a.bed.by = null; const b = pick(BEDS.filter((q) => !q.by)) || pick(BEDS); b.by = a; a.bed = b; // one monk to a bed
      return { do: "go", x: b.x, z: b.z + 1.6 + a.r + 1.6, then: { do: "tend", t: rnd(5, 9), x: b.x, z: b.z } };
    }
    if (r === "shepherd") {
      const flock = animals.filter((n) => n.brain === "graze"), n = pick(flock);
      return { do: "go", x: n.x + 7, z: n.z + 4, then: { do: "wait", t: rnd(3, 6), pose: "kneel", face: n } };
    }
    return { do: "wait", t: 2 };
  }
  function knock(a, task, dt) {
    const H = task.house;
    if (!task.there) { if (walkTo(a, H.door.x + Math.cos(H.ry) * 3, H.door.z - Math.sin(H.ry) * 3, dt)) return { moving: true, pose: "hold" }; task.there = true; task.left = 3; say(a.h, pick(a.knockSay || ["📦", "✉️"])); }
    a.face = angTo(a.x, a.z, H.x, H.z); task.left -= dt;
    // someone home comes to the door and takes it
    const who = actors.find((b) => b.role === "resident" && b.home === H.i && b.hidden && b.task?.do === "inside" && b.task.phase === 2);
    if (who && !task.called) { task.called = true; who.callOut = true; who.task.then = null; setTimeout(() => { who.callOut = false; }, 100); task.left = 4; task.recv = who; }
    if (task.recv && !task.recv.hidden && dist(task.recv, a) < meet(task.recv, a) + 4 && !task.given) { task.given = true; task.recv.todo.unshift({ do: "wait", t: 1.6, pose: "hold", face: a }, { do: "inside", house: H.i, t: rnd(10, 20) }); task.recv.task.done = true; hold(task.recv, "basket"); say(task.recv.h, pick(THANKS)); }
    if (task.left <= 0) task.done = true;
    return { pose: "hold" };
  }
  /** A hobby has hours: at it a while, then home for a rest, then back to the same spot. */
  function shift(a, dt, now, M) {
    const s = a.spot;
    if (s.on) { s.t -= dt; if (s.t > 0) return null; s.on = false; a.pinned = false; a.noBump = false; const open = houses.filter((h) => !h.shut && h.i >= 8); const h = open.sort((p, q) => dist(a, p.door) - dist(a, q.door))[0]; a.task = { do: "inside", house: h.i, t: rnd(35, 80) }; say(a.h, pick(["👋", "🏠", "😴"])); }
    if (!a.task || a.task.done) {
      if (a.task?.do === "inside") { a.task = { do: "go", x: s.x, z: s.z }; return { pose: "stand" }; }
      a.x = s.x; a.z = s.z; a.pinned = true; a.noBump = !!s.noBump; s.on = true; s.t = rnd(70, 160); a.task = null; return null;
    }
    const o = run(a, a.task, dt, now, M); return { pose: o.pose || "stand", moving: !!o.moving, y: o.y || 0 };
  }
  function fetchStep(a, dt, now, M) { // throw the ball, the pup brings it back
    const f = a.fetch ??= { st: 0, t: 0 };
    f.t += dt;
    if (f.st === 0) { a.face = angTo(a.x, a.z, pup.x, pup.z); if (f.t > 2) { f.st = 1; f.t = 0; f.from = { x: a.x, z: a.z }; f.to = { x: clamp(a.x + rnd(-20, 20), PARK.x0 + 2, PARK.x1 - 2), z: clamp(a.z + rnd(-14, 18), PARK.z0 + 2, PARK.z1 - 2) }; a.face = angTo(a.x, a.z, f.to.x, f.to.z); say(a.h, pick(["Fetch!", "⚾", "😄"])); } return { pose: "stand" }; }
    if (f.st === 1) { const k = clamp(f.t / 1.1); ball.position.set(lerp(f.from.x, f.to.x, k), 0.8 + Math.sin(Math.PI * k) * 9, lerp(f.from.z, f.to.z, k)); if (k >= 1) { f.st = 2; f.t = 0; } return { pose: f.t < 0.3 ? "reach" : "stand" }; }
    if (f.st === 2) { a.face = angTo(a.x, a.z, pup.x, pup.z); return { pose: "stand" }; } // waiting for the pup
    return {};
  }

  // ── one animal's frame ──
  function stepAnimal(n, dt, now, M) {
    let moving = false, hop = 0, peck = 0, sp = n.speed;
    const go = (x, z, s = sp, near) => walkTo(n, x, z, dt, s, near);
    const inR = (R) => ({ x: rnd(R.x0, R.x1), z: rnd(R.z0, R.z1) });
    const b = n.brain;
    if (b === "wander" || b === "cat" || b === "hop" || b === "graze" || b === "peck" || b === "waddle" || b === "swim") {
      n.t = (n.t ?? 0) - dt;
      if (!n.goal && n.t <= 0) { n.goal = inR(n.region); n.t = 0; if (b === "cat" && Math.random() < 0.3) n.dash = true; }
      if (n.goal) { moving = go(n.goal.x, n.goal.z, sp * (n.dash ? 2.4 : 1) * (M.calm ? 0.6 : 1)); if (!moving) { n.goal = null; n.dash = false; n.t = b === "graze" ? rnd(3, 8) : b === "peck" ? rnd(1, 3) : rnd(1.5, 5); } }
      if (!moving && (b === "graze" || b === "peck")) peck = b === "peck" ? (Math.sin(now * 9 + n.step) > 0.3 ? 0.45 : 0) : 0.28 + Math.sin(now * 1.3 + n.step) * 0.05;
      if (b === "hop" && moving) hop = 1.6 * Math.abs(Math.sin(n.step * 1.2));
    } else if (b === "follow") {
      const L = n.lead; if (L) { const back = { x: L.x - Math.sin(L.ry ?? L.face) * Math.max(n.gap, meet(n, L)), z: L.z - Math.cos(L.ry ?? L.face) * Math.max(n.gap, meet(n, L)) }; if (Math.hypot(back.x - n.x, back.z - n.z) > 1) moving = go(back.x, back.z, sp * (Math.hypot(back.x - n.x, back.z - n.z) > 6 ? 1.5 : 1)); if (!moving && L.x !== undefined) n.face = angTo(n.x, n.z, L.x, L.z); n.hidden = !!L.hidden; }
    } else if (b === "fetch") {
      const f = fetcher.fetch;
      if (f && f.st === 2) { moving = go(ball.position.x, ball.position.z, sp); if (!moving) { f.st = 3; say(n.holder, "🐶"); } }
      else if (f && f.st === 3) { ball.position.set(n.x + Math.sin(n.face) * 2.2, 2.2, n.z + Math.cos(n.face) * 2.2); moving = go(fetcher.x, fetcher.z, sp * 0.8, meet(n, fetcher)); if (!moving) { f.st = 0; f.t = 0; ball.position.y = 0.8; if (Math.random() < 0.5) say(fetcher.h, pick(["🐶❤️", "Good dog!", "😄"])); } }
      else { const p = { x: fetcher.x + Math.sin(now * 0.8) * 4, z: fetcher.z + 4 + Math.cos(now * 0.8) * 2 }; moving = go(p.x, p.z, 5); if (!moving) n.face = angTo(n.x, n.z, fetcher.x, fetcher.z); }
    } else if (b === "scurry") { // dash from tree to tree, freeze, look about
      n.t = (n.t ?? 0) - dt;
      if (!n.goal && n.t <= 0) { const [tx, tz] = pick(TREES.slice(0, 10)); n.goal = { x: tx + rnd(-4, 4), z: tz + 3.5 + rnd(0, 3) }; }
      if (n.goal) { moving = go(n.goal.x, n.goal.z, sp); if (!moving) { n.goal = null; n.t = rnd(1, 4); } }
      if (!moving) n.face += Math.sin(now * 3 + n.step) * dt * 2;
    } else if (b === "bird") return stepBird(n, dt, now, M);
    // legs, wings, tail, body
    if (moving) n.step += dt * (b === "hop" ? 6 : sp * 0.9);
    const amp = moving ? (b === "hop" ? 0.2 : 0.65) : 0;
    n.legs.forEach((l) => (l.g.rotation.x = Math.sin(n.step + l.phase) * amp));
    n.wings.forEach((w) => (w.g.rotation.z = -w.side * (n.dash || (b === "waddle" && moving) ? Math.abs(Math.sin(now * 14)) * 0.5 : (n.kind === "chicken" && M.live && M.down && M.frac < 0.3 ? 0.4 : 0))));
    if (n.tail) n.tail.rotation.y = Math.sin(now * (n.kind === "dog" ? 14 : 3)) * (n.kind === "dog" ? 0.6 : 0.3);
    if (n.parts.head) n.parts.head.rotation.x = moving ? Math.sin(n.step * 2) * 0.2 : peck;
    if (b === "swim") { n.legs.forEach((l) => (l.g.visible = false)); n.y = waveAt(n.x, n.z, now) - 0.6; n.body.rotation.z = Math.sin(now * 1.6 + n.step) * 0.06; }
    else n.y = hop + (moving && b !== "hop" ? Math.abs(Math.sin(n.step)) * 0.12 : 0);
    if (M.live && M.down && M.frac < 0.3 && (n.kind === "dog" || n.kind === "rabbit")) n.y += 0.8 * Math.sin(Math.PI * M.frac / 0.3);
    n.body.rotation.x = peck && !n.parts.head ? peck : 0;
    return true;
  }
  function stepBird(n, dt, now, M) {
    // fly → land on a perch (a roof, the fountain, the ground by grandma, a pier post) → peck and hop → take off
    n.t = (n.t ?? rnd(4, 12)) - dt;
    if (n.fly) {
      if (!n.dest && n.t <= 0) {
        const perches = n.gull ? [[PIER_END, 5.2 + PIER_Y + 1.4, 5.6], [PIER_END, PIER_Y + 6.6, -5.6], [SHORE - 6, 0, rnd(-40, 40)], [SHORE - 10, 0, rnd(-40, 40)]]
          : [[grandma.x + rnd(-5, 5), 0, grandma.z + rnd(3, 7)], [grandma.x + rnd(-5, 5), 0, grandma.z + rnd(3, 7)], ...houses.slice(0, 8).map((h) => [h.x, 23.6, h.z]), [rnd(-6, 6), 3.4, 7.8]];
        const [x, y, z] = pick(perches); n.dest = { x, y, z };
      }
      let tx, ty, tz;
      if (n.dest) { tx = n.dest.x; ty = n.dest.y; tz = n.dest.z; }
      else { const cx = n.gull ? 170 : 0, cz = n.gull ? 0 : -6, R = n.gull ? 60 : 45, a = now * (n.gull ? 0.22 : 0.35) + n.step * 3; tx = cx + Math.sin(a) * R; tz = cz + Math.cos(a * 0.8) * R * 0.7; ty = n.alt + Math.sin(now * 0.7 + n.step) * 5; }
      const dx = tx - n.x, dy = ty - n.y, dz = tz - n.z, d = Math.hypot(dx, dy, dz) || 1, sp = (n.gull ? 20 : 17) * (n.dest && d < 12 ? 0.5 : 1);
      n.x += dx / d * Math.min(d, sp * dt); n.y += dy / d * Math.min(d, sp * dt); n.z += dz / d * Math.min(d, sp * dt);
      n.face = Math.atan2(dx, dz);
      const glide = n.gull && Math.sin(now * 0.9 + n.step) > 0.4;
      n.wings.forEach((w) => (w.g.rotation.z = -w.side * (glide ? -0.25 : Math.sin(now * (n.gull ? 9 : 22) + n.step) * 1.0 - 0.2)));
      n.legs.forEach((l) => (l.g.rotation.x = 1.1));
      n.body.rotation.x = clamp(-dy / d, -0.5, 0.5);
      if (n.dest && d < 0.6) { n.fly = false; n.dest = null; n.t = rnd(5, 14); n.y = ty; n.perchY = ty; }
    } else {
      // on the ground (or a roof): peck, hop on the beat, fold wings; fly off when time's up or someone comes close
      n.body.rotation.x = Math.sin(now * 8 + n.step) > 0.5 ? 0.5 : 0;
      n.wings.forEach((w) => (w.g.rotation.z = 0)); n.legs.forEach((l) => (l.g.rotation.x = 0));
      n.y = n.perchY + (M.live && (M.bi + Math.round(n.step)) % 2 === 0 ? 0.5 * Math.sin(Math.PI * M.frac) : 0);
      if (M.live && M.frac < dt * 2 && Math.random() < 0.3) n.face += rnd(-1, 1);
      const near = actors.some((p) => !p.hidden && p.role !== "feeder" && Math.hypot(p.x - n.x, p.z - n.z) < 4 && n.perchY < 1);
      if (n.t <= 0 || near) { n.fly = true; n.t = rnd(6, 16); if (Math.random() < 0.3) say(n.holder, pick(ANIMAL_SAYS.bird), 1.4, 3); }
    }
    return true;
  }

  // ── each frame ──
  let last = performance.now() / 1000, look = false, secShown = "", camSpot = 0, spotSince = 0, lastSec = "";
  // camera spots for the gentle tour: the square, the beach and pier, the market, the monastery garden, the park, the farm, the whole town
  const SPOTS = [
    { t: [0, 4, 2], d: 105, yaw: 0, pitch: 0.38 }, { t: [140, 2, 0], d: 120, yaw: 0.95, pitch: 0.32 }, { t: [76, 3, -22], d: 95, yaw: 0.35, pitch: 0.36 },
    { t: [-84, 2, -8], d: 100, yaw: -0.7, pitch: 0.4 }, { t: [0, 2, 48], d: 90, yaw: 0.15, pitch: 0.42 }, { t: [-86, 2, 36], d: 95, yaw: -0.9, pitch: 0.38 }, { t: [10, 0, -10], d: 260, yaw: 0.25, pitch: 0.62 },
  ];
  const camNow = { t: new THREE.Vector3(0, 4, 2), d: 105, yaw: 0, pitch: 0.38 };
  const orbit = { t: new THREE.Vector3(0, 4, 2), d: 120, yaw: 0, pitch: 0.45, goal: null, spin: 0 };
  function animate() {
    const now = performance.now() / 1000, dt = Math.min(0.05, now - last); last = now;
    const C = clockNow(now), b = C.beat, bi = Math.floor(b), frac = b - bi;
    const sec = C.sec, solo = ["leadSolo", "bass", "drums", "perc"].includes(sec), calm = sec === "breakdown" || sec === "paused";
    const pulse = C.live ? Math.exp(-frac * 5) : 0;
    const M = { b, bi, frac, live: C.live, down: C.live && bi % C.bpb === 0, solo, calm, pulse };
    if (sec !== listenSec) { listenSec = sec; listeners = new Set(solo ? pickListeners() : []); }
    if (secShown !== sec) { secShown = sec; const el = $("sec"); el.textContent = SEC_LABEL[sec] + (solo ? " · " + musicians[sec].name : ""); el.className = "sec-pill" + (solo ? " solo" : calm ? " calm" : ""); }

    // musicians pop in for their solo
    for (const [k, m] of Object.entries(musicians)) {
      if (k === "perc") continue;
      const on = sec === k || (k === "drums" && sec === "perc");
      m.show = clamp(m.show + (on ? dt : -dt) * 3);
      m.h.visible = m.show > 0.01;
      m.h.scale.setScalar(ease(m.show));
    }

    // people and animals decide where to go; then they push apart (and out of props) before anyone is drawn
    planBudget = 8; FRAME++; // A* plans this frame
    gatherBodies(0);
    const outs = new Map();
    for (const a of actors) {
      const o = stepPerson(a, dt, now, M); outs.set(a, o);
      if (a.role !== "musician" && !a.hidden && !a.pinned && !a.inBoat && !ghost(a)) { pushOut(a); onLand(a); }
    }
    for (const n of animals) {
      stepAnimal(n, dt, now, M);
      if (!n.fly && n.brain !== "swim" && n.brain !== "bird") { pushOut(n); onLand(n); }
    }
    for (let round = 0; round < 2; round++) {
      separate(round);
      for (const a of actors) if (!a.pinned && !a.noBump && !a.inBoat && !a.hidden && a.role !== "musician" && !ghost(a)) { pushOut(a); onLand(a); }
      for (const n of animals) if (!n.fly && n.brain !== "swim" && n.brain !== "bird") { pushOut(n); onLand(n); }
    }

    // people
    for (const a of actors) {
      const o = outs.get(a);
      if (a.role === "musician") { a.h.position.y = FLOOR + (o.y || 0); a.h.rotation.set(0, 0, o.tilt || 0); applyFrame(a, o, now); continue; }
      a.h.visible = !a.hidden;
      if (a.hidden) continue;
      applyFrame(a, o, now);
      if (a.inBoat) continue;
      // a tap: wave and hop for a moment
      const poked = now - a.poke < 1.4;
      let hop = o.y || 0;
      if (a.kid && o.moving && M.down && M.frac < 0.42 && a.role === "resident") hop = Math.max(hop, 1.5 * Math.sin(Math.PI * M.frac / 0.42));
      if (poked) hop = Math.max(hop, 1.4 * Math.sin(Math.PI * clamp((now - a.poke) / 0.5)));
      const base = a.x > SHORE - 2 && Math.abs(a.z) < 6 ? PIER_Y : FLOOR;
      let dr = a.face - a.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); a.ry += dr * Math.min(1, dt * 8);
      a.h.position.set(a.x, (a.role === "fisher" && a.pinned ? FLOOR : base) + hop, a.z);
      a.h.rotation.set(o.lean || 0, a.ry, o.tilt || 0, "YXZ");
      a.h.scale.setScalar(a.scale ?? 1);
    }

    // animals
    for (const n of animals) {
      const poked = now - n.poke < 0.8;
      let dr = n.face - n.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); n.ry += dr * Math.min(1, dt * 7);
      n.holder.visible = !n.hidden;
      n.holder.position.set(n.x, n.y + (poked ? 1.6 * Math.sin(Math.PI * clamp((now - n.poke) / 0.5)) : 0) + (n.x > SHORE - 2 && Math.abs(n.z) < 6 && !n.fly && n.brain !== "swim" ? PIER_Y : 0), n.z);
      n.holder.rotation.y = n.ry;
    }

    // boats row on the beat: a pull on each beat, gliding between
    for (const bt of boats) {
      const stroke = C.live && !calm ? Math.sin(Math.PI * (b % 1)) : Math.sin(now * 1.6) * 0.6;
      bt.v = lerp(bt.v, (C.live && !calm ? 0.09 : 0.05) * (0.6 + 0.4 * Math.max(0, stroke)), Math.min(1, dt * 2));
      bt.a += bt.dir * bt.v * dt;
      const x = bt.cx + Math.sin(bt.a) * bt.rx, z = bt.cz + Math.cos(bt.a) * bt.rz, x2 = bt.cx + Math.sin(bt.a + bt.dir * 0.05) * bt.rx, z2 = bt.cz + Math.cos(bt.a + bt.dir * 0.05) * bt.rz;
      bt.g.position.set(x, waveAt(x, z, now) - 0.4, z); bt.g.rotation.set(Math.sin(now * 1.3 + bt.cz) * 0.04, angTo(x, z, x2, z2), Math.sin(now * 1.1 + bt.cx) * 0.05);
      bt.oars.forEach((o, i) => { o.rotation.y = (i ? -1 : 1) * (0.2 + stroke * 0.55); o.rotation.z = (i ? -1 : 1) * (0.1 - Math.max(0, stroke) * 0.18); });
      const r = bt.rower; applyFrame(r, { pose: "sit" }, now); r.h.rotation.set(-0.12 * stroke, Math.PI, 0);
      if (Math.random() < dt * 0.03) say(r.h, pick(["🚣", "🌊", "😄", "🎵"]));
    }
    // fishing: the bobber bobs on the beat; now and then a bite, a pull, and a fish flies up onto the pier
    rods.forEach((rd, i) => {
      const f = rd.f, side = i ? 1 : -1, tip = tmp.set(f.x + 9.5, PIER_Y + 7.5, f.z + side * 1.5);
      const water = { x: f.x + 15 + Math.sin(now * 0.3 + i) * 1.5, z: f.z + side * 5 };
      rd.next -= dt;
      if (rd.next <= 0 && !rd.bite) { rd.bite = 1; rd.biteT = now; }
      const biting = rd.bite && now - rd.biteT < 2.4, pulled = rd.catchT > now - 1.3;
      if (rd.bite && now - rd.biteT >= 2.4) { rd.bite = 0; rd.next = rnd(12, 24); rd.catchT = now; say(f.h, pick(["🐟!", "🎣 Got one!", "😄🐟"])); fishMesh.visible = true; fishMesh.userData = { from: { ...water }, to: { x: f.x + 1, z: f.z + side * -1.5 }, t0: now }; }
      const bobY = waveAt(water.x, water.z, now) + 0.2 - (biting ? Math.abs(Math.sin(now * 12)) * 0.8 : 0) - (C.live && M.down && frac < 0.25 ? 0.25 : 0);
      rd.bob.position.set(water.x, bobY, water.z);
      const lift = pulled ? 0.7 : biting ? 0.15 : 0;
      tip.y += lift * 4;
      const handle = tmp2.set(f.x + 1.6, PIER_Y + 3.2, f.z);
      rd.rod.position.copy(handle).lerp(tip, 0.5); rd.rod.lookAt(tip); rd.rod.scale.set(0.3, 0.3, handle.distanceTo(tip));
      rd.line.position.copy(tip).lerp(rd.bob.position, 0.5); rd.line.lookAt(rd.bob.position); rd.line.scale.set(0.08, 0.08, tip.distanceTo(rd.bob.position));
    });
    if (fishMesh.visible) { const u = fishMesh.userData, k = clamp((now - u.t0) / 1.2); fishMesh.position.set(lerp(u.from.x, u.to.x, k), PIER_Y + Math.sin(Math.PI * k) * 10 + (1 - k) * -1, lerp(u.from.z, u.to.z, k)); fishMesh.rotation.set(now * 9, -Math.PI / 2, 0); if (k >= 1) fishMesh.visible = false; }
    // the sandcastle grows while the kids build, and is washed flat now and then
    castle.userData.grow = Math.min(1, castle.userData.grow + dt * 0.006); if (castle.userData.grow >= 1 && Math.random() < dt * 0.01) { castle.userData.grow = 0.2; say(builders[0].h, "🌊😲"); }
    castle.scale.set(0.9, 0.9 * castle.userData.grow, 0.9);
    // the sea
    const sp = seaGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.array[i * 3 + 1] = waveAt(seaBase[i * 3], seaBase[i * 3 + 2], now);
    sp.needsUpdate = true;
    for (const s of seasonActors) s.h.position.y = FLOOR + (C.live ? 0.25 * Math.abs(Math.sin(Math.PI * b + s.bob)) : 0);
    bellPivot.rotation.x = calm || !C.live ? bellPivot.rotation.x * 0.95 : Math.sin(Math.PI * b) * 0.32;
    fountain.userData.mesh.scale.y = 1 + 0.02 * pulse;
    lampGlow.forEach((g) => g.scale.setScalar(1 + 0.12 * pulse));

    // clouds drift all round; stars twinkle
    cloudParts.forEach(([a0, cy, r, dx, dy, w, h], i) => {
      const a = a0 + now * 0.004, x = Math.sin(a) * r, z = Math.cos(a) * r;
      dummy.position.set(x + Math.cos(a) * dx, cy + dy, z - Math.sin(a) * dx); dummy.rotation.set(0, a, 0); dummy.scale.set(w, h, h * 1.2); dummy.updateMatrix(); clouds.setMatrixAt(i, dummy.matrix);
    });
    clouds.instanceMatrix.needsUpdate = true;
    if (stars.visible) {
      for (let i = 0; i < NSTAR; i++) { const [x, y, z, k] = starPos[i]; dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0.785); dummy.scale.setScalar(1.6 + 1.3 * (0.5 + 0.5 * Math.sin(now * (1 + (k % 5) * 0.4) + k)) + 1.2 * pulse * (k % 3 === 0)); dummy.updateMatrix(); stars.setMatrixAt(i, dummy.matrix); }
      stars.instanceMatrix.needsUpdate = true;
    }
    if (haloRings.visible) haloRings.children.forEach((r, i) => { r.scale.setScalar(1 + 0.03 * pulse * (i + 1)); r.rotation.z = now * 0.05 * (i % 2 ? -1 : 1); });
    // falling things
    if (fall.visible) {
      const kind = SEASONS[season].fall, fs = kind === "snow" ? 4 : kind === "petals" ? 2.2 : 3;
      for (let i = 0; i < NFALL; i++) {
        const [x, y0, z, k] = fallSeed[i], y = 80 - ((y0 + now * fs * (0.7 + (k % 5) * 0.1)) % 80);
        dummy.position.set(camNow.t.x + x + Math.sin(now * 0.8 + k) * (kind === "snow" ? 1.2 : 3), y, camNow.t.z + z);
        dummy.rotation.set(kind === "snow" ? 0 : now * 1.3 + k, kind === "snow" ? 0 : now + k, 0);
        dummy.scale.set(kind === "snow" ? 0.45 : 0.9, kind === "snow" ? 0.45 : 0.12, kind === "snow" ? 0.45 : 0.6);
        dummy.updateMatrix(); fall.setMatrixAt(i, dummy.matrix);
      }
      fall.instanceMatrix.needsUpdate = true;
    }
    // lanterns rise in a breakdown (and always a few in Advent)
    lanternLevel += ((calm ? 1 : SEASONS[season].lanterns) - lanternLevel) * Math.min(1, dt * 0.8);
    const shownLan = Math.round(NLAN * lanternLevel);
    lanterns.visible = shownLan > 0;
    for (let i = 0; i < NLAN; i++) {
      const [x, ph, z] = lanSeed[i], k = (ph + now * 0.035) % 1;
      dummy.position.set(x + Math.sin(now * 0.5 + i) * 2, 6 + k * 110, z); dummy.rotation.set(0, now * 0.3 + i, 0);
      dummy.scale.setScalar(i < shownLan ? 1 + Math.sin(now * 3 + i) * 0.08 : 0.0001); dummy.updateMatrix(); lanterns.setMatrixAt(i, dummy.matrix);
    }
    lanterns.instanceMatrix.needsUpdate = true;

    // camera. Normal: a slow tour of the town, to the square for a solo and up high for a breakdown.
    // Look around: wherever the drag, pinch and taps put it.
    const w = canvas.clientWidth, h = canvas.clientHeight, aspect = w / Math.max(1, h), far = aspect < 1 ? 1.45 : 1;
    if (look) {
      padStep(dt);
      if (walk) orbit.t.lerp(tmp.set(me.x, 4, me.z), Math.min(1, dt * 2.2)); // follow, gently
      else if (orbit.goal) orbit.t.lerp(orbit.goal, Math.min(1, dt * 2.5));
      const sp = orbit.spin * Math.min(1, dt * 6); orbit.yaw += sp; orbit.spin -= sp;
      camNow.t.copy(orbit.t); camNow.d = orbit.d; camNow.yaw = orbit.yaw; camNow.pitch = orbit.pitch;
    } else {
      if (sec !== lastSec) { lastSec = sec; if (!solo && !calm && C.live) { camSpot = (camSpot + 1 + Math.floor(Math.random() * (SPOTS.length - 2))) % (SPOTS.length - 1); spotSince = now; } }
      if (now - spotSince > 26 && !solo) { camSpot = (camSpot + 1) % (SPOTS.length - 1); spotSince = now; }
      const S = solo ? { t: [STAGE.x, 4, STAGE.z], d: 70, yaw: 0, pitch: 0.3 } : calm ? SPOTS[SPOTS.length - 1] : SPOTS[camSpot];
      const k = Math.min(1, dt * 0.45);
      camNow.t.lerp(tmp.set(...S.t), k); camNow.d = lerp(camNow.d, S.d * far, k);
      let dy = S.yaw + Math.sin(now * 0.07) * 0.25 - camNow.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); camNow.yaw += dy * k; camNow.pitch = lerp(camNow.pitch, S.pitch, k);
    }
    cam.position.set(camNow.t.x + Math.sin(camNow.yaw) * Math.cos(camNow.pitch) * camNow.d, camNow.t.y + Math.sin(camNow.pitch) * camNow.d, camNow.t.z + Math.cos(camNow.yaw) * Math.cos(camNow.pitch) * camNow.d);
    cam.lookAt(camNow.t);
    R.render(scene, cam);
    paintBubbles(now, w, h);
    requestAnimationFrame(animate);
  }
  function applyFrame(a, o, now) {
    const [k, f] = frameOf(a, o.pose || "stand", !!o.moving && !(now - a.poke < 1.4), now);
    const want = now - a.poke < 1.4 && posed(a.key) ? [a.key, POSE.wave] : [k, f];
    const L = lookOf(a), gk = want[0] + "|" + want[1] + "|" + L.key + VESTMENT[season];
    if (a.geoKey !== gk) { a.geoKey = gk; a.mesh.geometry = geoOf(want[0], want[1], L.map, L.key + VESTMENT[season]); }
  }
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);

  // ── touch: tap a person or animal to say hi; drag to look around (turn), pinch or scroll to zoom, tap the ground to go there ──
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  // One finger (or the mouse) turns round the town (his pick, Dec 17: "finger to orbit was most natural"); two fingers
  // pinch to zoom, twist to turn and slide to move. Mouse: right-drag (or Shift-drag) moves, the wheel zooms. While you
  // turn, a faint arrow pad shows (hold an arrow to move); it fades 2 s after the last touch.
  const ptrs = new Map(); let dragged = false, two = null, turnDrag = false;
  const twoOf = () => { const [p, q] = [...ptrs.values()]; return { d: Math.hypot(p.x - q.x, p.y - q.y), a: Math.atan2(q.y - p.y, q.x - p.x), mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 }; };
  function pan(dx, dy) {
    const k = orbit.d * 0.0021, fx = -Math.sin(orbit.yaw), fz = -Math.cos(orbit.yaw), rx = Math.cos(orbit.yaw), rz = -Math.sin(orbit.yaw);
    orbit.goal = null;
    orbit.t.x = clamp(orbit.t.x - rx * dx * k + fx * dy * k / Math.max(0.35, Math.sin(orbit.pitch) + 0.3), -160, 240);
    orbit.t.z = clamp(orbit.t.z - rz * dx * k + fz * dy * k / Math.max(0.35, Math.sin(orbit.pitch) + 0.3), -160, 150);
  }
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    dragged = ptrs.size > 1; turnDrag = e.button === 2 || e.shiftKey;
    if (ptrs.size === 2) { if (!look) setLook(true); two = { ...twoOf(), d0: orbit.d }; }
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size >= 2 && two) {
      const t = twoOf();
      orbit.d = clamp(two.d0 * two.d / Math.max(20, t.d), 25, 420);
      let da = t.a - two.a; da = Math.atan2(Math.sin(da), Math.cos(da)); orbit.yaw -= da; two.a = t.a;
      const mx = (t.mx - two.mx) || 0; pan(mx, t.my - two.my); two.mx = t.mx; two.my = t.my;
      padPoke(); return;
    }
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > 8) { if (!dragged && !look) setLook(true); dragged = true; }
    if (!dragged) return;
    if (turnDrag) pan(dx, dy);
    else { orbit.yaw -= dx * 0.006; orbit.pitch = clamp(orbit.pitch + dy * 0.004, 0.08, 1.35); }
    padPoke();
  });
  const up = (e) => { if (ptrs.has(e.pointerId) && !dragged && ptrs.size === 1) tapAt(e); ptrs.delete(e.pointerId); if (ptrs.size < 2) two = null; if (ptrs.size === 1) { const [q] = ptrs.values(); q.x0 = q.x; q.y0 = q.y; } };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) two = null; });
  canvas.addEventListener("wheel", (e) => { if (!look) setLook(true); padPoke(); orbit.d = clamp(orbit.d * (1 + Math.sign(e.deltaY) * 0.1), 25, 420); e.preventDefault?.(); }, { passive: false });
  // the arrow pad
  const dpad = $("dpad"), held = { x: 0, z: 0, el: null }; let padTimer = 0;
  function padPoke() {
    if (!look) return;
    dpad.classList.add("show"); clearTimeout(padTimer);
    padTimer = setTimeout(() => { if (!held.el) dpad.classList.remove("show"); }, 2000);
  }
  function padHide() { clearTimeout(padTimer); dpad.classList.remove("show"); padLet(); }
  function padLet() { if (held.el) held.el.classList.remove("held"); held.el = null; held.x = held.z = 0; }
  for (const b of dpad.querySelectorAll ? dpad.querySelectorAll("button") : []) {
    b.addEventListener("pointerdown", (e) => { e.preventDefault?.(); const [x, z] = b.dataset.d.split(",").map(Number); padLet(); held.x = x; held.z = z; held.el = b; b.classList.add("held"); b.setPointerCapture?.(e.pointerId); padPoke(); });
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(t, () => { padLet(); padPoke(); });
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  /** Moves while an arrow is held, faster when zoomed out. */
  function padStep(dt) { if (held.el && !walk) pan(-held.x * 110 * dt, held.z * 110 * dt); }
  let hintTimer = 0;
  function setLook(on) {
    look = on; document.body.classList.toggle("look", on);
    $("back").hidden = !on; $("look").hidden = on; $("sheet").hidden = true; if (!on) padHide();
    if (on) {
      orbit.t.copy(camNow.t); orbit.d = camNow.d; orbit.yaw = camNow.yaw; orbit.pitch = camNow.pitch; orbit.goal = null;
      showHint("Drag to turn · pinch to zoom · tap someone to say hi");
    } else { $("hint").hidden = true; spotSince = performance.now() / 1000; }
    $("mode").hidden = !on;
    if (!on && walk) { walk = false; document.body.classList.remove("walk"); }
  }
  function showHint(text) {
    const hint = $("hint"); hint.textContent = text; hint.hidden = false; hint.classList.remove("fade");
    clearTimeout(hintTimer); hintTimer = setTimeout(() => hint.classList.add("fade"), 4000);
  }

  // ── walk mode (his pick, Dec 18: "Try the walk mode"). Look around turns round the town; Walk puts your own
  // character in it: tap the ground to walk there (round people and props), tap someone to go and say hi, tap
  // yourself for another look (body and colors, kept on this device). The camera follows. ──
  const ME_KEYS = ["child", "girl", "woman", "man", "womanHat", "beard", "womanVeil", "beardP", "mayor", "keeper", "clown", "pizza", "repair", "grandpa", "oldWoman"].filter((k) => D.models[k]);
  let walk = false, meN = 0;
  const meSaved = (() => { try { return JSON.parse(localStorage.getItem("musictown:me") || "null"); } catch { return null; } })();
  const me = person(ME_KEYS.includes(meSaved?.key) ? meSaved.key : "child", "me", { x: 0, z: 24, hidden: true });
  if (meSaved?.map) me.look = { map: meSaved.map, key: "me" + meN++ };
  function dressMe(key, look) {
    me.key = key; me.look = look; me.walkKey = WALK_OF[key] || null; me.geoKey = null;
    me.kid = key === "child" || key === "girl"; me.r = roomOf(key); me.lvl = me.r > 3.6 ? 2 : 1;
    try { localStorage.setItem("musictown:me", JSON.stringify({ key, map: look.map })); } catch {}
  }
  function nextMe() { // the next body, with new colors
    const key = ME_KEYS[(ME_KEYS.indexOf(me.key) + 1) % ME_KEYS.length], look = randLook(OLD.test(key));
    dressMe(key, { map: look.map, key: "me" + meN++ }); me.poke = performance.now() / 1000; say(me.h, "✨", 1.2, 11, true);
  }
  function meStep(a, dt, now) {
    a.hidden = !walk; if (!walk) return {};
    a.speed = a.kid ? 13 : 11;
    let moving = false;
    if (held.el) { // the arrows walk you, the way the camera looks
      const fx = -Math.sin(orbit.yaw), fz = -Math.cos(orbit.yaw), rx = Math.cos(orbit.yaw), rz = -Math.sin(orbit.yaw);
      a.goal = { x: a.x + (rx * held.x + fx * held.z) * 6, z: a.z + (rz * held.x + fz * held.z) * 6 };
    }
    const g = a.goal;
    if (g) {
      const who = g.who, tx = who ? who.x : g.x, tz = who ? who.z : g.z;
      moving = walkOn(a, tx, tz, dt, a.speed, who ? meet(a, who) - 0.3 : 0.8);
      if (who && (who.hidden || (who.h && !who.h.visible))) { a.goal = null; moving = false; }
      else if (!moving) { a.goal = null; if (who && Math.hypot(a.x - tx, a.z - tz) < meet(a, who) + 2) hello(who, now); }
    }
    return { pose: "stand", moving, y: a.kid && moving && Math.floor(a.walked / 1.7) % 2 ? 0.4 : 0 };
  }
  function hello(who, now) { // you say hi, they turn, wave and answer
    me.face = angTo(me.x, me.z, who.x, who.z); say(me.h, pick(["👋", "Hi!", "😊"]), 1.6, 11, true);
    setTimeout(() => {
      if (who.holder) { who.poke = performance.now() / 1000; say(who.holder, pick(ANIMAL_SAYS[who.kind] || ["🐾"]), 1.8, 7, true); return; }
      who.poke = performance.now() / 1000; who.face = angTo(who.x, who.z, me.x, me.z);
      say(who.h, pick(["👋", "😊", "Hello!", "Hi!", "🙂", "🎵"]), 1.8, 11, true);
    }, 650);
  }
  function setWalk(on) {
    walk = on; if (!look) setLook(true); document.body.classList.toggle("walk", on);
    const m = $("mode"); m.textContent = on ? "🔄" : "🚶"; m.setAttribute("aria-label", on ? "Look around instead" : "Walk around the town");
    if (on) {
      const f = solidReady && nearestFree(orbit.t.x, orbit.t.z, me.lvl, 40);
      me.x = f ? f.x : 0; me.z = f ? f.z : 24; me.goal = null; me.path = null;
      orbit.goal = null; orbit.d = Math.min(orbit.d, 75); orbit.pitch = clamp(orbit.pitch, 0.45, 0.75);
      showHint("Tap to walk · tap someone to say hi · tap yourself to change");
    } else showHint("Drag to turn · pinch to zoom · tap someone to say hi");
  }
  $("walk").onclick = () => setWalk(true);
  $("mode").onclick = () => setWalk(!walk);

  function tapAt(e) {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    const people = actors.filter((a) => a.h.visible && !a.hidden).map((a) => a.mesh), beasts = animals.filter((n) => n.holder.visible).map((n) => n.holder);
    const hit = ray.intersectObjects([...people, ...beasts], true)[0];
    const now = performance.now() / 1000;
    if (hit) {
      let o = hit.object; while (o && !o.userData.actor && !o.userData.animal) o = o.parent;
      const a = o?.userData.actor, n = o?.userData.animal;
      if (a === me) return nextMe();
      const who = a || n; if (!who) return;
      if (walk) {
        me.goal = { who };
        if (a && !a.inBoat && a.role !== "musician" && !a.pinned) { a.waitFor = me; a.waitUntil = now + 15; } // they stop for you
        if (a) { a.poke = now; a.face = angTo(a.x, a.z, me.x, me.z); }
        return;
      }
      who.poke = now;
      if (a) say(a.h, pick(["👋", "😊", "Hi!", "🎵"]), 1.6, 11, true); else say(n.holder, pick(ANIMAL_SAYS[n.kind] || ["🐾"]), 1.6, 7, true);
      return;
    }
    if (!look || !ray.ray.intersectPlane(ground, tmp)) return;
    if (walk) me.goal = { x: clamp(tmp.x, -150, PIER_END), z: clamp(tmp.z, -140, 120) };
    else orbit.goal = new THREE.Vector3(clamp(tmp.x, -150, 240), 3, clamp(tmp.z, -150, 150));
  }

  // ── the music ──
  const L = (id) => ({ kind: "lesson", id }), A = (id) => ({ kind: "arcade", id });
  // Chant tones use the gentler chords (plain held triads, softer drums). His pick (Dec 17): Chip Bell over the chiptune band for all of them.
  for (const id of Object.keys(ArcadeMusic.SONGS)) if (/^(tone-|latin-|kyrie|trisagion|alleluia)/.test(id)) ArcadeMusic.SONGS["town-" + id] = { ...ArcadeMusic.SONGS[id], comp: "pad", kitVol: 0.75, swing: 0.1 };
  const PLAYLISTS = {
    advent: [L("veni-emmanuel"), A("kyrie-simple"), A("tone-6")],
    christmas: [L("adeste"), L("silent-night"), L("we-three-kings-bossa")],
    lent: [A("trisagion"), A("tone-2"), A("tone-6"), L("amazing-grace-lofi")],
    easter: [A("tone-1"), A("tone-8"), A("alleluia-chant"), L("all-creatures-blues"), L("joyful-bossa")],
    fall: [L("praise-bright"), L("holy-hiphop"), A("tone-4")],
    allsaints: [L("holy-god"), L("all-creatures-blues"), A("tone-4"), A("tone-8")],
  };
  const LESSON_IDS = Object.keys(LessonMusic.SONGS);
  const SHELVES = [
    { id: "season", label: () => "★ " + SEASONS[season].emoji + " This Season", songs: () => PLAYLISTS[season] },
    { id: "arcade", label: () => "Eastern Tones & Arcade", songs: () => [...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => A("tone-" + n)), A("latin-tone-8g"), A("latin-peregrinus"), ...LESSON_IDS.map(A)] },
    { id: "lesson", label: () => "Lesson Songs", songs: () => LESSON_IDS.map(L) },
  ];
  const isChant = (it) => it.kind === "arcade" && !LessonMusic.SONGS[it.id];
  const titleOf = (it) => (it.kind === "lesson" ? LessonMusic.SONGS[it.id].title : ArcadeMusic.SONGS[it.id].title).replace(/ \(.*\)$/, "").replace(/ · new tune$/, "");
  const subOf = (it) => (it.kind === "lesson" ? "Acoustic jazz · " + LessonMusic.SONGS[it.id].style : isChant(it) ? (it.id.startsWith("tone-") ? "Eastern chant · Chip Bell" : "Chant · Chip Bell") : "Arcade · Chip Bell");
  const iconOf = (it) => (it.kind === "lesson" ? "🎹" : isChant(it) ? "☦️" : "👾");
  let lastSolo = null, shelf = "season", queue = [], qi = 0, playingItem = null, history = [], token = 0, out = null, endTimer = null, shuffle = true;

  function stopNow() { token++; clearInterval(endTimer); if (out) { const o = out; o.gain.setTargetAtTime(0, ctx.currentTime, 0.08); setTimeout(() => o.disconnect(), 400); out = null; } cur = null; }
  async function playItem(it) {
    stopNow(); const my = token; paused = false; started = true; playingItem = it; paintBar("Getting it ready…"); paintCards();
    ctx ??= new AudioContext(); await ctx.resume();
    const g = ctx.createGain(); g.gain.value = 0.7; g.connect(ctx.destination); out = g; // 30% quieter (his ask, Dec 17)
    const seed = Math.floor(Math.random() * 1e9), TAKES = 4;
    if (it.kind === "arcade") {
      const pack = await ArcadeMusic.preparePack(ctx); if (my !== token) return;
      const id = isChant(it) ? "town-" + it.id : it.id, s = ArcadeMusic.SONGS[id], len = ArcadeMusic.loopLength(id), t0 = ctx.currentTime + 0.12;
      const secs = ["melody", ...ArcadeMusic.soloOrder(TAKES - 2, lastSolo), "melody"]; lastSolo = secs[TAKES - 2]; // random solos, never back to back
      secs.forEach((sec, k) => ArcadeMusic.schedule(ctx, g, id, t0 + k * len, { style: "chipBell", band: "chip", space: s.space || "wide", beat: true, section: sec, seed, pack, take: k }));
      cur = { t0, spb: 60 / s.bpm, bpb: s.beats, len, secs, end: t0 + TAKES * len + 1.5 };
    } else {
      const s = LessonMusic.SONGS[it.id], render = (k) => LessonMusic.render(it.id, { take: k, seed, sampleRate: 24000, engine: window.VcslPack ? "vcsl" : "boba" });
      const first = await render(0); if (my !== token) return;
      const len = first.duration, t0 = ctx.currentTime + 0.1, MAP = { melody: "melody", accent: "leadSolo", bass: "bass", drums: "drums", perc: "perc" };
      const secs = Array.from({ length: 3 }, (_, k) => MAP[LessonMusic.soloFor(k, true, seed)] || "melody");
      LessonMusic.mix(ctx, g, first, { when: t0, duration: len, volume: 0.9, lift: 1 });
      cur = { t0, spb: 60 / s.bpm, bpb: s.beats, len, secs, end: t0 + len + 0.4 };
      // the next takes (with their solos) are made while the first one plays
      for (let k = 1; k < 3; k++) render(k).then((loop) => {
        if (my !== token || !cur || ctx.currentTime > cur.t0 + k * len - 0.25) return;
        LessonMusic.mix(ctx, g, loop, { when: cur.t0 + k * len, duration: len, volume: 0.9, lift: 1 });
        cur.end = Math.max(cur.end, cur.t0 + (k + 1) * len + 0.4);
      });
    }
    paintBar();
    endTimer = setInterval(() => { if (my === token && cur && !paused && ctx.currentTime >= cur.end) next(); }, 250);
  }
  function playShelf(id, first = 0) {
    shelf = id; const songs = SHELVES.find((s) => s.id === id).songs();
    const rest = songs.filter((_, i) => i !== first);
    if (shuffle) rest.sort(() => Math.random() - 0.5);
    queue = [songs[first], ...rest]; qi = 0; history = [];
    playItem(queue[0]); paintShelves();
  }
  function next() {
    if (!queue.length) return playShelf(shelf);
    history.push(qi);
    qi++;
    if (qi >= queue.length) { const lastId = queue[queue.length - 1].id; if (shuffle) do { queue.sort(() => Math.random() - 0.5); } while (queue.length > 1 && queue[0].id === lastId); qi = 0; }
    playItem(queue[qi]);
  }
  function togglePause() {
    if (!started) return playShelf("season");
    if (!ctx) return;
    paused = !paused;
    if (paused) ctx.suspend(); else ctx.resume();
    paintBar();
  }

  // ── the page: the little player, the songs sheet (seasons, shelves, songs), Look around ──
  function paintSeasons() {
    $("seasons").innerHTML = Object.entries(SEASONS).map(([id, S]) => '<button data-season="' + id + '" class="' + (id === season ? "on" : "") + '">' + S.emoji + " " + S.label + (id === autoSeason ? " · now" : "") + "</button>").join("");
  }
  function paintShelves() {
    $("shelves").innerHTML = SHELVES.map((s) => '<button role="tab" class="' + (s.id === shelf ? "on" : "") + '" data-shelf="' + s.id + '">' + s.label() + "</button>").join("");
  }
  function paintCards() {
    const songs = SHELVES.find((s) => s.id === shelf).songs();
    $("cards").innerHTML = songs.map((it, i) => '<button class="card' + (playingItem && playingItem.id === it.id && playingItem.kind === it.kind ? " on" : "") + '" data-i="' + i + '"><span class="ico">' + iconOf(it) + "</span>" + titleOf(it) + "<small>" + subOf(it) + "</small></button>").join("");
  }
  function paintBar(note) {
    $("barArt").textContent = playingItem ? iconOf(playingItem) : SEASONS[season].emoji;
    $("barWhat").innerHTML = playingItem ? titleOf(playingItem) + "<small>" + (note || (paused ? "Paused" : subOf(playingItem))) + "</small>" : SEASONS[season].label + " music<small>Tap ▶ and the town dances</small>";
    $("pp").textContent = !started || paused ? "▶" : "⏸";
    $("pp").setAttribute("aria-label", !started || paused ? "Play" : "Pause");
    $("pp").classList.toggle("ready", !started);
    $("shuffle").classList.toggle("on", shuffle); $("shuffle").setAttribute("aria-pressed", String(shuffle));
  }

  $("shelves").onclick = (e) => { const b = e.target.closest("[data-shelf]"); if (b) { shelf = b.dataset.shelf; paintShelves(); paintCards(); $("cards").scrollLeft = 0; } };
  $("cards").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) { playShelf(shelf, +b.dataset.i); $("sheet").hidden = true; } };
  $("seasons").onclick = (e) => {
    const b = e.target.closest("[data-season]"); if (!b) return;
    setSeason(b.dataset.season); shelf = "season"; paintShelves(); paintCards(); paintBar();
    if (started) playShelf("season"); // the season's own songs
  };
  $("pp").onclick = togglePause;
  $("next").onclick = () => { if (!started) return playShelf(shelf); if (paused) { paused = false; ctx.resume(); } next(); };
  $("songs").onclick = () => { $("sheet").hidden = !$("sheet").hidden; };
  $("close").onclick = () => { $("sheet").hidden = true; };
  $("shuffle").onclick = () => { shuffle = !shuffle; paintBar(); };
  $("look").onclick = () => setLook(true);
  // In the app the town opens from a button, so the music starts with that press. Here (a page can't play sound before a
  // tap) the first tap anywhere starts it, unless it's on the player itself, which starts it its own way.
  const kick = (e) => {
    if (e.target?.closest?.("#pp, #next, #cards, #songs, #sheet, #seasons, #shuffle, #shelves")) return;
    removeEventListener("pointerup", kick, true); removeEventListener("keydown", kick, true);
    if (!started) playShelf(shelf);
  };
  addEventListener("pointerup", kick, true); addEventListener("keydown", kick, true);
  $("back").onclick = () => setLook(false);

  // The season it is today. Ordinary Time: Fall in September to November (All Saints from Oct 15 to Nov 8),
  // Christmas look in January and February, Easter look in the summer.
  function seasonToday(d = new Date()) {
    const s = seasonOn(d).id, m = d.getMonth() + 1, day = d.getDate();
    if (s === "holyweek") return "lent";
    if (SEASONS[s]) return s;
    if ((m === 10 && day >= 15) || (m === 11 && day <= 8)) return "allsaints";
    if (m >= 9 && m <= 11) return "fall";
    if (m <= 2) return "christmas";
    return "easter";
  }
  const autoSeason = seasonToday();
  $("notes").innerHTML = "<ul><li>The music starts with your first tap (in the app: with the button that opens the town). Tap a person or an animal to say hi.</li><li>🚶 Walk puts your own character in the town: tap the ground to walk there, tap someone to go and say hi, tap yourself for another look (kept on this device). 🔄 at the top goes back to looking around; ✕ Back goes back to the player. Drag (or 🔄 Look around) to turn round the town; pinch to zoom, two fingers slide to move; while you turn, a faint arrow pad shows (hold an arrow to move) and fades 2 seconds after your last touch. Tap the ground to go there. Mouse: right-drag moves, the wheel zooms.</li><li>Songs go Main Theme, then two solos in random order (never the same one twice in a row), then the theme.</li><li>Everyone gets their own hair, skin, eye and clothes colors (his marker colors, as in the arcade games).</li><li>Yours: the people and your character variations (hats, veils, the mayor, the pizza and repair people, the groundskeeper, the clown, the usher, the gardener, the bell ringer, monks and nuns, the saints), the Bell Tower house, tower and bell, the Diorama's props and animals, the garden birds and squirrels.</li><li>New, made in code (would go on the Drawings checklist): " + Object.values(D.newPieces).join(", ") + ".</li><li>All Saints: your saints (George, Francis, Peter, Lucy, Nicholas, Thérèse, Patrick, Olga) by the church; St. Cecilia plays the solos.</li></ul>";
  setSeason(autoSeason);
  paintBar();
  resize();
  requestAnimationFrame(animate);
})();
