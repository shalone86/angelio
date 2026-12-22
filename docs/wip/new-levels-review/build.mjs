// Builds the owner's review page for the new learning levels: node docs/wip/new-levels-review/build.mjs <out-dir>
// index.html (this folder; the look is the game reviews' CSS) + levels.json + apps/<name>/: the REAL apps, so "Play it" runs
// the real level. The page host serves no /api: each app's index.html gets a fetch shim that says "not here" to absolute paths.
import fs from "node:fs"; import path from "node:path";
const [out, round = "round2"] = process.argv.slice(2);
if (!out) throw new Error("node build.mjs <out-dir> [round1|round2]");
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.resolve(here, "../../..");
const put = (f, data) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), data); };
const css = fs.readFileSync(path.join(repo, "docs/wip/usher-review/index.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
put("index.html", fs.readFileSync(path.join(here, "index.html"), "utf8").replace("/*SHARED-CSS*/", css));
const cfg = JSON.parse(fs.readFileSync(path.join(here, `${round}.json`), "utf8")), APPS = [...new Set(cfg.levels.map((l) => l.app))];
put("levels.json", JSON.stringify(cfg));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const SHIM = `<script>
  (function () { var real = window.fetch.bind(window);
    window.fetch = function (u, o) { var s = String(u && u.url || u); return s.charAt(0) === "/" ? Promise.resolve(new Response("", { status: 404 })) : real(u, o); }; })();
</script>`;
let n = 0;
for (const app of APPS) {
  const APP = path.join(repo, "apps", app, "public");
  for (const f of walk(APP)) {
    const rel = path.relative(APP, f);
    if (/^(sw\.js|manifest\.webmanifest)$/.test(rel) || /\.(mp3|wav|m4a)$/.test(rel) || /^icons\//.test(rel)) continue;
    let data = fs.readFileSync(f);
    if (rel === "index.html") data = data.toString().replace(/\s*<link rel="(preload|stylesheet|manifest)" href="(https:\/\/angelio\.org[^"]*|manifest\.webmanifest)"[^>]*>/g, "").replace(/<main /, `${SHIM}\n  <main `);
    put(`apps/${app}/${rel}`, data); n++;
  }
}
// one script per app, so the page has few files to send
const { buildSync } = await import(path.join(repo, "node_modules/esbuild/lib/main.js"));
for (const app of APPS) {
  const dir = path.join(out, "apps", app), entry = path.join(dir, "js/app.js"), tmp = path.join(dir, "app.bundle.js");
  buildSync({ entryPoints: [entry], bundle: true, format: "esm", outfile: tmp, logLevel: "error" });
  for (const f of walk(path.join(dir, "js"))) fs.unlinkSync(f);
  fs.renameSync(tmp, entry);
}
console.log("built", out, walk(out).length, "files");
