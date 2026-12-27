// Plays the Roku app in a simulator (brs-engine, in Chrome) and takes pictures: ENGINE=<node_modules with playwright-core, brs-engine, brs-scenegraph> node tv/roku/try.mjs [lesson|review|remote|offline ...] [--shots=dir]
// lesson and review: every question answered (wrong answers too), first half and second half, to the end and again. remote: pause, skip, hear again, Back. offline: the clips can't be reached.
// It is not a Roku: only a real one shows how fast clips start and whether the picture ever goes black between them.
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process";
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname), mods = path.resolve(process.env.ENGINE || "node_modules"), { chromium } = createRequire(mods + "/")(path.join(mods, "playwright-core"));
const shots = path.resolve((process.argv.find((a) => a.startsWith("--shots=")) || "--shots=" + path.join(here, "out/shots")).slice(8)), port = 18791, want = process.argv.slice(2).filter((a) => !a.startsWith("--"));
execFileSync(process.execPath, [path.join(here, "build.mjs"), `--clips=http://localhost:${port}/clips/`], { stdio: "inherit" }); fs.mkdirSync(shots, { recursive: true });
const lesson = JSON.parse(fs.readFileSync(path.join(here, "clips/believe-3d/01-who-is-god/lesson.json"), "utf8")), n = lesson.clips.length;
const page = `<!doctype html><style>body{margin:0;background:#000;overflow:hidden}canvas{width:1920px;height:1080px;display:block}video{position:absolute;left:-9999px}</style><canvas id="display" width="1920" height="1080"></canvas><video id="player" crossorigin="anonymous"></video><script src="/lib/brs.api.js"></script><script>
window.log=[];(async()=>{brs.subscribe("t",(e,d)=>{if(["started","closed","error","warning","debug"].includes(e))log.push(e+" "+(typeof d==="string"?d:JSON.stringify(d)).trim())});
await brs.initialize({extensions:new Map([["brs-scenegraph","./brs-sg.js"]]),displayMode:"1080p"},{debugToConsole:false,disableKeys:true});
brs.execute("angelio.zip",await(await fetch("/app.zip")).arrayBuffer(),{clearDisplayOnExit:false,muteSound:false},new Map(new URLSearchParams(location.search)))})()</script>`;
const files = { "/app.zip": path.join(here, "out/angelio-roku.zip"), "/assets/common.zip": path.join(mods, "brs-scenegraph/assets/common.zip"), "/lib/brs-sg.js": path.join(mods, "brs-scenegraph/lib/brs-sg.js"), "/brs-sg.js": path.join(mods, "brs-scenegraph/lib/brs-sg.js") };
const server = http.createServer((q, r) => {
  const u = q.url.split("?")[0], head = { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp", "Cross-Origin-Resource-Policy": "cross-origin", "Access-Control-Allow-Origin": "*", "Accept-Ranges": "bytes" };
  if (u === "/") { r.writeHead(200, { ...head, "Content-Type": "text/html" }).end(page); return; }
  const f = files[u] || (u.startsWith("/clips/") ? path.join(here, u) : path.join(mods, "brs-engine", u));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404, head).end(); return; }
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""), a = m ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  r.writeHead(m ? 206 : 200, { ...head, "Content-Type": { ".js": "text/javascript", ".mp4": "video/mp4", ".jpg": "image/jpeg", ".json": "application/json" }[path.extname(f)] || "application/octet-stream", "Content-Length": b - a + 1, ...(m ? { "Content-Range": `bytes ${a}-${b}/${size}` } : {}) });
  fs.createReadStream(f, { start: a, end: b }).pipe(r);
}).listen(port);
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required", "--use-angle=metal", "--disable-background-timer-throttling", "--mute-audio"] });
async function open(name, { offline, from } = {}) {
  const p = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(), t0 = Date.now(); let net = !offline;
  p.on("pageerror", (e) => console.log(name, "page error:", e.message)); await p.route("**/clips/**", (r) => (net ? r.continue() : r.abort()));
  await p.goto(`http://localhost:${port}/${from ? "?clip=" + from : ""}`);
  const now = () => p.evaluate(() => { const v = document.getElementById("player"), m = /clip-(\d+)/.exec(v.currentSrc || ""); return { clip: m ? +m[1] : -1, t: +v.currentTime.toFixed(2), paused: v.paused, ended: v.ended, log: window.log.slice() }; });
  const g = { p, now, online: () => { net = true; }, wait: (ms) => p.waitForTimeout(ms), say: (s) => console.log(`${name} ${((Date.now() - t0) / 1000).toFixed(0)}s: ${s}`),
    key: async (k) => { await p.evaluate((x) => brs.sendKeyPress(x, 60), k); await p.waitForTimeout(250); }, shot: (f) => p.screenshot({ path: path.join(shots, `${name}-${f}.jpg`), type: "jpeg", quality: 85 }),
    until: async (what, ok, ms = 20000) => { const end = Date.now() + ms; let s; while (Date.now() < end) { s = await now(); if (ok(s)) return s; await p.waitForTimeout(80); } await g.shot("stuck"); throw new Error(`${name}: never got to "${what}" ${JSON.stringify(s)}`); } };
  return g;
}
const moving = (i) => (s) => s.clip === i && !s.paused && s.t > 0.15, over = (i) => (s) => s.clip !== i || s.ended || s.t >= lesson.clips[i].seconds - 0.05;
async function questions(name, from, to) {
    const g = await open(name, { from }); await g.wait(1200); if (!from) await g.shot("start"); let wrong = 0;
    for (let i = from; i < to; i++) {
      await g.until(`clip ${i} plays`, moving(i)); const a = lesson.asks[i];
      if (i === 1) { await g.wait(300); await g.shot("clip1"); }
      if (!a) break;
      if (i && a.kind === "choose") { await g.wait(500); await g.shot(`q${i - 1}-after`); }
      for (let k = 0; k < 6; k++) { const s = await g.now(); if (s.t >= a.askAt - 0.5) break; await g.key("right"); await g.wait(250); }
      if (a.kind === "choose") { await g.until("second card read", (s) => s.clip !== i || s.t >= a.choices[1].at + 0.35); await g.shot(`q${i}-reading`); }
      await g.until(`clip ${i} ends`, over(i), 30000); await g.wait(700); await g.shot(`q${i}-waiting`);
      let tries = 0; for (; tries < 4; tries++) {
        await g.key("select"); await g.wait(100); if (tries === 0) await g.shot(`q${i}-first-try`);
        await g.wait(700); const s = await g.now(); if (s.clip === i + 1 && !s.paused && s.t > 0) break; wrong++; if (tries === 0) await g.shot(`q${i}-wrong`);
      }
      if (tries === 4) { await g.shot("stuck"); throw new Error(`question ${i} never took the right answer`); }
      g.say(`question ${i} (${a.section}): right after ${tries} wrong`);
    }
    if (to < n) { await g.until(`clip ${to} plays`, moving(to)); g.say(`${wrong} wrong answers tried`); return g; }
    await g.wait(1200); await g.until("the end", (s) => s.clip === n - 1 && (s.ended || s.t >= lesson.clips[n - 1].seconds - 0.05), 20000); await g.wait(900); await g.shot("end");
    await g.key("select"); await g.until("plays again", moving(0)); await g.wait(400); await g.shot("again"); g.say(`played to the end and again; ${wrong} wrong answers tried`); return g;
  }
