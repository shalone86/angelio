// "What Is Baptism?", "Confirmation and Chrismation" and "What Is the Eucharist?" (celebrate-3d 13 to 15, Dec 2026).
// Loaded after believe, latin, east, places, pentecost, risen and how-we-live. The churches are the ones we have, set up for these moments.
//   SETS["prayer-corner-day"] the prayer corner by day, with a white and gold runner. Home base of the sacrament lessons.
//   SETS["eucharist-supper"] the Last Supper (the-cross.js), everyone sitting on top of his cushion.
//   SETS["baptism-west"]    Baptism in the Latin church (believe.js `font`). Held: candle (lit from the Easter candle). Extra mark:
//                           godfather. Extra shot: light (the child in white and the candle), pour. Part `font.pour`: water over his head, three times.
//   SETS["baptism-light"]   the same without the water parts, for a second scene in the same lesson.
//   SETS["baptism-east"]    the Byzantine church set up for Baptism (pentecost.js `chrismation-church`): the baby sits in the water of the
//                           font and part `font.dip` immerses him three times. Extra mark: priest-dip (on a step beside the font). Extra shot: dip.
//   SETS["communion-west"]  the Latin church, the first pews cleared for Holy Communion. Held: host. Marks: priest-c, receiver, next-1,
//                           next-2, behind, adore-1..3 (kneeling before the tabernacle). Shots: communion, adore.
//   SETS["communion-east"]  the Byzantine church at Holy Communion. Held: chalice (with its gold spoon), baby. Marks: priest-c, receiver,
//                           next-1..4. Shot: communion.
//   PROPS["communion-chalice"], PROPS["holy-host"], PROPS["font-baby"], PROPS["chrism-jar"], PROPS["baptism-font"]: have a .vox (Drawings checklist).
(function (root) {
  "use strict";
  if (!root.LessonCore.voxels) return;   // load how-we-live before this kit
  const { SETS, PROPS, Vox } = root.LessonCore, { heldVox, putBack, asProp } = root.LessonCore.voxels;
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const GOLD = "#d4a436", GOLD2 = "#a87c20", LIGHT = "#f0c860";

  /** The chalice of the Eastern churches: a wide foot, a stem with a knot, a deep cup, and the communion spoon standing in it. */
  const chaliceVox = () => {
    const v = new Vox(), R = [6, 6, 4.6, 2.4, 1.6, 1.6, 2.6, 3.2, 2.6, 1.6, 1.6, 3, 4.6, 5.6, 6.2, 6.4, 6.4, 6.4, 6.4, 6.4];
    R.forEach((r, y) => { for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d > r + 0.3) continue; const wall = d > r - 1; if (y > 13 && !wall) { if (y === 17) v.set(x, y, z, "#6a1428"); continue; }
      v.set(x, y, z, y === 0 || y === 7 || y === 13 ? GOLD2 : y === 19 || x + z < -r * 0.7 ? LIGHT : GOLD); } });
    v.box(0, 14, 7, 0, 18, 7, GOLD2); v.box(-1, 17, 7, 1, 17, 7, GOLD2);                                      // a small cross on the cup
    for (let i = 0; i < 13; i++) v.set(2 + Math.round(i * 0.45), 17 + i, -1, i > 10 ? GOLD2 : LIGHT);           // the spoon's long handle
    v.box(7, 30, -1, 8, 30, -1, LIGHT); v.set(7, 31, -1, LIGHT);
    return v;
  };
  /** The host: small, white and round, a cross pressed in it. */
  const hostVox = () => {
    const v = new Vox();
    for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) { const d = Math.hypot(x, y); if (d <= 7.3) v.set(x, y, 0, (x === 0 && Math.abs(y) <= 4) || (y === 1 && Math.abs(x) <= 3) ? "#dccfa8" : d > 6.4 ? "#f3ecd8" : "#fffdf6"); }
    return v;
  };
  /** A baby sitting in the water, seen from the chest up, both hands on the water. */
  const bathBabyVox = (skin = "#c89060", hair = "#33200f") => {
    const v = new Vox(), sh = "#b98052";
    for (let x = -6; x <= 6; x++) for (let y = -9; y <= -1; y++) for (let z = -4; z <= 3; z++) { const cut = (Math.abs(x) === 6) + (z === -4 || z === 3) + (y === -1); if (cut < 2) v.set(x, y, z, x < -3 && hash(x, y, z) > 0.7 ? sh : skin); }   // the chest and shoulders
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v.set(s * (6 + i), -3 - Math.round(i * 0.5) - a, b + Math.round(i * 0.5), i === 5 ? skin : a === 2 ? sh : skin);   // the arms, out to the sides
    for (let x = -7; x <= 7; x++) for (let y = 0; y <= 12; y++) for (let z = -6; z <= 6; z++) { const cut = (Math.abs(x) === 7) + (y === 0 || y === 12) + (Math.abs(z) === 6); if (cut >= 2) continue; v.set(x, y, z, y > 10 || (z < -1 && y > 3) || (y > 8 && z < 3) ? hair : skin); }   // a big round head
    for (const [x, y] of [[-2, 11], [-1, 11], [0, 11], [1, 11], [0, 10], [-1, 10]]) v.set(x, y, 6, hair);
    for (const ex of [-4, 3]) { for (const x of [0, 1]) for (const y of [4, 5, 6]) v.set(ex + x, y, 6, "#2a1a10"); v.set(ex + 1, 6, 6, "#ffffff"); }       // two eyes with their shine
    for (const x of [-6, -5, 5, 6]) v.set(x, 3, 6, "#d98a66");                                                                                         // rosy cheeks
    for (const s of [-1, 1]) v.box(s * 8, 4, -1, s * 8, 6, 1, skin);                                                                                     // ears
    return v;
  };
  /** A round silver jar for the holy chrism, a cross on its front and on its lid. */
  const chrismVox = () => {
    const v = new Vox(), R = [4, 5.4, 6.4, 7, 7.2, 7.2, 7, 6.6, 5.8, 4.4, 3.4, 3.4, 4.6, 4.6, 3.2, 1.6];
    R.forEach((r, y) => { for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) { const d = Math.hypot(x, z); if (d <= r + 0.2 && d > r - 1.6 || (y === 0 || y > 11) && d <= r + 0.2) v.set(x, y, z, y === 0 || y === 11 || y === 12 ? GOLD : x + z < -r * 0.6 ? "#eef1f6" : x > r * 0.6 ? "#a9b0bc" : "#cdd3dc"); } });
    v.box(0, 2, 8, 0, 8, 8, GOLD); v.box(-2, 6, 8, 2, 6, 8, GOLD); v.box(0, 16, 0, 0, 20, 0, GOLD); v.box(-1, 18, 0, 1, 18, 0, GOLD);
    return v;
  };
  /** The brass font of the Byzantine church with the baby in it, for the picture. */
  const fontVox = () => {
    const v = new Vox(), R = [11, 12, 12, 9, 5, 4, 4, 4, 5, 8, 11, 14, 16, 17.5, 18.5, 19, 19.5, 20, 21, 21];
    R.forEach((r, y) => { for (let x = -22; x <= 22; x++) for (let z = -22; z <= 22; z++) { const d = Math.hypot(x, z); if (d > r + 0.3 || (y > 11 && y < 18 && d < r - 1.6) || (y > 18 && d < 17.5)) continue; v.set(x, y, z, y === 18 && d < 17.5 ? (d > 15 && hash(x, y, z) > 0.5 ? "#a8dcf8" : "#58ace8") : y === 19 || y === 9 ? "#e6c065" : x + z < -r * 0.5 ? "#d9b04e" : x > r * 0.6 ? "#a8812c" : "#c8a04a"); } });
    for (let y = 10; y <= 17; y++) { const z = Math.round(R[y]) + 1; v.set(0, y, z, "#8a641c"); v.set(1, y, z, "#8a641c"); if (y === 14 || y === 15) v.box(-3, y, z, 4, y, z, "#8a641c"); }
    for (const [x, y, z, c] of bathBabyVox().m.values()) if (y + 23 > 18) v.set(x, y + 23, z, c);
    return v;
  };
  PROPS["baptism-font"] = asProp(fontVox, 0.021);
  PROPS["communion-chalice"] = asProp(chaliceVox, 0.0135); PROPS["holy-host"] = asProp(hostVox, 0.016);
  PROPS["font-baby"] = asProp(bathBabyVox, 0.021); PROPS["chrism-jar"] = asProp(chrismVox, 0.016);

  /** The first pews are cleared away, so the people before the steps can be seen. */
  const clearPews = (scene, base) => {
    const row = (x, z) => Math.abs(x) > 0.38 && Math.abs(x) < 2.75 && z > 0.05 && z < 2.8;
    for (const o of [...scene.children]) if (o.isMesh && o.geometry.type === "BoxGeometry" && row(o.position.x, o.position.z) && o.position.y > 0.05 && o.position.y < 0.8) scene.remove(o);
    const keep = base.solids.map((q, i) => !(base.solidNames[i] === "a pew" && row(q[0], q[1])));
    return { solids: base.solids.filter((_, i) => keep[i]), solidNames: base.solidNames.filter((_, i) => keep[i]) };
  };
  // ───────── home base by day: the prayer corner of the Advent lessons, morning at the window, a white and gold runner ─────────
  SETS["prayer-corner-day"] = function (THREE, scene, opts) {
    const base = SETS["prayer-corner"](THREE, scene, { ...opts, sky: "day" });
    scene.traverse((o) => { if (o.isMesh && o.material?.color?.getHexString() === "5b2d86") o.material.color.set("#f3eee2"); });
    const m = new THREE.MeshLambertMaterial({ color: "#d4a436" });
    for (const dx of [-0.17, 0.17]) for (const [h, d, y, z] of [[0.004, 0.8, 0.784, -1.45], [0.25, 0.004, 0.66, -1.052]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, h, d), m); b.position.set(0.2 + dx, y, z); scene.add(b); }
    scene.add(new THREE.HemisphereLight("#fff6e8", "#8a7060", 0.24));
    const fill = new THREE.DirectionalLight("#fff2dc", 0.2); fill.position.set(1.0, 2.6, 4.5); fill.target.position.set(-0.6, 0.6, -1.2); scene.add(fill, fill.target);
    // boards under the floor: the grass outside showed through the cracks between the planks (his note, Dec 22)
    const under = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.02, 9), new THREE.MeshLambertMaterial({ color: "#2a1810" })); under.position.set(0, -0.1, 0.9); scene.add(under);
    return { ...base, marks: { ...base.marks, rug: { pos: [1.3, 0, 0.1], face: -0.35 }, "board-side": { pos: [2.0, 0, -0.68], face: -0.75 } } };          // a step back, so the child is not cut off
  };

  // The Last Supper with everyone sitting on top of his cushion, not sunk into it and the floor (his note, Dec 22). The
  // marks of `last-supper` itself stay as they are for the lessons made with them.
  SETS["eucharist-supper"] = function (THREE, scene, opts) {
    const base = SETS["last-supper"](THREE, scene, opts), marks = { ...base.marks }, UP = 0.103;
    for (const k of ["jesus", ...Array.from({ length: 12 }, (_, i) => `a${i + 1}`)]) marks[k] = { ...marks[k], pos: [marks[k].pos[0], UP, marks[k].pos[2]] };
    return { ...base, marks, shots: { ...base.shots, bread: { pos: [0.15, 1.98, 2.7], look: [0, 0.74, -1.2] } } };
  };

  // ───────── Baptism ─────────
  SETS["baptism-west"] = function (THREE, scene, opts) {
    const base = SETS.font(THREE, scene, opts), candle = new THREE.Group(), c = PROPS["hand-candle"](THREE);
    candle.add(c.group); scene.add(candle); c.group.position.set(-0.011, -0.24, -0.011); candle.position.set(0, -9, 0);
    candle.userData.box = new THREE.Vector3(0.1, 0.5, 0.1); candle.userData.grip = [0.0, 0.06, 0.03];
    // part `font.pour`: the water runs from the priest's hand over the child's head, three times
    const wet = new THREE.MeshLambertMaterial({ color: "#a8e4ff", emissive: new THREE.Color("#4ba4dc"), transparent: true, opacity: 0.85, depthWrite: false }); let pour = 0;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 28), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false })); ring.visible = false;
    const drops = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.05, 0.034), wet); m.visible = false; m.renderOrder = 3; scene.add(m); return m; });
    const tiny = !!opts?.infant, FX = -0.25, FZ = -1.05;
    // `infant: true`: a baby held over the font (marks infant-mom, infant-priest): the font stands lower, his mom on a step, and the water runs over his head into the font
    if (tiny) { const low = new THREE.Group(); low.position.y = -0.5; for (const o of [...scene.children]) if (Math.abs(o.position.x - FX) < 1e-6 && Math.abs(o.position.z - FZ) < 1e-6) low.add(o); scene.add(low);
      for (const o of scene.children) if (Math.abs(o.position.x + 1.15) < 1e-6 && Math.abs(o.position.z + 1.25) < 1e-6) { o.position.x = -2.0; o.position.z = -1.7; }                       // the Easter candle, behind the font: his mom stands where it was
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.74), new THREE.MeshLambertMaterial({ color: "#7a4a2a" })); step.position.set(-1.0, 0.15, FZ - 0.16); step.castShadow = step.receiveShadow = true; scene.add(step); const his = step.clone(); his.scale.set(1.1, 0.43 / 0.3, 0.8); his.position.set(-0.24, 0.215, -1.82); scene.add(his);    // a step for each: he stands behind the font, his cup right over the baby's head
      ring.rotation.x = -Math.PI / 2; ring.position.set(FX - 0.1, 0.45, FZ); ring.renderOrder = 3; scene.add(ring); }
    const [HX, HY, HZ] = [0.46, 1.2, -0.36], [CX, CY, CZ] = [0.16, 1.03, -0.16];                                  // from his hand to the crown of the head
    // a baby: the water falls straight down from the cup in one stream, spreads over his head, and runs off it into the font (never sideways: "like a fountain", his wife, Dec 27)
    const CUP = [-0.49, 1.15, -1.17], HEAD = [-0.51, 0.92, -1.1], WATER = 0.45;
    const pourOver = (m, i, idle, third) => {
      const stream = i < 14, k = (idle * (stream ? 2.6 : 1.25) + (stream ? i / 14 : hash(i, 1))) % 1, late = Math.min(1, third * 9);                      // it starts at the cup, and only then runs over the head
      if (stream) { const y = CUP[1] - k * k * (CUP[1] - HEAD[1]) - k * 0.02; m.visible = 1 - k > 1 - late; m.scale.set(0.8, 1.5, 0.8); m.position.set(CUP[0] + (HEAD[0] - CUP[0]) * k + (hash(i, 3) - 0.5) * 0.016, y, CUP[2] + (HEAD[2] - CUP[2]) * k + (hash(i, 5) - 0.5) * 0.016); return; }
      const a = (hash(i, 7) - 0.5) * 3.6, R = [0.175, 0.2], out = Math.min(1, k / 0.35), down = Math.max(0, (k - 0.3) / 0.7); m.visible = third > 0.1; m.scale.set(0.85, 0.7 + down, 0.85);
      m.position.set(HEAD[0] + Math.cos(a) * R[0] * out, HEAD[1] + 0.012 - down * down * (HEAD[1] - WATER), HEAD[2] + Math.sin(a) * R[1] * out);
    };
    const water = (idle) => { if (tiny) { const on = pour > 0 && pour < 1, k = (idle * 0.9) % 1; ring.visible = on; ring.scale.setScalar(0.06 + k * 0.24); ring.material.opacity = 0.7 * (1 - k); }
    drops.forEach((m, i) => {
      const third = (pour * 3) % 1, on = pour > 0 && pour < 1 && third < 0.72, k = (idle * 1.1 + i / drops.length) % 1; m.visible = on; if (!on) return;
      if (tiny) return pourOver(m, i, idle, third);
      const j = (hash(i, 3) - 0.5) * 0.05, l = (hash(i, 7) - 0.5) * 0.34;
      if (k < 0.45) { const q = k / 0.45; m.position.set(HX + (CX - HX) * q + j, HY + (CY - HY) * q * q + Math.sin(q * Math.PI) * 0.05, HZ + (CZ - HZ) * q + j); }
      else { const q = (k - 0.45) / 0.55, f = 0.35; m.position.set(CX + l * Math.min(1, q * 2.5) + Math.sin(f) * 0.24 * Math.min(1, q * 3), CY + 0.03 - Math.max(0, q - 0.33) * 0.75, CZ + Math.cos(f) * 0.25 * Math.min(1, q * 3)); }
    }); };
    return { ...base, ...clearPews(scene, base), held: { ...base.held, candle },
      marks: { ...base.marks, "infant-mom": { pos: [-0.98, 0.3, -1.2], face: 1.5 }, "infant-priest": { pos: [-0.21, 0.43, -1.81], face: -0.1 }, dad: { pos: [1.75, 0, -0.45], face: -0.6 }, mom: { pos: [-1.3, 0, -0.4], face: 0.6 }, godfather: { pos: [1.0, 0, 0.0], face: -0.35 }, "priest-by": { pos: [1.95, 0, -0.55], face: -0.5 } },
      shots: { ...base.shots, wide: { pos: [0.2, 2.0, 3.5], look: [0.2, 0.75, -0.9] }, pour: { pos: [0.75, 1.75, 1.75], look: [0.2, 0.72, -0.6] }, infant: { pos: [0.1, 1.75, 1.35], look: [-0.2, 0.72, -0.95] }, light: { pos: [0.3, 1.7, 3.1], look: [0.35, 0.72, -0.4] } },
      parts: { ...base.parts, "font.pour": { fade: 5.4, set(v) { pour = v; } } },
      tick(t, idle, since) { base.tick?.(t, idle, since); water(idle); candle.position.set(0, -9, 0); candle.quaternion.identity(); } };
  };
  /** The same church a moment later, for the candle: without the water parts (two scenes of a lesson can't share a part's name). */
  SETS["baptism-light"] = (THREE, scene, opts) => ({ ...SETS["baptism-west"](THREE, scene, opts), parts: {} });
  SETS["baptism-east"] = function (THREE, scene, opts) {
    const base = SETS["chrismation-church"](THREE, scene, opts), FX = 0, FZ = -0.25; let dip = 0;
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.7), new THREE.MeshLambertMaterial({ color: "#7a4a2a" })); step.position.set(-0.92, 0.1, FZ); step.castShadow = step.receiveShadow = true; scene.add(step);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.74), new THREE.MeshLambertMaterial({ color: "#9a6238" })); top.position.set(-0.92, 0.214, FZ); top.receiveShadow = true; scene.add(top);
    const baby = new THREE.Group(); baby.add(bathBabyVox().mesh(THREE, 0.021, { mat: { emissive: new THREE.Color("#2a1c10") } })); scene.add(baby);
    return { ...base,
      marks: { ...base.marks, "priest-dip": { pos: [-0.86, 0.23, FZ], face: 1.2 }, godma: { pos: [1.06, 0, -0.42], face: -0.75 }, "kin-l": { pos: [-1.75, 0, 0.35], face: 0.5 }, "kin-r": { pos: [1.95, 0, 0.2], face: -0.5 }, "kin-2r": { pos: [2.66, 0, 0.92], face: -0.6 } },
      shots: { ...base.shots, dip: { pos: [0.3, 2.5, 5.0], look: [0.3, 0.82, -0.3] } },
      parts: { ...base.parts, "font.dip": { fade: 6, set(v) { dip = v; } } },
      tick(t, idle, since) {
        base.tick?.(t, idle, since);
        const k = dip > 0 && dip < 1 ? Math.sin(dip * Math.PI * 3) ** 2 : 0;          // down and up three times
        baby.position.set(FX, 1.1 - k * 0.16 + Math.sin(idle * 1.7) * 0.004, FZ); baby.rotation.set(0, 0.1 + Math.sin(idle * 0.6) * 0.06, 0);
      } };
  };

  // ───────── Holy Communion ─────────
  SETS["communion-west"] = function (THREE, scene, opts) {
    const base = SETS["latin-church"](THREE, scene, { season: "green", ...opts });
    const cleared = clearPews(scene, base), held = { host: heldVox(THREE, scene, hostVox(), 0.0125) }; held.host.traverse((o) => { if (o.material?.emissive) o.material.emissive = new THREE.Color("#6a6456"); });
    held.host.userData.grip = [0, 0.1, 0.05];
    return { ...base, ...cleared, held: { ...base.held, ...held },
      marks: { ...base.marks, "priest-c": { pos: [-0.5, 0, -0.35], face: 0.9 }, receiver: { pos: [0.48, 0, -0.1], face: -0.6 }, "next-1": { pos: [1.32, 0, 0.0], face: -0.6 }, "next-2": { pos: [2.2, 0, 0.1], face: -0.6 }, behind: { pos: [-1.5, 0, -0.55], face: 0.6 },
"adore-1": { pos: [-1.2, 0, -0.5], face: 2.7 }, "adore-2": { pos: [-0.62, 0, 0.3], face: 2.8 }, "adore-3": { pos: [-0.02, 0, 1.1], face: 2.9 } },
      shots: { ...base.shots, communion: { pos: [0.2, 2.0, 3.6], look: [0.3, 0.78, -0.4] }, adore: { pos: [1.75, 1.95, -2.0], look: [-0.45, 0.62, 0.15] } },
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); } };
  };
  SETS["communion-east"] = function (THREE, scene, opts) {
    const base = SETS["byzantine-church"](THREE, scene, opts), held = { chalice: heldVox(THREE, scene, chaliceVox(), 0.0135) }, fill = new THREE.PointLight("#fff0dc", 0.42, 7, 1.1);
    held.chalice.userData.grip = [0, 0, 0]; fill.position.set(0, 2.3, 3.6); scene.add(fill);
    const baby = new THREE.Group(), b = PROPS["swaddled-baby"](THREE).group; b.rotation.z = -0.2; b.position.set(-0.15, 0.17, 0.29); baby.add(b); scene.add(baby); baby.userData.box = new THREE.Vector3(0.8, 0.3, 0.26); baby.userData.grip = [0, -0.06, 0.02]; baby.position.set(0, -9, 0);
    return { ...base, held: { ...base.held, ...held, baby },
      marks: { ...base.marks, "priest-c": { pos: [-0.72, 0, 0.1], face: 0.75 }, receiver: { pos: [0.55, 0, 0.2], face: -0.2 }, "next-1": { pos: [1.5, 0, 0.3], face: -0.6 }, "next-2": { pos: [2.36, 0, 0.55], face: -0.6 }, "next-3": { pos: [-1.75, 0, -0.1], face: 0.6 }, "next-4": { pos: [-2.68, 0, 0.35], face: 0.7 } },
      shots: { ...base.shots, communion: { pos: [0.1, 2.1, 4.5], look: [0.1, 0.78, 0.0] }, "communion-ask": { pos: [-0.95, 2.1, 4.7], look: [-1.0, 0.85, 0.0] } },   // ask: the priest stays clear of the answers
      tick(t, idle, since) { base.tick?.(t, idle, since); putBack(held); baby.position.set(0, -9, 0); baby.quaternion.identity(); } };
  };
})(typeof window !== "undefined" ? window : globalThis);
