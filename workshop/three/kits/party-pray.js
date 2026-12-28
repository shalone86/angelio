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

  // ───────── where people stand ─────────
  const C = [0, 3.2], RING = 1.62, at = (x, z, face = 0) => ({ pos: [x, 0, z], face });
  const MARKS = {
    host: at(0, 3.15, 0.03), "bell-rope": at(4.95, -3.55, -0.3),
    // the musicians on their rug, and the friends who come close when the bandura plays
    bandura: at(-3.05, 2.35, 0.3), drum: at(-4.42, 2.1, 0.4), tambourine: at(-5.38, 2.5, 0.6), "sing-1": at(-4.27, 0.95, 0.25), "sing-2": at(-5.42, 1.22, 0.4),
    solo: at(-2.95, 3.75, 0.25), "hear-1": at(-4.35, 4.25, 1.0), "hear-2": at(-4.75, 3.45, 1.1), "hear-3": at(-2.0, 4.85, -1.1),
    // behind the ring
    "back-1": at(-2.72, 1.22, 0.2), "back-2": at(-1.62, 1.0, 0.1), "back-3": at(1.12, 0.89, -0.1),
    // the feast table, and the prayer table behind it
    "table-1": at(2.72, 3.5, 0.15), "table-2": at(4.48, 1.98, -0.25), "table-3": at(5.58, 1.9, -0.35), "table-4": at(5.55, 4.15, -0.75),
    "pray-1": at(2.15, 1.45, 1.85), "pray-2": at(3.7, 1.56, -0.6),
    friar: at(-5.5, 3.6, 0.55), "round-1": at(-3.15, 5.2), "round-2": at(-2.9, 5.1), icon: at(3.05, 1.12), "path-1": at(0.85, -2.95, 0), "path-2": at(0.6, -2.1, 0), "gate-in": at(-0.12, 0.3, 0), "gate-out": at(-0.3, 0.98, 0), "lane-l": at(-2.5, 5.62, 0.2), "lane-r": at(2.5, 5.05, -0.2), "lane-m": at(0.1, 5.85, 0),
    rug: at(-4.25, 1.95), gate: at(0, 0.12), feast: at(4.55, 3.05), holy: at(3.05, 0.72),
  };
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; MARKS[`ring-${i + 1}`] = at(C[0] + Math.cos(a) * RING, C[1] - Math.sin(a) * RING, [-0.4, -0.15, 0.15, 0.4, 0.2, -0.2][i]); }
  MARKS["ring-2"].pos = [1.22, 0, 1.95]; MARKS["ring-3"].pos = [-1.22, 0, 1.95];   // a little wider at the back, so Sister hides nobody

  // a paper lantern that rises into the sky: warm paper on a thin wooden frame, a gold cross on each side, a little flame's light below
  const lanternVox = () => { const v = new Vox(), R = 6; for (let y = 0; y <= 17; y++) { const r = y < 3 ? R - 2 + Math.floor(y / 2) : y > 14 ? R - (y - 14) : R; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const e = Math.max(Math.abs(x), Math.abs(z)); if (e < r - (y > 14 ? 1 : 0) || (y > 15 && e < r - 2)) { if (y === 17) v.set(x, y, z, "#f7c878"); continue; } const post = Math.abs(x) === r && Math.abs(z) === r, u = Math.abs(x) === r ? z : x, cross = (u === 0 && y >= 5 && y <= 13) || (Math.abs(u) <= 2 && y === 10);
      v.set(x, y, z, post || y === 3 || y === 14 ? "#a8682e" : y < 3 ? "#c8843c" : cross ? "#fffbe6" : y < 7 ? pick(["#ffe08a", "#ffd878"], x, y, z) : y < 11 ? pick(["#ffc45e", "#ffcb6a"], x, y, z) : pick(["#f8a548", "#f4b054"], x, y, z)); } } return v; };
  PROPS["paper-lantern"] = Object.assign((THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(lanternVox().mesh(THREE, spec?.size ?? 0.022)); return { group }; }, { vox: lanternVox });

  SETS["sisters-party"] = function (THREE, scene, opts = {}) {
    const base = SETS["sisters-garden"](THREE, scene, opts), still = !!root.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const P = fineLayer(0.04), F = fineLayer(0.02), solids = [...base.solids], names = [...base.solidNames], stars = opts.stars ?? 3;
    const D = root.LessonCore.party.dress(THREE, scene, opts, base, { marks: MARKS, still, solids, names }), { lib, glowAt, cloth, light } = D;
    // ── the evening sky of this course: gold low down, rose, then violet, with a warm low sun
    const sky = new THREE.SphereGeometry(24, 40, 30), N = sky.attributes?.position?.count || 0, col = new Float32Array(N * 3), k = new THREE.Color(), q = new THREE.Color();
    const SKY = [[-1, "#ffe2a8"], [0.02, "#ffe2a8"], [0.12, "#ffcf98"], [0.26, "#f2a6a0"], [0.45, "#b787c4"], [0.75, "#7f6cc0"], [1, "#5b55a8"]];
    for (let i = 0; i < N; i++) { const h = sky.attributes.position.getY(i) / 24; let j = 0; while (j < SKY.length - 2 && h > SKY[j + 1][0]) j++; k.set(SKY[j][1]).lerp(q.set(SKY[j + 1][1]), clamp((h - SKY[j][0]) / (SKY[j + 1][0] - SKY[j][0]))); col.set([k.r, k.g, k.b], i * 3); }
    if (N) sky.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dome = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = -5; dome.userData.ignoreBounds = true; scene.add(dome);
    scene.background = new THREE.Color("#ffe2a8"); scene.fog = new THREE.Fog("#f4d2b0", 20, 62);
    // ── the garden's own models (the library's lanterns, bunting and gate, the dishes)
    // ── the gate, the lanterns and the bunting
    lib("procession-garland-gate", 0.05, 0, 0.007, 0.1); for (const x of [-1.3, 1.3]) { solids.push([x, 0.1, 0.5, 0.5, 2.4]); names.push("a post of the gate"); }
    const LS = 0.051; for (const s of [-1, 1]) { lib("procession-lantern-string", LS, s * 3.35, 0, 0.12, 0, { emissive: new THREE.Color("#5a3a10") }); lib("belltower-feast-bunting", 0.05, s * 6.0, 0, 0.3, -s * 0.5); for (let i = 0; i < 7; i++) glowAt(s * 3.35 + (i - 3) * 8 * LS, (30 + Math.abs(i - 3) * 1.4) * LS, 0.16, 0.95); }
    // ── a woven rug for the musicians: red, with a border and diamonds
    const R = fineLayer(0.05); for (let x = 0; x < 68; x++) for (let z = 0; z < 48; z++) { const e = Math.min(x, z, 67 - x, 47 - z), X = mod(x - 34, 16), Z = mod(z - 24, 16), d = Math.abs(X - 8) + Math.abs(Z - 8); if (e === 0 && (x + z) % 2 && (x < 1 || x > 66)) continue;
      R.set(x - 34, 0, z - 24, e < 1 ? "#f0e4c8" : e < 3 ? "#2f4a7a" : e === 3 ? "#e8bc4a" : e === 4 ? "#7a1f26" : d < 2 ? "#f0e4c8" : d < 4 ? "#2f4a7a" : d < 6 ? "#e8bc4a" : d > 13 ? "#d8743a" : pick(["#a82c30", "#a02a2e", "#b03034"], x >> 1, z)); }
    { const m = R.mesh(THREE, { cast: false }); m.scale.y = 0.3; m.position.set(MARKS.rug.pos[0], 0.002, MARKS.rug.pos[2] + 0.1); scene.add(m); }
    // ── tables with an embroidered cloth: white linen, red and black cross-stitch along the edge
    const [fx, , fz] = MARKS.feast.pos, top = cloth(fx, fz, 2.3, 0.9, 0.44); names.push("the feast table");
    const dish = (slug, size, x, z, ry = 0) => lib(slug, size, fx + x, top, fz + z, ry);
    dish("supper-strawberry-cake", 0.021, 0.1, -0.08); dish("supper-braided-bread", 0.018, -0.62, 0.2, 0.25); dish("supper-fruit-bowl", 0.018, 0.62, -0.18); dish("supper-berry-pie", 0.0165, 0.6, 0.22, 0.4); dish("supper-varenyky", 0.0165, -0.55, -0.2, -0.1);
    dish("lesson-milk-jug", 0.0115, -0.93, -0.08, 0.6); dish("lesson-flower-vase", 0.0125, 0.98, -0.02); dish("dish-citrus-spritzer", 0.011, -0.2, 0.31); dish("dish-citrus-spritzer", 0.011, 0.22, 0.31, 0.8);
    // ── the prayer table: what the ten lessons were about. The icon of Jesus, a rosary, a prayer rope, candles; a holy water font beside it
    const [hx, , hz] = MARKS.holy.pos, ht = cloth(hx, hz, 1.7, 0.6, 0.5); names.push("the prayer table");
    const stand = (x, z, w, h) => { F.box(x - w / 2, ht, z - 0.05, x + w / 2, ht + 0.03, z + 0.05, mix("#7a4a2a", 0.08)); F.box(x - 0.02, ht, z - 0.03, x + 0.02, ht + h, z - 0.01, mix("#7a4a2a", 0.08)); F.box(x - w / 2, ht + h, z - 0.04, x + w / 2, ht + h + 0.03, z, mix("#8a5632", 0.08)); };
    lib("lesson-christ-icon", 0.0145, hx, ht + 0.02, hz - 0.17); F.box(hx - 0.28, ht, hz - 0.22, hx + 0.28, ht + 0.03, hz - 0.1, mix("#7a4a2a", 0.08));
    stand(hx - 0.56, hz - 0.12, 0.3, 0.62); lib("lesson-big-rosary", 0.0095, hx - 0.56, ht + 0.03, hz - 0.09); stand(hx + 0.56, hz - 0.12, 0.3, 0.6); lib("lesson-prayer-rope", 0.0092, hx + 0.56, ht + 0.03, hz - 0.08);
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
    const rope = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1, 0.03), new THREE.MeshLambertMaterial({ color: "#e0cfa0" })); rope.castShadow = true; scene.add(rope); const ra = new THREE.Vector3(), rb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    // ── the drum before its drummer; what the others hold goes into their hands (`direct` below)
    { const g = PROPS["hand-drum"](THREE).group, m = MARKS.drum; g.position.set(m.pos[0] + Math.sin(m.face) * 0.46, 0.012, m.pos[2] + Math.cos(m.face) * 0.46); scene.add(g); }
    // ── petals in the air: a soft burst on the first beat, then one now and then. One mesh, 56 of them
    // ── animals: a cat strolls by in front, then a rabbit hops the other way; birds cross the evening sky; a lamb by the musicians nods to the beat
    const walkers = stars > 1 && critters?.(THREE, scene, [{ is: "cat-kitten-ginger", from: [-5.85, 0, 6.15], to: [5.85, 0, 6.15], first: 14, every: 47, speed: 0.55, across: true }, { is: "rabbit-a", from: [5.85, 0, 6.3], to: [-5.85, 0, 6.3], first: 39, every: 47, across: true },
      { is: "bird-b", from: [-14, 4.1, -2.5], to: [14, 4.6, -3.2], first: 5, every: 31, across: true }, { is: "bird-c", from: [14, 3.9, -2.8], to: [-14, 4.5, -2.2], first: 9, every: 43, across: true }]);
    const lamb = stars > 1 ? root.LessonCore.animal?.(THREE, "sheep-a", { size: 0.8 }) : null; if (lamb) { lamb.group.position.set(-5.65, 0, 4.75); lamb.group.rotation.y = 1.0; scene.add(lamb.group); solids.push([-5.65, 4.75, 0.6, 0.6, 0.6]); names.push("the lamb"); }
    // ── three stars: at the end of the round the evening comes, the stars come out, and lanterns rise from the garden "like prayers" (Psalm 141: as incense)
    const NL = 74, RISE = 138, SPAN = 46, lanterns = stars > 2 && !still ? D.many((() => { const L = fineLayer(0.022); for (const [a, b, c, h] of lanternVox().m.values()) L.set(a, b, c, h); return L.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#b06a20"), fog: false } }); })(), NL) : null, night = lanterns ? D.many(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.075), new THREE.MeshBasicMaterial({ color: "#fff4d0", fog: false, transparent: true, depthWrite: false })), 90) : null;
    if (night) for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + (hash(i, 61) - 0.5) * 2.3, e = 0.16 + hash(i, 62) * 0.9, r = 21; night.place(i, Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r, a, 0.6 + hash(i, 63) * 0.9); }
    const sails = []; if (lanterns) { scene.updateMatrixWorld?.(true); scene.traverse?.((o) => { if (!o.isMesh || o.isInstancedMesh || o === dome || o === night || !o.material?.emissive) return; o.geometry.computeBoundingBox(); const y = o.geometry.boundingBox.min.y * o.matrixWorld.elements[5] + o.matrixWorld.elements[13]; if (y > 4.6) { o.material = o.material.clone(); sails.push([o.material, o.material.emissive.clone()]); } }); }   // the clouds turn violet with the sky
    const lit0 = [], dusk = new THREE.Color("#7a6ab4"), white = new THREE.Color("#ffffff"), fogDay = new THREE.Color("#f4d2b0"), fogNight = new THREE.Color("#8d78a8"), warm = lanterns ? new THREE.PointLight("#ffb45e", 0, 14, 1.1) : null; if (warm) { warm.position.set(0, 2.6, 5); scene.add(warm); }
    const evening = (idle) => { if (!lanterns) return; const x = D.since(RISE), dk = x < 0 ? 0 : smooth(x / 14) * (1 - smooth((x - 50) / 14)); lanterns.visible = x >= 0; night.visible = dk > 0.01; night.material.opacity = dk * (0.85 + 0.15 * Math.sin(idle * 1.7)); dome.material.color.copy(white).lerp(dusk, dk); scene.fog.color.copy(fogDay).lerp(fogNight, dk); for (const [o, n] of lit0) o.intensity = n * (1 - 0.3 * dk); warm.intensity = 0.55 * dk; for (const [m, e] of sails) { m.color.copy(white).lerp(dusk, dk); m.emissive.copy(e).multiplyScalar(1 - 0.62 * dk); } if (x < 0) return;
      for (let i = 0; i < NL; i++) { const near = i < 20, u = x - 2 - hash(i, 51) * 18, px = near ? (hash(i, 52) - 0.5) * 10.4 : (hash(i, 52) - 0.5) * 30, pz = near ? -0.6 + hash(i, 53) * 1.0 : -5 - hash(i, 53) * 11, y0 = near ? 1.5 : 0.8, s = smooth(u / 2.5) * (1 - smooth((u - SPAN + 5) / 5)); lanterns.place(i, px + Math.sin(u * 0.13 + i) * 0.35, y0 + Math.max(0, u) * (0.15 + hash(i, 54) * 0.07), pz + Math.cos(u * 0.1 + i * 2) * 0.25, i + Math.sin(u * 0.07 + i) * 0.5, s * (near ? 0.9 : 1.35), Math.sin(u * 0.16 + i * 1.3) * 0.06); } lanterns.instanceMatrix.needsUpdate = true; };
    if (scene.children?.length) for (const o of scene.children) if (o.isLight && o !== warm) lit0.push([o, 0]);
    if (scene.children?.length) for (const o of scene.children) if (o.isLight && o !== warm) { if (o.isHemisphereLight) { o.color.set("#ffe9dc"); o.groundColor.set("#a88f86"); o.intensity = 0.6; } else if (o.isDirectionalLight) { o.color.set("#ffdcae"); o.intensity = 0.56; } }
    for (const l of lit0) l[1] = l[0].intensity;
    return { ...base, still, solids, solidNames: names, marks: { ...base.marks, ...MARKS },
      shots: ((S) => (still ? Object.fromEntries(Object.keys(S).map((n) => [n, S.wide])) : S))({ sister: { pos: [0.45, 2.45, 9.1], look: [0.05, 1.1, 2.4] }, wide: { pos: [0.1, 3.3, 12.7], look: [0, 1.55, 1.6] }, music: { pos: [-1.0, 2.9, 11.2], look: [-2.75, 1.0, 2.2] }, table: { pos: [2.3, 2.75, 10.7], look: [2.75, 0.95, 1.9] }, end: stars > 2 ? { pos: [0.1, 2.9, 12.9], look: [0, 2.35, 1.6] } : { pos: [0.45, 2.45, 9.1], look: [0.05, 1.1, 2.4] } }),
      direct: D.direct,
      tick(t, idle) {
        const beat = D.beat(), ringer = D.ringer(); D.frame(idle);
        base.tick?.(t, idle); if (walkers) walkers(idle); evening(idle);
        bells.forEach((g, i) => { const w = Math.sin((beat / 2) * Math.PI + i * 0.5); g.rotation.x = w * (i === 2 ? 0.42 : 0.3); });
        if (ringer) { ringer.group.updateWorldMatrix(true, true); ringer.hand.getWorldPosition(ra); ra.y -= 0.18; rb.set(bx, 3.98, bz + 0.12); rope.position.copy(ra).add(rb).multiplyScalar(0.5); rope.scale.y = ra.distanceTo(rb); rope.quaternion.setFromUnitVectors(up, rb.sub(ra).normalize()); }
        if (lamb?.parts?.head) lamb.parts.head.rotation.x = 0.1 + Math.sin(beat * Math.PI / 2) * 0.12; if (lamb) { lamb.body.position.y = Math.abs(Math.sin(beat * Math.PI / 2)) * 0.012; if (lamb.parts?.tail) lamb.parts.tail.rotation.x = Math.sin(idle * 5) * 0.2; }
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
