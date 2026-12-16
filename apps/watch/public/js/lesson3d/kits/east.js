// Eastern (Byzantine) church pieces for the season's lessons (Dec 2026), added to the shared kit in ../core.js. Loaded
// after core.js. Code-made scenery (his rule allows that); the people are his own characters (`figure:`).
//   byzantine-church: inside a Byzantine church: the iconostasis with its royal doors, a candle stand, a hanging
//   chandelier (horos), warm gold light. Part church.candles: the candle stand fills with lit candles.
//   PROPS.tetrapod: the little table before the icon screen, with the feast's icon (the lesson's `image:`) and two
//   candles. On his Drawings checklist as lesson-tetrapod; his upload (voxels/lesson-tetrapod.vox) wins.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const boxer = (THREE, scene) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
  };

  // An icon panel, drawn as voxels: gold ground, a halo, a robed figure (colors vary by `k`). Its gold is real gold foil
  // (his wish, Dec 16): shiny metal that catches the candlelight, and the painted parts under a high-gloss varnish.
  const GOLDS = new Set(["#d8a840", "#c99a38", "#f2d070"]);
  const iconPanel = (THREE, k, w = 9, h = 13) => {
    const foil = new Vox(), paint = new Vox(), robes = [["#8a1c24", "#2f4f9a"], ["#2f4f9a", "#8a1c24"], ["#3a6a3a", "#c9a640"], ["#6a2a6a", "#2f4f9a"]][k % 4];
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      const cx = x - (w - 1) / 2, top = h - 4;
      let c = hash(x, y, k) < 0.5 ? "#d8a840" : "#c99a38";                       // gold leaf
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) c = "#7a4b28";          // the frame
      else if (Math.hypot(cx, y - top) <= 2.4) c = Math.hypot(cx, y - top) <= 1.3 ? "#e8b890" : "#f2d070";  // face, halo
      else if (y >= 1 && y <= top - 2 && Math.abs(cx) <= 1 + (top - 2 - y) * 0.35) c = y < 4 ? robes[1] : robes[0];
      (GOLDS.has(c) ? foil : paint).set(x - Math.floor(w / 2), y, 0, c);
    }
    const g = new THREE.Group(), env = candleEnv(THREE);
    const gold = foil.mesh(THREE, 0.05, { material: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.18, envMap: env, envMapIntensity: 1.25, emissive: new THREE.Color("#1a1004") }) });
    // gold leaf is laid in little sheets that never lie quite flat: tilt each one a little, so they glint one by one
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < gold.count; i++) {
      gold.getMatrixAt(i, m4); p.setFromMatrixPosition(m4);
      e.set((hash(i, 1, k) - 0.5) * 0.14, (hash(i, 2, k) - 0.5) * 0.14, 0); q.setFromEuler(e);
      gold.setMatrixAt(i, m4.compose(p, q, one));
    }
    const varnish = paint.mesh(THREE, 0.05, { material: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.06, envMap: env, envMapIntensity: 0.35, emissive: new THREE.Color("#1a1006") }) });
    gold.userData.foil = varnish.userData.foil = true;
    g.add(gold, varnish); return g;
  };
  // What the gold reflects: a warm church lit by candles (a small picture all around, so no renderer is needed; three.js
  // blurs it for rough metal). Made once.
  let envTex = null;
  const candleEnv = (THREE) => {
    if (envTex || typeof document === "undefined") return envTex;          // (no page: the tests)
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const c = cv.getContext("2d"), gr = c.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "#5a4430"); gr.addColorStop(0.3, "#8a6e50"); gr.addColorStop(0.47, "#fff0d0"); gr.addColorStop(0.53, "#e0ccaa"); gr.addColorStop(0.7, "#7a6048"); gr.addColorStop(1, "#6a5240");
    c.fillStyle = gr; c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 24; i++) {                                          // candle flames and windows: bright spots to glint
      const x = (i * 53) % 256, y = 40 + ((i * 29) % 30), r = 3 + (i % 4) * 2, sp = c.createRadialGradient(x, y, 0, x, y, r * 2);
      sp.addColorStop(0, "#fff6d8"); sp.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = sp; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    }
    envTex = new THREE.CanvasTexture(cv); envTex.mapping = THREE.EquirectangularReflectionMapping; envTex.encoding = THREE.sRGBEncoding;
    return envTex;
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
    [-3.0, -1.65, 1.65, 3.0].forEach((x, i) => {
      const m = iconPanel(THREE, i); m.scale.setScalar(2.2); m.position.set(x, 0.28, ix); scene.add(m);
    });
    for (let i = 0; i < 7; i++) {
      const m = iconPanel(THREE, i + 1, 7, 9); m.scale.setScalar(1.7); m.position.set(-3.15 + i * 1.05, 2.13, ix); scene.add(m);
    }
    // the royal doors: gold, with an arch, slightly open in the middle
    // (open, his note: each swings back on its hinge at the side, toward the altar)
    for (const sx of [-1, 1]) {
      const hinge = new THREE.Group(); hinge.position.set(sx * 0.96, 0.95, -2.86); hinge.rotation.y = -sx * 1.3; scene.add(hinge);
      const d = box(0.92, 1.7, 0.06, "#d8a840", 0, 0, 0, { emissive: new THREE.Color("#3a2a08") }); hinge.add(d); d.position.x = -sx * 0.46;
    }
    // the holy table (altar) seen through the open doors: a white and gold cloth, the Gospel book, a cross, two candles
    box(0.9, 0.8, 0.7, "#f2ead6", 0, 0.4, -3.7); box(0.94, 0.06, 0.74, "#d8a840", 0, 0.82, -3.7);
    box(0.24, 0.06, 0.32, "#d8a840", 0, 0.88, -3.65, { emissive: new THREE.Color("#3a2a08") });
    box(0.04, 0.5, 0.04, "#d8a840", 0, 1.3, -3.95); box(0.24, 0.04, 0.04, "#d8a840", 0, 1.42, -3.95);
    for (const x of [-0.32, 0.32]) { box(0.04, 0.22, 0.04, "#f2e2b0", x, 0.96, -3.9); box(0.03, 0.05, 0.03, "#ffb347", x, 1.1, -3.9, { cast: false, emissive: new THREE.Color("#ff9a2a") }); }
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
        // the Divine Liturgy: the tetrapod in the middle, two servers with candles by the priest, and more of the parish
        // standing in rows facing the icon screen (an aisle down the middle)
        tetrapod: { pos: [0, 0, -1.3] },
        "priest-cense": { pos: [-0.75, 0, -1.45], face: 1.2 },             // beside the tetrapod, censing its icon
        "server-l": { pos: [-1.5, 0, -2.1], face: 0.4 }, "server-r": { pos: [0.85, 0, -2.25], face: -0.4 },
        // the parish in neat rows (his note), all facing the icon screen, an aisle down the middle: row 1 nearest the front
        "row1-a": { pos: [-2.6, 0, 0.2], face: Math.PI }, "row1-b": { pos: [-1.4, 0, 0.2], face: Math.PI },
        "row1-c": { pos: [1.4, 0, 0.2], face: Math.PI }, "row1-d": { pos: [2.6, 0, 0.2], face: Math.PI },
        "row2-a": { pos: [-2.6, 0, 1.4], face: Math.PI }, "row2-b": { pos: [-1.4, 0, 1.4], face: Math.PI },
        "row2-c": { pos: [1.4, 0, 1.4], face: Math.PI }, "row2-d": { pos: [2.6, 0, 1.4], face: Math.PI },
        // Theophany: the water blessing before the icon screen
        "blessing-table": { pos: [-0.95, 0, -1.2] }, "blessing-top": { pos: [-0.95, 0.726, -1.2], face: 0.3 },
        "priest-blessing": { pos: [-1.05, 0, -1.75], face: 0.2 },
      },
      solids: [[1.65, -1.9, 0.7, 0.45, 0.85], [0, -2.9, 7.6, 0.25, 3.0]],
      solidNames: ["the candle stand", "the icon screen"],
      shots: {
        wide: { pos: [0.4, 1.7, 4.4], look: [0, 1.4, -2.6] },
        liturgy: { pos: [0.3, 3.5, 5.2], look: [-0.05, 0.9, -1.3] },        // from up high at the back, over the people's heads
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

  // The tetrapod: a small four-legged table in the middle of the church, covered with a red cloth, with the icon of the
  // day's feast on a slanted stand and a candle at each front corner. Voxels are 0.04 (his can be any size: they are
  // fitted to 0.78 m high, the top of the stand). spec.cells (his own drawing, from three.mjs) takes the place of these voxels.
  const tetrapodVox = () => {
    const t = new Vox(), wood = (x, y, z) => (hash(x, y, z) < 0.5 ? "#5a3820" : "#6a4428");
    const cloth = (x, y, z) => (hash(x, y, z) < 0.5 ? "#9a1c28" : "#8a1822"), gold = "#d8a840";
    for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) t.box(x, 0, z, x, 8, z, wood);   // (2 of his voxels lower, his note)
    t.box(-6, 9, -6, 6, 14, 6, cloth);                                   // the cloth over the top, hanging down
    for (let i = -6; i <= 6; i++) { t.set(i, 9, -6, gold); t.set(i, 9, 6, gold); t.set(-6, 9, i, gold); t.set(6, 9, i, gold); }  // gold hem
    t.box(-1, 10, 6, 1, 12, 6, gold); t.set(0, 13, 6, gold); t.set(0, 11, 6, "#9a1c28");                       // a gold cross on the front
    t.box(-4, 15, -3, 4, 15, 2, wood);                                    // the icon stand's foot
    for (const x of [-5, 5]) { t.box(x, 15, 3, x, 15, 4, gold); t.box(x, 16, 4, x, 19, 4, "#f2e2b0"); }   // two beeswax candles
    return t;
  };
  PROPS.tetrapod = function (THREE, { makeCanvas, spec, glow }) {
    const V = 0.04, group = new THREE.Group();
    const own = spec.cells?.length ? spec.cells : null;
    let base = 15 * V + 0.04;                                           // where the icon stands: on the stand's foot
    if (own) {                                                           // his drawing: his voxels, fitted to 0.78 m high,
      const v = new Vox(), lo = Math.min(...own.map((c) => c[1])), top = Math.max(...own.map((c) => c[1])) - lo + 1, k = 0.78 / top;
      own.forEach(([x, y, z, c]) => v.set(x - 0.5, y - lo, z - 0.5, c));
      group.add(v.mesh(THREE, k));
      const mid = own.filter(([x, , z]) => Math.abs(x) <= 1.5 && Math.abs(z) <= 1.5);   // the icon goes on its top, in the middle
      base = ((mid.length ? Math.max(...mid.map((c) => c[1])) : top - 1) - lo + 1) * k;
    } else {
      group.add(tetrapodVox().mesh(THREE, V, { mat: { emissive: new THREE.Color("#1a0806") } }));
      for (const x of [-5, 5]) {                                          // the two candle flames
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.025), new THREE.MeshBasicMaterial({ color: "#ffc860" }));
        f.position.set((x + 0.5) * V, 20 * V + 0.025, 4.5 * V); group.add(f);
        const g = glow("#ffcf7a", 0.25); g.position.copy(f.position); group.add(g);
      }
    }
    // the feast's icon on a stand leaning back, a real picture in a gold frame (also on his own drawing)
    const w = 0.3, h = 0.38, stand = new THREE.Group(); stand.position.set(0.02, base + h / 2 * Math.cos(0.3), 0); stand.rotation.x = -0.3; group.add(stand);
    const goldM = new THREE.MeshLambertMaterial({ color: "#d8a840", emissive: new THREE.Color("#3a2808") });
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.03), goldM); back.castShadow = true; stand.add(back);
    const cv = makeCanvas(300, Math.round(300 * h / w)), tex = new THREE.CanvasTexture(cv); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#555555"), emissiveMap: tex }));
    surf.position.z = 0.017; stand.add(surf);
    const l = new THREE.PointLight("#ffc27a", 0.5, 2.2, 1.6); l.position.set(0, 1.25, 0.3); group.add(l);
    let last;
    return { group, picture(img, name) { if (img === last) return; last = img; root.LessonCore.drawPicture(cv.getContext("2d"), cv.width, cv.height, img, name); tex.needsUpdate = true; }, hits: { picture: surf } };
  };
  PROPS.tetrapod.vox = tetrapodVox;                                       // for tools/lesson3d-props.mjs (the .vox on his checklist)
})(typeof window !== "undefined" ? window : globalThis);
