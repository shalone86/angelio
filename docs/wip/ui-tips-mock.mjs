// Before / after mock-ups of the UI tips (Dec 19), drawn on the real pages from the repo with a little CSS/JS laid over.
// node docs/wip/ui-tips-mock.mjs <out dir>   (needs playwright; writes <tip>-before.png / -after.png)
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(process.env.PW_FROM ?? import.meta.url), { chromium } = require("playwright");
const repo = new URL("../../", import.meta.url).pathname, out = process.argv[2] ?? ".";
const types = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/json" };
const serve = (root) => http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(repo + root, u);
  if (u.startsWith("/api/") || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("{}"); }
  r.setHeader("content-type", types[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); }).listen(0);
const TIPS = {
  // 1 + 2: the home page on a phone: the title readable (not white on a white cloud), and less above Today's Lesson
  home: { root: "hub/public", url: "/", css: `.hero .feather{display:none}.hero{padding:0 0 8px}.hero h1{font-size:1.9rem;margin:0 0 2px;text-shadow:0 2px 0 #3a8fd9,0 0 14px rgb(20 90 180/.65)}.hero .lede{font-size:.92rem;margin:0}.c1{top:560px}` },
  // 3: Today's Lesson: the title on one line
  today: { root: "hub/public", url: "/today/", css: `.top h1{font-size:1.3rem;white-space:nowrap}` },
  // 4 (+ 6): a learning app's start page: one Play button (the top one), the voice choice in ⚙️; the face as big as the hub's
  letters: { root: "apps/letters/public", url: "/", css: `.kid-face{width:46px!important;height:46px!important;font-size:26px!important}.keep-going .kg-go{min-height:64px!important;font-size:1.35rem!important;padding:8px 36px!important}.hero .title{margin-top:6px}`,
    js: `document.querySelector(".play-btn")?.remove(); document.querySelector(".voice-pick")?.remove();` },
  regroup: { root: "apps/regroup/public", url: "/", css: `.kid-face{width:46px!important;height:46px!important;font-size:26px!important}.keep-going .kg-go{min-height:64px!important;font-size:1.35rem!important;padding:8px 36px!important}`,
    js: `document.querySelector(".play-btn")?.remove();` },
  // 5: the Games page: "Menu" as a real little button that says what it opens
  games: { root: "hub/public", url: "/games/", scroll: 250, css: `.game-tile .game-cta{display:inline-block;margin-top:4px;padding:6px 14px;border-radius:999px;background:var(--sky-2,#e3f0ff);color:var(--ink,#1d3557);font-size:.9rem}`,
    js: `for (const e of document.querySelectorAll(".game-cta")) if (e.textContent.trim() === "Menu") e.textContent = "☰ Stages";` },
};
const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost,127.0.0.1" } : undefined });
for (const [name, t] of Object.entries(TIPS)) {
  const srv = serve(t.root);
  for (const after of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 640 }, serviceWorkers: "block", deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { try { localStorage.setItem("angelio:kids", JSON.stringify({ active: "k1", list: [{ id: "k1", name: "Sam", face: "🐱", color: "#f4a58a", grade: "1" }, { id: "k2", name: "Ann", face: "🦊", color: "#8ecae6", grade: "K" }] })); } catch {} });
    const pg = await ctx.newPage(); await pg.goto(`http://localhost:${srv.address().port}${t.url}`, { waitUntil: "load" }); await pg.waitForTimeout(2200);
    if (after) { await pg.addStyleTag({ content: t.css }); if (t.js) await pg.evaluate(t.js); }
    if (t.scroll) await pg.evaluate((y) => scrollTo(0, y), t.scroll);
    await pg.waitForTimeout(400); await pg.screenshot({ path: `${out}/${name}-${after ? "after" : "before"}.png` }); await ctx.close();
  }
  srv.close();
}
await b.close();
