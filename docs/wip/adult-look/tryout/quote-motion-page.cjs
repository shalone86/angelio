// node docs/wip/adult-look/tryout/quote-motion-page.cjs <out.html>: the quotation motion graphics as ONE page he can
// open anywhere: six styles, two real quotations from the Marriage lesson, his storyteller's voice and its word timings.
// Needs ffmpeg (the voice as MP3). ?still=<style>,<quote>,<seconds> draws one frame (for the checks).
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), LESSON = path.join(ROOT, "workshop", "courses", "grown-ups-3d", "02-marriage");
const out = process.argv[2] || path.join(ROOT, "workshop", "dist", "quote-motion", "index.html");
const voice = JSON.parse(fs.readFileSync(path.join(LESSON, "tts", "voice.json"), "utf8")).lines;
const PICK = [["quote-1", "Catechism 1601", "dignity of a sacrament."], ["quote-3", "Catechism 1640", "can never be dissolved."]];
const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "qm-"));
const QUOTES = PICK.map(([id, cite, hi]) => {
  const l = voice[id], words = l.words, n = hi.split(" ").length, last = words.length - 1;
  if (words.slice(-n).map((w) => w[2]).join(" ") !== hi) throw new Error(`${id}: the marked words are not its last words`);
  const mp3 = path.join(tmp, id + ".mp3");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", path.join(LESSON, "tts", id + ".m4a"), "-ac", "1", "-b:a", "64k", mp3]);
  return { id, cite, words, hi: [last - n + 1, last], dur: l.dur, audio: "data:audio/mpeg;base64," + fs.readFileSync(mp3).toString("base64") };
});
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/<\/script/g, "<\\/script");
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quote motion graphics: six try-outs</title>
<meta name="claude:search" content="Full-screen motion graphics for Catechism quotations in the grown-up lessons: six styles to choose from, with the real voice.">
<style>
*{box-sizing:border-box}html,body{margin:0;background:#14100d;color:#f3e8cf;font-family:Georgia,serif}
main{max-width:1280px;margin:0 auto;padding:12px}
h1{font-size:20px;margin:6px 4px 10px;font-weight:600}
#stage{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:10px;overflow:hidden}
canvas{width:100%;height:100%;display:block}
#big{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);border:0;cursor:pointer}
#big span{width:92px;height:92px;border-radius:50%;background:#f3e8cf;color:#1b1410;font-size:40px;display:flex;align-items:center;justify-content:center;padding-left:8px}
.row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}
button.pick{font:600 17px Georgia,serif;padding:13px 16px;border-radius:9px;border:2px solid #5c4a35;background:#241b14;color:#f3e8cf;cursor:pointer;flex:1 1 150px}
button.pick[aria-pressed=true]{background:#b3231d;border-color:#e2574c;color:#fff}
p{margin:14px 4px;font-size:16px;line-height:1.45;color:#cdbf9f}
body.still main{padding:0;max-width:none}body.still h1,body.still .row,body.still p,body.still #big{display:none}body.still #stage{border-radius:0}
</style>
</head>
<body>
<main>
<h1>Quote motion graphics: six try-outs</h1>
<div id="stage"><canvas id="cv" width="1280" height="720"></canvas><button id="big" aria-label="Play"><span>▶</span></button></div>
<div class="row" id="styles"></div>
<div class="row" id="quotes"></div>
<p>Tap a style and it plays with the real voice: each word comes in as it is said. The second row changes the quotation (a short one and a long one).</p>
</main>
<script>window.LessonCore = {};</script>
<script>${read("workshop/three/kits/missal.js")}</script>
<script>${read("docs/wip/adult-look/tryout/quote-motion.js")}</script>
<script>
(function () {
  const QUOTES = ${JSON.stringify(QUOTES)};
  const LEAD = 1.1, TAIL = 2.4, STYLES = QuoteMotion.STYLES, cv = document.getElementById("cv"), c = cv.getContext("2d");
  const made = QUOTES.map((q) => ({ ...q, words: q.words.map(([a, b, w]) => [a + LEAD, b + LEAD, w]), t0: LEAD, t1: q.words[q.words.length - 1][1] + LEAD, total: LEAD + q.dur + TAIL, el: Object.assign(new Audio(q.audio), { preload: "auto" }) }));
  let style = 0, quote = 0, t = 0, playing = false, started = 0, raf = 0;
  const draw = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.textBaseline = "alphabetic"; STYLES[style].draw(c, t, made[quote], 1280, 720); };
  const stopAll = () => { for (const q of made) { q.el.pause(); } };
  function tick() {
    if (!playing) return; const q = made[quote];
    t = (performance.now() - started) / 1000;
    if (t >= LEAD && q.el.paused && t < LEAD + 0.3) { q.el.currentTime = 0; q.el.play().catch(() => {}); }
    if (!q.el.paused && q.el.currentTime > 0.05) { const want = q.el.currentTime + LEAD; if (Math.abs(want - t) > 0.08) { started = performance.now() - want * 1000; t = want; } }   // the picture follows the voice
    if (t >= q.total) { playing = false; t = q.total; draw(); document.getElementById("big").style.display = "flex"; return; }
    draw(); raf = requestAnimationFrame(tick);
  }
  function play() { cancelAnimationFrame(raf); stopAll(); t = 0; started = performance.now(); playing = true; document.getElementById("big").style.display = "none"; raf = requestAnimationFrame(tick); }
  const row = (id, items, get, set) => { const el = document.getElementById(id); items.forEach((name, i) => { const b = document.createElement("button"); b.className = "pick"; b.textContent = name; b.setAttribute("aria-pressed", String(i === get())); b.onclick = () => { set(i); for (const x of el.children) x.setAttribute("aria-pressed", String(x === b)); play(); }; el.appendChild(b); }); };
  row("styles", STYLES.map((s) => s.name), () => style, (i) => { style = i; });
  row("quotes", made.map((q, i) => (i ? "Long quote" : "Short quote") + " (" + q.cite + ")"), () => quote, (i) => { quote = i; });
  document.getElementById("big").onclick = play; cv.onclick = play;
  const still = new URLSearchParams(location.search).get("still");
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (still) { const [s, q, at] = still.split(","); document.body.classList.add("still"); style = Math.max(0, STYLES.findIndex((x) => x.id === s)); quote = +q || 0; t = at === "end" ? made[quote].total - 0.3 : +at; draw(); document.title = "ready"; }
    else { t = made[quote].total - 0.3; draw(); }
  });
  window.QM = { made, drawAt: (s, q, at) => { style = s; quote = q; t = at; draw(); } };
})();
</script>
</body>
</html>
`;
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html); fs.rmSync(tmp, { recursive: true, force: true });
console.log(out, (html.length / 1024 / 1024).toFixed(2) + " MB", QUOTES.map((q) => `${q.id} ${q.dur}s`).join(", "));
