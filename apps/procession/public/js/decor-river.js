// River Crossing's roadside (Procession!): a river town. The road is the riverside street: on the LEFT the river, with a
// stone quay and an iron rail on this side, and across the water a stone embankment up to the far bank's lane and houses;
// on the RIGHT the town on dry land. Every tile is its own stretch of that one town (by T.idx, five tiles in a ring):
//   0  a canal comes out of the town, under the road (the road is a bridge there, with parapets and the iron arch) and into the river
//   1  a water mill on the far bank, its wheel turning in the river
//   2  steps down to a landing on this side, with a rowboat tied up, and the town church on the right
//   3  a stone footbridge on two arches over to the far bank
//   4  the far bank is wild: grass down to a sandy edge, reeds and cattails, a willow over the water
// Water is low flat patches in speckled blues (darker in the middle, lighter at the edges) with glints that drift downstream
// (toward the procession, +z). Nothing is dug down: road.js's grass is solid at y 0, so the water lies on it and the banks rise
// instead (the far bank is FB_Y up, the quay has a kerb), which is what makes it read as lower than the land.
// The houses are his town houses (town-houses.js, two to a tile on each bank) once they have loaded; until then box houses stand in.
// The road's rules (decor-props.js) hold: only flat patches on the tarmac and the lamps' strip, nothing past the tile's ends.
import { VERGE_X, onlooker, bunting, lantern, streetFree, inStreetZ } from "./decor-props.js";
import { ROAD_HOUSES, HOUSE_SCALE, housePalette } from "./town-houses.js";

const TL = 48;                 // the tile's length (decor-stages.js TILE_LEN)
const SURF = 0.42;             // the water's see-through surface (kit.W); the bed lies under it at BED (kit.Q)
const BED = 0.1;
const WY = SURF - 0.04;        // things that float lie just on the surface (WY + 0.06 and up)
const QX = 38.4;               // the river's near edge (left side, distance from the road's middle)
const FX = 70;                 // the far embankment's face
const FB_Y = 3.2;              // the far bank's height
const BED_C = { sand: ["#c9b07a", "#b89c68", "#d4bc88", "#bea672"], weed: ["#7d8a5c", "#6f7d52", "#86906a"], deep: ["#3e5c5e", "#365258", "#44625f"] };
const WATER = { mid: ["#1e6299", "#215f96", "#1b5a90"], body: ["#2f86bf", "#2b80b9", "#3389c2", "#2a7fb6"], edge: ["#6bbfe0", "#76c4e2", "#62b6da"], shade: ["#174f7c", "#1a557f"] };
const STONE = ["#bdb5a4", "#b0a897", "#c7c0af", "#a8a08e", "#b8b09e"];
const COPE = ["#ddd6c4", "#d4ccb9", "#e4ddcc"];
const GRASS = ["#5fa14a", "#68ac52", "#579a44", "#6fb257", "#5c9c47"];
const IRON = "#2f3b4a";
const ROOFS = [["#b5433b", "#9c3a33"], ["#a0522d", "#8c4626"], ["#3f6f8f", "#365f7a"], ["#6b4a8a", "#5c3f78"], ["#8a5a3a", "#784d31"]];
const WALLS = ["#f0e6d2", "#f2d9c0", "#e6eef4", "#f0e0e6", "#ece4c4", "#e8d4b8"];

/** Water over a rectangle (x0 < x1, z0 < z1), as the 3D lessons draw it (believe.js, the Jordan): a bed of sand and pebbles at
 *  the edges and weed and mud further out, seen through a see-through surface that goes from pale at the banks to deep blue in
 *  the middle, with flecks of light on it. `deep(x, z)`: 0 at the banks to 1 in the middle. `shadeAt`: under a wall, darker. */
function water(k, x0, x1, z0, z1, { cw = 2, cd = 2.4, deep = () => 0.5, shadeAt = () => false, flecks = true } = {}) {
  const grid = (cw, cd, f) => { const nx = Math.max(1, Math.round((x1 - x0) / cw)), nz = Math.max(1, Math.round((z1 - z0) / cd)), w = (x1 - x0) / nx, d = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) f(x0 + (i + 0.5) * w, z0 + (j + 0.5) * d, w, d); };
  grid(cw * 1.5, cd * 1.33, (x, z, w, d) => { // the bed
    const q = deep(x, z) + (k.rnd() - 0.5) * 0.22;
    k.Q(w + 0.02, d + 0.02, x, BED, z, k.pick(q < 0.22 ? BED_C.sand : q < 0.5 ? BED_C.weed : BED_C.deep));
  });
  for (let i = 0, n = Math.round((x1 - x0) * (z1 - z0) / 60); i < n; i++) { // pebbles and weed on the bed
    const x = k.R(x0 + 0.5, x1 - 0.5), z = k.R(z0 + 0.5, z1 - 0.5), q = deep(x, z), r = k.R(0.4, 1.1);
    if (q < 0.35) k.S(r, r * 0.4, r * 0.8, x, BED, z, k.pick(["#9a9488", "#8a8478", "#a8a294", "#7f796d"]));
    else if (k.rnd() < 0.5) k.S(0.3, k.R(0.15, 0.28) * 1.2, 0.3, x, BED, z, k.pick(["#4f7a3e", "#5c8a44"]));
  }
  grid(cw, cd, (x, z, w, d) => { // the surface
    const q = deep(x, z) + (k.rnd() - 0.5) * 0.16;
    k.W(w + 0.01, d + 0.01, x, SURF, z, k.pick(shadeAt(x, z) ? WATER.shade : q > 0.72 ? WATER.mid : q < 0.2 ? WATER.edge : WATER.body));
  });
  if (flecks) for (let i = 0, n = Math.round((x1 - x0) * (z1 - z0) / 80); i < n; i++) { // flecks of sky on it, long along the current
    const x = k.R(x0 + 1, x1 - 1), z = k.R(z0 + 1, z1 - 1); if (shadeAt(x, z)) continue;
    k.Q(k.R(0.15, 0.3), k.R(0.8, 2.6), x, SURF + 0.01, z, k.pick(["#bfe6f6", "#a8dcf0", "#d8f2fb"]));
  }
}

/** Foam where the water meets a wall along z (at x, the water on the `side` toward +x if 1): broken white edging, some of it moving. */
function foamEdge(k, x, side, z0, z1, { moving = 2 } = {}) {
  for (let z = z0 + 0.3; z < z1 - 0.3;) { const L = k.R(0.6, 2.2); if (k.rnd() < 0.75) k.Q(k.R(0.3, 0.7), L, x + side * k.R(0.2, 0.6), SURF + 0.012, z + L / 2, k.pick(["#eaf7fd", "#d6effa", "#f6fcff"])); z += L + k.R(0.2, 1.4); }
  for (let i = 0; i < moving; i++) { // a fleck of foam that slides along the wall and fades in and out
    const o = k.BF(0.5, 0.03, 1.2, x + side * 0.9, SURF + 0.02, k.R(z0 + 3, z1 - 3)), ph = k.rnd() * 6, lo = z0 + 1.5, hi = z1 - 1.5;
    k.anim((t, dt) => { let p = o.position.z + dt * 1.6; if (p > hi) p = lo; o.position.z = p; const s = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.9 + ph)); o.scale.x = 0.5 * s; o.scale.z = 1.2 * s; });
  }
}

