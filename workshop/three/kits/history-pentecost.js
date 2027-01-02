// "Pentecost: the Church Is Born" (history-3d lesson 1, Dec 2026). Loaded last, after history.js. Places and props only: the people are his.
//   SETS["temple-steps"]     the broad steps before the Temple's great wall in Jerusalem, with the arched gates and the golden Temple above: the
//                            crowd from many lands stands on the steps like a choir and listens to Peter on a block of stone. A camel rests
//                            beside its bags. Marks: peter, f1..f4 (his friends), n1..n12 (the crowd), k1, k2 (children in front). Shots: wide,
//                            card (further back, everybody under a quote card).
//                            Part nations.hear: a little golden light goes from Peter to everyone in the crowd (each hears in his own language).
//   SETS["baptism-pools"]    a great stepped pool in Jerusalem with columns, palms and houses round it. Marks in the water: b1..b3 (who
//                            baptizes), c1..c3 (who is baptized); on the steps behind: w1..w6 (they wait); at the sides: j1..j4 (already
//                            baptized). Shots: wide, near. Part pools.pour: the water runs over the heads.
//   SETS["house-supper"]     evening in a house of the first Christians: a low table with bread, grapes, olives and cups, clay lamps, jars, a
//                            window with the first stars. Marks: s1..s4 (behind the table, standing), e1, e2 (the ends, sitting), giver,
//                            poor, poor-child (by the door). Held: loaf, basket. Shot: wide.
//   SETS["upper-room-prayer"] the upper room of pentecost.js, its wide shot a little higher (room for a quote card).
//   PROPS["resting-camel"], ["grape-basket"], ["clay-lamp"], ["house-table"]: each has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, sun, LEAF } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const STONE = ["#eadcb8", "#e2d2aa", "#f0e4c4", "#dccba0"], PAVE = ["#d6c3a0", "#cbb692", "#dccbab", "#c4ad88", "#d2bd9c"], PLASTER = ["#dcc7a0", "#d5bf96", "#e2ceaa"], WOOD = ["#8a5c34", "#80542e", "#94643a", "#764c28"], GOLD = ["#e0ae3c", "#d6a232", "#eabb4e"], CLAY = ["#b8693e", "#ad6038", "#c27448"];
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  /** A soft light, always turned to us. */
  const glowAt = (THREE, into, x, y, z, size, amt, color) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color(color) }, amt: { value: amt } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xyz += normalize(-mv.xyz) * 0.1; mv.xy += position.xy; gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set(x, y, z); m.userData.ignoreBounds = true; into.add(m); return m;
  };

  // ───────── props ─────────
  // a camel resting on its folded legs, a woven saddle cloth and two bags on its back. It looks to -x; the ground is y 0
  const camelParts = () => {
    const v = new Vox(), h = new Vox(), ears = [new Vox(), new Vox()], tail = new Vox(), coat = (x, y, z) => pick(["#c99a5c", "#c09152", "#d1a468"], x, y, z), dark = "#8e6434", pale = "#e0bd86";
    const ball = (cx, cy, cz, rx, ry, rz, c) => { for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.max(0, Math.floor(cy - ry)); y <= cy + ry; y++) for (let z = Math.floor(cz - rz); z <= cz + rz; z++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1) v.set(x, y, z, c(x, y, z)); };
    ball(4, 8, 0, 15.5, 7.6, 8.4, coat); ball(5, 16, 0, 6.6, 7.6, 5.2, coat);                                         // the body and the hump
    for (const s of [-1, 1]) { v.box(-10, 0, s * 6 - 1, 0, 2, s * 6 + 1, coat); v.box(-12, 0, s * 6 - 1, -11, 1, s * 6 + 1, dark); v.box(8, 0, s * 7 - 1, 18, 3, s * 7 + 1, coat); v.box(5, 0, s * 7 - 1, 7, 1, s * 7 + 1, dark); }
    for (let k = 0; k <= 15; k++) { const x = -10 - Math.round(k * 0.45 + Math.sin(k / 15 * 3.1) * 2.2), w = k < 4 ? 3 : 2; for (let a = -w; a <= w; a++) for (let z = -w; z <= w; z++) if (Math.abs(a) + Math.abs(z) < w * 2) h.set(x + a, 8 + k, z, coat(x + a, k, z)); if (k > 1 && k < 13 && k % 2) h.set(x - w, 8 + k, 0, dark); }
    h.box(-23, 23, -3, -15, 29, 3, coat); h.box(-28, 22, -2, -22, 26, 2, coat); h.box(-29, 21, -3, -26, 25, 3, pale); h.box(-19, 30, -2, -15, 30, 2, dark);
    for (const s of [-1, 1]) {
      h.box(-22, 25, s * 4, -20, 27, s * 4, "#1c1410"); h.set(-22, 27, s * 4, "#ffffff"); h.box(-23, 28, s * 4, -19, 28, s * 4, dark); h.set(-30, 24, s * 2, "#5a3e20"); const e = ears[s > 0 ? 0 : 1]; e.box(-15, 29, s * 4, -14, 32, s * 4, coat); e.set(-15, 30, s * 4, "#d8a890");
      h.box(-25, 22, s * 3, -25, 27, s * 3, "#a8322c"); h.box(-24, 24, s * 4, -16, 24, s * 4, "#a8322c"); h.set(-18, 23, s * 4, "#e8c25a");
    }
    h.box(-29, 22, -3, -29, 22, 3, "#a5783e"); tail.box(18, 6, 0, 19, 11, 0, coat); tail.box(18, 4, -1, 19, 5, 1, dark);
    const BAND = ["#a8322c", "#e8c25a", "#2f5a8a", "#f0e4c8", "#2f5a8a", "#e8c25a"];
    for (let x = -3; x <= 13; x++) for (let z = -10; z <= 10; z++) { let top = -1; for (let y = 26; y >= 0; y--) if (v.m.has(`${x},${y},${z}`)) { top = y; break; } if (top > 6) { v.set(x, top + 1, z, x === -3 || x === 13 ? "#7a2420" : BAND[(z + 60) % 6]); } }
    for (const s of [-1, 1]) { v.box(1, 5, s * 9 - 1, 10, 13, s * 9 + 1, (x, y, z) => (y === 13 || y === 9 ? "#6a4a2a" : pick(["#8a5a3a", "#94643f"], x, y, z))); for (let x = 1; x <= 10; x += 2) v.set(x, 4, s * 9, "#e8c25a"); }
    return { body: v, head: h, ears, tail };
  };
  const camelVox = () => { const { body, head, ears, tail } = camelParts(); for (const w of [head, ...ears, tail]) for (const [x, y, z, c] of w.m.values()) body.set(x, y, z, c); return body; };
  // alive (core.js voxBeast): it chews, looks round, nods, shakes its head and calls; its ears flick, its tail swishes, it blinks. Its folded legs stay under it. `face`: as the still one, 0 looks to -x
  const camelIn = (THREE, scene, x, z, face, size = 0.042, acts = [["look", 3.4], ["chew", 5], ["nod", 2.6], ["chew", 3.5], ["look", 3], ["shake", 1.7], ["call", 2.6], ["chew", 4]]) => {
    const { body, head, ears, tail } = camelParts(), turned = (v, dx, dy, dz, only = () => true) => { const o = new Vox(); for (const [a, b, c, q] of v.m.values()) if (only(a, b, c)) o.set(c - dx, b - dy, -a - dz, q); return o; }, jawOf = (a, b) => a <= -24 && b <= 21;
    const r = root.LessonCore.voxBeast(THREE, "camel", { body: turned(body, 0, 0, 0), head: turned(head, 0, 8, 10, (a, b) => !jawOf(a, b)), tail: turned(tail, 0, 11, -18), ears: ears.map((e, k) => turned(e, k ? -4 : 4, 29, 15)), legs: [] }, { D: size, at: { head: [0, 8, 10], tail: [0, 11, -18], ears: [[4, 21, 5], [-4, 21, 5]] }, s: 5, belly: 0, middle: 8, acts, lids: [-4, 4].map((q) => [q, 18.5, 11.5, 1.16, 3.1, 3.1, "#a87c46"]) });
    const chin = turned(head, 0, 8, 10, jawOf); for (let a = -2; a <= 2; a++) for (let d = 15; d <= 18; d++) chin.set(a, 14, d, "#6a3a30");   // the inside of its mouth, so nothing shows through when it opens
    const jaw = chin.mesh(THREE, 1); r.head.add(jaw); const at0 = jaw.position.clone(), T = acts.reduce((n, a) => n + a[1], 0);
    r.group.position.set(x, 0, z); r.group.rotation.y = face - Math.PI / 2; scene.add(r.group);
    return { g: r.group, tick: (idle, i = 0) => { r.tick(idle, i); let t = (((idle + i * 7.3 + 1) % T) + T) % T, n = 0; while (t > acts[n][1]) { t -= acts[n][1]; n++; } const e = Math.min(1, t / 0.5, (acts[n][1] - t) / 0.5), act = acts[n][0]; jaw.position.set(at0.x + (act === "chew" ? Math.sin(t * 5.5) * 0.7 * e : 0), at0.y - (act === "chew" ? (0.4 + Math.cos(t * 5.5) * 0.4) * e : act === "call" ? 0.95 * e : 0), at0.z); } };
  };
  root.LessonCore.camelIn = camelIn;

  const loaf = (v, cx, y, cz, r, seed = 0) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d > r + 0.3) continue; const h = d < r * 0.65 ? 2 : 1; for (let k = 0; k <= h; k++) v.set(cx + x, y + k, cz + z, k === h ? ((x === 0 || z === 0) && d < r * 0.8 ? "#a8682c" : pick(["#dca050", "#d49545", "#e4ac5e"], x + seed, z)) : "#b87834"); } };
  // a woven basket with round loaves and a bunch of grapes
  const basketVox = () => {
    const v = new Vox(), R = 8;
    for (let y = 0; y < 7; y++) for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const r = 6 + y * 0.33, d = Math.hypot(x, z * 1.25); if (d <= r && (y === 0 || d > r - 1.4)) v.set(x, y, z, y === 6 ? "#8a5a2c" : (Math.floor((Math.atan2(z, x) + Math.PI) * 4) + y) % 2 ? "#c8964e" : "#a87838"); }
    for (let x = -5; x <= 5; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z * 1.25) < 6) v.set(x, 4, z, "#f0e6cf");
    loaf(v, -3, 5, 1, 3, 1); loaf(v, 3, 5, 2, 3, 2); loaf(v, 1, 6, -2, 3, 3);
    for (const [x, y, z] of [[-6, 6, 3], [-5, 7, 3], [-5, 6, 4], [-4, 7, 4], [-6, 5, 5], [-5, 5, 5], [-4, 6, 5]]) v.set(x, y, z, pick(["#6a3a8a", "#7c4a9c", "#5a2e78"], x, y, z)); v.set(-5, 8, 3, "#5c8a3e"); v.set(-6, 8, 3, "#6c9a4a");
    return v;
  };
  // a little clay oil lamp with a flame at its spout
  const lampVox = () => {
    const v = new Vox(); for (let y = 0; y < 5; y++) for (let x = -5; x <= 5; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z * 1.2) <= [3.4, 4.8, 5.2, 4.6, 3.4][y]) v.set(x, y, z, pick(CLAY, x, y, z));
    v.box(5, 2, -1, 8, 3, 1, (x, y, z) => pick(CLAY, x, y, z)); v.box(-8, 2, 0, -6, 2, 0, "#a85c34"); v.box(-8, 3, 0, -8, 4, 0, "#a85c34"); v.box(-7, 5, 0, -5, 5, 0, "#a85c34"); v.set(0, 4, 0, "#5a3018"); v.set(1, 4, 0, "#5a3018");
    for (const [x, y, z, c] of [[8, 4, 0, "#4a3020"], [8, 5, 0, "#ff9a30"], [7, 5, 0, "#ff9a30"], [9, 5, 0, "#ff9a30"], [8, 5, 1, "#ff9a30"], [8, 5, -1, "#ff9a30"], [8, 6, 0, "#ffd860"], [7, 6, 0, "#ffb040"], [9, 6, 0, "#ffb040"], [8, 6, 1, "#ffb040"], [8, 7, 0, "#fff0a8"], [8, 8, 0, "#ffd860"]]) v.set(x, y, z, c);
    return v;
  };
  // the low table of the first Christians with their supper on it. 5 cm a block; the top is 6 high
  const tableVox = () => {
    const v = new Vox(), X = 31, Z = 8;
    for (const x of [-X + 2, -10, 9, X - 3]) for (const z of [-Z + 1, Z - 2]) v.box(x, 0, z, x + 1, 3, z + 1, (a, b, c) => pick(WOOD, a, b, c));
    v.box(-X, 4, -Z, X, 5, Z, (x, y, z) => pick(WOOD, x >> 3, Math.floor((z + Z) / 4), 7));
    v.box(-X + 4, 6, -3, X - 4, 6, 3, (x, y, z) => (Math.abs(z) === 3 ? "#b8443a" : Math.abs(z) === 2 && x % 2 ? "#3f6a8a" : pick(["#f0e6cf", "#eadfc4"], x >> 1, z)));
    loaf(v, -21, 7, 0, 3, 4); loaf(v, -14, 7, 0, 3, 5); loaf(v, 14, 7, 0, 3, 6); loaf(v, 21, 7, 0, 3, 7);
    const bowl = (cx, cz, r, fill) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2) { v.set(cx + x, 7, cz + z, "#a85c34"); if (d > r - 1) v.set(cx + x, 8, cz + z, pick(CLAY, x, z)); else v.set(cx + x, 8, cz + z, fill(x, z)); } } };
    bowl(-7, 0, 3, (x, z) => pick(["#5a6a2a", "#6c7c34", "#3f3a4a"], x, z)); bowl(7, 0, 3, (x, z) => pick(["#6a3a5a", "#7c4a68", "#5a3048"], x, z));
    for (const [x, y, z] of [[6, 9, 0], [7, 9, 1], [7, 9, 0], [8, 9, 0], [7, 10, 0]]) v.set(x, y, z, pick(["#6a3a8a", "#7c4a9c"], x, y, z)); v.set(7, 11, 0, "#5c8a3e");
    for (const [x, z] of [[-26, 5], [-17, 5], [-4, 5], [4, 5], [17, 5], [26, 5], [-11, -5], [11, -5]]) { v.box(x, 6, z, x + 1, 8, z + 1, "#c27448"); v.box(x, 8, z, x + 1, 8, z + 1, "#7a2436"); }
    return v;
  };
  PROPS["resting-camel"] = asProp(camelVox, 0.045); PROPS["grape-basket"] = asProp(basketVox, 0.03); PROPS["clay-lamp"] = asProp(lampVox, 0.025); PROPS["house-table"] = asProp(tableVox, 0.05);

  // ───────── small things the places share ─────────
  const palm = (H = 60, lean = 5) => { const v = new Vox(); let x = 0; for (let y = 0; y < H; y++) { x = Math.round(Math.sin(y / H * 1.5) * lean); const r = y < 4 ? 3 : 2; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r + 0.5) v.set(x + a, y, b, y % 4 === 0 ? "#7a5c36" : pick(["#94744a", "#8a6a40"], a, y, b)); }
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + 0.2, L = 22; for (let s = 1; s <= L; s++) { const px = x + Math.cos(a) * s, pz = Math.sin(a) * s, py = H + Math.round(4 * Math.sin(s / L * 2.6) - (s / L) ** 2 * 9), w = s < 3 ? 0 : s > L - 4 ? 1 : 3; for (let q = -w; q <= w; q++) if ((s + q) % 3 || !q) v.set(Math.round(px - Math.sin(a) * q), py - Math.abs(q), Math.round(pz + Math.cos(a) * q), pick(["#4f8a3a", "#5c9a44", "#447a32"], s, q, k)); } }
    for (const [a, b, c] of [[2, -1, 2], [3, -2, 1], [2, -2, 2], [-2, -1, 2], [-3, -2, 1], [0, -2, 3], [1, -3, 3]]) v.set(x + a, H + b, c, pick(["#b8642a", "#8a4420"], a, c)); return v; };
  const jar = (tone = CLAY, band = "#7a3a20") => { const v = new Vox(), R = [2.6, 3.6, 4.6, 5.3, 5.7, 5.9, 5.8, 5.4, 4.7, 3.7, 2.7, 2.2, 2.2, 3.1]; R.forEach((r, y) => { for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, z); if (d <= r && (y < 13 || d > 1.6)) v.set(x, y, z, y === 6 ? band : pick(tone, x, y, z)); } }); for (const s of [-1, 1]) { v.box(s * 4, 12, 0, s * 4, 12, 0, tone[0]); v.box(s * 5, 9, 0, s * 5, 12, 0, tone[1]); } return v; };
  const sack = (c = ["#cdb080", "#c4a676", "#d6bb8e"]) => { const v = new Vox(); for (let y = 0; y < 11; y++) { const r = y < 1 ? 4.6 : y < 7 ? 5.4 - y * 0.12 : y < 9 ? 3 : 3.8; for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, y === 8 ? "#8a5a2c" : pick(c, x, y, z)); } return v; };
  const clouds = (THREE, scene, y, z, n = 6) => { for (let i = 0; i < n; i++) { const c = new Vox(); for (const [bx, by, r] of [[0, 0, 4], [-5, -1, 3], [5, -1, 3.2], [2, 2, 3]]) for (let a = -5; a <= 5; a++) for (let b = -3; b <= 4; b++) for (let d = -3; d <= 3; d++) if (a * a + b * b * 1.4 + d * d * 1.6 <= r * r) c.set(Math.round(bx + a), by + b, d, b < -1 ? "#dfe8f4" : "#ffffff"); put(THREE, scene, c, 0.17, -13 + i * 5.1, y + hash(i, 8) * 1.8, z, 0, { cast: false, recv: false, mat: { emissive: new THREE.Color("#6a7080") } }); } };
  /** Houses of cut stone with flat roofs, windows and a doorway, stepping up a hill. */
  const houses = (THREE, scene, list) => { const L = fineLayer(0.1); list.forEach(([x, y, z, w, h, d], i) => { const f = ashlar([PLASTER, STONE, PAVE][i % 3], "x", 4, 8), X = L.r(x), Y = L.r(y), Z = L.r(z);
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) for (let c = 0; c < d; c++) if (a === 0 || a === w - 1 || c === d - 1 || b === h - 1) { const win = c === d - 1 && [[4, h - 10], [w - 7, h - 9]].some(([p, q]) => a >= p && a < p + 3 && b >= q && b < q + 5); if (!win) L.set(X + a, Y + b, Z + c, f); else L.set(X + a, Y + b, Z + c - 1, "#4a3626"); }
    for (let a = -1; a <= w; a++) { L.set(X + a, Y + h, Z + d, "#c8b487"); L.set(X + a, Y + h - 1, Z + d, "#d8c69c"); } for (let a = 0; a < w; a += 2) L.set(X + a, Y + h + 1, Z + d, "#c8b487"); });
    const m = L.mesh(THREE, { cast: false }); scene.add(m); return m; };

  // ───────── the upper room of "Who Is the Holy Spirit?" (pentecost.js), looked at a little higher, so a quote card covers nobody ─────────
  SETS["upper-room-prayer"] = function (THREE, scene, opts) {
    const base = SETS["pentecost-room"](THREE, scene, opts), w = base.shots.wide, up = 0.5;
    return { ...base, shots: { ...base.shots, wide: { ...w, look: [w.look[0], w.look[1] + up, w.look[2]] } } };
  };

  // ───────── the steps before the Temple, and people from many lands ─────────
  SETS["temple-steps"] = function (THREE, scene) {
    scene.background = new THREE.Color("#8fc6f0"); scene.fog = new THREE.Fog("#d6e8f2", 20, 60);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [7, 5.4, -6], to: [-7, 5.9, -7], first: 3, every: 17 }]) : () => {};
    const A = fineLayer(0.1), B = fineLayer(0.05), WZ = -5.4;
    // the paving before the steps, and three broad steps (each with a half step before it)
    const slab = (y) => (x, _, z) => { const r = Math.floor((z + 200) / 5), sx = x + 300 + (r % 2) * 4 + Math.floor(hash(r, 9) * 3), jt = (z + 200) % 5 === 0 || sx % 9 === 0; return jt ? "#ae9a78" : hash(x, 3, z) < 0.05 ? "#bda985" : pick(PAVE, Math.floor(sx / 9), r, y); };
    for (let x = -100; x < 100; x++) for (let z = -9; z < 55; z++) A.set(x, -1, z, slab(0));
    const T = [[0.3, -0.9], [0.7, -2.1], [1.15, -3.3]];
    T.forEach(([y, z], i) => {
      for (let x = -200; x < 200; x++) for (let k = B.r(z) - 1; k >= B.r(i < 2 ? T[i + 1][1] : WZ); k--) for (let q = B.r(y) - 3; q < B.r(y); q++) if (q === B.r(y) - 1 || k >= B.r(z) - 2) B.set(x, q, k, q === B.r(y) - 1 ? (k >= B.r(z) - 2 ? pick(["#f2e8cc", "#ece0c0"], x >> 4, i) : slab(i + 2)(x >> 1, 0, k >> 1)) : "#c8b487");
      for (let x = -200; x < 200; x++) for (let k = B.r(z); k < B.r(z) + 5; k++) for (let q = i ? B.r(T[i - 1][0]) : 0; q < B.r(y) - 3; q++) if (q === B.r(y) - 4 || k === B.r(z) + 4) B.set(x, q, k, q === B.r(y) - 4 ? pick(["#ece0c0", "#e4d6b2", "#f2e8cc"], x >> 4, i + 3) : "#c2ae80");
    });
    // the great wall: huge smooth stones, three arched gates with bronze doors and one more at each side, a cornice
    const face = ashlar(STONE, "x", 6, 14), GATES = [[-1.35, 0.55], [0, 0.55], [1.35, 0.55], [-5.4, 0.5], [5.4, 0.5]];
    for (let x = -100; x < 100; x++) for (let y = 11; y < 34; y++) for (let z = 0; z < 2; z++) A.set(x, y, A.r(WZ) - 1 - z, face);
    for (let x = -100; x < 100; x++) { for (const [y, z, c] of [[34, 1, "#f2e8cc"], [35, 1, "#e2d2aa"], [35, 0, "#e2d2aa"]]) A.set(x, y, A.r(WZ) - 1 + z, c); if (x % 6 < 3 && x % 6 > -4) A.set(x, 36, A.r(WZ) - 1, "#f0e4c4"); }
    for (const [gx, r] of GATES) for (let u = -Math.round((r + 0.15) / 0.05); u < Math.round((r + 0.15) / 0.05); u++) for (let y = 23; y < 67; y++) {
      const U = (u + 0.5) * 0.05, Y = (y + 0.5) * 0.05 - 1.15, top = 1.2, d = Y > top ? Math.hypot(U, Y - top) : Math.abs(U); if (d >= r + 0.15) continue;
      const rim = d >= r, z0 = B.r(WZ); for (let k = 0; k < (rim ? 3 : 1); k++) B.set(B.r(gx) + u, y, z0 + k, rim ? pick(["#f6eed8", "#ece0c0"], Y > top ? Math.floor(Math.atan2(Y - top, U) * 4) : y >> 2, 3) : Math.abs(U) < 0.03 ? "#5a3a1c" : Math.abs(Math.abs(U) - r * 0.5) < 0.13 && ((y - 23) % 12 > 2 && (y - 23) % 12 < 10) ? pick(["#c89a44", "#be903c"], u, y) : (y - 23) % 12 === 0 ? "#6e4a22" : pick(["#8f6430", "#875d2c"], u >> 1, y >> 1)); }
    // the Temple above the wall: white stone and gold in the morning sun
    const tx = 2.6, W = ["#fbf6e8", "#f5eedb"], G = fineLayer(0.1);
    G.box(tx - 3.6, 2.6, -12, tx + 3.6, 4.5, -10.6, (x, y, z) => pick(W, x >> 2, y >> 1, z)); G.box(tx - 1.7, 4.5, -12, tx + 1.7, 6.3, -10.6, (x, y, z) => pick(W, x >> 2, y >> 1, z));
    for (let k = -8; k <= 8; k++) { const px = tx + k * 0.42; if (Math.abs(px - tx) > 1.9) { G.box(px - 0.1, 2.8, -10.6, px + 0.1, 4.4, -10.4, "#ffffff"); } }
    for (const s of [-1.45, -0.85, 0.85, 1.45]) { G.box(tx + s - 0.12, 2.6, -10.6, tx + s + 0.12, 5.7, -10.3, "#ffffff"); G.box(tx + s - 0.2, 5.7, -10.6, tx + s + 0.2, 5.9, -10.2, GOLD[0]); }
    G.box(tx - 0.6, 2.6, -10.6, tx + 0.6, 5.3, -10.5, (x, y) => pick(GOLD, x >> 1, y >> 1)); G.box(tx - 3.7, 4.5, -12, tx - 1.8, 4.7, -10.4, GOLD[1]); G.box(tx + 1.8, 4.5, -12, tx + 3.7, 4.7, -10.4, GOLD[1]); G.box(tx - 1.8, 6.3, -12, tx + 1.8, 6.5, -10.4, GOLD[0]); for (let k = -17; k <= 17; k += 3) G.box(tx + k * 0.1, 6.5, -10.5, tx + k * 0.1 + 0.1, 6.8, -10.4, GOLD[2]);
    const temple = G.mesh(THREE, { cast: false, recv: false }); scene.add(temple);
    // a covered walk with columns on the wall's top, at the left
    const C = fineLayer(0.1); for (let k = 0; k < 9; k++) { const cx = -9.2 + k * 0.95; C.box(cx, 3.4, -7.2, cx + 0.3, 5.0, -6.9, (x, y) => pick(W, x, y >> 2)); C.box(cx - 0.1, 5.0, -7.3, cx + 0.4, 5.2, -6.8, GOLD[1]); } C.box(-9.6, 5.2, -9, -0.9, 5.5, -6.7, (x, y, z) => pick(["#c06a40", "#b46038", "#cc7650"], x >> 1, y, z >> 1)); C.box(-9.6, 3.3, -9, -0.9, 5.2, -8.9, "#d8c69c"); scene.add(C.mesh(THREE, { cast: false }));
    // Peter's block of stone at the left
    for (let x = B.r(-3.25); x < B.r(-1.85); x++) for (let z = B.r(-0.65); z < B.r(0.65); z++) for (let y = 0; y < 9; y++) { const e = x === B.r(-3.25) || x === B.r(-1.85) - 1 || z === B.r(0.65) - 1; if (y === 8 || e) B.set(x, y, z, y === 8 ? (e ? "#fbf4e0" : pick(["#ece0c0", "#e6d8b6"], x >> 2, z >> 2)) : y === 7 || y === 0 ? "#e2d2aa" : pick(STONE, x >> 3, y >> 2, z >> 3)); }
    const stone = A.mesh(THREE), fine = aside(B.mesh(THREE), 0.5); scene.add(stone, fine);
    // travelers' things: the camel, jars, sacks and a rolled rug; palms in the corners
    const camel = camelIn(THREE, scene, 3.1, -0.1, 0.22, 0.04); put(THREE, scene, jar(), 0.04, -4.5, 0, 0.1); put(THREE, scene, sack(), 0.045, -4.0, 0, 0.62, 0.4); put(THREE, scene, jar(["#d8c09a", "#cfb68e", "#e0caa6"], "#3f6a8a"), 0.034, -5.0, 0, 0.75);
    put(THREE, scene, palm(62, 5), 0.075, -6.3, 0, -0.1); put(THREE, scene, palm(56, -5), 0.075, 6.6, 0, -0.2, 0.5);
    clouds(THREE, scene, 9.2, -24);
    scene.add(new THREE.HemisphereLight("#eef4ff", "#b8a47c", 0.76));
    const key = new THREE.DirectionalLight("#fff0d2", 0.56); key.position.set(-3.4, 11, 6.5); key.target.position.set(0.4, 0, -1.8); scene.add(key.target); key.castShadow = true; Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 26 }); key.shadow.bias = -0.0012; scene.add(key);
    const P = [-2.55, 0.45, 0.0], toP = (x, z) => Math.max(-1.05, Math.atan2(P[0] - x, P[2] + 2.6 - z));   // toward Peter, and never so far that we lose the face
    const row = (y, z, xs) => xs.map((x) => ({ pos: [x, y, z], face: toP(x, z) })), crowd = [...row(0.3, -1.5, [0.0, 1.25, 2.5]), ...row(0.7, -2.72, [-0.65, 0.62, 1.88, 3.14, 4.4]), ...row(1.15, -4.0, [-0.05, 1.25, 2.55, 3.85])];
    const star = () => { const v = new Vox(); for (const [x, y, z] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) v.set(x, y, z, x || y || z ? "#ffd84a" : "#fffbe0"); const g = v.mesh(THREE, 0.05, { shadow: false, material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); g.userData.ignoreBounds = true; return g; };
    const lights = crowd.map(() => { const g = glowAt(THREE, scene, ...P, 0.62, 0, "#ffb828"); g.material.blending = THREE.NormalBlending; g.material.premultipliedAlpha = true; const s = star(); scene.add(s); return [g, s]; }); let hear = 0;
    return {
      marks: {
        peter: { pos: P, face: 0.55 }, f1: { pos: [-3.95, 0.3, -1.5], face: 0.3 }, f2: { pos: [-1.3, 0.3, -1.5], face: 0.1 }, f3: { pos: [-3.3, 0.7, -2.72], face: 0.25 }, f4: { pos: [-1.95, 0.7, -2.72], face: 0.15 },
        ...Object.fromEntries(crowd.map((m, i) => [`n${i + 1}`, m])), k1: { pos: [-0.35, 0, -0.1], face: -0.8 }, k2: { pos: [0.9, 0, -0.05], face: -0.9 },
      },
      solids: [[-2.55, 0, 1.4, 1.3, 0.45], [3.1, -0.1, 2.1, 0.9, 1.1]], solidNames: ["Peter's stone", "the camel"],
      shots: { wide: { pos: [0.05, 2.8, 6.4], look: [0.05, 1.42, -1.6] }, card: { pos: [0.1, 3.0, 8.3], look: [0.1, 2.25, -1.6] } },
      parts: { "nations.hear": { fade: 6.5, set(v) { hear = v; } } },
      tick(t, idle) {
        birds(idle); camel.tick(idle);
        lights.forEach(([g, s], i) => { const m = crowd[i].pos, k = smooth((hear * 1.6 - i * 0.05) / 1), here = Math.min(1, hear * 8) * (1 - smooth((k - 0.93) / 0.07)), up = Math.sin(k * Math.PI) * 0.9; g.visible = here > 0.001; g.position.set(P[0] + (m[0] - P[0]) * k, 1.75 + (m[1] + 1.3 - 1.75) * k + up, P[2] + (m[2] - P[2]) * k); g.scale.setScalar(0.85 + 0.12 * Math.sin(idle * 2 + i)); g.material.uniforms.amt.value = here * 0.7; s.visible = g.visible; s.position.copy(g.position); s.rotation.y = idle * 0.8 + i; s.scale.setScalar(Math.max(0.001, here)); });
      },
    };
  };

  // ───────── the pools of Jerusalem: about three thousand people are baptized ─────────
  SETS["baptism-pools"] = function (THREE, scene) {
    scene.background = new THREE.Color("#93caf2"); scene.fog = new THREE.Fog("#d8eaf2", 20, 60);
    const birds = critters ? critters(THREE, scene, [{ is: "bird-c", from: [-7, 5.0, -6], to: [7, 5.4, -7], first: 2, every: 15 }]) : () => {};
    const B = fineLayer(0.05), A = fineLayer(0.1), X = 3.9, ZB = -1.7, ZF = 1.75, WATER = -0.36, FLOOR = -0.85;
    // the deep floor with a pattern of tiles, the steps down on three sides, the deck round it
    const tile = (x, z) => ((x >> 2) + (z >> 2)) % 2 ? "#6fb4b8" : "#7dc0c2";
    for (let x = A.r(-X); x < A.r(X); x++) for (let z = A.r(ZB); z < A.r(ZF); z++) A.set(x, A.r(FLOOR) - 1, z, tile(x, z));
    const lip = ["#f2e8cc", "#ece0c0", "#e6d8b6"], top = (y) => (x, z) => { const r = Math.floor((z + 400) / 12), sx = x + 600 + (r % 2) * 10; return (z + 400) % 12 === 0 || sx % 22 === 0 ? "#b8a47a" : pick(PAVE, Math.floor(sx / 22), r, y); };
    const step = (y, x0, x1, z0, z1, h = 0.25) => { for (let x = B.r(x0); x < B.r(x1); x++) for (let z = B.r(z0); z < B.r(z1); z++) for (let q = B.r(y - h); q < B.r(y); q++) { const t = q === B.r(y) - 1, e = x === B.r(x0) || x === B.r(x1) - 1 || z === B.r(z0) || z === B.r(z1) - 1; if (t || e) B.set(x, q, z, t ? (z >= B.r(z1) - 2 ? pick(lip, x >> 4, z >> 1) : top(y)(x, z)) : pick(STONE, x >> 4, q >> 2, z >> 4)); } };
    step(-0.1, -X, X, ZB - 0.75, ZB, 0.8); step(0.15, -X, X, ZB - 1.65, ZB - 0.75, 0.6); step(0.4, -9.5, 9.5, -7.6, ZB - 1.65, 0.6);           // back: two broad steps and the terrace
    for (const s of [-1, 1]) step(0.0, s < 0 ? -9.5 : X, s < 0 ? -X : 9.5, ZB - 1.65, ZF + 0.35, 0.9);                                       // the sides
    step(0.0, -9.5, 9.5, ZF + 0.35, 6.5, 0.9); step(0.0, -X, X, ZF, ZF + 0.35, 0.9);
    // the portico behind: round columns with carved tops, a beam, a tiled roof; behind it the wall with arched niches
    const COL = [-5.6, -3.36, -1.12, 1.12, 3.36, 5.6], CZ = -5.6;
    for (const cx of COL) { for (let y = 0; y < 38; y++) for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const d = Math.hypot(a, b), r = y < 3 ? 5 : y < 5 ? 4.4 : y > 34 ? 5 : y > 32 ? 4.4 : 3.5; if (d <= r && d > r - 1.6) B.set(B.r(cx) + a, B.r(0.4) + y, B.r(CZ) + b, y < 5 || y > 32 ? pick(["#e8dab8", "#dfd0aa"], a, y >> 1, b) : Math.round(Math.atan2(b, a) * 4) % 2 ? "#f4ecd6" : "#e8dec2"); } }
    A.box(-6.4, 2.3, CZ - 0.3, 6.4, 2.6, CZ + 0.4, (x, y) => (y === 23 || y === 25 ? "#dfd0aa" : x % 4 === 0 ? "#b8443a" : "#f0e4c4"));
    for (let k = 0; k < 9; k++) A.box(-6.7, 2.6 + k * 0.08, CZ + 0.7 - k * 0.24, 6.7, 2.7 + k * 0.08, CZ + 1.0 - k * 0.24, (x, y, z) => (x % 3 === 0 ? "#a4552f" : pick(["#c06a40", "#b86238", "#cc7850"], x >> 1, k)));
    const wf = ashlar(PLASTER, "x", 5, 12); for (let x = -67; x < 67; x++) for (let y = 4; y < 28; y++) { const n = ((x + 670) % 22) - 11, U = (n + 0.5) / 10, Y = y / 10 - 0.4, hole = Y > 0.4 && (Y < 1.3 ? Math.abs(U) < 0.45 : Math.hypot(U, Y - 1.3) < 0.45); for (let q = hole ? 3 : 0; q < 4; q++) A.set(x, y, A.r(-7.4) - q, hole ? "#c0a478" : wf); }
    const stone = A.mesh(THREE), fine = aside(B.mesh(THREE), 0.6); scene.add(stone, fine);
    // the town and the hills
    houses(THREE, scene, [[-10.6, 0.4, -10.5, 32, 44, 12], [-6.2, 2.0, -12.5, 30, 38, 10], [-2.4, 2.4, -13, 34, 40, 10], [1.6, 1.8, -12, 28, 36, 10], [5.0, 2.3, -13, 36, 44, 10], [8.9, 0.4, -10.8, 30, 42, 12]]);
    for (const [x, z, h, l, r] of [[-5.6, -0.7, 60, 5, 0], [6.0, -1.5, 66, -6, 0.6], [-7.6, -3.7, 72, 6, 1.4]]) put(THREE, scene, palm(h, l), 0.07, x, 0, z, r);
    put(THREE, scene, jar(), 0.045, 4.85, 0, 1.0); put(THREE, scene, jar(["#d8c09a", "#cfb68e", "#e0caa6"], "#3f6a8a"), 0.036, 5.3, 0, 1.45); put(THREE, scene, jar(), 0.038, -4.75, 0, 1.55);
    // folded white cloths, waiting on a stone bench at the right
    const cl = fineLayer(0.04); cl.box(4.2, 0.0, -1.2, 5.3, 0.34, -0.76, (x, y) => pick(STONE, x >> 3, y >> 1)); for (let k = 0; k < 4; k++) for (const o of [0, 0.5]) cl.box(4.28 + o, 0.36 + k * 0.08, -1.16, 4.68 + o, 0.44 + k * 0.08, -0.8, k % 2 ? "#ffffff" : "#ece8dc"); scene.add(aside(cl.mesh(THREE), 1.4));
    clouds(THREE, scene, 8.6, -24);
    // the water: small blocks of light that move
    const RING = [[-2.95, 0.3], [-1.95, 0.45], [-0.5, 0.0], [0.5, 0.15], [1.95, 0.3], [2.95, 0.45]];
    const water = new THREE.Mesh(new THREE.PlaneGeometry(2 * X - 0.02, ZF - ZB - 0.02), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, who: { value: RING.map(([a, b]) => new THREE.Vector2(a, b)) } },
      vertexShader: "varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position,1.0); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform float t; uniform vec2 who[6]; varying vec2 p;
        void main(){ vec2 q = (floor(p / 0.05) + 0.5) * 0.05; float w = sin(q.x * 5.0 + t * 0.9 + sin(q.y * 4.0 - t * 0.7)) + sin(q.y * 7.0 - t * 1.1 + sin(q.x * 3.0 + t * 0.5) * 1.6);
          float r = 0.0; for (int i = 0; i < 6; i++) { float d = length((q - who[i]) * vec2(1.0, 1.15)); r += smoothstep(0.35, 0.9, sin(d * 17.0 - t * 2.6)) * smoothstep(0.85, 0.36, d) * step(0.3, d); }
          vec3 c = mix(vec3(0.16, 0.52, 0.66), vec3(0.32, 0.72, 0.80), smoothstep(-1.6, 1.6, w)); c = mix(c, vec3(0.86, 0.97, 1.0), clamp(step(1.62, w) * 0.65 + r * 0.55, 0.0, 0.85)); gl_FragColor = vec4(c, 0.74); }` }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, WATER, (ZB + ZF) / 2); water.renderOrder = 2; scene.add(water);
    scene.add(new THREE.HemisphereLight("#f0f6ff", "#b0b8a0", 0.8));
    const key = new THREE.DirectionalLight("#fff0d2", 0.54); key.position.set(3.6, 11, 6.5); key.target.position.set(0, 0, -1); scene.add(key.target); key.castShadow = true; Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 26 }); key.shadow.bias = -0.0012; scene.add(key);
    // the water that is poured: drops that fall from the hand and run over the head
    const HEAD = [1, 3, 5].map((i) => RING[i]), dropG = new THREE.BoxGeometry(0.035, 0.05, 0.035), dropM = new THREE.MeshBasicMaterial({ color: "#d8f4ff", transparent: true, opacity: 0.9 }), N = 34;
    const drops = HEAD.map(() => { const m = new THREE.InstancedMesh(dropG, dropM, N); m.userData.ignoreBounds = true; m.frustumCulled = false; scene.add(m); return m; }), M4 = new THREE.Matrix4(); let pour = 0;
    return {
      marks: {
        b1: { pos: [-2.95, -0.45, 0.3], face: 0.95 }, c1: { pos: [-1.95, -0.72, 0.45], face: -0.55 }, b2: { pos: [-0.5, -0.45, 0.0], face: 0.95 }, c2: { pos: [0.5, -0.72, 0.15], face: -0.55 }, b3: { pos: [1.95, -0.45, 0.3], face: 0.95 }, c3: { pos: [2.95, -0.72, 0.45], face: -0.55 },
        w1: { pos: [-3.2, 0.15, -2.9], face: 0.35 }, w2: { pos: [-2.1, 0.15, -2.9], face: 0.2 }, w3: { pos: [-0.75, 0.15, -2.9], face: 0.15 }, w4: { pos: [0.75, 0.15, -2.9], face: -0.1 }, w5: { pos: [2.15, 0.15, -2.9], face: -0.2 }, w6: { pos: [3.2, 0.15, -2.9], face: -0.3 },
        v1: { pos: [-2.8, 0.4, -4.3], face: 0.2 }, v2: { pos: [-1.4, 0.4, -4.3], face: 0.1 }, v3: { pos: [0, 0.4, -4.3], face: 0 }, v4: { pos: [1.45, 0.4, -4.3], face: -0.1 }, v5: { pos: [2.85, 0.4, -4.3], face: -0.2 },
        j1: { pos: [4.12, 0, -1.95], face: -0.5 }, j2: { pos: [-4.12, 0, -1.95], face: 0.5 },
      },
      shots: { wide: { pos: [0, 2.75, 6.1], look: [0, 0.72, -0.9] }, near: { pos: [0.0, 2.6, 5.75], look: [0, 0.6, -0.9] } },
      parts: { "pools.pour": { fade: 1.2, set(v) { pour = v; } } },
      tick(t, idle) {
        birds(idle); water.material.uniforms.t.value = idle;
        drops.forEach((m, n) => { m.visible = pour > 0.01; const [hx, hz] = HEAD[n]; for (let i = 0; i < N; i++) { const k = (idle * 0.9 + hash(i, n)) % 1, a = hash(i, n, 5) * 6.283, over = k > 0.3, r = over ? 0.3 + 0.04 * hash(i, 2) : 0.06 * hash(i, 2), top = 0.42; const y = over ? top - ((k - 0.3) / 0.7) ** 1.5 * (top - WATER) : 0.72 - (k / 0.3) * (0.72 - top); M4.makeScale(pour, pour, pour); M4.setPosition(hx + Math.cos(a) * r, y, hz + Math.sin(a) * r); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; });
      },
    };
  };

  // ───────── a house of the first Christians in the evening ─────────
  SETS["house-supper"] = function (THREE, scene) {
    scene.background = new THREE.Color("#2a2f5a"); scene.fog = null;
    const A = fineLayer(0.1), B = fineLayer(0.05), X = 4.6, Z = -2.6, H = 3.3;
    const floor = (x, z) => { const r = Math.floor((z + 200) / 6), s = x + 300 + (r % 2) * 5; return (z + 200) % 6 === 0 || s % 11 === 0 ? "#a08258" : pick(["#c4a474", "#bc9b6a", "#ccad7e"], Math.floor(s / 11), r); };
    for (let x = A.r(-X); x < A.r(X); x++) for (let z = A.r(Z); z < 42; z++) A.set(x, -1, z, floor(x, z));
    // plastered walls with stones showing here and there; a niche, an arched window, a doorway to the courtyard
    const wall = (u, y) => { const n = hash(u >> 3, y >> 2, 4); return n > 0.93 ? pick(["#c0a478", "#b89a6c"], u >> 3, y >> 2) : y < 8 ? pick(["#c79a68", "#c09260"], u >> 2, y >> 1) : y === 8 ? "#9a5a3a" : pick(["#e8cfa0", "#e2c896", "#ecd6aa"], u >> 2, y >> 2); };
    const WX = 1.75, win = (x, y) => { const U = (x + 0.5) * 0.1 - WX, Y = (y + 0.5) * 0.1; return Math.abs(U) < 0.45 && Y > 1.45 && (Y < 2.1 || Math.hypot(U, Y - 2.1) < 0.45); }, DX = -3.0, door = (x, y) => { const U = (x + 0.5) * 0.1 - DX, Y = (y + 0.5) * 0.1; return Math.abs(U) < 0.6 && (Y < 1.7 || Math.hypot(U, Y - 1.7) < 0.6); };
    for (let x = A.r(-X); x < A.r(X); x++) for (let y = 0; y < A.r(H); y++) for (let z = 1; z <= 3; z++) if (!win(x, y) && !door(x, y)) A.set(x, y, A.r(Z) - z, wall(x, y));
    for (const s of [-1, 1]) for (let z = A.r(Z) - 3; z < 42; z++) for (let y = 0; y < A.r(H); y++) A.set(s < 0 ? A.r(-X) - 1 : A.r(X), y, z, wall(z + 90, y));
    for (let k = 0; k < 7; k++) { const z = Z + 0.25 + k * 0.85; A.box(-X, H - 0.3, z, X, H, z + 0.2, (x, y) => pick(WOOD, x >> 3, y, k)); } for (let x = A.r(-X); x < A.r(X); x++) for (let z = A.r(Z); z < 34; z++) A.set(x, A.r(H), z, x % 3 === 0 ? "#6e4a28" : pick(["#a8824e", "#9c7644"], x, z >> 3));
    // outside: the courtyard and the evening sky with the first stars
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }", fragmentShader: "varying vec2 v; void main(){ float y = floor(v.y * 80.0) / 80.0; vec3 c = mix(vec3(0.98,0.62,0.42), vec3(0.42,0.32,0.62), smoothstep(0.22,0.5,y)); c = mix(c, vec3(0.13,0.15,0.38), smoothstep(0.45,0.8,y)); gl_FragColor = vec4(c,1.0); }" })); sky.position.set(0, 2.2, -9); sky.userData.ignoreBounds = true; scene.add(sky);
    const O = fineLayer(0.1); for (let x = -60; x < 60; x++) { const h = 8 + Math.floor(hash(Math.floor((x + 60) / 9), 2) * 9); for (let y = 0; y < h; y++) O.set(x, y, -70, ((x + 60) % 9 === 4 && y === h - 4) || ((x + 60) % 9 === 5 && y === h - 4) ? "#ffc860" : "#4a3a5c"); } for (const [x, y] of [[13, 27], [17, 24], [21, 28], [24, 22], [11, 22], [-38, 25], [-42, 22]]) O.set(x, y, -80, "#fff6d8"); O.box(-6, -0.1, -7, 6, 0, Z - 0.3, "#8a7058"); const om = O.mesh(THREE, { cast: false, recv: false }); scene.add(om);
    // wooden frame and shutters; curtain in the doorway; shelves in the wall with jars, scrolls
    for (const s of [-1, 1]) { B.box(WX + s * 0.52 - (s < 0 ? 0.35 : 0), 1.42, Z, WX + s * 0.52 + (s > 0 ? 0.35 : 0), 2.3, Z + 0.05, (x, y) => (y % 6 === 0 ? "#5e3c1e" : pick(["#4f7a8a", "#467080"], x >> 1, y))); }
    B.box(WX - 0.55, 1.35, Z, WX + 0.55, 1.45, Z + 0.2, (x) => pick(WOOD, x >> 2, 1)); B.box(DX - 0.75, 2.35, Z, DX + 0.75, 2.42, Z + 0.1, "#5e3c1e");
    for (const [a, b] of [[-0.72, -0.42], [0.45, 0.72]]) for (let x = B.r(DX + a); x < B.r(DX + b); x++) for (let y = 2; y < 47; y++) B.set(x, y, B.r(Z) + (x % 3 === 0 ? 1 : 0), y > 6 && y < 10 ? "#e8c25a" : y === 5 || y === 11 ? "#f0e6cf" : x % 3 === 0 ? "#b8443a" : "#a63a32");
    B.box(-1.6, 1.5, Z, 0.6, 1.57, Z + 0.28, (x) => pick(WOOD, x >> 3, 5)); B.box(3.0, 1.5, Z, 4.3, 1.57, Z + 0.28, (x) => pick(WOOD, x >> 3, 6));
    for (const [x, n] of [[-0.2, 3], [3.95, 2]]) for (let k = 0; k < n; k++) { B.box(x + k * 0.15, 1.57, Z + 0.05, x + k * 0.15 + 0.1, 1.67, Z + 0.25, "#f0e0b8"); B.box(x + k * 0.15, 1.57, Z + 0.25, x + k * 0.15 + 0.1, 1.67, Z + 0.3, k % 2 ? "#b8443a" : "#8a5c34"); }
    // a woven rug under the table and cushions
    for (let x = B.r(-1.8); x < B.r(3.4); x++) for (let z = B.r(-1.7); z < B.r(0.975); z++) { const e = Math.min(x - B.r(-1.8), B.r(3.4) - 1 - x, z - B.r(-1.7), B.r(0.975) - 1 - z); B.set(x, 0, z, e < 2 ? "#f0e0b8" : e < 5 ? "#8a2f2c" : e < 7 ? "#e0b050" : (Math.abs((x + 400) % 16 - 8) + Math.abs((z + 400) % 16 - 8)) < 4 ? "#e8c878" : pick(["#2f5470", "#2b4d68"], x >> 2, z >> 2)); }
    const room = A.mesh(THREE), fine = aside(B.mesh(THREE), 0.7); scene.add(room, fine);
    const table = put(THREE, scene, tableVox(), 0.05, 0.8, 0.052, -0.62); void table;
    const lamps = []; const lamp = (x, y, z, s = 0.02, ry = 0) => { put(THREE, scene, lampVox(), s, x, y, z, ry, { mat: { emissive: new THREE.Color("#2a1a08") } }); lamps.push(glowAt(THREE, scene, x + Math.cos(ry) * 8 * s, y + 6.5 * s, z - Math.sin(ry) * 8 * s, 0.75, 0.6, "#ffb050")); };
    lamp(-1.05, 1.575, Z + 0.14); lamp(3.35, 1.575, Z + 0.14); lamp(0.8, 0.405, -0.62, 0.016);
    for (const [x, y, z, s, t] of [[-1.42, 1.572, Z + 0.15, 0.02, 0], [0.35, 1.572, Z + 0.15, 0.02, 1], [4.1, 0, -2.1, 0.05, 0], [3.5, 0, -2.25, 0.04, 1], [-4.2, 0, -1.6, 0.046, 0]]) put(THREE, scene, t ? jar(["#d8c09a", "#cfb68e", "#e0caa6"], "#3f6a8a") : jar(), s, x, y, z);
    put(THREE, scene, sack(), 0.045, 4.15, 0, -1.35); put(THREE, scene, sack(["#b89a6a", "#ae9060", "#c2a676"]), 0.04, 4.1, 0, -0.75, 0.6);
    scene.add(new THREE.HemisphereLight("#ffe8c8", "#94694a", 0.9));
    const key = new THREE.DirectionalLight("#ffdca8", 0.5); key.position.set(-2.6, 7, 6); key.target.position.set(0, 0, -0.8); scene.add(key.target); key.castShadow = true; Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 }); key.shadow.bias = -0.0012; scene.add(key);
    const warm = new THREE.PointLight("#ffb060", 0.55, 6, 1.2); warm.position.set(0, 1.5, 0.3); scene.add(warm);
    const own = (vox, size, grip) => { const g = new THREE.Group(), m = vox.mesh(THREE, size); g.add(m); let y0 = 1e9, y1 = -1e9; for (const k of vox.m.keys()) { const y = +k.split(",")[1]; y0 = Math.min(y0, y); y1 = Math.max(y1, y); } m.position.y = -((y0 + y1 + 1) / 2) * size; const wide = vox.m.size && Math.max(...[...vox.m.keys()].map((k) => Math.abs(+k.split(",")[2]))) * 2 + 1; g.userData.box = new THREE.Vector3(wide * size, (y1 - y0 + 1) * size, wide * size); g.userData.grip = grip; g.position.set(0, -9, 0); scene.add(g); return g; };
    const big = new Vox(); loaf(big, 0, 0, 0, 5, 9);
    return {
      held: { loaf: own(big, 0.036, [0, 0, 0]), basket: own(basketVox(), 0.026, [0, 0.02, 0.03]) },
      marks: {
        s1: { pos: [-1.0, 0, -1.6], face: 0.2 }, s2: { pos: [0.2, 0, -1.65], face: 0.05 }, s3: { pos: [1.42, 0, -1.65], face: -0.05 }, s4: { pos: [2.65, 0, -1.6], face: -0.2 }, e1: { pos: [-1.3, 0.05, -0.2], face: 0.8 }, e2: { pos: [2.8, 0.05, -0.2], face: -0.8 },
        giver: { pos: [-2.35, 0, -1.25], face: -0.9 }, poor: { pos: [-3.65, 0, -1.6], face: 0.75 }, "poor-child": { pos: [-4.0, 0, -0.75], face: 0.7 },
      },
      solids: [[0.8, -0.62, 3.2, 0.9, 0.55]], solidNames: ["the table"],
      shots: { wide: { pos: [-0.42, 2.35, 5.95], look: [-0.42, 1.32, -0.8] } },
      tick(t, idle) { lamps.forEach((g, i) => { g.material.uniforms.amt.value = 0.55 + 0.08 * Math.sin(idle * 7 + i * 2) + 0.05 * Math.sin(idle * 12.7 + i); }); warm.intensity = 0.55 + 0.03 * Math.sin(idle * 6); },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
