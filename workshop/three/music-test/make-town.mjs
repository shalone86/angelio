// Music Town prototype: a "Listen" tab for Watch & Sing, for Shalone to look at (Dec 17, 2026). NOT in the app.
// One page that looks like Watch & Sing (its own CSS) with a Listen tab: a row of little houses, one per season
// plus a chant church, a big Play button for the season it is now, the songs of the house you pick, and a player bar.
// Music: his recorded songs (from angelio.org/watch), hymns made in code with the acoustic pack (LessonMusic),
// and the chant tones made in code (ArcadeMusic). Run: node workshop/three/music-test/make-town.mjs [out.html]
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname, root = path.join(here, "..", "..", "..");
const out = process.argv[2] ?? path.join(here, "town.html");
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const watch = path.join(root, "apps", "watch", "public");
const lib = JSON.parse(read(watch, "data", "library.json"));
const WATCH = "https://angelio.org/watch/";

// His recorded songs used here: id -> audio url and poster from the Watch library.
const RECORDED = ["christ-was-born-by-anthony-moran", "palm-sunday", "resurrection-of-the-lord", "resurrection-song-byzantine-art-version"];
const recorded = Object.fromEntries(RECORDED.map((id) => {
  const s = lib.songs.find((x) => x.id === id);
  const audio = s?.downloads?.find((d) => /Song \(audio\)/.test(d.kind))?.url;
  return s && audio ? [id, { title: s.title, audio: WATCH + audio, poster: s.poster ? WATCH + s.poster : "" }] : null;
}).filter(Boolean));

// The houses. kind: rec = his recording, hymn = code-made hymn (acoustic), chant = code-made chant tone.
const HOUSES = [
  { id: "advent", label: "Advent", emoji: "🕯️", color: "#6b3fa0", songs: [["hymn", "veni-emmanuel"], ["chant", "latin-peregrinus"], ["chant", "tone-1"]] },
  { id: "christmas", label: "Christmas", emoji: "⭐", color: "#c99a14", songs: [["rec", "christ-was-born-by-anthony-moran"], ["hymn", "adeste"], ["hymn", "silent-night"], ["hymn", "we-three-kings-bossa"]] },
  { id: "lent", label: "Lent", emoji: "✝️", color: "#7a4a8c", songs: [["rec", "palm-sunday"], ["hymn", "amazing-grace-lofi"], ["chant", "tone-6"]] },
  { id: "easter", label: "Easter", emoji: "🌅", color: "#d19a1a", songs: [["rec", "resurrection-of-the-lord"], ["rec", "resurrection-song-byzantine-art-version"], ["hymn", "praise-bright"], ["hymn", "joyful-bossa"]] },
  { id: "chant", label: "Chant Church", emoji: "⛪", color: "#1d7fe0", songs: ["tone-1", "tone-2", "tone-3", "tone-4", "tone-5", "tone-6", "tone-7", "tone-8", "latin-tone-8g", "latin-peregrinus"].map((id) => ["chant", id]) },
  { id: "ordinary", label: "All Year", emoji: "🌱", color: "#3f8f4f", songs: [["hymn", "holy-god"], ["hymn", "holy-hiphop"], ["hymn", "all-creatures-blues"]] },
];

