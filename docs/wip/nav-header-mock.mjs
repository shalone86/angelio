// Mock-ups for the home page's menu (his ask, Dec 19): four ways, drawn on the real home page from the repo.
// node docs/wip/nav-header-mock.mjs <out dir>   (needs playwright; writes <variant>-<d|p>.png)
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(process.env.PW_FROM ?? import.meta.url), { chromium } = require("playwright");
const repo = new URL("../../", import.meta.url).pathname, root = repo + "hub/public", out = process.argv[2] ?? ".";
const uri = (svg) => "data:image/svg+xml," + encodeURIComponent(svg);
const read = (p) => fs.readFileSync(repo + p, "utf8");
const star = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 3.4 : 8, a = -Math.PI / 2 + (i * Math.PI) / 5; return `${(47 + r * Math.cos(a)).toFixed(1)},${(47 + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
const mathIn = (a, b, vein, ink, halo = "#ffd75e") => read("hub/public/math/icon.svg").replace("#bd5100", a).replace("#ffac4e", b).replace("#ffd6ad", vein).replace("#a94600", ink).replace("#ffd75e", halo);
export const MATH = { now: read("hub/public/math/icon.svg"), gold: mathIn("#d48a00", "#ffd24a", "#fff0c2", "#a56a00", "#fff"), red: mathIn("#b3261e", "#ff6f61", "#ffc9c2", "#b3261e"),
  navy: mathIn("#1f3fa8", "#5b8cff", "#c9d8ff", "#1f3fa8"), teal: mathIn("#0b7285", "#4fd0d8", "#c5f3f5", "#0b7285") };
const sticker = read("apps/watch/public/icon.svg").replace("#ff7a59", "#e2457f").replace("#ffb36b", "#ff9ec4").replace("#ffc7a8", "#ffd0e2").replace(/<path d="M44 41.5v11l9-5.5z" fill="#ff7a59"\/>/, `<polygon points="${star}" fill="#f2a900"/>`);
const ICON = (math) => ({ math: uri(MATH[math]), reading: uri(read("hub/public/reading/icon.svg")), watch: uri(read("apps/watch/public/icon.svg")), games: uri(read("hub/public/games/icon.svg")), stickers: uri(sticker) });
const ITEMS = [["math", "Math", "/math/", "#d48a00"], ["reading", "Reading", "/reading/", "#0c8a6e"], ["watch", "Watch & Sing", "/watch/", "#f2683f"], ["games", "Games", "/games/", "#7b4fd6"], ["stickers", "Sticker World", "/stickers/", "#e2457f"]];
// each way: the menu's HTML and its CSS
const WAYS = {
  now: null,
  // A: the same pills, the emoji swapped for the little feathers
  A: { html: (I) => ITEMS.map(([k, n, h]) => `<a href="${h}"><img src="${I[k]}" alt="" width="26" height="26">${n}</a>`).join(""),
    css: `.home-header nav a{display:inline-flex;align-items:center;gap:8px;padding:5px 14px 5px 6px;background:rgb(255 255 255/.92);color:#1d3557}.home-header nav img{border-radius:8px}` },
  // B: a row of app tiles, the name under each (one row on a phone too)
  B: { html: (I) => ITEMS.map(([k, n, h]) => `<a href="${h}"><img src="${I[k]}" alt="" width="54" height="54"><span>${n.replace("Sticker World", "Stickers").replace("Watch & Sing", "Watch")}</span></a>`).join(""),
    css: `.home-header nav{display:flex!important;justify-content:center;gap:clamp(6px,2.5vw,22px)}.home-header nav a{display:grid;justify-items:center;gap:4px;padding:0;background:none;border-radius:0;font-size:.82rem;color:#fff;text-shadow:0 1px 0 rgb(0 60 120/.35)}.home-header nav img{border-radius:15px;border:3px solid #fff;box-shadow:0 3px 0 rgb(0 60 120/.25)}` },
  // C: each pill in its section's own color, a white feather in front
  C: { html: () => ITEMS.map(([, n, h, c]) => `<a href="${h}" style="--c:${c}"><svg viewBox="12 16 36 36" width="20" height="20" aria-hidden="true"><path d="M14 50c4-16 14-28 32-32-4 6-6 10-12 14 5 0 8-1 11-3-3 7-9 12-17 14 4 1 7 1 10 0-6 6-15 8-24 7z" fill="#fff"/></svg>${n}</a>`).join(""),
    css: `.home-header nav a{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:var(--c);color:#fff;box-shadow:0 3px 0 rgb(0 0 0/.18);padding:7px 14px}` },
  // D: no second row: the feathers sit in the top bar beside the logo (like Sticker World's bar), no words
  D: { html: (I) => ITEMS.map(([k, n, h]) => `<a href="${h}" aria-label="${n}" title="${n}"><img src="${I[k]}" alt="" width="36" height="36"></a>`).join(""),
    css: `.home-header{flex-wrap:nowrap!important}.home-header .brand{font-size:0!important;gap:0}.home-header nav{order:0!important;display:flex!important;width:auto!important;flex:none;gap:6px;margin:0 auto 0 8px!important}.home-header nav a{padding:0;background:none;border-radius:11px}.home-header nav img{display:block;border-radius:11px;box-shadow:0 2px 0 rgb(0 60 120/.25)}.home-header .brand{order:-2}.home-header nav{order:-1!important}@media(max-width:520px){.home-header{gap:4px!important}.home-header nav{gap:3px;margin-left:4px!important}.home-header nav img{width:29px;height:29px}.home-header .brand img{width:30px;height:30px}.home-header :is(.gu,.ss-btn,.kid-btn,button){min-width:40px!important;width:40px!important;height:40px!important;min-height:40px!important}}` },
};
const types = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(root, u);
  if (u.startsWith("/api/") || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("{}"); }
  r.setHeader("content-type", types[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); }).listen(0);