/** A ripple: a ring of foam that grows from (x, z) and thins out, again and again (four real strips; `r` its widest). */
function ripple(k, x, z, r = 2.6, { period = 2.6 } = {}) {
  const g = k.G(x, SURF + 0.02, z), ph = k.rnd() * period, bars = [0, 1, 2, 3].map(() => k.BF(1, 0.03, 0.2, 0, 0, 0, g));
  const set = (u) => {
    const R0 = 0.3 + u * r, th = 0.32 * (1 - u) + 0.04;
    bars.forEach((b, i) => { const along = i < 2, s = i % 2 ? 1 : -1; b.scale.set(along ? th : 2 * R0, 0.03, along ? 2 * R0 : th); b.position.set(along ? s * R0 : 0, 0.015, along ? 0 : s * R0); });
  };
  set(0.5);
  k.anim((t) => set(((t + ph) % period) / period));
}

/** Glints that drift with the current (real, moving meshes; the tile's ends stay put). `along`: "z" (the river) or "x" (the canal). */
function glints(k, n, x0, x1, z0, z1, { along = "z", speed = 3, dir = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const len = k.R(1.6, 3.4), o = along === "z" ? k.BF(0.35, 0.03, len, k.R(x0, x1), SURF + 0.03, k.R(z0 + 2, z1 - 2)) : k.BF(len, 0.03, 0.35, k.R(x0 + 2, x1 - 2), SURF + 0.03, k.R(z0, z1));
    const lo = (along === "z" ? z0 : x0) + len / 2 + 0.3, hi = (along === "z" ? z1 : x1) - len / 2 - 0.3, ph = k.rnd() * 6, v = speed * k.R(0.7, 1.3);
    k.anim((t, dt) => {
      const key = along === "z" ? "z" : "x";
      let p = o.position[key] + dir * v * dt;
      if (p > hi) p = lo; else if (p < lo) p = hi;
      o.position[key] = p;
      const s = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + ph)); o.scale[along === "z" ? "x" : "z"] = 0.35 * s;
    });
  }
}

/** Coursed stone: a wall face from y0 to y1 along z (z0..z1), its face toward +x if face = 1, at x (the face's x). */
function stoneWall(k, x, face, y0, y1, z0, z1, { course = 1.07, t = 2.4, cope = true } = {}) {
  const n = Math.max(1, Math.round((y1 - y0) / course)), h = (y1 - y0) / n;
  for (let c = 0; c < n; c++) {
    let z = z0 + (c % 2 ? -k.R(0.6, 1.2) : 0);
    while (z < z1 - 0.1) {
      const L = Math.min(k.R(1.8, 3.2), z1 - Math.max(z, z0)), a = Math.max(z, z0), proud = k.R(0, 0.12);
      k.S(t + proud, h - 0.06, L - 0.12, x - face * (t / 2) + face * proud / 2, y0 + c * h + 0.03, a + L / 2, k.pick(STONE));
      z = a + L;
    }
  }
  k.S(t, y1 - y0, z1 - z0, x - face * (t / 2 + 0.08), y0, (z0 + z1) / 2, "#8f887a"); // the mortar behind the stones
  if (cope) k.S(t + 0.5, 0.42, z1 - z0, x - face * (t / 2) + face * 0.2, y1, (z0 + z1) / 2, k.pick(COPE));
  for (let z = z0 + 1; z < z1 - 1; z += k.R(2, 5)) if (k.rnd() < 0.55) k.S(0.12, k.R(0.3, 0.7), k.R(1, 2.6), x + face * 0.08, y0, z, k.pick(["#4f6b3e", "#5a7a44", "#465f38"])); // weed at the waterline
}

/** A town house with its front (door, windows) toward `face` (+1: +x, -1: -x), standing on y. x, z: its middle; w across, d along the street. */
function townHouse(k, x, y, z, { face = 1, w = 12, d = 12, h = 13, wall, roof, trim = "#f6f1e4", door = "#6b3f24", shutter, lit = false, shop = null, boxes = true } = {}) {
  wall ??= k.pick(WALLS); roof ??= k.pick(ROOFS); shutter ??= k.pick(["#3f6f8f", "#3d7a4a", "#8a3b2a", "#5a4a7a"]);
  const fx = x + face * w / 2; // the front wall's plane
  k.S(w + 0.6, 1.0, d + 0.6, x, y, z, "#9a9384"); // the plinth
  k.S(w, h, d, x, y + 1, z, wall);
  for (let i = 0; i < 6; i++) k.S(0.1, k.R(1, 2.4), k.R(1.2, 3), fx + face * 0.04, y + 1 + k.R(0.5, h - 2.5), z + k.R(-d / 2 + 1.5, d / 2 - 1.5), k.pick([wall, "#e2d6bc", "#efe7d6"])); // worn patches on the plaster
  for (let yy = y + 1, i = 0; yy < y + h; yy += 1.3, i++) for (const sz of [-1, 1]) k.S(0.3, 1.2, i % 2 ? 1.4 : 0.9, fx + face * 0.15, yy, z + sz * (d / 2 - (i % 2 ? 0.7 : 0.45)), "#d8ccb0"); // corner stones
  const upper = h >= 11.5, band = y + 1 + (upper ? h * 0.48 : h);
  if (upper) k.S(0.3, 0.35, d, fx + face * 0.15, band, z, trim); // a string course between the floors
  const win = (wy, wz, tall = 2.6) => {
    k.S(0.3, tall + 0.4, 2.2, fx + face * 0.15, wy - 0.2, wz, trim);            // the frame, standing out from the wall
    (lit ? k.L : k.S)(0.2, tall, 1.5, fx + face * 0.26, wy, wz, lit ? "#ffd070" : "#a9d4ee"); // the glass, inside the frame
    k.S(0.22, tall, 0.12, fx + face * 0.34, wy, wz, trim);                       // the glazing bar
    k.S(0.55, 0.25, 2.6, fx + face * 0.3, wy - 0.45, wz, trim);                  // the sill
    for (const s of [-1, 1]) k.S(0.2, tall, 0.75, fx + face * 0.2, wy, wz + s * 1.55, shutter);
    if (boxes && k.rnd() < 0.45) { k.S(0.8, 0.6, 2.2, fx + face * 0.6, wy - 1.05, wz, "#7a4a2a"); for (let i = -1; i <= 1; i++) k.S(0.5, 0.5, 0.5, fx + face * 0.6, wy - 0.45, wz + i * 0.7, k.pick(["#e8527a", "#ffd24c", "#ffffff", "#c06ad8"])); }
  };
  const n = d >= 11 ? 3 : 2, zs = Array.from({ length: n }, (_, i) => z + (i - (n - 1) / 2) * (d / n));
  if (upper) for (const wz of zs) win(band + 1.3, wz);
  const doorZ = zs[n === 3 ? 1 : 0];
  if (shop) { // a shop front: a wide window and a striped awning
    const sw = d - 4.6, sz = z + (doorZ > z ? -1.2 : 1.2);
    k.S(0.3, 3.4, sw + 0.4, fx + face * 0.15, y + 1.6, sz, trim); (lit ? k.L : k.S)(0.2, 2.8, sw - 0.4, fx + face * 0.26, y + 1.9, sz, lit ? "#ffd070" : "#bfe3ff");
    for (let st = 0; st < 2; st++) for (let i = 0; i < Math.round(d / 1.2); i++) k.S(1.4, 0.5, 1.2, fx + face * (0.9 + st * 1.3), y + 5.6 - st * 0.55, z - d / 2 + 0.6 + i * 1.2, i % 2 ? shop : "#f4efe2");
    k.S(0.25, 1.1, 3.6, fx + face * 0.2, y + 4.4, sz, "#3a2a1c"); k.S(0.27, 0.5, 2.6, fx + face * 0.22, y + 4.7, sz, "#f0c954"); // the shop's sign
  } else for (const wz of zs) if (wz !== doorZ) win(y + 2.4, wz, 2.4);
  k.S(0.3, 4.4, 2.6, fx + face * 0.15, y + 1, doorZ, trim);                   // the door frame
  k.S(0.22, 3.9, 1.9, fx + face * 0.28, y + 1, doorZ, door);                  // the door
  k.S(0.2, 0.3, 0.3, fx + face * 0.48, y + 2.8, doorZ + 0.5, "#e0b84c");      // its knob
  k.S(1.4, 0.4, 3.0, fx + face * 0.7, y + 0.6, doorZ, "#c9c1ae");             // a step
  // the roof: its ridge along the street, rows of tiles in two shades stepping up
  const rows = Math.max(3, Math.round(w / 2.6));
  for (let i = 0; i < rows; i++) {
    const rw = w + 1.4 - i * (w / rows), ry = y + 1 + h + i * 1.05;
    k.S(rw, 1.05, d + 1.2, x, ry, z, roof[i % 2]);
    k.S(0.35, 0.35, d + 1.3, x + face * (rw / 2 - 0.1), ry, z, roof[1]); // the tiles' lower edge on the front slope
  }
  k.S(0.8, 0.6, d + 1.6, x, y + 1 + h + rows * 1.05, z, roof[1]); // the ridge
  const cz = z + (k.rnd() < 0.5 ? -1 : 1) * d * 0.28;
  k.S(1.6, rows * 1.05 + 2.2, 1.6, x - face * w * 0.18, y + 1 + h, cz, "#8a4a3a"); k.S(2.0, 0.4, 2.0, x - face * w * 0.18, y + 1 + h + rows * 1.05 + 2.2, cz, "#6b3a2e");
}

