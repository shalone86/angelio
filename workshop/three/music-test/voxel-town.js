// Music Town: a living voxel town square that moves with the music (prototype, Dec 17, 2026; not in the app yet).
// Plain script. Needs THREE (three r128), ArcadeMusic, LessonMusic, seasonOn and window.TOWN_DATA (see make-voxel-town.mjs).
//
// How it works, in short: every frame we read the music's clock (the audio time since the song started, divided by the
// beat length) and which part of the song is playing (Main Theme, Breakdown or a solo). Each person in the town has a
// job (stroll, bake, garden, ring the bell…) and picks where to stand and which of his pose frames to show from that
// beat and part. Seasons swap the sky, light, falling things and props. Nothing here changes his models.
(() => {
  "use strict";
  const D = window.TOWN_DATA;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (x) => x * x * (3 - 2 * x);
  const angTo = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz); // a model faces +z; this turns it toward (tx, tz)

  // ── voxel models → geometry (only the faces you can see, colored per vertex) ──
  const DIRS = [
    { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
    { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0] },
  ];
  const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const geoCache = new Map();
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
      if (recolor && recolor[hex]) hex = recolor[hex];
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
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(pos.length / 3 > 65000 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    geoCache.set(ck, g);
    return g;
  }
  /** A model's voxel (x, y, z) in its own scene space (as geoOf places it). */
  function voxelAt(key, [x, y, z]) { const s = D.models[key].frames[0].s; return new THREE.Vector3(x - (s[0] / 2 - 0.5), z + 0.5, -y + (s[1] / 2 - 0.5)); }

  // ── renderer, scene, camera, light ──
  const canvas = $("town");
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#4a3b7a", 120, 330);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.5, 900);
  const hemi = new THREE.HemisphereLight("#ffffff", "#5a4a40", 0.8);
  const sun = new THREE.DirectionalLight("#fff0d4", 0.6);
  sun.position.set(-40, 80, 50);
  scene.add(hemi, sun);
  const voxMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
  const basic = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });
  const dummy = new THREE.Object3D();

  /** Put a model in the town. Returns its mesh (inside a holder group, so it can turn and bob). */
  function place(key, { x = 0, z = 0, y = 0, ry = 0, s = 1, f = 0, parent = scene, recolor = null, recolorKey = "" } = {}) {
    const holder = new THREE.Group(), mesh = new THREE.Mesh(geoOf(key, f, recolor, recolorKey), voxMat);
    holder.add(mesh); holder.position.set(x, y, z); holder.rotation.y = ry; holder.scale.setScalar(s);
    parent.add(holder);
    holder.userData.mesh = mesh;
    return holder;
  }
  /** A model from boxes (the Diorama's lamb, the garden birds): [w, h, d, x, y, z, color, …] facing +z, feet on y = 0. */
  function placeBoxes(list, { x = 0, z = 0, y = 0, ry = 0, s = 1, parent = scene } = {}) {
    const g = new THREE.Group();
    for (const [w, h, d, bx, by, bz, c] of list) { const m = new THREE.Mesh(box, lam(c)); m.scale.set(w, h, d); m.position.set(bx, by + h / 2, bz); g.add(m); }
    const holder = new THREE.Group(); holder.add(g); holder.position.set(x, y, z); holder.rotation.y = ry; holder.scale.setScalar(s); parent.add(holder);
    return holder;
  }

  // ── sky: a dome with a top and bottom color, drifting box clouds, stars, halo rings ──
  const skyGeo = new THREE.SphereGeometry(600, 24, 14);
  skyGeo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  scene.add(sky);
  function paintSky(top, bottom) {
    const a = new THREE.Color(top), b = new THREE.Color(bottom), p = skyGeo.attributes.position, c = skyGeo.attributes.color, t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const k = clamp(p.getY(i) / 600 * 1.6 + 0.12); t.copy(b).lerp(a, ease(k)); c.setXYZ(i, t.r, t.g, t.b); }
    c.needsUpdate = true;
  }
  const CLOUDS = 9, clouds = new THREE.InstancedMesh(box, basic("#ffffff", { transparent: true, opacity: 0.92 }), CLOUDS * 4);
  clouds.frustumCulled = false; scene.add(clouds);
  const cloudParts = [];
  for (let c = 0; c < CLOUDS; c++) [[0, 0, 16, 5], [-7, -1, 10, 4], [8, -1, 11, 4], [2, 3, 9, 4]].forEach(([dx, dy, w, h]) => cloudParts.push([c * 47 % 360 - 180, 70 + (c * 19) % 30, -150 - (c * 37) % 120, dx, dy, w, h]));
  const NSTAR = 120, stars = new THREE.InstancedMesh(box, basic("#fffbe0", { fog: false }), NSTAR);
  stars.frustumCulled = false; scene.add(stars);
  const starPos = [];
  for (let i = 0; i < NSTAR; i++) { const a = (i * 2.399) % 6.283 - 3.14, e = 0.12 + ((i * 0.618) % 1) * 0.8; starPos.push([Math.sin(a * 0.7) * 420, 60 + e * 260, -Math.cos(a * 0.7) * 300 - 100, i]); }
  const haloRings = new THREE.Group(); scene.add(haloRings);
  [[40, 0.9], [58, 0.55], [76, 0.35]].forEach(([r, o], i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 1.6 - i * 0.3, 8, 80), basic("#ffe18a", { transparent: true, opacity: o, fog: false, depthWrite: false }));
    ring.position.set(0, 62, -120); haloRings.add(ring);
  });
  const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(36, 40), basic("#fff3c0", { transparent: true, opacity: 0.4, fog: false, depthWrite: false }));
  glowDisc.position.set(0, 62, -122); haloRings.add(glowDisc);

  // ── ground: grass, and a round cobblestone square ──
  const grassMat = lam("#5f8a4f");
  const grass = new THREE.Mesh(new THREE.CircleGeometry(500, 48), grassMat);
  grass.rotation.x = -Math.PI / 2; scene.add(grass);
  const cobbleSpots = [];
  for (let x = -34; x <= 34; x += 2) for (let z = -40; z <= 34; z += 2) { const d = Math.hypot(x, z * 1.05); if (d < 33 || (Math.abs(x) < 5 && z < -20)) cobbleSpots.push([x + (Math.abs(z) % 4 ? 1 : 0), z]); }
  const cobbles = new THREE.InstancedMesh(box, lam("#ffffff"), cobbleSpots.length);
  const cobbleCols = ["#b7aa97", "#a89a86", "#c4b8a5", "#9d907d"];
  cobbleSpots.forEach(([x, z], i) => {
    dummy.position.set(x, 0.12, z); dummy.rotation.set(0, (i % 5) * 0.03, 0); dummy.scale.set(1.8, 0.28, 1.8); dummy.updateMatrix();
    cobbles.setMatrixAt(i, dummy.matrix); cobbles.setColorAt(i, new THREE.Color(cobbleCols[(i * 7 + (i >> 3)) % 4]));
  });
  scene.add(cobbles);
  const FLOOR = 0.26;

  // ── the town: his Bell Tower tower and houses, the Diorama's props, and the new pieces ──
  const glowMat = basic("#ffd36b"), glows = [];
  function addGlows(holder, key) {
    for (const p of D.glows[key] || []) { const m = new THREE.Mesh(box, glowMat); m.position.copy(voxelAt(key, p)); m.scale.setScalar(1.08); m.visible = false; holder.userData.mesh.add(m); glows.push(m); }
  }
  const tower = place("tower", { x: 0, z: -50, s: 1.3 }); addGlows(tower, "tower");
  const HOUSES = [[-30, -40, 0], [-44, -22, 1], [-48, 2, 2], [30, -40, 3], [44, -22, 4], [48, 2, 5], [-16, -46, 1], [16, -46, 2]];
  HOUSES.forEach(([x, z, look]) => { const h = place("house", { x, z, s: 2.6, f: look, ry: angTo(x, z, 0, 0) }); addGlows(h, "house"); });
  // the bakery: a table of bread by the left houses
  const BAKERY = [-28, -12];
  place("table", { x: BAKERY[0], z: BAKERY[1], ry: angTo(BAKERY[0], BAKERY[1], 0, 0) });
  for (const dx of [-2, 0, 2]) place("bread", { x: BAKERY[0] + dx * 0.9, z: BAKERY[1] + dx * 0.4, y: 4, s: 0.45, ry: 0.9 });
  const fountain = place("fountain", { x: 0, z: 0, s: 1.15 });
  // the bell post, with his Bell Tower bell hanging in it (the bell swings on the beat)
  const BELL = [26, -10];
  place("bell-post", { x: BELL[0], z: BELL[1], ry: -0.5 });
  const bellPivot = new THREE.Group(); bellPivot.position.set(BELL[0], 14.2, BELL[1]); bellPivot.rotation.y = -0.5; scene.add(bellPivot);
  const bell = place("bell", { y: -5.6, s: 0.34, parent: bellPivot });
  const BENCHES = [[-12, 14], [12, 14]];
  BENCHES.forEach(([x, z]) => place("bench", { x, z, ry: angTo(x, z, 0, 0) }));
  const LAMPS = [[-22, 20], [22, 20], [-24, -26], [24, -26]];
  const lampGlow = [];
  LAMPS.forEach(([x, z]) => { place("lamp", { x, z }); const g = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8), basic("#ffe7a0", { transparent: true, opacity: 0.35, depthWrite: false })); g.position.set(x, 12.6, z); scene.add(g); lampGlow.push(g); });
  const FLOWERS = [18, 12];
  for (const [dx, dz] of [[-2, 0], [1.5, -1], [0, 2]]) place("lilies", { x: FLOWERS[0] + dx, z: FLOWERS[1] + dz, s: 0.5 });
  const TREES = [[-38, 22], [38, 22], [-56, -10], [56, -10], [-30, 34], [30, 34], [-60, 18], [60, 18], [-8, -36], [8, -36]];
  const treeHolders = TREES.map(([x, z], i) => place("tree", { x, z, s: 1.2 + (i % 3) * 0.15, ry: i }));
  const lamb = placeBoxes(D.boxes.lamb, { x: -18, z: 16, s: 0.8, ry: 1.3 });
  const birds = [[5.5, 3.2, 1], [-5, 4.5, 2], [1, -6, 1]].map(([x, z, k], i) => placeBoxes(D.boxes[k === 1 ? "bird" : "bird2"], { x: x * 1.15, z: z * 1.15, y: 3.45, s: 0.45, ry: i * 2 }));
  const doves = [0, 1, 2].map((i) => place("dove", { s: 0.55 }));

  // ── seasons ──
  const LEAVES = {
    green: ["#3f8f4f", "#4fa35a", "#357a43"], dark: ["#2c5e3c", "#356b45", "#264f33"], snow: ["#2c5e3c", "#eef4f7", "#264f33"],
    olive: ["#7f9472", "#8fa37f", "#6c8060"], blossom: ["#ffb7cf", "#6fbf5a", "#ffd6e3"], fall: ["#d9631e", "#e6a024", "#b8321e"], gold: ["#e6b43c", "#d98a2a", "#c9a227"],
  };
  const SEASONS = {
    advent: { label: "Advent", emoji: "🕯️", sky: ["#121845", "#5a4590"], fog: "#3b3270", hemi: ["#a9b4ff", "#3a3050", 0.62], sun: ["#ffd9a0", 0.28], grass: "#3c5a4c", leaves: "dark", stars: 1, windows: true, lanterns: 0.35, fall: null, note: "Twilight, lanterns, the Advent wreath" },
    christmas: { label: "Christmas", emoji: "⭐", sky: ["#0d1b3a", "#3c5f92"], fog: "#2c4670", hemi: ["#cfe0ff", "#5a6a80", 0.7], sun: ["#e9f0ff", 0.3], grass: "#e9eff4", leaves: "snow", stars: 1, windows: true, lanterns: 0, fall: "snow", note: "Snow, golden windows, the Nativity and star" },
    lent: { label: "Lent", emoji: "✝️", sky: ["#3a2350", "#c08aa6"], fog: "#7a5a80", hemi: ["#e8c8e8", "#4a3a50", 0.7], sun: ["#ffc8a8", 0.45], grass: "#5c7553", leaves: "olive", stars: 0.3, windows: true, lanterns: 0, fall: null, note: "Purple dusk, candles, olive trees" },
    easter: { label: "Easter", emoji: "🌅", sky: ["#ffcf7a", "#fff4d0"], fog: "#ffe9b8", hemi: ["#fff6e0", "#8a7a50", 0.95], sun: ["#fff0c0", 0.85], grass: "#7cc25c", leaves: "blossom", stars: 0, windows: false, lanterns: 0, fall: "petals", note: "Golden morning, flowers, white and gold banners" },
    fall: { label: "Fall", emoji: "🍂", sky: ["#ff9f5a", "#ffe0ac"], fog: "#ffcf98", hemi: ["#fff0d8", "#7a5a40", 0.9], sun: ["#ffd09a", 0.7], grass: "#8f9a4c", leaves: "fall", stars: 0, windows: false, lanterns: 0, fall: "leaves", note: "Amber and red trees, falling leaves" },
    allsaints: { label: "All Saints", emoji: "😇", sky: ["#2a2a6e", "#f0c46a"], fog: "#8a6a7a", hemi: ["#fff0c8", "#4a4060", 0.8], sun: ["#ffe2a0", 0.55], grass: "#6a8a55", leaves: "gold", stars: 0.6, windows: true, lanterns: 0, fall: "leaves", halo: true, note: "Halo sky, saints with their symbols" },
  };
  const seasonProps = {}; // built the first time each season shows
  function buildSeasonProps(id) {
    const g = new THREE.Group(); scene.add(g);
    const P = (key, o) => place(key, { ...o, parent: g });
    if (id === "advent") {
      P("advent-wreath", { x: 0, z: 6.3, y: 3.4, s: 0.42 });
      LAMPS.forEach(([x, z]) => P("hanging-lantern", { x: x + 1.6, z, y: 6.5, s: 0.5 }));
    }
    if (id === "christmas") {
      P("christmas-tree", { x: -26, z: 6, s: 1.25 });
      P("bethlehem-star", { x: 0, z: -48, y: 66, s: 1.4 });
      P("manger", { x: -16, z: -30, s: 0.55 });
      P("baby", { x: -16, z: -30, y: 1.2, s: 0.5 });
      [["mary", -20, -29], ["joseph", -12, -29], ["shepherd", -9, -24], ["magi", -23, -24]].forEach(([k, x, z]) => P(k, { x, z, y: FLOOR, ry: angTo(x, z, -16, -30) + 0.4 * Math.sign(x + 16) }));
      P("angel", { x: -16, z: -34, y: 9, s: 0.95 });
    }
    if (id === "lent") {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; P("votive", { x: Math.sin(a) * 7.6, z: Math.cos(a) * 7.6, y: 3.45, s: 0.55 }); }
      P("veiled-cross", { x: -6, z: -36, s: 0.6 });
      P("palms", { x: 6, z: -36, s: 0.6 });
    }
    if (id === "easter") {
      P("easter-banner", { x: -7, z: -37, s: 0.75 }); P("easter-banner", { x: 7, z: -37, s: 0.75 });
      P("paschal-candle", { x: 0, z: -36, s: 0.6 });
      [[-30, 16], [30, 8], [-6, 22], [8, 24], [-36, -8]].forEach(([x, z]) => P("lilies", { x, z, s: 0.5 }));
      [[-44, -16], [44, -16]].forEach(([x, z]) => P("flower-box", { x, z: z + 4, y: 3, s: 0.6, ry: angTo(x, z, 0, 0) }));
    }
    if (id === "fall") {
      [[-38, -14], [38, -14], [-24, 26], [26, 28]].forEach(([x, z]) => P("pumpkins", { x, z, s: 0.55, ry: angTo(x, z, 0, 0) }));
    }
    if (id === "allsaints") {
      P("saints-banner", { x: -8, z: -37, s: 0.75 }); P("saints-banner", { x: 8, z: -37, s: 0.75 });
      // Stand-ins: his people with a halo and a saint's symbol (made in code; his own saints would replace them).
      [["man", "shield", "St. George", -16], ["woman", "harp", "St. Cecilia", -8], ["monk", "dove", "St. Francis", 0], ["beard", "key", "St. Peter", 8], ["woman", "taper", "St. Lucy", 16]].forEach(([who, sym, , x]) => {
        const z = -30, h = P(who, { x, z, y: FLOOR });
        halo(h, who === "beard" || who === "monk" ? 8.6 : 8.9);
        const symS = { shield: 0.75, harp: 0.55, dove: 0.28, key: 0.6, taper: 0.45 }[sym];
        const sy = { shield: 2, harp: 0, dove: 6.2, key: 3, taper: 2.4 }[sym];
        place(sym, { x: sym === "harp" ? 3.2 : 2.6, z: 0.8, y: sy, s: symS, parent: h });
        seasonActors.push({ h, x, z, bob: x * 0.3 });
      });
    }
    return g;
  }
  const seasonActors = [];
  function halo(holder, y) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.28, 6, 20), basic("#ffd54a"));
    r.rotation.x = Math.PI / 2.4; r.position.set(0, y, -0.4); holder.add(r);
    return r;
  }

  // falling things (snow, leaves, petals) and rising lanterns
  const NFALL = 260, fall = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ color: "#ffffff" }), NFALL);
  fall.frustumCulled = false; scene.add(fall);
  const fallSeed = Array.from({ length: NFALL }, (_, i) => [((i * 97.3) % 160) - 80, ((i * 53.1) % 70), ((i * 41.7) % 130) - 90, i]);
  const NLAN = 46, lanterns = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1.4, 1.1), basic("#ffb347", { fog: false }), NLAN);
  lanterns.frustumCulled = false; scene.add(lanterns);
  const lanSeed = Array.from({ length: NLAN }, (_, i) => [((i * 61.7) % 90) - 45, (i * 0.137) % 1, ((i * 29.3) % 70) - 50]);

  let season = "advent", lanternLevel = 0;
  function setSeason(id) {
    season = id;
    const S = SEASONS[id];
    paintSky(S.sky[0], S.sky[1]);
    scene.fog.color.set(S.fog);
    hemi.color.set(S.hemi[0]); hemi.groundColor.set(S.hemi[1]); hemi.intensity = S.hemi[2];
    sun.color.set(S.sun[0]); sun.intensity = S.sun[1];
    grassMat.color.set(S.grass);
    stars.visible = S.stars > 0; stars.material.opacity = S.stars;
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
    $("seasonBtn").textContent = S.emoji + " " + S.label;
    paintSeasonMenu(); paintShelves(); paintCards(); paintBig();
  }

  // ── the people ──
  // Pose frames in his "<body>-poses" files: 0 stand, 2-3 walk, 4 kneel, 5 sit, 6 wave, 7 reach, 11 hold.
  const POSE = { stand: 0, walk: [2, 3], kneel: 4, sit: 5, wave: 6, reach: 7, hold: 11 };
  const posed = (key) => D.models[key].frames.length >= 12;
  const actors = [];
  function person(key, role, opts = {}) {
    const h = place(key, { x: opts.x ?? 0, z: opts.z ?? 0, y: FLOOR });
    const a = { key, role, h, mesh: h.userData.mesh, x: opts.x ?? 0, z: opts.z ?? 0, ry: 0, poke: -9, kid: !!opts.kid, ...opts };
    h.userData.actor = a; a.mesh.userData.actor = a;
    actors.push(a);
    return a;
  }
  // strollers walk around the square on a ring; in a breakdown they sit or stand; in a solo they gather by the musician
  person("child", "stroll", { kid: true, r: 19, a0: 0, dir: 1, calm: { x: -13.5, z: 13.2, pose: "sit", y: 1.2 }, gather: 0 });
  person("girl", "stroll", { kid: true, r: 19, a0: 2.1, dir: 1, calm: { x: -10.5, z: 14.4, pose: "sit", y: 1.2 }, gather: 1 });
  person("woman", "stroll", { r: 23, a0: 4, dir: -1, calm: { x: 10.5, z: 14.4, pose: "sit", y: 1.2 }, gather: 2 });
  person("man", "stroll", { r: 23, a0: 1, dir: -1, calm: { x: 7.5, z: 9.5, pose: "stand" }, gather: 3 });
  person("grandpa", "stroll", { r: 14, a0: 3, dir: 1, slow: true, calm: { x: 13.5, z: 13.2, pose: "stand" }, gather: 4 });
  // jobs
  const baker = person("woman", "baker", { x: BAKERY[0] + 3, z: BAKERY[1] + 3 });
  const breadInHand = place("bread", { x: -2.4, y: 3.2, z: 2.2, s: 0.4, parent: baker.mesh });
  person("girl", "garden", { kid: true, x: FLOWERS[0] - 3.2, z: FLOWERS[1] + 2.2 });
  person("man", "ringer", { x: BELL[0] - 4, z: BELL[1] + 5 });
  person("child", "pet", { kid: true, x: -14.2, z: 17.5 });
  person("priest", "priest", { x: 0, z: -39 });
  person("grandma", "watch", { x: -15.5, z: 10 });
  // the musicians: one shows by the fountain for each solo
  const STAGE = [0, 9.8];
  const musicians = {
    leadSolo: person("woman", "musician", { name: "St. Cecilia", x: STAGE[0], z: STAGE[1] }),
    bass: person("beard", "musician", { name: "the bassist", x: STAGE[0], z: STAGE[1] }),
    drums: person("man", "musician", { name: "the drummer", x: STAGE[0], z: STAGE[1] }),
  };
  musicians.perc = musicians.drums;
  halo(musicians.leadSolo.h, 8.9);
  place("harp", { x: 3.6, z: 1.2, s: 0.6, ry: -0.4, parent: musicians.leadSolo.mesh });
  place("upright-bass", { x: 3.2, z: 1.0, s: 0.6, ry: -0.3, parent: musicians.bass.mesh });
  const drum = place("drum", { x: 0, z: 3.4, s: 0.7, parent: musicians.drums.mesh });
  Object.values(musicians).forEach((m) => { m.h.visible = false; m.show = 0; });
  const GATHER = [[-7.5, 8.5], [7.5, 8.5], [-5.5, 14], [5.5, 14], [0, 15.5]];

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

  // ── each frame ──
  let last = performance.now() / 1000, chill = false, secShown = "";
  const tmp = new THREE.Vector3();
  function moveTo(a, tx, tz, dt, speed = 9) {
    const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    const st = Math.min(d, speed * dt);
    a.x += (dx / d) * st; a.z += (dz / d) * st;
    if (d > 0.4) a.face = Math.atan2(dx, dz);
    return d > 0.35;
  }
  function frameOf(a, name, bi) {
    if (posed(a.key)) return name === "walk" ? POSE.walk[bi & 1] : POSE[name];
    const n = D.models[a.key].frames.length; // his 2-frame files: idle or walk, the two frames alternate
    return name === "walk" ? bi % n : (bi >> 1) % n;
  }
  function animate() {
    const now = performance.now() / 1000, dt = Math.min(0.05, now - last); last = now;
    const C = clockNow(now), b = C.beat, bi = Math.floor(b), frac = b - bi, down = C.live && bi % C.bpb === 0;
    const sec = C.sec, solo = ["leadSolo", "bass", "drums", "perc"].includes(sec), calm = sec === "breakdown" || sec === "paused";
    const pulse = C.live ? Math.exp(-frac * 5) : 0;
    if (secShown !== sec) { secShown = sec; const el = $("sec"); el.textContent = SEC_LABEL[sec] + (solo ? " · " + musicians[sec].name : ""); el.className = "sec-pill" + (solo ? " solo" : calm ? " calm" : ""); }

    // musicians pop in for their solo
    for (const [k, m] of Object.entries(musicians)) {
      if (k === "perc") continue;
      const on = sec === k || (k === "drums" && sec === "perc");
      m.show = clamp(m.show + (on ? dt : -dt) * 3);
      m.h.visible = m.show > 0.01;
      m.h.scale.setScalar(ease(m.show));
    }

    for (const a of actors) {
      let pose = "stand", moving = false, y = FLOOR, tilt = 0, hop = 0;
      a.face = a.face ?? 0;
      if (a.role === "stroll") {
        if (solo) {
          const [gx, gz] = GATHER[a.gather]; moving = moveTo(a, gx, gz, dt, 11);
          if (!moving) { a.face = angTo(a.x, a.z, STAGE[0], STAGE[1]); pose = (bi >> 3) % 2 && a.kid ? "wave" : "stand"; hop = C.live ? 0.45 * Math.abs(Math.sin(Math.PI * b)) : 0; }
        } else if (calm) {
          moving = moveTo(a, a.calm.x, a.calm.z, dt, 7);
          if (!moving) { a.face = angTo(a.x, a.z, 0, 0); pose = a.calm.pose; y = FLOOR + (a.calm.y || 0); tilt = Math.sin(b * Math.PI / 2 + a.r) * 0.07; }
        } else {
          const step = (a.slow ? 0.55 : 1) * 2.2 / a.r, ang = a.a0 + a.dir * b * step;
          moving = moveTo(a, Math.sin(ang) * a.r, Math.cos(ang) * a.r * 0.82 + 2, dt, 14);
          if (!moving) a.face = ang + a.dir * Math.PI / 2;
          moving = true;
          if (a.kid && down && frac < 0.42) hop = 1.7 * Math.sin(Math.PI * frac / 0.42);
        }
      } else if (a.role === "baker") {
        // carries bread from the bakery table to the fountain and back, 8 beats each way
        const home = [BAKERY[0] + 3, BAKERY[1] + 3], far = [-6.5, -4];
        if (calm || solo) { moving = moveTo(a, home[0], home[1], dt, 6); if (!moving) { a.face = angTo(a.x, a.z, 0, 0); pose = "hold"; } }
        else { const p = (b / 8) % 2, k = ease(clamp(p < 1 ? p * 1.25 : (2 - p) * 1.25)); moving = moveTo(a, home[0] + (far[0] - home[0]) * k, home[1] + (far[1] - home[1]) * k, dt, 12); if (!moving) { pose = "hold"; a.face = angTo(a.x, a.z, 0, 0); } }
        breadInHand.visible = true;
      } else if (a.role === "garden") {
        if (solo) { pose = "wave"; a.face = angTo(a.x, a.z, STAGE[0], STAGE[1]); }
        else { pose = "kneel"; a.face = angTo(a.x, a.z, FLOWERS[0], FLOWERS[1]); tilt = calm ? 0 : Math.sin(b * Math.PI) * 0.06; }
      } else if (a.role === "ringer") {
        a.face = angTo(a.x, a.z, BELL[0], BELL[1]);
        pose = !calm && C.live && (bi % 2 === 0) && frac < 0.5 ? "reach" : "stand";
      } else if (a.role === "pet") {
        a.face = angTo(a.x, a.z, lamb.position.x, lamb.position.z);
        pose = solo ? "wave" : "reach"; tilt = calm ? 0 : Math.sin(b * Math.PI) * 0.05;
      } else if (a.role === "priest") {
        a.face = 0; pose = C.live && !calm && (bi % 16) >= 12 ? "wave" : "stand";
      } else if (a.role === "watch") {
        a.face = angTo(a.x, a.z, solo ? STAGE[0] : 0, solo ? STAGE[1] : 0); tilt = Math.sin(b * Math.PI / 2) * 0.05;
      } else if (a.role === "musician") {
        a.face = 0; pose = a === musicians.drums ? (bi & 1 ? "reach" : "stand") : "stand";
        hop = C.live ? 0.35 * pulse : 0; tilt = Math.sin(b * Math.PI) * 0.07;
        if (a === musicians.drums) drum.scale.setScalar(0.7 * (1 + 0.06 * pulse));
      }
      // a tap: wave and hop for a moment
      const poked = now - a.poke < 1.4;
      if (poked) { pose = "wave"; hop = Math.max(hop, 1.4 * Math.sin(Math.PI * clamp((now - a.poke) / 0.5))); }
      const f = frameOf(a, moving && !poked ? "walk" : pose, bi);
      if (a.frame !== f) { a.frame = f; a.mesh.geometry = geoOf(a.key, f); }
      // turn smoothly
      let dr = a.face - a.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); a.ry += dr * Math.min(1, dt * 8);
      if (a.role !== "musician") a.h.position.set(a.x, y + hop, a.z); else a.h.position.y = FLOOR + hop;
      a.h.rotation.set(0, a.ry, tilt);
    }
    for (const s of seasonActors) s.h.position.y = FLOOR + (C.live ? 0.25 * Math.abs(Math.sin(Math.PI * b + s.bob)) : 0);

    // the bell swings with the beat, the lamb nods, birds hop, doves circle
    bellPivot.rotation.x = calm || !C.live ? bellPivot.rotation.x * 0.95 : Math.sin(Math.PI * b) * 0.32;
    lamb.position.y = (C.live && !calm ? 0.35 * pulse : 0); lamb.rotation.z = Math.sin(b * Math.PI) * 0.04;
    birds.forEach((bd, i) => { bd.position.y = 3.45 + (C.live && (bi + i) % 2 === 0 ? 0.9 * Math.sin(Math.PI * frac) : 0); bd.rotation.y += C.live && frac < dt * 2 ? 0.6 : 0; });
    doves.forEach((dv, i) => { const a = now * 0.32 + i * 2.1; dv.position.set(Math.sin(a) * (24 + i * 6), 30 + i * 4 + Math.sin(now * 2 + i) * 1.2, Math.cos(a) * (18 + i * 5) - 14); dv.rotation.set(0, a + Math.PI / 2, Math.sin(now * 9 + i) * 0.25); });
    fountain.userData.mesh.scale.y = 1 + 0.02 * pulse;
    lampGlow.forEach((g) => g.scale.setScalar(1 + 0.12 * pulse));

    // clouds drift; stars twinkle
    cloudParts.forEach(([cx, cy, cz, dx, dy, w, h], i) => {
      const x = ((cx + now * 2.2 + 400) % 400) - 200 + dx;
      dummy.position.set(x, cy + dy, cz); dummy.rotation.set(0, 0, 0); dummy.scale.set(w, h, h * 1.2); dummy.updateMatrix(); clouds.setMatrixAt(i, dummy.matrix);
    });
    clouds.instanceMatrix.needsUpdate = true;
    if (stars.visible) {
      for (let i = 0; i < NSTAR; i++) { const [x, y, z, k] = starPos[i]; dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0.785); dummy.scale.setScalar(1.1 + 0.9 * (0.5 + 0.5 * Math.sin(now * (1 + (k % 5) * 0.4) + k)) + 0.8 * pulse * (k % 3 === 0)); dummy.updateMatrix(); stars.setMatrixAt(i, dummy.matrix); }
      stars.instanceMatrix.needsUpdate = true;
    }
    if (haloRings.visible) haloRings.children.forEach((r, i) => { r.scale.setScalar(1 + 0.03 * pulse * (i + 1)); r.rotation.z = now * 0.05 * (i % 2 ? -1 : 1); });

    // falling things
    if (fall.visible) {
      const kind = SEASONS[season].fall, sp = kind === "snow" ? 4 : kind === "petals" ? 2.2 : 3;
      for (let i = 0; i < NFALL; i++) {
        const [x, y0, z, k] = fallSeed[i], y = 70 - ((y0 + now * sp * (0.7 + (k % 5) * 0.1)) % 70);
        dummy.position.set(x + Math.sin(now * 0.8 + k) * (kind === "snow" ? 1.2 : 3), y, z);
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
      dummy.position.set(x + Math.sin(now * 0.5 + i) * 2, 6 + k * 90, z); dummy.rotation.set(0, now * 0.3 + i, 0);
      dummy.scale.setScalar(i < shownLan ? 1 + Math.sin(now * 3 + i) * 0.08 : 0.0001); dummy.updateMatrix(); lanterns.setMatrixAt(i, dummy.matrix);
    }
    lanterns.instanceMatrix.needsUpdate = true;

    // camera: a gentle sway; in Watch Town it slowly goes all the way round; closer in a solo, looking up in a breakdown
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    camZoom += ((solo ? 0.86 : calm ? 1.06 : 1) - camZoom) * Math.min(1, dt * 0.9);
    camLook += ((calm ? 12 : 4) - camLook) * Math.min(1, dt * 0.9);
    const yaw = chill ? now * 0.05 : Math.sin(now * 0.06) * 0.2, dist = (aspect < 1 ? 98 / Math.max(0.5, aspect) * 0.62 : 80) * camZoom;
    cam.position.set(Math.sin(yaw) * dist, 30 + (aspect < 1 ? 12 : 0), Math.cos(yaw) * dist - 6);
    cam.lookAt(tmp.set(0, camLook, -6));
    R.render(scene, cam);
    requestAnimationFrame(animate);
  }
  let camZoom = 1, camLook = 4;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    document.documentElement.style.setProperty("--panel-h", $("panel").offsetHeight + "px");
  }
  window.addEventListener("resize", resize);

  // taps: a person waves and hops
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    const hits = ray.intersectObjects(actors.filter((a) => a.h.visible).map((a) => a.mesh), false);
    if (hits[0]) hits[0].object.userData.actor.poke = performance.now() / 1000;
    else if (chill) setChill(false); // in Watch Town, a tap on the sky brings the player back
  });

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
    { id: "season", label: () => "★ This Season", songs: () => PLAYLISTS[season] },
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
    stopNow(); const my = token; paused = false; started = true; playingItem = it; paintBar("Getting it ready…"); paintCards(); paintBig();
    ctx ??= new AudioContext(); await ctx.resume();
    const g = ctx.createGain(); g.connect(ctx.destination); out = g;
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
  function prev() { if (!queue.length) return; qi = history.length ? history.pop() : Math.max(0, qi - 1); playItem(queue[qi]); }
  function togglePause() {
    if (!started) return playShelf("season");
    if (!ctx) return;
    paused = !paused;
    if (paused) ctx.suspend(); else ctx.resume();
    paintBar();
  }

  // ── the page: shelves, song cards, player bar, season picker, Watch Town ──
  function paintShelves() {
    $("shelves").innerHTML = SHELVES.map((s) => '<button role="tab" class="' + (s.id === shelf ? "on" : "") + '" data-shelf="' + s.id + '">' + (s.id === "season" ? '<span class="star">★</span> ' + SEASONS[season].emoji + " This Season" : s.label()) + "</button>").join("");
  }
  function paintCards() {
    const songs = SHELVES.find((s) => s.id === shelf).songs();
    $("cards").innerHTML = songs.map((it, i) => '<button class="card' + (playingItem && playingItem.id === it.id && playingItem.kind === it.kind ? " on" : "") + '" data-i="' + i + '"><span class="ico">' + iconOf(it) + "</span>" + titleOf(it) + "<small>" + subOf(it) + "</small></button>").join("");
  }
  function paintBar(note) {
    $("barArt").textContent = playingItem ? iconOf(playingItem) : "🎵";
    $("barWhat").innerHTML = playingItem ? titleOf(playingItem) + "<small>" + (note || (paused ? "Paused" : subOf(playingItem))) + "</small>" : "Pick a song<small>The town dances to it</small>";
    $("pp").textContent = !started || paused ? "▶" : "⏸";
    $("pp").setAttribute("aria-label", !started || paused ? "Play" : "Pause");
    $("shuffle").classList.toggle("on", shuffle);
  }
  function paintBig() { const b = $("bigPlay"); b.hidden = started; b.textContent = "▶ Play " + SEASONS[season].label + " music"; }
  function paintSeasonMenu() {
    $("seasonMenu").innerHTML = Object.entries(SEASONS).map(([id, S]) => '<button data-season="' + id + '" class="' + (id === season ? "on" : "") + '">' + S.emoji + " " + S.label + (id === autoSeason ? " (now)" : "") + "<small>" + S.note + "</small></button>").join("");
  }
  function setChill(on) { chill = on; document.body.classList.toggle("chill", on); $("showPlayer").hidden = !on; }

  $("shelves").onclick = (e) => { const b = e.target.closest("[data-shelf]"); if (b) { shelf = b.dataset.shelf; paintShelves(); paintCards(); $("cards").scrollLeft = 0; } };
  $("cards").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) playShelf(shelf, +b.dataset.i); };
  $("bigPlay").onclick = () => playShelf("season");
  $("pp").onclick = togglePause;
  $("next").onclick = () => { if (!started) return playShelf(shelf); if (paused) { paused = false; ctx.resume(); } next(); };
  $("prev").onclick = () => { if (paused) { paused = false; ctx.resume(); } prev(); };
  $("shuffle").onclick = () => { shuffle = !shuffle; paintBar(); };
  $("seasonBtn").onclick = () => { $("seasonMenu").hidden = !$("seasonMenu").hidden; };
  $("seasonMenu").onclick = (e) => {
    const b = e.target.closest("[data-season]"); if (!b) return;
    $("seasonMenu").hidden = true; setSeason(b.dataset.season);
    if (started && shelf === "season") playShelf("season"); // the season's own songs
  };
  $("chill").onclick = () => setChill(true);
  $("showPlayer").onclick = () => setChill(false);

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
  $("notes").innerHTML = "<ul><li>Tap a person: they wave and hop.</li><li>Songs rotate Main Theme, Breakdown and solos, so you can see the town change.</li><li>Yours: the people, the Bell Tower house, tower and bell, the Diorama's props and lamb, the garden birds.</li><li>New, made in code (would go on the Drawings checklist): " + Object.values(D.newPieces).join(", ") + ".</li><li>All Saints: St. George, Cecilia, Francis, Peter and Lucy are stand-ins (his people with a halo and a symbol).</li><li>Tones and arcade songs play with your pick: Chip Bell over the chiptune band.</li></ul>";
  setSeason(autoSeason);
  paintBar();
  resize();
  requestAnimationFrame(animate);
})();
