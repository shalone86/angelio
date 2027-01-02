// The Studio's Hymns page: he sings a hymn for Bell Tower's Songbook. Pick a hymn, hear a count-in and the tune in
// headphones, sing every verse; the take is cut to the hymn, evened out and saved online
// (POST /api/admin/studio/hymns/audio, the old take kept). The Songbook reads the list at /api/hymns/sung and plays
// his voice for that hymn; a hymn with no recording keeps its choir and bells.
// The hymns, their words and their timing come from Bell Tower itself (/belltower/js/), so what he sings to here is
// what the Songbook plays.
import { versesOf, wordsOf, languagesOf, syllables, LANG_NAMES } from "/belltower/js/hymns.js";
import { buildTrack, singableHymns } from "/belltower/js/songbook.js";
import { loadSongs } from "/belltower/js/songs.js";
import { COUNT_IN, SAVE_RATE, guidePlan, lineTimes, mixMono, cutTake, encodeWav, takeLead } from "./take.js";

import { SOUNDS, sayLine } from "./slavonic.js";

const $ = (id) => document.getElementById(id);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* fine */ } } };
let key = store.get("angelio:admin") || "";

await loadSongs(); // the songs he wrote in the Song Maker, once they are on the site
const hymns = singableHymns();
let sung = {};            // the saved list: { [id]: { [lang]: { lead, saved, bytes } } }
let hymn = null, lang = "en", track = null;
let only = 0;             // 1: verse 1 only (the Songbook's bells lead the kids into the rest); 0: every verse
let take = null;          // { pcm, rate, lead, fresh, lead0 }: fresh = not saved yet; brought: from a file; lead0 = the lead it came with
let ac = null;            // the page's sound, made on the first press
let busy = null;          // what is sounding now: { stop() }
let stream = null;

const say = (msg, bad = false) => { $("status").textContent = msg; $("status").classList.toggle("bad", bad); };
const sound = () => (ac ??= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" }));
const opts = () => ({ tune: $("optTune").checked, click: $("optClick").checked, octave: $("optLow").getAttribute("aria-pressed") === "true" ? -1 : 0 });

// ── the guide: clicks and the tune, on any sound clock (live, or one that renders a file) ──
function playGuide(ctx, plan, at) {
  const out = ctx.createGain();
  out.gain.value = 0.9;
  out.connect(ctx.destination);
  for (const k of plan.ticks) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = at + k.t;
    o.frequency.value = k.accent ? 2000 : 1500;
    g.gain.setValueAtTime(k.count ? 0.5 : 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.06);
  }
  for (const n of plan.tones) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = at + n.t;
    o.type = "triangle"; o.frequency.value = n.hz;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.3, t + 0.02);
    g.gain.setValueAtTime(0.3, t + Math.max(0.03, n.dur - 0.06));
    g.gain.linearRampToValueAtTime(0, t + n.dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + n.dur + 0.02);
  }
  return out;
}

// ── following the words while something plays ──
let follow = 0;
function followWords(startAt, lead, total, onEnd) {
  cancelAnimationFrame(follow);
  const lines = lineTimes(track), ps = [...$("words").querySelectorAll("p")], beat = track.beatSec;
  let last = -2;
  const step = () => {
    const t = ac.currentTime - startAt;
    if (t >= total) { paintLine(ps, -1, true); $("count").textContent = ""; onEnd?.(); return; }
    const tt = t - lead;
    $("count").textContent = lead > 0 && tt < 0 && t >= 0 ? String(Math.min(COUNT_IN, Math.floor(t / beat) + 1)) : "";
    const cur = lines.findIndex((l) => tt >= l.t0 - 0.15 && tt < l.t1);
    const at = cur >= 0 ? cur : lines.findIndex((l) => tt < l.t0); // between lines: the next one
    if (at !== last) { last = at; paintLine(ps, at); }
    follow = requestAnimationFrame(step);
  };
  follow = requestAnimationFrame(step);
}
function paintLine(ps, at, clear = false) {
  ps.forEach((p, i) => { p.classList.toggle("now", !clear && i === at); p.classList.toggle("done", !clear && at >= 0 && i < at); });
  if (!clear && ps[at]) ps[at].scrollIntoView({ block: "center", behavior: "smooth" });
}
function stopAll() {
  cancelAnimationFrame(follow);
  busy?.stop(); busy = null;
  $("count").textContent = "";
  paintLine([...$("words").querySelectorAll("p")], -1, true);
  $("hear").textContent = "▶ Hear the guide"; $("play").textContent = "▶ Listen";
  $("rec").hidden = false; $("stop").hidden = true; $("meterBox").hidden = true;
}

