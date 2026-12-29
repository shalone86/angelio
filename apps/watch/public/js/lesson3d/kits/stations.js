// "The Stations of the Cross" (How We Pray, lesson 10, Dec 2026). Loaded last: after how-we-live (its fine-block tools), the-cross and
// risen (the Easter garden). Places and props only: the people are his.
//   SETS["stations-church"]  the side aisle of a Latin church: stone pillars, stained glass, a red and cream floor, and seven of the
//                            fourteen Stations on the wall, each a painted picture under a small cross, with its number. Marks: g1…g5 (before
//                            the fourth station), in-1…in-5 (where they come from, under the earlier ones), cross-in, cross-by (the server
//                            with the cross). Shots: wide, card, pray.
//   SETS["jerusalem-way"]    an old stone street in Jerusalem: houses, doors, awnings, a stepped lane under an arch, the Temple far off.
//                            With `pilgrims: true` it is hundreds of years later: a red cross on the wall, climbing roses.
//                            Marks: jesus-in, jesus-1, jesus-2, tail-in, tail-1, tail-2 (Simon at the end of the cross), simon-far, mary, john,
//                            veronica-in, veronica, veronica-show, soldier, mary-2; p1-in…p5-in, p1…p5 (pilgrims). Shots: wide, card, pilgrims.
//                            Held: cross (it rides on the arm of `jesus-cross`), veil. Parts: way.lift (Simon lifts the end of the cross),
//                            way.face (the face of Jesus on the cloth).
//   SETS["stations-hill"]    a green hillside with a winding path and all fourteen stations as small stone shrines, up to a
//                            chapel with a cross. Marks: friar, h1…h5, up-1, up-2. Shots: wide, card.
//   SETS["stations-east"]    a bright Eastern church: the icon screen, candles, people round the Cross. Marks: tetrapod, priest-e, e0, e1, e3, e4. Shot: honor.
//   SETS["stations-easter"]  the Easter garden (risen.js) at sunrise, full of flowers. Marks: risen, near-l, near-r. Shot: risen.
//   PROPS["station-plaque"] (n: 1 to 14), ["station-shrine"], ["veronica-veil"], ["heavy-cross"]: each with a .vox for his Drawings checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const { fineLayer, aside, mix, pick, ashlar, heldVox, sun, hash, treeVox, cypressVox, oliveVox, jarVox, LEAF, BLOOM } = root.LessonCore.voxels || {};   // (a test opens each kit by itself)
  const at = (x, z, face, y = 0) => ({ pos: [x, y, z], face });
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const GOLD = ["#e2b444", "#d8a838", "#ecc258"];
  const put = (THREE, scene, vox, size, x, y, z, ry = 0, o = {}) => { const L = fineLayer(size); for (const [a, b, c, q] of vox.m.values()) L.set(a, b, c, q); const m = L.mesh(THREE, o); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const skyPlane = (THREE, scene, cols, y0 = -6, y1 = 16, z = -34) => {
    const g = new THREE.PlaneGeometry(90, y1 - y0, 1, 40), c = [], C = new THREE.Color(), D = new THREE.Color(), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const k = (P.getY(i) / (y1 - y0) + 0.5) * (cols.length - 1), a = Math.min(cols.length - 2, Math.floor(k)); C.set(cols[a]).lerp(D.set(cols[a + 1]), k - a); c.push(C.r, C.g, C.b); }
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(c), 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); m.position.set(0, (y0 + y1) / 2, z); m.userData.ignoreBounds = true; scene.add(m); return m;
  };
  const clouds = (THREE, scene, list, color = "#ffffff", glow = "#8a94a0") => { const L = fineLayer(0.4); for (const [x, y, z, s] of list) for (const [a, b, r] of [[0, 0, 1.3], [1.5, -0.1, 1], [-1.5, -0.15, 0.9], [0.5, 0.5, 0.9]]) L.ball(x + a * s, y + b * s, z, r * s * 1.2, r * s * 0.55, r * s * 0.7, color); scene.add(L.mesh(THREE, { cast: false, recv: false, mat: { fog: false, emissive: new THREE.Color(glow) } })); };

  // ───────── the fourteen pictures: little painted reliefs, 38 wide and 36 high, his people drawn small (a face as on his
  // characters, two dots to a block). x across, y up, z out of the wall ─────────
  const W = 38, H = 36, SK = "#d6a274", JH = "#4a2c18", RED = "#a83030", BLUE = "#2f5fae", HALO = "#f6cf5a", WD = ["#6e4526", "#7a4e2c", "#623c20"];
  const NUMERAL = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];
  /** What is painted: calls set(x, y, z, color) for station n (1 to 14). */
  function paint(n, set) {
    const dot = (x, y, z, c) => { if (x >= 0 && x < W && y >= 0 && y < H) set(x, y, z, c); };
    const rect = (x0, y0, x1, y1, z, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) dot(x, y, z, typeof c === "function" ? c(x, y) : c); };
    // the sky and the ground behind: warm by day, dark on the hill, gold at the tomb
    const SKY = n >= 11 && n <= 13 ? ["#6a5688", "#57466f", "#7c6696"] : n === 14 ? ["#f0c890", "#e8bc84", "#f6d6a4"] : ["#f2dca6", "#ecd298", "#f7e6b8"], GR = n >= 11 ? ["#8c7a5c", "#7e6d50"] : ["#cdae78", "#c2a26a"];
    rect(0, 0, W - 1, H - 1, 0, (x, y) => (y < 6 ? pick(GR, x >> 1, y >> 1, n) : pick(SKY, x >> 2, y >> 1, n)));
    if (n <= 10) for (let i = 0; i < 6; i++) { const x = i * 7 - 2, h = 14 + Math.floor(hash(i, n, 3) * 11); rect(x, 6, x + 5, h, 0, (a, b) => (b === h ? "#a98a58" : (b - 2) % 6 < 2 && a - x === 2 ? "#8a6a42" : pick(["#dcc08a", "#d4b67e"], a >> 1, b >> 1, i))); }
    else if (n < 14) rect(0, 6, W - 1, 9, 0, (x, y) => (y < 9 - Math.abs(x - 19) / 7 ? pick(GR, x >> 1, y >> 1, 9) : pick(SKY, x >> 2, y >> 1, n)));
    /** One of his people: x the middle, y the feet. */
    const man = (cx, y0, { robe = "#7a8a5a", top = robe, hair = JH, skin = SK, belt = "#c9a640", beard = true, halo = false, veil = null, helm = false, bow = 0, z = 1, arms = "down", look = 0, h = 20 } = {}) => {
      const x = cx - 5, y = y0, hy = y + h - 12, hd = veil || hair, bx = x + bow;
      if (halo) for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) { const d = Math.hypot(a, b); if (d < 8.4) dot(bx + 5 + a, hy + 6 + b, z, d > 7.2 ? "#d9a038" : HALO); }
      rect(x + 1, y, x + 8, hy + 1, z + 1, (a, b) => (b < y + (hy - y) * 0.55 ? robe : top)); rect(x + 1, y + 3, x + 8, y + 3, z + 1, belt);
      if (arms === "down") for (const s of [0, 9]) { rect(x + s, hy - 3, x + s, hy + 1, z + 1, top); dot(x + s, hy - 4, z + 1, skin); }
      if (arms === "out") for (const s of [-1, 1]) { rect(s < 0 ? x - 5 : x + 9, hy - 1, s < 0 ? x : x + 14, hy + 1, z + 1, top); rect(s < 0 ? x - 7 : x + 15, hy - 1, s < 0 ? x - 6 : x + 16, hy + 1, z + 1, skin); }
      if (arms === "right" || arms === "left") { const s = arms === "right" ? 1 : -1; rect(s > 0 ? x + 8 : x - 4, hy - 2, s > 0 ? x + 13 : x + 1, hy, z + 3, top); rect(s > 0 ? x + 14 : x - 6, hy - 2, s > 0 ? x + 15 : x - 5, hy, z + 3, skin); }
      if (arms === "pray") { rect(x + 2, hy - 3, x + 7, hy - 2, z + 2, top); rect(x + 4, hy - 3, x + 5, hy - 1, z + 3, skin); }
      rect(bx, hy + 2, bx + 9, hy + 9, z + 2, hd); rect(bx + 1, hy + 10, bx + 8, hy + 11, z + 2, helm ? "#c8323a" : hd);        // his square head, a crown of hair
      rect(bx + 2, hy + 3, bx + 7, hy + 7, z + 3, skin); if (veil) { rect(bx - 1, hy - 1, bx, hy + 8, z + 2, veil); rect(bx + 9, hy - 1, bx + 10, hy + 8, z + 2, veil); }
      for (const e of [3, 6]) { rect(bx + e + look, hy + 5, bx + e + look, hy + 6, z + 4, "#2a1a10"); }
      if (beard) { rect(bx + 2, hy + 2, bx + 7, hy + 3, z + 4, hair); rect(bx + 3, hy + 1, bx + 6, hy + 1, z + 3, hair); }
    };
    /** A holy picture for the icon screen: one standing figure on gold, x 7 to 30. */
    function icon(who) {
      rect(7, 0, 30, H - 1, 0, (x, y) => (y < 4 ? pick(["#7a8a4a", "#6e7e42"], x >> 1, y) : pick(["#f2d892", "#eed086", "#f6e0a2"], x >> 1, y >> 1)));
      const S = { christ: { robe: "#a83030", top: "#a83030", belt: "#2f5fae" }, mary: { robe: "#2f5fae", top: "#7b2333", veil: "#7b2333", beard: false, belt: "#e2b444" }, michael: { robe: "#f0ead8", top: "#b0343c", hair: "#6a3a1e", beard: false }, gabriel: { robe: "#f0ead8", top: "#3a8a6a", hair: "#6a3a1e", beard: false }, john: { robe: "#8a6a3a", top: "#5a7a4a", hair: "#33200f" }, nicholas: { robe: "#f0ead8", top: "#8a3f6a", hair: "#d8d4cc", belt: "#e2b444" }, peter: { robe: "#3a6aa0", top: "#d8a040", hair: "#c8c4bc" }, paul: { robe: "#3a7a5a", top: "#a8443a", hair: "#4a2c18" }, andrew: { robe: "#4a7a4a", top: "#c8a060", hair: "#a8a49c" }, luke: { robe: "#7a5a9a", top: "#c86a4a", hair: "#5a3a1e" } }[who];
      if (who === "michael" || who === "gabriel") for (const s of [-1, 1]) for (let k = 0; k < 8; k++) rect(s < 0 ? 18 - 5 - (k >> 1) : 18 + 6, 9 + k, s < 0 ? 18 - 5 : 18 + 6 + (k >> 1), 9 + k, 1, k & 1 ? "#f6eed8" : "#e2d4b0");
      man(18, 2, { ...S, halo: true, h: 28, arms: who === "mary" ? "pray" : "down" });
      if (who === "mary") { rect(16, 9, 21, 15, 5, "#e8b84a"); rect(16, 15, 21, 20, 5, JH); rect(17, 15, 20, 18, 6, SK); dot(17, 17, 7, "#2a1a10"); dot(20, 17, 7, "#2a1a10"); }
      if (who === "christ" || who === "nicholas" || who === "paul" || who === "luke") { rect(20, 9, 24, 15, 5, "#c8323a"); rect(21, 10, 23, 14, 6, "#ecc258"); }
      if (who === "peter") { rect(21, 8, 22, 15, 5, "#8a8a94"); rect(20, 14, 23, 16, 5, "#a4a4ae"); }
    }
    if (typeof n === "string") return icon(n);
    const JESUS = { robe: RED, top: BLUE, halo: true };
    const beam = (x0, y0, x1, y1, w, z) => { const L = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5); for (let i = 0; i <= L; i++) { const x = Math.round(x0 + (x1 - x0) * i / L), y = Math.round(y0 + (y1 - y0) * i / L); for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) dot(x + a, y + b, z, pick(WD, x >> 1, y >> 1, 4)); } };
    /** The cross on a shoulder: the long beam from the ground behind up past him, the short one across it. */
    const carried = (x0, y0, x1, y1, z) => { beam(x0, y0, x1, y1, 3, z); const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, mx = x1 - ux * 7, my = y1 - uy * 7; beam(mx - uy * 8, my + ux * 8, mx + uy * 8, my - ux * 8, 3, z); };
    if (n === 1) { rect(24, 6, 37, 9, 1, "#e6dcc8"); rect(26, 10, 37, 11, 1, "#d8ccb2"); rect(35, 12, 37, 33, 1, "#efe6d4"); rect(34, 32, 37, 34, 2, "#d9ab3c"); man(29, 12, { robe: "#f0ead8", top: "#7a3a8a", hair: "#5a4a3a", beard: false, arms: "left", h: 20 }); man(11, 4, { ...JESUS, h: 21, look: 1 }); }
    if (n === 2) { carried(1, 5, 33, 26, 1); man(18, 4, { ...JESUS, arms: "right", h: 21, look: 1 }); }
    if (n === 3 || n === 7 || n === 9) { const f = n === 7 ? -1 : 1; if (f > 0) carried(1, 14, 34, 22, 1); else carried(36, 14, 4, 22, 1); man(n === 9 ? 21 : 19, 2, { ...JESUS, h: 15, bow: 2 * f, arms: f > 0 ? "right" : "left", look: f > 0 ? 1 : 0 }); rect(6, 2, 31, 3, 2, (x) => pick(["#a08458", "#94784e"], x >> 1, 1, n)); if (n === 9) { rect(28, 6, 37, 10, 0, "#9a8258"); for (const [x, h] of [[30, 17], [34, 20]]) { rect(x, 10, x, h, 0, WD[2]); rect(x - 1, h - 2, x + 1, h - 2, 0, WD[2]); } } }
    if (n === 4) { carried(0, 6, 25, 29, 1); man(12, 4, { ...JESUS, h: 21, look: 1 }); man(28, 4, { robe: BLUE, top: "#7b2333", veil: "#7b2333", beard: false, halo: true, arms: "left", h: 19, look: 0 }); }
    if (n === 5) { carried(2, 9, 36, 25, 1); man(26, 4, { ...JESUS, h: 21, look: 1 }); man(9, 4, { robe: "#a8582c", top: "#d9a552", hair: "#1a1210", skin: "#8a5636", belt: "#4a7a4a", arms: "right", h: 20, look: 1 }); }
    if (n === 6) { carried(0, 7, 24, 30, 1); man(11, 4, { ...JESUS, h: 21, look: 1 }); man(29, 3, { robe: "#7a3a6a", veil: "#5fa39a", beard: false, h: 18 }); rect(19, 7, 25, 14, 5, (x, y) => (y === 14 ? "#e4dcc8" : (x + y) % 5 === 0 ? "#ebe4d4" : "#fbf8ee")); }
    if (n === 8) { carried(0, 7, 22, 30, 1); man(9, 4, { ...JESUS, h: 21, arms: "right", look: 1 }); man(24, 3, { robe: "#5a6a9a", veil: "#c8b890", beard: false, arms: "pray", h: 17 }); man(33, 4, { robe: "#8a4a3a", veil: "#a8584a", beard: false, arms: "pray", h: 19, z: 0 }); }
    if (n === 10) { man(13, 4, { robe: "#efe6d0", top: "#efe6d0", halo: true, h: 21, arms: "pray" }); man(29, 4, { robe: "#b0262c", top: "#9aa0a8", hair: "#8d949e", helm: true, beard: false, h: 20 }); rect(19, 5, 25, 15, 5, (x, y) => (y > 13 ? "#8e2424" : x % 3 === 0 ? "#92282a" : RED)); }
    if (n === 11 || n === 12) { const y0 = n === 11 ? 2 : 7; beam(18, 0, 18, 33, 3, 1); beam(6, y0 + 15, 31, y0 + 15, 3, 1); rect(16, 32, 23, 34, 2, "#efe6d0"); man(19, y0, { robe: SK, top: SK, belt: "#efe6d0", halo: true, h: 20, arms: "out", bow: 0 }); rect(15, y0 + 2, 22, y0 + 4, 3, "#efe6d0");
      if (n === 12) { man(6, 1, { robe: BLUE, top: "#7b2333", veil: "#7b2333", beard: false, arms: "pray", h: 17 }); man(32, 1, { robe: "#2f8a4c", top: "#c8262f", hair: "#6a3a1e", beard: false, arms: "pray", h: 17 }); } }
    if (n === 13) { beam(18, 2, 18, 34, 3, 1); beam(5, 27, 32, 27, 3, 1); for (let x = 7; x < 31; x++) { const y = 26 - Math.round(4 * Math.sin((x - 7) / 23 * Math.PI)); rect(x, y - 2, x, y + 1, 3, x % 4 ? "#fbf8ee" : "#e6dfce"); }
      man(19, 3, { robe: BLUE, top: "#7b2333", veil: "#7b2333", beard: false, halo: true, h: 19 }); rect(6, 5, 27, 9, 5, (x, y) => (x > 12 && x < 19 ? "#efe6d0" : y === 5 ? "#c08e62" : SK)); rect(27, 4, 34, 11, 5, JH); rect(28, 6, 32, 11, 6, SK); rect(27, 4, 32, 5, 6, JH); rect(29, 8, 30, 8, 7, "#8a5a3a"); rect(29, 10, 30, 10, 7, "#8a5a3a"); }
    if (n === 14) { for (let x = 2; x < 36; x++) for (let y = 3; y < 31; y++) if (Math.hypot((x - 19) / 17, (y - 3) / 27) < 1) dot(x, y, 1, pick(["#a89a84", "#9c8e78", "#b2a48e"], x >> 2, y >> 2, 7)); rect(8, 4, 27, 19, 2, (x, y) => (Math.hypot((x - 17.5) / 10, (y - 4) / 16) < 1 ? "#3a3038" : pick(["#a89a84", "#9c8e78"], x >> 2, y >> 2, 7)));
      rect(9, 5, 26, 7, 3, "#cdbb9a"); rect(10, 8, 25, 11, 4, (x) => (x % 4 === 0 ? "#dcd4c2" : "#f8f4ea")); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.hypot(a, b) < 4.4) dot(11 + a, 12 + b, 3, HALO); rect(9, 9, 13, 13, 5, "#f8f4ea"); for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) if (Math.hypot(a, b) < 7.5) dot(31 + a, 10 + b, 4, Math.hypot(a, b) > 6 ? "#8a7c66" : "#c4b698"); }
  }
  /** Station n's number in Roman letters, five blocks high, its middle at x 0. */
  const LETTER = { I: ["1", "1", "1", "1", "1"], V: ["10001", "10001", "01010", "01010", "00100"], X: ["10001", "01010", "00100", "01010", "10001"] };
  const numeral = (n, set) => { const txt = [...NUMERAL[n - 1]], w = txt.reduce((a, c) => a + LETTER[c][0].length + 1, -1); let cx = -Math.floor(w / 2); for (const c of txt) { LETTER[c].forEach((row, j) => [...row].forEach((q, i) => { if (q === "1") set(cx + i, 4 - j); })); cx += LETTER[c][0].length + 1; } };
  /** The picture in its frame: carved wood with a gold edge, a round top, a small cross over it, and its number on a plate below.
   *  The middle of the foot is at 0; the back of the frame at z 0. */
  const plaqueVox = (n = 2, plate = true) => {
    const v = new Vox(), X = -W / 2, Y = plate ? 14 : 4, wood = (x, y) => pick(["#6a4026", "#5e3820", "#744a2c"], x >> 2, y >> 1, 6);
    for (let x = -4; x < W + 4; x++) for (let y = -4; y < H + 10; y++) {
      const cx = Math.abs(x - W / 2 + 0.5), arch = (o) => cx < W / 2 + o && (y < H - 6 || Math.hypot(cx / (W / 2 + o), (y - (H - 6)) / (14 + o)) < 1) && y >= -o;
      if (!arch(4)) continue; const inner = arch(0); if (inner && y < H) continue;
      const lip = !inner && arch(1.2); for (let z = 0; z < (lip ? 4 : 5); z++) v.set(X + x, Y + y, z, lip ? pick(GOLD, x, y) : inner ? pick(["#2f4f8e", "#345696"], x >> 1, y >> 1) : wood(x, y));
      if (inner) { for (let z = 1; z < 5; z++) v.m.delete(`${X + x},${Y + y},${z}`); if ((x * 3 + y * 5) % 11 === 0) v.set(X + x, Y + y, 1, GOLD[0]); }
    }
    paint(n, (x, y, z, c) => v.set(X + x, Y + y, z, c));
    v.box(-1, Y + H + 8, 1, 1, Y + H + 23, 3, mix("#8a5630", 0.08)); v.box(-5, Y + H + 16, 1, 5, Y + H + 18, 3, mix("#8a5630", 0.08)); for (const [x, y] of [[0, 23], [-5, 17], [5, 17]]) v.set(x, Y + H + y, 3, GOLD[2]);
    if (plate) {
      v.box(-11, 0, 0, 11, 8, 2, "#efe6d2"); for (let x = -11; x <= 11; x++) for (const y of [0, 8]) v.set(x, y, 3, GOLD[1]); for (const x of [-11, 11]) for (let y = 0; y <= 8; y++) v.set(x, y, 3, GOLD[1]);
      numeral(n, (x, y) => v.set(x, y + 2, 3, "#5a2230"));
    }
    return v;
  };
  const plaque = (THREE, scene, n, size, x, y, z, ry = 0, plate = true) => { const k = n + "|" + size + "|" + plate, m = (scene.userData.plaques ||= {})[k] ? scene.userData.plaques[k].clone() : (scene.userData.plaques[k] = put(THREE, scene, plaqueVox(n, plate), size, 0, 0, 0, 0, { mat: { emissive: new THREE.Color("#1c1610") } })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  PROPS["station-plaque"] = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(plaqueVox(spec?.n ?? 2).mesh(THREE, spec?.size ?? 0.024)); return { group }; }; PROPS["station-plaque"].vox = () => plaqueVox(5, false);

  // ───────── a wayside station: a stone pillar with a niche for the picture, a little tiled roof, a cross on top ─────────
  const shrineVox = () => {
    const v = new Vox(), st = ashlar(["#d8ccb4", "#ccc0a6", "#e2d8c2", "#c4b89c"], "x", 5, 8), sd = ashlar(["#d0c4ac", "#c6ba9f", "#dacfb8"], "z", 5, 8);
    for (let y = 0; y < 5; y++) for (let x = -13 + (y >> 1); x <= 12 - (y >> 1); x++) for (let z = -9 + (y >> 1); z <= 8 - (y >> 1); z++) v.set(x, y, z, st(x + 40, y, z));
    for (let y = 5; y < 46; y++) for (let x = -10; x <= 9; x++) for (let z = -6; z <= 5; z++) { if (x > -10 && x < 9 && z > -6 && z < 5) continue; if (y > 20 && y < 43 && z > 2 && Math.abs(x + 0.5) < 8.6) { v.set(x, y, 1, "#8a7a62"); continue; } v.set(x, y, z, y === 19 || y === 20 ? "#efe6d2" : y > 44 ? "#efe6d2" : Math.abs(x) > 8 ? sd(x, y, z + 30) : st(x + 40, y, z)); }
    v.box(-12, 19, -8, 11, 20, 8, "#e6dac0");
    for (let k = 0; k < 8; k++) for (let x = -13 + k; x <= 12 - k; x++) for (let z = -9 + k; z <= 9 - k; z++) if (k > 6 || x < -11 + k || x > 10 - k || z < -7 + k || z > 7 - k) v.set(x, 46 + k, z, pick(["#b8583a", "#a84e32", "#c46846"], x >> 1, k, z >> 1));
    v.box(-1, 54, -1, 0, 63, 0, mix("#6e4526", 0.08)); v.box(-5, 59, -1, 4, 60, 0, mix("#6e4526", 0.08));
    for (const [x, z] of [[-11, 7], [-9, 8], [8, 8], [10, 7], [-12, 3], [11, 2]]) { v.set(x, 5, z, LEAF[1]); v.set(x, 6, z, LEAF[0]); v.set(x, 7, z, BLOOM[mod(x * 3 + z, 6)]); }
    return v;
  };
  const shrinePic = (THREE, scene, n, s, x, y, z, ry) => { put(THREE, scene, shrineVox(), s, x, y, z, ry); const L = fineLayer(s * 0.44); paint(n, (a, b, c, q) => L.set(a - W / 2 - 1, b, c, q)); const m = L.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#1c1610") } }), g = new THREE.Group(), P = fineLayer(s * 0.62); for (let a = -9; a <= 9; a++) for (let b = 0; b < 11; b++) P.set(a, b, 0, Math.abs(a) === 9 || b === 0 || b === 10 ? GOLD[1] : "#fbf4e2"); numeral(n, (a, b) => P.set(a, b + 3, 1, "#5a2230")); const pm = P.mesh(THREE, { cast: false }); pm.position.set(-0.5 * s, 9.5 * s, 6.1 * s); g.add(pm); m.position.set(0, 23 * s, 2.05 * s); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); };
  PROPS["station-shrine"] = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(shrineVox().mesh(THREE, spec?.size ?? 0.04)); return { group }; }; PROPS["station-shrine"].vox = shrineVox;

  // ───────── the heavy cross: two rough beams, notched where they meet, tied with rope ─────────
  // It lies along z: the top at +z (in front of him), the long end behind. The short beam stands across it. 0 is where it rests at his shoulder.
  const CV = 0.0325, TAIL = 44, TOP = 31, BAR = 20, crossVox = () => {
    const v = new Vox(), wood = (a, b) => (x, y, z) => { const g = hash(Math.floor((a === "z" ? z : y) / 9), a === "z" ? y : z, b); return hash(x, y, z) > 0.965 ? "#4a2e1a" : g > 0.72 ? "#8a5c36" : g > 0.4 ? "#7c5230" : g > 0.15 ? "#704828" : "#664024"; };
    v.box(-2, -2, -TAIL, 1, 1, TOP, wood("z", 1)); v.box(-2, -18, BAR, 1, 17, BAR + 3, wood("y", 2));
    for (const z of [-TAIL, TOP]) for (let x = -2; x <= 1; x++) for (let y = -2; y <= 1; y++) v.set(x, y, z, (x + y) & 1 ? "#a87a4c" : "#b88a5a"); for (const y of [-18, 17]) for (let x = -2; x <= 1; x++) for (let z = BAR; z <= BAR + 3; z++) v.set(x, y, z, (x + z) & 1 ? "#a87a4c" : "#b88a5a");
    // rope: four neat bands, two turns each, close round the beams on every side of the joint
    const band = (set) => { for (let a = -3; a <= 2; a++) for (let b = -3; b <= 2; b++) if (a === -3 || a === 2 || b === -3 || b === 2) for (const k of [0, 1]) set(a, b, k, k ? "#cdb27a" : "#dcc690"); };
    for (const z0 of [BAR - 2, BAR + 4]) band((a, b, k, c) => v.set(a, b, z0 + k, c)); for (const y0 of [-4, 2]) band((a, b, k, c) => v.set(a, y0 + k, BAR + 2 + b, c));
    return v;
  };
  PROPS["heavy-cross"] = (THREE, { spec } = {}) => { const group = new THREE.Group(), m = crossVox().mesh(THREE, spec?.size ?? CV); if (spec?.up) { m.rotation.x = -Math.PI / 2; m.position.y = TAIL * (spec?.size ?? CV); } if (spec?.lean) m.rotation.x = -spec.lean; group.add(m); return { group }; };
  PROPS["heavy-cross"].vox = () => { const v = new Vox(); for (const [x, y, z, c] of crossVox().m.values()) if (z > TOP - 64) v.set(-y, z + 63 - TOP, x, c); return v; };

  // ───────── Veronica's veil: a white cloth with folds and a fringe; on it, for `face`, the face of Jesus ─────────
  const veilVox = (face = true) => {
    const v = new Vox();
    for (let x = -13; x <= 13; x++) for (let y = 0; y <= 27; y++) { const f = Math.round(Math.sin(x * 0.62) * 1.1), hang = Math.round(1.5 * Math.cos(x / 13 * 1.4)); if (y < hang) continue; v.set(x, y, f, y > 25 ? "#e2d8c0" : y < hang + 2 ? ((x & 1) ? "#d8c89c" : "#c9b47c") : f > 0 ? "#fdfaf2" : f < 0 ? "#e8e2d2" : "#f5f0e4"); }
    if (face) {
      const px = (x, y, c, z = 2) => { for (let k = Math.round(Math.sin(x * 0.62) * 1.1) + 1; k <= z; k++) v.set(x, y, k, c); };
      for (let x = -11; x <= 11; x++) for (let y = 3; y <= 26; y++) { const d = Math.hypot(x, y - 15); if (d < 11.6 && d > 9.9) px(x, y, "#e2b444"); else if (d <= 9.9 && ((Math.abs(x) <= 1 && y > 15) || (Math.abs(y - 15) <= 1))) px(x, y, "#efcf7a"); }
      for (let x = -6; x <= 6; x++) for (let y = 4; y <= 23; y++) { const a = Math.abs(x), hair = (Math.hypot(x / 6.4, (y - 15) / 8.2) < 1 && y > 9) || (a > 3 && a < 7 && y > 6 && y < 16), skin = Math.hypot(x / 4.1, (y - 14.5) / 6) < 1, beard = y < 11 && y > 4 && a < 4.2 - (10 - y) * 0.35; if (beard || hair || skin) px(x, y, skin && !beard ? (a > 3 ? "#c08a5c" : "#d6a274") : "#5a3820", skin || beard ? 3 : 2); }
      for (const s of [-1, 1]) { px(s * 2, 15, "#2a1a10", 4); px(s * 2, 14, "#2a1a10", 4); px(s * 2, 17, "#7a5030", 4); px(s * 3, 17, "#7a5030", 4); } px(0, 13, "#c08a5c", 4); px(0, 12, "#c08a5c", 4); px(-1, 9, "#a85a48", 4); px(0, 9, "#a85a48", 4); px(1, 9, "#a85a48", 4);
    }
    return v;
  };
  PROPS["veronica-veil"] = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(veilVox(spec?.face !== false).mesh(THREE, spec?.size ?? 0.021)); return { group }; }; PROPS["veronica-veil"].vox = () => veilVox(true);

  // ───────── the side aisle of a church, the stations along its wall ─────────
  SETS["stations-church"] = function (THREE, scene) {
    scene.background = new THREE.Color("#2a2026"); const A = fineLayer(0.1), B = fineLayer(0.05), G = fineLayer(0.05), WZ = -2.3, X = 6.6, N = 7, GAP = 1.55, sx = (i) => (i - 3) * GAP;
    const WALL = ["#f0e4cc", "#ebdec4", "#f4ead6", "#e6d8bc"], ST = ["#d4c4a4", "#cab998", "#dccdb0", "#c0ae8c"], stone = ashlar(ST, "x", 5, 12), pier = ashlar(["#dccfb4", "#d2c4a6", "#e4d9c2"], "x", 6, 9);
    // the floor: red clay and cream stone in a pattern of squares and crosses, a stone step along the wall
    for (let i = -80; i < 80; i++) for (let k = -30; k < 60; k++) { const a = mod(i, 10), b = mod(k, 10), cr = (a > 3 && a < 6 && b > 1 && b < 8) || (b > 3 && b < 6 && a > 1 && a < 8), edge = a === 0 || b === 0; A.set(i, -1, k, edge ? "#b9a684" : cr ? pick(["#e8dcc2", "#e0d2b6"], i >> 1, k >> 1) : pick(["#a8503a", "#9c4834", "#b25a42", "#a24c38"], i >> 1, k >> 1)); }
    // the wall: a stone foot, plaster, and over each station a tall window of colored glass between round pillars
    const win = (x, y) => { for (let i = 0; i < N; i++) { const d = Math.abs(x - sx(i)); if (d < 0.42) return { i, d, in: y > 2.95 && (y < 4.35 ? true : Math.hypot(d / 0.42, (y - 4.35) / 0.55) < 1) }; if (d < 0.52) return { i, d, rim: y > 2.85 && (y < 4.35 || Math.hypot(d / 0.52, (y - 4.35) / 0.65) < 1) }; } return {}; };
    for (let i = B.r(-X); i < B.r(X); i++) for (let j = 0; j < 108; j++) { const x = (i + 0.5) * 0.05, y = (j + 0.5) * 0.05, w = win(x, y); if (w.in) continue; const rim = w.rim || (w.i != null && w.d < 0.52 && y > 2.85 && y < 4.95 && Math.hypot(w.d / 0.52, Math.max(0, y - 4.35) / 0.65) < 1); for (let k = 0; k < 3; k++) B.set(i, j, B.r(WZ) - k, rim ? pick(["#e4d6ba", "#dacaaa"], i >> 2, j >> 2) : y < 0.62 ? stone(i, j, 0) : pick(WALL, i >> 3, j >> 3, 2)); if (rim) B.set(i, j, B.r(WZ) + 1, "#e9ddc4"); }
    B.box(-X, 0.6, WZ, X, 0.7, WZ + 0.15, "#e6d8bc"); B.box(-X, 0, WZ, X, 0.12, WZ + 0.2, (x, y, z) => pick(ST, x >> 3, 1, 1)); B.box(-X, 2.7, WZ, X, 2.78, WZ + 0.12, "#d9ab4a");
    for (let i = B.r(-X); i < B.r(X); i++) { const q = mod(i, 12); if (q < 6) for (let j = 0; j < 3; j++) if (Math.abs(q - 2.5) < 3 - j) B.set(i, B.r(2.6) + 1 + j - 4, B.r(WZ) + 1, q === 2 || q === 3 ? "#b8433a" : "#3f6aa0"); }     // a painted band of points under the gold line
    // the glass: small panes in lead, a different sign in each
    const PAL = [["#3f78c8", "#6aa0e0", "#f0c850"], ["#b8303c", "#e0606a", "#f6dc80"], ["#3a8a5a", "#74bc84", "#f0e0a0"], ["#7a4ab0", "#a880d4", "#f4d060"]];
    for (let i = 0; i < N; i++) for (let a = -9; a < 9; a++) for (let j = 58; j < 100; j++) { const y = (j + 0.5) * 0.05, d = Math.abs(a + 0.5) * 0.05; if (!(y > 2.93 && (y < 4.35 || Math.hypot(d / 0.44, (y - 4.35) / 0.57) < 1))) continue; const P = PAL[i % 4], u = a + 9, w = j - 58, lead = u % 6 === 0 || (w + u) % 9 === 0, cross = (Math.abs(a + 0.5) < 1 && j > 72 && j < 90) || (j > 82 && j < 85 && Math.abs(a + 0.5) < 4), edge = Math.abs(a + 0.5) > 7.4; G.set(B.r(sx(i)) + a, j, B.r(WZ) - 2, cross ? P[2] : lead ? "#2c2630" : edge ? P[(w >> 2) & 1 ? 2 : 0] : hash(u >> 1, w >> 2, i) > 0.5 ? P[0] : P[1]); }
    const glass = G.mesh(THREE, { cast: false, recv: false }); glass.material = new THREE.MeshBasicMaterial({ vertexColors: true }); scene.add(glass);
    // half-round pillars between the stations, with carved tops, and arches that spring from them
    for (let i = 0; i <= N; i++) { const x = sx(i) - GAP / 2; for (let a = -4; a <= 4; a++) for (let c = 0; c <= 4; c++) { const r = Math.hypot(a, c); for (let j = 0; j < 108; j++) { const w = j < 5 ? 4.6 : j < 8 ? 4 : j > 64 && j < 72 ? 3.2 + (j - 64) * 0.25 : 3; if (r <= w) B.set(B.r(x) + a, j, B.r(WZ) + 1 + c, j < 8 ? pick(ST, a, j >> 2) : j === 64 || j === 71 ? GOLD[0] : j > 64 && j < 71 ? ((a + j) & 1 ? "#efe4cc" : "#ddceb0") : pier(a + 20, j, 0)); } } }
    // the seven stations, a lamp and a little bunch of flowers under each
    const flames = []; for (let i = 0; i < N; i++) { const x = sx(i); plaque(THREE, scene, i + 1, 0.0205, x, 1.24, WZ + 0.054); B.box(x - 0.2, 0.98, WZ + 0.05, x + 0.2, 1.03, WZ + 0.3, "#8a5c34"); B.box(x - 0.15, 0.9, WZ + 0.05, x + 0.15, 0.98, WZ + 0.2, "#74492a"); B.box(x - 0.04, 1.03, WZ + 0.13, x + 0.05, 1.12, WZ + 0.22, "#c02a36");
      for (const [a, c] of [[-0.14, "#f4efe4"], [0.13, "#f0a0b8"]]) { B.box(x + a - 0.02, 1.03, WZ + 0.15, x + a + 0.03, 1.12, WZ + 0.2, "#5a8a48"); B.box(x + a - 0.05, 1.12, WZ + 0.13, x + a + 0.05, 1.18, WZ + 0.22, c); }
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.055, 0.028), new THREE.MeshBasicMaterial({ color: "#ffd070" })); f.position.set(x + 0.005, 1.155, WZ + 0.175); scene.add(f); flames.push(f); }
    // the aisle ends in a plain wall on each side
    for (const s of [-1, 1]) { const x0 = s * 6.35; B.box(Math.min(x0, x0 + s * 0.2), 0, WZ, Math.max(x0, x0 + s * 0.2), 5.4, 3.0, (x, y, z) => (y < 13 ? pick(ST, z >> 3, y >> 2) : pick(WALL, z >> 3, y >> 3, 4))); }
    const land = A.mesh(THREE, { cast: false }); scene.add(land, aside(B.mesh(THREE)));
    // light through the glass lies in soft colored patches on the floor
    const patches = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: new THREE.Color(PAL[i % 4][0]) }, b: { value: new THREE.Color(PAL[i % 4][2]) }, k: { value: 0.3 } }, vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 a; uniform vec3 b; uniform float k; varying vec2 u; void main(){ float e = smoothstep(1.0, 0.5, abs(u.x)) * smoothstep(1.0, 0.4, abs(u.y)); vec3 c = mix(a, b, step(abs(u.x), 0.22)); gl_FragColor = vec4(c * e * k, e * k); }" })); m.rotation.x = -Math.PI / 2; m.rotation.z = 0.12; m.position.set(sx(i) + 0.25, 0.012, -0.35); m.userData.ignoreBounds = true; m.renderOrder = 2; scene.add(m); patches.push(m); }
    scene.add(new THREE.HemisphereLight("#fff3e0", "#8a6a54", 0.68)); const fill = new THREE.PointLight("#ffe8c8", 0.42, 12, 1.2); fill.position.set(0.2, 2.6, 4.4); scene.add(fill); sun(THREE, scene, "#fff0d2", 0.5, [2.2, 9.5, 5.5], [0, 0, -0.8], 8);
    return {
      marks: { "in-1": at(-5.2, -0.95, 1.2), "in-2": at(-2.85, -0.1, 0.9), "in-3": at(-3.5, -1.25, 1.1), "in-4": at(-5.7, -0.25, 1.2), "cross-in": at(-1.75, -1.0, 1.0), g1: at(-1.95, -1.0, 0.95), g2: at(-1.0, -0.1, 1.05), g3: at(-0.15, -1.2, 1.2), g4: at(-2.95, -0.3, 1.2), "cross-by": at(0.95, -1.15, -0.45), g5: at(2.05, -0.75, -1.1), g6: at(3.0, -0.2, -1.05) },
      shots: { wide: { pos: [0.1, 1.9, 5.5], look: [0, 1.12, -1.2] }, card: { pos: [0.75, 1.9, 5.5], look: [0.85, 1.12, -1.2] }, pray: { pos: [0.02, 1.85, 5.45], look: [0.02, 1.08, -1.2] } },
      solids: [], solidNames: [],
      tick(t, idle) { flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 10 + i * 1.7) * 0.16; }); patches.forEach((p, i) => { p.material.uniforms.k.value = 0.3 + Math.sin(idle * 0.5 + i) * 0.04; }); },
    };
  };

  // ───────── an old street in Jerusalem ─────────
  SETS["jerusalem-way"] = function (THREE, scene, opts = {}) {
    const later = !!opts.pilgrims, V = 0.05, A = fineLayer(0.1), B = fineLayer(V), far = fineLayer(0.2), WZ = -2.0, LX0 = 1.0, LX1 = 2.7;
    scene.background = new THREE.Color(later ? "#8ec4ee" : "#b8cfe0"); scene.fog = new THREE.Fog(later ? "#f4e4c4" : "#e6dcc8", 16, 44); skyPlane(THREE, scene, later ? ["#fbe8c0", "#e2e6dc", "#a8d4f2", "#74b6ea"] : ["#eed9b8", "#dcd8cc", "#b4cbdc", "#93b4cf"], -2, 17);
    const T1 = ["#e6d4ac", "#dcc89c", "#eedfbc", "#d2bc8e"], T2 = ["#dcc6a2", "#d0b994", "#e6d3b2", "#c6ae86"], T3 = ["#efe0c0", "#e6d5b0", "#f5e9ce", "#dccaa2"], tones = [T1, T3, T2, T1, T3];
    // the houses: each front in cut stone of its own shade, a flat roof with a low wall round it
    const houses = [[-7.2, -5.0, 3.3, 0], [-5.0, -2.7, 2.75, 1], [-2.7, LX0, 3.45, 2], [LX1, 4.9, 2.9, 3], [4.9, 7.4, 3.6, 4]];
    const doors = [[-3.85, 0.92, 1.85, "#4a7a8a"], [-0.55, 1.0, 1.95, "#7a4a2a"], [3.75, 0.92, 1.85, "#5a7a4a"], [-6.1, 0.9, 1.8, "#7a4a2a"], [6.0, 0.95, 1.9, "#4a6a8a"]];
    const winds = [[-6.1, 2.35], [-4.4, 2.15], [-3.3, 2.15], [-2.0, 2.55], [-0.55, 2.7], [0.45, 1.6], [0.45, 2.7], [3.2, 2.2], [4.35, 2.2], [5.5, 2.8], [6.5, 2.8], [-1.95, 1.45]];
    const inDoor = (x, y) => doors.find(([dx, w, h]) => Math.abs(x - dx) < w / 2 && (y < h - w / 2 || Math.hypot(x - dx, y - (h - w / 2)) < w / 2)), rimDoor = (x, y) => doors.find(([dx, w, h]) => Math.abs(x - dx) < w / 2 + 0.16 && (y < h - w / 2 || Math.hypot(x - dx, y - (h - w / 2)) < w / 2 + 0.16));
    const inWin = (x, y) => winds.find(([wx, wy]) => Math.abs(x - wx) < 0.19 && y > wy && (y < wy + 0.34 || Math.hypot(x - wx, y - wy - 0.34) < 0.19));
    for (const [x0, x1, h, k] of houses) {
      const wall = ashlar(tones[k], "x", 5, 11), side = ashlar(tones[k], "z", 5, 11), z0 = B.r(WZ) - (k % 2);
      for (let i = B.r(x0); i < B.r(x1); i++) for (let j = 0; j < B.r(h); j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V; if (inDoor(x, y) || inWin(x, y)) continue; const rim = rimDoor(x, y); for (let d = 0; d < 4; d++) B.set(i, j, z0 - d, rim ? (Math.floor((y < 1.4 ? y : Math.atan2(y - 1.4, x - rim[0]) * 0.9) * 5) & 1 ? "#f2e6cc" : "#dfcca6") : hash(i >> 1, j >> 1, 9) > 0.985 ? "#b9a478" : wall(i, j, 0)); if (rim) B.set(i, j, z0 + 1, "#eadcbc"); }
      for (const e of [x0, x1]) for (let d = 4; d < 60; d++) for (let j = 0; j < B.r(h); j++) B.set(e === x0 ? B.r(x0) : B.r(x1) - 1, j, z0 - d, side(0, j, d));
      B.box(x0, h, WZ - 3, x1, h + 0.05, WZ + 0.05, "#d8c59c"); B.box(x0 - 0.03, h - 0.05, WZ - 0.1, x1 + 0.03, h + 0.05, WZ + 0.12, "#cbb68a"); for (let i = B.r(x0); i < B.r(x1); i++) for (let j = 0; j < 6; j++) if (mod(i, 14) < 9 || j < 2) B.set(i, B.r(h) + 1 + j, z0, wall(i, j, 3));
      // a room in the dark behind the openings
      B.box(x0 + 0.1, 0, WZ - 0.42, x1 - 0.1, h - 0.1, WZ - 0.36, (i, j) => pick(["#4a3a2c", "#443426", "#52402f"], i >> 2, j >> 2));
    }
    // doors of old planks with iron bands and a ring, a worn step before each
    for (const [dx, w, h, c] of doors) { for (let i = B.r(dx - w / 2); i < B.r(dx + w / 2); i++) for (let j = 0; j < B.r(h); j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V; if (!inDoor(x, y)) continue; const band = j === 7 || j === 8 || j === 24 || j === 25; B.set(i, j, B.r(WZ) - 3, band ? "#3c3632" : mod(i, 4) === 0 ? "#3a2c20" : mix(c, 0.1)(i >> 2, j >> 3, 1)); if (band && mod(i, 4) === 2) B.set(i, j, B.r(WZ) - 2, "#5c5650"); } B.box(dx + w / 2 - 0.25, 0.85, WZ - 0.1, dx + w / 2 - 0.15, 0.98, WZ - 0.05, "#c9a24a"); B.box(dx - w / 2 - 0.1, 0, WZ, dx + w / 2 + 0.1, 0.08, WZ + 0.3, (i, j, k) => pick(["#d8c8a4", "#cbb992"], i >> 3, 1)); }
    // windows: a wooden lattice set back in the wall, a stone sill, pots of herbs and flowers on some
    winds.forEach(([wx, wy], n) => { for (let i = -4; i < 4; i++) for (let j = 0; j < 11; j++) if ((i + j) % 3 === 0 || (i - j + 30) % 3 === 0) B.set(B.r(wx) + i, B.r(wy) + j, B.r(WZ) - 3, "#8a5c34"); B.box(wx - 0.27, wy - 0.07, WZ - 0.05, wx + 0.27, wy, WZ + 0.12, "#e8d9b6");
      if (n % 2 === 0) { B.box(wx - 0.18, wy, WZ + 0.0, wx + 0.18, wy + 0.1, WZ + 0.1, "#b0623c"); for (let a = -4; a < 4; a++) { const g = 2 + Math.floor(hash(a, n, 4) * 3); for (let j = 0; j < g; j++) B.set(B.r(wx) + a, B.r(wy) + 2 + j, B.r(WZ) + 1 + (j & 1), j === g - 1 && a % 2 ? BLOOM[mod(n + a, 6)] : pick(LEAF, a, j, n)); } } });
    // the stepped lane going up between the houses, an arch across it, a doorway of light at its end
    for (let s = 0; s < 14; s++) { const z = WZ - 0.15 - s * 0.42, y = 0.09 * (s + 1); B.box(LX0, 0, z - 0.42, LX1, y, z, (i, j, k) => (k === B.r(z) - 1 ? "#eadbb8" : pick(["#d6c39a", "#ccb78c", "#dfcea8"], i >> 3, j, k >> 3))); }
    const arch = ashlar(T3, "x", 5, 9), AX = (LX0 + LX1) / 2, AR = (LX1 - LX0) / 2 - 0.06; for (const [az, y0, top] of [[WZ - 1.2, 1.95, 3.35], [WZ - 4.2, 2.55, 3.7]]) for (let i = B.r(LX0); i < B.r(LX1); i++) for (let j = B.r(y0 - 0.1); j < B.r(top); j++) { const x = (i + 0.5) * V, y = (j + 0.5) * V, d = Math.hypot(x - AX, (y - y0) * 1.0); if (y > y0 ? d < AR * 0.98 && (y - y0) < AR * 0.98 && Math.hypot(x - AX, y - y0) < AR * 0.98 : Math.abs(x - AX) < AR) continue; for (let k = 0; k < 10; k++) B.set(i, j, B.r(az) - k, d < AR + 0.16 ? (Math.floor(Math.atan2(y - y0, x - AX) * 5) & 1 ? "#f4e8ce" : "#dcc8a0") : arch(i, j, 0)); }
    put(THREE, scene, jarVox(), 0.022, LX0 + 0.3, 0.27, WZ - 0.95); put(THREE, scene, jarVox(), 0.017, LX1 - 0.25, 0.45, WZ - 1.75, 0.7);
    // striped awnings on poles, a line of washing, jars and baskets by the walls, a stone bench
    const awning = (x0, x1, y, c1, c2, dep = 0.75) => { for (let k = 0; k < B.r(dep); k++) { const yy = y - Math.floor(k * 0.42) * V; for (let i = B.r(x0); i < B.r(x1); i++) { const s = mod(i - B.r(x0), 8) < 4; B.set(i, B.r(yy), B.r(WZ) + 1 + k, s ? c1 : c2); if (k === B.r(dep) - 1) { B.set(i, B.r(yy) - 1, B.r(WZ) + 1 + k, s ? c1 : c2); if (mod(i, 4) < 2) B.set(i, B.r(yy) - 2, B.r(WZ) + 1 + k, s ? c1 : c2); } } } };
    if (!later) { awning(-5.0, -2.75, 2.12, "#b8503a", "#f0e2c0"); awning(LX1 + 0.1, 4.75, 2.12, "#4a7a94", "#f0e2c0"); } else { awning(-5.0, -2.75, 2.12, "#5a8a5a", "#f4ecd4"); awning(LX1 + 0.1, 4.75, 2.12, "#c88a34", "#f4ecd4"); }
    for (const [x, z, s, r] of [[-2.45, -1.62, 0.03, 0], [-2.0, -1.72, 0.022, 1], [-5.35, -1.6, 0.032, 2], [5.15, -1.62, 0.03, 0.5], [5.6, -1.68, 0.022, 1.4]]) put(THREE, scene, jarVox(), s, x, 0, z, r);
    for (const [x, z, c] of [[-4.85, -1.6, ["#e8a838", "#d88a28"]], [2.95, -1.62, ["#7a9a3a", "#5a7a2a"]], [4.55, -1.62, ["#b83a34", "#d85a44"]]]) { for (let a = -5; a <= 5; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a / 5.4, b / 4.4); if (d > 1) continue; for (let j = 0; j < 5; j++) if (d > 0.72 || j === 0) B.set(B.r(x) + a, j, B.r(z) + b, (a + j) & 1 ? "#c79a58" : "#a87c40"); if (d < 0.75) { B.set(B.r(x) + a, 4, B.r(z) + b, pick(c, a >> 1, b >> 1)); if (hash(a >> 1, b >> 1, 2) > 0.5) B.set(B.r(x) + a, 5, B.r(z) + b, pick(c, a >> 1, b >> 1, 3)); } } }
    B.box(-1.75, 0.0, WZ + 0.02, -1.2, 0.34, WZ + 0.3, "#d2bf96"); B.box(-1.85, 0.34, WZ + 0.02, -1.1, 0.42, WZ + 0.34, "#eadcba");
    if (later) {
      // hundreds of years after: a red cross on the wall by the door, roses climbing up
      B.box(0.4, 0.95, WZ - 0.1, 0.5, 1.5, WZ + 0.05, "#a8553a"); B.box(0.25, 1.25, WZ - 0.1, 0.65, 1.35, WZ + 0.05, "#a8553a");
      for (let k = 0; k < 90; k++) { const a = k / 90, x = -2.6 + Math.sin(a * 9) * 0.12 + a * 0.4, y = 0.05 + a * 2.7; B.box(x, y, WZ + 0.02, x + 0.06, y + 0.06, WZ + 0.08, "#6a4a2c"); for (let q = 0; q < 3; q++) { const px = x + (hash(k, q, 1) - 0.5) * 0.5, py = y + (hash(k, q, 2) - 0.5) * 0.3; if (py > 0.1) B.box(px, py, WZ + 0.05, px + 0.08, py + 0.08, WZ + 0.12, hash(k, q, 3) > 0.7 ? pick(["#e06a7a", "#f4a8b0", "#d84a5c"], k, q) : pick(LEAF, k, q)); } }
    }
    // the ground: worn flagstones, big and small, each its own shade, a gutter by the wall
    const SL = ["#d8c8a2", "#cdbb92", "#e2d4b2", "#c2af86", "#d2c098"]; for (let i = -80; i < 80; i++) for (let k = -24; k < 60; k++) { const row = Math.floor(k / 6), u = i + (row & 1) * 5 + Math.floor(hash(row, 5) * 4), joint = mod(k, 6) === 0 || mod(u, 10) === 0; A.set(i, -1, k, joint ? "#a8956c" : pick(SL, Math.floor(u / 10), row, 3)); }
    // over the roofs: more of the city, white domes, the Temple with its gold, dry hills
    for (let i = 0; i < 26; i++) { const x = -10 + i * 0.82, h = 3.2 + hash(i, 31) * 1.7, z = -8.6 - (i % 3) * 1.3, w = 0.9 + hash(i, 32) * 0.7; far.box(x, 0, z - 0.8, x + w, h, z, (a, b, c) => pick(T2, a >> 1, b >> 1, i)); far.box(x - 0.1, h, z - 0.9, x + w + 0.1, h + 0.2, z + 0.1, "#c8b48a"); if (h > 3.6) far.box(x + w / 2 - 0.1, h - 0.8, z, x + w / 2 + 0.1, h - 0.4, z + 0.1, "#6a5236"); if (i % 5 === 1) far.ball(x + w / 2, h + 0.2, z - 0.4, 0.42, 0.45, 0.42, "#f4ecda"); }
    if (!later) { far.box(-7.6, 0, -17, -2.6, 5.6, -15, (a, b, c) => pick(["#f4eedc", "#ece4cc", "#faf5e8"], a >> 1, b >> 1, 1)); far.box(-6.6, 5.6, -17, -3.6, 7.2, -15.2, (a, b, c) => pick(["#f4eedc", "#faf5e8"], a >> 1, b >> 1, 2)); for (const [y, p] of [[5.6, 0.2], [7.2, -0.8]]) far.box(-7.6 - p, y, -17.2, -2.6 + p, y + 0.2, -14.8, "#e0b44a"); for (let k = 0; k < 5; k++) far.box(-6.3 + k * 0.6, 3.4, -15, -6.1 + k * 0.6, 6.8, -14.8, "#e0b44a"); }
    else { far.box(-6.4, 0, -16, -3.4, 4.8, -14, (a, b, c) => pick(["#e6d6b2", "#dcc9a0"], a >> 1, b >> 1, 1)); far.ball(-4.9, 4.8, -15, 1.7, 1.9, 1.7, (a, b, c) => pick(["#7f93b0", "#8b9fbc"], a, b, c)); far.box(-5.0, 6.7, -15.1, -4.8, 7.8, -14.9, "#f0c040"); far.box(-5.4, 7.2, -15.1, -4.4, 7.4, -14.9, "#f0c040"); }
    const hills = fineLayer(0.4); for (const [x, z, w, h, c] of [[-16, -26, 13, 7, "#c9b388"], [15, -26, 14, 7.6, "#c2ab80"], [0, -29, 18, 8, "#d6c49c"]]) hills.ball(x, 0, z, w, h, 2.4, (a, b, d) => (hash(a >> 1, b >> 1, d) > 0.86 ? "#93a066" : mix(c, 0.05)(a >> 2, b >> 1, d >> 1)), 0.05);
    clouds(THREE, scene, later ? [[-8, 11.5, -31, 1.1], [10, 12.5, -31, 1.2]] : [[-9, 11, -31, 1.5], [7, 12, -31, 1.7], [18, 10, -30, 1.2], [-20, 10, -30, 1.3]], later ? "#ffffff" : "#d8d4d4", later ? "#8a94a0" : "#5c5c64");
    put(THREE, scene, cypressVox(3, 52), 0.075, 6.4, 0, -6.2); put(THREE, scene, cypressVox(5, 60), 0.075, -5.6, 0, -6.4);
    scene.add(aside(A.mesh(THREE, { cast: false })), B.mesh(THREE), aside(far.mesh(THREE, { cast: false }), 2), hills.mesh(THREE, { cast: false }));
    scene.add(new THREE.HemisphereLight(later ? "#fff6e4" : "#f2ecea", "#a48a64", later ? 0.72 : 0.7)); const fill = new THREE.PointLight("#fff0d8", 0.3, 12, 1.2); fill.position.set(0, 2.5, 5); scene.add(fill); sun(THREE, scene, later ? "#ffe8b8" : "#ffeccc", later ? 0.62 : 0.5, [-3, 10, 6.4], [0, 0, -0.8], 9);
    const birds = root.LessonCore.critters ? root.LessonCore.critters(THREE, scene, [{ is: "bird-c", from: [7, 3.9, -4], to: [-7, 4.5, -5], first: 3, every: 18 }]) : () => {};
    // ── what is held: the cross lies on his arm, its long end on the ground behind him; the veil hangs between her two hands
    const none = new THREE.Vector3(0, 0, 0), cross = new THREE.Group(), tilt = new THREE.Group(), cm = crossVox().mesh(THREE, CV); tilt.add(cm); cross.add(tilt); cross.userData.box = none; cross.userData.grip = [0.008, 0.1, 0]; scene.add(cross);
    const veil = new THREE.Group(), cloth = veilVox(false).mesh(THREE, 0.0185), holy = veilVox(true).mesh(THREE, 0.0185); for (const m of [cloth, holy]) { m.position.y = -20 * 0.0185; veil.add(m); } veil.userData.box = none; veil.userData.grip = [0, -0.02, 0.115]; scene.add(veil);
    let lift = 0, seen = 0; const S = 1.35, DOWN = Math.asin((0.55 - 0.08) / (TAIL * CV)), UP = Math.asin((0.55 - 0.225) / S);   // how far it leans: its end on the ground, and held by Simon
    const face = 1.15, jx = Math.sin(face), jz = Math.cos(face), J1 = [-1.75, -0.33], J2 = [J1[0] + jx * 1.65, J1[1] + jz * 1.65], tail = ([x, z]) => at(x - jx * S, z - jz * S, face);
    return {
      held: later ? {} : { cross, veil },
      marks: {
        "jesus-in": at(-4.4, 0.3, face), "jesus-1": at(...J1, face), "jesus-2": at(...J2, face), "tail-in": at(-6.7, -0.2, 1.3), "tail-1": tail(J1), "tail-2": tail(J2),
        mary: at(0.1, -1.15, -1.15), john: at(1.15, -1.55, -0.7), "veronica-in": at(2.75, -1.35, -0.5), veronica: at(1.5, 0.98, -1.25), "veronica-show": at(1.75, 0.95, 0.05), soldier: at(-3.6, -1.5, 0.6), "mary-2": at(3.15, -0.35, -1.1), 
        "p1-in": at(-3.0, -0.35, 1.4), "p2-in": at(-4.05, -1.0, 1.4), "p3-in": at(-4.3, 0.15, 1.4), "p4-in": at(-5.3, -0.7, 1.4), "p5-in": at(-5.6, 0.35, 1.4),
        p1: at(1.95, 0.0, 0.4), p2: at(1.0, -0.75, 0.4), p3: at(0.2, 0.5, 0.5), p4: at(-0.85, -0.45, 0.55), p5: at(-1.3, 0.7, 0.6), "p-stay": at(3.1, -0.6, -0.7),
      },
      shots: { wide: { pos: [0.0, 1.75, 5.6], look: [-0.05, 0.95, -1.0] }, card: { pos: [0.55, 1.75, 5.5], look: [0.6, 1.35, -1.0] }, pilgrims: { pos: [0.1, 1.75, 5.5], look: [0.1, 1.28, -1.0] } },
      solids: [], solidNames: [],
      parts: { "way.lift": { fade: 0.6, set(k) { lift = smooth(k); } }, "way.face": { fade: 1.4, set(k) { seen = k; } } },
      tick(t, idle) { birds(idle); cross.position.set(0, -9, 0); veil.position.set(0, -9, 0); tilt.rotation.x = -(DOWN + (UP - DOWN) * lift); cloth.visible = seen < 0.5; holy.visible = seen >= 0.5; },
    };
  };

  // ───────── the fourteen stations up a green hill ─────────
  SETS["stations-hill"] = function (THREE, scene) {
    scene.background = new THREE.Color("#8ec8f0"); scene.fog = new THREE.Fog("#dcecf0", 22, 52); skyPlane(THREE, scene, ["#f2ecd4", "#d4e8ee", "#a2d2f2", "#72b4ea"], -2, 17, -30);
    const A = fineLayer(0.1), B = fineLayer(0.05), far = fineLayer(0.4), V = 0.1;
    // the hill, and the path that winds up it from side to side
    const rise = (x, z) => { const k = smooth((-1.9 - z) / 8.6); return k * (3.9 + 0.25 * Math.sin(x * 0.7)) * (1 - 0.35 * smooth((Math.abs(x) - 4) / 6)); }, stepY = (x, z) => Math.round(rise(x, z) / V) * V;
    const way = (z) => (z > -1.9 ? -0.2 + 0.0 * z : 2.25 * Math.sin((-1.9 - z) * 0.92) * Math.min(1, (-1.9 - z) / 1.2) * (1 - 0.35 * smooth((-z - 6) / 5)) - 0.2), isWay = (x, z) => Math.abs(x - way(z)) < (z > -1.9 ? 1.25 + (z + 1.9) * 0.5 : 0.46) / Math.max(0.55, 1 - Math.abs(way(z + 0.1) - way(z - 0.1)) * 0.0) + Math.sin(z * 5) * 0.05 && z < 1.4 + Math.sin(x * 2) * 0.1;
    const GR = ["#7fb24e", "#74a646", "#8bbc58", "#6a9a40"], ST = ["#e2d2a8", "#d8c698", "#eaddba", "#cdb988"];
    for (let i = -95; i < 95; i++) for (let k = -118; k < 48; k++) { const x = (i + 0.5) * V, z = (k + 0.5) * V; if (Math.abs(x) > 5.4 - z * 0.42) continue; const y = Math.round(rise(x, z) / V), w = isWay(x, z); for (let j = Math.max(-1, y - 4); j < y; j++) A.set(i, j, k, w ? pick(ST, i >> 1, k >> 1, 3) : pick(GR, i >> 1, k >> 1)); if (y <= 0) A.set(i, -1, k, w ? pick(ST, i >> 1, k >> 1, 3) : pick(GR, i >> 1, k >> 1));
      const h = hash(i, 5, k); if (!w && h > (z > -4 ? 0.93 : 0.95)) { const Y = y * V, patch = hash(i >> 4, 8, k >> 4); if (z > -1.6 && z < 1.5 && Math.abs(x + 0.2) < 3.7) { if (h > 0.985) B.box(x - 0.02, Y, z - 0.02, x + 0.03, Y + 0.05, z + 0.03, "#5c9238"); continue; } B.box(x - 0.02, Y, z - 0.02, x + 0.03, Y + 0.13, z + 0.03, "#5c9238"); if (patch > 0.3) { const c = BLOOM[Math.floor(patch * 6)]; B.box(x - 0.05, Y + 0.13, z - 0.05, x + 0.05, Y + 0.18, z + 0.05, c); B.box(x - 0.02, Y + 0.18, z - 0.02, x + 0.03, Y + 0.21, z + 0.03, "#f8d84a"); } } }
    // the stations: the first one close by, the others along the path, smaller as they climb away
    const spots = [[-2.35, -1.05, 0.031, 0.35], [2.55, -2.35, 0.027, -0.35], [0.95, -3.05, 0.025, 0.1], [3.05, -4.0, 0.024, -0.3], [1.05, -4.85, 0.023, -0.05], [-1.55, -4.15, 0.024, 0.3], [-3.35, -4.75, 0.024, 0.35], [-3.3, -6.3, 0.023, 0.3], [-1.2, -6.15, 0.022, 0.1], [1.1, -6.75, 0.022, 0], [2.95, -7.0, 0.022, -0.25], [2.6, -8.7, 0.021, -0.2], [0.75, -8.85, 0.021, 0], [-1.35, -9.0, 0.021, 0.15]];
    spots.forEach(([x, z, s, ry], i) => shrinePic(THREE, scene, i + 1, s, x, stepY(x, z) - 0.03, z, ry));
    // on top: a small white chapel with a red roof and a bell, and a tall cross beside it
    const CY = stepY(-0.4, -11.2) - 0.05, CZ = -11.2; for (let i = B.r(-1.5); i < B.r(0.7); i++) for (let j = 0; j < 44; j++) { const x = (i + 0.5) * 0.05, y = (j + 0.5) * 0.05, g = y > 1.4 ? (y - 1.4) * 1.15 : 0; if (Math.abs(x + 0.4) > 1.1 - g) continue; const door = Math.abs(x + 0.4) < 0.24 && (y < 0.75 || Math.hypot(x + 0.4, y - 0.75) < 0.24), rose = Math.hypot(x + 0.4, y - 1.4) < 0.2; B.set(i, B.r(CY) + j, B.r(CZ), door ? "#7a4a2a" : rose ? (Math.floor(Math.atan2(y - 1.4, x + 0.4) * 2.6) & 1 ? "#5a8ad0" : "#f0c850") : pick(["#f6f0e4", "#efe7d6"], i >> 2, j >> 2)); if (Math.abs(x + 0.4) > 1.0 - g && y > 1.4) for (let k = -24; k < 3; k++) B.set(i, B.r(CY) + j + 1, B.r(CZ) + k, pick(["#c05c40", "#b25238", "#cc6a4a"], j, k >> 1)); }
    for (let k = -24; k < 0; k++) for (let j = 0; j < 30; j++) for (const x of [-1.5, 0.65]) B.set(B.r(x), B.r(CY) + j, B.r(CZ) + k, pick(["#ece4d2", "#e4dac6"], k >> 2, j >> 2)); B.box(-0.6, CY + 2.2, CZ - 0.3, -0.2, CY + 2.75, CZ, "#f2eadc"); B.cut(-0.52, CY + 2.3, CZ - 0.35, -0.28, CY + 2.62, CZ + 0.05); B.box(-0.46, CY + 2.38, CZ - 0.2, -0.34, CY + 2.54, CZ - 0.1, "#d8a838"); B.box(-0.65, CY + 2.75, CZ - 0.35, -0.15, CY + 2.82, CZ + 0.05, "#b25238"); B.box(-0.43, CY + 2.8, CZ - 0.18, -0.37, CY + 3.3, CZ - 0.12, "#e2b444"); B.box(-0.58, CY + 3.05, CZ - 0.18, -0.22, CY + 3.12, CZ - 0.12, "#e2b444");
    // trees: cypresses beside the path, olives and fruit trees on the slopes; a low stone wall in front at the sides
    for (const [x, z, s, h, q] of [[-4.55, -3.4, 0.062, 50, 1], [4.75, -3.2, 0.064, 54, 2], [4.6, -5.6, 0.056, 50, 3], [-5.0, -6.2, 0.056, 52, 4], [-2.35, -10.6, 0.046, 48, 5], [1.6, -10.8, 0.046, 50, 6], [2.35, -11.1, 0.044, 44, 7], [-3.1, -11.0, 0.044, 44, 8]]) put(THREE, scene, cypressVox(q, h), s, x, stepY(x, z) - 0.05, z, q);
    for (const [x, z, s, f] of [[-6.6, -4.6, 0.07, 0], [6.7, -4.7, 0.07, 1], [-6.4, -8.0, 0.06, 1], [5.6, -8.4, 0.06, 0], [-5.4, -1.6, 0.058, 1], [5.9, -1.75, 0.06, 0]]) put(THREE, scene, f ? oliveVox(5) : treeVox(3, "#f0a0b8"), s, x, stepY(x, z) - 0.05, z, x);
    const field = ashlar(["#c8bca4", "#bdb096", "#d2c8b2", "#b0a288"], "x", 4, 8); for (const [x0, x1] of [[-7.0, -3.6], [3.7, 7.2]]) for (let i = B.r(x0); i < B.r(x1); i++) for (let j = 0; j < 7 + Math.floor(hash(i >> 2, 3) * 2.4); j++) for (let k = 0; k < 5; k++) B.set(i, j, B.r(-0.75) + k, field(i, j, k));
    far.box(-44, -0.6, -29.5, 44, -0.15, 8, (x, y, z) => pick(GR, x >> 1, 2, z >> 1)); for (const [hx, hz, hw, hh, c] of [[-20, -22, 14, 6.0, "#86b46c"], [19, -22, 15, 6.7, "#7dac68"], [-6, -25.6, 16, 7.8, "#9cc49a"], [12, -26.4, 16, 8.5, "#a8cbae"]]) root.LessonCore.voxels.farHill(far, hx, 0, hz, hw, hh, 2.6, (x, y, z) => mix(hash(x >> 1, y >> 1, z) > 0.85 ? "#5f9250" : c, 0.05)(x >> 2, y >> 1, z >> 2));
    clouds(THREE, scene, [[-9, 11.2, -28.5, 1.1], [7.5, 12.4, -28.5, 1.0], [18, 10.4, -28.5, 0.9]]);
    const land = far.mesh(THREE, { cast: false }); land.position.y = -0.06; scene.add(aside(A.mesh(THREE)), B.mesh(THREE), land);
    scene.add(new THREE.HemisphereLight("#f8fbff", "#9aa870", 0.74)); const fill = new THREE.PointLight("#fff0d8", 0.26, 12, 1.2); fill.position.set(0, 2.5, 5); scene.add(fill); sun(THREE, scene, "#fff2cc", 0.62, [3.6, 11, 6], [0, 0, -3], 11);
    const beasts = root.LessonCore.critters ? root.LessonCore.critters(THREE, scene, [{ is: "bird-c", from: [-8, 5.0, -8], to: [8, 5.6, -9], first: 2, every: 16 }]) : () => {};
    const up = (x, z, f) => at(x, z, f, stepY(x, z));
    return {
      marks: { friar: at(-1.2, -0.75, 0.5), h1: at(0.35, -0.15, -0.95), h2: at(1.4, -0.75, -0.95), h3: at(-0.35, 0.85, -2.2), h4: at(2.4, 0.05, -1.05), h5: at(-3.35, 0.1, 1.0), "up-1": up(1.9, -3.35, -0.4), "up-2": up(-2.35, -4.9, 0.5) },
      ground: (x, z) => stepY(x, z),
      shots: { wide: { pos: [0.1, 2.4, 6.5], look: [-0.05, 1.42, -2.4] }, card: { pos: [0.4, 2.35, 6.3], look: [0.3, 1.45, -2.4] } }, solids: spots.map(([x, z, s]) => [x, z, 26 * s, 18 * s, 1.6]), solidNames: spots.map((_, i) => "station " + (i + 1)),
      tick(t, idle) { beasts(idle); },
    };
  };

  // ───────── an Eastern church in the morning: the icon screen, and people round the Cross on its flowers ─────────
  SETS["stations-east"] = function (THREE, scene) {
    scene.background = new THREE.Color("#f0e4cc"); const A = fineLayer(0.1), B = fineLayer(0.05), G = fineLayer(0.05), WZ = -2.7, X = 6.4, flames = [];
    const flame = (x, y, z, s = 1) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.03 * s, 0.065 * s, 0.03 * s), new THREE.MeshBasicMaterial({ color: "#ffdc88" })); f.position.set(x, y, z); scene.add(f); flames.push(f); };
    // the floor: cream marble, a ring of green and red stones about the middle, gold lines
    for (let i = -80; i < 80; i++) for (let k = -30; k < 60; k++) { const d = Math.hypot(i + 0.5, k + 6.5), a = mod(i + k, 12), b = mod(i - k, 12), t = Math.atan2(k + 6.5, i + 0.5); A.set(i, -1, k, d < 26 ? (d > 24.6 || (d > 17.4 && d < 18.6) ? "#cfa24a" : d > 18 ? (Math.floor((t + Math.PI) * 12 / Math.PI) & 1 ? "#4f8468" : "#eee2ca") : pick(["#f2e8d4", "#ece0c8"], i >> 2, k >> 2)) : a === 0 || b === 0 ? "#d8b46a" : (Math.floor((i + k) / 12) + Math.floor((i - k) / 12)) & 1 ? pick(["#b86452", "#b05c4a"], i >> 2, k >> 2) : pick(["#f0e4cc", "#eadcc0"], i >> 2, k >> 2)); }
    // the back wall over the screen: sky blue with gold stars, two round-topped windows on each side
    const WIN = [-4.6, -2.75, 2.75, 4.6], win = (x, y, m) => WIN.some((c) => Math.abs(x - c) < 0.4 + m && y > 3.95 - m && (y < 5.0 || Math.hypot(x - c, y - 5.0) < 0.4 + m));
    for (let i = B.r(-X); i < B.r(X); i++) for (let j = B.r(2.9); j < 118; j++) { const x = (i + 0.5) * 0.05, y = (j + 0.5) * 0.05; if (win(x, y, 0)) { G.set(i, j, B.r(WZ) - 10, mod(i, 5) === 0 || mod(j, 6) === 0 ? "#e8d8b0" : pick(["#fff6da", "#fdeec4", "#fffaf0"], i >> 2, j >> 2)); continue; } const rim = win(x, y, 0.1), u = mod(i + (Math.floor(j / 12) & 1) * 7, 14), w = mod(j, 12), star = Math.abs(u - 7) + Math.abs(w - 6) < 2; for (let k = 0; k < (rim ? 2 : 1); k++) B.set(i, j, B.r(WZ) - 9 + k, rim ? pick(["#f4ead6", "#ecdfc4"], i >> 1, j >> 1) : star ? "#f2cc62" : pick(["#5c8cc4", "#5484bc", "#6494ca"], i >> 2, j >> 2)); }
    // the icon screen: white and gold, twisted gold columns, a row of great icons, a row of small ones, the Cross on top
    const Z0 = B.r(WZ), WHITE = ["#f8f1e2", "#f2e9d6", "#fbf6ea"], big = [[-3.75, "nicholas"], [-2.6, "gabriel"], [-1.42, "mary"], [1.42, "christ"], [2.6, "michael"], [3.75, "john"], [-4.9, "peter"], [4.9, "paul"]];
    const door = (x, y, m = 0) => Math.abs(x) < 0.62 + m && (y < 1.6 || Math.hypot(x, y - 1.6) < 0.62 + m);
    for (let i = B.r(-X); i < B.r(X); i++) for (let j = 0; j < 58; j++) { const x = (i + 0.5) * 0.05, y = (j + 0.5) * 0.05; if (door(x, y)) continue; const rim = door(x, y, 0.1), foot = j < 8, u = mod(i, 8), panel = j >= 2 && j < 6 && u > 1 && u < 6; for (let k = -2; k <= (rim ? 1 : foot ? 1 : 0); k++) B.set(i, j, Z0 + k, rim ? GOLD[(i + j) & 1] : foot ? (panel && k === 1 ? "#a8404a" : pick(WHITE, i >> 2, j >> 1)) : (j === 8 || j === 41 || j === 42 || j === 56 || j === 57) ? GOLD[i % 3 === 0 ? 1 : 0] : pick(WHITE, i >> 2, j >> 2)); }
    for (const j of [42, 57]) for (let i = B.r(-X); i < B.r(X); i++) for (let k = 1; k < 4; k++) if (k < 3 || mod(i, 4) < 2) B.set(i, j, Z0 + k, GOLD[(i >> 1) & 1]);
    for (const x of [-5.5, -4.32, -3.17, -2.02, -0.86, 0.86, 2.02, 3.17, 4.32, 5.5]) for (let j = 8; j < 42; j++) for (let a = -2; a <= 1; a++) for (let c = 1; c <= 3; c++) { const cap = j < 11 || j > 38; if (!cap && (a === -2 || a === 1) && c === 3) continue; B.set(B.r(x) + a, j, Z0 + c, cap ? GOLD[2] : mod(j + a * 2 + c, 6) < 3 ? "#fbf5e6" : GOLD[(j >> 1) & 1]); }
    // the royal doors: gold leaves with a cross of flowers and four small angels' stars, a red curtain over them
    for (let i = -13; i < 13; i++) for (let j = 0; j < 45; j++) { const x = (i + 0.5) * 0.05, y = (j + 0.5) * 0.05; if (!door(x, y)) continue; const seam = i === -1 || i === 0, a = Math.abs(i + 0.5), vine = Math.abs(a - 6.5 - Math.sin(j * 0.5) * 2.6) < 0.9, leaf = Math.abs(a - 6.5 + Math.sin(j * 0.5) * 2.6) < 0.9, top = y > 1.62; B.set(i, j, Z0 - 1, top ? pick(["#a8323c", "#9c2c36", "#b43c44"], i >> 1, 1) : seam ? "#9a6a22" : vine ? "#e2b456" : leaf ? "#c4d6ac" : j < 2 || j === 31 ? "#dba93c" : pick(["#faf4e6", "#f5ecd8"], i >> 1, j >> 1)); }
    for (const [i0, j0, i1, j1] of [[-1, 34, 0, 41], [-3, 38, 2, 39]]) for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) B.set(i, j, Z0, GOLD[2]);
    // the icons, painted like the stations
    const pic = (who, size, x, y) => { const L = fineLayer(size); paint(who, (a, b, c, q) => L.set(a - 19, b, c, q)); const m = L.mesh(THREE, { cast: false, mat: { emissive: new THREE.Color("#2a2010") } }); m.position.set(x, y, WZ + 0.052); scene.add(m); const w = 12 * size, h = H * size; for (let i = B.r(x - w - 0.06); i <= B.r(x + w + 0.02); i++) for (let j = B.r(y - 0.06); j <= B.r(y + h + 0.03); j++) { const px = (i + 0.5) * 0.05, py = (j + 0.5) * 0.05; if (px < x - w - size / 2 + 0.025 || px > x + w - size / 2 - 0.025 || py < y + 0.025 || py > y + h - 0.025) B.set(i, j, Z0 + 1, "#c8902e"); } };
    big.forEach(([x, who]) => pic(who, 0.0365, x + 0.018, 0.58)); ["andrew", "luke", "john", "mary", "christ", "john", "peter", "paul", "andrew", "luke", "nicholas"].forEach((who, i) => pic(who, 0.0148, -4.5 + i * 0.9 + 0.0075, 2.22));
    for (const [a, y, b, h] of [[-0.05, 2.9, 0.05, 1.0], [-0.3, 3.5, 0.3, 0.1], [-0.15, 3.72, 0.15, 0.08]]) B.box(a, y, WZ, b, y + h, WZ + 0.1, (i, j) => GOLD[(i + j) & 1]); for (let i = -4; i < 4; i++) B.set(i, B.r(3.16) - Math.round(i / 3), Z0, GOLD[0]), B.set(i, B.r(3.16) - Math.round(i / 3), Z0 + 1, GOLD[0]);
    // red glass lamps on chains between the great icons
    [-4.32, -3.17, -2.02, 2.02, 3.17, 4.32].forEach((x) => { for (let j = 0; j < 9; j++) B.set(B.r(x), B.r(2.05) - j, Z0 + 5, GOLD[0]); B.box(x - 0.05, 1.5, WZ + 0.2, x + 0.1, 1.6, WZ + 0.35, "#c8303c"); B.box(x - 0.05, 1.45, WZ + 0.2, x + 0.1, 1.5, WZ + 0.35, GOLD[0]); flame(x + 0.025, 1.64, WZ + 0.275); });
    // two brass stands full of thin candles, and tall white lilies in a vase by each
    for (const x of [-3.2, 3.2]) { const z = -1.75; B.box(x - 0.05, 0, z - 0.05, x + 0.05, 0.72, z + 0.05, GOLD[1]); B.box(x - 0.2, 0, z - 0.2, x + 0.2, 0.05, z + 0.2, GOLD[0]); B.box(x - 0.3, 0.72, z - 0.2, x + 0.3, 0.8, z + 0.2, (i, j, k) => GOLD[(i + k) & 1]); for (let i = 0; i < 9; i++) { const cx = x - 0.24 + (i % 5) * 0.12, cz = z - 0.08 + Math.floor(i / 5) * 0.16, h = 0.16 + hash(i, 6) * 0.1; const c = new THREE.Mesh(new THREE.BoxGeometry(0.03, h, 0.03), new THREE.MeshLambertMaterial({ color: "#fdf6e0" })); c.position.set(cx, 0.8 + h / 2, cz); scene.add(c); flame(cx, 0.8 + h + 0.03, cz, 0.85); } }
    // the side walls, cream over a red hem
    for (const s of [-1, 1]) B.box(s < 0 ? -X : X - 0.05, 0, WZ, s < 0 ? -X + 0.05 : X, 5.9, 3.0, (x, y, z) => (y < 16 ? "#a8404a" : y < 18 ? GOLD[0] : pick(["#f0e4cc", "#eadcc0"], z >> 3, y >> 3)));
    // a round of deep red carpet under the little table
    const C = fineLayer(0.05); for (let i = -20; i < 20; i++) for (let k = -15; k < 15; k++) { const d = Math.hypot((i + 0.5) / 20, (k + 0.5) / 15); if (d < 1) C.set(i, 0, k, d > 0.9 ? "#e0b44c" : d > 0.8 ? "#7a2030" : (Math.abs(mod(i, 8) - 3.5) + Math.abs(mod(k, 8) - 3.5) < 2.5) ? "#d8a84a" : "#a02c3a"); } { const m = C.mesh(THREE, { cast: false }); m.scale.y = 0.4; m.position.set(0, 0.002, -0.65); scene.add(m); }
    const glass = G.mesh(THREE, { cast: false, recv: false }); glass.material = new THREE.MeshBasicMaterial({ vertexColors: true }); scene.add(glass, aside(A.mesh(THREE, { cast: false })), B.mesh(THREE));
    scene.add(new THREE.HemisphereLight("#fffaf0", "#b8a08a", 0.72)); const fill = new THREE.PointLight("#fff4e2", 0.36, 12, 1.2); fill.position.set(0, 2.6, 4.2); scene.add(fill); sun(THREE, scene, "#fff4dc", 0.45, [2.4, 9.5, 5.5], [0, 0, -0.8], 8);
    return {
      marks: { tetrapod: at(0, -0.65, 0), "priest-e": at(-1.0, -1.05, 0.75), e0: at(1.0, -1.05, -0.75), e1: at(-2.75, -0.35, 1.0), e3: at(2.45, -0.35, -1.0), e4: at(-1.6, 0.35, 0.95) },
      shots: { honor: { pos: [0, 1.65, 5.7], look: [0, 1.05, -1.2] } },
      solids: [[0, -0.65, 0.6, 0.6, 0.8], [-3.2, -1.75, 0.6, 0.4, 1.0], [3.2, -1.75, 0.6, 0.4, 1.0]], solidNames: ["the little table", "a candle stand", "a candle stand"],
      tick(t, idle) { flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(idle * 9 + i * 1.7) * 0.15; }); },
    };
  };

  // ───────── Easter morning in the garden: risen.js, with the sun coming up and flowers everywhere ─────────
  SETS["stations-easter"] = function (THREE, scene, opts) {
    const base = SETS["easter-garden"](THREE, scene, opts), B = fineLayer(0.04), P = [1.75, 0.35];
    scene.background = new THREE.Color("#f6c890"); skyPlane(THREE, scene, ["#ffe6a8", "#ffd49a", "#f8bca0", "#d8b4cc", "#a8b8e4"], -2, 16, -24);
    scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.material?.color && ["9a8e7a", "8e826e"].includes(o.material.color.getHexString())) o.material.color.set("#7c6e60"); });
    for (const o of scene.children) if (o.isMesh && o.geometry.parameters?.width === 0.02 && o.geometry.parameters.height === 1.3) { o.position.x += o.position.x < 3 ? 0.004 : -0.004; o.position.z -= 0.006; }   // the sides of the tomb door, a hair in from the rock: no flicker
    for (let i = 0; i < 620; i++) { const x = -3.4 + hash(i, 1, 5) * 10, z = -1.5 + hash(i, 2, 5) * 4.6; if (Math.hypot(x - P[0], z - P[1]) < 0.62 || Math.hypot(x - 0.25, z - 0.8) < 0.7 || Math.hypot(x - 3.25, z - 0.75) < 0.7 || (Math.abs(x - 3) < 1.5 && z < -0.9) || (x < 0.6 && z < -0.6)) continue; const h = 0.08 + hash(i, 3) * 0.1; B.box(x, 0, z, x + 0.04, h, z + 0.04, pick(LEAF, i, 1)); if (hash(i, 4) > 0.45) { const c = pick(["#fbf6ee", "#f0a0b8", "#f0d060", "#fbf6ee", "#b07ad0", "#e8574a"], i >> 2, 2); B.box(x - 0.04, h, z, x + 0.08, h + 0.04, z + 0.04, c); B.box(x, h, z - 0.04, x + 0.04, h + 0.04, z + 0.08, c); B.box(x, h + 0.04, z, x + 0.04, h + 0.08, z + 0.04, "#f8d84a"); } }
    scene.add(B.mesh(THREE)); for (const [x, z, s, q] of [[-3.6, -7.6, 0.075, 1], [6.9, -5.0, 0.075, 2], [7.8, -6.0, 0.08, 3]]) put(THREE, scene, cypressVox(q, 54), s, x, 0, z, q);
    return { ...base, marks: { ...base.marks, risen: at(...P, 0.05), "near-l": at(0.25, 0.8, 0.8), "near-r": at(3.25, 0.75, -0.8) }, shots: { ...base.shots, risen: { pos: [1.8, 1.55, 5.3], look: [1.85, 1.05, -0.6] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
