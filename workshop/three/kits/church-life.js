// "Bishops, Priests and Deacons", "Mass and the Divine Liturgy" and "Inside a Church" (celebrate-3d 19 to 21, Dec 2026).
// Loaded after healing-and-marriage.js. The churches are the ones we have, set up for these moments:
//   SETS["ordination-west"] an ordination in the Latin church (communion-west: the first pews cleared). Marks: bishop-o, ordinand
//                           (kneeling), deacon-o, priest-o, kin-l, kin-l2, three-l, three-m, three-r (`step: none`). Shots: hands, three.
//   SETS["ordination-east"] the same in the Byzantine church. Marks as there. Shot: hands.
//   SETS["church-tour"]     the Latin church for a look around (communion-west). Marks: by-mary, by-mary-2. Shots: lamp, rack.
//   SETS["mission-hill"]    Jesus sends his apostles (the-church.js `keys-hill`, a little more room). Marks as there.
//   SETS["gospel-west"]     the Gospel at the ambo (latin-church). Mark: reader. Shot: read.
//   SETS["entrance-east"]   the processions of the Divine Liturgy, before the icon screen. Held: gospel (the Gospel Book, upright), gifts (the chalice
//                           and the diskos, veiled). Props: plain-chalice, diskos, veiled-chalice, veiled-diskos.
//                           Marks: carrier, deacon-e, light-l, light-r. Shot: carry.
//   SETS["icon-kiss"]       the Byzantine church, someone bowing before the icon on the tetrapod. Marks: kisser, wait-1, wait-2, bower. Shots: screen (the icon screen, over the heads), kiss, bow.
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;   // load how-we-live before this kit
  const { SETS, PROPS, Vox } = root.LessonCore, { heldVox, putBack, boxer, asProp } = root.LessonCore.voxels;
  const glow = (THREE, scene, x, y, z, k = 0.42) => { const l = new THREE.PointLight("#fff0dc", k, 7, 1.1); l.position.set(x, y, z); scene.add(l); };
  // the bishop stands one step up, so that his hands come to rest on the head of the man who kneels before him
  const STEP = 0.36, step = (THREE, scene) => { const add = boxer(THREE, scene); add(1.02, 0.17, 1.16, "#a8432f", 0.61, 0.085, -0.34); add(0.86, 0.158, 0.92, "#a8432f", 0.6, 0.249, -0.34); add(0.88, 0.03, 0.94, "#c9a548", 0.6, 0.345, -0.34); };
  const ORD = { "bishop-o": { pos: [0.36, STEP, -0.3], face: -1.3 }, ordinand: { pos: [-0.25, 0, -0.16], face: 1.3 }, "deacon-o": { pos: [2.35, 0, -0.3], face: -0.75 }, "priest-o": { pos: [1.5, 0, -0.75], face: -0.6 }, "three-l": { pos: [-1.15, 0, -0.3], face: 0.22 }, "three-m": { pos: [0.1, 0, -0.1], face: 0 }, "three-r": { pos: [1.36, 0, -0.3], face: -0.22 }, "kin-l": { pos: [-1.4, 0, -0.5], face: 0.7 }, "kin-l2": { pos: [-2.3, 0, -0.15], face: 0.85 } };
  const HANDS = { pos: [0.5, 2.0, 4.0], look: [0.45, 1.1, -0.4] }, THREE_UP = { pos: [0.1, 1.9, 3.9], look: [0.15, 1.1, -0.3] };

  SETS["ordination-west"] = function (THREE, scene, opts) {
    const base = SETS["communion-west"](THREE, scene, { season: "white", ...opts }); glow(THREE, scene, 0, 2.3, 2.6, 0.3); if (opts?.step !== "none") step(THREE, scene);
    return { ...base, marks: { ...base.marks, ...ORD }, shots: { ...base.shots, hands: HANDS, three: THREE_UP } };
  };
  SETS["ordination-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts); glow(THREE, scene, 0, 2.3, 3.4); if (opts?.step !== "none") step(THREE, scene);
    return { ...base, marks: { ...base.marks, ...ORD }, shots: { ...base.shots, hands: HANDS, three: THREE_UP } };
  };

  // the Latin church for a look around: closer shots of the red lamp and of someone lighting a candle by Mary's statue
  SETS["church-tour"] = function (THREE, scene, opts) {
    const base = SETS["communion-west"](THREE, scene, opts); glow(THREE, scene, -1.2, 2.2, 2.2, 0.3);
    return { ...base, marks: { ...base.marks, "by-mary": { pos: [-1.92, 0, 3.0], face: -0.15 }, "by-mary-2": { pos: [-3.3, 0, 2.95], face: 0.35 } },
      shots: { ...base.shots, lamp: { pos: [1.0, 1.75, -1.7], look: [0.42, 1.3, -3.9] }, rack: { pos: [-0.3, 2.0, 0.3], look: [-2.35, 0.95, 4.0] } } };
  };

  // Jesus sends his apostles: keys-hill, one apostle a step further from his neighbour (their shoulders touched)
  SETS["mission-hill"] = function (THREE, scene, opts) {
    const base = SETS["keys-hill"](THREE, scene, opts), a = base.marks.p5.pos, b = base.marks.p10, d = b.pos[0] >= a[0] ? 0.02 : -0.02;
    return { ...base, marks: { ...base.marks, p10: { ...b, pos: [b.pos[0] + d, b.pos[1], b.pos[2] - 0.14] }, p9: { ...base.marks.p9, pos: [-0.16, base.marks.p9.pos[1], -3.85] }, p5: { ...base.marks.p5, pos: [1.62, base.marks.p5.pos[1], -3.8] }, p11: { ...base.marks.p11, pos: [2.46, base.marks.p11.pos[1], -3.85] } } };
  };

  // the Gospel read at the ambo, the reader's face clear of it
  SETS["gospel-west"] = function (THREE, scene, opts) {
    const base = SETS["latin-church"](THREE, scene, { season: "green", ...opts }); glow(THREE, scene, 1.2, 2.2, -0.6, 0.3);
    const P = base.marks.ambo.pos[1], add = boxer(THREE, scene); add(0.86, 0.54, 0.6, "#7a4a2a", 1.97, P + 0.27, -2.98);     // a step behind the ambo, so the reader looks over it
    return { ...base, marks: { ...base.marks, reader: { pos: [1.97, P + 0.54, -2.96], face: -0.12 } }, shots: { ...base.shots, read: { pos: [1.55, 2.1, 0.75], look: [1.2, 1.4, -2.8] } } };
  };

  /** The chalice before Holy Communion: the Eastern chalice, no spoon in it yet (his note, Dec 23: the spoon comes at Communion). */
  const plainChalice = () => { const v = new Vox(); for (const [x, y, z, c] of PROPS["communion-chalice"].vox().m.values()) { const handle = z === -1 && x > 1 && x < 5 && y > 16; if (y < 20 && (!handle || y === 17)) v.set(x, y, z, handle ? "#6a1428" : c); } return v; };
  /** The diskos, the Eastern paten: a gold plate on a foot, the bread on it under a little gold star that keeps the veil off it. */
  const diskosVox = () => {
    const v = new Vox(), G = "#d4a436", D = "#a87c20", L = "#f0c860", R = [4.6, 3.6, 1.8, 1.4, 1.8, 6, 9.2];
    R.forEach((r, y) => { for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) if (Math.hypot(x, z) <= r + 0.2) v.set(x, y, z, y === 0 ? D : x + z < -r * 0.7 ? L : G); });
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { const d = Math.hypot(x, z); if (d <= 10.2 && d > 8.6) v.set(x, 7, z, x + z < -7 ? L : G); }                      // the rim
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) for (let y = 7; y <= 10; y++) v.set(x, y, z, y === 10 ? ((x === 0 || z === 0) ? "#a8743f" : "#d9a866") : "#f2dfb8");       // the bread, a cross on its crust
    for (let i = -7; i <= 7; i++) { const y = 7 + Math.round(8 * Math.sqrt(1 - (i / 7.6) ** 2)); for (let k = Math.abs(i) === 7 ? 7 : y; k <= y; k++) { v.set(i, k, 0, L); v.set(0, k, i, L); } }   // the star: two arches crossed
    v.box(0, 16, 0, 0, 19, 0, G); v.box(-1, 18, 0, 1, 18, 0, G);
    return v;
  };
  PROPS["plain-chalice"] = asProp(plainChalice, 0.0135); PROPS["diskos"] = asProp(diskosVox, 0.0135);
  // Their veils, as at the Great Entrance (his wish, Dec 23): a square of red cloth with a gold hem and cross over each, its
  // corners hanging lowest, the gold foot showing below. `R(y)`: how wide it is there; `lid`: how high it lies over what is under it.
  const veil = (v, lid, side, wide, hem, front) => {
    const C = ["#9a1f2e", "#931c2a", "#a32433"], F = "#741421", G = "#f0c860", at = (x, z) => { const t = Math.atan2(z, x), corner = Math.abs(Math.sin(2 * t)); return [hem - Math.round(corner * 4), side + corner * wide, Math.cos(8 * t)]; };
    for (let x = -15; x <= 15; x++) for (let z = -15; z <= 15; z++) { const d = Math.hypot(x, z), [low, out, fold] = at(x, z), top = Math.round(lid(d));
      if (d <= side) { v.set(x, top, z, (Math.abs(x) <= 0 && Math.abs(z) <= 5) || (z === 0 && Math.abs(x) <= 4) ? G : C[Math.floor(hash3(x, top, z) * 3)]); for (let y = Math.round(lid(d + 1)) + 1; y < top; y++) v.set(x, y, z, C[1]); }
      for (let y = low; y <= Math.round(lid(side)); y++) { const r = side + (out - side) * (lid(side) - y) / (lid(side) - low + 1) + 0.4; if (d <= r + 0.5 && d > r - 0.8) v.set(x, y, z, y === low ? G : front && z > 0 && ((x === 0 && y > low + 1 && y < lid(side) - 1) || (y === low + 5 && Math.abs(x) <= 2)) ? G : fold > 0.55 ? F : C[Math.floor(hash3(x, y, z) * 3)]); } }
    return v;
  };
  const hash3 = (x, y, z) => (((Math.imul(x + 51, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 53, 83492791)) >>> 0) % 1000) / 1000;
  const veiledChalice = () => veil(plainChalice(), () => 20, 7, 2.4, 11, true);
  const veiledDiskos = () => { const v = new Vox(); for (const [x, y, z, c] of diskosVox().m.values()) if (y < 8) v.set(x, y, z, c); return veil(v, (d) => 8 + 9 * Math.sqrt(Math.max(0, 1 - (d / 11.4) ** 2)), 10.6, 1.2, 7); };
  PROPS["veiled-chalice"] = asProp(veiledChalice, 0.0135); PROPS["veiled-diskos"] = asProp(veiledDiskos, 0.0135);
  /** Both together, one for each hand. */
  const giftsVox = () => { const v = new Vox(); for (const [x, y, z, c] of veiledChalice().m.values()) v.set(x - 11, y, z, c); for (const [x, y, z, c] of veiledDiskos().m.values()) v.set(x + 11, y, z, c); return v; };

  /** The Gospel Book held up, its gold cover to the people. */
  const uprightGospel = () => { const v = new Vox(); for (const [a, b, c, q] of PROPS["gospel-book"].vox().m.values()) v.set(a, -c, b, q); return v; };
  SETS["entrance-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), held = { gospel: heldVox(THREE, scene, uprightGospel(), 0.0165), gifts: heldVox(THREE, scene, giftsVox(), 0.0116) };
    held.gospel.userData.grip = [0, -0.21, 0.17]; held.gifts.userData.grip = [0, 0, 0.12]; glow(THREE, scene, 0, 2.2, 2.8);
    return { ...base, held: { ...(base.held || {}), ...held },
      marks: { ...base.marks, carrier: { pos: [0, 0, -0.1], face: 0.1 }, "deacon-e": { pos: [1.15, 0, -0.4], face: -0.2 }, "light-l": { pos: [-1.1, 0, -0.35], face: 0.3 }, "light-r": { pos: [2.15, 0, -0.35], face: -0.4 } },
      shots: { ...base.shots, carry: { pos: [0.55, 1.95, 3.45], look: [0.4, 0.95, -0.35] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  SETS["icon-kiss"] = function (THREE, scene, opts) {
    const full = root.LessonCore.iconScreen, base = SETS["byzantine-church"](THREE, scene, opts); glow(THREE, scene, 0, 2.2, 1.6, 0.36);
    if (full) {
      // the candle stand moves against the wall, so that it hides none of them
      for (const o of scene.children) if (o.isMesh && o.position.x > 1.2 && o.position.x < 2.05 && o.position.z > -2.2 && o.position.z < -1.65 && o.position.y > 0.3 && o.position.y < 1.3) o.position.x += 1.85;
    }
    return { ...base, solids: base.solids.map((b, i) => (full && i === 0 ? [b[0] + 1.85, ...b.slice(1)] : b)),
      marks: { ...base.marks, kisser: { pos: [0.98, 0, -1.2], face: -1.2 }, "wait-1": { pos: [1.95, 0, -0.75], face: -1.0 }, "wait-2": { pos: [-1.35, 0, -0.95], face: 0.9 }, bower: { pos: [0.2, 0, -0.1], face: 0.5 } },
      shots: { ...base.shots, screen: { pos: [0, 1.2, 3.55], look: [0, 1.42, -3] }, kiss: { pos: [0.45, 1.75, 1.9], look: [0.35, 0.85, -1.3] }, bow: { pos: [0.6, 1.7, 2.6], look: [0.2, 0.6, -0.6] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
