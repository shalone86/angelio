// The learning apps' pieces (shapes.mjs) as MagicaVoxel files for the Drawings checklist (group "Learning apps: pieces"):
// hub/public/studio/lesson3d/<slug>.vox. Run: node tools/front-pics/vox.mjs
import fs from "node:fs";
import path from "node:path";
import { writeVox } from "../../hub/public/js/voxwrite.js";
import * as S from "./shapes.mjs";
import { THINGS } from "./things.mjs";
import { STICKER_THINGS } from "./stickers.mjs";
import { WORLD_THINGS } from "./world-things.mjs";
import { LESSON_THINGS } from "./lesson-things.mjs";
import { WORD_THINGS } from "./word-things.mjs";

export const PIECES = {
  "learn-snap-blocks": () => S.block("blue", 3), "learn-ten-rod": () => S.cubes(1, 10, 1, "blue"), "learn-hundred-flat": () => S.cubes(10, 10, 1, "red"),
  "learn-circle": () => S.slab("circle", "red"), "learn-star": () => S.slab("star", "gold"), "learn-moon": () => S.slab("moon", "gold"),
  "learn-pie": () => S.pie(4, 3, "red"), "learn-letter-tile": () => S.tiles("A", "red"), "learn-clock": () => S.clock(3, 0),
  "learn-ruler": () => S.ruler(6), "learn-bar-graph": () => S.bars(3, 5, 2, 4), "learn-coin": () => S.coin(10), "learn-bill": () => S.bill(1),
  "learn-page": () => S.page(5), "learn-pencil": () => S.pencil("gold"), "learn-snake": () => S.longSnake(48), "learn-bubble": () => S.bubble("Hi!"),
  ...Object.fromEntries(Object.entries({ ...THINGS, ...STICKER_THINGS, ...WORLD_THINGS, ...LESSON_THINGS, ...WORD_THINGS }).map(([name, make]) => [`learn-${name}`, make])),
};
/** A piece in MagicaVoxel's axes (x right, y away from you, z up): { size, voxels }. */
export function toVox(cells) {
  const min = [0, 1, 2].map((k) => Math.min(...cells.map((c) => c[k]))), depth = Math.max(...cells.map((c) => c[2])) - min[2];
  const voxels = cells.map(([x, y, z, c]) => [Math.round(x - min[0]), Math.round(depth - (z - min[2])), Math.round(y - min[1]), c]);
  return { size: [0, 1, 2].map((k) => Math.max(...voxels.map((c) => c[k])) + 1), voxels };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const out = path.join(import.meta.dirname, "../../hub/public/studio/lesson3d");
  for (const [slug, make] of Object.entries(PIECES)) {
    const m = toVox(make());
    fs.writeFileSync(path.join(out, `${slug}.vox`), writeVox(m.size, m.voxels));
    console.log(slug, m.size.join("x"), m.voxels.length);
  }
}
