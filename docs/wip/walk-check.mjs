import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire("/home/user/angelio/package.json");
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("playwright-core")); }
const OUT = "/tmp/claude-0/-home-user/79daae45-da5b-5824-aa4f-3b1b09e6392f/scratchpad/walk";
const ROOT = "/home/user/angelio/apps/porter/public";
const STAGE = process.argv[2] ?? "";
const mime = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/json" };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": mime[path.extname(f)] ?? "application/octet-stream" }); r.end(fs.readFileSync(f)); }).listen(0);
await new Promise((r) => srv.on("listening", r));
const port = srv.address().port;
const art = fs.readFileSync(path.join(OUT, "../art.json"));
const voxCache = new Map();
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await browser.newContext({ viewport: { width: 900, height: 700 } });
const page = await ctx.newPage();
const errors = []; page.on("pageerror", (e) => errors.push(String(e))); page.on("response", (r) => { if (r.status() >= 400) errors.push("HTTP " + r.status() + " " + r.url()); });
page.on("console", (m) => { if (!/Failed to load resource/.test(m.text())) errors.push("console: " + m.text()); });
await page.route("https://angelio.org/**", async (route) => {
  const u = new URL(route.request().url());
  if (u.pathname === "/api/art") return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: art });
  if (u.pathname === "/api/art/vox") {
    const slug = u.searchParams.get("slug");
    if (!voxCache.has(slug)) { const f = `${OUT}/vox-${slug}.vox`; if (!fs.existsSync(f)) execFileSync("curl", ["-s", "-m", "30", "-o", f, `https://angelio.org/api/art/vox?slug=${slug}`]); voxCache.set(slug, fs.readFileSync(f)); }
    return route.fulfill({ status: 200, contentType: "application/octet-stream", headers: { "access-control-allow-origin": "*" }, body: voxCache.get(slug) });
  }
  return route.fulfill({ status: 404, body: "" });
});
if (!process.env.NOHOOK) await page.addInitScript(() => {
  Object.defineProperty(document, "hidden", { configurable: true, get: () => !!window.__pause });
  window.__logs = new Map(); window.__t0 = performance.now();
  const hook = function (scene) {
    const t = (performance.now() - window.__t0) / 1000;
    window.__r = (window.__r || 0) + 1; scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const fr = o.userData?.frames;
      if (!(fr?.length > 1) || !o.userData.walkModel) return;
      let vis = o.visible, p = o.parent; while (p && vis) { vis = p.visible; p = p.parent; } if (!vis) return;
      const k = fr.findIndex((f) => f.visible);
      const wp = new THREE.Vector3(); o.getWorldPosition(wp); const ws = new THREE.Vector3(); o.getWorldScale(ws);
      let L = window.__logs.get(o.uuid); if (!L) window.__logs.set(o.uuid, L = { slug: o.userData.slug, fps: o.userData.fps, n: fr.length, step: o.userData.walkStep, ws: ws.x, rows: [] });
      L.rows.push([t, wp.x, wp.z, k]);
    });
  };
  window.__scenes = [];
  const wrapScene = (X) => { const W = function () { const r = new X(); window.__scenes.push(r); return r; }; W.prototype = X.prototype; return W; };
  const loop = () => { for (const sc of window.__scenes) hook(sc); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const wrap = (X) => { const W = function (p) { const r = new X(p); const rr = r.render; r.render = (s, c) => { hook(s); return rr.call(r, s, c); }; return r; }; W.prototype = X.prototype; return W; };
  let _T;
  Object.defineProperty(window, "THREE", { configurable: true, get: () => _T, set: (v) => { _T = v; let S; Object.defineProperty(v, "Scene", { configurable: true, get: () => S, set: (x) => { S = wrapScene(x); } }); let W; Object.defineProperty(v, "WebGLRenderer", { configurable: true, get: () => W, set: (x) => { W = wrap(x); } }); } });
});
await page.goto(`http://localhost:${port}/#/play/${STAGE}`);
await page.waitForTimeout(1500);
const px = await page.evaluate(() => { const c = document.querySelector('canvas.gate'); window.__porter.gate.update(0.016); const g = c.getContext('webgl2'); const a = new Uint8Array(4); g.readPixels(450, 350, 1, 1, g.RGBA, g.UNSIGNED_BYTE, a); return [...a, g.isContextLost(), c.width, c.height, g.getError()]; });
console.log('px', px);
const dur = Number(process.argv[3] ?? 40);
let crops = 0; const t0 = Date.now(); const meta = [];
while (Date.now() - t0 < dur * 1000) {
  await page.evaluate(() => { window.__pause = true; });
  await page.waitForTimeout(60);
  const pick = await page.evaluate(() => {
    let best = null;
    for (const L of window.__logs.values()) { const r = L.rows, n = r.length; if (n < 4) continue; const now = (performance.now() - window.__t0) / 1000; if (now - r[n - 1][0] > 0.5) continue; const d = Math.hypot(r[n - 1][1] - r[n - 4][1], r[n - 1][2] - r[n - 4][2]); if (d > 0.3 && (!best || d > best.d)) best = { d, slug: L.slug, fps: L.fps, x: r[n - 1][1], z: r[n - 1][2], k: r[n - 1][3] }; }
    if (!best) return null; const p = window.__porter.gate.screenOf(best.x, 4, best.z); return { ...best, sx: p.x, sy: p.y };
  });
  if (pick && crops < 400) { await page.screenshot({ path: `${OUT}/crop-${String(crops).padStart(3, "0")}.png`, clip: { x: Math.max(0, pick.sx - 60), y: Math.max(0, pick.sy - 60), width: 120, height: 120 } }); meta.push(pick); crops++; }
  await page.evaluate(() => { window.__pause = false; }); await page.waitForTimeout(pick ? 90 : 150);
  if (crops % 25 === 0 && pick) await page.screenshot({ path: `${OUT}/seq-${String(crops).padStart(3, "0")}.png` });
}
fs.writeFileSync(`${OUT}/crops.json`, JSON.stringify(meta));
const logs = await page.evaluate(() => [...window.__logs.values()]);
await page.screenshot({ path: `${OUT}/scene.png` });
fs.writeFileSync(`${OUT}/logs.json`, JSON.stringify(logs));
console.log("actors", logs.length, "errors", errors.length, errors.filter((e) => !/^HTTP 404 https:\/\/angelio.org\/(fonts|icon|games)/.test(e)));
await browser.close(); srv.close();
