// The "What We Believe" lessons' kit: a bright classroom (in place of the prayer corner) and its props, added to the
// shared ones in ../core.js. Loaded after core.js. Props are code-made (his rule allows that); people are his own
// characters (`figure:` in lesson.yml) or grey stand-ins.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const tint = (hex, amt) => (x, y, z) => {
    const n = parseInt(hex.slice(1), 16), k = 1 + (hash(x, y, z) - 0.5) * 2 * amt;
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
    return "#" + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255);
  };

  // ───────── the set: a bright classroom by day ─────────
  // Plank floor, a sunny window on the back wall, the chalkboard (a prop, at `board`), a table for things to look at,
  // a picture on the wall, a bookshelf and a round rug where the class sits.
  SETS.classroom = function (THREE, scene) {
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
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: "#8cc8f2" }));
    sky.position.set(wx, wy + wh / 2, -3.4); scene.add(sky);
    // outside: a sun that glows and slowly turns, and clouds that drift by (they wrap around behind the wall)
    const sunV = new Vox();
    for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (x * x + y * y <= 17) sunV.set(x, y, 0, x * x + y * y <= 6 ? "#fff3a8" : "#ffd84a");
    for (const [x, y] of [[0, 6], [0, -6], [6, 0], [-6, 0], [4, 4], [-4, 4], [4, -4], [-4, -4]]) sunV.set(x, y, 0, "#ffd84a");
    const sunM = sunV.mesh(THREE, 0.035, { mat: { emissive: new THREE.Color("#c8a020") }, shadow: false });
    const sunG = new THREE.Group(); sunM.position.set(-0.0175, -0.0175, 0); sunG.add(sunM);
    sunG.position.set(wx + 0.3, wy + wh * 0.78, -3.3); scene.add(sunG);
    const clouds = [[-0.4, 0.95, 5, 0.06], [0.5, 0.55, 4, 0.045], [1.4, 0.8, 6, 0.035]].map(([x0, y, r, speed], i) => {
      const c = new Vox();
      for (let x = -r; x <= r; x++) for (let yy = -2; yy <= 2; yy++) if ((x * x) / (r * r) + (yy * yy) / 4 <= 1 || (Math.abs(x + 1) <= 2 && yy === 3)) c.set(x, yy, 0, "#ffffff");
      const m = c.mesh(THREE, 0.035, { mat: { emissive: new THREE.Color("#c8c8c8") }, shadow: false });
      m.position.set(wx + x0, wy + wh * y, -3.25 + i * 0.01); scene.add(m);
      return { m, x0, speed };
    });
    const drift = (idle) => {
      sunG.rotation.z = idle * 0.15;
      for (const c of clouds) c.m.position.x = wx - 1.6 + (((c.x0 + 1.6 + idle * c.speed) % 3.2) + 3.2) % 3.2;
    };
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
        "board-side": { pos: [-0.85, 0, -1.3], face: -0.4 },
        table: { pos: [1.25, 0.74, -1.75] },
        "table-b": { pos: [0.7, 0.74, -1.75], face: 0.3 },
        "table-front": { pos: [0.95, 0, -0.95], face: Math.PI },
        picture: { pos: [-0.05, 1.75, -2.49] },
        window: { pos: [wx, wy + wh / 2, -2.85] },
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
      parts: {},
      tick(t, idle) { drift(idle); },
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
  PROPS.heart = function (THREE, { glow }) {
    const V = 0.02, group = new THREE.Group(), h = new Vox();
    for (let x = -9; x <= 9; x++) for (let y = -9; y <= 8; y++) {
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
})(typeof window !== "undefined" ? window : globalThis);
