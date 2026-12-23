// "The Sign of the Cross" (How We Pray, lesson 3, Dec 2026). Loaded last: after places-bible, places-world, latin, east, town, risen,
// the-church (the green with the two churches) and how-we-live (its fine-block tools).
//   SETS["cross-green"]   the green before the Eastern and the Roman Catholic church (the-church.js), with room for four who make the
//                         sign: marks sister, girl (before the Eastern church), dad, boy (before the Latin one). Parts east.1 … east.4 and
//                         roman.1 … roman.4: a little gold number by each place they touch, in the order they touch it (1 forehead,
//                         2 chest, then their own right or left shoulder). Shots: wide, both, east, roman.
//   SETS["cross-hands"]   the two hands seen close: East (left) the first three fingers joined and two bent, West (right) the open hand,
//                         each before its own church's wall. Shots: open, three, pair. Parts hands.three, hands.two: soft lights at those fingers.
//   SETS["cross-easter"]  the hill and the garden tomb at dawn (risen.js). Marks: risen, near-l, near-r. Shots: cross, risen.
//   SETS["cross-church-faces"]  the Byzantine church (the-cross.js) from the front. Extra shot: faces.
//   SETS["holy-water-door"]  the Latin church (latin.js) just inside its doors, a stone font of holy water on each side.
//                         Marks: in-l, in-r, in-kid. Shot: water.
//   PROPS["holy-water-font"], ["hand-three-fingers"], ["hand-open"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore, tools = root.LessonCore.fineTools;
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const pick = (list, x, y, z = 0) => list[Math.floor(hash(x, y, z) * list.length)];
  const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const shade = (hex, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
  const softGlow = (THREE, size, color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, amt: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a*0.5); }",
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData.billboard = true; m.userData.ignoreBounds = true; return m; };

  // ───────── the hands ─────────
  // A right hand held up, the palm toward us, so the thumb is on our right. Each finger is a chain of rounded pieces; where two
  // meet, a darker line. Blocks: the hand is about 60 high.
  const FINGERS = {
    open: {
      pinky: [[-10.5, 26, 0, 3.7], [-12.5, 36, 0.6, 3.4], [-13, 44, 1.2, 3.0]], ring: [[-3.8, 28, 0, 4.0], [-4.8, 41, 0.8, 3.7], [-5, 52, 1.6, 3.2]],
      middle: [[3.4, 28.5, 0, 4.1], [3.4, 43, 0.9, 3.8], [3.4, 56, 1.8, 3.3]], index: [[10.4, 27, 0, 4.0], [11.6, 40, 0.8, 3.7], [12, 51, 1.6, 3.2]],
      thumb: [[9, 9, 2, 5.2], [18, 18, 4, 4.4], [22.5, 28, 5, 3.9], [23.5, 33, 5.4, 3.4]],
    },
    three: {
      pinky: [[-10.5, 25, 0, 3.8], [-11.5, 31, 6, 3.6], [-10.5, 24, 11, 3.4], [-9.5, 17, 8, 3.1]], ring: [[-3.6, 27, 0, 4.1], [-4.2, 34, 6.5, 3.9], [-3.2, 26, 12, 3.6], [-2.6, 18, 9, 3.3]],
// the first two fingers curl forward and down to a short thumb (his note, Dec 22: never a long thumb reaching up)
      middle: [[3.4, 28, 0, 4.4], [2.8, 42, 3, 4.2], [4.6, 49, 10.5, 3.9], [8.4, 42.5, 19.5, 3.5]], index: [[10.4, 26, 0, 4.3], [13.4, 39.5, 2.5, 4.1], [15.4, 46, 10, 3.8], [14.6, 40.5, 19, 3.4]],
      thumb: [[9, 9, 2, 5.6], [18, 16, 7, 5.0], [17.8, 25.5, 14, 4.5], [12.2, 35, 20.5, 3.9]],
    },
  };
  const cap = (px, py, pz, a, b) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], x = px - a[0], y = py - a[1], z = pz - a[2], t = Math.max(0, Math.min(1, (x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(x - bx * t, y - by * t, z - bz * t) - (a[3] + (b[3] - a[3]) * t); };
  function handVox(kind, skin, sleeve, trim) {
    const v = new Vox(), chains = ["pinky", "ring", "middle", "index", "thumb"].map((k) => FINGERS[kind][k]);
    const at = (x, y, z) => {
      // the palm: a rounded slab, fuller at the root of the thumb and along the outer edge, going down into the wrist
      const w = y < 8 ? 9.2 + Math.max(0, y) * 0.55 : 13.6 + Math.min(1, (y - 8) / 16) * 0.6, dy = Math.max(0, y - 25, -30 - y), q = Math.hypot(Math.max(0, Math.abs(x) - w + 5), Math.max(0, Math.abs(z) - 1.2), dy) - 5;
      const mound = Math.hypot((x - 7) / 1.1, (y - 11) / 1.5, z - 2.6) - 5.2, edge = Math.hypot(x + 8.5, (y - 14) / 1.9, z - 2.0) - 4.6, palm = Math.min(q, mound, edge);
      let best = 9, second = 9, who = -1, part = 0;
      chains.forEach((c, i) => { let d = 9e9, p = 0; for (let k = 0; k + 1 < c.length; k++) { const e = cap(x, y, z, c[k], c[k + 1]); if (e < d) { d = e; p = k; } } if (d < best) { second = best; best = d; who = i; part = p; } else if (d < second) second = d; });
      return { palm, best, second, who, part };
    };
    for (let x = -20; x <= 30; x++) for (let y = -30; y <= 62; y++) for (let z = -8; z <= 25; z++) {
      const cloth = y < -4 ? Math.hypot(Math.max(0, Math.abs(x) - 9), Math.max(0, Math.abs(z) - 4)) - (6.5 + (-4 - y) * 0.07) : 9;
      if (cloth < 0 && cloth > -2.2) { const fold = Math.sin(x * 0.9 + y * 0.12) > 0.72; v.set(x, y, z, y > -9 ? (y === -5 || y === -9 ? shade(trim, 0.82) : trim) : shade(sleeve, (fold ? 0.84 : 1) * (0.97 + hash(x >> 1, y >> 1, z >> 1) * 0.07))); continue; }
      if (y < -6) continue;
      const { palm, best, second, who, part } = at(x, y, z), d = Math.min(palm, best); if (d > 0 || d < -1.8) continue;
      let k = 0.965 + hash(x >> 1, y >> 1, z >> 1) * 0.06; const front = z > 0;
      if (best < 0.4 && second < 0.75 && Math.abs(best - second) < 1.1) k *= 0.74;                                                  // the line between two fingers
      else if (who >= 0 && best <= palm && palm > -0.7 && palm < 0.7 && kind === "three" && (who < 2 || who === 4)) k *= 0.8;          // where a bent finger rests on the palm
      else if (front && palm < best) { const l1 = Math.abs(y - (21.5 - Math.abs(x + 3) * 0.16)) < 0.7 && x > -12 && x < 9, l2 = Math.abs(Math.hypot(x - 13, y - 6) - 14) < 0.75 && y > 5 && y < 21 && x < 9; if (l1 || l2) k *= 0.83; }   // the lines of the palm
      else if (front && who >= 0) { const c = chains[who]; if (part + 1 < c.length - 1 && Math.abs(y - c[part + 1][1]) < 0.7) k *= 0.87; }   // the bend of a finger
      const tip = who >= 0 && best <= palm ? chains[who][chains[who].length - 1] : null; if (tip && Math.hypot(x - tip[0], y - tip[1], z - tip[2]) < tip[3] + 1.6 && z > tip[2] - 1) k *= kind === "open" ? 1.05 : 1.2;   // the lighter pad of a fingertip
     
      v.set(x, y, z, shade(skin, k));
    }
    return v;
  }
  const HANDS = { "hand-open": () => handVox("open", "#e8c090", "#3f7a5a", "#f2ead8"), "hand-three-fingers": () => handVox("three", "#9a6440", "#1c1c22", "#2e2e38") };
  for (const [kit, make] of Object.entries(HANDS)) {
    PROPS[kit] = function (THREE, { spec } = {}) { const group = new THREE.Group(), own = spec?.cells, v = own?.length ? new Vox() : make(); if (own?.length) own.forEach(([x, y, z, c]) => v.set(x, y, z, c)); group.add(v.mesh(THREE, spec?.v ?? 0.02)); return { group }; };
    PROPS[kit].vox = make;
  }

  SETS["cross-hands"] = function (THREE, scene) {
    scene.background = new THREE.Color("#2a2026");
    const L = tools.fineLayer(0.05), WZ = -1.6, W = 7, LOW = -30, X = 1.9;
    // East: blue plaster with gold stars over a painted band. West: cut stone with a round window of colored glass. A pillar between.
    const stone = tools.ashlar(["#d8ccb4", "#d0c4aa", "#e0d6c0", "#ccbfa4"], "x", 6, 14), GOLD = ["#d8a840", "#e2b64e", "#cc9a34"];
    for (let x = L.r(-W); x < L.r(W); x++) for (let y = LOW; y < 80; y++) {
      if (x < 0) {
        const u = ((x % 14) + 14) % 14, w = ((x + 7) % 14 + 14) % 14, sy = y % 14, star = y > 24 && Math.min(Math.abs(u - 7) + Math.abs(sy - 4), Math.abs(w - 7) + Math.abs(sy - 11)) < 1.6;
        const band = y >= 8 && y < 24, m = ((x % 16) + 16) % 16, dia = Math.abs(m - 7.5) + Math.abs(y - 15.5);
        L.set(x, y, 0, y < 8 ? pick(["#8f2833", "#982d38", "#882530"], x >> 1, y >> 1) : band ? (y === 8 || y === 23 ? GOLD[x & 1] : dia < 3 ? "#e8c860" : dia < 5 ? "#a02e3a" : dia < 6 ? "#d8a840" : "#f0e4c8") : star ? "#f0c860" : pick(["#2f4a86", "#2c457e", "#334f8e"], x >> 1, y >> 1));
      } else {
        const cx = L.r(X + 1.35), cy = 48, r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (r < 13) { const a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), p = ((a / Math.PI) * 4 + 8) % 1, lead = Math.abs(r - 5) < 0.6 || (r > 5 && (p < 0.07 || p > 0.93)); L.set(x, y, -3, lead ? "#3a3430" : r < 5 ? pick(["#f6d060", "#f0c040"], x, y) : pick(Math.floor(((a / Math.PI) * 4 + 8) % 2) ? ["#4a7ec8", "#5a8ed8", "#3f70b8"] : ["#c84050", "#d85060", "#b83444"], x >> 1, y >> 1)); }
        else { const rim = r < 15.5; for (let z = rim ? -3 : 0; z <= (rim ? 1 : 0); z++) L.set(x, y, z, rim ? ((Math.floor(Math.atan2(y - cy, x - cx) * 6) & 1) ? "#efe6d2" : "#e2d6bc") : stone(x, y, 0)); }
      }
    }
    for (let y = LOW; y < 80; y++) for (let x = -5; x <= 5; x++) for (let z = 0; z <= 6; z++) if (Math.hypot(x, z) < (y < 5 || y > 70 ? 5.4 : 4.2)) L.set(x, y, z, y === 5 || y === 70 ? GOLD[0] : pick(["#e6dcc6", "#e0d5bd"], x, y >> 2, z));
    const wall = L.mesh(THREE); wall.position.set(0, 0, WZ); scene.add(wall);
    const V = 0.0235, three = PROPS["hand-three-fingers"](THREE, { spec: { v: V } }).group, open = PROPS["hand-open"](THREE, { spec: { v: V } }).group;
    three.position.set(-X - 0.12, 0.92, 0); three.rotation.y = 0.22; open.position.set(X - 0.05, 0.98, 0); open.rotation.y = 0.12; scene.add(three, open);
    // soft lights: gold on the three joined fingertips, pale blue on the two bent fingers
    const spots = [["three", 8.2, 43.5, 23.5], ["three", 15, 41.5, 23], ["three", 12, 35, 25], ["two", -3.8, 32, 17], ["two", -10.8, 29, 16]].map(([part, x, y, z]) => { const g = softGlow(THREE, part === "three" ? 0.5 : 0.55, part === "three" ? "#ffd060" : "#bfe0ff"); g.position.set(x * V, y * V, z * V); three.add(g); return { g, part }; });
    const lit = { three: 0, two: 0 };
    scene.add(new THREE.HemisphereLight("#fff6e8", "#8a7462", 0.62));
    const key = new THREE.DirectionalLight("#fff0d8", 0.5); key.position.set(-2.4, 5, 5); key.target.position.set(0, 1.4, 0); key.castShadow = true; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 16 }); scene.add(key, key.target);
    return {
      marks: {}, solids: [], solidNames: [],
      shots: { wide: { pos: [0, 1.7, 6.2], look: [0, 1.45, 0] }, three: { pos: [-1.55, 1.75, 3.7], look: [-1.72, 1.42, 0] }, open: { pos: [1.6, 1.75, 3.7], look: [1.95, 1.42, 0] } },
      parts: { "hands.three": { fade: 0.6, set(k) { lit.three = k; } }, "hands.two": { fade: 0.6, set(k) { lit.two = k; } } },
      tick(t, idle) { for (const [h, s] of [[three, 1], [open, -1]]) { h.rotation.z = Math.sin(idle * 0.9 + s) * 0.012; h.position.y = (s > 0 ? 0.92 : 0.98) + Math.sin(idle * 1.1 + s) * 0.012; } spots.forEach(({ g, part }, i) => { g.material.uniforms.amt.value = lit[part] * (0.95 + Math.sin(idle * 2.2 + i) * 0.1); }); },
    };
  };

  // ───────── the green before the two churches ─────────
  const NUM = { 1: [".#.", "##.", ".#.", ".#.", "###"], 2: ["##.", "..#", ".#.", "#..", "###"], 3: ["##.", "..#", ".#.", "..#", "##."], 4: ["#.#", "#.#", "###", "..#", "..#"] };
  const badge = (THREE, n) => {
    const v = new Vox(), g = new THREE.Group();
    for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) { const r = Math.hypot(x, y); if (r > 8.3) continue; v.set(x, y, 0, r > 6.6 ? "#e0a030" : "#fff6dc"); if (r > 6.6) v.set(x, y, 1, r > 7.6 ? "#d08f24" : "#f2c24e"); }
    NUM[n].forEach((row, j) => [...row].forEach((c, i) => { if (c === "#") for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) v.set(-3 + i * 2 + a, 4 - j * 2 - b, 1, "#8a1c34"); }));
    const m = v.mesh(THREE, 0.0125, { shadow: false, mat: { emissive: new THREE.Color("#4a3a20") } }); m.position.set(-0.00625, -0.00625, 0); g.add(m);
    const gl = softGlow(THREE, 0.46, "#ffd060"); gl.position.z = -0.03; g.add(gl); g.userData.glow = gl; return g;
  };
  SETS["cross-green"] = function (THREE, scene, opts = {}) {
    const base = SETS["church-green"](THREE, scene, opts), V = 0.15, parts = {}, dots = [], Z = 1.7, at = (x, z, face) => ({ pos: [x, 0, z], face });
    const WHO = { east: -2.4, roman: 2.4 };      // everyone on the grass: the raised path is 0.87 wide on each side (his note, Dec 22)
    for (const [who, x] of Object.entries(WHO)) for (let n = 1; n <= 4; n++) {
      // 1 over the forehead, 2 under the hand on the chest, 3 and 4 outside the shoulders: the Eastern way goes to her own
      // right shoulder first (on our left as she faces us), the Roman way to his own left first
      const side = n < 3 ? 0 : (n === 3) === (who === "east") ? -1 : 1, g = badge(THREE, n), tall = who === "east" ? 1 : 0;
      const p = n === 1 ? [0, 8.45 + tall * 1.05, 3.1] : n === 2 ? [0, 1.3, 3.0] : [side * (3.75 + tall * 0.5), 3.45, 1.6 + tall];
      g.position.set(x + (p[0] - 0.5) * V, p[1] * V, Z + p[2] * V); g.visible = false; scene.add(g);
      const dot = { g, k: 0 }; dots.push(dot); parts[`${who}.${n}`] = { fade: 0.45, set(k) { dot.k = k; } };
    }
    return {
      ...base, parts: { ...base.parts, ...parts },
      marks: { ...base.marks, sister: at(WHO.east, Z, 0), girl: at(-1.18, Z + 0.1, 0), dad: at(WHO.roman, Z, 0), boy: at(1.18, Z + 0.1, 0) },
      shots: { ...base.shots, both: { pos: [0, 1.75, 7.5], look: [0, 1.0, 1.0] }, east: { pos: [-1.95, 1.15, 4.75], look: [-1.95, 0.66, 1.7] }, roman: { pos: [1.95, 1.15, 4.75], look: [1.95, 0.66, 1.7] } },
      tick(t, idle, since) { base.tick?.(t, idle, since);
        for (const { g, k } of dots) { g.visible = k > 0; if (!g.visible) continue; g.scale.setScalar(Math.max(0.01, smooth(k) + Math.sin(k * Math.PI) * 0.25)); g.userData.glow.material.uniforms.amt.value = k * (0.55 + Math.sin(idle * 3) * 0.12); } },
    };
  };

  // ───────── the hill of the cross and the garden, on Easter morning (risen.js) ─────────
  SETS["cross-easter"] = function (THREE, scene, opts) {
    const base = SETS["easter-garden"](THREE, scene, opts);
    return { ...base, marks: { ...base.marks, risen: { pos: [0.1, 0, 1.0], face: 0 }, "near-l": { pos: [-1.35, 0, 1.45], face: 1.0 }, "near-r": { pos: [1.55, 0, 1.45], face: -1.0 } },
      shots: { ...base.shots, cross: { pos: [-1.0, 2.7, 6.6], look: [-1.2, 2.9, -3.4] }, risen: { pos: [0.3, 1.9, 6.6], look: [0.05, 1.15, 0.0] } } };
  };

  // ───────── the Byzantine church (the-cross.js), seen from beside the icon stand, so the faces and the hands show ─────────
  SETS["cross-church-faces"] = function (THREE, scene, opts) {
    const base = SETS["cross-church"](THREE, scene, opts);
    return { ...base,
      marks: { ...base.marks, "face-0": { pos: [0.05, 0, 1.1], face: Math.PI }, "face-1": { pos: [-2.1, 0, 1.6], face: Math.PI - 0.15 }, "face-2": { pos: [-0.95, 0, 1.45], face: Math.PI - 0.1 }, "face-3": { pos: [1.0, 0, 1.45], face: Math.PI + 0.1 }, "face-4": { pos: [1.95, 0, 1.75], face: Math.PI + 0.15 } },
      shots: { ...base.shots, faces: { pos: [0.3, 2.2, -2.45], look: [0.0, 0.92, 1.3] } } };
  };

  // ───────── a stone font of holy water, and the Latin church's doors ─────────
  const fontVox = () => {
    const v = new Vox(), S = ["#ddd2ba", "#d4c8ae", "#e4dac4", "#cdc0a4"], ring = (y, r, c, hollow = 0) => { for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) { const o = Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) * 0.71); if (o <= r && o >= hollow) v.set(x, y, z, typeof c === "function" ? c(x, y, z, o) : c); } };
    const st = (x, y, z) => pick(S, x >> 1, y >> 1, z >> 1);
    for (let y = 0; y < 3; y++) ring(y, 8 - (y > 1 ? 1 : 0), st);
    for (let y = 3; y < 22; y++) ring(y, y < 5 || y > 19 ? 5.4 : 3.8, (x, yy, z, o) => (yy === 12 || yy === 13 ? "#d8a840" : (Math.abs(x) + Math.abs(z)) % 3 === 0 && o > 3 ? "#bfb296" : st(x, yy, z)));
    for (let y = 22; y < 31; y++) { const r = 5 + (y - 22) * 0.75; ring(y, r, (x, yy, z) => (yy === 30 ? "#efe6d2" : yy === 29 ? "#d8a840" : st(x, yy, z)), y > 25 ? r - 2.4 : 0); }
    ring(28, 8.4, (x, y, z) => pick(["#7ab8e0", "#8cc6ea", "#a4d4f0", "#6fb0da"], x >> 1, y, z >> 1));
    for (let y = 23; y <= 27; y++) v.set(0, y, Math.round(6 + (y - 22) * 0.75), "#c2932e"); for (const x of [-1, 1]) v.set(x, 26, 9, "#c2932e");   // a small gold cross on the bowl
    return v;
  };
  PROPS["holy-water-font"] = function (THREE, { spec } = {}) { const group = new THREE.Group(), own = spec?.cells, v = own?.length ? new Vox() : fontVox(); if (own?.length) own.forEach(([x, y, z, c]) => v.set(x, y, z, c)); group.add(v.mesh(THREE, 0.0215, { mat: { emissive: new THREE.Color("#141008") } })); return { group }; };
  PROPS["holy-water-font"].vox = fontVox;

  SETS["holy-water-door"] = function (THREE, scene, opts = {}) {
    const base = SETS["latin-church"](THREE, scene, opts);
    // the last pews make room, so the people coming in are seen whole
    const last = scene.children.filter((o) => Math.abs(Math.abs(o.position.x) - 1.35) < 0.75 && Math.abs(o.position.z - 2.45) < 0.3 && o.position.y < 1); last.forEach((o) => scene.remove(o)); base.hidPews = last.length;
    for (const s of [-1, 1]) { const f = PROPS["holy-water-font"](THREE, {}).group; f.position.set(s * 1.88, 0, 3.2); scene.add(f); }
    const l = new THREE.PointLight("#fff0d8", 0.55, 5, 1.2); l.position.set(0, 2.3, 1.9); scene.add(l);
    return { ...base,
      marks: { ...base.marks, "in-l": { pos: [-0.98, 0, 3.72], face: Math.PI + 0.1 }, "in-r": { pos: [0.98, 0, 3.72], face: Math.PI - 0.1 }, "in-kid": { pos: [0, 0, 3.4], face: Math.PI } },
      solids: [...base.solids.filter((_, i) => !(/pew/.test(base.solidNames[i]) && base.solids[i][1] > 2.3)), [-1.88, 3.2, 0.5, 0.5, 0.66], [1.88, 3.2, 0.5, 0.5, 0.66]], solidNames: [...base.solidNames.filter((n, i) => !(/pew/.test(n) && base.solids[i][1] > 2.3)), "a holy water font", "a holy water font"],
      shots: { ...base.shots, water: { pos: [0.1, 2.75, -1.0], look: [0, 0.95, 3.9] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
