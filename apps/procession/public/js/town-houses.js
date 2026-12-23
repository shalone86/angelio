// His town houses (hub/public/studio/lesson3d/town-house-*.vox, made by tools/town-houses.mjs after the one he finished,
// town-house-twin-chimney) beside the road, in place of the boxy stand-in houses (his note, Dec 23: "we should put the new
// houses into procession instead of the stand-in boxy houses"). The app carries copies in houses/ (test/houses.test.js keeps
// them the same as the hub's) so they work offline too. Pure: no THREE (decor-kit.js draws the faces).
//
// A house is turned into the faces that can be seen: a face between two solid voxels is never drawn, and the glass (palette
// number 9, his rule: glass is always glass) is kept apart so it can be see-through by day and lit at night.

/** The houses that fit beside the road (24 along the road at HOUSE_SCALE), and the palette numbers of their parts. */
export const ROAD_HOUSES = ["town-house-cottage", "town-house-narrow-box", "town-house-twin-chimney", "town-house-stacked-annex", "town-house-tall"];
export const ROLE = { trim: 1, roofA: 2, wallA: 3, ridge: 4, doorA: 8, glass: 9, roofB: 10, wallB: 11, doorB: 16, wall2A: 17, wall2B: 18 };
/** One voxel of a house in road units: his people walk the road about 7.7 tall (8 voxels), and his doors are 9 voxels tall,
 * so a door stays taller than a person. */
export const HOUSE_SCALE = 0.9;
/** His own church (hub/public/studio/lesson3d/church-byzantine.vox), where the procession ends. Its gold doors (as the 3D lesson
 * Jesus Is Risen! finds them: risen.js) come out of the model, so the game can swing them open: file voxels and the doorway. */
export const CHURCH = "church-byzantine";
export const CHURCH_DOOR = { x0: 15, w: 8, y: 2, h: 9, gold: "#f0c85a", handles: [17, 20] };
export const isChurchDoor = (palette) => (x, y, z, i) =>
  (y === CHURCH_DOOR.y && z < CHURCH_DOOR.h && x >= CHURCH_DOOR.x0 && x < CHURCH_DOOR.x0 + CHURCH_DOOR.w && String(palette[i]).toLowerCase() === CHURCH_DOOR.gold)
  || (y === CHURCH_DOOR.y - 1 && z === 2 && CHURCH_DOOR.handles.includes(x));
// the six directions, in decor-kit.js's face order (+x, -x, +y, -y, +z, -z)
export const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

/** The palette numbers a MagicaVoxel file marks as glass (its MATL chunks), as the 3D lessons read them
 * (workshop/scripts/three.mjs). `bytes`: the file. */
export function glassIds(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), out = [];
  const str = (o) => { const n = dv.getUint32(o, true); return [String.fromCharCode(...u8.subarray(o + 4, o + 4 + n)), o + 4 + n]; };
  for (let o = 20; o + 12 <= u8.length;) {
    const id = String.fromCharCode(...u8.subarray(o, o + 4)), n = dv.getUint32(o + 4, true);
    if (id === "MATL") {
      let q = o + 12; const mid = dv.getInt32(q, true), cnt = dv.getUint32(q + 4, true); q += 8;
      for (let k = 0; k < cnt; k++) { let key, val; [key, q] = str(q); [val, q] = str(q); if (key === "_type" && val === "_glass") out.push(mid); }
    }
    o += 12 + n;
  }
  return out;
}

/** The faces of a house to draw, in its own frame: x across (centered), y up (from 0), z toward its front (centered).
 * `vox`: readVox's result. Each face: [x, y, z, dir, palette number] (the voxel's middle). `glass`: its glass palette numbers
 * (glassIds; his town houses' is ROLE.glass). `skip(x, y, z, i)`: voxels (in the file's own numbers) left out, like a church's
 * doors that swing open. */
export function houseFaces(vox, { glass: isGlassIds = [ROLE.glass], skip = null } = {}) {
  const f = vox?.frames?.[0];
  if (!f?.voxels?.length) return null;
  const [sx, sy, sz] = f.size, key = (x, y, z) => `${x},${y},${z}`, solid = new Map(), glass = new Map();
  const isGlass = new Set(isGlassIds);
  for (const [x, y, z, i] of f.voxels) {
    if (skip?.(x, y, z, i)) continue;
    const p = [x - Math.floor(sx / 2), z, sy - 1 - y - Math.floor(sy / 2)]; // (MagicaVoxel: y runs from the front to the back, z is up)
    (isGlass.has(i) ? glass : solid).set(key(...p), [...p, i]);
  }
  const faces = [], panes = [];
  for (const [x, y, z, i] of solid.values()) DIRS.forEach(([dx, dy, dz], d) => { if (!solid.has(key(x + dx, y + dy, z + dz))) faces.push([x, y, z, d, i]); });
  for (const [x, y, z, i] of glass.values()) DIRS.forEach(([dx, dy, dz], d) => { const n = key(x + dx, y + dy, z + dz); if (!glass.has(n) && !solid.has(n)) panes.push([x, y, z, d, i]); });
  return { faces, panes, w: sx, d: sy, h: sz, palette: vox.palette };
}

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("");
const near = (h, k = 5) => hex(rgb(h).map((n) => n + k)), dark = (h, k = 0.77) => hex(rgb(h).map((n) => n * k));
/** His house's palette with the stage's colors on its parts (as the 3D lessons' town kit recolors them). */
export function housePalette(palette, { wall, roof, door, trim } = {}) {
  const pal = [...palette];
  if (trim) pal[ROLE.trim] = trim;
  if (roof) { pal[ROLE.roofA] = roof; pal[ROLE.roofB] = near(roof, -4); pal[ROLE.ridge] = dark(roof); }
  if (wall) { pal[ROLE.wallA] = wall; pal[ROLE.wallB] = near(wall); pal[ROLE.wall2A] = wall; pal[ROLE.wall2B] = near(wall); }
  if (door) { pal[ROLE.doorA] = door; pal[ROLE.doorB] = near(door, -8); }
  return pal;
}
