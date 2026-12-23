// node tools/tall-cast.mjs: the grown-up lessons' tall people (the host, the priest, the woman) as character files, the
// way his own people have them (docs/diorama-poses.md), so the lesson engine walks, seats and turns them with the code
// it already has. They are code-made (his rule, Dec 21, 2026: "AI can make anything as long as it looks good"): his
// heads with every block doubled, on a finer body. The code that builds them is docs/wip/adult-look/tryout/tall-styles.js
// (style 2, "double detail"). Written to hub/public/studio/variations/ (on his Drawings checklist, group "Grown-up
// lessons: the tall people"; his upload with the same slug wins):
//   tall-<who>-idle.vox    1 frame: standing
//   tall-<who>-poses.vox   24 frames, his order: 0 stand · 2, 3 walk · 4 kneel (praying) · 5 sit · 7 the right hand
//                          raised (`bless`; his `reach` place) · 12 point · 13, 14 the walk's in-between frames ·
//                          15 praying standing up · 16 both hands laid on a head (`lay`) · 17 the right hand held out
//                          to anoint a forehead (`anoint`) · 18 the same, down to a sick-bed (`anoint-low`) · 20
//                          pouring water from a shell (`pour`) · 21 the Host raised (`elevate`) · 22 a deep bow, hands joined (`bow`) ·
//                          23 the hand on the head of a child in arms (`anoint-child`). Empty for now: 1 idle
//                          (a grown-up stands still: the engine sways the head and blinks), 6 wave, 8 peek, 9 the
//                          wide hold. 10 and 11 are `hold` (both hands) and `hold-one` (the right): each has the
//                          engine's green hand block, so `holds: { candle: deacon }` puts a prop in the hand.
// `groom` is the host in a dinner jacket (black tie): a bridegroom, or any man dressed up. `priest-mass` is the Latin
// priest in alb and chasuble; `priest-east` an Eastern Catholic priest in Byzantine vestments (sticharion,
// epitrachelion, gold phelonion). For the other sacraments (Dec 23, 2026): `bishop` (the vested priest with a mitre),
// `bishop-east` (sakkos, omophorion, crown), `deacon` (alb and dalmatic), `sick` (a long nightshirt, bare feet: the
// lesson lays him down, `lie: true`), and `mother`, who carries a baby in a white gown in every pose: hers are stand,
// walk, kneel, sit and 19, the child held out over the font (`offer`).
// A mitre or a crown makes the file 51 high: the engine sizes a body by its height in eights, so those two stand at
// `size: 1.1163` in a lesson (the others 0.9302), or they come out a sixth too small.
// Real colors, the same skin and hair in every file; a lesson paints each person's own: `look: { skin: "#8a5a36",
// hair: "#14100e" }` (the workshop repaints the file and tells the engine: workshop/scripts/three.mjs `TALL`).
// Another dress or jacket: `recolor:` on the cast line. In a lesson they are `size: 0.9302` (43 blocks high, drawn as
// tall as his people).
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readVox } from "../hub/public/js/vox.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), here = path.join(root, "docs", "wip", "adult-look", "tryout");
const out = path.join(root, "hub", "public", "studio", "variations");
globalThis.LessonCore = { SETS: {}, PROPS: {}, Vox: class {} };
vm.runInThisContext(fs.readFileSync(path.join(here, "tall-styles.js"), "utf8"));
const { WHO, hostPose } = globalThis.TallStyles;

// One grid for every frame, the feet on the same spot (18 wide, 32 deep, 43 high): the engine's x is x + 0.5 and its
// z is z + 0.5, so they turn round the middle of the body.
const SIZE = [18, 32, 43];   // (a file with a raised arm or a mitre in it is made as much higher as it needs)
// Sitting down, the feet stay where they stood and the body goes back onto the seat: the sit frame is 7 blocks further back.
const SIT_BACK = 7;
const sheet = (who) => {
  const frame = (name, dz = 0) => hostPose(WHO[who], name).cells.map(([x, y, z, c]) => [x + 9, 15 - (z - dz), y, c]);
  const base = { 0: frame("stand"), 2: frame("walk-1"), 3: frame("walk-3"), 4: frame("kneel"), 5: frame("sit", SIT_BACK), 13: frame("walk-2"), 14: frame("walk-4") };
  if (WHO[who].carry) return { ...base, 19: frame("offer") };
  return { ...base, 7: frame("bless"), 10: frame("hold"), 11: frame("hold-one"), 12: frame("point"), 16: frame("lay"), 17: frame("anoint"), 18: frame("anoint-low"), 20: frame("pour"), 21: frame("elevate"), 22: frame("bow"), 23: frame("anoint-child"), 15: frame("pray") };
};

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
for (const who of ["host", "priest", "woman", "groom", "priest-mass", "priest-east", "bishop", "bishop-east", "deacon", "mother", "sick"]) {
  const S = sheet(who), files = { [`tall-${who}-idle`]: [S[0]], [`tall-${who}-poses`]: Array.from({ length: 24 }, (_, i) => S[i] || []) };
  for (let [slug, frames] of Object.entries(files)) {
    // a file with an arm held far out in it (pouring from the shell) is made as much wider as it needs, both sides
    // alike: the engine turns a file round the middle of its grid
    const xs = frames.flat().map((v) => v[0]), more = Math.max(0, -Math.min(...xs), Math.max(...xs) - SIZE[0] + 1);
    if (more) frames = frames.map((f) => f.map(([x, y, z, c]) => [x + more, y, z, c]));
    const SIZE_OF = [SIZE[0] + 2 * more, SIZE[1], Math.max(SIZE[2], ...frames.flat().map((v) => v[2] + 1))], bytes = writeFrames(SIZE_OF, frames);
    fs.writeFileSync(path.join(out, slug + ".vox"), bytes);
    const back = readVox(bytes);
    console.log(`${slug}.vox  ${SIZE_OF.join(" × ")}  ${back.frames.length} frames: ${back.frames.map((f) => f.voxels.length).join(", ")} voxels  (${Math.round(bytes.length / 1024)} KB)`);
  }
}
