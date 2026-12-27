// Plays Angelio's TV menu (apps/watch/public/tv/) with only the remote's keys, against the live library and pictures.
//   PLAYWRIGHT=<node_modules>/playwright-core node tv/menu/try.mjs [--shots=dir] [--only=menu|search|lesson|game]     --serve: just serve it (port 18795)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const opt = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, shots = opt("shots", ""), only = opt("only", "");
const ROOT = new URL("../../apps/watch/public/", import.meta.url).pathname, HUB = new URL("../../hub/public/", import.meta.url).pathname, PORT = 18795, LIVE = "https://angelio.org";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg" };
const kept = new Map();
const server = http.createServer(async (q, a) => {
  const url = new URL(q.url, "http://x"), p = decodeURIComponent(url.pathname);
  const file = p.startsWith("/watch/") ? path.join(ROOT, p.slice(7)) : path.join(HUB, p), f = p.endsWith("/") ? `${file}index.html` : file;
  if (!/^\/watch\/(media|api|data\/library)/.test(p) && !f.includes("..") && fs.existsSync(f) && fs.statSync(f).isFile()) { a.writeHead(200, { "content-type": TYPES[path.extname(f)] ?? "application/octet-stream" }); return a.end(fs.readFileSync(f)); }
  if (q.method !== "GET" || !/^\/(watch\/(media|data)|api\/art)/.test(p)) { a.writeHead(404); return a.end(); }        // the voice isn't asked for: it costs
  try {
    if (!kept.has(q.url)) { const r = await fetch(LIVE + q.url); kept.set(q.url, [r.status, r.headers.get("content-type"), Buffer.from(await r.arrayBuffer())]); }
    const [s, t, b] = kept.get(q.url); a.writeHead(s, { "content-type": t ?? "" }); a.end(b);
  } catch { a.writeHead(502); a.end(); }
}).listen(PORT);
if (process.argv.includes("--serve")) console.log(`http://localhost:${PORT}/watch/tv/`);
else {
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright-core");
  const browser = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required", "--mute-audio"] });
  const bad = [], ok = (yes, what) => { console.log(`${yes ? "ok  " : "BAD "} ${what}`); if (!yes) bad.push(what); };
  const open = async (date = "", first = false) => {
    const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 11; AFTKRT) Chrome/120 AngelioTV/1.0" })).newPage();
    page.on("pageerror", (e) => { console.log("   page error:", e.message); bad.push(e.message); });
    if (!first) await page.addInitScript((d) => { if (!localStorage.getItem("tv:season-day")) localStorage.setItem("tv:season-day", d); }, date || new Date().toLocaleDateString("en-CA"));
    await page.goto(`http://localhost:${PORT}/watch/tv/${date ? `?date=${date}` : ""}`); await page.waitForSelector("#rows .tile"); await page.waitForTimeout(900);
    page.go = async (...keys) => { for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(60); } await page.waitForTimeout(350); };
    page.shot = async (n) => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.waitForTimeout(700); await page.screenshot({ path: `${shots}/${n}.jpg`, type: "jpeg", quality: 82 }); } };
    page.on_ = () => page.evaluate(() => [...document.querySelectorAll("#home:not([hidden]) .on, #search:not([hidden]) .on, #pop:not([hidden]) .on, #stage:not([hidden]) .on")].map((e) => e.textContent.trim()).join("|"));
    page.seen = () => page.evaluate(() => { const e = document.querySelector("#home .on"), b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight + 2; });
    return page;
  };
  const D = "ArrowDown", U = "ArrowUp", L = "ArrowLeft", R = "ArrowRight", OK = "Enter", BACK = "Escape";
  const parts = {
    async menu() {
      let p = await open("2026-12-27", true); await p.goto(`http://localhost:${PORT}/watch/?tv=1&date=2026-12-27`); await p.waitForSelector("#rows .tile"); ok(true, "the app opens watch/ and lands on the TV menu"); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector("#pop:not([hidden])");
      ok(await p.evaluate(() => !document.getElementById("pop").hidden), "the season's pop-up comes up the first time that day"); await p.shot("1-popup");
      ok(/#\/season$/.test(p.url()), "the pop-up has its own #, so Back closes it and not the app");
      await p.go(BACK); ok(await p.evaluate(() => document.getElementById("pop").hidden), "Back closes it");
      ok(/\/watch\/\?tv=1[^#]*$/.test(p.url()), "at the top the address is watch/, where the app closes on Back");
      await p.shot("2-home"); ok(/It's Christmas!/.test(await p.on_()), "the season's lesson is picked already");
      await p.go(D); ok(/#\/more$/.test(p.url()), "lower down, Back comes to the page first"); await p.go(D, D); await p.shot("3-rows"); await p.go(BACK); ok(/It's Christmas!/.test(await p.on_()), "Back from lower down goes to the top");
      await p.go(U); await p.go(R, R); const tab = await p.on_(); await p.go(OK); ok(/Saints/.test(tab), `picked the series ${tab}`); await p.shot("4-series");
      // every row and tile can be reached, and what is picked is on the screen
      await p.go(BACK); const n = await p.evaluate(() => document.querySelectorAll("#rows .row").length); let off = 0, all = 0;
      for (let i = 1; i < n; i++) { await p.go(D); const m = await p.evaluate((k) => document.querySelectorAll("#rows .row")[k].querySelectorAll(".strip > *").length, i); for (let k = 0; k < m; k++) { all++; if (k) await p.keyboard.press(R); if (k === m - 1 || k === 4) { await p.waitForTimeout(260); if (!await p.seen()) off++; } } }
      ok(off === 0, `${n - 1} rows, ${all} lessons: the picked one is always on the screen`); await p.shot("5-last-row");
      ok(await p.evaluate(() => document.querySelectorAll("#rows img[src]").length) < 70, "only the pictures nearby are loaded"); await p.context().close();
      p = await open("2027-07-10", true); ok(await p.evaluate(() => document.getElementById("pop").hidden), "no pop-up in Ordinary Time"); ok(/Start here/.test(await p.on_()), "and the first card is the lesson to start with"); await p.shot("6-ordinary"); await p.context().close();
      for (const [d, w] of [["2027-02-15", "Lent"], ["2027-03-30", "Easter"], ["2027-12-01", "Advent"], ["2027-12-20", "Christmas is almost here"]]) { p = await open(d, true); ok((await p.evaluate(() => document.querySelector("#pop h1")?.textContent ?? "")).includes(w), `${d}: ${w}`); await p.context().close(); }
    },
    async search() {
      const p = await open(); await p.go(U); await p.go(L, L, L, L); ok(/Search/.test(await p.on_()), "search is at the left of the top line"); await p.go(OK); await p.shot("7-search"); ok(await p.on_() === "A", "it starts on A");
      const to = async (c) => { for (let i = 0; i < 12; i++) { const cur = await p.on_(); if (cur === c) break; const a = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", x = a.indexOf(cur), y = a.indexOf(c), dr = Math.floor(y / 6) - Math.floor(x / 6), dc = y % 6 - x % 6; await p.go(dc > 0 ? R : dc < 0 ? L : dr > 0 ? D : U); } await p.go(OK); };
      for (const c of "MARY") await to(c); ok(await p.evaluate(() => document.getElementById("typed").textContent) === "MARY", "typed MARY with the arrows"); await p.shot("8-mary");
      ok(await p.evaluate(() => [...document.querySelectorAll("#hits .tile")].some((t) => /Virgin Mary/.test(t.textContent))), "it finds Who Is the Virgin Mary?");
      await p.go(R, R, R, R, R, R); ok(/Mary/.test(await p.on_()), `right goes to what was found: ${await p.on_()}`); await p.go(L); await p.go(BACK); ok(await p.evaluate(() => document.getElementById("search").hidden && !document.getElementById("home").hidden), "Back leaves the search"); await p.context().close();
    },
    async lesson() {
      const p = await open("2027-07-10"); await p.go(OK); const f = () => p.frames().find((x) => /lesson3d/.test(x.url()));
      await p.waitForTimeout(500); await f().waitForFunction(() => window.LessonPlayer?.t > 1.5, null, { timeout: 40000 }); ok(true, "one press of OK and the lesson plays by itself"); { const b = await f().evaluate(() => { const r = document.getElementById("stage").getBoundingClientRect(); return [r.left, r.top, r.width - innerWidth, r.height - innerHeight, scrollY].map(Math.round).join(); }); ok(b === "0,0,0,0,0", `the picture fills the TV (${b})`); }
      await p.go(OK); const t0 = await f().evaluate(() => LessonPlayer.t); await p.waitForTimeout(900); ok(Math.abs(await f().evaluate(() => LessonPlayer.t) - t0) < 0.3, "OK pauses"); await p.go("ArrowDown", OK); await p.waitForTimeout(900); ok(await f().evaluate(() => LessonPlayer.t) > t0 + 0.3, "OK goes on, and Down does no harm"); await p.shot("9-lesson");
      await p.go(BACK); ok(await p.evaluate(() => !document.querySelector("#stage iframe") && !document.getElementById("home").hidden), "Back comes to the menu"); ok(/Keep going/.test(await p.on_()), "which now says Keep going");
      await p.go(OK); await p.waitForTimeout(500); await f().waitForFunction(() => window.LessonPlayer?.t > 0.5, null, { timeout: 40000 });
      await f().evaluate(() => parent.postMessage({ three: "end", total: 4, right: 3, seen: 1 }, location.origin)); await p.waitForTimeout(500); await p.shot("10-end"); ok(/Next:/.test(await p.on_()), `at the end: ${await p.on_()}`);
      await p.go(OK); await p.waitForTimeout(500); await f().waitForFunction(() => window.LessonPlayer?.t > 0.5, null, { timeout: 40000 }); ok(true, "OK plays the next lesson"); await p.go(BACK); ok(await p.evaluate(() => document.querySelectorAll("#rows .done").length > 0), "the watched one has its ✓"); await p.context().close();
    },
    async game() {
      const p = await open("2027-07-10"); await p.go(R, R); ok(/Which Way/.test(await p.on_()), "Which Way, Lord? is a big card"); await p.go(OK); await p.waitForTimeout(9000); await p.shot("11-game");
      const g = p.frames().find((x) => /which-way/.test(x.url())); ok(!!g && await g.evaluate(() => !!document.querySelector("#choices button")), "the game asks its first question");
      await p.go(OK); await p.waitForTimeout(3000); await p.go(BACK); await p.waitForTimeout(600); if (await p.$("#stage iframe")) { await p.go(BACK); await p.waitForTimeout(600); }
      ok(await p.evaluate(() => !document.querySelector("#stage iframe") && !document.getElementById("home").hidden), "Back comes to the menu, not the Games page"); await p.context().close();
    },
    async party() {
      const p = await open("2027-07-10"); await p.go(D); for (let i = 0; i < 20; i++) await p.keyboard.press(R); await p.waitForTimeout(500); ok(/What We Believe Party/.test(await p.on_()), "a course ends with its party, open from the start"); await p.shot("12-party-tile");
      await p.go(OK); await p.waitForTimeout(500); const f = p.frames().find((x) => /lesson3d/.test(x.url())); await f.waitForFunction(() => window.LessonPlayer?.t > 6, null, { timeout: 60000 }); await p.shot("13-party"); await p.go(BACK); ok(/Party/.test(await p.on_()), "Back comes to the same place in the menu"); await p.context().close();
    },
  };
  await Promise.all(Object.entries(parts).filter(([k]) => !only || k === only).map(async ([k, fn]) => { try { await fn(); } catch (e) { bad.push(`${k}: ${e.message}`); console.log("BAD ", k, e.message.slice(0, 400)); } }));
  await browser.close(); server.close(); console.log(bad.length ? `\n${bad.length} to fix` : "\nAll good"); process.exit(bad.length ? 1 : 0);
}