/** Are his town houses here (loaded)? */
const hasHis = (k) => !!k.houses && ROAD_HOUSES.some((n) => k.houses[n]);
/** One of his town houses, its front (door) at frontX toward the road, standing on y, its middle at z along the road, no longer
 *  along the road than `room`. Colors from the stage's lists. Gives how long it is along the road (0 if none fits). */
function hisHouse(k, frontX, y, z, room, { wall, roof, door, lit = false } = {}) {
  const side = frontX < 0 ? -1 : 1, fits = ROAD_HOUSES.map((n) => k.houses[n]).filter((m) => m && m.w * HOUSE_SCALE <= Math.min(room, 2 * Math.min(z + 1, TL + 1 - z)));
  if (!fits.length) return 0;
  const m = k.pick(fits), pal = housePalette(m.palette, { wall: wall ?? k.pick(WALLS), roof: (roof ?? k.pick(ROOFS))[0], door: door ?? k.pick(["#6b3f24", "#3f6f8f", "#8a3b2a", "#3d7a4a"]) });
  return k.townHouse(m, frontX + side * (m.d * HOUSE_SCALE / 2), z, { s: HOUSE_SCALE, pal, lit, y })[1];
}
/** The far bank's houses: his (`his`: [[z, room, colors]]) or, until they load, box ones (`boxes`: [[z, d, colors]]). */
function farHouses(k, T, boxes, his = [[12, 23.5], [36, 23.5]]) {
  if (hasHis(k)) for (const [z, room, o] of his) hisHouse(k, -(FX + 8), FB_Y, z, room, { lit: T.night, ...o });
  else for (const [z, d, o] of boxes) townHouse(k, -(FX + 14), FB_Y, z, { face: 1, w: 12, d, h: k.pick([12, 13, 14, 15]), lit: T.night, ...o });
}

/** A round leafy tree: a trunk and a crown of several blocks in three greens. */
function leafy(k, x, y, z, h = 10) {
  k.S(1.3, h * 0.5, 1.3, x, y, z, "#6b4426"); k.S(0.6, h * 0.3, 0.6, x + 0.5, y, z + 0.4, "#7a5030");
  const g = ["#3d8742", "#4c9c50", "#3a7a3e", "#57a858"], r = h * 0.36;
  for (const [dx, dy, dz, s] of [[0, 0.5, 0, 1], [0.5, 0.3, 0.4, 0.7], [-0.5, 0.35, -0.3, 0.75], [0.2, 0.8, -0.4, 0.6], [-0.3, 0.75, 0.45, 0.55], [0, 1.0, 0, 0.45]])
    k.S(r * 2 * s, r * 1.3 * s, r * 2 * s, x + dx * r, y + h * 0.45 + dy * r, z + dz * r, k.pick(g));
}

/** A weeping willow on the bank at y, leaning toward the water (toward +x if `lean` = 1): its fronds hang down to the water. */
function willow(k, x, y, z, lean = 1) {
  k.S(1.6, 4, 1.6, x, y, z, "#6b5236"); k.S(1.3, 3, 1.3, x + lean * 0.9, y + 4, z, "#6b5236"); k.S(1.0, 2, 1.0, x + lean * 1.8, y + 7, z, "#75593a");
  const cx = x + lean * 2.2, cy = y + 9, G = ["#7aa84a", "#86b454", "#6e9c42", "#93be60"];
  for (const [dx, dz, s] of [[0, 0, 1], [2, 1.5, 0.8], [-2, -1, 0.8], [1, -2.2, 0.7], [-1.2, 2.2, 0.7]]) k.S(5 * s, 2.2 * s, 5 * s, cx + dx, cy + 0.4, z + dz, k.pick(G));
  for (let i = 0; i < 22; i++) { // the fronds
    const a = (i / 22) * Math.PI * 2, r = k.R(2.6, 3.9), fx = cx + Math.cos(a) * r, fz = z + Math.sin(a) * r, over = (fx - x) * lean > 1.2;
    const bottom = over ? WY + 0.4 + k.R(0, 2.2) : y + k.R(1.2, 3.5);
    k.S(0.45, cy + 0.6 - bottom, 0.45, fx, bottom, fz, k.pick(G));
  }
}

/** Reeds and cattails in a clump at x, z (on y). */
function reeds(k, x, y, z, n = 7) {
  for (let i = 0; i < n; i++) {
    const rx = x + k.R(-1.2, 1.2), rz = z + k.R(-1.6, 1.6), h = k.R(2.2, 4.4);
    k.S(0.22, h, 0.22, rx, y, rz, k.pick(["#6a8a3a", "#7a9a44", "#5c7c34"]));
    if (k.rnd() < 0.4) k.S(0.45, 0.9, 0.45, rx, y + h - 0.3, rz, "#7a4a2a"); else k.S(0.18, 0.8, 0.5, rx, y + h, rz + 0.2, "#86a44e");
  }
}

