// Extra kit pieces for the Philip's Fast lesson, added to the shared kit (core.js) without changing it.
// Load after core.js. If this prop proves useful, it can move into core.js's PROPS as it is.
(function (root) {
  "use strict";
  const { PROPS, SETS, Vox } = root.LessonCore;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;

  // A Nativity Fast wreath: a fir ring with `candles` candles (6 by default, one for each week of the fast; families
  // differ, so `candles: 7` and `colors:` follow the family's own custom). candle1..N can be lit, and placed
  // (`start: empty` leaves the brass holders bare until a build question puts each candle in).
  PROPS["fast-wreath"] = function (THREE, { glow, Vox, tint, spec }) {
    const N = clamp(Math.round(spec.candles ?? 6), 3, 8);
    const colors = [].concat(spec.colors || "#e8c36a");                // beeswax by default
    const V = 0.026, group = new THREE.Group();
    const ring = new Vox();
    const R = 8.6, r = 2.6, lim = 13;
    for (let x = -lim; x <= lim; x++) for (let z = -lim; z <= lim; z++) for (let y = 0; y <= 5; y++) {
      if (Math.hypot(Math.hypot(x, z) - R, (y - 1.6) * 1.15) <= r) {
        const h = hash(x, y, z);
        ring.set(x, y, z, h < 0.05 ? "#c43b3b" : h < 0.4 ? "#1f6b34" : h < 0.7 ? "#2b8741" : "#175a2a");
      }
    }
    // a red bow at the front
    ring.box(-2, 3, 11, 2, 4, 12, "#a32a2a"); ring.set(-3, 4, 12, "#bd3a3a"); ring.set(3, 4, 12, "#bd3a3a");
    ring.box(-1, 1, 12, -1, 2, 12, "#a32a2a"); ring.box(1, 1, 12, 1, 2, 12, "#a32a2a");
    // candle1 at the front left (where the wreath shots see it best), then round the ring
    const angles = Array.from({ length: N }, (_, i) => -Math.PI * 0.25 - i * (2 * Math.PI / N));
    for (const a of angles) {                                          // a brass holder under each candle
      const cx = Math.round(Math.sin(a) * R), cz = Math.round(Math.cos(a) * R);
      ring.box(cx - 2, 3, cz - 2, cx + 1, 3, cz + 1, (x, y, z) => (hash(x, y, z) < 0.5 ? "#c9a24a" : "#b08a3a"));
      for (let x = cx - 2; x <= cx + 1; x++) for (let z = cz - 2; z <= cz + 1; z++) for (let y = 4; y <= 6; y++) ring.m.delete(`${x},${y},${z}`);
    }
    const ringM = ring.mesh(THREE, V); ringM.position.set(-0.5 * V, 0, -0.5 * V); group.add(ringM);
    const parts = {}, hits = {}, places = {}, spots = {};
    angles.forEach((a, i) => {
      const cg = new THREE.Group();
      const c = new Vox();
      c.box(-1, 0, -1, 0, 8, 0, tint(colors[i % colors.length], 0.05));
      c.set(-1, 9, -1, "#3a2a20");
      cg.add(c.mesh(THREE, V));
      const baseY = 4 * V;
      cg.position.set(Math.sin(a) * R * V, baseY, Math.cos(a) * R * V);
      group.add(cg);
      const key = `candle${i + 1}`;
      places[key] = {
        set(k) {                                                         // drops in from above with a little bounce
          cg.visible = k > 0.001;
          const e = smooth(k);
          cg.position.y = baseY + (1 - e) * 0.3 + Math.sin(clamp((k - 0.6) / 0.4) * Math.PI) * 0.025;
        },
      };
      const flame = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.BoxGeometry(V * 1.6, V * 3, V * 1.6), new THREE.MeshBasicMaterial({ color: "#ff9a2a" }));
      const inner = new THREE.Mesh(new THREE.BoxGeometry(V * 0.9, V * 1.8, V * 0.9), new THREE.MeshBasicMaterial({ color: "#fff4c2" }));
      outer.position.y = V * 11.6; inner.position.y = V * 11.2;
      const halo = glow("#ffb347", 0.5); halo.position.y = V * 11.8;
      flame.add(outer, inner, halo); flame.position.set(-0.5 * V, 0, -0.5 * V);
      cg.add(flame);
      const light = new THREE.PointLight("#ffa04a", 0, 2.2, 2); light.position.set(0, V * 12, 0); cg.add(light);
      const spot = new THREE.Object3D(); spot.position.set(cg.position.x, baseY + 0.14, cg.position.z); group.add(spot);
      spots[key] = spot;
      const hit = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 0.14; cg.add(hit);
      hits[key] = hit;
      parts[key] = {
        fade: 0.45,
        set(k, idle) {
          flame.visible = k > 0.001;
          const f = 1 + Math.sin(idle * 13 + i) * 0.08 + Math.sin(idle * 7.3 + i * 2) * 0.06;
          flame.scale.set(k, k * f, k);
          halo.material.uniforms.amt.value = k * (0.85 + Math.sin(idle * 9 + i) * 0.1);
          light.intensity = k * 1.1 * f;
        },
      };
    });
    return { group, parts, hits, places, spots };
  };

  // ───────── away scene: giving. A snowy street at dusk: a man in need on a bench; part give.bread: the kid's loaf
  // goes into his hands, and the window lights warm up. ─────────
  SETS.giving = function (THREE, scene) {
    // the ginger cat goes along the house fronts now and then
    const beasts = root.LessonCore.critters(THREE, scene, [{ is: "cat-a", from: [-3.4, 0, -2.6], to: [3.4, 0, -2.6], first: 5, every: 26 }]);
    scene.background = new THREE.Color("#2a3050");
    scene.fog = new THREE.Fog("#2a3050", 6, 16);
    const box = (w, h, d, color, x, y, z, o = {}) => {
      const { cast, ...mo } = o;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
      m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
    };
    const snow = new Vox();
    for (let x = -30; x <= 30; x++) for (let z = -20; z <= 16; z++) snow.set(x, 0, z, hash(x, 0, z) < 0.5 ? "#eef2f8" : "#e2e8f2");
    const sm = snow.mesh(THREE, 0.25, { shadow: false }); sm.position.y = -0.25; sm.receiveShadow = true; scene.add(sm);
    // a row of houses behind, with lit windows
    const wins = [];
    [["#8a4a3a", -3.2], ["#5a6a8a", -1.0], ["#7a6a4a", 1.2], ["#6a3a4a", 3.4]].forEach(([c, x], i) => {
      box(2.0, 2.4 + (i % 2) * 0.5, 1.2, c, x, 1.2 + (i % 2) * 0.25, -3.6);
      box(2.2, 0.15, 1.4, "#f2f4f8", x, 2.45 + (i % 2) * 0.5, -3.6, { cast: false });
      const q = 2.4 + (i % 2) * 0.5; for (const dx of [-0.5, 0.5]) { box(0.52, 0.57, 0.035, "#e8e0d0", x + dx, 1.5, -2.985, { cast: false }); for (const [w, h] of [[0.03, 0.45], [0.4, 0.03]]) box(w, h, 0.05, "#e8e0d0", x + dx, 1.5, -2.972, { cast: false }); box(0.56, 0.06, 0.12, "#f4f7fb", x + dx, 1.22, -2.95, { cast: false }); }   // frames, crossbars, snow on the sills
      box(0.5, 0.95, 0.05, ["#3a5a4a", "#7a3a30", "#4a4a6a", "#5a3a28"][i], x, 0.475, -2.98, { cast: false }); box(0.05, 0.05, 0.05, "#d8b050", x + 0.16, 0.48, -2.94, { cast: false });
      for (let k = 0; k < 4; k++) box(2.24 - k * 0.02, 0.2, 1.3 - k * 0.3, k === 3 ? "#f6f8fc" : "#e8edf6", x, q + 0.2 + k * 0.18, -3.6, { cast: false }); box(0.28, 0.7, 0.28, "#7a4a40", x + 0.55, q + 0.75, -3.7, { cast: false }); box(0.32, 0.08, 0.32, "#f6f8fc", x + 0.55, q + 1.14, -3.7, { cast: false });   // a door, a snowy roof, a chimney
      for (const dx of [-0.5, 0.5]) wins.push(box(0.4, 0.45, 0.04, "#ffd890", x + dx, 1.5, -2.98, { cast: false, emissive: new THREE.Color("#a07020") }));
    });
    // a lamp post and a bench
    box(0.08, 2.2, 0.08, "#2a2a30", 1.6, 1.1, -1.2); const lamp = box(0.22, 0.25, 0.22, "#ffe6a0", 1.6, 2.3, -1.2, { emissive: new THREE.Color("#c09040") });
    const lampL = new THREE.PointLight("#ffd890", 1.2, 5, 1.4); lampL.position.set(1.6, 2.1, -1.0); scene.add(lampL);
    box(1.4, 0.06, 0.4, "#6e4526", 0.4, 0.42, -1.5); box(1.4, 0.4, 0.06, "#6e4526", 0.4, 0.68, -1.7);
    for (const x of [-0.2, 1.0]) box(0.06, 0.42, 0.35, "#2a2a30", x, 0.21, -1.5);
    // falling snow
    const flakes = [];
    for (let i = 0; i < 120; i++) { const f = box(0.025, 0.025, 0.025, "#ffffff", 0, 0, 0, { cast: false, emissive: new THREE.Color("#808890") }); flakes.push(f); }
    // the loaf
    const bread = box(0.18, 0.09, 0.11, "#c8925a", 0, 0, 0, { emissive: new THREE.Color("#201008") });
    scene.add(new THREE.HemisphereLight("#b8c8f0", "#4a4a60", 0.55));
    const moon = new THREE.DirectionalLight("#c8d4ff", 0.35); moon.position.set(-3, 6, 4); moon.castShadow = true; scene.add(moon);
    let give = 0;
    return {
      marks: {
        man: { pos: [0.35, 0, -0.85], face: -0.85 },     // standing up from the bench to meet them
        kid: { pos: [-0.75, 0, -0.5], face: 0.95 },
        mom: { pos: [-1.75, 0, -0.35], face: 0.9 },
      },
      solids: [[0.4, -1.55, 1.4, 0.45, 0.75], [1.6, -1.2, 0.1, 0.1, 2.4]],
      solidNames: ["the bench", "the lamp post"],
      shots: {
        wide: { pos: [0.2, 1.6, 4.0], look: [0, 0.8, -1.2] },
        close: { pos: [-0.25, 1.3, 2.1], look: [-0.2, 0.6, -0.7] },
      },
      held: { bread },                                    // the kid holds it (holds: { bread: kid-out }), then hands it to the man (holds: { bread: man })
      parts: { "give.bread": { fade: 2, set(v) { give = v; } } },
      tick(t, idle) {
        beasts(idle);
        const e = smooth(give);
        wins.forEach((w) => w.material.emissive.set("#a07020").lerp(new THREE.Color("#ffb040"), e * 0.6));
        flakes.forEach((f, i) => { const k = (idle * 0.12 + hash(i, 1, 2)) % 1; f.position.set(-4 + hash(i, 3, 4) * 8 + Math.sin(idle + i) * 0.1, 3.5 - k * 3.6, -3 + hash(i, 5, 6) * 6); });
        lamp.material.emissiveIntensity = 1;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
