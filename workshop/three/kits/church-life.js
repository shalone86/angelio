// "Bishops, Priests and Deacons", "Mass and the Divine Liturgy" and "Inside a Church" (celebrate-3d 19 to 21, Dec 2026).
// Loaded after healing-and-marriage.js. The churches are the ones we have, set up for these moments:
//   SETS["ordination-west"] an ordination in the Latin church (communion-west: the first pews cleared). Marks: bishop-o, ordinand
//                           (kneeling), deacon-o, priest-o, kin-l, kin-l2, three-l, three-m, three-r (`step: none`). Shots: hands, three.
//   SETS["ordination-east"] the same in the Byzantine church. Marks as there. Shot: hands.
//   SETS["church-tour"]     the Latin church for a look around (communion-west). Marks: by-mary, by-mary-2. Shots: lamp, rack.
//   SETS["mission-hill"]    Jesus sends his apostles (the-church.js `keys-hill`, a little more room). Marks as there.
//   SETS["gospel-west"]     the Gospel at the ambo (latin-church). Mark: reader. Shot: read.
//   SETS["entrance-east"]   the processions of the Divine Liturgy, before the icon screen. Held: gospel (the Gospel Book, upright), chalice.
//                           Marks: carrier, deacon-e, light-l, light-r. Shot: carry.
//   SETS["icon-kiss"]       the Byzantine church, someone bowing before the icon on the tetrapod. Marks: kisser, wait-1, wait-2, bower. Shots: screen (the icon screen, over the heads), kiss, bow.
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;   // load how-we-live before this kit
  const { SETS, PROPS, Vox } = root.LessonCore, { heldVox, putBack, boxer } = root.LessonCore.voxels;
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
    const base = SETS["byzantine-church"](THREE, scene, opts); glow(THREE, scene, 0, 2.3, 3.4); step(THREE, scene);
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
    return { ...base, marks: { ...base.marks, p10: { ...b, pos: [b.pos[0] + d, b.pos[1], b.pos[2] - 0.14] } } };
  };

  // the Gospel read at the ambo, the reader's face clear of it
  SETS["gospel-west"] = function (THREE, scene, opts) {
    const base = SETS["latin-church"](THREE, scene, { season: "green", ...opts }); glow(THREE, scene, 1.2, 2.2, -0.6, 0.3);
    const P = base.marks.ambo.pos[1], add = boxer(THREE, scene); add(0.86, 0.54, 0.6, "#7a4a2a", 1.97, P + 0.27, -2.98);     // a step behind the ambo, so the reader looks over it
    return { ...base, marks: { ...base.marks, reader: { pos: [1.97, P + 0.54, -2.96], face: -0.12 } }, shots: { ...base.shots, read: { pos: [1.55, 2.1, 0.75], look: [1.2, 1.4, -2.8] } } };
  };

  /** The Gospel Book held up, its gold cover to the people. */
  const uprightGospel = () => { const v = new Vox(); for (const [a, b, c, q] of PROPS["gospel-book"].vox().m.values()) v.set(a, -c, b, q); return v; };
  SETS["entrance-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), held = { gospel: heldVox(THREE, scene, uprightGospel(), 0.0165), chalice: heldVox(THREE, scene, PROPS["communion-chalice"].vox(), 0.0135) };
    held.gospel.userData.grip = [0, -0.21, 0.17]; held.chalice.userData.grip = [0, 0, 0]; glow(THREE, scene, 0, 2.2, 2.8);
    return { ...base, held: { ...(base.held || {}), ...held },
      marks: { ...base.marks, carrier: { pos: [0, 0, -0.1], face: 0.1 }, "deacon-e": { pos: [1.15, 0, -0.4], face: -0.2 }, "light-l": { pos: [-1.1, 0, -0.35], face: 0.3 }, "light-r": { pos: [2.15, 0, -0.35], face: -0.4 } },
      shots: { ...base.shots, carry: { pos: [0.55, 1.95, 3.45], look: [0.4, 0.95, -0.35] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };

  SETS["icon-kiss"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts); glow(THREE, scene, 0, 2.2, 1.6, 0.36);
    return { ...base,
      marks: { ...base.marks, kisser: { pos: [0.98, 0, -1.2], face: -1.2 }, "wait-1": { pos: [1.95, 0, -0.75], face: -1.0 }, "wait-2": { pos: [-1.35, 0, -0.95], face: 0.9 }, bower: { pos: [0.2, 0, -0.1], face: 0.5 } },
      shots: { ...base.shots, screen: { pos: [0, 2.35, 2.4], look: [0, 2.42, -3] }, kiss: { pos: [0.45, 1.75, 1.9], look: [0.35, 0.85, -1.3] }, bow: { pos: [0.6, 1.7, 2.6], look: [0.2, 0.6, -0.6] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