/** A lily pad (flat) on the water, sometimes with a flower. */
function lily(k, x, z) {
  k.Q(1.8, 1.8, x, SURF + 0.02, z, k.pick(["#3d8742", "#4a9448"])); k.Q(0.5, 0.9, x + 0.5, SURF + 0.03, z, "#2f86bf"); k.Q(0.3, 1.6, x - 0.75, SURF + 0.03, z, "#5aa64e");
  if (k.rnd() < 0.5) { k.S(0.5, 0.35, 0.5, x - 0.2, WY + 0.1, z - 0.2, "#ffd5e8"); k.S(0.25, 0.2, 0.25, x - 0.2, WY + 0.45, z - 0.2, "#ffe27a"); }
}

/** A rowboat on the water, its length along z: a hull with planks, seats, oars, a darker ring of water round it. */
function rowboat(k, x, z, { hull = "#a0522d", len = 7 } = {}) {
  for (const s of [-1, 1]) k.Q(0.3, len + 0.6, x + s * 1.55, SURF + 0.012, z, "#e2f4fb"); // the water lapping its sides
  k.S(2.6, 0.9 + 0.3, len, x, WY - 0.22, z, hull); k.S(2.8, 0.3, len - 0.2, x, WY + 0.98, z, "#e3d3a8");
  k.S(1.8, 0.6, 1.1, x, WY + 0.6, z - len / 2 - 0.5, hull); k.S(1.2, 0.5, 0.8, x, WY + 0.9, z - len / 2 - 1.1, hull); k.S(1.8, 0.6, 0.8, x, WY + 0.6, z + len / 2 + 0.3, hull);
  k.S(2.0, 0.2, len - 1, x, WY + 0.7, z, "#6b3f24"); for (const zz of [-1.4, 1.4]) k.S(2.4, 0.25, 0.8, x, WY + 0.95, z + zz, "#c9a05a");
  for (const s of [-1, 1]) k.S(0.2, 0.2, 4.4, x + s * 1.6, WY + 1.1, z + 0.6, "#c9a05a");
  for (let i = 0; i < 4; i++) k.Q(k.R(0.5, 1.2), 0.3, x + k.R(-1.8, 1.8), SURF + 0.012, z + len / 2 + 1 + i * 0.5, "#e8f6ff"); // its wake
}

/** A sailing barge moored on the river, bobbing a little (a few real meshes in a group). */
function barge(k, x, z, { hull = "#3f6f8f", sail = "#f4efe2" } = {}) {
  for (const s of [-1, 1]) k.Q(0.35, 12.4, x + s * 1.9, SURF + 0.012, z - 0.4, "#e2f4fb");
  const g = k.G(x, SURF - 0.5, z), ph = k.rnd() * 6;
  k.B(3.4, 1.3, 9, 0, 0, 0, hull, g); k.B(2.4, 1.3, 1.4, 0, 0.2, -5.1, hull, g); k.B(1.2, 1.2, 1.0, 0, 0.5, -6.2, hull, g); k.B(3.0, 1.3, 1.2, 0, 0.1, 5.0, hull, g); // the hull, narrowing to the bow
  k.B(3.6, 0.35, 9.2, 0, 1.3, 0, "#e3d3a8", g); k.B(2.6, 1.6, 2.6, 0, 1.6, 2.8, "#7a4a2a", g); k.B(2.8, 0.3, 2.9, 0, 3.2, 2.8, "#5a3a22", g); // the deck rail and the little cabin
  k.B(0.35, 9, 0.35, 0, 1.6, -1.4, "#5a3a22", g); k.B(0.25, 6.4, 4.4, 0.3, 3.2, -1.4 + 2.4, sail, g);
  k.anim((t) => { g.position.y = SURF - 0.5 + 0.12 * Math.sin(t * 1.4 + ph); g.rotation.z = 0.03 * Math.sin(t * 1.1 + ph); });
}

/** The iron rail along the quay's edge (left side), from z0 to z1, on a low kerb. */
function quayRail(k, z0, z1) {
  k.S(1.0, 0.7, z1 - z0, -(QX - 0.5), 0, (z0 + z1) / 2, k.pick(COPE));
  for (let z = z0 + 0.6; z < z1 - 0.3; z += 2.4) { k.S(0.25, 1.7, 0.25, -(QX - 0.5), 0.7, z, IRON); k.S(0.45, 0.35, 0.45, -(QX - 0.5), 2.35, z, IRON); }
  k.S(0.2, 0.2, z1 - z0 - 0.6, -(QX - 0.5), 2.3, (z0 + z1) / 2, IRON); k.S(0.12, 0.12, z1 - z0 - 0.6, -(QX - 0.5), 1.45, (z0 + z1) / 2, IRON);
}

/** The far bank, made: the embankment wall from the water up to FB_Y, the ground, a cobbled lane along the top. z0..z1. */
function farBank(k, z0, z1, { wall = true } = {}) {
  if (wall) stoneWall(k, -FX, 1, 0, FB_Y, z0, z1);
  k.S(150 - FX - 2.4, FB_Y, z1 - z0, -(FX + 2.4 + (150 - FX - 2.4) / 2), 0, (z0 + z1) / 2, "#64a650");
  for (let z = z0 + 1.2; z < z1 - 0.6; z += 2.4) for (let i = 0; i < 3; i++) k.F(1.9, 2.3, -(FX + 3.6 + i * 2.0), z, k.pick(["#a8a294", "#9c9688", "#b4ae9f"]), FB_Y + 0.01); // the lane's cobbles
  for (let i = 0; i < 14; i++) k.F(k.R(2, 5), k.R(2, 4), -k.R(FX + 10, 140), k.R(z0 + 2, z1 - 2), k.pick(GRASS), FB_Y + 0.01);
  for (let z = z0 + 5; z < z1 - 3; z += k.R(9, 14)) leafy(k, -k.R(FX + 26, FX + 34), FB_Y, z, k.R(9, 13)); // the gardens behind the houses
  for (let z = z0 + 2; z < z1 - 1; z += 2.6) k.S(0.3, 1.2, 0.3, -(FX + 22), FB_Y, z, "#8a6a3a"); k.S(0.2, 0.2, z1 - z0 - 3, -(FX + 22), FB_Y + 0.9, (z0 + z1) / 2, "#8a6a3a"); // their fence
  for (let z = z0 + 4; z < z1 - 2; z += 12) { k.S(0.4, 4.6, 0.4, -(FX + 2.9), FB_Y, z, IRON); k.S(0.7, 0.4, 0.7, -(FX + 2.9), FB_Y + 4.6, z, IRON); lantern(k, -(FX + 2.9) + 0.7, FB_Y + 4.6, z, "#ffe48f", { size: 0.9, cord: 0.4 }); } // the lane's lamps
}

/** The river (left side) from z0 to z1: water from the quay out to the far wall, deeper in the middle, shaded under the far wall. */
function river(k, z0, z1, { wild = false } = {}) {
  const x0 = -(wild ? FX - 1 : FX), x1 = -QX;
  water(k, x0, x1, z0, z1, { deep: (x) => 1 - Math.abs((-x - (QX + FX) / 2) / ((FX - QX) / 2)) ** (wild ? 2 : 3.2), shadeAt: (x) => !wild && -x > FX - 2.2 }); // (stone walls drop steeply: the shallows are narrow there)
  foamEdge(k, -QX, -1, z0, z1, { moving: 1 });   // against the quay
  if (!wild) {
    foamEdge(k, -FX, 1, z0, z1, { moving: 1 }); // against the far wall
    for (let z = z0 + 0.4; z < z1 - 0.4;) { // the far wall's reflection: broken bands of stone and coping color on the water
      const L = k.R(1.2, 3.2);
      k.Q(k.R(0.5, 1.1), L, -(FX - 2.4) - k.R(0, 0.6), SURF + 0.011, z + L / 2, k.pick(["#6f8694", "#7d93a0", "#8aa0ab"]));
      if (k.rnd() < 0.5) k.Q(0.35, L * 0.7, -(FX - 3.4) - k.R(0, 0.5), SURF + 0.011, z + L / 2, "#b8cad2");
      z += L + k.R(0.4, 1.6);
    }
  }
}

