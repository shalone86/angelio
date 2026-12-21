// Builds the idle poses try-out page (docs/wip/idle.md): node docs/wip/idle-review/build.mjs <out-dir>
// His own man, woman, boy and girl (art/vox, read here so the page needs no .vox reader), in standing poses made in
// code (poses.js) with small fidgets. three.js is copied in.
import fs from "node:fs"; import path from "node:path";
const [out] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir>");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../..");
const { readVox } = await import(path.join(repo, "hub/public/js/vox.js"));
fs.mkdirSync(out, { recursive: true });
for (const f of ["index.html", "poses.js"]) fs.copyFileSync(path.join(here, f), path.join(out, f));
fs.copyFileSync(path.join(repo, "hub/public/vendor/three-r128.min.js"), path.join(out, "three-r128.min.js"));
const rows = [];
for (const who of ["woman", "child-girl", "man", "child"]) {
  const v = readVox(fs.readFileSync(path.join(repo, "art/vox", `${who}-idle.vox`)));
  // MagicaVoxel (z up, low y the face) to the engine's cells (y up, +z the face)
  rows.push({ slug: who, frames: v.frames.map((f) => f.voxels.map(([x, y, z, c]) => [x, z, -y, v.palette[c]])) });
}
fs.writeFileSync(path.join(out, "models.json"), `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
console.log("built", out, rows.length, "models");
