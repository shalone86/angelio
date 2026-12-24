// Offline means every file a page asks for is saved. These follow each page's own references (tools/offline-assets.mjs)
// and check that a service worker saves them: the app's own files in the app's worker, the rest in the hub's.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { discover, swAssets, hubAssets, referencesIn } from "../../tools/offline-assets.mjs";

process.chdir(new URL("../..", import.meta.url).pathname);
const APPS = fs.readdirSync("apps");
const hubSw = fs.readFileSync("hub/public/sw.js", "utf8");
const HUB = swAssets(hubSw);
const appAssets = Object.fromEntries(APPS.map((a) => [a, swAssets(fs.readFileSync(`apps/${a}/public/sw.js`, "utf8"), `/${a}/`)]));
const GAMES = swAssets(fs.readFileSync("hub/public/games/sw.js", "utf8"));

test("finding a page's files: tags, imports, CSS urls; not links to other pages or other sites", () => {
  assert.deepEqual(referencesIn("a.html", `<link rel="stylesheet" href="css/a.css"><link rel="canonical" href="https://angelio.org/x/"><script src="js/a.js"></script>
    <img src="i.svg"><a href="/other/">x</a><script type="module">import("/js/k.js")</script>`), ["css/a.css", "js/a.js", "i.svg", "/js/k.js"]);
  assert.deepEqual(referencesIn("a.js", `import { x } from "./b.js";\nimport "./c.js";\n// import "./not.js"\nexport * from "../d.js";\nconst m = await import("./e.js"); import(\`/\${a}/f.js\`);`), ["./b.js", "./c.js", "../d.js", "./e.js"]);
  assert.deepEqual(referencesIn("a.css", `@import "b.css"; .x { background: url('../img/a.png') } .y { background: url(data:image/png;base64,xx) }`), ["../img/a.png", "b.css"]);
});

test("the hub's worker saves exactly the hub pages' files (run `node tools/offline-assets.mjs` after changing a page)", () => {
  assert.deepEqual(HUB, hubAssets());
  for (const p of ["/", "/today/", "/kids/", "/stickers/", "/trip/", "/js/trip.js", "/js/sw-offline.js", "/fonts/fonts.css", "/stickers/pics/priest-idle.webp"]) assert.ok(HUB.includes(p), p);
  assert.ok(!HUB.some((p) => /^\/(studio|admin|voice|speech|games)\//.test(p)), "never the Studio, the recorders or the Games page");
});

test("every app's worker saves every file its pages (and its Today's Lesson) ask for", () => {
  const elsewhere = new Set([...HUB, ...GAMES, ...Object.values(appAssets).flat()]);
  for (const a of APPS) {
    const root = `apps/${a}/public`, base = `/${a}/`;
    const entries = ["./", ...(fs.existsSync(`${root}/js/today.js`) ? ["js/today.js"] : [])];
    const { files } = discover({ root, base, entries });
    const own = files.filter((p) => p.startsWith(base) && p !== `${base}index.html`);
    const missing = own.filter((p) => !appAssets[a].includes(p));
    assert.deepEqual(missing, [], `${a}/public/sw.js ASSETS is missing these`);
    const outside = files.filter((p) => !p.startsWith(base) && !elsewhere.has(p));
    assert.deepEqual(outside, [], `${a} uses these, and no worker saves them`);
    for (const p of appAssets[a]) {
      const f = p.endsWith("/") ? `${root}/${p.slice(base.length)}index.html` : `${root}/${p.slice(base.length)}`;
      assert.ok(p.startsWith(base) ? fs.existsSync(f) : elsewhere.has(p), `${a} precaches ${p}, which isn't there`);
    }
  }
});

test("every worker loads the shared offline part first and keeps the trip's caches", () => {
  for (const f of [...APPS.map((a) => `apps/${a}/public/sw.js`), "template/public/sw.js", "hub/public/games/sw.js", "hub/public/sw.js"]) {
    const sw = fs.readFileSync(f, "utf8");
    assert.match(sw, /importScripts\("(\/js\/|js\/kit\/|js\/)sw-offline\.js"\)/, `${f} loads sw-offline.js`);
    assert.match(sw, /const trip = self\.angelioOffline\.handle\(req\);[^\n]*\n\s*if \(trip\) return e\.respondWith\(trip\);/, `${f} lets the trip's downloads answer first`);
    assert.ok(!/startsWith\("angelio-/.test(sw), `${f} must not clean up the shared caches`);
  }
  const kit = fs.readFileSync("kit/sw-offline.js", "utf8");
  for (const c of ["angelio-media", "angelio-voice", "angelio-data"]) assert.ok(kit.includes(`"${c}"`));
  assert.equal(fs.readFileSync("hub/public/js/sw-offline.js", "utf8"), kit);
  assert.equal(fs.readFileSync("apps/articulate/public/js/sw-offline.js", "utf8"), kit);
});

test("the hub's worker stays out of the Studio, the recorders and the API", () => {
  assert.match(hubSw, /\(studio\|admin\|voice\|speech\|models\)/);
  assert.match(hubSw, /url\.pathname\.includes\("\/api\/"\)[^\n]*return;/);
  assert.match(hubSw, /if \(url\.origin !== location\.origin\) return;/);
});

test("the trip page's 'about 35 MB' for the apps is still about right", () => {
  let bytes = 0;
  const size = (f) => { try { return fs.statSync(f).size; } catch { try { return fs.statSync(`${f}.html`).size; } catch { return 0; } } };
  for (const a of APPS) for (const p of appAssets[a]) if (p.startsWith(`/${a}/`)) bytes += size(`apps/${a}/public/${p.slice(a.length + 2)}${p.endsWith("/") ? "index.html" : ""}`);
  for (const p of [...HUB, ...GAMES]) bytes += size(`hub/public${p}${p.endsWith("/") ? "index.html" : ""}`);
  const mb = bytes / 1e6;
  assert.ok(mb > 30 && mb < 40, `the apps are about ${mb.toFixed(1)} MB: update "about 35 MB" in hub/public/trip/`);
  assert.ok(fs.readFileSync("hub/public/trip/index.html", "utf8").includes("about 35 MB"));
});

test("the parents section links to the trip page", () => {
  const html = fs.readFileSync("hub/public/index.html", "utf8");
  const tools = html.slice(html.indexOf('id="parent-tools"'), html.indexOf('id="about"'));
  assert.match(tools, /<a href="\/trip\/" data-trip-card><strong>✈️ Get ready for a trip<\/strong>/);
});