// ── hearing the guide alone ──
$("hear").onclick = async () => {
  if (busy) return stopAll();
  await sound().resume();
  const plan = guidePlan(track, hymn, opts()), at = ac.currentTime + 0.15, out = playGuide(ac, plan, at);
  busy = { stop: () => out.disconnect() };
  $("hear").textContent = "■ Stop";
  followWords(at, plan.lead, plan.total + 0.3, stopAll);
};

// ── recording ──
$("rec").onclick = async () => {
  stopAll();
  try {
    await sound().resume();
    stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    await (sound().recReady ??= ac.audioWorklet.addModule("rec-worklet.js"));
  } catch (e) { return say(e?.name === "NotAllowedError" ? "The microphone isn't allowed for this page. Allow it in the browser's address bar, then press Record again." : `Couldn't start the microphone: ${e.message}`, true); }
  const mic = ac.createMediaStreamSource(stream), node = new AudioWorkletNode(ac, "take-rec"), mute = ac.createGain();
  mute.gain.value = 0;
  mic.connect(node).connect(mute).connect(ac.destination); // nothing of the microphone is played back
  const chunks = [];
  let first = -1, peak = 0;
  node.port.onmessage = ({ data }) => {
    if (first < 0) first = data.frame;
    chunks.push(data.data);
    let p = 0; for (const v of data.data) p = Math.max(p, Math.abs(v));
    peak = Math.max(p, peak * 0.9);
    $("meter").style.width = `${Math.min(100, Math.round(peak * 140))}%`;
  };
  const plan = guidePlan(track, hymn, opts()), at = ac.currentTime + 0.4, out = playGuide(ac, plan, at);
  const finish = (keep) => {
    out.disconnect(); mic.disconnect(); node.disconnect(); node.port.onmessage = null;
    if (!keep || first < 0) return;
    const n = chunks.reduce((a, c) => a + c.length, 0), pcm = new Float32Array(n);
    let o = 0; for (const c of chunks) { pcm.set(c, o); o += c.length; }
    // The first note's place in the take: when the guide began after the recording did, its count-in, and the time
    // sound takes to reach the ears and come back through the microphone.
    const latency = (ac.outputLatency || 0) + (ac.baseLatency || 0) + (stream.getAudioTracks()[0]?.getSettings?.().latency || 0);
    const lead = takeLead({ guideAt: at, recAt: first / ac.sampleRate, lead: plan.lead, latency });
    setTake({ pcm, rate: ac.sampleRate, lead, lead0: lead, fresh: true });
    say("That's a take. Listen to it; if it's good, save it. If not, press Record and sing it again.");
  };
  let ended = false;
  const end = (keep) => { if (ended) return; ended = true; finish(keep); busy = null; stopAll(); };
  busy = { stop: () => { const heard = ac.currentTime - at; if (heard < plan.total - 0.5) { say("Stopped before the end, so that take wasn't kept."); end(false); } else end(true); } };
  $("rec").hidden = true; $("stop").hidden = false; $("meterBox").hidden = false;
  say("Recording… sing after the four clicks.");
  followWords(at, plan.lead, plan.total + 1.3, () => end(true));
};
$("stop").onclick = () => busy?.stop();

