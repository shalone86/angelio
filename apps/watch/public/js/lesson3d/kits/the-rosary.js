// "The Rosary" (How We Pray, lesson 8, Dec 2026). Loaded last: after how-we-live (its fine-block tools), mary, doing-good, pentecost and risen.
// Places and props only: the people are his.
//   SETS["rosary-cloth"]     a big rosary laid out on a cloth of blue velvet, with roses, seen from above. The real count: the
//                            crucifix, a big bead, three small ones, a big bead, the medal, then five decades (ten small beads each) with a big
//                            bead between them: 6 big beads and 53 small ones. Shots: all, start, decade. Parts, each lights what it names:
//                            rosary.cross, rosary.begin (the first big bead and three small ones), rosary.big (the Our Father bead of the first
//                            decade), rosary.h1…rosary.h10 (one Hail Mary each, with its number), rosary.glory (the chain after the
//                            tenth), rosary.round (all five decades in turn, numbered 1 to 5).
//   SETS["rosary-evening"]   the living room (doing-good.js) at night, with lamps, Mary's statue and a candle on a stool: a family prays the Rosary.
//                            Marks: gran, opa (on the sofa), dad, mom, teen, boy, girl. Shots: wide, close. Each holds a rosary (the option `beads`).
//   SETS["rosary-nazareth"]  the house at Nazareth (mary.js): Joseph at his bench, the boy Jesus and Mary. Marks: joseph, boy, mary. Shot: home.
//   SETS["rosary-bethlehem"] the cave (mary.js) with shepherds. Marks: mother, father, shep-1, shep-2, ox, donkey. Shots: born, near.
//   SETS["rosary-jordan"], SETS["rosary-cross"], SETS["rosary-easter"]  the shared sets (pentecost.js, mary.js, risen.js), one more shot each: mystery.
//   SETS["rosary-east"]      the Eastern shrine of mary.js by itself: people stand and sing before the icon. Marks: s-1…s-4. Shot: sing.
//   PROPS["big-rosary"]      the big rosary standing up, for a picture. PROPS["rosary-crucifix"], PROPS["red-roses"]. All three have a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, furnish } = root.LessonCore;
  const { fineLayer, aside, mix, pick, sun, asProp, hash } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const GOLD = ["#e2b444", "#d6a636", "#eec25a"], PEARL = ["#f6f0e6", "#ece4d8", "#fdf9f2", "#dcd2c6"], RUBY = ["#c22a3e", "#ae2036", "#d63c4e", "#961a2e"];

  // ───────── the pieces, facing +z, the middle at 0 ─────────
  const ball = (R, tones, shine) => { const v = new Vox(), n = Math.floor(R); for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) { const d = Math.hypot(x, y, z); if (d > R || d < R - 2.2) continue; const l = (y - x) / R; v.set(x, y, z, l > 0.75 ? tones[2] : l < -0.7 ? tones[3] : tones[(x + y + z) & 1]); } for (const [x, y] of shine) v.set(x, y, Math.floor(Math.sqrt(Math.max(0, R * R - x * x - y * y))), "#ffffff"); return v; };
  const smallVox = () => ball(3.4, PEARL, [[-1, 1], [-1, 2], [-2, 1]]);
  const bigVox = () => { const v = ball(5.6, RUBY, [[-2, 2], [-2, 3], [-3, 2], [-1, 3]]); for (const s of [-1, 1]) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const d = Math.hypot(a, b); if (d < 3.4) v.set(s * 5, a, b, GOLD[(a + b) & 1]); if (d < 2.3) v.set(s * 6, a, b, GOLD[2]); } return v; };
  // the crucifix: dark wood edged with gold, golden ends like a clover leaf, the figure of Jesus in silver, a small golden plate above him
  const crossVox = () => {
    const v = new Vox(), arm = (x, y) => (Math.abs(x) <= 3 && y >= -30 && y <= 18) || (Math.abs(y - 4) <= 3 && Math.abs(x) <= 16);
    const end = (x, y) => [[0, 20], [0, -32], [-18, 4], [18, 4]].some(([a, b]) => { const p = x - a, q = y - b; return Math.hypot(p, q) <= 3.4 || [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([c, d]) => Math.hypot(p - c, q - d) <= 1.8); });
    for (let x = -26; x <= 26; x++) for (let y = -40; y <= 28; y++) { const e = end(x, y), a = arm(x, y); if (!a && !e) continue; const rim = !e && ![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([p, q]) => arm(x + p, y + q) || end(x + p, y + q)); for (let z = -1; z <= (rim || e ? 2 : 1); z++) v.set(x, y, z, e || rim ? pick(GOLD, x, y) : pick(["#4a2a1a", "#54301e", "#432416"], x >> 1, y >> 2)); }
    const S = ["#dfe2ea", "#d2d6e0", "#eceff5"], put = (x0, y0, x1, y1, z0, z1, c = S) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) v.set(x, y, z, typeof c === "string" ? c : pick(c, x, y, z)); };
    put(-3, 13, 3, 15, 2, 2, GOLD);                                                                     // the plate above him
    for (let k = 3; k <= 14; k++) for (const s of [-1, 1]) put(s * k, 4 + Math.round((k - 3) * 0.14), s * k, 5 + Math.round((k - 3) * 0.14), 2, 3);   // arms open wide
    put(-2, -4, 2, 5, 2, 3); put(-1, -3, 1, 4, 4, 4); put(-2, 7, 2, 11, 2, 4); put(-3, 9, 3, 12, 2, 3, ["#b8bcc8", "#a8adba"]); put(-2, 11, 2, 12, 4, 4, ["#b8bcc8", "#a8adba"]); put(-1, 6, 1, 6, 2, 3);
    put(-3, -8, 3, -5, 2, 4, ["#f6f4ee", "#ebe8e0"]); put(-2, -21, -1, -9, 2, 3); put(1, -21, 2, -9, 2, 3); put(-2, -23, 2, -22, 2, 4); put(0, -20, 0, -9, 2, 2, "#aab0bc");
    return v;
  };
  // the medal where the loop and the tail meet: a golden oval, blue inside, an M with a cross on it and six stars
  const medalVox = () => {
    const v = new Vox(); for (let x = -10; x <= 10; x++) for (let y = -12; y <= 12; y++) { const d = Math.hypot(x / 9.6, y / 11.8); if (d > 1) continue; for (let z = -1; z <= (d > 0.78 ? 2 : 1); z++) v.set(x, y, z, d > 0.78 ? pick(GOLD, x, y) : pick(["#2f5fae", "#2a56a2", "#3568b8"], x, y)); }
    const g = (x, y) => v.set(x, y, 2, "#fbf3dc"); for (let y = -5; y <= 1; y++) { g(-4, y); g(4, y); g(-3, y); g(3, y); } for (const [x, y] of [[-2, 0], [-1, -1], [0, -2], [1, -1], [2, 0], [-2, -1], [-1, -2], [0, -3], [1, -2], [2, -1]]) g(x, y); for (let y = 2; y <= 7; y++) g(0, y); for (let x = -2; x <= 2; x++) g(x, 5);
    return v;
  };
  // a red rose seen from the front, its petals wound round each other, with leaves
  const roseVox = (R = 11, tones = ["#d8324a", "#c0263e", "#e8566a", "#a01c32"]) => {
    const v = new Vox(); for (const a of [0.5, 2.5, 4.4]) for (let k = 0; k < 11; k++) for (let w = -3; w <= 3; w++) { const q = 3.6 * Math.sin(Math.PI * Math.min(1, (k + 1) / 11)); if (Math.abs(w) > q) continue; v.set(Math.round(Math.cos(a) * (R - 2 + k) - Math.sin(a) * w), Math.round(Math.sin(a) * (R - 2 + k) + Math.cos(a) * w), k < 7 ? 1 : 0, w === 0 ? "#8cb868" : pick(["#4f8a44", "#437a3c", "#5f9a50"], k, w)); }
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y), a = Math.atan2(y, x); if (d > R - 0.6 + Math.sin(a * 5) * 0.8) continue; const turn = mod(d - (a / Math.PI) * 2 + 40, 4), h = Math.round(7 * Math.sqrt(1 - (d / (R + 1)) ** 2)); for (let z = Math.max(0, h - 3); z <= h - (turn < 1 ? 1 : 0); z++) v.set(x, y, z, turn < 1 ? tones[3] : turn > 3 ? tones[2] : tones[(x * 3 + y) & 1]); }
    return v;
  };
  // his Drawings checklist: the whole rosary small enough for 64 blocks, every bead in its place (6 big, 53 small)
  const plan = (P) => {                                                                                      // where every bead lies, in blocks: P = { rx, ry, small, big, gap }
    const N = 4000, pts = [], len = [0]; for (let i = 0; i <= N; i++) { const a = (P.from ?? -Math.PI / 2) + (P.way ?? 1) * (i / N) * Math.PI * 2; pts.push([(P.cx ?? 0) + Math.cos(a) * P.rx, Math.sin(a) * P.ry]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
    const L = len[N], need = 50 * P.small + 4 * P.big + 2 * P.gap, k = L / need, on = (s) => { let i = 0; while (i < N && len[i] < s) i++; const j = Math.min(N, i + 1), h = Math.max(0, i - 1); return { x: pts[i][0], y: pts[i][1], a: Math.atan2(pts[j][1] - pts[h][1], pts[j][0] - pts[h][0]) }; };
    const small = [], big = [], links = []; let s = P.gap * k; for (let d = 0; d < 5; d++) { for (let i = 0; i < 10; i++) { small.push({ ...on(s + P.small * k / 2), d, i }); s += P.small * k; } if (d < 4) { big.push({ ...on(s + P.big * k / 2), d: d + 1 }); links.push([s, s + P.big * k, d]); s += P.big * k; } }
    return { small, big, on, L, links };
  };
  const littleVox = () => {
    const v = new Vox(), p = plan({ rx: 24, ry: 18, small: 2.55, big: 4, gap: 3.4 }), Y = 44; for (let i = 0; i < 400; i++) { const q = p.on(p.L * i / 400); v.set(Math.round(q.x), Math.round(q.y) + Y, 0, "#c99a34"); }
    for (const b of p.small) v.set(Math.round(b.x), Math.round(b.y) + Y, 1, "#f6f0e6"); for (const b of p.big) { const x = Math.round(b.x), y = Math.round(b.y) + Y; v.box(x - 1, y - 1, 0, x + 1, y + 1, 1, "#c22a3e"); }
    v.box(-1, 25, 0, 1, 27, 1, "#e2b444"); v.set(0, 26, 2, "#2f5fae"); for (let y = 10; y < 25; y++) v.set(0, y, 0, "#c99a34"); v.box(-1, 21, 0, 1, 23, 1, "#c22a3e"); for (const y of [19, 17, 15]) v.set(0, y, 1, "#f6f0e6"); v.box(-1, 11, 0, 1, 13, 1, "#c22a3e");
    v.box(-1, 0, 0, 0, 9, 1, "#4a2a1a"); v.box(-3, 5, 0, 2, 6, 1, "#4a2a1a"); v.box(-1, 5, 2, 0, 6, 2, "#dfe2ea");
    return v;
  };
  if (asProp) { PROPS["rosary-crucifix"] = asProp(() => { const v = new Vox(); for (const [x, y, z, c] of crossVox().m.values()) if (y > -40) v.set(x, y + 37, z, c); return v; }, 0.02); PROPS["red-roses"] = asProp(() => { const v = new Vox(); for (const [x, y, z, c] of roseVox().m.values()) v.set(x, y + 19, z, c); return v; }, 0.02); }

  // ───────── the big rosary, in blocks of V: every bead can light up by itself ─────────
  const layered = (THREE, vox, V, o) => { const L = fineLayer(V); for (const [x, y, z, c] of vox.m.values()) L.set(x, y + 200, z, c); const g = L.mesh(THREE, o).geometry; g.translate(-V / 2, -200.5 * V, -V / 2); return g; };   // (a layer leaves out undersides below 0, so it is made high up and brought down)
  const shineOf = (THREE, size) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 q; void main(){ q = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float amt; varying vec2 q; void main(){ float d = max(0.0, 1.0 - length(q) * 2.0); float a = amt * d * d; gl_FragColor = vec4(vec3(1.0, 0.74, 0.26) * a, a); }" })); m.renderOrder = 3; m.userData.ignoreBounds = true; return m; };
  // ways to lay it out: `tall`, the tail straight down (a picture), `ring`, a round loop as a frame (a picture), and `wide`, the loop to the right and the tail curving to the left (a screen).
  // Each: the loop, where the medal lies, the tail's beads from the medal to the cross, the way of its chain, and the middle of the crucifix
  const LAY = {
    tall: { loop: { rx: 106, ry: 70 }, medal: [0, -71], tail: [["big", 0, -98], ["small", 0, -112], ["small", 0, -122], ["small", 0, -132], ["big", 0, -146]], chain: [[0, -82], [0, -170]], cross: [0, -196] },
    ring: { loop: { rx: 90, ry: 90, cx: 33, from: Math.PI, way: -1 }, medal: [-58, 0], tail: [["big", -80, 4], ["small", -93.5, 8], ["small", -103, 9.6], ["small", -112.5, 9.8], ["big", -125.5, 6.5]], chain: [[-67, 1], [-80, 4], [-93, 8], [-103, 9.6], [-113, 9.8], [-125, 6.5], [-132, 0], [-133, -8]], cross: [-133, -34] },
    wide: { loop: { rx: 106, ry: 64, cx: 50, from: Math.PI, way: -1 }, medal: [-57, 0], tail: [["big", -79, 4], ["small", -92.5, 8], ["small", -102, 9.6], ["small", -111.5, 9.8], ["big", -124.5, 6.5]], chain: [[-66, 1], [-79, 4], [-92, 8], [-102, 9.6], [-112, 9.8], [-124, 6.5], [-131, 0], [-132, -8]], cross: [-132, -34] },
  };
  function rosary(THREE, V, lay) {
    const group = new THREE.Group(), Y = LAY[lay], p = plan({ ...Y.loop, small: 9.2, big: 26, gap: 13 }), geo = { small: layered(THREE, smallVox(), V), big: layered(THREE, bigVox(), V) }, bits = [], Z = 3.4 * V;
    const add = (kind, x, y, a, key) => { const m = new THREE.Mesh(geo[kind], new THREE.MeshPhongMaterial({ color: 0xffffff, vertexColors: true, shininess: 60, specular: new THREE.Color("#4a4640") })), z = kind === "small" ? Z : 5.6 * V; m.position.set(x * V, y * V, z); m.rotation.z = a; m.castShadow = m.receiveShadow = true; const s = shineOf(THREE, V * (kind === "small" ? 24 : 36)); s.position.set(x * V, y * V, 9 * V); group.add(m, s); const b = { m, s, key, kind, lit: 0 }; bits.push(b); return b; };
    const decades = [[], [], [], [], []]; p.small.forEach((b) => decades[b.d].push(add("small", b.x, b.y, 0))); const mid = p.big.map((b) => add("big", b.x, b.y, b.a));
    const tail = Y.tail.map(([k, x, y]) => add(k, x, y, k === "big" ? (lay === "tall" ? Math.PI / 2 : x < -100 ? 0.7 : -0.25) : 0));
    // the chain: a little gold link in every space
    const links = [], link = new THREE.BoxGeometry(3.2 * V, 1.3 * V, 1.3 * V), chain = (x, y, a, own) => { const m = new THREE.Mesh(link, own || gold); m.position.set(x * V, y * V, 2.2 * V); m.rotation.z = a; m.castShadow = true; group.add(m); return m; }, gold = new THREE.MeshPhongMaterial({ color: "#e2b444", shininess: 70, specular: new THREE.Color("#6a5a30") }), glory = gold.clone();
    const gA = p.links[0][0], gB = p.links[0][1]; for (let s = 9; s < p.L - 7; s += 4.6) { const q = p.on(s), first = s > gA - 1.5 && s < gB - 15; links.push([chain(q.x, q.y, q.a, first ? glory : null), first]); } for (let i = 1; i < Y.chain.length; i++) { const [x0, y0] = Y.chain[i - 1], [x1, y1] = Y.chain[i], D = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(D / 4.6)); for (let j = 0; j < n; j++) chain(x0 + (x1 - x0) * (j + 0.5) / n, y0 + (y1 - y0) * (j + 0.5) / n, Math.atan2(y1 - y0, x1 - x0)); }
    const gq = p.on(gA + 2.5), gs = shineOf(THREE, V * 58); gs.position.set(gq.x * V, gq.y * V, 8 * V); group.add(gs);
    const solid = (vox, [x, y], size) => { const m = new THREE.Mesh(layered(THREE, vox, V), new THREE.MeshPhongMaterial({ color: 0xffffff, vertexColors: true, shininess: 50, specular: new THREE.Color("#4a4030") })); m.position.set(x * V, y * V, 2 * V); m.castShadow = m.receiveShadow = true; const s = shineOf(THREE, V * size); s.position.set(x * V, y * V, 0.6 * V); group.add(m, s); return { m, s, kind: "piece" }; };
    const medal = solid(medalVox(), Y.medal, 60), cross = solid(crossVox(), Y.cross, 120);
    const light = (b, k) => { b.s.material.uniforms.amt.value = k * (b.kind === "piece" ? 0.8 : 0.95); b.m.material.emissive.setRGB(k * 0.5, k * 0.26, 0); if (b.kind === 'small') b.m.material.color.setRGB(1, 1 - 0.16 * k, 1 - 0.62 * k); if (b.kind === "piece") b.m.material.emissive.multiplyScalar(0.3); else b.m.scale.setScalar(1 + 0.22 * k); };
    return { group, decades, mid, tail, medal, cross, light, glory(k) { glory.emissive.setRGB(k, k * 0.75, k * 0.3); gs.material.uniforms.amt.value = k * 1.5; }, on: p.on };
  }
  PROPS["big-rosary"] = function (THREE, { spec } = {}) { const V = spec?.size ?? 0.012, r = rosary(THREE, V, spec?.lay || "tall"), group = new THREE.Group(); r.group.position.y = (spec?.lay === "ring" ? 95 : 240) * V; group.add(r.group); if (spec?.lit) { r.tail.concat(r.mid, r.decades.flat()).forEach((b) => r.light(b, spec.lit)); } r.light(r.cross, 0); return { group }; };
  PROPS["big-rosary"].vox = littleVox;

  // numbers sewn in gold, 5 x 7 stitches
  const DIGIT = { 0: "01110 10001 10011 10101 11001 10001 01110", 1: "00100 01100 00100 00100 00100 00100 01110", 2: "01110 10001 00001 00110 01000 10000 11111", 3: "11110 00001 00001 01110 00001 00001 11110", 4: "00010 00110 01010 10010 11111 00010 00010", 5: "11111 10000 11110 00001 00001 10001 01110", 6: "00110 01000 10000 11110 10001 10001 01110", 7: "11111 00001 00010 00100 01000 01000 01000", 8: "01110 10001 10001 01110 10001 10001 01110", 9: "01110 10001 10001 01111 00001 00010 01100" };
  const number = (THREE, n, V) => { const v = fineLayer(V), s = String(n); [...s].forEach((d, i) => DIGIT[d].split(" ").forEach((row, y) => [...row].forEach((c, x) => { if (c === "1") for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let z = 0; z < 2; z++) v.set((x + i * 6 - (s.length * 6 - 1) / 2) * 3 + a | 0, (6 - y) * 3 + b + 4, z, (a + b) & 1 ? "#ffe08a" : "#ffd25e"); }))); return v.mesh(THREE, { mat: { emissive: new THREE.Color("#8a5a10") } }); };

  SETS["rosary-cloth"] = function (THREE, scene) {
    scene.background = new THREE.Color("#3a2416");
    const V = 0.02, r = rosary(THREE, V, "wide"); scene.add(r.group);
    // the table, the white linen with its lace edge, the blue velvet with a woven pattern and a golden braid
    const wood = fineLayer(0.05); for (let x = -130; x < 130; x++) for (let y = -130; y < 90; y++) { const b = Math.floor(y / 9), e = mod(y, 9) === 0 || mod(x + b * 37, 84) === 0; wood.set(x, y + 300, 0, e ? "#5a3820" : pick(["#8a5a34", "#80522e", "#94633a", "#86562f"], Math.floor((x + b * 37) / 84), b, mod(y, 9) >> 2)); } const wm = wood.mesh(THREE, { cast: false }); wm.position.set(0, -15, -0.17); scene.add(wm);
    const X = 88, Y0 = -56, Y1 = 48, lin = fineLayer(0.04); for (let x = -X - 6; x < X + 6; x++) for (let y = Y0 - 6; y < Y1 + 6; y++) { const o = Math.max(-X - x, x - X + 1, Y0 - y, y - Y1 + 1); if (o < -3) continue; if (o >= 4 && mod(x + y, 6) > 2 + (o - 4)) continue; if (o === 2 && mod(x - y, 4) === 1) continue; lin.set(x, y + 300, 0, pick(["#fbf6ea", "#f4eddc"], x >> 1, y >> 1)); } const lm = lin.mesh(THREE); lm.position.set(0.004, -12.004, -0.09); scene.add(lm);
    const vel = fineLayer(0.04), motif = (x, y) => { const p = mod(x, 26) - 13, q = mod(y + (Math.floor(x / 26) & 1) * 13, 26) - 13, a = Math.abs(p), b = Math.abs(q); return (a + b <= 1) || (a + b >= 5 && a + b <= 6 && (a < 2 || b < 2)) || (a === b && a > 1 && a < 5) || (a === 0 && b < 9) || (b === 0 && a < 9); };
    for (let x = -X; x < X; x++) for (let y = Y0; y < Y1; y++) { const e = Math.min(x + X, X - 1 - x, y - Y0, Y1 - 1 - y); vel.set(x, y + 300, 0, e === 2 || e === 5 ? (mod(x + y, 3) ? "#e2b444" : "#c89630") : e < 5 && e > 2 ? (mod(x + y, 4) < 2 ? "#d6a636" : "#26407e") : e < 2 ? "#1c3068" : motif(x, y) ? "#355696" : pick(["#24407c", "#223c76", "#274482"], x >> 2, y >> 2)); } const vm = vel.mesh(THREE, { cast: false }); vm.position.set(0, -12, -0.04); scene.add(vm);
    // roses at the corners, and petals
    const put = (g, x, y, s, a) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true })); m.position.set(x * V, y * V, 0.003); m.rotation.z = a; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; scene.add(m); };
    const R = [layered(THREE, roseVox(11), V), layered(THREE, roseVox(10, ["#f0a8b8", "#e890a4", "#fbc8d2", "#d06a84"]), V), layered(THREE, roseVox(11, ["#fbf6ea", "#f2e8d4", "#ffffff", "#dccbaa"]), V)];
    for (const [i, x, y, s, a] of [[0, -146, 58, 1.2, 0.4], [2, -118, 62, 1.0, 1.9], [1, -150, 30, 0.95, 3.2], [2, -84, -52, 1.05, 5.0], [0, -58, -68, 1.15, 0.9], [1, 164, 64, 1.15, 2.6], [0, 168, 38, 0.95, 1.4], [0, 160, -62, 1.2, 4.0], [2, 134, -78, 1.0, 2.2]]) put(R[i], x, y, s, a);
    const petal = fineLayer(V); for (const [i, [x, y]] of [[-96, 40], [-72, 52], [-104, -58], [-30, -66], [-88, -24], [120, -70], [148, -40], [-14, -4], [116, 6], [96, 30], [-168, 2], [30, -86], [-156, -78]].entries()) { const c = ["#d8324a", "#f0a8b8", "#fbf6ea"][i % 3]; for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a / 3.4, b / 2.3) < 1) petal.set(x + (i & 1 ? b : a), y + (i & 1 ? a : b) + 400, Math.abs(a) > 2 ? 1 : 0, a < 0 && b === 0 ? ["#e8566a", "#fbc8d2", "#ffffff"][i % 3] : c); } const pm = petal.mesh(THREE); pm.position.set(0, -8, 0.012); scene.add(pm);
    // the numbers in the middle of the loop
    const nums = Array.from({ length: 10 }, (_, i) => { const m = number(THREE, i + 1, V); m.position.set(22 * V, 4 * V, 0.02); m.visible = false; scene.add(m); return m; }), fives = Array.from({ length: 5 }, (_, i) => { const m = number(THREE, i + 1, V * 1.7); m.position.set(50 * V, -24 * V, 0.02); m.visible = false; scene.add(m); return m; });
    scene.add(new THREE.HemisphereLight("#fff6e8", "#a89078", 0.72)); sun(THREE, scene, "#fff0d2", 0.55, [-4.5, 5, 8], [0, 0, 0], 4.5); const warm = new THREE.PointLight("#ffd9a0", 0.35, 9, 1.2); warm.position.set(-2.4, 1.6, 3); scene.add(warm);
    const h = Array(10).fill(0); let kc = 0, kb = 0, ko = 0, kg = 0, kr = 0; const parts = {
      "rosary.cross": { fade: 0.6, set(k) { kc = k; } }, "rosary.begin": { fade: 2.2, set(k) { kb = k; } }, "rosary.big": { fade: 0.5, set(k) { ko = k; } }, "rosary.glory": { fade: 0.6, set(k) { kg = k; } }, "rosary.round": { fade: 2.6, set(k) { kr = k; } } };
    for (let i = 0; i < 10; i++) parts[`rosary.h${i + 1}`] = { fade: 0.3, set(k) { h[i] = k; } };
    return { marks: {}, shots: { all: { pos: [0.1, -0.55, 5.7], look: [0.04, -0.42, 0] }, start: { pos: [-1.95, -0.7, 3.7], look: [-2.05, -0.58, 0] }, decade: { pos: [-0.35, 0.3, 3.05], look: [-0.45, 0.44, 0] } }, parts,
      tick(t, idle) {
        const pulse = 0.9 + Math.sin(idle * 3) * 0.1, turn = kr * 5.2; r.light(r.cross, smooth(kc) * pulse); r.light(r.medal, 0);
        r.tail.forEach((b, i) => r.light(b, (i === 0 ? smooth(ko) : smooth(kb * 4.4 - (4 - i))) * pulse));                  // from the cross up; the bead by the medal is the first decade's Our Father
        r.decades.forEach((d, j) => d.forEach((b, i) => r.light(b, Math.max(j ? 0 : smooth(h[i]), smooth((turn - j) * 11 - i)) * pulse))); r.mid.forEach((b, j) => r.light(b, smooth((turn - j - 1) * 11 + 1) * pulse));
        r.glory(smooth(kg) * pulse); let last = -1; h.forEach((k, i) => { if (k > 0.2) last = i; }); nums.forEach((m, i) => { m.visible = i === last && kr === 0; const k = smooth(h[i]); m.scale.setScalar(0.8 + 0.2 * k); }); const f = Math.min(4, Math.floor(turn)); fives.forEach((m, i) => { m.visible = kr > 0 && i === f; });
      } };
  };

  // ───────── a rosary in praying hands: two strings of beads that hang from them, a medal and a cross ─────────
  const handVox = (bead, n) => { const v = new Vox(); for (let i = 0; i < n; i++) { const w = [2, 3, 3, 2][Math.min(3, i + (n < 4 ? 4 - n : 0))], y = -i * 3; for (const s of [-1, 1]) { const x = s > 0 ? w : -w - 1; v.box(x, y - 1, 0, x + 1, y, 1, i === 1 && s > 0 ? "#e2b444" : bead); v.set(s > 0 ? w : -w, y - 2, 0, "#c99a34"); } } const b = -n * 3; v.box(-1, b - 2, 0, 1, b, 1, "#e2b444"); v.set(0, b - 3, 0, "#c99a34"); v.box(0, b - 11, 0, 1, b - 4, 1, "#e2b444"); v.box(-2, b - 7, 0, 3, b - 6, 1, "#e2b444"); return v; };
  /** Hangs a rosary from each pair of hands in `list`: { mark, hand: [x, y, z] in the person's own space, drop: the bob, bead, n, v }. */
  const inHands = (THREE, scene, marks, list) => { const all = list.map((q) => { const g = new THREE.Group(), m = new THREE.Mesh(layered(THREE, handVox(q.bead, q.n ?? 6), q.v ?? 0.0125), new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, emissive: new THREE.Color("#1c1812") })); m.position.set(...q.hand); m.castShadow = true; g.add(m); const k = marks[q.mark]; g.position.set(...k.pos); g.rotation.y = k.face; scene.add(g); return { g, m, q, y: k.pos[1] }; }); return (idle) => all.forEach(({ g, m, q, y }) => { g.position.y = y - q.drop * (Math.floor(idle / 0.6) % 2); m.rotation.z = Math.sin(idle * 1.1 + y * 9 + q.hand[1] * 20) * 0.05; }); };

  SETS["rosary-evening"] = function (THREE, scene, opts = {}) {
    const base = SETS["living-room"](THREE, scene, { vase: "broken" }), WZ = -2.6, wx = -0.95; base.parts["vase.clean"].set(1);
    scene.children.forEach((o) => { if (o.isHemisphereLight) { o.intensity = 0.5; o.color.set("#ffe6c4"); o.groundColor.set("#8a6a58"); } else if (o.isDirectionalLight) { o.intensity = 0.3; o.color.set("#ffdcae"); } else if (o.isPointLight) { o.intensity = 0.42; o.color.set("#ffd9a4"); } });
    // night at the window: a deep blue evening with stars and a moon
    scene.background = new THREE.Color("#1a2450"); const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.4), new THREE.MeshBasicMaterial({ color: "#1b2756", transparent: true, opacity: 0.8 })); sky.position.set(wx, 1.65, WZ - 0.13); scene.add(sky);
    const st = new THREE.MeshBasicMaterial({ color: "#fff2c4" }), dot = (x, y, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), st); m.position.set(wx + x, y, WZ - 0.125); scene.add(m); return m; }; for (const [x, y, s] of [[-0.6, 2.18, 0.025], [-0.42, 1.92, 0.02], [-0.2, 2.22, 0.03], [0.62, 1.9, 0.025], [0.16, 2.08, 0.02], [-0.62, 1.62, 0.02], [0.6, 2.24, 0.02], [0.14, 1.84, 0.02]]) dot(x, y, s); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.hypot(a, b) < 4.4 && Math.hypot(a - 2, b - 1.4) > 3.4) { const m = dot(0.4 + a * 0.025, 2.08 + b * 0.025, 0.026); }
    // Mary's statue and a lamp on the round table; a sconce; a stool with a candle, an open book and roses before the family
    const statue = PROPS["mary-statue"](THREE, { spec: { v: 0.0135 } }).group; statue.position.set(0.9, 0.626, -1.8); statue.rotation.y = -0.1; scene.add(statue);
    furnish.tableLamp(THREE, scene, 1.2, 0.626, -1.86); furnish.sconce(THREE, scene, -2.35, 1.95, WZ + 0.01);
    const F = fineLayer(0.02), SX = 0.22, SZ = 0.75, H = 0.3; F.ball(SX, H - 0.02, SZ, 0.36, 0.022, 0.26, (x, y, z) => pick(["#8a5a34", "#94633a", "#80522e"], x >> 2, 0, z)); for (const [a, b] of [[-0.22, -0.12], [0.22, -0.12], [-0.22, 0.12], [0.22, 0.12]]) F.box(SX + a - 0.025, 0, SZ + b - 0.025, SX + a + 0.025, H - 0.04, SZ + b + 0.025, "#6e4526");
    F.ball(SX, H + 0.005, SZ, 0.24, 0.012, 0.18, (x, y, z) => ((x + z) & 1 ? "#fbf6ea" : "#efe6d2")); F.box(SX - 0.04, H + 0.02, SZ - 0.04, SX + 0.04, H + 0.04, SZ + 0.04, "#d8a838"); F.box(SX - 0.024, H + 0.04, SZ - 0.024, SX + 0.024, H + 0.2, SZ + 0.024, "#fbf2d8");
    for (let i = 0; i < 9; i++) { const a = i * 2.4, x = SX - 0.17 + Math.cos(a) * 0.045, z = SZ - 0.02 + Math.sin(a) * 0.045; F.ball(x, H + 0.05 + (i % 3) * 0.018, z, 0.03, 0.026, 0.03, ["#d8324a", "#f0a8b8", "#fbf6ea"][i % 3]); F.box(x + 0.02, H + 0.025, z, x + 0.04, H + 0.04, z + 0.02, "#4f8a44"); }
    scene.add(aside(F.mesh(THREE), 0.8)); const flame = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.06, 0.026), new THREE.MeshBasicMaterial({ color: "#ffd27a" })); flame.position.set(SX, H + 0.235, SZ); scene.add(flame); const fs = shineOf(THREE, 0.75); fs.position.set(SX, H + 0.25, SZ + 0.05); fs.userData.billboard = true; fs.material.uniforms.amt.value = 0.7; scene.add(fs);
    const glow = new THREE.PointLight("#ffc070", 0.55, 4.5, 1.3); glow.position.set(SX, 1.0, SZ - 0.1); scene.add(glow); const lamp = new THREE.PointLight("#ffd08a", 0.5, 4, 1.3); lamp.position.set(1.3, 1.5, -1.3); scene.add(lamp);
    const S = base.marks, marks = { gran: at(-1.42, -1.63, 0.15, 0.35), opa: at(-0.47, -1.63, 0.05, 0.35), teen: at(-2.75, -1.0, 0.45), boy: at(-1.55, 0.2, 0.45), girl: at(-0.5, 0.2, 0.2), mom: at(1.2, -0.3, -0.4), dad: at(2.55, -0.85, -0.5) };
    const swing = opts.beads === false ? null : inHands(THREE, scene, marks, [
      { mark: "mom", hand: [-0.075, 0.44, 0.462], drop: 0.15, bead: "#f6f0e6", n: 3, v: 0.0105 }, { mark: "dad", hand: [-0.075, 0.44, 0.462], drop: 0.15, bead: "#7a3a22", n: 3, v: 0.0105 },
      { mark: "teen", hand: [-0.069, 0.54, 0.425], drop: 0.138, bead: "#3f78c2", n: 4 }, { mark: "boy", hand: [-0.06, 0.4, 0.375], drop: 0.12, bead: "#3a9a5a", n: 3, v: 0.0105 } ]);
    return { marks, shots: { wide: { pos: [0.15, 1.95, 5.3], look: [0.0, 0.72, -0.9] }, close: { pos: [-1.88, 1.55, 3.1], look: [-1.84, 0.46, -0.8] } }, solids: base.solids, solidNames: base.solidNames, parts: {},
      tick(t, idle) { base.tick(t, idle); swing?.(idle); flame.scale.y = 1 + Math.sin(idle * 9) * 0.15; glow.intensity = 0.55 + Math.sin(idle * 6.3) * 0.04; } };
  };

  // ───────── the shared places, seen for the mysteries ─────────
  const wrap = (from, extra) => function (THREE, scene, opts) { const base = SETS[from](THREE, scene, opts), e = extra(base, THREE, scene); return { ...base, marks: { ...base.marks, ...e.marks }, shots: { ...base.shots, ...e.shots } }; };
  SETS["rosary-nazareth"] = wrap("mary-home", (b, THREE, scene) => { const l = new THREE.PointLight("#fff0d4", 0.35, 6, 1.2); l.position.set(0, 1.8, 2.2); scene.add(l); return { marks: { boy: at(-0.12, -0.3, 0.3), mary: at(0.95, -0.55, -0.4) }, shots: { home: { pos: [0.0, 1.35, 3.5], look: [-0.1, 0.72, -0.7] } } }; });
  SETS["rosary-bethlehem"] = wrap("mary-bethlehem", () => ({ marks: { "shep-1": at(-1.72, 1.5, 0.75), "shep-2": at(1.66, 1.5, -0.7), ox: at(-1.55, -1.25, 0.75), donkey: at(1.45, -1.3, -0.75) }, shots: { born: { pos: [0.0, 1.75, 5.7], look: [0.0, 0.95, -0.3] }, near: { pos: [-0.35, 1.2, 3.1], look: [-0.25, 0.62, -0.2] } } }));
  SETS["rosary-jordan"] = wrap("jordan-white-dove", (b, THREE, scene) => { scene.traverse((o) => { const g = o.geometry?.parameters; if (o.isMesh && g?.width === 0.05 && g.depth === 0.05 && o.position.z > 0 && o.position.x > 0.6 && o.position.x < 2.4) o.visible = false; }); return { marks: { john: { pos: [1.05, -0.26, -0.7], face: -0.95 } }, shots: { mystery: { pos: [0.3, 1.45, 4.3], look: [0.4, 0.62, -0.6] } } }; });
  SETS["rosary-cross"] = wrap("mary-cross", () => ({ shots: { mystery: { pos: [-1.6, 1.9, 7.4], look: [-2.1, 1.75, -2.8] } } }));
  SETS["rosary-easter"] = wrap("easter-garden", (b, THREE, scene) => { scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.material?.color && ["9a8e7a", "8e826e"].includes(o.material.color.getHexString())) o.material.color.set("#6e6256"); }); return { marks: { risen: at(1.75, 0.35, 0.05), "near-l": at(0.45, 0.75, 0.75), "far-l": at(-0.45, 0.35, 0.8) }, shots: { mystery: { pos: [1.9, 1.5, 5.0], look: [1.95, 0.95, -0.6] } } }; });
  SETS["rosary-east"] = wrap("mary-east-west", (b, THREE, scene) => { const l = new THREE.PointLight("#ffe6c0", 0.45, 7, 1.2); l.position.set(-2.3, 2.4, 2.6); scene.add(l); return { marks: { "s-1": at(-4.2, -0.9, 0.6), "s-2": at(-3.4, -0.05, 0.4), "s-3": at(-1.45, -0.05, -0.4), "s-4": at(-0.5, -0.95, -0.55) }, shots: { sing: { pos: [-2.3, 1.75, 5.1], look: [-2.35, 1.12, -1.6] } } }; });
})(typeof window !== "undefined" ? window : globalThis);
