// "What Is Ash Wednesday?" (How We Celebrate 29, Dec 2026). Loaded last: after how-we-live (its fine-block tools), lent-easter (the ash dish)
// and stations (the nave with the Stations). Places and props only: the people are his.
//   SETS["palm-ashes"]   the garden beside a stone parish church at the end of winter, a metal fire bowl on a ring of stones. Marks: priest,
//                        girl, boy, mom, dad, gran, old, teen. Held: dry-1 … dry-6 (last year's palms).
//                        Shots: wide, card, bowl. Parts ashes.fire (the palms burn), ashes.ash (the fire goes out, gray ash is left).
//   SETS["ash-nave"]     the nave with the Stations on its wall (stations.js), a low step with a violet carpet for the priest. Marks: priest-n, now, done-1 … done-3,
//                        wait-1 … wait-3. Held: ash-dish. Shots: wide, card.
//   SETS["eden-dawn"]    the garden of Eden in small blocks: fruit trees, a river, flowers, sheep and birds. Marks: adam; adam-by and eve (the two). Shots: wide, near, pair.
//                        Part eden.breath: dust of the ground rises in a warm light, and the light stays (cue `show: adam` a moment later).
//   SETS["tower-yard"]   the schoolyard (how-we-live.js) with a tower of wooden blocks in the grass. Marks: builder, boy-away, boy-by, pal-1, pal-2.
//                        Held: block. Shots: wide, card. Part tower.build: the fallen blocks go back up, one by one.
//   SETS["ash-steps"]    the front of the same parish church on a paved square, violet cloth over its open doors. Marks: s1 … s9, off-l, off-l2,
//                        off-r, off-r2 (well out of the picture). Held: tool-box, school-bag, lunch-bag. Shots: wide, card.
//   PROPS: dry-palm, ash-fire-bowl, block-tower, tool-box, school-bag, lunch-bag.
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;   // load how-we-live before this kit
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, heldVox, putBack, sun, asProp, hash, treeVox, cypressVox, LEAF, BLOOM } = root.LessonCore.voxels;
  const mod = (a, n) => ((a % n) + n) % n;
  const soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const to = (x, z, tx, tz) => at(x, z, Math.atan2(tx - x, tz - z));
  const skin = (THREE, vox, size, o) => { const L = fineLayer(size); for (const [x, y, z, c] of vox.m.values()) L.set(x, y, z, c); return L.mesh(THREE, o); };
  const disc = (v, r, y, c, r0 = -1) => { for (let x = -Math.ceil(r); x <= r; x++) for (let z = -Math.ceil(r); z <= r; z++) { const d = Math.hypot(x, z); if (d <= r && d > r0) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); } };

  // ───────── the pieces ─────────
  // a palm from last year: straw yellow, its leaves drooping and curled, a few gone
  const STRAW = ["#d8bc6a", "#cba956", "#e2ca80", "#bd9a4a"];
  const dryVox = (seed = 0) => {
    const v = new Vox(), s0 = seed % 2 ? -1 : 1;
    for (let y = 0; y <= 32; y++) { const x = Math.round((y / 32) ** 2 * 5 * s0); v.set(x, y, 0, y % 5 === 0 ? "#a88440" : "#b8944a"); if (y < 9) v.set(x + 1, y, 0, "#a07c3a");
      if (y > 6 && y % 2 === 0) { const L = Math.round(11 * Math.pow(1 - (y - 6) / 29, 0.75) * Math.min(1, 0.55 + (y - 6) * 0.11)) + 1; for (const s of [-1, 1]) { if (hash(y, s + 3, seed) > 0.88) continue; for (let k = 1; k <= L; k++) { const up = Math.round(k * 0.95 - Math.max(0, k - 6) * 1.3); v.set(x + s * k, y + up, k > 4 ? 1 : 0, pick(STRAW, y, k, s + seed)); } } } }
    return v;
  };
  // the fire bowl: hammered metal on three feet, in a ring of field stones
  const bowlVox = () => {
    const v = new Vox(), M = ["#4a4a52", "#545460", "#404048", "#5c5c68"];
    for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.2832, r = 17.2 + (i % 3) * 0.5, cx = Math.cos(a) * r, cz = Math.sin(a) * r, w = 3.5 + hash(i, 2) * 0.8, h = 3.4 + hash(i, 3) * 2, c = ["#a8a294", "#968f82", "#b8b2a4", "#8a867c"][i % 4]; for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) for (let y = 0; y <= h; y++) if (Math.hypot(x / w, z / w, y / (h + 0.6)) <= 1) v.set(Math.round(cx) + x, y, Math.round(cz) + z, mix(c, 0.06)(x >> 1, y >> 1, z >> 1)); }
    for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.2832 + 0.5; for (let y = 0; y <= 6; y++) { const r = 9.5 - y * 0.35, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r); v.box(x, y, z, x + 1, y, z + 1, "#34343c"); } }
    const R = [5, 7.5, 9.3, 10.6, 11.6, 12.3, 12.8]; R.forEach((r, i) => disc(v, r, 6 + i, (x, y, z) => pick(M, Math.round(Math.atan2(z, x) * 3), y >> 1), i < 2 ? -1 : R[i] - 1.9));
    disc(v, 14, 13, (x, y, z) => (Math.round(Math.atan2(z, x) * 8) % 2 ? "#6a6a78" : "#74747f"), 11.4); for (const s of [-1, 1]) { v.box(s * 15, 11, -3, s * 15, 12, 3, "#5c5c68"); for (const z of [-3, 3]) v.box(Math.min(s * 13, s * 15), 12, z, Math.max(s * 13, s * 15), 12, z, "#5c5c68"); }
    return v;
  };
  const ashVox = () => { const v = new Vox(), C = ["#8f8c88", "#a19e99", "#7d7a76", "#b2afa9"]; disc(v, 11.2, 0, (x, y, z) => pick(C, x, 1, z)); disc(v, 8.6, 1, (x, y, z) => pick(C, x, 2, z)); for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) if (Math.hypot(x, z) < 6.4 - hash(x, z) * 1.6) v.set(x, 2, z, pick(C, x, 3, z)); for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) < 3.8 - hash(x, z, 4)) v.set(x, 3, z, pick(C, x, 5, z)); return v; };
  // wooden blocks: a letter or a picture on the front, a painted edge all round
  const SIGN = { A: "010101111101101", B: "110101110101110", C: "111100100100111", heart: "0101011111111111011100100", cross: "0010001110001000010000100", star: "0010011111011100111001010" };
  const PAINT = ["#d8453a", "#2f6cb0", "#3f9a4e", "#e8a82e", "#8a4ab0", "#e07a3a"];
  const blockVox = (i = 0) => {
    const v = new Vox(), c = PAINT[i % 6], W = ["#e8c992", "#e2c088", "#edd29e"], key = Object.keys(SIGN)[i % 6], s = SIGN[key], w = s.length === 15 ? 3 : 5, k = w === 3 ? 2 : 1;
    for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) for (let z = 0; z < 12; z++) { const e = [x, y, z].filter((q) => q === 0 || q === 11).length; if (e) v.set(x - 6, y, z - 6, e > 1 ? c : pick(W, (x + z) >> 1, y, z >> 2)); }
    [...s].forEach((d, n) => { if (d !== "1") return; const x = (n % w) * (k === 2 ? 2 : 1) + (k === 2 ? 3 : 3), y = (k === 2 ? 10 : 8) - Math.floor(n / w) * k; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) v.set(x + a - 6, y - b - (k === 2 ? 0 : 0), 6, c); });
    return v;
  };
  const TOWER = [[0, 0, 0], [1.08, 0, 0.04], [2.16, 0, -0.03], [0.52, 1, 0.02], [1.62, 1, 0], [1.08, 2, 0.02]];   // three below, two on them, one on top
  const towerVox = () => { const v = new Vox(); TOWER.forEach(([x, y, z], i) => { for (const [a, b, c, q] of blockVox(i).m.values()) v.set(a + Math.round((x - 1.08) * 12), b + y * 12, c + Math.round(z * 12), q); }); return v; };
  const toolVox = () => { const v = new Vox(), R = mix("#c8382e", 0.05); v.box(-10, 0, -5, 9, 8, 4, R); v.box(-10, 5, -5, 9, 5, 4, "#8a241c"); v.box(-9, 9, -4, 8, 10, 3, R); for (const x of [-6, 5]) v.box(x, 4, 5, x + 1, 7, 5, "#d8dce2"); for (const x of [-5, 4]) v.box(x, 11, -1, x, 13, 0, "#3a3f48"); v.box(-5, 14, -1, 4, 14, 0, "#3a3f48"); return v; };
  const bagVox = () => { const v = new Vox(), B = mix("#2f6cb0", 0.05); for (let y = 0; y <= 16; y++) { const w = y > 13 ? 7 - (y - 13) : 7; v.box(-w, y, -4, w - 1, y, 3, B); } v.box(-6, 1, 4, 5, 8, 5, mix("#f0b62e", 0.04)); v.box(-6, 8, 4, 5, 8, 5, "#c88a1c"); v.box(-1, 6, 6, 0, 7, 6, "#d8dce2"); v.box(-7, 10, 4, 6, 10, 4, "#1f4f86"); v.box(-2, 17, -1, 1, 17, 0, "#1f4f86"); for (const x of [-3, 2]) v.box(x, 17, -1, x, 18, 0, "#1f4f86"); v.box(-3, 19, -1, 2, 19, 0, "#1f4f86"); return v; };
  const lunchVox = () => { const v = new Vox(), P = ["#c8a06a", "#bf965e", "#d0aa76"]; for (let y = 0; y <= 13; y++) for (let x = -5; x <= 4; x++) for (let z = -3; z <= 2; z++) if (y < 11 || Math.abs(z) <= 13 - y) v.set(x, y, z, x === -5 || x === 4 || z === -3 || z === 2 || y > 10 ? pick(P, x >> 1, y >> 1, z >> 1) : "#b08650"); v.box(-5, 14, -1, 4, 14, 0, "#b08650"); v.box(-2, 4, 3, -1, 6, 3, "#d8453a"); v.box(0, 4, 3, 1, 6, 3, "#d8453a"); v.box(-1, 3, 3, 0, 5, 3, "#d8453a"); return v; };
  PROPS["dry-palm"] = asProp(dryVox, 0.02); PROPS["ash-fire-bowl"] = asProp(bowlVox, 0.028); PROPS["block-tower"] = asProp(towerVox, 0.02);
  PROPS["tool-box"] = asProp(toolVox, 0.017); PROPS["school-bag"] = asProp(bagVox, 0.018); PROPS["lunch-bag"] = asProp(lunchVox, 0.018);

  // a bare tree at the end of winter: forked branches, the first small buds
  const bareVox = (seed = 1) => {
    const v = new Vox(), B = ["#6a5040", "#5e4636", "#745a48"];
    const limb = (x, y, z, dx, dy, dz, len, r, n) => { for (let k = 0; k < len; k++) { x += dx; y += dy; z += dz; const R = Math.max(0, r * (1 - (k / len) * 0.5)); for (let a = -Math.ceil(R); a <= R; a++) for (let b = -Math.ceil(R); b <= R; b++) if (Math.hypot(a, b) <= R + 0.2) v.set(Math.round(x) + a, Math.round(y), Math.round(z) + b, pick(B, Math.round(x) + a, Math.round(y) >> 1, b)); }
      if (n <= 0) { v.set(Math.round(x), Math.round(y) + 1, Math.round(z), hash(Math.round(x), Math.round(y), seed) > 0.5 ? "#a8c070" : "#c88a9a"); return; }
      for (let i = 0; i < 3; i++) { const h = hash(i * 7 + Math.round(x), n * 5 + Math.round(z), seed), a = i * 2.1 + h * 1.9 + seed * 1.3 + n, s = i ? 0.3 + h * 0.42 : 0.07; limb(x, y, z, Math.cos(a) * s, 0.95 - s * 0.5, Math.sin(a) * s, len * (i ? 0.46 + h * 0.34 : 0.72), r * 0.56, n - 1); } };
    limb(0, -1, 0, 0.05, 1, 0, 15, 2.2, 4); return v;
  };

  // ───────── the parish church: honey stone, tall windows of colored glass, a slate roof ─────────
  const STONE = ["#d6c7a8", "#cbbb9a", "#dfd1b5", "#c2b18f"], FOOT = ["#b0a48c", "#a59981", "#bbb098"], TRIM = ["#ece1c8", "#e4d8bc"], SLATE = ["#5d6b80", "#546276", "#68778c", "#4c596c"];
  const cut = ashlar(STONE, "x", 5, 11), cutZ = ashlar(STONE, "z", 5, 11), foot = ashlar(FOOT, "x", 6, 13);
  const slate = (x, y, z) => pick(SLATE, (x + (y % 2) * 2) >> 2, y, z >> 1);
  /** A pointed arch: is (dx from its middle, y) inside, `h` half as wide, the curve starting at `spring`? */
  const arch = (dx, y, h, spring) => { dx = Math.abs(dx); return dx < h && (y < spring || Math.hypot(dx + h, y - spring) < 2 * h); };
  /** A tall window in a wall whose face is at z = F: stone trim one block out, glass three blocks back. */
  const lancet = (B, G, x, y0, spring, h, F, i) => {
    const P = [["#3f78c8", "#6aa0e0", "#f0c850"], ["#b8303c", "#e0606a", "#f6dc80"], ["#7a4ab0", "#a880d4", "#f4d060"]][i % 3], V = B.V, cx = B.r(x), top = B.r(spring + h * 1.75) + 3;
    for (let a = -B.r(h) - 3; a < B.r(h) + 3; a++) for (let y = B.r(y0) - 2; y < top; y++) { const dx = (a + 0.5) * V, Y = (y + 0.5) * V, inn = Y > y0 && arch(dx, Y, h, spring), rim = Y > y0 - 0.1 && arch(dx, Y, h + 0.11, spring);
      if (inn) { for (let k = 1; k <= 5; k++) B.del(cx + a, y, B.r(F) - k); const u = a + 40, w = y - B.r(y0), lead = mod(u, 5) === 0 || mod(w + (u >> 2), 8) === 0, cr = (Math.abs(dx) < 0.05 && Y > spring - 0.55 && Y < spring + 0.1) || (Math.abs(dx) < 0.16 && Math.abs(Y - spring + 0.12) < 0.05); G.set(cx + a, y, B.r(F) - 4, cr ? P[2] : lead ? "#2e2a38" : Math.abs(dx) > h - 0.09 ? (mod(w >> 2, 2) ? P[2] : P[0]) : hash(u >> 1, w >> 2, i) > 0.5 ? P[0] : P[1]); }
      else if (rim) B.set(cx + a, y, B.r(F), pick(TRIM, a >> 2, y >> 2)); }
    B.box(x - h - 0.15, y0 - 0.2, F, x + h + 0.15, y0 - 0.1, F + 0.1, "#e4d8bc");
  };
  const buttress = (B, x, F, H) => { for (const [y0, y1, d] of [[0, 0.35, 0.55], [0.35, 1.7, 0.45], [1.7, H, 0.3]]) B.box(x - 0.2, y0, F, x + 0.2, y1, F + d, (a, y, z) => (y0 ? cut(a + 3, y, z) : foot(a, y, z))); for (let k = 0; k < 3; k++) B.box(x - 0.22, 1.7 + k * 0.05, F, x + 0.22, 1.75 + k * 0.05, F + 0.45 - k * 0.05, "#e4d8bc"); for (let k = 0; k < 6; k++) B.box(x - 0.22, H + k * 0.05, F, x + 0.22, H + 0.05 + k * 0.05, F + 0.35 - k * 0.05, "#e4d8bc"); };
  /** Double doors of oak in a pointed arch, iron straps; `open`: folded back, a warm light inside. */
  const portal = (B, x, F, h, spring, open) => {
    const cx = B.r(x), V = B.V, top = B.r(spring + h * 1.75) + 8;
    for (let a = -B.r(h) - 7; a < B.r(h) + 7; a++) for (let y = 0; y < top; y++) { const dx = (a + 0.5) * V, Y = (y + 0.5) * V; for (let n = 3; n >= 0; n--) { if (!arch(dx, Y, h + n * 0.09, spring)) continue; if (n) { const c = arch(dx, Y, h + (n - 1) * 0.09, spring); if (!c) { B.set(cx + a, y, B.r(F) + n - 1, pick(n === 2 ? ["#cbb98f", "#c2af84"] : TRIM, Math.round(Math.atan2(Y - spring, dx) * 7), y >> 2, n)); break; } continue; }
      for (let k = 1; k <= 5; k++) B.del(cx + a, y, B.r(F) - k); if (open) break; const q = mod(a, 5) === 0, strap = [9, 10, 25, 26, 41, 42].includes(y); B.set(cx + a, y, B.r(F) - 3, a === 0 || a === -1 ? "#3c2616" : strap ? "#33343c" : q ? "#5a3820" : pick(["#7a4e2c", "#734828", "#845632"], a >> 1, y >> 4)); break; } }
    if (!open) for (const s of [-3, 2]) B.set(cx + s, 18, B.r(F) - 2, "#d8a83a");
  };
  /** A square bell tower: its middle at (x, z), `w` half as wide; louvers, a clock-high band, a pyramid of slate with a cross. */
  const tower = (B, G, x, z, w, H) => {
    B.box(x - w, 0, z - w, x + w, H, z + w, (a, y, c) => (y < 14 ? foot(a + c, y, c) : cut(a + (Math.abs(c - B.r(z + w)) < 2 ? 0 : c), y, c)));
    B.cut(x - w + 0.2, 0.2, z - w + 0.2, x + w - 0.2, H - 0.2, z + w - 0.2);
    for (const y of [0.7, 2.9, H - 0.1]) B.box(x - w - 0.05, y, z - w - 0.05, x + w + 0.05, y + 0.1, z + w + 0.05, "#e4d8bc");
    for (const s of [-1, 1]) for (let y = 0; y < B.r(H); y++) B.box(x + s * w - 0.1, y * 0.05, z + w, x + s * w + 0.1, y * 0.05 + 0.05, z + w + 0.05, mod(y, 10) < 5 ? "#ece1c8" : "#d9ccae");
    for (let k = 0; k * 0.05 < w + 0.2; k++) for (let n = 0; n < 2; n++) B.box(x - w - 0.2 + k * 0.05, H + (k * 2 + n) * 0.05, z - w - 0.2 + k * 0.05, x + w + 0.2 - k * 0.05, H + (k * 2 + n) * 0.05 + 0.05, z + w + 0.2 - k * 0.05, slate);
    const T = H + (w + 0.2) * 2; B.box(x - 0.05, T - 0.1, z - 0.05, x + 0.05, T + 0.7, z + 0.05, "#d8b04a"); B.box(x - 0.2, T + 0.35, z - 0.05, x + 0.25, T + 0.45, z + 0.05, "#d8b04a");
  };
  const skyOf = (THREE, scene) => {
    scene.background = new THREE.Color("#b4d6ee"); scene.fog = new THREE.Fog("#d4e4ec", 22, 58);
    const far = fineLayer(0.4); root.LessonCore.voxels.farRange(far, [[-58, 11, 4, ["#b8ccd4", "#b0c5ce"]], [-50, 7, 3, ["#a8bc98", "#a0b490", "#b2c4a2"]]].map(([z, b, a, C], n) => ({ z: z * 0.4, C, d: n ? 9 : 12, x0: -28, x1: 28.4, woods: n ? 0.06 : 0, top: (x) => (b + Math.sin(x * 2.5 * 0.11 + z) * a * 0.6 + Math.sin(x * 2.5 * 0.27 + z) * a * 0.35) * 0.4 })));
    scene.add(far.mesh(THREE, { cast: false, recv: false }));
    const puffs = [[-9, 9.0, 1.2], [1.5, 10.2, 1.0], [10, 9.2, 1.2]].map(([x, y, s], n) => { const L = fineLayer(0.14); for (const [d, e, r] of [[0, 0, 1], [1.05, -0.12, 0.72], [-1.05, -0.15, 0.66], [0.4, 0.34, 0.7]]) L.ball(d * s, e * s, 0, r * s * 0.95, r * s * 0.5, r * s * 0.5, "#ffffff"); const m = L.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#8a8a8a"), fog: false } }); m.position.set(x, y, -18.5); scene.add(m); return [m, x, n]; });
    return (idle) => { for (const [m, x, n] of puffs) m.position.x = x + Math.sin(idle * 0.03 + n) * 0.7; };
  };
  const plant = (THREE, scene, vox, size, x, z, ry = 0, y = 0) => { const m = skin(THREE, vox, size); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const glassOf = (THREE, G) => { const m = G.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xd8d8d8 }); return m; };
  const softBall = (THREE) => { if (typeof document === "undefined") return null; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); if (!x?.createRadialGradient) return null; const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,.85)"); q.addColorStop(0.5, "rgba(255,255,255,.36)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
  const sprite = (THREE, scene, map, color, add) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: 0, ...(add ? { blending: THREE.AdditiveBlending } : {}) })); s.userData.ignoreBounds = true; scene.add(s); return s; };

  // ───────── the churchyard: last year's palms are burned ─────────
  SETS["palm-ashes"] = function (THREE, scene) {
    const drift = skyOf(THREE, scene), A = fineLayer(0.1), B = fineLayer(0.05), G = fineLayer(0.05), P = fineLayer(0.04), F = -3.5, X1 = 3.1, H = 3.4, FX = 0.1, FZ = 0.1;
    // grass still pale from winter, and a round terrace of flagstones where everyone stands
    const RT = 4.1, GR = ["#93a862", "#8a9f5a", "#9cb06c", "#829852"], FL = ["#cfc3aa", "#c4b79c", "#d8cdb6", "#bbae93"];
    for (let i = -160; i < 160; i++) for (let k = -200; k < 60; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, d = Math.hypot((x - FX) / 1.12, z - 0.1), ring = Math.floor(d / 0.5), n = Math.max(6, Math.round(ring * 6.5)), a = ((Math.atan2(z - 0.1, x - FX) / 6.2832 + 1.5 + ring * 0.07) % 1) * n; if (d < RT || (Math.abs(x + 1.1) < 0.55 && z < 0)) { const inP = d >= RT, j = inP ? mod(k, 5) === 0 || mod(i + (Math.floor(k / 5) & 1) * 3, 6) === 0 : d % 0.5 < 0.085 || (a % 1) * (d * 6.2832 / n) < 0.085; A.set(i, -1, k, j ? "#a59a80" : inP ? pick(FL, Math.floor((i + (Math.floor(k / 5) & 1) * 3) / 6), Math.floor(k / 5)) : pick(FL, ring, Math.floor(a))); } else A.set(i, -1, k, pick(GR, i >> 2, k >> 2)); }
    // the long side of the church, a little side door, the roof going up behind
    B.box(-8.6, 0, F - 0.25, X1, H, F, (x, y, z) => (y < 13 ? foot(x, y, z) : cut(x, y, z))); B.box(-8.6, 0.65, F, X1, 0.72, F + 0.05, "#e4d8bc"); B.box(-8.6, H, F - 0.2, X1, H + 0.12, F + 0.2, (x) => (mod(x, 6) < 3 ? "#ece1c8" : "#d6c9aa"));
    for (let k = 0; k < 40; k++) A.box(-8.7, H + 0.1 + k * 0.1, F + 0.25 - k * 0.1, X1 + 0.1, H + 0.2 + k * 0.1, F + 0.05 - k * 0.1, slate);
    [-7.6, -5.4, -3.2, 1.05].forEach((x, i) => lancet(B, G, x, 1.05, 2.15, 0.42, F, i)); for (const x of [-6.5, -4.3, -2.15, 0.1, 2.05]) buttress(B, x, F, 2.75);
    portal(B, -1.1, F, 0.5, 1.35, false); B.box(-1.85, 0, F, -0.35, 0.1, F + 0.45, (x, y, z) => pick(TRIM, x >> 3, 1, z >> 3)); 
    tower(B, G, 4.45, F + 0.25, 1.3, 6.6); lancet(B, G, 4.45, 3.5, 4.5, 0.36, F + 1.55, 1); lancet(B, G, 4.45, 1.0, 1.75, 0.3, F + 1.55, 2);
    // ivy up a corner, snowdrops and crocuses in the grass and along the wall
    for (let i = 0; i < 420; i++) { const y = hash(i, 1) * 2.7, x = 2.55 + (hash(i, 2) - 0.5) * (0.85 - y * 0.18) + Math.sin(y * 3) * 0.1; P.box(x, y, F + 0.03, x + 0.07, y + 0.07, F + 0.06 + hash(i, 3) * 0.08, pick(["#4a7a3e", "#3f6c36", "#588a48"], i, 4)); }
    const bed = (x, z, n, C) => { for (let i = 0; i < n; i++) { const a = hash(i, n, 5) * 6.28, q = Math.sqrt(hash(i, n, 6)) * 0.62, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q * 0.6, h = 0.1 + hash(i, 7) * 0.08, c = pick(C, i, n); P.box(px, 0, pz, px + 0.04, h, pz + 0.04, "#6a9a4a"); P.box(px - 0.04, 0, pz, px, 0.08, pz + 0.04, "#5a8a40"); P.box(px - 0.04, h, pz - 0.04, px + 0.08, h + 0.08, pz + 0.08, c); P.box(px, h + 0.08, pz, px + 0.04, h + 0.12, pz + 0.04, c === "#fbfaf4" ? "#dfe8d0" : "#f6c83a"); } };
    const CR = ["#8a5ac8", "#a47ad8", "#7446b4"], SN = ["#fbfaf4", "#f2f2ea"]; for (const [x, z, n, C] of [[-4.6, -2.7, 22, CR], [-3.0, -2.75, 18, SN], [0.95, -2.75, 20, CR], [-6.1, -2.4, 20, SN], [5.4, 0.6, 24, CR], [6.0, -0.6, 20, SN], [-5.6, 0.2, 24, CR], [-5.4, 1.4, 20, SN], [5.2, 1.9, 22, SN], [-6.8, -0.9, 18, CR]]) bed(x, z, n, C);
    // a low garden wall to the right, a lantern by the door
    for (const [a, b] of [[5.9, 12]]) { B.box(a, 0, F + 0.6, b, 0.9, F + 0.9, (x, y, z) => foot(x, y + 2, z)); B.box(a - 0.05, 0.9, F + 0.55, b, 1.0, F + 0.95, "#e4d8bc"); }
    P.box(-0.36, 1.6, F + 0.02, -0.28, 1.68, F + 0.26, "#33343c"); P.box(-0.42, 1.3, F + 0.14, -0.22, 1.58, F + 0.34, (x, y, z) => (y === P.r(1.3) || y === P.r(1.54) ? "#33343c" : "#ffe2a0"));
    // a basket for the palms, by the priest
    const W = new Vox(); for (let y = 0; y <= 11; y++) disc(W, 8 + y * 0.18, y, (x, b, z) => (Math.round(Math.atan2(z, x) * 5) + (b >> 1)) % 2 ? "#b07c40" : "#8f5f2c", y ? 7 + y * 0.18 : -1); disc(W, 10.4, 12, "#c89252", 8.6); plant(THREE, scene, W, 0.024, 1.95, 0.95);
    [[0, 0.3, 0], [0.5, -0.25, 2], [-0.4, 0.2, 3], [0.15, 0.6, 5]].forEach(([a, b, s], i) => { const m = skin(THREE, dryVox(s), 0.019); m.position.set(1.95 + a * 0.12, 0.05, 0.95 + (i - 1.5) * 0.04); m.rotation.set(0.12 * (i - 1.5), i * 0.9, b * 0.55); scene.add(m); });
    scene.add(aside(A.mesh(THREE, { cast: false }), 0.5), B.mesh(THREE), glassOf(THREE, G), aside(P.mesh(THREE), 1.4));
    for (const [x, z, s, q] of [[-7.6, -1.6, 0.075, 1], [7.6, -4.6, 0.085, 2], [9.6, -2.0, 0.08, 4], [-10.6, -3.8, 0.085, 5]]) plant(THREE, scene, bareVox(q), s, x, z, q);
    plant(THREE, scene, cypressVox(3), 0.075, 11.2, -7.5); plant(THREE, scene, cypressVox(5), 0.08, 13.4, -8.4);
    scene.add(new THREE.HemisphereLight("#f2f6ff", "#a8a084", 0.76)); sun(THREE, scene, "#fff0d4", 0.56, [-3, 10, 6], [0, 0, -0.8], 8);
    // the bowl, dry palms in it, the fire, the ash
    const BV = 0.028, bowl = skin(THREE, bowlVox(), BV), ash = skin(THREE, ashVox(), BV); bowl.position.set(FX, 0, FZ); ash.position.set(FX, 10.4 * BV, FZ); ash.rotation.y = 0.4; scene.add(bowl, ash); const TOP = 13 * BV;
    const pile = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(), m = skin(THREE, dryVox(i), 0.0125); m.position.y = -0.2; g.add(m); g.position.set(FX + Math.cos(i * 2.4) * 0.05, TOP - 0.005 + (i % 3) * 0.02, FZ + Math.sin(i * 2.4) * 0.05); g.rotation.set(Math.PI / 2 - 0.24, 0, i * 0.9 + 0.3); g.rotation.order = "YXZ"; g.rotation.y = i * 0.9; g.rotation.z = 0; scene.add(g); return g; });
    const FC = [["#ff7a1e", 1], ["#ff9a2a", 0.8], ["#ffc04a", 0.55], ["#ffe48a", 0.32]], flames = Array.from({ length: 9 }, (_, i) => { const v = new Vox(); FC.forEach(([c, s], n) => { for (let y = 0; y < 15 * s + 2; y++) { const r = 3.3 * s * Math.sin(Math.min(1, (y + 2) / (17 * s)) * Math.PI) ** 0.8; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z + (n === 3 ? 0 : 0), c); } }); const m = v.mesh(THREE, 0.0165, { shadow: false, material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); m.castShadow = false; const q = i ? 0.1 + (i % 3) * 0.035 : 0; m.position.set(FX + Math.cos(i * 2.4) * q, TOP - 0.04, FZ + Math.sin(i * 2.4) * q); m.visible = false; m.userData.ignoreBounds = true; scene.add(m); return m; });
    const lamp = new THREE.PointLight("#ffa04a", 0, 4.2, 1.4); lamp.position.set(FX, 0.85, FZ + 0.25); scene.add(lamp);
    const tex = softBall(THREE), smoke = tex ? Array.from({ length: 16 }, (_, i) => sprite(THREE, scene, tex, "#dcdcdc")) : [], glow = tex ? sprite(THREE, scene, tex, "#ff9a3a", true) : null, embers = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), new THREE.MeshBasicMaterial({ color: "#ffc060" })); m.userData.ignoreBounds = true; m.visible = false; scene.add(m); return m; });
    let fire = 0, cold = 0;
    const held = {}; for (let i = 1; i <= 6; i++) { const g = held[`dry-${i}`] = heldVox(THREE, scene, dryVox(i), 0.0185); g.userData.grip = [0.1, -0.17, 0.06]; { g.userData.grip = [0.22, -0.24, i === 1 ? 0.32 : 0.24]; g.children[0].rotation.z = -0.75; g.children[0].position.applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.75); } }   // held leaning out, clear of their faces held["dry-1"].userData.arc = [0.1, 0.12];
    const M = { priest: to(1.38, -0.38, 0.0, 0.7), girl: to(-1.02, 0.42, 0.75, 0.75), boy: to(-2.0, 0.5, 0.4, 1.3), mom: to(-0.42, -1.2, 0.25, 0.6), dad: to(-1.55, -0.95, 0.2, 0.9), gran: to(-2.72, -0.4, 0.0, 1.4), old: to(2.45, -0.85, 0.3, 1.0), teen: to(2.95, 0.2, 0.4, 1.8) };
    return { held, marks: M, solids: [[FX, FZ, 1.05, 1.05, 0.35], [1.95, 0.95, 0.5, 0.5, 0.35]], solidNames: ["the fire bowl", "the basket"],
      shots: { wide: { pos: [0.2, 2.2, 6.1], look: [0.1, 0.85, -0.9] }, card: { pos: [0.2, 2.2, 6.4], look: [0.1, 1.1, -0.9] }, bowl: { pos: [0.15, 2.35, 4.5], look: [0.1, 0.5, -0.4] } },
      parts: { "ashes.fire": { fade: 1.6, set(k) { fire = k; } }, "ashes.ash": { fade: 2.0, set(k) { cold = k; } } },
      tick(t, idle) {
        drift(idle); putBack(held); const on = soft(fire) * (1 - soft(cold * 1.35)), burnt = Math.min(1, soft(fire) * 0.45 + soft(cold * 1.2));
        pile.forEach((g, i) => { g.visible = burnt < 0.985; g.scale.setScalar(Math.max(0.01, 1 - burnt * (0.85 + (i % 3) * 0.07))); }); ash.visible = burnt > 0.3; ash.scale.set(1, 0.4 + 0.6 * burnt, 1);
        flames.forEach((m, i) => { const w = 0.72 + 0.28 * Math.sin(idle * (6.1 + (i % 4)) + i * 2.1), k = on * (i ? 0.62 + (i % 3) * 0.14 : 1.15); m.visible = k > 0.03; m.scale.set(k, Math.max(0.01, k * w * 1.15), k); m.rotation.y = i + Math.sin(idle * 2 + i) * 0.4; m.rotation.z = Math.sin(idle * 4.4 + i * 1.7) * 0.09; });
        lamp.intensity = on * (0.95 + Math.sin(idle * 9) * 0.1); if (glow) { glow.position.set(FX, TOP + 0.16, FZ + 0.1); glow.scale.setScalar(1.25); glow.material.opacity = on * 0.42; }
        smoke.forEach((s, i) => { const k = mod(idle * 0.16 + i / 16, 1); s.position.set(FX + 0.75 * k * k + Math.sin(k * 6 + i) * 0.12 * k, TOP + 0.2 + k * 2.6, FZ - 0.35 * k); s.scale.setScalar(0.18 + k * 0.85); s.material.opacity = (0.34 * on + 0.13 * soft(cold) * (1 - 0.4 * k)) * Math.sin(Math.PI * Math.min(1, k * 1.1 + 0.05)); });
        embers.forEach((m, i) => { const k = mod(idle * 0.45 + i / 10, 1); m.visible = on > 0.3 && k < 0.8; m.position.set(FX + Math.sin(i * 5 + k * 5) * (0.08 + k * 0.16), TOP + 0.15 + k * 0.85, FZ + Math.cos(i * 3 + k * 4) * 0.1); });
      } };
  };

  // ───────── the ashes are given, in the nave with the Stations of the Cross ─────────
  SETS["ash-nave"] = function (THREE, scene, opts) {
    const base = SETS["stations-church"](THREE, scene, opts), held = { "ash-dish": heldVox(THREE, scene, PROPS["ash-dish"].vox(), 0.0165) }, PX = -0.72, PZ = -0.72, UP = 0.15; held["ash-dish"].userData.grip = [-0.3, 0.0, 0.16];   // out to our side of him, clear of the child
    // the priest stands on a low stone step with a violet carpet, so his hand comes to a child's forehead
    const L = fineLayer(0.05); L.box(PX - 0.6, 0, PZ - 0.5, PX + 0.5, UP, PZ + 0.5, (x, y, z) => { const a = x - L.r(PX - 0.6), b = z - L.r(PZ - 0.5), e = Math.min(a, 21 - a, b, 19 - b); return y < 2 ? (mod(x + z, 9) === 0 ? "#b8a888" : pick(["#d8ccb0", "#cec09f"], (x + z) >> 3, y)) : e < 2 ? "#dccfb2" : e === 2 ? "#e8c25a" : pick(["#6b3fa0", "#623896", "#7547ac"], x >> 1, z >> 1); }); scene.add(L.mesh(THREE));
    return { ...base, held, marks: { ...base.marks, "priest-n": at(PX, PZ, 1.0, UP), now: at(0.22, -0.16, -1.2), "wait-1": at(1.26, -0.35, -0.75), "wait-2": at(2.12, -0.95, -0.7), "wait-3": at(3.0, -0.4, -0.7), "done-1": at(-2.02, -1.0, 0.45), "done-2": at(-3.0, -0.75, 0.55), "done-3": at(-2.35, 0.1, 0.5) },
      shots: { ...base.shots, wide: { pos: [0.05, 1.95, 5.3], look: [0.02, 0.86, -1.0] }, card: { pos: [0.05, 1.95, 5.5], look: [0.02, 1.14, -1.0] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  // ───────── Eden, in small blocks ─────────
  SETS["eden-dawn"] = function (THREE, scene) {
    scene.background = new THREE.Color("#cfe6f4"); scene.fog = new THREE.Fog("#f2ecd8", 20, 52);
    const G = fineLayer(0.1), F = fineLayer(0.05), W = fineLayer(0.1), rx = (z) => 2.7 + Math.sin(z * 0.55) * 0.9 + Math.max(0, -z - 4) * 0.2, high = (x, z) => 1.6 * soft((-3.6 - z) / 8) * (0.7 + 0.3 * Math.sin(x * 0.5)) + 0.5 * soft((Math.abs(x) - 6) / 4);
    const GR = ["#78b852", "#70ae4a", "#82c25c", "#68a444"], /* round Adam: the bare warm earth God took the dust from */ step = (x, z) => (Math.abs(x - rx(z)) < 1.0 ? 0 : Math.round(high(x, z) / 0.1));
    for (let i = -150; i < 150; i++) for (let k = -150; k < 60; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, d = Math.abs(x - rx(z)), h = step(x, z); if (d < 0.62) { G.set(i, -4, k, pick(["#c8b080", "#bca474"], i >> 1, k >> 1)); W.set(i, -2, k, hash(i >> 2, k >> 1) > 0.86 ? "#bfe6f6" : pick(["#58b0dc", "#64bae2", "#4ca4d2"], i >> 2, k >> 1)); continue; } const earth = Math.hypot((x + 0.35) / 1.4, z + 0.15) - hash(i >> 1, k >> 1) * 0.16 < 0.62, c = earth ? pick(["#8e6a48", "#866242", "#967250", "#9c7856"], i, k) : d < 0.8 ? pick(["#d8c494", "#ccb888"], i >> 1, k >> 1) : pick(GR, i >> 2, k >> 2, h); for (let y = d < 0.8 ? -4 : Math.max(-1, h - 5); y < Math.max(h, 0); y++) G.set(i, y, k, c); }
    const clear = (x, z) => Math.abs(x - rx(z)) > 1.0 && !(Math.hypot((x + 0.35) / 1.4, z + 0.2) < 1.0), flower = (x, z, c, n) => { if (!clear(x, z)) return; const y = step(x, z) * 0.1, t = 0.1 + hash(n, 3) * 0.12; F.box(x, y, z, x + 0.05, y + t, z + 0.05, "#4f8a3c"); F.box(x - 0.05, y + t, z - 0.05, x + 0.1, y + t + 0.05, z + 0.1, c); F.box(x, y + t + 0.05, z, x + 0.05, y + t + 0.1, z + 0.05, c === "#f0d060" ? "#d88a2a" : "#f8d84a"); };
    [[-1.9, 0.9, 0], [-3.0, -0.6, 1], [1.2, 0.9, 4], [-2.4, 1.9, 3], [0.9, -1.7, 2], [-1.6, -2.2, 5], [-4.4, 0.8, 2], [4.4, 0.5, 0], [5.3, -1.2, 1], [-5.0, -1.8, 4], [0.3, 1.9, 1], [-0.6, -3.4, 0], [4.8, 1.8, 3], [-3.7, -3.4, 5], [0.2, -5.2, 4]].forEach(([x, z, c], n) => { for (let i = 0; i < 24; i++) { const a = hash(i, n, 1) * 6.28, q = Math.sqrt(hash(i, n, 2)) * 0.8; flower(x + Math.cos(a) * q, z + Math.sin(a) * q * 0.7, BLOOM[c], i + n * 30); } });
    for (let i = 0; i < 60; i++) { const s = i & 1 ? 1 : -1, z = -9 + hash(i, 8) * 12, x = rx(z) + s * (0.82 + hash(i, 9) * 0.15), h = 0.3 + hash(i, 10) * 0.3; if (z > 1.8) continue; F.box(x, 0, z, x + 0.05, h, z + 0.05, "#6a9a48"); if (i % 3 === 0) F.box(x, h, z, x + 0.05, h + 0.12, z + 0.05, "#7a4e2c"); }   // reeds
    const water = root.LessonCore.voxels.liveWater(THREE, W.mesh(THREE, { cast: false }), { deep: "#3a94c4", light: "#7accec", flow: [0.02, 0.3], fine: 1.5 }); water.position.y = 0.03; scene.add(aside(G.mesh(THREE), 0.4), aside(F.mesh(THREE)), water);
    const trees = [[-3.5, -2.6, 0.095, 1, "#d8402e"], [-6.4, -1.2, 0.1, 3, "#f0a030"], [0.55, -4.6, 0.115, 2, "#e0503a"], [5.6, -3.2, 0.1, 5, "#f4c040"], [7.8, -0.8, 0.095, 6, "#d8402e"], [-2.6, -7.4, 0.11, 7, "#f7b8cc"], [-8.0, -5.6, 0.11, 8, "#d8402e"], [6.2, -7.8, 0.11, 9, "#f0a030"], [-9.4, 0.4, 0.1, 4, "#f7b8cc"], [2.4, -10.5, 0.11, 10, "#f7b8cc"]], solids = [], solidNames = [];
    for (const [x, z, s, q, c] of trees) { plant(THREE, scene, treeVox(q, c), s, x, z, q, step(x, z) * 0.1 - 0.04); solids.push([x, z, 0.5, 0.5, 2]); solidNames.push("a tree"); }
    plant(THREE, scene, cypressVox(2), 0.09, -5.0, -8.6, 0, high(-5, -8.6) - 0.1); plant(THREE, scene, cypressVox(6), 0.09, 9.2, -6.0, 0, high(9.2, -6) - 0.1);
    const far = fineLayer(0.4); root.LessonCore.voxels.farRange(far, [[-56, 14, 6, ["#c4d4dc", "#bccfd8"]], [-46, 8, 4, ["#a4cc94", "#9cc48c", "#acd49c"]]].map(([z, b, a, C], n) => ({ z: z * 0.4, C, d: n ? 9 : 12, x0: -28, x1: 28.4, woods: n ? 0.06 : 0, top: (x) => (b + Math.sin(x * 2.5 * 0.13 + z) * a * 0.6 + Math.sin(x * 2.5 * 0.31 + z) * a * 0.35) * 0.4 }))); scene.add(far.mesh(THREE, { cast: false, recv: false }));
    const hemi = new THREE.HemisphereLight("#fffaf0", "#94b070", 0.72); scene.add(hemi); sun(THREE, scene, "#ffeec4", 0.6, [-3, 11, 5], [0, 0, -1.5], 9);
    // the warm light, and the dust that rises in it
    const AX = -0.35, AZ = -0.2, warm = new THREE.PointLight("#ffd48a", 0, 5, 1.3); warm.position.set(AX, 2.2, AZ + 0.9); scene.add(warm);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.95, 7, 32, 1, true), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 u; varying vec3 n; varying vec3 e; void main(){ u = uv; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }", fragmentShader: "uniform float k; varying vec2 u; varying vec3 n; varying vec3 e; void main(){ float f = pow(abs(dot(n, e)), 1.6); float a = f * k * 0.34 * smoothstep(0.0, 0.25, u.y); gl_FragColor = vec4(vec3(1.0, 0.88, 0.58) * a, a); }" })); beam.position.set(AX, 3.5, AZ); beam.userData.ignoreBounds = true; beam.renderOrder = 3; scene.add(beam);
    const DC = ["#c08a54", "#d8a868", "#f0cc88", "#ffe6a8"], dust = Array.from({ length: 90 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: DC[i % 4] })); m.userData.ignoreBounds = true; m.visible = false; scene.add(m); return m; }); let k = 0;
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-b", from: [-7.5, 3.0, -4], to: [7.5, 3.5, -4.6], first: 1, every: 13 }, { is: "rabbit-a", from: [-7.2, 0, -1.15], to: [-1.75, 0, -1.6], first: 2, every: 60, across: true }]) : () => {};
    const flock = (() => { try { return PROPS["sheep-flock"]?.(THREE); } catch { return null; } })(); if (flock) { flock.group.position.set(5.2, 0, -0.9); flock.group.scale.setScalar(0.85); scene.add(flock.group); }
    return { marks: { adam: at(AX, AZ, 0.12), "adam-by": at(-1.05, AZ, 0.25), eve: at(0.45, AZ, -0.25) }, solids, solidNames, shots: { pair: { pos: [-0.3, 1.4, 3.15], look: [-0.3, 0.76, -0.4] }, wide: { pos: [0.15, 1.9, 5.2], look: [0.0, 0.78, -1.4] }, near: { pos: [-0.2, 1.7, 4.2], look: [-0.2, 0.72, -0.8] } },
      parts: { "eden.breath": { fade: 6, set(v) { k = v; } } },
      tick(t, idle, since) { beasts(idle); flock?.tick?.(t, idle, since); water.position.y = 0.03 + Math.sin(idle * 1.4) * 0.008; const on = soft(k * 3.2), stay = 1 - 0.45 * soft((k - 0.55) / 0.45); warm.intensity = on * stay * 0.8; beam.material.uniforms.k.value = on * stay; beam.visible = on > 0.01;
        dust.forEach((m, i) => { const q = k * 2.3 - hash(i, 1) * 0.85, u = Math.max(0, Math.min(1, q)); m.visible = u > 0 && u < 1; if (!m.visible) return; const a = i * 2.4 + u * 7, r = (0.85 - 0.62 * soft(u)) * (0.5 + hash(i, 2) * 0.6); m.position.set(AX + Math.cos(a) * r * 1.2, 0.03 + soft(u) * (0.15 + hash(i, 3) * 1.15), AZ + Math.sin(a) * r + 0.12); m.scale.setScalar((0.6 + hash(i, 4) * 0.9) * Math.sin(Math.PI * Math.min(1, u * 1.05)) + 0.05); }); } };
  };

  // ───────── the schoolyard: sorry, and start again ─────────
  SETS["tower-yard"] = function (THREE, scene, opts) {
    const base = SETS.schoolyard(THREE, scene, { ...opts, truck: true }), S = 0.0205, U = S * 12, TX = 0.1, TZ = -0.12; base.held.truck.userData.home = [0, -9, 0]; delete base.held.truck.userData.rest;
    const held = { block: heldVox(THREE, scene, blockVox(5), S) }; held.block.userData.grip = [0, -0.02, 0.13]; held.block.userData.arc = [0.14, 0.12];
    // where each block lies after the fall: two still stand, three are in the grass; the boy has the last one
    const FELL = [[0, 0, 0, 0], [1.08, 0, 0.04, 0], [3.0, 0, 2.6, 0.5], [-1.5, 0, 2.3, -0.6], [0.9, 0, 3.3, 0.9]], blocks = FELL.map((f, i) => { const m = skin(THREE, blockVox(i), S); scene.add(m); return m; }), last = skin(THREE, blockVox(5), S); scene.add(last); let k = 0;
    const lay = () => { blocks.forEach((m, i) => { const a = FELL[i], b = TOWER[i], q = i < 2 ? 1 : soft(k * 3.4 - (i - 2) * 0.8), up = i < 2 ? 0 : Math.sin(q * Math.PI) * (i > 2 ? 0.34 : 0.2); m.position.set(TX + (a[0] + (b[0] - a[0]) * q - 1.08) * U, 0.004 + (a[1] + (b[1] - a[1]) * soft(q * 1.4)) * U + up, TZ + (a[2] + (b[2] - a[2]) * q) * U); m.rotation.y = a[3] * (1 - q); });
      const q = soft((k - 0.72) / 0.24); last.visible = k > 0.7; last.position.set(TX + (1 - q) * 0.32, 0.004 + 2 * U + Math.sin(q * Math.PI) * 0.1, TZ + (1 - q) * 0.1); }; lay();
    return { ...base, held: { ...base.held, ...held }, marks: { ...base.marks, builder: to(1.02, -0.42, -0.2, 0.75), "boy-away": at(-2.35, -0.35, -2.3), "boy-by": to(-0.86, -0.42, 0.5, 0.75), "pal-1": to(2.2, -1.15, 0, 0.6), "pal-2": to(-1.95, -1.6, 0.3, 0.6) },
      solids: [...base.solids, [TX, TZ, 0.8, 0.3, 0.5]], solidNames: [...base.solidNames, "the block tower"], shots: { ...base.shots, wide: { pos: [0.05, 1.85, 4.1], look: [0.0, 0.62, -0.7] }, card: { pos: [0.05, 1.85, 4.4], look: [0.0, 0.95, -0.7] } },
      parts: { ...base.parts, "tower.build": { fade: 2.6, set(v) { k = v; lay(); } } }, tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  // ───────── the front of the church after Mass ─────────
  SETS["ash-steps"] = function (THREE, scene) {
    const drift = skyOf(THREE, scene), A = fineLayer(0.1), B = fineLayer(0.05), G = fineLayer(0.05), P = fineLayer(0.04), F = -4.0, HW = 2.9, EAVE = 3.3, gable = (x) => EAVE + (HW - Math.abs(x)) * 1.05;
    // a square of pale paving, a strip of street in front, grass at the sides
    const PV = ["#d2c8b4", "#c8bda8", "#dcd3c0", "#bfb49e"], GR = ["#93a862", "#8a9f5a", "#9cb06c", "#829852"];
    for (let i = -170; i < 170; i++) for (let k = -200; k < 60; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1, pave = z > -1.95 - 0 || Math.abs(x) < 3.5, r = Math.floor(k / 5), u = i + (r & 1) * 4; A.set(i, -1, k, pave ? (mod(k, 5) === 0 || mod(u, 8) === 0 ? "#aca18a" : pick(PV, Math.floor(u / 8), r)) : pick(GR, i >> 2, k >> 2)); }
    // the front wall with its gable, buttresses, a rose window, and doors standing open on the candlelight
    for (let i = B.r(-HW); i < B.r(HW); i++) { const x = (i + 0.5) * 0.05, h = B.r(gable(x)); for (let y = 0; y < h; y++) for (let k = 1; k <= 5; k++) B.set(i, y, B.r(F) - k, y < 13 ? foot(i, y, 0) : cut(i, y, 0)); for (let y = h; y < h + 3; y++) for (let k = -2; k <= 5; k++) B.set(i, y, B.r(F) - k, y === h + 2 ? "#ece1c8" : "#dccfb2"); }
    portal(B, 0, F, 0.95, 1.75, true); for (const x of [-2.05, 2.05]) lancet(B, G, x, 1.2, 2.1, 0.32, F, x < 0 ? 0 : 1); for (const x of [-2.75, 2.75]) buttress(B, x, F, 2.8); B.box(-HW, 0.65, F, -1.35, 0.72, F + 0.05, "#e4d8bc"); B.box(1.35, 0.65, F, HW, 0.72, F + 0.05, "#e4d8bc");
    const RY = 4.55, cy = B.r(RY); for (let a = -20; a < 20; a++) for (let b = -20; b < 20; b++) { const d = Math.hypot(a + 0.5, b + 0.5), q = Math.atan2(b + 0.5, a + 0.5), pet = mod(q / (Math.PI / 4), 1), spoke = pet < 0.09 || pet > 0.91; if (d < 14) { for (let k = 1; k <= 5; k++) B.del(a, cy + b, B.r(F) - k); G.set(a, cy + b, B.r(F) - 4, d < 3.5 ? "#f6dc80" : d < 4.6 || (d > 9 && d < 10) || spoke ? "#2e2a38" : d < 9 ? (Math.floor(q / (Math.PI / 4)) & 1 ? "#b8303c" : "#3f78c8") : mod(Math.floor(q / (Math.PI / 12)), 2) ? "#f0c850" : "#7a4ab0"); } else if (d < 17) B.set(a, cy + b, B.r(F) + (d < 15.5 ? 0 : 1), pick(TRIM, Math.round(q * 5), d | 0)); }
    B.box(-0.05, 6.4, F - 0.15, 0.05, 7.25, F - 0.05, "#d8b04a"); B.box(-0.25, 6.85, F - 0.15, 0.25, 6.95, F - 0.05, "#d8b04a");
    // inside: a floor, warm walls, the altar with candles far off
    const I = fineLayer(0.1); I.box(-1.5, -0.1, F - 5.2, 1.5, 0.3, F - 0.3, (x, y, z) => (mod(x >> 2, 2) ^ mod(z >> 2, 2) ? "#e8d8b4" : "#c8a878")); I.box(-1.6, 0, F - 5.3, 1.6, 3.6, F - 5.2, "#c89a5c"); for (const s of [-1, 1]) I.box(s * 1.6 - 0.05, 0, F - 5.2, s * 1.6 + 0.05, 3.6, F - 0.3, "#b88a50"); I.box(-1.6, 3.6, F - 5.2, 1.6, 3.7, F - 0.3, "#8a6238"); I.box(-0.7, 0.3, F - 4.8, 0.7, 1.1, F - 4.2, (x, y) => (y < 9 ? "#4a2a80" : "#fbf7ec")); I.box(-0.1, 1.9, F - 5.2, 0.1, 3.1, F - 5.1, "#6e4526"); I.box(-0.4, 2.5, F - 5.2, 0.4, 2.7, F - 5.1, "#6e4526"); for (const x of [-0.5, 0.4]) { I.box(x, 1.1, F - 4.6, x + 0.1, 1.5, F - 4.5, "#fbf4e0"); I.box(x, 1.5, F - 4.6, x + 0.1, 1.7, F - 4.5, "#ffb347"); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) I.box(s > 0 ? 0.6 : -1.4, 0.3, F - 3.6 + i * 0.8, s > 0 ? 1.4 : -0.6, 0.8, F - 3.4 + i * 0.8, "#7a4e2c");
    scene.add(I.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#4a3418") } }));
    // the doors, folded back against the wall
    for (const s of [-1, 1]) for (let a = 0; a < 17; a++) for (let y = 6; y < 52; y++) { const x = s * (1.32 + a * 0.05), Y = (y + 0.5) * 0.05; if (!arch(0.95 - (16 - a) * 0.056, Y, 0.97, 1.75) && Y > 1.75) continue; P.box(x - 0.025, Y, F + 0.16, x + 0.03, Y + 0.05, F + 0.22, [13, 14, 30, 31].includes(y) ? "#33343c" : a % 5 === 0 ? "#5a3820" : pick(["#7a4e2c", "#734828", "#845632"], a >> 1, y >> 4)); }
    // three wide steps, violet cloth over the arch
    for (let k = 0; k < 3; k++) B.box(-2.1 + k * 0.2, k * 0.1, F, 2.1 - k * 0.2, 0.1 + k * 0.1, F + 1.2 - k * 0.35, (x, y, z) => (mod(x + k * 7, 16) === 0 ? "#b8ac92" : pick(TRIM, x >> 4, k, z >> 3)));
    const VI = ["#6b3fa0", "#623896", "#7547ac"]; for (let i = -30; i < 30; i++) { const x = (i + 0.5) * 0.05, u = Math.abs(x) / 1.5, sag = 3.2 - 0.32 * Math.sin(Math.min(1, u) * Math.PI); for (let y = B.r(sag) - 5; y <= B.r(sag); y++) B.set(i, y, B.r(F) + 3, y === B.r(sag) - 5 ? "#e8c25a" : pick(VI, i >> 1, y >> 2)); } for (const s of [-1, 1]) for (let a = -4; a < 4; a++) for (let y = 34; y < 66; y++) B.set(s * 30 + a, y, B.r(F) + 3 + (mod(a, 3) === 0 ? 1 : 0), y < 36 ? "#e8c25a" : VI[mod(a, 3)]);
    // the side walls going back, the slate roof, and the tower on the right
    for (const s of [-1, 1]) B.box(s > 0 ? HW - 0.2 : -HW, 0, F - 5, s > 0 ? HW : -HW + 0.2, EAVE, F - 0.25, cutZ); for (let k = 0; k < 31; k++) for (const s of [-1, 1]) { const x = HW + 0.2 - k * 0.1; if (x < 0) break; A.box(s > 0 ? x - 0.1 : -x, EAVE - 0.2 + k * 0.105, F - 5, s > 0 ? x : -x + 0.1, EAVE - 0.05 + k * 0.105, F - 0.3, slate); }
    tower(B, G, 4.35, F - 0.6, 1.2, 6.2); lancet(B, G, 4.35, 3.4, 4.3, 0.34, F + 0.6, 1); lancet(B, G, 4.35, 1.0, 1.75, 0.3, F + 0.6, 2);
    // lamps, tubs of the first flowers, a bench, a low wall and trees
    for (const x of [-4.1, 5.95]) { P.box(x - 0.12, 0, -2.42, x + 0.12, 0.12, -2.18, "#33343c"); P.box(x - 0.04, 0.12, -2.34, x + 0.04, 2.3, -2.26, "#3c3e48"); P.box(x - 0.16, 2.3, -2.46, x + 0.16, 2.72, -2.14, (a, y, c) => (a === P.r(x - 0.16) || a === P.r(x + 0.16) - 1 ? "#33343c" : "#ffe9b4")); P.box(x - 0.2, 2.72, -2.5, x + 0.2, 2.8, -2.1, "#33343c"); }
    for (const [x, z, C] of [[-2.55, -2.7, 0], [2.5, -2.7, 1]]) { P.ball(x, 0.2, z, 0.3, 0.24, 0.3, (a, y, c) => (y === 8 ? "#e4a070" : pick(["#b8683a", "#ae6034"], a >> 1, y >> 1))); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.05 + (i % 5) * 0.05, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = 0.52 + hash(i, C) * 0.16; P.box(px, 0.36, pz, px + 0.03, h, pz + 0.03, "#5a8a40"); P.box(px - 0.04, h, pz - 0.04, px + 0.08, h + 0.08, pz + 0.08, (C ? ["#f6d84a", "#fbf6ee"] : ["#8a5ac8", "#fbfaf4"])[i & 1]); } }
    for (const [a, b] of [[-14, -4.6], [6.4, 14]]) { B.box(a, 0, -3.1, b, 0.75, -2.85, (x, y, z) => foot(x, y + 2, z)); B.box(a, 0.75, -3.15, b, 0.85, -2.8, "#e4d8bc"); }
    scene.add(aside(A.mesh(THREE), 0.5), B.mesh(THREE), glassOf(THREE, G), aside(P.mesh(THREE), 1.4));
    for (const [x, z, s, q] of [[-6.0, -4.6, 0.085, 2], [-8.6, -4.0, 0.08, 4], [8.2, -4.8, 0.085, 1], [-11.4, -5.4, 0.09, 5], [10.8, -5.6, 0.085, 6]]) plant(THREE, scene, bareVox(q), s, x, z, q);
    scene.add(new THREE.HemisphereLight("#f2f6ff", "#b0a48c", 0.76)); sun(THREE, scene, "#fff0d4", 0.56, [-3, 10, 6], [0, 0, -1.2], 9); const inn = new THREE.PointLight("#ffc878", 0.9, 6, 1.2); inn.position.set(0, 2.2, F - 2.4); scene.add(inn);
    const held = { "tool-box": heldVox(THREE, scene, toolVox(), 0.017), "school-bag": heldVox(THREE, scene, bagVox(), 0.0165), "lunch-bag": heldVox(THREE, scene, lunchVox(), 0.0165) }; held["school-bag"].userData.grip = [0, -0.05, 0.05]; held["lunch-bag"].userData.grip = [0, -0.04, 0.2];
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-10, 5.4, -5.5], to: [10, 6.0, -5.0], first: 2, every: 17 }]) : () => {};
    return { held, solids: [[0, F + 0.6, 4.2, 1.2, 0.3], [-2.55, -2.7, 0.6, 0.6, 0.6], [2.5, -2.7, 0.6, 0.6, 0.6]], solidNames: ["the church steps", "a flower tub", "a flower tub"],
      marks: { s1: at(-0.55, -0.6, 0.35), s2: at(0.55, -0.7, -0.2), s3: at(-1.62, -1.2, 0.4), s4: at(1.65, -1.2, -0.5), s5: at(-2.75, -0.45, 0.5), s6: at(2.75, -0.75, -0.5), s7: at(-1.35, 0.35, 0.6), s8: at(1.45, 0.3, -0.35), s9: at(0.0, -1.95, 0), "from-l": at(-1.2, -1.95, 0.4), "from-r": at(1.3, -2.0, -0.4), "off-l": at(-8.2, 0.9, -1.5), "off-l2": at(-8.2, -0.5, -1.5), "off-r": at(8.6, 0.6, 1.5), "off-r2": at(8.6, -0.35, 1.5) },
      shots: { wide: { pos: [0.1, 2.1, 6.3], look: [0.0, 1.22, -1.6] }, card: { pos: [0.1, 2.1, 6.6], look: [0.0, 1.5, -1.6] } }, tick(t, idle) { drift(idle); beasts(idle); putBack(held); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
