// Which files does a page need to work offline? Follows a page's own references, the way a browser would:
// <script src>, <link href>, <img src> in HTML; import/export … from "…" and import("…") in JavaScript;
// url(…) and @import in CSS. Links to other pages (<a href>) aren't followed.
//
// Used by the tests (hub/test/trip-assets.test.js) to check that every service worker precaches what its pages need,
// and by `node tools/offline-assets.mjs` to rewrite the hub's list (hub/public/sw.js, HUB_PAGES below).
import fs from "node:fs";
import path from "node:path";

const SITE = "https://angelio.org";

/** The local references in one file's text, as written (not resolved). */
export function referencesIn(file, text) {
  const out = [];
  const ext = path.extname(file).toLowerCase();
  if (ext === ".html") {
    for (const m of text.matchAll(/<(script|img|link|source|video|audio|iframe)\b[^>]*>/gi)) {
      const tag = m[0];
      if (/^<link/i.test(tag) && /rel="(canonical|preconnect|dns-prefetch|alternate)"/i.test(tag)) continue;
      for (const a of tag.matchAll(/\s(src|href)="([^"]+)"/gi)) out.push(a[2]);
    }
    for (const m of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) out.push(...referencesIn("inline.js", m[1]));
  } else if (ext === ".js" || ext === ".mjs") {
    const code = text.replace(/^\s*\/\/.*$/gm, ""); // whole-line comments (examples in comments aren't imports)
    for (const m of code.matchAll(/\b(?:import|export)\s+(?:[^"'`;]*?\s+from\s+)?["']([^"']+)["']/g)) out.push(m[1]);
    for (const m of code.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)) out.push(m[1]);
  } else if (ext === ".css") {
    for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) out.push(m[1]);
    for (const m of text.matchAll(/@import\s+["']([^"']+)["']/g)) out.push(m[1]);
  } // a web manifest's icons aren't needed to play: the browser fetches them when the app is added to a Home Screen
  return out.filter((r) => r && !r.startsWith("#") && !r.startsWith("data:") && !r.startsWith("mailto:") && !r.includes("${"));
}

/**
 * Every file a set of pages needs, as site paths ("/grammar/js/app.js", "/fonts/fonts.css").
 * root: the folder served at `base` ("hub/public" at "/", "apps/grammar/public" at "/grammar/").
 * siteRoot: the hub's folder, for references outside the app ("/fonts/…", "https://angelio.org/…").
 */
export function discover({ root, base = "/", entries, siteRoot = "hub/public" }) {
  const seen = new Set(), missing = new Set(), queue = [];
  const fileFor = (p) => {
    const app = /^\/([^/]+)\//.exec(p)?.[1];
    const otherApp = app && base !== `/${app}/` && fs.existsSync(`apps/${app}/public`);
    const inApp = otherApp ? path.join(`apps/${app}/public`, p.slice(app.length + 2)) // another app's file
      : p.startsWith(base) ? path.join(root, p.slice(base.length))
        : path.join(siteRoot, p.slice(1));
    const f = p.endsWith("/") ? path.join(inApp, "index.html") : inApp;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
    if (!path.extname(f) && fs.existsSync(`${f}.html`)) return `${f}.html`;
    return null;
  };
  const add = (p) => {
    if (seen.has(p)) return;
    seen.add(p);
    queue.push(p);
  };
  for (const e of entries) add(new URL(e, `${SITE}${base}`).pathname);
  while (queue.length) {
    const p = queue.shift();
    const f = fileFor(p);
    if (!f) { missing.add(p); continue; }
    if (!/\.(html|js|mjs|css|webmanifest)$/i.test(f)) continue;
    for (const ref of referencesIn(f, fs.readFileSync(f, "utf8"))) {
      let u;
      try { u = new URL(ref, `${SITE}${p}`); } catch { continue; }
      if (u.origin !== SITE) continue; // another site (or a font service): not ours to save
      add(u.pathname);
    }
  }
  for (const m of missing) seen.delete(m);
  return { files: [...seen].sort(), missing: [...missing].sort() };
}

/** A service worker's ASSETS list, resolved to site paths. base: where the worker lives ("/grammar/"). */
export function swAssets(swText, base = "/") {
  const block = swText.match(/const ASSETS = \[([\s\S]*?)\];/);
  if (!block) return [];
  return [...block[1].matchAll(/"([^"]+)"/g)].map((m) => new URL(m[1], `${SITE}${base}`).pathname);
}

// ───────── the hub's own pages, saved by its service worker (hub/public/sw.js) ─────────
// The pages a family uses on a trip (the games and apps have their own workers). Add a page here and run
//   node tools/offline-assets.mjs
// to rewrite the hub worker's ASSETS (and bump its VERSION).
export const HUB_PAGES = ["/", "/today/", "/today/build/", "/jesse-tree/", "/kids/", "/stickers/", "/math/", "/reading/", "/sing/", "/read-together/", "/trip/", "/privacy", "/terms"];
// Pictures the pages build in code (not in their HTML): every sticker in Sticker World, and the kid faces' looks.
export const HUB_FOLDERS = ["/stickers/art/", "/stickers/pics/", "/faces/"];
// Loaded on demand from code with a computed name, or from a dialog (the Skill Search and its look), and the workers' shared part.
export const HUB_EXTRA = ["/js/skill-search.js", "/css/skill-search.css", "/js/today.js", "/js/sw-offline.js", "/data/fluency.json", "/data/fluency-quiz.json"];

/** Everything the hub worker should precache: hub files only (an app's files are its own worker's). */
export function hubAssets(hubRoot = "hub/public") {
  const { files } = discover({ root: hubRoot, base: "/", entries: [...HUB_PAGES, ...HUB_EXTRA] });
  const folders = HUB_FOLDERS.flatMap((d) => fs.readdirSync(path.join(hubRoot, d)).filter((f) => !f.startsWith(".")).map((f) => `${d}${f}`));
  const appPaths = fs.readdirSync("apps").map((a) => a);
  const own = (p) => !appPaths.some((a) => p.startsWith(`/${a}/`)) && !p.startsWith("/games/");
  return [...new Set([...files, ...folders])].filter(own).sort();
}

if (process.argv[1]?.endsWith("offline-assets.mjs")) {
  const sw = "hub/public/sw.js";
  const text = fs.readFileSync(sw, "utf8");
  const list = hubAssets();
  const lines = [];
  for (let i = 0; i < list.length; i += 4) lines.push(`  ${list.slice(i, i + 4).map((p) => JSON.stringify(p)).join(", ")},`);
  const next = text.replace(/const ASSETS = \[[\s\S]*?\];/, `const ASSETS = [\n${lines.join("\n")}\n];`);
  if (next === text) console.log(`hub sw.js: ASSETS already up to date (${list.length} files).`);
  else { fs.writeFileSync(sw, next); console.log(`hub sw.js: ASSETS rewritten (${list.length} files). Bump its VERSION.`); }
}
