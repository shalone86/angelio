// One chant tone (Tone 8) in a few styles, to find chords that aren't too busy (Dec 17, 2026: "the chords are too
// aggressive overall"). Each card is a full preset: chords (song.comp), tempo, swing, drum level, lead and space.
// Run: node workshop/three/music-test/make-tone-styles.mjs [out.html]
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const out = process.argv[2] ?? path.join(here, "tone-styles.html");
const read = (...p) => fs.readFileSync(path.join(here, "..", ...p), "utf8");

// A simpler chord chart for Tone 8: mostly one chord a bar, plain F, Bb and C.
const SIMPLE = ["F 4", "F 4", "Bb 4", "F 4", "F 4", "C 2, F 2", "Bb 4", "C 2, F 2"];

const VARIANTS = [
  { n: 1, name: "As it is now", blurb: "For comparison: bouncy e-piano chords, two a bar, full drums.", song: {}, style: "chipChorus", space: "lush" },
  { n: 2, name: "Ison drone, no drums", blurb: "Just a soft hum on F and C under the tune, like the Byzantine ison. Slow.", song: { comp: "ison", bpm: 84, swing: 0, kitVol: 0 }, style: "chipFlute", space: "wide", beat: false },
  { n: 3, name: "Ison drone + soft beat", blurb: "The same hum with a quiet drum kit and a little swing.", song: { comp: "ison", bpm: 96, swing: 0.06, kitVol: 0.45 }, style: "chipChorus", space: "lush" },
  { n: 4, name: "Open fifths on piano", blurb: "One piano chord a bar with no thirds (just F-C-F, Bb-F-Bb). Medium, quiet drums.", song: { comp: "open", bpm: 92, swing: 0, kitVol: 0.6, simple: true }, style: "chipFlute", space: "cozy" },
  { n: 5, name: "Lofi pads, swung", blurb: "Plain held chords, lazy swing, slow. Bouncy pluck lead with the wide echo.", song: { comp: "pad", bpm: 78, swing: 0.18, kitVol: 0.7, simple: true }, style: "chipPluck", space: "wide" },
  { n: 6, name: "Warm pads, no drums", blurb: "Plain held chords and upright bass only. A bell lead floating on top.", song: { comp: "pad", bpm: 100, swing: 0, simple: true }, style: "chipBell", space: "lush", beat: false },
  { n: 7, name: "Open fifths, bright and quick", blurb: "Faster, with a light swing and the Game Boy lead.", song: { comp: "open", bpm: 116, swing: 0.1, kitVol: 0.8, simple: true }, style: "chipGameBoy", space: "cozy" },
];

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tone 8 in 7 styles</title><meta name="claude:search" content="angelio tone 8 chant styles audition">
<link rel="icon" href="data:,">
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;background:#101528;color:#f5ead6;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;gap:12px;padding:22px 14px 44px}
  h1{font-size:22px;margin:0;text-align:center}
  p.lead{margin:0;opacity:.84;text-align:center;max-width:560px;line-height:1.45;font-size:14px}
  #list{display:flex;flex-direction:column;gap:10px;width:100%;max-width:560px}
  .v{display:flex;gap:12px;align-items:center;text-align:left;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:#18203c;color:#f5ead6;cursor:pointer;width:100%;font:inherit}
  .v.on{background:#f5c85c;color:#241608;border-color:#ffe38f}
  .num{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:800 18px system-ui;background:rgba(255,255,255,.12)}
  .v.on .num{background:rgba(36,22,8,.16)}
  .name{font:700 16px system-ui}.blurb{font-size:13px;opacity:.8;margin-top:2px}.meta{font-size:12px;opacity:.65;margin-top:3px}
  #bar{min-height:1.3em;font-size:13px;opacity:.85;text-align:center}
</style></head><body>
<h1>Tone 8 in 7 styles</h1>
<p class="lead">Same Tone 8 tune each time; only the chords, tempo, swing and drums change. Tap one to play, tap again to stop. Tell me the number(s) you like.</p>
<div id="bar"></div>
<div id="list"></div>
<script>${read("music.js")}</script>
<script>${read("vcsl-arcade-pack.js")}</script>
<script>${read("arcade-music.js")}</script>
<script>
const VARIANTS = ${JSON.stringify(VARIANTS)}, SIMPLE = ${JSON.stringify(SIMPLE)};
const base = ArcadeMusic.SONGS["tone-8"];
for (const v of VARIANTS) {
  const { simple, ...over } = v.song;
  ArcadeMusic.SONGS["tone8-v" + v.n] = { ...base, ...over, bars: base.bars.map((b, i) => (simple ? { ...b, c: SIMPLE[i] } : b)) };
}
const list = document.getElementById("list"), bar = document.getElementById("bar");
let ctx = null, out = null, timer = null, playing = null;
for (const v of VARIANTS) {
  const s = ArcadeMusic.SONGS["tone8-v" + v.n];
  const b = document.createElement("button");
  b.className = "v"; b.dataset.n = v.n;
  b.innerHTML = '<span class="num">' + v.n + '</span><span><div class="name">' + v.name + '</div><div class="blurb">' + v.blurb + '</div><div class="meta">'
    + s.bpm + ' BPM · ' + ArcadeMusic.STYLES[v.style].short + ' · ' + ArcadeMusic.SPACES[v.space].label + (v.beat === false ? ' · no drums' : '') + '</div></span>';
  b.onclick = () => (playing === v.n ? stop() : play(v));
  list.appendChild(b);
}
function stop() { if (out) { out.disconnect(); out = null; } clearInterval(timer); playing = null; mark(); }
function mark() { for (const b of list.children) b.classList.toggle("on", +b.dataset.n === playing); if (!playing) bar.textContent = ""; }
async function play(v) {
  stop(); ctx ??= new AudioContext(); await ctx.resume(); playing = v.n; mark();
  bar.textContent = "Loading the band…";
  const pack = await ArcadeMusic.preparePack(ctx);
  if (playing !== v.n) return;
  const id = "tone8-v" + v.n, len = ArcadeMusic.loopLength(id), seed = Math.floor(Math.random() * 1e9);
  out = ctx.createGain(); out.connect(ctx.destination);
  let next = ctx.currentTime + 0.08, take = 0; const startAt = next;
  const ahead = () => { while (next < ctx.currentTime + 2) { ArcadeMusic.schedule(ctx, out, id, next, { beat: v.beat !== false, style: v.style, space: v.space, section: "melody", seed, pack, take: take++ }); next += len; } };
  ahead();
  timer = setInterval(() => { ahead(); bar.textContent = "Playing " + v.n + ": " + v.name + " · " + Math.floor(ctx.currentTime - startAt) + "s"; }, 250);
}
</script></body></html>`;

fs.writeFileSync(out, html);
console.log(out);
