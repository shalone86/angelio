// The Latin church (his design, Dec 16, 2026), for every lesson set in a Roman-rite church (Advent's Gaudete Sunday,
// Theophany's Western blessing, Saint Augustine, the Mass walk-through…). Loaded after core.js.
//   latin-church: the nave with pews, and the sanctuary three steps up on a platform holding the altar; the tabernacle
//     in the middle against the back wall with the red sanctuary lamp beside it; the bishop's and the priest's chairs to
//     the left of the altar; the ambo to the right; a small credence table by the altar with the cruets and the chalice
//     with its paten. Two stained-glass windows behind the altar, set one voxel into the wall, glowing and throwing
//     colored light into the sanctuary; a crucifix between them. Options (the lesson's away/stage spec): `season`
//     (violet, rose, white, green, red: the tabernacle veil and the ambo's cloth).
//   PROPS latin-*: each church piece on its own too, with a .vox for his Drawings checklist (tools/lesson3d-props.mjs).
// Code-made (his rule allows props and buildings), reusing the Diorama's looks where it has them (the red lamp, the pew).
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const boxer = (THREE, scene) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
  };
  const V = 0.05;                                       // one voxel of the church's furniture (his figures' are 0.15)
  const SEASON = { violet: "#5b2a86", rose: "#d0608c", white: "#f4efe2", green: "#2f7a3a", red: "#b0222c", gold: "#d4a436" };
  const GOLD = "#d4a436", GOLD2 = "#b8892a", WOOD = "#7a4e2c", WOOD2 = "#5e3a1e", MARBLE = "#eee7da", MARBLE2 = "#d9d0c0";

  // ───────── the pieces, as voxels (each also a prop with a .vox) ─────────
  // the altar: a marble table with panels on its front, a white cloth over the top hanging down the sides
  function altarVox() {
    const v = new Vox(), W = 16, D = 7;                             // half-width 16 → 1.6 m wide, 0.7 m deep
    v.box(-W, 0, -D, W - 1, 0, D - 1, MARBLE2);                      // plinth
    v.box(-W + 1, 1, -D + 1, W - 2, 10, D - 2, MARBLE);              // the block
    for (const x of [-W + 1, -5, 4, W - 2]) v.box(x, 1, D - 2, x, 10, D - 2, MARBLE2);          // pilasters on the front
    v.box(-2, 4, D - 2, 1, 7, D - 2, GOLD); v.box(-1, 3, D - 2, 0, 8, D - 2, GOLD);              // a gold cross on the front
    v.box(-W, 11, -D, W - 1, 11, D - 1, MARBLE2);                    // the mensa
    v.box(-W, 12, -D, W - 1, 12, D - 1, "#ffffff");                  // the cloth on top…
    for (const x of [-W - 1, W]) v.box(x, 7, -D, x, 12, D - 1, "#ffffff");    // …hanging down both ends
    return v;
  }
  // the tabernacle: a gold house with two doors (a cross on them), a little dome and a cross, on a marble pillar; a veil in
  // the season's color hangs over its front (opts.veil)
  function tabernacleVox(veil = SEASON.white) {
    const v = new Vox();
    v.box(-5, 0, -4, 4, 0, 3, MARBLE2); v.box(-4, 1, -3, 3, 13, 2, MARBLE); v.box(-5, 14, -4, 4, 14, 3, MARBLE2);   // the pillar
    v.box(-4, 15, -3, 3, 22, 2, GOLD);                                                // the gold house
    v.box(-3, 16, 3, 2, 21, 3, GOLD2); v.box(-1, 17, 3, 0, 20, 3, "#fff2b8"); v.box(-2, 19, 3, 1, 19, 3, "#fff2b8");   // doors with a cross
    for (let y = 23; y <= 25; y++) { const r = 25 - y + 1; v.box(-r - 1, y, -r, r, y, r - 1, GOLD); }               // the dome
    v.box(-1, 26, -1, 0, 29, 0, GOLD); v.box(-2, 28, -1, 1, 28, 0, GOLD);                                         // its cross
    for (let x = -5; x <= 4; x++) for (let y = 17; y <= 23; y++) if (Math.abs(x + 0.5) > 2.6 || y >= 22) v.set(x, y, 4, veil);   // the veil, open in the middle
    return v;
  }
  // the sanctuary lamp (the Diorama's): a brass stand, an arm, red glass with a flame (the glass glows: see the set)
  function lampVox() {
    const v = new Vox();
    v.box(-2, 0, -2, 2, 0, 2, GOLD2); v.box(0, 1, 0, 0, 24, 0, GOLD); v.box(0, 25, 0, 5, 25, 0, GOLD); v.box(5, 22, 0, 5, 24, 0, GOLD2);
    v.box(4, 17, -1, 6, 21, 1, "#d42636"); v.box(4, 16, -1, 6, 16, 1, GOLD);
    return v;
  }
  // a chair: the bishop's (tall back with a peak, red cushion) or the priest's (plainer)
  function chairVox(bishop) {
    const v = new Vox(), back = bishop ? 26 : 18, w = bishop ? 6 : 5;
    v.box(-w, 0, -w, w - 1, 0, w - 1, WOOD2);                                    // a little dais under it
    for (const x of [-w + 1, w - 2]) for (const z of [-w + 1, w - 2]) v.box(x, 1, z, x, 8, z, WOOD);   // legs
    v.box(-w + 1, 9, -w + 1, w - 2, 9, w - 2, WOOD); v.box(-w + 2, 10, -w + 2, w - 3, 10, w - 2, "#a3222c");   // seat and cushion
    v.box(-w + 1, 10, -w + 1, w - 2, back, -w + 1, WOOD);                           // the back
    v.box(-w + 2, 12, -w + 2, w - 3, back - 2, -w + 2, "#a3222c");                   // its cushion
    for (const x of [-w + 1, w - 2]) v.box(x, 10, -w + 1, x, 14, w - 2, WOOD);      // arms
    if (bishop) { for (let y = back + 1; y <= back + 3; y++) { const r = back + 3 - y; v.box(-r - 1, y, -w + 1, r, y, -w + 1, GOLD); } v.box(-1, 16, -w + 2, 0, 22, -w + 2, GOLD); v.box(-3, 19, -w + 2, 2, 20, -w + 2, GOLD); }
    return v;
  }
  // the ambo: a wooden stand with a sloped desk, a cloth in the season's color with a gold cross, the Lectionary open on it
  function amboVox(cloth = SEASON.white) {
    const v = new Vox();
    v.box(-6, 0, -4, 5, 1, 3, WOOD2); v.box(-4, 2, -3, 3, 19, 1, WOOD);              // base and body
    for (let k = 0; k <= 3; k++) v.box(-6, 20 + k, -4 + k, 5, 20 + k, -3 + k + 3, WOOD);   // the sloped desk
    v.box(-5, 8, 2, 4, 19, 2, cloth); v.box(-1, 11, 3, 0, 17, 3, GOLD); v.box(-3, 15, 3, 2, 16, 3, GOLD);   // the cloth with its cross
    v.box(-4, 24, -1, -1, 24, 2, "#fbf6ea"); v.box(0, 24, -1, 3, 24, 2, "#fbf6ea"); v.box(-1, 24, -1, 0, 24, 2, "#b0222c");   // the open book, a red ribbon
    return v;
  }
  // the credence table, by the altar: a small table with a white cloth; on it two cruets (water, wine), the chalice with
  // its paten on top, a folded purificator (cells at half size: see the set)
  function credenceVox() {
    const v = new Vox();
    for (const x of [-9, 8]) for (const z of [-5, 4]) v.box(x, 0, z, x, 15, z, WOOD);
    v.box(-10, 16, -6, 9, 17, 5, WOOD); v.box(-10, 18, -6, 9, 18, 5, "#ffffff"); v.box(-10, 13, 5, 9, 17, 5, "#ffffff");
    // the cruets: clear glass with a stopper; water (pale blue) and wine (red)
    for (const [x, c] of [[-7, "#cfe6f2"], [-4, "#8a1c34"]]) { v.box(x, 19, -1, x + 1, 23, 0, c); v.box(x, 24, -1, x + 1, 24, 0, "#e8eef0"); v.box(x, 25, -1, x + 1, 25, 0, GOLD2); }
    // the chalice: foot, stem with a knot, cup; the paten (a gold plate) on it
    v.box(2, 19, -2, 5, 19, 1, GOLD); v.box(3, 20, -1, 4, 22, 0, GOLD); v.box(2, 22, -1, 5, 22, 0, GOLD2); v.box(2, 23, -2, 5, 26, 1, GOLD);
    v.box(1, 27, -3, 6, 27, 2, "#e8c25a");
    v.box(-2, 19, 1, 0, 19, 3, "#ffffff");                                            // a folded purificator
    return v;
  }

  // ───────── a stained-glass window: a pointed lancet of colored glass between lead lines, a medallion in the middle
  // (`motif`: chalice or dove). Glass cells shine on their own (unlit, so they glow); lead is dark. ─────────
  const GW = 12, GH = 30, GV = 0.075;                    // cells across and up; one cell (its depth in the wall too)
  function windowCells(motif) {
    const glass = [], lead = [], fill = [];
    const archY = GH - GW / 2 - 1, inArch = (x, y) => y <= archY || ((x - 0) ** 2 + (y - archY) ** 2 <= (GW / 2 + 0.5) ** 2 * 1.0 && (x + GW / 2) ** 2 + (y - archY) ** 2 <= (GW + 0.5) ** 2 && (x - GW / 2) ** 2 + (y - archY) ** 2 <= (GW + 0.5) ** 2);
    const blues = ["#2a5fb8", "#3a78c2", "#2650a0"], cy = 13, mr = 4.6;
    for (let y = 0; y < GH; y++) for (let x = -GW / 2; x < GW / 2; x++) {
      const cx = x + 0.5;
      if (!inArch(cx, y)) { fill.push([x, y]); continue; }
      const edge = x === -GW / 2 || x === GW / 2 - 1 || y === 0 || !inArch(cx - 1, y) || !inArch(cx + 1, y) || !inArch(cx, y + 1);
      const d = Math.hypot(cx, y - cy);
      let c;
      if (edge) c = "lead";
      else if (Math.abs(cx) >= GW / 2 - 1.5 || y <= 1) c = (y + Math.floor(cx)) % 3 ? "#b81c2c" : "#e0a82a";     // the border: ruby and gold
      else if (Math.abs(d - mr) < 0.6) c = "lead";
      else if (d < mr) {                                              // the medallion
        c = motif === "dove" ? "#c8202e" : "#1f3a8a";
        if (motif === "chalice") {
          const k = y - cy;                                           // a gold chalice and a white host above it
          if ((k >= -3 && k <= -3 && Math.abs(cx) <= 1.5) || (k === -2 && Math.abs(cx) <= 0.5) || (k >= -1 && k <= 1 && Math.abs(cx) <= 1.5 - (k + 1) * 0) ) c = "#f0c040";
          if (k >= 2 && Math.hypot(cx, k - 3) <= 1.2) c = "#fffaf0";
        } else {
          const k = y - cy;                                           // a white dove with wings out, gold rays
          if ((Math.abs(k) <= 0 && Math.abs(cx) <= 3.5) || (k === 1 && Math.abs(cx) <= 1.5) || (k === -1 && Math.abs(cx) <= 0.5) || (k === 2 && Math.abs(cx) <= 0.5)) c = "#fbfbff";
          else if (Math.abs(Math.abs(cx) - Math.abs(k)) < 0.6 && Math.abs(k) >= 2) c = "#f0c040";
        }
      } else if ((Math.floor(cx) + y) % 4 === 0 || (Math.floor(cx) - y + 64) % 4 === 0) c = "lead";   // diamond quarries
      else c = blues[Math.floor(hash(Math.floor(cx / 2), Math.floor(y / 2), 3) * 3)];
      (c === "lead" ? lead : glass).push([x, y, c]);
    }
    return { glass, lead, fill };
  }
  function windowVox(motif) {                             // for his checklist: the glass and lead as one model
    const v = new Vox(), { glass, lead } = windowCells(motif);
    for (const [x, y, c] of glass) v.set(x, y, 0, c);
    for (const [x, y] of lead) v.set(x, y, 0, "#2a2420");
    return v;
  }

  // a soft beam of colored light through the air, from a window down into the sanctuary
  let beamTex = null;
  function beam(THREE, color) {
    if (!beamTex && typeof document !== "undefined") {
      const c = document.createElement("canvas"); c.width = 4; c.height = 64; const x = c.getContext("2d");
      const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.15, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 4, 64); beamTex = new THREE.CanvasTexture(c);
    }
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 3.0, 16, 1, true),
      new THREE.MeshBasicMaterial({ map: beamTex, color, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.userData.noHit = true; return m;
  }

  SETS["latin-church"] = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#1e1828");
    const box = boxer(THREE, scene), season = SEASON[opts.season] ?? SEASON.white;
    const add = (vox, x, y, z, ry = 0, size = V, mat) => { const m = vox.mesh(THREE, size, { mat: { emissive: new THREE.Color("#141008"), ...mat } }); const g = new THREE.Group(); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
    // the floor and the walls; the back wall has two lancet openings behind the altar
    for (let x = -8; x < 8; x++) for (let z = -8; z < 6; z++) box(0.5, 0.04, 0.5, (x + z) & 1 ? "#cfc4b0" : "#b2a690", x * 0.5 + 0.25, -0.02, z * 0.5 + 0.25, { cast: false });
    box(0.2, 5, 9, "#e2d6c0", -4, 2.5, -0.4); box(0.2, 5, 9, "#e2d6c0", 4, 2.5, -0.4, { cast: false });
    const WALL = "#e9dfcc", wz = -4.1, front = wz + 0.1, ww = GW * GV, wh = GH * GV, sill = 1.15, wx = [-1.55, 1.55];
    // the back wall in pieces around the two openings
    box(8, sill, 0.2, WALL, 0, sill / 2, wz);
    box(8, 5 - sill - wh, 0.2, WALL, 0, sill + wh + (5 - sill - wh) / 2, wz);
    const edges = [-4, wx[0] - ww / 2, wx[0] + ww / 2, wx[1] - ww / 2, wx[1] + ww / 2, 4];
    for (let i = 0; i < edges.length; i += 2) box(edges[i + 1] - edges[i], wh, 0.2, WALL, (edges[i] + edges[i + 1]) / 2, sill + wh / 2, wz);
    const glassMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });             // the glass shines with its own light
    const windows = [];
    wx.forEach((x, i) => {
      const { glass, lead, fill } = windowCells(i ? "dove" : "chalice");
      const g = new Vox(), l = new Vox(), f = new Vox();
      for (const [cx, cy, c] of glass) g.set(cx, cy, 0, c);
      for (const [cx, cy] of lead) l.set(cx, cy, 0, "#2a2420");
      for (const [cx, cy] of fill) for (let k = 0; k < 2; k++) f.set(cx, cy, k, WALL);   // the wall above the arch
      const gz = front - GV - GV;                                    // set one voxel into the wall
      const gm = g.mesh(THREE, GV, { shadow: false, material: glassMat }); gm.position.set(x, sill, gz); scene.add(gm);
      const lm = l.mesh(THREE, GV, { shadow: false, mat: { color: "#ffffff" } }); lm.position.set(x, sill, gz); scene.add(lm);
      const fm = f.mesh(THREE, GV, { mat: { color: "#ffffff" } }); fm.position.set(x, sill, front - 2 * GV); scene.add(fm);
      // its light: a colored glow onto the sanctuary, and a soft beam through the air
      const light = new THREE.SpotLight(i ? "#ffd6c8" : "#c8d8ff", 1.1, 7, 0.55, 0.7, 1.2);
      light.position.set(x, sill + wh * 0.6, front - 0.05); light.target.position.set(x * 0.4, 0.3, -2.4); scene.add(light, light.target);
      const b = beam(THREE, i ? "#ffc8b0" : "#b8ccff"); b.position.set(x * 0.75, sill + 0.6, -3.25); b.rotation.x = -0.62; b.rotation.z = -x * 0.08; scene.add(b);
      windows.push({ light, b });
    });
    // the crucifix between the windows, above the tabernacle
    box(0.1, 1.2, 0.06, "#7a4b28", 0, 2.9, front + 0.04); box(0.6, 0.1, 0.06, "#7a4b28", 0, 3.15, front + 0.04);
    box(0.08, 0.36, 0.05, "#e2b085", 0, 2.98, front + 0.08); box(0.42, 0.06, 0.05, "#e2b085", 0, 3.15, front + 0.08);
    // the sanctuary: three steps up to a platform
    const P = 0.3, pz0 = front, pz1 = -2.0;
    box(8 - 0.2, P, pz1 - pz0, "#c8b898", 0, P / 2, (pz0 + pz1) / 2);
    box(8 - 0.2, 0.2, 0.25, "#bfae8c", 0, 0.1, pz1 + 0.125); box(8 - 0.2, 0.1, 0.25, "#b5a482", 0, 0.05, pz1 + 0.375);
    box(5.2, 0.012, 1.3, "#8a2a32", 0, P + 0.006, -2.75, { cast: false });           // a red carpet under the altar
    // the altar, its two candles
    add(altarVox(), 0, P, -2.75);
    const flames = [];
    for (const x of [-0.55, 0.55]) { box(0.05, 0.22, 0.05, "#fbf6ea", x, P + 0.65 + 0.11, -2.95); box(0.1, 0.04, 0.1, GOLD, x, P + 0.65 + 0.02, -2.95); flames.push(box(0.03, 0.06, 0.03, "#ffb347", x, P + 0.65 + 0.26, -2.95, { cast: false, emissive: new THREE.Color("#ff9a2a") })); }
    // the tabernacle against the back wall, its red lamp beside it
    add(tabernacleVox(season), 0, P, front + 0.27, 0, V * 1.25);   // a little larger, so it reads from the pews
    const lz = front + 0.2; add(lampVox(), 0.42, P, lz);
    const lampGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.9 * V, 1.5 * V, 5.4 * V, 12), new THREE.MeshLambertMaterial({ color: "#d01828", emissive: "#a0101c", transparent: true, opacity: 0.92 }));
    lampGlass.position.set(0.42 + 5.5 * V, P + 19.5 * V, lz + 0.5 * V); scene.add(lampGlass);
    const lampLight = new THREE.PointLight("#ff3040", 0.5, 1.6); lampLight.position.copy(lampGlass.position); scene.add(lampLight);
    // the chairs, to the left of the altar, turned a little toward it
    add(chairVox(true), -2.35, P, -3.35, 0.35);
    add(chairVox(false), -1.65, P, -3.45, 0.25);
    // the ambo, to the right, at the front of the platform
    add(amboVox(season), 1.95, P, -2.35, -0.15);
    // the credence table by the altar (its cups and cruets in finer voxels)
    add(credenceVox(), 1.35, P, -3.1, -0.3, 0.032);
    // pews in the nave, an aisle down the middle
    for (const z of [0.2, 1.3, 2.4]) for (const sx of [-1, 1]) { box(1.9, 0.08, 0.45, "#8a5a32", sx * 1.35, 0.45, z); box(1.9, 0.5, 0.07, "#7a4e2c", sx * 1.35, 0.72, z + 0.22); box(0.07, 0.45, 0.45, "#6a4024", sx * 1.35 + sx * 0.92, 0.22, z); }
    scene.add(new THREE.HemisphereLight("#fff2dc", "#5a4a40", 0.7));
    const key = new THREE.DirectionalLight("#fff1d6", 0.45); key.position.set(1, 5, 4); key.castShadow = true; scene.add(key);
    return {
      marks: {
        priest: { pos: [1.2, P, -2.25], face: -0.35 },                    // beside the altar, toward the people
        "priest-altar": { pos: [0, P, -3.4], face: 0 },                    // behind the altar, facing the people
        "priest-chair": { pos: [-1.65, P, -3.3], face: 0.25 },
        "bishop-chair": { pos: [-2.35, P, -3.2], face: 0.35 },
        ambo: { pos: [1.95, P, -2.75], face: -0.15 },                     // behind the ambo, reading
        "server-l": { pos: [-0.95, P, -3.55], face: 0.3 }, "server-r": { pos: [1.2, P, -3.7], face: -0.3 },
        steps: { pos: [0, 0, -1.2], face: Math.PI },                       // at the foot of the steps, facing the altar
        "kid-pew": { pos: [-0.9, 0, 0.75], face: Math.PI }, "mom-pew": { pos: [-1.6, 0, 0.75], face: Math.PI },
        "dad-pew": { pos: [0.9, 0, 0.75], face: Math.PI }, aisle: { pos: [0, 0, 1.6], face: Math.PI },
      },
      shots: {
        wide: { pos: [0.4, 2.0, 5.2], look: [0, 1.1, -2.4] },
        sanctuary: { pos: [0, 1.5, 1.4], look: [0, 1.0, -3.0] },
        priest: { pos: [0.4, 1.3, 0.4], look: [1.05, 0.9, -2.3] },
        altar: { pos: [0, 1.2, -0.6], look: [0, 0.8, -3.0] },
        tabernacle: { pos: [0.3, 1.5, -1.2], look: [0.1, 1.25, -3.9] },
        ambo: { pos: [0.6, 1.3, -0.4], look: [1.95, 1.0, -2.5] },
        chairs: { pos: [-0.6, 1.2, -1.0], look: [-2.0, 0.8, -3.3] },
        windows: { pos: [0, 1.0, 0.8], look: [0, 2.3, -4.0] },
      },
      solids: [[0, -2.75, 1.7, 0.75, 0.95], [0, -3.85, 0.5, 0.45, 1.5], [-2.35, -3.35, 0.65, 0.65, 1.3], [-1.65, -3.45, 0.55, 0.55, 1.0],
        [1.95, -2.35, 0.6, 0.45, 1.25], [1.35, -3.1, 0.65, 0.4, 0.9], [0.55, -3.85, 0.3, 0.3, 1.3],
        ...[0.2, 1.3, 2.4].flatMap((z) => [-1, 1].map((sx) => [sx * 1.35, z + 0.05, 1.9, 0.5, 0.95]))],
      solidNames: ["the altar", "the tabernacle", "the bishop's chair", "the priest's chair", "the ambo", "the credence table", "the sanctuary lamp", "a pew", "a pew", "a pew", "a pew", "a pew", "a pew"],
      tick(t, idle) {
        flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 11 + i) * 0.15; });
        lampLight.intensity = 0.45 + Math.sin(idle * 9.3) * 0.05 + Math.sin(idle * 3.1) * 0.04;
        windows.forEach((w, i) => { const k = 1 + Math.sin(idle * 0.4 + i * 2) * 0.06; w.light.intensity = 1.1 * k; w.b.material.opacity = 0.11 * k; });
      },
      windowLights: windows.map((w) => w.light), glass: glassMat, beams: windows.map((w) => w.b),
    };
  };

  // each piece as a prop too (stand it on a mark), and its .vox for his checklist
  const piece = (fn, size = V) => {
    const p = (THREE, o = {}) => { const g = new THREE.Group(); g.add(fn(o.spec?.season && SEASON[o.spec.season]).mesh(THREE, size, { mat: { emissive: new THREE.Color("#141008") } })); return { group: g }; };
    p.vox = () => fn();
    return p;
  };
  PROPS["latin-altar"] = piece(altarVox);
  PROPS["latin-tabernacle"] = piece(tabernacleVox);
  PROPS["latin-sanctuary-lamp"] = piece(lampVox);
  PROPS["latin-bishop-chair"] = piece(() => chairVox(true));
  PROPS["latin-priest-chair"] = piece(() => chairVox(false));
  PROPS["latin-ambo"] = piece(amboVox);
  PROPS["latin-credence"] = piece(credenceVox, 0.032);
  PROPS["latin-window-chalice"] = piece(() => windowVox("chalice"), GV);
  PROPS["latin-window-dove"] = piece(() => windowVox("dove"), GV);
})(typeof window !== "undefined" ? window : globalThis);
