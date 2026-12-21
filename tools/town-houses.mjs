// Town houses in his style, as MagicaVoxel files: hub/public/studio/lesson3d/town-house-<name>.vox.
// His finished house (town-house-twin-chimney, kept exactly as he made it) is the pattern; he said (Dec 21, 2026)
// to finish his other three the same way and make more. The rules, from his house and his words:
//   - walls two voxels thick, speckled with two close shades; a trim line at the ground; the house is hollow, with a floor
//   - windows: the opening is cut out of the outer layer and the GLASS sits in the inner layer (one voxel back).
//     No drawn frames or highlights. Glass is a real glass material (palette color 9), on every side of the house.
//   - doors sit one voxel back too (the knob stands one voxel out from the door), run down to the ground, and are at least 8 wide and 9 tall: as wide as his
//     people's widest head (8) and taller than his people (8). A person in a tall hat bends down to go in.
//     That is a single door, with one knob. A double door must fit two heads side by side: at least 16 wide.
//   - a flat roof slab that overhangs: two trim rows, then the roof color speckled, a darker line on the front and
//     back edges; chimneys are 4 × 4 with a trim cap
//   - any colors (his are stand-ins). Every color has a fixed palette number (ROLE), so a lesson or game can recolor a
//     house by its parts and always knows which voxels are glass.
//   - a little furniture inside (table, lamp, chairs), seen through the glass
// Run: node tools/town-houses.mjs        (writes the files; tools/asset-list.mjs lists them)
import fs from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
export const OUT = path.join(root, "hub", "public", "studio", "lesson3d");

// Palette numbers, the same as in his finished house where it has them (1 trim, 2/10 roof, 3/11 wall, 4 roof edge,
// 5 knob, 6 floor, 8/16 door, 9 glass).
export const ROLE = { trim: 1, roofA: 2, wallA: 3, ridge: 4, knob: 5, floor: 6, doorA: 8, glass: 9, roofB: 10, wallB: 11, wood: 12, woodDark: 13, lamp: 14, cloth: 15, doorB: 16, wall2A: 17, wall2B: 18 };
export const DOOR_W = 8, DOOR_H = 9;

const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const hexOf = (c) => "#" + c.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("");
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const near = (h, k = 5) => hexOf(rgb(h).map((n) => n + k));           // the second, almost equal shade of a speckle
const dark = (h, k = 0.77) => hexOf(rgb(h).map((n) => n * k));

/** The 256 colors of a house from its five choices. */
export function palette({ wall, roof, trim, door, wall2 = wall, floor = "#362f42", knob = "#5f5750" }) {
  const p = {};
  p[ROLE.trim] = trim; p[ROLE.roofA] = roof; p[ROLE.roofB] = near(roof, -4); p[ROLE.ridge] = dark(roof);
  p[ROLE.wallA] = wall; p[ROLE.wallB] = near(wall); p[ROLE.wall2A] = wall2; p[ROLE.wall2B] = near(wall2);
  p[ROLE.doorA] = door; p[ROLE.doorB] = near(door, -8); p[ROLE.knob] = knob; p[ROLE.floor] = floor;
  p[ROLE.glass] = "#ffffff"; p[ROLE.wood] = "#8a5a2e"; p[ROLE.woodDark] = "#6a4020"; p[ROLE.lamp] = "#ffd75e"; p[ROLE.cloth] = "#c9483f";
  return p;
}

/**
 * Build one house. spec.wings: [{ x, y, w, d, z = 0, h, wall: "wall" | "wall2", ox: [left, right] roof overhang,
 * roofT (rows of roof color, 3), seam: "left" | "right" (a trim band where it meets the next wing),
 * windows: [{ face: "front" | "back" | "left" | "right", a, z, w, h }], door: { a, face = "front" }, chimney: { a, b } (or a list),
 * furnish: false }]. x right, y toward the back (the front is y = the wing's y), z up; a is counted from the wing's
 * left (front/back) or front (left/right). Returns { size, voxels: [[x, y, z, paletteNumber]] }.
 */
