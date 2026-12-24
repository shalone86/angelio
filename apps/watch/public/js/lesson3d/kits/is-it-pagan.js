// How We Celebrate "Is Halloween Pagan?" and "Is Easter Pagan?": their own kit, added to the shared ones in ../core.js. Loaded after
// core.js and every kit below it in `kits:` (three-kings, how-we-live, icon-screen, doing-good, church-life, lent-easter). Code-made
// rooms and props; the people are his.
//   SETS["hallow-street"]  the street of his houses (three-kings.js) on Halloween: pumpkins, leaves, amber lights, a big moon. Houses go on
//                          h1…h5. Marks: k1-h … k5-h (children in a row), treat (the one with the sweets). Held: treats. Shots: wide, friends.
//   SETS["souling-lane"]   a cottage in old England at night, its door open. Marks: giver, soul-1 … soul-4. Held: cakes. Shots: wide, door.
//   SETS["saints-chapel"]  a chapel in old Rome with a gold wall of saints. Marks: pope-c, by-1 … by-6. Shots: wide, wall. Part chapel.light.
//   SETS["roman-house"]    a painted room in Rome where a pope meets a guest. Marks: host-r, guest-r, seat-1 … seat-3. Shots: wide, talk.
//   SETS["five-hundred"]   the hill by the lake (how-we-live.js) with a very big crowd (`crowd`: scripts/three.mjs SET_CROWDS). Shots: many, near.
//   SETS["egg-garden"]     the cloister garden with a table for coloring eggs, and two rabbits. Marks: e-1 … e-5. Shots: wide, eggs, bunnies. Parts eggs.dip, bunnies.hop.
//   PROPS: carved-pumpkin, soul-cakes, treat-bowl, dye-bowls.
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;
  const { SETS, PROPS, Vox } = root.LessonCore, { heldVox, putBack, asProp, fineLayer, mix, pick, hash, sun, jarVox } = root.LessonCore.voxels;
  const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const skin = (THREE, vox, size, o) => { const L = fineLayer(size); for (const [x, y, z, c] of vox.m.values()) L.set(x, y, z, c); return L.mesh(THREE, o); };
  const at = (into, mesh, x, y, z, ry = 0) => { mesh.position.set(x, y, z); mesh.rotation.y = ry; into.add(mesh); return mesh; };
  const disc = (v, r, y, c, r0 = -1, cx = 0, cz = 0) => { for (let x = -Math.ceil(r); x <= r; x++) for (let z = -Math.ceil(r); z <= r; z++) { const d = Math.hypot(x, z); if (d <= r && d > r0) v.set(cx + x, y, cz + z, typeof c === "function" ? c(x, y, z) : c); } };
  const P = (x, z, f, y = 0) => ({ pos: [x, y, z], face: f });

  // ───────── the pieces ─────────
  // a ribbed pumpkin; `face`: "smile" or "cross", cut right through and lit from inside
  const pumpkinVox = (face = "smile", lit = false) => {
    const v = new Vox(), R = 11, H = 17, cut = (x, y) => {
      if (face === "cross") return (Math.abs(x) <= 1 && y >= 3 && y <= 13) || (Math.abs(x) <= 4 && y >= 8 && y <= 10);
      if (face === "smile") return (y >= 10 && y <= 12 && Math.abs(Math.abs(x) - 4) <= 1) || (y === 7 && x === 0) || (Math.abs(x) <= 6 && y === (Math.abs(x) >= 5 ? 6 : Math.abs(x) >= 3 ? 5 : 4)) || (Math.abs(x) <= 4 && y === (Math.abs(x) >= 3 ? 4 : 3));
      return false; };
    for (let y = 0; y < H; y++) for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
      const a = Math.atan2(z, x), t = (y - 7.6) / 9.2, r = R * Math.sqrt(Math.max(0, 1 - t * t)) * (0.93 + 0.07 * Math.abs(Math.cos(a * 5))), d = Math.hypot(x, z);
      if (d > r || (y > 14 && d < 2.5)) continue;
      if (z > 0 && cut(x, y) && d > r - 3) continue;
      const deep = z > 0 && cut(x, y); if (lit !== deep) continue;                   // the light in the cuts is a mesh of its own
      v.set(x, y, z, deep ? (hash(x, y, z) < 0.5 ? "#ffd35c" : "#ffbe3a") : Math.abs(Math.cos(a * 5)) < 0.28 ? "#c8601c" : pick(["#e8822a", "#ec8a30", "#e07a24"], x, y, z)); }
    if (!lit) { for (let y = 14; y <= 20; y++) v.box(-1 + (y > 17 ? 1 : 0), y, -1, 1 + (y > 17 ? 1 : 0), y, 1, y % 2 ? "#6a7a34" : "#5a6a2c"); v.box(2, 16, 1, 5, 16, 3, "#5f8a3a"); v.box(4, 15, 3, 7, 15, 5, "#6a9a44"); }
    return v;
  };
  const pumpkin = (THREE, face, size, bright = true) => { const g = new THREE.Group(); g.add(skin(THREE, pumpkinVox(face), size)); if (face) { const m = skin(THREE, pumpkinVox(face, true), size, { cast: false }); if (bright) m.material = new THREE.MeshBasicMaterial({ vertexColors: true, color: "#ffffff" }); g.add(m); } return g; };
  const whole = (face) => { const v = pumpkinVox(face); for (const [x, y, z, c] of pumpkinVox(face, true).m.values()) v.set(x, y, z, c); return v; };
  // a plate of soul cakes: round spiced cakes, a cross pressed on each, currants round it
  const cakesVox = () => { const v = new Vox(); disc(v, 14, 0, "#b8895a"); disc(v, 14.4, 1, (x, y, z) => (Math.hypot(x, z) > 13 ? "#9a6e44" : "#c49a6a"));
    const cake = (cx, y, cz) => { for (let k = 0; k < 3; k++) disc(v, k === 1 ? 5.2 : 4.6, y + k, (x, _, z) => (k === 2 && (x === 0 || z === 0) ? "#8a5226" : k === 2 && Math.abs(x) === 2 && Math.abs(z) === 2 ? "#3a2030" : pick(k ? ["#d8a052", "#dca85c", "#d09448"] : ["#b87a38", "#b07230"], x + cx, k, z + cz)), -1, cx, cz); };
    cake(-6, 2, -5); cake(6, 2, -5); cake(0, 2, 6); cake(-1, 5, -1); return v; };
  // a wooden bowl of wrapped sweets
  const treatVox = () => { const v = new Vox(), C = ["#e8574a", "#f0b632", "#6ab0d8", "#8a5ab0", "#6aac48", "#f08a3c"]; for (let y = 0; y <= 6; y++) disc(v, 6 + y * 0.75, y, mix("#9a6238", 0.07), y ? 4.6 + y * 0.75 : -1); disc(v, 9, 5, "#7a4a28");
    for (let i = 0; i < 15; i++) { const a = i * 2.4, r = Math.sqrt(i / 15) * 7.4, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r), y = 6 + (r < 4 ? 2 : 0), c = C[i % 6]; v.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, c); v.set(x - 2, y + 1, z, "#fff6e0"); v.set(x + 2, y + 1, z, "#fff6e0"); v.set(x, y + 1, z, "#ffffff"); } return v; };
  // three little bowls of dye
  const dyeVox = (c = "#c8322c") => { const v = new Vox(), B = mix("#f4efe2", 0.02); for (let y = 0; y <= 7; y++) disc(v, 5 + y * 0.5, y, y === 6 ? "#7a9ac0" : B, y > 1 ? 3.7 + y * 0.5 : -1); disc(v, 7, 5, c); return v; };
  const eggVox = (c1, c2) => { const v = new Vox(); for (let y = 0; y <= 13; y++) { const t = (y - 5.6) / 7.6, r = 5 * Math.sqrt(Math.max(0, 1 - (t < 0 ? t * 1.32 : t) ** 2)); if (r > 0.4) disc(v, r, y, (x, _, z) => (c2 && (y === 5 || y === 8 || (y > 5 && y < 8 && ((x + z + 40) >> 1) % 2)) ? c2 : c1)); } return v; };
  PROPS["carved-pumpkin"] = asProp(() => whole("smile"), 0.02); PROPS["soul-cakes"] = asProp(cakesVox, 0.0165); PROPS["treat-bowl"] = asProp(treatVox, 0.018);
  PROPS["dye-bowls"] = asProp(() => { const v = new Vox(); [["#c8322c", -16], ["#3f6fb0", 0], ["#e8b030", 16]].forEach(([c, dx]) => { for (const [x, y, z, q] of dyeVox(c).m.values()) v.set(x + dx, y, z, q); }); return v; }, 0.016);
  const stars = (THREE, scene, n, z, y0, y1) => { const L = fineLayer(0.06); for (let i = 0; i < n; i++) L.set(Math.round((hash(i, 5, 1) - 0.5) * 420), Math.round((y0 + hash(i, 6, 2) * (y1 - y0)) / 0.06), 0, "#fff6d0"); const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); m.position.z = z; scene.add(m); };
  const moon = (THREE, scene, x, y, z, s = 0.11) => { const L = fineLayer(s); for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (Math.hypot(a, b) <= 9.3) L.set(a, b, 0, Math.hypot(a + 3, b - 2) < 2.4 || Math.hypot(a - 4, b + 3) < 1.9 || Math.hypot(a - 1, b - 6) < 1.3 ? "#e8dcb0" : "#fff6d6"); const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); m.position.set(x, y, z); scene.add(m); };

  // ───────── Halloween ─────────
  SETS["hallow-street"] = function (THREE, scene, opts) {
    const base = SETS["kings-street"](THREE, scene, opts), held = { treats: heldVox(THREE, scene, treatVox(), 0.018) }, AM = ["#ffb040", "#ff8a3a", "#ffd35c"]; let n = 0;
    held.treats.userData.grip = [0, -0.03, 0.06];
    for (const o of scene.children) { const g = o.geometry?.parameters; if (o.isMesh && g?.width === 0.07 && o.position.y > 2) { const c = new THREE.Color(AM[n++ % 3]); o.material.color.copy(c); o.material.emissive.copy(c); } }
    moon(THREE, scene, 5.4, 7.0, -13);
    const spots = [[-2.75, 0, -4.15, "smile", 0.0324, 0.1], [-4.5, 0, -4.2, "cross", 0.0284, 0.2], [-0.35, 0, -4.2, "cross", 0.0324, 0.1], [2.55, 0, -4.15, "smile", 0.0297, -0.1], [3.35, 0, -4.2, "", 0.0257, 0.4], [5.35, 0, -4.2, "smile", 0.0324, -0.2], [-3.35, 0.16, 1.62, "smile", 0.0270, 0.35], [3.5, 0.16, 1.6, "cross", 0.0284, -0.35]];
    for (const [x, y, z, f, s, r] of spots) { const p = pumpkin(THREE, f, s); p.position.set(x, y + 0.004, z); p.rotation.y = r; scene.add(p); }
    const L = fineLayer(0.03), LC = ["#d8702a", "#c8482a", "#e0a03a", "#a8562a"]; for (let i = 0; i < 130; i++) { const x = (hash(i, 1, 9) - 0.5) * 11, z = -4 + hash(i, 2, 9) * 5.2, a = L.r(x), b = L.r(z), c = LC[i % 4]; L.set(a, 0, b, c); L.set(a + 1, 0, b, c); L.set(a, 0, b + 1, c); if (i % 3 === 0) L.set(a - 1, 0, b, c); }
    const leaves = L.mesh(THREE, { cast: false }); leaves.position.y = 0.0195; scene.add(leaves);
    for (const [x, z] of [[-2.7, -3.7], [2.5, -3.7]]) { const l = new THREE.PointLight("#ff9a3a", 0.5, 2.6, 1.4); l.position.set(x, 0.4, z); scene.add(l); }
    const front = new THREE.PointLight("#ffe0b8", 0.55, 8, 1.2); front.position.set(0.2, 2.2, 2.4); scene.add(front);
    return { ...base, held, marks: { ...base.marks, "k1-h": P(-2.3, -1.5, 0.3), "k2-h": P(-1.2, -1.1, 0.15), "k3-h": P(-0.1, -1.35, 0.02), "k4-h": P(1.0, -1.1, -0.12), treat: P(2.2, -1.55, -0.5) },
      shots: { ...base.shots, wide: { pos: [0.35, 2.0, 4.7], look: [0.05, 1.15, -3.0] }, friends: { pos: [0.4, 1.5, 3.0], look: [-0.02, 0.85, -1.8] } }, tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  // a cottage of white plaster and dark beams under thatch, its door standing open
  SETS["souling-lane"] = function (THREE, scene) {
    scene.background = new THREE.Color("#141a3c"); scene.fog = new THREE.Fog("#1a2148", 13, 34);
    const V = 0.05, A = fineLayer(V), B = fineLayer(V), G = fineLayer(V), W = fineLayer(V), held = { cakes: heldVox(THREE, scene, cakesVox(), 0.0165) }; held.cakes.userData.grip = [0, 0.01, 0.06];
    const BEAM = mix("#4a2f1c", 0.09), PL = mix("#e8dcc2", 0.03), TH = (x, y, z) => pick(["#b8934a", "#a8843e", "#c4a058", "#9a7836"], x >> 1, y, z >> 2), GLOW = (x, y, z) => (hash(x, y, 3) < 0.5 ? "#ffd27a" : "#ffc45e");
    const cottage = (cx, z0, hw, doorAt, wins) => {                       // z0: the front wall's face, in blocks
      const H = 40, dep = 34;
      for (let x = cx - hw; x <= cx + hw; x++) for (let y = 0; y < H; y++) {
        const dx = x - doorAt, door = Math.abs(dx) <= 13 && y < 35; if (door) continue;
        const win = wins.find(([wx, wy]) => Math.abs(x - wx) <= 8 && y >= wy && y <= wy + 13);
        if (win) { const ex = x - win[0], ey = y - win[1]; if (Math.abs(ex) === 8 || ey === 0 || ey === 13) A.set(x, y, z0, BEAM(x, y, 0)); else if (ex === 0 || ey === 6 || ey === 7) A.set(x, y, z0 - 1, BEAM(x, y, 1)); else W.set(x, y, z0 - 2, GLOW(x, y)); continue; }
        const post = (x - cx + hw) % 22 < 3 || x > cx + hw - 3, rail = y < 3 || y >= H - 3 || (y >= 19 && y <= 21), brace = Math.abs(((x - cx + hw) % 22) - 3 - (y - 22)) <= 1 && y > 21;
        A.set(x, y, z0, y < 5 ? pick(["#8a8478", "#7c766a", "#969084"], x >> 2, y >> 1) : PL(x, y, 0)); if (post || rail || brace) A.set(x, y, z0 + 1, BEAM(x >> 1, y, 2)); }
      for (let y = 0; y < 38; y++) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) if (y < 38) A.set(doorAt + s * (14 + k), y, z0 + 2, BEAM(k, y >> 1, 4)); A.box((doorAt - 16) * V, 35 * V, z0 * V, (doorAt + 16.9) * V, 37.9 * V, (z0 + 2.9) * V, (x, y, z) => BEAM(x >> 1, y, z));
      for (const s of [-1, 1]) A.box((cx + s * hw - 1) * V, 0, (z0 - dep) * V, (cx + s * hw + 0.9) * V, H * V, (z0 - 0.1) * V, PL);
      // thatch: thick, its edge hanging over the wall, a ridge on top
      for (let k = 0; k <= 30; k++) for (let x = cx - hw - 6; x <= cx + hw + 6; x++) { const y = H - 2 + k, z = z0 + 6 - Math.round(k * 0.75), t = Math.round(Math.sin(x * 0.35) * 1.2); for (let q = 0; q < 5; q++) A.set(x, y + (k === 0 ? t * 0 : 0), z - q, TH(x + (k % 3), y >> 1, q)); if (k === 0) for (let q = 1; q <= 2 + ((x * 7) % 3 === 0 ? 1 : 0); q++) A.set(x, y - q, z - 1, TH(x, q, 1)); if (k >= 28) A.set(x, y + 1, z - 1, (x >> 2) % 2 ? "#8a6a30" : "#a8843e"); }
      return H;
    };
    const Z0 = -34, DX = 14; cottage(0, Z0, 52, DX, [[-30, 14], [42, 14]]); cottage(-118, Z0 - 40, 38, -110, [[-136, 14]]); cottage(124, Z0 - 44, 38, 116, [[142, 14]]);
    // inside the open door: a warm room, its hearth burning
    const room = fineLayer(V); room.box(-1.9, 0, -3.35, 2.55, 2.0, -3.3, mix("#c89a5e", 0.05)); room.box(-0.1, 0, -3.3, 1.5, 0.04, -1.75, mix("#7a5432", 0.08)); room.box(0.95, 0, -3.3, 1.45, 0.75, -3.1, (x, y, z) => pick(["#7a726a", "#6a625a"], x >> 1, y >> 1)); scene.add(room.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#6a4420") } }));
    A.box(-0.05, 0, -1.6, 1.45, 0.1, -1.25, (x, y, z) => pick(["#8a8478", "#969084"], x >> 3, 0, z >> 2)); A.box(1.42, 0.1, -1.58, 1.48, 1.72, -0.95, (x, y, z) => ((z & 7) === 0 ? "#4a2f1c" : pick(["#7a5030", "#855a38"], y >> 3, z >> 3)));
    // the lane: cobbles, grass at its sides, a low stone wall, two bare trees, a stack of wood
    for (let x = -170; x < 170; x++) for (let z = -90; z < 82; z++) { const lane = z > -22 + Math.sin(x * 0.05) * 2 && z < 46, path = Math.abs(x - DX) < 14 && z > -28 && z <= -20;
      if (lane || path) { const row = Math.floor(z / 5), u = x + (row % 2 ? 4 : 0), edge = ((z % 5) + 5) % 5 === 0 || ((u % 8) + 8) % 8 === 0; B.set(x, edge ? -2 : -1, z, edge ? "#3e3a40" : pick(["#6e6a70", "#625e66", "#7a767a", "#5a5660"], Math.floor(u / 8), row)); } else { B.set(x, -1, z, pick(["#3e5a38", "#466440", "#365032", "#3a5636"], x >> 1, z >> 1)); if (hash(x, z, 8) > 0.965 && z < 60) B.set(x, 0, z, "#4e7046"); } }
    for (const [a, b] of [[-168, -58], [60, 168]]) for (let x = a; x < b; x++) for (let y = 0; y < 11; y++) for (let q = 0; q < 5; q++) { const r = Math.floor(y / 3), u = x + r * 5; if (u % 9 === 0 && y % 3 === 0) continue; A.set(x, y, -30 + q, pick(["#77736e", "#6a6662", "#85817a"], Math.floor(u / 9), r, q >> 2)); }
    for (let i = 0; i < 9; i++) for (let r = 0; r < 3 - (i > 5 ? 1 : 0); r++) A.box(-1.95 + i * 0.13 + r * 0.05, r * 0.13, -1.6, -1.84 + i * 0.13 + r * 0.05, r * 0.13 + 0.11, -1.28, (x, y, z) => (z >= -26 ? "#c8a070" : pick(["#6a4a30", "#5a3e28"], x, y)));
    const branch = (x, y, z, a, b, len, w) => { for (let q = 0; q < len; q++) { const X = x + Math.cos(a) * Math.cos(b) * q * 0.05, Y = y + Math.sin(b) * q * 0.05, Z = z + Math.sin(a) * Math.cos(b) * q * 0.05, k = w * (1 - q / len * 0.6); G.box(X - k, Y, Z - k, X + k, Y + 0.05, Z + k, mix("#3a2c26", 0.1)); } const X = x + Math.cos(a) * Math.cos(b) * len * 0.05, Y = y + Math.sin(b) * len * 0.05, Z = z + Math.sin(a) * Math.cos(b) * len * 0.05; if (w > 0.035) for (let k = 0; k < 3; k++) branch(X, Y, Z, a + (k - 1) * 1.2 + hash(len, k, 1), b * 0.55 + 0.35 + hash(k, len, 2) * 0.3, Math.round(len * 0.62), w * 0.58); };
    branch(-3.7, 0, -0.95, 0.4, 1.45, 34, 0.11); branch(4.15, 0, -1.05, 2.6, 1.5, 36, 0.12);
    // a lantern on a post by the door, and a pumpkin-free step: this is long before pumpkins came to England
    A.box(-0.62, 0, -1.2, -0.56, 1.15, -1.14, "#3a2c22"); const lan = new Vox(); lan.box(-3, 0, -3, 3, 0, 3, "#2a2420"); lan.box(-2, 1, -2, 2, 6, 2, "#ffcf6a"); for (const a of [-3, 3]) for (const b of [-3, 3]) lan.box(a, 1, b, a, 6, b, "#2a2420"); lan.box(-3, 7, -3, 3, 7, 3, "#2a2420"); lan.box(-1, 8, -1, 1, 9, 1, "#2a2420"); at(scene, skin(THREE, lan, 0.032, { cast: false, mat: { emissive: new THREE.Color("#7a5a20") } }), -0.59, 1.15, -1.17);
    const glass = W.mesh(THREE, { cast: false }); glass.material = new THREE.MeshBasicMaterial({ vertexColors: true }); scene.add(A.mesh(THREE), B.mesh(THREE, { cast: false }), G.mesh(THREE), glass);
    stars(THREE, scene, 110, -17, 2.8, 11); moon(THREE, scene, 10.4, 4.9, -15.5, 0.085);
    scene.add(new THREE.HemisphereLight("#9aa4dc", "#54465a", 0.72)); sun(THREE, scene, "#c4ceff", 0.32, [-3.5, 9, 5], [0, 0, -0.8], 7);
    const pt = (c, i, r, x, y, z) => { const l = new THREE.PointLight(c, i, r, 1.2); l.position.set(x, y, z); scene.add(l); return l; }, fireL = pt("#ffb060", 1.0, 5.5, 0.7, 1.35, -1.9), lanL = pt("#ffc070", 0.6, 4, -0.59, 1.35, -0.8); pt("#ffe2c0", 0.42, 9, 0.3, 2.3, 3.4);
    return { held, marks: { giver: P(0.72, -0.98, -0.32), "soul-1": P(-0.62, -0.25, 0.85), "soul-2": P(-1.65, -0.3, 0.7), "soul-3": P(-2.45, 0.3, 0.75), "soul-4": P(1.9, -0.2, -0.75) },
      solids: [[0, -1.75, 5.2, 0.2, 2], [-0.59, -1.17, 0.2, 0.2, 1.2], [-1.4, -1.44, 1.2, 0.32, 0.4], [1.45, -1.26, 0.06, 0.64, 1.7]], solidNames: ["the cottage", "the lantern", "the wood", "the door"],
      shots: { wide: { pos: [0.4, 1.95, 5.6], look: [0.0, 1.2, -1.4] }, door: { pos: [0.1, 1.45, 3.5], look: [0.0, 0.8, -1.0] } },
      tick(t, idle) { putBack(held); fireL.intensity = 1.0 + Math.sin(idle * 8) * 0.07 + Math.sin(idle * 13.3) * 0.04; lanL.intensity = 0.6 + Math.sin(idle * 6.1) * 0.03; } };
  };

  // a chapel in old Rome: marble floor, columns, a wall of gold mosaic with the saints on it
  SETS["saints-chapel"] = function (THREE, scene) {
    scene.background = new THREE.Color("#3a2e2a");
    const V = 0.05, F = fineLayer(V), A = fineLayer(V), M = fineLayer(V), fl = [], ZW = -58, GOLD = (x, y, z) => pick(["#c08e2c", "#cc9c38", "#b48224", "#d8aa48", "#c49432"], x, y, z);
    for (let x = -100; x < 100; x++) for (let z = ZW; z < 96; z++) { const tx = ((x + 100) % 40) - 20, tz = ((z - ZW) % 40) - 20, d = Math.hypot(tx + 0.5, tz + 0.5); F.set(x, -1, z, d < 9 ? "#7a2f3a" : d < 11 ? "#f0e8d8" : d < 17 ? ((Math.floor(Math.atan2(tz, tx) * 5) + 40) % 2 ? "#3f6a5a" : "#e0d4bc") : Math.abs(tx) > 18 || Math.abs(tz) > 18 ? "#b8a888" : pick(["#c8bca4", "#beb098", "#d0c4ae"], x >> 3, z >> 3)); }
    for (let x = -100; x < 100; x++) for (let y = 0; y < 88; y++) {
      const c = y < 5 ? "#6a3a34" : y < 26 ? (((x + 100) % 25) < 2 || y < 7 || y > 23 ? "#e8dcc4" : pick(["#8a4a44", "#94524a", "#80423e"], (x + 100) / 25 | 0, y >> 3, x >> 3)) : y < 28 ? "#f0e4c8" : y < 31 ? ((x >> 1) % 3 === 0 ? "#2f5a8a" : y === 29 ? "#c8322c" : "#f0e0b0") : y > 82 ? ((x >> 1) % 3 === 0 ? "#c8322c" : "#2f5a8a") : GOLD(x, y); M.set(x, y, ZW, c); }
    // rays and stars over the saints, a cross in the middle
    for (let i = 0; i < 26; i++) { const sx = Math.round((hash(i, 3, 3) - 0.5) * 150), sy = 66 + Math.round(hash(i, 4, 3) * 13); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) M.set(sx + a, sy + b, ZW, "#fff6d8"); }
    const gold = M.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#140e02") } }); scene.add(gold);
    // the saints in the mosaic: the painted icons (icon-screen.js), each under an arch of small stones
    const icons = root.LessonCore.paintedIcon, WHO = ["icon-saint-george", "icon-saint-catherine", "icon-saint-peter", "icon-christ-teacher", "icon-saint-paul", "icon-saint-olga", "icon-saint-moses"];
    WHO.forEach((n, i) => { const x = (i - 3) * 1.12, w = i === 3 ? 0.96 : 0.82; if (icons && PROPS[n]) { const p = icons(THREE, n, w); p.position.set(x, 1.66, ZW * V + V + 0.012); scene.add(p); } });
    // columns of colored marble with leafy tops, a beam over them, hanging lamps
    for (const s of [-1, 1]) for (const z of [-2.1, -0.2, 1.7]) { const X = s * 4.15; for (let y = 0; y < 62; y++) { const r = y < 3 ? 6.5 : y < 5 ? 5.4 : y > 57 ? 7 : y > 50 ? 4.6 + (y - 50) * 0.3 : 4.2; for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const d = Math.hypot(a, b); if (d <= r && d > r - 1.6) A.set(A.r(X) + a, y, A.r(z) + b, y < 5 || y > 57 ? "#f0e8d8" : y > 50 ? ((a + b + y) % 3 === 0 ? "#c8a03a" : "#e8d8a8") : pick(["#8a5a5a", "#94625e", "#7e5050", "#a07068"], (a + y) >> 2, (b + y) >> 3)); } } }
    for (const s of [-1, 1]) A.box(s * 4.15 - 0.4, 3.1, -2.85, s * 4.15 + 0.4, 3.55, 3.4, (x, y, z) => (y === 66 ? "#c8a03a" : pick(["#e8dcc4", "#e0d2b8"], z >> 3, y >> 2)));
    for (const s of [-1, 1]) A.box(s * 5.0 - 0.05, 0, -2.85, s * 5.0, 4.4, 4.6, (x, y, z) => pick(["#c8b490", "#beaa86", "#d0bc9a"], y >> 3, (z + ((y >> 3) % 2) * 6) >> 4));
    // the altar: a marble block on two steps, a white cloth with a gold hem, two candles, a gold cross
    A.box(-1.7, 0, -2.75, 1.7, 0.15, -1.15, (x, y, z) => pick(["#e8dcc4", "#dccfb4"], x >> 3, z >> 3)); A.box(-0.75, 0.15, -2.5, 0.75, 0.88, -1.95, (x, y, z) => (Math.abs(x) > 12 || y < 5 ? "#d8c8a8" : "#ece0c8")); A.box(-0.8, 0.88, -2.55, 0.8, 0.92, -1.9, "#fbf8ee"); A.box(-0.8, 0.62, -1.9, 0.8, 0.92, -1.86, (x, y) => (y <= 13 ? "#d8a838" : Math.abs(x) % 6 < 1 && y < 16 ? "#c8322c" : "#fbf8ee"));
    const cross = new Vox(); cross.box(-1, 0, 0, 1, 22, 1, "#e0b040"); cross.box(-6, 13, 0, 6, 15, 1, "#e0b040"); cross.box(-4, 0, -2, 4, 1, 3, "#c8962e"); cross.set(0, 14, 2, "#c8322c"); at(scene, skin(THREE, cross, 0.017), 1.15, 0.15, -2.35);
    for (const x of [-0.58, 0.58]) { const c = PROPS["hand-candle"](THREE); c.group.position.set(x, 0.95, -2.2); scene.add(c.group); if (c.flame) fl.push(c.flame); }
    const lamps = []; for (const [x, z] of [[-2.2, -1.2], [2.2, -1.2], [0, 0.5]]) { const v = new Vox(); disc(v, 5, 0, "#c8962e", 2.6); disc(v, 5.6, 1, "#e0b040", 4); disc(v, 3.4, 1, "#ffe28a"); for (let k = 0; k < 3; k++) { const a = k * 2.094; for (let y = 2; y < 40; y++) v.set(Math.round(Math.cos(a) * 5 * Math.max(0, 1 - y / 26)), y, Math.round(Math.sin(a) * 5 * Math.max(0, 1 - y / 26)), "#a87a28"); } at(scene, skin(THREE, v, 0.03, { cast: false, mat: { emissive: new THREE.Color("#5a4010") } }), x, 2.75, z); }
    scene.add(F.mesh(THREE, { cast: false }), A.mesh(THREE)); scene.add(new THREE.HemisphereLight("#fff0d8", "#8a6a50", 0.66)); sun(THREE, scene, "#fff0d0", 0.45, [2.5, 9, 6], [0, 0, -1], 7);
    const L = new THREE.PointLight("#ffd48a", 0.6, 9, 1.2); L.position.set(0, 2.6, -0.6); scene.add(L); let k = 0;
    return { marks: { "pope-c": P(0, -1.42, 0, 0.15), "by-1": P(-1.45, -0.35, 0.7), "by-2": P(-2.45, -0.2, 0.75), "by-3": P(-2.95, 0.75, 0.9), "by-4": P(1.45, -0.35, -0.7), "by-5": P(2.45, -0.2, -0.75), "by-6": P(2.95, 0.75, -0.9) },
      solids: [[0, -2.2, 1.6, 0.7, 0.9], ...[-1, 1].flatMap((s) => [-2.1, -0.2, 1.7].map((z) => [s * 4.15, z, 0.6, 0.6, 3]))], solidNames: ["the altar", ...Array(6).fill("a column")],
      shots: { wide: { pos: [0.35, 2.0, 5.5], look: [0, 1.45, -2.0] }, wall: { pos: [0.3, 1.7, 3.9], look: [0, 1.35, -2.4] } }, parts: { "chapel.light": { fade: 3, set(v) { k = v; } } },
      tick(t, idle) { fl.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 2.3) * 0.12; }); L.intensity = 0.6 + smooth(k) * 0.5 + Math.sin(idle * 7) * 0.02; } };
  };

  // ───────── Easter ─────────
  // a room in a Roman house: red painted walls, a floor of small stones with fish, a door to a garden court
  SETS["roman-house"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a8d4f0");
    const V = 0.05, F = fineLayer(V), A = fineLayer(V), O = fineLayer(V), ZW = -46, RED = (x, y) => pick(["#a83a2e", "#a03428", "#b04234"], x >> 2, y >> 2), OC = (x, y) => pick(["#dca84a", "#d49e40", "#e0b056"], x >> 2, y >> 2);
    const door = (x, y) => { const a = x - 6; return Math.abs(a) <= 17 && (y < 40 || Math.hypot(a, y - 40) <= 17); };
    // the painted panels are laid out from the middle of the door, the same to both sides
    for (let x = -86; x < 99; x++) for (let y = 0; y < 76; y++) { if (door(x, y)) continue; const a = x - 6, rim = door(x - 2, y) || door(x + 2, y) || door(x, y - 2);
      const off = Math.abs(a), p = off < 21 ? 0 : (off - 21) % 34, inP = p > 2 && p < 32 && y > 14 && y < 60, edge = inP && (p < 4 || p > 30 || y < 16 || y > 58); A.set(x, y, ZW, rim ? "#f0e4cc" : y < 10 ? pick(["#3a3034", "#443a3e"], x >> 3, y >> 2) : y < 12 ? "#e8d8b8" : y > 70 ? ((off + 2) % 8 < 4 ? "#e8d8b8" : "#8a2c22") : y > 66 ? "#2f4a3a" : edge ? "#f0dca8" : inP ? RED(x, y) : OC(x, y)); if (rim) A.set(x, y, ZW + 1, "#e4d6ba"); }
    // painted in the middle of the two panels beside the door: a dove with a branch, and a shepherd's lamb
    const paint = (cx, cy, rows, pal) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (pal[c]) A.set(cx + i - (r.length >> 1), cy - j, ZW, pal[c]); }));
    paint(-32, 42, ["....ww......", "...wwww.....", "..owwww..g..", "...wwwwwg.g.", "...wwwwwwww.", "....wwwwwww.", ".....wwwww..", "......bb....", ".....bb....."], { w: "#fbf4e4", o: "#e8903a", g: "#6a9a4a", b: "#c87a3a" });
    paint(44, 42, ["..ww........", ".wkww.......", ".wwwwwwwwww.", "..wwwwwwwwww", "...wwwwwwwww", "...wwwwwwww.", "...k.k..k.k.", "...k.k..k.k.", "gg.gggggggg.", ".gggggggggg."], { w: "#fbf4e4", k: "#4a3a34", g: "#6a9a4a" });
    for (let x = -86; x < 99; x++) for (let z = ZW + 1; z < 90; z++) { const bx = Math.abs(x), bz = Math.abs(z - 8), rim = Math.max(bx - 52, bz - 30); F.set(x, -1, z, rim === 0 || rim === 5 ? "#2f3a4a" : rim > 0 && rim < 5 ? ((x + z) % 4 < 2 ? "#8a3026" : "#c8bca4") : rim < 0 ? pick(["#a8c4c0", "#9cbab8", "#90aeb2", "#b4ccc4"], x, z) : pick(["#c0b094", "#b6a588", "#c8b89c"], x, z)); }
    const fish = (cx, cz, s, c) => { for (let i = -13; i <= 13; i++) for (let j = -5; j <= 5; j++) if ((i / 11) ** 2 + (j / 5) ** 2 <= 1 || (i * s < -9 && Math.abs(j) <= -i * s - 8)) F.set(cx + i, -1, cz + j, Math.abs(j) === 4 || i === 8 * s ? "#2f4a6a" : i === 6 * s && j === -1 ? "#1a1a24" : pick(c, i >> 1, j)); };
    fish(-26, 20, 1, ["#4a7aa0", "#5a8ab0"]); fish(26, 20, -1, ["#c8703a", "#d8824a"]); fish(-34, -2, 1, ["#d8a840", "#c89834"]); fish(34, -2, -1, ["#4a7aa0", "#5a8ab0"]);
    // through the door: a small court with grass, a fountain bowl, cypress trees and a far wall
    O.box(-5, -0.05, -9, 5.5, 0, -2.35, (x, y, z) => pick(["#7ab054", "#6fa44c", "#84ba5c"], x >> 1, z >> 1)); O.box(-6, 0, -9.1, 7, 1.35, -9, (x, y) => pick(["#e8d4b0", "#dfc8a0"], x >> 3, y >> 2)); O.box(-0.1, -0.05, -8, 0.7, 0.01, -2.35, (x, y, z) => pick(["#e8dcc4", "#d8caae"], x >> 2, z >> 2));
    for (const [x, z, h] of [[-0.9, -7.6, 2.7], [1.55, -7.8, 3.0], [2.5, -6.4, 2.4], [-1.9, -6.6, 2.6]]) for (let y = 0; y < h / V; y++) { const r = 6.5 * Math.sin(Math.min(1, (y * V / h) * 0.93 + 0.12) * Math.PI) ** 0.7; for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) if (Math.hypot(a, b) <= r && Math.hypot(a, b) > r - 2) O.set(O.r(x) + a, y, O.r(z) + b, pick(["#3a6a3e", "#447648", "#305c36"], a, y >> 1, b)); }
    // a couch along each side, a low table with bread, figs and a jar, a tall lamp
    for (const s of [-1, 1]) { const X = s * 3.45; A.box(X - 0.45, 0, -1.7, X + 0.45, 0.28, 1.0, mix("#7a4e2c", 0.07)); A.box(X - 0.42, 0.28, -1.66, X + 0.42, 0.42, 0.96, (x, y, z) => ((z + 40) % 12 < 2 ? "#f0dca8" : s < 0 ? "#3f6a8a" : "#7a3a5a")); A.box(X - 0.36, 0.42, -1.6, X + 0.36, 0.58, -1.2, "#f0dca8"); }
    const T = fineLayer(0.025), TX = 1.95, TZ = -1.35; T.box(TX - 0.48, 0.4, TZ - 0.32, TX + 0.48, 0.45, TZ + 0.32, mix("#8a5a32", 0.06)); for (const a of [-0.42, 0.37]) for (const b of [-0.27, 0.22]) T.box(TX + a, 0, TZ + b, TX + a + 0.05, 0.4, TZ + b + 0.05, "#6e4526"); for (const [x, z] of [[-0.2, 0.05], [0.02, -0.08]]) T.ball(TX + x, 0.47, TZ + z, 0.13, 0.07, 0.13, mix("#c8904a", 0.08)); for (let i = 0; i < 6; i++) T.ball(TX + 0.24 + (i % 3) * 0.07, 0.475, TZ + 0.1 + (i >> 1) * 0.045, 0.034, 0.04, 0.034, i % 2 ? "#6a3a5a" : "#7a4a68"); scene.add(T.mesh(THREE)); at(scene, skin(THREE, jarVox(), 0.013), TX + 0.3, 0.45, TZ - 0.16);
    A.box(-2.42, 0, -1.9, -2.36, 1.35, -1.84, "#b8862e"); A.box(-2.56, 0, -2.04, -2.22, 0.05, -1.7, "#a87a28"); A.box(-2.52, 1.35, -2.0, -2.26, 1.42, -1.74, "#d0a040");
    scene.add(F.mesh(THREE, { cast: false }), A.mesh(THREE), O.mesh(THREE)); const lamp = PROPS["hand-candle"](THREE); if (lamp.halo) { const g = new THREE.Group(); g.add(lamp.flame, lamp.halo); const fy = lamp.flame.position.y; lamp.halo.position.set(0, 0.05, 0); lamp.flame.position.set(0, 0, 0); g.position.set(-2.39, 1.43 + fy * 0, -1.87); scene.add(g); }
    scene.add(new THREE.HemisphereLight("#fff6e8", "#a88868", 0.86)); sun(THREE, scene, "#fff2d4", 0.5, [2.6, 9, 5.5], [0, 0, -1], 7); const L = new THREE.PointLight("#ffe0b0", 0.35, 8, 1.2); L.position.set(0, 2.3, 2.6); scene.add(L);
    return { marks: { "host-r": P(0.62, -0.35, -0.95), "guest-r": P(-0.62, -0.35, 0.95), "guest-in": P(0.3, -2.0, 0), "seat-1": P(-1.95, -0.7, 0.7), "seat-2": P(2.15, -0.35, -0.75), "seat-3": P(-2.2, 0.45, 0.8) },
      solids: [[-3.45, -0.35, 0.9, 2.7, 0.5], [3.45, -0.35, 0.9, 2.7, 0.5], [TX, TZ, 0.96, 0.64, 0.5], [-2.39, -1.87, 0.3, 0.3, 1.4]], solidNames: ["a couch", "a couch", "the table", "the lamp"],
      shots: { wide: { pos: [0.3, 1.9, 5.2], look: [0.05, 1.25, -1.6] }, talk: { pos: [0.25, 1.5, 3.4], look: [0, 0.85, -0.6] } }, tick(t, idle) { if (lamp.flame) lamp.flame.scale.y = 1 + Math.sin(idle * 9) * 0.12; } };
  };

  SETS["five-hundred"] = function (THREE, scene, opts) {
    const base = SETS["beatitude-hill"](THREE, scene, opts), ground = base.ground || (() => 0), groups = [], J = [-1.33, 1.47]; let n = 0;
    const kinds = (opts.crowd || []).map((c) => Object.assign(c.frames.slice(0, 2).map((cells) => { const L = fineLayer(1); let ys = 99, xs = 99, xe = -99, zs = 99, ze = -99; for (const [x, y, z] of cells) { ys = Math.min(ys, y); xs = Math.min(xs, x); xe = Math.max(xe, x); zs = Math.min(zs, z); ze = Math.max(ze, z); } for (const [x, y, z, c] of cells) L.set(Math.round(x - xs), Math.round(y - ys), Math.round(z - zs), c); const m = L.mesh(THREE); m.geometry.translate(-(xe - xs + 1) / 2, 0, -(ze - zs + 1) / 2); return m; }), { small: c.small }));
    if (kinds.length) { const spots = []; for (let r = 0; r < 9; r++) for (let i = 0; i < 17; i++) { const x = -3.4 + i * 1.02 + (r % 2) * 0.5 + (hash(i, r, 1) - 0.5) * 0.2, z = -0.9 - r * 0.86 + (hash(i, r, 2) - 0.5) * 0.16; if (Math.hypot(x - J[0], z - J[1]) < 1.9) continue; if (z < -4.0 || x < -0.5) continue; spots.push([x, z]); }
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const x = 2.6 + i * 1.02 + (r % 2) * 0.45, z = -0.1 + r * 0.8; if (x - 1.2 > r * 0.5 + 1) spots.push([x, z]); }
      kinds.forEach((fr, k) => { const mine = spots.filter((_, i) => (i * 7 + (i >> 3)) % kinds.length === k); fr.forEach((m, f) => { const im = new THREE.InstancedMesh(m.geometry, m.material, mine.length), o = new THREE.Object3D(); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        mine.forEach(([x, z], i) => { const s = (0.94 + hash(i, k, 7) * 0.12) * 0.15 * (fr.small ? 0.8 : 1); o.position.set(x, ground(x, z), z); o.rotation.y = Math.atan2(J[0] - x, J[1] + 1.6 - z); o.scale.set(s, s, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; scene.add(im); groups.push({ im, f, k }); n += f ? 0 : mine.length; }); }); }
    return { ...base, crowdCount: n, marks: { ...base.marks, "jesus-many": P(J[0], J[1], 1.0), "near-1": P(0.3, 1.0, -1.2), "near-2": P(1.35, 0.6, -1.25), "near-3": P(0.55, -0.05, -0.95) }, shots: { ...base.shots, many: { pos: [-0.75, 3.5, 7.0], look: [0.85, 0.6, -1.4] }, near: { pos: [-0.3, 1.7, 5.0], look: [0.0, 0.85, 0.2] } },
      tick(t, idle, since, cast) { base.tick?.(t, idle, since, cast); for (const g of groups) g.im.visible = (Math.floor(idle * 1.6 + g.k * 0.37) % 2) === g.f; } };
  };

  SETS["egg-garden"] = function (THREE, scene, opts) {
    const base = SETS["cloister-class"](THREE, scene, opts), X = 0.05, Z = 2.1, W = 1.15, H = 0.46, T = fineLayer(0.025);
    T.box(X - W, H - 0.05, Z - 0.38, X + W, H, Z + 0.38, "#fbf6ea"); T.box(X - W, H - 0.24, Z + 0.38, X + W, H, Z + 0.405, (x, y) => (y === 9 ? "#f0a0b8" : y === 11 || y === 12 ? ((x >> 2) % 3 === 0 ? "#f0c040" : (x >> 2) % 3 === 1 ? "#8ac0e0" : "#fbf6ea") : "#fbf6ea")); for (const x of [X - W + 0.05, X + W - 0.1]) for (const z of [Z - 0.33, Z + 0.28]) T.box(x, 0, z, x + 0.05, H - 0.05, z + 0.05, "#7a4e2c"); scene.add(T.mesh(THREE));
    const DY = [["#c8322c", -0.36], ["#3f6fb0", 0.0], ["#e8b030", 0.36]]; for (const [c, x] of DY) at(scene, skin(THREE, dyeVox(c), 0.0165), X + x, H, Z + 0.12);
    [["#c8322c", "#f4d060", -0.95, 0.2], ["#d8453c", null, -0.78, 0.04], ["#3f6fb0", "#ffffff", -0.98, -0.02], ["#e8b030", "#c8322c", 0.78, 0.18], ["#c8322c", "#ffffff", 0.95, 0.04], ["#f6eedc", null, 0.72, -0.06], ["#f6eedc", null, 0.92, -0.18]].forEach(([a, b, x, z], i) => at(scene, skin(THREE, eggVox(a, b), 0.0125), X + x, H, Z + z, i));
    // one white egg goes down into the red, and comes up red
    const white = skin(THREE, eggVox("#f6eedc"), 0.0125), red = skin(THREE, eggVox("#c8322c", "#f4d060"), 0.0125), egg = new THREE.Group(); egg.add(white, red); scene.add(egg); let k = 0;
    // the two rabbits hop right across, from out of the picture to out of the picture, when part bunnies.hop is lit
    const HOP = 10, hop = root.LessonCore.critters(THREE, scene, [{ is: "rabbit-a", from: [-3.6, 0, 3.15], to: [3.6, 0, 3.15], across: true, first: -0.9, every: 99, speed: 0.86 }, { is: "rabbit-c", from: [3.6, 0, 2.78], to: [-3.6, 0, 2.78], across: true, first: -0.2, every: 99, speed: 0.82 }]); let hopped = 0;
    return { ...base, marks: { ...base.marks, "e-1": P(-1.68, 1.75, 0.7), "e-2": P(-0.62, 1.12, 0.2), "e-3": P(0.55, 1.12, -0.15), "e-4": P(1.62, 2.2, -0.75), "e-5": P(2.32, 1.42, -0.65) }, solids: [...(base.solids || []), [X, Z, W * 2, 0.76, 0.5]], solidNames: [...(base.solidNames || []), "the table"],
      shots: { ...base.shots, wide: { pos: [0.4, 2.0, 6.5], look: [0.05, 0.72, 1.4] }, eggs: { pos: [0.3, 1.45, 4.2], look: [0.02, 0.58, 1.8] }, bunnies: { pos: [0.3, 1.75, 6.5], look: [0.05, 0.32, 1.9] } }, parts: { ...base.parts, "eggs.dip": { fade: 4.5, set(v) { k = v; } }, "bunnies.hop": { fade: HOP, set(v) { hopped = v; } } },
      tick(t, idle, since, cast) { base.tick?.(t, idle, since, cast); hop(hopped > 0 && hopped < 1 ? hopped * HOP : -9); const d = smooth(k * 2.6) - smooth((k - 0.62) * 2.6), over = smooth(k * 4); egg.position.set(X - 0.36 + (1 - over) * 0.0, H + 0.2 - d * 0.16, Z + 0.12); white.visible = k < 0.5; red.visible = !white.visible; } };
  };
})(typeof window !== "undefined" ? window : globalThis);
