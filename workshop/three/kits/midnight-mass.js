// Midnight Mass: the Latin church (kits/latin.js) on Christmas night. White and gold, lit low until the Gloria, two
// Christmas trees in the sanctuary, and the crib by the steps where the Child is laid at the end of Mass (DPPL 111).
//   SETS["midnight-church"]: marks crib, crib-baby; shots crib, people; part church.glory (the lights come up)
//   PROPS["church-crib"]: the manger (kits/christmas.js) before a stable wall with a thatched eave and a star; tap `crib.manger`
//   PROPS["church-tree"]: an evergreen with gold lights
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;

  function treeVox() {
    const v = new Vox(), greens = ["#1f5a34", "#256b3c", "#1a4e2c", "#2c7a46"];
    v.box(-1, 0, -1, 0, 5, 0, "#5e3a1e");                                   // the trunk
    v.box(-3, 0, -3, 2, 1, 2, "#8a2a32");                                   // a red skirt round the foot
    for (let y = 5; y <= 46; y++) {                                         // boughs in tiers, each a cone
      const tier = (y - 5) % 9, r = Math.max(0.6, (46 - y) * 0.27 + 1.2 - tier * 0.33);
      for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) for (let z = -Math.ceil(r); z <= Math.ceil(r); z++) {
        const d = Math.hypot(x + 0.5, z + 0.5);
        if (d > r) continue;
        const edge = d > r - 1.3, h = hash(x, y, z);
        v.set(x, y, z, edge && h < 0.075 ? "#ffd86a" : edge && h < 0.11 ? "#c0262d" : greens[Math.floor(hash(x, y + 3, z) * 4)]);
      }
    }
    v.box(-1, 47, -1, 0, 49, 0, "#ffd86a"); v.set(-2, 48, 0, "#ffd86a"); v.set(1, 48, 0, "#ffd86a");   // the star
    return v;
  }
  PROPS["church-tree"] = function (THREE, { glow }) {
    const group = new THREE.Group(), V = 0.05;
    const m = treeVox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#161208") } }); group.add(m);
    const g = glow("#ffe08a", 0.5); g.position.set(0, 48 * V, 0.06); group.add(g);
    const light = new THREE.PointLight("#ffd27a", 0.5, 2.6, 2); light.position.set(0, 1.3, 0.6); group.add(light);
    return { group, tick(t, idle) { light.intensity = 0.5 + Math.sin(idle * 2.1) * 0.06; g.material.uniforms.amt.value = 0.8 + Math.sin(idle * 3) * 0.12; } };
  };
  PROPS["church-tree"].vox = treeVox;

  PROPS["church-crib"] = function (THREE, ctx) {
    const inner = PROPS.manger(THREE, { ...ctx, spec: { ...(ctx.spec || {}), baby: false } });
    const group = new THREE.Group(); group.add(inner.group);
    const v = new Vox(), wood = (x, y, z) => ["#6e4526", "#7a4e2c", "#5e3a1e"][Math.floor(hash(x, y, z) * 3)];
    for (const x of [-16, 15]) v.box(x, 0, -9, x, 28, -9, wood);                                       // two posts at the back
    for (let x = -18; x <= 17; x++) for (let z = -11; z <= -6; z++) {                                  // a short thatched eave over the back wall (open above the manger, so the Child can be seen)
      const y = 29 + Math.round((-6 - z) * 0.3);
      v.set(x, y, z, wood); if (hash(x, 9, z) < 0.5) v.set(x, y + 1, z, hash(x, 2, z) < 0.5 ? "#b8974a" : "#a8863e");
    }
    for (let x = -16; x <= 15; x++) for (let y = 0; y <= 26; y++) if ((x + 16) % 4 !== 3) v.set(x, y, -10, wood);   // the back wall, planks with gaps
    for (let x = -17; x <= 16; x++) for (let z = -9; z <= 9; z++) if (hash(x, 5, z) < 0.6) v.set(x, 0, z, hash(x, 6, z) < 0.5 ? "#e0bd62" : "#c9a24a");   // straw on the floor
    const V = 0.035, m = v.mesh(THREE, V, { mat: { emissive: new THREE.Color("#141008") } }); m.position.set(-0.5 * V, 0, -0.5 * V); group.add(m);
    const star = ctx.glow("#fff0b0", 0.34); star.position.set(0, 35 * V, -0.2); group.add(star);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.7), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 0.5, 0); group.add(hit);
    const spot = new THREE.Object3D(); spot.position.set(0, 0.55, 0); group.add(spot);
    return {
      group, hits: { manger: hit }, spots: { manger: spot, baby: inner.spots.baby },
      tick(t, idle) { inner.tick(t, idle); for (const c of inner.group.children || []) if (c.isPointLight) c.intensity = 0.22;   // softer than in the dark cave
        star.material.uniforms.amt.value = 0.8 + Math.sin(idle * 2.4) * 0.15; },
    };
  };

  SETS["midnight-church"] = function (THREE, scene, opts = {}) {
    const base = SETS["latin-church"](THREE, scene, { season: "white", night: true, ...opts });
    const P = base.room.P;
    const warm = new THREE.PointLight("#ffdf9a", 0, 11, 1.4); warm.position.set(0, 3.4, -1.6); scene.add(warm);
    const nave = new THREE.PointLight("#ffe7b8", 0, 10, 1.6); nave.position.set(0, 3.2, 2.2); scene.add(nave);
    const back = new THREE.PointLight("#cfd6ff", 0.75, 9, 1.5); back.position.set(0, 3.0, 5.0); scene.add(back);   // from behind the rows, on the people's backs
    const candle = new THREE.PointLight("#ffb866", 0.55, 5, 1.8); candle.position.set(0, P + 1.2, -2.6); scene.add(candle);
    // the red missal, open on the altar before the priest (his note, Dec 19): tilted toward him
    const mv = new Vox();
    mv.box(-5, 0, -3, 4, 0, 3, "#8a1c24"); mv.box(-4, 1, -3, -1, 1, 2, "#fbf6ea"); mv.box(0, 1, -3, 3, 1, 2, "#fbf6ea");
    mv.box(-1, 1, -3, 0, 1, 3, "#b0222c"); mv.box(1, 1, 3, 1, 1, 3, "#d4a436");                    // the spine, a gold ribbon
    const missal = new THREE.Group(), mm = mv.mesh(THREE, 0.04, { mat: { emissive: new THREE.Color("#141008") } });
    mm.rotation.x = -0.2; mm.position.y = 0.02; missal.add(mm);
    missal.position.set(0, P + 0.65, -2.98); scene.add(missal);
    const h0 = base.room.hemi.intensity, k0 = base.room.key.intensity;
    let glory = 0;
    const cx = -2.75, cz = -0.75;
    return {
      ...base,
      marks: {
        ...base.marks,
        crib: { pos: [cx, 0, cz], face: 0.5 },
        "crib-baby": { pos: [cx - 0.02, 0.4, cz], face: 0.5 + Math.PI / 2 },
        "crib-child": { pos: [cx - 0.04, 0.6, cz], face: 0.5 },
        "tree-l": { pos: [-3.25, P, -3.65] }, "tree-r": { pos: [3.25, P, -3.65] },
        "server-l": { pos: [-0.95, P, -3.85], face: 0.3 }, "server-r": { pos: [1.2, P, -3.8], face: -0.3 },   // clear of the priest's open arms
      },
      shots: {
        ...base.shots,
        crib: { pos: [cx + 0.75, 1.55, cz + 1.35], look: [cx, 0.55, cz] },   // from the aisle side, a little above
        "crib-close": { pos: [cx + 0.38, 1.6, cz + 0.7], look: [cx - 0.02, 0.42, cz] },   // looking down at the Child in the straw         // from the aisle, in front of the first pew
        people: { pos: [0.5, 2.9, 5.0], look: [0, 0.9, -1.6] },           // from up at the back, over the rows
        gloria: { pos: [0.2, 2.4, 0.5], look: [0, 1.15, -3.2] },
      },
      solids: [...base.solids, [cx, cz, 1.25, 0.8, 1.1], [-3.25, -3.65, 0.7, 0.7, 2.4], [3.25, -3.65, 0.7, 0.7, 2.4]],
      solidNames: [...base.solidNames, "the crib", "a Christmas tree", "a Christmas tree"],
      parts: { ...(base.parts || {}), "church.glory": { fade: 2.2, set(k) { glory = k; } } },
      tick(t, idle) {
        base.tick(t, idle);
        base.windowLights.forEach((l) => { l.intensity *= 0.12; });        // night outside: the glass is dark
        base.beams.forEach((b) => { b.material.opacity = 0; });
        base.room.hemi.intensity = h0 + glory * 0.1; base.room.key.intensity = k0 + glory * 0.1;
        warm.intensity = glory * 0.5; nave.intensity = 0.3 + glory * 0.3; back.intensity = 0.75 + glory * 0.2;                                   // a little light on the people, so they are not just shadows
        candle.intensity = 0.55 + Math.sin(idle * 9) * 0.05;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
