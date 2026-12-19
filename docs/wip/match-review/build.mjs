// Builds the review page for the Saints Match upgrade pass: node docs/wip/match-review/build.mjs <out-dir> [before-commit]
// The page runs the real game code twice: Before (the game on main, from git) and After (this working tree): saint portraits (portraits.js),
// the play screen's CSS (scoped inside a shadow root), the table decor (decor.js, After only: main has none) and the card backs (card3d.js).
// Copied: every JS module either side imports (followed from the entry files; a file main lacks is skipped), three.js, each side's CSS,
// his 36 saint models (hub/public/studio/variations), the helper pictures and the menu screenshots next to this file.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../.."), APP = "apps/match/public", JS = `${APP}/js`;
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
const git = (a) => execSync(`git -C ${repo} ${a}`, { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
const ROOTS = ["portraits.js", "saints.js", "tables.js", "decor.js", "designs.js", "helpers.js", "card3d.js", "card-backs.js", "stages.js", "season.js", "looks.js", "vox.js"];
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

// the game's own CSS for one side, ready to sit inside a shadow root (:root -> :host, body/html -> .body/.html, no files to fetch)
const cssFor = (read) => read("css/base.css") + "\n" + read("css/app.css");
const scope = (css) => css.replace(/:root/g, ":host").replace(/(^|[\s,}])(body|html)(?![\w-])/g, "$1.$2").replace(/url\(\s*["']?\.\.\/[^)]*\)/g, "none");
put("before/phone.css", scope(cssFor((f) => git(`show ${before}:${APP}/${f}`).toString())));
put("after/phone.css", scope(cssFor((f) => fs.readFileSync(path.join(repo, APP, f), "utf8"))));

// his saint models, only the 36 the game uses; the page answers the game's /api/art calls from these
const slugs = [...fs.readFileSync(path.join(repo, JS, "saints.js"), "utf8").matchAll(/slug: "(saint-[a-z0-9-]+)"/g)].map((m) => m[1]);
const VAR = path.join(repo, "hub/public/studio/variations"), catalog = {}, pack = {};
for (const s of slugs) { pack[`${s}-idle`] = fs.readFileSync(path.join(VAR, `${s}-idle.vox`)).toString("base64"); catalog[`${s}-idle`] = { saved: "1", fps: 4 }; }
put("models/catalog.json", JSON.stringify({ voxels: catalog }));
put("models/models.json", JSON.stringify(pack)); // (one packed file: the page host serves no .vox)
console.log("built", out, slugs.length, "saint models;", "before files:", [...b.keys()].join(" "), "| after-only:", [...a.keys()].filter((k) => !b.has(k)).join(" "));
