// The "Is Christmas Really Jesus' Birthday?" lesson's own kit: one prop, added to the shared ones in ../core.js.
// Loaded after core.js. Code-made (a prop: his rule allows that).
//   PROPS["desk-calendar"]  a standing calendar on the table. Its part `count` turns the pages from March 25 to
//                           December 25, one month at a time, with a dot for each month counted (nine in all).
(function (root) {
  "use strict";
  const { PROPS, SETS } = root.LessonCore;
  const MONTHS = ["March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  PROPS["desk-calendar"] = function (THREE, { makeCanvas }) {
    const group = new THREE.Group(), w = 0.34, h = 0.4;
    const wood = new THREE.MeshLambertMaterial({ color: "#7a4b28" });
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.03), wood);
    back.position.set(0, h / 2 + 0.02, -0.02); back.rotation.x = -0.18; back.castShadow = true; group.add(back);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.03, 0.16), wood); foot.position.set(0, 0.015, 0.02); group.add(foot);
    const cv = makeCanvas(340, 400), tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const page = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#666666"), emissiveMap: tex }));
    page.position.set(0, h / 2 + 0.02, 0.0); page.rotation.x = -0.18; group.add(page);
    const spot = new THREE.Object3D(); spot.position.set(0, h + 0.05, 0.03); group.add(spot);

    let shown = -1;
    function draw(i) {
      if (i === shown) return;
      shown = i;
      const c = cv.getContext("2d");
      if (!c || !c.fillRect) return;
      c.fillStyle = "#fbf7ee"; c.fillRect(0, 0, 340, 400);
      c.fillStyle = i === 9 ? "#2f8a4a" : "#c0262d"; c.fillRect(0, 0, 340, 92);
      for (let x = 40; x < 320; x += 52) { c.fillStyle = "#5a5a5a"; c.fillRect(x, 6, 10, 22); }
      c.fillStyle = "#ffffff"; c.font = "bold 46px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(MONTHS[i], 170, 58);
      c.fillStyle = "#2a2030"; c.font = "bold 170px sans-serif"; c.fillText("25", 170, 215);
      for (let k = 0; k < 9; k++) {                                     // one dot for each month counted
        c.beginPath(); c.arc(42 + k * 32, 350, 11, 0, Math.PI * 2);
        c.fillStyle = k < i ? "#e8b923" : "#e0d8c8"; c.fill();
      }
      tex.needsUpdate = true;
    }
    draw(0);
    return {
      group, hits: { page }, spots: { page: spot },
      parts: { count: { fade: 5.4, set(k) { draw(Math.max(0, Math.min(9, Math.floor(k * 9.999)))); } } },
    };
  };
  // Saint Augustine's church in Hippo, about the year 400 (his note, Dec 19: "a little scene for Augustine that looks
  // ancient"): a small Roman basilica of sandstone. An apse with a plain mosaic cross, round-topped windows, columns, a
  // mosaic floor, the bishop's stone chair, a reading stand with an open book, a cupboard of scrolls, bronze oil lamps
  // and a tall jar. Code-made (a place). No faces in the mosaic: pictures of people are his or real ones.
  SETS.hippo = function (THREE, scene) {
    scene.background = new THREE.Color("#cfe3f2");
    const mats = {};
    const box = (w, h, d, color, x, y, z, o = {}) => {
      const key = color + (o.glow || "");
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[key] ??= new THREE.MeshLambertMaterial(o.glow ? { color, emissive: o.glow, emissiveIntensity: 0.55 } : { color }));
      m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; m.castShadow = o.cast !== false; m.receiveShadow = true; scene.add(m); return m;
    };
    const STONE = "#d9c49a", STONE2 = "#c9b287", DARK = "#a88f66", WOOD = "#6a4526", BRONZE = "#9a6a2a";
    // the mosaic floor: small tiles in three earth colors, a red border
    const T = 0.25, tiles = ["#d8c8a6", "#b4553a", "#e8dcc0", "#8a6a4a"];
    for (let ix = -14; ix < 14; ix++) for (let iz = -14; iz < 10; iz++) {
      const edge = ix === -11 || ix === 10 || iz === -11 || iz === 7, diamond = (Math.abs(ix % 4) + Math.abs(iz % 4)) % 4 === 0;
      box(T, 0.04, T, edge ? "#8a2f24" : diamond ? tiles[1] : (ix + iz) % 2 ? tiles[0] : tiles[2], ix * T + T / 2, -0.02, iz * T + T / 2, { cast: false });
    }
    // walls of sandstone blocks (two tones, in courses), the back wall with the apse opening
    const course = (x0, x1, z, y, ry) => { for (let x = x0, i = 0; x < x1 - 0.01; x += 0.5, i++) box(0.5, 0.25, 0.3, (i + Math.round(y / 0.25)) % 2 ? STONE : STONE2, ry ? z : x + 0.25, y + 0.125, ry ? x + 0.25 : z, { ry, cast: false }); };
    for (let y = 0; y < 3.5; y += 0.25) {
      course(-3.5, -1.0, -3.0, y); course(1.0, 3.5, -3.0, y);             // back wall, either side of the apse
      if (y >= 2.5) course(-1.0, 1.0, -3.0, y);                           // over the apse arch
      course(-3.5, 2.5, -3.5, y, Math.PI / 2); course(-3.5, 2.5, 3.5, y, Math.PI / 2);   // side walls
    }
    // the apse: three walls set back, a gold mosaic with a plain cross, and a round arch of darker stones
    for (const [x, z, ry, w] of [[0, -3.95, 0, 1.3], [-0.95, -3.6, 0.7, 1.0], [0.95, -3.6, -0.7, 1.0]]) box(w, 2.6, 0.2, "#c8a24a", x, 1.3, z, { ry, cast: false });
    box(0.14, 0.9, 0.04, "#f4ead0", 0, 1.75, -3.83, { cast: false, glow: "#6a5a30" }); box(0.5, 0.14, 0.04, "#f4ead0", 0, 1.9, -3.829, { cast: false, glow: "#6a5a30" });
    for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; box(0.3, 0.26, i % 2 ? 0.36 : 0.4, i % 2 ? DARK : STONE2, Math.cos(a) * 1.05, 2.5 + Math.sin(a) * 0.55 - 0.1, -2.98, { cast: false }); }   // the stones overlap: every other one stands out a little, or they flicker (his note, Dec 22)
    // round-topped windows high in the back wall, sky behind
    for (const x of [-2.3, 2.3]) { box(0.5, 0.8, 0.05, "#bfe0f6", x, 2.45, -2.83, { cast: false, glow: "#8fb8d8" }); box(0.34, 0.2, 0.05, "#bfe0f6", x, 2.93, -2.829, { cast: false, glow: "#8fb8d8" }); box(0.62, 0.08, 0.1, DARK, x, 2.02, -2.8, { cast: false }); }
    // columns down both sides: base, shaft, capital, and a beam across each row
    for (const x of [-2.6, 2.6]) {
      for (const z of [-1.9, -0.3, 1.3]) { box(0.5, 0.2, 0.5, DARK, x, 0.1, z); box(0.32, 2.3, 0.32, "#e6d8b8", x, 1.35, z); box(0.52, 0.22, 0.52, DARK, x, 2.61, z); }
      box(0.4, 0.3, 4.2, STONE2, x, 2.87, -0.3, { cast: false });
    }
    // the bishop's chair of stone, on a step in the apse
    box(1.3, 0.16, 0.9, STONE2, 0, 0.08, -3.3); box(0.7, 0.42, 0.55, "#e6d8b8", 0, 0.37, -3.35); box(0.7, 1.0, 0.14, "#e6d8b8", 0, 0.66, -3.62);
    for (const sx of [-1, 1]) box(0.12, 0.3, 0.55, "#e6d8b8", sx * 0.35, 0.73, -3.35);
    box(0.5, 0.06, 0.4, "#8a2f24", 0, 0.61, -3.33, { cast: false });
    // the reading stand with an open book (a codex), and a low bench
    box(0.12, 0.95, 0.12, WOOD, 1.05, 0.475, -1.05); box(0.5, 0.05, 0.4, WOOD, 1.05, 0.2, -1.05); box(0.56, 0.05, 0.42, WOOD, 1.05, 0.98, -1.05).rotation.x = 0.35;
    const book = box(0.44, 0.04, 0.3, "#f4ead0", 1.05, 1.03, -1.03, { cast: false }); book.rotation.x = 0.35;
    const band = box(0.03, 0.045, 0.3, "#8a2f24", 1.05, 1.032, -1.03, { cast: false }); band.rotation.x = 0.35;
    box(1.2, 0.08, 0.34, WOOD, -1.55, 0.42, 0.9); for (const sx of [-1, 1]) box(0.08, 0.4, 0.3, WOOD, -1.55 + sx * 0.5, 0.2, 0.9);
    // a cupboard of scrolls (an armarium) against the left wall
    box(0.5, 1.7, 1.0, WOOD, -3.08, 0.85, -1.1);
    for (let r = 0; r < 3; r++) { box(0.06, 0.4, 0.88, "#3a2414", -2.82, 0.45 + r * 0.5, -1.1, { cast: false }); for (let k = 0; k < 4; k++) box(0.09, 0.09, 0.09, k % 2 ? "#e8dcc0" : "#d8c8a6", -2.77, 0.33 + r * 0.5 + (k > 1 ? 0.1 : 0), -1.4 + (k % 2) * 0.22 + (k > 1 ? 0.11 : 0) + r * 0.05, { cast: false }); }
    // bronze oil lamps on tall stands, lit, and a tall clay jar by the wall
    const flames = [];
    for (const [x, z] of [[-1.5, -2.3], [1.5, -2.3]]) {
      box(0.3, 0.06, 0.3, BRONZE, x, 0.03, z); box(0.06, 1.3, 0.06, BRONZE, x, 0.7, z); box(0.24, 0.08, 0.24, BRONZE, x, 1.38, z);
      flames.push(box(0.07, 0.12, 0.07, "#ffd070", x, 1.49, z, { cast: false, glow: "#ff9a30" }));
      const l = new THREE.PointLight("#ffc880", 0.3, 3.5); l.position.set(x, 1.6, z); scene.add(l);
    }
    box(0.3, 0.5, 0.3, "#b4683a", 2.95, 0.25, 1.6); box(0.4, 0.3, 0.4, "#b4683a", 2.95, 0.6, 1.6); box(0.2, 0.25, 0.2, "#b4683a", 2.95, 0.87, 1.6); box(0.28, 0.06, 0.28, "#9a5530", 2.95, 1.02, 1.6);
    scene.add(new THREE.HemisphereLight("#fff4dc", "#8a7350", 0.42));
    const sun = new THREE.DirectionalLight("#fff0d0", 0.42); sun.position.set(2.5, 5, 3.5); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 0.5, far: 14 }); sun.shadow.bias = -0.002; scene.add(sun);
    return {
      marks: { priest: { pos: [0, 0, -1.3], face: 0 }, chair: { pos: [0, 0.16, -3.0], face: 0 }, book: { pos: [1.05, 0, -0.45], face: Math.PI } },
      solids: [[0, -3.35, 1.3, 0.9, 1.2], [1.05, -1.05, 0.56, 0.42, 1.05], [-1.55, 0.9, 1.2, 0.34, 0.45], [-3.08, -1.1, 0.5, 1.0, 1.7], [-1.5, -2.3, 0.3, 0.3, 1.5], [1.5, -2.3, 0.3, 0.3, 1.5]],
      solidNames: ["the bishop's chair", "the reading stand", "the bench", "the scroll cupboard", "an oil lamp", "an oil lamp"],
      shots: {
        wide: { pos: [0.5, 1.7, 4.3], look: [0, 1.15, -1.8] },
        priest: { pos: [0.9, 1.25, 1.5], look: [0.25, 0.75, -1.3] },
      },
      tick(t, idle) { flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 2) * 0.18; }); },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
