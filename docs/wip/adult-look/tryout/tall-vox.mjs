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

// The host's poses (vox/poses/): one file a pose, all on the same 16 × 30 × 43 grid with his feet on the same spot,
// so they line up as frames. The head is upright in the file: the lessons bow and turn it themselves.
const { HOST_POSES, hostPose } = globalThis.TallStyles, poses = path.join(out, "poses"), X0 = -8, Z1 = 15, SIZE = [16, 30, 43];
fs.mkdirSync(poses, { recursive: true });
for (const name of Object.keys(HOST_POSES)) {
  const vox = hostPose(WHO.host, name).cells.map(([x, y, z, c]) => [x - X0, Z1 - z, y, c]);
  if (vox.some((v) => v.slice(0, 3).some((n, i) => n < 0 || n >= SIZE[i]))) throw new Error(name + " does not fit the grid");
  const bytes = writeVox(SIZE, vox);
  fs.writeFileSync(path.join(poses, `tall-host-${name}.vox`), bytes);
  console.log(`poses/tall-host-${name}.vox  ${readVox(bytes).frames[0].voxels.length} voxels`);
}
