// Builds the review page for docs/wip/garden-styles.md: node docs/wip/garden-review/build.mjs <out-dir> [before-commit]
// The page shows each garden style live, Before (the game as it is on main) and After (this branch), from two copies of
// the game's drawing code, with his models saved beside it (the page can't reach angelio.org).
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../..");
const FILES = ["plot.js", "styles.js", "vox.js", "looks.js", "crops.js", "critters.js", "garden.js", "stages.js", "gardeners.js", "kit/walk.js"];
const NEW = ["outfits.js", "decor.js"];
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
for (const f of FILES) put(`before/js/${f}`, execSync(`git -C ${repo} show ${before}:apps/garden/public/js/${f}`, { maxBuffer: 1 << 24 }));
for (const f of [...FILES, ...NEW]) put(`after/js/${f}`, fs.readFileSync(path.join(repo, "apps/garden/public/js", f)));
put("index.html", fs.readFileSync(path.join(here, "index.html")));
for (const f of fs.readdirSync(here)) if (/\.(png|jpg)$/.test(f)) put(f, fs.readFileSync(path.join(here, f)));
// his models, as they are on angelio.org today
const SLUGS = ["monk-idle", "monk-walk", "nun-idle", "nun-walk", ...["bugs", "double", "patient", "green"].flatMap((g) => [`gardener-${g}-idle`, `gardener-${g}-walk`])];
const rows = [];
for (const s of SLUGS) { // (the page can serve .json but not .vox: each file goes in as base64)
  const r = await fetch(`https://angelio.org/api/art/vox?slug=${s}`);
  if (!r.ok) throw new Error(`${s}: ${r.status}`);
  rows.push(JSON.stringify({ slug: s, vox: Buffer.from(await r.arrayBuffer()).toString("base64") }));
}
put("models.json", `[\n${rows.join(",\n")}\n]\n`);
console.log("built", out);
