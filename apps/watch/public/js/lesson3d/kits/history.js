// The Church Through the Ages course (history-3d, Dec 2026). Loaded after how-we-live (its fine-block tools), mary (the icon) and
// the-rosary (the crucifix). Places and props only: the people are his.
//   SETS["grandpas-study"]  home base: Grandpa's study under a wooden roof. A round window looks out on a hill town with two churches, an
//                           Eastern one with a dome and a Roman one with a bell tower. Bookshelves full of books and scrolls, a big old map of
//                           the Mediterranean, a globe on a stand, a model ship, a tall clock that swings, a fireplace, his armchair with the
//                           cat asleep in it, a lamp, a rug, and the icon of the Theotokos and a crucifix side by side.
//                           Marks, the same as in `sisters-garden`: host, host-aside, board, board-side, kid, class-a, class-b;
//                           end-host for Grandpa, end-a and end-b for the class on the `end` shot (its card covers the middle: two on each side).
//                           Shots, the same: wide, host, class, board, end, title (the whole room), talk (room for a quote card), answers (room for
//                           the answers of a question). One more: map (close to the map).
//                           Part map.lights: golden lights go on over the map, one after another, from Jerusalem out to the other cities.
//   PROPS["study-globe"], ["old-sea-map"], ["study-armchair"], ["tall-clock"], ["old-ship"], ["old-book-stand"]: each has a .vox.
//
// Grandpa, the host (his picks: the wise grandfather's voice qwen:history; an Eastern Catholic layman, brown skin, gray hair). Copy these
// lines word for word into every lesson of the course, so he is always the same person:
//   kits: [believe, places-bible, places-world, how-we-live, mary, the-rosary, history]        (add others before `history`, your own last)
//   stage:
//     set: grandpas-study
//     cast:
//       grandpa: { body: old-man, figure: old-man-idle, mark: host, hidden: true, poses: { sheet: old-man-poses }, look: { hair: "#b4b4b4", eyes: "#2a1a10", skin: "#8a5638", shirt: "#8c3b46", belt: "#3a2820", shoes: "#3a2a20" } }
// He makes the Sign of the Cross the Eastern way: `grandpa: cross-east`. He calls the children "dear friends". He is not a priest.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, animal } = root.LessonCore;
  const { fineLayer, aside, mix, pick, sun, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const GOLD = ["#d8a840", "#cc9a34", "#e4b850"], WALNUT = ["#7a4c2a", "#714525", "#83532f", "#6b4122"], DARK = "#4e2e18", OAK = ["#b98452", "#b07b49", "#c18d5b", "#a8733f"];
  const own = (vox, spec) => { if (!spec?.cells?.length) return vox(); const v = new Vox(); spec.cells.forEach(([x, y, z, c]) => v.set(x, y, z, c)); return v; };
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(own(vox, spec).mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  /** A soft light, always turned to us. */
  const glowAt = (THREE, into, x, y, z, size, amt, color, fwd = 0.1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) }, amt: { value: amt } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xyz += normalize(-mv.xyz) * ${fwd.toFixed(2)}; mv.xy += position.xy; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*amt; gl_FragColor = vec4(color*a, a); }",
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set(x, y, z); m.userData.ignoreBounds = true; into.add(m); return m;
  };

  // ───────── the old map of the Mediterranean: Jerusalem, Rome and the cities between, on yellowed paper in a carved frame ─────────
  const MW = 58, MH = 32, LON0 = -5.5, LAT0 = 29.4, DLON = 0.757, DLAT = 0.555;       // paper in blocks, and the degrees of one block
  const LANDS = [
    [[-2, 50], [-1.2, 46], [-1.5, 43.5], [-8.5, 43.6], [-9, 42], [-8.8, 39], [-9, 37], [-6.3, 36.8], [-5.5, 36], [-4.5, 36.7], [-2.2, 36.8], [-0.7, 37.6], [0.1, 38.8], [-0.3, 39.5], [0.8, 40.8], [3.2, 41.9], [3.1, 43.1], [4.8, 43.4], [6.5, 43.1], [7.5, 43.8], [8.8, 44.4], [9.8, 44.1], [10.3, 43.4], [10.6, 42.6], [12.2, 41.7], [13.6, 41.2], [14.3, 40.7], [15.7, 40], [16.1, 38.8], [15.7, 37.9], [16.6, 38.4], [17.1, 39], [16.6, 39.7], [17, 40.5], [18.4, 39.8], [18.5, 40.3], [17, 41.1], [16, 41.5], [16.1, 41.9], [15.2, 41.9], [14.2, 42.4], [13.6, 43.5], [12.4, 44.2], [12.4, 45.3], [13.7, 45.7], [13.6, 45], [14.5, 45.2], [15.2, 44.2], [16.5, 43.4], [18.5, 42.4], [19.5, 41.6], [19.4, 40.4], [20.3, 39.3], [21.1, 38.3], [21.4, 37.6], [21.7, 36.8], [22.5, 36.5], [23.1, 36.5], [23, 37.4], [24, 37.7], [23.9, 38.3], [22.9, 39.2], [22.7, 40.4], [23.8, 40.1], [24.3, 40.2], [23.8, 40.7], [26, 40.8], [26.7, 40.4], [27.5, 40.95], [29, 41.2], [28.1, 41.7], [27.9, 43], [28.7, 44.2], [29.7, 45.2], [31, 46.6], [33.5, 46.1], [33, 45.3], [33.9, 44.4], [35.5, 45.1], [35, 46.2], [37.5, 47], [39, 47.2], [38, 46], [37.5, 45.2], [38.5, 44.3], [40, 43.5], [43, 50]],
    [[43, 41.3], [38, 41], [36, 41.6], [33.3, 42], [31.3, 41.2], [29.2, 41.15], [29, 40.5], [27.3, 40.4], [26.2, 40], [26.8, 39.2], [26.4, 38.5], [27.2, 37.6], [27.5, 36.8], [28.3, 36.8], [29.3, 36.2], [30.6, 36.9], [32.2, 36.1], [34, 36.3], [35.5, 36.7], [36.1, 36], [35.8, 35], [35.9, 34.5], [35.2, 33.2], [34.8, 32.2], [34.2, 31.3], [32.3, 31.2], [31, 31.5], [29.5, 30.9], [27, 31.2], [25, 31.6], [23, 32.2], [23, 32.7], [21.5, 32.9], [20, 32], [19.5, 30.5], [18.5, 30.4], [15.5, 31.5], [15.3, 32.3], [13, 32.9], [11, 33.2], [10.2, 34.2], [11, 35.3], [10.5, 36.3], [11, 37], [9.8, 37.3], [7.5, 36.9], [5, 36.8], [3, 36.8], [0, 35.9], [-2, 35.1], [-4.5, 35.2], [-5.6, 35.9], [-6.3, 34.5], [-9, 28], [43, 28]],
    [[12.3, 38.1], [15.6, 38.3], [15.1, 36.6], [12.3, 37.5]], [[8.1, 41], [9.7, 41.2], [9.7, 39.1], [8.4, 38.9]], [[8.5, 42.7], [9.6, 43], [9.6, 41.4], [8.7, 41.4]], [[23.4, 35.7], [26.4, 35.4], [26.3, 34.9], [23.5, 35]], [[32.2, 35.2], [34.6, 35.7], [33.9, 34.8], [32.4, 34.6]], [[2.3, 39.8], [3.5, 40], [3.2, 39.2]], [[27.7, 36.5], [28.4, 36.5], [28.1, 35.9]],
  ];
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
  const land = (() => { const s = new Set(); for (let u = 0; u < MW; u++) for (let v = 0; v < MH; v++) { const lon = LON0 + (u + 0.5) * DLON, lat = LAT0 + (v + 0.5) * DLAT; if (LANDS.some((P) => inside(P, lon, lat))) s.add(u * 100 + v); } return s; })();
  const onMap = (lon, lat) => [Math.floor((lon - LON0) / DLON), Math.floor((lat - LAT0) / DLAT)];
  // the cities of the first Christians, in the order the lights go on
  const CITIES = [["Jerusalem", 35.4, 31.8], ["Antioch", 36.4, 36.3], ["Alexandria", 30.0, 30.9], ["Ephesus", 27.6, 38.0], ["Corinth", 22.4, 37.9], ["Thessalonica", 22.9, 41.0], ["Rome", 12.7, 42.0], ["Constantinople", 28.7, 41.4], ["Carthage", 10.0, 36.4], ["Lyons", 4.8, 45.7]].map(([n, lon, lat]) => [n, ...onMap(lon, lat)]);
  const mapVox = () => {
    const v = new Vox(), PAPER = ["#ecd9a8", "#e8d3a0", "#f0deb0", "#e4cd98"], SEA = ["#7fb4c0", "#78adba", "#88bcc7"], at = (u, w) => land.has(u * 100 + w);
    for (let u = -3; u < MW + 3; u++) for (let w = -3; w < MH + 3; w++) {
      const out = Math.max(-u, u - MW + 1, -w, w - MH + 1);
      if (out > 0) { for (let z = -1; z <= (out === 2 ? 2 : 1); z++) v.set(u - 29, w, z, out === 1 ? GOLD[(u + w) & 1] : out === 2 ? pick(WALNUT, u >> 2, w >> 2) : DARK); continue; }
      const L = at(u, w), coast = !L && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(u + a, w + b));
      v.set(u - 29, w, -1, "#c8b27c"); v.set(u - 29, w, 0, L ? pick(PAPER, u >> 1, w >> 1) : coast ? "#4a8494" : pick(SEA, u >> 2, w));
    }
    // hills and rivers with a pen, a little ship, a compass rose, the cities in red
    for (const [lon, lat, n] of [[7.5, 46, 6], [11.5, 46.4, 5], [0.2, 42.7, 4], [22.5, 43, 4], [34.5, 37.5, 5], [1.5, 34.9, 5]]) for (let i = 0; i < n; i++) { const [a, b] = onMap(lon + i * 1.5, lat + (i % 2) * 0.5); if (at(a, b)) v.set(a - 29, b, 0, "#a8855a"); if (at(a + 1, b - 1)) v.set(a - 28, b - 1, 0, "#c0a070"); }
    for (const [lon, lat] of [[31.2, 30.2], [31.2, 29.6], [20, 45.2], [22, 44.6], [24, 44], [26, 44.1], [35.7, 32.4]]) { const [a, b] = onMap(lon, lat); if (at(a, b)) v.set(a - 29, b, 0, "#6aa49c"); }
    { const [a, b] = onMap(18.6, 34.4); for (let i = -2; i <= 2; i++) v.set(a + i - 29, b - 1, 0, "#7a4c2a"); v.set(a - 29, b, 0, "#7a4c2a"); for (const [i, j] of [[-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2], [1, 2]]) v.set(a + i - 29, b + j, 0, i === 0 ? "#c8433a" : "#fbf3df"); }
    { const a = 5, b = 25; for (let i = -3; i <= 3; i++) { v.set(a + i - 29, b, 0, Math.abs(i) > 1 ? "#a8323a" : "#d8a840"); v.set(a - 29, b + i, 0, Math.abs(i) > 1 ? "#a8323a" : "#d8a840"); } for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) v.set(a + i - 29, b + j, 0, "#d8a840"); }
    for (const [, a, b] of CITIES) v.set(a - 29, b, 1, "#b8302e");
    return v;
  };
  PROPS["old-sea-map"] = asProp(mapVox, 0.0315);

  // ───────── the globe: old blue seas and golden lands, tilted in a brass ring on a turned wooden stand ─────────
  const GLOBE = ["........................", ".....##...#####.....##..", "#..#######.##..#########", ".########.##.###########", "..#####...###.#########.", "...####...#.##.######...", "....##....#####..###.#..", ".....#....######.#.#....", "......###..#####..##.#..", "......####...###....###.", ".......###...##.#....##.", ".......##....##.....###.", ".......#..........#....#", "........................", "..####..######.#######..", "########################"];
  const globeVox = () => {
    const v = new Vox(), R = 11, CY = 30, ax = 0.4;
    for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) { const d = Math.hypot(x, y, z); if (d > R + 0.2 || d < R - 1.6) continue; const X = x * Math.cos(ax) + y * Math.sin(ax), Y = -x * Math.sin(ax) + y * Math.cos(ax), row = Math.max(0, Math.min(15, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, Y / d))) / Math.PI) * 16))), col = mod(Math.floor((Math.atan2(X, z) / 6.2832 + 0.56) * 24), 24);
      v.set(x, CY + y, z, GLOBE[row][col] === "#" ? pick(["#e0b65e", "#d8ac52", "#e8c270", "#c99a48"], x >> 1, y >> 1, z >> 1) : pick(["#3f7f96", "#39768d", "#46889e"], x >> 1, y >> 1, z >> 1)); }
    for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.2832, r = R + 1.8; v.set(Math.round(Math.cos(a) * r), CY + Math.round(Math.sin(a) * r), 0, GOLD[i % 3]); v.set(Math.round(Math.cos(a) * r), CY, Math.round(Math.sin(a) * r), pick(WALNUT, i >> 2, 1)); v.set(Math.round(Math.cos(a) * (r + 1)), CY, Math.round(Math.sin(a) * (r + 1)), pick(WALNUT, i >> 2, 2)); v.set(Math.round(Math.cos(a) * (r + 1)), CY - 1, Math.round(Math.sin(a) * (r + 1)), DARK); }
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { for (let y = 0; y < CY; y++) { const w = y < 2 || (y > 9 && y < 12) || y > 26 ? 1 : 0, c = 9; for (let i = 0; i <= w; i++) for (let k = 0; k <= w; k++) v.set(a * (c + i), y, b * (c + k), y === 0 ? GOLD[1] : pick(WALNUT, a, y >> 2, b)); } for (let i = 0; i < 9; i++) { v.set(a * i, 8, b * i, WALNUT[1]); v.set(a * i, 7, b * i, WALNUT[3]); } }
    v.box(-2, 6, -2, 2, 9, 2, WALNUT[0]); v.box(-1, 10, -1, 1, 17, 1, GOLD[1]); return v;
  };
  PROPS["study-globe"] = asProp(globeVox, 0.026);

  // ───────── his armchair: green velvet with buttons, wings, turned feet, a knitted blanket over one arm ─────────
  const chairVox = () => {
    const v = new Vox(), G = ["#4f7a5c", "#4a7356", "#558263"], c = (x, y, z) => pick(G, x >> 1, y >> 1, z >> 1), P = "#6a9874";
    for (const x of [-15, 13]) for (const z of [-11, 11]) { v.box(x, 0, z, x + 2, 4, z + 2, WALNUT[1]); v.box(x, 0, z, x + 2, 0, z + 2, GOLD[1]); }
    v.box(-16, 5, -12, 16, 11, 14, c); v.box(-16, 5, 14, 16, 5, 14, P);
    for (let x = -10; x <= 10; x++) for (let z = -7; z <= 15; z++) for (let y = 12; y <= 15; y++) if (!((Math.abs(x) === 10 || z === 15) && (y === 15 || y === 12))) v.set(x, y, z, y === 15 && (Math.abs(x) === 9 || z === 14) ? P : c(x, y, z));    // the seat cushion
    for (const s of [-1, 1]) { for (let x = 11; x <= 16; x++) for (let y = 12; y <= 22; y++) for (let z = -11; z <= 14; z++) if (Math.hypot(x - 13.5, Math.max(0, y - 19.5)) <= 3.4) v.set(s * x, y, z, z === 14 && (Math.hypot(x - 13.5, y - 19.5) < 1.4) ? P : c(x * s, y, z)); }
    for (let x = -15; x <= 15; x++) for (let y = 12; y <= 45; y++) { const top = 45 - Math.round((Math.abs(x) / 15) ** 3 * 5); if (y > top) continue; for (let z = -12; z <= -8; z++) v.set(x, y, z, y >= top - 1 ? P : z === -8 && mod(x + (Math.floor(y / 5) % 2) * 3, 6) === 0 && y % 5 === 0 && Math.abs(x) < 12 ? "#355740" : c(x, y, z)); if (Math.abs(x) >= 13 && y > 20) for (let z = -7; z <= -2 - Math.abs(y - 32) / 5; z++) v.set(x, y, z, c(x, y, z)); }
    const K = ["#e8a03a", "#f4ead2", "#c8483e", "#f4ead2", "#3f86a8", "#f4ead2"];                          // the blanket
    for (let z = -4; z <= 9; z++) { const q = K[mod(z, 12) >> 1]; for (let y = 9; y <= 21; y++) if (y > 9 || z % 2) v.set(17, y, z, y & 1 ? q : mix(q, 0.05)(z, y, 1)); for (let x = 10; x <= 17; x++) v.set(x, 23, z, x & 1 ? q : mix(q, 0.05)(z, x, 2)); v.set(17, 22, z, q); }
    return v;
  };
  PROPS["study-armchair"] = asProp(chairVox, 0.027);

  // ───────── the tall clock: a carved case, a painted face, a glass door behind which the pendulum swings (`parts: true` leaves the pendulum out) ─────────
  const clockVox = (noPendulum) => {
    const v = new Vox(), W = (x, y, z) => pick(WALNUT, x >> 1, y >> 3, z >> 1), hw = (y) => (y < 14 ? 9 : y < 42 ? 6 : 9);
    for (let y = 0; y < 60; y++) { const w = hw(y); for (let x = -w; x <= w; x++) for (let z = -5; z <= 4; z++) { const edge = [0, 1, 13, 14, 41, 42, 57, 58].includes(y); if (y > 16 && y < 39 && Math.abs(x) < 4 && z > -4) continue; v.set(x, y, z, edge ? DARK : y > 16 && y < 39 && Math.abs(x) < 4 ? "#3a2212" : W(x, y, z)); } if ([0, 1, 13, 14, 41, 42, 57, 58, 59].includes(y)) for (let x = -w - 1; x <= w + 1; x++) for (let z = -5; z <= 5; z++) v.set(x, y, z, y === 1 || y === 59 ? WALNUT[2] : DARK); }
    for (let x = -10; x <= 10; x++) { const h = Math.round(3 * Math.cos((x / 10) * 1.5)); for (let y = 60; y < 60 + h; y++) for (let z = 1; z <= 4; z++) v.set(x, y, z, y === 59 + h ? GOLD[1] : W(x, y, z)); }
    for (let y = 16; y <= 39; y++) for (let x = -4; x <= 4; x++) if (Math.abs(x) === 4 || y === 16 || y === 39) v.set(x, y, 5, GOLD[(x + y) & 1]);
    for (let x = -5; x <= 5; x++) for (let z = 5; z <= 5; z++) for (let y = 4; y <= 11; y++) if (Math.abs(x) === 5 || y === 4 || y === 11) v.set(x, y, z, WALNUT[2]);
    for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) { const d = Math.hypot(x, y); if (d > 7.3) continue; const h = Math.round(((Math.atan2(y, x) + 6.2832) / 6.2832) * 12), a = (h / 12) * 6.2832, mark = Math.hypot(x - Math.cos(a) * 5.4, y - Math.sin(a) * 5.4) < 0.6; v.set(x, 50 + y, 5, d > 6.3 ? GOLD[(x + y) & 1 ? 0 : 2] : mark ? "#3a2a22" : "#f8f0da"); }
    for (const [x, y] of [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 1], [2, 1], [3, 0]]) v.set(x, 50 + y, 6, "#3a2a22");
    if (!noPendulum) { v.box(0, 22, 1, 0, 38, 1, GOLD[0]); for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (Math.hypot(x, y) < 2.5) v.set(x, 21 + y, 1, GOLD[2]); }
    return v;
  };
  PROPS["tall-clock"] = asProp(() => clockVox(false), 0.036);

  // ───────── a model of an old sailing ship, the kind the apostles sailed on: a curved hull, a swan's neck at the stern, one square sail ─────────
  const shipVox = () => {
    const v = new Vox();
    for (let x = -20; x <= 20; x++) { const up = Math.round((Math.abs(x) / 20) ** 2.6 * 8), w = Math.max(0, 5.4 * Math.sqrt(Math.max(0, 1 - (x / 21) ** 2))); for (let y = 4 + up; y <= 11 + up; y++) { const q = Math.round(w * Math.min(1, 0.45 + (y - 4 - up) * 0.11)); for (let z = -q; z <= q; z++) { if (y > 9 + up && Math.abs(z) < q) continue; v.set(x, y, z, y === 11 + up ? "#d8a860" : y === 8 + up ? "#c8483e" : y === 9 + up ? "#f0e2c0" : pick(["#8a5a32", "#80522c", "#94623a"], x >> 2, y)); } } }
    for (let i = 0; i < 9; i++) v.box(-21 + (i > 5 ? i - 5 : 0), 17 + i, 0, -20 + (i > 5 ? i - 5 : 0), 17 + i, 0, GOLD[1]); v.box(-18, 25, 0, -15, 26, 0, GOLD[2]);          // the swan's neck
    v.box(20, 17, 0, 21, 21, 0, GOLD[1]); for (let y = 10; y <= 44; y++) v.box(0, y, 0, y < 20 ? 1 : 0, y, 0, "#6b4122"); v.box(-13, 40, 1, 13, 40, 1, "#6b4122");
    for (let x = -12; x <= 12; x++) for (let y = 17; y <= 39; y++) { const b = 1 + Math.round(2.6 * Math.sin(((y - 17) / 22) * Math.PI) * Math.cos((x / 13) * 1.4)); const cr = (Math.abs(x) < 2 && y > 21 && y < 35) || (Math.abs(x) < 6 && Math.abs(y - 29) < 2); v.set(x, y, 1 + b, cr ? "#b8302e" : (x + 12) % 6 === 0 ? "#e4d6b4" : "#f8efd8"); }
    for (let k = 0; k < 16; k++) { v.set(k, 44 - k * 1.7 | 0, 0, "#c8b080"); v.set(-k, 44 - k * 1.7 | 0, 0, "#c8b080"); }
    for (const x of [-9, 9]) { v.box(x - 1, 0, -4, x + 1, 3, 4, WALNUT[1]); } v.box(-13, 0, -1, 13, 1, 1, WALNUT[0]); return v;
  };
  PROPS["old-ship"] = asProp(shipVox, 0.0165);

  // ───────── a big old book, open on a slanted stand: two columns of writing, a red and gold first letter, a ribbon ─────────
  const bookVox = () => {
    const v = new Vox(); for (let k = 0; k < 20; k++) { const y = 3 + Math.round(k * 0.7), z = 9 - k; for (let x = -17; x <= 17; x++) { v.set(x, y, z, pick(WALNUT, x >> 2, k)); v.set(x, y - 1, z, DARK); if (k < 2) v.set(x, y + 1, z, GOLD[x & 1]); const X = Math.abs(x); if (k > 1 && X < 16) { v.set(x, y + 1, z, "#7a2430"); if (k < 19 && X < 15) { const col = X > 1 && X < 14, text = col && X !== 8 && k > 3 && k < 17 && k % 2 === 0 && hash(x, k) > 0.22, first = x > -14 && x < -9 && k > 12 && k < 17, gold = (X === 1 || X === 14) && k > 2 && k < 18; v.set(x, y + 2, z, X < 1 ? "#cdbb92" : first ? ((x + k) & 1 ? "#c0283a" : "#e4b850") : gold ? "#d8b060" : text ? "#5a4434" : pick(["#f8eed4", "#f2e6c8"], x >> 1, k)); if (X > 1 && X < 12) v.set(x, y + 3, z, first && X > 9 ? ((x + k) & 1 ? "#c0283a" : "#e4b850") : text ? "#5a4434" : "#fbf3de"); } } } }
    v.box(-13, 0, -9, -11, 12, -7, WALNUT[1]); v.box(11, 0, -9, 13, 12, -7, WALNUT[1]); v.box(-14, 0, -9, 14, 1, 9, WALNUT[0]); for (let k = 0; k < 8; k++) v.set(1, 5 - Math.min(k, 4), 10 + (k < 3 ? 0 : 0), "#c0283a"); return v;
  };
  PROPS["old-book-stand"] = asProp(bookVox, 0.0155);

  // ───────── the study ─────────
  const X = 4.7, Z = -1.9, H = 3.0, WX = 0.95, WY = 2.5, WR = 0.74, roofAt = (x) => H + (X - Math.abs(x)) * 0.4;
  const BOOKS = ["#8a2f33", "#2f4f7a", "#3f6b4a", "#b8863a", "#6a3f6e", "#c8b48a", "#7a4a2a", "#a8503a", "#2f6f74", "#d8c8a0", "#4a3a5e", "#94683a"];
  /** A bookcase of small blocks (2.5 cm). put(u, y, d, color): u along the wall, d out from it. What fills a bay: books, scrolls, or a thing or two. */
  function bookcase(put, w, h, seed, { rows = 6, bays = 2, depth = 13, scrolls = [], open = [] } = {}) {
    const wood = (u, y, d) => pick(WALNUT, u >> 1, y >> 4, d >> 2), foot = 5, bw = (w - 3) / bays, rh = (h - foot - 4) / rows;
    const post = (u) => { for (let i = 0; i < 3; i++) if (u + i === 0 || u + i === 1 || u + i === 2) return true; for (let b = 1; b <= bays; b++) { const p = Math.round(b * bw); if (u >= p && u < p + 3) return true; } return u < 3; };
    for (let u = 0; u < w; u++) for (let y = 0; y < h; y++) {
      const shelf = y >= foot && Math.round((y - foot) % rh) < 2 && y < h - 2, P = post(u), top = y >= h - 4;
      if (P || shelf || y < foot || top) for (let d = 0; d < depth + (top || y < foot ? 1 : 0); d++) put(u, y, d, y < foot - 1 || y === h - 3 ? DARK : P && d === depth - 1 && u % 3 === 1 ? "#5a341a" : wood(u, y, d));
      else put(u, y, 0, "#4a2c18");
    }
    for (let u = -1; u <= w; u++) for (let d = 0; d < depth + 2; d++) { put(u, h, d, WALNUT[2]); if (d === depth + 1 && mod(u, 4) < 2) put(u, h - 1, d, WALNUT[0]); }
    for (let r = 0; r < rows; r++) for (let b = 0; b < bays; b++) {
      const y0 = foot + Math.round(r * rh) + 2, room = Math.floor(rh) - 3, u0 = Math.round(b * bw) + 3, u1 = Math.round((b + 1) * bw), key = r * 10 + b;
      if (scrolls.includes(key)) {                                                       // scrolls in a pile, their round ends toward us
        for (let row = 0; row * 4 + 3 < room + 1; row++) for (let u = u0 + 2 + (row % 2) * 2; u + 2 < u1; u += 5) { const c = pick(["#ecdcb0", "#e4d0a0", "#f2e6c4"], u, row, seed), L = depth - 3 - Math.floor(hash(u, row, seed) * 3); for (let a = -2; a <= 2; a++) for (let e = -2; e <= 2; e++) if (Math.hypot(a, e) < 2.3) for (let d = Math.max(1, L - 4); d <= L; d++) put(u + a, y0 + 2 + row * 4 + e, d, d === L && Math.hypot(a, e) < 0.8 ? "#8a5a32" : d === L && Math.hypot(a, e) > 1.6 ? "#c8ac74" : c); }
        continue;
      }
      let u = u0 + (hash(r, b, seed) > 0.5 ? 0 : 1); const end = open.includes(key) ? u0 + Math.round((u1 - u0) * 0.52) : u1;
      while (u < end - 2) {
        const i = u * 7 + r * 131 + b * 17 + seed, t = 2 + Math.floor(hash(i, 1) * 3.4), tall = Math.max(6, room - Math.floor(hash(i, 2) * 5) - 1), c = pick(BOOKS, i, 3), L = depth - 2 - Math.floor(hash(i, 4) * 3);
        if (u + t > end) break;
        if (hash(i, 5) > 0.93 && u + 9 < end) { for (let k = 0; k < 4; k++) { const q = pick(BOOKS, i, k), l = 9 - (k % 2); for (let a = 0; a < l; a++) for (let e = 0; e < 2; e++) for (let d = L - 5; d <= L; d++) put(u + a, y0 + k * 2 + e, d, d === L && a > 0 && a < l - 1 && e === 0 ? "#efe4c8" : q); } u += 10; continue; }   // a few lying down
        const band = Math.floor(tall * 0.7), dark = mix(c, 0.14);
        for (let a = 0; a < t; a++) for (let y = 0; y < tall; y++) for (let d = Math.max(1, L - 5); d <= L; d++) put(u + a, y0 + y, d, y === tall - 1 && d < L && a > 0 && a < t - 1 ? "#efe4c8" : d === L && (y === band || y === band - 3 || y === 2) ? (hash(i, 6) > 0.35 ? "#dcb458" : "#efe4c8") : d === L && y < band && y > band - 3 && t > 2 && hash(i, 7) > 0.5 ? "#2a1c14" : dark(a, y >> 2, i));
        u += t;
      }
    }
  }

  // his cat, asleep and awake by turns: it lies curled, breathes, looks about and swishes its tail (as `restingCat` in doing-good.js)
  function chairCat(THREE) {
    const cat = animal(THREE, "cat-a"), { body, parts: P } = cat, U = body.scale.x, head = new THREE.Group(); head.position.set(0, 3, 1.2);
    for (const m of body.children.filter((c) => c.isMesh && c.position.z > 1.4 && c.position.y > 2.6)) { m.position.sub(head.position); head.add(m); }
    body.add(head); P.tail.rotation.order = "YXZ"; head.rotation.order = "YXZ";
    for (const i of [0, 1, 2, 3]) { P["leg" + i].rotation.x = -Math.PI / 2 + 0.06; if (i % 2 === 0) P["leg" + i].position.x = (i ? 1 : -1) * 0.86; }
    return { group: cat.group, tick(idle) { const c = ((idle % 27) + 27) % 27, w = (a, b) => smooth((c - a) / 0.8) * (1 - smooth((c - b) / 0.8)), nap = w(12, 17.5), lick = w(20, 24.5); body.position.y = (-1.1 + Math.sin(idle * 1.9) * 0.04) * U;   // it looks about, puts its head down for a nap, washes a paw
      head.position.set(0, 3 - 1.05 * nap - 0.5 * lick, 1.2 + 0.35 * nap + 0.3 * lick); head.rotation.set(Math.sin(idle * 0.9) * 0.03 + lick * (0.55 + Math.sin(idle * 9) * 0.12), (w(2, 5) - w(7, 10)) * 0.5 + lick * 0.35, 0); P.leg3.rotation.x = -Math.PI / 2 + 0.06 - lick * (0.45 + Math.sin(idle * 9) * 0.08); P.tail.rotation.set(-1.92, Math.sin(idle * 1.3) * 0.4 + Math.sin(idle * 0.6) * 0.2, 0); } };
  }

  /** The hill town outside the round window: a dome church and a church with a bell tower side by side, houses, cypresses, far blue hills. */
  function town(THREE, scene) {
    const L = fineLayer(0.1), far = fineLayer(0.3), CZ = -13;
    const wallC = ["#f4ead4", "#eee2c8", "#f8f0de"], tile = ["#c0683e", "#b45c36", "#cc7648"];
    const hill = (x, z) => 1.55 - ((x - 1.3) / 7.5) ** 2 * 2.2 - Math.max(0, z - CZ) * 0.34;
    for (let x = L.r(-8); x < L.r(11); x++) for (let z = L.r(CZ - 1.6); z < L.r(CZ + 5.6); z++) { const y = L.r(hill(x * 0.1, z * 0.1)); for (let k = 0; k < 3; k++) L.set(x, y - k, z, pick(["#8fb866", "#86ae5e", "#98c070"], x >> 2, z >> 2, k)); }
    const house = (x, z, w, h, d, c = tile, body = wallC) => { const y = hill(x, z + d) - 0.3; L.box(x - w / 2, y, z, x + w / 2, y + h + 0.3, z + d, (a, b, e) => pick(body, a >> 2, b >> 2, e >> 2)); const n = Math.ceil(w / 0.2) + 1; for (let k = 0; k < n; k++) L.box(x - w / 2 - 0.1 + k * 0.1, y + h + 0.3 + k * 0.1, z - 0.1, x + w / 2 + 0.1 - k * 0.1, y + h + 0.4 + k * 0.1, z + d + 0.1, (a, b, e) => pick(c, a, b, e >> 1)); return y + 0.3; };
    const win = (x, y, z, h = 0.3, c = "#5a7f9a") => L.box(x - 0.05, y, z, x + 0.05, y + h, z + 0.1, c);
    for (const [x, z, w, h] of [[-3.6, CZ + 0.8, 1.1, 0.9], [-2.2, CZ - 0.2, 1.2, 1.1], [-1.9, CZ + 1.7, 1.0, 0.8], [-0.4, CZ + 1.9, 1.2, 0.8], [1.35, CZ + 2.0, 1.1, 0.75], [2.9, CZ + 1.8, 1.2, 0.85], [4.6, CZ + 1.6, 1.1, 0.9], [5.3, CZ + 0.3, 1.2, 1.0], [6.7, CZ + 0.8, 1.2, 0.9]]) { const y = house(x, z, w, h, 0.9); for (const s of [-0.25, 0.25]) win(x + s, y + h * 0.42, z + 0.9); }
    // East: white walls, a round drum with windows, a green dome with a golden cross
    { const x = -0.35, z = CZ - 0.5, y = hill(x, z + 1.4) - 0.1; L.box(x - 0.8, y, z, x + 0.8, y + 1.5, z + 1.4, (a, b, e) => pick(wallC, a >> 2, b >> 2, e >> 2)); L.box(x - 0.9, y + 1.5, z - 0.1, x + 0.9, y + 1.6, z + 1.5, "#d8c8a4"); for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const d = Math.hypot(a, b); if (d < 5.6) for (let k = 0; k < 7; k++) L.set(L.r(x) + a, L.r(y + 1.6) + k, L.r(z + 0.7) + b, k === 6 ? "#e2b444" : d > 4.4 && mod(Math.round(Math.atan2(b, a) * 3), 3) === 0 && k > 1 && k < 5 ? "#4a7a9a" : pick(wallC, a, k, b)); for (let k = 0; k < 9; k++) if (d < 6.6 * Math.sqrt(1 - (k / 9) ** 2)) L.set(L.r(x) + a, L.r(y + 2.3) + k, L.r(z + 0.7) + b, pick(["#3f8a86", "#397f7c", "#479590"], a >> 1, k >> 1, b >> 1)); } const t = y + 3.2; L.box(x - 0.05, t, z + 0.7, x + 0.05, t + 0.7, z + 0.8, "#ecc258"); L.box(x - 0.25, t + 0.4, z + 0.7, x + 0.25, t + 0.5, z + 0.8, "#ecc258"); L.box(x - 0.15, t + 0.2, z + 0.7, x + 0.15, t + 0.3, z + 0.8, "#ecc258"); L.box(x - 0.2, y, z + 1.4, x + 0.2, y + 0.8, z + 1.5, "#7a4c28"); for (const s of [-0.5, 0.5]) win(x + s, y + 0.6, z + 1.4, 0.5); }
    // West: a long roof, a round window, a square bell tower with a pointed cap
    { const x = 1.95, z = CZ - 0.4, y = house(x, z, 1.5, 1.3, 1.4, ["#a8543a", "#9c4c32", "#b45e40"], ["#ecdcbc", "#e6d4b0", "#f0e2c4"]) - 0.1; L.box(x - 0.2, y - 0.2, z + 1.4, x + 0.2, y + 0.7, z + 1.5, "#7a4c28"); L.box(x - 0.15, y + 1.0, z + 1.4, x + 0.15, y + 1.3, z + 1.5, "#4a7a9a"); const q = x + 1.15; L.box(q - 0.4, y - 0.4, z + 0.3, q + 0.4, y + 2.6, z + 1.1, (a, b, e) => pick(["#ecdcbc", "#e6d4b0", "#f0e2c4"], a >> 2, b >> 2, e >> 2)); L.box(q - 0.2, y + 1.9, z + 1.0, q + 0.2, y + 2.4, z + 1.2, "#6a4a34"); L.box(q - 0.1, y + 1.95, z + 1.1, q + 0.1, y + 2.2, z + 1.2, "#d8a840"); L.box(q - 0.5, y + 2.6, z + 0.2, q + 0.5, y + 2.7, z + 1.2, "#d2bf96"); for (let k = 0; k < 9; k++) L.box(q - 0.45 + k * 0.05, y + 2.7 + k * 0.1, z + 0.25 + k * 0.05, q + 0.45 - k * 0.05, y + 2.8 + k * 0.1, z + 1.15 - k * 0.05, (a, b, e) => pick(["#a8543a", "#9c4c32"], a, b, e)); L.box(q - 0.05, y + 3.6, z + 0.65, q + 0.05, y + 4.2, z + 0.75, "#ecc258"); L.box(q - 0.2, y + 3.9, z + 0.65, q + 0.2, y + 4.0, z + 0.75, "#ecc258"); }
    for (const [x, z, h] of [[-1.35, CZ + 0.9, 1.7], [0.7, CZ + 0.2, 1.5], [4.25, CZ + 0.6, 1.8], [-3.0, CZ + 0.3, 1.6], [0.45, CZ + 2.6, 1.1], [3.9, CZ + 2.5, 1.2]]) { const y = hill(x, z); for (let k = 0; k < h / 0.1; k++) { const t = k / (h / 0.1), r = 0.24 * Math.sin(Math.PI * (0.16 + t * 0.84)) + 0.03; L.ball(x, y + k * 0.1, z, r, 0.06, r, (a, b, e) => pick(["#3f6a44", "#48784a", "#365e3c"], a, b >> 1, e)); } }
    for (const [cx, cz, hw, hh, c] of [[-8, -26, 11, 5.2, "#a4c4c0"], [8, -28, 12, 6.0, "#9cbec0"], [0, -24, 10, 3.4, "#a8c8a8"]]) far.ball(cx, 0, cz, hw, hh, 3, (a, b, e) => mix(c, 0.03)(a >> 3, b >> 2, e >> 3));
    const near = L.mesh(THREE, { cast: false, recv: false }); near.scale.setScalar(0.6); near.position.set(1.52, 1.45, -5.6); scene.add(near, far.mesh(THREE, { cast: false, recv: false }));   // where the round window looks from every shot
    return [[-3.5, 6.4, -20, 1], [2.8, 7.6, -21, 0.8], [7, 5.8, -20, 0.9]].map(([x, y, z, s], n) => { const S = fineLayer(0.2); for (const [a, b, r] of [[0, 0, 1.1], [1.2, -0.1, 0.8], [-1.2, -0.15, 0.7], [0.4, 0.4, 0.7]]) S.ball(a * s, b * s, 0, r * s * 1.2, r * s * 0.5, r * s * 0.5, "#ffffff"); const m = S.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#9aa2ac") } }); m.position.set(x, y, z); scene.add(m); return { m, x, n }; });
  }

  SETS["grandpas-study"] = function (THREE, scene) {
    scene.background = new THREE.Color("#a6d6f4"); scene.fog = null;
    const S = fineLayer(0.05), F = fineLayer(0.05), A = fineLayer(0.05), P = fineLayer(0.025), T = 0.05, clouds = town(THREE, scene);
    // ── walls: oak panels below, warm plaster with a faint leaf pattern above; the back wall goes up to the roof's peak
    const PL = ["#ecd3a0", "#e8cd98", "#efd8a8"], face = (u, y) => {
      if (y < 3) return DARK; if (y < 20) { const a = mod(u, 14); return y === 19 || y === 3 ? WALNUT[3] : a === 0 || y === 5 || y === 17 ? "#5e381c" : a === 1 || a === 13 || y === 4 || y === 18 ? WALNUT[2] : pick(WALNUT, u >> 2, y >> 3, 1); }
      if (y === 20) return "#a87442"; const p = mod(u + (Math.floor(y / 9) % 2) * 6, 12) - 6, q = mod(y, 9) - 4, d = Math.abs(p) + Math.abs(q); return d === 1 || (d === 2 && p * q === 0) ? "#e0c08a" : pick(PL, u >> 2, y >> 2, 2); };
    const RY = (x) => Math.round(roofAt((x + 0.5) * T) / T);
    for (let x = S.r(-X); x < S.r(X); x++) for (let y = 0; y < RY(x); y++) { const d = Math.hypot((x + 0.5) * T - WX, (y + 0.5) * T - WY); if (d < WR) continue; for (let z = -4; z < 0; z++) if (z === -1 || d < WR + 0.1) S.set(x, y, S.r(Z) + z, d < WR + 0.08 && z < -1 ? "#e4d2ac" : face(x, y)); }
    for (const s of [-1, 1]) for (let z = S.r(Z); z < S.r(6.2); z++) for (let y = 0; y < S.r(H); y++) S.set(s < 0 ? S.r(-X) - 1 : S.r(X), y, z, face(z, y));
    // ── the roof: planks up to the ridge, rafters, and tie beams from wall to wall
    for (let x = S.r(-X) - 1; x <= S.r(X); x++) { const y = RY(Math.max(S.r(-X), Math.min(S.r(X) - 1, x))), next = RY(Math.max(S.r(-X), Math.min(S.r(X) - 1, x < 0 ? x + 1 : x - 1))), plank = Math.floor(x / 5); for (let k = y; k <= Math.max(y, next); k++) for (let z = S.r(Z) - 1; z < S.r(6.2); z++) S.set(x, k, z, mod(x, 5) === 0 ? "#8a5a34" : pick(OAK, plank, Math.floor((z + plank * 13) / 30), 3)); }
    const beam = (x, y, z) => pick(WALNUT, x >> 3, y, z);
    for (const z of [-0.95, 0.55, 2.05, 3.55, 5.05]) for (let x = S.r(-X); x < S.r(X); x++) for (let k = 1; k <= 4; k++) for (let w = 0; w < 3; w++) S.set(x, RY(x) - k, S.r(z) + w, k === 4 ? DARK : beam);
    for (const z of [-0.95, 2.05]) { S.box(-X, 3.35, z - 0.05, X, 3.6, z + 0.2, (x, y, w) => (y === S.r(3.35) ? DARK : beam(x, y, w))); S.box(-0.1, 3.6, z, 0.1, 4.7, z + 0.15, beam); for (const s of [-1, 1]) for (let k = 0; k < 16; k++) S.box(s * (0.12 + k * 0.07) - 0.05, 3.6 + k * 0.05, z, s * (0.12 + k * 0.07) + 0.05, 3.72 + k * 0.05, z + 0.1, beam); }
    scene.add(S.mesh(THREE, { cast: false, recv: false }));
    // ── the floor: oak blocks laid in a zigzag; a big rug, dark blue and red with cream flowers and a fringe
    F.box(-X, -0.05, Z, X, 0, 6.2, (x, y, z) => { const c = mod(Math.floor(x / 8), 2), t = z + (c ? x : -x), n = Math.floor(t / 4); return mod(x, 8) === 0 || mod(t, 4) === 0 ? "#9a693a" : pick(["#c4915a", "#ba864e", "#cc9b66", "#b27d46"], n, Math.floor(x / 8), 6); });
    scene.add(F.mesh(THREE, { cast: false }));
    const RW = 58, RD = 47, rug = fineLayer(0.05); for (let x = -RW; x <= RW; x++) for (let z = -RD; z <= RD; z++) { const e = Math.min(RW - Math.abs(x), RD - Math.abs(z)), a = Math.abs(x), b = Math.abs(z), m = Math.hypot(a / 1.25, b); if (Math.abs(x) >= RW - 1 && z % 2) continue; let c;
      if (e < 2) c = "#e8d8b4"; else if (e < 4) c = "#22395a"; else if (e < 12) { const u = mod((RD - b < RW - a ? x : z) + 600, 10) - 5, w = e - 8, d = Math.abs(u) + Math.abs(w); c = e === 4 || e === 11 ? "#e0b458" : d < 1.5 ? "#d8ac54" : d < 3.2 ? "#2c4a72" : d === 4 ? "#e8d8b4" : "#7c2a30"; }
      else if (e < 14) c = "#e8d8b4"; else { const p = mod(Math.atan2(b, a / 1.25) * 8 / Math.PI * 2, 2), star = 11 + 4 * Math.abs(p - 1), fl = mod(x, 14) - 7, fz = mod(z, 14) - 7, d2 = Math.abs(fl) + Math.abs(fz); c = m < 4 ? "#d8ac54" : m < 6 ? "#e8d8b4" : m < star - 2 ? "#7c2a30" : m < star ? "#d8ac54" : m < star + 3 ? "#e8d8b4" : m < star + 5 ? "#7c2a30" : d2 < 1.5 ? "#e8d8b4" : d2 < 3 ? "#b8863a" : d2 === 4 && Math.abs(fl) !== 0 && Math.abs(fz) !== 0 ? "#4f7a5c" : pick(["#2c4a72", "#294669", "#30507a"], x >> 1, z >> 1); }
      rug.set(x, 0, z, c); }
    { const m = rug.mesh(THREE, { cast: false }); m.position.set(0.1, -0.035, 2.35); scene.add(m); }
    // ── the round window: a carved ring, leaded panes like a flower, small colored panes along the edge
    const RU = P.r(WX), RV = P.r(WY), n = Math.ceil((WR + 0.2) / 0.025); for (let u = -n; u <= n; u++) for (let v = -n; v <= n; v++) { const d = Math.hypot(u + 0.5, v + 0.5) * 0.025, a = Math.atan2(v + 0.5, u + 0.5);
      if (d >= WR - 0.03 && d < WR + 0.17) { const k = Math.floor(((a + Math.PI) / 6.2832) * 32), rim = d < WR || d > WR + 0.14; for (let z = 0; z < (rim ? 4 : 3); z++) P.set(RU + u, RV + v, P.r(Z) + z, rim ? "#5e381c" : k % 2 ? WALNUT[2] : Math.abs(d - WR - 0.07) < 0.03 && mod(((a + Math.PI) / 6.2832) * 32, 1) > 0.25 && mod(((a + Math.PI) / 6.2832) * 32, 1) < 0.75 ? GOLD[1] : WALNUT[0]); }
      else if (d < WR - 0.03) { const s = (((a + Math.PI) / 6.2832) * 8) % 1, arc = Math.abs(s - 0.5) * 2 * (Math.PI / 8) * d, lead = Math.abs(d - 0.2) < 0.014 || (d > 0.2 && (Math.min(s, 1 - s) * (6.2832 / 8) * d < 0.014)) || Math.abs(d - (WR - 0.14)) < 0.013; if (lead) for (let z = 0; z < 2; z++) P.set(RU + u, RV + v, P.r(Z) - 2 + z, "#4a3a2c"); } }
    const glass = []; for (let i = 0; i < 16; i++) { const a0 = (i / 16) * 6.2832 + 0.03, a1 = ((i + 1) / 16) * 6.2832 - 0.03, g = new THREE.RingGeometry(WR - 0.128, WR - 0.028, 5, 1, a0, a1 - a0), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ["#e8574a", "#f0b83a", "#4f9ad0", "#5aa868"][i % 4], transparent: true, opacity: 0.62, depthWrite: false })); m.position.set(WX, WY, Z - 0.03); scene.add(m); glass.push(m); }
    // ── the desk below the window: drawers, a green lamp, his open book, letters, a quill in its ink
    const DX = WX, DW = 0.82, DZ = Z + 0.05, DT = 0.8; for (const s of [-1, 1]) A.box(DX + s * 0.57 - 0.25, 0.05, DZ, DX + s * 0.57 + 0.25, DT - 0.05, DZ + 0.6, (x, y) => (mod(y, 5) === 0 ? DARK : pick(WALNUT, x >> 2, y >> 1, 4))); A.box(DX - DW, DT - 0.05, DZ, DX + DW, DT, DZ + 0.7, (x, y, z) => pick(WALNUT, x >> 4, 1, z >> 1));
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) P.box(DX + s * 0.57 - 0.05, 0.16 + k * 0.25, DZ + 0.6, DX + s * 0.57 + 0.05, 0.2 + k * 0.25, DZ + 0.625, GOLD[1]); P.box(DX - 0.5, DT, DZ + 0.14, DX + 0.5, DT + 0.01, DZ + 0.62, (x, y, z) => "#3f6b52");
    put(THREE, scene, bookVox(), 0.0155, DX - 0.04, DT + 0.027, DZ + 0.36);
    { const lx = DX + 0.6, lz = DZ + 0.3, L = fineLayer(0.025); for (let y = 0; y < 15; y++) { const r = y < 2 ? 4 : y < 12 ? (y === 6 ? 1.9 : 1) : 1.5; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.hypot(a, b) <= r) L.set(a, y, b, GOLD[(a + b + y) & 1]); } const m = L.mesh(THREE); m.position.set(lx, DT + 0.003, lz); scene.add(m); const G = fineLayer(0.025); for (let a = -8; a <= 8; a++) for (let b = -4; b <= 4; b++) for (let y = 0; y < 5; y++) { const r = Math.hypot(b, y * 1.0); if (r <= 4.3 && r > 2.9) G.set(a, y, b, Math.abs(a) === 8 ? GOLD[0] : y === 0 ? "#c8ecc0" : pick(["#3f9a5e", "#48a668"], a >> 1, y, b)); } const g = G.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#2a5a30") } }); g.position.set(lx, DT + 0.375, lz); scene.add(g); glowAt(THREE, scene, lx, DT + 0.34, lz + 0.05, 0.95, 0.5, "#ffd890"); }
    P.box(DX - 0.68, DT, DZ + 0.2, DX - 0.42, DT + 0.025, DZ + 0.5, "#f4ead0"); P.box(DX - 0.66, DT + 0.025, DZ + 0.24, DX - 0.44, DT + 0.05, DZ + 0.5, (x, y, z) => (z % 2 && x % 7 ? "#8a745a" : "#fbf3de")); P.box(DX - 0.66, DT, DZ + 0.06, DX - 0.58, DT + 0.075, DZ + 0.14, "#2a3a5a"); for (let k = 0; k < 11; k++) P.box(DX - 0.63 - k * 0.006, DT + 0.075 + k * 0.025, DZ + 0.09, DX - 0.605 - k * 0.006 + (k > 3 && k < 9 ? 0.025 : 0), DT + 0.1 + k * 0.025, DZ + 0.115, k < 3 ? "#d8c8a0" : "#fbfaf4");
    // ── the map, and a long low cabinet under it with the ship, old jars, an hourglass and a little oil lamp
    const MX = -1.08, MY = 1.62, MS = 0.0315; { const L = fineLayer(MS); for (const [a, b, c, q] of mapVox().m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, { cast: false }); m.position.set(MX, MY, Z + MS + 0.012); scene.add(m); }
    P.box(MX - 0.5, MY + 1.13, Z + 0.0125, MX - 0.475, MY + 1.32, Z + 0.0375, GOLD[1]); P.box(MX + 0.475, MY + 1.13, Z + 0.0125, MX + 0.5, MY + 1.32, Z + 0.0375, GOLD[1]);
    const CX0 = -2.12, CX1 = -0.02, CT = 0.8; A.box(CX0, 0.1, Z + 0.05, CX1, CT - 0.05, Z + 0.45, (x, y) => { const u = mod(x - A.r(CX0), 14); return u === 0 || u === 13 ? "#5e381c" : y === 3 || y === 13 || u === 1 || u === 12 ? WALNUT[2] : pick(WALNUT, x >> 1, y >> 3, 5); }); for (const x of [CX0, CX1 - 0.1]) A.box(x, 0, Z + 0.05, x + 0.1, 0.1, Z + 0.45, DARK); A.box(CX0 - 0.05, CT - 0.05, Z, CX1 + 0.05, CT, Z + 0.5, (x, y, z) => pick(WALNUT, x >> 4, 1, z >> 1)); for (let i = 0; i < 3; i++) P.box(CX0 + 0.35 + i * 0.7 - 0.02, 0.42, Z + 0.45, CX0 + 0.35 + i * 0.7 + 0.03, 0.47, Z + 0.475, GOLD[2]);
    put(THREE, scene, shipVox(), 0.0165, -1.42, CT + 0.002, Z + 0.26, 0.12);
    const pot = (x, z, k, s) => { const L = fineLayer(0.02), C = ["#b8683a", "#ae6034", "#c27444"]; for (let y = 0; y < 20; y++) { const r = [2, 2.4, 3.4, 4.4, 5.2, 5.6, 5.8, 5.6, 5.2, 4.6, 3.8, 3, 2.2, 1.8, 1.8, 1.8, 1.8, 2.2, 2.8, 2.8][y] * s; for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const d = Math.hypot(a, b); if (d <= r && (y < 18 || d > r - 1.3)) L.set(a, y, b, k && (y === 6 || y === 10) ? "#2e2018" : k && y > 6 && y < 10 ? (mod(Math.round(Math.atan2(b, a) * 5), 4) < 2 ? "#2e2018" : "#e0a060") : pick(C, a >> 1, y >> 1, b >> 1)); } } for (const q of [-1, 1]) for (let y = 11; y <= 17; y++) L.set(q * (y === 11 || y === 17 ? 3 : 4), y, 0, C[1]); const m = L.mesh(THREE); m.position.set(x, CT + 0.002, z); scene.add(m); };
    pot(-0.38, Z + 0.26, true, 1); pot(-0.68, Z + 0.22, false, 0.8);
    { const x = -1.98, z = Z + 0.26; for (const y of [0, 9]) P.box(x - 0.075, CT + y * 0.025, z - 0.075, x + 0.075, CT + y * 0.025 + 0.025, z + 0.075, WALNUT[1]); for (let k = 1; k < 9; k++) { const r = Math.abs(k - 4.5) * 0.013 + 0.012; P.box(x - r, CT + k * 0.025, z - r, x + r, CT + k * 0.025 + 0.025, z + r, k < 4 || k === 6 ? "#e8c070" : "#dceef0"); } for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.box(x + a * 0.07 - 0.0125, CT, z + b * 0.07 - 0.0125, x + a * 0.07 + 0.0125, CT + 0.225, z + b * 0.07 + 0.0125, GOLD[1]); }
    // ── the icon and the crucifix side by side: an embroidered cloth over the icon, a palm branch by the cross; candles on a small table with a white cloth
    const IX = 2.3, KX = 3.1, IY = 1.62; if (PROPS["theotokos-icon"]) { const i = PROPS["theotokos-icon"](THREE, { spec: { v: 0.0112 } }).group; i.position.set(IX, IY, Z + 0.035); scene.add(i); } if (PROPS["rosary-crucifix"]) { const c = PROPS["rosary-crucifix"](THREE, { spec: { size: 0.0125 } }).group; c.position.set(KX, IY - 0.03, Z + 0.03); scene.add(c); }
    const cloth = fineLayer(0.0125), stitch = (u, y) => { const a = mod(u, 8), b = mod(y, 10), d = Math.abs(a - 3.5) + Math.abs(b - 4.5); return y < 1 ? "#a82030" : d < 1.6 ? "#2a2a30" : d < 3.2 ? "#c02a38" : "#f8f4ea"; }; for (const s of [-1, 1]) for (let u = 0; u < 9; u++) for (let y = 0; y < 50; y++) cloth.set(s * (27 + u) - (s < 0 ? 1 : 0), y + (u % 2), 1 + (u % 3 === 1 ? 1 : 0), y < 22 ? stitch(u, y) : "#f8f4ea"); for (let x = -36; x < 36; x++) for (let k = 0; k < 7; k++) cloth.set(x, 50 + k + Math.round(9 * (1 - (x / 36) ** 2)), 3 + (Math.abs(x) % 5 === 0 ? 1 : 0), k === 1 || k === 5 ? "#c02a38" : "#f8f4ea"); { const m = cloth.mesh(THREE, { cast: false }); m.position.set(IX, IY + 0.09, Z + 0.004); scene.add(m); }
    { const TZ2 = Z + 0.3; A.box(IX - 0.4, 0.72, Z + 0.05, KX + 0.35, 0.77, TZ2 + 0.25, (x, y, z) => pick(WALNUT, x >> 3, 2, z)); for (const x of [IX - 0.35, KX + 0.25]) for (const z of [Z + 0.1, TZ2 + 0.1]) A.box(x, 0, z, x + 0.05, 0.72, z + 0.05, (a, y) => (y === 7 || y === 8 ? WALNUT[2] : WALNUT[1])); A.box(IX - 0.35, 0.2, Z + 0.1, KX + 0.3, 0.25, TZ2 + 0.15, WALNUT[0]);
      const c0 = P.r(IX - 0.25), c1 = P.r(KX + 0.2); for (let x = c0; x < c1; x++) { for (let z = P.r(Z + 0.06); z <= P.r(TZ2 + 0.25); z++) P.set(x, P.r(0.775), z, "#f8f4ea"); for (let y = 18 + (x % 2); y < P.r(0.775); y++) P.set(x, y, P.r(TZ2 + 0.25), y < 27 ? stitch(x, y - 17) : "#f8f4ea"); } }
    const flames = [], candle = (x, z, c, y = 0.8) => { P.box(x - 0.05, y, z - 0.05, x + 0.05, y + 0.1, z + 0.05, c); P.box(x - 0.025, y + 0.1, z - 0.025, x + 0.025, y + 0.125, z + 0.025, "#fff4d8"); const f = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.07, 0.028), new THREE.MeshBasicMaterial({ color: "#ffe6a8" })); f.position.set(x, y + 0.165, z); scene.add(f); flames.push(f); glowAt(THREE, scene, x, y + 0.17, z, 0.5, 0.5, "#ffb050"); }; candle(IX, Z + 0.3, "#2f5a9a"); candle(KX, Z + 0.3, "#b8302e");
    { const L = fineLayer(0.02), jx = (IX + KX) / 2; for (let y = 0; y < 9; y++) { const r = [2, 2.6, 3, 3, 2.6, 2.2, 2, 2.2, 2.6][y]; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (Math.hypot(a, b) <= r) L.set(a, y, b, y === 4 ? "#3a6ab0" : "#f8f6f0"); } for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1 + (i % 4), y = 10 + (4 - (i % 5)) + Math.floor(hash(i, 2) * 3); L.box((Math.cos(a) * r) * 0.02, y * 0.02, Math.sin(a) * r * 0.02, (Math.cos(a) * r + 2) * 0.02, (y + 2) * 0.02, (Math.sin(a) * r + 2) * 0.02, i % 3 === 0 ? pick(LEAF, i, 4) : ["#fbf6ee", "#f0d060", "#fbf6ee", "#e88aa8"][i % 4]); } const m = L.mesh(THREE); m.position.set(jx, 0.803, Z + 0.32); scene.add(m); }
    // ── bookcases: on both sides of the back wall and along the side walls
    const along = (x0, z0, y0 = 0) => (u, y, d, c) => P.set(P.r(x0) + u, P.r(y0) + y, P.r(z0) + d, c), left = (z0) => (u, y, d, c) => P.set(P.r(-X) + d, y, P.r(z0) + u, c), right = (z0) => (u, y, d, c) => P.set(P.r(X) - 1 - d, y, P.r(z0) - u, c);
    bookcase(along(-X + 0.02, Z), 95, 108, 3, { rows: 6, bays: 3, scrolls: [41, 20, 12], open: [31, 10] }); bookcase(along(3.6, Z), 43, 108, 8, { rows: 6, bays: 1, scrolls: [30], open: [40] });
    bookcase(right(0.75), 88, 100, 11, { rows: 6, bays: 2, scrolls: [21], open: [30] }); bookcase(left(2.45), 74, 100, 14, { rows: 6, bays: 2, scrolls: [30], open: [21] });
    // little things in the free places of the shelves
    const little = (x, y, z, c, k) => { if (k) { P.ball(x, y + 0.09, z, 0.09, 0.09, 0.07, mix(c, 0.06)); P.box(x - 0.03, y + 0.16, z - 0.03, x + 0.03, y + 0.23, z + 0.03, c); } else { P.box(x - 0.08, y, z - 0.06, x + 0.08, y + 0.12, z + 0.06, c); P.box(x - 0.085, y + 0.12, z - 0.065, x + 0.085, y + 0.15, z + 0.065, GOLD[1]); } };
    const rowY = (r, h, rows = 6) => (5 + Math.round((r * (h - 9)) / rows) + 2) * 0.025; little(-3.22, rowY(3, 108), Z + 0.18, "#3f86a8", 1); little(-4.12 + 0.55, rowY(1, 108), Z + 0.18, "#c8574a", 0); little(4.4, rowY(4, 108), Z + 0.18, "#d8a840", 1);
    // ── left wall: the tall clock and the fireplace, with a mantel and a small picture of the sea
    { const q = clockVox(true), m = put(THREE, scene, q, 0.036, -X + 0.21, 0, -0.62, Math.PI / 2); m.castShadow = false; }
    const pend = new THREE.Group(); { const L = fineLayer(0.036); L.box(0, -17 * 0.036, 0, 0.036, 0, 0.036, GOLD[0]); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.5) L.set(a, -18 + b, 0, GOLD[2]); const m = L.mesh(THREE, { cast: false }); m.position.set(-0.018, 0, -0.018); pend.add(m); const g = new THREE.Group(); g.position.set(-X + 0.25, 39 * 0.036, -0.62); g.rotation.y = Math.PI / 2; g.add(pend); scene.add(g); }
    const FZ = 1.2, FW = 0.85, FX = -X + 0.45, bricks = (x, y, z) => { const r = Math.floor(y / 3), u = z + (r % 2) * 4; return mod(y, 3) === 0 || mod(u, 8) === 0 ? "#c0ac8c" : pick(["#b0634a", "#a65a42", "#ba6e52", "#9c5440"], Math.floor(u / 8), r, 7); };
    A.box(-X, 0, FZ - FW, FX, 1.25, FZ + FW, bricks); A.cut(-X + 0.1, 0.05, FZ - 0.48, FX + 0.05, 0.98, FZ + 0.48, (x, y, z) => y < 0.62 || Math.hypot((z - FZ) / 0.48, (y - 0.62) / 0.34) < 1); A.box(-X, 0.05, FZ - 0.48, -X + 0.1, 0.98, FZ + 0.48, (x, y, z) => pick(["#4a3a34", "#40322c", "#54433a"], y >> 1, z >> 1)); A.box(-X, 0, FZ - 0.48, FX, 0.05, FZ + 0.48, "#5a4a42");
    A.box(-X, 1.25, FZ - FW - 0.1, FX + 0.12, 1.4, FZ + FW + 0.1, (x, y, z) => (y === A.r(1.25) ? DARK : pick(WALNUT, z >> 4, y, 8))); A.box(FX, 0, FZ - FW - 0.05, FX + 0.4, 0.05, FZ + FW + 0.05, (x, y, z) => (mod(x, 6) === 0 || mod(z, 9) === 0 ? "#a89a84" : pick(["#c8baa0", "#beb096"], Math.floor(x / 6), Math.floor(z / 9)))); A.box(-X, 1.4, FZ - 0.62, -X + 0.25, H, FZ + 0.62, (x, y, z) => pick(PL, y >> 2, z >> 2, 9));
    for (const [z, y, r] of [[FZ - 0.2, 0.12, 0.07], [FZ + 0.2, 0.12, 0.07], [FZ, 0.24, 0.07]]) for (let k = -9; k <= 9; k++) P.ball(-X + 0.27, y, z + k * 0.013, r, r, 0.03, (a, b, c) => pick(["#6a4428", "#5c3a20", "#e8703a"], a, b >> 1, c >> 1));
    const fires = Array.from({ length: 7 }, (_, i) => { const L = fineLayer(0.02), h = 13 + Math.floor(hash(i, 1) * 9), w = 3.1 + hash(i, 2), lean = hash(i, 3) - 0.5; for (let y = 0; y < h; y++) { const t = y / h, q = w * (t < 0.25 ? 0.75 + t : 1 - (t - 0.25) * 1.25), o = Math.sin(t * 4 + i) * 1.1 + lean * t * 3; for (let z = -5; z <= 5; z++) for (let x = -2; x <= 2; x++) { const d = Math.hypot(z - o, x * 1.7); if (d <= q) L.set(x, y, z, d < q * 0.45 && t < 0.7 ? "#fff0a8" : d < q * 0.75 ? "#ffcf50" : "#ff9a30"); } }
      const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true }); m.position.set(-X + 0.211 + (i % 2) * 0.117, 0.226, FZ - 0.3 + i * 0.0973); m.userData.ignoreBounds = true; scene.add(m); return m; }), fireGlow = glowAt(THREE, scene, -X + 0.4, 0.42, FZ, 1.9, 0.6, "#ff9a40");
    { const L = fineLayer(0.025); for (let z = -17; z <= 17; z++) for (let y = 0; y < 26; y++) { const e = Math.min(17 - Math.abs(z), y, 25 - y); L.set(0, y, z, e < 2 ? GOLD[(z + y) & 1] : y < 11 ? pick(["#3f86a8", "#4892b4", "#377a9c"], y, z >> 2) : pick(["#f4cf96", "#f0dcb0", "#cfe2e0"], y > 17 ? 2 : y > 13 ? 1 : 0, 0, 0)); if (e < 2) L.set(1, y, z, GOLD[2]); } for (let k = 0; k < 8; k++) for (let z = 0; z < 8 - k; z++) L.set(1, 11 + k, z - 3, "#fbf4e2"); for (let z = -5; z <= 6; z++) L.set(1, 9, z, "#7a4424"); for (let z = -4; z <= 5; z++) L.set(1, 8, z, "#7a4424"); const m = L.mesh(THREE, { cast: false }); m.position.set(-X + 0.255, 1.75, FZ); scene.add(m); }
    for (const s of [-1, 1]) candle(FX - 0.05, FZ + s * 0.7, "#d8a840", 1.4); for (let i = 0; i < 18; i++) { const z = FZ - 0.4 + i * 0.045; P.ball(FX - 0.1 + Math.sin(i) * 0.05, 1.44, z, 0.05, 0.04, 0.05, i % 4 === 2 ? "#f6e6c0" : pick(["#3f6b42", "#487a4a"], i, 2)); }
    // ── right: the globe, his armchair with the cat, a tall lamp, a pile of books
    put(THREE, scene, globeVox(), 0.026, 2.02, 0, -0.62, 0.3);
    const RX = 3.45, RZ = 0.35, RA = -0.72; put(THREE, scene, chairVox(), 0.027, RX, 0, RZ, RA); const cat = chairCat(THREE); cat.group.position.set(RX - 0.03, 0.435, RZ + 0.06); cat.group.rotation.y = RA + 0.35; cat.group.scale.setScalar(0.92); scene.add(cat.group);
    const LX = 3.95, LZ = -0.72; { const L = fineLayer(0.025); for (let y = 0; y < 62; y++) { const r = y < 2 ? 6 : y < 4 ? 3.4 : [14, 15, 34, 35, 54].includes(y) ? 2.3 : 1; for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) if (Math.hypot(a, b) <= r) L.set(a, y, b, y < 4 || r > 2 ? GOLD[(a + b) & 1] : WALNUT[1]); } const m = L.mesh(THREE); m.position.set(LX, 0.002, LZ); scene.add(m); const G = fineLayer(0.025); for (let y = 0; y < 15; y++) { const r = 11 - y * 0.42; for (let a = -11; a <= 11; a++) for (let b = -11; b <= 11; b++) { const d = Math.hypot(a, b); if (d <= r && d > r - 1.5) G.set(a, y, b, y === 0 || y === 14 ? "#c8574a" : y === 1 && (a + b) % 2 ? "#e0b458" : mod(Math.round((Math.atan2(b, a) / 6.2832) * 24), 2) ? "#ffe6b0" : "#fff0c8"); } } const g = G.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#b88038") } }); g.position.set(LX, 1.5, LZ); scene.add(g); glowAt(THREE, scene, LX, 1.66, LZ, 2.2, 0.5, "#ffc070", 0.35); }
    for (let k = 0; k < 5; k++) { const w = 0.2 - (k % 2) * 0.03, q = BOOKS[(k * 5 + 1) % 12], x = 2.72 + (k % 3) * 0.015, z = -0.36; P.box(x - w, k * 0.075, z - 0.14, x + w, k * 0.075 + 0.075, z + 0.14, (a, y, b) => (y === k * 3 + 1 && b < P.r(z + 0.14) - 1 ? "#efe4c8" : q)); }
    scene.add(aside(A.mesh(THREE)), aside(P.mesh(THREE), 1.6));
    // ── the light: morning through the round window, a patch of it on the rug; lamp and fire
    scene.add(new THREE.HemisphereLight("#fff4e2", "#b48c66", 0.74)); sun(THREE, scene, "#fff0d2", 0.44, [1.4, 9, 4.6], [0, 0, 1.2], 5.6);
    const lamp = new THREE.PointLight("#ffc078", 0.55, 5, 1.2); lamp.position.set(LX - 0.35, 1.75, LZ + 0.6); const hearth = new THREE.PointLight("#ff9a50", 0.6, 4.5, 1.2); hearth.position.set(-X + 0.95, 0.75, FZ); const fill = new THREE.PointLight("#fff0d8", 0.34, 14, 1.2); fill.position.set(0, 2.7, 4.2); scene.add(lamp, hearth, fill);
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec2 vUv; void main(){ vec2 p = (vUv - 0.5) * 2.0; float d = length(p), a = atan(p.y, p.x), lead = smoothstep(0.0, 0.05, abs(sin(a * 4.0)) * d) * smoothstep(0.0, 0.04, abs(d - 0.28)); gl_FragColor = vec4(vec3(1.0, 0.8, 0.5) * 0.2 * (1.0 - smoothstep(0.66, 0.96, d)) * (0.45 + 0.55 * lead), 1.0); }" })); patch.rotation.x = -Math.PI / 2; patch.position.set(0.62, 0.04, 0.55); patch.userData.ignoreBounds = true; patch.renderOrder = 2; scene.add(patch);
    const N = 34, dust = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: "#fff2cc", transparent: true, opacity: 0.5, depthWrite: false }), N), M4 = new THREE.Matrix4(); dust.frustumCulled = false; dust.userData.ignoreBounds = true; scene.add(dust);
    // golden lights over the cities of the map
    const lights = CITIES.map(([name, a, b], i) => { const x = MX + (a - 29 + 0.5) * MS, y = MY + (b + 0.5) * MS, z = Z + 0.012 + MS * 3; const m = new THREE.Mesh(new THREE.BoxGeometry(MS * 1.1, MS * 1.1, MS * 0.8), new THREE.MeshBasicMaterial({ color: i ? "#ffd860" : "#fff2b0" })); m.position.set(x, y, z); m.userData.ignoreBounds = true; scene.add(m); const g = glowAt(THREE, scene, x, y, z, i ? 0.34 : 0.5, 0, "#ffc040", 0.05); return { m, g, name }; }); let lit = 0;
    return {
      marks: { board: { pos: [-1.55, 0, 0.95], face: 0.35 }, host: { pos: [-0.2, 0, 1.35], face: -0.05 }, "host-aside": { pos: [0.72, 0, 0.85], face: -0.15 }, "board-side": { pos: [-0.68, 0, 1.55], face: -1.8 },
        kid: { pos: [1.45, 0, 1.9], face: -1.1 }, "class-a": { pos: [2.5, 0, 3.4], face: -2.1 }, "class-b": { pos: [2.45, 0, 1.35], face: -1.65 }, "class-c": { pos: [2.4, 0, 3.0], face: -1.6 }, "end-host": { pos: [1.18, 0, 0.8], face: -0.1 }, "end-a": { pos: [-2.9, 0, 3.9], face: 0.75 }, "end-b": { pos: [-3.0, 0, 2.9], face: 0.65 } },
      shots: { wide: { pos: [0.75, 1.95, 7.8], look: [0.35, 1.05, 1.0] }, host: { pos: [-1.0, 1.3, 3.95], look: [-0.12, 0.86, 1.35] }, board: { pos: [-2.2, 1.55, 4.0], look: [-0.88, 0.95, 1.1] }, class: { pos: [1.4, 1.7, 7.2], look: [0.9, 0.95, 1.3] }, end: { pos: [0.6, 1.9, 7.5], look: [-1.29, 1.0, 1.5] }, title: { pos: [0.55, 1.75, 6.6], look: [0.25, 1.95, -1.5] },
        talk: { pos: [-0.75, 1.4, 4.6], look: [0.6, 1.02, 1.35] }, answers: { pos: [-1.3, 1.7, 6.6], look: [-0.85, 1.05, 1.2] }, map: { pos: [-1.02, 2.12, 0.75], look: [-1.08, 2.1, -1.9] } },
      parts: { "map.lights": { fade: 5, set(k) { lit = k; } } },
      solids: [[DX, DZ + 0.35, 1.64, 0.7, 1.2], [-1.07, Z + 0.25, 2.2, 0.5, 1.6], [-3.5, Z + 0.17, 2.4, 0.36, 2.7], [2.67, Z + 0.3, 1.5, 0.55, 1], [4.15, Z + 0.17, 1.1, 0.36, 2.7], [2.02, -0.62, 0.72, 0.72, 1.1], [RX, RZ, 1.05, 1.0, 1.25], [LX, LZ, 0.55, 0.55, 1.9], [-X + 0.35, FZ, 0.9, 1.9, 1.4], [-X + 0.2, -0.62, 0.45, 0.8, 2.2], [X - 0.17, -0.35, 0.36, 2.2, 2.5], [-X + 0.17, 3.4, 0.36, 1.9, 2.5], [2.72, -0.36, 0.42, 0.3, 0.4]],
      solidNames: ["the desk", "the cabinet", "the bookcase", "the little table", "the bookcase", "the globe", "the armchair", "the lamp", "the fireplace", "the tall clock", "the bookcase", "the bookcase", "the pile of books"],
      tick(t, idle) {
        cat.tick(idle); pend.rotation.z = Math.sin(idle * Math.PI) * 0.09; clouds.forEach(({ m, x, n }) => { m.position.x = x + Math.sin(idle * 0.03 + n * 2) * 1.4; });
        flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 8 + i * 1.9) * 0.14; }); fires.forEach((f, i) => { f.scale.y = 0.75 + 0.25 * Math.sin(idle * (6 + (i % 4)) + i * 2.1) + 0.12 * Math.sin(idle * 13 + i); });
        const w = 1 + 0.09 * Math.sin(idle * 7.3) + 0.06 * Math.sin(idle * 11.9); fireGlow.material.uniforms.amt.value = 0.55 * w; hearth.intensity = 0.6 * w;
        for (let i = 0; i < N; i++) { const u = mod(idle * (0.012 + hash(i, 1) * 0.014) + hash(i, 2), 1); M4.setPosition(0.95 - u * 0.4 + (hash(i, 3) - 0.5) * 1.5 + Math.sin(idle * 0.3 + i) * 0.1, 0.4 + hash(i, 4) * 2.2 + Math.sin(idle * 0.23 + i * 2) * 0.12, -1.3 + u * 2.2); dust.setMatrixAt(i, M4); } dust.instanceMatrix.needsUpdate = true;
        lights.forEach(({ m, g }, i) => { const k = smooth(lit * (lights.length + 1.5) - i * 1.05); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.01, k)); g.material.uniforms.amt.value = k * (0.75 + 0.12 * Math.sin(idle * 2.4 + i * 1.7)); });
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