/** Reflections on the water near the far wall, under a house or tree standing over it (z0..z1): soft broken bands of its color. */
function reflect(k, z0, z1, colors) {
  for (let x = FX - 4; x > FX - 9; x -= k.R(0.7, 1.2)) for (let z = z0 + k.R(0, 1); z < z1 - 0.5;) {
    const L = k.R(0.8, 2.6); if (k.rnd() < 0.7) k.Q(k.R(0.25, 0.5), Math.min(L, z1 - z), -x, SURF + 0.011, z + L / 2, k.pick(colors)); z += L + k.R(0.3, 1.5);
  }
}

/** The town on the right: two rows of houses (the front row facing the road), with trees. `skip`: [z0, z1] spans kept free. */
function rightTown(k, T, spots, { back = true, his = [[12, 23.5], [36, 23.5]], taken = [] } = {}) {
  const shops = ["#d9403a", "#2ba6a4", "#e0a52a", "#3d7a4a"], [lo, hi] = streetFree(k, 1);
  if (lo > 0 || hi < TL) { // a side street at an end of this tile (streets.js): one of his houses between, nothing in the street
    his = [[(lo + hi) / 2, Math.min(23.5, hi - lo - 1)]];
    spots = spots.filter(([z, d]) => z - d / 2 >= lo && z + d / 2 <= hi);
    taken = [...taken, ...(lo > 0 ? [[0, lo]] : []), ...(hi < TL ? [[hi, TL]] : [])];
  }
  if (hasHis(k)) { // his town houses, two to a tile, a garden between and trees behind
    const used = his.map(([z, room]) => { const L = hisHouse(k, 39, 0, z, room, { lit: T.night }); return [z - L / 2, z + L / 2]; }).filter(([a, b]) => b > a).concat(taken).sort((p, q) => p[0] - q[0]);
    let from = 0.4;
    for (const [a0, a1] of [...used, [TL - 0.4, TL]]) { if (a0 - from > 1.5) gardenGap(k, from, a0); from = Math.max(from, a1); }
    if (back) for (const z of [8, 24, 40]) if (!inStreetZ(k, 1, z, 7.5)) leafy(k, k.R(60, 66), 0, z + k.R(-3, 3), k.R(9, 13));
    return;
  }
  spots.forEach(([z, d, kind]) => {
    if (kind === "tree") { leafy(k, 43, 0, z, k.R(9, 11)); if (k.rnd() < 0.6) leafy(k, 49, 0, z + k.R(-3, 3), k.R(8, 10)); return; }
    const h = k.pick([12, 13, 14, 15]);
    townHouse(k, 45, 0, z, { face: -1, w: 12, d, h, lit: T.night, shop: kind === "shop" ? k.pick(shops) : null });
    for (const s of [-1, 1]) if (k.rnd() < 0.5) { k.S(1.0, 1.0, 1.0, 38.6, 0, z + s * (d / 2 - 1.2), "#8a5a3a"); k.S(0.8, 0.7, 0.8, 38.6, 1.0, z + s * (d / 2 - 1.2), k.pick(["#3d8742", "#e8527a"])); } // a pot by the door
  });
  // between the houses: a garden wall with a gate, or a hedge with flowers; behind them a cobbled lane
  const used = spots.map(([z, d]) => [z - d / 2, z + d / 2]).sort((p, q) => p[0] - q[0]);
  let from = 0.4;
  for (const [a0, a1] of [...used, [TL - 0.4, TL]]) { if (a0 - from > 1.5) gardenGap(k, from, a0); from = Math.max(from, a1); }
  for (let z = 1.2; z < TL - 0.6; z += 2.4) for (let i = 0; i < 2; i++) k.F(2.2, 2.3, 54.2 + i * 2.2, z, k.pick(["#a8a294", "#9c9688", "#b4ae9f"]), 0.03);
  if (back) [[10, 13], [36, 13]].map(([z, d]) => (inStreetZ(k, 1, z, d / 2) ? [24, d] : [z, d])).filter((p, i, a) => i === a.findIndex((q) => q[0] === p[0]))
    .forEach(([z, d]) => townHouse(k, 66, 0, z, { face: -1, w: 13, d, h: k.pick([13, 16, 18]), lit: T.night, boxes: false }));
}

/** The space between two houses on the right (z0..z1): a low stone wall with a gate and a tree behind, or a flowering hedge. */
function gardenGap(k, z0, z1) {
  const L = z1 - z0, zc = (z0 + z1) / 2;
  if (k.rnd() < 0.5) {
    k.S(1.0, 1.6, L, 39.6, 0, zc, k.pick(STONE)); k.S(1.3, 0.35, L, 39.6, 1.6, zc, k.pick(COPE));
    if (L > 3) { k.S(1.1, 1.3, 1.6, 39.6, 0.15, zc, "#5a3a22"); for (const s of [-1, 1]) k.S(1.2, 2.4, 0.5, 39.6, 0, zc + s * 1.05, "#c4bca8"); } // a gate between two posts
  } else {
    k.S(1.6, 1.9, L - 0.2, 39.8, 0, zc, k.pick(["#3d8742", "#4c9c50"]));
    for (let i = 0; i < Math.round(L / 0.9); i++) k.S(0.5, 0.5, 0.5, 39.0, 1.2 + (i % 2) * 0.5, z0 + 0.5 + i * 0.9, k.pick(["#e8527a", "#ffd24c", "#ffffff", "#c06ad8"]));
  }
  if (L > 3.4) leafy(k, 48, 0, zc, k.R(7, 9));
  for (let i = 0; i < 3; i++) k.F(k.R(1, 2.4), k.R(1, Math.max(1, L - 1)), k.R(41, 50), zc, k.pick(GRASS), 0.02);
}

/** The near side's footway on the left: flat paving from the verge to the quay (flat, so it keeps to the lamps' rule). */
function footway(k, side, z0, z1) {
  for (let z = z0 + 0.6, r = 0; z < z1 - 0.5; z += 2.0, r++) for (let i = 0; i < 3; i++) k.F(2.0, 1.9, side * (31.4 + i * 2.1 + (r % 2) * 0.4), z, k.pick(["#d6cdb8", "#cfc6b0", "#dcd4c0"]), 0.07);
}

