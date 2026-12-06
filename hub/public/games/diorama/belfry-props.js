// Bell Tower's towers and props for the diorama (pure, no DOM): the four towers, a bell, a dove, the wooden board and a
// town house. The bell, dove and house are the game's own code-made models (hub/public/js/belfry.js); the game's towers
// are tall screens with lanes for the notes, so the diorama builds its own small towers in their looks (16 wide, like
// his 16 × 32 drawing size). MagicaVoxel's directions (x right, y back, z up; the front is y = 0). His upload on the
// Drawings page ("Bell Tower: towers and props", same slugs as the game) wins, here as in the game.

import { TOWERS, propVox, bellGrid, boardGrid, gridToVox, Grid, hash3, hexN, hexS, shadeN } from "../../js/belfry.js";

/** A bell's band: pink in his upload and the game's (each note colors it there), gold on the table. */
export const BELL_BAND = { "#ff00ff": "#e3b341" };
const GOLD = 0xe3b341, POST = 0x5a3c26, CORD = 0xcdb07a;

/** Leaves out the voxels nobody can see (all six sides covered), so a tower is a few thousand boxes, not tens of thousands. */
export function hollow({ size, voxels }) {
  const at = new Set(voxels.map(([x, y, z]) => `${x},${y},${z}`));
  const covered = (x, y, z) => at.has(`${x + 1},${y},${z}`) && at.has(`${x - 1},${y},${z}`) && at.has(`${x},${y + 1},${z}`)
    && at.has(`${x},${y - 1},${z}`) && at.has(`${x},${y},${z + 1}`) && at.has(`${x},${y},${z - 1}`);
  return { size, voxels: voxels.filter(([x, y, z]) => !covered(x, y, z)) };
}


// ── The towers: a square stone (or brick, plaster, sandstone) shaft with a door and a slit window, a ledge, an open
// belfry with a bell on its beam, a cornice, then each tower's own roof and cross. ──
const BRONZE = 0xb8862f, BEAM = 0x6b4a2b, DOOR = 0x5a3c26, CROSS = 0xe8b93c;

function wallColor(T, x, y, z) {
  const base = hexN(T.wallC), n = hash3(x, y, z);
  if (T.wall === "brick") { // bricks two wide in rows, every third row the pale mortar
    if (z % 3 === 2) return shadeN(mixHex(base, 0xe8dec8, 0.55), 0.96 + n * 0.06);
    return shadeN(base, 0.88 + hash3(Math.floor((x + y + (z % 2)) / 2), z, 7) * 0.2);
  }
  if (T.wall === "plaster") return shadeN(base, 0.97 + n * 0.05);
  // stone and sandstone: blocks three wide and two high
  return shadeN(base, 0.86 + hash3(Math.floor((x + y + (Math.floor(z / 2) % 2) * 2) / 3), Math.floor(z / 2), 3) * 0.2);
}
const mixHex = (a, b, t) => {
  const ch = (k) => Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};

/** Is (u, z) inside an opening u0..u1 wide, z0..z1 high, with the arch its tower has (pointed, round or flat)? */
function inOpening(u, z, u0, u1, z0, z1, kind) {
  if (u < u0 || u > u1 || z < z0 || z > z1) return false;
  const mid = (u0 + u1) / 2, off = Math.abs(u - mid), half = (u1 - u0) / 2;
  if (kind === "pointed") return z <= z1 - 2 || (z === z1 - 1 ? off <= half - 1 : off <= 0.5);
  if (kind === "round") return z <= z1 - 1 || off <= half - 1;
  return true; // wide: a flat lintel
}