export function buildHouse(spec) {
  const g = new Map();
  const set = (x, y, z, i) => g.set(`${x},${y},${z}`, [x, y, z, i]);
  const del = (x, y, z) => g.delete(`${x},${y},${z}`);
  const sp = (a, b) => (x, y, z) => (hash(x, y, z) < 0.5 ? a : b);
  const wings = [...spec.wings].map((w) => ({ z: 0, roofT: 3, ox: [2, 2], oy: 1, wall: "wall", ...w })).sort((a, b) => a.z + a.h - (b.z + b.h));
  const top = (w) => w.z + w.h;                                         // the first roof row
  for (const w of wings) {
    const x1 = w.x + w.w - 1, y1 = w.y + w.d - 1, wall = w.wall === "wall2" ? sp(ROLE.wall2A, ROLE.wall2B) : sp(ROLE.wallA, ROLE.wallB);
    for (let z = w.z; z < top(w); z++) for (let x = w.x; x <= x1; x++) for (let y = w.y; y <= y1; y++) {
      const ring = Math.min(x - w.x, x1 - x, y - w.y, y1 - y);
      if (ring > 1) continue;
      set(x, y, z, z === w.z && ring === 0 ? ROLE.trim : wall(x, y, z));
    }
    if (w.seam) for (let z = w.z; z < top(w); z++) for (const x of w.seam === "left" ? [w.x, w.x + 1] : [x1 - 1, x1]) for (const y of [w.y, w.y + 1, y1 - 1, y1]) set(x, y, z, ROLE.trim);
    // the roof: a hollow slab
    const rx0 = w.x - w.ox[0], rx1 = x1 + w.ox[1], ry0 = w.y - w.oy, ry1 = y1 + w.oy, zt = top(w), roof = sp(ROLE.roofA, ROLE.roofB), ztop = zt + 2 + w.roofT;
    for (let x = rx0; x <= rx1; x++) for (let y = ry0; y <= ry1; y++) {
      const edge = x === rx0 || x === rx1 || y === ry0 || y === ry1, corner = (x === rx0 || x === rx1) && (y === ry0 || y === ry1);
      set(x, y, zt, ROLE.trim);
      if (edge) { set(x, y, zt + 1, ROLE.trim); for (let z = zt + 2; z < ztop; z++) set(x, y, z, corner ? ROLE.trim : roof(x, y, z)); }
      if (!corner || !w.roofT) set(x, y, ztop, w.roofT && (y === ry0 || y === ry1) ? ROLE.ridge : roof(x, y, ztop));
    }
    w.ztop = ztop;
  }
  for (const w of wings) {
    const x1 = w.x + w.w - 1, y1 = w.y + w.d - 1;
    // hollow, with a floor
    for (let x = w.x + 1; x < x1; x++) for (let y = w.y + 1; y < y1; y++) set(x, y, w.z, ROLE.floor);
    for (let z = w.z + 1; z < top(w); z++) for (let x = w.x + 2; x <= x1 - 2; x++) for (let y = w.y + 2; y <= y1 - 2; y++) del(x, y, z);
    // an opening on a face: `put(u, z)` gives the color of the inner layer there (null: leave the wall)
    const open = (face, a, z0, ww, hh, put) => {
      for (let u = a; u < a + ww; u++) for (let z = w.z + z0; z < w.z + z0 + hh; z++) {
        const [ox, oy, ix, iy] = face === "front" ? [w.x + u, w.y, w.x + u, w.y + 1] : face === "back" ? [w.x + u, y1, w.x + u, y1 - 1]
          : face === "left" ? [w.x, w.y + u, w.x + 1, w.y + u] : [x1, w.y + u, x1 - 1, w.y + u];
        del(ox, oy, z); set(ix, iy, z, put(u - a, z - w.z - z0));
      }
    };
    for (const win of w.windows ?? []) open(win.face, win.a, win.z, win.w, win.h, () => ROLE.glass);
    if (w.door) {
      const dw = w.door.w ?? DOOR_W, dh = w.door.h ?? DOOR_H, mid = dw / 2;
      if (dw < DOOR_W || dh < DOOR_H) throw new Error(`${spec.name}: a door must be at least ${DOOR_W} wide and ${DOOR_H} tall`);
      const face = w.door.face ?? "front";
      open(face, w.door.a, 0, dw, dh, (u, z) => (hash(u, z, 77) < 0.5 ? ROLE.doorA : ROLE.doorB));
      // the knobs stand one voxel out from the door (in the wall's outer layer), as on his house
      // One knob: a single door. A double door (`double: true`, a knob on each leaf) must fit two heads side by side.
      if (w.door.double && dw < 2 * DOOR_W) throw new Error(`${spec.name}: a double door must be at least ${2 * DOOR_W} wide (two of his people's heads side by side)`);
      for (const u of w.door.double ? [w.door.a + mid - 1, w.door.a + mid] : [w.door.a + dw - 2]) {
        const [kx, ky] = face === "front" ? [w.x + u, w.y] : face === "back" ? [w.x + u, y1] : face === "left" ? [w.x, w.y + u] : [x1, w.y + u];
        set(kx, ky, w.z + 4, ROLE.knob);
      }
    }
    for (const c of [w.chimney ?? []].flat()) {
      const cx = w.x + c.a, cy = w.y + c.b, roof = sp(ROLE.roofA, ROLE.roofB), ch = c.h ?? 4;
      for (let z = w.ztop + 1; z <= w.ztop + ch; z++) for (let x = cx; x < cx + 4; x++) for (let y = cy; y < cy + 4; y++) set(x, y, z, z === w.ztop + ch ? ROLE.trim : roof(x, y, z));
    }
    // a table with a lamp and two chairs, where there's room
    const iw = w.w - 4, id = w.d - 4;
    if (w.furnish !== false && iw >= 7 && id >= 6 && w.h >= 7) {
      const tx = w.x + 2 + Math.floor((iw - 3) / 2), ty = w.y + 2 + Math.floor((id - 2) / 2), z = w.z + 1;
      for (let x = tx; x < tx + 3; x++) for (let y = ty; y < ty + 2; y++) { set(x, y, z + 2, ROLE.wood); if ((x === tx || x === tx + 2)) for (let k = 0; k < 2; k++) set(x, y, z + k, ROLE.woodDark); }
      set(tx + 1, ty, z + 3, ROLE.woodDark); set(tx + 1, ty, z + 4, ROLE.lamp); set(tx + 1, ty, z + 5, ROLE.lamp);
      for (const [cx, out] of [[tx - 2, -1], [tx + 4, 1]]) {              // a chair each side: leg, red seat, a back on the far side
        if (cx + out < w.x + 2 || cx + out > x1 - 2) continue;
        set(cx, ty, z, ROLE.woodDark); set(cx, ty, z + 1, ROLE.cloth);
        for (let k = 0; k < 4; k++) set(cx + out, ty, z + k, k < 2 ? ROLE.woodDark : ROLE.wood);
      }
    }
  }
  const cells = [...g.values()], min = [0, 1, 2].map((k) => Math.min(...cells.map((c) => c[k])));
  const voxels = cells.map(([x, y, z, i]) => [x - min[0], y - min[1], z - min[2], i]);
  return { size: [0, 1, 2].map((k) => Math.max(...voxels.map((c) => c[k])) + 1), voxels };
}

