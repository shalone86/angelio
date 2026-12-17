// The lesson music audition page (his idea, Dec 16, 2026): all hymn grooves played via Boba Beats synth
// (boba-synth.js + music.js) so he can audition styles and tempos before adding them to lessons.
import fs from "node:fs";
import path from "node:path";
const here = import.meta.dirname, out = process.argv[2] ?? path.join(here, "index.html");
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lesson Song Audition · Boba Beats Synth</title>
<link rel="icon" href="data:,">
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;background:#161022;color:#f6ead6;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;gap:14px;padding:22px 14px 40px}
  h1{font-size:22px;margin:0;text-align:center}
  p.lead{margin:0;opacity:.8;text-align:center;max-width:520px;line-height:1.45;font-size:14px}
  .controls{display:flex;gap:10px;width:100%;max-width:520px;position:sticky;top:10px;z-index:5;background:#161022;padding:4px 0}
  .controls button{flex:1;font:700 14px system-ui;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:#251c3a;color:#f6ead6;cursor:pointer}
  .controls button.on{background:#e8b84a;color:#2a1a10;border-color:#e8b84a}
  #songs{display:flex;flex-direction:column;gap:10px;width:100%;max-width:520px}
  .song{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:#221936;color:#f6ead6;cursor:pointer;width:100%}
  .song.on{background:#f5c85c;color:#26180a;border-color:#ffe38f}
  .top{display:flex;justify-content:space-between;align-items:center;width:100%;gap:8px}
  .title{font:700 16px system-ui}
  .pill{font:700 11px system-ui;text-transform:uppercase;letter-spacing:.04em;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.13);white-space:nowrap}
  .song.on .pill{background:rgba(38,24,10,.16)}
  .meta{font-size:12.5px;opacity:.78}
  #bar{font-variant-numeric:tabular-nums;opacity:.85;font-size:13px;min-height:1.2em}
</style></head><body>
<h1>Lesson Song Audition</h1>
<p class="lead">Powered by your <strong>Boba Beats</strong> synth engine: real e-piano, piano, organ, kalimba, music box, strings, choir, bass guitar &amp; soda/brush drums. Tap a track to play, tap again to stop.</p>
<div class="controls"><button id="beat" class="on">Beat on</button><button id="vol">Full volume</button></div>
<div id="bar"></div>
<div id="songs"></div>
<script>${fs.readFileSync(path.join(here, "..", "boba-synth.js"), "utf8")}</script>
<script>${fs.readFileSync(path.join(here, "..", "music.js"), "utf8")}</script>
<script>
let take = 0, ctx = null, playing = null, timer = null, out = null, beat = true, quiet = false, next = 0;
const box = document.getElementById("songs");
for (const [id, s] of Object.entries(LessonMusic.SONGS)) {
  const b = document.createElement("button");
  b.className = "song";
  b.dataset.id = id;
  b.innerHTML = '<div class="top"><span class="title">' + s.title + '</span><span class="pill">' + (s.style || "Lofi Jazz") + '</span></div>'
    + '<div class="meta">' + s.bpm + ' BPM · ' + s.beats + '/4 · ' + s.bars.length + ' bars' + (s.vibe ? ' — ' + s.vibe : '') + '</div>';
  b.onclick = () => (playing === id ? stop() : play(id));
  box.appendChild(b);
}
function stop() { if (out) { out.disconnect(); out = null; } clearInterval(timer); playing = null; mark(); }
async function play(id) {
  stop(); ctx ??= new AudioContext(); await ctx.resume(); playing = id; mark();
  document.getElementById("bar").textContent = "Loading Boba Beats drums…";
  const kits = await LessonMusic.prepare(ctx.sampleRate);
  if (playing !== id) return;
  out = ctx.createGain(); out.gain.value = quiet ? 0.35 : 1; out.connect(ctx.destination);
  next = ctx.currentTime + 0.08; const len = LessonMusic.loopLength(id), t0 = next;
  const ahead = () => { while (next < ctx.currentTime + 2.2) { LessonMusic.schedule(ctx, out, id, next, { beat, kits, take: take++ }); next += len; } };
  ahead();
  timer = setInterval(() => {
    ahead();
    const s = LessonMusic.SONGS[id], b = Math.floor((ctx.currentTime - t0) / (s.beats * 60 / s.bpm)) % s.bars.length + 1;
    document.getElementById("bar").textContent = "Playing: " + (s.style || "Jazz") + " · bar " + b + " of " + s.bars.length;
  }, 200);
}
function mark() { for (const b of box.children) b.classList.toggle("on", b.dataset.id === playing); if (!playing) document.getElementById("bar").textContent = ""; }
document.getElementById("beat").onclick = (e) => { beat = !beat; e.target.textContent = beat ? "Beat on" : "Beat off"; e.target.classList.toggle("on", beat); if (playing) play(playing); };
document.getElementById("vol").onclick = (e) => { quiet = !quiet; e.target.textContent = quiet ? "Under voice (35%)" : "Full volume"; if (out) out.gain.value = quiet ? 0.35 : 1; };
</script></body></html>`;
fs.writeFileSync(out, html); console.log(out);
