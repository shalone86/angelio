// His church's grounds at the end of the road (his note, Dec 23, 2026: "Give the church a parking lot or grounds area that covers
// a large area around the church to make it look more impressive"). In the church's own numbers (road.js churchGroup): its doors
// at z 0, the church back to z -50 and 40.5 to each side; +z toward the procession.
//   - a paved forecourt the width of the road, from the doors out to the grounds' front (the procession walks up it), lamps along it
//   - a parking lot on each side, two rows of marked spaces either side of an aisle, with some of the parked cars in them
//   - lawns round the church and behind it, with paths, rows of trees, flower beds, benches and lamps
//   - a low stone wall all round, with pillars, open at the forecourt and at each lot's drive
// Pure: everything goes on a kit (decor-kit.js: S solid, L lit, F flat, each (w, h, d, x, y, z) with the bottom at y).
import { carBoxes, lampPostBoxes, benchBoxes, wallBoxes, CAR_SHAPES, PAINT } from "./road-props.js";

export const GROUNDS = { x: 104, front: 42, back: -92, court: 30, lot: [46, 100], lotZ: [-2, 38], aisle: [62, 84] };
const CAR_PAINTS = ["#d9403a", "#2b6cb0", "#e39c1e", "#2d9354", "#7b5ca8", "#f4efe2", "#3a3a40"];

/** A kit that moves, mirrors (sx: -1 flips x) and repaints the boxes a road-props builder makes. */
const place = (k, dx, dz, { sx = 1, y = 0, paint = null } = {}) => {
  const swap = paint ? { [PAINT.body]: paint.body, [PAINT.dark]: paint.dark, [PAINT.light]: paint.light } : {};
  return {
    S: (w, h, d, x, yy, z, hex) => k.S(w, h, d, dx + sx * x, y + yy, dz + z, swap[hex] ?? hex),
    G: (w, h, d, x, yy, z) => k.S(w, h, d, dx + sx * x, y + yy, dz + z, "#9fc4dc"),
    L: (w, h, d, x, yy, z, hex) => k.L(w, h, d, dx + sx * x, y + yy, dz + z, hex),
  };
};
const shade = (hex, f) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, "0")).join("");

