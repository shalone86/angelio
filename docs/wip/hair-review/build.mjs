// Builds the hair try-out page (docs/wip/hair.md): node docs/wip/hair-review/build.mjs <out-dir>
// The page shows his own man, woman, boy and girl (art/vox, read here so the page needs no .vox reader) with four
// ways to liven up their hair, all code (hair.js). three.js and the site's turning (kit/steer.js) are copied in.
import fs from "node:fs"; import path from "node:path";
const [out] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir>");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../..");
const { readVox } = await import(path.join(repo, "hub/public/js/vox.js"));
fs.mkdirSync(out, { recursive: true });
for (const f of ["index.html", "hair.js"]) fs.copyFileSync(path.join(here, f), path.join(out, f));
fs.copyFileSync(path.join(repo, "kit/steer.js"), path.join(out, "steer.js"));
fs.copyFileSync(path.join(repo, "hub/public/vendor/three-r128.min.js"), path.join(out, "three-r128.min.js"));
const rows = [];
for (const who of ["woman", "child-girl", "man", "child"]) for (const pose of ["idle", "walk"]) {
  const v = readVox(fs.readFileSync(path.join(repo, "art/vox", `${who}-${pose}.vox`)));
  rows.push({ slug: `${who}-${pose}`, frames: v.frames.map((f) => f.voxels.map(([x, y, z, c]) => [x, y, z, v.palette[c]])) });
}
fs.writeFileSync(path.join(out, "models.json"), `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
console.log("built", out, rows.length, "models");