/** A .vox file with fixed palette numbers and real glass for color 9 (it gives off a little light, like his). */
export function writeHouseVox({ size, voxels }, pal) {
  const u32 = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const txt = (s) => [...u32(s.length), ...[...s].map((c) => c.charCodeAt(0))];
  const chunk = (id, body) => [...[...id].map((c) => c.charCodeAt(0)), ...u32(body.length), ...u32(0), ...body];
  const rgba = [];
  for (let i = 1; i <= 256; i++) rgba.push(...(pal[i] ? [...rgb(pal[i]), 255] : [0, 0, 0, 255]));
  const dict = (d) => [...u32(Object.keys(d).length), ...Object.entries(d).flatMap(([k, v]) => [...txt(k), ...txt(v)])];
  const glass = chunk("MATL", [...u32(ROLE.glass), ...dict({ _type: "_glass", _media_type: "_emit", _media: "2", _alpha: "0.75", _trans: "0.75", _rough: "0.1", _ior: "1.5", _ri: "2.5", _g: "0.9", _d: "0.08" })]);
  const kids = [...chunk("SIZE", size.flatMap(u32)), ...chunk("XYZI", [...u32(voxels.length), ...voxels.flatMap(([x, y, z, i]) => [x, y, z, i])]), ...chunk("RGBA", rgba), ...glass];
  return new Uint8Array([..."VOX "].map((c) => c.charCodeAt(0)).concat(u32(150), [..."MAIN"].map((c) => c.charCodeAt(0)), u32(0), u32(kids.length), kids));
}

