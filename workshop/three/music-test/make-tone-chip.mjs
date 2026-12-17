// Tone 8 styles 5, 6 and 7 (his picks, Dec 17, 2026), each with the studio band or an all-chiptune band, and with
// any of the 5 chip leads, so he can hear them side by side. Run: node workshop/three/music-test/make-tone-chip.mjs [out.html]
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const out = process.argv[2] ?? path.join(here, "tone-chip.html");
const read = (...p) => fs.readFileSync(path.join(here, "..", ...p), "utf8");
const src = fs.readFileSync(path.join(here, "make-tone-styles.mjs"), "utf8");
const ALL = eval(src.match(/const VARIANTS = (\[[\s\S]*?\n\]);/)[1]);
const SIMPLE = eval(src.match(/const SIMPLE = (\[.*\]);/)[1]);
const VARIANTS = ALL.filter((v) => [5, 6, 7].includes(v.n));

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tone 8: styles 5, 6, 7 all chiptune</title><meta name="claude:search" content="angelio tone 8 chiptune band audition">
<link rel="icon" href="data:,">
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;background:#101528;color:#f5ead6;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;gap:12px;padding:22px 14px 44px}
  h1{font-size:22px;margin:0;text-align:center}
  p.lead{margin:0;opacity:.84;text-align:center;max-width:560px;line-height:1.45;font-size:14px}
  .card{width:100%;max-width:560px;padding:14px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:#18203c}
  .card.on{border-color:#f5c85c;box-shadow:0 0 0 2px #f5c85c}
  .top{display:flex;gap:12px;align-items:center}
  .num{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:800 18px system-ui;background:rgba(255,255,255,.12)}
  .name{font:700 16px system-ui}.blurb{font-size:13px;opacity:.8;margin-top:2px}
  .row{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .row b{width:100%;font-size:12px;opacity:.7;font-weight:600}
  .chip{padding:9px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:#222b4d;color:#f5ead6;font:600 14px system-ui;cursor:pointer}
  .chip.sel{background:#3d4a80;border-color:#9fb0ff}
  .play{margin-top:12px;width:100%;padding:13px;border-radius:12px;border:0;background:#f5c85c;color:#241608;font:800 16px system-ui;cursor:pointer}
  #bar{min-height:1.3em;font-size:13px;opacity:.85;text-align:center}
</style></head><body>
<h1>Tone 8: styles 5, 6 and 7</h1>
<p class="lead">Same tune. Pick <b>Studio band</b> (real piano, bass and drums, as before) or <b>All chiptune</b> (chords, bass and drums all made of chip sounds), then any of the 5 chip leads. Changing a choice while it plays switches it right away.</p>
<div id="bar"></div>
<div id="list" style="display:flex;flex-direction:column;gap:12px;width:100%;align-items:center"></div>
<script>${read("music.js")}</script>
<script>${read("vcsl-arcade-pack.js")}</script>
<script>${read("arcade-music.js")}</script>
<script>
const VARIANTS = ${JSON.stringify(VARIANTS)}, SIMPLE = ${JSON.stringify(SIMPLE)};
const base = ArcadeMusic.SONGS["tone-8"];
const BANDS = { chip: "All chiptune", studio: "Studio band" };
const pick = {};
for (const v of VARIANTS) {
  const { simple, ...over } = v.song;
  ArcadeMusic.SONGS["tone8-v" + v.n] = { ...base, ...over, bars: base.bars.map((b, i) => (simple ? { ...b, c: SIMPLE[i] } : b)) };
  pick[v.n] = { band: "chip", style: v.style };
}
const list = document.getElementById("list"), bar = document.getElementById("bar");
let ctx = null, out = null, timer = null, playing = null;
function draw() {
  list.innerHTML = VARIANTS.map((v) => {
    const s = ArcadeMusic.SONGS["tone8-v" + v.n], p = pick[v.n];
    return '<div class="card' + (playing === v.n ? " on" : "") + '"><div class="top"><span class="num">' + v.n + '</span><span><div class="name">' + v.name + '</div><div class="blurb">'
      + s.bpm + ' BPM' + (v.beat === false ? ', no drums' : '') + ' · ' + ArcadeMusic.SPACES[v.space].label + '</div></span></div>'
      + '<div class="row"><b>Band</b>' + Object.entries(BANDS).map(([k, l]) => '<button class="chip' + (p.band === k ? " sel" : "") + '" data-n="' + v.n + '" data-band="' + k + '">' + l + '</button>').join("") + '</div>'
      + '<div class="row"><b>Lead</b>' + Object.entries(ArcadeMusic.STYLES).map(([k, st]) => '<button class="chip' + (p.style === k ? " sel" : "") + '" data-n="' + v.n + '" data-style="' + k + '">' + st.short + '</button>').join("") + '</div>'
      + '<button class="play" data-n="' + v.n + '" data-play="1">' + (playing === v.n ? "■ Stop" : "▶ Play " + v.n) + '</button></div>';
  }).join("");
}
list.onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const n = +b.dataset.n, v = VARIANTS.find((x) => x.n === n);
  if (b.dataset.play) return playing === n ? stop() : play(v);
  if (b.dataset.band) pick[n].band = b.dataset.band;
  if (b.dataset.style) pick[n].style = b.dataset.style;
  if (playing === n) play(v); else draw();
};
function stop() { if (out) { out.disconnect(); out = null; } clearInterval(timer); playing = null; bar.textContent = ""; draw(); }
async function play(v) {
  stop(); ctx ??= new AudioContext(); await ctx.resume(); playing = v.n; draw();
  bar.textContent = "Loading the band…";
  const pack = await ArcadeMusic.preparePack(ctx);
  if (playing !== v.n) return;
  const id = "tone8-v" + v.n, len = ArcadeMusic.loopLength(id), seed = Math.floor(Math.random() * 1e9), p = { ...pick[v.n] };
  out = ctx.createGain(); out.connect(ctx.destination);
  let next = ctx.currentTime + 0.08, take = 0; const startAt = next;
  const ahead = () => { while (next < ctx.currentTime + 2) { ArcadeMusic.schedule(ctx, out, id, next, { beat: v.beat !== false, style: p.style, space: v.space, band: p.band, section: "melody", seed, pack, take: take++ }); next += len; } };
  ahead();
  timer = setInterval(() => { ahead(); bar.textContent = "Playing " + v.n + " · " + BANDS[p.band] + " · " + ArcadeMusic.STYLES[p.style].short + " · " + Math.floor(ctx.currentTime - startAt) + "s"; }, 250);
}
draw();
</script></body></html>`;

fs.writeFileSync(out, html);
console.log(out);
