// "A Walk Through the Mass" and "A Walk Through the Divine Liturgy" (celebrate-3d 27 and 28, Dec 2026). Loaded after church-life.js.
// The churches are the ones we have, set up so that people can walk in them:
//   SETS["mass-walk"]     the Latin church (the-church.js `one-faith-latin`) with a wider aisle, so that a procession fits between the pews.
//                         Marks: s1…s4, t1…t4, u1…u4 (standing, three rows, left to right), s1-sit… (on the pew behind them), s1-kneel…;
//                         in-cross, in-l, in-r, in-priest (at the doors) and go-cross, go-l, go-r, go-priest, turn-priest (up by the altar);
//                         bring-1, bring-2 → give-1, give-2 and take-priest (the gifts); reader. Held: host, bread, wine.
//                         Shots: procession (from the altar, down the aisle), greet, listen (the ambo over the heads), gospel, faces, offer, up (the host), peace.
//   SETS["liturgy-walk"]  the Byzantine church (church-life.js `entrance-east`). `gifts: true`: the chalice and the diskos on the holy table (`lifted`: the bread is in the priest's hands).
//                         Marks: at-table (the priest on the step before the holy table), door-priest (reading the Gospel to us), from-priest,
//                         from-l, from-r (where a procession starts). Held: gospel, gifts, lamb (the holy bread).
//                         Shots: inside (from behind the holy table, out through the doors), smoke, reading.
//   SETS["mass-altar"]    mass-walk at the consecration: held host and chalice that lie on the altar, are lifted up and put down again.
//   PROPS["bread-bowl"], ["wine-cruet"]: the gifts the family carries up at Mass, each with a .vox for the Drawings checklist.
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels || !root.LessonCore.SETS["entrance-east"]) return;   // load church-life before this kit
  const { SETS, PROPS, Vox } = root.LessonCore, { heldVox, putBack, boxer, asProp } = root.LessonCore.voxels;
  const glow = (THREE, scene, x, y, z, k = 0.36) => { const l = new THREE.PointLight("#fff0dc", k, 7, 1.1); l.position.set(x, y, z); scene.add(l); };
  const at = (x, z, face = Math.PI, y = 0) => ({ pos: [x, y, z], face });

  /** A gold bowl on a foot, full of small round breads for Mass. */
  const bowlVox = () => {
    const v = new Vox(), G = "#d4a436", D = "#a87c20", L = "#f0c860", R = [4.2, 3.2, 1.7, 1.7, 3.4, 6.2, 7.6, 8.3, 8.6];
    R.forEach((r, y) => { for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { const d = Math.hypot(x, z); if (d <= r && (y < 5 || d > r - 1.6)) v.set(x, y, z, y === 0 || y === 4 ? D : y === 8 ? L : x + z < -r * 0.7 ? L : G); } });
    for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) if (Math.hypot(x, z) <= 6.9) v.set(x, 7, z, "#efe2c2");
    for (const [cx, cz, y] of [[-3, -2, 8], [3, -3, 8], [0, 3, 8], [4, 2, 8], [-4, 3, 8], [0, -1, 9]]) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.abs(x) + Math.abs(z) < 4) v.set(cx + x, y, cz + z, x === 0 || z === 0 ? "#e2cf9e" : "#fdf8ea");
    return v;
  };
  /** A glass jug of red wine with a gold lid and a handle. */
  const cruetVox = () => {
    const v = new Vox(), G = "#d4a436", W = ["#8a1c34", "#7c182e", "#96243e"], C = "#dcebf0", R = [3.4, 4, 4.4, 4.6, 4.6, 4.4, 4, 3.4, 2.7, 2.1, 1.8, 1.8, 2.2, 2.8];
    R.forEach((r, y) => { for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2) v.set(x, y + 1, z, y > 8 ? C : d > r - 0.9 && x < -r * 0.45 && z > 0 ? "#c86a80" : W[(x * 3 + y * 5 + z + 60) % 3]); } });
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= 4.2) v.set(x, 0, z, G);
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) <= 2.4) v.set(x, 15, z, G);
    v.box(0, 16, 0, 0, 17, 0, G); v.box(4, 12, 0, 6, 12, 0, C); v.box(7, 6, 0, 7, 11, 0, C); v.box(5, 5, 0, 6, 5, 0, C);
    return v;
  };
  PROPS["bread-bowl"] = asProp(bowlVox, 0.0165); PROPS["wine-cruet"] = asProp(cruetVox, 0.0165);
  const wafer = () => { const v = new Vox(); for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) { const d = Math.hypot(x, y); if (d <= 8.3) for (let z = 0; z < 2; z++) v.set(x, y, z, d > 7.2 ? "#efe4c4" : (x === 0 && Math.abs(y) < 5) || (y === 1 && Math.abs(x) < 4) ? "#dcc894" : "#fffaf0"); } return v; };

  SETS["mass-walk"] = function (THREE, scene, opts) {
    const base = SETS["one-faith-latin"](THREE, scene, { season: "green", ...opts }), P = base.room.P, OUT = 0.5;
    // the pews move out on both sides, and the rows a little apart, so that nobody's arms touch them
    const back = (z) => (z > 1.95 ? 0.6 : z > 0.85 ? 0.3 : 0), pew = (x, z) => Math.abs(x) > 0.38 && Math.abs(x) < 2.75 && z > -0.1 && z < 2.8;
    for (const o of scene.children) if (o.isMesh && o.geometry.type === "BoxGeometry" && pew(o.position.x, o.position.z) && o.position.y > 0.05 && o.position.y < 0.8) { o.position.x += Math.sign(o.position.x) * OUT; o.position.z += back(o.position.z); }
    const solids = base.solids.map((q, i) => (base.solidNames[i] === "a pew" ? [q[0] + Math.sign(q[0]) * OUT, q[1] + back(q[1]), ...q.slice(2)] : q));
    const held = { host: heldVox(THREE, scene, wafer(), 0.013), bread: heldVox(THREE, scene, bowlVox(), 0.0165), wine: heldVox(THREE, scene, cruetVox(), 0.0165) };
    held.host.traverse((o) => { if (o.material?.emissive) o.material.emissive = new THREE.Color("#6a6456"); });
    held.host.userData.grip = [0, 0.19, 0.08]; held.bread.userData.grip = [0, 0.1, 0.2]; held.wine.userData.grip = [0, 0.05, 0.08];
    glow(THREE, scene, 0, 2.5, 2.4, 0.34);
    const X = [-2.34, -1.4, 1.4, 2.34], rows = {}, R = [["s", -0.54, 0.2], ["t", 0.95, 1.6], ["u", 2.37, 3.0]];
    for (const [r, z, seat] of R) X.forEach((x, i) => { const n = r + (i + 1); rows[n] = at(x, z); rows[n + "-sit"] = at(x, seat - 0.2, Math.PI, 0.53); rows[n + "-kneel"] = at(x, z); });
    return { ...base, solids, held: { ...(base.held || {}), ...held },
      ground: (x, z) => (Math.abs(x) > 3.9 ? 0 : z <= -2.0 ? P + 0.012 : z <= -1.75 ? 0.2 : z <= -1.5 ? 0.1 : 0),     // up the three steps
      marks: { ...base.marks, ...rows,
        "server-l": at(-1.23, -2.42, 0.25, P + 0.02), "server-r": at(1.23, -2.42, -0.25, P + 0.02),
        "in-cross": at(0, 1.35), "in-l": at(-0.48, 2.45), "in-r": at(0.48, 2.45), "in-priest": at(0, 3.75),
        "go-cross": at(0, -0.4), "go-l": at(-0.48, 0.7), "go-r": at(0.48, 0.7), "go-priest": at(0, 1.95),
        "greet-priest": at(-1.5, -2.35, 0.25, P + 0.012),
        "bring-1": at(0.42, 2.0), "bring-2": at(-0.38, 2.5), "give-1": at(0.32, -0.68), "give-2": at(-0.55, -0.26), "take-priest": at(1.2, -1.64, -0.75, 0.1),
        reader: { pos: [1.97, P + 0.54, -2.96], face: -0.12 }, "listen-priest": at(-1.5, -2.86, 0.3, P + 0.012) },
      shots: { ...base.shots, procession: { pos: [0.75, 3.15, -3.5], look: [0, 0.45, 1.2] }, greet: { pos: [-0.35, 1.95, 1.2], look: [-0.9, 1.05, -2.6] }, listen: { pos: [-0.4, 3.0, 3.7], look: [0.6, 1.0, -2.2] }, gospel: { pos: [0.95, 2.35, -0.75], look: [1.85, 1.35, -2.9] },
        faces: { pos: [0.1, 3.25, -3.75], look: [-0.12, 0.12, 0.6] }, offer: { pos: [0.0, 2.8, -3.5], look: [0.05, 0.42, -0.15] }, up: { pos: [0.4, 2.0, -0.05], look: [0.4, 1.28, -2.95] }, over: { pos: [0.2, 2.75, 4.4], look: [0, 0.95, -1.9] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };
  // the priest at the ambo stands on a step, so that he looks over it
  SETS["mass-word"] = function (THREE, scene, opts) { const base = SETS["mass-walk"](THREE, scene, opts), P = base.room.P, add = boxer(THREE, scene); add(0.86, 0.54, 0.6, "#7a4a2a", 1.97, P + 0.27, -2.98); return base; };

  // the altar at the consecration: the host lies on the paten and the chalice stands by it, until the priest lifts them (`holds: { host: … }`,
  // `holds: { chalice: … }`, pose hold-out, then hold-high) and puts them down again (`none`). He stands a step higher, so his hands clear the altar.
  SETS["mass-altar"] = function (THREE, scene, opts) {
    const base = SETS["mass-walk"](THREE, scene, { ...opts, gifts: true }), P = base.room.P, S = 0.015, Y = P + 0.65, Z = -2.6, G = PROPS["chalice-paten"].vox();
    for (const o of [...scene.children]) if (Math.abs(o.position.x) < 0.02 && Math.abs(o.position.y - Y) < 0.02 && Math.abs(o.position.z - Z) < 0.02) scene.remove(o);   // the set's own, in one piece
    for (const o of scene.children) if (Math.abs(o.position.x) < 0.02 && Math.abs(o.position.y - P) < 0.02 && Math.abs(o.position.z + 3.73) < 0.02) { o.scale.z = 0.5; o.position.z = -3.86; }   // the tabernacle, flatter: his head was in it
    const cloth = new Vox(), cup = new Vox();
    for (const [x, y, z, c] of G.m.values()) { if (x > 2 && y > 0) cup.set(x - 9, y, z, c); else if (y < 3) cloth.set(x, y, z, c); }
    const cm = cloth.mesh(THREE, S); cm.position.set(0, Y, Z); scene.add(cm);
    const host = heldVox(THREE, scene, wafer(), 0.0098), chalice = heldVox(THREE, scene, cup, S, [9.5 * S, Y + S, Z + 0.5 * S]);
    host.traverse((o) => { if (o.material?.emissive) o.material.emissive = new THREE.Color("#4a463a"); });
    host.userData.home = host.userData.rest = [-7.5 * S, Y + 3 * S + 0.0125, Z + 0.5 * S];
    for (const g of [host, chalice]) { g.userData.back = true; g.userData.turn = 0; g.userData.arc = [0.06, 0.05]; }
    host.userData.grip = [0, 0.02, 0.03]; chalice.userData.grip = [0, -0.06, 0.02];
    const add = boxer(THREE, scene); add(1.2, 0.12, 0.44, "#c8b898", 0, P + 0.34, -3.4);
    return { ...base, held: { ...base.held, host, chalice }, marks: { ...base.marks, "priest-altar": { pos: [0, P + 0.4, -3.4], face: 0 } },
      shots: { ...base.shots, side: { pos: [2.1, 1.7, -2.5], look: [0, 1.35, -3.0] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack({ host, chalice }); host.rotation.x = -Math.PI / 2; } };
  };

  SETS["liturgy-walk"] = function (THREE, scene, opts) {
    const base = SETS["entrance-east"](THREE, scene, opts); glow(THREE, scene, 0, 2.4, -4.0, 0.4);
    const add = boxer(THREE, scene); add(1.3, 0.21, 0.66, "#a8432f", 0, 0.105, -3.44); add(1.1, 0.21, 0.56, "#a8432f", 0, 0.315, -3.44);      // the steps before the holy table
    const lamb = new Vox(); lamb.box(-4, 0, -4, 4, 6, 4, "#f2dfb8"); lamb.box(-4, 7, -4, 4, 7, 4, "#d9a866"); for (let i = -4; i <= 4; i++) { lamb.set(i, 7, 0, "#a8743f"); lamb.set(0, 7, i, "#a8743f"); lamb.set(i, 3, 5, "#a8743f"); lamb.set(0, Math.min(6, i + 4), 5, "#a8743f"); }
    base.held.gospel.userData.grip = opts?.book === "table" ? [0, -0.05, 0.1] : base.held.gospel.userData.grip;      // held up high over the holy table, never into it
    const bread = heldVox(THREE, scene, lamb, 0.021); bread.userData.grip = [0, 0.09, 0.16];
    if (opts?.gifts) for (const [n, x, z] of [["plain-chalice", 0.3, -4.03], ["diskos", -0.27, -4.05]]) { let g = PROPS[n](THREE, {}).group; if (n === "diskos" && opts.gifts === "lifted") { const v = new Vox(); for (const [a, b, c, q] of PROPS.diskos.vox().m.values()) if (b < 8) v.set(a, b, c, b === 7 && Math.hypot(a, c) <= 6 ? "#d4a436" : q); g = new THREE.Group(); g.add(v.mesh(THREE, 0.0135)); }
      g.position.set(x, 0.85, z); scene.add(g); }
    return { ...base, held: { ...base.held, lamb: bread },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack({ bread }); },
      marks: { ...base.marks, "at-table": at(0, -3.42, Math.PI, 0.42), "door-priest": at(-0.95, -1.85, 0.12), "from-l": at(-2.9, 0.3, Math.PI), "from-r": at(-1.0, 0.7, Math.PI), "from-priest": at(-2.2, 1.9, Math.PI) },
      shots: { ...base.shots, inside: { pos: [-1.2, 2.0, -5.65], look: [0.62, 1.12, -3.2] }, side: { pos: [2.0, 1.7, -4.6], look: [0, 1.2, -3.7] }, smoke: { pos: [0.15, 1.95, 1.9], look: [-0.5, 0.85, -1.5] }, reading: { pos: [0.2, 2.35, 2.9], look: [-0.5, 0.85, -1.8] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
