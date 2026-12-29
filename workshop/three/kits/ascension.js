// "What Is the Ascension?" (believe-3d lesson 10, Dec 2026). Loaded after core.js. Places and props only: the people are his.
//   SETS["mount-of-olives"]    the grassy top of the Mount of Olives, old olive trees round it, and Jerusalem with its wall and
//                              Temple across the valley. Marks: jesus (on a low rise), l1…l6, r1…r6 (his friends, in two
//                              groups that leave him in the open), angel-1, angel-2. Shots: wide, bless, up, angels.
//                              Parts: `ascend.rise` (whoever stands at `jesus` goes slowly up: the mark itself rises),
//                              `ascend.cloud` (clouds gather in front of him), `ascend.glory` (light breaks from the cloud).
//   SETS["forty-days"]         the upper room by day with no table, everyone standing round Jesus (places-bible.js; all its marks:
//                              Jesus at `mary`, his friends at s1…s12), seen from a little further back. Shots: wide, group.
//   PROPS["ascension-cloud"]   the bright cloud by itself (the thumbnail). Has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, critters } = root.LessonCore;
  const hash = (x, y, z = 0) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const smooth = (k) => k * k * (3 - 2 * k);

  // a round, heaped cloud: a few balls of blocks, white on top and a little blue or gold below
  const cloudVox = (seed = 0, wide = 13) => {
    const v = new Vox(), balls = [[0, 1, 0, 6], [-wide * 0.45, 0, 1, 4.6], [wide * 0.45, 0, 0, 5], [-wide * 0.2, 3, -1, 4.4], [wide * 0.24, 3.4, 1, 4], [-wide * 0.75, -1, 0, 3], [wide * 0.78, -1, 1, 3.2]];
    balls.forEach(([bx, by, bz, r0], i) => {
      const r = r0 * (0.9 + hash(i, seed) * 0.25);
      for (let x = -7; x <= 7; x++) for (let y = -5; y <= 7; y++) for (let z = -6; z <= 6; z++) {
        if (x * x + y * y * 1.35 + z * z * 1.2 > r * r) continue;
        const Y = Math.round(by + y); if (Y < -3) continue;                                   // flat underneath, as clouds are
        v.set(Math.round(bx + x), Y, Math.round(bz + z), Y < -1 ? "#d4def0" : Y < 1 ? "#e6ecf8" : hash(x, y, z) < 0.12 ? "#fff6e2" : "#ffffff");
      }
    });
    return v;
  };
  const cloudMesh = (THREE, seed, size, wide, glow = "#5a6070") => cloudVox(seed, wide).mesh(THREE, size, { shadow: false, mat: { emissive: new THREE.Color(glow) } });

  // an old olive tree: a thick twisting trunk that parts in three, and loose clumps of gray-green leaves
  const oliveVox = (seed) => {
    const v = new Vox(), BARK = ["#7a705c", "#6a604e", "#857a64"], LEAF = ["#7d8f69", "#6a7a58", "#8c9c76", "#a8b494"], tips = [];
    for (let s = 0; s < 3; s++) {
      const a0 = s * 2.1 + seed; let x = 0, z = 0;
      for (let y = 0; y <= 17; y++) {
        const a = a0 + y * 0.16, r = 1.2 + Math.max(0, y - 7) * 0.62; x = Math.cos(a) * r; z = Math.sin(a) * r;
        const w = y < 3 ? 2 : y < 9 ? 1.5 : 1;
        for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (dx * dx + dz * dz <= w * w) v.set(Math.round(x + dx), y, Math.round(z + dz), BARK[Math.floor(hash(Math.round(x) + dx, y, dz) * 3)]);
      }
      tips.push([x, 19, z], [x * 1.5, 17, z * 1.4], [x * 0.4, 21, z * 0.5]);
    }
    tips.forEach(([cx, cy, cz], i) => {
      const r = 4 + hash(i, seed * 7 | 0) * 1.6;
      for (let x = -6; x <= 6; x++) for (let y = -4; y <= 4; y++) for (let z = -6; z <= 6; z++) {
        const d = (x * x + z * z) / (r * r) + (y * y) / (r * r * 0.42);
        if (d <= 1 && (d < 0.55 || hash(x + i * 5, y, z) > 0.35)) v.set(Math.round(cx + x), Math.round(cy + y), Math.round(cz + z), LEAF[Math.floor(hash(x + i, y * 3, z) * 4)]);
      }
    });
    return v;
  };

  // Jerusalem from across the valley: the wall with its towers, flat roofs stepping up behind it, and the Temple
  const cityVox = () => {
    const v = new Vox(), W = ["#dcc89c", "#d2bc8e", "#e4d2a8"], H = ["#e6d6b2", "#dac8a0", "#efe2c4", "#cfbb90"], DARK = "#6a5a48";
    const block = (x0, x1, y1, z0, z1, pal, k) => { for (let x = x0; x <= x1; x++) for (let y = 0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (y === y1 || z === z1 || x === x0 || x === x1) v.set(x, y, z, pal[Math.floor(hash(x >> 1, y >> 1, z + k) * pal.length)]); };
    for (let i = 0; i < 46; i++) {                                                             // the houses
      const row = i % 3, w = 5 + Math.floor(hash(i, 1) * 5), x = -66 + Math.floor(i / 3) * 9 + row * 3, h = 11 + row * 4 + Math.floor(hash(i, 2) * 5), z = -7 - row * 7;
      if (x > 14 && x < 48 && row > 0) continue;                                               // room for the Temple
      const c = H[i % 4]; block(x, x + w, h, z - 5, z, [c, c, H[(i + 1) % 4]], i);
      for (let k = 1; k < w; k += 3) { v.set(x + k, h - 3, z, DARK); v.set(x + k, h - 4, z, DARK); }
      if (i % 7 === 3) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 0; dy <= 2; dy++) if (dx * dx + dz * dz + dy * dy <= 6) v.set(x + 3 + dx, h + 1 + dy, z - 3 + dz, "#f2e8d0");
    }
    block(-72, 74, 9, -1, 0, W, 90);                                                           // the wall, its teeth, its towers and a gate
    for (let x = -72; x <= 74; x++) if (((x + 72) >> 1) % 2 === 0) { v.set(x, 10, 0, W[1]); v.set(x, 10, -1, W[1]); }
    for (const tx of [-60, -34, -8, 56]) { block(tx, tx + 7, 13, -3, 2, W, 91); for (let x = tx; x <= tx + 7; x += 2) v.set(x, 14, 2, W[2]); v.set(tx + 3, 9, 2, DARK); v.set(tx + 3, 8, 2, DARK); }
    for (let x = 22; x <= 28; x++) for (let y = 0; y <= 6; y++) if (y < 5 || Math.abs(x - 25) < 3) v.set(x, y, 0, DARK);
    block(12, 52, 14, -22, -9, ["#e8dcc0", "#e2d4b4"], 92);                                    // the Temple on its platform: white stone and gold
    block(24, 40, 32, -20, -13, ["#fbf6e8", "#f4ecd8"], 93); block(20, 44, 25, -21, -14, ["#fbf6e8", "#f4ecd8"], 94);
    for (let x = 23; x <= 41; x++) for (let z = -21; z <= -12; z++) v.set(x, 33, z, "#e0b040");
    for (let x = 24; x <= 40; x += 2) v.set(x, 34, -12, "#e8bc50");
    for (const x of [25, 28, 36, 39]) for (let y = 15; y <= 29; y++) v.set(x, y, -12, "#fffaf0");
    for (let x = 30; x <= 34; x++) for (let y = 15; y <= 25; y++) v.set(x, y, -12, x === 30 || x === 34 || y === 25 ? "#e0b040" : "#7a5a30");
    return v;
  };

  SETS["forty-days"] = function (THREE, scene, opts) {
    const base = SETS["upper-room"](THREE, scene, { ...opts, table: false, night: false });
    const marks = { ...base.marks };                                     // two rows a little closer together, so nobody is cut off at the sides
    for (let i = 1; i <= 12; i++) { const m = marks[`s${i}`]; marks[`s${i}`] = { ...m, pos: [m.pos[0] * 0.8, 0, m.pos[2]] }; }
    return { ...base, marks, shots: { ...base.shots, wide: { pos: [0.3, 2.0, 6.6], look: [0, 0.95, -0.9] }, group: { pos: [0.2, 1.55, 4.3], look: [0, 0.8, -0.7] } } };
  };

  SETS["mount-of-olives"] = function (THREE, scene) {
    scene.background = new THREE.Color("#9fd0f2"); scene.fog = new THREE.Fog("#d4e8f4", 16, 52);
    const beasts = critters ? critters(THREE, scene, [{ is: "bird-c", from: [6, 2.6, -6], to: [-6, 3.2, -5], first: 5, every: 21 }]) : () => {};
    // the hilltop: flat where people stand, then rolling down into the valley on the city's side
    const G = 0.25, ground = new Vox(), GR = ["#6f9a4a", "#658f44", "#79a252", "#6c9548"];
    const height = (x, z) => { const back = Math.max(0, -z * G - 4.6), side = Math.max(0, Math.abs(x * G) - 6.2); return Math.min(0, -Math.round((back * back * 0.13 + side * 0.32) / G + (back || side ? Math.sin(x * 0.21) + Math.sin(z * 0.17) : 0))); };
    for (let x = -56; x <= 56; x++) for (let z = -40; z <= 26; z++) { const h = Math.max(-14, height(x, z)); ground.set(x, h, z, hash(x, 1, z) < 0.05 ? "#b8a878" : GR[Math.floor(hash(x, h, z) * 4)]); for (let d = 1; d <= 2; d++) ground.set(x, h - d, z, "#8a7a50"); }
    const gm = ground.mesh(THREE, G, { shadow: false }); gm.position.y = -G; gm.receiveShadow = true; scene.add(gm);
    // the valley between the hill and the city, in soft dusty greens (never a gap of sky under the wall)
    const val = new Vox(), VL = ["#a2b878", "#98ae70", "#aabd84", "#b4b888"];
    for (let x = -60; x <= 60; x++) for (let z = 0; z <= 34; z++) val.set(x, Math.round(z < 14 ? (z - 14) * 0.1 : 0), -z, VL[Math.floor(hash(x >> 1, 5, z >> 1) * 4)]);
    const vm = val.mesh(THREE, 0.6, { shadow: false }); vm.position.set(0, -2.6, -9.5); vm.receiveShadow = false; scene.add(vm);
    // the low rise where Jesus stands
    const RISE = 0.24, mound = new Vox();
    for (let x = -17; x <= 17; x++) for (let z = -11; z <= 11; z++) for (let y = 0; y < 3; y++) if ((x / (17 - y * 2)) ** 2 + (z / (11 - y * 2)) ** 2 <= 1) mound.set(x, y, z, y === 2 ? GR[Math.floor(hash(x, y, z) * 4)] : hash(x, y, z) < 0.3 ? "#a89a78" : "#6e9a42");
    const JX = 0, JZ = -2.3, mm = mound.mesh(THREE, RISE / 3, { shadow: false }); mm.position.set(JX, 0, JZ); mm.receiveShadow = true; scene.add(mm);
    // olive trees, rocks, grass and little flowers
    const trees = [[-5.2, -3.6, 0.085, 1], [5.3, -3.9, 0.092, 2], [-6.4, -0.6, 0.075, 3], [6.5, -0.9, 0.08, 4], [-3.4, -5.6, 0.066, 5], [3.6, -5.9, 0.07, 6]];
    for (const [x, z, s, seed] of trees) { const t = oliveVox(seed).mesh(THREE, s); t.position.set(x, 0, z); t.rotation.y = seed; scene.add(t); }
    const tufts = new Vox();
    for (let i = 0; i < 150; i++) { const x = Math.round((hash(i, 11) - 0.5) * 170), z = Math.round(-55 + hash(i, 12) * 110), r = hash(i, 13); if ((x / 26) ** 2 + ((z + 33) / 18) ** 2 < 1) continue; tufts.set(x, 0, z, "#5a8a40"); if (r > 0.4) tufts.set(x, 1, z, r > 0.72 ? ["#e8574a", "#f6d860", "#ffffff", "#c09ae0"][i % 4] : "#6a9a48"); }
    const tm = tufts.mesh(THREE, 0.07, { shadow: false }); scene.add(tm);
    const rock = new Vox(); for (let x = -5; x <= 5; x++) for (let y = 0; y <= 4; y++) for (let z = -4; z <= 4; z++) if (x * x / 26 + y * y / 17 + z * z / 15 + hash(x, y, z) * 0.18 <= 1) rock.set(x, y, z, ["#a8a08e", "#989080", "#b4ac9a"][Math.floor(hash(z, x, y) * 3)]);
    for (const [x, z, s, r] of [[-4.6, 1.3, 0.07, 0.4], [4.9, 1.0, 0.06, 1.7], [2.2, -4.6, 0.05, 2.6]]) { const k = rock.mesh(THREE, s); k.position.set(x, 0, z); k.rotation.y = r; scene.add(k); }
    // the city, pale with distance, and far hills
    const city = cityVox().mesh(THREE, 0.13, { shadow: false }); city.position.set(-1.0, -2.0, -20); scene.add(city);
    // Judean hills with real depth (his note, Dec 27: "mountains look 2d"; it was one flat wall): two ranges, one behind the other, with
    // folds, stone terraces and small olive trees on their slopes
    const hills = (z0, cell, deep, tall, seed, GRN, WALL, trees) => {
      const v = new Vox(), n = Math.round(44 / cell), H = (i, j) => {
        const x = i * cell, u = j / deep, ridge = 0.6 + 0.24 * Math.sin(x * 0.17 + seed) + 0.13 * Math.sin(x * 0.39 + seed * 2.3), fold = 1 - 0.3 * Math.abs(Math.sin(x * 0.24 + seed + u * 1.3)) * (1 - u);
        return Math.max(1, Math.round((tall * ridge * fold * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI / 2)) / cell));
      };
      for (let i = -n; i <= n; i++) for (let j = 0; j <= deep; j++) {
        const h = H(i, j), low = Math.min(j ? H(i, j - 1) : 0, H(i - 1, j), H(i + 1, j), h - 1);
        for (let y = Math.max(0, low); y < h; y++) v.set(i, y, -j, y < h - 1 && y % 4 === 2 ? WALL : GRN[Math.floor(hash(i >> 2, y >> 1, j >> 1) * GRN.length)]);
        if (trees && j > 1 && hash(i, 61, j) < 0.035) for (const [a, b, c] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1]]) v.set(i + a, h + b, -j + c, b ? "#6f8a58" : "#5f7a4c");
      }
      const m = v.mesh(THREE, cell, { shadow: false }); m.position.set(0, -2.6, z0); m.receiveShadow = false; scene.add(m);
    };
    hills(-25.5, 0.3, 24, 7.6, 2.1, ["#8fb06e", "#86a766", "#98b878"], "#c2b48c", true);
    hills(-33.5, 0.45, 18, 12.6, 5.2, ["#83a07c", "#7a9874", "#8ca886"], "#a8a68c", false);

    // small clouds that drift, and the bright ones that gather and hide him
    const drift = Array.from({ length: 7 }, (_, i) => { const m = cloudMesh(THREE, i, 0.1 + hash(i, 41) * 0.06, 14 + (i % 3) * 3); const home = [-15 + i * 5 + hash(i, 42) * 2, 6.2 + hash(i, 43) * 3.4, -17 - hash(i, 44) * 6]; m.position.set(...home); scene.add(m); return [m, home]; });
    const TOP = 2.75;                                                                          // how far up he goes
    const CY = RISE + TOP + 0.72;                                                              // the middle of him, up there
    const gather = [[-0.75, -0.35, 0.95, -4.6], [0.8, -0.3, 0.9, 4.8], [0, 0.0, 1.2, 3.4], [0, 0.5, 1.0, -4.4], [-0.35, 0.95, 0.8, -3.6], [0.55, 0.9, 0.75, 4.2], [-1.35, 0.25, -0.5, -5.2], [1.4, 0.3, -0.55, 5.4], [0, 1.2, -0.7, -4.0], [0, -0.62, 1.0, 4.4]]
      .map(([x, y, z, from], i) => { const m = cloudMesh(THREE, 20 + i, 0.075, 13); m.position.set(from, CY + y, JZ + z); scene.add(m); return [m, x, y, z, from]; });
    const rayMat = new THREE.ShaderMaterial({ uniforms: { amt: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform float amt; varying vec2 vUv; void main(){ float e = smoothstep(0.0, 0.5, 0.5 - abs(vUv.x - 0.5)); gl_FragColor = vec4(1.0, 0.95, 0.78, amt * e * pow(1.0 - vUv.y, 1.3)); }" });
    const rays = new THREE.Group(); rays.position.set(JX, CY + 0.2, JZ - 1.6); scene.add(rays);
    for (let i = 0; i < 14; i++) { const g = new THREE.PlaneGeometry(0.62, 4.6); g.translate(0, 2.3, 0); const r = new THREE.Mesh(g, rayMat); r.rotation.z = (i / 14) * Math.PI * 2; rays.add(r); }
    const glow = new THREE.PointLight("#fff0c0", 0, 9, 1.2); glow.position.set(JX, CY - 0.6, JZ + 1.6); scene.add(glow);

    scene.add(new THREE.HemisphereLight("#eef4ff", "#7a8a58", 0.7));
    const key = new THREE.DirectionalLight("#fff0d0", 0.56); key.position.set(2.4, 11, 4.4); key.target.position.set(0, 0, -1.4); scene.add(key.target);
    key.castShadow = true; Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 24 }); scene.add(key);

    // everyone is turned to him, but enough toward us that we see their faces
    const face = (x, z) => Math.atan2(JX - x, 0.1 - z);
    const spots = [[1.85, -2.75], [2.85, -2.45], [2.1, -1.15], [3.75, -2.95], [3.25, -1.0], [2.6, -3.8]];
    const jesus = [JX, RISE, JZ];
    let rise = 0, cloud = 0, glory = 0;
    return {
      marks: {
        jesus: { pos: jesus, face: 0 },
        ...Object.fromEntries(spots.flatMap(([x, z], i) => [[`l${i + 1}`, { pos: [-x, 0, z], face: face(-x, z) }], [`r${i + 1}`, { pos: [x + 0.08, 0, z - 0.12], face: face(x, z) }]])),
        "angel-1": { pos: [-0.62, RISE, JZ + 0.3], face: 0.2 }, "angel-2": { pos: [0.62, RISE, JZ + 0.3], face: -0.2 },
      },
      solids: trees.slice(0, 4).map(([x, z]) => [x, z, 0.6, 0.6, 2]), solidNames: ["an olive tree", "an olive tree", "an olive tree", "an olive tree"],
      shots: {
        wide: { pos: [0.3, 2.0, 6.0], look: [0, 1.5, -2.4] },
        bless: { pos: [0.4, 1.5, 2.6], look: [0, 0.98, -2.3] },
        up: { pos: [0.5, 1.2, 6.2], look: [0, 2.6, -2.3] },
        angels: { pos: [0.2, 1.55, 3.4], look: [0, 0.95, -2.1] },
      },
      parts: {
        "ascend.rise": { fade: 6, set(k) { rise = k; jesus[1] = RISE + smooth(k) * TOP; } },   // the engine reads the mark every frame, so he goes up with it
        "ascend.cloud": { fade: 2.4, set(k) { cloud = k; } },
        "ascend.glory": { fade: 2.5, set(k) { glory = k; } },
      },
      tick(t, idle) {
        beasts(idle);
        drift.forEach(([m, h], i) => { m.position.x = h[0] + Math.sin(idle * 0.04 + i) * 1.2; });
        gather.forEach(([m, x, y, z, from], i) => {
          const k = smooth(Math.min(1, Math.max(0, cloud * 1.25 - (i % 3) * 0.1)));
          m.visible = k > 0.002; m.scale.setScalar(0.25 + 0.75 * k);
          m.position.set(JX + from + (x - from) * k, CY - 0.3 + y + (1 - k) * 1.2 + Math.sin(idle * 0.7 + i) * 0.03, JZ + z);
        });
        rayMat.uniforms.amt.value = glory * (0.62 + Math.sin(idle * 0.8) * 0.06); rays.rotation.z = idle * 0.03; rays.visible = glory > 0.01; glow.intensity = glory * 0.22;
      },
    };
  };

  PROPS["ascension-cloud"] = function (THREE, { spec } = {}) {
    const group = new THREE.Group(), own = spec?.cells; let m;
    if (own?.length) { const v = new Vox(); own.forEach(([x, y, z, c]) => v.set(x, y, z, c)); m = v.mesh(THREE, 0.06, { shadow: false }); } else m = cloudMesh(THREE, 3, 0.06, 13, "#1c2230");
    group.add(m); return { group };
  };
  PROPS["ascension-cloud"].vox = () => cloudVox(3, 13);
})(typeof window !== "undefined" ? window : globalThis);