const win = (face, a, z, w, h) => ({ face, a, z, w, h });
// His stand-in colors, and others: any combination is fine (his words), glass stays glass.
const C = {
  his: { wall: "#84769d", roof: "#7d2953", trim: "#222e53", door: "#fff0e7" },
  cream: { wall: "#f1e3c6", roof: "#b5482f", trim: "#5a3524", door: "#3f7a6a" },
  sky: { wall: "#a9cfe0", roof: "#3d5a80", trim: "#22314d", door: "#f6c453" },
  rose: { wall: "#eab8b0", roof: "#7a3b4e", trim: "#43243a", door: "#fff0e7" },
  sage: { wall: "#b9c9a3", roof: "#8a4a2b", trim: "#3a4630", door: "#e9d9a8" },
  butter: { wall: "#f3d98b", roof: "#4f7a5b", trim: "#2f4a3a", door: "#8a3b2e" },
  stone: { wall: "#c9c5bb", roof: "#5b6475", trim: "#30343f", door: "#b5482f", wall2: "#a8a39a" },
  peach: { wall: "#f4c7a0", roof: "#9c4a5a", trim: "#4a2a3a", door: "#5a7fa8" },
};

export const HOUSES = [
  // ── his three, finished his way (same shapes as his drawings) ──
  { name: "narrow-box", label: "Narrow house", colors: C.cream, note: "His narrow house, finished: one tall room with a lower side part.",
    wings: [
      { x: 0, y: 0, w: 6, d: 14, h: 15, ox: [2, 0], seam: "right", windows: [win("front", 2, 5, 2, 5), win("left", 5, 5, 4, 4), win("back", 2, 8, 2, 3)], furnish: false },
      { x: 6, y: 0, w: 14, d: 14, h: 17, ox: [0, 2], door: { a: 3 }, windows: [win("front", 1, 11, 4, 4), win("front", 9, 11, 4, 4), win("front", 12, 2, 1, 6), win("right", 5, 4, 4, 5), win("right", 5, 11, 4, 4), win("back", 5, 5, 4, 4), win("back", 5, 12, 4, 3)], chimney: { a: 9, b: 8 } },
    ] },
  { name: "tri-wing", label: "House with three parts", colors: C.sky, note: "His three-part house, finished: a tall middle with the door and a low part on each side.",
    wings: [
      { x: 0, y: 2, w: 8, d: 12, h: 12, ox: [2, 0], windows: [win("front", 2, 4, 4, 5), win("left", 4, 4, 4, 5), win("back", 2, 7, 4, 3)] },
      { x: 8, y: 0, w: 14, d: 14, h: 18, ox: [1, 1], door: { a: 3 }, windows: [win("front", 1, 2, 1, 6), win("front", 12, 2, 1, 6), win("front", 5, 12, 4, 4), win("back", 5, 5, 4, 4), win("back", 5, 12, 4, 4), win("left", 5, 14, 4, 3), win("right", 5, 14, 4, 3)], chimney: { a: 9, b: 8 } },
      { x: 22, y: 2, w: 8, d: 12, h: 9, ox: [0, 2], windows: [win("front", 2, 3, 4, 4), win("right", 4, 3, 4, 4), win("back", 2, 5, 4, 2)] },
    ] },
  { name: "stacked-annex", label: "Two-floor house with a side room", colors: C.stone, note: "His stacked house, finished: two floors with a roof band between them, and a small side room.",
    wings: [
      { x: 0, y: 0, w: 14, d: 14, h: 10, roofT: 0, ox: [2, 0], door: { a: 4, }, windows: [win("front", 1, 3, 2, 5), win("left", 5, 3, 4, 5), win("back", 5, 4, 4, 4)] },
      { x: 0, y: 0, w: 14, d: 14, z: 13, h: 9, ox: [2, 2], windows: [win("front", 2, 3, 4, 4), win("front", 9, 3, 3, 4), win("left", 5, 3, 4, 4), win("right", 5, 3, 4, 4), win("back", 5, 3, 4, 4)], chimney: { a: 2, b: 8 } },
      { x: 14, y: 2, w: 8, d: 12, h: 10, wall: "wall2", ox: [0, 2], windows: [win("front", 2, 4, 4, 4), win("right", 4, 4, 4, 4), win("back", 2, 6, 4, 2)] },
    ] },
  // ── new ones in the same style ──
  { name: "cottage", label: "Cottage", colors: C.butter, note: "New: a small one-room cottage with a chimney.",
    wings: [{ x: 0, y: 0, w: 18, d: 13, h: 11, door: { a: 2 }, windows: [win("front", 12, 4, 4, 4), win("left", 4, 4, 5, 4), win("right", 4, 4, 5, 4), win("back", 3, 6, 4, 2), win("back", 11, 6, 4, 2)], chimney: { a: 12, b: 6 } }] },
  { name: "long", label: "Long house", colors: C.sage, note: "New: a long, low house with a chimney at each end.",
    wings: [
      { x: 0, y: 0, w: 28, d: 13, h: 11, door: { a: 10 }, windows: [win("front", 2, 4, 5, 4), win("front", 8, 2, 1, 6), win("front", 19, 2, 1, 6), win("front", 21, 4, 5, 4), win("left", 4, 4, 5, 4), win("right", 4, 4, 5, 4), win("back", 4, 6, 5, 2), win("back", 19, 6, 5, 2)], chimney: [{ a: 1, b: 5 }, { a: 23, b: 5 }] },
    ] },
  { name: "tall", label: "Tall town house", colors: C.rose, note: "New: a narrow house three floors high, for a busy street.",
    wings: [
      { x: 0, y: 0, w: 16, d: 13, h: 11, roofT: 0, ox: [1, 1], door: { a: 4 }, windows: [win("front", 1, 2, 1, 6), win("front", 14, 2, 1, 6), win("left", 4, 4, 5, 4), win("right", 4, 4, 5, 4), win("back", 6, 5, 4, 3)] },
      { x: 0, y: 0, w: 16, d: 13, z: 14, h: 9, roofT: 0, ox: [1, 1], windows: [win("front", 2, 3, 4, 4), win("front", 10, 3, 4, 4), win("left", 4, 3, 5, 4), win("right", 4, 3, 5, 4), win("back", 6, 3, 4, 4)] },
      { x: 0, y: 0, w: 16, d: 13, z: 26, h: 8, ox: [2, 2], windows: [win("front", 6, 2, 4, 4), win("left", 5, 2, 3, 4), win("right", 5, 2, 3, 4), win("back", 6, 2, 4, 4)], chimney: { a: 11, b: 7 } },
    ] },
  { name: "corner", label: "Corner house", colors: C.peach, note: "New: an L-shaped house; the front room steps forward, the door is in the part set back.",
    wings: [
      { x: 0, y: 0, w: 12, d: 18, h: 13, ox: [2, 0], seam: "right", windows: [win("front", 3, 4, 6, 5), win("left", 3, 4, 4, 5), win("left", 11, 4, 4, 5), win("back", 4, 6, 4, 3)] },
      { x: 12, y: 5, w: 16, d: 13, h: 10, ox: [0, 2], door: { a: 2 }, windows: [win("front", 11, 4, 4, 4), win("right", 4, 4, 5, 4), win("back", 6, 5, 4, 3)], chimney: { a: 10, b: 7 } },
    ] },
  { name: "shop", label: "Shop", colors: C.his, note: "New: a shop with a wide front window and a flat upstairs. In his stand-in colors.",
    wings: [
      { x: 0, y: 0, w: 24, d: 13, h: 11, roofT: 0, ox: [2, 2], oy: 2, door: { a: 2 }, windows: [win("front", 12, 2, 10, 6), win("left", 4, 4, 5, 4), win("right", 4, 4, 5, 4), win("back", 10, 5, 4, 3)] },
      { x: 2, y: 0, w: 20, d: 13, z: 14, h: 9, ox: [2, 2], windows: [win("front", 3, 3, 4, 4), win("front", 13, 3, 4, 4), win("left", 4, 3, 5, 4), win("right", 4, 3, 5, 4), win("back", 8, 3, 4, 4)], chimney: { a: 14, b: 7 } },
    ] },
];

if (import.meta.url === `file://${process.argv[1]}`) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const h of HOUSES) {
    const m = buildHouse(h);
    fs.writeFileSync(path.join(OUT, `town-house-${h.name}.vox`), writeHouseVox(m, palette(h.colors)));
    console.log(`town-house-${h.name}.vox  ${m.size.join(" × ")}, ${m.voxels.length} voxels`);
  }
}
