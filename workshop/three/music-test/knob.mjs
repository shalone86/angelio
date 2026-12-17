// His volume knob (Dec 16, 2026): a few lines of a lesson in its computer voice with its music under them, mixed exactly
// as the lesson mixes them (LessonMusic.mix), and a slider for the music's volume. "Send to Claude" saves the number
// (the artifact's db, doc mix/<lesson>), which becomes `music.volume` in lesson.yml.
// Run: node three/music-test/knob.mjs celebrate-3d/04-christmas <out.html> [line …]
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const here = import.meta.dirname, [id, out, ...pick] = process.argv.slice(2);
const dir = path.join(here, "..", "..", "courses", id), L = yaml.load(fs.readFileSync(path.join(dir, "lesson.yml"), "utf8"));
const book = JSON.parse(fs.readFileSync(path.join(dir, "tts", "voice.json"), "utf8"));
const names = pick.length ? pick : Object.keys(book.lines).slice(0, 4);
const lines = names.map((n) => ({ name: n, text: book.lines[n].text, words: book.lines[n].words, dur: book.lines[n].dur,
  audio: `data:audio/mp4;base64,${fs.readFileSync(path.join(dir, "tts", `${n}.m4a`)).toString("base64")}` }));
const music = L.music ?? { song: "adeste", volume: 0.3 };
const key = id.split("/").pop();
// optional: SAY_DIR=<dir> of <word>-<voice>-<spelling>.m4a clips (e.g. c-helena-Katakism.m4a) for "which sounds right?"
const WORD = { c: "Catechism", m: "magi" }, say = {};
if (process.env.SAY_DIR) for (const f of fs.readdirSync(process.env.SAY_DIR).filter((f) => f.endsWith(".m4a")).sort()) {
  const [g, voice, ...sp] = f.replace(/\.m4a$/, "").split("-"), k = `${WORD[g] ?? g} (${voice[0].toUpperCase() + voice.slice(1)})`;
  (say[k] ??= []).push({ spelling: sp.join("-"), audio: `data:audio/mp4;base64,${fs.readFileSync(path.join(process.env.SAY_DIR, f)).toString("base64")}` });
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Music volume: ${L.title}</title>
<style>body{margin:0;min-height:100vh;background:#1c1424;color:#f6ead6;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:18px;padding:28px 18px;box-sizing:border-box}
h1{font-size:21px;margin:0;text-align:center}p{margin:0;opacity:.75;text-align:center;max-width:440px;line-height:1.4}
button{font:600 18px system-ui;padding:16px 20px;border-radius:14px;border:0;background:#f6ead6;color:#2a1a10;width:100%;max-width:440px}
button.go{background:#e8b84a}#vol{width:100%;max-width:440px;height:44px;accent-color:#e8b84a}
#num{font:700 44px system-ui;font-variant-numeric:tabular-nums}#line{min-height:66px;font-size:15px;opacity:.85;max-width:440px;text-align:center}
#sent{min-height:20px;font-size:15px;color:#b8e0a0}
#say{width:100%;max-width:440px;display:flex;flex-direction:column;gap:10px}#say h2{font-size:17px;margin:14px 0 0}
.opt{display:flex;gap:8px}.opt button{font-size:16px;padding:12px}.opt .pick{width:110px;background:#4a3a52;color:#f6ead6}.opt .pick.on{background:#8ad070;color:#1c1424}</style></head><body>
<h1>Music volume: ${L.title}</h1>
<p>The voice with the music under it, mixed just like the lesson. Slide while it plays to find the sweet spot, then send it.</p>
<button id="play" class="go">▶ Play</button>
<div id="num"></div>
<input id="vol" type="range" min="0" max="100" step="1">
<div id="line"></div>
<div id="say"></div>
<button id="send">Send to Claude</button>
<div id="sent"></div>
<script type="application/json" id="data">${JSON.stringify({ lines, music, say }).replace(/</g, "\\u003c")}</script>
<script>${fs.readFileSync(path.join(here, "..", "boba-synth.js"), "utf8")}</script>
<script>${fs.readFileSync(path.join(here, "..", "music.js"), "utf8")}</script>
<script>
const D = JSON.parse(document.getElementById("data").textContent), GAP = 1.6;
let ctx = null, knob = null, out = null, timer = null, vol = Math.round((D.music.volume ?? 0.3) * 100);
const $ = (id) => document.getElementById(id), show = () => { $("num").textContent = vol + "%"; $("vol").value = vol; };
show();
$("vol").oninput = (e) => { vol = +e.target.value; show(); if (knob) knob.gain.setTargetAtTime(vol / 100, ctx.currentTime, 0.05); };
function stop() { if (out) { out.disconnect(); out = null; } clearInterval(timer); knob = null; $("play").textContent = "▶ Play"; $("line").textContent = ""; }
async function play() {
  ctx ??= new AudioContext(); await ctx.resume(); stop();
  $("play").textContent = "Loading…";
  // (no fetch of a data: address: the artifact page doesn't allow it, so the clips are unpacked here)
  const raw = (u) => { const b = atob(u.slice(u.indexOf(",") + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  const decode = (buf) => new Promise((ok, no) => ctx.decodeAudioData(buf, ok, no));   // (the callback form: older Safari)
  let bufs;
  try { bufs = await Promise.all(D.lines.map((l) => decode(raw(l.audio)))); }
  catch (e) { $("play").textContent = "▶ Play"; $("line").textContent = "Couldn't open the voice here: " + (e?.message || e); return; }
  out = ctx.createGain(); out.connect(ctx.destination);
  const voice = ctx.createGain(); voice.gain.value = 0.95; voice.connect(out);
  const loop = await LessonMusic.render(D.music.song, { sampleRate: ctx.sampleRate });
  const t0 = ctx.currentTime + 0.2, spans = [], starts = [];
  let t = 2;                                          // a moment of music first, as at a lesson's start
  D.lines.forEach((l, i) => { const s = ctx.createBufferSource(); s.buffer = bufs[i]; s.connect(voice); s.start(t0 + t);
    starts.push(t); spans.push([t + l.words[0][0], t + l.words[l.words.length - 1][1]]); t += bufs[i].duration + GAP; });
  const duration = t + 2;
  knob = LessonMusic.mix(ctx, out, loop, { when: t0, duration, volume: vol / 100, spans });
  $("play").textContent = "■ Stop";
  timer = setInterval(() => { const now = ctx.currentTime - t0; let k = -1; starts.forEach((s, i) => { if (now >= s) k = i; });
    $("line").textContent = k >= 0 ? D.lines[k].text : "…"; if (now > duration + 0.5) stop(); }, 250);
}
$("play").onclick = () => (out ? stop() : play());
// which sounds right? each word in each voice: tap to hear, tick the right one
const picks = {};
if (Object.keys(D.say).length) {
  const h = document.createElement("h2"); h.textContent = "Which sounds right? Tap to hear, then tick it."; $("say").appendChild(h);
  for (const [k, opts] of Object.entries(D.say)) {
    const t = document.createElement("div"); t.textContent = k; t.style.cssText = "opacity:.8;margin-top:6px"; $("say").appendChild(t);
    for (const o of opts) {
      const row = document.createElement("div"); row.className = "opt";
      const b = document.createElement("button"); b.textContent = "▶ sent as “" + o.spelling + "”"; b.onclick = () => new Audio(o.audio).play();
      const p = document.createElement("button"); p.className = "pick"; p.textContent = "Right"; p.dataset.k = k;
      p.onclick = () => { picks[k] = o.spelling; for (const x of $("say").querySelectorAll(".pick")) if (x.dataset.k === k) x.classList.toggle("on", x === p); };
      row.append(b, p); $("say").appendChild(row);
    }
  }
}
$("send").onclick = async () => {
  $("sent").textContent = "Sending…";
  try {
    const db = await Promise.race([window.claude?.use?.("db"), new Promise((r) => setTimeout(() => r(null), 15000))]);
    if (!db) throw new Error("no db");
    await db.doc("mix/${key}").set({ volume: vol / 100, song: D.music.song, picks, at: new Date().toISOString() });
    $("sent").textContent = "Sent: " + vol + "%. Tell Claude you sent it.";
  } catch (e) { $("sent").textContent = "Couldn't send it here. Just tell Claude: " + vol + "%" + (Object.keys(picks).length ? ", " + Object.entries(picks).map(([k, v]) => k + ": " + v).join(", ") : ""); }
};
</script></body></html>`;
fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(2), "MB", names.join(" "));
