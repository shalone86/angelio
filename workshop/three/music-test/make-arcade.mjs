// Arcade Chiptune Audition page: 5 silky chiptune lead variations + Stereo Hall Reverb & Ping-Pong Delay toggle.
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const out = process.argv[2] ?? path.join(here, "arcade.html");
const packSizeKB = Math.round(JSON.parse(fs.readFileSync(path.join(here, "..", "vcsl-arcade-pack.js"), "utf8").match(/root\.VcslArcadePack\s*=\s*(\{.*\});/)[1]).totalBytes / 1024);

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chant tones and lead delay audition</title><meta name="claude:search" content="angelio chant tones audition">
<link rel="icon" href="data:,">
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;background:#101528;color:#f5ead6;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;gap:12px;padding:22px 14px 44px}
  h1{font-size:22px;margin:0;text-align:center}
  p.lead{margin:0;opacity:.84;text-align:center;max-width:580px;line-height:1.45;font-size:13.5px}
  .controls{display:flex;flex-direction:column;gap:8px;width:100%;max-width:580px;position:sticky;top:8px;z-index:5;background:#101528;padding:6px 0}
  .row{display:flex;gap:8px;flex-wrap:wrap}
  button{font:700 12.5px system-ui;padding:10px 9px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:#1b2442;color:#f5ead6;cursor:pointer}
  .row button{flex:1;min-width:102px}
  button.style.on{background:#66dfb5;color:#0b261c;border-color:#66dfb5}
  button.opt.on{background:#f2c14e;color:#271908;border-color:#f2c14e}
  h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;opacity:.7;margin:10px 0 2px;width:100%}
  #songs{display:flex;flex-direction:column;gap:10px;width:100%;max-width:580px}
  .song{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:#18203c;color:#f5ead6;cursor:pointer;width:100%}
  .song.on{background:#f5c85c;color:#241608;border-color:#ffe38f}
  .top{display:flex;justify-content:space-between;align-items:center;width:100%;gap:8px}
  .title{font:700 16px system-ui}
  .pill{font:700 11px system-ui;text-transform:uppercase;letter-spacing:.04em;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.13);white-space:nowrap}
  .song.on .pill{background:rgba(36,22,8,.16)}
  .meta{font-size:12.5px;opacity:.78}
  #bar{font-variant-numeric:tabular-nums;opacity:.88;font-size:13px;min-height:1.25em;text-align:center}
</style></head><body>
<h1>Chant tones + more lead delay</h1>
<p class="lead">Try <strong>Bouncy Chip-Pluck</strong> with <strong>Wide Echo</strong> for the extra delay. Tap Space to compare. Same studio rhythm section (<strong>${packSizeKB} KB</strong>: MuldjordKit dry drums + Electric/Upright Bass + soft E-Piano chords) with <strong>5 Silky Chiptune Leads</strong> and live <strong>Hall Reverb + Stereo Ping-Pong Delay</strong>.</p>
<div class="controls">
  <div class="row" id="styles">
    <button class="style" data-style="chipFlute">Cozy Flute-Chip</button>
    <button class="style" data-style="chipGameBoy">Warm Game Boy 25%</button>
    <button class="style" data-style="chipBell">Crystal Chip-Bell</button>
    <button class="style" data-style="chipPluck">Bouncy Chip-Pluck</button>
    <button class="style on" data-style="chipChorus">Dreamy Stereo Chip</button>
  </div>
  <div class="row">
    <button id="space" class="opt on">Space: Wide Echo (more delay)</button>
    <button id="sec" class="opt on">Section: Auto Rotate</button>
    <button id="beat" class="opt on">Beat on</button>
    <button id="vol" class="opt">Full volume</button>
  </div>
</div>
<div id="bar"></div>
<div id="songs"></div>
<script>${fs.readFileSync(path.join(here, "..", "music.js"), "utf8")}</script>
<script>${fs.readFileSync(path.join(here, "..", "vcsl-arcade-pack.js"), "utf8")}</script>
<script>${fs.readFileSync(path.join(here, "..", "arcade-music.js"), "utf8")}</script>
<script>
const SECS = ["auto", "melody", "breakdown", "leadSolo", "bass", "drums", "perc"];
const SPACES = ["wide", "lush", "cozy", "dry"];
let take = 0, ctx = null, playing = null, timer = null, out = null, beat = true, quiet = false, style = "chipChorus", spaceIdx = 0, secIdx = 0, curSec = "melody", next = 0, chorusStart = 0, playSeed = 0;
const box = document.getElementById("songs");
const groups = [
  ["chant", "The 8 Eastern tones (prostopinije)"],
  ["latin", "Latin psalm tones"],
  ["tune", "Chant-style tunes (new melodies, not traditional)"],
  ["hymn", "Classic Hymns"],
];
for (const [grp, heading] of groups) {
  const h = document.createElement("h2");
  h.textContent = heading;
  box.appendChild(h);
  for (const [id, s] of Object.entries(ArcadeMusic.SONGS)) {
    if ((s.group || "hymn") !== grp) continue;
    const b = document.createElement("button");
    b.className = "song";
    b.dataset.id = id;
    b.innerHTML = '<div class="top"><span class="title">' + s.title + '</span><span class="pill">' + s.arcadeStyle + '</span></div>'
      + '<div class="meta">' + s.bpm + ' BPM · ' + s.beats + '/4 · ' + (s.twice ? s.bars.length * 2 : s.bars.length) + ' bars</div>'
      + (s.check ? '<div class="meta">Source: ' + s.src + '<br>' + s.check + '</div>' : '');
    b.onclick = () => (playing === id ? stop() : play(id));
    box.appendChild(b);
  }
}
function stop() { if (out) { out.disconnect(); out = null; } clearInterval(timer); playing = null; mark(); }
async function play(id, resetTake = true) {
  stop(); ctx ??= new AudioContext(); await ctx.resume(); playing = id; mark();
  if (resetTake) { take = 0; playSeed = Math.floor(Math.random() * 1e9); }
  document.getElementById("bar").textContent = "Loading studio drum & bass pack…";
  const pack = await ArcadeMusic.preparePack(ctx);
  if (playing !== id) return;
  out = ctx.createGain(); out.gain.value = quiet ? 0.45 : 1; out.connect(ctx.destination);
  next = ctx.currentTime + 0.08; const len = ArcadeMusic.loopLength(id); chorusStart = next;
  const scheduled = [];
  const ahead = () => {
    const mode = SECS[secIdx], sp = SPACES[spaceIdx];
    while (next < ctx.currentTime + 2.0) {
      const k = take++;
      const sName = mode === "auto" ? ArcadeMusic.sectionFor(k, beat, playSeed) : mode;
      scheduled.push({ t: next, s: sName });
      ArcadeMusic.schedule(ctx, out, id, next, { beat, style, space: sp, section: mode, seed: playSeed, pack, take: k });
      next += len;
    }
  };
  ahead();
  timer = setInterval(() => {
    ahead();
    const now = ctx.currentTime;
    while (scheduled.length > 1 && scheduled[1].t <= now) scheduled.shift();
    curSec = scheduled[0]?.s || "melody";
    const s = ArcadeMusic.SONGS[id], bars = s.twice ? s.bars.length * 2 : s.bars.length, sp = SPACES[spaceIdx];
    const b = Math.floor((now - chorusStart) / (s.beats * 60 / s.bpm)) % bars + 1;
    document.getElementById("bar").textContent = ArcadeMusic.STYLES[style].short + " · " + ArcadeMusic.SPACES[sp].label + " · " + ArcadeMusic.SECTIONS[curSec] + " · bar " + b + " of " + bars;
  }, 140);
}
function mark() { for (const b of box.children) b.classList.toggle("on", b.dataset.id === playing); if (!playing) document.getElementById("bar").textContent = ""; }
document.getElementById("styles").onclick = (e) => {
  const btn = e.target.closest("button[data-style]");
  if (!btn) return;
  style = btn.dataset.style;
  for (const b of document.querySelectorAll("#styles button")) b.classList.toggle("on", b === btn);
  if (playing) play(playing, false);
};
document.getElementById("space").onclick = (e) => { spaceIdx = (spaceIdx + 1) % SPACES.length; const sp = SPACES[spaceIdx]; e.target.textContent = "Space: " + ArcadeMusic.SPACES[sp].label; e.target.classList.toggle("on", sp !== "dry"); if (playing) play(playing, false); };
document.getElementById("sec").onclick = (e) => { secIdx = (secIdx + 1) % SECS.length; e.target.textContent = "Section: " + ArcadeMusic.SECTIONS[SECS[secIdx]]; if (playing) play(playing, false); };
document.getElementById("beat").onclick = (e) => { beat = !beat; e.target.textContent = beat ? "Beat on" : "Beat off"; e.target.classList.toggle("on", beat); if (playing) play(playing, false); };
document.getElementById("vol").onclick = (e) => { quiet = !quiet; e.target.textContent = quiet ? "Game BG (45%)" : "Full volume"; if (out) out.gain.value = quiet ? 0.45 : 1; };
</script></body></html>`;

fs.writeFileSync(out, html);
console.log(out);
