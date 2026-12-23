// Places used again and again (his plan, Dec 19, 2026: build the scenes many lessons share, once). Loaded after
// core.js, latin.js and east.js. Code-made (places and props: his rule allows that; the people are his).
//
// The two churches, set up for the sacraments (each wraps the church, so every mark and shot of the church still works):
//   SETS["latin-confession"]    a wooden confessional on the right wall. Marks: penitent, confessor, waiting. Shot: confessional.
//                               Part `confession.light`: the little lamp over the priest's door.
//   SETS["latin-wedding"]       two kneelers before the sanctuary steps, a white runner, flowers on the pews, the rings on
//                               a cushion. Marks: bride, groom, wed-priest, witness-l, witness-r. Shots: wedding, couple.
//   SETS["latin-confirmation"]  the chrism on a small table at the steps. Marks: bishop, candidate, sponsor. Shot: chrism.
//   SETS["east-baptism"]        the brass font before the tetrapod, three candles on its rim. Marks: priest-font,
//                               godparent, parent-l, parent-r. Shots: font, font-wide. Part `font.water`.
//   SETS["east-confession"]     a stand with the Gospel book and the cross, before the icon of Christ (right of the royal doors). Marks: penitent, confessor.
//                               Shot: confession.
//   SETS["east-crowning"]       the white cloth before the tetrapod and a small table with the two crowns. Marks: bride,
//                               groom, wed-priest, crowns. Shots: crowning, couple. Put PROPS["east-crowns"] at mark
//                               `crowns`: tap `crowns`; part `lift` raises them over the couple's heads.
// (Baptism in the Latin church is already SETS.font, in believe.js.)
//   PROPS["holy-oil"]           a little vessel of holy oil on its dish (`kind: chrism` gold, `kind: sick` silver); can be held.
//   PROPS["baptism-candle"]     the baptismal candle, lit (`lit: false`: unlit until part `flame` is lit); can be held.
//   PROPS["sick-blanket"]       the covers of a sick-bed over someone lying in it (`lie: true`): at the same mark as
//                               the sleeper (SETS["family-bedroom"] with `bed: single`). As a .vox on his Drawings checklist.
// People who stand right at a piece touch it on purpose: list them in the lesson's `touch:` (the king and the throne,
// the priest in the confessional, the couple and their kneelers, the priest and the altar).
//
//   SETS["throne-hall"]         a king's or emperor's hall: columns, a carpet, a dais of three steps with the throne,
//                               banners, fire bowls, high windows. Options: `style` (roman: marble and purple; castle:
//                               grey stone and timber), `color` (the banners), `council: true` (benches down both sides,
//                               for a council of bishops). Marks: king, advisor-l, advisor-r, guard-l, guard-r, herald,
//                               visitor, visitor-l, visitor-r, hall, door, bench-l1…l4, bench-r1…r4. Shots: wide, throne,
//                               visitor, side, council.
(function (root) {
  "use strict";
  const { SETS, PROPS } = root.LessonCore;

  // The covers of a sick-bed, over someone lying in it (`lie: true`): put it at the same mark as the sleeper (the set's
  // `bed`), with the same face. From the chest down to the foot of the bed: a wool blanket that rises over the body and
  // the feet and hangs over both sides, a white sheet turned down at the top. Made for the tall people (1.2 long, one
  // block 1.2 / 43) in SETS["family-bedroom"] with `bed: single`; another bed: `half` (blocks from the middle to the
  // bed's edge, 16) and `foot` (blocks from the feet to the bed's end, 16); `colors: [wool, band]`.
  // On his Drawings checklist (lesson-sick-blanket).
  const blanketVox = (wool = "#7a2b2e", band = "#c9a35a", half = 16, foot = 16) => {
    const v = new root.LessonCore.Vox(), SHEET = "#f4f0e6", W2 = "#74282b", W3 = "#802f30", HANG = 5, Z0 = -29;
    // the sleeper under it, in blocks: [half width, first row, last row, how high he lies]: chest and arms, legs, toes
    const BODY = [[8, -34, -20, 4], [6, -19, -3, 4], [5, -2, -1, 6]];
    const inBody = (x, y, z) => BODY.some(([w, z0, z1, h]) => Math.abs(x + 0.5) <= w && z >= z0 && z <= z1 && y < h);
    // how high the covers lie: over him and one block round him, then falling away like cloth to the flat of the bed
    // (steeply at the sides of the feet, gently down the bed: a soft ridge, not a little pyramid)
    const top = (x, z) => Math.max(0, Math.round(Math.max(...BODY.map(([w, z0, z1, h], i) => h - Math.hypot(Math.max(0, Math.abs(x + 0.5) - w - 1) * (i === 2 ? 2 : 1), Math.max(0, z0 - 1 - z, z - z1 - 1))))));
    for (let z = Z0; z <= foot; z++) for (let x = -half; x < half; x++) {
      const side = x === -half || x === half - 1, t = side ? 0 : top(x, z), fold = z <= Z0 + 3;
      const h = ((x * 7 + z * 13) % 5 + 5) % 5, c = fold ? SHEET : (z >= foot - 6 && z <= foot - 5) || z === foot - 2 ? band : h === 0 ? W2 : h === 3 ? W3 : wool;
      for (let y = side ? -HANG : 0; y <= t; y++) if (!inBody(x, y, z)) v.set(x, y, z, y === -HANG ? band : c);
      if (fold && !side) v.set(x, t + 1, z, z === Z0 + 3 ? "#e4dfd2" : SHEET);   // the sheet lies doubled over the blanket's edge
    }
    return v;
  };
  PROPS["sick-blanket"] = function (THREE, { spec = {} } = {}) {
    const group = new THREE.Group(), c = spec.colors || [];
    group.add(blanketVox(c[0], c[1], spec.half, spec.foot).mesh(THREE, spec.size ?? 1.2 / 43));
    return { group };
  };
  PROPS["sick-blanket"].vox = () => blanketVox();

  // A vessel of holy oil: a little silver stock with a domed lid and a cross, a gold band round it, on its dish.
  // `kind: chrism` (default; gold), `kind: sick` (silver, the oil of the sick). It can be held (`holds: { oil: priest }`).
  // On his Drawings checklist (lesson-holy-oil).
  const oilVox = (kind = "chrism") => {
    const v = new root.LessonCore.Vox(), gold = kind !== "sick", M = gold ? "#d2a84a" : "#cfd5dc", B = gold ? "#f0e6c8" : "#c9a24a", X = gold ? "#8a2a2a" : "#7a5a1e";
    const shade = (c, x, z, r) => { const k = 0.82 + 0.26 * Math.max(0, (-x + z) / (r * 1.5)); const n = parseInt(c.slice(1), 16); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((u) => Math.min(255, Math.round(u * k)).toString(16).padStart(2, "0")).join(""); };
    const disc = (y, r, c, hollow) => { for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) { const d = Math.hypot(x, z); if (d <= r + 0.25 && !(hollow && d < r - 1.3)) v.set(x, y, z, shade(typeof c === "function" ? c(x, z) : c, x, z, r)); } };
    disc(0, 6.4, (x, z) => (Math.hypot(x, z) > 5.2 ? B : M)); disc(1, 6.4, B, true);                 // the dish and its rim
    disc(1, 3.6, M); for (let y = 2; y <= 9; y++) disc(y, 3.2, y === 5 || y === 6 ? B : M);          // the foot, the body with its band
    for (const [x, y] of [[0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [-1, 6], [1, 6]]) v.set(x, y, 3, X);   // a cross on the front
    disc(10, 3.6, B); disc(11, 3.0, M); disc(12, 2.2, M); disc(13, 1.2, M);                          // the shoulder ring and the lid
    for (let y = 14; y <= 17; y++) v.set(0, y, 0, B); v.set(-1, 16, 0, B); v.set(1, 16, 0, B);       // the cross on the lid
    return v;
  };
  PROPS["holy-oil"] = function (THREE, { spec = {} } = {}) {
    const group = new THREE.Group(), V = spec.size ?? 0.009;
    const m = oilVox(spec.kind).mesh(THREE, V, { mat: { emissive: new THREE.Color("#2a2210") } }); m.position.set(-V / 2, 0, -V / 2); group.add(m);
    group.userData.grip = [0, -0.012, 0.02];
    return { group };
  };
  PROPS["holy-oil"].vox = () => oilVox();

  // The baptismal candle: a tall white candle with gold bands and a red cross, lit (its flame flickers and glows).
  // It can be held (`holds: { candle: godfather }`): the fist goes round its lower end. `lit: false`: not lit yet.
  // On his Drawings checklist (lesson-baptism-candle).
  const baptismCandleVox = () => {
    const v = new root.LessonCore.Vox(), W = "#f7f2e6", W2 = "#e9e2d0", G = "#c9a24a", R = "#a8262e";
    for (let y = 0; y <= 23; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) v.set(x, y, z, y === 3 || y === 15 ? G : x === -1 || z === -1 ? W2 : W);
    for (const [x, y] of [[0, 7], [0, 8], [0, 9], [0, 10], [0, 11], [0, 12], [-1, 10], [1, 10]]) v.set(x, y, 1, R);   // the cross
    for (const [x, z] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) v.m.delete(`${x},23,${z}`);              // the top, melted round
    v.set(0, 24, 0, "#3a2a1a");
    return v;
  };
  const candleFlame = () => { const v = new root.LessonCore.Vox(); for (const [x, y, z, c] of [[0, 0, 0, "#ff9a2a"], [-1, 0, 0, "#ffb347"], [1, 0, 0, "#ffb347"], [0, 0, -1, "#ffb347"], [0, 0, 1, "#ffb347"], [0, 1, 0, "#ffc860"], [0, 2, 0, "#ffe08a"], [0, 3, 0, "#fff6d0"]]) v.set(x, y, z, c); return v; };
  PROPS["baptism-candle"] = function (THREE, { glow, spec = {} } = {}) {
    const group = new THREE.Group(), V = spec.size ?? 0.012, lit = spec.lit !== false;
    const m = baptismCandleVox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#3a3020") } }); m.position.set(-V / 2, 0, -V / 2); group.add(m);
    const f = candleFlame().mesh(THREE, V, { material: new THREE.MeshBasicMaterial({ color: 0xffffff }) }); f.position.set(-V / 2, 25 * V, -V / 2); f.castShadow = false; group.add(f);
    const halo = glow ? glow("#ffb95e", 0.5) : null; if (halo) { halo.position.set(0, 26.5 * V, 0); group.add(halo); }
    const light = new THREE.PointLight("#ffc070", 0, 2.2, 1.6); light.position.set(0, 27 * V, 0); group.add(light);
    group.userData.grip = [0, -7 * V, 0.01];                              // the fist round its lower end
    let on = lit ? 1 : 0;
    const show = (idle = 0) => { f.visible = on > 0.02; f.scale.set(1, on * (1 + Math.sin(idle * 11) * 0.12), 1); if (halo) { halo.visible = on > 0.02; halo.material.uniforms.amt.value = on * (0.8 + Math.sin(idle * 7.3) * 0.08); } light.intensity = on * 0.5; };
    show(0);
    return { group, tick(t, idle) { show(idle); }, parts: { flame: { fade: 0.8, set(k) { on = lit ? 1 : k; } } } };
  };
  PROPS["baptism-candle"].vox = () => { const v = baptismCandleVox(); for (const [x, y, z, c] of candleFlame().m.values()) v.set(x, y + 25, z, c); return v; };
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  // boxes into a group (a scene is one too). `recv: false` for walls: they take no shadows (docs/lesson-fixes.md)
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
    m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  const GOLD = "#d4a436", GOLD2 = "#b8892a", WOOD = "#7a4e2c", WOOD2 = "#5e3a1e", WOOD3 = "#8a5a32", WHITE = "#f4efe2";
  const flameOf = (THREE, box, x, y, z) => box(0.03, 0.06, 0.03, "#ffb347", x, y, z, { cast: false, emissive: new THREE.Color("#ff9a2a") });
  // a vase of flowers (white and one color)
  const flowers = (box, x, y, z, color = "#e8a0b0") => {
    box(0.12, 0.16, 0.12, "#d8d0c0", x, y + 0.08, z);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; box(0.07, 0.07, 0.07, i % 2 ? "#ffffff" : color, x + Math.cos(a) * 0.08, y + 0.24 + (i % 3) * 0.03, z + Math.sin(a) * 0.08, { cast: false }); }
    box(0.08, 0.1, 0.08, "#4a7a3a", x, y + 0.2, z, { cast: false });
  };
  // a small table under a white cloth
  const clothTable = (box, x, y, z, w = 0.5, d = 0.4, h = 0.75) => {
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, h, 0.05, WOOD2, x + dx * (w / 2 - 0.04), y + h / 2, z + dz * (d / 2 - 0.04));
    box(w, 0.04, d, WOOD, x, y + h, z); box(w + 0.04, 0.02, d + 0.04, WHITE, x, y + h + 0.03, z, { cast: false });
    box(w + 0.04, 0.18, 0.012, WHITE, x, y + h - 0.06, z + d / 2 + 0.022, { cast: false });
  };

  // ───────── the Latin church, set up for the sacraments ─────────
  const LP = 0.3;                                                       // the sanctuary platform's height (latin.js)

  SETS["latin-confession"] = function (THREE, scene, opts = {}) {
    const base = SETS["latin-church"](THREE, scene, { season: "violet", ...opts });
    // the confessional: three bays of dark wood against the right wall, between the two windows; the priest's bay in
    // the middle behind a half door, a kneeler and a curtain in each side bay, a cross on top
    const g = new THREE.Group(); g.position.set(3.42, 0, 1.5); g.rotation.y = -Math.PI / 2; scene.add(g);
    const box = boxer(THREE, g), W = 1.86, D = 0.9, H = 2.05, B = W / 3;
    box(W + 0.1, 0.08, D + 0.06, WOOD2, 0, 0.04, 0);                                  // the plinth
    box(W, H, 0.06, WOOD2, 0, H / 2 + 0.08, -D / 2 + 0.03);                           // the back
    for (const x of [-W / 2, -B / 2, B / 2, W / 2]) box(0.07, H, D, WOOD, x + (x < 0 ? 0.035 : -0.035), H / 2 + 0.08, 0);   // sides and the two walls between
    box(W + 0.12, 0.1, D + 0.08, WOOD2, 0, H + 0.13, 0);                              // the cornice
    box(B + 0.2, 0.26, D * 0.6, WOOD, 0, H + 0.31, 0); box(B - 0.05, 0.14, D * 0.5, WOOD3, 0, H + 0.51, 0);   // a raised top over the priest's bay
    box(0.06, 0.34, 0.06, GOLD, 0, H + 0.75, 0); box(0.22, 0.06, 0.06, GOLD, 0, H + 0.8, 0.001);              // the cross
    box(B - 0.09, 0.95, 0.05, WOOD3, 0, 0.08 + 0.475, D / 2 - 0.03);                  // the priest's half door, with a panel
    box(B - 0.25, 0.6, 0.02, WOOD, 0, 0.6, D / 2 + 0.002, { cast: false });
    box(B - 0.09, 0.2, 0.03, "#5b2a86", 0, H - 0.07, D / 2 - 0.05, { cast: false });  // a violet valance over it
    box(B - 0.09, H - 0.1, 0.02, "#2a1c14", 0, H / 2 + 0.1, -0.1, { cast: false, recv: false });   // the dark inside
    for (const sx of [-1, 1]) {
      box(B - 0.09, 0.14, 0.3, WOOD3, sx * B, 0.15, 0.12);                             // the kneeler
      box(B - 0.09, 0.03, 0.2, "#8a2a32", sx * B, 0.235, 0.12, { cast: false });       // its red pad
      box(0.02, 0.3, 0.3, "#c8b890", sx * (B / 2 + 0.036), 1.15, 0.05, { cast: false });   // the grille the penitent speaks through
      box(0.26, H - 0.3, 0.03, "#5b2a86", sx * (B + B / 2 - 0.2), H / 2 + 0.2, D / 2 - 0.05, { cast: false });   // the curtain, drawn to the side
      box(B - 0.09, 0.14, 0.03, "#5b2a86", sx * B, H + 0.0, D / 2 - 0.05, { cast: false });
      box(B - 0.09, H - 0.1, 0.02, "#3a2a1e", sx * B, H / 2 + 0.1, -D / 2 + 0.07, { cast: false, recv: false });
    }
    const lamp = box(0.09, 0.09, 0.05, "#3a8a4a", 0, H + 0.02, D / 2 + 0.03, { cast: false, emissive: new THREE.Color("#2fbf5a"), emissiveIntensity: 0.9 });
    const glow = new THREE.PointLight("#ffd8a0", 0.5, 3, 1.4); glow.position.set(2.6, 1.6, 1.5); scene.add(glow);
    glow.userData.fill = true;   // only there to light the priest's face: Caravaggio light turns it far down (core.js), or he comes out white
    return {
      ...base,
      marks: {
        ...base.marks,
        penitent: { pos: [2.55, 0, 2.12], face: Math.PI / 2 },             // at the near side bay, facing the grille
        confessor: { pos: [3.42, 0.08, 1.5], face: -Math.PI / 2 },         // the priest, in his bay
        waiting: { pos: [2.35, 0, 0.75], face: Math.PI },                  // the next one, praying in the pew
      },
      shots: { ...base.shots, confessional: { pos: [-0.9, 2.2, 2.9], look: [3.3, 0.95, 1.4] }, "confessional-wide": { pos: [-2.6, 2.3, 2.6], look: [3.2, 0.9, 1.3] } },
      solids: [...base.solids, [3.42, 1.5, 0.9, 1.9, 2.1]], solidNames: [...base.solidNames, "the confessional"],
      parts: { ...(base.parts || {}), "confession.light": { fade: 0.4, set(k) { lamp.material.color.set(k > 0.5 ? "#b0222c" : "#3a8a4a"); lamp.material.emissive.set(k > 0.5 ? "#e02030" : "#2fbf5a"); } } },
    };
  };

  SETS["latin-wedding"] = function (THREE, scene, opts = {}) {
    const base = SETS["latin-church"](THREE, scene, { season: "white", ...opts });
    const box = boxer(THREE, scene);
    box(0.78, 0.012, 5.4, "#cfc8b8", 0, 0.006, 1.6, { cast: false });                     // a white runner down the aisle
    for (const sx of [-1, 1]) {                                                       // a kneeler for each, before the steps
      const x = sx * 0.66, z = -1.2;
      box(0.7, 0.1, 0.26, WOOD3, x, 0.05, z + 0.12); box(0.66, 0.035, 0.22, WHITE, x, 0.117, z + 0.12, { cast: false });
      for (const e of [-1, 1]) box(0.05, 0.62, 0.05, WOOD2, x + e * 0.31, 0.31, z - 0.06);
      box(0.7, 0.05, 0.14, WOOD, x, 0.64, z - 0.06);
    }
    for (const z of [0.2, 1.3, 2.4]) for (const sx of [-1, 1]) {                       // white bows and flowers on the pew ends
      box(0.1, 0.1, 0.06, "#ffffff", sx * 0.4, 0.62, z - 0.24, { cast: false }); box(0.05, 0.2, 0.04, "#ffffff", sx * 0.4, 0.5, z - 0.245, { cast: false });
      box(0.07, 0.07, 0.05, "#e8a0b0", sx * 0.4, 0.69, z - 0.24, { cast: false });
    }
    flowers(box, -0.62, LP + 0.65, -2.6, "#e8a0b0"); flowers(box, 0.62, LP + 0.65, -2.6, "#e8a0b0");   // on the altar
    for (const sx of [-1, 1]) { box(0.2, 0.7, 0.2, "#e6dccb", sx * 2.9, 0.35, -1.2); flowers(box, sx * 2.9, 0.7, -1.2, "#f0d060"); }   // two stands of flowers
    clothTable(box, 1.45, 0, -1.2, 0.4, 0.34, 0.7);                                   // the rings on a cushion
    box(0.2, 0.06, 0.18, "#8a2a32", 1.45, 0.77, -1.2); for (const dx of [-0.04, 0.04]) box(0.045, 0.02, 0.045, GOLD, 1.45 + dx, 0.81, -1.2, { cast: false, emissive: new THREE.Color("#6a4a08") });
    return {
      ...base,
      marks: {
        ...base.marks,
        bride: { pos: [-0.66, 0, -0.62], face: Math.PI }, groom: { pos: [0.66, 0, -0.62], face: Math.PI },
        "wed-priest": { pos: [0, LP, -2.12], face: 0 },                    // at the top of the steps, facing them
        "witness-l": { pos: [-1.95, 0, -0.75], face: 2.6 }, "witness-r": { pos: [1.95, 0, -0.75], face: -2.6 },
      },
      shots: { ...base.shots, wedding: { pos: [0.3, 2.9, 3.4], look: [0, 0.8, -1.6] }, couple: { pos: [0.0, 3.1, -2.7], look: [0, 0.6, -0.6] }, vows: { pos: [0.0, 2.3, -2.25], look: [0, 0.62, -0.5] }, rings: { pos: [0.9, 1.2, -0.3], look: [1.45, 0.8, -1.2] } },
      solids: [...base.solids, [-0.66, -1.2, 0.7, 0.3, 0.65], [0.66, -1.2, 0.7, 0.3, 0.65], [1.45, -1.2, 0.4, 0.34, 0.8], [-2.9, -1.2, 0.3, 0.3, 1.0], [2.9, -1.2, 0.3, 0.3, 1.0]],
      solidNames: [...base.solidNames, "a kneeler", "a kneeler", "the rings' table", "the flowers", "the flowers"],
    };
  };

  SETS["latin-confirmation"] = function (THREE, scene, opts = {}) {
    const base = SETS["latin-church"](THREE, scene, { season: "red", ...opts });
    const box = boxer(THREE, scene);
    clothTable(box, 1.3, 0, -1.15, 0.5, 0.36, 0.72);                                  // the chrism: a silver vessel, a little dish, a towel
    box(0.11, 0.16, 0.11, "#c8ccd4", 1.2, 0.83, -1.15); box(0.07, 0.05, 0.07, "#a8acb4", 1.2, 0.935, -1.15); box(0.03, 0.06, 0.03, GOLD, 1.2, 0.99, -1.15);
    box(0.12, 0.03, 0.12, GOLD, 1.42, 0.765, -1.1); box(0.14, 0.02, 0.2, "#ffffff", 1.38, 0.76, -1.26, { cast: false, ry: 0.3 });
    return {
      ...base,
      marks: {
        ...base.marks,
        bishop: { pos: [0, 0, -1.2], face: 0 },                            // at the foot of the steps, facing the people
        candidate: { pos: [0, 0, -0.3], face: Math.PI }, sponsor: { pos: [-1.1, 0, -0.1], face: 2.7 },
      },
      shots: { ...base.shots, chrism: { pos: [2.4, 1.45, -0.3], look: [0.9, 0.8, -1.15] }, anointing: { pos: [0.4, 2.8, 2.6], look: [0, 0.8, -1.0] } },
      solids: [...base.solids, [1.3, -1.15, 0.5, 0.36, 0.8]], solidNames: [...base.solidNames, "the chrism table"],
    };
  };

  // ───────── the Byzantine church, set up for the holy mysteries ─────────
  SETS["east-baptism"] = function (THREE, scene, opts = {}) {
    const base = SETS["byzantine-church"](THREE, scene, opts);
    const box = boxer(THREE, scene), fx = 0, fz = -0.25;
    // the font: a deep brass basin on a stand with three feet, a cross on its front, three candles on the rim
    const brass = new THREE.MeshPhongMaterial({ color: "#c8a04a", emissive: "#4a3608", shininess: 70 });
    const cyl = (rt, rb, h, y, mat = brass, seg = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(fx, y, fz); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
    cyl(0.3, 0.34, 0.06, 0.03); cyl(0.09, 0.12, 0.32, 0.22); cyl(0.2, 0.09, 0.1, 0.43);
    cyl(0.46, 0.3, 0.44, 0.7); cyl(0.5, 0.5, 0.045, 0.94);
    cyl(0.42, 0.42, 0.01, 0.955, new THREE.MeshLambertMaterial({ color: "#2d608a" }));
    const pool = cyl(0.425, 0.425, 0.012, 0.968, new THREE.MeshLambertMaterial({ color: "#58ace8", emissive: new THREE.Color("#204868"), transparent: true, opacity: 0.78, depthWrite: false }), 20); pool.renderOrder = 2;
    const rip = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.18, 18), new THREE.MeshBasicMaterial({ color: "#eefbff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    rip.rotation.x = -Math.PI / 2; rip.position.set(fx, 0.98, fz); rip.renderOrder = 3; scene.add(rip);
    box(0.05, 0.2, 0.02, GOLD2, fx, 0.72, fz + 0.4, { cast: false }); box(0.14, 0.05, 0.02, GOLD2, fx, 0.75, fz + 0.401, { cast: false });
    const flames = [];
    for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3 + Math.PI; const x = fx + Math.cos(a) * 0.47, z = fz + Math.sin(a) * 0.47; box(0.035, 0.26, 0.035, "#fbf6ea", x, 1.09, z); flames.push(flameOf(THREE, box, x, 1.25, z)); }
    const fl = new THREE.PointLight("#ffd08a", 0.6, 3.5, 1.4); fl.position.set(fx, 1.5, fz + 0.3); scene.add(fl);
    clothTable(box, -1.35, 0, -1.1, 0.46, 0.36, 0.72);                                // the oil and the chrism, a white robe folded, a candle
    box(0.08, 0.12, 0.08, "#c8ccd4", -1.45, 0.81, -1.1); box(0.07, 0.1, 0.07, GOLD, -1.3, 0.8, -1.05); box(0.2, 0.05, 0.16, "#ffffff", -1.3, 0.775, -1.2, { cast: false });
    let water = 0;
    return {
      ...base,
      marks: {
        ...base.marks,
        "priest-font": { pos: [-1.1, 0, -0.2], face: Math.PI / 2 },         // beside the font, turned to it
        godparent: { pos: [1.1, 0, -0.2], face: -Math.PI / 2 },             // holding the child, across from the priest
        "parent-l": { pos: [-1.4, 0, 1.15], face: Math.PI }, "parent-r": { pos: [1.4, 0, 1.15], face: Math.PI },
      },
      shots: { ...base.shots, font: { pos: [0.3, 1.55, 1.9], look: [0, 0.95, -0.3] }, "font-wide": { pos: [0.5, 2.3, 3.6], look: [0, 0.9, -0.8] }, "font-water": { pos: [0.15, 1.7, 0.75], look: [0, 0.95, -0.25] } },
      solids: [...base.solids, [fx, fz, 0.95, 0.95, 1.0], [-1.35, -1.1, 0.46, 0.36, 0.8]], solidNames: [...base.solidNames, "the font", "the oils' table"],
      parts: { ...(base.parts || {}), "font.water": { fade: 1.4, set(k) { water = k; } } },
      tick(t, idle) {
        if (base.tick) base.tick(t, idle);
        flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 10 + i * 2) * 0.18; });
        pool.material.emissiveIntensity = 0.8 + Math.sin(idle * 2.2) * 0.2 + water * 0.8;
        const r = (idle * 0.6) % 1; rip.scale.setScalar(0.6 + r * 2.0); rip.material.opacity = water * (1 - r) * 0.8;
      },
    };
  };

  SETS["east-confession"] = function (THREE, scene, opts = {}) {
    const base = SETS["byzantine-church"](THREE, scene, opts);
    const box = boxer(THREE, scene), ax = 1.65, az = -1.2;   // before the icon of Christ, right of the royal doors (his note, Dec 19), this side of its candle stand
    // the stand (analogion) under a red and gold cloth, its top sloped, with the Gospel book and the blessing cross
    box(0.5, 0.95, 0.4, "#8a2a32", ax, 0.475, az); box(0.52, 0.06, 0.42, GOLD2, ax, 0.05, az + 0.001); box(0.52, 0.05, 0.42, GOLD2, ax, 0.9, az + 0.001);
    box(0.06, 0.34, 0.012, GOLD, ax, 0.5, az + 0.207, { cast: false }); box(0.2, 0.06, 0.012, GOLD, ax, 0.56, az + 0.208, { cast: false });
    box(0.56, 0.04, 0.46, WOOD2, ax, 1.02, az + 0.02, { rx: 0.32 }); box(0.6, 0.02, 0.5, "#8a2a32", ax, 1.045, az + 0.025, { rx: 0.32, cast: false });
    box(0.24, 0.05, 0.3, GOLD, ax - 0.1, 1.085, az + 0.03, { rx: 0.32 }); box(0.1, 0.012, 0.14, "#b0222c", ax - 0.1, 1.118, az + 0.04, { rx: 0.32, cast: false });   // the Gospel book
    box(0.05, 0.025, 0.24, "#d8dce4", ax + 0.16, 1.075, az + 0.03, { rx: 0.32 }); box(0.14, 0.025, 0.05, "#d8dce4", ax + 0.16, 1.09, az - 0.02, { rx: 0.32 });       // the cross
    box(0.04, 1.0, 0.04, GOLD2, ax - 0.55, 0.5, az - 0.1); box(0.12, 0.03, 0.12, GOLD2, ax - 0.55, 0.015, az - 0.1); box(0.035, 0.22, 0.035, "#fbf6ea", ax - 0.55, 1.11, az - 0.1);   // a candle beside it
    const f = flameOf(THREE, box, ax - 0.55, 1.25, az - 0.1);
    const l = new THREE.PointLight("#ffd08a", 0.5, 3, 1.4); l.position.set(ax - 0.3, 1.5, az + 0.4); scene.add(l);
    return {
      ...base,
      marks: {
        ...base.marks,
        penitent: { pos: [1.65, 0, -0.4], face: Math.PI },                 // before the stand, facing the icon of Christ
        confessor: { pos: [2.85, 0, -0.8], face: -1.15 },                  // the priest, standing beside, turned toward him (leave row1-c and row1-d empty)
      },
      shots: { ...base.shots, confession: { pos: [-0.3, 1.7, 1.3], look: [1.9, 0.95, -1.4] }, gospel: { pos: [1.2, 1.6, -0.1], look: [1.65, 1.0, -1.2] } },
      solids: [...base.solids, [ax, az, 0.55, 0.45, 1.1]], solidNames: [...base.solidNames, "the Gospel stand"],
      tick(t, idle) { if (base.tick) base.tick(t, idle); f.scale.y = 1 + Math.sin(idle * 10) * 0.18; },
    };
  };

  const CROWN_TABLE = [1.55, 0, -1.2], COUPLE = [[-0.66, -0.45], [0.66, -0.45]];
  SETS["east-crowning"] = function (THREE, scene, opts = {}) {
    const base = SETS["byzantine-church"](THREE, scene, opts);
    const box = boxer(THREE, scene);
    box(1.9, 0.012, 1.0, "#ffffff", 0, 0.006, -0.45, { cast: false }); box(1.7, 0.014, 0.8, "#f0c8d0", 0, 0.007, -0.45, { cast: false });   // the white cloth they stand on
    clothTable(box, CROWN_TABLE[0], 0, CROWN_TABLE[2], 0.5, 0.4, 0.72);
    box(0.4, 0.02, 0.3, GOLD2, CROWN_TABLE[0], 0.755, CROWN_TABLE[2]);                // a tray for the crowns
    box(0.1, 0.14, 0.1, GOLD, CROWN_TABLE[0] - 0.02, 0.83, CROWN_TABLE[2] - 0.12); box(0.14, 0.03, 0.14, GOLD2, CROWN_TABLE[0] - 0.02, 0.9, CROWN_TABLE[2] - 0.12);   // the common cup
    return {
      ...base,
      marks: {
        ...base.marks,
        bride: { pos: [COUPLE[0][0], 0, COUPLE[0][1]], face: Math.PI }, groom: { pos: [COUPLE[1][0], 0, COUPLE[1][1]], face: Math.PI },
        "wed-priest": { pos: [0, 0, -2.25], face: 0 },                     // beyond the tetrapod, before the royal doors, facing them
        crowns: { pos: [CROWN_TABLE[0], 0.77, CROWN_TABLE[2]] },
      },
      shots: { ...base.shots, crowning: { pos: [0.4, 2.7, 2.9], look: [0, 0.9, -1.0] }, couple: { pos: [-2.5, 1.7, -1.75], look: [0, 0.9, -0.55] }, "crowns-close": { pos: [0.6, 1.4, 0.2], look: [1.5, 0.85, -1.2] } },
      solids: [...base.solids, [CROWN_TABLE[0], CROWN_TABLE[2], 0.5, 0.4, 0.8]], solidNames: [...base.solidNames, "the crowns' table"],
    };
  };

  // The two wedding crowns. At mark `crowns` (the tray). Tap `crowns`; part `lift` carries them over the couple's heads.
  // For the tall people (their heads are higher and smaller): `over: 1.21, size: 0.78` on the prop's line.
  PROPS["east-crowns"] = function (THREE, { glow, spec = {} }) {
    const over = spec.over ?? 1.27, big = spec.size ?? 1.37;               // how high they end, and how big (1 = as made)
    const group = new THREE.Group();
    const gold = new THREE.MeshPhongMaterial({ color: GOLD, emissive: "#5a3e06", shininess: 80 }), red = new THREE.MeshLambertMaterial({ color: "#a8202c" });
    const crown = (i) => {
      const g = new THREE.Group(), R = 0.15;
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, k % 2 ? 0.1 : 0.14, 0.035), gold); m.position.set(Math.cos(a) * R, k % 2 ? 0.05 : 0.07, Math.sin(a) * R); m.rotation.y = -a + Math.PI / 2; m.castShadow = true; g.add(m); }
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.1, 10), red); cap.position.y = 0.1; g.add(cap);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.03), gold); c1.position.y = 0.2; g.add(c1);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.03), gold); c2.position.y = 0.21; g.add(c2);
      const sh = glow("#ffe08a", 0.7); sh.position.y = 0.12; g.add(sh);
      g.scale.setScalar(0.62); group.add(g);
      return { g, sh, rest: [(i ? 0.11 : -0.11), 0, 0.02] };
    };
    const crowns = [crown(0), crown(1)];
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.15; group.add(hit);
    const spot = new THREE.Object3D(); spot.position.set(0, 0.35, 0.1); group.add(spot);
    let lift = 0;
    const place = (idle) => crowns.forEach((c, i) => {
      const p = smooth(lift), [rx, ry, rz] = c.rest;
      const tx = COUPLE[i][0] - CROWN_TABLE[0], ty = over - 0.77, tz = COUPLE[i][1] - CROWN_TABLE[2];
      c.g.position.set(rx + (tx - rx) * p, ry + (ty - ry) * p + Math.sin(p * Math.PI) * 0.35 + (p > 0.99 ? Math.sin((idle || 0) * 1.6 + i) * 0.012 : 0), rz + (tz - rz) * p);
      c.g.scale.setScalar(0.62 + (big - 0.62) * p);                         // full size over their heads (his people's heads are big)
      c.sh.material.uniforms.amt.value = 0.15 + p * 0.5;
    });
    place(0);
    return { group, hits: { crowns: hit }, spots: { crowns: spot }, parts: { lift: { fade: 2.2, set(k, idle) { lift = k; place(idle); } } }, tick(t, idle) { place(idle); } };
  };

  // ───────── a throne hall ─────────
  const STYLES = {
    roman: { wall: "#e6dccb", wall2: "#d8ccb6", col: "#f2ece0", colBase: "#cfc4ae", floorA: "#e8dcc4", floorB: "#b89a72", step: "#ded2ba", carpet: "#6a2a7a", trim: GOLD, color: "#5b2a86", sky: "#bcd8f0", beam: null, light: "#fff2dc" },
    castle: { wall: "#9a948a", wall2: "#8a847a", col: "#a8a298", colBase: "#7e786e", floorA: "#8e887e", floorB: "#7a746a", step: "#a39d92", carpet: "#8a1f2c", trim: GOLD, color: "#a8202c", sky: "#a8c4e0", beam: WOOD2, light: "#ffe8c8" },
  };
  SETS["throne-hall"] = function (THREE, scene, opts = {}) {
    const S = STYLES[opts.style] || STYLES.roman, color = opts.color || S.color, council = !!opts.council;
    scene.background = new THREE.Color("#1a1620");
    const box = boxer(THREE, scene), HX = 4.6, BZ = -5.2, FZ = 4.4, H = 5.4, TOP = 0.54;
    // the floor: big tiles in two stones, and a long carpet to the throne
    for (let i = -5; i < 5; i++) for (let j = -6; j < 5; j++) box(0.92, 0.1, 0.92, (i + j) & 1 ? S.floorA : S.floorB, i * 0.92 + 0.46, -0.05, j * 0.92 + 0.46 + 0.1, { cast: false });
    box(1.5, 0.012, 7.0, S.carpet, 0, 0.006, 0.9, { cast: false }); for (const sx of [-1, 1]) box(0.07, 0.014, 7.0, S.trim, sx * 0.68, 0.007, 0.9, { cast: false });
    // the walls (they take no shadows), a band of darker stone along the bottom
    box(2 * HX + 0.4, H, 0.3, S.wall, 0, H / 2, BZ, { recv: false }); box(0.3, H, FZ - BZ, S.wall, -HX - 0.15, H / 2, (FZ + BZ) / 2, { recv: false }); box(0.3, H, FZ - BZ, S.wall, HX + 0.15, H / 2, (FZ + BZ) / 2, { recv: false });
    box(2 * HX, 0.5, 0.04, S.wall2, 0, 0.25, BZ + 0.17, { cast: false, recv: false }); for (const sx of [-1, 1]) box(0.04, 0.5, FZ - BZ, S.wall2, sx * (HX - 0.02), 0.25, (FZ + BZ) / 2, { cast: false, recv: false });
    // columns down both sides
    const colZ = [-3.6, -1.6, 0.4, 2.4];
    for (const sx of [-1, 1]) for (const z of colZ) {
      const x = sx * 3.2;
      box(0.62, 0.22, 0.62, S.colBase, x, 0.11, z); box(0.44, H - 0.6, 0.44, S.col, x, H / 2, z); box(0.62, 0.2, 0.62, S.colBase, x, H - 0.3, z); box(0.74, 0.12, 0.74, S.col, x, H - 0.14, z);
      if (opts.style !== "castle") for (const d of [-0.223, 0.223]) { box(0.05, H - 1.0, 0.004, S.colBase, x - 0.1, H / 2, z + d, { cast: false }); box(0.05, H - 1.0, 0.004, S.colBase, x + 0.1, H / 2, z + d, { cast: false }); }
    }
    for (const sx of [-1, 1]) for (const z of [4.4, 6.4]) { const x = sx * 3.2; box(0.62, 0.22, 0.62, S.colBase, x, 0.11, z); box(0.44, H - 0.6, 0.44, S.col, x, H / 2, z); box(0.62, 0.2, 0.62, S.colBase, x, H - 0.3, z); }
    for (let i = -5; i < 5; i++) for (let j = 5; j < 9; j++) box(0.92, 0.1, 0.92, (i + j) & 1 ? S.floorA : S.floorB, i * 0.92 + 0.46, -0.05, j * 0.92 + 0.46 + 0.1, { cast: false });
    box(1.5, 0.012, 4.0, S.carpet, 0, 0.006, 6.4, { cast: false });
    box(2 * HX + 0.4, H, 0.3, S.wall, 0, H / 2, 8.5, { recv: false }); for (const sx of [-1, 1]) box(0.3, H, 4.3, S.wall, sx * (HX + 0.15), H / 2, 6.45, { recv: false });
    box(2 * HX + 0.4, 0.2, 4.3, opts.style === "castle" ? "#4a3a2a" : S.wall2, 0, H + 0.1, 6.45, { cast: false, recv: false });
    for (const sx of [-1, 1]) { box(1.1, 3.4, 0.1, "#6a4a2a", sx * 0.56, 1.7, 8.3, { recv: false }); for (let k = 0; k < 3; k++) box(0.8, 0.8, 0.02, "#7a5a34", sx * 0.56, 0.6 + k * 1.1, 8.24, { cast: false, recv: false }); box(0.08, 0.3, 0.06, S.trim, sx * 0.14, 1.6, 8.22, { cast: false }); }
    box(2.6, 0.3, 0.2, S.colBase, 0, 3.55, 8.3, { recv: false }); for (const sx of [-1, 1]) box(0.24, 3.5, 0.2, S.colBase, sx * 1.25, 1.75, 8.3, { recv: false });
    // the roof: beams (castle) or a flat coffered ceiling (roman)
    box(2 * HX + 0.4, 0.2, FZ - BZ, opts.style === "castle" ? "#4a3a2a" : S.wall2, 0, H + 0.1, (FZ + BZ) / 2, { cast: false, recv: false });
    for (const z of colZ) box(2 * HX, 0.24, 0.3, S.beam || S.colBase, 0, H - 0.12, z, { cast: false, recv: false });
    // high windows in the side walls, bright with day, and the light they throw on the floor
    const shafts = [];
    for (const sx of [-1, 1]) for (const z of [-2.6, -0.6, 1.4]) {
      box(0.04, 1.5, 0.7, S.sky, sx * (HX - 0.03), 3.6, z, { cast: false, recv: false, emissive: new THREE.Color(S.sky), emissiveIntensity: 0.75 });
      box(0.05, 0.12, 0.86, S.colBase, sx * (HX - 0.035), 2.8, z, { cast: false, recv: false }); box(0.05, 1.5, 0.05, S.colBase, sx * (HX - 0.035), 3.6, z, { cast: false, recv: false });
    }
    // the dais: three steps, and the throne on it
    const tz = -4.45;
    for (let k = 0; k < 3; k++) box(4.6 - k * 0.7, 0.18, 2.6 - k * 0.35, k % 2 ? S.step : S.colBase, 0, 0.09 + k * 0.18, BZ + 0.15 + (2.6 - k * 0.35) / 2);
    box(1.5, 0.012, 1.86, S.carpet, 0, TOP + 0.006, -4.1, { cast: false });
    const T = (w, h, d, c, x, y, z, o) => box(w, h, d, c, x, TOP + y, tz + z, o);
    T(1.0, 0.5, 0.8, WOOD2, 0, 0.25, 0); T(0.9, 0.1, 0.7, "#a8202c", 0, 0.55, 0.03);                      // the seat and its red cushion
    T(1.1, 2.0, 0.16, WOOD2, 0, 1.0, -0.4); T(0.8, 1.2, 0.02, "#a8202c", 0, 1.2, -0.31, { cast: false });   // the tall back, red inside
    T(1.2, 0.14, 0.2, S.trim, 0, 2.07, -0.4); T(0.5, 0.2, 0.2, S.trim, 0, 2.24, -0.4); T(0.2, 0.16, 0.2, S.trim, 0, 2.42, -0.4);   // its gold top
    for (const sx of [-1, 1]) { T(0.16, 0.95, 0.8, WOOD2, sx * 0.55, 0.475, 0); T(0.2, 0.08, 0.84, S.trim, sx * 0.55, 0.99, 0); T(0.14, 0.14, 0.14, S.trim, sx * 0.55, 1.1, 0.34); T(0.12, 0.3, 0.12, S.trim, sx * 0.55, 2.15, -0.4); }
    T(0.6, 0.1, 0.24, WOOD, 0, 0.05, 0.54); T(0.56, 0.03, 0.2, "#a8202c", 0, 0.115, 0.54, { cast: false });   // a footstool
    // the cloth of honor behind the throne, and banners between the columns
    box(2.2, 3.6, 0.04, color, 0, 2.9, BZ + 0.18, { cast: false, recv: false }); box(2.36, 0.12, 0.08, S.trim, 0, 4.74, BZ + 0.19, { recv: false });
    for (const sx of [-1, 1]) box(0.12, 3.6, 0.045, S.trim, sx * 1.0, 2.9, BZ + 0.185, { cast: false, recv: false });
    const banners = [];
    for (const sx of [-1, 1]) for (const z of [-2.6, -0.6, 1.4]) {
      box(0.06, 0.06, 0.8, WOOD2, sx * (HX - 0.12), 2.62, z, { cast: false, recv: false });
      const b = box(0.03, 1.5, 0.66, color, sx * (HX - 0.12), 1.85, z, { cast: false, recv: false }); banners.push(b);
      box(0.034, 0.1, 0.66, S.trim, sx * (HX - 0.12), 1.15, z, { cast: false, recv: false }); box(0.034, 0.3, 0.3, S.trim, sx * (HX - 0.12), 2.0, z, { cast: false, recv: false });
    }
    // fire bowls on stands at the corners of the dais
    const fires = [];
    for (const sx of [-1, 1]) {
      const x = sx * 2.0, z = -2.75;
      box(0.08, 0.9, 0.08, "#3a3430", x, 0.45, z); box(0.3, 0.05, 0.3, "#3a3430", x, 0.025, z); box(0.34, 0.12, 0.34, "#4a423c", x, 0.96, z);
      const f1 = box(0.2, 0.16, 0.2, "#e8541a", x, 1.08, z, { cast: false, emissive: new THREE.Color("#ff6a1a") }), f2 = box(0.1, 0.2, 0.1, "#ffb347", x, 1.2, z, { cast: false, emissive: new THREE.Color("#ff9a2a") });
      const l = new THREE.PointLight("#ff9a4a", 0.9, 6, 1.5); l.position.set(x, 1.6, z + 0.3); scene.add(l); fires.push([f1, f2, l]);
    }
    // a council: benches down both sides, facing the middle
    if (council) for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) {
      const x = sx * (2.25 + k * 0.4), y = k * 0.2;
      box(0.4, 0.4 + y, 5.2, k ? S.colBase : S.step, x, (0.4 + y) / 2, -0.3); box(0.42, 0.04, 5.2, WOOD, x, 0.42 + y, -0.3, { cast: false });
    }
    scene.add(new THREE.HemisphereLight(S.light, "#5a4a40", 0.72));
    const fill = new THREE.PointLight(S.light, 0.5, 12, 1.2); fill.position.set(0, 3.2, 3.5); scene.add(fill);
    const key = new THREE.DirectionalLight(S.light, 0.4); key.position.set(0.8, 9, 2.6); key.target.position.set(0, 0, -1.2); scene.add(key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 20 }); key.shadow.bias = -0.002; key.shadow.normalBias = 0.03; scene.add(key);
    const bench = (sx, i) => ({ pos: [sx * 1.35, 0, -1.9 + i * 1.3], face: sx < 0 ? Math.PI / 2 : -Math.PI / 2 });
    return {
      marks: {
        king: { pos: [0, TOP, -3.5], face: 0 },                           // standing before the throne
        "advisor-l": { pos: [-1.45, TOP, -4.0], face: 0.35 }, "advisor-r": { pos: [1.45, TOP, -4.0], face: -0.35 },
        "guard-l": { pos: [-2.2, 0, -1.6], face: 0.5 }, "guard-r": { pos: [2.2, 0, -1.6], face: -0.5 },
        herald: { pos: [1.3, 0, -0.9], face: -2.4 },
        visitor: { pos: [0, 0, -0.6], face: Math.PI }, "visitor-l": { pos: [-1.2, 0, 0.5], face: Math.PI }, "visitor-r": { pos: [1.2, 0, 0.5], face: Math.PI },
        door: { pos: [0, 0, 7.2], face: Math.PI }, hall: { pos: [0, 0, 3.4], face: Math.PI },
        ...Object.fromEntries([-1, 1].flatMap((sx) => [0, 1, 2, 3].map((i) => [`bench-${sx < 0 ? "l" : "r"}${i + 1}`, bench(sx, i)]))),
      },
      solids: [[0, tz, 1.3, 0.9, 2.5], [-2.0, -2.75, 0.34, 0.34, 1.0], [2.0, -2.75, 0.34, 0.34, 1.0], ...[-1, 1].flatMap((sx) => colZ.map((z) => [sx * 3.2, z, 0.62, 0.62, H])),
        ...(council ? [[-2.45, -0.3, 0.8, 5.2, 0.6], [2.45, -0.3, 0.8, 5.2, 0.6]] : []), [0, BZ, 2 * HX, 0.3, H]],
      solidNames: ["the throne", "a fire bowl", "a fire bowl", ...Array(8).fill("a column"), ...(council ? ["the benches", "the benches"] : []), "the wall"],
      shots: {
        wide: { pos: [0.3, 2.0, 6.2], look: [0, 1.5, -3.0] },
        throne: { pos: [0.6, 1.8, -0.4], look: [0, 1.4, -4.0] },
        visitor: { pos: [1.3, 2.3, -3.3], look: [-0.2, 0.9, 0.6] },           // from beside the throne, down the hall
        side: { pos: [-2.4, 1.6, 1.6], look: [0.4, 1.1, -3.0] },
        court: { pos: [0.5, 1.7, 0.6], look: [0.5, 1.2, -3.8] },                // the king and the advisers on the dais, close enough for faces
        council: { pos: [0.2, 3.4, 5.4], look: [0, 0.8, -1.2] },
      },
      tick(t, idle) {
        fires.forEach(([f1, f2, l], i) => { const f = 1 + Math.sin(idle * 11 + i * 2) * 0.14 + Math.sin(idle * 17.3 + i) * 0.08; f2.scale.y = f; f1.rotation.y = idle * 1.5; l.intensity = 0.9 * f; });
        banners.forEach((b, i) => { b.rotation.x = Math.sin(idle * 0.7 + i) * 0.012; });
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
