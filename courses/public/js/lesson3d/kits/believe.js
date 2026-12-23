// The "What We Believe" lessons' kit: a bright classroom (in place of the prayer corner) and its props, added to the
// shared ones in ../core.js. Loaded after core.js. Props are code-made (his rule allows that); people are his own
// characters (`figure:` in lesson.yml) or grey stand-ins.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, outside } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const tint = (hex, amt) => (x, y, z) => {
    const n = parseInt(hex.slice(1), 16), k = 1 + (hash(x, y, z) - 0.5) * 2 * amt;
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
    return "#" + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255);
  };

  // ───────── the set: a bright classroom by day ─────────
  // Plank floor, a sunny window on the back wall, the chalkboard (a prop, at `board`), a table for things to look at,
  // a picture on the wall, a bookshelf and a round rug where the class sits.
  SETS.classroom = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#cfe4f5");
    scene.fog = new THREE.Fog("#cfe4f5", 9, 18);
    const box = (w, h, d, color, x, y, z, o = {}) => {
      const { cast, ...mo } = o;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
      m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
    };
    for (let i = 0; i < 24; i++) box(0.26, 0.04, 6, ["#c99a64", "#d1a36d", "#c0905c", "#d8ad78"][i % 4], -3.1 + i * 0.27, -0.02, 0, { cast: false });
    // walls: a soft green back wall with a window opening, cream side walls, white skirting
    const wall = "#cfe0c4", wx = 1.9, ww = 1.2, wy = 0.95, wh = 1.3;
    box(wx - ww / 2 + 3.2, 3.2, 0.12, wall, (-3.2 + wx - ww / 2) / 2, 1.6, -2.56);
    box(3.2 - (wx + ww / 2), 3.2, 0.12, wall, (wx + ww / 2 + 3.2) / 2, 1.6, -2.56);
    box(ww, wy, 0.12, wall, wx, wy / 2, -2.56);
    box(ww, 3.2 - wy - wh, 0.12, wall, wx, wy + wh + (3.2 - wy - wh) / 2, -2.56);
    box(0.12, 3.2, 5.2, "#efe4cf", -3.2, 1.6, 0);
    box(0.12, 3.2, 5.2, "#efe4cf", 3.2, 1.6, 0, { cast: false });
    box(6.4, 0.14, 0.05, "#fbf6ea", 0, 0.07, -2.49);
    box(0.05, 0.14, 5.2, "#fbf6ea", -3.13, 0.07, 0);
    // the window: white frame, a blue sky with a sun and two clouds, sunlight on the floor
    box(ww + 0.12, 0.08, 0.2, "#ffffff", wx, wy - 0.02, -2.46);
    box(ww + 0.12, 0.06, 0.16, "#ffffff", wx, wy + wh, -2.5);
    box(0.06, wh, 0.16, "#ffffff", wx - ww / 2, wy + wh / 2, -2.5);
    box(0.06, wh, 0.16, "#ffffff", wx + ww / 2, wy + wh / 2, -2.5);
    box(0.04, wh, 0.08, "#ffffff", wx, wy + wh / 2, -2.52);
    box(ww, 0.04, 0.08, "#ffffff", wx, wy + wh / 2, -2.52);
    outside(THREE, scene, { x: wx, z: -2.62, day: 1 });
    // a table (for the globe and what we look at)
    box(1.1, 0.06, 0.66, "#a8743f", 1.0, 0.71, -1.75);
    for (const [x, z] of [[0.5, -2.02], [1.5, -2.02], [0.5, -1.48], [1.5, -1.48]]) box(0.06, 0.7, 0.06, "#8a5a32", x, 0.35, z);
    // a bookshelf on the left wall, a cross over the board, a round rug
    box(0.32, 1.3, 1.1, "#8a5a32", -2.96, 0.65, 0.7);
    const bookC = ["#3a78c2", "#d24a3a", "#f0b632", "#4f9a48", "#8a5ac2", "#f2eadc"];
    for (let row = 0; row < 3; row++) {
      box(0.3, 0.03, 1.06, "#6e4526", -2.92, 0.3 + row * 0.38, 0.7);
      let z = 0.2;
      for (let i = 0; z < 1.2; i++) {
        const w = 0.05 + hash(i, row, 3) * 0.04, h = 0.2 + hash(row, i, 7) * 0.09;
        box(0.2, h, w, bookC[(i * 3 + row) % bookC.length], -2.88, 0.315 + row * 0.38 + h / 2, z, { cast: false });
        z += w + 0.008;
      }
    }
    box(0.07, 0.5, 0.04, "#8a5a32", -1.5, 2.35, -2.48); box(0.3, 0.07, 0.04, "#8a5a32", -1.5, 2.46, -2.48);
    const rug = new Vox();
    for (let x = -16; x <= 16; x++) for (let z = -11; z <= 11; z++) {
      const r = Math.hypot(x / 16, z / 11);
      if (r <= 1) rug.set(x, 0, z, r > 0.86 ? "#3a78c2" : r > 0.7 ? "#f0b632" : tint("#e8746a", 0.05));
    }
    const rugM = rug.mesh(THREE, 0.06, { shadow: false }); rugM.scale.y = 0.15; rugM.position.set(1.0, 0, 0.9); scene.add(rugM);

    // a cheerful Catholic classroom (his note, Dec 19: never bare): his Mary on a shelf with flowers, a blessed palm behind
    // the cross, the children's drawings and a pennant string, a low shelf of books, cushions for reading, a clock, plants
    const { furnish } = root.LessonCore;
    furnish.curtains(THREE, scene, wx, ww, wy, wy + wh, -2.33, { color: "#f0b632", rod: "#fbf6ea" });
    furnish.palm(THREE, scene, -1.5, 2.38, -2.494);
    furnish.shelf(THREE, scene, 0.88, 1.9, -2.495, 0.56, { things: false, books: false, wood: "#fbf6ea" });
    furnish.statue(THREE, scene, opts.statues?.mary, 0.88, 1.9175, -2.38);
    for (const dx of [-0.2, 0.2]) furnish.plant(THREE, scene, 0.88 + dx, -2.37, { kind: "flowers", size: 0.3, y: 1.9175, bloom: dx < 0 ? "#f4efe2" : "#e88aa8", pot: "#7ab8e0" });
    furnish.clock(THREE, scene, -2.62, 2.3, -2.495, { rim: "#3a78c2" });
    // a map of the world over the low shelf: blue sea, green land
    box(0.74, 0.5, 0.02, "#fbf6ea", -2.62, 1.6, -2.49, { cast: false }); box(0.68, 0.44, 0.02, "#6aa8dc", -2.62, 1.6, -2.486, { cast: false });
    for (const [dx, dy, w, h] of [[-0.2, 0.06, 0.14, 0.2], [-0.16, -0.1, 0.08, 0.14], [0.02, 0.08, 0.1, 0.12], [0.04, -0.06, 0.1, 0.16], [0.2, 0.07, 0.2, 0.14], [0.24, -0.12, 0.08, 0.06]]) box(w, h, 0.02, "#5a9a4a", -2.62 + dx, 1.6 + dy, -2.482, { cast: false });
    furnish.bookcase(THREE, scene, -2.62, -2.495, { w: 0.9, h: 0.85, seed: 11, wood: "#a8743f", top: "flowers" });
    furnish.plant(THREE, scene, 2.85, -2.1, { kind: "snake", size: 1.2, pot: "#3a78c2" });
    furnish.ivy(THREE, scene, 2.92, 2.35, -2.15, { ceil: 3.2 });
    furnish.holyWater(THREE, scene, -3.135, 1.3, -0.6, { face: Math.PI / 2 });
    for (const x of [-1.0, 0.9]) furnish.pendant(THREE, scene, x, 2.75, -1.2, { ceil: 3.2, shade: "#fbf6ea" });
    // a pennant string along the top of the back wall
    { const flagC = ["#e8574a", "#f0b632", "#4f9a48", "#3a78c2", "#8a5ac2"]; box(4.1, 0.012, 0.012, "#8a5a32", 1.1, 2.66, -2.48, { cast: false });
      for (let k = 0; k < 17; k++) { const f = box(0.16, 0.16, 0.01, flagC[k % 5], -0.9 + k * 0.25, 2.58 - Math.sin((k / 16) * Math.PI) * 0.05, -2.487 + (k % 2) * 0.004, { cast: false }); f.rotation.z = Math.PI / 4; } }
    // the children's drawings, pinned to the left wall: a sun, a house, a heart, a cross on a hill
    const doodle = (z, y, paper, draw) => { box(0.012, 0.34, 0.42, paper, -3.132, y, z, { cast: false }); draw.forEach(([dy, dz, c, h = 0.05, w = 0.05], i) => box(0.008, h, w, c, -3.124 + i * 0.003, y + dy, z + dz, { cast: false })); };   // each piece a hair further out: two in one plane flickered (his note, Dec 21)
    doodle(-1.75, 1.72, "#fff8e0", [[0.04, 0, "#f0b632", 0.13, 0.13], [0.04, 0, "#f6cf5a", 0.07, 0.19], [-0.12, 0, "#4f9a48", 0.05, 0.36]]);
    doodle(-1.2, 1.5, "#e6f2ff", [[-0.05, 0, "#e8574a", 0.14, 0.2], [0.05, 0, "#8a5a32", 0.07, 0.26], [-0.08, 0.02, "#6e4526", 0.08, 0.05], [-0.13, 0, "#4f9a48", 0.03, 0.38]]);
    doodle(-1.7, 1.25, "#ffeef2", [[0.02, -0.05, "#e8574a", 0.11, 0.1], [0.02, 0.05, "#e8574a", 0.11, 0.1], [-0.05, 0, "#e8574a", 0.1, 0.12]]);
    doodle(-0.65, 1.78, "#f2ffe6", [[0.02, 0, "#8a5a32", 0.2, 0.035], [0.06, 0, "#8a5a32", 0.035, 0.13], [-0.11, 0, "#4f9a48", 0.07, 0.3]]);
    // two cushions for reading by the bookshelf
    for (const [x, z, c] of [[-2.45, 1.75, "#e8574a"], [-2.2, 2.3, "#3a78c2"]]) { box(0.42, 0.1, 0.42, c, x, 0.05, z); box(0.3, 0.03, 0.3, "#fbf6ea", x, 0.105, z, { cast: false }); }

    // light: a sunny day, warm sun through the window, soft fill
    scene.add(new THREE.HemisphereLight("#ffffff", "#c9a67a", 0.75));
    const sun = new THREE.DirectionalLight("#fff1d6", 0.7);
    sun.position.set(2.2, 3.6, 2.6); sun.target.position.set(-0.3, 0.4, -1.0);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 10 });
    sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.02;
    scene.add(sun, sun.target);
    const pane = new THREE.DirectionalLight("#fff3c4", 0.25); pane.position.set(wx, 3, -4); scene.add(pane);

    return {
      marks: {
        board: { pos: [-1.55, 0, -1.55], face: 0.35 },
        host: { pos: [-0.2, 0, -1.1], face: -0.15 },
        "board-side": { pos: [-0.6, 0, -1.05], face: -1.7 },        // turned to the board, so a reaching hand points at it (his note, Dec 20)
        table: { pos: [1.25, 0.74, -1.75] },
        "table-b": { pos: [0.7, 0.74, -1.75], face: 0.3 },
        "table-front": { pos: [0.95, 0, -0.95], face: Math.PI },
        picture: { pos: [-0.05, 1.75, -2.49] },
        window: { pos: [wx, wy + wh / 2, -2.85] },
        "window-out": { pos: [wx + 0.2, 1.0, -3.6], face: -0.3 },         // someone outside, seen through the window (an angel)
        kid: { pos: [1.6, 0, -0.55], face: -1.1 },
        "host-aside": { pos: [-0.15, 0, -1.95], face: 0.3 },             // where the catechist steps so the kid can pass
        "class-a": { pos: [1.55, 0, 1.0], face: -2.2 },
        "class-b": { pos: [0.6, 0, 1.35], face: -2.6 },
      },
      shots: {
        wide: { pos: [0.3, 1.9, 3.8], look: [-0.2, 0.85, -1.2] },
        host: { pos: [-0.45, 1.25, 1.65], look: [-0.2, 0.78, -1.1] },
        board: { pos: [-2.2, 1.55, 1.5], look: [-1.1, 0.95, -1.4] },
        table: { pos: [0.85, 1.35, -0.15], look: [1.0, 0.92, -1.75] },
        "table-close": { pos: [0.95, 1.15, -0.95], look: [1.0, 0.95, -1.75] },
        picture: { pos: [-0.1, 1.6, -0.55], look: [-0.05, 1.72, -2.49] },
        window: { pos: [1.1, 1.35, 0.4], look: [1.9, 1.65, -2.6] },
        class: { pos: [2.4, 1.6, 2.5], look: [-0.7, 0.75, -0.9] },
        end: { pos: [0.2, 2.2, 4.4], look: [-0.1, 0.85, -1.2] },
      },
      solids: [[1.0, -1.75, 1.1, 0.66, 0.74], [-2.96, 0.7, 0.32, 1.1, 1.3], [-2.62, -2.34, 0.92, 0.32, 1.1], [2.85, -2.1, 0.4, 0.4, 0.9]],
      solidNames: ["the table", "the bookshelf", "the low shelf", "the plant"],
      parts: {},
      tick() {},
    };
  };

  // ───────── a globe on a stand: the world God made. `spin` turns it, `globe` can be tapped ─────────
  PROPS.globe = function (THREE) {
    const V = 0.022, group = new THREE.Group(), stand = new Vox(), ball = new Vox();
    stand.box(-3, 0, -3, 3, 0, 3, "#a8743f"); stand.box(0, 1, 0, 0, 3, 0, "#c79a3e");
    const R = 7.5;
    for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) for (let z = -8; z <= 8; z++) {
      const d = Math.hypot(x, y, z);
      if (d > R || d < R - 1.6) continue;
      const lon = Math.atan2(z, x), lat = y / R;
      const land = Math.sin(lon * 2.3 + lat * 2.1) + Math.cos(lon * 1.4 - lat * 3.2) * 0.8 > 0.55;
      ball.set(x, y, z, Math.abs(lat) > 0.88 ? "#ffffff" : land ? tint("#4f9a48", 0.08) : tint("#3a78c2", 0.06));
    }
    group.add(stand.mesh(THREE, V));
    const spin = new THREE.Group(); spin.position.y = V * 12.5; group.add(spin);
    const ballM = ball.mesh(THREE, V); ballM.position.set(-0.5 * V, -0.5 * V, -0.5 * V); spin.add(ballM);
    spin.rotation.z = 0.4;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.25; group.add(hit);
    const spot = new THREE.Object3D(); spot.position.y = V * 21; group.add(spot);
    let turned = 0;
    return {
      group, hits: { globe: hit }, spots: { globe: spot },
      parts: { spin: { fade: 1.2, set(k, idle) { turned = idle * 1.6 * k; spin.rotation.y = turned; } } },
    };
  };

  // ───────── a big red heart: God's love. `glow` makes it shine ─────────
  PROPS.heart = function (THREE, { glow, spec }) {     // `whole: true` draws the two round tops in full, with the dip between them
    const V = 0.02, group = new THREE.Group(), h = new Vox(), whole = !!spec?.whole;
    for (let x = whole ? -10 : -9; x <= (whole ? 10 : 9); x++) for (let y = whole ? -10 : -9; y <= (whole ? 10 : 8); y++) {
      if (whole && y >= 6 && Math.abs(x) <= y - 6) continue;
      const X = x / 8, Y = (y + 1) / 8;
      if ((X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 <= 0) for (let z = -2; z <= 2; z++) h.set(x, y + 10, z, tint("#e0453a", 0.06));
    }
    const m = h.mesh(THREE, V); group.add(m);
    const halo = glow("#ff8a7a", 0.9); halo.position.y = V * 10; halo.material.uniforms.amt.value = 0; group.add(halo);
    const light = new THREE.PointLight("#ff8a7a", 0, 2.5, 2); light.position.set(0, V * 10, 0.2); group.add(light);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.15), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = V * 10; group.add(hit);
    return {
      group, hits: { heart: hit },
      parts: { glow: { fade: 0.8, set(k, idle) { const p = 1 + Math.sin(idle * 3) * 0.06; m.scale.setScalar(1 + k * 0.08 * p); halo.material.uniforms.amt.value = k * p; light.intensity = k * 1.2; } } },
    };
  };

  // ───────── away scene: God creates the world (the lesson cuts here with `go: creation`, back with `go: home`) ─────────
  // Dark, then God's light, then a burst of light and stars flying out, then the earth (sea first) with its sun and
  // moon, then land and life. Parts: creation.light, creation.bang, creation.earth, creation.life (cue them with `light:`).
  SETS.creation = function (THREE, scene) {
    scene.background = new THREE.Color("#04030c");
    scene.add(new THREE.AmbientLight("#ffffff", 0.25));
    const key = new THREE.DirectionalLight("#fff1d6", 0); key.position.set(-8, 3, 6); scene.add(key);
    const softGlow = (color, size) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: { color: { value: new THREE.Color(color) }, amt: { value: 0 } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); m.userData.billboard = true; scene.add(m); return m;
    };
    // God's light in the dark
    const light = softGlow("#fff4cf", 9), core = softGlow("#ffffff", 3);
    // the burst: stars flying out from the light, in many colors
    const N = 900, dirs = [], pos = new Float32Array(N * 3), cols = new Float32Array(N * 3), col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const u = hash(i, 1, 2) * 2 - 1, a = hash(i, 3, 4) * Math.PI * 2, r = Math.sqrt(1 - u * u), d = 0.35 + hash(i, 5, 6) * 0.65;
      dirs.push([r * Math.cos(a) * d, u * d * 0.7, -Math.abs(r * Math.sin(a) * d)]);
      col.set(["#ffffff", "#fff2b0", "#b8d4ff", "#ffc9e0", "#c8ffea"][i % 5]); cols.set([col.r, col.g, col.b], i * 3);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    const starMat = new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
    const stars = new THREE.Points(geo, starMat); scene.add(stars);
    const flash = softGlow("#ffffff", 40);
    // the earth: sea, then land; its sun off to the side and a little moon
    const V = 0.12, R = 12, sea = new Vox(), land = new Vox();
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) {
      const d = Math.hypot(x, y, z);
      if (d > R + 0.3 || d < R - 1.6) continue;
      const lon = Math.atan2(z, x), lat = y / R;
      const isLand = Math.sin(lon * 2.3 + lat * 2.1) + Math.cos(lon * 1.4 - lat * 3.2) * 0.8 > 0.55;
      if (Math.abs(lat) > 0.9) land.set(x, y, z, "#ffffff");
      else if (isLand) land.set(x, y, z, hash(x, y, z) > 0.8 ? "#3c7d36" : hash(x, z, y) > 0.9 ? "#c9b07a" : "#58a84a");
      sea.set(x, y, z, hash(x, y, z) > 0.85 ? "#4a8ad6" : "#2f6fc0");
    }
    const earth = new THREE.Group(), spin = new THREE.Group(); earth.add(spin); scene.add(earth);
    const seaM = sea.mesh(THREE, V, { shadow: false }), landM = land.mesh(THREE, V * 1.02, { shadow: false });
    for (const m of [seaM, landM]) { m.position.set(-0.5 * V, -0.5 * V, -0.5 * V); spin.add(m); }
    spin.rotation.z = 0.35;
    const sunV = new Vox();
    for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) for (let z = -6; z <= 6; z++) if (x * x + y * y + z * z <= 36) sunV.set(x, y, z, hash(x, y, z) > 0.7 ? "#ffe680" : "#ffc83a");
    const sunM = sunV.mesh(THREE, 0.16, { mat: { emissive: new THREE.Color("#ffb020") }, shadow: false });
    const sun = new THREE.Group(); sunM.position.set(-0.08, -0.08, -0.08); sun.add(sunM); sun.position.set(-7, 2.2, -4); scene.add(sun);
    const sunGlow = softGlow("#ffcf5a", 6); sunGlow.position.copy(sun.position);
    const moonV = new Vox();
    for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) if (x * x + y * y + z * z <= 9) moonV.set(x, y, z, hash(x, y, z) > 0.75 ? "#a8a8b0" : "#d8d8e0");
    const moon = moonV.mesh(THREE, 0.12, { shadow: false }); scene.add(moon);
    // little trees and animals popping up on the land side facing us (life)
    const life = new THREE.Group(); spin.add(life);
    const bits = [];
    for (let i = 0; i < 26; i++) {
      const lon = hash(i, 8, 1) * Math.PI * 2, lat = (hash(i, 9, 2) - 0.5) * 1.6;
      const n = new THREE.Vector3(Math.cos(lon) * Math.cos(lat), Math.sin(lat), Math.sin(lon) * Math.cos(lat));
      const tree = new Vox(), kind = i % 3;
      if (kind < 2) { tree.box(0, 0, 0, 0, 1, 0, "#7a4b28"); tree.box(-1, 2, -1, 1, 3, 1, kind ? "#2f8a3a" : "#4fb04a"); tree.set(0, 4, 0, "#4fb04a"); }
      else { tree.box(-1, 0, 0, 1, 1, 0, ["#ffffff", "#c8925a", "#f0d090"][i % 3]); tree.set(1, 2, 0, ["#ffffff", "#c8925a", "#f0d090"][i % 3]); }
      const m = tree.mesh(THREE, 0.06, { shadow: false }), g = new THREE.Group(); g.add(m);
      g.position.copy(n.clone().multiplyScalar(R * V + 0.02)); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      life.add(g); bits.push(g);
    }
    const show = { light: 0, bang: 0, earth: 0, life: 0 };
    const parts = {};
    for (const k of Object.keys(show)) parts[`creation.${k}`] = { fade: { light: 1.5, bang: 3.5, earth: 2, life: 2.5 }[k], set(v) { show[k] = v; } };
    return {
      marks: {},
      shots: {
        wide: { pos: [0, 0.6, 15], look: [0, 0, 0] },
        earth: { pos: [2.2, 1.2, 6.2], look: [-0.4, 0, 0] },
        close: { pos: [3.2, 1.5, 4.8], look: [-0.2, 0.3, 0] },
      },
      parts,
      tick(t, idle) {
        const L = show.light, B = show.bang, E = show.earth, F = show.life;
        light.material.uniforms.amt.value = L * (1 - B * 0.6) * (0.9 + Math.sin(idle * 2) * 0.1);
        core.material.uniforms.amt.value = L * (1 - B) ;
        flash.material.uniforms.amt.value = Math.sin(Math.min(1, B * 2.2) * Math.PI) * 0.9;
        const r = (1 - Math.pow(1 - B, 3)) * 40;
        for (let i = 0; i < N; i++) { const d = dirs[i], tw = 1 + Math.sin(idle * 0.3 + i) * 0.02; pos[i * 3] = d[0] * r * tw; pos[i * 3 + 1] = d[1] * r * tw; pos[i * 3 + 2] = d[2] * r * tw - (r > 0 ? 4 : 0); }
        geo.attributes.position.needsUpdate = true;
        starMat.opacity = Math.min(1, B * 3);
        stars.rotation.y = idle * 0.02;
        const e = E < 1 ? 1 - Math.pow(1 - E, 3) : 1;
        earth.visible = E > 0; earth.scale.setScalar(Math.max(0.001, e));
        spin.rotation.y = idle * 0.25;
        landM.visible = F > 0; landM.scale.setScalar(0.6 + 0.4 * Math.min(1, F * 1.5));
        bits.forEach((g, i) => { const k = Math.max(0, Math.min(1, F * 2 - i / bits.length)); g.visible = k > 0; g.scale.setScalar(Math.max(0.001, k)); });
        sun.visible = E > 0; sun.scale.setScalar(Math.max(0.001, e)); sun.rotation.y = idle * 0.1;
        sunGlow.material.uniforms.amt.value = e;
        key.intensity = e * 1.1;
        moon.visible = E > 0; const ma = idle * 0.35; moon.position.set(Math.cos(ma) * 2.6, 0.5, Math.sin(ma) * 2.6); moon.scale.setScalar(Math.max(0.001, e));
      },
    };
  };

  // a shared helper for the away rooms: plain boxes
  const boxer = (THREE, scene) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
  };

  // ───────── away scene: like an artist. An artist's sunny studio; the canvas paints itself, the brush moving along ─────────
  // Part artist.paint (cue it with `light:`) paints the picture: sky, sun, hills, a river, a tree, flowers.
  SETS.artist = function (THREE, scene) {
    scene.background = new THREE.Color("#f3e6cf");
    const box = boxer(THREE, scene);
    for (let i = 0; i < 20; i++) box(0.3, 0.04, 6, ["#b98a5a", "#c29462", "#ad7e50"][i % 3], -3 + i * 0.31, -0.02, 0, { cast: false });
    const wx = 1.9, wy = 0.88, ww = 1.0, wh = 1.64, wall = "#f6ead2";
    box(wx - ww / 2 + 3.2, 3.2, 0.12, wall, (-3.2 + wx - ww / 2) / 2, 1.6, -2.4);
    box(3.2 - (wx + ww / 2), 3.2, 0.12, wall, (wx + ww / 2 + 3.2) / 2, 1.6, -2.4);
    box(ww, wy, 0.12, wall, wx, wy / 2, -2.4);
    box(ww, 3.2 - wy - wh, 0.12, wall, wx, wy + wh + (3.2 - wy - wh) / 2, -2.4);
    box(0.12, 3.2, 5, "#efe0c2", -3.1, 1.6, 0);
    // tall window with the shared outside world
    box(ww + 0.1, 0.06, 0.16, "#ffffff", wx, wy, -2.36);
    box(ww + 0.1, 0.06, 0.14, "#ffffff", wx, wy + wh, -2.36);
    box(0.06, wh, 0.14, "#ffffff", wx - ww / 2, wy + wh / 2, -2.36);
    box(0.06, wh, 0.14, "#ffffff", wx + ww / 2, wy + wh / 2, -2.36);
    box(0.05, wh, 0.08, "#ffffff", wx, wy + wh / 2, -2.38);
    box(ww, 0.05, 0.08, "#ffffff", wx, wy + wh / 2, -2.38);
    outside(THREE, scene, { x: wx, z: -2.48, day: 1 });
    // the easel and its big canvas, turned a little toward us
    const easel = new THREE.Group(); easel.position.set(-0.35, 0, -1.0); easel.rotation.y = 0.3; scene.add(easel);
    const wood = new THREE.MeshLambertMaterial({ color: "#8a5a32" });
    const leg = (x, rx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.0, 0.06), wood); m.position.set(x, 1.0, 0); m.rotation.x = rx; m.castShadow = true; easel.add(m); };
    leg(-0.55, 0); leg(0.55, 0); const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.0, 0.06), wood); back.position.set(0, 0.95, -0.35); back.rotation.x = 0.35; easel.add(back);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.14), wood); ledge.position.set(0, 0.62, 0.06); easel.add(ledge);
    const CW = 32, CH = 22, P = 0.04, canvas = new THREE.Mesh(new THREE.BoxGeometry(CW * P + 0.06, CH * P + 0.06, 0.04), new THREE.MeshLambertMaterial({ color: "#fbf8ef" }));
    canvas.position.set(0, 0.66 + (CH * P) / 2 + 0.03, 0.05); canvas.castShadow = true; easel.add(canvas);
    // the picture, pixel by pixel, in the order a painter would: sky first, then the land, then the little things
    const pic = [];
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const hill = 8 + Math.round(Math.sin(x * 0.25) * 2 + Math.sin(x * 0.11 + 1) * 2), river = Math.abs(x - 16 - Math.sin(y * 0.5) * 3) < 2 - y * 0.05;
      let c, order;
      if (y >= hill) { c = y > 17 ? "#a9d6f5" : "#8cc8f2"; order = 0; }
      else if (river && y < hill - 1) { c = "#3f8fd8"; order = 2; }
      else { c = y > hill - 3 ? "#7cc35a" : "#5aa548"; order = 1; }
      if ((x - 25) ** 2 + (y - 17) ** 2 <= 7) { c = "#ffd84a"; order = 3; }
      if (x >= 6 && x <= 7 && y >= 7 && y <= 10) { c = "#7a4b28"; order = 4; }
      if ((x - 6.5) ** 2 + (y - 12.5) ** 2 <= 7) { c = "#2f8a3a"; order = 4; }
      if (y < 4 && (x * 7 + y * 3) % 9 === 0) { c = ["#e8574a", "#f0b632", "#c86ad8", "#ffffff"][x % 4]; order = 5; }
      pic.push({ x, y, c, key: order * 1000 + (order === 0 ? (CH - y) * 40 + x : x * 30 + y) });
    }
    pic.sort((a, b) => a.key - b.key);
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(P, P, P * 0.5), new THREE.MeshLambertMaterial({ color: 0xffffff }), pic.length);
    const col = new THREE.Color(), d = new THREE.Object3D();
    pic.forEach((p, i) => im.setColorAt(i, col.set(p.c)));
    im.position.set(-(CW * P) / 2 + P / 2, 0.69 + P / 2, 0.08); easel.add(im);
    const brush = new THREE.Group(), handle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.025), new THREE.MeshLambertMaterial({ color: "#c0262d" }));
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.06, 0.035), new THREE.MeshLambertMaterial({ color: "#2a1a10" }));
    handle.position.y = 0.18; brush.add(handle, tip); brush.rotation.z = -0.5; brush.rotation.x = 0.4; easel.add(brush);
    // a palette and paint pots on a stool
    box(0.5, 0.5, 0.5, "#a8743f", 1.15, 0.25, -0.7);
    const palette = box(0.5, 0.03, 0.36, "#d8b07a", 1.15, 0.52, -0.7); palette.rotation.y = 0.4;
    [["#e8574a", 1.0, -0.62], ["#3f8fd8", 1.12, -0.78], ["#f0b632", 1.28, -0.66], ["#5aa548", 1.2, -0.56]].forEach(([c, x, z]) => box(0.07, 0.02, 0.07, c, x, 0.545, z, { cast: false }));
    for (const [c, x] of [["#e8574a", -2.4], ["#3f8fd8", -2.25], ["#f0b632", -2.1]]) box(0.12, 0.16, 0.12, c, x, 0.08, -1.9);
    scene.add(new THREE.HemisphereLight("#ffffff", "#c9a67a", 0.8));
    const sun = new THREE.DirectionalLight("#fff1d6", 0.65); sun.position.set(2.5, 3.5, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5 }); scene.add(sun);
    let k = 0;
    return {
      marks: { painter: { pos: [0.85, 0, -1.75], face: -1.35 } },
      shots: {
        wide: { pos: [0.3, 1.45, 3.0], look: [-0.15, 1.0, -0.9] },
        canvas: { pos: [-0.55, 1.15, 0.6], look: [-0.38, 1.1, -1.0] },
      },
      solids: [[-0.35, -1.0, 1.3, 0.5, 2.0], [1.15, -0.7, 0.5, 0.5, 0.54]],
      solidNames: ["the easel", "the stool"],
      parts: { "artist.paint": { fade: 3.4, set(v) { k = v; } } },
      tick(t, idle) {
        const n = Math.floor(k * pic.length);
        pic.forEach((p, i) => { d.position.set(p.x * P, p.y * P, 0); d.scale.setScalar(i < n ? 1 : 0.0001); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
        im.instanceMatrix.needsUpdate = true;
        const cur = pic[Math.min(pic.length - 1, n)];
        brush.visible = k > 0 && k < 1;
        brush.position.set(-(CW * P) / 2 + cur.x * P + Math.sin(idle * 20) * 0.01, 0.69 + cur.y * P, 0.12);
      },
    };
  };

  // ───────── away scene: a kid's day. A bedroom (morning, then night with part day.night) and a schoolyard ─────────
  SETS.day = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#bfe0f7");
    const box = boxer(THREE, scene);
    // the bedroom, around x = 0
    for (let i = 0; i < 18; i++) box(0.3, 0.04, 5, ["#d8b07a", "#cfa56e", "#e0ba86"][i % 3], -2.6 + i * 0.31, -0.02, 0, { cast: false });
    const wx = 1.2, wy = 1.22, ww = 1.0, wh = 1.06;
    const wallMat = new THREE.MeshLambertMaterial({ color: "#f2d9e6" });
    const wallPart = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), wallMat); m.position.set(x, y, -2.2); m.castShadow = m.receiveShadow = true; scene.add(m); };
    wallPart(wx - ww / 2 + 2.8, 3, (-2.8 + wx - ww / 2) / 2, 1.5);
    wallPart(2.8 - (wx + ww / 2), 3, (wx + ww / 2 + 2.8) / 2, 1.5);
    wallPart(ww, wy, wx, wy / 2);
    wallPart(ww, 3 - wy - wh, wx, wy + wh + (3 - wy - wh) / 2);
    box(0.12, 3, 4.6, "#ecd0de", -2.75, 1.5, 0);
    // real window cutout + outside world (turns day -> night with `day.night`)
    box(ww + 0.1, 0.06, 0.16, "#ffffff", wx, wy, -2.16);
    box(ww + 0.1, 0.06, 0.14, "#ffffff", wx, wy + wh, -2.16);
    box(0.06, wh, 0.14, "#ffffff", wx - ww / 2, wy + wh / 2, -2.16);
    box(0.06, wh, 0.14, "#ffffff", wx + ww / 2, wy + wh / 2, -2.16);
    box(0.05, wh, 0.08, "#ffffff", wx, wy + wh / 2, -2.18);
    box(ww, 0.05, 0.08, "#ffffff", wx, wy + wh / 2, -2.18);
    const out = outside(THREE, scene, { x: wx, z: -2.28, day: 1 });
    // the bed: frame, mattress, pillow (the kid lies on top at night)
    box(1.1, 0.3, 2.0, "#8a5a32", -1.6, 0.15, -1.1); box(1.1, 0.7, 0.08, "#8a5a32", -1.6, 0.35, -2.1);
    box(1.0, 0.14, 1.9, "#ffffff", -1.6, 0.37, -1.1); box(0.6, 0.1, 0.32, "#f8f2ff", -1.6, 0.49, -1.85);
    box(0.4, 0.45, 0.4, "#a8743f", -0.75, 0.225, -1.9);
    const lampShade = box(0.22, 0.18, 0.22, "#ffe8a8", -0.75, 0.62, -1.9, { emissive: new THREE.Color("#000000") });
    box(0.04, 0.15, 0.04, "#666", -0.75, 0.5, -1.9);
    const lamp = new THREE.PointLight("#ffc87a", 0, 4, 1.6); lamp.position.set(-0.75, 0.7, -1.7); scene.add(lamp);
    const rug = new Vox(); for (let x = -10; x <= 10; x++) for (let z = -7; z <= 7; z++) if ((x / 10) ** 2 + (z / 7) ** 2 <= 1) rug.set(x, 0, z, ((x + z) & 3) === 0 ? "#f0b632" : "#e8746a");
    const rugM = rug.mesh(THREE, 0.06, { shadow: false }); rugM.scale.y = 0.15; rugM.position.set(0.3, 0, 0.2); scene.add(rugM);
    box(0.5, 0.06, 0.25, "#ffffff", 2.0, 1.3, -2.05); [["#e8574a", 1.85], ["#3a78c2", 2.0], ["#f0b632", 2.15]].forEach(([c, x]) => box(0.1, 0.14, 0.1, c, x, 1.4, -2.05));
    // a Catholic child's room (his note, Dec 19: never bare): a cross with a blessed palm over the bed, a rosary by the
    // nightstand, the M of Mary, a family photo, curtains, a low bookcase, a toy chest with blocks, a pennant string
    const { furnish } = root.LessonCore;
    box(0.06, 0.34, 0.03, "#8a5a32", -1.6, 1.75, -2.125); box(0.22, 0.06, 0.032, "#8a5a32", -1.6, 1.82, -2.124);
    furnish.palm(THREE, scene, -1.6, 1.75, -2.134);
    furnish.rosary(THREE, scene, -0.98, 1.42, -2.135, { bead: "#3a78c2" });
    furnish.holyPicture(THREE, scene, -0.42, 1.55, -2.135, { kind: "marian", w: 0.26, frame: "#ffffff" });
    furnish.photo(THREE, scene, 0.28, 1.95, -2.127, { seed: 4, frame: "#ffffff" });
    furnish.curtains(THREE, scene, wx, ww, wy, wy + wh, -2.08, { color: "#5a8ad0", rod: "#ffffff" });
    furnish.bookcase(THREE, scene, 2.25, -2.135, { w: 0.8, h: 0.9, seed: 13, wood: "#a8743f", top: "snake" });
    box(0.8, 0.34, 0.4, "#3a78c2", 0.25, 0.17, -1.9); box(0.84, 0.05, 0.44, "#f0b632", 0.25, 0.365, -1.9);        // the toy chest by the wall
    [["#e8574a", 0.02, 0.44], ["#4f9a48", 0.16, 0.44], ["#f0b632", 0.09, 0.57], ["#8a5ac2", 0.5, 0.44]].forEach(([c, x, y]) => box(0.12, 0.12, 0.12, c, x, y + 0.01, -1.9));
    { const flagC = ["#e8574a", "#f0b632", "#4f9a48", "#3a78c2"]; box(2.5, 0.012, 0.012, "#8a5a32", -1.5, 2.38, -2.125, { cast: false });
      for (let k = 0; k < 10; k++) { const f = box(0.15, 0.15, 0.01, flagC[k % 4], -2.6 + k * 0.25, 2.3 - Math.sin((k / 9) * Math.PI) * 0.06, -2.132 + (k % 2) * 0.004, { cast: false }); f.rotation.z = Math.PI / 4; } }
    // the schoolyard, around x = 40: grass, a brick school with a bell tower and a cross, a tree, a fence
    const S = 85;
    box(14, 0.06, 12, "#7cc35a", S, -0.03, -1, { cast: false });
    box(5.5, 2.4, 1.6, "#c0563f", S, 1.2, -4.2); box(5.7, 0.2, 1.8, "#8a3a2a", S, 2.45, -4.2);
    box(1.0, 1.2, 1.0, "#c0563f", S, 3.1, -4.2); box(1.2, 0.15, 1.2, "#8a3a2a", S, 3.75, -4.2);
    box(0.08, 0.6, 0.08, "#f0d060", S, 4.15, -4.2); box(0.32, 0.08, 0.08, "#f0d060", S, 4.25, -4.2);
    box(0.4, 0.3, 0.3, "#f0b632", S, 3.1, -3.65);
    box(0.8, 1.3, 0.05, "#6e4526", S, 0.65, -3.38);
    for (const x of [-2, -1.1, 1.1, 2]) box(0.55, 0.55, 0.05, "#bfe3fb", S + x, 1.5, -3.38, { cast: false });
    box(0.25, 1.4, 0.25, "#7a4b28", S - 4, 0.7, -2);
    const leaves = new Vox(); for (let x = -6; x <= 6; x++) for (let y = -5; y <= 5; y++) for (let z = -6; z <= 6; z++) if (x * x / 36 + y * y / 25 + z * z / 36 <= 1) leaves.set(x, y, z, (x + y + z) % 3 ? "#3f8a36" : "#58a84a");
    const leavesM = leaves.mesh(THREE, 0.15); leavesM.position.set(S - 4, 2.1, -2); scene.add(leavesM);
    for (let i = -6; i <= 6; i++) box(0.08, 0.6, 0.08, "#ffffff", S + i, 0.3, 2.5); box(12.2, 0.06, 0.05, "#ffffff", S, 0.5, 2.5);
    // daylight, and at night only the lamp and the moon
    const hemi = new THREE.HemisphereLight("#ffffff", "#c9a67a", 0.8); scene.add(hemi);
    const sun = new THREE.DirectionalLight("#fff1d6", 0.6); sun.position.set(3, 5, 3); scene.add(sun);
    let night = 0;
    const wallAm = new THREE.Color("#f2d9e6"), wallPm = new THREE.Color("#5a5a8a");
    return {
      marks: {
        bedside: { pos: [-0.6, 0, -0.3], face: 0.35 },
        bed: { pos: [-1.6, 0.44, -0.9], face: 0 },
        "school-a": { pos: [S - 0.6, 0, -1.6], face: 0.2 },
        "school-b": { pos: [S + 0.5, 0, -1.3], face: -0.3 },
        "school-c": { pos: [S + 1.5, 0, -1.9], face: -0.5 },
      },
      shots: {
        morning: { pos: [0.6, 1.35, 2.3], look: [-0.8, 0.75, -1.2] },
        school: { pos: [S + 0.3, 1.75, 4.7], look: [S, 1.65, -2.6] },
        night: { pos: [0.9, 2.2, 0.6], look: [-1.5, 0.55, -1.35] },
      },
      solids: [[0.25, -1.9, 0.84, 0.44, 0.6], [2.25, -1.98, 0.82, 0.32, 1.0]],
      solidNames: ["the toy chest", "the bookcase"],
      parts: { "day.night": { fade: 1.2, set(v) { night = v; } } },
      tick(t, idle) {
        scene.background.set("#bfe0f7").lerp(new THREE.Color("#1a2250"), night);
        wallMat.color.copy(wallAm).lerp(wallPm, night);
        out.setDay(1 - night);
        hemi.intensity = 0.8 - night * 0.5; sun.intensity = 0.6 * (1 - night);
        lamp.intensity = night * 1.4; lampShade.material.emissive.set("#000000").lerp(new THREE.Color("#c08a30"), night);
      },
    };
  };

  // ───────── a wooden triangle for the Holy Trinity: three round places (father at the top, son and spirit below) ─────────
  // For a build question: slots trinity.father, trinity.son, trinity.spirit. Each medallion drops in; `hits` lets a tap find one.
  const disc = (r, fill) => { const v = new Vox(); for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) if (x * x + y * y <= r * r + 1) v.set(x, y, 0, fill(x, y)); return v; };
  const DOVE = (x, y) => (Math.abs(y) <= 1 && x >= -3 && x <= 3) || (y >= 1 && y <= 3 && Math.abs(x) <= 3 - y + 1 && x <= 0) || (y === -2 && x >= 2 && x <= 4);
  PROPS.trinity = function (THREE) {
    const V = 0.022, group = new THREE.Group(), frame = new Vox(), h = 26;
    for (let y = 0; y <= h; y++) { const w = Math.round((h - y) * 0.62); for (const x of [-w, -w + 1, w - 1, w]) frame.set(x, y, 0, "#a8743f"); }
    for (let x = -16; x <= 16; x++) for (const y of [0, 1]) frame.set(x, y, 0, "#a8743f");
    const fm = frame.mesh(THREE, V); fm.position.set(-0.5 * V, 0, -0.82 * V); group.add(fm);
    const R = 6, at = { father: [0, h - 6], son: [-10, 5], spirit: [10, 5] };
    const looks = {
      father: disc(R, (x, y) => (x * x + y * y <= 4 ? "#fff6d0" : (Math.atan2(y, x) * 8 / Math.PI + 16) % 2 < 1 ? "#f0c040" : "#e0a830")),
      son: disc(R, (x, y) => ((Math.abs(x) <= 1 && y >= -4 && y <= 4) || (Math.abs(y - 1) <= 1 && Math.abs(x) <= 3) ? "#ffffff" : "#c0262d")),
      spirit: disc(R, (x, y) => (DOVE(x, y) ? "#ffffff" : "#3a78c2")),
    };
    const places = {}, spots = {}, hits = {};
    for (const [k, [x, y]] of Object.entries(at)) {
      const g = new THREE.Group(), m = looks[k].mesh(THREE, V); m.position.set(-0.5 * V, -0.5 * V, 0.5 * V); g.add(m);
      g.position.set(x * V, y * V, 0.02); group.add(g);
      const ring = disc(R + 1, () => "#6e4526"), rm = ring.mesh(THREE, V, { shadow: false }); rm.position.set(x * V - 0.5 * V, y * V - 0.5 * V, -0.32 * V); group.add(rm);
      const spot = new THREE.Object3D(); spot.position.set(x * V, y * V, 0.05); group.add(spot); spots[k] = spot;
      const hit = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.1), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(spot.position); group.add(hit); hits[k] = hit;
      places[k] = { set(v) { g.visible = v > 0.001; const e = Math.min(1, v * 1.2); g.scale.setScalar(Math.max(0.001, e + Math.sin(Math.min(1, v) * Math.PI) * 0.15)); } };
    }
    return { group, places, spots, hits };
  };

  // ───────── the belltower dove (`belfry.js` doveGrids): shared by Jordan scene & thumbnails ─────────
  function buildBelltowerDove(THREE) {
    const DV = 0.055;
    const group = new THREE.Group(), dBody = new Vox(), dWingL = new Vox(), dWingR = new Vox();
    dBody.box(-3, 0, -1, 2, 2, 0, "#f3f3ed");
    dBody.box(2, 2, -1, 3, 3, 0, "#f3f3ed");
    dBody.box(4, 2, -1, 4, 2, 0, "#f0a030");
    dBody.set(3, 3, 0, "#222222"); dBody.set(3, 3, -1, "#222222");
    dBody.box(-5, 1, -1, -4, 2, 0, "#d9d9d1");
    dWingL.box(-2, 0, 0, 1, 0, 3, "#e8e8e0"); dWingL.box(-2, 0, 4, -1, 0, 4, "#cfcfc7");
    dWingR.box(-2, 0, -4, 1, 0, -1, "#e8e8e0"); dWingR.box(-2, 0, -5, -1, 0, -5, "#cfcfc7");
    group.add(dBody.mesh(THREE, DV));
    const wl = new THREE.Group(), wr = new THREE.Group();
    wl.add(dWingL.mesh(THREE, DV)); wr.add(dWingR.mesh(THREE, DV));
    wl.position.set(0, 2 * DV, 1.0 * DV); wr.position.set(0, 2 * DV, -1.0 * DV);
    wl.rotation.x = 0.25; wr.rotation.x = -0.25;
    group.add(wl, wr);
    return { group, wl, wr };
  }
  PROPS["jordan-dove"] = function (THREE) {
    const { group } = buildBelltowerDove(THREE);
    return { group };
  };

  // ───────── away scene: the river Jordan. Part jordan.open (heaven opens, light pours down), jordan.dove (the dove comes) ─────────
  SETS.jordan = function (THREE, scene) {
    // a blue jay flies over the river now and then
    const beasts = root.LessonCore.critters(THREE, scene, [{ is: "bird-b", from: [-5, 2.6, -3.5], to: [5, 3.0, -4.2], first: 6, every: 21 }]);
    scene.background = new THREE.Color("#9fd0f0");
    const box = boxer(THREE, scene);
    // sandy/pebbled riverbed below the river + green grass and golden desert banks
    const sand = new Vox(), bed = new Vox();
    const waterStrips = Array.from({ length: 6 }, () => new Vox());
    for (let x = -40; x <= 40; x++) for (let z = -40; z <= 20; z++) {
      const bank = Math.abs(z + 2 + Math.sin(x * 0.12) * 2);
      if (bank < 6) {
        bed.set(x, 0, z, hash(x, 2, z) > 0.72 ? "#9c8052" : "#b69866");
        const row = Math.min(5, Math.max(0, Math.floor(bank)));
        waterStrips[row].set(x, 0, z, hash(x, 0, z) > 0.78 ? "#5aa8e0" : "#3f8fd0");
      } else {
        sand.set(x, bank < 8 ? 0 : Math.round(hash(x, 1, z) * 0.6), z, bank < 9 ? tint("#8aa84a", 0.1)(x, 0, z) : tint("#d8bc8a", 0.08)(x, 0, z));
      }
    }
    const sandM = sand.mesh(THREE, 0.25), bedM = bed.mesh(THREE, 0.25);
    sandM.position.y = -0.25; bedM.position.y = -0.60; scene.add(sandM, bedM);
    const stripMeshes = waterStrips.map((v) => {
      const m = v.mesh(THREE, 0.25, { shadow: false, mat: { transparent: true, opacity: 0.70, depthWrite: false } });
      m.position.y = -0.42; m.renderOrder = 2; scene.add(m); return m;
    });
    // drifting pale-cyan water glints & Diorama-style white surface ripple rings around Jesus and John
    const glints = Array.from({ length: 10 }, (_, i) => {
      const m = box(0.32 + hash(i, 1, 2) * 0.25, 0.02, 0.08, "#bce8ff", 0, -0.17, -1.6 + hash(i, 3, 4) * 2.2, { cast: false });
      m.material = new THREE.MeshBasicMaterial({ color: "#dcf4ff", transparent: true, opacity: 0.55, depthWrite: false });
      m.renderOrder = 3; return { m, x0: -5 + i * 1.1, spd: 0.35 + hash(i, 5, 6) * 0.2 };
    });
    const ripMat = new THREE.MeshBasicMaterial({ color: "#eefbff", transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false });
    const makeRipple = (x, z, phase) => {
      const r1 = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 20), ripMat.clone());
      r1.rotation.x = -Math.PI / 2; r1.position.set(x, -0.165, z); r1.renderOrder = 3; scene.add(r1);
      const r2 = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 20), ripMat.clone());
      r2.rotation.x = -Math.PI / 2; r2.position.set(x, -0.166, z); r2.renderOrder = 3; scene.add(r2);
      return { r1, r2, phase };
    };
    const ripples = [makeRipple(0, -0.5, 0), makeRipple(0.95, -0.75, 1.4)];
    for (let i = 0; i < 14; i++) { const x = -6 + hash(i, 2, 3) * 12, z = (i % 2 ? -4.2 : 0.6) + hash(i, 4, 5) * 0.6; box(0.05, 0.6 + hash(i, 1, 1) * 0.5, 0.05, "#6a8a3a", x, 0.3, z); }
    const palm = (x, z) => { for (let i = 0; i < 8; i++) box(0.2, 0.32, 0.2, "#8a6a3a", x + i * 0.04, 0.16 + i * 0.32, z);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) { const l = box(1.1, 0.08, 0.3, "#3f8a36", x + 0.3 + dx * 0.5, 2.6 - 0.1, z + dz * 0.5); l.rotation.y = Math.atan2(-dz, dx); l.rotation.z = -0.25; } };
    palm(-5.5, -6); palm(6, -7);
    const hills = new Vox(); for (let x = -60; x <= 60; x++) { const hh = Math.round(4 + Math.sin(x * 0.09) * 3 + Math.sin(x * 0.23) * 1.5); for (let y = 0; y < hh; y++) hills.set(x, y, 0, "#c8a878"); }
    const hm = hills.mesh(THREE, 0.5, { shadow: false }); hm.position.set(0, -0.3, -18); scene.add(hm);
    // heaven opening: a bright gap in the clouds and warm, softer rays of light
    const clouds = new THREE.Group(); scene.add(clouds);
    const cl = [];
    for (let i = 0; i < 8; i++) { const c = new Vox(), r = 5 + (i % 3); for (let x = -r; x <= r; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) if (x * x / (r * r) + (y * y + z * z) / 5 <= 1) c.set(x, y, z, "#ffffff");
      const m = c.mesh(THREE, 0.3, { shadow: false, mat: { emissive: new THREE.Color("#9a9a9a") } }); const a = (i / 8) * Math.PI * 2; m.userData.home = [Math.cos(a) * 2.5, 8, -0.5 + Math.sin(a) * 2]; m.position.set(...m.userData.home); clouds.add(m); cl.push(m); }
    const rayMat = new THREE.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.6, 8, 24, 1, true), rayMat); ray.position.set(0, 4, -0.5); ray.renderOrder = 1; scene.add(ray);
    // the belltower dove (`belfry.js` doveGrids): sculpted white body, orange beak, dark eyes, tail, flapping wings
    const { group: dove, wl, wr } = buildBelltowerDove(THREE);
    const doveGlow = new THREE.PointLight("#fff4c0", 0, 3); dove.add(doveGlow); scene.add(dove);
    scene.add(new THREE.HemisphereLight("#ffffff", "#c9a67a", 0.75));
    const sun = new THREE.DirectionalLight("#fff1d6", 0.7); sun.position.set(4, 8, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(sun);
    let open = 0, come = 0;
    return {
      marks: {
        jesus: { pos: [0, -0.28, -0.5], face: 0 },          // waist-deep in the river (the water's middle is z -0.5)
        john: { pos: [0.95, -0.26, -0.75], face: -1.2 },
      },
      shots: {
        wide: { pos: [0.5, 1.5, 5.5], look: [0, 0.7, -0.5] },
        sky: { pos: [0.6, 1.0, 3.5], look: [0, 6, -0.5] },
        close: { pos: [0.35, 0.95, 2.1], look: [0.2, 0.6, -0.5] },
      },
      parts: { "jordan.open": { fade: 2, set(v) { open = v; } }, "jordan.dove": { fade: 3, set(v) { come = v; } } },
      tick(t, idle) {
        beasts(idle);
        stripMeshes.forEach((m, i) => { m.position.y = -0.42 + Math.sin(idle * 2.4 + i * 0.9) * 0.018; });
        glints.forEach((g) => { g.m.position.x = ((g.x0 + idle * g.spd + 6) % 12) - 6; g.m.position.y = -0.168 + Math.sin(idle * 2.2 + g.x0) * 0.008; });
        ripples.forEach((r) => {
          const rs = 0.92 + 0.12 * Math.sin(idle * 3.0 + r.phase);
          r.r1.scale.set(rs, rs, 1);
          const p2 = (idle * 0.55 + r.phase * 0.3) % 1;
          r.r2.scale.set(0.85 + p2 * 0.55, 0.85 + p2 * 0.55, 1);
          r.r2.material.opacity = 0.52 * (1 - p2);
        });
        cl.forEach((m, i) => { const [x, y, z] = m.userData.home, k = 1 + open * 1.6; m.position.set(x * k + Math.sin(idle * 0.2 + i) * 0.2, y, -0.5 + (z + 0.5) * k); });
        rayMat.opacity = open * (0.14 + Math.sin(idle * 2) * 0.03);
        const e = 1 - Math.pow(1 - come, 2);
        dove.visible = come > 0;
        dove.position.set(-0.04 + Math.sin(e * 2.2) * 0.35 * (1 - e), 8 - e * 6.38, -0.35);
        dove.rotation.y = -0.35; dove.rotation.z = -0.25 * (1 - e);
        const flap = Math.sin(idle * (come < 1 ? 15 : 8)) * 0.62;
        wl.rotation.x = flap; wr.rotation.x = -flap;
        doveGlow.intensity = come * 1.0;
      },
    };
  };

  // ───────── away scene: a baptism in the Latin church (wraps latin.js `latin-church`). Part font.water ─────────
  SETS.font = function (THREE, scene, opts = {}) {
    const base = SETS["latin-church"](THREE, scene, { season: "white", ...opts });
    const box = boxer(THREE, scene);
    // the baptismal font on the nave floor in front of the sanctuary steps: eight-sided stone basin + translucent shimmering water + ripple
    const fx = -0.25, fz = -1.05;
    const stone = new THREE.MeshLambertMaterial({ color: "#e8e0d0" });
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.7, 8), stone); ped.position.set(fx, 0.35, fz); ped.castShadow = true; ped.receiveShadow = true; scene.add(ped);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.25, 8), stone); bowl.position.set(fx, 0.8, fz); bowl.castShadow = true; bowl.receiveShadow = true; scene.add(bowl);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.42, 8), stone); rim.rotation.x = -Math.PI / 2; rim.rotation.z = Math.PI / 8; rim.position.set(fx, 0.927, fz); scene.add(rim);
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.01, 8), new THREE.MeshLambertMaterial({ color: "#2d608a" })); bed.position.set(fx, 0.912, fz); scene.add(bed);
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.02, 8), new THREE.MeshLambertMaterial({ color: "#58ace8", emissive: new THREE.Color("#204868"), transparent: true, opacity: 0.74, depthWrite: false }));
    pool.position.set(fx, 0.926, fz); pool.renderOrder = 2; scene.add(pool);
    // `water: real` on the room (the grown-up lessons): a dark, clear, moving surface (core.js `water`)
    const real = opts.water === "real" ? root.LessonCore.water.surface(THREE, pool, { r: 0.36, top: 0.012 }) : null;
    if (real) bed.material.color.set("#16323e");
    const fontRip = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.16, 16), new THREE.MeshBasicMaterial({ color: "#eefbff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    fontRip.rotation.x = -Math.PI / 2; fontRip.position.set(fx, 0.938, fz); fontRip.renderOrder = 3; scene.add(fontRip);
    // the tall Easter candle beside the font
    const cx = -1.15, cz = -1.25;
    box(0.1, 1.3, 0.1, "#fbf6ea", cx, 0.85, cz); box(0.3, 0.2, 0.3, "#c9a640", cx, 0.1, cz);
    const flame = box(0.05, 0.1, 0.05, "#ffb347", cx, 1.56, cz, { cast: false, emissive: new THREE.Color("#ff9a2a") });
    const candle = new THREE.PointLight("#ffb060", 0.8, 4); candle.position.set(cx, 1.7, cz); scene.add(candle);
    // curved pouring arc of water drops from the priest's lifted hand onto the child's head + splash droplets
    const dropMat = new THREE.MeshLambertMaterial({ color: "#9ee2ff", emissive: new THREE.Color("#4ba4dc"), transparent: true, opacity: 0.82, depthWrite: false });
    const drops = Array.from({ length: 12 }, () => {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.05, 0.032), dropMat); d.visible = false; d.renderOrder = 3; scene.add(d); return d;
    });
    const splash = Array.from({ length: 4 }, () => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.026), dropMat); s.visible = false; s.renderOrder = 3; scene.add(s); return s;
    });
    let pour = 0;
    return {
      ...base,
      marks: {
        ...base.marks,
        priest: { pos: [0.75, 0, -0.82], face: -0.95 },
        kid: { pos: [0.12, 0, -0.22], face: 0.35 },
        mom: { pos: [-1.28, 0, -0.56], face: 0.85 },
        dad: { pos: [1.55, 0, -0.58], face: -0.85 },
      },
      solids: [...base.solids, [fx, fz, 0.88, 0.88, 0.95], [cx, cz, 0.32, 0.32, 1.6]],
      solidNames: [...base.solidNames, "the font", "the Easter candle"],
      shots: {
        ...base.shots,
        wide: { pos: [0.0, 1.98, 1.55], look: [0, 0.88, -1.35] },
        close: { pos: [-0.08, 1.62, 0.62], look: [0.22, 0.82, -0.62] },
      },
      parts: { ...(base.parts || {}), "font.water": { fade: 3, set(v) { pour = v; } } },
      water: real,                                                            // with `water: real`: its `falls` is where water drops in (baptism-west sets it)
      tick(t, idle) {
        base.tick(t, idle);
        flame.scale.y = 1 + Math.sin(idle * 11) * 0.15;
        pool.position.y = 0.926 + Math.sin(idle * 2.2) * 0.004;
        const pouring = pour > 0 && pour < 1;
        const fr = (idle * 1.1) % 1;
        if (real) real.tick(idle);
        fontRip.visible = !real && (pouring || pour > 0);
        fontRip.scale.setScalar(pouring ? 0.6 + fr * 1.4 : 0.8 + 0.12 * Math.sin(idle * 2.6));
        fontRip.material.opacity = pouring ? 0.72 * (1 - fr) : 0.35 * pour;
        drops.forEach((d, i) => {
          const k = (idle * 1.35 + i / drops.length) % 1;
          d.visible = pouring;
          const x = 0.44 - k * 0.32 + Math.sin(i * 2.7) * 0.02;
          const y = 0.96 - k * k * 0.14 + Math.sin(k * Math.PI) * 0.12;
          const z = -0.58 + k * 0.36 + Math.cos(i * 4.1) * 0.02;
          d.position.set(x, y, z);
        });
        splash.forEach((s, i) => {
          const k = (idle * 1.8 + i * 0.25) % 1, a = i * Math.PI * 0.5 + 0.4;
          s.visible = pouring;
          s.position.set(0.12 + Math.cos(a) * k * 0.11, 0.97 + Math.sin(k * Math.PI) * 0.07, -0.22 + Math.sin(a) * k * 0.11);
        });
      },
    };
  };

  // ───────── away scene: a family at supper. Part family.love (little hearts float up from the table) ─────────
  // The supper in the Convent Kitchen's own dishes, down the middle of the long table, with a plate and a cup at each seat.
  function kitchenSupper(THREE, scene, opts, L) {
    const Y = 0.511, put = (slug, x, z, ry, wide) => { const vox = opts.models[slug]; if (!vox) return; const { group } = root.LessonCore.PROPS.model(THREE, { spec: { vox, size: Math.min(0.0172, wide / vox.size[0], 0.36 / vox.size[1]) } }); group.position.set(x, Y, z); group.rotation.y = ry; scene.add(group); };
    const short = L < 2;      // the short table (1.6) has its own places, or the plates hang past its edges (his note, Dec 22)
    (short ? [[-0.44, -0.66, 0.3, 0.27], [-0.1, -0.74, 0.12, 0.36], null, [0.29, -0.72, 0.1, 0.32], [0.46, -0.41, -0.3, 0.22], [-0.06, -0.41, 0.15, 0.22]] : [[-0.75, -0.72, 0.3, 0.36], [-0.34, -0.7, 0.12, 0.42], [0.08, -0.72, -0.1, 0.38], [0.5, -0.7, 0.1, 0.4], [0.84, -0.53, -0.3, 0.27], [0.2, -0.44, 0.15, 0.27]]).forEach((at, i) => at && opts.supper[i] && put(opts.supper[i], ...at));   // side, main, side, fruit or main, bread, dessert
    // a plate at each seat, each with its own food: red, yellow, brown and only a little green
    const FOODS = [["#c8321f", "#f2cf6e", "#7a4526"], ["#c87a2e", "#f6cf58", "#ee7a24"], ["#fbeebe", "#8a2e74", "#a85a30"], ["#f6c832", "#d8302a", "#fbe39a"], ["#4f9a48", "#c87a2e", "#fbeebe"]];
    let seat = [...opts.supper.join("")].reduce((n, c) => n + c.charCodeAt(0), 0);
    const plate = (x, z) => {
      const v = new Vox(), [f1, f2, f3] = FOODS[seat++ % 5], rim = ["#2f5fae", "#b8433a", "#2f8a7a"][seat % 3];
      for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const r = Math.hypot(a, b); if (r > 5.3) continue; v.set(a, 0, b, r > 4.3 ? rim : "#fbf8f0"); if (r > 4.3) v.set(a, 1, b, rim); }
      for (const [a, b, y, c] of [[-2, -1, 1, f1], [-1, -1, 1, f1], [-2, 0, 1, f1], [-1, 0, 1, f1], [-1, -1, 2, f1], [1, -2, 1, f2], [2, -1, 1, f2], [1, -1, 1, f2], [2, -2, 1, f2], [1, -1, 2, f2], [0, 2, 1, f3], [1, 2, 1, f3], [-1, 2, 1, f3], [0, 1, 1, f3], [0, 2, 2, f3]]) v.set(a, y, b, c);
      const m = v.mesh(THREE, 0.0145, { shadow: false }); m.position.set(x, Y, z); scene.add(m);
    };
    const cup = (x, z) => { const v = new Vox(); for (let y = 0; y < 6; y++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const r = Math.hypot(a, b); if (r < 2.5 && (r > 1.5 || y < 4)) v.set(a, y, b, y === 3 && r <= 1.5 ? "#8a2a4a" : y === 4 ? "#c8dcea" : "#e6f0f6"); } const m = v.mesh(THREE, 0.0125, { shadow: false }); m.position.set(x, Y, z); scene.add(m); };
    for (const [x, z] of short ? [[-0.5, -1.03], [0.5, -1.03], [-0.69, -0.62], [0.69, -0.62]] : [[-1.0, -1.02], [-0.45, -1.02], [0.45, -1.02], [0.95, -1.02], [-1.02, -0.6], [1.04, -0.74], [-0.76, -0.42]]) plate(x, z);
    for (const [x, z] of short ? [[-0.3, -1.05], [0.3, -1.05], [-0.7, -0.42], [0.7, -0.42]] : [[-0.78, -1.03], [-0.22, -1.04], [0.22, -1.04], [0.72, -1.03], [-0.55, -0.4], [1.06, -0.56]]) cup(x, z);
  }

  SETS.family = function (THREE, scene, opts = {}) {
    const L = +opts.table || 1.6;                          // the table's length: 1.6, or 2.4 for a big family (stage `table: 2.4`)
    scene.background = new THREE.Color("#3a2a3a");
    const box = boxer(THREE, scene);
    for (let i = 0; i < 18; i++) box(0.3, 0.04, 5, ["#a8743f", "#b07c46", "#9a6a38"][i % 3], -2.6 + i * 0.31, -0.02, 0, { cast: false });
    const wall = "#f0d8b0", wx = 1.3, wy = 1.25, ww = 0.9, wh = 0.9;
    box(wx - ww / 2 + 2.8, 3, 0.12, wall, (-2.8 + wx - ww / 2) / 2, 1.5, -2.2);
    box(2.8 - (wx + ww / 2), 3, 0.12, wall, (wx + ww / 2 + 2.8) / 2, 1.5, -2.2);
    box(ww, wy, 0.12, wall, wx, wy / 2, -2.2);
    box(ww, 3 - wy - wh, 0.12, wall, wx, wy + wh + (3 - wy - wh) / 2, -2.2);
    box(0.12, 3, 4.6, "#e8cfa4", -2.75, 1.5, 0);
    box(0.12, 3, 4.6, "#e8cfa4", 2.75, 1.5, 0, { cast: false });          // the right wall (the long table's wide shot sees it)
    // real window cutout with sill, jambs, mullions and the night sky outside
    box(ww + 0.1, 0.06, 0.16, "#ffffff", wx, wy, -2.16);
    box(ww + 0.1, 0.06, 0.14, "#ffffff", wx, wy + wh, -2.16);
    box(0.06, wh, 0.14, "#ffffff", wx - ww / 2, wy + wh / 2, -2.16);
    box(0.06, wh, 0.14, "#ffffff", wx + ww / 2, wy + wh / 2, -2.16);
    box(0.05, wh, 0.08, "#ffffff", wx, wy + wh / 2, -2.18);
    box(ww, 0.05, 0.08, "#ffffff", wx, wy + wh / 2, -2.18);
    outside(THREE, scene, { x: wx, z: -2.28, day: 0 });
    box(0.07, 0.45, 0.04, "#7a4b28", -1.0, 2.0, -2.12); box(0.28, 0.07, 0.04, "#7a4b28", -1.0, 2.1, -2.12);
    // the table (one of his voxels lower than before, his note), a cloth, a braided voxel loaf, soup bowls, cups, and a hanging lamp
    box(L, 0.06, 0.9, "#8a5a32", 0, 0.47, -0.7); for (const [x, z] of [[-L / 2 + 0.08, -1.08], [L / 2 - 0.08, -1.08], [-L / 2 + 0.08, -0.32], [L / 2 - 0.08, -0.32]]) box(0.06, 0.45, 0.06, "#6e4526", x, 0.225, z);
    box(L - 0.6, 0.01, 0.92, "#f4efe2", 0, 0.505, -0.7, { cast: false });
    const feast = opts.supper && opts.models && root.LessonCore.PROPS.model;      // `food: kitchen`: the dishes of the Convent Kitchen
    if (feast) kitchenSupper(THREE, scene, opts, L);
    else if (L > 2) for (const sx of [-1, 1]) { box(0.2, 0.05, 0.2, "#9a6a3f", sx * 0.78, 0.535, -0.62); box(0.14, 0.02, 0.14, sx < 0 ? "#c88636" : "#d86b3a", sx * 0.78, 0.556, -0.62, { cast: false }); box(0.07, 0.1, 0.07, "#f2eadc", sx * 0.62, 0.56, -0.9); }   // more bowls and cups
    const supper = new Vox();
    // round braided loaf in the middle
    supper.box(-3, 0, -3, 2, 1, 2, "#c98a3e"); supper.box(-2, 2, -2, 1, 2, 1, "#d99a4c"); supper.set(-1, 3, 0, "#e2b268"); supper.set(0, 3, -1, "#e2b268");
    // two wooden soup bowls with warm stew
    for (const [bx, bz, soup] of [[-12, -2, "#d86b3a"], [9, 2, "#c88636"]]) {
      supper.box(bx - 2, 0, bz - 2, bx + 2, 0, bz + 2, "#8a5a32");
      for (const sx of [bx - 2, bx + 2]) supper.box(sx, 1, bz - 2, sx, 1, bz + 2, "#9a6a3f");
      for (const sz of [bz - 2, bz + 2]) supper.box(bx - 2, 1, sz, bx + 2, 1, sz, "#9a6a3f");
      supper.box(bx - 1, 1, bz - 1, bx + 1, 1, bz + 1, soup);
    }
    const supperM = supper.mesh(THREE, 0.032); supperM.position.set(0.02, 0.51, -0.7); if (!feast) scene.add(supperM);
    // a full Catholic home (his notes, Dec 18 and 19: like a YouTuber's set): a bookcase with his Mary and a candle on
    // top, a blessed palm behind the cross and a red lamp under it, the Sacred Heart over a shelf, holy water by the
    // door, photos, a clock, a rug, a little tree; and stools for a family of any size (furnish.supper)
    const { furnish } = root.LessonCore;
    const sup = furnish.supper(THREE, scene, opts, { cx: 0, cz: -0.7, len: L, depth: 0.9 });
    furnish.rug(THREE, scene, 0, -0.6, L + 1.5, 2.5, { colors: ["#2f4a7a", "#d9b45a", "#7a2f3a"] });
    furnish.curtains(THREE, scene, wx, ww, wy, wy + wh, -2.08, { color: "#3f6b4a" });
    furnish.bookcase(THREE, scene, -2.15, -2.135, { w: 0.9, h: 1.75, seed: 2, top: false });
    furnish.statue(THREE, scene, opts.statues?.mary, -2.25, 1.785, -1.98); furnish.votive(THREE, scene, -1.93, 1.785, -1.96);
    furnish.shelf(THREE, scene, 0.0, 1.3, -2.135, 0.8, { seed: 3 });
    furnish.holyPicture(THREE, scene, 0.0, 1.8, -2.135, { kind: "heart", w: 0.26 });           // under the hanging lamp, as the camera sees it
    furnish.palm(THREE, scene, -1.0, 2.05, -2.134);
    furnish.lampada(THREE, scene, -1.0, 1.6, -2.0);
    furnish.photo(THREE, scene, -1.45, 1.4, -2.127, { seed: 3 }); furnish.photo(THREE, scene, -0.62, 1.62, -2.127, { w: 0.2, h: 0.26, seed: 2 });
    furnish.clock(THREE, scene, -1.55, 1.88, -2.135);
    furnish.holyWater(THREE, scene, -2.685, 1.3, 0.2, { face: Math.PI / 2 });
    furnish.plant(THREE, scene, 2.3, -1.85, { kind: "tall" });
    if (!feast) for (const x of [0.38, 0.54]) box(0.07, 0.1, 0.07, "#f2eadc", x, 0.56, -0.52);
    box(0.02, 0.9, 0.02, "#333", 0, 2.55, -0.7); const shade = box(0.4, 0.18, 0.4, "#ffe0a0", 0, 2.05, -0.7, { emissive: new THREE.Color("#c08a30") });
    const lamp = new THREE.PointLight("#ffc87a", 1.3, 6, 1.4); lamp.position.set(0, 1.9, -0.7); scene.add(lamp);
    scene.add(new THREE.HemisphereLight("#ffe8c8", "#3a2a2a", 0.55));
    // hearts
    const heartV = new Vox();
    for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) { const X = x / 3.6, Y = (y + 0.5) / 3.6; if ((X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 <= 0) heartV.set(x, y, 0, "#e8574a"); }
    const hearts = []; for (let i = 0; i < 9; i++) { const m = heartV.mesh(THREE, 0.025, { shadow: false, mat: { emissive: new THREE.Color("#802020") } }); m.visible = false; scene.add(m); hearts.push(m); }
    let love = 0;
    return {
      marks: {
        dad: { pos: [-0.55, 0, -1.55], face: 0.2 },
        mom: { pos: [0.55, 0, -1.64], face: -0.2 },
        kid: { pos: [-1.34, 0, -0.6], face: 1.4 },     // a step back, behind the chairs
        sis: { pos: [1.4, 0, -0.6], face: -1.4 },
        ...sup.marks,                                    // dad-seat, mom-seat, kid-seat, sis-seat; back-1…, end-l, end-r, front-1… (pose: sit)
      },
      solids: [[0, -0.7, L, 0.9, 0.53], [-2.15, -1.98, 0.92, 0.32, 1.9], [2.3, -1.85, 0.48, 0.48, 1.1], ...sup.solids],
      solidNames: ["the table", "the bookcase", "the plant", ...sup.solidNames],
      shots: {
        wide: L > 2 ? { pos: [0.15, 1.95, 3.7], look: [0, 0.75, -0.8] } : { pos: [0.2, 1.6, 2.8], look: [0, 0.8, -0.8] },   // further back for the long table
        ...(feast ? { feast: { pos: [0.5, 1.8, 1.45], look: [0.08, 0.5, -0.8] } } : {}),            // down over the dishes
        close: L > 2 ? { pos: [0.7, 1.8, 3.0], look: [0, 0.8, -0.8] } : { pos: [0.9, 1.5, 1.9], look: [0, 0.8, -0.9] },
      },
      parts: { "family.love": { fade: 1.5, set(v) { love = v; } } },
      tick(t, idle) {
        hearts.forEach((m, i) => { const k = (idle * 0.25 + i / hearts.length) % 1; m.visible = love > 0; m.scale.setScalar(Math.max(0.001, love * Math.sin(k * Math.PI)));
          m.position.set(Math.sin(i * 2.1) * 0.6, 0.8 + k * 1.4, -0.7 + Math.cos(i * 1.7) * 0.3); m.rotation.y = idle + i; });
        shade.material.emissiveIntensity = 1;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
