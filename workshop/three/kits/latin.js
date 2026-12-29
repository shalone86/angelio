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
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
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

  const pick = (list, ...k) => list[Math.floor(hash(...k) * list.length)];
  // ───────── the statue of Mary: painted plaster, in as many blocks as the icon. A white dress with a blue sash, a blue mantle
  // over her head with a gold hem, her hands joined, on a low round base. His proportions: a big head, plain eyes, no mouth. ─────────
  const maryStatueVox = () => {
    const solid = new Map(), K = (x, y, z) => x + "," + y + "," + z, set = (x, y, z, c) => solid.set(K(x, y, z), [x, y, z, c]);
    const WHITE = ["#f6f1e6", "#f1ebde", "#faf6ee"], FOLD = "#d9d0bf", BLUE = ["#4f7dbb", "#4a77b4", "#5583c1"], DEEP = "#3a6199", GOLD = "#e0b040", SKIN = "#e4b78e", SHADE = "#c8966c", HAIR = "#6b4528", EYE = "#2a1a10";
    const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
    for (let y = 0; y < 5; y++) { const r = y < 3 ? 15.5 : 14.3; for (let x = -16; x <= 16; x++) for (let z = -13; z <= 13; z++) if ((x / r) ** 2 + (z / (r * 0.8)) ** 2 <= 1) set(x, y, z, y === 3 ? GOLD : pick(["#e6dcc8", "#ddd2bc"], x >> 1, y, z >> 1)); }   // the base
    // the dress and the mantle, wide at the hem and narrow at the shoulders
    for (let y = 5; y <= 38; y++) {
      const k = (y - 5) / 33, rx = lerp(13.6, 10.6, k * 1.1), rz = lerp(9.8, 7.4, k * 1.2);
      for (let x = -17; x <= 17; x++) for (let z = -14; z <= 14; z++) {
        const ax = Math.abs(x), open = lerp(8.6, 4.6, k), inDress = (x / (rx - 1.6)) ** 2 + (z / (rz - 1.2)) ** 2 <= 1, inCloak = (x / rx) ** 2 + (z / rz) ** 2 <= 1;
        if (inCloak && (z < 0 || ax > open)) { const edge = z > 0 && ax <= open + 1, hem = y < 6; set(x, y, z, edge || hem ? GOLD : (x * 3 + z * 2 + 200) % 11 === 0 ? DEEP : pick(BLUE, x >> 1, y >> 2, z >> 1)); }
        else if (inDress) set(x, y, z, y === 5 ? GOLD : (ax === 3 || ax === 6) && y < 24 ? FOLD : pick(WHITE, x >> 1, y >> 1, z >> 1));
      }
    }
    // the head under the mantle: a rounded block, open at the front for her face
    const HY = 48;
    for (let x = -13; x <= 13; x++) for (let y = 36; y <= 62; y++) for (let z = -11; z <= 9; z++) {
      const q = (Math.abs(x) / 12.6) ** 3 + (Math.abs(y - HY - 0.5) / 13) ** 3 + (Math.abs(z + 1) / 10) ** 3; if (q > 1) continue;
      const f = Math.max(Math.abs(x) / 8.6, y > HY ? (y - HY) / 8.6 : (HY - y) / 8.2), g = (Math.min(1, Math.abs(x) / 8.6)) ** 4 + (Math.min(1, Math.abs(y - HY) / 8.6)) ** 4;
      if (z > 4 && f <= 1 && g <= 1.15) continue;
      if (z > 2 && y < HY - 7 && Math.abs(x) < 7) continue;                                                                      // open under her chin
      const edge = z === Math.max(...[9, 8, 7, 6, 5].filter((q2) => (Math.abs(x) / 12.6) ** 3 + (Math.abs(y - HY - 0.5) / 13) ** 3 + (Math.abs(q2 + 1) / 10) ** 3 <= 1)) && y > HY - 9 && (Math.abs(x) / 9.7) ** 4 + (Math.abs(y - HY) / 9.7) ** 4 <= 1.15;
      set(x, y, z, edge ? GOLD : (x * 2 + z * 3 + 300) % 13 === 0 && y < HY + 6 ? DEEP : pick(BLUE, x >> 1, y >> 2, z >> 1));
    }
    for (let x = -8; x <= 8; x++) for (let y = HY - 8; y <= HY + 8; y++) { if ((Math.abs(x) / 8.7) ** 4 + (Math.abs(y - HY) / 8.7) ** 4 > 1.15) continue;
      const parting = y > HY + 7 - Math.abs(x) * 0.0 || (Math.abs(x) >= 4 && y > HY + 5) || (Math.abs(x) >= 7 && y > HY + 1); for (let z = 2; z <= (parting ? 6 : 5); z++) set(x, y, z, parting ? HAIR : y < HY - 6 ? SHADE : SKIN); }
    for (const e of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) set((e < 0 ? -5 : 3) + i, HY - 2 + j, 5, i === 1 + (e > 0 ? 1 : 1) && j === 3 ? "#ffffff" : EYE);
    for (const e of [-1, 1]) for (let i = 0; i < 2; i++) set(e < 0 ? -6 + i : 5 + i, HY - 4, 5, "#e8b196");                                       // a little warmth on her cheeks
    // the sleeves from both sides, and her two hands joined and pointing up
    for (const e of [-1, 1]) for (let i = 0; i < 8; i++) for (let j = -2; j <= 2; j++) for (let l = -2; l <= 2; l++) { if (Math.abs(j) + Math.abs(l) > 3) continue; set(e * (11 - i), 22 + (i >> 1) + j, 6 + (i >> 1) + l, i > 6 ? GOLD : pick(WHITE, i, j, l)); }
    for (let y = 25; y <= 34; y++) { const w = y > 32 ? 1 : y > 30 ? 2 : 3; for (let x = -w; x <= w; x++) for (let z = 8; z <= 12 - (y > 31 ? 1 : 0); z++) set(x, y, z, x === 0 && z >= 11 ? SHADE : SKIN); }
    // a blue sash, tied, with its two ends hanging down the dress
    for (let y = 9; y <= 21; y++) for (const x of [-2, -1, 1, 2]) { let z = 13; while (z > 0 && !solid.has(K(x, y, z))) z--; set(x, y, z + 1, y < 11 ? GOLD : BLUE[y % 3]); }
    const v = new Vox();                                                    // only the blocks that can be seen
    for (const [x, y, z, c] of solid.values()) if ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([a, b, d]) => !solid.has(K(x + a, y + b, z + d)))) v.set(x, y, z, c);
    return v;
  };
  // ───────── its pair, the Sacred Heart of Jesus: a white robe, a red mantle with a gold hem over his shoulders, his brown hair
  // and beard, one hand raised to bless, the other at his heart. Same base, size and proportions as Mary's. ─────────
  const jesusStatueVox = () => {
    const solid = new Map(), K = (x, y, z) => x + "," + y + "," + z, set = (x, y, z, c) => solid.set(K(x, y, z), [x, y, z, c]);
    const WHITE = ["#f6f1e6", "#f1ebde", "#faf6ee"], FOLD = "#d9d0bf", RED = ["#a8323a", "#a02e36", "#b03840"], DEEP = "#7e222a", GOLD = "#e0b040", SKIN = "#dca97c", SHADE = "#c08a5c", HAIR = ["#5a3820", "#54341d", "#613d24"], EYE = "#2a1a10";
    const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k)), hair = (x, y, z) => pick(HAIR, x >> 1, y >> 2, z >> 1);
    for (let y = 0; y < 5; y++) { const r = y < 3 ? 15.5 : 14.3; for (let x = -16; x <= 16; x++) for (let z = -13; z <= 13; z++) if ((x / r) ** 2 + (z / (r * 0.8)) ** 2 <= 1) set(x, y, z, y === 3 ? GOLD : pick(["#e6dcc8", "#ddd2bc"], x >> 1, y, z >> 1)); }   // the base
    for (let y = 5; y <= 38; y++) {                                         // the robe, and the mantle open in front
      const k = (y - 5) / 33, rx = lerp(12.8, 11.4, k), rz = lerp(9.4, 7.4, k * 1.2);
      for (let x = -17; x <= 17; x++) for (let z = -14; z <= 14; z++) {
        const ax = Math.abs(x), open = lerp(7.4, 5.4, k), inRobe = (x / (rx - 1.6)) ** 2 + (z / (rz - 1.2)) ** 2 <= 1, inCloak = (x / rx) ** 2 + (z / rz) ** 2 <= 1;
        if (inCloak && (z < 0 || ax > open)) set(x, y, z, (z > 0 && ax <= open + 1) || y < 6 ? GOLD : (x * 3 + z * 2 + 200) % 11 === 0 ? DEEP : pick(RED, x >> 1, y >> 2, z >> 1));
        else if (inRobe) set(x, y, z, y === 5 ? GOLD : (ax === 2 || ax === 5) && y < 22 ? FOLD : pick(WHITE, x >> 1, y >> 1, z >> 1));
      }
    }
    for (const x of [-1, 0]) for (const e of [-3, 3]) for (let z = 7; z <= 9; z++) set(x + e, 5, z, SKIN);                   // his feet under the hem
    // his head: long hair to the shoulders, open at the front for the face
    const HY = 48, face = (x, y) => (Math.abs(x) / 8.7) ** 4 + (Math.abs(y - HY) / 8.7) ** 4 <= 1.15;
    for (let x = -12; x <= 12; x++) for (let y = 34; y <= 60; y++) for (let z = -10; z <= 7; z++) {
      const low = y < HY, q = (Math.abs(x) / 11.4) ** 3 + (low ? 0 : (Math.abs(y - HY) / 12) ** 3) + (Math.abs(z + 1) / 8.6) ** 3; if (q > 1) continue;
      if (z > 2 && (face(x, y) || (y < HY && Math.abs(x) < 8))) continue;
      if (y < 38 && z > 4) continue;
      set(x, y, z, hair(x, y, z));
    }
    for (let x = -8; x <= 8; x++) for (let y = HY - 9; y <= HY + 8; y++) {
      const ax = Math.abs(x), chin = y < HY - 7 ? ax <= 4 : face(x, y); if (!chin) continue;
      const parting = y > HY + 7 || (ax >= 3 && y > HY + 5) || (ax >= 6 && y > HY + 2) || ax >= 8, beard = y <= HY - 5 || (ax >= 7 && y < HY - 1) || (y === HY - 4 && ax >= 1 && ax <= 4);
      for (let z = 2; z <= (parting || beard ? 6 : 5); z++) set(x, y, z, parting || beard ? hair(x, y, z) : SKIN);
    }
    for (const x of [-1, 0, 1]) set(x, HY - 5, 6, SHADE);                                                                   // his lips in the beard
    for (const e of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) set((e < 0 ? -5 : 3) + i, HY - 1 + j, 5, i === 2 && j === 3 ? "#ffffff" : EYE);
    // the arms: his right (our left) raised to bless, his left bent, its hand beside the heart
    const arm = (from, to, r, c) => { const n = 14; for (let i = 0; i <= n; i++) { const [ax, ay, az] = from.map((f, j) => f + (to[j] - f) * i / n); for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) if (x * x + y * y + z * z <= r * r) set(Math.round(ax) + x, Math.round(ay) + y, Math.round(az) + z, c(i, x, y, z)); } };
    const sleeve = (i, x, y, z) => i > 12 ? GOLD : pick(RED, x >> 1, (y + i) >> 1, z >> 1);
    arm([-11, 33, 2], [-14, 25, 7], 3.1, (i, x, y, z) => sleeve(0, x, y, z)); arm([-14, 25, 7], [-14, 32, 10], 2.7, sleeve);
    for (let y = 35; y <= 43; y++) for (let x = -16; x <= -12; x++) for (let z = 10; z <= 11; z++) { if (y > 39 && !(x === -14 || x === -13)) continue; if (y === 39 && x === -16) continue; set(x, y, z, y > 39 && z === 10 ? SHADE : SKIN); }   // two fingers up
    arm([11, 33, 2], [13, 24, 6], 3.1, (i, x, y, z) => sleeve(0, x, y, z)); arm([13, 24, 6], [8, 27, 10], 2.7, sleeve);
    for (let x = 3; x <= 7; x++) for (let y = 26; y <= 29; y++) for (let z = 10; z <= 11; z++) if (!(x === 3 && y > 27)) set(x, y, z, SKIN);
    // the heart, red in gold rays, with a small flame and cross on top
    const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."], hx = -4, hy = 34;
    for (let a = 0; a < 16; a++) for (let r = 4; r <= (a % 2 ? 5 : 6); r++) set(Math.round(Math.cos(a * Math.PI / 8) * r) - 1, Math.round(Math.sin(a * Math.PI / 8) * r) + 31, 8, GOLD);
    HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === "#") for (let z = 7; z <= 9; z++) set(hx + i, hy - j, z, j === 1 && i === 1 ? "#f08a80" : "#d02a30"); }));
    for (const [x, y, c] of [[-1, 35, "#f0a030"], [-1, 36, "#ffd75e"]]) set(x, y, 9, c);
    const v = new Vox();
    for (const [x, y, z, c] of solid.values()) if ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([a, b, d]) => !solid.has(K(x + a, y + b, z + d)))) v.set(x, y, z, c);
    // a gold halo behind his head: a ring with the three arms of the cross
    for (let x = -18; x <= 18; x++) for (let y = -18; y <= 18; y++) { const d = Math.hypot(x, y); if (d > 17.6 || (d < 15.4 && !(d > 9 && (Math.abs(x) <= 1 ? y > 0 : Math.abs(y) <= 1)))) continue; if (y < -11) continue; v.set(x, HY + y, -8, GOLD); }
    return v;
  };

  // ───────── the inside of the walls in small blocks: oak panels, cut stone pillars, a cornice, a painted wall behind the altar and the
  // stone arch before it (his wish, Dec 27: no bare walls) ─────────
  const dressWalls = (THREE, scene, { H, wx, ww, bs, bh, sz, sw, ss, wh, front }) => {
    const { fineLayer, pick, aside } = root.LessonCore.voxels, D = 0.05, L = fineLayer(D), r = L.r, OAK = ["#7e5230", "#754b2b", "#865a36"], TRIM = "#5e3a1e";
    const STONE = ["#e2d8c4", "#dad0ba", "#e8dfcd", "#d2c7b0"], PLASTER = ["#ece3d1", "#e8decb", "#efe7d7"], PAINT = ["#dcc598", "#d8c092", "#dfca9f"], top = r(H - 0.2);
    // one wall: `put(u, y, d, color)`, u along it, d out into the room; `holes` are its windows
    const face = (u0, u1, put, holes, posts, behind) => {
      const inside = (u, y, m = 0) => holes.some((o) => u >= r(o.c - o.w / 2) - m && u < r(o.c + o.w / 2) + m && y >= r(o.y) - m && y < r(o.y + o.h) + m);
      for (let u = u0; u < u1; u++) for (let y = 0; y < top; y++) {
        if (inside(u, y)) continue;
        if (inside(u, y, 2)) { put(u, y, 0, pick(STONE, u >> 2, y >> 3)); put(u, y, 1, pick(STONE, u >> 2, y >> 3)); continue; }      // cut stone round each window
        const post = posts.some((c) => Math.abs(u + 0.5 - r(c)) < 4.6), cap = posts.some((c) => Math.abs(u + 0.5 - r(c)) < 5.6) && (y < 7 || (y > r(4.1) && y < r(4.35)));
        if (y >= r(4.35)) { const k = y - r(4.35), out = k < 2 ? 2 : k < 3 ? 3 : k < 7 ? 1 : 3; for (let d = 0; d < out; d++) put(u, y, d, k === 2 ? GOLD2 : k > 2 && k < 7 ? ((u + 400) % 8 < 2 ? "#b8892a" : "#8a3a34") : pick(STONE, u >> 4, y)); continue; }
        if (post || cap) { for (let d = 0; d < (cap ? 4 : 3); d++) put(u, y, d, y % 9 === 0 && !cap ? "#cabfa8" : pick(STONE, Math.floor(y / 9), posts.length, 2)); continue; }
        if (behind) {                                                                                                      // behind the altar: a painted field with small gold crosses
          const a = ((u + 400) % 12) - 6, b = (y % 14) - 7; put(u, y, 0, y < 8 ? pick(STONE, u >> 3, y >> 2) : y < 10 ? "#8a3a34" : (a === 0 && Math.abs(b) < 3) || (b === 1 && Math.abs(a) < 2) ? "#c0913a" : pick(PAINT, u >> 4, y >> 3)); continue;
        }
        if (y < 22) { const rail = y > 19 || y < 3, st = (u + 400) % 13; put(u, y, 0, rail || st < 2 ? pick(["#6a4226", "#63401f"], u >> 3, y) : st === 2 || y === 3 || y === 19 ? TRIM : pick(OAK, Math.floor((u + 400) / 13), 1)); if (rail || st < 2) put(u, y, 1, y > 19 ? "#8a5c38" : pick(["#744a2a", "#6e4526"], u >> 3, y)); continue; }
        put(u, y, 0, pick(PLASTER, Math.floor((u + (Math.floor(y / 10) % 2) * 9) / 18), Math.floor(y / 10)));
      }
    };
    const zb = r(front), side = r(3.9), z1 = r(4.95), holesOf = sz.map((z) => ({ c: z, w: sw, y: ss, h: wh }));
    face(-side, side, (u, y, d, c) => L.set(u, y, zb + d, c), wx.map((x) => ({ c: x, w: ww, y: bs, h: bh })), [], true);
    for (const s of [-1, 1]) face(zb + 1, z1, (u, y, d, c) => L.set(s < 0 ? -side + d : side - 1 - d, y, u, c), holesOf, [-1.85, 1.5, 3.95], false);
    // the arch between the people and the sanctuary
    const R = 3.25, cy = 1.55, za = r(-1.95); for (let u = -side + 3; u < side - 3; u++) for (let y = 0; y < top; y++) {
      const x = (u + 0.5) * D, Y = (y + 0.5) * D, q = Y > cy ? Math.hypot(x, Y - cy) : Math.abs(x); if (q < R) continue; const rim = q < R + 0.3, n = Y > cy ? Math.floor(Math.atan2(Y - cy, Math.abs(x)) * 9) : Math.floor(y / 8);
      for (let d = 0; d < (rim ? 6 : 4); d++) L.set(u, y, za - 2 + d, rim ? (Y > cy ? pick(STONE, n, x < 0 ? 1 : 2, 7) : pick(STONE, n, 3, 7)) : q < R + 0.36 ? "#b8892a" : pick(PLASTER, u >> 4, y >> 3));
    }
    scene.add(aside(L.mesh(THREE, { cast: false })));
  };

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
      const fm = f.mesh(THREE, GV, { mat: { color: "#ffffff" } }); fm.position.set(x, y, -1.5 * GV); fm.receiveShadow = false; fm.castShadow = false; wg.add(fm);   // flush with the wall face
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
    dressWalls(THREE, scene, { H, wx, ww, bs, bh, sz, sw, ss, wh, front });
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
    for (const sx of [-1, 1]) box(0.15, DH, 0.3, "#d2c4a8", sx * (DW / 2 + 0.068), DH / 2, dz - 0.1, { cast: false });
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
    const wick = box(0.05, 0.1, 0.05, "#ffb347", lampGlass.position.x, lampGlass.position.y + 0.02, lampGlass.position.z + 0.06, { cast: false, emissive: new THREE.Color("#ff9a2a") }); flames.push(wick);   // the small flame that never goes out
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
    // pews in the nave, an aisle down the middle (`pews: false` leaves the floor open)
    if (opts.pews !== false) for (const z of [0.2, 1.3, 2.4]) for (const sx of [-1, 1]) { box(1.9, 0.08, 0.45, "#8a5a32", sx * 1.35, 0.45, z); box(1.9, 0.5, 0.07, "#7a4e2c", sx * 1.35, 0.72, z + 0.22); for (const e of [-1, 1]) box(0.07, 0.45, 0.45, "#6a4024", sx * 1.35 + e * 0.92, 0.22, z); }
    // ── by the doors: Mary (left as you face the altar) and Jesus (right), painted statues on stone pedestals, each with the
    // Diorama's candle rack in front (his note, Dec 22: "make a Jesus statue and put it in the back … along with this Mary one").
    const racks = [], NZ = dz - 0.22, SV = 0.021, SY = 0.84;                        // SY: the top of the pedestal, above the candles
    const niche = (x, z, inside) => {                               // a pointed niche on the wall behind: cut stone round a painted field with small gold crosses
      const v = new Vox(), W = 15, SP = 34, STONE = [MARBLE, MARBLE2, "#e4dbc9", "#cfc4b0"], arch = (a, y, w) => a <= w && (y <= SP || Math.hypot(a + w * 0.7, y - SP) <= w * 1.7);
      for (let a = -W - 4; a <= W + 4; a++) for (let y = 0; y <= SP + 32; y++) {
        const b = Math.abs(a); if (arch(b, y, W)) { const gold = (a + 60) % 6 === 0 && y % 6 === 3; v.set(a, y, 0, gold ? "#c89a3c" : pick(inside, a, y)); if (!arch(b + 1, y, W) || !arch(b, y + 1, W)) v.set(a, y, 1, GOLD); }
        else if (arch(b, y, W + 4)) for (let d = 0; d < 3; d++) v.set(a, y, d, (y + (b >> 2)) % 7 === 0 ? "#b8ad98" : pick(STONE, a >> 2, Math.floor(y / 7)));
      }
      const m = v.mesh(THREE, 0.036); m.position.set(x, 0.62, z); m.rotation.y = Math.PI; scene.add(m);
    };
    const statue = (vox, x, z, stars = false) => {
      box(0.75, SY - 0.06, 0.6, MARBLE2, x, (SY - 0.06) / 2, z); box(0.85, 0.06, 0.7, MARBLE, x, SY - 0.03, z); box(0.5, 0.4, 0.02, MARBLE, x, 0.45, z - 0.305); box(0.85, 0.08, 0.7, MARBLE, x, 0.04, z);
      const mesh = vox.mesh(THREE, SV, { material: new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 22, specular: new THREE.Color("#2c2a28"), emissive: new THREE.Color("#2a2622") }) });
      mesh.position.set(x, SY, z); mesh.rotation.y = Math.PI; scene.add(mesh);
      if (stars) {                                                   // Mary: a crown of twelve gold stars behind her head (Rev 12:1)
        const head = SY + 48 * SV, r = 0.46, starMat = new THREE.MeshPhongMaterial({ color: "#f0c040", emissive: "#6a4a08", shininess: 60 }), g5 = new THREE.BoxGeometry(0.026, 0.026, 0.026);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + Math.PI / 12, sx = x + Math.cos(a) * r, sy = head + Math.sin(a) * r;
          for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {     // a little plus-shaped star
            const m = new THREE.Mesh(g5, starMat); m.position.set(sx + dx * 0.026, sy + dy * 0.026, z + 0.17); m.castShadow = false; scene.add(m);
          }
        }
      }
      const spot = new THREE.SpotLight("#fff4e4", 0.72, 5, 0.42, 0.7, 1.1);              // a soft light from in front, so the colors show
      spot.position.set(x * 0.7, 2.9, z - 2.0); spot.target.position.set(x, SY + 0.75, z); scene.add(spot, spot.target);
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
    niche(-2.6, NZ, ["#6a2438", "#722a3e", "#642033"]); statue(maryStatueVox(), -2.6, 4.6, true); rack(-2.6, 3.9);
    niche(2.6, NZ, ["#27477e", "#2c4e88", "#234074"]); statue(jesusStatueVox(), 2.6, 4.6); rack(2.6, 3.9);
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
        mary: { pos: [-2.15, 1.7, 0.95], look: [-2.6, 1.42, 4.6] },
        jesus: { pos: [2.15, 1.7, 0.95], look: [2.6, 1.42, 4.6] },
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
        [-2.6, 4.6, 0.85, 0.7, 2.2], [2.6, 4.6, 0.85, 0.7, 2.2], [-2.6, 3.9, 1.2, 0.75, 1.0], [2.6, 3.9, 1.2, 0.75, 1.0]],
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
  for (const [k, f] of [["mary-statue", maryStatueVox], ["jesus-statue", jesusStatueVox]]) {
    PROPS[k] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(f().mesh(THREE, spec?.v ?? 0.022)); return { group }; }; PROPS[k].vox = f;
  }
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
