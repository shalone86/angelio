// "What Is the Easter Vigil?" (celebrate-3d 31, Dec 2026). Loads last, after lent-easter.js, church-walk.js, hail-mary.js and party-celebrate.js.
//   SETS["vigil-corner"]     the prayer corner at night, with the white and gold runner of `prayer-corner-day`. Home base of this lesson.
//   SETS["vigil-yard"]       a Latin churchyard at night, a big new fire (prop latin-parish on mark church). Marks: priest-f, deacon-f, server-f, from-1 … from-8
//                            (families coming in), by-1 … by-8 (round the fire). Held: great (the Easter candle), taper-1 … taper-8.
//                            Parts yard.fire, yard.great. Shots: come, fire.
//   SETS["vigil-dark"]       the Latin church in the dark (church-walk.js `mass-walk`). The deacon carries the Easter candle up the aisle, and the light goes
//                            from row to row. Marks: carry, carry-go, behind, behind-go and the rows. Held: lumen, light-1 … light-10. Part dark.spread. Shots: enter, glow.
//   SETS["vigil-creation"]   God makes the world (believe.js `creation`). Shots: begin, alive.
//   SETS["vigil-sea"]        the red sea (lent-easter.js) from high up on the far shore. Marks: walk-1 … walk-7 and go-1 … go-7. Shots: high, near.
//   SETS["vigil-gloria"]     the Latin church in white and full of lilies, the lights coming up. Marks: ring-l, ring-r. Held: bell-1, bell-2 (they swing). Part vigil.lights. Shot: sing, joy.
//   SETS["vigil-font"]       Baptism that night (sacraments.js `baptism-west`): the Easter candle, lilies. Marks: next, fam-1 … fam-5. Held: vow-1 … vow-6. Part font.vows. Shots: font, vows.
//   SETS["vigil-communion"]  Holy Communion that night (sacraments.js `communion-west`). Marks as there. Shot: receive.
//   SETS["pascha-walk"]      his Byzantine church at night, dark inside, with a path all the way round it. Marks: priest-w, priest-door, priest-out, w1 … w7, go1 … go7.
//                            Held: hc (the hand cross), pw1 … pw7. Part round.flood. Shots: round, doors.
//   SETS["pascha-bright"]    the Byzantine church in white and gold: the great chandelier, flowers, every lamp lit. Marks: priest-b, in1 … in8 and at1 … at8. Held: hcb, pb1 … pb8. Shots: enter, bright.
//   PROPS["church-chandelier"]: a gold ring of candles with a cross, as it hangs in a Byzantine church (.vox for the Drawings checklist).
//   PROPS["easter-fire"]: the new fire (.vox for the checklist). PROPS["easter-candle-stand"]: the lit Easter candle on its stand (thumbnail).
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels || !root.LessonCore.SETS["easter-vigil"] || !root.LessonCore.SETS["mass-walk"] || !root.LessonCore.SETS["ash-steps"]) return;
  const { SETS, PROPS, Vox } = root.LessonCore, { heldVox, putBack, boxer, asProp, fineLayer, pick, hash, treeVox, mix, aside } = root.LessonCore.voxels;
  const smooth = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const P = (x, z, face = 0, y = 0) => ({ pos: [x, y, z], face });
  const P2 = P;                                                         // the same, where P is a layer of blocks
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const lamp = (THREE, scene, c, k, x, y, z, d = 7) => { const l = new THREE.PointLight(c, k, d, 1.2); l.position.set(x, y, z); scene.add(l); return l; };
  const skin = (THREE, vox, size) => { const L = fineLayer(size); for (const [x, y, z, c] of vox.m.values()) L.set(x, y, z, c); return L.mesh(THREE); };
  const put = (scene, m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

  // ───────── fire and candles ─────────
  /** A flame of small blocks with a soft light round it. `tick(idle, i, k)`: k 0 is out, 1 burns. */
  const flame = (THREE, size = 1) => {
    const g = new THREE.Group(), f = new THREE.Group(), hc = PROPS["hand-candle"](THREE), V = 0.024 * size, v = new Vox();
    for (const [y, r, c] of [[0, 1.5, "#ff9a2a"], [1, 1.9, "#ffb347"], [2, 1.5, "#ffc860"], [3, 1.1, "#ffe08a"], [4, 0.5, "#fff4c0"]]) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, c);
    const m = v.mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); m.castShadow = false; f.add(m);
    hc.halo.position.set(0, 2.5 * V, 0); hc.halo.scale.setScalar(size); g.add(f, hc.halo);
    return { group: g, tick(idle, i = 0, k = 1) { g.visible = k > 0.02; f.scale.set(k, k * (1 + Math.sin(idle * 9 + i * 2.3) * 0.12), k); f.rotation.z = Math.sin(idle * 5 + i * 1.7) * 0.05; hc.halo.material.uniforms.amt.value = k * (0.88 + Math.sin(idle * 7 + i) * 0.08); } };
  };
  /** A small candle for a hand. Returns the held thing; `burn(k, idle, i)` lights it. */
  const taper = (THREE, scene, grip = [0.12, -0.16, 0.06]) => {
    const g = new THREE.Group(), c = PROPS["hand-candle"](THREE); c.group.position.set(-0.011, -0.24, -0.011); g.add(c.group); scene.add(g); g.position.set(0, -9, 0);
    g.userData = { box: new THREE.Vector3(0.1, 0.5, 0.1), home: [0, -9, 0], grip };
    g.burn = (k, idle, i = 0) => { c.flame.visible = c.halo.visible = k > 0.02; c.flame.scale.set(k, k * (1 + Math.sin(idle * 9 + i * 2.3) * 0.12), k); c.halo.material.uniforms.amt.value = k * (0.88 + Math.sin(idle * 7 + i) * 0.08); };
    return g;
  };
  /** The great Easter candle, light enough to carry: his `paschal-candle` with a flame of its own and a warm light. */
  const greatCandle = (THREE, scene, size = 0.0135, grip = [0.13, -0.3, 0.05]) => {
    const vox = PROPS["paschal-candle"].vox(), g = heldVox(THREE, scene, vox, size), f = flame(THREE, 1.35), l = new THREE.PointLight("#ffc06a", 0, 4.5, 1.3), h = g.userData.box.y / 2;
    f.group.position.set(0, h, 0); l.position.set(0, h + 0.12, 0.12); g.add(f.group, l); g.userData.grip = grip;
    g.burn = (k, idle) => { f.tick(idle, 3, k); l.intensity = k * (1.0 + Math.sin(idle * 8) * 0.06); };
    return g;
  };
  /** The great candle on its stand, in place. */
  const standing = (THREE, scene, x, z, size = 0.0165) => {
    const S = new Vox(), disc = (r, y, c) => { for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (Math.hypot(a, b) <= r) S.set(a, y, b, c); };
    disc(9, 0, "#8a6424"); disc(7.4, 1, "#c8963a"); disc(5, 2, "#d9ac44"); for (let y = 3; y <= 17; y++) disc(y === 9 || y === 10 ? 3.4 : 2.1, y, y === 9 || y === 10 ? "#e8c25a" : "#c8963a"); disc(5.4, 18, "#d9ac44"); disc(6, 19, "#e8c25a");
    put(scene, skin(THREE, S, 0.026), x, 0.012, z); put(scene, skin(THREE, PROPS["paschal-candle"].vox(), size), x, 0.012 + 20 * 0.026, z, 0.1);
    const f = flame(THREE, 1.5); f.group.position.set(x, 0.53 + 60 * size, z); scene.add(f.group); return f;
  };
  const lilies = (THREE, scene, list) => list.forEach(([x, y, z, s = 1, r = 0]) => { const g = PROPS["lily-pot"](THREE, {}).group; g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = r; scene.add(g); });

  // ───────── the new fire: a ring of stones, crossed logs, embers, and five tall flames ─────────
  const FLAMES = [[0, 0, 0.32, 5.2], [-0.157, 0.063, 0.213, 3.4], [0.171, 0.047, 0.207, 3.7], [0.029, 0.173, 0.167, 2.8], [0.013, -0.151, 0.219, 3.2]];
  const firePit = () => {
    const pit = new Vox();
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, x = Math.round(Math.cos(a) * 14), z = Math.round(Math.sin(a) * 14); pit.box(x - 2, 0, z - 2, x + 1, 3 + (i % 3 ? 0 : 1), z + 1, (p, q, r) => (q > 2 ? pick(["#8a847c", "#7e7870"], p >> 1, q, r >> 1) : pick(["#6b6660", "#5a5550", "#77716a"], p >> 1, q >> 1, r >> 1))); }
    for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) if (Math.hypot(x, z) < 11.5) pit.set(x, 0, z, pick(["#3a2c26", "#2e2420", "#8a3a1c", "#4a342a"], x, 0, z));
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + 0.2; for (let q = 0; q <= 12; q++) { const x = Math.round(Math.cos(a) * (12 - q)), z = Math.round(Math.sin(a) * (12 - q)), y = 1 + Math.round(q * 0.95); pit.box(x, y, z, x + 1, y + 1, z + 1, (p, b, r) => (q > 8 ? pick(["#c8542a", "#e0762e"], p, b, r) : q === 0 ? "#c8a070" : pick(["#6a4426", "#5c3a20", "#77502e"], p, b, r))); } }
    return pit;
  };
  PROPS["easter-fire"] = function (THREE) {
    const group = new THREE.Group(); group.add(skin(THREE, firePit(), 0.026));
    FLAMES.forEach(([x, z, y, s], i) => { const f = flame(THREE, s); f.group.position.set(x, y - 0.03, z); f.tick(0.4 * i, i, 1); group.add(f.group); });
    return { group };
  };
  PROPS["easter-fire"].vox = () => { const v = firePit(); for (const [cx, cz, y0, R, H] of [[0, 0, 11, 6, 22], [-6, 2, 8, 4, 14], [6, 2, 8, 4, 15]]) for (let y = 0; y <= H; y++) { const r = R * Math.pow(1 - y / H, 0.7) + 0.4, c = y < H * 0.3 ? "#ff9a2a" : y < H * 0.6 ? "#ffb347" : y < H * 0.85 ? "#ffc860" : "#fff4c0"; for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.hypot(x, z) <= r) v.set(cx + x, y0 + y, cz + z, c); } return v; };
  /** The great Easter candle on its stand, burning (for the thumbnail). */
  PROPS["easter-candle-stand"] = function (THREE) { const group = new THREE.Group(); standing(THREE, group, 0, 0).tick(0.4, 1, 1); return { group }; };

  // ───────── night outside: a deep blue sky, the full moon, hills, and a village with lit windows ─────────
  const softDisc = (THREE) => { if (typeof document === "undefined") return null; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); if (!x?.createRadialGradient) return null; const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.3, "rgba(255,255,255,.42)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
  const nightSky = (THREE, scene, { moon = [-6, 9, -24], hill = 1, ground = false } = {}) => {
    scene.background = new THREE.Color("#0f1638"); scene.fog = new THREE.Fog("#2b3466", 20, 62);
    const bg = new THREE.PlaneGeometry(130, 50, 1, 20), col = [], A = new THREE.Color("#6a76bc"), B = new THREE.Color("#1a2350"), q = new THREE.Color();
    for (let i = 0; i < bg.attributes.position.count; i++) { const y = bg.attributes.position.getY(i) + 16; q.copy(A).lerp(B, smooth(y / 26)); col.push(q.r, q.g, q.b); }
    bg.setAttribute("color", new THREE.BufferAttribute(new Float32Array(col), 3)); const sky = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); sky.position.set(0, 16, -46); scene.add(sky);
    const st = fineLayer(0.09); for (let i = 0; i < 260; i++) { const x = (hash(i, 51) - 0.5) * 90, y = 5 + hash(i, 52) * 26, b = hash(i, 54) > 0.86 ? 0.18 : 0.09; st.box(x, y, 0, x + b, y + b, 0.09, hash(i, 55) > 0.7 ? "#ffeec0" : "#e8ecff"); }
    const sm = st.mesh(THREE, { cast: false, recv: false }); sm.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); sm.position.z = -45; scene.add(sm);
    const mv = new Vox(); for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) if (x * x + y * y <= 146) mv.set(x, y, 0, Math.hypot(x - 4, y - 3) < 3.4 || Math.hypot(x + 5, y + 4) < 2.8 || Math.hypot(x + 3, y - 6) < 1.8 ? "#e6dcbc" : "#fff8e2");
    const mm = mv.mesh(THREE, 0.1, { material: new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }) }); mm.position.set(...moon); mm.castShadow = false; scene.add(mm);
    const t = softDisc(THREE); if (t) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: "#c8d0ff", transparent: true, opacity: 0.5, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); h.scale.setScalar(8.5); h.position.set(moon[0], moon[1], moon[2] - 0.3); h.userData.ignoreBounds = true; scene.add(h); }
    const far = fineLayer(0.4), H = (x, z, b, a) => Math.round(b + Math.sin(x * 0.09 + z) * a * 0.7 + Math.sin(x * 0.23 + z) * a * 0.35);
    for (let x = -95; x <= 95; x++) for (const [z, b, a, c] of [[-82, 14, 5, ["#2c3a5e", "#293658"]], [-66, 8, 4, ["#2c4650", "#294149", "#304c54"]]]) { const h = H(x, z, b * hill, a); for (let y = 0; y <= h; y++) far.set(x, y, z, pick(c, x >> 1, y >> 1)); }
    if (ground) for (let x = -95; x <= 95; x++) for (let z = -65; z < 20; z++) if (z < -47 || Math.abs(x + 0.5) > 37.4) far.set(x, -1, z, pick(["#3c5e4a", "#385846", "#42664e"], x >> 1, z >> 1));
    scene.add(far.mesh(THREE, { cast: false, recv: false }));
    // small houses on the near hill, their windows lit
    const V = 0.12, h = fineLayer(V), w = fineLayer(V);
    [-23, -18.5, -14.2, -10.6, 9.4, 12.6, 16.8, 21.5].forEach((x, i) => {
      const y = H(Math.round(x / 0.4), -66, 8 * hill, 4) * 0.4 + 0.15, z = -26.9 + hash(i, 5) * 0.3, W = 1.0 + hash(i, 1) * 0.5, T = 1.3 + hash(i, 2) * 0.5, wall = ["#8c88a4", "#a098a0", "#7e8aa8", "#9c8c90"][i % 4], roof = ["#6a3c48", "#4a4c70", "#74484a"][i % 3];
      h.box(x - W, y - 2, z - 0.8, x + W, y + T, z, mix(wall, 0.05)); for (let k = 0; k * V < W + 0.2; k++) h.box(x - W - 0.2 + k * V, y + T + k * V * 0.8, z - 1, x + W + 0.2 - k * V, y + T + (k + 1) * V * 0.8, z + 0.14, roof);
      for (const d of [-0.5, 0.35]) w.box(x + d * W, y + 0.45, z, x + d * W + 0.32, y + 0.95, z + 0.04, i % 3 ? "#ffd070" : "#ffbe58");
    });
    scene.add(h.mesh(THREE, { cast: false, recv: false })); const wm = w.mesh(THREE, { cast: false, recv: false }); wm.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); wm.position.z = 0.02; scene.add(wm);
  };
  /** Spring flowers in a bed: `list` of [x, z, wide, deep, count, colors]. They go into the fine layer P. */
  const beds = (P, list, y0 = 0) => list.forEach(([x, z, w, d, n, C], j) => { for (let i = 0; i < n; i++) { const px = x + (hash(i, j, 5) - 0.5) * w, pz = z + (hash(i, j, 6) - 0.5) * d, h = y0 + 0.13 + hash(i, j, 7) * 0.14, c = pick(C, i, j); P.box(px, y0, pz, px + 0.04, h, pz + 0.04, "#5f9a4c"); P.box(px - 0.04, y0, pz, px, y0 + 0.09, pz + 0.04, "#4c8442"); P.box(px - 0.04, h, pz - 0.04, px + 0.08, h + 0.08, pz + 0.08, c); P.box(px, h + 0.08, pz, px + 0.04, h + 0.12, pz + 0.04, c === "#fbf6ee" ? "#f6c83a" : c); } });
  const TULIP = ["#e8574a", "#f0a0b8", "#fbf6ee", "#f6d84a"], COOL = ["#a88ae0", "#8a74d0", "#fbf6ee"], GOLDEN = ["#f6d84a", "#fbf6ee", "#f0c040"];
  const bush = (P, x, z, r, C) => { P.ball(x, r * 0.72, z, r, r * 0.86, r * 0.9, (a, b, c) => pick(["#4a7e4c", "#3f7044", "#578c54", "#386640"], a >> 1, b >> 1, c >> 1), 0.22); for (let i = 0; i < 26; i++) { const a = hash(i, 1, 8) * 6.28, u = 0.25 + hash(i, 2, 8) * 0.95, px = x + Math.cos(a) * Math.cos(u) * r, py = r * 0.72 + Math.sin(u) * r * 0.86, pz = z + Math.sin(a) * Math.cos(u) * r * 0.9; P.box(px - 0.04, py - 0.04, pz - 0.04, px + 0.05, py + 0.04, pz + 0.05, C[i % C.length]); } };
  const blossom = (THREE, scene, x, z, s, seed, c = "#f8d4e0") => { const v = treeVox(seed, c), w = new Vox(); for (const [a, b, d, q] of v.m.values()) w.set(a, b, d, b > 14 && hash(a >> 1, b >> 1, d + seed) > 0.62 ? pick(["#f6d8e4", "#fbecf0", "#eec0d4"], a, b, d) : q); const m = skin(THREE, w, s); m.position.set(x, 0, z); m.rotation.y = seed; scene.add(m); };
  /** An iron lantern on a stone foot: a flame behind glass. Returns its flame. */
  const lantern = (THREE, scene, x, z, H = 0.95) => {
    const v = fineLayer(0.03), I = "#3a3c4a"; v.box(-0.13, 0, -0.13, 0.13, 0.12, 0.13, "#9a96a4"); v.box(-0.09, 0.12, -0.09, 0.09, 0.18, 0.09, "#aca8b4"); v.box(-0.03, 0.18, -0.03, 0.03, H, 0.03, I); v.box(-0.12, H, -0.12, 0.12, H + 0.03, 0.12, I); for (const a of [-0.12, 0.09]) for (const b of [-0.12, 0.09]) v.box(a, H + 0.03, b, a + 0.03, H + 0.33, b + 0.03, I); v.box(-0.15, H + 0.33, -0.15, 0.15, H + 0.36, 0.15, I); v.box(-0.09, H + 0.36, -0.09, 0.09, H + 0.42, 0.09, I); v.box(-0.03, H + 0.42, -0.03, 0.03, H + 0.48, 0.03, "#d8b04a");
    const m = v.mesh(THREE); m.position.set(x, 0, z); scene.add(m); const f = flame(THREE, 1.7); f.group.position.set(x, H + 0.06, z); f.group.userData.ignoreBounds = true; scene.add(f.group); return f;
  };
  /** Keep only the faces of a merged mesh whose middle passes `ok(x, y, z)`. */
  const crop = (mesh, ok) => { const g = mesh.geometry, p = g.attributes.position, out = []; for (let i = 0; i < g.index.count; i += 6) { const n = [0, 1, 2, 5].map((k) => g.index.getX(i + k)), c = [0, 1, 2].map((a) => n.reduce((q, j) => q + p.array[j * 3 + a], 0) / 4); if (ok(...c)) for (let k = 0; k < 6; k++) out.push(g.index.getX(i + k)); } g.setIndex(out); mesh.geometry = g.toNonIndexed(); };
  const repaint = (THREE, o, map) => { const a = o.geometry?.attributes?.color; if (!a || !o.isMesh || o.isInstancedMesh) return; const C = new THREE.Color(); for (let i = 0; i < a.count; i++) { const h = "#" + C.setRGB(a.getX(i), a.getY(i), a.getZ(i)).getHexString(); if (map[h]) { C.set(map[h]); a.setXYZ(i, C.r, C.g, C.b); } } a.needsUpdate = true; };
  // the stone parish church of "What Is Ash Wednesday?" (ash-wednesday.js), its violet cloth changed for Easter white and gold
  const WHITE = { "#6b3fa0": "#f7f2e6", "#623896": "#ece4d2", "#7547ac": "#fffaf0", "#4a2a80": "#f7f2e6" };
  const parish = (THREE, scene) => {
    const base = SETS["ash-steps"](THREE, scene, {}), keep = new Set(); for (const g of Object.values(base.held)) scene.remove(g);
    for (const o of [...scene.children]) {
      if (o.isLight || !o.isMesh || o.material.fog === false || o.position.z < -4 || o.geometry.type === "BoxGeometry") { scene.remove(o); continue; }
      repaint(THREE, o, WHITE); keep.add(o);
    }
    return { base, keep };
  };
  PROPS["parish-front"] = function (THREE) {
    const group = new THREE.Group(), { keep } = parish(THREE, group);
    for (const m of keep) crop(m, (x, y, z) => y > 0.012 && Math.abs(x) < 2.86 && z < -2.75 && z > -12 && !(x < -3.4 && y < 3.2) && !(x > 5.6)); group.children.forEach((m) => { m.position.z += 4; m.castShadow = true; }); return { group };
  };

  // ───────── home, at night ─────────
  SETS["vigil-corner"] = function (THREE, scene, opts) {
    const base = SETS["prayer-corner"](THREE, scene, opts);
    scene.traverse((o) => { if (o.isMesh && o.material?.color?.getHexString() === "5b2d86") o.material.color.set("#f3eee2"); });
    const m = new THREE.MeshLambertMaterial({ color: "#d4a436" });
    for (const dx of [-0.17, 0.17]) for (const [h, d, y, z] of [[0.004, 0.8, 0.784, -1.45], [0.25, 0.004, 0.66, -1.052]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, h, d), m); b.position.set(0.2 + dx, y, z); scene.add(b); }
    scene.add(new THREE.HemisphereLight("#fff0dc", "#7a6458", 0.2));
    const fill = new THREE.DirectionalLight("#ffe8c8", 0.2); fill.position.set(1.0, 2.6, 4.5); fill.target.position.set(-0.6, 0.6, -1.2); scene.add(fill, fill.target);
    const under = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.02, 9), new THREE.MeshLambertMaterial({ color: "#2a1810" })); under.position.set(0, -0.1, 0.9); scene.add(under);
    return { ...base, marks: { ...base.marks, rug: P(1.3, 0.1, -0.35), "board-side": P(2.0, -0.68, -0.75), "by-board": P(1.62, 0.25, -0.35), "recall-a": P(0.85, 0.95, -0.3), "class-a": P(1.02, 1.08, 1.9), "class-b": P(0.62, 0.22, 1.5) } };
  };

  // ───────── the new fire ─────────
  SETS["vigil-yard"] = function (THREE, scene, opts) {
    const { base, keep } = parish(THREE, scene), X = 0.15, Z = 0.1, held = {}, fl = [];
    nightSky(THREE, scene, { moon: [-7.4, 7.7, -26] });
    // every light in the church is out: dark glass, a dark nave behind the open doors
    for (const m of keep) { if (m.material.isMeshBasicMaterial) m.material.color.set("#4a5686"); if (m.material.emissive?.getHexString() === "4a3418") { m.material.emissive.set("#05060c"); m.material.color.set("#3a3a58"); } }
    // ivy up the wall, flower beds before it and at the corners of the square, blossoming trees behind the garden wall
    const P = fineLayer(0.04), F = -4.0;
    for (let i = 0; i < 520; i++) { const y = hash(i, 1) * 2.9, x = -2.45 + (hash(i, 2) - 0.5) * (0.8 - y * 0.16) + Math.sin(y * 3) * 0.1; P.box(x, y, F + 0.03, x + 0.08, y + 0.08, F + 0.07 + hash(i, 3) * 0.08, pick(["#4a7a48", "#3f6c42", "#588a50"], i, 4)); }
    for (const [x, z, w, d] of [[-4.35, 1.75, 1.5, 0.7], [4.75, 1.75, 1.5, 0.7], [-5.6, -1.2, 1.7, 0.7], [6.0, -0.7, 1.7, 0.7]]) { P.box(x - w / 2 - 0.08, 0, z - d / 2 - 0.08, x + w / 2 + 0.08, 0.12, z + d / 2 + 0.08, (a, b, c) => pick(["#b8b0a0", "#aaa292", "#c4bcac"], a >> 2, 0, c >> 2)); P.box(x - w / 2, 0.12, z - d / 2, x + w / 2, 0.16, z + d / 2, "#5a4034"); beds(P, [[x, z, w - 0.15, d - 0.15, 42, [TULIP, COOL, GOLDEN, TULIP][Math.round(Math.abs(x)) % 4]]], 0.16); }
    for (const [x, z, r] of [[-5.6, -2.55, 0.5], [-6.9, -2.5, 0.6], [7.5, -2.45, 0.6], [-3.6, -3.3, 0.42]]) bush(P, x, z, r, ["#fbf6ee", "#f0a0b8"]);
    scene.add(aside(P.mesh(THREE), 1.6)); blossom(THREE, scene, -6.6, -5.0, 0.092, 2); blossom(THREE, scene, -10.2, -4.6, 0.085, 5); blossom(THREE, scene, 8.6, -5.0, 0.092, 3); blossom(THREE, scene, 12.0, -5.4, 0.09, 4);
    put(scene, skin(THREE, firePit(), 0.026), X, 0.008, Z);
    for (const [x, z, y, s] of FLAMES) { const f = flame(THREE, s); f.group.position.set(X + x, y - 0.02, Z + z); scene.add(f.group); fl.push(f); }
    const sparks = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.022), new THREE.MeshBasicMaterial({ color: i & 1 ? "#ffb347" : "#ffd878" })); m.userData.ignoreBounds = true; scene.add(m); return m; });
    // moonlight from the left, and the warm light of the fire on faces and stones
    scene.add(new THREE.HemisphereLight("#a8b4f0", "#4a4658", 0.6)); const mo = root.LessonCore.voxels.sun(THREE, scene, "#c8d2ff", 0.3, [-5, 9, 6], [0, 0, -1], 9); mo.shadow.bias = -0.002; mo.shadow.normalBias = 0.03;
    const glow = lamp(THREE, scene, "#ff9c50", 0, X, 1.15, Z + 0.55, 8), wall = lamp(THREE, scene, "#ffa45c", 0, X, 1.9, Z - 1.7, 9);
    held.great = greatCandle(THREE, scene, 0.0125, [0, 0, -0.05]); for (let i = 1; i <= 8; i++) held[`taper-${i}`] = taper(THREE, scene);
    const by = [[-1.62, 0.12], [-2.62, -0.1], [-1.95, 1.12], [-2.85, 0.82], [1.85, 0.2], [2.85, -0.05], [1.95, 1.15], [2.75, 0.95]], M = {};
    by.forEach(([x, z], i) => { const fx = x * 1.03 + Math.sign(x) * 0.12, fz = z + 0.55; M[`by-${i + 1}`] = P2(x, z, toward(x, z, X, Z + 0.9)); M[`from-${i + 1}`] = P2(fx, fz, toward(fx, fz, x, z - 0.4)); });
    let on = 0, lit = 0;
    return { held, marks: { ...base.marks, "priest-f": P2(1.08, -0.95, -0.3), "deacon-f": P2(-1.0, -0.98, 0.1), ...M },
      solids: [...base.solids, [X, Z, 0.85, 0.85, 0.3]], solidNames: [...base.solidNames, "the fire"],
      shots: { come: { pos: [-0.9, 2.75, 8.3], look: [0.12, 1.5, -1.6] }, fire: { pos: [-0.2, 2.35, 7.1], look: [0.1, 1.1, -1.0] } },
      parts: { "yard.fire": { fade: 1.5, set(v) { on = smooth(v); } }, "yard.great": { fade: 1.0, set(v) { lit = smooth(v); } } },
      tick(t, idle) {
        putBack(held); fl.forEach((f, i) => f.tick(idle, i, on * (0.92 + Math.sin(idle * 6 + i) * 0.08))); glow.intensity = on * (0.85 + Math.sin(idle * 9) * 0.08); wall.intensity = on * (0.75 + Math.sin(idle * 7 + 1) * 0.07); held.great.burn(lit, idle);
        for (let i = 1; i <= 8; i++) held[`taper-${i}`].burn(0, idle, i);
        sparks.forEach((m, i) => { const k = (idle * 0.35 + hash(i, 4)) % 1; m.visible = on > 0.5; m.position.set(X + (hash(i, 1) - 0.5) * 0.4 + Math.sin(k * 7 + i) * 0.1, 0.75 + k * 1.5, Z + (hash(i, 2) - 0.5) * 0.4); m.scale.setScalar(1 - k * 0.8); });
      } };
  };

  // ───────── the light of Christ comes into the dark church ─────────
  const night = (scene, base, k) => { for (const l of base.windowLights || []) l.intensity *= k; for (const b of base.beams || []) b.visible = false; };
  SETS["vigil-dark"] = function (THREE, scene, opts) {
    const base = SETS["mass-walk"](THREE, scene, { ...opts, season: "white", night: true }), held = { lumen: greatCandle(THREE, scene, 0.0125, [0, 0, -0.05]) }, at0 = [], rows = [["u", 0.18], ["t", 0.42], ["s", 0.68]];
    // the front pews make room, and the middle ones are low benches this night, so that every face shows
    const pew = (o, z0, z1) => { const { x, y, z } = o.position; return o.isMesh && o.geometry.type === "BoxGeometry" && Math.abs(x) > 0.6 && Math.abs(x) < 3.1 && z > z0 && z < z1 && y > 0.05 && y < 0.8; };
    for (const o of [...scene.children]) if (pew(o, -0.1, 0.6) || (pew(o, 0.6, 2.2) && o.position.y > 0.6)) scene.remove(o);
    for (const o of scene.children) if (pew(o, 0.6, 3.6)) o.position.x += Math.sign(o.position.x) * 0.5;      // a wide aisle: the great candle stands beside the deacon
    const keep = base.solids.map((q, i) => !(base.solidNames[i] === "a pew" && q[1] < 0.8));
    // the candles by the two statues are out until the light of Christ comes; stone pillars, lilies, and a runner up the aisle
    const racks = []; for (const g of scene.children) if (g.isGroup && Math.abs(Math.abs(g.position.x) - 2.6) < 0.01 && Math.abs(g.position.z - 3.9) < 0.01) g.children.forEach((o) => { if (o.isPointLight || (o.isMesh && o.material.color.getHexString() === "ffe26a")) racks.push(o); });
    const S = fineLayer(0.05), ST = ["#d8ccb4", "#cfc2a8", "#e0d6c0"];
    for (const x of [-3.55, 3.55]) for (const z of [-0.75, 1.5, 3.45]) for (const [r, y0, y1, c] of [[0.3, 0, 0.12, 0], [0.25, 0.12, 0.24, 1], [0.17, 0.24, 2.9, 0], [0.24, 2.9, 3.02, 1], [0.3, 3.02, 3.2, 0]]) for (let u = -6; u < 6; u++) for (let w = -6; w < 6; w++) { const d = Math.hypot((u + 0.5) * 0.05, (w + 0.5) * 0.05); if (d < r) S.box(x + u * 0.05, y0, z + w * 0.05, x + u * 0.05 + 0.05, y1, z + w * 0.05 + 0.05, (a, y, b) => (c ? "#d4a436" : pick(ST, a >> 1, y >> 3, b >> 1))); }
    scene.add(S.mesh(THREE)); lilies(THREE, scene, [[-3.1, 0, -0.55, 0.85], [3.1, 0, -0.6, 0.85, 1], [-3.05, 0, 1.75, 0.8, 2], [3.05, 0, 1.7, 0.8, 3]]);
    const R = fineLayer(0.05); for (let x = -11; x < 11; x++) for (let z = -28; z < 90; z++) { const e = Math.min(x + 11, 10 - x); R.set(x, 0, z, e === 1 ? "#d4a436" : e === 3 && z % 4 < 2 ? "#c8963a" : (x + 40) % 8 === 4 && (z + 80) % 8 === 4 ? "#d8b04a" : pick(["#8a2a32", "#822630", "#922e38"], x >> 1, z >> 1)); } const rm = R.mesh(THREE, { cast: false }); rm.position.y = -0.036; scene.add(rm);
    base.glass?.color.set("#39406a"); const all = []; scene.traverse((o) => { if (o.isPointLight || o.isSpotLight) all.push([o, o.intensity]); }); all.forEach(([o, i]) => { o.intensity = i * 0.4; });
    base.room.hemi.intensity = 0.5; base.room.key.intensity = 0.16;
    // the light of each row, warmer and brighter as its candles catch
    const L = [[2.4], [1.0], [-0.5]].map(([z]) => [-1, 1].map((s) => lamp(THREE, scene, "#ffc27a", 0, s * 1.7, 1.55, z - 0.75, 4.2)));
    for (let i = 1; i <= 12; i++) { held[`light-${i}`] = taper(THREE, scene); at0.push(i <= 4 ? 0.7 : i <= 8 ? 0.5 : 0.18); }                                      // rows s, t, u: the light starts at the doors
    let k = 0; const amb = base.room.hemi;
    return { ...base, solids: base.solids.filter((_, i) => keep[i]).map((q) => (q[1] > 0.8 && q[1] < 3.6 && Math.abs(q[0]) < 2 ? [q[0] + Math.sign(q[0]) * 0.5, ...q.slice(1)] : q)), solidNames: base.solidNames.filter((_, i) => keep[i]), held: { ...base.held, ...held }, marks: { ...base.marks, carry: P(-0.02, 3.2, Math.PI), "carry-go": P(-0.1, 0.05, Math.PI), behind: P(0.42, 4.25, Math.PI), "behind-go": P(0.52, 1.2, Math.PI), ...Object.fromEntries([-2.38, -1.5, 1.5, 2.38].flatMap((x, i) => [[`u${i + 1}n`, P(x, 2.3, Math.PI)], [`t${i + 1}n`, P(x, 0.83, Math.PI)]])) },
      shots: { ...base.shots, enter: { pos: [0.75, 3.1, -3.75], look: [-0.02, 0.45, 1.5] }, glow: { pos: [0.42, 2.95, -3.75], look: [0.02, 0.4, 1.2] } },
      parts: { ...base.parts, "dark.spread": { fade: 7.5, set(v) { k = v; } } },
      tick(t, idle, since) {
        base.tick?.(t, idle, since); night(scene, base, 0.12); { const on = smooth((k - 0.66) / 0.2); racks.forEach((o, i) => { if (o.isPointLight) o.intensity *= on; else { o.visible = on > 0.02; o.scale.set(on, o.scale.y * on, on); } }); } putBack(held); held.lumen.burn(1, idle); amb.intensity = 0.5 + smooth(k) * 0.18;
        for (let i = 1; i <= 12; i++) held[`light-${i}`].burn(smooth((k - at0[i - 1] - ((i * 5) % 4) * 0.045) / 0.09), idle, i);
        L.forEach((q, r) => q.forEach((l, s) => { l.intensity = smooth((k - [0.18, 0.5, 0.75][r]) / 0.25) * (0.62 + Math.sin(idle * 7 + r * 2 + s) * 0.04); }));
      } };
  };

  // ───────── the beginning: God makes the world (believe.js `creation`, seen from closer) ─────────
  SETS["vigil-creation"] = (THREE, scene, opts) => { const base = SETS.creation(THREE, scene, opts); return { ...base, shots: { ...base.shots, begin: { pos: [1.4, 1.0, 9.4], look: [0.1, 0.55, 0] }, alive: { pos: [0.5, 0.9, 6.0], look: [-0.25, 0.1, 0] } } }; };

  // ───────── the sea, from the far shore ─────────
  SETS["vigil-sea"] = function (THREE, scene, opts) {
    const base = SETS["red-sea"](THREE, scene, opts), M = {}, W = [[-0.1, 0.1], [-0.52, 1.3], [0.55, 1.55], [-0.55, 2.75], [0.5, 3.0], [-0.5, 4.2], [0.55, 4.45]];
    const SEA = (x, z) => 0.056 * smooth((0.1 - z) / 0.5);                // the wet sand lies a little higher than the shore
    W.forEach(([x, z], i) => { M[`walk-${i + 1}`] = P(x, z, Math.PI, SEA(x, z)); M[`go-${i + 1}`] = P(x, z - 4.7, Math.PI, SEA(x, z - 4.7)); });
    const S = [["sheep-a", -0.62, 5.7], ["sheep-b", 0.62, 5.8], ["sheep-a", 0.02, 6.3]].map(([n, x, z], i) => { const a = root.LessonCore.beastFree(THREE, scene, n, x, z, Math.PI, 1, 0, null, null, { still: true, acts: [["look", 2.6], ["shake", 1.6], ["graze", 5]] }); a.group.rotation.y = Math.PI; return { a, x, z, i }; });
    return { ...base, ground: SEA, marks: { ...base.marks, ...M }, shots: { ...base.shots, high: { pos: [0.5, 6.0, -10.0], look: [0.05, 0.2, -0.6] }, near: { pos: [0.3, 4.3, -10.4], look: [0, 0.3, -2.6] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); const s = Math.max(0, Math.min(6.3, since ?? 0)); S.forEach(({ a, x, z, i }) => { a.group.position.set(x, SEA(x, z - s * 0.746), z - s * 0.746); a(idle, i, s < 6.3 ? { act: "step", phase: s * 7 + i, amp: 0.5 } : undefined); }); } };
  };

  // ───────── Glory to God! ─────────
  SETS["vigil-gloria"] = function (THREE, scene, opts) {
    const base = SETS["mass-walk"](THREE, scene, { ...opts, season: "white" }), y = base.room.P, held = {}, pf = standing(THREE, scene, 2.9, -1.35), all = [];
    // no pews in the way; the tabernacle a little flatter and a higher step for the priest, so he is seen over the altar (as in church-walk.js `mass-altar`)
    for (const o of [...scene.children]) { const p = o.position; if (o.isMesh && o.geometry.type === "BoxGeometry" && Math.abs(p.x) > 0.6 && Math.abs(p.x) < 3.1 && p.z > -0.1 && p.z < 3.6 && p.y > 0.05 && p.y < 0.8) scene.remove(o); if (Math.abs(p.x) < 0.02 && Math.abs(p.y - y) < 0.02 && Math.abs(p.z + 3.73) < 0.02) { o.scale.z = 0.5; p.z = -3.86; } }
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.2, 0.44), new THREE.MeshLambertMaterial({ color: "#c8b898" })); st.position.set(0, y + 0.38, -3.36); scene.add(st);
    lilies(THREE, scene, [[-0.62, y, -2.2, 0.55], [0.62, y, -2.2, 0.55, 1], [-2.15, y, -2.3, 0.85, 2], [2.62, y, -2.3, 0.85, 3], [-3.0, y, -2.3, 1], [3.35, y, -2.35, 1, 2], [-3.3, 0, -1.2, 0.9]]);
    for (const n of [1, 2]) { const g = held[`bell-${n}`] = new THREE.Group(), s = new THREE.Group(), m = skin(THREE, PROPS["hand-bell"].vox(), 0.0165); m.position.y = -20 * 0.0165; s.add(m); g.add(s); scene.add(g); g.userData = { box: new THREE.Vector3(0.2, 0.04, 0.2), home: [0, -9, 0], grip: [0.06, 0.0, 0.03] }; g.swing = s; }
    scene.traverse((o) => { if (o.isLight) all.push(o); }); const base0 = new Map(all.map((o) => [o, o.intensity])), extra = [[-1.9, 1.2], [1.9, 1.2], [0, -1.2]].map(([x, z]) => lamp(THREE, scene, "#fff0cc", 0, x, 3.0, z, 8)); let k = 0;
    return { ...base, held: { ...base.held, ...held }, marks: { ...base.marks, "altar-near": P(0, -3.39, 0, y + 0.48), "sing-1": P(-2.35, -0.95, 1.35), "sing-2": P(-1.72, 0.0, 1.45), "sing-3": P(-2.25, 0.12, 1.25), "sing-4": P(1.98, -0.85, -1.35), "sing-5": P(1.72, 0.05, -1.45), "sing-6": P(2.36, 0.2, -1.25), "ring-l": P(-1.35, -2.4, 0.2, y + 0.012), "ring-r": P(1.3, -2.36, -0.2, y + 0.012) }, solids: [...base.solids.map((q, i) => (base.solidNames[i] === "a pew" ? [q[0], 40, ...q.slice(2)] : q)), [2.9, -1.35, 0.5, 0.5, 1.6]], solidNames: [...base.solidNames, "the Easter candle"],
      shots: { ...base.shots, sing: { pos: [0.3, 2.75, 4.6], look: [0.03, 0.95, -1.6] }, joy: { pos: [0.1, 2.62, 4.3], look: [0.02, 0.98, -1.8] } },
      parts: { ...base.parts, "vigil.lights": { fade: 2.6, set(v) { k = smooth(v); } } },
      tick(t, idle, since) {
        base.tick?.(t, idle, since); night(scene, base, 0.2); putBack(held); pf.tick(idle, 2); base.glass?.color.set("#6a74a8");
        for (const n of [1, 2]) held[`bell-${n}`].swing.rotation.z = Math.sin(idle * 9 + n * 2) * 0.75;
        base.room.hemi.intensity = base0.get(base.room.hemi) * (0.6 + 0.35 * k); base.room.key.intensity = base0.get(base.room.key) * (0.4 + 0.5 * k); extra.forEach((l) => { l.intensity = 0.14 + k * 0.3; });
      } };
  };

  // ───────── the font ─────────
  SETS["vigil-font"] = function (THREE, scene, opts) {
    const base = SETS["baptism-west"](THREE, scene, opts), y = base.room.P, held = {};
    // the plain candle of that set makes way for the great Easter candle
    for (const o of [...scene.children]) if (o.isMesh && Math.abs(o.position.x + 1.15) < 0.02 && Math.abs(o.position.z + 1.25) < 0.02) o.visible = false;
    const pf = standing(THREE, scene, -1.15, -1.25, 0.0155); for (let i = 1; i <= 6; i++) held[`vow-${i}`] = taper(THREE, scene);
    lilies(THREE, scene, [[-0.95, y, -2.2, 0.75], [0.95, y, -2.2, 0.75, 1], [-3.3, y, -2.3, 1], [3.3, y, -2.3, 1, 2], [-1.75, 0, -1.35, 0.8, 1], [0.55, 0, -1.4, 0.6, 2]]);
    lamp(THREE, scene, "#ffdca8", 0.35, 0.3, 2.4, 2.0); let k = 0;
    return { ...base, held: { ...base.held, ...held },
      marks: { ...base.marks, next: P(-0.62, 0.42, 0.5), "fam-1": P(-1.75, -0.35, 0.85), "fam-2": P(-2.62, 0.05, 0.75), "fam-3": P(-1.72, 0.85, 0.6), "fam-4": P(1.85, -0.5, -0.65), "fam-5": P(1.35, 0.55, -0.6), "fam-6": P(2.42, 0.2, -0.85) },
      shots: { ...base.shots, font: { pos: [0.4, 2.65, 5.0], look: [0.02, 0.76, -0.5] }, vows: { pos: [0.1, 2.5, 4.95], look: [0.0, 0.76, -0.45] } },
      parts: { ...base.parts, "font.vows": { fade: 2.2, set(v) { k = v; } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); night(scene, base, 0.25); base.glass?.color.set("#6a74a8"); putBack(held); pf.tick(idle, 4); for (let i = 1; i <= 6; i++) held[`vow-${i}`].burn(smooth((k - i * 0.12) / 0.2), idle, i); } };
  };
  SETS["vigil-communion"] = function (THREE, scene, opts) {
    const base = SETS["communion-west"](THREE, scene, { ...opts, season: "white" }), y = base.room.P, pf = standing(THREE, scene, -1.75, -1.35, 0.0155); base.held.host.userData.grip = [-0.24, 0.15, 0.03];      // in the hand on the picture's side
    lilies(THREE, scene, [[-0.95, y, -2.2, 0.75], [0.95, y, -2.2, 0.75, 1], [-3.3, y, -2.3, 1], [3.3, y, -2.3, 1, 2], [-2.35, 0, -1.35, 0.8, 1], [2.9, 0, -1.3, 0.85, 1]]);
    return { ...base, shots: { ...base.shots, receive: { pos: [0.5, 2.05, 3.7], look: [0.55, 0.85, -0.5] } }, solids: [...base.solids, [-1.75, -1.35, 0.5, 0.5, 1.6]], solidNames: [...base.solidNames, "the Easter candle"],
      tick(t, idle, since) { base.tick?.(t, idle, since); night(scene, base, 0.25); base.glass?.color.set("#6a74a8"); pf.tick(idle, 4); } };
  };

  // ───────── Pascha at night: once round the church, to the closed doors ─────────
  SETS["pascha-walk"] = function (THREE, scene, opts) {
    const base = SETS["easter-church-night"](THREE, scene, opts), held = { hc: base.held.cross };
    const go = [[2.8, -1.0], [1.8, -1.28], [3.4, 0.0], [2.05, 0.05], [-1.6, -1.35], [-1.85, -0.15], [-2.8, -0.9]];
    // only the lights of that set stay: the ground, the garden and the sky are new here, in small blocks
    for (const o of [...scene.children]) if (!o.isLight && !o.target) { if (o !== base.held.cross) scene.remove(o); }
    nightSky(THREE, scene, { moon: [-14.6, 6.6, -28], ground: true, hill: 0.5 });
    const A = fineLayer(0.1), P0 = fineLayer(0.05), Q = fineLayer(0.04), GR = ["#5c8e54", "#54844e", "#66985c", "#4e7a4a", "#5f9058"];
    for (let x = -150; x < 150; x++) for (let z = -190; z < 75; z++) A.set(x, -1, z, pick(GR, x >> 2, z >> 2, hash(x, z) > 0.8 ? 1 : 0));
    // a path of flat stones all the way round the church and down to the gate, with a pale edge
    const S = ["#a49cae", "#9a92a6", "#b0a8b8", "#928aa0"], ring = (X, Z) => Math.abs(Math.max(Math.abs(X) - 3.55, Math.abs(Z + 4.55) - 2.25)), way = (X, Z) => (Z > -2.6 ? Math.abs(X - 0.15) - 0.32 : 9);
    for (let x = -100; x < 100; x++) for (let z = -160; z < 150; z++) { const X = (x + 0.5) * 0.05, Z = (z + 0.5) * 0.05, d = Math.min(ring(X, Z), way(X, Z)); if (d > 0.66) continue; const row = z >> 3, u = x + (row & 1) * 5, i = Math.floor(u / 10), joint = ((u % 10) + 10) % 10 === 0 || z % 8 === 0; P0.set(x, 0, z, d > 0.58 ? pick(["#c4bcc4", "#b8b0bc"], x >> 2, z >> 2) : joint ? "#6e6a7c" : pick(S, i, row)); }
    const pm = P0.mesh(THREE, { cast: false }); pm.position.y = -0.034; scene.add(pm);
    const on = (X, Z, m = 0.75) => Math.min(ring(X, Z), way(X, Z)) < m, stand = (X, Z) => go.some(([a, b]) => Math.hypot(a - X, b - Z) < 0.5) || (Math.abs(X) < 3.6 && Z > -1.75 && Z < 0.2);
    // grass in tufts, daisies, beds of tulips along the path, round bushes, a stone wall with a hedge
    for (let i = 0; i < 700; i++) { const x = (hash(i, 61) - 0.5) * 17, z = -8.4 + hash(i, 62) * 13.5; if (on(x, z) || stand(x, z) || (Math.abs(x) < 3 && z < -2.6 && z > -6.8)) continue; const c = pick(["#74a866", "#6a9c5e", "#82b470"], i, 1); Q.box(x, 0, z, x + 0.04, 0.07 + hash(i, 63) * 0.08, z + 0.04, c); Q.box(x + 0.04, 0, z + 0.04, x + 0.08, 0.06, z + 0.08, c); if (i % 4 === 0) Q.box(x - 0.04, 0.1, z - 0.04, x + 0.08, 0.15, z + 0.08, i % 8 ? "#fbf6ee" : "#f6d84a"); }
    beds(Q, [[-1.12, 1.9, 0.42, 1.9, 46, TULIP], [1.42, 1.9, 0.42, 1.9, 46, TULIP], [-1.12, 4.3, 0.42, 1.6, 34, GOLDEN], [1.42, 4.3, 0.42, 1.6, 34, GOLDEN], [-2.2, 1.3, 1.2, 0.4, 26, COOL], [3.0, 1.3, 1.2, 0.4, 26, COOL], [-5.1, -3.6, 0.6, 1.6, 36, COOL], [-4.9, -0.9, 0.9, 0.5, 26, TULIP], [5.0, -0.9, 0.9, 0.5, 26, GOLDEN]]);
    for (const [x, z, r, C] of [[-5.0, -5.6, 0.55, ["#fbf6ee"]], [-5.7, -2.1, 0.5, ["#f0a0b8", "#fbf6ee"]], [5.0, -2.2, 0.52, ["#f0a0b8", "#fbf6ee"]], [5.4, -4.9, 0.6, ["#fbf6ee"]], [-3.4, 1.7, 0.38, ["#f6d84a"]], [4.1, 1.6, 0.4, ["#e8574a", "#fbf6ee"]]]) bush(Q, x, z, r, C);
    const W = fineLayer(0.05), ST = root.LessonCore.voxels.ashlar(["#a8a2b0", "#9c96a6", "#b4aebc", "#8e889a"], "x", 5, 9), SZ = root.LessonCore.voxels.ashlar(["#a8a2b0", "#9c96a6", "#b4aebc", "#8e889a"], "z", 5, 9);
    W.box(-8.4, 0, -8.6, 8.6, 0.8, -8.3, ST); W.box(-8.5, 0.8, -8.65, 8.7, 0.9, -8.25, "#c8c2cc"); for (const x of [-8.4, 8.3]) { W.box(x, 0, -8.3, x + 0.3, 0.8, 4.5, SZ); W.box(x - 0.05, 0.8, -8.3, x + 0.35, 0.9, 4.5, "#c8c2cc"); }
    for (const [x0, x1] of [[-8, -4.6], [4.8, 8.2]]) W.box(x0, 0, -8.15, x1, 1.05, -7.75, (a, y, c) => pick(["#4a7e4c", "#3f7044", "#578c54", "#386640"], a >> 1, y >> 1, c >> 1));
    scene.add(aside(A.mesh(THREE, { cast: false }), 0.5), aside(Q.mesh(THREE), 1.4), W.mesh(THREE));
    blossom(THREE, scene, -7.0, -5.6, 0.085, 2); blossom(THREE, scene, 6.7, -5.6, 0.085, 3); blossom(THREE, scene, -10.6, -7.4, 0.09, 5); blossom(THREE, scene, 11.2, -7.0, 0.09, 4);
    const LAMPS = [[-5.9, -0.2], [4.2, 0.7], [-4.45, -1.75], [4.5, -1.6], [-4.45, -5.0]], lamps = LAMPS.map(([x, z]) => lantern(THREE, scene, x, z));
    for (let i = 1; i <= 7; i++) held[`pw${i}`] = taper(THREE, scene);
    const M = {}, SX = -3.45, back = [];
    // where each one starts (along the side of the church and behind it), and where each one stops, before the doors
    for (let i = 0; i < 7; i++) { const d = i * 1.05 + (i > 2 ? 0.5 : 0); back.push(d < 2.6 ? [SX, -4.4 - d] : [SX + (d - 2.6) + 0.1, -7.05]); }
    go.forEach(([x, z], i) => { M[`w${i + 1}`] = P(back[i][0], back[i][1], i < 2 ? 0 : -Math.PI / 2); M[`go${i + 1}`] = P(x, z, toward(x, z, 0.15, 1.2)); });
    held.hc.userData.grip = [0, -0.2, 0.05]; const flood = lamp(THREE, scene, "#ffe4b8", 0, 0.15, 1.5, -1.2, 7), panes = []; let open = 0; lamp(THREE, scene, "#ffcf98", 0.35, -3.2, 2.4, 1.2, 7); lamp(THREE, scene, "#ffc27a", 0.45, -4.3, 1.5, -1.5, 5);
    return { ...base, solids: [...base.solids, [5.6, -4.35, 6, 0.3, 1.2], ...LAMPS.map(([x, z]) => [x, z, 0.3, 0.3, 1.4])], solidNames: [...base.solidNames, "the garden side (nobody walks there)", ...LAMPS.map(() => "a lantern")], held, marks: { ...base.marks, ...M, "house-l": P(-11.4, -10.6, 0.35), "house-r": P(9.6, -10.8, -0.25), "priest-w": P(SX, -3.35, 0), "priest-door": P(0.15, -2.28, Math.PI), "priest-out": P(0.15, -1.95, 0) },
      shots: { ...base.shots, round: { pos: [-5.0, 3.3, 5.6], look: [-0.95, 1.35, -3.0] }, doors: { pos: [-0.75, 2.35, 5.9], look: [0.15, 1.25, -2.2] } },
      parts: { ...base.parts, "round.flood": { fade: 1.8, set(v) { open = smooth(v); } } },
      tick(t, idle, since) {
        base.tick?.(t, idle, since); flood.intensity = open * (0.5 + Math.sin(idle * 6) * 0.02);
        // the windows of the dark church are dark, until it is full of light (its own `glow` part)
        if (!panes.length) scene.traverse((o) => { if (o.isMesh && o.material?.transparent && o.material.emissive && o.material.color.getHexString() === "bfe3ff") panes.push(o.material); });
        panes.forEach((m) => { if (m.emissiveIntensity < 0.3) { m.color.set("#26305a"); m.opacity = 0.93; } });
        lamps.forEach((f, i) => f.tick(idle, i, 1)); for (const [n, g] of Object.entries(held)) if (n !== "hc") { g.position.set(0, -9, 0); g.quaternion.identity(); g.burn(1, idle, n.charCodeAt(2)); } } };
  };

  // the great chandelier: a gold ring held by chains, eight candles in red glass, a cross in the middle
  const chandelierVox = () => {
    const v = new Vox(), G = ["#d4a436", "#c8963a", "#e2b84e"], R = 23;
    for (let x = -R - 1; x <= R + 1; x++) for (let z = -R - 1; z <= R + 1; z++) { const d = Math.hypot(x, z); if (d <= R + 0.4 && d > R - 2) for (let y = 8; y <= 12; y++) v.set(x, y, z, y === 8 || y === 12 ? "#f0c85a" : (Math.round(Math.atan2(z, x) * 12) % 3 ? pick(G, x, y, z) : "#8a2a32")); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, x = Math.round(Math.cos(a) * (R - 0.5)), z = Math.round(Math.sin(a) * (R - 0.5)); v.box(x - 1, 13, z - 1, x + 1, 13, z + 1, "#f0c85a"); v.box(x - 1, 14, z - 1, x + 1, 15, z + 1, i & 1 ? "#c8322c" : "#d8453c"); v.box(x, 16, z, x, 20, z, "#f7efd8"); v.box(x, 21, z, x, 23, z, "#ffb347"); v.box(x, 5, z, x, 7, z, "#e8c25a"); v.set(x, 4, z, "#c8322c"); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.2832 + 0.26, X = Math.cos(a) * (R - 1), Z = Math.sin(a) * (R - 1); for (let q = 0; q <= 60; q++) { const k = q / 60, x = Math.round(X * (1 - k)), z = Math.round(Z * (1 - k)), y = 13 + Math.round(k * 40); if (q % 3) v.set(x, y, z, "#c8963a"); } }
    for (let y = 22; y <= 58; y++) v.box(0, y, 0, 0, y, 0, y % 4 ? "#c8963a" : "#f0c85a"); for (let y = 53; y <= 55; y++) v.box(-2, y, -2, 2, y, 2, "#e2b84e");
    v.box(-1, 2, 0, 0, 24, 0, "#f0c85a"); v.box(-4, 19, 0, 3, 20, 0, "#f0c85a"); v.box(-7, 14, 0, 6, 15, 0, "#f0c85a"); for (let k = -4; k <= 3; k++) v.set(k, 7 - Math.round(k * 0.4), 0, "#f0c85a");
    return v;
  };
  PROPS["church-chandelier"] = asProp(chandelierVox, 0.03);

  SETS["pascha-bright"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), held = { hcb: null }, H = 0.03, CY = 3.55, CZ = -1.3, glow = [];
    { const g = new THREE.Group(), c = PROPS["hand-cross"](THREE).group; g.add(c); scene.add(g); const B = new THREE.Box3().setFromObject(c), m = B.getCenter(new THREE.Vector3()); c.position.sub(m); g.userData = { box: B.getSize(new THREE.Vector3()), home: [0, -9, 0], grip: [0, -0.2, 0.05] }; held.hcb = g; }
    put(scene, skin(THREE, chandelierVox(), H), 0, CY, CZ);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, f = flame(THREE, 0.9); f.group.position.set(Math.round(Math.cos(a) * 22.5) * H, CY + 21 * H, CZ + Math.round(Math.sin(a) * 22.5) * H); scene.add(f.group); glow.push(f); }
    // white and gold: a long runner on the floor, garlands on the icon screen, flowers before it
    const R = fineLayer(0.05); for (let x = -13; x < 13; x++) for (let z = -52; z < 90; z++) { const e = Math.min(x + 13, 12 - x); if (Math.hypot(x, z + 26) < 0) continue; R.set(x, 0, z, e === 1 ? "#d4a436" : e === 3 && z % 4 < 2 ? "#e2b84e" : (x + 40) % 8 === 4 && (z + 80) % 8 === 4 ? "#e8c25a" : pick(["#f7f2e6", "#f3ecdc"], x >> 1, z >> 1)); }
    const rm = R.mesh(THREE, { cast: false }); rm.position.y = -0.036; scene.add(rm);
    const F = fineLayer(0.028), C = ["#ffffff", "#fff6da", "#ffffff", "#f7d98a", "#ffffff"], G = ["#4f8a44", "#5f9a50", "#437a3c"];
    for (const s of [-1, 1]) for (let i = 0; i <= 46; i++) { const x = s * (1.02 + i * 0.056), y = 2.02 - Math.sin(((i % 23) / 23) * Math.PI) * 0.13; F.ball(x, y, -2.72, 0.05, 0.05, 0.045, (a, b, c) => pick(G, a, b, c), 0.2); if (i % 2 === 0) F.ball(x, y + 0.02, -2.67, 0.04, 0.04, 0.035, C[i % 5]); }
    scene.add(F.mesh(THREE)); lilies(THREE, scene, [[-1.15, 0, -2.35, 0.85], [1.15, 0, -2.45, 0.7, 1], [-2.1, 0, -2.35, 1, 2], [2.45, 0, -2.35, 1, 3], [-3.2, 0, -2.3, 0.9, 1], [3.3, 0, -2.3, 0.9, 2]]);
    lamp(THREE, scene, "#ffe8b8", 0.46, 0, 3.2, 0.8, 9); lamp(THREE, scene, "#fff0d0", 0.2, -1.8, 2.6, 3.4, 8); lamp(THREE, scene, "#fff0d0", 0.2, 1.8, 2.6, 3.4, 8); scene.add(new THREE.HemisphereLight("#fff4dc", "#a07850", 0.1));
    for (let i = 1; i <= 8; i++) held[`pb${i}`] = taper(THREE, scene);
    const M = {}, at = [[-1.3, -0.75], [-2.35, -0.85], [-1.5, 0.4], [-2.55, 0.25], [1.3, -0.75], [2.35, -0.85], [1.5, 0.4], [2.55, 0.25]];
    at.forEach(([x, z], i) => { M[`at${i + 1}`] = P(x, z, toward(x, z, x * 0.3, z + 2.2)); M[`in${i + 1}`] = P(x * 1.04, z + 1.2, Math.PI); });
    return { ...base, held: { ...base.held, ...held }, marks: { ...base.marks, ...M, "priest-b": P(0, -1.95 + 1.35, 0) },
      shots: { ...base.shots, enter: { pos: [0.4, 2.35, 5.0], look: [0, 0.46, -2.2] }, bright: { pos: [0.2, 2.3, 5.1], look: [0, 0.36, -2.2] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); glow.forEach((f, i) => f.tick(idle, i)); for (const [n, g] of Object.entries(held)) { g.position.set(0, -9, 0); g.quaternion.identity(); if (g.burn) g.burn(1, idle, n.charCodeAt(2)); } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
