// The party at the end of How We Pray (pray-3d/party, Dec 2026): his Music Town idea, small, as a course celebration. The children just watch.
// Loaded last: after how-we-live, mary, sign-of-the-cross, ways-to-pray, jesus-prayer, the-rosary and how-we-pray.
//   SETS["sisters-party"]   Sister's garden (how-we-pray.js) dressed for a feast in the evening sun: lantern strings, feast bunting, a garland gate, a table with a
//                           cake, bread and fruit, a rug for the musicians, and a prayer table with things from the ten lessons (the icon, candles, a rosary,
//                           a prayer rope, a holy water font). The bells in the wall really swing. Petals fall on the first beat of the song.
//                           Marks: see MARKS below. Shots: sister, wide, music, table (one calm drift between them, no cuts).
//   How people move: `party:` on a cast entry, a list of [beat, what, …] in beats of the song (`loop: { bpm, beats }` on the last section), each until the next:
//     [0, hop]            hops, landing on the beat; [0, hop, b]: on the other beats, so not everybody hops at once
//     [0, clap] [0, sway] [0, step] [0, twirl] [0, wave] [0, look] (up at the sky) [0, sit] [0, pray] [0, cross] (the Eastern sign of the cross) [0, still]
//     [0, watch, mark]    turns to that mark and sways, with a clap now and then
//     [0, go, mark]       walks there on the beat (then: how fast, in meters a second; then the marks it goes by: [38, go, friar, 0.75, [lane-l]])
//     [0, ring, 1]        all round Sister in a ring, once; -1: the other way
//     [0, play]           plays the instrument he holds (`plays: bandura | drum | tambourine | basket | rope`)
//   Everyone ends on the mark where they began, so the end of the song meets its beginning. Less motion asked for (prefers-reduced-motion): a still camera, no petals, no hops.
//   PROPS.bandura, ["hand-drum"], .tambourine: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters, walkWay, walkAlong } = root.LessonCore;
  const { fineLayer, aside, unpack, mix, pick, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const turnTo = (a, b, k) => a + (mod(b - a + Math.PI, Math.PI * 2) - Math.PI) * k;
  const GOLD = ["#e2b444", "#d6a636", "#eec25a"], WOOD = ["#8a5230", "#7e4a2a", "#965c38"];

  // ───────── the instruments, facing +z ─────────
  // a bandura, the many-stringed lute of Ukraine: a round pear-shaped body of light wood with a dark edge, a rosette, long strings to the
  // neck and short ones to the curved top of the body
  const banduraVox = () => {
    const v = new Vox(), R = 9;
    for (let x = -R - 1; x <= R + 1; x++) for (let y = -R - 1; y <= R + 6; y++) {
      const w = y > 2 ? R - (y - 2) * 0.42 + (x > 0 ? 1.1 : 0) : Math.sqrt(Math.max(0, (R + 0.4) ** 2 - (y - 2) ** 2)), d = Math.abs(x) - w; if (y < -R + 2 && Math.hypot(x, y - 2) > R + 0.4) continue; if (d > 0 || y > R + 4) continue;
      const rim = d > -1.2 || y > R + 3 || (y < 0 && Math.hypot(x, y - 2) > R - 0.7);
      for (let z = -3; z <= 1; z++) if (z > -3 || Math.hypot(x, y - 2) < R - 2) v.set(x, y, z, z === 1 && !rim ? pick(["#e2b878", "#dcb070", "#e8c084"], x >> 1, y >> 3) : z === 1 && (x + y) % 3 === 0 ? "#f0dcae" : pick(["#6e3a1e", "#7a4424", "#643318"], x, y, z));
    }
    for (let a = 0; a < 12; a++) { const p = [Math.round(Math.cos(a * 0.524) * 2.4), Math.round(Math.sin(a * 0.524) * 2.4) + 4]; v.set(p[0], p[1], 1, a % 2 ? "#8a2a20" : "#4a2412"); } for (let x = -1; x <= 1; x++) for (let y = 3; y <= 5; y++) v.set(x, y, 1, "#2c1810");
    v.box(-3, 12, -1, -1, 27, 0, (x, y) => pick(["#5c3018", "#683a20"], x, y >> 2)); for (let y = 28; y <= 31; y++) for (let x = -5 + (y > 29 ? 1 : 0); x <= -1; x++) for (let z = -2; z <= 0; z++) v.set(x, y, z, "#5c3018"); for (const [x, y] of [[-6, 28], [-6, 30], [0, 29], [0, 31]]) v.set(x, y, -1, "#f0e4c4");
    v.box(-5, -4, 2, 6, -4, 2, "#4a2412"); for (let y = -3; y <= 27; y++) { v.set(-3, y, y < 14 ? 2 : 1, "#f4ead0"); v.set(-1, y, y < 14 ? 2 : 1, "#f4ead0"); } for (const [x, h] of [[1, 12], [3, 11], [5, 10]]) for (let y = -3; y <= h; y++) v.set(x, y, 2, "#f4ead0");
    return v;
  };
  // a hand drum that stands on the ground: a round barrel of dark wood, ropes in a zigzag, a red band with gold, a pale skin
  const drumVox = () => {
    const v = new Vox(), H = 13, R = 12;
    for (let y = 0; y <= H; y++) { const r = R - 1.7 + 1.7 * Math.sin(Math.PI * Math.min(1, (y + 2) / (H + 2))); for (let x = -13; x <= 13; x++) for (let z = -13; z <= 13; z++) { const d = Math.hypot(x, z); if (d > r + 0.3 || (d < r - 1.6 && y !== H)) continue; const a = Math.floor((Math.atan2(z, x) + Math.PI) * 7.64), zig = Math.abs(mod(a, 8) - 4);
      v.set(x, y, z, y === H ? (d > r - 1 ? "#c9b184" : d < 4 ? pick(["#e6d6b2", "#e0cfa8"], x, z) : pick(["#f4ead2", "#efe3c6"], x, z)) : y >= H - 2 || y < 2 ? (mod(a, 4) < 1 ? "#e8bc4a" : pick(["#b8322c", "#a82a26"], a, y)) : zig === Math.round((y - 2) / 2) ? "#f2e6c8" : pick(WOOD, a >> 1, y >> 2)); } }
    return v;
  };
  // a tambourine: a red wooden hoop with gold stars, pairs of little cymbals, a pale skin
  const tambourineVox = () => {
    const v = new Vox(), R = 9; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y); if (d > R + 0.3) continue; if (d < R - 1.5) { v.set(x, y, 0, d < 2.6 ? "#d8c08e" : pick(["#f4ead2", "#efe4c8"], x, y)); continue; } const a = mod(Math.round((Math.atan2(y, x) / Math.PI) * 16), 32), slot = a % 6 < 2; for (let z = -2; z <= 1; z++) if (!(slot && (z === 0 || z === -1))) v.set(x, y, z, z === 1 && a % 6 === 4 ? "#f0d060" : pick(["#b8322c", "#a82a26", "#c43c34"], x, y)); if (slot) for (const z of [0, -1]) v.set(x, y, z, z ? "#caa040" : "#f2d070"); }
    for (const a of [0, 1.18, 2.36, 3.53, 4.71]) { const x = Math.round(Math.cos(a) * (R + 1)), y = Math.round(Math.sin(a) * (R + 1)); v.set(x, y, 0, "#f2d070"); v.set(x, y, -1, "#caa040"); }
    return v;
  };
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  PROPS.bandura = asProp(banduraVox, 0.018); PROPS["hand-drum"] = asProp(drumVox, 0.0215); PROPS.tambourine = asProp(tambourineVox, 0.0165);

  // ───────── where people stand ─────────
  const C = [0, 3.2], RING = 1.62, at = (x, z, face = 0) => ({ pos: [x, 0, z], face });
  const MARKS = {
    host: at(0, 3.15, 0.03), "bell-rope": at(4.95, -3.55, -0.3),
    // the musicians on their rug, and the friends who come close when the bandura plays
    bandura: at(-3.05, 2.35, 0.3), drum: at(-4.42, 2.1, 0.4), tambourine: at(-5.45, 2.5, 0.6), "sing-1": at(-4.27, 0.95, 0.25), "sing-2": at(-5.72, 1.0, 0.4),
    solo: at(-2.95, 3.75, 0.25), "hear-1": at(-4.35, 4.25, 1.0), "hear-2": at(-4.75, 3.45, 1.1), "hear-3": at(-2.0, 4.85, -1.1),
    // behind the ring
    "back-1": at(-2.72, 1.22, 0.2), "back-2": at(-1.62, 1.0, 0.1), "back-3": at(1.02, 0.92, -0.1),
    // the feast table, and the prayer table behind it
    "table-1": at(2.72, 3.5, 0.15), "table-2": at(4.6, 1.95, -0.25), "table-3": at(5.72, 1.85, -0.35), "table-4": at(5.55, 4.15, -0.75),
    "pray-1": at(2.35, 1.35, 1.85), "pray-2": at(3.8, 1.4, -0.6),
    friar: at(-5.76, 3.62, 0.55), "round-1": at(-3.3, 4.85), "round-2": at(-2.9, 5.1), icon: at(3.05, 1.12), "path-1": at(0.85, -2.95, 0), "path-2": at(0.6, -2.1, 0), "gate-in": at(0, 0.3, 0), "lane-l": at(-2.5, 5.25, 0.2), "lane-r": at(2.5, 5.05, -0.2), "lane-m": at(0.1, 5.68, 0),
    rug: at(-4.25, 1.95), gate: at(0, 0.12), feast: at(4.55, 3.05), holy: at(3.05, 0.72),
  };
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; MARKS[`ring-${i + 1}`] = at(C[0] + Math.cos(a) * RING, C[1] - Math.sin(a) * RING, [-0.4, -0.15, 0.15, 0.4, 0.2, -0.2][i]); }
  MARKS["ring-2"].pos = [1.22, 0, 1.95]; MARKS["ring-3"].pos = [-1.22, 0, 1.95];   // a little wider at the back, so Sister hides nobody

  // ───────── who does what, on which beat ─────────
  /** One person's plan as pieces of the song: { b0, b1, what, arg, p0, p1, way, len, f }. */
  function plan(c, marks, solids, beats) {
    const list = c.party || [[0, "sway"]], out = []; let pos = marks[c.mark].pos, face = marks[c.mark].face ?? 0;
    list.forEach(([b0, what, arg, more, via], i) => {
      const b1 = list[i + 1]?.[0] ?? beats, s = { b0, b1, what, arg, more, p0: pos, p1: pos, f: face };
      if (what === "go") {
        const to = marks[arg]; if (!to) throw new Error(`The party: no mark "${arg}".`);
        s.way = [...(via || []), arg].reduce(([from, way], m) => { if (!marks[m]) throw new Error(`The party: no mark "${m}".`); return [marks[m].pos, [...way, ...walkWay(from, marks[m].pos, solids)]]; }, [pos, []])[1]; s.len = s.way.reduce((n, p, k) => n + Math.hypot(p[0] - (k ? s.way[k - 1][0] : pos[0]), p[1] - (k ? s.way[k - 1][1] : pos[2])), 0);
        s.p1 = pos = to.pos; s.f = face = to.face ?? 0; s.speed = more ?? 0.75;
      } else if ((what === "watch" || what === "pray" || what === "cross") && marks[arg]) s.f = Math.atan2(marks[arg].pos[0] - pos[0], marks[arg].pos[2] - pos[2]);
      out.push(s);
    });
    out.end = pos; return out;
  }
  const HOP = { child: 0.15, grown: 0.075 };
  /** Where this person is `b` beats into the song, and what they do: written into the engine's `s`. */
  function dance(s, P, b, t, bpm, c, a, calm) {
    let i = P.length - 1; while (i > 0 && b < P[i].b0) i--;
    const g = P[i], was = P[(i + P.length - 1) % P.length], x = b - g.b0, left = g.b1 - b, amp = smooth(x / 2) * smooth(left / 1.5), id = a.group.id, small = /^child/.test(c.body), can = (p) => !a.made || a.made.includes(p);
    let face = turnTo(was.f, g.f, smooth(x / 1.4)); const pos = g.p0.slice(), sec = 60 / bpm;
    s.walk = null; s.pose = "stand"; s.prev = "stand"; s.poseAt = t - x * sec; s.roll = 0; s.clock = b * 0.3; s.head = [0, 0]; s.tilt = 0; s.eyes = "normal";
    const side = (d) => { pos[0] += Math.cos(face) * d; pos[2] -= Math.sin(face) * d; };
    const sway = (k = 1, per = 4) => { const w = Math.sin((b / per) * Math.PI * 2 + (id % 2) * Math.PI) * k * amp; s.roll = -w * 0.055; side(w * 0.03); s.head = [0, w * 0.1]; };
    const swing = (n, on) => mod(n, 2) < 1 === on;
    switch (g.what) {
      case "hop": { if (calm) { sway(); break; } const y = mod(b + (g.arg === "b" ? 1 : 0), 2); if (y > 1 && amp > 0.02) { const k = y - 1; pos[1] += (small ? HOP.child : HOP.grown) * 4 * k * (1 - k) * amp; } s.roll = Math.sin(b * Math.PI / 2 + (g.arg === "b" ? 1 : 0)) * 0.03 * amp; break; }
      case "clap": { const k = mod(b, 2); s.pose = x < 0.5 || left < 0.5 || !can("hold-out") || !can("pray-standing") ? "stand" : k > 1 && k < 1.55 ? "pray-standing" : "hold-out"; sway(0.8); break; }
      case "step": { const q = mod(b, 8), to = [1, 1, 2, 2, 1, 1, 0, 0], from = [0, 1, 1, 2, 2, 1, 1, 0], n = Math.floor(q), mv = from[n] !== to[n]; side(lerp(from[n], to[n], smooth((q - n) / 0.8)) * 0.24 * amp * (g.arg === "b" ? -1 : 1)); if (mv && amp > 0.3 && q - n < 0.8) s.walk = { phase: (q - n) * Math.PI / 0.8 }; break; }
      case "twirl": { const q = mod(x, 8); if (q < 4 && left > 4 - q) { face += Math.PI * 2 * smooth(q / 4) * (id % 2 ? 1 : -1); s.walk = { phase: b * Math.PI }; } else sway(0.7); break; }
      case "wave": if (x > 0.3 && left > 0.3) s.pose = "wave"; sway(0.7); break;
      case "look": sway(0.8, 8); s.head = [-0.3 * amp, 0.25 * Math.sin(b * Math.PI / 16 + id) * amp]; break;
      case "sit": s.pose = g.arg || "sit"; s.head = [-0.08 * amp, Math.sin(b * Math.PI / 8 + id) * 0.12]; break;
      case "pray": s.pose = "pray-standing"; s.head = [0.16 * amp, 0]; s.clock = b * 0.15; break;
      case "cross": s.pose = "cross-east"; break;
      case "watch": { const k = mod(b, 2), on = mod(b, 32) > 16 && can("hold-out") && can("pray-standing"); if (on && x > 1 && left > 1) s.pose = k > 1 && k < 1.55 ? "pray-standing" : "hold-out"; sway(0.8); break; }
      case "ring": {
        const a0 = Math.atan2(-(g.p0[2] - C[1]), g.p0[0] - C[0]), span = g.b1 - g.b0, turn = (g.arg ?? 1) * Math.PI * 2, r = Math.hypot(g.p0[0] - C[0], g.p0[2] - C[1]);
        const go = clamp((x - 1.2) / (span - 2.4)), e = 0.06, k = go < e ? go * go / (2 * e * (1 - e)) : go > 1 - e ? 1 - (1 - go) ** 2 / (2 * e * (1 - e)) : (go - e / 2) / (1 - e), A = a0 + turn * k;
        pos[0] = C[0] + Math.cos(A) * r; pos[2] = C[1] - Math.sin(A) * r;
        const way = Math.atan2(-Math.sin(A) * Math.sign(turn), -Math.cos(A) * Math.sign(turn)); face = turnTo(turnTo(was.f, way, smooth(x / 1.4)), g.f, smooth(1 - left / 1.4)); if (go > 0 && go < 1) s.walk = { phase: b * Math.PI }; break; }
      case "go": {
        const T = (g.len / g.speed) / sec, k = clamp((x - 1.1) / T); if (x < 1.1 || k >= 1) { if (g.len > 0.01) { const A = walkAlong(g.p0, g.way, 0.001).heading, last = g.way.length > 1 ? g.way[g.way.length - 2] : [g.p0[0], g.p0[2]], Z = Math.atan2(g.p1[0] - last[0], g.p1[2] - last[1]); face = k >= 1 ? turnTo(Z, g.f, smooth((x - 1.1 - T) / 1.4)) : turnTo(was.f, A, smooth(x / 1.1)); } if (k >= 1) { pos[0] = g.p1[0]; pos[2] = g.p1[2]; if (x - T > 2.6) sway(0.7 * smooth((x - T - 2.6) / 2)); } break; }
        const w = walkAlong(g.p0, g.way, k), n = walkAlong(g.p0, g.way, Math.min(1, k + 0.22 / g.len)), p = walkAlong(g.p0, g.way, Math.max(0, k - 0.22 / g.len)); pos[0] = w.pos[0]; pos[2] = w.pos[2]; face = Math.atan2(n.pos[0] - p.pos[0], n.pos[2] - p.pos[2]); s.walk = { phase: b * Math.PI }; break; }
      case "play": {
        const h = mod(b, 1); sway(0.6); s.head = [0.06, Math.sin(b * Math.PI / 8) * 0.12]; s.clock = b * 0.6;
        s.pose = c.plays === "drum" ? (h < 0.45 ? "hold-low" : "hold-out") : c.plays === "bandura" ? "hold-close" : "hold-one"; break; }
      default: break;
    }
    s.carrying = !!c.plays && !!s.walk; if (c.plays && (s.pose === "stand" || s.walk)) s.pose = s.walk || c.plays === "basket" || c.plays === "drum" ? "hold-out" : c.plays === "bandura" ? "hold-close" : "hold-one";
    s.pos = pos; s.face = face;
  }

  SETS["sisters-party"] = function (THREE, scene, opts = {}) {
    const base = SETS["sisters-garden"](THREE, scene, opts), still = !!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let beat = 0, song = null;
    const P = fineLayer(0.04), F = fineLayer(0.02), solids = [...base.solids], names = [...base.solidNames], glows = [];
    // ── the evening sky of this course: gold low down, rose, then violet, with a warm low sun
    const sky = new THREE.SphereGeometry(24, 40, 30), N = sky.attributes?.position?.count || 0, col = new Float32Array(N * 3), k = new THREE.Color(), q = new THREE.Color();
    const SKY = [[-1, "#ffe2a8"], [0.02, "#ffe2a8"], [0.12, "#ffcf98"], [0.26, "#f2a6a0"], [0.45, "#b787c4"], [0.75, "#7f6cc0"], [1, "#5b55a8"]];
    for (let i = 0; i < N; i++) { const h = sky.attributes.position.getY(i) / 24; let j = 0; while (j < SKY.length - 2 && h > SKY[j + 1][0]) j++; k.set(SKY[j][1]).lerp(q.set(SKY[j + 1][1]), clamp((h - SKY[j][0]) / (SKY[j + 1][0] - SKY[j][0]))); col.set([k.r, k.g, k.b], i * 3); }
    if (N) sky.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dome = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -5; dome.userData.ignoreBounds = true; scene.add(dome);
    scene.background = new THREE.Color("#ffe2a8"); scene.fog = new THREE.Fog("#f4d2b0", 20, 62);
    // ── the garden's own models (the library's lanterns, bunting and gate, the dishes)
    const made = new Map(), lib = (slug, size, x, y, z, ry = 0, mat = null) => {
      const vox = opts.models?.[slug]; if (!vox?.data) return null; const key = slug + (mat ? "*" : "");
      if (!made.has(key)) { const L = fineLayer(1), b = unpack(vox.data), [sx, sy] = vox.size; for (let i = 0; i + 3 < b.length; i += 4) L.set(b[i] - (sx >> 1), b[i + 2], sy - 1 - b[i + 1] - (sy >> 1), vox.pal[b[i + 3]]); made.set(key, L.mesh(THREE, mat ? { mat } : {})); }
      const m = made.get(key).clone(), g = new THREE.Group(); m.scale.setScalar(size); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g;
    };
    const lamps = [], glowMat = new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color("#ffb860") }, amt: { value: 0.34 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); mv.xyz += normalize(-mv.xyz) * 0.25; gl_Position = projectionMatrix * mv; }", fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * amt; gl_FragColor = vec4(color * a, a); }" });
    const glowAt = (x, y, z, size) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), glowMat); m.position.set(x, y, z); m.userData.billboard = true; m.userData.ignoreBounds = true; scene.add(m); lamps.push(m); return m; };
    // ── the gate, the lanterns and the bunting
    lib("procession-garland-gate", 0.05, 0, 0.007, 0.1); for (const x of [-1.3, 1.3]) { solids.push([x, 0.1, 0.5, 0.5, 2.4]); names.push("a post of the gate"); }
    const LS = 0.051; for (const s of [-1, 1]) { lib("procession-lantern-string", LS, s * 3.35, 0, 0.12, 0, { emissive: new THREE.Color("#5a3a10") }); lib("belltower-feast-bunting", 0.05, s * 6.0, 0, 0.3, -s * 0.5); for (let i = 0; i < 7; i++) glowAt(s * 3.35 + (i - 3) * 8 * LS, (30 + Math.abs(i - 3) * 1.4) * LS, 0.16, 0.95); }
    // ── a woven rug for the musicians: red, with a border and diamonds
    const R = fineLayer(0.05); for (let x = 0; x < 68; x++) for (let z = 0; z < 48; z++) { const e = Math.min(x, z, 67 - x, 47 - z), X = mod(x - 34, 16), Z = mod(z - 24, 16), d = Math.abs(X - 8) + Math.abs(Z - 8); if (e === 0 && (x + z) % 2 && (x < 1 || x > 66)) continue;
      R.set(x - 34, 0, z - 24, e < 1 ? "#f0e4c8" : e < 3 ? "#2f4a7a" : e === 3 ? "#e8bc4a" : e === 4 ? "#7a1f26" : d < 2 ? "#f0e4c8" : d < 4 ? "#2f4a7a" : d < 6 ? "#e8bc4a" : d > 13 ? "#d8743a" : pick(["#a82c30", "#a02a2e", "#b03034"], x >> 1, z)); }
    { const m = R.mesh(THREE, { cast: false }); m.scale.y = 0.3; m.position.set(MARKS.rug.pos[0], 0.002, MARKS.rug.pos[2] + 0.1); scene.add(m); }
    // ── tables with an embroidered cloth: white linen, red and black cross-stitch along the edge
    const cloth = (cx, cz, w, d, h) => { const L = fineLayer(0.02), W2 = Math.round(w / 0.04), D2 = Math.round(d / 0.04), H = Math.round(h / 0.02), drop = 12;
      const st = (u, y) => { const k = y - (H - drop); if (k < 0) return null; const a = mod(u, 10), q = Math.abs(a - 4.5) + Math.abs(k - 4.5); return k === 0 ? "#f8f3e8" : k === 1 || k === 8 ? "#b8262e" : q < 1.6 ? "#2a2a30" : q < 3.4 ? "#c8303a" : "#faf6ec"; };
      for (let x = -W2; x < W2; x++) for (let z = -D2; z < D2; z++) L.set(x, H - 1, z, Math.min(x + W2, W2 - 1 - x, z + D2, D2 - 1 - z) === 3 ? "#c8303a" : pick(["#faf6ec", "#f6f1e4"], x >> 2, z >> 2));
      for (let y = H - drop; y < H - 1; y++) { for (let x = -W2; x < W2; x++) for (const z of [-D2, D2 - 1]) L.set(x, y, z, st(x, y)); for (let z = -D2; z < D2; z++) for (const x of [-W2, W2 - 1]) L.set(x, y, z, st(z, y)); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) for (let y = 0; y < H - 1; y++) L.set(a * (W2 - 5) + x - 2, y, b * (D2 - 5) + z - 2, pick(WOOD, x, y >> 2, z));
      const m = L.mesh(THREE); m.position.set(cx, 0, cz); scene.add(m); solids.push([cx, cz, w, d, h]); return h; };
    const [fx, , fz] = MARKS.feast.pos, top = cloth(fx, fz, 2.3, 0.9, 0.44); names.push("the feast table");
    const dish = (slug, size, x, z, ry = 0) => lib(slug, size, fx + x, top, fz + z, ry);
    dish("supper-strawberry-cake", 0.021, 0.1, -0.08); dish("supper-braided-bread", 0.018, -0.62, 0.2, 0.25); dish("supper-fruit-bowl", 0.018, 0.62, -0.18); dish("supper-berry-pie", 0.0165, 0.6, 0.22, 0.4); dish("supper-varenyky", 0.0165, -0.55, -0.2, -0.1);
    dish("lesson-milk-jug", 0.0115, -0.93, -0.08, 0.6); dish("lesson-flower-vase", 0.0125, 0.98, -0.02); dish("dish-citrus-spritzer", 0.011, -0.2, 0.31); dish("dish-citrus-spritzer", 0.011, 0.22, 0.31, 0.8);
    // ── the prayer table: what the ten lessons were about. The icon of Jesus, a rosary, a prayer rope, candles; a holy water font beside it
    const [hx, , hz] = MARKS.holy.pos, ht = cloth(hx, hz, 1.7, 0.6, 0.5); names.push("the prayer table");
    const stand = (x, z, w, h) => { F.box(x - w / 2, ht, z - 0.05, x + w / 2, ht + 0.03, z + 0.05, mix("#7a4a2a", 0.08)); F.box(x - 0.02, ht, z - 0.03, x + 0.02, ht + h, z - 0.01, mix("#7a4a2a", 0.08)); F.box(x - w / 2, ht + h, z - 0.04, x + w / 2, ht + h + 0.03, z, mix("#8a5632", 0.08)); };
    lib("lesson-christ-icon", 0.0145, hx, ht + 0.02, hz - 0.17); F.box(hx - 0.28, ht, hz - 0.22, hx + 0.28, ht + 0.03, hz - 0.1, mix("#7a4a2a", 0.08));
    stand(hx - 0.56, hz - 0.12, 0.3, 0.62); lib("lesson-big-rosary", 0.0095, hx - 0.56, ht + 0.03, hz - 0.09); stand(hx + 0.56, hz - 0.12, 0.3, 0.6); lib("lesson-prayer-rope", 0.0092, hx + 0.56, ht + 0.03, hz - 0.08);
    const flames = [], fire = new THREE.MeshBasicMaterial({ color: "#ffd98a" }), light = (x, y, z, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.022 * k, 0.05 * k, 0.022 * k), fire); m.position.set(x, y + 0.026 * k, z); m.userData.ignoreBounds = true; scene.add(m); flames.push(m); };
    { const S = 0.0125, v = PROPS["prayer-candles"]?.vox?.(), g = PROPS["prayer-candles"]?.(THREE, { spec: { size: S } })?.group; if (g) { g.position.set(hx, ht, hz + 0.14); scene.add(g); const tops = new Map(); for (const [x, y, z] of v.m.values()) if (y > 6) tops.set(`${x},${z}`, Math.max(y, tops.get(`${x},${z}`) || 0)); for (const [at2, y] of tops) { const [x, z] = at2.split(",").map(Number); light(hx + (x + 0.5) * S, ht + (y + 1) * S, hz + 0.14 + (z + 0.5) * S, 0.8); } glowAt(hx, ht + 0.24, hz + 0.16, 0.8); } }
    // two brass candlesticks on the feast table
    for (const x of [fx - 0.24, fx + 0.42]) { const z = fz - 0.3; F.box(x - 0.05, top, z - 0.05, x + 0.05, top + 0.02, z + 0.05, GOLD[1]); F.box(x - 0.015, top + 0.02, z - 0.015, x + 0.015, top + 0.12, z + 0.015, GOLD[0]); F.box(x - 0.035, top + 0.12, z - 0.035, x + 0.035, top + 0.14, z + 0.035, GOLD[2]); F.box(x - 0.02, top + 0.14, z - 0.02, x + 0.02, top + 0.3, z + 0.02, "#f8f0d8"); light(x, top + 0.3, z); glowAt(x, top + 0.33, z, 0.55); }
    lib("lesson-holy-water-font", 0.02, -2.3, 0, 0.36, 0.2); solids.push([-2.3, 0.36, 0.42, 0.42, 0.65]); names.push("the holy water font");
    // ── petals on the paving: a loose wreath round the ring, a few by the gate
    const G = fineLayer(0.04); for (let i = 0; i < 210; i++) { const a = hash(i, 1) * Math.PI * 2, r = 2.28 + (hash(i, 2) - 0.5) * 0.5, x = i < 150 ? C[0] + Math.cos(a) * r : (hash(i, 3) - 0.5) * 9, z = i < 150 ? C[1] + Math.sin(a) * r : 0.4 + hash(i, 4) * 5.6; G.set(G.r(x), 0, G.r(z), ["#f0a0b8", "#fbf6ee", "#f4c8d4", "#e8748c", "#f0d060"][i % 5]); if (i % 3 === 0) G.set(G.r(x) + 1, 0, G.r(z), ["#f4c8d4", "#fbf6ee"][i % 2]); }
    { const m = G.mesh(THREE, { cast: false }); m.scale.y = 0.2; m.position.y = 0.004; scene.add(m); }
    scene.add(aside(F.mesh(THREE), 1));
    // ── the bells in the wall swing: the garden's still ones are taken out, and three real ones hang in their places
    const FZ = -4.2, bx = 4.55, bz = FZ - 0.3, SPOTS = [[bx - 0.44, 2.7], [bx + 0.44, 2.7], [bx, 4.03]], bells = [];
    scene.traverse((o) => { const p = o.isMesh && !o.isInstancedMesh && o.geometry?.index && o.geometry.attributes.position; if (!p) return; const ix = o.geometry.index; let cut = 0;
      for (let i = 0; i + 2 < ix.count; i += 3) { let all = true, on = null; for (const [x, y] of SPOTS) { let all3 = true; for (let j = 0; j < 3; j++) { const v = ix.getX(i + j); if (Math.abs(p.getX(v) - x) > 0.27 || p.getY(v) > y + 0.005 || p.getY(v) < y - 0.6 || Math.abs(p.getZ(v) - (bz - 0.12)) > 0.27) { all3 = false; break; } } if (all3) on = x; } if (on == null) all = false; if (all) { ix.setX(i + 1, ix.getX(i)); ix.setX(i + 2, ix.getX(i)); cut++; } }
      if (cut) ix.needsUpdate = true; });
    for (const [x, y] of SPOTS) { const L = fineLayer(0.025), g = new THREE.Group(); for (let i = 0; i < 19; i++) { const r = i < 1 ? 8 : i < 3 ? 7.4 : i < 12 ? 5.4 - (i - 3) * 0.12 : i < 16 ? 4.2 - (i - 12) * 0.5 : 1.6; for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) { const d = Math.hypot(a, c); if (d > r || (d < r - 1.8 && i < 13)) continue; L.set(a, i - 20, c, i === 2 || i === 11 ? "#9a6c22" : a < -1 && c > 1 ? pick(["#f0c868", "#e8bc58"], a, i) : pick(["#cc9a40", "#c49238", "#d6a64c"], a, i, c)); } } for (let i = -23; i < -16; i++) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) L.set(a, i, c, "#6a4a20");
      g.add(L.mesh(THREE)); g.position.set(x, y, bz - 0.12); scene.add(g); bells.push(g); }
    const rope = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1, 0.03), new THREE.MeshLambertMaterial({ color: "#e0cfa0" })); rope.castShadow = true; scene.add(rope); let ringer = null; const ra = new THREE.Vector3(), rb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    // ── the drum before its drummer; what the others hold goes into their hands (`direct` below)
    { const g = PROPS["hand-drum"](THREE).group, m = MARKS.drum; g.position.set(m.pos[0] + Math.sin(m.face) * 0.46, 0.012, m.pos[2] + Math.cos(m.face) * 0.46); scene.add(g); }
    const HELD = { bandura: ["bandura", [-0.1, 0.02, 0.05], -1.05], tambourine: ["tambourine", [-0.1, 0.19, 0.135], 0], };
    const give = (a, c) => { const g = new THREE.Group(); g.userData.ignoreBounds = true;
      if (c.plays === "basket") { const b = lib("lesson-bread-basket", 0.0255, 0, -0.01, 0.13); if (b) { scene.remove(b); g.add(b); } } else { const [k, p, tilt] = HELD[c.plays], o = PROPS[k](THREE).group; o.position.set(...p); o.rotation.set(k === "bandura" ? 0.3 : 0, 0, tilt); g.add(o); }
      a.hand.add(g); return g; };
    // ── petals in the air: a soft burst on the first beat, then one now and then. One mesh, 56 of them
    const NP = 56, petals = still ? null : new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.012, 0.055), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: new THREE.Color("#40282c") }), NP), M4 = new THREE.Matrix4(), PO = new THREE.Vector3(), QU = new THREE.Quaternion(), EU = new THREE.Euler(), SC = new THREE.Vector3();
    if (petals) { for (let i = 0; i < NP; i++) petals.setColorAt(i, k.set(["#f7a8c0", "#ffffff", "#ffd86a", "#f07a96", "#c8a0f0"][i % 5])); petals.frustumCulled = false; petals.userData.ignoreBounds = true; petals.name = "petals"; scene.add(petals); }
    const fall = (b) => { for (let i = 0; i < NP; i++) { const start = i < 38 ? hash(i, 21) * 7 : 24 + ((i - 38) / (NP - 38)) * 140 + hash(i, 22) * 6, T = 13 + hash(i, 23) * 8, x = mod(b - start, song?.beats || 192), u = x / T, on = u < 1.35 ? 1 : 0, a = i * 2.4, q2 = Math.min(1, u);
      PO.set((hash(i, 24) - 0.5) * 10 + Math.sin(x * 0.5 + a) * 0.35 * (1 - q2 * 0.5), Math.max(0.014, 4.3 - q2 * 4.3), 0.7 + hash(i, 25) * 5 + Math.cos(x * 0.4 + a) * 0.25); const live = u < 1 ? 1 : 0; EU.set(Math.sin(x * 0.7 + a) * 1.1 * live, a + q2 * 3, Math.cos(x * 0.6 + a) * 0.9 * live); SC.setScalar(on * smooth(x / 1.5) * (1 - smooth((u - 1.15) / 0.2)) || 0.0001); petals.setMatrixAt(i, M4.compose(PO, QU.setFromEuler(EU), SC)); } petals.instanceMatrix.needsUpdate = true; };
    // ── animals: a cat strolls by in front, then a rabbit hops the other way; birds cross the evening sky; a lamb by the musicians nods to the beat
    const walkers = critters?.(THREE, scene, [{ is: "cat-a", from: [-5.85, 0, 6.15], to: [5.85, 0, 6.15], first: 14, every: 47, speed: 0.55, across: true }, { is: "rabbit-a", from: [5.85, 0, 6.3], to: [-5.85, 0, 6.3], first: 39, every: 47, across: true },
      { is: "bird-b", from: [-14, 4.1, -2.5], to: [14, 4.6, -3.2], first: 5, every: 31, across: true }, { is: "bird-c", from: [14, 3.9, -2.8], to: [-14, 4.5, -2.2], first: 9, every: 43, across: true }]);
    const lamb = root.LessonCore.animal?.(THREE, "sheep-a", { size: 0.8 }); if (lamb) { lamb.group.position.set(-5.65, 0, 4.75); lamb.group.rotation.y = 1.0; scene.add(lamb.group); solids.push([-5.65, 4.75, 0.6, 0.6, 0.6]); names.push("the lamb"); }
    if (scene.children?.length) for (const o of scene.children) if (o.isLight) { if (o.isHemisphereLight) { o.color.set("#ffe9dc"); o.groundColor.set("#a88f86"); o.intensity = 0.6; } else if (o.isDirectionalLight) { o.color.set("#ffdcae"); o.intensity = 0.56; } }
    return { ...base, still, solids, solidNames: names, marks: { ...base.marks, ...MARKS },
      shots: ((S) => (still ? Object.fromEntries(Object.keys(S).map((n) => [n, S.wide])) : S))({ sister: { pos: [0.45, 2.45, 9.1], look: [0.05, 1.1, 2.4] }, wide: { pos: [0.1, 3.3, 12.7], look: [0, 1.55, 1.6] }, music: { pos: [-1.0, 2.9, 11.2], look: [-2.75, 1.0, 2.2] }, table: { pos: [2.3, 2.75, 10.7], look: [2.75, 0.95, 1.9] } }),
      direct(name, s, tl, t, a) {
        const L = tl.loop, c = a.spec; song = L; beat = mod(((t - L.t0) * L.bpm) / 60, L.beats); a.plan ??= plan(c, a.marks, solids, L.beats);
        dance(s, a.plan, beat, t, L.bpm, c, a, still);
        if (c.plays === "rope") ringer = a; else if (c.plays && c.plays !== "drum") { a.inst ??= give(a, c); if (c.plays === "tambourine") a.inst.rotation.set(0, Math.sin(beat * Math.PI * 2) * 0.16, 0); }
      },
      tick(t, idle) {
        base.tick?.(t, idle); walkers?.(idle);
        bells.forEach((g, i) => { const w = Math.sin((beat / 2) * Math.PI + i * 0.5); g.rotation.x = w * (i === 2 ? 0.42 : 0.3); });
        if (ringer) { ringer.group.updateWorldMatrix(true, true); ringer.hand.getWorldPosition(ra); ra.y -= 0.18; rb.set(bx, 3.98, bz + 0.12); rope.position.copy(ra).add(rb).multiplyScalar(0.5); rope.scale.y = ra.distanceTo(rb); rope.quaternion.setFromUnitVectors(up, rb.sub(ra).normalize()); }
        if (petals) fall(beat);
        if (lamb?.parts?.head) lamb.parts.head.rotation.x = 0.1 + Math.sin(beat * Math.PI / 2) * 0.12; if (lamb) { lamb.body.position.y = Math.abs(Math.sin(beat * Math.PI / 2)) * 0.012; if (lamb.parts?.tail) lamb.parts.tail.rotation.x = Math.sin(idle * 5) * 0.2; }
        flames.forEach((m, i) => { m.scale.y = 1 + Math.sin(idle * 7 + i * 1.9) * 0.16; m.rotation.z = Math.sin(idle * 4.3 + i * 2.3) * 0.07; }); lamps.forEach((m, i) => m.scale.setScalar(1 + Math.sin(idle * 1.3 + i * 1.7) * 0.05));
      },
    };
  };
  root.LessonCore.party = { plan, dance, MARKS };   // for the test
})(typeof window !== "undefined" ? window : globalThis);