/** Lay out the grounds on kit `k`. `night`: the lamps and the forecourt darker. Returns where the cars stand (tests). */
export function buildGrounds(k, { night = false } = {}) {
  const G = GROUNDS, Y = 0.21, pave = night ? ["#8a8576", "#948f80"] : ["#d8cfb9", "#cfc6b0", "#e0d8c4"];
  const lawn = night ? "#2d4a3a" : "#6fae55", lawn2 = night ? "#30503e" : "#78b65d", tar = night ? "#3b4559" : "#4e5766", line = night ? "#9aa6c8" : "#f4efe2";
  // the lawn under everything (on the road's grass, a little greener), then the forecourt's paving
  k.F(2 * G.x, G.front - G.back, 0, (G.front + G.back) / 2, lawn, Y - 0.02);
  k.F(2 * G.court, G.front, 0, G.front / 2, night ? "#6f6b5f" : "#bdb4a0", Y + 0.01); // (the joints between the stones)
  for (let r = 0, z = 0.5; z < G.front - 1; r++, z += 3.2) for (let x = -G.court + (r % 2) * 2.5; x < G.court - 2; x += 5) k.F(4.8, 3.0, x + 2.5, z + 1.5, pave[(r + Math.round(x)) % pave.length], Y + 0.03);
  k.F(2 * 44, 6, 0, -3, pave[0], Y + 0.02); // a paved walk across the front of the church
  for (const s of [-1, 1]) for (const z of [8, 20, 32]) lampPostBoxes(place(k, s * (G.court + 2), z, { y: Y })); // lamps along the forecourt
  // the parking lots
  const cars = [];
  for (const s of [-1, 1]) {
    const [x0, x1] = G.lot, [z0, z1] = G.lotZ, [a0, a1] = G.aisle;
    k.F(x1 - x0, z1 - z0, s * (x0 + x1) / 2, (z0 + z1) / 2, tar, Y + 0.02);
    k.F(G.lot[0] - G.court, 8, s * (G.court + G.lot[0]) / 2, z1 - 4, tar, Y + 0.02); // the drive from the forecourt
    for (const [r0, r1, face] of [[x0, a0, 1], [a1, x1, -1]]) {
      for (let z = z0; z <= z1 + 0.01; z += 10) k.F(r1 - r0 - 1, 0.4, s * (r0 + r1) / 2, z, line, Y + 0.05); // the space lines
      for (let i = 0; i < 4; i++) {
        const z = z0 + 5 + i * 10, n = (i * 3 + (face > 0 ? 1 : 0) + (s > 0 ? 5 : 0)) % 7;
        if (n === 2 || n === 5) continue; // (some spaces are free)
        const paint = CAR_PAINTS[n], x = s * (r0 + r1) / 2;
        carBoxes(place(k, x, z, { sx: s * face, y: Y + 0.05, paint: { body: paint, dark: shade(paint, 0.78), light: shade(paint, 1.15) } }), CAR_SHAPES[(i + n) % 2]);
        cars.push([x, z]);
      }
    }
    for (const z of [z0 + 2, z1 - 2]) lampPostBoxes(place(k, s * (a0 + a1) / 2, z, { y: Y }));
  }
  // the lawns beside and behind the church: paths, rows of trees, beds, benches and lamps
  const tree = (x, z, h) => { k.S(1.4, h * 0.45, 1.4, x, Y, z, night ? "#3a2a1c" : "#6b4426"); k.S(h * 0.6, h * 0.4, h * 0.6, x, Y + h * 0.4, z, night ? "#1f3a2a" : k.pick(["#3d8742", "#4c9c50", "#3a7a3e"])); k.S(h * 0.4, h * 0.25, h * 0.4, x, Y + h * 0.78, z, night ? "#22402e" : "#57a858"); };
  for (const s of [-1, 1]) {
    k.F(5, -G.back - 6, s * 46, (G.back - 2) / 2 - 2, pave[1], Y + 0.03); // a path down each side of the church
    k.F(G.x - 48, 5, s * (48 + G.x) / 2 - s * 2, -40, pave[1], Y + 0.03); // and across to the wall
    for (let z = -12; z > G.back + 6; z -= 13) { tree(s * 54, z, k.R(9, 12)); tree(s * (G.x - 8), z - 6, k.R(9, 13)); }
    for (const z of [-20, -60]) { k.S(10, 0.6, 4, s * 75, Y, z, "#7a5232"); for (let i = 0; i < 6; i++) k.S(0.8, 0.8, 0.8, s * (71 + i * 1.6), Y + 0.6, z + (i % 2 ? 0.8 : -0.8), k.pick(["#e8527a", "#ffd24c", "#ffffff", "#c06ad8"])); } // flower beds
    for (const z of [-28, -52]) benchBoxes(place(k, s * 49.5, z, { y: Y, sx: 1 }));
    for (const z of [-8, -46, -84]) lampPostBoxes(place(k, s * 49.5, z + 2, { y: Y }));
    // the wall: down the side, and along the front either side of the forecourt and the lot's drive
    wallBoxes(place(k, s * G.x, (G.front + G.back) / 2, { y: Y }), G.front - G.back);
    wallBoxes(rotZ(k, s * ((G.lot[1] + G.x) / 2 + 0.5), G.front, Y), G.x - G.lot[1] - 1);
    wallBoxes(rotZ(k, s * ((G.court + G.lot[0]) / 2), G.front, Y), G.lot[0] - G.court - 2);
  }
  for (let x = -30; x <= 30; x += 15) tree(x, G.back + 12, k.R(10, 14)); // trees behind the church
  wallBoxes(rotZ(k, 0, G.back, Y), 2 * G.x); // the back wall
  return { cars };
}
/** A kit that turns a road-props builder a quarter (its z becomes x) and puts it at (x, y, z): for a wall along x. */
function rotZ(k, x0, z0, y0) {
  return { S: (w, h, d, x, y, z, hex) => k.S(d, h, w, x0 + z, y0 + y, z0 + x, hex), L: (w, h, d, x, y, z, hex) => k.L(d, h, w, x0 + z, y0 + y, z0 + x, hex), G: () => {} };
}
