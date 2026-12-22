// "What Is Prayer?" (pray-3d lesson 1, Dec 2026). Loaded after how-we-live (its fine-block tools), mary and mercy (the two icons)
// and pentecost (the swaddled baby). Places and props only: the people are his.
//   SETS["cradle-room"]     a baby's room on a sunny morning: a carved cradle that rocks a little, the baby in it under a patchwork
//                           quilt, flowered wallpaper over white panels, a window on a garden, a shelf of toys. Marks: mother, father
//                           (behind the cradle, looking down into it). Shots: wide, cradle.
//   SETS["family-corner"]   the prayer corner of a home: icons of Christ and the Mother of God on the wall under embroidered cloths, a
//                           cross, a table with the Bible, a candle and flowers. Marks: pa, ma, son, dau, gran (they face the icons).
//                           Shots: wide, close.
//   SETS["temple-two-men"]  the court of the Temple (how-we-live.js) for Luke 18. Marks: proud, humble, far-1..far-3. Shots: wide, proud, humble.
//   SETS["sisters-garden"]  Sister's garden with two more shots: talk (room for a quote card), answers (room for the answers).
//   SETS["school-prayer"]   the schoolyard (how-we-live.js). Marks: side-l, side-r. Shot: two.
//   SETS["lake-prayer"]     the hill by the lake (how-we-live.js). Marks: opa, ina. Shot: two.
//   PROPS["baby-cradle"]    the cradle by itself, with its quilt and the baby. Has a .vox.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox, furnish } = root.LessonCore;
  const { fineLayer, aside, mix, pick, treeVox, cypressVox, sun, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n;
  const WOOD = ["#9a6536", "#925e30", "#a36d3d", "#8b582c"], DARK = "#6e4322";

  // ───────── the cradle, 2.5 cm a block: rockers, turned bars, a tall end with a heart cut in it, a patchwork quilt ─────────
  const cradleVox = () => {
    const v = new Vox(), wood = (x, y, z) => pick(WOOD, x >> 2, y >> 1, z >> 2);
    for (const s of [-1, 1]) {
      for (let z = -15; z <= 15; z++) { const y = Math.round((z / 15) ** 2 * 3); for (const x of [0, 1]) v.box(s * 17 + x, y, z, s * 17 + x, y + 1, z, Math.abs(z) > 13 ? DARK : wood); }                     // the curved feet
      for (const z of [-8, 7]) v.box(s * 17, 2, z, s * 17 + 1, 10, z + 1, wood);
      const H = s < 0 ? 29 : 23, X = s * 21;                                                                                            // the two ends, round on top
      for (let z = -11; z <= 11; z++) for (let y = 8; y <= H; y++) {
        const r = y - (H - 9), out = r > 0 && Math.hypot(z / 11.4, r / 9.6) > 1; if (out) continue;
        const a = z / 3.4, b = (y - (H - 9.5)) / 3.4, heart = (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0; if (heart && s < 0) continue;
        const rim = Math.abs(z) > 9 || y < 10 || (r > 0 && Math.hypot(z / 9.6, r / 7.8) > 1); for (const x of rim ? [-1, 0, 1] : [0]) v.set(X + x, y, z, rim ? (y % 5 === 0 ? DARK : wood) : pick(["#b8824c", "#b07a44"], y >> 1, z >> 1));
      }
      v.box(X - 1, H + 1, -1, X + 1, H + 2, 1, DARK);
    }
    v.box(-20, 8, -11, 20, 9, 11, wood);
    for (const s of [-1, 1]) { const top = s < 0 ? 20 : 15; v.box(-20, top, s * 11 - (s > 0 ? 1 : 0), 20, top + 1, s * 11 + (s < 0 ? 1 : 0), wood); for (let x = -18; x <= 18; x += 3) v.box(x, 10, s * 11, x, top - 1, s * 11, x % 2 ? "#b8824c" : "#a87440"); }
    v.box(-20, 10, -10, 20, 13, 9, (x, y, z) => ((x + z) % 7 === 0 ? "#eee7d8" : "#f8f3e8"));                                              // the mattress
    for (let x = -19; x <= -7; x++) for (let z = -8; z <= 8; z++) { const d = Math.max(Math.abs(x + 13) / 6.6, Math.abs(z) / 8.6); for (let y = 14; y <= 14 + Math.round(2.4 * (1 - d ** 4)); y++) v.set(x, y, z, z % 8 === 0 ? "#cfe0f0" : "#ffffff"); }   // the pillow
    const Q = ["#e88a7a", "#f4e4b0", "#7fb0d8", "#9cc68a", "#f0b45a", "#d8a0c8"];
    for (let x = -1; x <= 19; x++) for (let z = -10; z <= 10; z++) {                                                                       // the quilt over the baby, turned down at the top
      const y = 14 + Math.round(7 * Math.sqrt(Math.max(0, 1 - (z / 9.5) ** 2)) * (x > 14 ? 1 - (x - 14) * 0.13 : 1)), p = Math.floor((x + 1) / 5), q = Math.floor((z + 10) / 5), seam = (x + 1) % 5 === 0 || (z + 10) % 5 === 0;
      for (let k = 14; k <= y; k++) v.set(x, k, z, x < 2 ? (z % 4 === 0 ? "#e8d8c0" : "#fffaf0") : seam ? "#fbf3e2" : (x + z) % 5 === 1 && hash(p, q) > 0.5 ? "#fbf3e2" : Q[(p * 2 + q * 5) % 6]);
    }
    return v;
  };
  const babyVox = () => {                                                  // his baby from pentecost.js, with this family's skin and hair
    const v = PROPS["swaddled-baby"].vox(), to = { "#f2c9a4": "#c08a5c", "#8a5a34": "#1c1410", "#efb096": "#c87a5c" };
    for (const c of v.m.values()) c[3] = to[c[3]] || c[3];
    return v;
  };
  PROPS["baby-cradle"] = function (THREE, { spec } = {}) {
    const k = spec?.size ?? 0.025, group = new THREE.Group(), rock = new THREE.Group(), baby = new THREE.Group();
    rock.add(cradleVox().mesh(THREE, k)); baby.add(babyVox().mesh(THREE, k * 0.72)); baby.rotation.set(-0.95, 0, 0, "YXZ"); baby.position.set(-7.5 * k, 21.5 * k, 0.5 * k); rock.add(baby); group.add(rock);
    return { group, tick(t, idle) { rock.rotation.x = Math.sin(idle * 1.1) * 0.035; baby.rotation.z = Math.sin(idle * 0.9 + 1) * 0.04; } };
  };
  PROPS["baby-cradle"].vox = () => { const v = cradleVox(); for (const [x, y, z, c] of babyVox().m.values()) { const a = 0.95, Y = y * 0.72, Z = z * 0.72; v.set(Math.round(x * 0.72 - 7.5), Math.round(21.5 + Y * Math.cos(a) + Z * Math.sin(a)), Math.round(0.5 - Y * Math.sin(a) + Z * Math.cos(a)), c); } return v; };

  // ───────── a room: floorboards, white panels, flowered wallpaper, a deep window with a garden behind it ─────────
  // L, R: the side walls; wx: the window's middle.
  function room(THREE, scene, { L = -3.1, R = 3.1, Z = -2.3, wx = 0, ww = 1.5, paper, flower, stem, cloth }) {
    scene.background = new THREE.Color("#a9d6f6");
    const V = 0.05, A = fineLayer(V), P = fineLayer(0.025), far = fineLayer(0.2), H = 3.1, Y0 = 0.95, Y1 = 2.25;
    const boards = (x, y, z) => { const b = Math.floor(x / 5), e = mod(z + b * 17, 34) === 0; return mod(x, 5) === 0 || e ? "#8a5c34" : pick(["#b98450", "#b17c48", "#c08c58", "#aa7643"], b, Math.floor((z + b * 17) / 34)); };
    A.box(L - 0.15, -0.05, Z - 0.15, R + 0.15, 0, 4.4, boards);
    const face = (u, y) => {                                               // one wall, block by block: u along it
      if (y < 4) return "#f3eee2"; if (y === 4) return "#d9d0bd";
      if (y < 19) { const p = mod(u, 16), e = y < 6 || y > 16 || p < 2; return e ? "#f6f1e6" : p === 2 || p === 15 || y === 6 || y === 16 ? "#dcd4c2" : "#eee8da"; }
      if (y < 21) return y === 19 ? "#fdf9ef" : "#e4dcc9"; if (y > 57) return y === 58 ? "#e0d8c6" : "#faf5ea";
      const a = Math.floor(u / 10), b = Math.floor(y / 10), i = mod(u, 10) - 5, j = mod(y, 10) - 5, k = (a + b) & 1;
      if (k && Math.abs(i) + Math.abs(j) === 1) return flower; if (k && !i && !j) return "#fff2b8"; if (k && ((i === 0 && j === -2) || (i === 1 && j === -3) || (i === -1 && j === -2))) return stem;
      return mod(u, 20) === 0 ? paper[2] : pick(paper, u >> 1, y >> 1);
    };
    A.box(L - 0.15, 0, Z - 0.15, R + 0.15, H, Z, (x, y) => face(x, y)); for (const x of [L, R]) A.box(x < 0 ? x - 0.15 : x, 0, Z, x < 0 ? x : x + 0.15, H, 4.4, (a, y, z) => face(z + 7, y));
    A.box(L, 0, Z, R, 0.15, Z + 0.05, "#f3eee2");
    // the window: cut through, a white frame with bars, a deep sill with a pot of flowers
    const a = wx - ww / 2, b = wx + ww / 2; A.cut(a, Y0, Z - 0.2, b, Y1, Z + 0.1);
    A.box(a - 0.1, Y0 - 0.05, Z, a, Y1 + 0.1, Z + 0.05, "#ffffff"); A.box(b, Y0 - 0.05, Z, b + 0.1, Y1 + 0.1, Z + 0.05, "#ffffff"); A.box(a, Y1, Z, b, Y1 + 0.1, Z + 0.05, "#ffffff"); A.box(a - 0.15, Y0 - 0.1, Z - 0.1, b + 0.15, Y0, Z + 0.15, "#fbf6ea");
    for (const x of [a + ww / 3, a + (2 * ww) / 3]) A.box(x - 0.025, Y0, Z - 0.1, x + 0.025, Y1, Z - 0.05, "#fbf8f0"); A.box(a, Y0 + 0.8, Z - 0.1, b, Y0 + 0.85, Z - 0.05, "#fbf8f0");
    for (const s of [-1, 1]) for (let u = 0; u < 14; u++) for (let y = P.r(Y0 - 0.35); y < P.r(Y1 + 0.2); y++) {                          // curtains in soft folds, tied back
      const t = (y * 0.025 - Y0 + 0.35) / (Y1 - Y0 + 0.55), w = 7 + 7 * Math.abs(t - 0.34) ** 0.8 * 1.5; if (u > w) continue;
      const x = wx + s * (ww / 2 + 0.14) - s * u * 0.025, d = 3 + Math.round(Math.sin(u * 1.25) * 1.3), tie = Math.abs(t - 0.34) < 0.02; for (let k = 0; k < 2; k++) P.set(P.r(x), y, P.r(Z + 0.06) + d + k, tie ? "#e8c25a" : y < P.r(Y0 - 0.35) + 3 ? "#fffaf0" : pick(cloth, u >> 1, y >> 4));
    }
    P.box(a - 0.3, Y1 + 0.18, Z + 0.1, b + 0.3, Y1 + 0.22, Z + 0.14, "#8a5a32"); for (const x of [a - 0.33, b + 0.3]) P.box(x, Y1 + 0.16, Z + 0.08, x + 0.05, Y1 + 0.24, Z + 0.16, "#c9a24a");
    const pot = (x) => { P.box(x - 0.09, Y0, Z - 0.05, x + 0.09, Y0 + 0.13, Z + 0.11, mix("#b8683a", 0.06)); P.box(x - 0.11, Y0 + 0.13, Z - 0.07, x + 0.11, Y0 + 0.16, Z + 0.13, "#a85a30"); P.ball(x, Y0 + 0.26, Z + 0.03, 0.15, 0.12, 0.12, (p, q, r) => (hash(p >> 1, q >> 1, r >> 1) > 0.66 ? pick([BLOOM[0], BLOOM[4]], p >> 1, r >> 1) : pick(LEAF, p, q, r)), 0.25); };
    pot(b - 0.24);
    // outside: a meadow, a white fence, soft hills, trees and clouds
    far.box(-9, -0.6, -16, 9, -0.2, Z - 0.6, (x, y, z) => pick(["#86b45e", "#7eab56", "#8fbc68"], x >> 1, z >> 1));
    for (const [x, z, w, h, c] of [[-5, -15, 6, 2.6, "#9cc48a"], [4, -16, 7, 3.2, "#a8cc98"]]) far.ball(x, -0.4, z, w, h, 2.4, (p, q, r) => mix(c, 0.04)(p >> 2, q >> 1, r >> 2));
    for (const [x, y, w] of [[-1.6, 4.0, 1.0], [2.2, 4.6, 1.3], [-4.6, 4.9, 1.1]]) for (const [d, e, r] of [[0, 0, 1], [0.9, -0.1, 0.7], [-0.9, -0.12, 0.65]]) far.ball(x + d * w, y + e, -15.6, r * w * 0.8, r * 0.42, 0.5, "#ffffff");
    for (let i = -30; i < 30; i++) { A.box(i * 0.2, -0.2, -5.0, i * 0.2 + 0.1, 0.85, -4.95, "#fbf8f0"); } for (const y of [0.2, 0.6]) A.box(-6, y, -5.05, 6, y + 0.1, -5, "#efe9dc");
    const put = (vox, size, x, z, ry = 0, y = -0.2) => { const T = fineLayer(size); for (const [p, q, r, c] of vox.m.values()) T.set(p, q, r, c); const m = T.mesh(THREE); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
    put(treeVox(2), 0.07, wx - 1.5, -7.2, 1); put(treeVox(4, "#f0a0b8"), 0.075, wx + 1.4, -8.2, 2); put(cypressVox(2), 0.06, wx + 0.1, -9.5);
    scene.add(aside(A.mesh(THREE)), P.mesh(THREE), far.mesh(THREE, { cast: false }));
    scene.add(new THREE.HemisphereLight("#ffffff", "#c8a888", 0.74)); const fill = new THREE.PointLight("#fff0d8", 0.42, 9, 1.2); fill.position.set(0.3, 2.3, 3.0); scene.add(fill);
    sun(THREE, scene, "#fff2d4", 0.5, [1.6, 9, 4.2], [0, 0, -0.5], 5);
  }

  SETS["cradle-room"] = function (THREE, scene) {
    room(THREE, scene, { wx: 0.1, ww: 1.5, paper: ["#cfe3ee", "#cde2ed", "#d6e8f2"], flower: "#f0a9b4", stem: "#8fb88a", cloth: ["#f6d27a", "#f2cb6e", "#f9da8a"] });
    const C = [0, -0.25], cradle = PROPS["baby-cradle"](THREE); cradle.group.position.set(C[0], 0, C[1]); scene.add(cradle.group);
    furnish.rug(THREE, scene, 0, -0.15, 2.7, 1.7, { colors: ["#6fa0c8", "#fbf3e2", "#e88a7a"] });
    furnish.bookcase(THREE, scene, -2.35, -2.27, { w: 1.0, h: 1.5, seed: 4, top: false, wood: "#a87440" }); furnish.sideboard(THREE, scene, 2.15, -2.27, { w: 1.2, h: 0.75, seed: 3, wood: "#a87440" });
    furnish.holyPicture(THREE, scene, 1.45, 1.85, -2.285, { kind: "marian", w: 0.3 }); furnish.photo(THREE, scene, 2.35, 1.72, -2.285, { seed: 4, w: 0.3, h: 0.24 });
    furnish.plant(THREE, scene, -1.4, -1.98, { kind: "fern" });
    // a teddy bear on the bookcase, building blocks, and a ball on the floor
    const P = fineLayer(0.02), bear = (x, y, z, r, c = ["#b07a44", "#a87240", "#b88450"]) => P.ball(x, y, z, r, r, r, (a, b, d) => pick(c, a >> 1, b >> 1, d >> 1)), bx = -2.35, by = 1.5, bz = -2.08;
    bear(bx, by + 0.15, bz, 0.15); bear(bx, by + 0.38, bz + 0.01, 0.12); for (const s of [-1, 1]) { bear(bx + s * 0.1, by + 0.49, bz, 0.045); bear(bx + s * 0.16, by + 0.2, bz + 0.05, 0.055); bear(bx + s * 0.1, by + 0.05, bz + 0.14, 0.06); P.box(bx + s * 0.05 - 0.01, by + 0.4, bz + 0.12, bx + s * 0.05 + 0.01, by + 0.43, bz + 0.15, "#1e1410"); }
    P.ball(bx, by + 0.35, bz + 0.11, 0.05, 0.04, 0.04, "#e8c89a"); P.box(bx - 0.02, by + 0.36, bz + 0.14, bx + 0.02, by + 0.38, bz + 0.17, "#3a2414"); P.box(bx - 0.08, by + 0.26, bz + 0.08, bx + 0.08, by + 0.3, bz + 0.14, "#c0392f");
    for (const [x, y, z, c] of [[1.75, 0, 0.15, "#e8574a"], [1.98, 0, 0.1, "#4f86c8"], [1.86, 0.18, 0.13, "#f0c048"]]) P.box(x, y, z, x + 0.18, y + 0.18, z + 0.18, (p, q, r) => { const e = [mod(p, 9), mod(q, 9), mod(r, 9)].filter((n) => n === 0 || n === 8).length; return e > 1 ? "#fff6e0" : c; });
    P.ball(-1.75, 0.17, 0.35, 0.17, 0.17, 0.17, (x, y, z) => ["#e8574a", "#fbf3e2", "#4f86c8", "#fbf3e2"][mod(Math.floor((Math.atan2(z * 0.02 - 0.35, x * 0.02 + 1.75) / Math.PI) * 4 + 8), 4)]);
    scene.add(P.mesh(THREE));
    return {
      marks: { mother: { pos: [-0.95, 0, -0.62], face: 0.75 }, father: { pos: [0.4, 0, -1.08], face: -0.3 } },
      solids: [[C[0], C[1], 1.14, 0.6, 0.6], [-2.35, -2.12, 1.0, 0.3, 1.9], [2.15, -2.1, 1.2, 0.36, 0.8]], solidNames: ["the cradle", "the bookcase", "the dresser"],
      shots: { wide: { pos: [0.35, 2.15, 3.5], look: [0.0, 0.8, -0.75] }, cradle: { pos: [0.1, 2.05, 2.2], look: [-0.15, 0.7, -0.6] } },
      tick(t, idle) { cradle.tick(t, idle); },
    };
  };

  SETS["family-corner"] = function (THREE, scene) {
    const W = -2.0, TZ = -0.55, P = fineLayer(0.02);
    room(THREE, scene, { L: W, R: 3.3, wx: 0.95, ww: 1.5, paper: ["#f3dfb8", "#f2ddb5", "#f7e6c6"], flower: "#c86a52", stem: "#8fa870", cloth: ["#7a9a5a", "#729252", "#84a464"] });
    // the table under the icons: white linen with an embroidered edge, the Bible, a candle, flowers
    const T0 = W + 0.06, T1 = W + 0.56, z0 = TZ - 0.72, z1 = TZ + 0.72, TOP = 0.68;
    for (const x of [T0 + 0.04, T1 - 0.1]) for (const z of [z0 + 0.06, z1 - 0.12]) P.box(x, 0, z, x + 0.06, TOP - 0.06, z + 0.06, (a, y, b) => (y % 9 < 2 ? DARK : pick(WOOD, a, y >> 2, b)));
    P.box(T0, TOP - 0.06, z0, T1, TOP, z1, (x, y, z) => pick(WOOD, x >> 1, y, z >> 3));
    const stitch = (u, y) => { const i = mod(u, 12) - 6, j = y - 6; return y < 1 || y === 12 ? "#a8242c" : Math.abs(i) + Math.abs(j) < 2 ? "#1e1a1a" : Math.abs(i) + Math.abs(j) === 4 || (Math.abs(i) === 5 && Math.abs(j) < 2) ? "#c0303a" : null; };
    P.box(T0, TOP, z0 + 0.1, T1 + 0.02, TOP + 0.02, z1 - 0.1, (x, y, z) => ((x + z) % 9 === 0 ? "#f1ebde" : "#fbf8f0"));
    for (let z = P.r(z0 + 0.1); z < P.r(z1 - 0.1); z++) for (let y = 0; y < 17; y++) P.set(P.r(T1 + 0.02), P.r(TOP) - 16 + y, z, stitch(z, y) || "#fbf8f0");
    const bz = TZ, bx = W + 0.32; P.box(bx - 0.13, TOP + 0.02, bz - 0.19, bx + 0.13, TOP + 0.1, bz + 0.19, (x, y, z) => (y === P.r(TOP + 0.02) || y === P.r(TOP + 0.1) - 1 ? "#8a1f28" : "#f4ecd8")); P.box(bx - 0.02, TOP + 0.1, bz - 0.11, bx + 0.02, TOP + 0.12, bz + 0.11, "#e8c25a"); P.box(bx - 0.06, TOP + 0.1, bz - 0.05, bx + 0.06, TOP + 0.12, bz - 0.01, "#e8c25a");
    const cz = TZ + 0.42; P.box(bx - 0.07, TOP + 0.02, cz - 0.07, bx + 0.07, TOP + 0.05, cz + 0.07, "#d8a838"); P.box(bx - 0.03, TOP + 0.05, cz - 0.03, bx + 0.03, TOP + 0.3, cz + 0.03, (x, y) => (y % 5 === 0 ? "#f2e6c4" : "#fbf2d8"));
    const vz = TZ - 0.44; P.ball(bx, TOP + 0.12, vz, 0.09, 0.11, 0.09, (x, y, z) => (y % 4 === 0 ? "#f6f1e6" : "#3f78b8")); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.03 + (i % 4) * 0.035, x = bx + Math.cos(a) * r, z = vz + Math.sin(a) * r * 1.4, y = TOP + 0.36 + hash(i, 4) * 0.12; P.box(x - 0.01, TOP + 0.2, z - 0.01, x + 0.01, y, z + 0.01, "#4f8a44"); P.ball(x, y, z, 0.045, 0.04, 0.045, BLOOM[[0, 2, 1, 4][i % 4]]); P.box(x - 0.01, y + 0.02, z - 0.01, x + 0.01, y + 0.05, z + 0.01, "#f6d860"); }
    // the icons, each with an embroidered cloth over it, and a wooden cross above
    const icon = (kit, z, y, spec) => { const g = PROPS[kit](THREE, { spec }).group; g.position.set(W + 0.07, y, z); g.rotation.y = Math.PI / 2; scene.add(g); };
    icon("christ-icon", TZ - 0.5, 1.12); icon("theotokos-icon", TZ + 0.5, 1.12, { v: 0.0125 });
    for (const z of [TZ - 0.5, TZ + 0.5]) for (let u = -23; u <= 23; u++) { const q = Math.abs(u), top = P.r(2.1) - Math.round((q / 23) ** 2 * 6), end = q > 17 ? P.r(1.18) : top - 4; for (let y = end; y <= top; y++) P.set(P.r(W) + (q > 17 ? 1 : 6), y, P.r(z) + u, (q > 17 && y - end < 13 ? stitch(u + 40, y - end) : y === top - 3 ? "#c0303a" : null) || "#fdfaf2"); if (q === 17 || q === 18) for (let k = 1; k < 7; k++) for (let y = top - 3; y <= top; y++) P.set(P.r(W) + k, y, P.r(z) + u, "#fdfaf2"); }
    for (const [a, b, c, d] of [[1.42, 1.96, -0.025, 0.025], [1.74, 1.8, -0.12, 0.12]]) P.box(W + 0.02, a, TZ + c, W + 0.06, b, TZ + d, mix("#6e4322", 0.06));
    scene.add(P.mesh(THREE));
    const flame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.03), new THREE.MeshLambertMaterial({ color: "#ffd27a", emissive: new THREE.Color("#ff9a2a") })); flame.position.set(bx, TOP + 0.34, cz); scene.add(flame);
    const glow = new THREE.PointLight("#ffc878", 0.5, 2.6, 1.6); glow.position.set(bx + 0.2, TOP + 0.5, cz); scene.add(glow);
    furnish.rug(THREE, scene, 0.35, -0.55, 3.0, 2.0, { colors: ["#8a2f3a", "#e8c878", "#2f4a7a"] });
    furnish.bookcase(THREE, scene, 2.65, -2.27, { w: 0.95, h: 1.6, seed: 5, top: "fern" }); furnish.photo(THREE, scene, -0.45, 1.75, -2.285, { seed: 6, w: 0.3, h: 0.24 }); furnish.photo(THREE, scene, -0.9, 1.55, -2.285, { seed: 2, w: 0.24, h: 0.3 }); furnish.plant(THREE, scene, -1.55, -1.95, { kind: "tall" });
    furnish.clock(THREE, scene, 2.1, 2.15, -2.29);
    const at = (x, z, turn) => ({ pos: [x, 0, z], face: Math.atan2(W - x, TZ - z) + turn });
    return {
      marks: { pa: at(0.58, -1.55, 0.7), ma: at(-0.42, -1.6, 0.8), dau: at(-0.78, -0.75, 0.75), son: at(0.12, -0.55, 0.75), gran: at(1.42, -1.05, 0.6) },
      solids: [[W + 0.31, TZ, 0.5, 1.44, 1.2], [2.65, -2.12, 0.95, 0.3, 1.9], [-1.55, -1.95, 0.45, 0.45, 1.1]], solidNames: ["the icon table", "the bookcase", "the plant"],
      shots: { wide: { pos: [0.4, 1.9, 3.7], look: [-0.2, 0.98, -0.9] }, close: { pos: [0.2, 1.75, 3.0], look: [0.05, 0.86, -0.9] } },
      tick(t, idle) { flame.scale.y = 1 + Math.sin(idle * 9) * 0.15; glow.intensity = 0.5 + Math.sin(idle * 7) * 0.04; },
    };
  };

  // Sister's garden (how-we-pray.js) as it is, with two more shots: Sister on the left and room for a quote card on the right, and both of
  // them on the right with room for the answers on the left, so no card lies over a face on a phone.
  const garden = SETS["sisters-garden"];
  if (garden) SETS["sisters-garden"] = function (THREE, scene, opts) {
    const base = garden(THREE, scene, opts);
    return { ...base, shots: { ...base.shots, talk: { pos: [-0.75, 1.4, 4.6], look: [0.6, 1.02, 1.35] }, answers: { pos: [-1.3, 1.7, 6.6], look: [-0.85, 1.05, 1.2] } } };
  };

  // the court of the Temple (how-we-live.js) for Jesus' story in Luke 18: one man near the steps, the other far off
  SETS["temple-two-men"] = function (THREE, scene, opts) {
    const base = SETS["temple-court"](THREE, scene, opts);
    return { ...base,
      marks: { ...base.marks, proud: { pos: [-0.95, 0, -1.7], face: 0.35 }, humble: { pos: [1.85, 0, 0.0], face: -0.35 }, "far-1": { pos: [-3.2, 0, -2.35], face: 0.5 }, "far-2": { pos: [-2.6, 0, -2.75], face: 0.3 }, "far-3": { pos: [0.5, 0, -3.3], face: -0.2 } },
      shots: { ...base.shots, wide: { pos: [0.4, 2.1, 5.0], look: [0.1, 1.25, -1.8] }, proud: { pos: [-0.2, 1.4, 2.0], look: [-1.45, 0.92, -1.8] }, humble: { pos: [1.95, 1.45, 3.6], look: [0.95, 0.85, 0.0] } } };
  };

  // the schoolyard (how-we-live.js) with two friends side by side
  SETS["school-prayer"] = function (THREE, scene, opts) {
    const base = SETS.schoolyard(THREE, scene, opts);
    return { ...base, marks: { ...base.marks, "side-l": { pos: [1.72, 0, -0.8], face: 0.2 }, "side-r": { pos: [2.46, 0, -0.75], face: -0.2 } }, shots: { ...base.shots, two: { pos: [1.95, 1.4, 2.35], look: [2.05, 0.75, -0.8] } } };
  };

  // the hill by the lake (how-we-live.js) for two people praying outdoors
  SETS["lake-prayer"] = function (THREE, scene, opts) {
    const base = SETS["beatitude-hill"](THREE, scene, opts), [x, y, z] = base.marks.jesus.pos;
    return { ...base, marks: { ...base.marks, opa: { pos: [x - 0.42, y, z + 0.1], face: 0.62 }, ina: { pos: [x + 0.36, y, z - 0.12], face: 0.3 } }, shots: { ...base.shots, two: { pos: [x + 1.75, y + 1.2, z + 3.1], look: [x + 0.2, y + 0.72, z] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
