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
  // the chalice, and the paten with the white host, side by side on a folded linen (the corporal), in fine blocks
  function giftsVox() {
    const v = new Vox(), LIGHT = "#f0c860";
    for (let x = -17; x <= 17; x++) for (let z = -9; z <= 9; z++) v.set(x, 0, z, (Math.abs(x) === 17 || Math.abs(z) === 9) ? "#e2dccb" : x === -6 || x === 6 || z === -3 || z === 3 ? "#f1ecdf" : "#fbf8f0");   // its folds
    // the chalice: a round foot, a stem with a knot, a deep cup with the wine inside
    const R = [5, 5, 4, 2, 1.4, 1.4, 2.4, 2.9, 2.4, 1.4, 1.4, 2.6, 3.8, 4.5, 4.9, 5, 5, 5, 5, 5];
    R.forEach((r, y) => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, z); if (d > r + 0.3) continue; const wall = d > r - 0.9; if (y > 13 && !wall) { if (y === 17) v.set(x + 9, y + 1, z, "#6a1428"); continue; }
      v.set(x + 9, y + 1, z, y === 0 || y === 7 ? GOLD2 : y === 19 || x + z < -r * 0.7 ? LIGHT : GOLD); } });
    v.box(9, 14, 5, 9, 18, 5, GOLD2); v.box(8, 17, 5, 10, 17, 5, GOLD2);                                      // a small cross on the cup
    // the paten: a shallow gold plate; the host lies on it, a cross pressed in it
    for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d <= 7.3) { v.set(x - 8, 1, z, GOLD2); if (d > 5.6) v.set(x - 8, 2, z, LIGHT); else v.set(x - 8, 2, z, GOLD); } }
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) <= 5.2) v.set(x - 8, 3, z, (x === 0 && Math.abs(z) <= 3) || (z === -1 && Math.abs(x) <= 2) ? "#d8c9a4" : "#fffdf6");
    return v;
  }
  // the credence table, by the altar: a small table with a white cloth; on it two cruets (water, wine), the chalice with
  // its paten on top, a folded purificator (cells at half size: see the set)
  function credenceVox(gifts = false) {                    // `gifts`: the chalice and paten are on the altar, not here
    const v = new Vox();
    for (const x of [-9, 8]) for (const z of [-5, 4]) v.box(x, 0, z, x, 15, z, WOOD);
    v.box(-10, 16, -6, 9, 17, 5, WOOD); v.box(-10, 18, -6, 9, 18, 5, "#ffffff"); v.box(-10, 13, 5, 9, 17, 5, "#ffffff");
    // the cruets: clear glass with a stopper; water (pale blue) and wine (red)
    for (const [x, c] of [[-7, "#cfe6f2"], [-4, "#8a1c34"]]) { v.box(x, 19, -1, x + 1, 23, 0, c); v.box(x, 24, -1, x + 1, 24, 0, "#e8eef0"); v.box(x, 25, -1, x + 1, 25, 0, GOLD2); }
    // the chalice: foot, stem with a knot, cup; the paten (a gold plate) on it
    if (!gifts) { v.box(2, 19, -2, 5, 19, 1, GOLD); v.box(3, 20, -1, 4, 22, 0, GOLD); v.box(2, 22, -1, 5, 22, 0, GOLD2); v.box(2, 23, -2, 5, 26, 1, GOLD); v.box(1, 27, -3, 6, 27, 2, "#e8c25a"); }
    v.box(-2, 19, 1, 0, 19, 3, "#ffffff");                                            // a folded purificator
    return v;
  }

  // ───────── a stained-glass window: a pointed lancet of colored glass between lead lines, a medallion in the middle
  // (`motif`: chalice or dove). Glass cells shine on their own (unlit, so they glow); lead is dark. ─────────
  const GW = 12, GH = 30, GV = 0.075;                    // cells across and up; one cell (its depth in the wall too)
  function windowCells(motif, GW = 12, GH = 30) {
    const glass = [], lead = [], fill = [];
    const sc = GW >= 20 ? 1.4 : 1, cy = Math.round(GH * 0.43), mr = 4.6 * sc;     // a wide window: a bigger medallion
    const archY = GH - GW / 2 - 1, inArch = (x, y) => y <= archY || ((x - 0) ** 2 + (y - archY) ** 2 <= (GW / 2 + 0.5) ** 2 * 1.0 && (x + GW / 2) ** 2 + (y - archY) ** 2 <= (GW + 0.5) ** 2 && (x - GW / 2) ** 2 + (y - archY) ** 2 <= (GW + 0.5) ** 2);
    const blues = ["#2a5fb8", "#3a78c2", "#2650a0"];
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
        c = motif === "dove" ? "#c8202e" : motif === "cross" ? "#7a1830" : "#1f3a8a";
        const cx0 = cx; { const cx = Math.sign(cx0) * Math.round(Math.abs(cx0) / sc - 0.5) + Math.sign(cx0) * 0.5;
        if (motif === "cross") {
          const k = Math.round((y - cy) / sc);                        // a gold cross
          if ((Math.abs(cx) <= 0.5 && k >= -3 && k <= 3) || (k === 1 && Math.abs(cx) <= 2.5)) c = "#f0c040";
        } else if (motif === "chalice") {
          const k = Math.round((y - cy) / sc);                                           // a gold chalice and a white host above it
          if ((k >= -3 && k <= -3 && Math.abs(cx) <= 1.5) || (k === -2 && Math.abs(cx) <= 0.5) || (k >= -1 && k <= 1 && Math.abs(cx) <= 1.5 - (k + 1) * 0) ) c = "#f0c040";
          if (k >= 2 && Math.hypot(cx, k - 3) <= 1.2) c = "#fffaf0";
        } else {
          const k = Math.round((y - cy) / sc);                        // a white dove with wings out, gold rays
          if ((Math.abs(k) <= 0 && Math.abs(cx) <= 3.5) || (k === 1 && Math.abs(cx) <= 1.5) || (k === -1 && Math.abs(cx) <= 0.5) || (k === 2 && Math.abs(cx) <= 0.5)) c = "#fbfbff";
          else if (Math.abs(Math.abs(cx) - Math.abs(k)) < 0.6 && Math.abs(k) >= 2) c = "#f0c040";
        } }
      } else if ((Math.floor(cx) + y) % 4 === 0 || (Math.floor(cx) - y + 64) % 4 === 0) c = "lead";   // diamond quarries
      else c = blues[Math.floor(hash(Math.floor(cx / 2), Math.floor(y / 2), 3) * 3)];
      (c === "lead" ? lead : glass).push([x, y, c]);
    }
    return { glass, lead, fill };
  }
  function windowVox(motif, gw, gh) {                     // for his checklist: the glass and lead as one model
    const v = new Vox(), { glass, lead } = windowCells(motif, gw, gh);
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
    // ── the building: four walls 5 m high (the back wall behind the altar at z -4.1, the doors in the front wall at z 5.1),
    // a wooden ceiling and a gabled roof, so it can be seen from all round. Inside: x -3.9…3.9, z -4…5.
    const WALL = "#e9dfcc", H = 5, wz = -4.1, front = wz + 0.1, dz = 5.1, sill = 1.15;
    for (let x = -8; x < 8; x++) for (let z = -8; z < 10; z++) box(0.5, 0.04, 0.5, (x + z) & 1 ? "#cfc4b0" : "#b2a690", x * 0.5 + 0.25, -0.02, z * 0.5 + 0.25, { cast: false });
    // a wall along its own x (len long, 0.2 thick, its inside face toward +z), with openings [{x, w, y, h}] left in it
    const wall = (len, openings, cx, cz, ry, cast = true) => {
      const g = new THREE.Group(), wb = boxer(THREE, g);
      const xs = [...new Set([-len / 2, len / 2, ...openings.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2])])].sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i++) {
        const x0 = xs[i], x1 = xs[i + 1], mid = (x0 + x1) / 2;
        const holes = openings.filter((o) => Math.abs(o.x - mid) < o.w / 2).sort((p, q) => p.y - q.y);
        let y = 0;
        for (const o of [...holes, { y: H, h: 0 }]) { if (o.y - y > 0.001) wb(x1 - x0, o.y - y, 0.2, WALL, mid, (y + o.y) / 2, -0.1, { cast }); y = o.y + o.h; }
      }
      g.position.set(cx, 0, cz); g.rotation.y = ry; scene.add(g); return g;
    };
    // ── stained glass: a window set one voxel into a wall (in the wall's own group), its colored light and soft beam
    const glassMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });             // the glass shines with its own light
    const windows = [];
    const glassIn = (wg, motif, x, y, gw, gh, tint, target, beamIt = true) => {
      const { glass, lead, fill } = windowCells(motif, gw, gh);
      const g = new Vox(), l = new Vox(), f = new Vox();
      for (const [cx, cy, c] of glass) g.set(cx, cy, 0, c);
      for (const [cx, cy] of lead) l.set(cx, cy, 0, "#2a2420");
      for (const [cx, cy] of fill) for (let k = 0; k < 2; k++) f.set(cx, cy, k, WALL);   // the wall above the arch
      const gz = -2 * GV;                                            // set one voxel into the wall
      const gm = g.mesh(THREE, GV, { shadow: false, material: glassMat }); gm.position.set(x, y, gz); wg.add(gm);
      const lm = l.mesh(THREE, GV, { shadow: false, mat: { color: "#ffffff" } }); lm.position.set(x, y, gz); wg.add(lm);
      const fm = f.mesh(THREE, GV, { mat: { color: "#ffffff" } }); fm.position.set(x, y, -1.5 * GV); fm.receiveShadow = false; wg.add(fm);   // flush with the wall face
      wg.updateMatrixWorld(true);
      const at = new THREE.Vector3(x, y + gh * GV * 0.6, 0.05).applyMatrix4(wg.matrixWorld);
      const light = new THREE.SpotLight(tint, 1.1, 7, 0.55, 0.7, 1.2);
      light.position.copy(at); light.target.position.set(...target); scene.add(light, light.target);
      let b = null;
      if (beamIt) {                                                  // a soft beam from the window to where its light falls
        b = beam(THREE, tint); const to = new THREE.Vector3(...target), dir = to.clone().sub(at);
        b.position.copy(at).addScaledVector(dir, 0.5); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize()); scene.add(b);
      }
      windows.push({ light, b, base: 1.1 });
    };
    // the back wall: two wide lancets behind the altar (his: twice as wide)
    const BW = 24, BH = 36, ww = BW * GV, wh = GH * GV, bh = BH * GV, bs = 1.05, wx = [-1.7, 1.7];   // as tall as the side ones, arch and all
    const back = wall(8, wx.map((x) => ({ x, w: ww, y: bs, h: bh })), 0, wz + 0.1, 0);
    glassIn(back, "chalice", wx[0], bs, BW, BH, "#c8d8ff", [-0.7, 0.3, -2.4]);
    glassIn(back, "dove", wx[1], bs, BW, BH, "#ffd6c8", [0.7, 0.3, -2.4]);
    // the side walls: two lancets each, over the pews
    const sw = 12 * GV, ss = 1.35, sz = [0.3, 2.7];
    const left = wall(9.4, sz.map((z) => ({ x: -z + 0.5, w: sw, y: ss, h: wh })), -3.9, 0.5, Math.PI / 2);
    const right = wall(9.4, sz.map((z) => ({ x: z - 0.5, w: sw, y: ss, h: wh })), 3.9, 0.5, -Math.PI / 2, false);
    sz.forEach((z, i) => {
      glassIn(left, i ? "chalice" : "cross", -z + 0.5, ss, 12, GH, i ? "#c8d8ff" : "#ffd2d8", [-1.6, 0, z], false);
      glassIn(right, i ? "cross" : "dove", z - 0.5, ss, 12, GH, i ? "#ffd2d8" : "#ffe2b8", [1.6, 0, z], false);
    });
    // the front wall: the doors, a round-topped window above them
    const DW = 2.3, DH = 2.8, fwh = 22 * GV, fs = 3.15;   // wide enough for his characters (about 1 m) to walk through
    const fw = wall(8, [{ x: 0, w: DW, y: 0, h: DH }, { x: 0, w: sw, y: fs, h: fwh }], 0, dz - 0.1, Math.PI, false);
    glassIn(fw, "dove", 0, fs, 12, 22, "#ffe8c0", [0, 0, 3.4], false);
    // the two doors, shut: wooden leaves with raised panels and iron rings, under a stone frame
    for (const sx of [-1, 1]) {
      const cx = sx * DW / 4;
      box(DW / 2 - 0.02, DH, 0.08, "#6a3e20", cx, DH / 2, dz - 0.1, { cast: false });
      for (const py of [0.7, 1.85]) for (const s2 of [-1, 1]) box(DW / 4 - 0.14, py < 1 ? 0.8 : 1.2, 0.03, "#7e4c28", cx + s2 * DW / 8, py, dz - 0.155, { cast: false });
      box(0.06, 0.06, 0.04, "#2a2420", cx - sx * (DW / 4 - 0.1), 1.3, dz - 0.18, { cast: false });
    }
    box(DW + 0.3, 0.2, 0.3, "#d2c4a8", 0, DH + 0.1, dz - 0.1, { cast: false });
    for (const sx of [-1, 1]) box(0.15, DH, 0.3, "#d2c4a8", sx * (DW / 2 + 0.075), DH / 2, dz - 0.1, { cast: false });
    // outside: the step up to the doors, a stone path, grass all round
    box(DW + 1.2, 0.12, 0.8, "#c8bca4", 0, 0.06, dz + 0.4, { cast: false });
    box(DW + 0.4, 0.03, 4, "#b8ab92", 0, -0.035, dz + 2.8, { cast: false });
    box(22, 0.02, 22, "#6f8f4a", 0, -0.06, 0.5, { cast: false });
    // the ceiling (dark beams across) and the roof
    box(8.4, 0.12, 9.6, "#8a6a48", 0, H + 0.06, 0.5, { cast: false });
    for (let z = -3.6; z <= 4.8; z += 1.2) box(8, 0.16, 0.16, "#5e3a1e", 0, H - 0.08, z, { cast: false });
    const rise = 2.2, half = 4.4, slope = Math.atan2(rise, half), rl = Math.hypot(rise, half);
    for (const sx of [-1, 1]) { const r = box(rl + 0.3, 0.18, 10, "#8c3a2c", sx * half / 2, H + 0.12 + rise / 2, 0.5, { cast: false }); r.rotation.z = -sx * slope; }
    for (const z of [wz, dz]) for (let k = 0; k < 11; k++) {           // the gables, in steps
      const y = H + 0.1 + k * 0.2, w = 2 * half * (1 - (k + 0.5) / 11);
      box(w, 0.2, 0.2, WALL, 0, y + 0.1, z, { cast: false });
    }
    box(0.12, 0.8, 0.12, GOLD, 0, H + rise + 0.6, dz, { cast: false }); box(0.45, 0.12, 0.12, GOLD, 0, H + rise + 0.75, dz, { cast: false });   // a cross on the front gable
    // the crucifix between the windows, above the tabernacle
    box(0.1, 1.2, 0.06, "#7a4b28", 0, 2.9, front + 0.04); box(0.6, 0.1, 0.06, "#7a4b28", 0, 3.15, front + 0.04);
    box(0.08, 0.36, 0.05, "#e2b085", 0, 2.98, front + 0.08); box(0.42, 0.06, 0.05, "#e2b085", 0, 3.15, front + 0.08);
    box(0.08, 0.08, 0.06, "#e2b085", 0, 3.25, front + 0.085);                       // His head (his note: one voxel)
    // the sanctuary: three steps up to a platform
    const P = 0.3, pz0 = front, pz1 = -2.0;
    box(8 - 0.2, P, pz1 - pz0, "#c8b898", 0, P / 2, (pz0 + pz1) / 2);
    box(8 - 0.2, 0.2, 0.25, "#bfae8c", 0, 0.1, pz1 + 0.125); box(8 - 0.2, 0.1, 0.25, "#b5a482", 0, 0.05, pz1 + 0.375);
    box(5.2, 0.012, 1.3, "#8a2a32", 0, P + 0.006, -2.75, { cast: false });           // a red carpet under the altar
    // the altar, its two candles; behind it a low step for the priest, so he is seen over the altar (his note, Dec 19)
    box(1.6, 0.14, 0.6, "#bfae8c", 0, P + 0.07, -3.4); box(1.3, 0.14, 0.5, "#c8b898", 0, P + 0.21, -3.4);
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
    add(credenceVox(!!opts.gifts), 1.35, P, -3.1, -0.3, 0.032);
    // `gifts: true`: the chalice and the paten with the host on the altar, in front of the priest (his note, Dec 22)
    if (opts.gifts) add(giftsVox(), 0, P + 0.65, -2.6, 0, 0.015);
    // pews in the nave, an aisle down the middle
    for (const z of [0.2, 1.3, 2.4]) for (const sx of [-1, 1]) { box(1.9, 0.08, 0.45, "#8a5a32", sx * 1.35, 0.45, z); box(1.9, 0.5, 0.07, "#7a4e2c", sx * 1.35, 0.72, z + 0.22); for (const e of [-1, 1]) box(0.07, 0.45, 0.45, "#6a4024", sx * 1.35 + e * 0.92, 0.22, z); }
    // ── by the doors: Mary (left as you face the altar) and Jesus (right), statues on stone pedestals, each with the
    // Diorama's candle rack in front. The figures are his (opts.statues: { mary, jesus }, his idle .vox cells from
    // three.mjs); without them the pedestals stand empty.
    const racks = [];
    const statue = (cells, x, z, halo = false, stars = false) => {
      box(0.55, 0.55, 0.45, MARBLE2, x, 0.275, z); box(0.65, 0.06, 0.55, MARBLE, x, 0.58, z);
      if (!cells) return;
      const f = Array.isArray(cells[0]?.[0]) ? cells[0] : cells, tall = Math.max(...f.map((c) => c[1])) + 0.5;
      const S = 0.15 * (tall > 12 ? 8 / Math.round(tall / 8) / 8 : 1), m4 = new THREE.Matrix4(), col = new THREE.Color();
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(S, S, S), new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 28, specular: new THREE.Color("#4a4640") }), f.length);
      // marble in three tones, read from his marker colors (his note): the skin its own light tone that nothing else uses,
      // never varied; the clothes a middle tone; the eyes and hair the darkest. A few blocks of the hair and clothes a
      // shade lighter or darker. Jesus' halo (his #ffd75e) stays gold.
      const SKIN = ["#cccc99", "#fad689", "#00ff00"], DARK = ["#0066ff", "#0b346e", "#255359"];
      f.forEach(([cx, cy, cz, c], j) => {
        m4.makeTranslation(cx * S, cy * S, cz * S); mesh.setMatrixAt(j, m4);
        const k = String(c).toLowerCase(), h = hash(Math.round(cx * 2), Math.round(cy * 2), Math.round(cz * 2));
        const tone = (base) => col.set(base).offsetHSL(0, 0, h > 0.85 ? 0.025 : h < 0.15 ? -0.03 : 0);
        mesh.setColorAt(j, halo && k === "#ffd75e" ? col.set("#e0b040") : SKIN.includes(k) ? col.set("#f1ebe0") : DARK.includes(k) ? tone("#a59d90") : tone("#d0c8bb"));
      });
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.position.set(x, 0.61 + S / 2, z); mesh.rotation.y = Math.PI; scene.add(mesh);
      if (stars) {                                                   // Mary: a crown of twelve gold stars behind her head (Rev 12:1)
        const top = Math.max(...f.map((c) => c[1])), head = 0.61 + S / 2 + (top - 1.6) * S, r = 0.6, starMat = new THREE.MeshPhongMaterial({ color: "#f0c040", emissive: "#6a4a08", shininess: 60 });
        const g5 = new THREE.BoxGeometry(0.03, 0.03, 0.03);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + Math.PI / 12, sx = x + Math.cos(a) * r, sy = head + Math.sin(a) * r;
          for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {     // a little plus-shaped star
            const m = new THREE.Mesh(g5, starMat); m.position.set(sx + dx * 0.03, sy + dy * 0.03, z + 0.12); m.castShadow = false; scene.add(m);
          }
        }
      }
      const spot = new THREE.SpotLight("#fff4e4", 0.9, 4, 0.5, 0.6, 1.5);              // a soft light from in front, so the marble shows
      spot.position.set(x * 0.35, 3.3, z - 1.1); spot.target.position.set(x, 1.3, z); scene.add(spot, spot.target);
    };
    const rack = (x, z) => {                                         // the Diorama's candle rack (its sizes × 0.17)
      const g = new THREE.Group(), rb = boxer(THREE, g), k = 0.17;
      const vx = (w, h, d, px, py, pz, c, o) => rb(w * k, h * k, d * k, c, px * k, (py + h / 2) * k, pz * k, o);
      vx(6.8, 0.5, 4.4, 0, 0, 0, "#414854"); vx(0.6, 3.0, 0.6, -2.5, 0.5, 0, "#343a44"); vx(0.6, 3.0, 0.6, 2.5, 0.5, 0, "#343a44");
      vx(7.2, 0.45, 3.8, 0, 3.2, 0, "#4b5362");
      const cups = ["#d63c48", "#2d6ec8", "#f3f1ea", "#e4ae30", "#d63c48", "#2d6ec8"], fl = [];
      [-2.2, 0, 2.2].forEach((cx, i) => {
        for (const [y, cz, c] of [[3.65, -0.9, cups[i]], [3.2, 1.0, cups[i + 3]]]) {
          vx(0.9, 1.0, 0.9, cx, y, cz, c); vx(0.55, 0.6, 0.55, cx, y + 1.0, cz, "#fff7df");
          fl.push(vx(0.45, 0.7, 0.45, cx, y + 1.6, cz, "#ffe26a", { emissive: "#ff9d00", emissiveIntensity: 0.75, cast: false }));
        }
      });
      const light = new THREE.PointLight("#ffd074", 0.4, 2.2, 2); light.position.set(0, 6 * k, 0.8 * k); g.add(light);
      g.position.set(x, 0, z); g.rotation.y = Math.PI; scene.add(g); racks.push({ fl, light });
    };
    const st = opts.statues ?? {};
    statue(st.mary, -2.6, 4.6, false, true); rack(-2.6, 3.9);
    statue(st.jesus, 2.6, 4.6, true); rack(2.6, 3.9);
    // (opts.night: the church after dark, lit low: Midnight Mass; the set hands back `room` so a lesson can bring the lights up)
    const hemi = new THREE.HemisphereLight(opts.night ? "#b9c4ff" : "#fff2dc", opts.night ? "#2a2434" : "#5a4a40", opts.night ? 0.5 : 0.7); scene.add(hemi);
    const key = new THREE.DirectionalLight(opts.night ? "#aab4e8" : "#fff1d6", opts.night ? 0.22 : 0.45); key.position.set(1, 5, 4); key.castShadow = true; scene.add(key);
    return {
      marks: {
        priest: { pos: [1.2, P, -2.25], face: -0.35 },                    // beside the altar, toward the people
        "priest-altar": { pos: [0, P + 0.28, -3.4], face: 0 },             // behind the altar on its step, facing the people
        "priest-chair": { pos: [-1.65, P, -3.3], face: 0.25 },
        "bishop-chair": { pos: [-2.35, P, -3.2], face: 0.35 },
        ambo: { pos: [1.95, P, -2.75], face: -0.15 },                     // behind the ambo, reading
        "server-l": { pos: [-0.95, P, -3.55], face: 0.3 }, "server-r": { pos: [1.2, P, -3.7], face: -0.3 },
        steps: { pos: [0, 0, -1.2], face: Math.PI },
        "mary-rack": { pos: [-2.6, 0, 3.25], face: 0 }, "jesus-rack": { pos: [2.6, 0, 3.25], face: 0 },   // praying at a rack, facing the statue
        door: { pos: [0, 0, 4.4], face: Math.PI }, outside: { pos: [0, 0, 6.6], face: Math.PI },                       // at the foot of the steps, facing the altar
        "kid-pew": { pos: [-0.9, 0, 0.75], face: Math.PI }, "mom-pew": { pos: [-1.6, 0, 0.75], face: Math.PI },
        "dad-pew": { pos: [0.9, 0, 0.75], face: Math.PI }, aisle: { pos: [0, 0, 1.6], face: Math.PI },
        // the people, in the rows (his rule: neat rows, facing the altar): pew1-a … pew3-f, left to right
        ...Object.fromEntries([0.75, 1.85, 2.95].flatMap((z, r) => [-2.35, -1.45, -0.55, 0.55, 1.45, 2.35].map((x, i) => [`pew${r + 1}-${"abcdef"[i]}`, { pos: [x, 0, z], face: Math.PI }]))),
      },
      shots: {
        wide: { pos: [0.4, 2.1, 4.6], look: [0, 1.1, -2.4] },
        entrance: { pos: [0.3, 2.2, -1.6], look: [0, 1.9, 5.0] },
        mary: { pos: [-2.1, 1.45, 1.7], look: [-2.6, 1.25, 4.6] },
        jesus: { pos: [2.1, 1.45, 1.7], look: [2.6, 1.25, 4.6] },
        outside: { pos: [6.5, 3.2, 13], look: [0, 2.6, 2.5] },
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
        ...[0.2, 1.3, 2.4].flatMap((z) => [-1, 1].map((sx) => [sx * 1.35, z + 0.05, 1.9, 0.5, 0.95])),
        [-2.6, 4.6, 0.65, 0.55, 1.9], [2.6, 4.6, 0.65, 0.55, 1.9], [-2.6, 3.9, 1.2, 0.75, 1.0], [2.6, 3.9, 1.2, 0.75, 1.0]],
      solidNames: ["the altar", "the tabernacle", "the bishop's chair", "the priest's chair", "the ambo", "the credence table", "the sanctuary lamp", "a pew", "a pew", "a pew", "a pew", "a pew", "a pew", "Mary's statue", "Jesus' statue", "a candle rack", "a candle rack"],
      tick(t, idle) {
        flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 11 + i) * 0.15; });
        lampLight.intensity = 0.45 + Math.sin(idle * 9.3) * 0.05 + Math.sin(idle * 3.1) * 0.04;
        windows.forEach((w, i) => { const k = 1 + Math.sin(idle * 0.4 + i * 2) * 0.06; w.light.intensity = w.base * k; if (w.b) w.b.material.opacity = 0.06 * k; });
        racks.forEach((r, j) => { r.light.intensity = 0.38 + Math.sin(idle * 8.1 + j) * 0.06; r.fl.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 10 + i * 1.7 + j) * 0.12; }); });
      },
      room: { hemi, key, P }, windowLights: windows.map((w) => w.light), glass: glassMat, beams: windows.map((w) => w.b).filter(Boolean),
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
  PROPS["latin-credence"] = piece(() => credenceVox(), 0.032);
  PROPS["chalice-paten"] = piece(giftsVox, 0.015);
  PROPS["latin-window-chalice"] = piece(() => windowVox("chalice", 24, 36), GV);
  PROPS["latin-window-dove"] = piece(() => windowVox("dove", 24, 36), GV);
  PROPS["latin-window-cross"] = piece(() => windowVox("cross"), GV);
  PROPS["latin-window-side-dove"] = piece(() => windowVox("dove"), GV);
  PROPS["latin-window-side-chalice"] = piece(() => windowVox("chalice"), GV);
})(typeof window !== "undefined" ? window : globalThis);
