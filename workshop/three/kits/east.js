// Eastern (Byzantine) church pieces for the season's lessons (Dec 2026), added to the shared kit in ../core.js. Loaded
// after core.js. Code-made scenery (his rule allows that); the people are his own characters (`figure:`).
//   byzantine-church: inside a Byzantine church: the iconostasis with its royal doors, a candle stand, a hanging
//   chandelier (horos), warm gold light. Part church.candles: the candle stand fills with lit candles.
(function (root) {
  "use strict";
  const { SETS, Vox } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const boxer = (THREE, scene) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
  };

  // An icon panel, drawn as voxels: gold ground, a halo, a robed figure (colors vary by `k`).
  const iconPanel = (THREE, k, w = 9, h = 13) => {
    const v = new Vox(), robes = [["#8a1c24", "#2f4f9a"], ["#2f4f9a", "#8a1c24"], ["#3a6a3a", "#c9a640"], ["#6a2a6a", "#2f4f9a"]][k % 4];
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      const cx = x - (w - 1) / 2, top = h - 4;
      let c = hash(x, y, k) < 0.5 ? "#d8a840" : "#c99a38";                       // gold leaf
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) c = "#7a4b28";          // the frame
      else if (Math.hypot(cx, y - top) <= 2.4) c = Math.hypot(cx, y - top) <= 1.3 ? "#e8b890" : "#f2d070";  // face, halo
      else if (y >= 1 && y <= top - 2 && Math.abs(cx) <= 1 + (top - 2 - y) * 0.35) c = y < 4 ? robes[1] : robes[0];
      v.set(x - Math.floor(w / 2), y, 0, c);
    }
    return v.mesh(THREE, 0.05, { mat: { emissive: new THREE.Color("#2a1a08") } });
  };

  SETS["byzantine-church"] = function (THREE, scene) {
    scene.background = new THREE.Color("#1a1018");
    const box = boxer(THREE, scene);
    for (let x = -8; x < 8; x++) for (let z = -8; z < 6; z++) box(0.5, 0.04, 0.5, (x + z) & 1 ? "#8a5a4a" : "#c8b498", x * 0.5 + 0.25, -0.02, z * 0.5 + 0.25, { cast: false });
    box(0.2, 5, 10, "#d8c4a0", -4, 2.5, 0); box(0.2, 5, 10, "#d8c4a0", 4, 2.5, 0, { cast: false }); box(8, 5, 0.2, "#c8b090", 0, 2.5, -4.2);
    // the iconostasis: a wooden screen, two rows of icons, the royal doors in the middle, a cross on top
    const ix = -2.9;
    box(7.6, 0.12, 0.25, "#6e4526", 0, 0.06, -2.9);
    box(7.6, 0.14, 0.25, "#c9a640", 0, 2.02, -2.9); box(7.6, 0.14, 0.25, "#c9a640", 0, 2.98, -2.9);
    for (const x of [-3.7, -2.35, -1.0, 1.0, 2.35, 3.7]) box(0.14, 3.0, 0.25, "#c9a640", x, 1.5, -2.9);
    [-3.0, -1.65, 1.65, 3.0].forEach((x, i) => { const m = iconPanel(THREE, i); m.scale.setScalar(2.2); m.position.set(x, 0.28, ix); scene.add(m); });
    for (let i = 0; i < 7; i++) { const m = iconPanel(THREE, i + 1, 7, 9); m.scale.setScalar(1.7); m.position.set(-3.15 + i * 1.05, 2.13, ix); scene.add(m); }
    // the royal doors: gold, with an arch, slightly open in the middle
    for (const sx of [-1, 1]) { const d = box(0.92, 1.7, 0.06, "#d8a840", sx * 0.5, 0.95, -2.86, { emissive: new THREE.Color("#3a2a08") }); d.rotation.y = sx * 0.12; }
    box(2.0, 0.35, 0.1, "#d8a840", 0, 1.95, -2.84, { emissive: new THREE.Color("#3a2a08") });
    box(0.08, 0.7, 0.08, "#d8a840", 0, 3.55, -2.9); box(0.42, 0.08, 0.08, "#d8a840", 0, 3.68, -2.9);
    // behind the doors: the altar's warm glow
    const altarL = new THREE.PointLight("#ffcc80", 0.9, 4); altarL.position.set(0, 1.3, -3.6); scene.add(altarL);
    // a candle stand (a brass tray on a stand) with thin candles, before the icon of Christ
    box(0.08, 0.8, 0.08, "#b8902a", 1.65, 0.4, -1.9); box(0.7, 0.06, 0.45, "#c9a640", 1.65, 0.82, -1.9);
    const tapers = [];
    for (let i = 0; i < 12; i++) {
      const x = 1.4 + (i % 6) * 0.1, z = -2.02 + Math.floor(i / 6) * 0.22;
      const c = box(0.025, 0.22, 0.025, "#f2e2b0", x, 0.96, z, { cast: false });
      const f = box(0.022, 0.05, 0.022, "#ffb347", x, 1.1, z, { cast: false, emissive: new THREE.Color("#ff9a2a") });
      tapers.push([c, f]);
    }
    const standL = new THREE.PointLight("#ffb060", 0, 3); standL.position.set(1.65, 1.2, -1.8); scene.add(standL);
    // the horos: a ring chandelier hanging in the middle
    const horos = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 6, 24), new THREE.MeshLambertMaterial({ color: "#c9a640" }));
    horos.rotation.x = Math.PI / 2; horos.position.set(0, 2.7, -0.6); scene.add(horos);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; box(0.01, 1.6, 0.01, "#8a7a50", Math.cos(a) * 0.37, 3.5, -0.6 + Math.sin(a) * 0.37, { cast: false }).rotation.z = Math.cos(a) * 0.4; }
    const hflames = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; hflames.push(box(0.03, 0.06, 0.03, "#ffc860", Math.cos(a) * 0.75, 2.78, -0.6 + Math.sin(a) * 0.75, { cast: false, emissive: new THREE.Color("#ffa030") })); }
    const horosL = new THREE.PointLight("#ffd08a", 1.1, 6); horosL.position.set(0, 2.5, -0.6); scene.add(horosL);
    scene.add(new THREE.HemisphereLight("#ffe8c8", "#4a3020", 0.55));
    const key = new THREE.DirectionalLight("#ffe8c8", 0.35); key.position.set(1, 5, 4); key.castShadow = true; scene.add(key);
    let lit = 0;
    return {
      marks: {
        priest: { pos: [-0.3, 0, -2.2], face: 0.2 },
        stand: { pos: [1.2, 0, -1.4], face: -2.6 },
        "kid-pray": { pos: [0.75, 0, 0.1], face: 2.7 },
        "mom-pray": { pos: [-1.2, 0, 0.3], face: -2.7 },
        "dad-pray": { pos: [1.5, 0, 0.6], face: 2.6 },
        // Theophany: the water blessing before the icon screen
        "blessing-table": { pos: [-0.95, 0, -1.2] }, "blessing-top": { pos: [-0.95, 0.726, -1.2], face: 0.3 },
        "priest-blessing": { pos: [-1.05, 0, -1.75], face: 0.2 },
      },
      solids: [[1.65, -1.9, 0.7, 0.45, 0.85], [0, -2.9, 7.6, 0.25, 3.0]],
      solidNames: ["the candle stand", "the icon screen"],
      shots: {
        wide: { pos: [0.4, 1.7, 4.4], look: [0, 1.4, -2.6] },
        icons: { pos: [0.2, 1.5, 0.9], look: [0, 1.6, -2.9] },
        stand: { pos: [0.6, 1.3, -0.4], look: [1.6, 0.95, -2.0] },
        blessing: { pos: [-0.5, 1.6, -0.1], look: [-0.98, 0.9, -1.35] },
        "blessing-wide": { pos: [0.9, 1.75, 1.7], look: [-0.85, 0.9, -1.45] },
      },
      parts: { "church.candles": { fade: 2.5, set(v) { lit = v; } } },
      tick(t, idle) {
        tapers.forEach(([c, f], i) => { const on = lit * tapers.length > i; c.visible = f.visible = on; f.scale.y = 1 + Math.sin(idle * 11 + i) * 0.2; });
        standL.intensity = lit * 1.1;
        hflames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 1.7) * 0.15; });
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
