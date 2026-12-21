// node docs/wip/adult-look/tryout/tall-vox.mjs: writes the style 2 people (double detail) as .vox files he can open
// in MagicaVoxel (docs/wip/adult-look/vox/). Real colors, as in the pictures: his marker colors come when one becomes
// a real model. The engine adds the white eye shine itself, so it isn't in the file.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeVox } from "../../../../hub/public/js/voxwrite.js";
import { readVox } from "../../../../hub/public/js/vox.js";

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, "..", "vox");
globalThis.LessonCore = { SETS: {}, PROPS: {}, Vox: class {} };
vm.runInThisContext(fs.readFileSync(path.join(here, "tall-styles.js"), "utf8"));
const { BUILD, WHO } = globalThis.TallStyles;
fs.mkdirSync(out, { recursive: true });
for (const [who, slug] of [["host", "tall-man-beard-idle"], ["priest", "tall-priest-idle"], ["woman", "tall-woman-idle"]]) {
  const cells = BUILD.double(WHO[who]).cells;
  const min = [0, 1, 2].map((i) => Math.min(...cells.map((c) => c[i]))), max = [0, 1, 2].map((i) => Math.max(...cells.map((c) => c[i])));
  // the lesson engine: y up, facing +z. MagicaVoxel: z up, facing -y.
  const vox = cells.map(([x, y, z, c]) => [x - min[0], max[2] - z, y - min[1], c]);
  const size = [max[0] - min[0] + 1, max[2] - min[2] + 1, max[1] - min[1] + 1];
  const bytes = writeVox(size, vox);
  fs.writeFileSync(path.join(out, slug + ".vox"), bytes);
  const back = readVox(bytes).frames[0];
  console.log(`${slug}.vox  ${size.join(" × ")}  ${back.voxels.length} voxels, ${new Set(vox.map((v) => v[3])).size} colors`);
}
