// node docs/wip/adult-look/tryout/tall-cast.mjs: the grown-up host as a real cast member. Writes his two character
// files the way his own people have them (docs/diorama-poses.md), so the lesson engine walks, seats and turns him with
// the code it already has:
//   vox/cast/tall-host-idle.vox    1 frame: standing
//   vox/cast/tall-host-poses.vox   16 frames, his order: 0 stand · 2, 3 walk · 4 kneel (praying) · 5 sit · 12 point ·
//                                  13, 14 the walk's in-between frames · 15 praying standing up. Empty for now:
//                                  1 idle (a grown-up stands still: the engine sways his head and blinks him),
//                                  6 wave, 7 reach, 8 peek, 9 to 11 holds (the engine shows him standing for those).
// Real colors (a lesson tells the engine his eyes and hair: `look: { eyes: "#2a1a10", hair: "#2e1c10" }`).
// To try him: tryout/cast-install.sh copies these into workshop/voxels/ (never commit them there while he is a try-out).
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readVox } from "../../../../hub/public/js/vox.js";

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, "..", "vox", "cast");
globalThis.LessonCore = { SETS: {}, PROPS: {}, Vox: class {} };
vm.runInThisContext(fs.readFileSync(path.join(here, "tall-styles.js"), "utf8"));
const { WHO, hostPose } = globalThis.TallStyles;

// One grid for every frame, his feet on the same spot (16 wide, 32 deep, 43 high): the engine's x is x + 0.5 and its
// z is z + 0.5, so he turns round the middle of his body.
const SIZE = [16, 32, 43];
// Sitting down, his feet stay where he stood and he goes back onto the seat: the sit frame is 7 blocks further back.
const SIT_BACK = 7;
const frame = (name, dz = 0) => hostPose(WHO.host, name).cells.map(([x, y, z, c]) => [x + 8, 15 - (z - dz), y, c]);
const SHEET = { 0: frame("stand"), 2: frame("walk-1"), 3: frame("walk-3"), 4: frame("kneel"), 5: frame("sit", SIT_BACK), 12: frame("point"), 13: frame("walk-2"), 14: frame("walk-4"), 15: frame("pray") };

/** A .vox with one model a frame and one palette (vox.js reads the models as frames). */
function writeFrames(size, frames) {
  const colors = [...new Set(frames.flat().map((v) => v[3].toLowerCase()))];
  if (colors.length > 255) throw new Error("too many colors");
  const idx = new Map(colors.map((c, i) => [c, i + 1]));
  const u32 = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const chunk = (id, body) => [...[...id].map((c) => c.charCodeAt(0)), ...u32(body.length), ...u32(0), ...body];
  const kids = [];
  for (const f of frames) {
    for (const v of f) if (v.slice(0, 3).some((n, i) => n < 0 || n >= size[i])) throw new Error("a frame does not fit the grid");
    kids.push(...chunk("SIZE", size.flatMap(u32)), ...chunk("XYZI", [...u32(f.length), ...f.flatMap(([x, y, z, c]) => [x, y, z, idx.get(c.toLowerCase())])]));
  }
  const rgba = [];
  for (let i = 0; i < 256; i++) { const c = colors[i]; rgba.push(...(c ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 255] : [0, 0, 0, 255])); }
  kids.push(...chunk("RGBA", rgba));
  const main = [..."MAIN"].map((c) => c.charCodeAt(0)).concat(u32(0), u32(kids.length), kids);
  return new Uint8Array([..."VOX "].map((c) => c.charCodeAt(0)).concat(u32(150), main));
}

fs.mkdirSync(out, { recursive: true });
const files = { "tall-host-idle": [SHEET[0]], "tall-host-poses": Array.from({ length: 16 }, (_, i) => SHEET[i] || []) };
for (const [slug, frames] of Object.entries(files)) {
  const bytes = writeFrames(SIZE, frames);
  fs.writeFileSync(path.join(out, slug + ".vox"), bytes);
  const back = readVox(bytes);
  console.log(`cast/${slug}.vox  ${SIZE.join(" × ")}  ${back.frames.length} frames: ${back.frames.map((f) => f.voxels.length).join(", ")} voxels  (${Math.round(bytes.length / 1024)} KB)`);
}
