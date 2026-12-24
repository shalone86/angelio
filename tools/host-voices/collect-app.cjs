// Every sentence the hosts of an app with set rounds say (Fraction Feast, Maps): plays every lesson, every round, over and over at 40x speed,
// with right and wrong answers and the hints, and adds to lines-<app>.json, { animal: [sentences] }. One full pass prints how many were new;
// run it again until almost none are. PLAYWRIGHT=<playwright folder> node tools/host-voices/collect-app.cjs <fractions|maps> [seconds] [tabs]
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), fs = require("fs"), http = require("http"), path = require("path");
const APP = process.argv[2], SEC = +process.argv[3] || 50, TABS = +process.argv[4] || 8, ROOT = path.join(__dirname, `../../apps/${APP}/public`), FILE = path.join(__dirname, `lines-${APP}.json`);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".webmanifest": "application/json" };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": TYPES[path.extname(f)] ?? "application/octet-stream" }); r.end(e ? "" : d); }); });
(async () => {
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${srv.address().port}/index.html`, J = (f) => import(`${ROOT}/js/${f}`);
  const { HOSTS } = await J("things.js"), V = await J("kit/vary.js"), plays = [];
  if (APP === "fractions") {
    const F = await J("fractions.js"), { SENSE_LEVELS } = await J("sense.js");
    for (const s of F.STAGES) for (let n = 0; n < F.roundsFor(s); n++) plays.push([s.grade, `#/play/${s.id}`, s.id, n]);
    for (const s of SENSE_LEVELS) for (let n = 0; n < 4; n++) plays.push([s.grade, `#/sense/${s.id}`, `sense-${s.id}`, n]);
  } else {
    const M = await J("maps.js");
    for (const s of M.LEVELS) { for (let n = 0; n < M.ROUNDS; n++) plays.push([s.grade, `#/play/${s.id}`, s.id, n]); plays.push([s.grade, `#/watch/${s.id}`, s.id, 0]); }
  }
  const have = Object.fromEntries(Object.values(HOSTS).map((h) => [h, new Set()]));
  if (fs.existsSync(FILE)) for (const [h, L] of Object.entries(JSON.parse(fs.readFileSync(FILE)))) for (const x of L) have[h]?.add(x);
  for (const s of Object.values(have)) for (const x of [...V.LEAD_INS, ...V.PRAISE, ...V.TRY_AGAIN]) for (const y of x.split(/(?<=[.!?])\s+/)) s.add(y);
  // and, for certain, every question, hint and explanation of every round, whatever the plays happen to tap
  const { splitSentences } = await J("kit/tts.js"), clean = (t) => t.replace(/\s?°/g, " degrees").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim(), voice = APP === "fractions" ? (await J("words.js")).voiceOf : (t) => t;
  const add = (grade, t) => { for (const x of splitSentences(voice(String(t)).replace(/[▲●◡▬♠⎵]/g, "").replace(/_{2,}/g, "blank")).map(clean)) if (/[\p{L}\p{N}]/u.test(x)) have[HOSTS[grade]].add(x); };
  const M = await J(APP === "fractions" ? "fractions.js" : "maps.js");
  for (const l of M.STAGES ?? M.LEVELS) for (let n = 1; n <= (M.ROUNDS ?? M.roundsFor(l)); n++) for (const q of (M.makeStage ?? M.makeLevel)(l, n)) for (const t of [q.say ?? q.prompt, q.hint, q.explain]) if (typeof t === "string") add(l.grade, t);
  const total = () => Object.values(have).reduce((a, s) => a + s.size, 0), start = total(), end = Date.now() + SEC * 1000; let done = 0, unfinished = 0, late = 0, next = Math.floor(Math.random() * plays.length); const errs = new Set();
  const b = await chromium.launch({ channel: "chrome", args: ["--mute-audio"] });
  const inTime = (x, ms) => Promise.race([x, new Promise((_, no) => setTimeout(() => no(new Error("stuck")), ms))]), stuck = {};
  const tab = async () => {
    const p = await (await b.newContext({ viewport: { width: 800, height: 900 }, reducedMotion: "reduce", serviceWorkers: "block" })).newPage(); p.on("pageerror", (e) => errs.add(e.message));
    await p.addInitScript(() => { const t = window.setTimeout.bind(window); window.__t = t; window.__S = []; window.__angelioSaid = (x) => window.__S.push(x); window.setTimeout = (f, d, ...a) => t(f, (d || 0) / 40, ...a); window.Audio = class { play() { t(() => this.onended?.(), 1); return Promise.resolve(); } pause() {} addEventListener() {} removeEventListener() {} load() {} }; });
    await p.route("**/api/**", (r) => (r.request().url().includes("/api/health") ? r.fulfill({ json: { tts: true, voices: ["helena"] } }) : r.request().url().includes("/api/tts") ? r.fulfill({ contentType: "audio/wav", body: "x" }) : r.fulfill({ status: 404, body: "" })));
    while (Date.now() < end) {
      const [grade, hash, id, n] = plays[next++ % plays.length];
      let at = "open"; try {
      await inTime((async () => { await p.goto("about:blank"); await p.goto(`${base}?r=${next}`); await p.evaluate(([h, i, k]) => { localStorage.setItem(`angelio:round:${i}`, k); location.hash = h; }, [hash, id, n]); })(), 8000); done++; at = "play";
      const ok = await inTime(p.evaluate((watch) => new Promise((res) => {
        const T = Date.now(); let steps = 0;
        const step = () => {
          if (document.querySelector(".finish")) return res(true);
          if (Date.now() - T > (watch ? 1500 : 6000)) return res(watch);
          if (!watch) {
            const go = document.querySelector("[data-lesson-start],[data-exp-start]"), nx = document.querySelector("[data-next]");
            if (go) { const cards = [...document.querySelectorAll("[data-card-idx]:not(.seen)")]; if (cards.length) cards[0].click(); else if (++steps > 12) { go.click(); steps = 0; } }
            else if (nx) nx.click();
            else { const c = [...document.querySelectorAll(".dock button:not([disabled]),.board button:not([disabled]),.board [data-part],.board [data-cell],.board [data-tick],.board svg.splitbar,.board .nl-hit,.board [role=button]")], h = document.querySelector("[data-hint]"); if (h && Math.random() < 0.12) h.click(); else { const e = c[Math.floor(Math.random() * c.length)], r = e?.getBoundingClientRect(); e?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: r.left + Math.random() * r.width, clientY: r.top + r.height / 2 })); } }
          }
          window.__t(step, 16);
        }; step();
      }), hash.includes("/watch/")), 9000);
      if (!ok) { unfinished++; const k = `unfinished ${id}`; stuck[k] = (stuck[k] ?? 0) + 1; }
      at = "read"; const said = await inTime(p.evaluate(async () => { const m = await import(new URL("js/kit/tts.js", location.href).href); return window.__S.flatMap((x) => m.speechPieces(String(x).replace(/[▲●◡▬♠⎵]/g, "").replace(/_{2,}/g, "blank")).map((q) => q.text).filter(Boolean)); }), 4000);
      const s = have[HOSTS[grade]]; for (const t of said) { const x = t.replace(/\s?°/g, " degrees").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim(); if (/[\p{L}\p{N}]/u.test(x) && !s.has(x)) { s.add(x); if (Date.now() > end - SEC * 250) late++; } }
      } catch (e) { const k = `${at} ${hash} round ${n + 1}: ${e.message.slice(0, 60)}`; stuck[k] = (stuck[k] ?? 0) + 1; p.context().close().catch(() => {}); return Date.now() < end && tab(); }
    }
  };
  await Promise.all(Array.from({ length: TABS }, tab));
  await inTime(b.close(), 5000).catch(() => {}); srv.closeAllConnections(); srv.close();
  fs.writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.entries(have).map(([h, s]) => [h, [...s].sort()])), null, 1));
  console.log(APP, "plays", done, "of", plays.length, "a pass; not finished", unfinished, "; new", total() - start, "(last quarter", `${late})`, "; now", JSON.stringify(Object.fromEntries(Object.entries(have).map(([h, s]) => [h, s.size]))), "total", total(), "errors", [...errs].join(" | ") || "none", "stuck", JSON.stringify(stuck).slice(0, 900));
  process.exit(0);
})();