// ── a take: listening, nudging, saving ──
function setTake(t) {
  take = t;
  $("review").hidden = !t;
  if (!t) return;
  $("reviewTitle").textContent = t.fresh ? "Your new take (not saved yet)" : "The saved recording";
  $("save").textContent = t.fresh ? "Save: use it in the Songbook" : "Save the timing";
  $("remove").hidden = t.fresh || !sung[hymn.id]?.[lang];
  $("open").hidden = !sung[hymn.id]?.[lang];
  $("open").href = `/belltower/#/songs/${hymn.id}`;
  $("keyRow").hidden = !(t.fresh && t.brought);
  paintNudge();
}
const paintNudge = () => {
  const ms = Math.round((take.lead - take.lead0) * 1000);
  $("nudge").textContent = ms === 0 ? "0 ms" : `${Math.abs(ms)} ms ${ms > 0 ? "earlier" : "later"}`;
  $("save").disabled = !take.fresh && ms === 0;
};
// "Voice earlier": the voice plays sooner against the notes, so more of the take sits before the first note.
$("earlier").onclick = () => { take.lead = Math.max(0, take.lead + 0.03); paintNudge(); };
$("later").onclick = () => { take.lead = Math.max(0, take.lead - 0.03); paintNudge(); };

$("play").onclick = async () => {
  if (busy) return stopAll();
  if (!take) return;
  await sound().resume();
  const buf = ac.createBuffer(1, take.pcm.length, take.rate);
  buf.copyToChannel(take.pcm, 0);
  const src = ac.createBufferSource(), at = ac.currentTime + 0.15;
  src.buffer = buf; src.connect(ac.destination); src.start(at);
  const plan = guidePlan(track, hymn, { ...opts(), click: false, tune: $("withTune").checked, countIn: false });
  const out = playGuide(ac, plan, at + take.lead);
  out.gain.value = 0.45;
  busy = { stop: () => { try { src.stop(); } catch { /* not started */ } out.disconnect(); } };
  $("play").textContent = "■ Stop";
  followWords(at, take.lead, Math.min(buf.duration, take.lead + track.totalSec + 1), stopAll);
};

async function resample(pcm, rate, to) {
  if (rate === to) return pcm;
  const off = new OfflineAudioContext(1, Math.ceil((pcm.length * to) / rate), to), buf = off.createBuffer(1, pcm.length, rate);
  buf.copyToChannel(pcm, 0);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0);
}

function askKey(msg = "") { $("key").hidden = false; $("keyErr").textContent = msg; $("keyIn").focus(); }
let afterKey = null;
$("keyGo").onclick = () => { key = $("keyIn").value.trim(); store.set("angelio:admin", key); $("key").hidden = true; afterKey?.(); };
$("keyIn").onkeydown = (e) => { if (e.key === "Enter") $("keyGo").click(); };
/** A Studio request with the key; asks for the key when there is none or it is wrong, then tries again. */
async function studio(path, init, again) {
  if (!key) { afterKey = again; askKey(); return null; }
  const r = await fetch(`/api/admin/studio${path}`, { ...init, headers: { "x-admin-key": key, ...(init.headers ?? {}) } });
  if (r.status === 401) { afterKey = again; askKey("That key didn't work."); return null; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
}
// A recording brought in from elsewhere may be in another key than the printed one: the Songbook's bells follow it.
const KEYS = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const printed = () => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[(hymn?.key ?? "C")[0]] + (hymn?.key?.[1] === "b" ? -1 : hymn?.key?.[1] === "#" ? 1 : 0);
const sungKey = () => (take?.brought && Number($("sungKey").value) !== printed() ? `&do=${48 + Number($("sungKey").value)}` : "");
$("sungKey").replaceChildren(...KEYS.map((k, i) => new Option(k, i)));
async function save() {
  if (!take) return;
  stopAll();
  try {
    let j;
    if (take.fresh) {
      say("Saving…");
      const cut = cutTake(take.pcm, take.rate, take.lead, track.totalSec);
      const wav = encodeWav(await resample(cut.pcm, take.rate, SAVE_RATE), SAVE_RATE);
      j = await studio(`/hymns/audio?id=${hymn.id}&lang=${lang}&lead=${cut.lead}${only ? `&verses=${only}` : ""}${sungKey()}`, { method: "POST", headers: { "content-type": "audio/wav" }, body: wav }, save);
      if (!j) return;
      // What is saved is the cut take, so that is what he hears and nudges from now on.
      take = { pcm: cut.pcm, rate: take.rate, lead: cut.lead, lead0: cut.lead, fresh: false };
    } else {
      j = await studio("/hymns/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: hymn.id, lang, lead: take.lead }) }, save);
      if (!j) return;
      take.lead0 = take.lead;
    }
    sung = j.sung;
    setTake(take); drawList();
    say("Saved: the Songbook has your voice for this hymn now (tap the sound button there).");
  } catch (e) { say(`Couldn't save: ${e.message}`, true); }
}
$("save").onclick = save;
async function remove() {
  if (!confirm(`Take down your recording of "${hymn.title}"? The Songbook goes back to the choir and bells for it.`)) return;
  try {
    const j = await studio("/hymns/remove", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: hymn.id, lang }) }, remove);
    if (!j) return;
    sung = j.sung; setTake(null); drawList();
    say("Taken down. The Songbook uses the choir and bells for this hymn again.");
  } catch (e) { say(`Couldn't take it down: ${e.message}`, true); }
}
$("remove").onclick = remove;

