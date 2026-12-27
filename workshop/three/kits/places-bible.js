// Places of the Bible and the early Church, used again and again (his plan, Dec 19, 2026). Loaded after core.js.
// Code-made (places: his rule allows that; the people are his). Homes and rooms of long ago are small and rough.
//   SETS["upper-room"]    the upper room in Jerusalem: stone walls, arched windows, hanging oil lamps, big jars, a low
//                         table with bread and the cup. Options: `night` (default true), `table: false` (Pentecost).
//                         Marks: jesus, a1…a12 (round the table), mary, s1…s12 (standing together). Shots: wide, table,
//                         cup, group. Parts: `room.fire` (a flame over each one standing, and Mary), `room.wind`.
//   SETS["calvary"]       the hill outside Jerusalem with three crosses, and the garden tomb cut in the rock beside it.
//                         Options: `time` (dusk, dawn), `crosses: false`. Marks: cross-jesus, cross-left, cross-right, mary, john, woman-1, woman-2,
//                         tomb-front, tomb-side, angel, risen, garden. Shots: wide, cross, tomb, garden.
//                         Part `tomb.stone` rolls the stone away and light shines out.
//   SETS["galilee"]       a green hillside over the Sea of Galilee, with a fishing boat pulled up on the shore, a net, baskets of fish and bread.
//                         Marks: jesus (on the rise), c1…c10 (the crowd, in rows), shore-1…shore-4, boat. Shots: wide,
//                         jesus, crowd, shore, boat, pair (the two at walk-1 and walk-2). Marks also: walk-1, walk-2.
//   SETS["eden"]          the garden of Eden: trees, flowers, a river, the fruit tree in the middle. Marks: adam, eve,
//                         walk-a, walk-b. Shots: wide, pair, tree.
//   SETS["wilderness"]    desert under a mountain, tents, stones. Option `night` (stars). Marks: one, two, three,
//                         tent, mount. Option `mount`: peak (default, his pick), range, crags. Option `rock`: sand (default), snow, green, blue, gray. Shots: wide, close, sky, mount, foot. Part `mount.fire` (fire and cloud on the top). A little dust blows across.
//   SETS["roman-street"]  a street in a Roman city: paving, houses with tile roofs, a columned porch with steps, a
//                         fountain, a market stall, an arch at the end. Option `night`. Marks: speaker (on the steps),
//                         c1…c8 (listeners), walk-a, walk-b, stall, fountain, arch. Shots: wide, steps, crowd, arch.
(function (root) {
  "use strict";
  const { SETS, Vox } = root.LessonCore;
  const hash = (i, j) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663)) >>> 0) % 1000) / 1000;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
    m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  // one light from nearly overhead with a set shadow camera: whole shadows (docs/lesson-fixes.md)
  const sun = (THREE, scene, color, power, at, to, r = 8) => {
    const key = new THREE.DirectionalLight(color, power); key.position.set(...at); key.target.position.set(...to); scene.add(key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 24 }); key.shadow.bias = -0.002; key.shadow.normalBias = 0.03;
    scene.add(key); return key;
  };
  const fire = (THREE, box, x, y, z) => box(0.03, 0.06, 0.03, "#ffb347", x, y, z, { cast: false, emissive: new THREE.Color("#ff9a2a") });
  const olive = (box, x, z, s = 1) => {
    box(0.24 * s, 1.1 * s, 0.24 * s, "#6a5438", x, 0.55 * s, z); box(0.14 * s, 0.5 * s, 0.14 * s, "#6a5438", x + 0.14 * s, 1.2 * s, z + 0.04);
    for (const [dx, dy, dz, k] of [[0, 1.6, 0, 1.2], [-0.5, 1.4, 0.1, 0.8], [0.5, 1.45, -0.1, 0.9], [0.1, 1.95, 0, 0.7]]) box(k * s, k * 0.55 * s, k * s, dy > 1.8 ? "#7a9060" : "#6a8052", x + dx * s, dy * s, z + dz * s);
  };
  const stars = (THREE, scene, n, z0 = -20) => { const m = new THREE.MeshBasicMaterial({ color: "#fff6d8" }); for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), m); s.position.set((hash(i, 21) - 0.5) * 46, 3.5 + hash(i, 22) * 10, z0 - hash(i, 23) * 3); s.scale.setScalar(0.6 + hash(i, 24) * 1.2); scene.add(s); } };
  const STONES = ["#b8a888", "#a89878", "#c4b494", "#9e8e70", "#b0a080"];

  // ───────── fine props: designed big (many small blocks), then shrunk down (his note, Dec 20, 2026) ─────────
  // LessonCore.fine.put(THREE, parent, kind, x, y, z, { size, ry }) sets one down, centered on x and z, standing on y.
  // Kinds: fish (his Convent Kitchen fish, copied from hub/public/js/food-voxels.js), bread, cup, bowl-herbs,
  // bowl-sauce, bowl-olives, jug, grapes, lamb, basket, basket-fish, basket-bread, net, boat.
  const FISH = {"size":[18,8,10],"pal":["#5aa6eb","#edf6ff","#58a2e6","#549ada","#e8f1fa","#569ee0","#f1fbff","#ffffff","#111827","#2f71ba","#5296d5","#e3ecf5","#dfe7f0","#2d6bb0","#7cc0f5","#2e6eb5","#2c69ac","#3074be","#4285cc","#1e3a6d","#3b82c4","#60a5fa","#93c5fd"],"s":"133012411342144313532234233524322244234324422254235524523226332734283131323433333435353932443343344a4124422b432244254529413c4236433544334539414b424143434445454d521c531e541051245224532e5425552d513b523653325435553f514c524b534254435549525b535a5450621e6310641e6126622e6320642e652f60316131623b63336435653g663f614b624463456442654g625b635a64537216731e741a712b7221732e7425752f703b713b723b73327433753d763h714b724c7345744a7549725b73537455821e831a841e812b822e8322842e852h80318131823c83358433853d863d81468244834a8442854h825b83528452921b931e941a9124922b932e9422952h9131923b93359433953d914c924493429442954g925693559450a12ba22ea32aa42ea52da131a236a333a433a539a14ba246a343a445a54fb221b32eb422b134b231b333b435b53fb241b345b443c231c332c433c241c340c440c25cc353c455d333d244d343d445d355023i033i043i024i034i044i411j421j431j441j416j426j436j446j33673468664k764k864k874l974la74k774l784l884l984l894m520m620m720m527m627m727me23ke33ke43ke24ke34ke44kf135f235f335f435f535f145f245f345f445f545g03fg13fg23fg04fg14fg24fg43fg53fg63fg44fg54fg64fh03lh13lh04lh14lh53lh63lh54lh64l"};
  const h3 = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;
  const tex = (hex, amt = 0.07) => (x, y, z) => { const n = parseInt(hex.slice(1), 16), k = 1 + (Math.round((h3(x, y, z) - 0.5) * 4) / 2) * amt, ch = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return "#" + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255); };
  const disc = (v, y, r, c, ring = 0, cx = 0, cz = 0) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = x * x + z * z; if (d <= r * r + r * 0.8 && (!ring || d > (r - ring) * (r - ring) + (r - ring) * 0.8)) v.set(cx + x, y, cz + z, c); } };
  const fishInto = (v, ox, oy, oz, flip = false) => { for (let i = 0; i < FISH.s.length; i += 4) { const [x, y, z, c] = [0, 1, 2, 3].map((k) => parseInt(FISH.s[i + k], 36)); v.set(ox + (flip ? 17 - x : x), oy + y, oz + z, FISH.pal[c]); } };
  const basketInto = (v, r = 7, h = 8) => {
    disc(v, 0, r - 2, tex("#a88040"));
    for (let y = 1; y <= h; y++) { const rr = r - 2 + Math.round(2 * y / h); for (let x = -rr; x <= rr; x++) for (let z = -rr; z <= rr; z++) { const d = x * x + z * z; if (d <= rr * rr + rr * 0.8 && d > (rr - 1) * (rr - 1) + (rr - 1) * 0.8) v.set(x, y, z, y === h ? "#8a6430" : ((Math.floor((Math.atan2(z, x) + Math.PI) * 10 / Math.PI) + y) & 1 ? tex("#d0a868", 0.05)(x, y, z) : tex("#a47c40", 0.05)(x, y, z))); } }
    for (const y of [3, 6]) for (let x = -r - 1; x <= r + 1; x++) for (let z = -r - 1; z <= r + 1; z++) if (v.m.has(`${x},${y},${z}`)) v.set(x, y, z, "#8a6430");
  };
  const breadInto = (v, ox, oy, oz, r = 7) => { [r, r, r - 1, r - 3].forEach((rr, y) => disc(v, oy + y, rr, tex(y === 0 ? "#a87038" : y === 3 ? "#dcae64" : "#c8904a"), 0, ox, oz)); for (let k = -r + 4; k <= r - 4; k++) { v.set(ox + k, oy + 3, oz, "#a8743a"); v.set(ox, oy + 3, oz + k, "#a8743a"); } };
  const MODELS = {
    fish(v) { fishInto(v, 0, 0, 0); },
    bread(v) { breadInto(v, 0, 0, 0); },
    cup(v) { const g = tex("#d0a440", 0.06); disc(v, 0, 3, g); disc(v, 1, 2, g); for (const y of [2, 3, 4]) disc(v, y, y === 3 ? 2 : 1, g); disc(v, 5, 2, g); disc(v, 6, 3, g); for (const y of [7, 8, 9, 10]) disc(v, y, 3, g, 1); disc(v, 9, 2, "#6a1420"); v.set(0, 9, 0, "#8a2030"); },
    "bowl-herbs"(v) { bowl(v, "#a8623a"); disc(v, 2, 3, (x, y, z) => ["#3f8a3e", "#2f7334", "#5aa050"][Math.floor(h3(x, y, z) * 3)]); for (const [x, z] of [[-1, 0], [1, 1], [0, -2]]) v.set(x, 3, z, "#4f9a48"); },
    "bowl-sauce"(v) { bowl(v, "#c8a878"); disc(v, 2, 3, tex("#7a3a22", 0.1)); },
    "bowl-olives"(v) { bowl(v, "#8a4a2a"); disc(v, 2, 3, (x, y, z) => ((x + z) & 1 ? "#3a4a24" : "#2a2a20")); for (const [x, z] of [[-1, -1], [1, 0], [0, 2]]) v.set(x, 3, z, "#4a5a2a"); },
    jug(v) { const c = tex("#a8623a"); [3, 3, 4, 4, 4, 4, 3, 2, 2].forEach((r, y) => disc(v, y, r, y === 4 ? "#8a4a2a" : c)); disc(v, 9, 3, c, 1); v.set(-3, 9, 0, "#a8623a"); v.set(-4, 9, 0, "#a8623a"); for (let y = 4; y <= 8; y++) v.set(5 + (y > 4 && y < 8 ? 1 : 0), y, 0, "#8a4a2a"); v.set(4, 8, 0, "#8a4a2a"); },
    grapes(v) { disc(v, 0, 5, tex("#e8dcc0", 0.04)); const p = (x, y, z) => ["#5a2a6a", "#6a3a7a", "#4a1e5a"][Math.floor(h3(x, y, z) * 3)]; for (let x = -3; x <= 3; x++) for (let z = -2; z <= 2; z++) { const t = Math.abs(x) + Math.abs(z); if (t <= 4) v.set(x, 1, z, p); if (t <= 2) v.set(x, 2, z, p); } v.set(-3, 2, 0, "#6a4a2a"); v.set(-4, 2, 0, "#6a4a2a"); v.set(-3, 2, 1, "#4f8a44"); v.set(-3, 2, 2, "#4f8a44"); v.set(-2, 2, 2, "#4f8a44"); },
    lamb(v) { for (let x = -8; x <= 8; x++) for (let z = -5; z <= 5; z++) if (x * x / 64 + z * z / 25 <= 1.06) v.set(x, 0, z, tex("#d8c8a8", 0.04)); for (let x = -5; x <= 5; x++) for (let z = -3; z <= 3; z++) for (let y = 1; y <= 3; y++) if (x * x / 25 + z * z / 9 + (y - 1) * (y - 1) / 6 <= 1.05) v.set(x, y, z, tex(y === 3 ? "#9a5a2a" : "#8a4a22", 0.1)); for (const [x, z] of [[-7, 0], [6, 3], [6, -3], [-6, -3]]) v.set(x, 1, z, "#4f8a44"); v.set(6, 2, 0, "#e8dcc0"); v.set(7, 2, 0, "#e8dcc0"); },
    basket(v) { basketInto(v); },
    "basket-fish"(v) { basketInto(v); disc(v, 6, 6, tex("#8aa0b0", 0.1)); fishInto(v, -9, 5, -6); fishInto(v, -8, 6, -1, true); fishInto(v, -9, 7, -4); },
    "basket-bread"(v) { basketInto(v); disc(v, 5, 6, tex("#e8dcc0", 0.04)); breadInto(v, -2, 6, -2, 5); breadInto(v, 3, 6, 2, 5); breadInto(v, 1, 8, -1, 5); },
    net(v) { for (let x = 0; x < 30; x++) for (let z = 0; z < 20; z++) { const edge = h3(x, 0, z) < 0.04 || Math.hypot(x - 15, (z - 10) * 1.4) > 15 + Math.sin(x * 0.9) * 1.5; if (edge) continue; if ((x + z) % 4 === 0 || (x - z + 40) % 4 === 0) v.set(x, 0, z, tex("#8a7a5a", 0.12)); }
      for (let x = 18; x < 28; x++) for (let z = 4; z < 14; z++) for (let y = 1; y <= 3; y++) if (Math.hypot(x - 23, z - 9) < 5.5 - y * 1.5 && (x + y + z) % 2 === 0) v.set(x, y, z, tex("#7a6a4c", 0.12));
      for (let k = 0; k < 9; k++) { const a = k * 0.7, x = Math.round(15 + Math.cos(a) * 13), z = Math.round(10 + Math.sin(a) * 9); v.set(x, 0, z, "#c8a878"); v.set(x, 1, z, "#c8a878"); v.set(x + 1, 0, z, "#b89868"); } },
    boat(v) {
      const L = 32, W = 11, H = 11, keel = (x) => Math.round(5 * Math.abs(x / L) ** 3), wide = (x) => W * (1 - Math.abs(x / L) ** 2.6);
      const inside = (x, y, z) => { if (Math.abs(x) > L || y > H) return false; const y0 = keel(x); if (y < y0) return false; return Math.abs(z) <= wide(x) * (0.45 + 0.55 * ((y - y0 + 1) / (H - y0 + 1)) ** 0.6); };
      const wood = [tex("#8a5a32"), tex("#7a4e2c"), tex("#94643a")];
      for (let x = -L; x <= L; x++) for (let y = 0; y <= H; y++) for (let z = -W; z <= W; z++) {
        if (!inside(x, y, z)) continue;
        const shell = !inside(x - 1, y, z) || !inside(x + 1, y, z) || !inside(x, y - 1, z) || !inside(x, y, z - 1) || !inside(x, y, z + 1);
        if (shell) v.set(x, y, z, y === H ? "#4a2c14" : (x + 400) % 8 === 0 ? "#5e3a1e" : wood[y % 3](x, y, z));
        else if (y === keel(x) + 1) v.set(x, y, z, (z + 40) % 3 === 0 ? "#6a4426" : tex("#a07848")(x, y, z));          // the floor boards
        else if (Math.abs(x) > L * 0.72 && y === H - 1) v.set(x, y, z, (x + 40) % 2 ? "#8a5a32" : "#7a4e2c");            // decks at the bow and the stern
      }
      for (const s of [-1, 1]) for (let y = 3; y <= H + 5; y++) { v.set(s * L, y, 0, "#4a2c14"); if (y > H) v.set(s * (L - 1), y, 0, "#5e3a1e"); }   // stem and stern posts
      for (const x of [-15, 1, 15]) for (let z = -W; z <= W; z++) for (let dx = 0; dx < 3; dx++) if (inside(x + dx, H - 3, z)) v.set(x + dx, H - 3, z, tex("#a87848"));   // the benches
      for (let y = 1; y <= H + 34; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) v.set(-4 + a, y, b, y % 9 === 0 ? "#4a2c14" : "#6a4426");                    // the mast
      for (let x = -22; x <= 14; x++) { for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) v.set(x, H + 29 + a, b, "#5e3a1e");                                             // the yard, the sail rolled up on it
        if (x > -21 && x < 13) for (let a = -2; a <= 1; a++) for (let b = -1; b <= 2; b++) if (!(a === -2 && (b === -1 || b === 2)) && !(a > -1 && b >= 0 && b <= 1)) v.set(x, H + 28 + a, b, (x + 40) % 6 === 0 ? "#8a6a3a" : tex("#ece0c4", 0.05)(x, a, b)); }
      for (const [x0, s] of [[-4, -1], [-2, 1]]) {                                                                                                                              // ropes from the top of the mast, tied to the bow and the stern posts (his note, Dec 26: they stopped in the air)
        const x1 = s * (L - 1), y0 = H + 33, y1 = H + 5, n = 2 * Math.abs(x1 - x0); let px = x0, py = y0;
        for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); if (x !== px && y !== py) v.set(px, y, 0, "#a89068"); v.set(x, y, 0, "#b8a078"); px = x; py = y; }
        for (const y of [H + 2, H + 3, H + 4]) for (const [a, b] of [[-1, 0], [2, 0], [0, -1], [1, -1], [0, 1], [1, 1]]) v.set((s > 0 ? L - 1 : -L) + a, y, b, y === H + 3 ? "#a89068" : "#c8b088");   // wound round the post
      }
      for (let k = 0; k < 16; k++) { const x = L - 6 + Math.round(k * 0.6), y = H + 2 - k, z = W - 5 + Math.round(k * 0.3); v.set(x, y, z, "#6a4426"); if (k > 10) { v.set(x, y, z + 1, "#6a4426"); v.set(x, y, z - 1, "#6a4426"); } }   // the steering oar
      for (const z of [-4, 5]) for (let x = -20; x <= 12; x++) { v.set(x, H - 2, z, "#b08a58"); if (x < -15) v.set(x, H - 2, z + 1, "#b08a58"); }                              // two oars laid on the benches
      disc(v, keel(20) + 2, 3, "#c8b088", 1, 20, 0); disc(v, keel(20) + 3, 3, "#b8a078", 1, 20, 0); disc(v, keel(20) + 2, 1, "#c8b088", 0, 20, 0);                             // a coil of rope
      for (let x = -12; x <= -7; x++) for (let z = -3; z <= 3; z++) for (let y = 2; y <= 4; y++) if ((x + y + z + 60) % 2 === 0 && Math.abs(z) < 5 - y) v.set(x, y + 1, z, tex("#7a6a4c", 0.12));   // a net heaped inside
    },
  };
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), ch = (q) => Math.max(0, Math.min(255, Math.round(q * k))).toString(16).padStart(2, "0"); return "#" + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255); };
  function bowl(v, color) { const c = tex(color); disc(v, 0, 2, c); disc(v, 1, 3, c); disc(v, 2, 4, c, 1); disc(v, 3, 4, shade(color, 0.8), 1); }
  const fineCache = new Map();
  const fine = {
    kinds: Object.keys(MODELS),
    model(kind) { const v = new Vox(); MODELS[kind](v); return v; },       // its voxels, for a lesson's own .vox file
    put(THREE, parent, kind, x, y, z, { size = 0.02, ry = 0, rz = 0 } = {}) {
      if (!fineCache.has(kind)) { const v = new Vox(); MODELS[kind](v); let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const c of v.m.values()) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], c[i]); b[i] = Math.max(b[i], c[i]); } fineCache.set(kind, [v, a, b]); }
      const [v, a, b] = fineCache.get(kind), m = v.mesh(THREE, size), g = new THREE.Group();
      m.position.set(-(a[0] + b[0] + 1) / 2 * size, -a[1] * size, -(a[2] + b[2] + 1) / 2 * size); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; g.rotation.z = rz; parent.add(g); return g;
    },
  };
  root.LessonCore.fine = fine;

  // ───────── the upper room ─────────
  SETS["upper-room"] = function (THREE, scene, opts = {}) {
    const night = opts.night !== false, table = opts.table !== false, LAMP = night ? 0.75 : 0.25;
    scene.background = new THREE.Color(night ? "#0c1230" : "#a8cdee");
    const box = boxer(THREE, scene), HX = 5.4, WZ = -2.6, H = 2.9, WALL = "#c8b490", WALL2 = "#b8a480";
    for (let i = -6; i < 6; i++) for (let j = -3; j < 4; j++) box(0.9, 0.1, 0.9, (i + j) & 1 ? "#a89474" : "#9c8868", i * 0.9 + 0.45, -0.05, j * 0.9 + 0.2, { cast: false });   // flagstones
    // the back wall with three arched windows (real openings), and the side walls: walls take no shadows
    const wins = [-3.3, 0, 3.3], WW = 0.7, S0 = 1.2, S1 = 2.2;
    let x0 = -HX - 0.15;
    for (const wx of [...wins, null]) { const x1 = wx === null ? HX + 0.15 : wx - WW / 2; box(x1 - x0, H, 0.3, WALL, (x0 + x1) / 2, H / 2, WZ, { recv: false }); if (wx !== null) x0 = wx + WW / 2; }
    for (const wx of wins) {
      box(WW, S0, 0.3, WALL, wx, S0 / 2, WZ, { recv: false }); box(WW, H - S1, 0.3, WALL, wx, (H + S1) / 2, WZ, { recv: false });
      for (const sx of [-1, 1]) box(0.16, 0.16, 0.3, WALL, wx + sx * (WW / 2 - 0.08), S1 - 0.08, WZ + 0.001, { recv: false });   // the arch's corners
      box(WW + 0.16, 0.07, 0.36, WALL2, wx, S0 + 0.035, WZ + 0.01, { recv: false });
      if (night) box(0.2, 0.2, 0.05, "#eef0ff", wx + 0.1, S1 - 0.35, WZ - 6, { cast: false, recv: false, emissive: new THREE.Color("#eef0ff"), emissiveIntensity: wx === 0 ? 1 : 0 }).visible = wx === 0;   // the Passover moon
    }
    box(0.3, H, 6.6, WALL2, -HX - 0.15, H / 2, 0.6, { recv: false }); box(0.3, H, 6.6, WALL2, HX + 0.15, H / 2, 0.6, { recv: false });
    for (let i = 0; i < 90; i++) { const w = 0.24 + hash(i, 51) * 0.3, h = 0.14 + hash(i, 52) * 0.14, x = -HX + 0.2 + hash(i, 53) * (2 * HX - 0.4), y = 0.1 + hash(i, 54) * (H - 0.3); if (wins.some((wx) => Math.abs(x - wx) < WW / 2 + 0.3 && y > S0 - 0.2 && y < S1 + 0.2)) continue; box(w, h, 0.06, STONES[i % 5], x, y, WZ + 0.16 + hash(i, 55) * 0.02, { cast: false, recv: false }); }
    for (let i = 0; i < 7; i++) box(2 * HX, 0.16, 0.18, i % 2 ? "#5e3a1e" : "#6a4a2a", 0, H - 0.08, -2.2 + i * 0.9, { cast: false, recv: false });   // roof beams
    box(2 * HX + 0.3, 0.1, 6.6, "#8a7a5a", 0, H + 0.05, 0.6, { cast: false, recv: false });
    // Jerusalem outside the windows: flat roofs, domes, stairs, a palm; dark blue with lit windows by night (the windows showed one flat color)
    { const L = root.LessonCore.voxels.fineLayer(0.1), P = (q, i) => q[Math.floor(hash(i, 7) * q.length)], CC = night ? ["#3c4270", "#353a64", "#444a7a", "#2f345c"] : ["#e0cca4", "#d4be94", "#e8d6b2", "#c9b288"];
      for (let i = 0; i < 26; i++) { const x = -9.5 + i * 0.76, w = 0.7 + hash(i, 61) * 0.7, h = 1.5 + hash(i, 62) * 0.5 + (i % 6 === 4 ? 0.25 : 0), z = -7.4 - (i % 3) * 0.8, c = P(CC, i); L.box(x, 0.4, z, x + w, h, z + 0.6, (a, b, d) => (hash(a >> 2, (b >> 1) * 7 + d) > 0.8 ? CC[(i + 1) % 4] : c)); L.box(x - 0.1, h, z, x + w + 0.1, h + 0.1, z + 0.7, CC[(i + 2) % 4]);
        if (i % 6 === 4) L.ball(x + w / 2, h + 0.1, z + 0.3, 0.4, 0.36, 0.3, night ? "#4a5080" : "#cfa86a"); L.box(x + w * 0.4, h - 0.5, z + 0.6, x + w * 0.4 + 0.2, h - 0.2, z + 0.7, night ? (i % 3 ? "#ffcf70" : "#23284a") : "#8a7048"); }
      const m = L.mesh(THREE, { cast: false, recv: false }); m.material = new THREE.MeshBasicMaterial({ vertexColors: true }); m.userData.land = m.userData.ignoreBounds = true; scene.add(m);
      if (night) for (let i = 0; i < 40; i++) box(0.05, 0.05, 0.05, "#fff6d0", -9 + hash(i, 63) * 18, 1.9 + hash(i, 64) * 2.6, -10.5, { cast: false, recv: false, emissive: new THREE.Color("#fff0b0") });
      else for (const [x, y, k] of [[-5.6, 2.9, 1], [0.9, 3.05, 1.2], [5.2, 2.85, 0.9]]) { const C = root.LessonCore.voxels.fineLayer(0.1); C.ball(0, 0, 0, 0.8 * k, 0.24 * k, 0.2, "#ffffff"); C.ball(0.4 * k, 0.16, 0, 0.45 * k, 0.24 * k, 0.2, "#ffffff"); const q = C.mesh(THREE, { cast: false, recv: false, under: true, mat: { emissive: new THREE.Color("#8a94a0") } }); q.position.set(x, y, -10.5); q.userData.land = q.userData.ignoreBounds = true; scene.add(q); } }
    // hanging oil lamps, tall jars, a basin and towel by the door side, a bench along the wall
    const flames = [], lamps = [];
    for (const [x, z] of [[-2.6, -0.5], [2.6, -0.5], [0, -1.7]]) {
      box(0.02, 0.7, 0.02, "#3a3028", x, H - 0.45, z, { cast: false }); box(0.2, 0.06, 0.14, "#a8623a", x, H - 0.83, z, { cast: false });
      flames.push(fire(THREE, box, x + 0.07, H - 0.77, z));
      const l = new THREE.PointLight("#ffc880", LAMP, 7, 1.4); l.position.set(x, H - 1.0, z); scene.add(l); lamps.push(l);
    }
    for (const [x, s] of [[-4.9, 1], [-4.4, 0.8], [4.9, 0.9]]) { box(0.36 * s, 0.6 * s, 0.36 * s, "#a8623a", x, 0.3 * s, -2.1); box(0.22 * s, 0.12 * s, 0.22 * s, "#8a4a2a", x, 0.66 * s, -2.1); }
    box(0.4, 0.12, 0.4, "#b87a4a", 4.8, 0.06, 1.6); box(0.3, 0.02, 0.3, "#5a8ab0", 4.8, 0.125, 1.6, { cast: false }); box(0.3, 0.04, 0.2, "#f0e8d8", 4.8, 0.02, 2.05, { cast: false, ry: 0.3 });   // the basin and the towel
    box(0.4, 0.36, 2.2, "#7a5a3a", -5.05, 0.18, 1.8); box(0.42, 0.04, 2.2, "#a8584a", -5.05, 0.38, 1.8, { cast: false });
    // the low table with bread, the cup, bowls; cushions round it
    if (table) {
      box(8.2, 0.07, 0.9, "#7a4e2c", 0, 0.34, -0.5); for (const [dx, dz] of [[-4.0, -0.38], [4.0, -0.38], [-4.0, 0.38], [4.0, 0.38], [-1.4, -0.38], [-1.4, 0.38], [1.4, -0.38], [1.4, 0.38]]) box(0.09, 0.31, 0.09, "#5e3a1e", dx, 0.155, -0.5 + dz);
      box(7.8, 0.012, 0.6, "#f0e8d8", 0, 0.381, -0.5, { cast: false });
      const T = 0.387, put = (kind, x, z, o) => fine.put(THREE, scene, kind, x, T, z, o);
      put("cup", 0, -0.42, { size: 0.022 });
      [[-0.65, -0.5], [0.7, -0.42], [-1.95, -0.45], [2.0, -0.52], [-3.25, -0.5], [3.25, -0.45]].forEach(([x, z], i) => put("bread", x, z, { size: 0.018, ry: i }));
      [[-1.3, -0.6], [1.35, -0.6], [-2.6, -0.4], [2.65, -0.4], [-3.75, -0.5], [3.75, -0.55]].forEach(([x, z], i) => put(["bowl-herbs", "bowl-sauce", "bowl-olives"][i % 3], x, z, { size: 0.018 }));
      put("lamb", 0.05, -0.72, { size: 0.016 }); put("jug", -1.0, -0.72, { size: 0.02, ry: 0.6 }); put("jug", 2.3, -0.72, { size: 0.02, ry: 2.4 }); put("grapes", 1.0, -0.74, { size: 0.016 }); put("grapes", -2.9, -0.72, { size: 0.016, ry: 2 });
    }
    box(3.4, 0.012, 1.6, "#8a4a3a", 0, 0.006, 1.6, { cast: false });
    scene.add(new THREE.HemisphereLight(night ? "#b8b4e0" : "#fff2dc", "#6a5a48", night ? 0.6 : 0.8));
    const fill = new THREE.PointLight("#ffd8a8", 0.5, 8, 1.3); fill.position.set(0, 2.0, 3.4); scene.add(fill);
    sun(THREE, scene, night ? "#ffd8a8" : "#fff0d0", night ? 0.28 : 0.42, [0.5, 8, 2.4], [0, 0, -0.4], 7);
    // Pentecost: a tongue of fire over each one, and a rushing wind
    const standing = Array.from({ length: 12 }, (_, i) => i < 6 ? [-3.5 + i * 1.4, -1.5] : [[-4.2, -2.8, -1.4, 1.4, 2.8, 4.2][i - 6], -0.1]);   // two rows, all facing us
    const maryAt = [0, 0.1];
    const fmat = new THREE.MeshBasicMaterial({ color: "#ff9a2a", transparent: true, opacity: 0 }), fmat2 = new THREE.MeshBasicMaterial({ color: "#ffe08a", transparent: true, opacity: 0 });
    const tongues = [...standing, maryAt].map(([x, z]) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12), fmat), b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.07), fmat2); b.position.y = 0.12; g.add(a, b); g.position.set(x, 1.55, z); scene.add(g); return g; });
    const pl = new THREE.PointLight("#ffb060", 0, 10, 1.2); pl.position.set(0, 2.0, 0); scene.add(pl);
    const wmat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 });
    const gusts = Array.from({ length: 18 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5 + hash(i, 81) * 0.5, 0.02, 0.02), wmat); scene.add(m); return m; });
    let fk = 0, wk = 0;
    return {
      marks: {
        jesus: { pos: [0, 0, -1.55], face: 0 },                             // behind the table, in the middle
        ...Object.fromEntries([-3.9, -2.6, -1.3, 1.3, 2.6, 3.9].map((x, i) => [`a${i + 1}`, { pos: [x, 0, -1.55], face: 0 }])),   // a1…a6 beside him
        a7: { pos: [-4.75, 0, -0.5], face: Math.PI / 2 }, a8: { pos: [4.75, 0, -0.5], face: -Math.PI / 2 },                     // at the two ends
        ...Object.fromEntries([-3.3, -2.0, 2.0, 3.3].map((x, i) => [`a${i + 9}`, { pos: [x, 0, 0.8], face: Math.PI }])),         // a9…a12 on the near side, backs to us, the middle left open
        mary: { pos: [maryAt[0], 0, maryAt[1]], face: 0 },
        ...Object.fromEntries(standing.map(([x, z], i) => [`s${i + 1}`, { pos: [x, 0, z], face: 0 }])),
      },
      solids: [...(table ? [[0, -0.5, 8.2, 0.9, 0.4]] : []), [-5.05, 1.8, 0.4, 2.2, 0.4], [0, WZ, 2 * HX, 0.3, H]],
      solidNames: [...(table ? ["the table"] : []), "the bench", "the wall"],
      shots: {
        wide: { pos: [0.3, 2.5, 6.6], look: [0, 0.8, -1.0] },
        table: { pos: [0.2, 1.7, 3.2], look: [0, 0.7, -1.0] },
        cup: { pos: [0.5, 1.15, 1.5], look: [0, 0.55, -0.7] },
        group: { pos: [0.3, 2.7, 6.2], look: [0, 0.9, -0.6] },
      },
      parts: { "room.fire": { fade: 1.6, set(k) { fk = k; } }, "room.wind": { fade: 1.0, set(k) { wk = k; } } },
      tick(t, idle) {
        flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 10 + i * 2) * 0.2; }); lamps.forEach((l, i) => { l.intensity = LAMP + Math.sin(idle * 8 + i) * 0.04; });
        fmat.opacity = fk * 0.95; fmat2.opacity = fk; pl.intensity = fk * 0.35;
        tongues.forEach((g, i) => { g.visible = fk > 0.01; g.scale.set(1, (0.4 + 0.6 * fk) * (1 + Math.sin(idle * 9 + i * 1.7) * 0.18), 1); g.rotation.y = idle * 1.5 + i; g.position.y = 1.5 + 0.08 * fk; });
        wmat.opacity = wk * 0.35;
        gusts.forEach((m, i) => { m.visible = wk > 0.01; const p = (idle * (0.5 + hash(i, 82) * 0.5) + hash(i, 83)) % 1; m.position.set(-4 + p * 8, 0.6 + hash(i, 84) * 1.9, -2.0 + hash(i, 85) * 3.6); });
      },
    };
  };

  // ───────── the garden by Calvary in small blocks: rough rock, a stone path, grass, lilies, olive trees, Jerusalem far off ─────────
  const { fineLayer, aside, pick, oliveVox } = root.LessonCore.voxels;
  const gardenByTheHill = (THREE, scene, dawn, hx, hz, tx) => {
    const mat = dawn ? {} : { color: new THREE.Color("#a894b0") };      // dusk on Good Friday
    const V = 0.1, G = fineLayer(V), F = fineLayer(0.04), S = fineLayer(0.08), R = fineLayer(0.1), C = fineLayer(0.3), pickOf = (L, k) => L[Math.floor(k * L.length) % L.length];
    const way = (z) => 0.35 + 2.65 * Math.pow(Math.max(0, Math.min(1, (3.4 - z) / 5.0)), 1.25), path = (x, z) => z > -1.75 && z < 5.6 && Math.abs(x - way(z)) < 0.62;
    const hill = (x, z) => x < 0.75 && z < -0.35, rock = (x, z) => x > 0.7 && x < 5.3 && z < -1.6;
    for (let i = -80; i < 95; i++) for (let k = -60; k < 60; k++) {                                       // the ground: grass that thins out toward the hill of the cross
      const x = (i + 0.5) * V, z = (k + 0.5) * V, green = Math.min(1, Math.max(0, (x + 2.6) / 2.6)) * 0.9 + 0.1; if (hill(x, z)) continue;
      G.set(i, -1, k, hash(i >> 1, k >> 1, 5) < green ? pickOf(["#8aa05a", "#7f9852", "#94a862", "#768e4c"], hash(i >> 2, k >> 2, 6)) : pickOf(["#b0a06e", "#a89866", "#b8a878"], hash(i >> 2, k >> 2, 7)));
    }
    for (let i = -20; i < 60; i++) for (let k = -22; k < 70; k++) {
      const x = (i + 0.5) * 0.08, z = (k + 0.5) * 0.08; if (!path(x, z) || (Math.abs(x - way(z)) > 0.5 && hash(i >> 1, k >> 1, 4) < 0.5)) continue;
      const o = Math.floor(i / 5) % 2 ? 3 : 0, u = ((i % 5) + 5) % 5, w = (((k + o) % 6) + 6) % 6; if (!u || !w) continue; S.set(i, 0, k, pickOf(["#b8a684", "#ac9a78", "#c2b08e", "#a29070"], hash(Math.floor(i / 5), Math.floor((k + o) / 6), 5)));
    }
    const feet = [[0, 1.1], [2.6, 1.2], [1.9, -0.3], [0.6, -0.6], [4.75, -1.25], [2.0, -0.95], [1.15, -0.1], [0.25, 0.7], [4.45, -0.75], [2.1, 0.35], [0.3, 0.1]], free = (x, z) => !path(x, z) && !hill(x, z) && !rock(x, z) && !feet.some(([p, q]) => Math.hypot(x - p, z - q) < 0.5);
    for (let i = 0; i < 620; i++) { const x = -3.6 + hash(i, 1, 9) * 11, z = -1.6 + hash(i, 2, 9) * 6.2; if (!free(x, z) || (x < -1 && i % 3)) continue; const h = 0.07 + hash(i, 3, 9) * 0.12, c = ["#6a8c48", "#5c7e3e", "#789a52"][i % 3]; F.box(x, 0, z, x + 0.03, h, z + 0.03, c); F.box(x + 0.05, 0, z + 0.03, x + 0.08, h * 0.7, z + 0.06, c); }
    [[4.3, 0.2, "#fbf8ee"], [5.6, 0.7, "#e8788a"], [3.6, 1.7, "#f4c84a"], [-1.7, 1.9, "#fbf8ee"], [4.9, 2.2, "#b98ad0"], [-2.7, 0.8, "#e8788a"], [2.7, 2.9, "#fbf8ee"], [-0.9, 3.0, "#f4c84a"], [6.4, -0.6, "#fbf8ee"]].forEach(([fx, fz, c], n) => {   // drifts of lilies and spring flowers
      for (let i = 0; i < 13; i++) { const a = hash(i, n, 1) * 6.28, q = Math.sqrt(hash(i, n, 2)) * 0.7, x = fx + Math.cos(a) * q, z = fz + Math.sin(a) * q * 0.7, h = 0.14 + hash(i, n, 3) * 0.14; if (!free(x, z)) continue; F.box(x, 0, z, x + 0.03, h, z + 0.03, "#5c7e3e"); F.box(x - 0.04, h, z - 0.04, x + 0.08, h + 0.04, z + 0.08, c); F.box(x, h + 0.04, z, x + 0.04, h + 0.08, z + 0.04, "#f0c040"); }
    });
    const face = -2.2, RK = ["#9a8e7a", "#8f836f", "#a59984", "#877b67", "#ada18c"];               // rough rock on the face of the tomb, green in its cracks, bushes on top
    for (let i = 8; i < 52; i++) for (let j = 0; j < 24; j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V; if (Math.abs(x - tx) < 0.78 && y < 1.55) continue; const d = hash(i >> 2, j >> 1, 11) < 0.45 ? 0 : 1, c = hash(i >> 1, j, 12) < 0.05 ? "#7a9050" : pickOf(RK, hash(i >> 2, j >> 1, 13)); if (d) R.set(i, j, Math.round(face / V), c); }
    for (const [x, y, z, q] of [[1.3, 2.4, -2.7, 0.3], [4.7, 2.4, -2.8, 0.34], [2.1, 2.85, -2.9, 0.24], [4.1, 2.85, -3.1, 0.26]]) R.ball(x, y + q * 0.4, z, q, q * 0.7, q, (p, r, s) => pickOf(["#7a9050", "#6c8446", "#88a05c"], hash(p, r, s)), 0.2);
    for (let n = 0; n < 34; n++) { const x = -13 + n * 0.98 + hash(n, 1, 3) * 0.4, w = 0.6 + hash(n, 2, 3) * 0.9, h = 2.5 + hash(n, 3, 3) * 1.3 + (n % 9 === 4 ? 0.9 : 0), z = -14.5 - (n % 3) * 0.9, c = pickOf(["#dcc49c", "#d2b88e", "#e4cea8", "#c9ae86"], hash(n, 4, 3)); C.box(x, 0, z, x + w, h, z + 0.9, c); if (n % 9 === 4) C.ball(x + w / 2, h, z + 0.5, 0.6, 0.55, 0.5, "#cfa86a"); C.box(x + w * 0.3, h - 0.9, z + 0.9, x + w * 0.3 + 0.3, h - 0.6, z + 1.2, "#8a7258"); }   // the city behind the wall
    const flat = G.mesh(THREE, { cast: false, mat }), stones = S.mesh(THREE, { cast: false, mat }); flat.position.y = 0.004; stones.position.y = -0.05; scene.add(flat, stones, aside(F.mesh(THREE, { mat })), aside(R.mesh(THREE, { mat }))); if (dawn) scene.add(C.mesh(THREE, { cast: false }));
    [[5.7, -0.6, 5], [0.75, -4.7, 9], [6.6, -3.6, 13], [-5.9, -1.2, 17]].forEach(([x, z, s], i) => { const m = oliveVox(s).mesh(THREE, 0.075, { mat }); m.position.set(x, 0, z); m.rotation.y = i * 1.7; scene.add(m); });
    // the hill: broken rock that rises in ledges, level on top where the crosses stand
    const H = fineLayer(V), low = (x, z) => {
      const cell = (s, n) => hash(Math.floor(x / s + n), Math.floor(z / (s * 0.8) + n * 2), 21 + n), u = Math.min((hz + 2.45 - z + (cell(0.9, 0) - 0.5) * 0.7) / 2.2, (3.15 - Math.abs(x - hx - 0.15) + (cell(0.7, 1) - 0.5) * 0.6) / 1.0, (z - hz + 2.7) / 1.3); if (u <= 0) return -1;
      if (z < hz + 0.35 && z > hz - 1.4 && Math.abs(x - hx - 0.3) < 2.1) return 1.8;             // level round the crosses
      return Math.min(1.8, Math.max(0.1, Math.ceil(Math.min(1, u) * 4 + (cell(0.5, 3) - 0.5) * 1.1) * 0.42 + Math.round((cell(0.3, 4) - 0.5) * 3) * 0.1)); };
    for (let i = -62; i < 12; i++) for (let k = -66; k < -2; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V, y = Math.round(low(x, z) / V); if (y < 1) continue; for (let q = Math.max(0, y - 7); q < y; q++) H.set(i, q, k, y < 17 && q === y - 1 && hash(i, k, 24) < 0.07 ? "#8a9458" : pickOf(RK, hash(Math.floor((i + Math.floor(q / 3) * 2) / 5), Math.floor(q / 3), Math.floor(k / 4)))); }
    for (let i = 0; i < 26; i++) { const x = hx - 3 + hash(i, 4, 25) * 6.2, z = hz + 2.35 + hash(i, 5, 25) * 0.65, s = 0.08 + hash(i, 2, 25) * 0.13; H.ball(x, s * 0.5, z, s * 1.3, s, s, (p, q, r) => pickOf(RK, hash(p >> 1, q, r >> 1)), 0.25); }
    scene.add(aside(H.mesh(THREE, { mat }), -1));
  };
  /** The round stone before the tomb, lying flat: a wheel of rough rock with worn edges. */
  const roundStone = (THREE, dawn) => {
    const L = fineLayer(0.045); for (let x = -18; x < 18; x++) for (let z = -18; z < 18; z++) { const d = Math.hypot(x + 0.5, z + 0.5); if (d > 17.4) continue; for (let y = -3; y < 3; y++) if (d < 16.4 || Math.abs(y + 0.5) < 2) L.set(x, y, z, d > 15.5 ? pick(["#93876f", "#887c66"], x >> 1, z >> 1) : d > 6 && d < 7.2 ? "#94886f" : pick(["#b4a88e", "#aa9e84", "#bcb096", "#a2967e"], (x + (y > 0 ? 3 : 0)) >> 2, z >> 2, 3)); }
    return L.mesh(THREE, { under: true, mat: dawn ? {} : { color: new THREE.Color("#a894b0") } });
  };

  // ───────── Calvary and the garden tomb ─────────
  SETS.calvary = function (THREE, scene, opts = {}) {
    const dawn = opts.time === "dawn", crosses = opts.crosses !== false;
    scene.background = new THREE.Color(dawn ? "#f0c8a0" : "#5a4670"); scene.fog = new THREE.Fog(dawn ? "#f0d0b0" : "#5a4670", 16, 40);
    const box = boxer(THREE, scene), ROCK = ["#9a8e7a", "#8a7e6a", "#a69a86", "#7e7260"];
    box(40, 0.1, 30, dawn ? "#a89a6a" : "#7e7460", 0, -0.05, -2, { cast: false });
    box(10, 3, 0.3, dawn ? "#e8b888" : "#b8604a", 0, 1.6, -19, { cast: false, recv: false }); if (dawn) box(1.6, 1.6, 0.1, "#fff0b0", -3, 2.0, -18.8, { cast: false, recv: false, emissive: new THREE.Color("#ffe08a"), emissiveIntensity: 1 });
    // the far wall of Jerusalem
    box(18, 2.2, 0.6, dawn ? "#d8c49a" : "#6e6258", 6, 1.1, -12, { cast: false, recv: false }); for (let i = 0; i < 16; i++) box(0.5, 0.4, 0.62, dawn ? "#cbb588" : "#62564e", -2.4 + i * 1.1, 2.4, -12, { cast: false, recv: false });
    // the hill: a stepped mound of rock on the left, the crosses on top
    const hx = -2.6, hz = -3.2;
    // (gardenByTheHill) its top is as wide as the three crosses: it was 1.6 wide, and the two side ones stood on air (his note, Dec 22)
    if (crosses) for (const dx of [-1.25, 0.3, 1.85]) for (let i = 0; i < 6; i++) {      // stones wedged round the foot of each cross
      const a = i / 6 * Math.PI * 2 + dx, s = 0.1 + hash(i, dx * 10 + 90) * 0.08; box(s * 1.3, s, s, ROCK[i % 4], hx + dx + Math.cos(a) * 0.17, 1.8 + s / 2, hz - 0.36 + Math.sin(a) * 0.16);
    }
    const top = 1.8;
    if (crosses) for (const [dx, h, dz] of [[-1.25, 2.2, -0.1], [0.3, 2.7, 0], [1.85, 2.2, -0.1]]) {
      box(0.16, h + 0.45, 0.16, "#4a3420", hx + dx, top + (h + 0.45) / 2, hz - 0.3 + dz); box(1.5, 0.16, 0.16, "#4a3420", hx + dx, top + h - 0.85, hz - 0.3 + dz + 0.001);
      if (dx === 0.3) box(0.34, 0.12, 0.04, "#e8dcc0", hx + dx, top + h + 0.28, hz - 0.3 + 0.09, { cast: false });   // the sign over the middle one
    }
    // the garden beside it: the tomb cut in a rock face, its round stone, olive trees, flowers
    const tx = 3.0, tz = -2.6;
    box(4.4, 2.4, 2.0, ROCK[0], tx, 1.2, tz - 0.6); box(3.6, 0.5, 1.8, ROCK[2], tx + 0.1, 2.6, tz - 0.7); box(1.6, 0.4, 1.4, ROCK[1], tx - 0.4, 3.0, tz - 0.8);
    box(1.0, 1.3, 0.3, "#1a1410", tx, 0.65, tz + 0.3, { cast: false, recv: false });         // the dark doorway
    box(1.3, 0.14, 0.4, ROCK[3], tx, 1.37, tz + 0.36); for (const sx of [-1, 1]) box(0.16, 1.3, 0.4, ROCK[3], tx + sx * 0.58, 0.65, tz + 0.36);
    const glowM = box(0.96, 1.26, 0.02, "#fff4c8", tx, 0.65, tz + 0.46, { cast: false, recv: false, emissive: new THREE.Color("#ffe8a0"), emissiveIntensity: 1, transparent: true, opacity: 0 });
    const tl = new THREE.PointLight("#ffe8a0", 0, 7, 1.3); tl.position.set(tx, 0.9, tz + 1.0); scene.add(tl);
    const stone = roundStone(THREE, dawn); stone.rotation.x = Math.PI / 2; stone.castShadow = true; scene.add(stone);
    box(2.6, 0.08, 0.3, ROCK[1], tx + 0.6, 0.04, tz + 0.72);                                 // the groove it rolls in
    const was = scene.children.length; gardenByTheHill(THREE, scene, dawn, hx, hz, tx);
    for (const o of scene.children.slice(was)) o.userData.land = true;     // the finer Good Friday (fine-places.js) brings its own ground
    scene.add(new THREE.HemisphereLight(dawn ? "#fff0dc" : "#b8a8d0", dawn ? "#a89a6a" : "#5a5468", dawn ? 0.85 : 0.78));
    const fill = new THREE.PointLight(dawn ? "#ffe8c8" : "#c8c0e8", 0.5, 12, 1.2); fill.position.set(0.5, 2.6, 3.2); scene.add(fill);
    sun(THREE, scene, dawn ? "#fff0d0" : "#c8b8e0", dawn ? 0.5 : 0.36, [1.0, 9, 3], [0, 0, -1.5], 9);
    let open = 0;
    const place = () => { const p = smooth(open); stone.position.set(tx + p * 1.35, 0.86, tz + 0.74); stone.rotation.y = -p * 1.9; glowM.material.opacity = p * 0.9; tl.intensity = p * 1.4; };   // it rolls about its own axle (rotation.z tipped it into the rock: his note), on top of the groove
    place();
    return {
      marks: {
        // on the crosses: use `jesus-crucified`, `thief-crucified`, `thief-beard-crucified` (their arms meet the beams)
        "cross-jesus": { pos: [hx + 0.3, top + 2.7 - 0.85 - 0.525, hz - 0.3 + 0.31], face: 0 }, "cross-left": { pos: [hx - 1.25, top + 2.2 - 0.85 - 0.525, hz - 0.4 + 0.31], face: 0 }, "cross-right": { pos: [hx + 1.85, top + 2.2 - 0.85 - 0.525, hz - 0.4 + 0.31], face: 0 },
        mary: { pos: [hx - 0.5, 0, hz + 3.2], face: Math.PI - 0.15 }, john: { pos: [hx + 0.9, 0, hz + 3.2], face: Math.PI + 0.15 },   // at the foot of the hill, looking to the cross
        "woman-1": { pos: [hx - 1.9, 0, hz + 3.5], face: Math.PI - 0.3 }, "woman-2": { pos: [hx + 2.2, 0, hz + 3.6], face: Math.PI + 0.3 },
        "tomb-front": { pos: [tx - 1.1, 0, tz + 2.3], face: 2.7 }, "tomb-side": { pos: [tx - 2.4, 0, tz + 2.0], face: 2.4 },
        angel: { pos: [tx + 1.75, 0, tz + 1.35], face: -0.5 }, risen: { pos: [0.0, 0, 1.1], face: 0.3 }, garden: { pos: [2.6, 0, 1.2], face: Math.PI - 0.4 },
      },
      solids: [[hx, hz, 5.8, 4.4, 1.8], [tx, tz - 0.6, 4.4, 2.0, 2.4], [5.6, -0.6, 0.4, 0.4, 2]],
      solidNames: ["the hill", "the rock of the tomb", "an olive tree"],
      shots: {
        wide: { pos: [0.6, 2.2, 7.2], look: [0, 1.5, -2.8] },
        cross: { pos: [-1.4, 2.6, 6.4], look: [-2.3, 2.5, -3.4] },
        tomb: { pos: [3.4, 1.6, 2.8], look: [3.0, 0.8, -2.2] },
        garden: { pos: [-1.0, 1.7, 5.2], look: [1.4, 0.8, -1.4] },
      },
      parts: { "tomb.stone": { fade: 2.6, set(k) { open = k; place(); } } },
    };
  };

  // ───────── Galilee: the hillside and the lake ─────────
  SETS.galilee = function (THREE, scene, opts = {}) {
    scene.background = new THREE.Color("#a8d4f4"); scene.fog = new THREE.Fog("#c8e0f4", 22, 60);
    const box = boxer(THREE, scene), G = ["#7aa858", "#6e9c4e", "#84b060", "#74a254"];
    box(40, 0.1, 16, G[0], 0, -0.05, 2, { cast: false });
    // the lake behind, and hills across it
    // (`lake: false`: a set that wraps this one brings its own water and far shore: life-of-jesus.js galilee-day)
    const own = opts.lake === false, water = own ? null : box(60, 0.06, 26, "#4a86c0", 0, -0.1, -19, { cast: false, emissive: new THREE.Color("#0c2038") });
    if (!own) for (let i = 0; i < 9; i++) box(7, 1.6 + hash(i, 5) * 2.2, 2, i % 2 ? "#8aa07a" : "#7a906a", -28 + i * 7, 0.6, -33 - hash(i, 6) * 2, { cast: false, recv: false });
    box(40, 0.1, 1.6, "#d8c89a", 0, -0.045, -5.6, { cast: false });                          // the beach
    if (water) root.LessonCore.voxels.liveWater(THREE, water, { deep: "#2f74b0", light: "#5fb0dc", sky: "#bfe2f8" });
    // the hillside rises to the left in grassy terraces; a rock on the rise to sit or stand by
    for (let k = 0; k < 4; k++) box(7.5 - k * 1.5, 0.22, 5.4 - k * 0.9, G[(k + 1) % 4], -4.4 - k * 0.5, 0.11 + k * 0.22, -1.6 - k * 0.2);
    box(0.7, 0.4, 0.5, "#a8a08e", -3.75, 0.66 + 0.2, -2.8); box(0.4, 0.26, 0.4, "#989080", -3.4, 0.66 + 0.13, -3.15);   // on the third terrace (top 0.66): at 0.88 they and Jesus floated (his note, Dec 21)
    olive(box, -6.4, -3.2, 1.2); olive(box, 5.6, -2.6, 1.0); olive(box, 7.2, 1.2, 1.1);
    for (let i = 0; i < 60; i++) { const x = (hash(i, 11) - 0.5) * 16, z = -3.6 + hash(i, 12) * 7; if (x < -1.2 && z < 1.2) continue; box(0.06, 0.1 + hash(i, 13) * 0.08, 0.06, "#5a8a40", x, 0.06, z, { cast: false }); if (i % 3 === 0) box(0.07, 0.07, 0.07, ["#e8574a", "#f0d060", "#ffffff", "#b07ad0"][i % 4], x, 0.17, z, { cast: false }); }
    for (let i = 0; i < 8; i++) box(0.3 + hash(i, 15) * 0.3, 0.16 + hash(i, 16) * 0.14, 0.3, "#a8a08e", (hash(i, 17) - 0.5) * 16, 0.08, -4.4 + hash(i, 18) * 0.6);
    // the fishing boat on the shore: hull, mast, a furled sail, a net with floats, baskets of fish
    const bx = 3.4, bz = -5.4;
    fine.put(THREE, scene, "boat", bx, -0.04, bz, { size: 0.05, ry: 0.25, rz: 0.05 });
    fine.put(THREE, scene, "net", bx - 1.6, 0.0, bz + 1.6, { size: 0.036, ry: 0.5 });
    fine.put(THREE, scene, "basket-fish", bx + 0.4, 0, bz + 1.3, { size: 0.026 }); fine.put(THREE, scene, "basket-fish", bx + 1.0, 0, bz + 1.7, { size: 0.026, ry: 1.2 }); fine.put(THREE, scene, "basket-bread", bx - 3.0, 0, bz + 1.5, { size: 0.026 });
    for (const [x, z, r] of [[bx - 1.3, bz + 1.45, 0.4], [bx - 1.75, bz + 1.8, 2.2], [bx + 0.1, bz + 1.85, 1.1]]) fine.put(THREE, scene, "fish", x, 0.02, z, { size: 0.014, ry: r });
    scene.add(new THREE.HemisphereLight("#eaf4ff", "#8aa860", 0.86));
    sun(THREE, scene, "#fff4d8", 0.6, [2, 10, 4], [0, 0, -1], 10);
    const rise = 0.66;                                                    // the top of the terrace under the mark (x -3.6): the fourth, 0.88, ends at x -4.4
    return {
      marks: {
        jesus: { pos: [-3.6, rise, -1.9], face: 0.9 },                       // on the rise, turned to the crowd
        ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`c${i + 1}`, { pos: [0.2 + (i % 5) * 1.25 + (i >= 5 ? 0.5 : 0), 0, i < 5 ? -1.4 : 0.1], face: -1.95 }])),
        ...Object.fromEntries([0, 1, 2, 3].map((i) => [`shore-${i + 1}`, { pos: [-1.6 + i * 1.35, 0, -4.6], face: 0.3 - i * 0.2 }])),
        boat: { pos: [bx + 2.2, 0, bz + 1.5], face: -2.3 },
        "walk-1": { pos: [0.35, 0, -2.7], face: 0.3 }, "walk-2": { pos: [1.7, 0, -2.7], face: -0.3 }, "walk-3": { pos: [2.6, 0, -2.2], face: -0.7 }, "walk-4": { pos: [3.5, 0, -3.0], face: -0.8 },   // a small group round the first walker   // clear of the terrace edge at x -0.65 (he clipped into it)
          // two travelers on the grass above the shore
      },
      solids: [[bx, bz, 3.2, 1.4, 0.6], [-3.2, -2.7, 0.7, 0.5, 1.3], [bx + 0.4, bz + 1.3, 0.4, 0.4, 0.25], [bx + 1.0, bz + 1.7, 0.4, 0.4, 0.25], [bx - 3.0, bz + 1.5, 0.4, 0.4, 0.25], [5.6, -2.6, 0.4, 0.4, 2]],
      solidNames: ["the boat", "a rock", "a basket of fish", "a basket of fish", "a basket of bread", "an olive tree"],
      shots: {
        wide: { pos: [1.2, 2.4, 6.4], look: [-0.6, 1.0, -2.6] },
        jesus: { pos: [-1.4, 1.9, 0.9], look: [-3.6, 1.5, -1.9] },
        crowd: { pos: [-4.6, 2.8, 1.6], look: [2.4, 0.4, -1.0] },           // over his shoulder, down at the people
        shore: { pos: [0.2, 2.0, -0.4], look: [0.6, 0.6, -5.6] },
        pair: { pos: [1.0, 1.35, 0.9], look: [1.0, 0.6, -2.7] },
        group: { pos: [1.9, 1.5, 1.9], look: [1.9, 0.6, -2.7] },               // the walker and three more round him                // on the two travelers at walk-1 and walk-2, the sea behind
        boat: { pos: [1.2, 1.9, -1.2], look: [3.2, 0.7, -5.2] },
      },
      tick(t, idle) {  },
    };
  };

  // ───────── a street in a Roman city ─────────
  SETS["roman-street"] = function (THREE, scene, opts = {}) {
    const night = !!opts.night;
    scene.background = new THREE.Color(night ? "#101638" : "#a8d0f0"); scene.fog = new THREE.Fog(night ? "#101638" : "#c8dcf0", 20, 50);
    const box = boxer(THREE, scene), TILE = ["#b8623a", "#a85632", "#c06e44"], PLASTER = ["#e8d8b8", "#e0c8a0", "#d8b890", "#ecdcc0"];
    box(30, 0.1, 26, "#a89c88", 0, -0.05, -4, { cast: false });
    for (let i = -6; i < 6; i++) for (let j = -9; j < 4; j++) box(0.94, 0.012, 0.94, (i * 3 + j * 5) & 1 ? "#b4a894" : "#9e9280", i * 1.0 + 0.5 + (j & 1) * 0.3, 0.006, j * 1.0 + 0.5, { cast: false });   // paving stones
    if (night) stars(THREE, scene, 70);
    // houses down both sides: plaster walls, tile roofs, doors and small windows, awnings
    const house = (x, z, w, h, d, i) => {
      box(w, h, d, PLASTER[i % 4], x, h / 2, z, { recv: false });
      for (let k = 0; k < 4; k++) box(w + 0.3 - k * 0.02, 0.09, d / 4 + 0.08, TILE[(i + k) % 3], x, h + 0.05 + k * 0.07, z + d / 2 - d / 8 - k * d / 4 * 0.5 + (k * 0.02), { cast: false, recv: false });
      const front = x < 0 ? x + w / 2 + 0.011 : x - w / 2 - 0.011;
      box(0.03, 1.5, 0.7, "#5e3a1e", front, 0.75, z + 0.3, { cast: false, recv: false });   // a door on the street side
      box(0.03, 0.4, 0.4, night ? "#ffc870" : "#3a3028", front, h - 0.9, z - 0.5, { cast: false, recv: false, ...(night ? { emissive: new THREE.Color("#ffb050"), emissiveIntensity: 0.8 } : {}) });
      if (i % 2 === 0) box(0.7, 0.04, 1.2, ["#a8202c", "#2f5a8a", "#d8b040"][i % 3], front + (x < 0 ? 0.35 : -0.35), 1.75, z + 0.3, { rz: x < 0 ? -0.25 : 0.25, cast: false });
    };
    [[-4.6, 1.6, 2.6, 2.8, 2.6], [-4.8, -1.4, 3.0, 3.6, 3.0], [-4.6, -4.4, 2.6, 2.9, 2.6], [-4.9, -7.4, 3.2, 3.4, 3.0]].forEach((a, i) => house(...a, i));
    [[4.7, 2.0, 2.8, 3.0, 2.8], [4.9, -7.2, 3.2, 3.5, 3.0]].forEach((a, i) => house(...a, i + 1));
    // on the right: a porch of columns up three steps (a basilica or a court), where someone can speak to the people
    const px = 4.6, pz = -2.6;
    for (let k = 0; k < 3; k++) box(3.4 - k * 0.3, 0.16, 4.6 - k * 0.3, k % 2 ? "#e0d6c2" : "#d0c6b0", px - 0.2 + k * 0.15, 0.08 + k * 0.16, pz);
    box(2.4, 3.2, 4.2, "#e8dece", px + 0.6, 0.48 + 1.6, pz, { recv: false }); box(0.03, 2.0, 1.2, "#5e3a1e", px - 0.61, 0.48 + 1.0, pz, { cast: false, recv: false });
    for (const dz of [-1.7, -0.6, 0.6, 1.7]) { box(0.36, 0.14, 0.36, "#cfc4ae", px - 1.15, 0.55, pz + dz); box(0.26, 2.6, 0.26, "#f2ece0", px - 1.15, 1.9, pz + dz); box(0.36, 0.14, 0.36, "#cfc4ae", px - 1.15, 3.25, pz + dz); }
    box(3.2, 0.3, 4.8, "#e0d6c2", px + 0.1, 3.47, pz, { recv: false }); for (let k = 0; k < 3; k++) box(3.2 - k * 0.9, 0.22, 4.8, k % 2 ? "#d8cdb8" : "#e0d6c2", px + 0.1, 3.73 + k * 0.22, pz, { recv: false });
    // a fountain in the street, a market stall with jars and fruit, an arch across the far end
    box(1.3, 0.3, 1.3, "#c8beaa", -0.4, 0.15, -3.2); box(1.06, 0.02, 1.06, "#5a9ad0", -0.4, 0.3, -3.2, { cast: false, emissive: new THREE.Color("#1a3a6a") }); box(0.2, 0.7, 0.2, "#d8cebc", -0.4, 0.5, -3.2); box(0.4, 0.08, 0.4, "#c8beaa", -0.4, 0.88, -3.2);
    const jet = box(0.06, 0.2, 0.06, "#cfe8ff", -0.4, 1.0, -3.2, { cast: false, transparent: true, opacity: 0.8 });
    box(1.5, 0.06, 0.7, "#7a4e2c", -2.7, 0.7, 0.3); for (const [dx, dz] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) box(0.07, 1.7, 0.07, "#5e3a1e", -2.7 + dx, 0.85, 0.3 + dz); box(1.7, 0.05, 0.9, "#d8b040", -2.7, 1.72, 0.3, { rx: 0.12, cast: false });
    for (let i = 0; i < 5; i++) box(0.18, 0.14 + (i % 2) * 0.1, 0.18, ["#a8623a", "#c8904a", "#e8574a", "#8aa84a", "#d8b040"][i], -3.3 + i * 0.3, 0.8 + (i % 2) * 0.05, 0.3);
    const az = -10.2; for (const sx of [-1, 1]) box(1.1, 4.4, 1.0, "#e0d6c2", sx * 2.3, 2.2, az, { recv: false }); box(5.7, 1.2, 1.0, "#e8dece", 0, 5.0, az, { recv: false }); box(3.5, 0.5, 1.02, "#d8cdb8", 0, 4.15, az, { recv: false }); box(6.0, 0.2, 1.2, "#d0c6b0", 0, 5.7, az, { recv: false });
    for (const sx of [-1, 1]) box(8, 3.0, 0.4, "#d8c8a8", sx * 7, 1.5, az, { cast: false, recv: false });
    box(9, 2.6, 0.3, night ? "#2a2848" : "#c8d0c0", 0, 1.3, az - 8, { cast: false, recv: false });
    const torches = [];
    if (night) for (const [x, z] of [[-3.2, -2.6], [2.9, 0.4]]) { box(0.06, 1.4, 0.06, "#3a3028", x, 0.7, z); const f = box(0.12, 0.18, 0.12, "#ffb347", x, 1.5, z, { cast: false, emissive: new THREE.Color("#ff9a2a") }); const l = new THREE.PointLight("#ff9a4a", 1.0, 7, 1.4); l.position.set(x, 1.8, z); scene.add(l); torches.push([f, l]); }
    scene.add(new THREE.HemisphereLight(night ? "#a8b0e0" : "#f0f6ff", night ? "#4a4458" : "#b8a888", night ? 0.6 : 0.84));
    const fill = new THREE.PointLight(night ? "#c8d0ff" : "#fff0d8", 0.45, 14, 1.2); fill.position.set(0, 3, 4); scene.add(fill);
    sun(THREE, scene, night ? "#c8d0ff" : "#fff4d8", night ? 0.3 : 0.58, [1.2, 10, 3], [0, 0, -2], 10);
    return {
      marks: {
        speaker: { pos: [px - 1.9, 0.48, pz + 0.0], face: -Math.PI / 2 },    // on the top step, turned to the street
        ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`c${i + 1}`, { pos: [i < 4 ? 1.3 : 0.4, 0, i < 4 ? -0.6 - i * 1.3 : [-0.1, -1.3, -4.6, -5.8][i - 4]], face: Math.PI / 2 }])),
        "walk-a": { pos: [-1.6, 0, 3.2], face: Math.PI }, "walk-b": { pos: [0.2, 0, -8.6], face: Math.PI },
        stall: { pos: [-2.7, 0, 1.3], face: Math.PI }, fountain: { pos: [-1.6, 0, -2.8], face: Math.PI / 2 }, arch: { pos: [0, 0, -8.2], face: 0 },
      },
      solids: [[-0.4, -3.2, 1.3, 1.3, 0.9], [-2.7, 0.3, 1.5, 0.7, 0.8], [px + 0.6, pz, 2.4, 4.2, 3], [-2.3, az, 1.1, 1.0, 4], [2.3, az, 1.1, 1.0, 4],
        ...[[-4.6, 1.6, 2.6, 2.6], [-4.8, -1.4, 3.0, 3.0], [-4.6, -4.4, 2.6, 2.6], [-4.9, -7.4, 3.2, 3.0], [4.7, 2.0, 2.8, 2.8], [4.9, -7.2, 3.2, 3.0]].map(([x, z, w, d]) => [x, z, w, d, 3])],
      solidNames: ["the fountain", "the market stall", "the porch", "the arch", "the arch", ...Array(6).fill("a house")],
      shots: {
        wide: { pos: [-0.6, 2.2, 6.2], look: [0.6, 1.4, -4.0] },
        steps: { pos: [-1.4, 2.7, 0.2], look: [2.7, 1.2, -2.7] },
        crowd: { pos: [2.6, 3.4, 1.6], look: [0.9, 0.5, -2.8] },            // from the porch, down at the listeners
        arch: { pos: [0.9, 1.9, -4.6], look: [0, 2.4, -10] },
      },
      tick(t, idle) { jet.scale.y = 1 + Math.sin(idle * 6) * 0.25; torches.forEach(([f, l], i) => { const k = 1 + Math.sin(idle * 11 + i * 2) * 0.15; f.scale.y = k; l.intensity = k; }); },
    };
  };
  // ───────── Eden: the garden God planted (Genesis 2) ─────────
  // A green garden full of trees and flowers, a river through it, and the great fruit tree in the middle.
  // Marks: adam, eve (by the tree), walk-a, walk-b. Shots: wide, pair, tree.
  const pick2 = (list, i, k) => list[Math.floor(hash(i, k, 5) * list.length)];
  SETS.eden = function (THREE, scene) {
    scene.background = new THREE.Color("#bfe6ff"); scene.fog = new THREE.Fog("#d8f0ff", 20, 48);
    const { meadow, plantVox, treeVox, fineLayer, BLOOM } = root.LessonCore.voxels, river = (x) => -5.4 + Math.sin(x * 0.55) * 0.8, wet = (x, z) => Math.abs(z - river(x)) < 0.6;
    const { liveWater } = root.LessonCore.voxels, RW = fineLayer(0.1); for (let i = -130; i < 130; i++) for (let k = -80; k < -30; k++) if (wet((i + 0.5) * 0.1, (k + 0.5) * 0.1)) RW.set(i, 0, k, "#4a9ec0");
    { const w = liveWater(THREE, RW.mesh(THREE, { cast: false }), { deep: "#3a94c4", light: "#7accec", flow: [0.3, 0.02], fine: 1.5 }); w.position.y = -0.085; w.userData.ignoreBounds = true; scene.add(w); }
    meadow(THREE, scene, { high: (x, z) => (z > -6.6 ? 0 : Math.min(1.4, (-6.6 - z) * 0.3) * (0.75 + 0.25 * Math.sin(x * 0.6))), clear: (x, z) => Math.abs(z - river(x)) < 0.85 || (Math.abs(x) < 1.7 && z > -1.6 && z < 0.1) || Math.hypot(Math.abs(x) - 2.6, z - 0.4) < 0.5,
      grass: ["#74b84e", "#6aae46", "#7ec458", "#62a43e"], paint: (x, z, i, k) => (wet(x, z) ? pick2(["#58b0dc", "#64bae2", "#4ca4d2", "#bfe6f6"], i >> 2, k) : Math.abs(z - river(x)) < 0.8 ? pick2(["#c8b080", "#bca474"], i >> 1, k) : null),
      drifts: [[-2.6, -0.7, BLOOM[0]], [2.7, -0.8, BLOOM[1]], [-1.4, 0.7, BLOOM[2]], [1.3, 0.8, BLOOM[4]], [-3.9, 0.6, BLOOM[3]], [4.0, 0.7, BLOOM[5]], [-1.3, -3.2, BLOOM[4]], [1.5, -3.3, BLOOM[2]], [-5.8, -1.0, BLOOM[1]], [6.0, -1.6, BLOOM[0]], [0.2, 1.9, BLOOM[1]], [-2.4, 2.0, BLOOM[5]], [2.6, 2.1, BLOOM[3]]],
      bushes: [[-3.1, -2.2, 0.3, "#f0a0b8"], [3.2, -2.0, 0.32, "#fbf6ee"], [-5.6, -4.2, 0.36], [5.6, -4.0, 0.34, "#e8574a"], [-7.4, 0.2, 0.4], [7.4, 0.4, 0.38, "#f0a0b8"]],
      trees: [[-4.2, -3.6, 0.09, 1, "tree", "#f0b632"], [4.4, -3.2, 0.092, 2, "tree", "#e8743a"], [-6.6, -1.2, 0.085, 3, "tree", "#f7b8cc"], [6.8, -0.8, 0.088, 4, "tree", "#f0b632"], [-2.9, -7.4, 0.1, 5, "tree", "#f7b8cc"], [3.0, -7.6, 0.1, 6, "tree", "#e03a2e"], [-8.2, -6.6, 0.11, 7], [8.6, -6.6, 0.11, 8], [0.4, -10.2, 0.11, 9], [-5.8, -9.8, 0.09, 2, "cypress"], [6.0, -10.4, 0.09, 5, "cypress"], [-5.4, 1.6, 0.075, 3, "tree", "#e8743a"], [5.7, 1.9, 0.075, 6]] });
    plantVox(THREE, scene, "eden-tree", () => treeVox(12, "#e03a2e"), 0.125, 0, -2.6, 0.4).castShadow = true;           // the tree in the middle of the garden
    { const R = fineLayer(0.05); for (let i = 0; i < 70; i++) { const x = -8 + hash(i, 81) * 16, e = i % 3 ? -0.72 : 0.72, z = river(x) + e, h = 0.2 + hash(i, 82) * 0.3; if (e > 0 && Math.abs(x) < 1.6) continue; R.box(x, 0, z, x + 0.05, h, z + 0.05, "#6a9a48"); if (i % 3 === 0) R.box(x, h, z, x + 0.05, h + 0.12, z + 0.05, "#7a4e2c"); } scene.add(R.mesh(THREE)); }
    scene.add(new THREE.HemisphereLight("#f4fbff", "#8ac870", 0.9));
    sun(THREE, scene, "#fff6dc", 0.62, [2, 10, 5], [0, 0, -1.5], 10);
    return {
      marks: {
        adam: { pos: [-0.75, 0, -0.75], face: 0.25 }, eve: { pos: [0.75, 0, -0.75], face: -0.25 },
        "walk-a": { pos: [-2.6, 0, 0.4], face: 0.7 }, "walk-b": { pos: [2.6, 0, 0.4], face: -0.7 },
      },
      solids: [[0, -2.6, 0.5, 0.5, 2.2]], solidNames: ["the tree"],
      shots: {
        wide: { pos: [0.3, 2.0, 5.6], look: [0, 1.2, -2.0] },
        pair: { pos: [0.0, 1.3, 2.6], look: [0, 0.75, -0.9] },
        tree: { pos: [0.6, 1.6, 2.4], look: [0, 2.6, -2.6] },
      },
    };
  };

  // ───────── the wilderness: desert sand under a mountain (Abraham under the stars; Moses at Sinai) ─────────
  // Sand and stones, thorn bushes, goat-hair tents, the mountain behind. Option `night`: a dark sky full of stars and
  // a little fire by the tent. Marks: one, two, three (in front), kid-l, kid-r, tent, mount (up on the mountain's first step).
  // Shots: wide, close, sky (looks up at the stars), mount. Part `mount.fire`: fire and cloud on the mountain top.
  SETS.wilderness = function (THREE, scene, opts = {}) {
    const night = !!opts.night;
    scene.background = new THREE.Color(night ? "#131c40" : "#cfe6f4"); scene.fog = new THREE.Fog(night ? "#131c40" : "#e6ecd8", 18, 46);
    const box = boxer(THREE, scene), S = night ? ["#8a8072", "#7c7266", "#968c7c"] : ["#e0c088", "#d6b47a", "#e8ca94"];
    box(44, 0.1, 34, S[0], 0, -0.05, -5, { cast: false });
    for (let i = 0; i < 26; i++) box(2 + hash(i, 1) * 3, 0.03, 1.4 + hash(i, 2) * 2, S[1 + (i % 2)], (hash(i, 3) - 0.5) * 26, 0.004 + i * 0.002, -11 + hash(i, 4) * 14, { cast: false });
    // the mountain: stepped rock rising at the back
    // the mountain's rock (option `rock`): the same shapes serve other lands (his note, Dec 21): snow (Switzerland,
    // Greenland), green (South America), blue (the Appalachians), gray (the Himalayas). Each is three rock tones and the
    // color the heights fade to.
    const ROCKS = { sand: ["#b08a62", "#a47e58", "#bc966c", "#e8cfa4"], snow: ["#8a909c", "#7c8290", "#9aa0ac", "#ffffff"], green: ["#4f8a48", "#457c40", "#5a9a52", "#8ac070"], blue: ["#5a78a8", "#506c9a", "#6686b6", "#a8c0e0"], gray: ["#7a7a80", "#6e6e74", "#88888e", "#f2f2f6"] };
    const RK = ROCKS[opts.rock] || ROCKS.sand, R = night ? ["#4a4450", "#544e5a", "#3e3a46"] : RK.slice(0, 3);
    const mk = 2;                                                                      // at night only its foot shows: the sky is the point
    // the mountain's shape (option `mount`): peak (one rough summit), crags (granite towers),
    // range (three summits, the far ones paler). All are columns of blocks on a grid, heights in whole steps.
    const style = opts.mount || "steps", mix = (a, b, k) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
    const columns = (cx, cz, wide, deep, tall, cell, seed, rough, pale = 0, sharp = 1.5) => {
      const nx = Math.round(wide / cell), nz = Math.round(deep / cell), step = cell * 0.6;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const u = (i + 0.5) / nx * 2 - 1, v = (j + 0.5) / nz * 2 - 1, d = Math.sqrt(u * u + v * v * 0.8);
        let h = tall * Math.pow(Math.max(0, 1 - d), sharp) + (hash(i * 31 + seed, j * 17 + seed) - 0.5) * rough * tall * (1 - d * 0.6);
        h = Math.round(h / step) * step; if (h < step) continue;
        const k = h / tall, col = mix(mix(R[(i + j) % 3], night ? "#6a6470" : RK[3], Math.min(1, Math.max(0, k - 0.55) * (opts.rock === "snow" || opts.rock === "gray" ? 4 : 1.2))), night ? "#131c40" : "#cfe6f4", pale);
        box(cell, h, cell, col, cx + (i + 0.5 - nx / 2) * cell, h / 2, cz + (j + 0.5 - nz / 2) * cell, { cast: pale === 0, recv: pale === 0 });
      }
    };
    // his picks (mountain workshop, Dec 21): one peak is the mountain; a range is good too. A mountain is far wider
    // than the people at its foot, so it stands well back and is big.
    let top = [0, 2, -12], foot = -9;
    if (night) for (let k = 0; k < mk; k++) box(13 - k * 1.8, 0.9, 6 - k * 0.7, R[k % 3], -1.5 + k * 0.25, 0.45 + k * 0.9, -12 - k * 0.25);
    else if (style === "crags") { columns(-0.5, -13.5, 14, 7, 4.2, 0.75, 5, 0.3, 0, 1.1); for (const [x, z, w, t, sd] of [[-0.2, -13.6, 3.2, 7.6, 11], [-3.2, -13.0, 2.6, 5.6, 12], [2.6, -13.2, 2.8, 6.2, 13], [-5.6, -13.8, 2.2, 4.2, 14], [5.2, -14.0, 2.2, 4.6, 15]]) columns(x, z, w, w * 0.9, t, 0.55, sd, 0.16, 0, 0.55); top = [-0.2, 7.6, -13.6]; foot = -9.6; }
    else if (style === "range") { columns(-21, -31, 34, 12, 17, 1.3, 21, 0.2, 0.45); columns(20, -30, 32, 12, 15, 1.3, 22, 0.2, 0.38); columns(-0.5, -22, 30, 13, 13, 1.2, 23, 0.2); top = [-0.5, 13, -22]; foot = -14.6; }
    else { columns(-0.5, -22, 34, 14, 15, 1.2, 3, 0.2); top = [-0.5, 15, -22]; foot = -14.2; }
    for (let i = 0; i < 8; i++) box(6, 1.2 + hash(i, 5) * 1.6, 2, R[(i + 1) % 3], -26 + i * 7.4, 0.6, -19, { cast: false, recv: false });
    const flame = box(2.4, 1.6, 2.0, "#ffb347", top[0], top[1] + 0.5, top[2], { cast: false, recv: false, emissive: new THREE.Color("#ff8a1e"), emissiveIntensity: 1, transparent: true, opacity: 0 });
    const cloud = [[-2.4, 1.6, 5.0], [1.0, 2.4, 6.0], [3.6, 1.4, 4.4]].map(([x, y, w]) => box(w, 1.2, 3.0, "#e8e4ee", top[0] + x, top[1] + y, top[2] - 0.2, { cast: false, recv: false, transparent: true, opacity: 0 }));
    const fireL = new THREE.PointLight("#ffb060", 0, 46, 1.2); fireL.position.set(top[0], top[1] * 0.8, top[2] + 9); scene.add(fireL);
    // stones, thorn bushes, two goat-hair tents with a little fire between them
    for (let i = 0; i < 22; i++) { const x = (hash(i, 11) - 0.5) * 20, z = -8 + hash(i, 12) * 9; if (Math.abs(x) < 3.5 && z > -2.6) continue; box(0.3 + hash(i, 13) * 0.5, 0.16 + hash(i, 14) * 0.22, 0.3 + hash(i, 15) * 0.3, night ? "#5a5660" : "#b8a488", x, 0.1, z); }
    for (let i = 0; i < 14; i++) { const x = (hash(i, 21) - 0.5) * 19, z = -7 + hash(i, 22) * 8; if (Math.abs(x) < 3.5 && z > -2.6) continue; box(0.4, 0.26, 0.4, night ? "#3a4a34" : "#7a8a4a", x, 0.13, z); box(0.2, 0.2, 0.2, night ? "#44563c" : "#8a9a58", x + 0.1, 0.34, z); }
    const tent = (x, z, ry) => { const g = new THREE.Group(), b = boxer(THREE, g), C = night ? ["#4a3a30", "#54443a"] : ["#7a5a40", "#8a6a4c"]; for (let k = 0; k < 5; k++) b(2.2 - k * 0.42, 0.26, 1.7, C[k % 2], 0, 0.13 + k * 0.26, 0); b(0.5, 0.7, 0.04, "#2a1e18", 0, 0.35, 0.86, { cast: false }); for (const sx of [-1.25, 1.25]) b(0.05, 0.5, 0.05, "#5a4030", sx, 0.25, 0.7); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); };
    tent(-4.2, -3.4, 0.45); tent(4.4, -3.9, -0.4);
    const embers = box(0.34, 0.1, 0.34, "#5a4030", 3.0, 0.05, -1.9), blaze = box(0.2, 0.3, 0.2, "#ffb347", 3.0, 0.24, -1.9, { cast: false, emissive: new THREE.Color("#ff8a1e"), emissiveIntensity: 1 });
    const campL = new THREE.PointLight("#ffb060", night ? 0.9 : 0.25, 7, 1.6); campL.position.set(3.0, 0.7, -1.7); scene.add(campL);
    if (night) { stars(THREE, scene, 150); stars(THREE, scene, 80, -26); scene.add(new THREE.HemisphereLight("#b8c4f0", "#5a5a68", 0.95)); sun(THREE, scene, "#d8e0ff", 0.5, [-3, 10, 4], [0, 0, -2], 10); }
    else { scene.add(new THREE.HemisphereLight("#fff4dc", "#c8a878", 0.86)); sun(THREE, scene, "#fff0cc", 0.64, [3, 10, 5], [0, 0, -2], 10); }
    // a little wind: thin puffs of dust drifting low across the sand, and the thorn bushes' tops left alone (his note: just a bit)
    const dust = Array.from({ length: 12 }, (_, i) => { const m = box(0.5 + hash(i, 61) * 0.7, 0.05 + hash(i, 62) * 0.06, 0.16 + hash(i, 63) * 0.2, night ? "#a8a094" : "#f0dcb0", 0, 0, 0, { cast: false, recv: false, transparent: true, opacity: 0 }); m.material.depthWrite = false; return { m, z: -7 + hash(i, 64) * 9, y: 0.12 + hash(i, 65) * 0.5, sp: 0.7 + hash(i, 66) * 0.9, ph: hash(i, 67) * 26 }; });
    let fireOn = 0;
    return {
      marks: {
        one: { pos: [0, 0, -0.9], face: 0 }, two: { pos: [-1.35, 0, -0.5], face: 0.4 }, three: { pos: [1.35, 0, -0.5], face: -0.4 },
        tent: { pos: [-3.0, 0, -2.0], face: 0.7 }, "kid-l": { pos: [-2.2, 0, 0.1], face: 0.7 }, "kid-r": { pos: [2.2, 0, 0.1], face: -0.7 }, mount: { pos: [-1.5, 0, foot + 1.2], face: 0 },                       // a person at the mountain's foot (shows its size)
      },
      shots: {
        wide: { pos: [0.3, 1.9, 5.4], look: [0, 1.6, -3.0] },
        close: { pos: [0.1, 1.3, 2.4], look: [0, 0.8, -0.8] },
        sky: { pos: [0.5, 0.6, 2.7], look: [0, 2.1, -4] },
        mount: { pos: [0.6, 1.7, 4.6], look: [0, top[1] * 0.55, top[2]] },
        foot: { pos: [1.6, 0.9, foot + 7.5], look: [-1.0, 2.6, foot] },   // close to the person at the foot, the whole mountain over him
      },
      parts: { "mount.fire": { fade: 2.2, set(k) { fireOn = k; } } },
      tick(t, idle) {
        for (const d of dust) { const u = ((idle * d.sp + d.ph) % 26) / 26; d.m.position.set(-13 + u * 26, d.y + Math.sin(idle * 1.3 + d.ph) * 0.06, d.z); d.m.material.opacity = Math.sin(u * Math.PI) * (night ? 0.2 : 0.34); }
        flame.material.opacity = fireOn * (0.85 + Math.sin(idle * 7) * 0.12); flame.scale.y = 1 + Math.sin(idle * 9) * 0.15;
        cloud.forEach((c, i) => { c.material.opacity = fireOn * 0.85; c.position.x += Math.sin(idle * 0.3 + i) * 0.0008; });
        fireL.intensity = fireOn * 1.2; blaze.scale.y = 1 + Math.sin(idle * 10) * 0.25;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