function buildTower(id) {
  const T = TOWERS[id], put = putter(), trim = hexN(T.trimC), ledge = hexN(T.ledgeC), gold = hexN(T.gold ?? "#e8b93c");
  const X0 = 1, X1 = 14, mid = 7.5;
  const tall = id === "clock" ? 21 : 16; // the clock tower's shaft is taller: its clock sits above the door
  const b0 = tall + 1, b1 = b0 + 7; // belfry
  const top = b1 + 1;
  // plinth
  for (let x = 0; x <= 15; x++) for (let y = 0; y <= 15; y++) for (let z = 0; z <= 1; z++) put(x, y, z, shadeN(trim, 0.82 + hash3(x, y, z) * 0.08));
  // shaft and belfry walls (a shell: the inside is never seen)
  for (let z = 2; z <= b1; z++) for (let x = X0; x <= X1; x++) for (let y = X0; y <= X1; y++) {
    const edge = x === X0 || x === X1 || y === X0 || y === X1;
    if (!edge) continue;
    if (z >= b0) { // the belfry: an opening in each face
      const u = y === X0 || y === X1 ? x : y;
      if (inOpening(u, z, 4, 11, b0 + 1, b1 - 1, T.opening ?? "round")) continue;
    }
    const corner = (x === X0 || x === X1) && (y === X0 || y === X1);
    put(x, y, z, T.quoins && corner && Math.floor(z / 2) % 2 === 0 ? shadeN(trim, 0.95 + hash3(x, y, z) * 0.06) : wallColor(T, x, y, z));
  }
  // door with a round top, and a slit window above it
  for (let x = 6; x <= 9; x++) for (let z = 2; z <= 6; z++) if (z < 6 || (x > 6 && x < 9)) put(x, X0, z, shadeN(DOOR, 0.92 + hash3(x, 1, z) * 0.12));
  put(7, X0, 4, 0xe8b93c); // its handle
  for (const z of [10, 11, 12]) for (const x of [7, 8]) put(x, X0, z, hexN(T.unlit));
  if (id === "clock") { // the clock face, sticking out of the front above the door
    for (let x = 3; x <= 12; x++) for (let z = 13; z <= 21; z++) {
      const d = Math.hypot(x - mid, z - 17);
      if (d <= 3.4) put(x, 0, z, 0xf4efe2);
      else if (d <= 4.4) put(x, 0, z, gold);
    }
    for (const [x, z] of [[7, 17], [8, 17], [7, 18], [7, 19], [7, 20], [8, 16], [9, 16], [10, 16]]) put(x, 0, z, 0x2a2a2a);
  }
  // the ledge under the belfry and the cornice above it, one voxel out all round
  for (let x = 0; x <= 15; x++) for (let y = 0; y <= 15; y++) { put(x, y, b0, shadeN(ledge, 0.95 + hash3(x, y, b0) * 0.06)); put(x, y, top, shadeN(trim, 0.95 + hash3(x, y, top) * 0.06)); }
  // inside the belfry: a dark floor, the beam and one bell
  for (let x = X0 + 1; x < X1; x++) for (let y = X0 + 1; y < X1; y++) put(x, y, b0, hexN(T.belfryIn ?? T.inside));
  for (let x = X0 + 1; x < X1; x++) for (const y of [7, 8]) put(x, y, b1, BEAM);
  const bellR = [1, 1.6, 2, 2.2, 2.6, 3];
  bellR.forEach((r, k) => {
    const z = b1 - 1 - k;
    for (let x = 4; x <= 11; x++) for (let y = 4; y <= 11; y++) if (Math.hypot(x - mid, y - mid) <= r) put(x, y, z, shadeN(BRONZE, 0.9 + hash3(x, y, z) * 0.15 + (x < mid ? 0.08 : 0)));
  });
  put(7, 7, b1 - 7, 0x3b3530); put(8, 8, b1 - 7, 0x3b3530); // the clapper
  roof(id, T, put, top + 1, gold);
  return hollow({ size: put.size(), voxels: put.list() });
}

function roof(id, T, put, z0, gold) {
  const rc = hexN(T.roofC), rc2 = hexN(T.roofC2 ?? T.roofC), mid = 7.5;
  const tile = (x, y, z) => shadeN(z % 2 ? rc : rc2, 0.94 + hash3(x, y, z) * 0.08);
  const cross = (zb, h = 4) => { // a gold cross
    for (let z = zb; z < zb + h; z++) for (const x of [7, 8]) put(x, 7, z, gold);
    for (let x = 6; x <= 9; x++) put(x, 7, zb + h - 2, gold);
  };
  if (id === "spire") { // a tall pointed spire, four little pinnacles and a gold cross
    const H = 16;
    for (let k = 0; k < H; k++) {
      const hw = 6.5 * (1 - k / H) + 0.5;
      for (let x = 0; x <= 15; x++) for (let y = 0; y <= 15; y++) if (Math.abs(x - mid) <= hw && Math.abs(y - mid) <= hw) put(x, y, z0 + k, tile(x, y, z0 + k));
    }
    for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) {
      for (let z = z0; z < z0 + 3; z++) put(x, y, z, hexN(T.trimC));
      put(x, y, z0 + 3, rc);
      put(x, y, z0 + 4, gold);
    }
    cross(z0 + H);
  } else if (id === "clock") { // a green pyramid roof with a gold ball
    const H = 9;
    for (let k = 0; k < H; k++) {
      const hw = 8 * (1 - k / H);
      for (let x = 0; x <= 15; x++) for (let y = 0; y <= 15; y++) if (Math.abs(x - mid) <= hw && Math.abs(y - mid) <= hw) put(x, y, z0 + k, tile(x, y, z0 + k));
    }
    for (const z of [z0 + H, z0 + H + 1]) for (const x of [7, 8]) for (const y of [7, 8]) put(x, y, z, gold);
    put(7, 7, z0 + H + 2, gold); put(8, 8, z0 + H + 2, gold);
  } else if (id === "eastern") { // a drum, a blue onion dome and a three-bar cross
    for (let z = z0; z < z0 + 2; z++) for (let x = 3; x <= 12; x++) for (let y = 3; y <= 12; y++) if (Math.hypot(x - mid, y - mid) <= 4.6) put(x, y, z, hexN(T.trimC));
    const R = [4.4, 5.4, 6, 6.2, 6, 5.4, 4.4, 3.2, 2.2, 1.4, 0.8];
    R.forEach((r, k) => {
      const z = z0 + 2 + k;
      for (let x = 0; x <= 15; x++) for (let y = 0; y <= 15; y++) if (Math.hypot(x - mid, y - mid) <= r) put(x, y, z, shadeN((Math.floor(Math.atan2(y - mid, x - mid) * 2) & 1) ? rc : rc2, 0.94 + hash3(x, y, z) * 0.08));
    });
    const zb = z0 + 2 + R.length;
    for (let z = zb; z < zb + 8; z++) for (const x of [7, 8]) put(x, 7, z, gold);
    for (const x of [6, 9]) put(x, 7, zb + 6, gold); // the short top bar
    for (let x = 5; x <= 10; x++) put(x, 7, zb + 4, gold); // the long bar
    put(5, 7, zb + 1, gold); put(6, 7, zb + 1, gold); put(9, 7, zb + 2, gold); put(10, 7, zb + 2, gold); // the slanted foot bar
  } else { // night: stepped gables front and back, a tiled roof between them, a round window that glows, a cross
    const wall = (x, y, z) => wallColor(T, x, y, z);
    for (let k = 0; k < 8; k++) {
      const hw = 7 - 2 * Math.floor(k / 2);
      for (let x = 1; x <= 14; x++) if (Math.abs(x - mid) <= hw + 0.5) for (const y of [1, 14]) put(x, y, z0 + k, wall(x, y, z0 + k));
      for (let x = 1; x <= 14; x++) for (let y = 2; y <= 13; y++) {
        const h = Math.round(7 - Math.abs(x - mid));
        if (k === h) put(x, y, z0 + k, tile(x, y, z0 + k));
      }
    }
    for (let x = 4; x <= 11; x++) for (let z = z0; z < z0 + 6; z++) {
      const d = Math.hypot(x - mid, z - (z0 + 2.5));
      if (d <= 1.9) put(x, 0, z, hexN(T.lit));
      else if (d <= 2.7) put(x, 0, z, hexN(T.trimC));
    }
    cross(z0 + 8, 4);
  }
}