const css = `
.town-hero { text-align: center; margin: 6px 0 4px; }
.town { display: grid; grid-auto-flow: column; grid-auto-columns: 118px; gap: 12px; overflow-x: auto; padding: 18px 6px 14px; scroll-snap-type: x mandatory; }
.house { scroll-snap-align: center; position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; border: 0; background: none; cursor: pointer; color: var(--text); font: 800 15px var(--font-display); }
.house .roof { width: 118px; height: 46px; background: var(--h); clip-path: polygon(50% 0, 100% 100%, 0 100%); filter: brightness(.82); }
.house .body { width: 100px; height: 84px; margin-top: -2px; border-radius: 0 0 14px 14px; background: var(--h); display: grid; place-items: center; box-shadow: 0 4px 0 rgba(0,0,0,.18); }
.house .win { font-size: 34px; line-height: 1; filter: drop-shadow(0 2px 0 rgba(0,0,0,.2)); }
.house.on .body { outline: 4px solid var(--yellow); outline-offset: 3px; }
.house .now { position: absolute; top: -6px; right: -4px; background: var(--yellow); color: #3a2a00; font: 800 11px var(--font-body); padding: 2px 8px; border-radius: 999px; }
.house.playing .win { animation: bob 1.2s ease-in-out infinite; }
@keyframes bob { 50% { transform: translateY(-5px); } }
.notes { position: absolute; top: -10px; left: 10px; font-size: 18px; opacity: 0; }
.house.playing .notes { opacity: 1; animation: float 2s linear infinite; }
@keyframes float { from { transform: translateY(10px); opacity: 1; } to { transform: translateY(-26px); opacity: 0; } }
.big-listen { display: block; margin: 4px auto 14px; font-size: 1.25rem; padding: 16px 26px; }
.street { list-style: none; margin: 0 auto 120px; padding: 0; max-width: 620px; display: flex; flex-direction: column; gap: 10px; }
.track { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 10px 12px; border-radius: 18px; background: var(--surface); border: 2px solid var(--border); box-shadow: var(--shadow); color: var(--text); cursor: pointer; font: 700 16px var(--font-body); }
.track .art { flex: none; width: 54px; height: 54px; border-radius: 12px; display: grid; place-items: center; font-size: 26px; background: var(--h); overflow: hidden; }
.track .art img { width: 100%; height: 100%; object-fit: cover; }
.track .kind { display: block; font: 600 12.5px var(--font-body); color: var(--muted); }
.track.on { border-color: var(--h); outline: 3px solid var(--h); }
.player-bar { position: fixed; left: 50%; bottom: 12px; transform: translateX(-50%); width: min(640px, calc(100% - 20px)); display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 22px; background: var(--surface); border: 2px solid var(--border); box-shadow: 0 8px 24px rgba(0,0,0,.18); z-index: 20; }
.player-bar[hidden] { display: none; }
.player-bar .art { width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center; font-size: 22px; background: var(--h, var(--blue)); flex: none; overflow: hidden; }
.player-bar .art img { width: 100%; height: 100%; object-fit: cover; }
.player-bar .what { flex: 1; min-width: 0; font: 800 15px var(--font-display); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.player-bar .what small { display: block; font: 600 12px var(--font-body); color: var(--muted); }
.player-bar button { flex: none; width: 48px; height: 48px; border-radius: 50%; border: 0; font-size: 20px; background: var(--surface-2); color: var(--text); cursor: pointer; }
.player-bar button.main { width: 56px; height: 56px; background: var(--accent); color: var(--accent-ink); font-size: 24px; }
.proto-note { max-width: 620px; margin: 0 auto 10px; font-size: 13px; text-align: center; color: var(--muted); }
`;

