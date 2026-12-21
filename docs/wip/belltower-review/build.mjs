// Builds the review page for the Bell Tower upgrade pass: node docs/wip/belltower-review/build.mjs <out-dir> [before-commit]
// The page mounts the game's REAL tower (tower.js mountTower) in ONE pinned box, Before (the game on main, from git) or After (this working tree).
// Copied: every JS module either side imports (followed from the entry files; a file main lacks is skipped), three.js, the game's tower CSS
// (the "In the tower" part of app.css, After's), the ringer pictures (img/chars), his 12 ringer models (models/*.vox + catalog.json next to this file,
// packed into one JSON: the page host serves no .vox) and the menu pictures next to this file.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../.."), APP = "apps/belltower/public", JS = `${APP}/js`;
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
const git = (a) => execSync(`git -C ${repo} ${a}`, { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
const ROOTS = ["tower.js", "portraits.js", "ringers.js", "tower-styles.js", "bell-styles.js", "floors.js", "belfry.js", "props.js", "notes.js", "season.js", "style-season.js"];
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
// the game's tower CSS: the part of app.css between "In the tower" and "Finish:" (the home page and the finish card are not here)
const css = fs.readFileSync(path.join(repo, APP, "css/app.css"), "utf8"), i0 = css.indexOf("/* ── In the tower"), i1 = css.indexOf("/* Finish:");
if (i0 < 0 || i1 < i0) throw new Error("app.css markers moved");
put("tower.css", css.slice(i0, i1).split("\n").filter((l) => !/^body\.bell-game/.test(l)).join("\n"));
put("index.html", fs.readFileSync(path.join(here, "index.html")));
for (const f of fs.readdirSync(here)) if (/\.(png|jpg)$/.test(f)) put(f, fs.readFileSync(path.join(here, f)));
for (const f of fs.readdirSync(path.join(repo, APP, "img/chars"))) put(`img/chars/${f}`, fs.readFileSync(path.join(repo, APP, "img/chars", f)));

// his models: the game asks /api/art for a list and /api/art/vox?slug= for each; the page answers from these two files
const MD = path.join(here, "models"), catalog = JSON.parse(fs.readFileSync(path.join(MD, "catalog.json"), "utf8")), pack = {};
for (const f of fs.readdirSync(MD).filter((x) => x.endsWith(".vox"))) pack[f.slice(0, -4)] = fs.readFileSync(path.join(MD, f)).toString("base64");
put("models/catalog.json", JSON.stringify(catalog));
put("models/models.json", JSON.stringify(pack));
console.log("built", out, Object.keys(pack).length, "models;", "before files:", b.size, "| after-only:", [...a.keys()].filter((k) => !b.has(k)).join(" "));
