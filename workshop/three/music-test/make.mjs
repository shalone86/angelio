// The lesson music sample (his idea, Dec 16, 2026): each hymn loop played live by three/music.js, to hear before it
// goes into a lesson. Writes music-test/index.html (one file). Run: node three/music-test/make.mjs <out.html>
import fs from "node:fs";
import path from "node:path";
const here = import.meta.dirname, out = process.argv[2] ?? path.join(here, "index.html");
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lesson music sample</title>
<style>body{margin:0;min-height:100vh;background:#1c1424;color:#f6ead6;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:16px;padding:28px 16px;box-sizing:border-box}
h1{font-size:22px;margin:0}p{margin:0;opacity:.75;text-align:center;max-width:420px;line-height:1.4}
button{font:600 18px system-ui;padding:16px 20px;border-radius:14px;border:0;background:#f6ead6;color:#2a1a10;width:100%;max-width:420px}
button.on{background:#e8b84a}.row{display:flex;gap:10px;width:100%;max-width:420px}.row button{font-size:15px;padding:12px}
#bar{font-variant-numeric:tabular-nums;opacity:.8}</style></head><body>
<h1>Lesson music sample</h1>
<p>Lofi jazz: the hymn as an e-piano solo (a little different each time round), brushes, walking bass, warm reverb and a 1/8 echo. Tap a hymn to play it, tap again to stop.</p>
<div id="songs"></div>
<div class="row"><button id="beat" class="on">Beat on</button><button id="vol">Loud: under a voice</button></div>
<div id="bar"></div>
<script>${fs.readFileSync(path.join(here, "..", "music.js"), "utf8")}</script>
<script>
let take = 0, ctx = null, playing = null, timer = null, out = null, beat = true, quiet = false, next = 0;
const box = document.getElementById("songs");
for (const [id, s] of Object.entries(LessonMusic.SONGS)) {
  const b = document.createElement("button"); b.textContent = s.title + " · " + s.bars.length + " bars"; b.dataset.id = id;
  b.style.marginBottom = "10px"; b.onclick = () => (playing === id ? stop() : play(id)); box.appendChild(b);
}
function stop() { if (out) { out.disconnect(); out = null; } clearInterval(timer); playing = null; mark(); }
function play(id) {
  stop(); ctx ??= new AudioContext(); ctx.resume(); playing = id; mark();
  out = ctx.createGain(); out.gain.value = quiet ? 0.35 : 1; out.connect(ctx.destination);
  next = ctx.currentTime + 0.1; const len = LessonMusic.loopLength(id), t0 = next;
  const ahead = () => { while (next < ctx.currentTime + 2) { LessonMusic.schedule(ctx, out, id, next, { beat, take: take++ }); next += len; } };
  ahead(); timer = setInterval(() => { ahead(); const s = LessonMusic.SONGS[id], b = Math.floor((ctx.currentTime - t0) / (s.beats * 60 / s.bpm)) % s.bars.length + 1;
    document.getElementById("bar").textContent = "bar " + b + " of " + s.bars.length; }, 200);
}
function mark() { for (const b of box.children) b.classList.toggle("on", b.dataset.id === playing); if (!playing) document.getElementById("bar").textContent = ""; }
document.getElementById("beat").onclick = (e) => { beat = !beat; e.target.textContent = beat ? "Beat on" : "Beat off"; e.target.classList.toggle("on", beat); if (playing) play(playing); };
document.getElementById("vol").onclick = (e) => { quiet = !quiet; e.target.textContent = quiet ? "Soft: under a voice" : "Loud: under a voice"; e.target.textContent = quiet ? "Soft (as under a voice)" : "Full volume"; if (out) out.gain.value = quiet ? 0.35 : 1; };
document.getElementById("vol").textContent = "Full volume";
</script></body></html>`;
fs.writeFileSync(out, html); console.log(out);