const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost,127.0.0.1" } : undefined });
for (const [size, w, h] of [["d", 1100, 260], ["p", 390, 330]]) for (const [name, way] of Object.entries(WAYS)) for (const math of name === "now" ? ["now"] : ["gold"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block", deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { try { localStorage.setItem("angelio:kids", JSON.stringify({ active: "k1", list: [{ id: "k1", name: "Sam", face: "🐱", color: "#f4a58a", grade: "1" }] })); } catch {} });
  const pg = await ctx.newPage(); await pg.goto(`http://localhost:${srv.address().port}/`, { waitUntil: "load" }); await pg.waitForTimeout(1500);
  if (way) await pg.evaluate(({ html, css }) => { document.querySelector(".home-header nav").innerHTML = html; const s = document.createElement("style"); s.textContent = css; document.head.append(s); }, { html: way.html(ICON(math)), css: way.css });
  await pg.waitForTimeout(400); await pg.screenshot({ path: `${out}/${name}-${size}.png` }); await ctx.close();
}
// the feathers in a row, Math in each color to choose from
const pg = await (await b.newContext({ viewport: { width: 620, height: 380 }, deviceScaleFactor: 2 })).newPage();
await pg.setContent(`<body style="margin:0;padding:14px 18px;background:#1e3a6b;font:700 17px system-ui;color:#fff">${Object.keys(MATH).map((m) => { const I = ICON(m); return `<div style="display:flex;align-items:center;gap:10px;margin:8px 0"><span style="width:150px">Math: ${m === "now" ? "now (orange)" : m}</span><img width="64" src="${uri(read("hub/public/icon.svg"))}">${["math", "reading", "watch", "games", "stickers"].map((k) => `<img width="64" src="${I[k]}">`).join("")}</div>`; }).join("")}</body>`);
await pg.screenshot({ path: `${out}/math-colors.png` });
await b.close(); srv.close();
