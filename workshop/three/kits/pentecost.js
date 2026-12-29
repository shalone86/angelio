// "Who Is the Holy Spirit?" (believe-3d lesson 11, Dec 2026). Loaded after places-bible, ascension, east, latin and places.
// Code-made (places and props: his rule allows that; the people are his). The Holy Spirit is only ever shown by his signs:
// the dove, wind, light and fire.
//   SETS["pentecost-room"]     the upper room of "What Is the Ascension?" (ascension.js `forty-days`; its marks s1…s12 and mary)
//                              with linen curtains at the windows. Parts: `spirit.wind` (the curtains fly, the hanging lamps
//                              swing, dust and streaks of wind cross the room), `spirit.light` (gold light breaks in at the
//                              top of the room), `spirit.fire` (flames come from the light and rest over each one, never
//                              touching the hair, each flickering its own way). Shots: wide, mary.
//   SETS["jerusalem-square"]   a paved square in Jerusalem before the house with the upper room: its door and steps, stone
//                              houses with flat roofs, an awning, jars, the city wall and the Temple behind. Marks: peter (at the
//                              top of the steps), a1…a4 (apostles by him), l1…l6, r1…r6 (the crowd, a way left open to
//                              Peter). Shots: wide, friends.
//   SETS["chrismation-church"] the Byzantine church set up for Baptism (places.js `east-baptism`). Extra marks: priest-oil,
//                              holder (before the font; the set offers `held: baby`), kin-l, kin-r, kin-2l, kin-2r. Shot: oil. Part `gift.light`.
//   SETS["confirmation-church"] the Latin church set up for Confirmation (places.js). Marks: bishop, candidate, sponsor turned so we
//                              see their faces, next-1 (the first pews are cleared away). Shot: seal. Part `gift.light-west`.
//   SETS["classroom-quote"]    the classroom with the shot `quote` (the teacher clear of the card).
//   SETS["jordan-white-dove"]  the river Jordan (believe.js) with the white dove. PROPS["white-dove"], PROPS["swaddled-baby"]: have a .vox.
//   PROPS["pentecost-flame"]   one flame of Pentecost with its soft light (`seed`: its own shape). Has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const pick = (list, ...k) => list[Math.floor(hash(...k) * list.length)];

  /** Blocks as one skin: only the outside faces, neighbours sharing their corners, so it can bend without coming apart. */
  const skin = (THREE, cells, V) => {
    const has = new Set(cells.map((c) => `${c[0]},${c[1]},${c[2]}`)), at = [], nor = [], color = [], index = [], col = new THREE.Color();
    for (const [x, y, z, c] of cells) {
      col.set(c);
      for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        if (has.has(`${x + n[0]},${y + n[1]},${z + n[2]}`)) continue;
        const u = [n[1], n[2], n[0]].map(Math.abs), w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], v0 = at.length / 3;
        for (const [p, q] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { at.push(...[x, y, z].map((o, i) => (o + n[i] / 2 + u[i] * p + w[i] * q) * V)); nor.push(...n); color.push(col.r, col.g, col.b); }
        index.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3);
      }
    }
    const g = new THREE.BufferGeometry(), F = (a) => new THREE.BufferAttribute(new Float32Array(a), 3);
    g.setAttribute("position", F(at)); g.setAttribute("normal", F(nor)); g.setAttribute("color", F(color)); g.setIndex(index); return g;
  };
  /** A soft round light that always faces the camera. */
  const softGlow = (THREE, size, color, amt) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) }, amt: { value: amt } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xy += position.xy; gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    m.renderOrder = 4; return m;
  };

  // ───────── a flame of Pentecost: orange outside, gold within, as in his Sticker World playset ─────────
  const FH = 17;
  const flameVox = (seed = 0) => {
    const v = new Vox(), lean = hash(seed, 1) < 0.5 ? -1 : 1, R = 4.1 + hash(seed, 2) * 0.5;
    for (let y = 0; y < FH; y++) {
      const t = y / (FH - 1), r = t < 0.26 ? R * Math.sqrt(1 - ((0.26 - t) / 0.3) ** 2) : R * Math.pow(Math.max(0, 1 - (t - 0.26) / 0.78), 0.92);
      const cx = lean * (Math.sin(t * 4.4) * 0.9 - t * 0.5);
      for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) {
        const dx = x - cx; if (dx * dx + z * z > r * r + 0.3) continue;
        const k = Math.hypot(dx, (t - 0.24) * 7.5) / R;                                       // from the heart of the flame outward
        v.set(x, y, z, k < 0.36 ? "#fff3b4" : k < 0.62 ? "#ffdc5e" : k < 0.86 ? pick(["#ffbb3a", "#ffb234"], x, y, z) : t > 0.8 ? "#ffa030" : pick(["#ff8f26", "#ff8420"], x, y, z));
      }
    }
    return v;
  };
  const flame = (THREE, seed = 0, V = 0.0185) => {
    const group = new THREE.Group(), U = { T: { value: seed * 3.1 }, A: { value: 1 } }, H = FH * V;
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 });
    const sp = (0.8 + hash(seed, 5) * 0.55).toFixed(3), wide = (0.75 + hash(seed, 6) * 0.6).toFixed(3), ph = (hash(seed, 7) * 6.28).toFixed(3);
    mat.customProgramCacheKey = () => `pentecost-flame-${seed}`;
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = "uniform float T; uniform float A;\n" + s.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = vec3(position);
        float k = clamp(position.y / ${H.toFixed(4)}, 0.0, 1.0), q = T * ${sp} + ${ph};
        transformed.y *= 1.0 + A * k * (0.10 * sin(q * 6.1) + 0.07 * sin(q * 10.7 + 1.3));
        transformed.x += A * ${wide} * ${(V * 1.9).toFixed(5)} * k * k * (sin(q * 4.3 - k * 3.4) + 0.5 * sin(q * 8.9 - k * 5.0));
        transformed.z += A * ${(V * 1.1).toFixed(5)} * k * k * sin(q * 5.2 - k * 2.6);
        transformed.xz *= 1.0 + A * 0.06 * sin(q * 7.3 + k * 4.0);`);
    };
    const m = new THREE.Mesh(skin(THREE, [...flameVox(seed).m.values()], V), mat); m.userData.ignoreBounds = true; m.renderOrder = 3; group.add(m);
    const halo = softGlow(THREE, 0.95, "#ffae4a", 0.62); halo.position.set(0, H * 0.42, 0); group.add(halo);
    return { group, set(idle, k = 1) { U.T.value = idle; m.material.opacity = 0.95 * k; halo.material.uniforms.amt.value = k * (0.56 + 0.09 * Math.sin(idle * 6.3 * +sp + seed) + 0.05 * Math.sin(idle * 11 + seed * 2.3)); } };
  };
  PROPS["pentecost-flame"] = function (THREE, { spec } = {}) {
    const f = flame(THREE, spec?.seed ?? 0); return { group: f.group, tick(t, idle) { f.set(idle); } };
  };
  PROPS["pentecost-flame"].vox = () => flameVox(0);

  // ───────── the white dove: all white, wings open and moving, a soft glow round it ─────────
  // built facing +x, the wings in two joints so they bend as they beat
  const DOVE = (() => {
    const W = ["#f4f4f0", "#eeeeea", "#e8e9e8"], body = new Vox(), arms = [new Vox(), new Vox()], tips = [new Vox(), new Vox()];
    const w = (x, y, z) => W[Math.floor(hash(x, y, z) * 3)];
    const ball = (cx, cy, rx, ry, rz) => { for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let z = -Math.ceil(rz); z <= rz; z++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (z / rz) ** 2 <= 1.02) body.set(x, y, z, y < cy - ry * 0.55 ? "#ccd2d9" : w(x, y, z)); };
    ball(0, 0, 7, 3, 3); ball(4, 1.5, 3.5, 3, 2.6); ball(7, 4, 2.6, 2.6, 2.5);
    body.set(10, 3, 0, "#e8bfa0"); body.set(9, 3, 0, "#e8bfa0");                  // a small pale beak
    for (const z of [-2, 2]) body.set(8, 5, z, "#3a3a44");                         // small dark eyes
    for (let x = -13; x <= -6; x++) { const k = Math.round((-6 - x) * 0.55) + 1; for (let z = -k; z <= k; z++) if (x > -13 || z % 2 === 0) body.set(x, 0, z, z % 2 ? "#c6ccd5" : w(x, 0, z)); }   // the tail, a fan
    for (const [i, sd] of [[0, 1], [1, -1]]) for (let s = 0; s < 16; s++) {
      const lead = Math.round(4 + Math.sin(s / 15 * Math.PI * 0.75) * 2.5 - (s > 11 ? (s - 11) * 0.9 : 0)), trail = Math.round(-5 + s * 0.12 - (s % 3 === 1 ? 1 : 0) + (s > 12 ? (s - 12) * 1.2 : 0));
      for (let x = trail; x <= lead; x++) (s < 8 ? arms : tips)[i].set(x, 0, sd * (s < 8 ? s : s - 8), x <= trail + 2 ? (s % 3 === 0 ? "#bcc3cd" : "#d5dae0") : w(x, s, 1));
    }
    return { body, arms, tips };
  })();
  const whiteDove = (THREE, V = 0.025) => {
    const group = new THREE.Group(), bird = new THREE.Group(), mat = { emissive: new THREE.Color("#262624") }, wings = []; group.add(bird);
    bird.add(DOVE.body.mesh(THREE, V, { mat }));
    [1, -1].forEach((sd, i) => {
      const a = new THREE.Group(), t = new THREE.Group(); a.add(DOVE.arms[i].mesh(THREE, V, { mat })); t.add(DOVE.tips[i].mesh(THREE, V, { mat }));
      a.position.set(V, 2 * V, sd * 2.6 * V); t.position.z = sd * 8 * V; a.add(t); bird.add(a); wings.push({ a, t, sd });
    });
    const halo = softGlow(THREE, 1.5, "#fff3c8", 0.3); group.add(halo);
    const beat = (idle, fast = false) => { const q = idle * (fast ? 11 : 6.5), f = 0.3 + Math.sin(q) * 0.36, g = 0.05 + Math.sin(q - 0.9) * 0.34; for (const { a, t, sd } of wings) { a.rotation.x = -sd * f; t.rotation.x = -sd * g; } };
    beat(0.56);
    return { group, bird, halo, beat };
  };
  PROPS["white-dove"] = function (THREE, { spec } = {}) {                    // it comes toward us, a little turned; `turn`, `dip`
    const d = whiteDove(THREE); d.bird.rotation.set(0, -Math.PI / 2 + (spec?.turn ?? 0.45), -(spec?.dip ?? 0.3), "YXZ"); return { group: d.group, tick(t, idle) { d.beat(idle); } };
  };
  PROPS["white-dove"].vox = () => { const v = new Vox(); const put = (c, dz) => c.m.forEach(([x, y, z, col]) => v.set(x + (dz ? 1 : 0), y + (dz ? 2 : 0), z + dz, col)); put(DOVE.body, 0); [3, -3].forEach((d, i) => { put(DOVE.arms[i], d); put(DOVE.tips[i], d + Math.sign(d) * 8); }); return v; };

  // the classroom (believe.js) with one more shot, `quote`: the teacher stands lower, clear of the quote card on a phone
  SETS["classroom-quote"] = function (THREE, scene, opts) { const base = SETS.classroom(THREE, scene, opts); return { ...base, shots: { ...base.shots, quote: { pos: [0.3, 1.9, 3.8], look: [0.5, 1.0, -1.2] } } }; };

  // the river Jordan (believe.js) with the white dove in place of the gray one
  SETS["jordan-white-dove"] = function (THREE, scene, opts) {
    const base = SETS.jordan(THREE, scene, opts), old = scene.children.find((o) => o.isGroup && o.children.some((c) => c.isPointLight)); old.children.forEach((c) => { if (!c.isPointLight) c.visible = false; });
    const d = whiteDove(THREE, 0.031); d.bird.rotation.order = "YXZ"; scene.add(d.group); let come = 0; const lamp = old.children.find((c) => c.isPointLight), set = base.parts["jordan.dove"].set;
    return { ...base, parts: { ...base.parts, "jordan.dove": { ...base.parts["jordan.dove"], set(v) { come = v; set(v); } } },
      tick(t, idle, since) {
        base.tick(t, idle, since); d.group.visible = come > 0; lamp.intensity *= 0.25; d.group.position.copy(old.position); d.group.position.y += 0.1 + Math.sin(idle * 1.7) * 0.025;
        d.bird.rotation.set(0, -Math.PI / 2 + 0.22, -0.2 - 0.3 * (1 - come)); d.beat(idle, come < 1);
      } };
  };

  // ───────── a baby in white swaddling, for the arms of a godmother (`holds`) ─────────
  // lying across her arms, the head (to the left as we see it) a little raised, the face toward us
  const babyVox = () => {
    const v = new Vox(), cl = (x, y, z) => ["#ffffff", "#f8f5ec", "#f3efe4"][Math.floor(hash(x, y, z) * 3)];
    for (let x = 0; x <= 21; x++) { const h = x < 9 ? 5 : x < 16 ? 4 : 3, d = h - 1; for (let y = -h; y <= h; y++) for (let z = -d; z <= d; z++) { const cut = (Math.abs(y) === h) + (Math.abs(z) === d) + (x === 21); if (cut < 2) v.set(x, y, z, (x * 2 + y + 40) % 14 < 3 && x > 1 ? "#e9ddbd" : "#fdfbf5"); } }   // the bundle, its bands wound round
    for (let x = -13; x <= 0; x++) for (let y = -5; y <= 8; y++) for (let z = -5; z <= 4; z++) { const cut = (x === -13 || x === 0) + (y === -5 || y === 8) + (z === -5); if (cut < 2) v.set(x, y, z, cl(x, y, z)); }     // the cloth round the head
    for (let x = -11; x <= -2; x++) for (let y = -3; y <= 6; y++) { v.set(x, y, 4, "#f2c9a4"); v.set(x, y, 5, "#f2c9a4"); }                            // the face
    // he lies down, so his face does too: the top of his head is at the far end (-x) and his chin points to his body (his note, Dec 22)
    const lie = (a, up, c) => v.set(-5 - up, a + 8, 5, c);                                                                                       // a: across the face, up: toward the top of his head
    for (const [a, up] of [[-8, 6], [-7, 6], [-6, 6], [-5, 6], [-7, 5], [-6, 5]]) lie(a, up, "#8a5a34");                                        // a little hair
    for (const ex of [-10, -4]) { for (const a of [0, 1]) for (const up of [0, 1, 2]) lie(ex + a, up, "#2a1a10"); lie(ex + 1, 2, "#ffffff"); }     // two eyes with their shine
    for (const a of [-11, -2]) lie(a, -1, "#efb096");                                                                                            // rosy cheeks
    return v;
  };
  PROPS["swaddled-baby"] = function (THREE, { spec } = {}) { const group = new THREE.Group(); group.add(babyVox().mesh(THREE, spec?.v ?? 0.0235)); return { group }; };
  PROPS["swaddled-baby"].vox = babyVox;

  // ───────── Baby Jesus (his ask, Dec 28: one Baby Jesus for every lesson, with a halo; sometimes swaddled, sometimes not) ─────────
  // The head is his own baby's (`baby-idle` in char-variation.py), block for block, brown hair and all. `swaddled: false` leaves the cloth off his head and
  // shows his arms. One block is half of a grown-up's. Built upright, his face to +z and 0, 0, 0 at the back of his neck, so a kit can lay or lean him.
  const JESUS_HEAD = { 2: [".hhhh", "hsssh", "seses", "hsssh"], 1: [".hhhh", "h...h", "hs.sh", "h...h"], 0: [".hhhh", "hhhhh", "hhhhh", ".hhh."], "-1": [".....", "hhhhh", "hhhhh", "....."] };
  const babyJesusVox = (swaddled = true) => {
    const v = new Vox(), C = { h: "#5a3a20", s: "#e0b48c", e: "#2a1a10" }, W = "#fdfbf5", B = "#e9ddbd";
    for (const [z, rows] of Object.entries(JESUS_HEAD)) rows.forEach((r, j) => [...r].forEach((c, i) => c !== "." && v.set(i - 2, 3 - j, +z, C[c])));
    if (swaddled) {
      for (let x = -2; x <= 2; x++) for (let y = 0; y <= 4; y++) for (let z = -1; z <= 2; z++) if (((Math.abs(x) === 2 && y !== 1) || y === 4 || z === -1) && !(z === 2 && y < 4 && Math.abs(x) < 2) && !(y === 4 && Math.abs(x) === 2)) v.set(x, y, z, W);   // the cloth round his head; his hair shows under it
      for (let y = -5; y <= -1; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) v.set(x, y, z, y % 2 ? W : B);                                      // his body, the bands wound round
    } else {
      for (let y = -4; y <= -1; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) v.set(x, y, z, y === -4 && z < 1 ? W : W);
      for (const s of [-1, 1]) { v.set(s * 2, -1, 0, W); v.set(s * 2, -2, 0, W); v.set(s * 2, -2, 1, C.s); v.set(s, -5, 0, C.s); v.set(s, -5, 1, C.s); }              // sleeves, hands and feet
    }
    return v;
  };
  const JESUS_RING = []; for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (Math.hypot(x, y) < 4.3) JESUS_RING.push([x, y + 2, -2, "#ffd75e"]);
  PROPS["baby-jesus"] = function (THREE, { spec = {} } = {}) {
    const V = spec.v ?? 0.075, group = new THREE.Group(), body = babyJesusVox(spec.swaddled !== false).mesh(THREE, V, { mat: { emissive: new THREE.Color("#1c1a16") } }); body.position.setScalar(-V / 2); group.add(body);
    const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" }), a = spec.lie ?? 0;                                                                         // `lie`: how far he leans to our left, 0 upright, about 1.3 in someone's arms
    for (const x of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(V * 0.32, V * 0.32, V * 0.06), shine), up = [0.24 * Math.SQRT2 * Math.cos(Math.PI / 4 - a), 0.24 * Math.SQRT2 * Math.sin(Math.PI / 4 - a)]; m.position.set((x + up[0]) * V, (1 + up[1]) * V, 2.52 * V); m.rotation.z = -a; group.add(m); }
    if (spec.halo !== false) group.add(root.LessonCore.haloLight(THREE, JESUS_RING, V));
    group.rotation.z = a; const out = new THREE.Group(); out.add(group); return { group: out };
  };
  PROPS["baby-jesus"].vox = babyJesusVox;

  /** Rays of soft light spreading from a point (they stand still and breathe; no turning wheel). from/to: in turns, 0 = up. */
  const rayFan = (THREE, n, len, wide, from, to, color = [1, 0.93, 0.72]) => {
    const mat = new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform float amt; varying vec2 vUv; void main(){ float e = smoothstep(0.0, 0.5, 0.5 - abs(vUv.x - 0.5)); float a = amt * e * pow(1.0 - vUv.y, 1.2); gl_FragColor = vec4(vec3(${color.join(", ")}) * a, a); }` });
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const L = len * (0.75 + hash(i, 31) * 0.4), p = new THREE.PlaneGeometry(1, L), a = p.attributes.position;
      for (let k = 0; k < a.count; k++) a.setX(k, a.getX(k) * (a.getY(k) > 0 ? wide : wide * 0.16));       // narrow at the source, wide at the end
      p.translate(0, L / 2, 0); const r = new THREE.Mesh(p, mat); r.rotation.z = -(from + (to - from) * i / (n - 1)) * Math.PI * 2; r.position.z = i * 0.003; g.add(r);
    }
    return { g, mat };
  };

  // ───────── the upper room on the morning of Pentecost ─────────
  SETS["pentecost-room"] = function (THREE, scene, opts) {
    const base = SETS["forty-days"](THREE, scene, opts), WZ = -2.6;
    // the lamps that hang from the beams go on hinges, so the wind can swing them
    const swings = [[-2.6, -0.5], [2.6, -0.5], [0, -1.7]].map(([x, z]) => {
      const g = new THREE.Group(); g.position.set(x, 2.82, z);
      for (const o of [...scene.children]) if ((o.isMesh || o.isPointLight) && Math.abs(o.position.x - x) < 0.1 && Math.abs(o.position.z - z) < 0.01 && o.position.y > 1.85 && o.position.y < 2.6) { o.position.sub(g.position); g.add(o); }
      scene.add(g); return g;
    });
    swings[2].children.forEach((o) => { if (o.isMesh) o.visible = false; });       // no lamp in the middle: the light comes there
    // the friends in two rows, the ones behind on a broad stone step and in the gaps between those in front: every face is seen
    const STEP = 0.3, stepV = new Vox(); for (let x = 0; x < 102; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 16; z++) if (y === 3 || z === 15 || x === 0 || x === 101) { const jt = z === 15 ? (x + (y > 1 ? 6 : 0)) % 12 === 0 || y === 1 : (x + (z > 7 ? 6 : 0)) % 12 === 0 || z === 7; stepV.set(x, y, z, jt ? "#9c8a68" : pick(["#b4a07c", "#bcaa86", "#ac9874"], Math.floor((x + (z > 7 ? 6 : 0)) / 12), z > 7 ? 1 : 0, y > 1 ? 1 : 0)); }
    const sm = stepV.mesh(THREE, STEP / 4); sm.position.set(-51 * STEP / 4, 0, -2.36); scene.add(sm);
    const marks = { ...base.marks, mary: { pos: [0, 0, 0.1], face: 0 } };
    [-3.35, -2.02, -0.68, 0.68, 2.02, 3.35].forEach((x, i) => { marks[`s${i + 1}`] = { pos: [x, STEP, -1.72], face: -x * 0.035 }; });
    [-3.24, -2.14, -1.08, 1.08, 2.14, 3.24].forEach((x, i) => { marks[`s${i + 7}`] = { pos: [x, 0, 0.02], face: -x * 0.05 }; });
    const lights = []; scene.traverse((o) => { if (o.isHemisphereLight || o.isDirectionalLight) lights.push([o, o.intensity]); });
    // linen curtains at the three windows, one skin each: they hang from a rod and are free below
    const W = { w: { value: 0 }, T: { value: 0 } }, V = 0.032, CLOTH = [["#e9dcc0", "#a8423a"], ["#efe4cc", "#c08a3a"], ["#e9dcc0", "#3f6a8a"]];
    [-3.3, 0, 3.3].forEach((wx, i) => {
      const rod = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.035, 0.035), new THREE.MeshLambertMaterial({ color: "#5e3a1e" })); rod.position.set(wx, 2.375, WZ + 0.27); scene.add(rod);
      for (const s of [-1, 1]) {
        const cells = [], [LIN, BAND] = CLOTH[i], tall = 40;
        for (let x = 0; x < 11; x++) for (let y = 0; y < tall; y++) {
          const d = tall - 1 - y, fold = Math.round(Math.sin(x * 1.25 + i) * 0.9);                  // it hangs in folds
          const c = d > tall - 4 ? "#c8a050" : d > tall - 9 && d < tall - 4 ? BAND : (d > tall - 13 && d < tall - 11) ? BAND : pick([LIN, LIN, "#e2d3b2", "#f2e8d2"], x, y, i);
          cells.push([x, -d, fold, c]);
          if (fold !== Math.round(Math.sin((x + 1) * 1.25 + i) * 0.9)) cells.push([x, -d, fold > 0 ? fold - 1 : fold + 1, c]);
        }
        const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), ph = (i * 1.9 + (s > 0 ? 0.8 : 0)).toFixed(2);
        mat.customProgramCacheKey = () => `pentecost-curtain-${ph}`;
        mat.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, { wind: W.w, T: W.T });
          sh.vertexShader = "uniform float wind; uniform float T;\n" + sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = vec3(position);
            float d = clamp(-position.y / ${(tall * V).toFixed(3)}, 0.0, 1.0), b = d * d * (1.6 - 0.6 * d);
            float g = 0.62 + 0.24 * sin(T * 3.1 + ${ph}) + 0.14 * sin(T * 5.7 + ${ph} * 2.0);
            transformed.z += b * (0.012 * sin(T * 0.9 + ${ph}) + wind * (0.8 * g + 0.07 * sin(T * 9.0 - d * 7.0 + position.x * 9.0)));
            transformed.x += b * (0.006 * sin(T * 0.7 + ${ph}) + wind * 0.16 * sin(T * 4.2 - d * 4.0 + ${ph}));
            transformed.y += b * wind * 0.52 * g;`);
        };
        const m = new THREE.Mesh(skin(THREE, cells, V), mat); m.position.set(wx + s * 0.5 - 5 * V, 2.35, WZ + 0.31); m.receiveShadow = true; m.userData.ignoreBounds = true; scene.add(m);
      }
    });
    // the wind itself: thin curling streaks that run across the room, and motes of dust carried along
    const streakMat = (seed) => new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 }, p: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform float amt; uniform float p; varying vec2 vUv; void main(){ float h = p * 1.7 - 0.05; float a = smoothstep(h - 0.62, h - 0.12, vUv.x) * (1.0 - smoothstep(h - 0.12, h, vUv.x)); float e = smoothstep(0.0, 0.5, 0.5 - abs(vUv.y - 0.5)); gl_FragColor = vec4(1.0, 0.985, 0.94, a * e * amt); }" });
    const streak = (seed) => {
      const N = 90, L = 3.0 + hash(seed, 61) * 1.6, pts = [], pos = [], uv = [], idx = [], up = hash(seed, 62) < 0.5 ? 1 : -1, r = 0.16 + hash(seed, 63) * 0.1;
      for (let k = 0; k <= N; k++) {                                         // a long wave that ends in a curl
        const t = k / N; if (t < 0.7) pts.push([t / 0.7 * L, Math.sin(t / 0.7 * Math.PI * 2) * 0.13 * up]);
        else { const a = (t - 0.7) / 0.3 * Math.PI * 1.75, q = r * (1 - (t - 0.7) * 1.4); pts.push([L + Math.sin(a) * q, up * (r - Math.cos(a) * q)]); }
      }
      pts.forEach(([x, y], k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(N, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = 0.027; const nx = -(b[1] - a[1]) / l * h, ny = (b[0] - a[0]) / l * h; pos.push(x + nx, y + ny, 0, x - nx, y - ny, 0); uv.push(k / N, 0, k / N, 1); if (k < N) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); });
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx);
      const m = new THREE.Mesh(g, streakMat(seed)); m.renderOrder = 5; scene.add(m); return m;
    };
    // over the heads, along the wall behind, and low on the floor before them: never across a face
    const LANES = [[-4.9, 2.25, -1.9], [-1.4, 2.05, -2.1], [-4.4, 1.85, -2.2], [0.4, 2.35, -1.6], [-3.6, 0.22, 1.15], [0.0, 0.3, 1.3], [-4.8, 2.5, -0.9], [-0.6, 1.8, -2.15], [-2.4, 0.42, 1.5]];
    const streaks = LANES.map((at, i) => { const m = streak(i); m.position.set(...at); return m; });
    const MOTES = 90, motes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.028, 0.028, 0.028), new THREE.MeshBasicMaterial({ color: "#fff0cc", transparent: true, opacity: 0, depthWrite: false }), MOTES);
    motes.frustumCulled = false; motes.userData.ignoreBounds = true; scene.add(motes);
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E3 = new THREE.Euler();
    // the light, high in the middle of the room
    const SRC = [0, 2.52, -2.28], fan = rayFan(THREE, 17, 4.4, 0.62, 0.26, 0.74); fan.g.position.set(...SRC); scene.add(fan.g);
    const heart = softGlow(THREE, 2.9, "#ffe9b0", 0), core = softGlow(THREE, 1.1, "#fffbe8", 0); heart.position.set(...SRC); core.position.set(SRC[0], SRC[1], SRC[2] + 0.05); scene.add(heart, core);
    const warm = new THREE.PointLight("#ffc878", 0, 11, 1.1); warm.position.set(0, 2.3, 0.9); scene.add(warm);
    // one flame for each of them
    const names = ["mary", ...Array.from({ length: 12 }, (_, i) => `s${i + 1}`)], REST = 1.4;
    const flames = names.map((n, i) => { const f = flame(THREE, i), [x, y, z] = marks[n].pos; f.group.visible = false; scene.add(f.group); return { f, x, y, z, wait: 0.05 + hash(i, 71) * 0.32 }; });
    let wind = 0, light = 0, fire = 0;
    return {
      ...base, marks,
      shots: { ...base.shots, wide: { pos: [0.25, 2.1, 6.7], look: [0, 1.12, -0.9] }, mary: { pos: [0.06, 1.5, 2.62], look: [0, 1.08, -0.6] } },
      parts: { "spirit.wind": { fade: 1.6, set(k) { wind = smooth(k); } }, "spirit.light": { fade: 2.4, set(k) { light = smooth(k); } }, "spirit.fire": { fade: 3.6, set(k) { fire = k; } } },
      tick(t, idle, since) {
        base.tick?.(t, idle, since);
        W.w.value = wind; W.T.value = idle;
        swings.forEach((g, i) => { g.rotation.z = 0.012 * Math.sin(idle * 1.1 + i) + wind * (0.16 + 0.2 * Math.sin(idle * 2.7 + i * 1.7)); g.rotation.x = wind * 0.08 * Math.sin(idle * 2.1 + i); });
        streaks.forEach((m, i) => { const u = idle * (0.36 + hash(i, 64) * 0.16) + hash(i, 65); m.visible = wind > 0.01; m.material.uniforms.amt.value = wind * 0.95; m.material.uniforms.p.value = u - Math.floor(u); });
        motes.visible = wind > 0.01; motes.material.opacity = wind * 0.75;
        if (motes.visible) { for (let i = 0; i < MOTES; i++) {
          const u = (idle * (0.16 + hash(i, 51) * 0.2) + hash(i, 52)) % 1, z = -2.1 + hash(i, 53) * 4.2, low = hash(i, 54);
          P3.set(-5 + u * 10, (low < 0.4 ? 0.06 + low * 0.9 : 1.6 + (low - 0.4) * 1.7) + Math.sin(idle * 2.2 + i) * 0.09, z);
          Q.setFromEuler(E3.set(idle * 2 + i, idle * 1.5 + i * 2, 0)); S3.setScalar((0.5 + hash(i, 55)) * Math.sin(u * Math.PI)); motes.setMatrixAt(i, M4.compose(P3, Q, S3));
        } motes.instanceMatrix.needsUpdate = true; }
        const br = 1 + Math.sin(idle * 1.1) * 0.06;
        fan.mat.uniforms.amt.value = light * 0.34 * br; fan.g.visible = light > 0.01; heart.material.uniforms.amt.value = light * 0.75 * br; core.material.uniforms.amt.value = light * 0.9;
        lights.forEach(([l, v]) => { l.intensity = v * (1 - 0.2 * light); }); warm.intensity = light * 0.3 + smooth(fire) * 0.12 * (1 + 0.1 * Math.sin(idle * 7));
        for (const { f, x, y, z, wait } of flames) {
          const k = smooth((fire - wait) / 0.6); f.group.visible = k > 0.01; if (!f.group.visible) continue;
          f.group.position.set(SRC[0] + (x - SRC[0]) * k, SRC[1] - 0.2 + (y + REST - SRC[1] + 0.2) * k + Math.sin(k * Math.PI) * 0.12 + 0.014 * Math.sin(idle * 1.7 + x * 3), SRC[2] + (z + 0.02 - SRC[2]) * k);   // out of the light, and gently to rest over each one
          f.group.scale.setScalar(0.35 + 0.65 * k); f.set(idle, Math.min(1, k * 3));
        }
      },
    };
  };

  // ───────── a square in Jerusalem, before the house ─────────
  const LIME = ["#e0cfa6", "#d8c598", "#e8d9b4", "#d2be90"], EDGE = "#bfa978", WOOD = ["#6e4a2a", "#7a5430", "#64421f"];
  /** A stone house front, in blocks of 0.08: courses of limestone, a flat roof with a low wall round it. holes: [x0, y0, w, h, arch, kind]. */
  const houseVox = (w, h, d, holes, seed) => {
    const v = new Vox(), hole = (x, y) => holes.find(([a, b, ww, hh, arch]) => { if (x < a || x >= a + ww || y < b || y >= b + hh) return false; if (!arch) return true; const up = y - (b + hh - ww / 2); return up < 0 || Math.hypot(x + 0.5 - a - ww / 2, up) <= ww / 2; });
    const stone = (x, y, z) => { const row = Math.floor(y / 4), off = (row % 2) * 4 + Math.floor(hash(row, seed) * 3), joint = y % 4 === 3 || (x + z + off + 800) % 8 === 7; return joint ? pick(["#cdb888", "#c8b282"], x, y, z) : pick(LIME, Math.floor((x + z + off + 800) / 8), row, seed); };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = hole(x, y);
        if (o) { const deep = o[5] === "door" ? 3 : 2; v.set(x, y, -deep, o[5] === "door" ? (x === o[0] + (o[2] >> 1) ? "#4a2e16" : y % 7 === 3 ? "#5a3a1c" : WOOD[x % 3]) : o[5] === "lattice" && ((x + y) % 3 === 0 || (x - y + 300) % 3 === 0) ? "#7a5430" : "#4a3c30"); for (let k = 1; k < deep; k++) for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y + 1], [x, y - 1]]) if (!hole(a, b)) v.set(a, b, -k, EDGE); }
        else { const rim = [[1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]].some(([a, b]) => hole(x + a, y + b)); v.set(x, y, 0, rim ? EDGE : stone(x, y, 0)); }
      }
      for (let z = -d; z < 0; z++) { v.set(0, y, z, stone(0, y, z)); v.set(w - 1, y, z, stone(w - 1, y, z)); }
    }
    for (let x = -1; x <= w; x++) for (let z = -d; z <= 1; z++) { v.set(x, h, z, EDGE); if (x < 1 || x > w - 2 || z > -1) { v.set(x, h + 1, z, pick(LIME, x, 1, z)); v.set(x, h + 2, z, pick(LIME, x, 2, z)); } }   // the roof and its low wall
    return v;
  };
  const jarVox = (seed) => { const v = new Vox(), C = [["#a8623a", "#9a5630"], ["#b87a4a", "#a86c3e"], ["#8a5a3a", "#7c4e30"]][seed % 3]; [3, 4, 5, 6, 6, 6, 5, 4, 3, 3, 4].forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const q = x * x + z * z; if (q <= r * r + 1 && (y < 10 || q > (r - 1.6) ** 2)) v.set(x, y, z, y === 6 ? "#e0c080" : pick(C, x, y, z)); } }); for (const s of [-1, 1]) for (let y = 6; y <= 9; y++) v.set(s * (y === 6 || y === 9 ? 5 : 6), y, 0, C[1]); return v; };
  const plantVox = () => { const v = jarVox(0); for (let i = 0; i < 170; i++) { const a = hash(i, 1) * 6.28, r = hash(i, 2) * 6, y = 11 + Math.floor(hash(i, 3) * 9 * (1 - r / 9)); v.set(Math.round(Math.cos(a) * r), y, Math.round(Math.sin(a) * r), hash(i, 4) < 0.16 ? pick(["#e8574a", "#f08a9a"], i, 5) : pick(["#4f8a3e", "#5f9a48", "#3f7a34"], i, 6)); } return v; };
  const awningVox = (A, B) => { const v = new Vox(); for (let x = 0; x < 24; x++) for (let z = 0; z < 13; z++) { const y = -Math.floor(z * 0.42); v.set(x, y, z, Math.floor(x / 4) % 2 ? A : B); if (z === 12) { v.set(x, y - 1, z, Math.floor(x / 4) % 2 ? A : B); if (x % 4 < 3) v.set(x, y - 2, z, Math.floor(x / 4) % 2 ? A : B); } } return v; };
  const palmVox = () => { const v = new Vox(); let x = 0; for (let y = 0; y < 44; y++) { x = Math.round(Math.sin(y / 44 * 1.5) * 4); const r = y < 3 ? 2.4 : 1.6; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b <= r * r) v.set(x + a, y, b, y % 4 === 0 ? "#7a5c36" : pick(["#94744a", "#8a6a40"], a, y, b)); }
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + 0.2, L = 17; for (let s = 1; s <= L; s++) { const px = x + Math.cos(a) * s, pz = Math.sin(a) * s, py = 44 + Math.round(3.2 * Math.sin(s / L * 2.6) - (s / L) ** 2 * 7), w = s < 3 ? 0 : s > L - 3 ? 1 : 2; for (let q = -w; q <= w; q++) v.set(Math.round(px - Math.sin(a) * q), py - Math.abs(q), Math.round(pz + Math.cos(a) * q), pick(["#4f8a3a", "#5c9a44", "#447a32"], s, q, k)); } } return v; };
  const templeVox = () => { const v = new Vox(), W = ["#f8f1de", "#f0e6cc"], b = (x0, x1, y0, y1, z0, z1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || y === y1 || z === z1) v.set(x, y, z, typeof c === "string" ? c : pick(c, x >> 1, y, z)); };
    b(-34, 34, 0, 9, -12, 0, ["#e2d2a8", "#dac898"]); for (let x = -34; x <= 34; x += 3) { v.set(x, 10, 0, "#e2d2a8"); v.set(x + 1, 10, 0, "#e2d2a8"); }
    b(-13, 13, 10, 24, -12, -5, W); b(-9, 9, 25, 31, -12, -6, W); for (let x = -10; x <= 10; x++) v.set(x, 32, -5, "#dca83a"); for (let x = -9; x <= 9; x += 2) v.set(x, 33, -5, "#e8bc50"); for (let x = -14; x <= 14; x++) v.set(x, 25, -4, "#dca83a");
    for (const x of [-10, -6, 6, 10]) for (let y = 11; y <= 23; y++) v.set(x, y, -4, "#fffaf0"); for (let x = -3; x <= 3; x++) for (let y = 11; y <= 21; y++) v.set(x, y, -4, Math.abs(x) === 3 || y === 21 ? "#dca83a" : "#7a5a30"); return v; };

  SETS["jerusalem-square"] = function (THREE, scene) {
    scene.background = new THREE.Color("#9accf0"); scene.fog = new THREE.Fog("#d6e8f2", 15, 46);
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-c", from: [6, 3.9, -4.5], to: [-6, 4.3, -5], first: 4, every: 19 }]) : () => {};
    const put = (vox, size, x, y, z, ry = 0, o = {}) => { const m = vox.mesh(THREE, size, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    // worn paving stones, each its own shade and a little joint between
    const pave = new Vox(), PV = ["#cdbb94", "#c4b189", "#d6c5a0", "#bca97f"];
    for (let x = -72; x < 72; x++) for (let z = -46; z < 62; z++) { const r = Math.floor((z + 60) / 7), sx = x + 200 + (r % 2) * 5 + Math.floor(hash(r, 9) * 4), jt = (z + 60) % 7 === 0 || sx % 10 === 0; pave.set(x, 0, z, jt ? "#a8966e" : hash(x, 3, z) < 0.04 ? "#b4a078" : PV[Math.floor(hash(Math.floor(sx / 10), r) * 4)]); }
    const pm = put(pave, 0.1, 0, -0.1, 0, 0, { shadow: false }); pm.receiveShadow = true;
    // the city's ground goes on behind and beside the houses, up to the hill: no sky under them (his note, Dec 23)
    const lots = new Vox(); for (let x = -56; x < 56; x++) for (let z = -52; z < 14; z++) if (z < -10 || Math.abs(x + 0.5) > 17) lots.set(x, 0, z, hash(x >> 1, 7, z >> 1) < 0.12 ? "#a9b083" : PV[Math.floor(hash(x >> 1, 5, z >> 1) * 4)]);
    put(lots, 0.42, 0, -0.44, 0, 0, { shadow: false }).receiveShadow = true;
    // the house: its door at the top of the steps, the arched windows of the upper room above it
    const B = 0.08, HW = 66, HX = -HW * B / 2, HZ = -3.55, TOP = 0.54;
    put(houseVox(HW, 44, 12, [[27, 7, 12, 19, true, "door"], [8, 28, 8, 11, true], [29, 29, 8, 11, true], [50, 28, 8, 11, true], [6, 9, 8, 8, false, "lattice"], [52, 9, 8, 8, false, "lattice"]], 1), B, HX, 0, HZ);
    const cloth = new Vox(); [[8, 28], [29, 29], [50, 28]].forEach(([x, y], i) => { for (const a of [0, 1, 6, 7]) for (let k = 0; k < 10; k++) cloth.set(x + a, y + k, -1, k === 1 ? ["#a8423a", "#c08a3a", "#3f6a8a"][i] : "#e9dcc0"); }); put(cloth, B, HX, 0, HZ, 0, { shadow: false });   // the same curtains as inside
    const step = new Vox(); for (let k = 0; k < 3; k++) for (let x = -39 - k * 4; x < 39 + k * 4; x++) for (let z = 0; z < 20 + k * 5; z++) for (let y = 0; y < 3; y++) if (y === 2 || z >= 18 + k * 5 || x < -37 - k * 4 || x > 36 + k * 4) step.set(x, 6 - k * 3 + y, z, (x + 200 + k * 5) % 12 === 0 || y === 0 ? "#b8a478" : pick(LIME, Math.floor((x + 200 + k * 5) / 12), k, 4));
    put(step, 0.06, 0, 0, HZ + 0.02);
    // neighbours on both sides, turned a little toward the square
    put(houseVox(34, 33, 24, [[12, 0, 10, 17, true, "door"], [4, 20, 6, 8, true], [24, 20, 6, 8, true]], 2), B, -6.35, -0.006, -3.3, 0.5);   // their threshold a hair under the paving: level with it, it flickered (Dec 27)
    put(houseVox(34, 30, 24, [[12, 0, 10, 17, true, "door"], [4, 19, 6, 7, false, "lattice"], [24, 19, 6, 7, true]], 3), B, 4.0, -0.006, -4.6, -0.5);
    put(awningVox("#a8423a", "#efe2c4"), B, -5.55, 1.62, -3.6, 0.5); put(awningVox("#3f6a8a", "#efe2c4"), B, 4.55, 1.62, -4.3, -0.5);
    [[-2.95, -2.75, 0, 0.034], [3.0, -2.8, 1, 0.034], [-4.3, -2.55, 2, 0.044], [4.4, -3.1, 0, 0.04]].forEach(([x, z, s, k], i) => put(i < 2 ? plantVox() : jarVox(s), k, x, 0, z, s));
    put(palmVox(), 0.092, -3.35, 0, -5.5); put(palmVox(), 0.08, 3.25, 0, -5.9, 2.2);
    // behind: roofs stepping up the hill, and the Temple shining over them
    for (let i = 0; i < 12; i++) { const w = 20 + Math.floor(hash(i, 1) * 12), h = 26 + Math.floor(hash(i, 2) * 14); put(houseVox(w, h, 3, [[5, h - 14, 4, 6, true], [w - 9, h - 13, 4, 6, true]], 10 + i), 0.08, -11 + i * 1.95 - w * 0.04, (i % 2) * 0.35, -7.4 - (i % 3) * 0.9, 0, { shadow: false }); }
    put(templeVox(), 0.074, 7.6, 2.15, -14, 0, { shadow: false }).receiveShadow = false;
    const hill = new Vox(); for (let x = -60; x <= 60; x++) { const h = Math.round(9 + Math.sin(x * 0.08 + 1) * 3 + Math.sin(x * 0.21) * 1.4); for (let y = 0; y <= h; y++) hill.set(x, y, 0, y > h - 2 ? "#a9bb8c" : "#b6b490"); } put(hill, 0.42, 0, -0.4, -22, 0, { shadow: false });
    for (let i = 0; i < 6; i++) { const c = new Vox(); for (const [bx, by, r] of [[0, 0, 4], [-5, -1, 3], [5, -1, 3.2], [2, 2, 3]]) for (let x = -5; x <= 5; x++) for (let y = -3; y <= 4; y++) for (let z = -3; z <= 3; z++) if (x * x + y * y * 1.4 + z * z * 1.6 <= r * r) c.set(Math.round(bx + x), by + y, z, y < -1 ? "#dfe8f4" : "#ffffff"); put(c, 0.17, -12 + i * 4.9, 7.6 + hash(i, 8) * 1.8, -20, 0, { shadow: false, mat: { emissive: new THREE.Color("#6a7080") } }); }
    scene.add(new THREE.HemisphereLight("#eef4ff", "#b8a47c", 0.72));
    const key = new THREE.DirectionalLight("#fff0d2", 0.52); key.position.set(1.8, 11, 4.6); key.target.position.set(0, 0, -1); scene.add(key.target); key.castShadow = true;
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 24 }); scene.add(key);
    const face = (x, z) => -Math.sign(x) * (0.62 + hash(Math.round(x * 9), Math.round(z * 9)) * 0.22), side = [[2.56, -1.6], [3.75, -1.6], [1.36, 0.15], [2.42, -0.2], [2.55, 1.2], [1.62, 1.35]];
    return {
      marks: {
        peter: { pos: [0, TOP, HZ + 1.02], face: 0 },
        a1: { pos: [-0.88, TOP, HZ + 0.6], face: 0.12 }, a2: { pos: [0.88, TOP, HZ + 0.6], face: -0.12 }, a3: { pos: [-2.0, TOP, HZ + 0.66], face: 0.25 }, a4: { pos: [2.0, TOP, HZ + 0.66], face: -0.25 },
        ...Object.fromEntries(side.flatMap(([x, z], i) => [[`l${i + 1}`, { pos: [-x, 0, z], face: face(-x, z) }], [`r${i + 1}`, { pos: [x + 0.06, 0, z - 0.1], face: face(x, z) }]])),
      },
      solids: [[-2.95, -2.75, 0.4, 0.4, 0.6], [3.0, -2.8, 0.4, 0.4, 0.6]], solidNames: ["a flower pot", "a flower pot"],
      shots: {
        wide: { pos: [0.2, 4.1, 6.5], look: [0, 0.75, -1.3] },
        friends: { pos: [0.1, 1.85, 1.75], look: [0, 1.8, -2.9] },             // Peter and his four friends whole, under the quote card
      },
      tick(t, idle) { beasts(idle); },
    };
  };

  // ───────── the gift today, East and West ─────────
  /** A soft shaft of light from above onto a spot. */
  const shaft = (THREE, scene, [x, y, z]) => {
    const mat = new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 vUv; varying vec3 n; varying vec3 e; void main(){ vUv = uv; n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); e = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform float amt; varying vec2 vUv; varying vec3 n; varying vec3 e; void main(){ float r = pow(abs(dot(normalize(n), normalize(e))), 1.6); float a = amt * r * smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y)); gl_FragColor = vec4(vec3(1.0, 0.9, 0.62) * a, a); }" });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.95, 3.0, 28, 1, true), mat); m.position.set(x, y + 1.2, z); m.renderOrder = 4; m.userData.ignoreBounds = true; scene.add(m);
    const l = new THREE.PointLight("#ffe0a0", 0, 3.2, 1.3); l.position.set(x, y + 1.3, z + 0.7); scene.add(l);
    return (k, idle) => { m.visible = k > 0.01; mat.uniforms.amt.value = k * (0.3 + 0.03 * Math.sin(idle * 1.4)); l.intensity = k * 0.35; };
  };
  SETS["chrismation-church"] = function (THREE, scene, opts) {
    const base = SETS["east-baptism"](THREE, scene, opts), fill = new THREE.PointLight("#fff0dc", 0.42, 7, 1.1), glowOn = shaft(THREE, scene, [0.42, 0.7, 0.95]); let k = 0;
    const baby = new THREE.Group(), m = babyVox().mesh(THREE, 0.025, { mat: { emissive: new THREE.Color("#2c2a26") } }); m.rotation.z = -0.2; m.position.set(-0.15, 0.17, 0.29); baby.add(m); scene.add(baby); baby.position.set(0, -9, 0);
    baby.userData.box = new THREE.Vector3(0.8, 0.3, 0.26); baby.userData.grip = [0, -0.06, 0.02];
    fill.position.set(0, 2.3, 3.6); scene.add(fill);                          // their faces, and the baby's
    return { ...base, held: { ...base.held, baby },
      marks: { ...base.marks, "priest-oil": { pos: [-0.67, 0, 1.2], face: 1.15 }, holder: { pos: [0.42, 0, 0.95], face: -0.1 }, "kin-l": { pos: [-1.75, 0, 0.45], face: 0.45 }, "kin-r": { pos: [1.55, 0, 0.6], face: -0.45 }, "kin-2l": { pos: [-2.6, 0, 0.0], face: 0.6 }, "kin-2r": { pos: [2.35, 0, 0.75], face: -0.6 } },
      shots: { ...base.shots, oil: { pos: [0.02, 2.2, 5.4], look: [0, 0.7, 0.5] } },
      parts: { ...base.parts, "gift.light": { fade: 1.8, set(v) { k = smooth(v); } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); glowOn(k, idle); },
    };
  };
  SETS["confirmation-church"] = function (THREE, scene, opts) {
    const base = SETS["latin-confirmation"](THREE, scene, opts), glowOn = shaft(THREE, scene, [0.5, 0.7, 0.0]); let k = 0;
    // room before the steps for the bishop and the families: the pews are cleared away
    const row = (x, z) => Math.abs(x) > 0.38 && Math.abs(x) < 2.35 && z > 0.1 && z < 2.8;
    for (const o of [...scene.children]) if (o.isMesh && o.geometry.type === "BoxGeometry" && row(o.position.x, o.position.z) && o.position.y > 0.2 && o.position.y < 0.8) scene.remove(o);
    const keep = base.solids.map((q, i) => !(base.solidNames[i] === "a pew" && row(q[0], q[1])));
    return { ...base,
      marks: { ...base.marks, bishop: { pos: [-0.5, 0, -0.1], face: 1.15 }, candidate: { pos: [0.66, 0, 0.0], face: -0.8 }, sponsor: { pos: [1.62, 0, -0.38], face: -0.45 }, "next-1": { pos: [-1.6, 0, -0.35], face: 0.5 } },
      shots: { ...base.shots, seal: { pos: [0.0, 2.1, 4.3], look: [0, 0.72, -0.4] } },
      solids: base.solids.filter((_, i) => keep[i]), solidNames: base.solidNames.filter((_, i) => keep[i]),
      parts: { ...base.parts, "gift.light-west": { fade: 1.8, set(v) { k = smooth(v); } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); glowOn(k, idle); },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