// ── recorded somewhere else: the guide as a file, and bringing a recording in ──
$("download").onclick = async () => {
  const plan = guidePlan(track, hymn, opts()), rate = 44100;
  const off = new OfflineAudioContext(1, Math.ceil((plan.total + 1.5) * rate), rate);
  playGuide(off, plan, 0);
  const wav = encodeWav((await off.startRendering()).getChannelData(0), rate);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([wav], { type: "audio/wav" }));
  a.download = `${hymn.id}-${lang}-guide.wav`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  say(`Downloaded. The first note comes ${plan.lead.toFixed(2)} seconds in, after four clicks (${hymn.bpm} beats a minute).`);
};
$("file").onchange = async (e) => {
  const f = e.target.files?.[0];
  e.target.value = "";
  if (!f) return;
  stopAll();
  try {
    say("Reading the recording…");
    const buf = await sound().decodeAudioData(await f.arrayBuffer());
    const pcm = mixMono(Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c)));
    const lead = COUNT_IN * track.beatSec; // sung along with the guide from its very start
    setTake({ pcm: new Float32Array(pcm), rate: buf.sampleRate, lead, lead0: lead, fresh: true, brought: true });
    $("sungKey").value = String(printed());
    say("Brought in. Listen with the tune: if they aren't together, move your voice earlier or later, then save.");
  } catch { say("I couldn't read that file as sound. A WAV, M4A or MP3 works.", true); }
};

