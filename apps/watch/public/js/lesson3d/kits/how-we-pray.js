// The How We Pray course (pray-3d, Dec 2026). Loaded after how-we-live (its fine-block tools) and mary (the icon).
//   SETS["sisters-garden"]  home base: the terrace before an Eastern convent's garden, where Sister teaches: a white chapel with a
//                           blue dome of gold stars, the icon of the Theotokos over its door, a wall of bells, the sisters' house,
//                           lemon trees in pots, lavender and roses. Marks as in the classroom: host, host-aside, board, board-side,
//                           kid, class-a, class-b. Shots: wide, host, class, board, end, title (the whole chapel), talk (room for a quote card), answers (room
//                           for the answers of a question).
(function (root) {
  "use strict";
  const { SETS, PROPS } = root.LessonCore;
  const { fineLayer, aside, unpack, mix, pick, ashlar, treeVox, cypressVox, lavenderVox, sun, WARM, ROOF, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const WHITE = ["#f6f1e6", "#f1ebde", "#faf6ee", "#ece5d6"], GOLD = ["#e2b444", "#d8a838", "#ecc258"], BLUE = ["#2f5fae", "#2a56a2", "#3568b8"], TEAL = ["#3f8a86", "#397f7c", "#479590"];

  function convent(THREE, scene, opts) {
    scene.background = new THREE.Color("#9fcdf0"); scene.fog = new THREE.Fog("#d6e6f2", 24, 62);
    const A = fineLayer(0.1), B = fineLayer(0.05), P = fineLayer(0.04), far = fineLayer(0.4);
    const CX = 0.95, FZ = -4.2, HW = 2.2, G1 = 0.2, T = 0.05;
    const plaster = (x, y, z) => pick(WHITE, x >> 2, y >> 2, z >> 2), stone = ashlar(WARM, "x", 4, 9), trim = (i) => (i % 6 < 2 ? "#b8433a" : i % 6 < 4 ? GOLD[0] : "#2f5fae");
    // ── the chapel's front: white plaster on a stone foot, three round gables, flat pillars between them
    const gables = [[0, 0.98, 3.25], [-1.55, 0.62, 2.95], [1.55, 0.62, 2.95]];
    const top = (X) => Math.max(...gables.map(([gx, r, y]) => (Math.abs(X - gx) < r ? y + Math.sqrt(r * r - (X - gx) ** 2) : 0)), 2.95);
    const arch = (X, Y, w, h) => { const r = w / 2; return Y < 0 ? 9 : Y > h - r ? Math.hypot(X, Y - (h - r)) - r : Math.abs(X) - r; };   // below 0: inside a round-topped opening
    for (let u = B.r(-HW); u < B.r(HW); u++) { const X = (u + 0.5) * T, H = top(X);
      for (let y = 0; y < B.r(H); y++) { const Y = (y + 0.5) * T, door = arch(X, Y, 1.0, 1.9), win = Math.min(arch(X - 1.55, Y - 1.15, 0.42, 1.15), arch(X + 1.55, Y - 1.15, 0.42, 1.15));
        const edge = H - Y < 0.13, foot = Y < 0.42, pil = [0.86, 2.08].some((k) => Math.abs(Math.abs(X) - k) < 0.12), x = B.r(CX) + u, z = B.r(FZ);
        if (door < 0) { const c = Math.abs(X) < 0.03 ? "#3a2414" : Math.abs(Math.abs(X) - 0.25) < 0.03 && Y > 0.95 && Y < 1.5 || Math.abs(Y - 1.3) < 0.03 && Math.abs(Math.abs(X) - 0.25) < 0.12 ? GOLD[2] : Math.abs(Y - 0.8) < 0.04 && Math.abs(Math.abs(X) - 0.09) < 0.04 ? GOLD[0] : (u & 3) === 0 || y % 14 === 0 ? "#5c3418" : mix("#84502a", 0.07)(u >> 2, y >> 3, 1); B.set(x, y, z - 4, c); continue; }
        if (win < 0) { B.set(x, y, z - 3, Math.abs(((u % 8) + 8) % 8 - 4) + Math.abs((y % 8) - 4) < 2 ? "#ffe08a" : pick(["#5a9ad8", "#4a86c8", "#6fb0e4"], u >> 1, y >> 1)); for (let k = -3; k < 0; k++) if (win > -0.05) B.set(x, y, z + k, "#e6decc"); continue; }
        const doorRim = door < 0.2 && Y < 2.12, winRim = win < 0.1;
        for (let k = -4; k <= (doorRim || winRim || edge || foot || pil ? 1 : 0); k++) B.set(x, y, z + k, doorRim ? (door < 0.05 || door > 0.15 ? GOLD[(y >> 1) % 3] : trim(Y > 1.4 ? Math.floor(Math.atan2(Y - 1.4, X) * 9) + 40 : y >> 1)) : winRim ? (win < 0.05 ? GOLD[1] : "#e4dac4") : edge ? (H - Y < 0.05 ? GOLD[u % 3 === 0 ? 0 : 2] : TEAL[(u >> 2) % 3 < 0 ? 0 : Math.abs(u >> 2) % 3]) : foot ? stone(u, y, 0) : plaster(u, y, 0));
      }
      if (Math.abs(X) < HW && Math.abs(X) > 1.0) for (const [y, c] of [[52, GOLD[0]], [51, "#e4dac4"], [53, "#e4dac4"]]) if (y < B.r(H) - 3) B.set(B.r(CX) + u, y, B.r(FZ) + 2, c);
    }
    // the walls behind the front and the green copper roof
    A.box(CX - HW, 0, FZ - 4.0, CX - HW + 0.2, 2.9, FZ - 0.2, plaster); A.box(CX + HW - 0.2, 0, FZ - 4.0, CX + HW, 2.9, FZ - 0.2, plaster);
    for (let k = 0; k < 11; k++) A.box(CX - HW + k * 0.12, 2.9 + k * 0.08, FZ - 4.0, CX + HW - k * 0.12, 3.0 + k * 0.08, FZ - 0.25, (x, y, z) => pick(TEAL, x >> 1, y, z >> 1));
    // ── the drum and the dome: windows all round, a painted band, deep blue with gold stars, a gold cross
    const domeAt = (cx, cz, y0, r, h, k, lit) => {
      const n = B.r(r), H = B.r(h), D = B.r(r * 1.22), DH = Math.round(D * 1.62), X0 = B.r(cx), Z0 = B.r(cz), Y0 = B.r(y0);
      for (let x = -n - 2; x <= n + 2; x++) for (let z = -n - 2; z <= n + 2; z++) { const d = Math.hypot(x + 0.5, z + 0.5); if (d > n + 1.5 || d < n - 3) continue; const a = Math.atan2(z + 0.5, x + 0.5), s = ((a / Math.PI + 1) * k) % 2 - 1, U = Math.abs(s) * Math.PI / k * r;
        for (let y = 0; y < H; y++) { const Y = y / H, band = y >= H - 4, w = lit && arch(U, (Y - 0.18) * h, 0.24, h * 0.6);
          if (d > n) { if (band || y < 2) B.set(X0 + x, Y0 + y, Z0 + z, y === H - 1 || y === 0 ? GOLD[1] : y < 2 ? "#e4dac4" : trim(Math.floor((a + 4) * 9))); continue; }
          if (lit && w < 0) { if (d < n - 1) B.set(X0 + x, Y0 + y, Z0 + z, "#4a86c8"); } else B.set(X0 + x, Y0 + y, Z0 + z, lit && w < 0.055 ? GOLD[0] : plaster(x, y, z)); } }
      for (let y = 0; y <= DH; y++) { const t = y / DH, q = D * (t < 0.22 ? 0.86 + 0.14 * Math.sin((t / 0.22) * Math.PI / 2) : Math.pow(Math.cos(((t - 0.22) / 0.78) * Math.PI / 2), 0.72) * 0.94 + 0.06 * (1 - t));
        for (let x = -D - 1; x <= D; x++) for (let z = -D - 1; z <= D; z++) { const d = Math.hypot(x + 0.5, z + 0.5); if (d > q || d < q - (y > DH * 0.6 ? 6 : 3)) continue; const m = Math.floor(((Math.atan2(z + 0.5, x + 0.5) + Math.PI) * D) / 9), u = ((Math.atan2(z + 0.5, x + 0.5) + Math.PI) * D) / 9 - m, v = (y + (m % 2) * 6) % 12;
          const star = lit && y > 3 && y < DH * 0.86 && Math.abs(u - 0.5) * 9 + Math.abs(v - 6) < 2; B.set(X0 + x, Y0 + H + y, Z0 + z, y < 2 ? GOLD[1] : star ? "#ffdf7a" : pick(BLUE, x >> 1, y >> 1, z >> 1)); } }
      const cy = Y0 + H + DH, g = (x0, y0b, x1, y1) => B.box((X0 + x0) * T, (cy + y0b) * T, (Z0 - 1) * T, (X0 + x1) * T, (cy + y1) * T, (Z0 + 1) * T, (x, y, z) => GOLD[(x + y) & 1 ? 0 : 2]), c = lit ? 1 : 0;
      g(-2, 0, 2, 3); g(-1, 3, 1, 14 + c * 5); g(-3 - c * 2, 9 + c * 3, 3 + c * 2, 11 + c * 3); if (c) { g(-3, 15, 3, 17); for (let i = -3; i < 3; i++) B.box((X0 + i) * T, (cy + 7 - Math.floor(i / 2)) * T, (Z0 - 1) * T, (X0 + i + 1) * T, (cy + 9 - Math.floor(i / 2)) * T, (Z0 + 1) * T, GOLD[0]); }
    };
    domeAt(CX, FZ - 1.95, 3.55, 1.0, 1.15, 5, true); for (const s of [-1, 1]) domeAt(CX + s * 1.62, FZ - 0.95, 3.1, 0.34, 0.6, 4, false);
    const icon = PROPS["theotokos-icon"](THREE, { spec: { v: 0.0165 } }).group; icon.position.set(CX, 2.2, FZ + 0.06); scene.add(icon);
    // the steps, and a tray of candles in sand beside the door
    A.box(CX - 0.9, 0, FZ + 0.1, CX + 0.9, 0.1, FZ + 0.7, mix("#d6cab0", 0.05)); A.box(CX - 0.7, 0.1, FZ + 0.1, CX + 0.7, 0.2, FZ + 0.4, mix("#cabd9f", 0.05));
    // ── the wall of bells: two arches one above the other two, bronze bells, a tiled cap and a cross
    const bx = 4.55, bz = FZ - 0.3;
    for (let u = B.r(-0.95); u < B.r(0.95); u++) for (let y = 0; y < B.r(4.5); y++) { const X = (u + 0.5) * T, Y = (y + 0.5) * T, o = Math.min(arch(X - 0.44, Y - 1.75, 0.62, 1.1), arch(X + 0.44, Y - 1.75, 0.62, 1.1), arch(X, Y - 3.2, 0.62, 1.0)); if (o < 0 || (Y > 3.05 && Math.abs(X) > 0.62)) continue; for (let k = -5; k < (o < 0.09 || Y < 0.42 ? 1 : 0); k++) B.set(B.r(bx) + u, y, B.r(bz) + k, o < 0.09 ? GOLD[(y >> 1) % 3] : Y < 0.42 ? stone(u, y, 1) : plaster(u, y, 1)); }
    for (const [dx, y] of [[-0.44, 2.75], [0.44, 2.75], [0, 4.08]]) { B.box(bx + dx - 0.3, y - 0.05, bz - 0.17, bx + dx + 0.3, y, bz - 0.08, "#5c3a20"); for (let i = 0; i < 10; i++) { const r = i < 2 ? 0.23 : i < 7 ? 0.16 : 0.09; B.ball(bx + dx, y - 0.56 + i * 0.05, bz - 0.12, r, 0.05, Math.min(r, 0.2), i === 1 ? "#8a6420" : mix("#cc9a40", 0.08)); } }
    for (const [x0, x1, y] of [[-1.05, 1.05, 3.05], [-0.72, 0.72, 4.5]]) for (let k = 0; k < 5; k++) A.box(bx + x0 + k * 0.07, y + k * 0.06, bz - 0.4 + k * 0.05, bx + x1 - k * 0.07, y + 0.1 + k * 0.06, bz + 0.2 - k * 0.05, (x, yy, z) => pick(ROOF, x >> 1, yy, z)); B.cut(bx - 0.31, 3.2, bz - 0.3, bx + 0.31, 3.9, bz + 0.1);
    B.box(bx - 0.03, 4.8, bz - 0.13, bx + 0.03, 5.45, bz - 0.07, GOLD[0]); B.box(bx - 0.18, 5.15, bz - 0.13, bx + 0.18, 5.21, bz - 0.07, GOLD[0]);
    // ── the sisters' house on the left: blue doors and shutters, flower boxes, round tiles
    const hx0 = -6.6, hx1 = -1.75, hz = FZ - 0.5, blue = (u, y) => (u % 4 === 0 ? "#2f6f9e" : mix("#3f86b8", 0.05)(u, y, 2));
    for (let x = B.r(hx0); x < B.r(hx1); x++) for (let y = 0; y < B.r(2.55); y++) { const X = (x + 0.5) * T, Y = (y + 0.5) * T, z = B.r(hz); let c = Y < 0.36 ? stone(x, y, 2) : plaster(x, y, 5), k1 = Y < 0.36 ? 1 : 0;
      for (const d of [-4.9, -2.75]) { const o = arch(X - d, Y, 0.8, 1.75); if (o < 0) { c = Math.abs(X - d - 0.26) < 0.04 && Math.abs(Y - 0.8) < 0.05 ? GOLD[0] : blue(x, y); k1 = -2; } else if (o < 0.09) { c = "#dccfb2"; k1 = 1; } }
      for (const w of [-5.95, -3.85, -2.05]) { const dx = Math.abs(X - w), v = Y - 1.05; if (v > 0 && v < 0.75 && dx < 0.42) { if (dx < 0.2) { c = dx < 0.03 || Math.abs(v - 0.38) < 0.03 ? "#f6f1e6" : "#7fb4d8"; k1 = -1; } else { c = blue(x, y >> 1); k1 = 1; } } }
      for (let k = -4; k <= k1; k++) B.set(x, y, z + k, c); }
    for (const w of [-5.95, -3.85, -2.05]) { B.box(w - 0.26, 0.86, hz + 0.05, w + 0.26, 1.0, hz + 0.25, mix("#8a5a32", 0.06)); for (let i = 0; i < 26; i++) { const x = w - 0.24 + hash(i, 1) * 0.46, y = 1.0 + hash(i, 2) * 0.13, z = hz + 0.07 + hash(i, 3) * 0.16; P.box(x, y, z, x + 0.05, y + 0.05, z + 0.05, i % 3 ? pick(LEAF, i, 4) : BLOOM[i % 6]); } }
    for (let u = A.r(hx0 - 0.2); u < A.r(hx1 + 0.1); u++) for (let d = 0; d < 22; d++) { const y = 25 + Math.floor(d * 0.42), c = pick(ROOF, Math.floor(u / 3), Math.floor(d / 4), 2); A.set(u, y, A.r(hz) + 3 - d, c); A.set(u, y - 1, A.r(hz) + 3 - d, "#8a4a2c"); if (((u % 3) + 3) % 3 === 1) A.set(u, y + 1, A.r(hz) + 3 - d, mix(c, 0.05)(u, y, d)); }
    // a grapevine on a wooden frame before the house
    for (const x of [-6.0, -4.4, -2.55]) B.box(x - 0.05, 0, hz + 1.2, x + 0.05, 2.1, hz + 1.3, mix("#7a5232", 0.08)); B.box(-6.3, 2.1, hz + 1.2, -2.3, 2.2, hz + 1.3, mix("#6e4a2c", 0.08)); for (let i = 0; i < 9; i++) B.box(-6.2 + i * 0.46, 2.2, hz + 0.1, -6.1 + i * 0.46, 2.25, hz + 1.5, mix("#7a5232", 0.08));
    for (let i = 0; i < 620; i++) { const x = -6.3 + hash(i, 11) * 4, z = hz + 0.15 + hash(i, 12) * 1.35, y = 2.24 + hash(i, 13) * 0.16 - (z > hz + 1.25 ? hash(i, 14) * 0.4 : 0); P.box(x, y, z, x + 0.12, y + 0.05, z + 0.12, pick(LEAF, i, 15)); }
    for (let i = 0; i < 9; i++) { const x = -6.1 + i * 0.45, z = hz + 1.36; for (let j = 0; j < 5; j++) for (let a = 0; a < 5 - j; a++) P.box(x + (a - (5 - j) / 2) * 0.05, 1.98 - j * 0.05, z, x + (a - (5 - j) / 2) * 0.05 + 0.05, 2.03 - j * 0.05, z + 0.08, pick(["#6a3a8a", "#7a4a9a", "#5a2f7a"], a, j, i)); }
    // ── the terrace: pale flagstones with thyme in the joints, and a round pattern where the class stands
    A.box(-7.0, -0.1, G1, 7.0, 0, 6.8, (x, y, z) => { const b = Math.floor(z / 6), u = x + (b % 2 ? 4 : 0) + b * 5, a = Math.floor(u / 8), edge = ((u % 8) + 8) % 8 === 0 || ((z % 6) + 6) % 6 === 0; return edge ? (hash(x, 9, z) > 0.7 ? pick(["#8aa464", "#94aa6c", "#7e9a58"], x, 1, z) : "#a8987a") : pick(["#d2c5a8", "#c8ba9a", "#dacdb2", "#c0b190", "#cdbf9f"], a, b, 8); });
    for (const s of [-1, 1]) { const x = s * 6.2; B.box(x - 0.12, 0, G1, x + 0.12, 0.75, 6.6, (a, y, z) => (y < 5 ? stone(z, y, 3) : plaster(z, y, a))); A.box(x - 0.2, 0.75, G1 - 0.1, x + 0.2, 0.85, 6.7, (a, y, z) => pick(ROOF, 1, y, z >> 1)); for (let i = 0; i < 5; i++) { const z = 1.0 + i * 1.2; P.box(x - 0.14, 0.86, z - 0.14, x + 0.14, 1.06, z + 0.14, mix("#b8683a", 0.06)); P.ball(x, 1.18, z, 0.2, 0.16, 0.2, (a, b, c) => (hash(a, b, c) > 0.7 ? BLOOM[(i * 2 + 1) % 6] : pick(LEAF, a, b, c)), 0.2); } }
    // ── the garden: grass, a stone path to the chapel door, beds of lavender and roses with stone edges
    const pathX = (z) => CX * Math.min(1, (G1 - z) / 2.6), onPath = (x, z) => Math.abs(x - pathX(z)) < 0.5;
    for (let x = B.r(-7); x < B.r(7); x++) for (let z = B.r(FZ - 0.6); z < B.r(G1); z++) { const X = (x + 0.5) * T, Z = (z + 0.5) * T, on = onPath(X, Z);
      const row = Math.floor(z / 7), a = Math.floor((x + (row % 2) * 4) / 8), joint = ((z % 7) + 7) % 7 === 0 || (((x + (row % 2) * 4) % 8) + 8) % 8 === 0;
      B.set(x, -1, z, on ? (joint ? "#a89c80" : pick(["#e2d6bc", "#d6c8aa", "#ccbd9c"], a, row, 4)) : pick(["#7fae58", "#74a450", "#88b660", "#6f9d4c"], x >> 1, 3, z >> 1));
      if (!on && hash(x, 5, z) > 0.965) { B.set(x, 0, z, "#8cbc62"); if (hash(x, 6, z) > 0.72) B.set(x, 1, z, pick(["#fbf6ee", "#f4dc70", "#f0a0b8"], x, 7, z)); } }
    const bed = (x0, x1, z0, z1) => { B.box(x0, 0, z0, x1, 0.15, z1, ashlar(WARM, "x", 3, 5)); B.box(x0 + 0.1, 0.1, z0 + 0.1, x1 - 0.1, 0.15, z1 - 0.1, (x, y, z) => pick(["#5e4632", "#523c2a", "#6a5038"], x, y, z)); };
    bed(-2.75, -0.55, -1.35, -0.5); bed(1.45, 3.85, -1.35, -0.5); bed(-2.3, -0.15, -3.0, -2.15); bed(2.0, 3.9, -3.0, -2.15);
    const roses = (x0, x1, z0, z1, cs) => { for (let i = 0; x0 + 0.24 + i * 0.29 < x1 - 0.1; i++) for (let j = 0; z0 + 0.24 + j * 0.31 < z1 - 0.1; j++) { const x = x0 + 0.24 + i * 0.29, z = z0 + 0.24 + j * 0.31, h = hash(i, j, Math.round(x0 * 9)); P.box(x - 0.02, 0.15, z - 0.02, x + 0.02, 0.32, z + 0.02, "#4a6e34"); P.ball(x, 0.4 + h * 0.06, z, 0.14, 0.13, 0.14, (a, b, c) => pick(LEAF, a, b, c), 0.3); for (let k = 0; k < 6; k++) { const a = k * 1.2 + h * 6, X = x + Math.cos(a) * 0.12, Z = z + Math.sin(a) * 0.12, Y = 0.42 + (k % 3) * 0.05 + h * 0.06; P.box(X - 0.04, Y, Z - 0.04, X + 0.04, Y + 0.08, Z + 0.04, mix(cs[(i + j) % cs.length], 0.09)); } } };
    roses(1.45, 3.85, -1.35, -0.5, ["#e8574a", "#fbf6ee", "#f0a0b8"]); roses(-2.3, -0.15, -3.0, -2.15, ["#f0d060", "#fbf6ee", "#f08a3c"]);
    { const L = fineLayer(0.043); for (const [w, x0, z0] of [[46, -2.65, -1.27], [38, 2.1, -2.92]]) for (let j = 0; j < 2; j++) for (const [x, y, z, c] of lavenderVox(w).m.values()) L.set(x + Math.round(x0 / 0.043), y, z + j * 8 + Math.round(z0 / 0.043), c); const m = L.mesh(THREE); m.position.set(0, 0.14, 0); scene.add(m); }
    // ── outside: meadow, trees, cypresses and soft hills
    far.box(-34, -0.4, -30, 34, -0.03, 14, (x, y, z) => pick(["#86ae62", "#7ea65a", "#90b86a", "#78a056"], x >> 2, 2, z >> 2));
    for (const [cx, cz, hw, hd, hh, c] of [[-26, -8, 9, 9, 4.2, "#8fb47e"], [26, -9, 10, 9, 4.6, "#8fb47e"], [23, 5, 8, 7, 3.2, "#9abd86"], [-23, 6, 8, 7, 3.0, "#9abd86"], [-13, -27, 14, 6, 6.0, "#a2c094"], [9, -28, 16, 6, 5.0, "#98b88c"]]) {
      far.ball(cx, 0, cz, hw, hh, hd, (x, y, z) => mix(c, 0.04)(x >> 3, y >> 2, z >> 3));
      for (let i = 0; i < 9; i++) { const a = hash(i, hw, 3) * 6.28, q = 0.25 + hash(i, hd, 5) * 0.45, y = hh * Math.sqrt(Math.max(0, 1 - q * q)); far.ball(cx + Math.cos(a) * hw * q, y + 0.6, cz + Math.sin(a) * hd * q, 0.7, 0.9, 0.7, (a2, b, c2) => pick(["#5f9050", "#6a9c58", "#547f48"], a2, b, c2)); } }
    const put = (vox, size, x, z, ry = 0, y = 0) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    const lemon = treeVox(3, "#f4d23c"), TREES = [treeVox(1), treeVox(5, "#e8b03a")], CYP = [cypressVox(1), cypressVox(4, 48)];
    for (const [x, z, i, s] of [[-8.6, 1.6, 0, 0.09], [-9.6, -2.6, 1, 0.1], [8.6, 1.8, 1, 0.09], [9.4, -2.4, 0, 0.1], [7.6, -7.4, 0, 0.11], [-8.6, -8.8, 1, 0.11]]) put(TREES[i], s, x, z, x);
    for (const [x, z, i, s] of [[-7.4, -4.4, 0, 0.09], [6.5, -5.4, 0, 0.1], [-3.4, -8.6, 1, 0.12], [-5.2, -9.2, 0, 0.11], [4.4, -9.4, 0, 0.11], [6.0, -9.0, 1, 0.12]]) put(CYP[i], s, x, z, z);
    // lemon trees in clay pots along the edge of the terrace
    for (const x of [-3.3, 1.78, 4.35]) { const z = 0.52; P.ball(x, 0.14, z, 0.2, 0.2, 0.2, mix("#b8683a", 0.05)); P.box(x - 0.2, 0.26, z - 0.2, x + 0.2, 0.36, z + 0.2, mix("#a85a30", 0.05)); P.box(x - 0.16, 0.34, z - 0.16, x + 0.16, 0.38, z + 0.16, "#5e4632"); put(lemon, 0.03, x, z, x * 2, 0.36); }
    // his library's things: a beehive, rose bushes, flower pots, sunflowers, a songbird, bees and butterflies
    const made = new Map(), lib = (slug, size, x, y, z, ry = 0) => { const vox = opts.models?.[slug]; if (!vox?.data) return null; let geo = made.get(slug);
      if (!geo) { const L = fineLayer(1), b = unpack(vox.data), [sx, sy] = vox.size; for (let i = 0; i + 3 < b.length; i += 4) L.set(b[i] - (sx >> 1), b[i + 2], sy - 1 - b[i + 1] - (sy >> 1), vox.pal[b[i + 3]]); made.set(slug, (geo = L.mesh(THREE))); }
      const m = geo.clone(), group = new THREE.Group(); m.scale.setScalar(size); group.add(m); group.position.set(x, y, z); group.rotation.y = ry; scene.add(group); return group; };
    lib("garden-beehive", 0.05, 4.75, 0, -1.6, -0.5); for (const s of [-1, 1]) lib("usher-flower-pots", 0.024, CX + s * 1.42, 0, FZ + 0.5, -s * 0.1);
    for (let i = 0; i < 6; i++) lib("garden-sunflower", 0.028 + hash(i, 77) * 0.009, -5.9 + i * 0.42, 0, -2.6 + (i % 2) * 0.2, (hash(i, 78) - 0.5) * 0.6);
    for (const s of [-1, 1]) lib("usher-rose-bushes", 0.029, s * 5.7, 0, 0.62, -s * 0.12); lib("garden-songbird", 0.022, bx - 0.75, 3.36, bz, -0.5);
    const fly = [["garden-butterfly", 0.011, -1.2, 0.8, -0.6, 0.5, 0], ["garden-butterfly", 0.01, 2.6, 0.95, -0.6, 0.6, 2], ["garden-bee", 0.008, 4.4, 0.85, -1.3, 0.35, 1], ["garden-bee", 0.008, 4.0, 1.0, -1.0, 0.4, 4]].map(([slug, size, x, y, z, r, ph]) => ({ g: lib(slug, size, x, y, z), x, y, z, r, ph, bee: slug === "garden-bee" })).filter((f) => f.g);
    const sky = fineLayer(0.4); for (const [x, y, z, s] of [[-9, 11, -26, 1], [9, 13, -27, 1.2], [-1.5, 15, -28, 0.8], [-21, 10, -16, 1], [21, 11, -14, 1]]) for (const [dx, dy, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) sky.ball(x + dx * s, y + dy * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, (a, b, c) => (hash(a, b, c) > 0.5 ? "#ffffff" : "#f4f8fc"));
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06;
    scene.add(aside(A.mesh(THREE)), B.mesh(THREE), aside(P.mesh(THREE), 2), land, sky.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color("#8a94a0") } }));
    scene.add(new THREE.HemisphereLight("#f2f7ff", "#b0a888", 0.7)); const fill = new THREE.PointLight("#fff0d8", 0.36, 16, 1.2); fill.position.set(0, 3, 4.5); scene.add(fill);
    sun(THREE, scene, "#fff2d2", 0.58, [3.2, 10.5, 5.2], [0, 0, -0.6], 9);
    return {
      marks: {},
      solids: [[CX, FZ - 2, 4.4, 3.2, 4], [bx, bz, 1.9, 4.4, 0.4], [(hx0 + hx1) / 2, hz - 1, hx1 - hx0, 2.6, 2], [-1.65, -0.92, 2.2, 0.5, 0.85], [2.65, -0.92, 2.4, 0.5, 0.85], [-3.3, 0.52, 0.5, 1.2, 0.5], [1.78, 0.52, 0.5, 1.2, 0.5], [4.35, 0.52, 0.5, 1.2, 0.5]],
      solidNames: ["the chapel", "the wall of bells", "the sisters' house", "a flower bed", "a flower bed", "a lemon tree", "a lemon tree", "a lemon tree"],
      tick(t, idle) { for (const f of fly) { const a = idle * (f.bee ? 1.1 : 0.5) + f.ph; f.g.position.set(f.x + Math.cos(a) * f.r, f.y + Math.sin(a * 2.3) * 0.12, f.z + Math.sin(a * 1.3) * f.r * 0.5); f.g.rotation.y = f.bee ? -a : Math.sin(a) * 0.9; f.g.scale.x = f.bee ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(idle * 7 + f.ph)); } },
    };
  }

  SETS["sisters-garden"] = function (THREE, scene, opts = {}) {
    const base = convent(THREE, scene, opts);
    return { ...base,
      marks: { board: { pos: [-1.55, 0, 0.95], face: 0.35 }, host: { pos: [-0.2, 0, 1.35], face: -0.05 }, "host-aside": { pos: [0.72, 0, 0.85], face: -0.15 }, "board-side": { pos: [-0.68, 0, 1.55], face: -1.8 },
        kid: { pos: [1.45, 0, 1.9], face: -1.1 }, "class-a": { pos: [1.55, 0, 3.45], face: -2.2 }, "class-b": { pos: [0.6, 0, 3.8], face: -2.6 } },
      shots: { wide: { pos: [1.05, 1.95, 6.4], look: [-0.15, 1.05, 1.0] }, host: { pos: [-1.0, 1.3, 3.95], look: [-0.12, 0.86, 1.35] }, board: { pos: [-2.2, 1.55, 4.0], look: [-0.88, 0.95, 1.1] }, class: { pos: [2.4, 1.65, 5.1], look: [-0.7, 0.8, 1.5] }, end: { pos: [1.0, 2.5, 8.6], look: [0.25, 2.0, 0.6] }, title: { pos: [1.6, 2.0, 7.4], look: [0.55, 2.75, -1.5] },
        talk: { pos: [-0.75, 1.4, 4.6], look: [0.6, 1.02, 1.35] }, answers: { pos: [-1.3, 1.7, 6.6], look: [-0.85, 1.05, 1.2] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
