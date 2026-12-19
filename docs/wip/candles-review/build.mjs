// Builds the review page for docs/wip/candles-styles.md: node docs/wip/candles-review/build.mjs <out-dir> [before-commit]
// The page runs the real church twice: Before (the game on main) and After (this branch). Game files come from git
// (before) and the working tree (after); his base models are the copies in ./models (saved from angelio.org, since the page
// can't reach it); the new helper and praying-people models come from hub/public/studio/variations. three.js is copied too.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../.."), JS = "apps/candles/public/js";
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
// every game file the church draws with (not the screens: app.js, start.js, the kit's UI)
const NEED = (f) => /^(church|church-kit|game|looks|vox|stages|season|racks|helpers|bow|decor|decor-kit|decor-props|rack-shapes)\.js$|^kit\/(steer|walk|vary)\.js$/.test(f);
for (const f of execSync(`git -C ${repo} ls-tree -r --name-only ${before} ${JS}`).toString().trim().split("\n").map((p) => p.slice(JS.length + 1)).filter(NEED))
  put(`before/js/${f}`, execSync(`git -C ${repo} show ${before}:${JS}/${f}`, { maxBuffer: 1 << 24 }));
const walk = (d, base = d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name))]));
for (const f of walk(path.join(repo, JS)).filter(NEED)) put(`after/js/${f}`, fs.readFileSync(path.join(repo, JS, f)));
put("vendor/three-r128.min.js", fs.readFileSync(path.join(repo, "apps/candles/public/vendor/three-r128.min.js")));
put("index.html", fs.readFileSync(path.join(here, "index.html")));
for (const f of fs.readdirSync(here)) if (/\.(png|jpg)$/.test(f)) put(f, fs.readFileSync(path.join(here, f)));

const b64 = (buf) => Buffer.from(buf).toString("base64");
const rows = [];
// his own models, saved beside this script (models/<slug>.vox, with the frame speed in models/fps.json); missing ones are fetched once
const fps = JSON.parse(fs.readFileSync(path.join(here, "models/fps.json"), "utf8"));
for (const [slug, f] of Object.entries(fps)) rows.push({ slug, fps: f, both: b64(fs.readFileSync(path.join(here, "models", `${slug}.vox`))) });
// the new ones (After only): the helpers and the six more people who pray
const VAR = path.join(repo, "hub/public/studio/variations");
for (const f of fs.readdirSync(VAR).sort()) if (/^(candle-helper-|pray-).*\.vox$/.test(f)) rows.push({ slug: f.slice(0, -4), fps: 4, after: b64(fs.readFileSync(path.join(VAR, f))) });
put("models.json", `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
console.log("built", out, rows.length, "models");
