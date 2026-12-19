// Builds the review page for the Procession upgrade pass: node docs/wip/procession-review/build.mjs <out-dir> [before-commit]
// The page runs the real game code twice in ONE live road scene: Before (the game on main, from git) and After (this working tree):
// procession.js (the game's rules and ticks), road.js (the 3D road and the walking), crew, stages, flair, decor (After only: main has none).
// Copied: every JS module either side imports (followed from the entry files; a file main lacks is skipped), three.js,
// his models (models/*.vox + models/fps.json next to this file, packed into one JSON: the page host serves no .vox),
// the helper pictures and the menu screenshots next to this file.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../.."), APP = "apps/procession/public", JS = `${APP}/js`;
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
const git = (a) => execSync(`git -C ${repo} ${a}`, { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
const ROOTS = ["procession.js", "road.js", "crew.js", "stages.js", "flair.js", "flair-img.js", "decor.js", "season.js", "gait.js"];
function collect(read) {
  const seen = new Map(), todo = [...ROOTS];
  while (todo.length) {
    const f = todo.pop(); if (seen.has(f)) continue;
    let src; try { src = read(f); } catch { continue; }
    seen.set(f, src);
    for (const m of src.toString().matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)) todo.push(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
  }
  return seen;
}
const b = collect((f) => git(`show ${before}:${JS}/${f}`)), a = collect((f) => fs.readFileSync(path.join(repo, JS, f)));
for (const [f, s] of b) put(`before/js/${f}`, s);
for (const [f, s] of a) put(`after/js/${f}`, s);
put("vendor/three-r128.min.js", fs.readFileSync(path.join(repo, APP, "vendor/three-r128.min.js")));
put("index.html", fs.readFileSync(path.join(here, "index.html")));
for (const f of fs.readdirSync(here)) if (/\.(png|jpg)$/.test(f)) put(f, fs.readFileSync(path.join(here, f)));
for (const f of fs.readdirSync(path.join(repo, APP, "img/chars"))) put(`img/chars/${f}`, fs.readFileSync(path.join(repo, APP, "img/chars", f)));

// his models: the game asks /api/art for a list and /api/art/vox?slug= for each; the page answers from these two files
const MD = path.join(here, "models"), fps = JSON.parse(fs.readFileSync(path.join(MD, "fps.json"), "utf8")), pack = {}, catalog = {};
for (const f of fs.readdirSync(MD).filter((x) => x.endsWith(".vox"))) {
  const slug = f.slice(0, -4);
  pack[slug] = fs.readFileSync(path.join(MD, f)).toString("base64");
  catalog[slug] = { saved: "1", fps: fps[slug] ?? 4 }; // (the fps are what the walk speed fix depends on)
}
put("models/catalog.json", JSON.stringify({ voxels: catalog }));
put("models/models.json", JSON.stringify(pack));
console.log("built", out, Object.keys(pack).length, "models;", "before files:", b.size, "| after-only:", [...a.keys()].filter((k) => !b.has(k)).join(" "));