export function riverTown(k, T, { pavers, edgeLines }) {
  pavers(k, { colors: ["#6a7384", "#707a8a", "#646d7e"], w: 8, d: 4, gap: 0.3, skip: [-10, 10] });
  edgeLines(k, "#d8e4ee");
  for (const s of [-1, 1]) k.S(0.7, 0.6, TL, s * 30.6, 0, TL / 2, "#cfc7b4"); // the curb
  footway(k, -1, 0, TL); footway(k, 1, 0, TL);
  const v = T.idx % 5;
  let mid = false;

  if (v === 0) { // ── the canal under the road ──
    const C0 = 20.6, C1 = 29.4, CZ = (C0 + C1) / 2; // (narrow enough for one of his houses on each side of it)
    for (const s of [-1, 1]) for (const z of [C0, C1]) { k.S(1.4, 2.6, 1.6, s * 37.2, 0, z, "#c9c1ae"); k.S(1.8, 0.5, 2.0, s * 37.2, 2.6, z, k.pick(COPE)); } // the bridge's end posts
    for (const s of [-1, 1]) { k.S(1.0, 2.2, C1 - C0 - 1.6, s * 37.2, 0, (C0 + C1) / 2, "#d4ccb9"); k.S(1.3, 0.4, C1 - C0 - 1.6, s * 37.2, 2.2, (C0 + C1) / 2, "#e4ddcc"); } // the parapets
    // the canal on the right, between stone walls, out to the far houses; a little plank bridge over it further in
    water(k, 37.8, 120, C0 + 1.2, C1 - 1.2, { cw: 2.4, cd: 2.3, deep: (x, z) => 1 - Math.abs((z - CZ) / ((C1 - C0) / 2 - 1.2)) ** 2, shadeAt: (x, z) => z < C0 + 2.4 });
    for (const [z, f] of [[C0, 1], [C1, -1]]) { k.S(120 - 38.4, 1.4, 1.2, (38.4 + 120) / 2, 0, z + f * 0.6, k.pick(STONE)); k.S(120 - 38.4, 0.35, 1.5, (38.4 + 120) / 2, 1.4, z + f * 0.6, k.pick(COPE)); }
    for (let x = 41; x < 118; x += 2.4) for (const z of [C0, C1]) k.S(0.2, 1.3, 0.2, x, 1.75, z + (z === C0 ? 0.6 : -0.6), IRON);
    for (let x = 72; x < 80; x += 1.1) k.S(1.0, 0.4, C1 - C0, x, 1.5, CZ, k.pick(["#a8703b", "#9a6434", "#b47a42"])); // the plank bridge
    for (const z of [C0 + 0.4, C1 - 0.4]) k.S(8.4, 0.3, 0.3, 76, 3.0, z, "#6b4a2a");
    rowboat(k, 96, CZ, { hull: "#3f8f6a", len: 6 });
    glints(k, 3, 40, 118, C0 + 2, C1 - 2, { along: "x", dir: -1, speed: 2.4 });
    rightTown(k, T, [[8, 12, "shop"], [40, 12, "house"]], { back: false, his: [[C0 / 2, C0 - 0.6], [(C1 + TL) / 2, TL - C1 - 0.4]], taken: [[C0 - 0.6, C1 + 0.6]] });
    if (!hasHis(k)) { townHouse(k, 66, 0, 8, { face: -1, w: 13, d: 12, h: 16, lit: T.night, boxes: false }); townHouse(k, 66, 0, 40, { face: -1, w: 13, d: 12, h: 13, lit: T.night, boxes: false }); }
    else for (const z of [8, 40]) leafy(k, k.R(62, 68), 0, z, k.R(9, 12));
    // on the left the canal pours into the river: lighter, stirred water at the mouth
    quayRail(k, 0.5, C0 - 0.6); quayRail(k, C1 + 0.6, TL - 0.5);
    for (let i = 0; i < 10; i++) k.F(k.R(0.6, 1.6), 0.3, -k.R(QX + 0.5, QX + 9), k.R(C0 + 2, C1 - 2), "#e8f6ff", WY + 0.07);
    river(k, 0, TL); farBank(k, 0, TL);
    farHouses(k, T, [[9, 11], [25, 13], [41, 11]]);
    barge(k, -55, 30);
    ripple(k, -(QX + 5), CZ, 3.4, { period: 3.2 }); // where the canal's water meets the river's
    for (const [a, b] of [[1, 23], [25, 47]]) reflect(k, a, b, ["#7d8a92", "#8c8680", "#6e7f88", "#94857c"]);
    // the iron arch over the road, at the canal
    for (const s of [-1, 1]) { k.S(1.3, 17, 1.3, s * VERGE_X, 0, CZ, IRON); k.S(2.0, 1.0, 2.0, s * VERGE_X, 0, CZ, IRON); }
    for (let x = -29; x <= 29; x += 3.6) { const y = 16.2 + 6 * Math.sqrt(Math.max(0, 1 - (x / 31) ** 2)); k.S(3.8, 1.0, 1.0, x, y, CZ, IRON); k.S(0.35, 1.2, 0.35, x, y - 1.2, CZ, "#f0c954"); }
    for (let x = -27; x <= 27; x += 9) lantern(k, x, 16.2 + 6 * Math.sqrt(Math.max(0, 1 - (x / 31) ** 2)) - 0.1, CZ, "#ffe48f", { size: 1.2, cord: 0.8 });
    mid = true;
  } else if (v === 1) { // ── the water mill ──
    quayRail(k, 0.5, TL - 0.5);
    river(k, 0, TL); farBank(k, 0, TL);
    if (hasHis(k)) { // the mill house is one of his, in stone colors, right at the water; trees either side
      hisHouse(k, -(FX + 2.9), FB_Y, 24, 23.5, { wall: "#d8ccb0", roof: ["#7a4a2a", "#6b4026"], lit: T.night });
      for (const z of [5, 43]) leafy(k, -(FX + 12), FB_Y, z, k.R(9, 11));
    } else {
      townHouse(k, -(FX + 9), FB_Y, 24, { face: 1, w: 13, d: 15, h: 13, wall: "#d8ccb0", roof: ["#7a4a2a", "#6b4026"], lit: T.night, boxes: false }); // the mill house, stone
      for (const [z, d] of [[6, 10], [42, 10]]) townHouse(k, -(FX + 14), FB_Y, z, { face: 1, w: 12, d, h: k.pick([12, 14]), lit: T.night });
    }
    // the flume over the wheel and the wheel itself, turning in the river
k.S(7.4, 0.6, 1.8, -69.2, 8.6, 24, "#7a5030"); for (const s of [-1, 1]) k.S(7.4, 0.9, 0.3, -69.2, 9.2, 24 + s * 0.8, "#6b4426"); for (const x of [-71.2, -67.6]) k.S(0.5, 8.6 - FB_Y, 0.5, x, FB_Y, 24, "#6b4426"); // the flume on its legs
    k.S(1.2, 0.3, 1.4, -66.6, 8.3, 24, "#9fd6f2"); k.S(1.0, 0.8, 1.2, -66.3, 7.6, 24, "#cdeefa");
    const wheel = k.G(-65.4, 4.4, 24);
    k.B(1.6, 1.6, 1.6, 0, -0.8, 0, "#5a3a22", wheel);
    for (let i = 0; i < 4; i++) { const b = k.B(0.4, 9.2, 0.6, 0, -4.6, 0, "#7a5030", wheel); b.rotation.x = (i * Math.PI) / 4; b.position.set(0, 0, 0); }
    for (let i = 0; i < 8; i++) { // the paddles and, between them, the rim
      const a = (i * Math.PI) / 4, p = k.B(1.8, 1.3, 0.3, 0, 0, 0, "#8a5a32", wheel); p.position.set(0, Math.sin(a) * 4.9, Math.cos(a) * 4.9); p.rotation.x = -a;
      const b = a + Math.PI / 8, r = k.B(0.5, 0.5, 3.6, 0, 0, 0, "#6b4426", wheel); r.position.set(0, Math.sin(b) * 4.25, Math.cos(b) * 4.25); r.rotation.x = -b;
    }
    k.anim((t, dt) => { wheel.rotation.x -= dt * 0.9; });
    ripple(k, -65.4, 24, 3.6, { period: 1.7 });
    for (let i = 0; i < 4; i++) { // spray thrown up by the paddles
      const o = k.BF(0.4, 0.4, 0.4, -65.4 + k.R(-0.8, 0.8), SURF, 24 + k.R(-2, 2)), ph = k.rnd() * 2, z0 = o.position.z;
      k.anim((t) => { const u = ((t * 0.9 + ph) % 1); o.position.y = SURF + 0.2 + 2.2 * u * (1 - u) * 4 * 0.5; o.position.z = z0 + u * 1.6; o.scale.setScalar(0.5 * (1 - u) + 0.05); });
    }
    reflect(k, 13, 35, ["#9a9384", "#8f887a", "#7d6a58"]); for (const [a, b] of [[1, 10], [38, 47]]) reflect(k, a, b, ["#4f7a62", "#5b8466", "#4a725c"]);
    k.S(1.0, 4.4, 1.0, -67.4, 0, 24, "#6b4426"); k.S(1.6, 0.6, 1.0, -66.5, 4.1, 24, "#6b4426"); // the axle's post from the wall
    for (let i = 0; i < 12; i++) k.F(k.R(0.6, 1.6), 0.3, -k.R(62, 68), k.R(19, 30), "#e8f6ff", WY + 0.07); // churned water
    leafy(k, -(FX + 28), FB_Y, 14, 11); leafy(k, -(FX + 30), FB_Y, 34, 10);
    rightTown(k, T, [[8, 12, "house"], [24, 12, "tree"], [40, 12, "shop"]]);
    glints(k, 5, -FX + 3, -QX - 2, 0, TL);
  } else if (v === 2) { // ── the landing with a rowboat; the town church on the right ──
    quayRail(k, 0.5, 18); quayRail(k, 30, TL - 0.5);
    k.S(1.0, 0.25, 11.2, -(QX - 0.5), 0, 24, k.pick(COPE)); // the kerb dips where the jetty starts
    for (let x = QX - 0.2; x < QX + 5.4; x += 1.0) k.S(0.92, 0.3, 7, -x - 0.5, 0.35, 24, k.pick(["#a8703b", "#9a6434", "#b47a42"])); // the jetty's planks
    for (const x of [QX + 0.6, QX + 4.6]) for (const z of [20.8, 27.2]) k.S(0.5, 0.35, 0.5, -x, 0, z, "#5a3a22"); // its legs
    for (const z of [21, 27]) { k.S(0.8, 1.0, 0.8, -(QX + 4.8), 0.65, z, IRON); k.S(1.0, 0.3, 1.0, -(QX + 4.8), 1.65, z, IRON); } // bollards
    rowboat(k, -(QX + 7.4), 24, { hull: "#c24a3a" }); k.S(2.2, 0.12, 0.12, -(QX + 5.9), 1.3, 21.4, "#d8c8a0"); // its rope
    river(k, 0, TL); farBank(k, 0, TL);
    farHouses(k, T, [[8, 12], [40, 12]]); if (!hasHis(k)) leafy(k, -(FX + 10), FB_Y, 24, 12);
    barge(k, -58, 9, { hull: "#7a4a2a", sail: "#ffd166" });
    ripple(k, -(QX + 7.4), 24, 2.6, { period: 3.4 }); ripple(k, -(QX + 3), 21, 1.4, { period: 2.2 });
    for (const [a, b] of [[1, 23], [25, 47]]) reflect(k, a, b, ["#7d8a92", "#8c8680", "#6e7f88", "#94857c"]);
    for (let i = 0; i < 6; i++) lily(k, -k.R(QX + 3, QX + 10), k.R(32, 46));
    // the church (until his houses load; then two of his houses stand here, and his own church waits at the end of the road)
    if (hasHis(k)) rightTown(k, T, []);
    else {
    const cx = 52, cz = 24;
    k.S(20, 1.0, 18, cx, 0, cz, "#9a9384"); k.S(18, 15, 16, cx, 1, cz, "#efe6d2");
    for (let i = 0; i < 5; i++) k.S(19.4 - i * 3.6, 1.2, 17, cx, 16 + i * 1.2, cz, i % 2 ? "#9c3a33" : "#b5433b");
    for (const z of [cz - 4.5, cz + 4.5]) { k.S(0.3, 6.4, 2.4, cx - 9.15, 6, z, "#f6f1e4"); k.L(0.2, 5.6, 1.6, cx - 9.25, 6.4, z, "#7a9ad8"); k.S(0.2, 1.6, 1.6, cx - 9.3, 9.8, z, "#e0b84c"); } // tall windows
    k.S(0.4, 7, 4.4, cx - 9.2, 1, cz, "#f6f1e4"); k.S(0.3, 6, 3.4, cx - 9.35, 1, cz, "#6b3f24"); k.S(0.3, 1.6, 4.4, cx - 9.4, 7, cz, "#e0b84c"); // the door
    for (let i = 0; i < 3; i++) k.S(2 - i * 0.5, 0.35, 6 - i * 0.6, cx - 10.2 + i * 0.5, i * 0.35, cz, "#d4ccb9"); // its steps
    k.S(7, 30, 7, cx + 4, 1, cz - 11, "#f2ead8"); k.S(7.6, 0.6, 7.6, cx + 4, 23, cz - 11, "#d8ccb0");
    for (const s of [-1, 1]) k.S(0.3, 3.2, 1.4, cx + 0.45, 25, cz - 11 + s * 1.6, "#3a2a1c"); // the belfry's openings
    for (let i = 0; i < 6; i++) k.S(7.6 - i * 1.3, 1.4, 7.6 - i * 1.3, cx + 4, 31 + i * 1.4, cz - 11, i % 2 ? "#365f7a" : "#3f6f8f");
    k.S(0.4, 3.2, 0.4, cx + 4, 39.4, cz - 11, "#e0b84c"); k.S(0.4, 0.4, 2.0, cx + 4, 41.2, cz - 11, "#e0b84c"); // the cross
    for (const [z, h] of [[6, 10], [42, 11]]) if (!inStreetZ(k, 1, z, h * 0.35)) leafy(k, 43, 0, z, h);
    }
    glints(k, 5, -FX + 3, -QX - 2, 0, TL);
  } else if (v === 3) { // ── the footbridge on two arches ──
    const BZ = 24, BW = 6, span = FX - QX;
    quayRail(k, 0.5, BZ - BW / 2 - 0.4); quayRail(k, BZ + BW / 2 + 0.4, TL - 0.5);
    k.S(1.0, 0.35, BW, -36.9, 0, BZ, "#c9c1ae"); k.S(1.0, 0.7, BW, -37.9, 0, BZ, "#d1c9b6"); // two steps up onto the bridge
    river(k, 0, TL); farBank(k, 0, TL);
    const top = (t) => 1.0 + (FB_Y + 0.4 - 1.0) * t + 2.6 * Math.sin(Math.PI * t), arch = (t) => { const u = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5; return t > 0.45 && t < 0.55 ? 99 : WY + 0.04 + 2.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.06) / 0.88))); };
    for (let x = QX; x < FX + 0.8; x += 1.6) {
      const t = (x - QX + 0.8) / span, y = top(Math.min(1, t)), a = Math.min(arch(Math.min(1, t)), y - 1.0);
      k.S(1.7, 1.0, BW, -x - 0.8, y - 1.0, BZ, k.pick(STONE));                                       // the deck
      k.F(1.62, BW - 1.4, -x - 0.8, BZ, k.pick(["#c9c1ae", "#d1c9b6"]), y + 0.01);                   // its paving
      if (a < y - 1.05) k.S(1.7, y - 1.0 - a, BW - 0.2, -x - 0.8, a, BZ, k.pick(STONE));             // the spandrel down to the arch
      for (const s of [-1, 1]) { k.S(1.7, 1.2, 0.6, -x - 0.8, y, BZ + s * (BW / 2 - 0.3), k.pick(STONE)); k.S(1.7, 0.3, 0.8, -x - 0.8, y + 1.2, BZ + s * (BW / 2 - 0.3), k.pick(COPE)); }
      for (const s of [-1, 1]) k.S(1.7, 0.6, 0.25, -x - 0.8, Math.max(WY, a - 0.6), BZ + s * (BW / 2 + 0.05), "#9c9484"); // the arch's ring
    }
    const pm = -(QX + span / 2); // the middle pier, pointed upstream and down
    k.S(3.2, 4.2, BW + 0.4, pm, 0, BZ, "#a8a08e"); for (const s of [-1, 1]) { k.S(2.2, 3.8, 1.4, pm, 0, BZ + s * (BW / 2 + 0.9), "#b0a897"); k.S(1.0, 3.4, 1.2, pm, 0, BZ + s * (BW / 2 + 2.0), "#b8b09e"); }
    k.S(0.4, 4.2, 0.4, pm, top(0.5) + 1.5, BZ + BW / 2 - 0.3, IRON); lantern(k, pm, top(0.5) + 5.7, BZ + BW / 2 - 0.3, "#ffe48f", { size: 1.0, cord: 0.3 });
    for (let i = 0; i < 10; i++) { const u = k.R(0, 1); for (const s of [-1, 1]) k.Q(0.3, k.R(0.8, 1.6), pm + s * (1.0 + u * 3.2), SURF + 0.012, BZ + BW / 2 + 2.6 + u * 7, "#e8f6ff"); } // the wake spreading from the pier's point
    ripple(k, pm, BZ - BW / 2 - 2.6, 2.4, { period: 2.4 });
    for (let x = QX + 0.8; x < FX - 0.8; x += 1.6) { // the bridge's reflection just downstream: its arches and deck, broken by the current
      const t = (x - QX + 0.8) / span, y = top(Math.min(1, t)), a = Math.min(arch(Math.min(1, t)), y - 1.0), L = Math.max(0.6, (y - a) * 0.9);
      if (k.rnd() < 0.85) k.Q(1.3, L, -x - 0.8, SURF + 0.011, BZ + BW / 2 + 0.4 + L / 2, k.pick(["#9aa8ae", "#a6b2b6", "#8c9ba2"]));
    }
    for (const [a, b] of [[1, 20], [28, 47]]) reflect(k, a, b, ["#7d8a92", "#8c8680", "#6e7f88", "#94857c"]);
    farHouses(k, T, [[8, 12], [40, 12]]);
    if (!hasHis(k)) { leafy(k, -(FX + 8), FB_Y, 18, 9); leafy(k, -(FX + 8), FB_Y, 31, 10); }
    rowboat(k, -(QX + 22), 40, { hull: "#3f6f8f" });
    rightTown(k, T, [[8, 12, "house"], [24, 12, "house"], [40, 12, "tree"]]);
    glints(k, 5, -FX + 3, -QX - 2, 0, TL);
  } else { // ── the wild far bank: grass down to sand, reeds, a willow ──
    quayRail(k, 0.5, TL - 0.5);
    river(k, 0, TL, { wild: true });
    k.S(150 - FX - 2, FB_Y, TL, -(FX + 2 + (150 - FX - 2) / 2), 0, TL / 2, "#64a650");
    for (let z = 0; z < TL - 0.1; z += 4) { // the bank in steps, each a little in or out
      const j = Math.sin(z * 0.37) * 1.1 + k.R(-0.4, 0.4);
      k.S(3.0, 0.5, 4.02, -(FX - 1.4 + j), 0, z + 2, k.pick(["#c9b48a", "#d4c098", "#bfa97e"]));         // sand at the water
      k.S(2.4, 1.4, 4.02, -(FX + 0.4 + j), 0, z + 2, k.pick(["#6a9a46", "#73a44c"]));
      k.S(2.4, 2.3, 4.02, -(FX + 1.6 + j * 0.5), 0, z + 2, k.pick(GRASS));
    }
    for (const z of [5, 14, 21, 33, 44]) reeds(k, -(FX - 1.2) + k.R(-0.6, 0.6), 0, z, 8);
    for (let i = 0; i < 9; i++) lily(k, -k.R(FX - 9, FX - 3), k.R(2, 46));
    for (const z of [14, 33]) ripple(k, -(FX - 2.6), z, 1.8, { period: 3 });
    for (let i = 0; i < 14; i++) { const z = k.R(1, 47), x = -(FX - 2.2 + Math.sin(z * 0.37) * 1.1) + k.R(-0.8, 0.8), r = k.R(0.5, 1.2); k.S(r, r * 0.55, r * 0.8, x, 0.25, z, k.pick(["#9a9488", "#8a8478", "#a8a294"])); } // stones at the water's edge
    willow(k, -(FX + 3), FB_Y, 27, 1);
    for (let i = 0; i < 18; i++) { const x = -k.R(FX + 6, 140), z = k.R(2, 46); k.S(0.7, 0.6, 0.7, x, FB_Y, z, k.pick(["#ffd24c", "#ffffff", "#e8527a", "#c06ad8"])); } // wild flowers
    for (const [x, z, h] of [[FX + 16, 8, 12], [FX + 22, 40, 13], [FX + 40, 22, 14]]) leafy(k, -x, FB_Y, z, h);
    if (!(hasHis(k) && hisHouse(k, -(FX + 28), FB_Y, 37.5, 21, { lit: T.night }))) townHouse(k, -(FX + 34), FB_Y, 40, { face: 1, w: 12, d: 11, h: 12, lit: T.night }); // a cottage in the meadow
    barge(k, -54, 16, { hull: "#a0522d", sail: "#e8a0a0" });
    rightTown(k, T, [[8, 12, "house"], [24, 12, "shop"], [40, 12, "house"]]);
    glints(k, 5, -FX + 6, -QX - 2, 0, TL);
  }
  // people on the quay watching, and bunting across the road where there is no arch
  for (const z of [10, 38]) if (k.rnd() < 0.6) onlooker(k, -VERGE_X, z + k.R(-2, 2), { face: 1, wave: k.rnd() < 0.5 });
  for (const z of [16, 32]) if (k.rnd() < 0.4) onlooker(k, VERGE_X, z, { face: -1, wave: k.rnd() < 0.4 });
  if (!mid) bunting(k, -VERGE_X, VERGE_X, 20, 24, ["#163b6b", "#72d6eb", "#f0c954", "#f4efe2"], { sag: 1.2 });
}