// ── picking a hymn ──
function drawList() {
  const done = hymns.filter((h) => sung[h.id]).length;
  $("tally").textContent = `${done} of ${hymns.length} hymns sung`;
  $("list").replaceChildren(...hymns.map((h) => {
    const b = document.createElement("button"), langs = Object.keys(sung[h.id] ?? {});
    b.setAttribute("aria-current", String(h === hymn));
    b.innerHTML = `<span class="dot">${langs.length ? "🎤" : "·"}</span><span></span>`;
    b.lastChild.textContent = h.title;
    if (langs.length && languagesOf(h).length > 1) { const s = document.createElement("small"); s.textContent = ` ${langs.map((l) => LANG_NAMES[l] ?? l).join(", ")}`; b.lastChild.append(s); }
    b.onclick = () => pick(h, languagesOf(h)[0]);
    return b;
  }));
}
/** How much to sing: what was asked for; else what his own saved recording has; else what he picked last (verse 1 to begin with). */
const onlyFor = (h, l) => { const s = sung[h.id]?.[l]; return s && !s.synthetic ? s.verses ?? 0 : store.get("angelio:studio-only") === "0" ? 0 : 1; };
async function pick(h, l, want = onlyFor(h, l)) {
  stopAll();
  const all = versesOf(h, l).length;
  only = want > 0 && want < all ? want : 0;
  hymn = h; lang = l; track = buildTrack(h, 1, l, { only });
  $("howmany").hidden = all < 2;
  $("howmany").querySelectorAll("[data-only]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.only) === only)));
  $("onlyNote").textContent = only ? "Then the bells play a turnaround and the kids sing verse 2." : "";
  store.set("angelio:studio-hymn", h.id);
  $("work").hidden = false;
  $("title").textContent = h.title;
  const langs = languagesOf(h);
  $("langs").replaceChildren(...(langs.length > 1 ? langs.map((x) => {
    const b = document.createElement("button");
    b.className = "pillb"; b.textContent = LANG_NAMES[x] ?? x; b.setAttribute("aria-pressed", String(x === l));
    b.onclick = () => pick(h, x);
    return b;
  }) : []));
  const secs = Math.round(COUNT_IN * track.beatSec + track.totalSec), verses = versesOf(h, l).slice(0, only || undefined);
  $("about").textContent = `${verses.length} verse${verses.length === 1 ? "" : "s"} in one take, about ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}. Four clicks, then sing. ${h.key ? `Key of ${h.key}. ` : ""}${h.credit ?? ""}`;
  $("words").replaceChildren(...verses.flatMap((v, i) => {
    const head = document.createElement("h3");
    head.textContent = `Verse ${i + 1}`;
    return [...(verses.length > 1 ? [head] : []), ...v.map((line) => { const p = document.createElement("p"); p.textContent = wordsOf(line).map((w) => w.text).join(" ");
      if (l === "cu" && line.w) { const s = document.createElement("small"); s.textContent = sayLine(syllables(line)); p.append(s); } // sounded out, under the line
      return p;
    })];
  }));
  $("say").hidden = l !== "cu";
  paintSay();
  drawList();
  setTake(null);
  say("");
  const saved = sung[h.id]?.[l];
  if (!saved || (saved.verses ?? 0) !== only) return; // it sings another number of verses: nothing to lay against this tune
  // His saved recording, to hear again or move against the tune.
  try {
    say("Loading your recording…");
    const r = await fetch(`/api/hymns/audio?id=${h.id}&lang=${l}&v=${encodeURIComponent(saved.saved)}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const buf = await sound().decodeAudioData(await r.arrayBuffer());
    if (hymn !== h || lang !== l) return;
    setTake({ pcm: new Float32Array(buf.getChannelData(0)), rate: buf.sampleRate, lead: saved.lead, lead0: saved.lead, fresh: false });
    say("");
  } catch (e) { if (hymn === h && lang === l) say(`Couldn't load your saved recording: ${e.message}`, true); }
}
// Slavonic: each line sounded out under it (slavonic.js), and what the letters stand for.
$("sounds").append(...SOUNDS.map(([a, b, like]) => { const d = document.createElement("div"); d.innerHTML = "<b></b> <span></span> <i></i>"; d.children[0].textContent = a; d.children[1].textContent = b; d.children[2].textContent = like; return d; }));
const sayOn = () => store.get("angelio:studio-say") !== "off";
function paintSay() { $("words").classList.toggle("nosay", !sayOn()); $("optSay").checked = sayOn(); }
$("optSay").onchange = () => { store.set("angelio:studio-say", $("optSay").checked ? "on" : "off"); paintSay(); };
$("howmany").onclick = (e) => {
  const b = e.target.closest("[data-only]");
  if (!b || Number(b.dataset.only) === only) return;
  if (take?.fresh && !confirm("Your new take isn't saved yet. Leave it?")) return;
  store.set("angelio:studio-only", b.dataset.only);
  pick(hymn, lang, Number(b.dataset.only));
};
$("optLow").onclick = () => $("optLow").setAttribute("aria-pressed", String($("optLow").getAttribute("aria-pressed") !== "true"));
addEventListener("beforeunload", (e) => { if (take?.fresh) e.preventDefault(); });

// ── start ──
(async () => {
  try { const r = await fetch("/api/hymns/sung", { cache: "no-store" }); if (r.ok) sung = await r.json(); } catch { /* the list stays empty; saving still works */ }
  drawList();
  const last = hymns.find((h) => h.id === (new URLSearchParams(location.search).get("song") || store.get("angelio:studio-hymn")));
  if (last) pick(last, languagesOf(last)[0]);
})();