const html = `<!doctype html>
<html lang="en" class="watch-app watch-home">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Music Town prototype · Watch &amp; Sing</title><meta name="claude:search" content="angelio music town listen prototype">
<style>${read(watch, "css", "base.css").replace(/url\("\.\.\/icon\.svg"\)/g, `url("data:image/svg+xml;base64,${Buffer.from(read(watch, "icon.svg")).toString("base64")}")`)}</style>
<style>${read(watch, "css", "app.css")}</style>
<style>${css}</style></head>
<body>
<div class="watch-clouds" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
<header class="topbar">
  <a href="#" class="brand" aria-label="Watch &amp; Sing home"><span class="logo" aria-hidden="true"></span><span class="watch-brand-name">Watch &amp; Sing</span></a>
  <nav class="nav" aria-label="Main"><a href="#" data-nav="listen" class="active" aria-current="page">🎵 Listen</a><a href="#" aria-label="For grown-ups">⚙️</a></nav>
</header>
<main id="app">
  <section class="hero small-hero town-hero"><h1 class="title">Music Town</h1><p class="lede">Tap a house to hear its songs!</p></section>
  <p class="proto-note">Prototype for review: not in the app yet. Your recorded songs only play in the real app; the rest is made in code and plays here.</p>
  <div class="town" id="town"></div>
  <button class="btn big primary big-listen" id="big"></button>
  <ul class="street" id="street"></ul>
</main>
<div class="player-bar" id="bar" hidden>
  <span class="art" id="barArt"></span>
  <span class="what" id="barWhat"></span>
  <button id="prev" aria-label="Back">⏮</button><button class="main" id="pp" aria-label="Pause">⏸</button><button id="next" aria-label="Next song">⏭</button>
</div>
<script>${read(here, "..", "vcsl-pack.js")}</script>
<script>${read(here, "..", "music.js")}</script>
<script>${read(here, "..", "vcsl-arcade-pack.js")}</script>
<script>${read(here, "..", "arcade-music.js")}</script>
<script type="module">
${read(watch, "js", "season.js").replace(/^export /gm, "")}
const HOUSES = ${JSON.stringify(HOUSES)};
const RECORDED = ${JSON.stringify(recorded)};
const info = ([kind, id]) => kind === "rec" ? { title: RECORDED[id]?.title ?? id, sub: "Your song", poster: RECORDED[id]?.poster }
  : kind === "hymn" ? { title: LessonMusic.SONGS[id].title, sub: "Hymn · acoustic band" }
  : { title: ArcadeMusic.SONGS[id].title, sub: "Chant · chip flute" };

const now = seasonOn(new Date());
const nowId = now.id === "holyweek" ? "lent" : now.id;
let house = HOUSES.find((h) => h.id === nowId) ?? HOUSES.at(-1);
let ctx = null, stopNow = null, queue = [], qi = 0, last = null, paused = false, playingHouse = null, token = 0;

const town = document.getElementById("town"), street = document.getElementById("street"), big = document.getElementById("big");
function paint() {
  town.innerHTML = HOUSES.map((h) => '<button class="house' + (h === house ? " on" : "") + (h === playingHouse && !paused ? " playing" : "") + '" data-h="' + h.id + '" style="--h:' + h.color + '">'
    + (h.id === nowId ? '<span class="now">Now</span>' : "") + '<span class="notes">🎵</span><span class="roof"></span><span class="body"><span class="win">' + h.emoji + '</span></span>' + h.label + '</button>').join("");
  big.textContent = "▶ Play " + house.label + " music";
  big.style.background = house.color;
  street.style.setProperty("--h", house.color);
  const cur = queue[qi];
  street.innerHTML = house.songs.map((s, i) => { const f = info(s); return '<li><button class="track' + (cur && cur[1] === s[1] && playingHouse === house ? " on" : "") + '" data-i="' + i + '"><span class="art">' + (f.poster ? '<img src="' + f.poster + '" alt="" onerror="this.replaceWith(\\'' + house.emoji + '\\')">' : house.emoji) + '</span><span>' + f.title + '<span class="kind">' + f.sub + '</span></span></button></li>'; }).join("");
}
town.onclick = (e) => { const b = e.target.closest("[data-h]"); if (!b) return; house = HOUSES.find((h) => h.id === b.dataset.h); paint(); };
big.onclick = () => playHouse(house, 0);
street.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) playHouse(house, +b.dataset.i); };

// Shuffle: the song you tapped first, then the rest in a random order; never the same song twice in a row.
function playHouse(h, first) {
  playingHouse = h;
  const rest = h.songs.filter((_, i) => i !== first).sort(() => Math.random() - 0.5);
  queue = [h.songs[first], ...rest]; qi = 0; start();
}
function nextIndex(step) {
  if (qi + step >= queue.length) { const lastId = queue.at(-1)[1]; do { queue.sort(() => Math.random() - 0.5); } while (queue.length > 1 && queue[0][1] === lastId); return 0; }
  return Math.max(0, qi + step);
}
async function start() {
  const my = ++token; stopNow?.(); stopNow = null; paused = false;
  ctx ??= new AudioContext(); await ctx.resume();
  const song = queue[qi], f = info(song);
  bar.hidden = false; bar.style.setProperty("--h", playingHouse.color);
  barArt.innerHTML = f.poster ? '<img src="' + f.poster + '" alt="">' : playingHouse.emoji;
  barWhat.innerHTML = f.title + "<small>Getting it ready…</small>"; pp.textContent = "⏸"; paint();
  const done = () => { if (my === token) { qi = nextIndex(1); start(); } };
  if (song[0] === "rec") {
    const a = new Audio(RECORDED[song[1]].audio); a.onended = done;
    a.onerror = () => { if (my === token) { barWhat.innerHTML = f.title + "<small>Plays in the app (can't reach it here)</small>"; setTimeout(done, 2500); } };
    a.play().catch(() => {}); stopNow = () => { a.pause(); a.onended = a.onerror = null; };
    pausable = { pause: () => a.pause(), resume: () => a.play() };
  } else if (song[0] === "hymn") {
    const loop = await LessonMusic.render(song[1], { sampleRate: 24000, engine: window.VcslPack ? "vcsl" : "boba" });
    if (my !== token) return;
    const g = ctx.createGain(); g.connect(ctx.destination);
    const dur = loop.duration * 2;
    LessonMusic.mix(ctx, g, loop, { when: ctx.currentTime + 0.05, duration: dur, volume: 0.9, lift: 1 });
    const end = ctx.currentTime + dur + 0.3, t = setInterval(() => { if (ctx.currentTime >= end) { clearInterval(t); done(); } }, 250);
    stopNow = () => { clearInterval(t); g.disconnect(); };
    pausable = { pause: () => ctx.suspend(), resume: () => ctx.resume() };
  } else {
    const pack = await ArcadeMusic.preparePack(ctx);
    if (my !== token) return;
    const g = ctx.createGain(); g.gain.value = 0.9; g.connect(ctx.destination);
    let at = ctx.currentTime + 0.08; const len = ArcadeMusic.loopLength(song[1]), seed = Math.floor(Math.random() * 1e9);
    for (let k = 0; k < 2; k++) { ArcadeMusic.schedule(ctx, g, song[1], at, { style: "chipFlute", space: "wide", beat: true, section: "auto", seed, pack, take: k }); at += len; }
    const end = at + 2.5, t = setInterval(() => { if (ctx.currentTime >= end) { clearInterval(t); done(); } }, 250);
    stopNow = () => { clearInterval(t); g.disconnect(); };
    pausable = { pause: () => ctx.suspend(), resume: () => ctx.resume() };
  }
  if (my === token) barWhat.innerHTML = f.title + "<small>" + playingHouse.emoji + " " + playingHouse.label + " · " + f.sub + "</small>";
}
let pausable = null;
const bar = document.getElementById("bar"), barArt = document.getElementById("barArt"), barWhat = document.getElementById("barWhat"), pp = document.getElementById("pp");
pp.onclick = () => { if (!pausable) return; paused = !paused; paused ? pausable.pause() : pausable.resume(); pp.textContent = paused ? "▶" : "⏸"; pp.setAttribute("aria-label", paused ? "Play" : "Pause"); paint(); };
document.getElementById("next").onclick = () => { qi = nextIndex(1); if (ctx?.state === "suspended") ctx.resume(); start(); };
document.getElementById("prev").onclick = () => { qi = Math.max(0, qi - 1); if (ctx?.state === "suspended") ctx.resume(); start(); };
paint();
requestAnimationFrame(() => town.querySelector(".house.on")?.scrollIntoView({ inline: "center", block: "nearest" }));
</script>
</body></html>`;

fs.writeFileSync(out, html);
console.log(out, Math.round(html.length / 1024) + " KB");