function putter() {
  const at = new Map();
  let mx = 0, my = 0, mz = 0;
  const put = (x, y, z, c) => {
    if (x < 0 || y < 0 || z < 0 || x > 15 || y > 15 || z > 63) return;
    at.set(`${x},${y},${z}`, [x, y, z, typeof c === "number" ? hexS(c) : c]);
    mx = Math.max(mx, x); my = Math.max(my, y); mz = Math.max(mz, z);
  };
  put.list = () => [...at.values()];
  put.size = () => [mx + 1, my + 1, mz + 1];
  return put;
}

// The wooden board hangs from two cords on a little frame, so it can stand on the table.
function boardOnFrame() {
  const b = boardGrid(14), g = new Grid(-10, 9, -12, 0, -2, 1);
  for (let y = b.y0; y <= b.y1; y++) for (let z = b.z0; z <= b.z1; z++) for (let x = b.x0; x <= b.x1; x++) {
    const c = b.get(x, y, z);
    if (c >= 0) g.set(x, y - 2, z, c);
  }
  for (const x of [-9, 8]) g.box(x, x, -12, 0, -1, 0, POST);
  g.box(-9, 8, 0, 0, -1, 0, POST);
  for (const x of [-6, 5]) g.box(x, x, -2, -1, 0, 0, CORD);
  for (const x of [-9, 8]) g.box(x - 1, x + 1, -12, -12, -2, 1, POST); // feet
  return gridToVox(g);
}

const MAKERS = {
  spire: () => buildTower("spire"),
  clock: () => buildTower("clock"),
  eastern: () => buildTower("eastern"),
  night: () => buildTower("night"),
  bell: () => gridToVox(bellGrid(8, GOLD)),
  dove: () => propVox("dove"),
  board: () => boardOnFrame(),
  house: () => propVox("house"),
};
export const BELFRY_KINDS = Object.keys(MAKERS);
export const isTower = (kind) => !!TOWERS[kind];

const made = new Map();
/** One prop as voxels: { size, voxels: [[x, y, z, "#rrggbb"]] }, or null. Made once, then kept. */
export function belfryVox(kind) {
  if (!MAKERS[kind]) return null;
  if (!made.has(kind)) made.set(kind, MAKERS[kind]());
  return made.get(kind);
}

/** The same prop as a model like readVox gives ({ vox: { frames, palette } }), for the diorama's voxel renderer. */
export function belfryModel(kind) {
  const v = belfryVox(kind);
  if (!v) return null;
  const palette = [], idx = new Map();
  const voxels = v.voxels.map(([x, y, z, c]) => {
    if (!idx.has(c)) { idx.set(c, palette.length + 1); palette[palette.length + 1] = c; }
    return [x, y, z, idx.get(c)];
  });
  return { vox: { frames: [{ size: v.size, voxels }], palette }, fps: 4 };
}
