// Builds the review page for docs/wip/porter-styles.md: node docs/wip/porter-review/build.mjs <out-dir> [before-commit]
// The page runs the real gate scene twice: Before (the game on main) and After (this branch), with his models saved
// beside it (the page can't reach angelio.org): Before gets the models live today, After the new variations in the repo.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [out, before = "origin/main"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [before-commit]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../.."), JS = "apps/porter/public/js";
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
const NEED = (f) => /^(gate|gates|yard|yard-kit|yard-common|yard-new|vox|looks|visitors|animals|carry|carry-props|porters|house|items|stages|porter)\.js$|^kit\/(steer|walk|vary)\.js$/.test(f);
for (const f of execSync(`git -C ${repo} ls-tree -r --name-only ${before} ${JS}`).toString().trim().split("\n").map((p) => p.slice(JS.length + 1)).filter(NEED))
  put(`before/js/${f}`, execSync(`git -C ${repo} show ${before}:${JS}/${f}`, { maxBuffer: 1 << 24 }));
const walk = (d, base = d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name))]));
for (const f of walk(path.join(repo, JS)).filter(NEED)) put(`after/js/${f}`, fs.readFileSync(path.join(repo, JS, f)));
put("index.html", fs.readFileSync(path.join(here, "index.html")));
for (const f of fs.readdirSync(here)) if (/\.(png|jpg)$/.test(f)) put(f, fs.readFileSync(path.join(here, f)));
const BASE = ["bishop-idle", ...["man", "woman", "child", "child-girl", "grandmother", "grandfather", "man-beard", "monk", "nun"].flatMap((k) => [`${k}-idle`, `${k}-walk`])];
const OLD = ["pizza", "repair", "clown", ...["andre", "old", "dog", "sister", "bell", "respected"].map((k) => `porter-${k}`)].flatMap((k) => [`${k}-idle`, `${k}-walk`]);
const VIS = ["peddler", "tourist", "juggler", "jogger", "vacuum", "ball", "bell", "photo", "hurt", "cold", "choir", "room", "slip", "family", "bread", "delivery"].map((k) => `visitor-${k}`);
const NEW = [...OLD, ...["porter-brother", "porter-novice", "porter-cat", ...VIS].flatMap((k) => [`${k}-idle`, `${k}-walk`]), "bishop-walk"];
const b64 = (buf) => Buffer.from(buf).toString("base64");
const live = async (s) => { const r = await fetch(`https://angelio.org/api/art/vox?slug=${s}`); if (!r.ok) throw new Error(`${s}: ${r.status}`); return b64(await r.arrayBuffer()); };
const rows = [];
for (const s of BASE) rows.push({ slug: s, both: await live(s) });
for (const s of OLD) rows.push({ slug: s, before: await live(s) });
for (const s of NEW) rows.push({ slug: s, after: b64(fs.readFileSync(path.join(repo, "hub/public/studio/variations", `${s}.vox`))) });
put("models.json", `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
console.log("built", out, rows.length, "models");
