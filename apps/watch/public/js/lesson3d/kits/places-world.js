// Places of the Church's life, used again and again (his plan, Dec 19, 2026). Loaded after core.js.
// Code-made (places: his rule allows that; the people are his). Rooms are never bare.
// The one lying on the bed touches it on purpose: lessons list that in `touch:`.
//   SETS.monastery          a cloister: a garden with a well and herb beds, a covered walk of arches on three sides,
//                           the church door behind. Options: `style` (latin: a bell tower; east: a gold dome),
//                           `night`. Marks: well, garden-1…garden-4, walk-l1, walk-l2, walk-r1, walk-r2, door,
//                           front-1…front-3. Shots: wide, garden, walk, door. Part `bell.ring` swings the bell.
//   SETS["monk-cell"]       a monk's small stone cell: plank bed, writing desk with a book and a candle, shelf, stool,
//                           a crucifix (or with `style: east` an icon and its lamp). Marks: monk (sitting at the desk: a `monk-…-writing` figure), monk-stand, pray,
//                           visitor, door. Shots: wide, desk, pray.
//   SETS.village            a village far away with a small mission chapel, a well and a clearing to teach in.
//                           Option `land`: europe (default), africa, asia, americas, north. Marks: teacher, v1…v8
//                           (listeners), well, chapel-door, path-a, path-b. Shots: wide, teacher, crowd, chapel.
//   SETS["family-bedroom"]  a bedroom in a Catholic home: bed, crucifix over it, nightstand and lamp, holy picture,
//                           rosary, dresser, bookcase, window, rug. Options: `night`, `sick: true` (a small table with a
//                           white cloth, a candle and a cross, for the anointing of the sick). Marks: bed (on the
//                           mattress; use a lying figure), priest, bedside, bedside-2, foot, door. Shots: wide, bed,
//                           bedside, table.
//   SETS.heaven             clouds, the open golden gate and the light beyond it (God is not drawn). Marks: center,
//                           arrive, saint-l1…saint-l4, saint-r1…saint-r4, angel-l, angel-r (on cloud pillars by the
//                           gate). Shots: wide, gate, saints, up. Part `heaven.glory` brightens the light.
(function (root) {
  "use strict";
  const { SETS, PROPS, furnish } = root.LessonCore, fineLayer = (V) => root.LessonCore.voxels.fineLayer(V);
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
    m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  const sun = (THREE, scene, color, power, at, to, r = 8) => {
    const key = new THREE.DirectionalLight(color, power); key.position.set(...at); key.target.position.set(...to); scene.add(key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 26 }); key.shadow.bias = -0.002; key.shadow.normalBias = 0.03;
    scene.add(key); return key;
  };
  const stars = (THREE, scene, n) => { const m = new THREE.MeshBasicMaterial({ color: "#fff6d8" }); for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), m); s.position.set((hash(i, 21) - 0.5) * 50, 5 + hash(i, 22) * 10, -22 - hash(i, 23) * 3); s.scale.setScalar(0.6 + hash(i, 24) * 1.2); scene.add(s); } };
  const cross = (box, x, y, z, s = 1, color = "#c8a04a", east = false, o = {}) => {
    box(0.07 * s, 0.7 * s, 0.07 * s, color, x, y + 0.35 * s, z, o); box(0.4 * s, 0.07 * s, 0.07 * s, color, x, y + 0.48 * s, z + 0.001, o);
    if (east) { box(0.2 * s, 0.06 * s, 0.07 * s, color, x, y + 0.62 * s, z + 0.001, o); box(0.26 * s, 0.06 * s, 0.07 * s, color, x, y + 0.2 * s, z + 0.001, { ...o, rz: -0.35 }); }
  };
  const STONE = ["#c8bca4", "#bcb098", "#d2c6ae", "#b4a890"], TILE = ["#b8623a", "#a85632", "#c06e44"];

  // ───────── the cloister of a monastery ─────────
  SETS.monastery = function (THREE, scene, opts = {}) {
    const east = opts.style === "east", night = !!opts.night;
    scene.background = new THREE.Color(night ? "#101638" : "#a8d0f0"); scene.fog = new THREE.Fog(night ? "#101638" : "#cfe0f0", 22, 55);
    if (night) stars(THREE, scene, 70);
    const box = boxer(THREE, scene), GX = 3.2, GZ0 = -6.0, GZ1 = 0.2, W = 1.5, cz = (GZ0 + GZ1) / 2;
    box(30, 0.1, 30, "#8a9a6a", 0, -0.06, -4, { cast: false });
    // the garden: grass, cross paths, a well, four herb beds, a little tree
    box(2 * GX, 0.02, GZ1 - GZ0, "#7aa858", 0, 0, cz, { cast: false });
    box(0.8, 0.012, GZ1 - GZ0, "#d8c8a0", 0, 0.012, cz, { cast: false }); box(2 * GX, 0.012, 0.8, "#d4c49c", 0, 0.013, cz, { cast: false });
    box(1.0, 0.5, 1.0, STONE[0], 0, 0.25, cz); box(0.76, 0.02, 0.76, "#3a5a7a", 0, 0.5, cz, { cast: false });
    for (const sx of [-1, 1]) box(0.1, 1.2, 0.1, "#6a4a2a", sx * 0.5, 0.6, cz); box(1.2, 0.1, 0.14, "#6a4a2a", 0, 1.22, cz); box(0.16, 0.18, 0.16, "#8a6a4a", 0, 0.82, cz); box(0.02, 0.34, 0.02, "#3a3028", 0, 1.03, cz, { cast: false });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const bx = sx * 1.8, bz = cz + sz * 1.75;
      box(1.9, 0.14, 1.5, "#8a6a4a", bx, 0.07, bz); box(1.7, 0.04, 1.3, "#5a4430", bx, 0.15, bz, { cast: false });
      for (let i = 0; i < 12; i++) { const x = bx - 0.7 + (i % 4) * 0.46, z = bz - 0.45 + Math.floor(i / 4) * 0.45; box(0.16, 0.18 + hash(i, sx + 3) * 0.14, 0.16, i % 3 ? "#4f8a44" : "#6aa050", x, 0.25, z); if ((i + sx + sz) % 3 === 0) box(0.09, 0.09, 0.09, ["#b07ad0", "#f0d060", "#ffffff", "#e8574a"][(i + sz + 2) % 4], x, 0.4, z, { cast: false }); }
    }
    // the covered walk on three sides: a low wall, columns, round-cornered arches, a tiled lean-to roof, a back wall
    const arcade = (x0, z0, x1, z1, n) => {
      const alongX = z0 === z1, len = alongX ? x1 - x0 : z1 - z0, step = len / n;
      for (let i = 0; i <= n; i++) { const x = alongX ? x0 + i * step : x0, z = alongX ? z0 : z0 + i * step; box(0.3, 0.12, 0.3, STONE[1], x, 0.46, z); box(0.2, 1.5, 0.2, "#e8e0d0", x, 1.25, z); box(0.3, 0.12, 0.3, STONE[1], x, 2.06, z); }
      for (let i = 0; i < n; i++) {
        const m = (i + 0.5) * step, x = alongX ? x0 + m : x0, z = alongX ? z0 : z0 + m;
        if (!(alongX && i === Math.floor(n / 2)) && !(!alongX && i === Math.floor(n / 2))) box(alongX ? step : 0.26, 0.4, alongX ? 0.26 : step, STONE[i % 4], x, 0.2, z);   // the low wall, open at the middle arch
        box(alongX ? step : 0.3, 0.5, alongX ? 0.3 : step, STONE[2], x, 2.37, z, { recv: false });
        for (const s of [-1, 1]) box(alongX ? 0.2 : 0.3, 0.2, alongX ? 0.3 : 0.2, STONE[2], alongX ? x + s * (step / 2 - 0.2) : x, 2.02, alongX ? z : z + s * (step / 2 - 0.2), { recv: false });
      }
    };
    arcade(-GX, GZ0, GX, GZ0, 4); arcade(-GX, GZ0, -GX, GZ1, 4); arcade(GX, GZ0, GX, GZ1, 4);
    const OX = GX + W, OZ = GZ0 - W;
    box(2 * OX + 0.3, 0.04, W + 0.3, "#b8ac98", 0, 0.0, GZ0 - W / 2, { cast: false }); for (const sx of [-1, 1]) box(W, 0.04, GZ1 - GZ0, "#b8ac98", sx * (GX + W / 2), 0.0, cz, { cast: false });   // the paved walk
    for (const sx of [-1, 1]) { box(0.3, 3.2, GZ1 - OZ, "#e0d4bc", sx * (OX + 0.15), 1.6, (GZ1 + OZ) / 2, { recv: false }); for (let k = 0; k < 4; k++) box(W / 4 + 0.12, 0.08, GZ1 - GZ0 + 0.2, TILE[k % 3], sx * (GX - 0.1 + (k + 0.5) * (W + 0.2) / 4), 2.68 + k * 0.1, cz, { cast: false, recv: false }); }
    for (let k = 0; k < 4; k++) box(2 * OX, 0.08, W / 4 + 0.12, TILE[k % 3], 0, 2.68 + k * 0.1, GZ0 + 0.1 - (k + 0.5) * (W + 0.2) / 4, { cast: false, recv: false });
    // the church behind: its wall, a door, a round window, and the tower or the dome
    box(2 * OX + 0.6, 5.2, 0.4, "#e8dcc4", 0, 2.6, OZ - 0.2, { recv: false });
    box(1.1, 1.9, 0.06, "#5e3a1e", 0, 0.95, OZ + 0.03, { cast: false, recv: false }); box(1.4, 0.2, 0.1, STONE[1], 0, 2.0, OZ + 0.04, { cast: false, recv: false }); box(0.06, 0.06, 0.04, "#c8a04a", 0.36, 0.95, OZ + 0.08, { cast: false });
    box(0.8, 0.8, 0.06, night ? "#ffc870" : "#4a6a9a", 0, 4.0, OZ + 0.03, { cast: false, recv: false, ...(night ? { emissive: new THREE.Color("#ffb050"), emissiveIntensity: 0.8 } : {}) }); box(0.08, 0.8, 0.07, STONE[1], 0, 4.0, OZ + 0.04, { cast: false, recv: false }); box(0.8, 0.08, 0.07, STONE[1], 0, 4.0, OZ + 0.041, { cast: false, recv: false });
    for (let k = 0; k < 5; k++) box(2 * OX + 0.8 - k * 0.1, 0.16, 2.6 - k * 0.5, TILE[k % 3], 0, 5.28 + k * 0.16, OZ - 1.2, { cast: false, recv: false });
    const tx = 3.4, tz = OZ - 1.4; let bell = null;
    if (east) {
      box(1.6, 1.2, 1.6, "#e8dcc4", 0, 6.4, OZ - 1.3, { recv: false });
      for (const [w, y] of [[1.5, 7.1], [1.9, 7.4], [2.0, 7.75], [1.7, 8.1], [1.2, 8.4], [0.7, 8.68], [0.3, 8.92]]) box(w, 0.36, w, "#d8a838", 0, y, OZ - 1.3, { recv: false, emissive: new THREE.Color("#4a3608") });
      cross(box, 0, 9.05, OZ - 1.3, 1.6, "#e8c860", true, { cast: false, recv: false });
    } else {
      box(1.7, 7.4, 1.7, "#e0d4bc", tx, 3.7, tz, { recv: false }); box(1.9, 0.2, 1.9, STONE[1], tx, 6.0, tz, { recv: false });
      box(0.8, 1.0, 0.06, "#2a2018", tx, 6.75, tz + 0.86, { cast: false, recv: false });
      bell = new THREE.Group(); bell.position.set(tx, 7.2, tz + 0.9); scene.add(bell); const bb = boxer(THREE, bell); bb(0.36, 0.3, 0.2, "#c8a04a", 0, -0.3, 0, { emissive: new THREE.Color("#3a2a08") }); bb(0.46, 0.12, 0.24, "#b8902a", 0, -0.5, 0); bb(0.06, 0.2, 0.06, "#6a4a2a", 0, -0.1, 0);
      for (let k = 0; k < 4; k++) box(2.0 - k * 0.5, 0.36, 2.0 - k * 0.5, TILE[k % 3], tx, 7.58 + k * 0.36, tz, { recv: false });
      cross(box, tx, 8.9, tz, 1.3, "#c8a04a", false, { cast: false, recv: false });
    }
    for (const x of [-8, 8]) for (let k = 0; k < 3; k++) { box(0.3, 1.6, 0.3, "#5a4430", x + k * 1.6 * Math.sign(x), 0.8, -3 - k * 3); box(1.0, 3.2, 1.0, "#3f6a44", x + k * 1.6 * Math.sign(x), 3.0, -3 - k * 3); }   // cypresses outside
    scene.add(new THREE.HemisphereLight(night ? "#a8b0e0" : "#f0f6ff", night ? "#4a4a58" : "#a8a888", night ? 0.6 : 0.84));
    const fill = new THREE.PointLight(night ? "#c8d0ff" : "#fff0d8", 0.45, 16, 1.2); fill.position.set(0, 3, 4); scene.add(fill);
    sun(THREE, scene, night ? "#c8d0ff" : "#fff4d8", night ? 0.3 : 0.58, [1.5, 11, 3], [0, 0, cz], 9);
    let ring = 0;
    const wl = -(GX + W / 2), wr = GX + W / 2;
    return {
      marks: {
        well: { pos: [1.2, 0, cz + 0.2], face: -0.6 },
        "garden-1": { pos: [-1.8, 0, cz + 0.0], face: 0.4 }, "garden-2": { pos: [0, 0, cz - 1.7], face: 0 }, "garden-3": { pos: [-0.2, 0, cz + 1.8], face: 0 }, "garden-4": { pos: [2.6, 0, cz + 0.0], face: -0.4 },
        "walk-l1": { pos: [wl, 0, -4.4], face: 0 }, "walk-l2": { pos: [wl, 0, -1.4], face: 0 }, "walk-r1": { pos: [wr, 0, -4.4], face: 0 }, "walk-r2": { pos: [wr, 0, -1.4], face: 0 },
        door: { pos: [0, 0, OZ + 0.8], face: 0 },
        "front-1": { pos: [-1.5, 0, 1.3], face: Math.PI }, "front-2": { pos: [0, 0, 1.5], face: Math.PI }, "front-3": { pos: [1.5, 0, 1.3], face: Math.PI },
      },
      solids: [[0, cz, 1.2, 1.0, 1.2], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => [sx * 1.8, cz + sz * 1.75, 1.9, 1.5, 0.4]), [-GX, cz - 1.6, 0.3, 2.9, 0.4], [-GX, cz + 2.4, 0.3, 1.4, 0.4], [GX, cz - 1.6, 0.3, 2.9, 0.4], [GX, cz + 2.4, 0.3, 1.4, 0.4], [-2.0, GZ0, 2.4, 0.3, 0.4], [2.0, GZ0, 2.4, 0.3, 0.4]],
      solidNames: ["the well", ...Array(4).fill("an herb bed"), ...Array(6).fill("the low wall")],
      shots: {
        wide: { pos: [0.6, 4.4, 9.4], look: [0, 2.6, -4.0] },
        garden: { pos: [0.5, 2.6, 2.6], look: [0, 0.6, -3.2] },
        walk: { pos: [wl + 0.3, 2.1, 3.6], look: [wl, 1.0, -5.0] },
        door: { pos: [1.7, 1.9, -3.2], look: [0, 1.2, OZ] },
      },
      parts: { "bell.ring": { fade: 0.5, set(k) { ring = k; } } },
      tick(t, idle) { if (bell) bell.rotation.x = ring * Math.sin(idle * 5.5) * 0.5; },
    };
  };

  // ───────── a monk's cell ─────────
  SETS["monk-cell"] = function (THREE, scene, opts = {}) {
    const east = opts.style === "east", night = opts.night !== false;
    scene.background = new THREE.Color(night ? "#0c1230" : "#a8cdee");
    const box = boxer(THREE, scene), HX = 2.3, WZ = -1.9, H = 2.7, WALL = "#cfc4ac";
    for (let i = -3; i < 3; i++) for (let j = -2; j < 3; j++) box(0.8, 0.1, 0.8, (i + j) & 1 ? "#9c8c74" : "#a8987e", i * 0.8 + 0.4, -0.05, j * 0.8 + 0.2, { cast: false });
    // the back wall with one small window; side walls; rough stones; beams
    const wx = 0.2, WW = 0.6, S0 = 1.4, S1 = 2.1;
    box(wx - WW / 2 + HX + 0.15, H, 0.3, WALL, (wx - WW / 2 - HX - 0.15) / 2, H / 2, WZ, { recv: false }); box(HX + 0.15 - wx - WW / 2, H, 0.3, WALL, (HX + 0.15 + wx + WW / 2) / 2, H / 2, WZ, { recv: false });
    box(WW, S0, 0.3, WALL, wx, S0 / 2, WZ, { recv: false }); box(WW, H - S1, 0.3, WALL, wx, (H + S1) / 2, WZ, { recv: false }); box(WW + 0.14, 0.06, 0.36, "#b8ac94", wx, S0 + 0.03, WZ + 0.01, { recv: false });
    box(0.05, S1 - S0, 0.05, "#3a3028", wx, (S0 + S1) / 2, WZ, { cast: false }); box(WW, 0.05, 0.05, "#3a3028", wx, (S0 + S1) / 2, WZ, { cast: false });
    {   // outside the window: hills behind hills, dark trees, and by night a round moon and stars
      const V = 0.05, L = fineLayer(V), HI = night ? ["#1c2650", "#151d42", "#0f1634"] : ["#a9c8a4", "#8ab878", "#6fa65c"];
      for (let k = 0; k < 3; k++) for (let x = -50; x <= 50; x++) { const top = Math.round(29 - k * 3.4 + Math.sin(x * (0.11 + k * 0.05) + k * 2.1) * (2.6 - k * 0.5) + (k === 2 && ((x % 7) + 7) % 7 < 3 ? 3 - Math.abs((((x % 7) + 7) % 7) - 1) : 0)); for (let y = 12; y <= top; y++) L.set(x, y, k, y === top && !night ? "#d4e4a8" : HI[k]); }
      if (night) { for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (Math.hypot(x, y) < 4.2) L.set(x + 7, y + 39, -2, hash(x >> 1, y >> 1) > 0.8 ? "#d8dcf0" : "#f4f4ff"); for (let i = 0; i < 46; i++) L.set(Math.round((hash(i, 71) - 0.5) * 90), 31 + Math.round(hash(i, 72) * 24), -2, i % 4 ? "#aab4e0" : "#fff6d8"); }
      else for (const [x, y, w] of [[-14, 40, 7], [8, 37, 9]]) for (let a = -w; a <= w; a++) for (let c = -2; c <= 2; c++) if ((a / w) ** 2 + (c / 2.4) ** 2 < 1) L.set(x + a, y + c, -2, "#ffffff");
      const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true }); m.position.set(wx, 0, WZ - 1.6); m.userData.ignoreBounds = true; scene.add(m);
    }
    box(0.3, H, 4.6, "#c4b8a0", -HX - 0.15, H / 2, 0.2, { recv: false }); box(0.3, H, 4.6, "#c4b8a0", HX + 0.15, H / 2, 0.2, { recv: false });
    for (let i = 0; i < 40; i++) { const x = -HX + 0.2 + hash(i, 53) * (2 * HX - 0.4), y = 0.1 + hash(i, 54) * (H - 0.3); if (Math.abs(x - wx) < 0.6 && y > S0 - 0.2 && y < S1 + 0.2 || Math.abs(x + 0.9) < 0.45 && y > 1.2 && y < 2.3) continue; box(0.24 + hash(i, 51) * 0.3, 0.14 + hash(i, 52) * 0.12, 0.05, STONE[i % 4], x, y, i * 0.0005 - 0.01 + WZ + 0.16, { cast: false, recv: false }); }
    for (let i = 0; i < 4; i++) box(2 * HX, 0.14, 0.16, "#5e3a1e", 0, H - 0.07, -1.5 + i * 0.95, { cast: false, recv: false }); box(2 * HX + 0.3, 0.1, 4.6, "#8a7a5a", 0, H + 0.05, 0.2, { cast: false, recv: false });
    // the plank bed along the left wall, with a straw mattress, a gray blanket and a small pillow
    const bx = -1.75;
    box(0.86, 0.1, 2.0, "#7a4e2c", bx, 0.34, -0.6); for (const dz of [-0.9, 0.9]) for (const dx of [-0.36, 0.36]) box(0.1, 0.3, 0.1, "#5e3a1e", bx + dx, 0.15, -0.6 + dz);
    box(0.8, 0.1, 1.9, "#d8c890", bx, 0.44, -0.6); box(0.82, 0.05, 1.2, "#8a8a92", bx, 0.51, -0.3); box(0.5, 0.09, 0.3, "#e8e0d0", bx, 0.535, -1.35);
    // the cross (or the icon with its lamp) on the back wall, and a prayer mat under it
    if (east && PROPS["theotokos-icon"]) {   // a real icon in a gold frame (the old one had a blank square for a face)
      const g = PROPS["theotokos-icon"](THREE, { spec: { v: 0.0125 } }).group, b = new THREE.Box3().setFromObject(g), w = (b.max.x - b.min.x) / 2 + 0.03, h = (b.max.y - b.min.y) / 2 + 0.03, F = fineLayer(0.02);
      F.box(-w, -h, -0.04, w, h, 0, (x, y) => ["#c8a04a", "#d8b25a", "#b88f3c"][Math.floor(hash(x, y) * 3)]); const o = new THREE.Group(); g.position.set(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, -b.min.z); o.add(F.mesh(THREE), g); o.position.set(-0.9, 1.8, WZ + 0.2); scene.add(o); furnish.lampada(THREE, scene, -0.9, 1.22, WZ + 0.4);
    }
    else if (east) { box(0.5, 0.64, 0.04, "#c8a04a", -0.9, 1.75, WZ + 0.17, { cast: false, emissive: new THREE.Color("#3a2a08") }); box(0.4, 0.54, 0.02, "#7a2a2a", -0.9, 1.75, WZ + 0.19, { cast: false }); box(0.18, 0.18, 0.02, "#e2b085", -0.9, 1.86, WZ + 0.2, { cast: false }); box(0.26, 0.2, 0.02, "#2f4a8a", -0.9, 1.63, WZ + 0.2, { cast: false }); furnish.lampada(THREE, scene, -0.9, 1.3, WZ + 0.4); }
    else { box(0.1, 0.9, 0.06, "#4a3420", -0.9, 1.75, WZ + 0.18, { cast: false }); box(0.56, 0.1, 0.06, "#4a3420", -0.9, 1.95, WZ + 0.181, { cast: false }); }
    box(0.8, 0.02, 0.6, "#8a6a4a", -0.9, 0.01, -1.2, { cast: false });
    // the writing desk against the right wall: an open book, a candle, an inkpot and a quill; a stool; a shelf of books
    const dx = HX - 0.36;
    const DT = 0.66; box(0.6, 0.06, 1.2, "#7a4e2c", dx, DT - 0.03, -0.5); for (const z of [-0.52, 0.52]) for (const x of [-0.24, 0.24]) box(0.07, DT - 0.06, 0.07, "#5e3a1e", dx + x, (DT - 0.06) / 2, -0.5 + z);
    box(0.34, 0.03, 0.5, "#f0e8d0", dx - 0.02, DT + 0.015, -0.45, { cast: false }); box(0.34, 0.012, 0.02, "#8a2a32", dx - 0.02, DT + 0.032, -0.45, { cast: false });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) box(0.22, 0.004, 0.012, "#5a5048", dx - 0.02, DT + 0.033, -0.45 + s * (0.06 + i * 0.035), { cast: false });
    box(0.07, 0.2, 0.07, "#f0e8d0", dx + 0.12, DT + 0.1, -0.95); const flame = box(0.035, 0.07, 0.035, "#ffb347", dx + 0.12, DT + 0.23, -0.95, { cast: false, emissive: new THREE.Color("#ff9a2a") }); box(0.14, 0.03, 0.14, "#a8623a", dx + 0.12, DT + 0.015, -0.95);
    box(0.08, 0.08, 0.08, "#2a2a34", dx + 0.14, DT + 0.04, -0.05); box(0.015, 0.24, 0.015, "#f0e8d8", dx + 0.14, DT + 0.18, -0.05, { rz: 0.4, cast: false });
    const cl = new THREE.PointLight("#ffc880", night ? 0.9 : 0.4, 6, 1.4); cl.position.set(dx - 0.1, 1.3, -0.8); scene.add(cl);
    const SX = dx - 0.6, SH = 0.5; furnish.stool(THREE, scene, SX, -0.5, { h: SH, w: 0.4 });
    furnish.shelf(THREE, scene, 1.25, 1.75, WZ + 0.155, 0.9, { seed: 4, things: false });
    box(0.4, 0.5, 0.4, "#a8623a", -HX + 0.4, 0.25, 1.4); box(0.24, 0.1, 0.24, "#8a4a2a", -HX + 0.4, 0.55, 1.4);   // a water jar
    box(0.04, 0.5, 0.04, "#3a3028", -HX + 0.03, 1.5, 1.0, { cast: false }); box(0.05, 0.6, 0.5, "#4a4038", -HX + 0.06, 1.2, 1.0, { cast: false });   // a cloak on a peg
    scene.add(new THREE.HemisphereLight(night ? "#b8b4e0" : "#fff2dc", "#6a5a48", night ? 0.62 : 0.85));
    const fill = new THREE.PointLight("#ffd8a8", 0.45, 7, 1.3); fill.position.set(0, 1.8, 2.6); scene.add(fill);
    sun(THREE, scene, night ? "#ffd8a8" : "#fff0d0", night ? 0.25 : 0.42, [0.4, 7, 2.2], [0, 0, -0.4], 4);
    return {
      marks: {
        monk: { pos: [SX, SH, -0.5], face: Math.PI / 2 },                     // on the stool at the desk: use a `monk-…-writing` figure (sitting, hands forward)
        "monk-stand": { pos: [dx - 1.0, 0, 0.6], face: Math.PI / 2 },
        pray: { pos: [-0.7, 0, -0.9], face: Math.PI - 0.2 },                  // before the cross
        visitor: { pos: [-0.4, 0, 0.2], face: 0.9 }, door: { pos: [0.3, 0, 2.0], face: Math.PI },
      },
      solids: [[bx, -0.6, 0.86, 2.0, 0.6], [dx, -0.5, 0.6, 1.2, 0.8], [SX, -0.5, 0.4, 0.4, 0.5], [-HX + 0.4, 1.4, 0.4, 0.4, 0.6]],
      solidNames: ["the bed", "the desk", "the stool", "the water jar"],
      shots: {
        wide: { pos: [0.1, 2.0, 5.0], look: [0, 0.95, -0.9] },
        desk: { pos: [1.95, 1.6, 1.5], look: [dx - 0.55, 0.85, -0.6] },
        pray: { pos: [0.9, 1.7, 2.2], look: [-0.9, 1.1, -1.6] },
      },
      tick(t, idle) { flame.scale.y = 1 + Math.sin(idle * 10) * 0.2; cl.intensity = (night ? 0.9 : 0.4) + Math.sin(idle * 8) * 0.05; },
    };
  };

  // ───────── a village far away ─────────
  const LANDS = {
    europe: { sky: "#a8d0f0", ground: "#7aa858", path: "#c8b890", wall: ["#e8dcc0", "#e0d0b0", "#ecdcc8"], roof: ["#b8623a", "#a85632", "#8a6a3a"], trim: "#5e3a1e", light: "#fff4d8" },
    africa: { sky: "#f0d8a0", ground: "#c88a52", path: "#d8a870", wall: ["#b87a4a", "#a86c40", "#c08652"], roof: ["#c8a858", "#b89848", "#d4b468"], trim: "#5e3a1e", light: "#ffe8b8" },
    asia: { sky: "#b8dcec", ground: "#6aa860", path: "#b8a888", wall: ["#8a5a36", "#7a4e2c", "#946440"], roof: ["#4a5a6a", "#3e4e5e", "#566676"], trim: "#a8202c", light: "#fff4e0" },
    americas: { sky: "#9cc8f0", ground: "#d8b888", path: "#e8cca0", wall: ["#d8a070", "#c89464", "#e0ac7c"], roof: ["#c89464", "#b88858", "#d09c6c"], trim: "#6a4a2a", light: "#fff0d0" },
    north: { sky: "#c8d8ec", ground: "#eef2f8", path: "#d8dee8", wall: ["#7a5232", "#6a462a", "#84583a"], roof: ["#f4f6fa", "#e8ecf4", "#ffffff"], trim: "#4a3018", light: "#f0f4ff" },
  };
  SETS.village = function (THREE, scene, opts = {}) {
    const land = LANDS[opts.land] ? opts.land : "europe", L = LANDS[land];
    scene.background = new THREE.Color(L.sky); scene.fog = new THREE.Fog(L.sky, 22, 55);
    const box = boxer(THREE, scene);
    const mesh = (geo, color, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = o.recv ?? false; scene.add(m); return m; };
    box(50, 0.1, 40, L.ground, 0, -0.05, -6, { cast: false });
    box(3.0, 0.012, 14, L.path, 0.4, 0.006, -1, { cast: false, ry: 0.15 }); box(9, 0.012, 3.4, L.path, 1.0, 0.007, -1.2, { cast: false });
    for (let i = 0; i < 9; i++) box(8, 1.2 + hash(i, 5) * 2.4, 2, land === "north" ? "#dfe6f0" : land === "africa" ? "#c8a070" : land === "americas" ? "#c89870" : "#7a9a6a", -30 + i * 7.5, 0.6, -24 - hash(i, 6) * 2, { cast: false, recv: false });
    // one house of this land
    const house = (x, z, i, s = 1) => {
      const w = 2.2 * s, d = 2.0 * s, wall = L.wall[i % 3];
      if (land === "africa") {                                             // a round hut with a thatch cone
        mesh(new THREE.CylinderGeometry(1.15 * s, 1.15 * s, 1.5 * s, 14), wall, x, 0.75 * s, z); mesh(new THREE.ConeGeometry(1.6 * s, 1.5 * s, 14), L.roof[i % 3], x, 2.2 * s, z);
        box(0.6 * s, 1.1 * s, 0.1, "#2a1a10", x, 0.55 * s, z + 1.13 * s, { cast: false, recv: false }); return;
      }
      const stilt = land === "asia" ? 0.4 : 0, h = (land === "americas" ? 2.0 : 1.7) * s;
      if (stilt) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.14, stilt, 0.14, L.trim, x + a * (w / 2 - 0.1), stilt / 2, z + b * (d / 2 - 0.1));
      box(w, h, d, wall, x, stilt + h / 2, z, { recv: false });
      box(0.6 * s, 1.2 * s, 0.05, land === "asia" ? L.trim : "#4a2c1a", x - 0.3 * s, stilt + 0.6 * s, z + d / 2 + 0.02, { cast: false, recv: false });
      box(0.4 * s, 0.4 * s, 0.05, "#3a3028", x + 0.6 * s, stilt + 1.05 * s, z + d / 2 + 0.02, { cast: false, recv: false });
      if (stilt) for (let k = 0; k < 2; k++) box(0.7, 0.14, 0.3, L.trim, x - 0.3 * s, 0.07 + k * 0.16, z + d / 2 + 0.5 - k * 0.3);
      const top = stilt + h;
      if (land === "americas") {                                           // adobe: a flat roof, beam ends, a ladder
        box(w + 0.1, 0.2, d + 0.1, L.roof[i % 3], x, top + 0.1, z, { recv: false }); for (let k = 0; k < 4; k++) box(0.1, 0.1, 0.3, L.trim, x - w / 2 + 0.3 + k * (w - 0.6) / 3, top - 0.2, z + d / 2 + 0.12);
        for (const a of [-0.14, 0.14]) box(0.05, 2.3, 0.05, L.trim, x + w / 2 - 0.4 + a, 1.1, z + d / 2 + 0.3, { rx: 0.22 }); for (let k = 0; k < 5; k++) box(0.34, 0.04, 0.04, L.trim, x + w / 2 - 0.4, 0.3 + k * 0.42, z + d / 2 + 0.52 - k * 0.095);
        return;
      }
      if (land === "europe") { for (const a of [-1, 0, 1]) box(0.08, h, 0.03, L.trim, x + a * (w / 2 - 0.04), h / 2, z + d / 2 + 0.012, { cast: false, recv: false }); box(w, 0.08, 0.03, L.trim, x, h * 0.62, z + d / 2 + 0.013, { cast: false, recv: false }); box(0.3, 0.9, 0.3, "#a89888", x + w / 4, top + 1.0, z - 0.2); }
      if (land === "north") for (let k = 0; k < 5; k++) box(w + 0.02, 0.03, 0.02, "#4a3018", x, 0.2 + k * 0.33 * s, z + d / 2 + 0.012, { cast: false, recv: false });
      const steps = land === "asia" ? 4 : 5, over = land === "asia" ? 0.7 : 0.3;
      for (let k = 0; k < steps; k++) box(w + over - k * 0.04, 0.2 * s, (d + over) * (1 - k / steps), land === "north" && k < steps - 1 ? L.roof[k % 3] : L.roof[(i + k) % 3], x, top + 0.1 * s + k * 0.2 * s, z, { recv: false });
      if (land === "asia") for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.3, 0.12, 0.3, L.roof[1], x + a * (w + over) / 2, top + 0.24, z + b * (d + over) / 2, { recv: false });   // upturned corners
    };
    [[-6.4, -4.6, 1], [-3.2, -6.4, 1.1], [0.6, -7.2, 1], [-7.4, -0.6, 0.95]].forEach(([x, z, s], i) => house(x, z, i, s));
    // the mission chapel on the right: this land's walls, a gable roof, a cross, a little bell
    const cx = 5.6, cz = -4.6;
    box(2.8, 2.6, 3.6, L.wall[0], cx, 1.3, cz, { recv: false }); for (let k = 0; k < 6; k++) box(3.1 - k * 0.5, 0.22, 3.9, L.roof[k % 3], cx, 2.7 + k * 0.22, cz, { recv: false });
    box(0.9, 1.6, 0.05, "#4a2c1a", cx, 0.8, cz + 1.83, { cast: false, recv: false }); box(0.5, 0.5, 0.05, "#3a5a8a", cx, 2.15, cz + 1.83, { cast: false, recv: false });
    box(0.7, 0.8, 0.7, L.wall[1], cx, 4.3, cz + 1.3, { recv: false }); box(0.2, 0.2, 0.2, "#c8a04a", cx, 4.3, cz + 1.68, { cast: false }); box(0.9, 0.14, 0.9, L.roof[0], cx, 4.77, cz + 1.3, { recv: false });
    cross(box, cx, 4.84, cz + 1.3, 1.3, land === "north" ? "#4a3018" : "#5e3a1e", false, { recv: false });
    // the well, and this land's trees and small things
    const wx = -3.6, wz = -2.2;
    box(1.0, 0.5, 1.0, land === "africa" || land === "americas" ? "#b89a7a" : "#b0a898", wx, 0.25, wz); box(0.76, 0.02, 0.76, "#3a5a7a", wx, 0.5, wz, { cast: false }); for (const s of [-1, 1]) box(0.1, 1.2, 0.1, L.trim, wx + s * 0.5, 0.6, wz); box(1.2, 0.1, 0.14, L.trim, wx, 1.22, wz); box(0.2, 0.2, 0.2, "#8a6a4a", wx + 0.8, 0.1, wz + 0.5);
    const tree = (x, z, s) => {
      if (land === "africa") { box(0.26 * s, 1.8 * s, 0.26 * s, "#6a4a30", x, 0.9 * s, z); box(2.6 * s, 0.3 * s, 2.0 * s, "#7a9a4a", x, 1.95 * s, z); box(1.6 * s, 0.24 * s, 1.2 * s, "#8aa858", x + 0.2, 2.2 * s, z); }
      else if (land === "americas") { box(0.34 * s, 1.6 * s, 0.34 * s, "#5a8a4a", x, 0.8 * s, z); box(0.5 * s, 0.2 * s, 0.2 * s, "#5a8a4a", x + 0.4 * s, 0.8 * s, z); box(0.2 * s, 0.6 * s, 0.2 * s, "#5a8a4a", x + 0.56 * s, 1.1 * s, z); box(0.4 * s, 0.2 * s, 0.2 * s, "#5a8a4a", x - 0.36 * s, 1.0 * s, z); box(0.2 * s, 0.4 * s, 0.2 * s, "#5a8a4a", x - 0.48 * s, 1.2 * s, z); }
      else if (land === "asia") { for (let k = 0; k < 5; k++) { const a = x + (hash(k, 3) - 0.5) * 0.6, b = z + (hash(k, 4) - 0.5) * 0.6, h = (2.2 + hash(k, 5) * 1.2) * s; box(0.09, h, 0.09, k % 2 ? "#7aa84a" : "#6a9a40", a, h / 2, b); box(0.5, 0.14, 0.3, "#5a9a48", a + 0.1, h, b); box(0.4, 0.12, 0.3, "#6aa850", a - 0.15, h * 0.8, b); } }
      else if (land === "north") { box(0.24 * s, 0.8 * s, 0.24 * s, "#5a4430", x, 0.4 * s, z); for (let k = 0; k < 4; k++) { box((1.6 - k * 0.38) * s, 0.5 * s, (1.6 - k * 0.38) * s, "#2f5a3a", x, (0.9 + k * 0.5) * s, z); box((1.4 - k * 0.38) * s, 0.08 * s, (1.4 - k * 0.38) * s, "#f4f6fa", x, (1.18 + k * 0.5) * s, z, { cast: false }); } }
      else { box(0.3 * s, 1.3 * s, 0.3 * s, "#6a4a30", x, 0.65 * s, z); box(1.6 * s, 1.0 * s, 1.6 * s, "#4f8a44", x, 1.8 * s, z); box(1.0 * s, 0.6 * s, 1.0 * s, "#5a9a4e", x + 0.1, 2.5 * s, z); }
    };
    [[-9.6, -5.6, 1.1], [3.0, -8.4, 1.2], [8.6, -1.4, 1], [-5.4, 2.2, 0.9], [9.4, -7.4, 1.1]].forEach(([x, z, s]) => tree(x, z, s));
    if (land === "north") for (let i = 0; i < 30; i++) box(0.5 + hash(i, 1) * 0.8, 0.1 + hash(i, 2) * 0.14, 0.5 + hash(i, 3) * 0.6, "#ffffff", (hash(i, 4) - 0.5) * 22, 0.05, -9 + hash(i, 5) * 12 < -2.8 || -9 + hash(i, 5) * 12 > 0.9 ? -9 + hash(i, 5) * 12 : 2.6, { cast: false });
    else for (let i = 0; i < 40; i++) { const x = (hash(i, 11) - 0.5) * 20, z = -8 + hash(i, 12) * 11; if (Math.abs(x - 1) < 5 && z > -3.2 && z < 1) continue; box(0.07, 0.12 + hash(i, 13) * 0.1, 0.07, land === "africa" || land === "americas" ? "#b8a058" : "#4f8a44", x, 0.07, z, { cast: false }); }
    for (const [x, z] of [[-1.6, -4.4], [-1.0, -4.6]]) { box(0.36, 0.3, 0.36, "#b89a5a", x, 0.15, z); box(0.3, 0.06, 0.3, ["#e8574a", "#f0d060"][x < -1.2 ? 0 : 1], x, 0.33, z, { cast: false }); }   // baskets
    scene.add(new THREE.HemisphereLight("#f4f8ff", L.ground, land === "north" ? 0.74 : 0.84));
    const fill = new THREE.PointLight(L.light, 0.4, 16, 1.2); fill.position.set(0, 3, 4); scene.add(fill);
    sun(THREE, scene, L.light, land === "north" ? 0.46 : 0.58, [2, 11, 4], [0, 0, -2], 11);
    return {
      marks: {
        teacher: { pos: [-1.6, 0, -1.6], face: 1.0 },
        ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`v${i + 1}`, { pos: [0.5 + (i % 4) * 1.3 + (i >= 4 ? 0.6 : 0), 0, i < 4 ? -2.2 : -0.7], face: -1.2 }])),
        well: { pos: [wx + 0.2, 0, wz + 1.3], face: 0.3 }, "chapel-door": { pos: [cx - 0.1, 0, cz + 2.7], face: 0 },
        "path-a": { pos: [-1.2, 0, 3.0], face: Math.PI }, "path-b": { pos: [1.6, 0, -6.6], face: 0 },
      },
      solids: [[wx, wz, 1.2, 1.0, 1.2], [cx, cz, 2.8, 3.6, 3], [-6.4, -4.6, 2.3, 2.3, 2], [-3.2, -6.4, 2.5, 2.5, 2], [0.6, -7.2, 2.3, 2.3, 2], [-7.4, -0.6, 2.2, 2.2, 2]],
      solidNames: ["the well", "the chapel", ...Array(4).fill("a house")],
      shots: {
        wide: { pos: [1.0, 3.6, 8.8], look: [0.4, 1.9, -3.6] },
        teacher: { pos: [1.4, 1.7, 1.6], look: [-1.6, 0.9, -1.8] },
        crowd: { pos: [-1.6, 3.0, 2.8], look: [2.8, 0.5, -1.6] },
        chapel: { pos: [1.6, 2.4, 3.6], look: [5.4, 2.6, -4.2] },
      },
    };
  };

  // ───────── a bedroom in a Catholic home ─────────
  SETS["family-bedroom"] = function (THREE, scene, opts = {}) {
    const night = !!opts.night, sick = !!opts.sick;
    scene.background = new THREE.Color(night ? "#101638" : "#a8d4f4");
    const box = boxer(THREE, scene), HX = 3.3, WZ = -2.5, H = 3.0, WALL = opts.color || "#cfdcec", SKIRT = "#f4efe2";
    for (let i = 0; i < 26; i++) box(0.26, 0.04, 6, ["#a8824e", "#b08a56", "#9c7846", "#b4905c"][i % 4], -3.38 + i * 0.27, -0.02, 0.2, { cast: false });
    box(7, 0.02, 6, "#5f4524", 0, -0.06, 0.2, { cast: false });   // boards under them, so nothing outside shows through the cracks
    // the back wall with a real window; the side walls; skirting
    const wx = 1.35, WW = 1.1, S0 = 1.05, S1 = 2.25;
    box(wx - WW / 2 + HX + 0.15, H, 0.2, WALL, (wx - WW / 2 - HX - 0.15) / 2, H / 2, WZ - 0.1, { recv: false }); box(HX + 0.15 - wx - WW / 2, H, 0.2, WALL, (HX + 0.15 + wx + WW / 2) / 2, H / 2, WZ - 0.1, { recv: false });
    box(WW, S0, 0.2, WALL, wx, S0 / 2, WZ - 0.1, { recv: false }); box(WW, H - S1, 0.2, WALL, wx, (H + S1) / 2, WZ - 0.1, { recv: false });
    box(WW + 0.16, 0.06, 0.3, SKIRT, wx, S0, WZ - 0.02, { recv: false }); box(0.05, S1 - S0, 0.05, SKIRT, wx, (S0 + S1) / 2, WZ - 0.1, { cast: false }); box(WW, 0.05, 0.04, SKIRT, wx, (S0 + S1) / 2, WZ - 0.1, { cast: false });
    if (night) { box(0.2, 0.2, 0.04, "#eef0ff", wx + 0.25, 1.95, WZ - 5, { cast: false, recv: false, emissive: new THREE.Color("#eef0ff") }); }
    else { box(3, 0.5, 0.3, "#ffffff", wx + 0.3, 1.9, WZ - 5, { cast: false, recv: false, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.6 }); box(8, 1.2, 0.3, "#7aa858", wx, 0.3, WZ - 6, { cast: false, recv: false }); }
    box(0.2, H, 6, WALL, -HX - 0.1, H / 2, 0.2, { recv: false }); box(0.2, H, 6, WALL, HX + 0.1, H / 2, 0.2, { recv: false });
    box(2 * HX, 0.14, 0.03, SKIRT, 0, 0.07, WZ + 0.015, { cast: false, recv: false });
    furnish.curtains(THREE, scene, wx, WW, S0 - 0.1, S1 + 0.12, WZ + 0.06, { color: opts.curtains || "#5a7ab0" });
    // the bed, its head to the back wall: frame, mattress, pillow, a quilt of squares
    const bx = -1.2, bz = -1.25, BW = 1.5, BL = 2.3, TOP = 0.52;
    box(BW + 0.1, 1.1, 0.1, "#7a4b28", bx, 0.55, WZ + 0.06); box(BW + 0.1, 0.6, 0.1, "#7a4b28", bx, 0.3, bz + BL / 2 + 0.05); box(BW, 0.2, BL, "#6e4526", bx, 0.26, bz);
    box(BW - 0.04, 0.2, BL - 0.04, "#f4f1e8", bx, TOP - 0.1, bz); box(0.8, 0.1, 0.4, "#ffffff", bx, TOP + 0.04, bz - BL / 2 + 0.32);
    const QUILT = ["#c0473a", "#f0e8d0", "#3f6fb0", "#e8c060"];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) box(BW / 5, 0.035, 1.5 / 4, QUILT[(i + j * 2) % 4], bx - BW / 2 + (i + 0.5) * BW / 5, TOP + 0.016, bz - 0.1 + (j + 0.5) * 1.5 / 4 - 0.25, { cast: false });
    box(BW + 0.02, 0.3, 0.02, QUILT[0], bx, TOP - 0.13, bz + BL / 2 - 0.021, { cast: false });
    // over the bed: a crucifix; beside it a holy picture and family photos
    box(0.07, 0.5, 0.04, "#4a2f1c", bx, 1.95, WZ + 0.03, { cast: false }); box(0.32, 0.07, 0.04, "#4a2f1c", bx, 2.06, WZ + 0.031, { cast: false }); box(0.05, 0.2, 0.02, "#e8dcc0", bx, 2.0, WZ + 0.055, { cast: false }); box(0.2, 0.04, 0.02, "#e8dcc0", bx, 2.07, WZ + 0.056, { cast: false });
    furnish.holyPicture(THREE, scene, -2.65, 1.75, WZ + 0.005, { kind: "heart", w: 0.3 });
    furnish.photo(THREE, scene, 0.1, 1.8, WZ + 0.013, { seed: 3 }); furnish.photo(THREE, scene, 0.1, 1.45, WZ + 0.013, { w: 0.22, h: 0.26, seed: 5 });
    // the nightstand on the far side: a lamp, a rosary, a little book
    const nx = -2.6, nz = -2.15;
    box(0.56, 0.56, 0.44, "#7a4b28", nx, 0.28, nz); box(0.6, 0.04, 0.48, "#6e4526", nx, 0.58, nz); box(0.4, 0.16, 0.02, "#8a5a32", nx, 0.4, nz + 0.225, { cast: false }); box(0.06, 0.04, 0.03, "#c9a24a", nx, 0.4, nz + 0.24, { cast: false });
    furnish.tableLamp(THREE, scene, nx - 0.1, 0.6, nz - 0.04, { lit: night });
    furnish.rosary(THREE, scene, nx + 0.16, 0.602, nz + 0.1); box(0.16, 0.04, 0.22, "#2f4a7a", nx + 0.14, 0.62, nz - 0.1, { ry: 0.3 });
    // for the anointing of the sick: a small table with a white cloth, a candle, a cross and the oil
    let flame = null;
    if (sick) {
      const tx = 0.25, tz = -2.12;
      box(0.56, 0.04, 0.44, "#7a4b28", tx, 0.68, tz); for (const a of [-0.22, 0.22]) for (const b of [-0.16, 0.16]) box(0.05, 0.66, 0.05, "#6e4526", tx + a, 0.33, tz + b);
      box(0.6, 0.012, 0.48, "#ffffff", tx, 0.707, tz, { cast: false }); box(0.6, 0.18, 0.012, "#ffffff", tx, 0.62, tz + 0.245, { cast: false });
      box(0.06, 0.24, 0.06, "#f8f4e8", tx - 0.17, 0.83, tz); flame = box(0.03, 0.06, 0.03, "#ffb347", tx - 0.17, 0.98, tz, { cast: false, emissive: new THREE.Color("#ff9a2a") });
      cross(box, tx, 0.713, tz - 0.08, 0.5, "#c8a04a"); box(0.09, 0.1, 0.09, "#c8a04a", tx + 0.17, 0.763, tz + 0.04, { emissive: new THREE.Color("#3a2a08") }); box(0.05, 0.03, 0.05, "#b8902a", tx + 0.17, 0.828, tz + 0.04);
    }
    // the rest of the room: bookcase, dresser with a statue shelf above, toy chest, plant, rug, a chair, a clock
    furnish.bookcase(THREE, scene, 2.7, WZ + 0.17, { w: 0.9, h: 1.7, seed: 3, top: "fern" });
    furnish.sideboard(THREE, scene, HX - 0.2, 0.3, { w: 1.2, h: 0.8, face: -Math.PI / 2, seed: 2 });
    furnish.photo(THREE, scene, HX - 0.013, 1.6, 0.3, { seed: 7, face: -Math.PI / 2 }); furnish.clock(THREE, scene, HX - 0.005, 2.2, 0.3, { face: -Math.PI / 2 });
    furnish.plant(THREE, scene, HX - 0.4, 1.9, { kind: "snake" });
    furnish.rug(THREE, scene, 0.9, 0.5, 2.2, 1.5, { colors: ["#3f6fb0", "#f0e8d0", "#c0473a"] });
    box(0.8, 0.4, 0.5, "#c0473a", -2.75, 0.2, 1.2); box(0.84, 0.06, 0.54, "#a83a30", -2.75, 0.43, 1.2); box(0.1, 0.1, 0.04, "#e8c060", -2.75, 0.3, 1.46, { cast: false });   // the toy chest
    box(0.2, 0.2, 0.2, "#e8c060", -2.9, 0.56, 1.15); box(0.16, 0.16, 0.16, "#3f6fb0", -2.6, 0.54, 1.25, { ry: 0.5 });
    furnish.stool(THREE, scene, 1.35, -1.9, { h: 0.36, w: 0.36 });
    scene.add(new THREE.HemisphereLight(night ? "#b8bce8" : "#ffffff", "#8a7a68", night ? 0.6 : 0.88));
    const fill = new THREE.PointLight(night ? "#ffd8a8" : "#fff4e0", 0.45, 9, 1.3); fill.position.set(0.5, 2.1, 3.0); scene.add(fill);
    sun(THREE, scene, night ? "#c8d0ff" : "#fff4d8", night ? 0.26 : 0.46, [0.8, 8, 2.6], [0, 0, -0.6], 5);
    return {
      marks: {
        bed: { pos: [bx, TOP + 0.035, bz + 0.1], face: 0 },                  // on the quilt: use a lying figure
        priest: { pos: [0.3, 0, -1.25], face: -Math.PI / 2 }, bedside: { pos: [0.3, 0, 0.1], face: -Math.PI / 2 - 0.3 },
        "bedside-2": { pos: [-2.75, 0, -0.75], face: Math.PI / 2 }, foot: { pos: [-1.2, 0, 0.95], face: Math.PI },
        door: { pos: [1.8, 0, 2.0], face: Math.PI + 0.5 },
      },
      solids: [[bx, bz, BW + 0.1, BL + 0.1, 0.6], [nx, nz, 0.6, 0.48, 0.6], ...(sick ? [[0.25, -2.12, 0.6, 0.48, 0.75]] : []), [2.7, WZ + 0.17, 0.9, 0.3, 1.7], [HX - 0.2, 0.3, 0.36, 1.2, 0.8], [-2.75, 1.2, 0.84, 0.54, 0.5], [1.35, -1.9, 0.36, 0.36, 0.36]],
      solidNames: ["the bed", "the nightstand", ...(sick ? ["the little table"] : []), "the bookcase", "the dresser", "the toy chest", "the stool"],
      shots: {
        wide: { pos: [1.7, 2.7, 4.9], look: [-0.5, 0.8, -1.2] },
        bed: { pos: [0.5, 2.4, 2.4], look: [-1.1, 0.6, -1.3] },
        bedside: { pos: [-2.5, 1.8, 2.0], look: [-0.5, 0.8, -1.0] },
        table: { pos: [-1.2, 1.9, -0.2], look: [0.25, 0.75, -2.1] },
      },
      tick(t, idle) { if (flame) flame.scale.y = 1 + Math.sin(idle * 10) * 0.2; },
    };
  };

  // ───────── heaven ─────────
  SETS.heaven = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#bfe0ff"); scene.fog = new THREE.Fog("#eef2ff", 20, 60);
    const box = boxer(THREE, scene), CL = ["#ffffff", "#e6ecf8", "#fdf3e2", "#d8e2f4"];
    box(60, 0.1, 50, "#cfdcf2", 0, -0.4, -8, { cast: false });
    // the cloud floor: a flat walk of cloud with puffs at its edges, and rising banks left and right
    box(7.4, 0.3, 9, "#f2f5fc", 0, -0.15, -1.6, { cast: false });
    const drift = [];
    // small round clouds in small blocks, white on top and blue-gray below: four shapes, used again and again
    const shapes = [0, 1, 2, 3].map((n) => { const L = root.LessonCore.voxels.fineLayer(0.1); for (const [a, b, c, r] of [[0, 0, 0, 0.72], [0.62, 0.12, 0.08, 0.5], [-0.6, 0.02, -0.06, 0.52], [0.1 + n * 0.08, 0.32, 0, 0.42], [-0.25, 0.2, 0.3, 0.36 + n * 0.04]]) L.ball(a, b, c, r, r * 0.55, r * 0.72, (i, j) => (j < -1 ? "#d3def2" : j < 1 ? "#e9eefa" : n === 2 ? "#fff6e6" : "#ffffff"), 0.12); return L.mesh(THREE, { cast: false, under: true, mat: { emissive: new THREE.Color("#30343c") } }); });
    const puff = (x, y, z, s, k) => { const g = new THREE.Group(), m = shapes[k % 4].clone(); m.scale.setScalar(s); m.rotation.y = (k * 2.4) % 6.28; g.add(m); g.position.set(x, y, z); scene.add(g); return g; };
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = 3 - (i >> 1) * 0.95; puff(side * (4.0 + hash(i, 1) * 0.7), -0.1 + hash(i, 2) * 0.2, z, 0.8 + hash(i, 3) * 0.5, i); }
    for (let i = 0; i < 9; i++) puff(-4 + i * 1.0, -0.15, 3.3 + hash(i, 7) * 0.4, 0.8, i);
    for (const sx of [-1, 1]) { box(2.4, 0.3, 6.4, CL[1], sx * 3.2, 0.15, -2.6, { cast: false }); box(1.2, 0.3, 6.0, CL[2], sx * 3.8, 0.45, -2.8, { cast: false }); }   // two steps of cloud for the saints
    for (let i = 0; i < 14; i++) drift.push([puff((hash(i, 11) - 0.5) * 40, 3 + hash(i, 12) * 7, -14 - hash(i, 13) * 12, 1.6 + hash(i, 14) * 2, i), hash(i, 15)]);
    // the gate: pearl pillars with gold caps, an arch, golden doors standing open, cloud pillars for two angels
    const gz = -6.4, PEARL = "#fbf6ff", GOLD = "#d8ac34", glowGold = { emissive: new THREE.Color("#2a1c02") };
    for (const sx of [-1, 1]) {
      box(0.9, 4.2, 0.9, PEARL, sx * 2.1, 2.1, gz); box(1.1, 0.24, 1.1, GOLD, sx * 2.1, 0.12, gz, glowGold); box(1.1, 0.24, 1.1, GOLD, sx * 2.1, 4.32, gz, glowGold); box(0.5, 0.5, 0.5, PEARL, sx * 2.1, 4.7, gz); box(0.3, 0.3, 0.3, GOLD, sx * 2.1, 5.1, gz, glowGold);
      for (let k = 0; k < 6; k++) box(0.08, 3.4, 0.08, GOLD, sx * (1.75 + 0.1) + sx * 0.0, 1.7, gz + 0.5 + k * 0.26, { ...glowGold, cast: false });   // the open door, seen edge on
      box(0.1, 0.1, 1.5, GOLD, sx * 1.85, 3.4, gz + 1.15, { ...glowGold, cast: false }); box(0.1, 0.1, 1.5, GOLD, sx * 1.85, 0.3, gz + 1.15, { ...glowGold, cast: false }); box(0.1, 0.1, 1.5, GOLD, sx * 1.85, 1.85, gz + 1.15, { ...glowGold, cast: false });
      box(1.3, 1.0, 1.3, CL[0], sx * 3.9, 0.5, gz + 1.6, { cast: false }); box(1.7, 0.4, 1.7, CL[1], sx * 3.9, 0.2, gz + 1.6, { cast: false });
      for (let k = 0; k < 6; k++) box(3.0, 3.0 - k * 0.2, 0.7, "#8fb0e4", sx * (4.1 + k * 2.6), (3.0 - k * 0.2) / 2, gz - 0.2 - k * 0.3, { cast: false });   // the wall running off both ways, blue so the saints' halos show against it (Dec 22)
    }
    box(5.1, 0.6, 0.9, PEARL, 0, 4.74, gz); box(5.5, 0.2, 1.1, GOLD, 0, 5.14, gz, glowGold); box(1.6, 0.5, 0.9, PEARL, 0, 5.5, gz); cross(box, 0, 5.75, gz, 1.6, "#f0d050", false, { ...glowGold, cast: false });
    // the light beyond the gate (God is not drawn): a bright field, and rays fanning out
    const lightM = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.5), new THREE.MeshBasicMaterial({ color: "#fffbe0" })); lightM.position.set(0, 2.25, gz - 0.2); scene.add(lightM);
    const rmat = new THREE.MeshBasicMaterial({ color: "#fff0a8", transparent: true, opacity: 0.3, depthWrite: false });
    const rays = Array.from({ length: 13 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 16, 0.02), rmat); m.position.set(0, 3.0, gz - 1.2 - i * 0.01); m.rotation.z = (i - 6) * 0.24; scene.add(m); return m; });
    const gl = new THREE.PointLight("#fff0b0", 0.35, 16, 1.1); gl.position.set(0, 2.6, gz + 1.6); scene.add(gl);
    const smat = new THREE.MeshBasicMaterial({ color: "#fff6c8" });
    const twinkle = Array.from({ length: 24 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), smat); m.position.set((hash(i, 31) - 0.5) * 16, 1.5 + hash(i, 32) * 6.5, -3 - hash(i, 33) * 6); m.rotation.z = 0.785; scene.add(m); return m; });
    scene.add(new THREE.HemisphereLight("#ffffff", "#b8c4e0", 0.7));
    sun(THREE, scene, "#fff0cc", 0.46, [2, 11, 4], [0, 0, -2], 9);
    let glory = 0;
    return {
      marks: {
        center: { pos: [0, 0, -2.6], face: 0 }, arrive: { pos: [0, 0, 1.4], face: Math.PI },
        ...Object.fromEntries([0, 1, 2, 3].flatMap((i) => [[`saint-l${i + 1}`, { pos: [i === 1 ? -2.25 : i < 1 ? -2.7 : -3.9, i < 2 ? 0.3 : 0.6, i < 2 ? -0.4 - i * 1.5 : -1.15 - (i - 2) * 1.5], face: i < 2 ? 0.2 : 0.7 }], [`saint-r${i + 1}`, { pos: [i === 1 ? 2.25 : i < 1 ? 2.7 : 3.9, i < 2 ? 0.3 : 0.6, i < 2 ? -0.4 - i * 1.5 : -1.15 - (i - 2) * 1.5], face: i < 2 ? -0.2 : -0.7 }]])),
        "angel-l": { pos: [-3.9, 1.0, gz + 1.6], face: 0.5 }, "angel-r": { pos: [3.9, 1.0, gz + 1.6], face: -0.5 },
      },
      solids: [[-2.1, gz, 0.9, 0.9, 4], [2.1, gz, 0.9, 0.9, 4]],
      solidNames: ["the gate", "the gate"],
      shots: {
        wide: { pos: [0.4, 2.4, 6.4], look: [0, 1.9, -4.0] },
        gate: { pos: [0.3, 1.7, 0.6], look: [0, 2.3, gz] },
        saints: { pos: [0.3, 2.6, 3.6], look: [0, 0.8, -2.6] },
        up: { pos: [0.2, 0.9, 1.6], look: [0, 4.0, gz] },
      },
      parts: { "heaven.glory": { fade: 2.0, set(k) { glory = k; } } },
      tick(t, idle) {
        rmat.opacity = 0.22 + glory * 0.3 + Math.sin(idle * 0.9) * 0.05; gl.intensity = 0.35 + glory * 0.5;
        rays.forEach((r, i) => { r.rotation.z = (i - 6) * 0.24 + Math.sin(idle * 0.25 + i) * 0.03; });
        drift.forEach(([g, k], i) => { g.position.x += Math.sin(idle * 0.1 + k * 6) * 0.0006; g.position.y += Math.sin(idle * 0.4 + i) * 0.0004; });
        twinkle.forEach((m, i) => { m.scale.setScalar(0.6 + 0.6 * Math.abs(Math.sin(idle * 1.3 + i * 1.9))); });
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