const runs = {
  lesson: () => questions("lesson", 0, 4), review: () => questions("review", 4, n),

  async remote() {
    const g = await open("remote"); await g.until("starts", moving(0)); await g.wait(1500);
    await g.key("select"); await g.wait(300); const a = await g.now(); await g.wait(900); const b = await g.now(); await g.shot("paused"); if (Math.abs(a.t - b.t) > 0.05) throw new Error(`OK didn't pause: ${a.t} → ${b.t}`);
    await g.key("select"); await g.wait(900); const c = await g.now(); if (!(c.t > b.t + 0.3)) throw new Error("OK didn't go on"); g.say("pause and go on");
    await g.key("right"); await g.wait(700); const d = await g.now(); if (!(d.t > c.t + 8)) throw new Error(`Right didn't skip: ${c.t} → ${d.t}`);
    await g.key("instantreplay"); await g.wait(700); const e = await g.now(); if (!(e.t < d.t - 6)) throw new Error(`replay didn't go back: ${d.t} → ${e.t}`); g.say(`skip ${c.t} → ${d.t}, back → ${e.t}`);
    for (let k = 0; k < 6; k++) { await g.key("right"); await g.wait(350); } const f = await g.now(); if (f.clip !== 0) throw new Error("skipped past a question"); g.say(`skipping stops at the question: ${f.t}`);
    await g.until("question", over(0)); await g.wait(800); await g.key("instantreplay"); const h = await g.until("the question again", (s) => s.clip === 0 && !s.paused && s.t > lesson.asks[0].askAt - 2.5 && s.t < lesson.clips[0].seconds - 0.3); g.say(`hears the question again from ${h.t}`);
    await g.until("question", over(0)); await g.wait(800); await g.key("select"); await g.until("clip 1", moving(1)); await g.key("back"); await g.until("Back leaves the app", (s) => s.log.some((l) => l.startsWith("closed"))); g.say("Back leaves the app"); return g;
  },
  async offline() {
    const g = await open("offline", { offline: true }); await g.wait(5000); await g.shot("error"); g.online(); await g.key("select"); await g.until("plays after OK", moving(0)); await g.wait(400); await g.shot("back-online"); g.say("asks, then plays after OK"); return g;
  },
};
const done = await Promise.allSettled((want.length ? want : Object.keys(runs)).map((r) => runs[r]().then(async (g) => { const l = (await g.now()).log.filter((x) => /error|warn|BRIGHTSCRIPT/i.test(x)); if (l.length) console.log(r, "log:", l.slice(0, 12)); })));
await browser.close(); server.close(); for (const d of done) if (d.status === "rejected") { console.log("FAILED", d.reason.message); process.exitCode = 1; }
if (!process.exitCode) console.log("all good; pictures in", shots); process.exit();
