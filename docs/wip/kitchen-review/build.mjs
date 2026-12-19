// Builds the review page for the Convent Kitchen upgrade: node docs/wip/kitchen-review/build.mjs <out-dir> [before-commit]
// The page runs the real kitchen twice: Before (the game on main, from git) and After (this working tree). His base models are the
// copies in ./models (+ fps.json); the new chef models come from hub/public/studio/variations. three.js and the chef stickers are copied.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../.."), JS = "apps/kitchen/public/js";
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
const git = (a) => execSync(`git -C ${repo} ${a}`, { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
const ROOTS = ["scene.js", "kitchen.js", "stages.js", "chefs.js", "styles.js", "season.js", "vox.js"];
// follow the relative imports from the entry files, on each side; a file main doesn't have (decor*.js, season.js) is simply skipped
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
put("vendor/three-r128.min.js", fs.readFileSync(path.join(repo, "apps/kitchen/public/vendor/three-r128.min.js")));
put("index.html", fs.readFileSync(path.join(here, "index.html")));
for (const f of fs.readdirSync(here)) if (/\.(png|jpg)$/.test(f)) put(f, fs.readFileSync(path.join(here, f)));
for (const f of fs.readdirSync(path.join(repo, "hub/public/stickers/vox"))) if (/^kitchen-chef-.*\.svg$/.test(f)) put(`stickers/${f}`, fs.readFileSync(path.join(repo, "hub/public/stickers/vox", f)));

const b64 = (buf) => Buffer.from(buf).toString("base64"), rows = [];
const fps = JSON.parse(fs.readFileSync(path.join(here, "models/fps.json"), "utf8"));
for (const [slug, f] of Object.entries(fps)) rows.push({ slug, fps: f, both: b64(fs.readFileSync(path.join(here, "models", `${slug}.vox`))) });
const VAR = path.join(repo, "hub/public/studio/variations");
for (const f of fs.readdirSync(VAR).sort()) if (/^kitchen-chef-.*\.vox$/.test(f)) rows.push({ slug: f.slice(0, -4), fps: 4, after: b64(fs.readFileSync(path.join(VAR, f))) });
put("models.json", `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
console.log("built", out, rows.length, "models;", "before files:", [...b.keys()].join(" "), "| after-only:", [...a.keys()].filter((k) => !b.has(k)).join(" "));
