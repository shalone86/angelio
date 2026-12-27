// Read-aloud: the server voice (Workers AI / Deepgram Aura-2 English) when it's there,
// otherwise the browser's own English voice. Young kids hear every step instead of reading it.
//
// Reliability fixes carried over from the articulation app:
// - Chrome's speechSynthesis can get stuck: speak() right after cancel() is dropped, or onend
//   never fires. We keep a reference to the utterance, wait a beat after cancel(), and time out.
// - One <audio> element is reused, and every playback promise settles (ended, paused, error or
//   timeout), so a failed clip can never block the game.

import { settings, setSetting } from "./store.js";
import { numberToWords } from "./speech.js";
import { health, serverTts } from "./api.js";
import { activeKid } from "./kids.js";

const cache = new Map(); // `${voice}|${text}` → Promise<object URL>
const player = typeof Audio !== "undefined" ? new Audio() : null;
let playId = 0;
let utterance; // Chrome drops events for garbage-collected utterances

export const CUTOFF_MUTE_LIMIT = 5;

/** Tracks consecutive interrupted lines so fast readers auto-mute instead of stacking cut-off voice clips. */
export function createCutoffTracker({ limit = CUTOFF_MUTE_LIMIT, minElapsedMs = 150, windowMs = 45000, young = false } = {}) {
  let active = false;
  let startedAt = 0;
  let streak = 0;
  let lastCutAt = 0;

  return {
    onStart(now = Date.now()) {
      active = true;
      startedAt = now;
    },
    onFinish() {
      active = false;
      streak = 0;
      lastCutAt = 0;
    },
    // PreK and Kindergarten (young) are never auto-muted: a fast tap just replaces the line.
    onStop({ count = true, now = Date.now(), young: y = young } = {}) {
      if (!active) return { cutoff: false, streak, muted: false };
      active = false;
      if (y) { streak = 0; lastCutAt = 0; return { cutoff: true, streak: 0, muted: false }; }
      if (!count) return { cutoff: false, streak, muted: false };
      if (now - startedAt < minElapsedMs) return { cutoff: false, streak, muted: false };
      if (lastCutAt && now - lastCutAt > windowMs) streak = 0;
      streak += 1;
      lastCutAt = now;
      if (streak >= limit) {
        streak = 0;
        lastCutAt = 0;
        return { cutoff: true, streak: limit, muted: true };
      }
      return { cutoff: true, streak, muted: false };
    },
    reset() {
      active = false;
      streak = 0;
      lastCutAt = 0;
    },
    getStreak() {
      return streak;
    },
  };
}

const cutoffs = createCutoffTracker();
let autoMuted = false;

// PreK and Kindergarten kids tap fast and must never lose the voice. Young = the kid's grade (kit/kids.js), or the
// stage being played (setVoiceGrade, called when a stage starts and cleared when the page changes), or an app that is
// PreK/K all the way through (Letter Lane, Snap: setVoiceGrade("PreK", { app: true })).
const YOUNG_GRADE = /^\s*(pre-?k|k|kindergarten)\s*$/i;
export const isYoungGrade = (g) => YOUNG_GRADE.test(String(g ?? ""));
let stageGrade = "", appYoung = false;
export function setVoiceGrade(label, { app = false } = {}) {
  if (app) appYoung = isYoungGrade(label); else stageGrade = String(label ?? "");
  if (voiceIsYoung()) clearAutoMute();
}
export function voiceIsYoung() {
  if (appYoung || isYoungGrade(stageGrade)) return true;
  try { return isYoungGrade(activeKid()?.grade); } catch { return false; }
}
// A kid who turns the voice back on after it paused itself wants it: no more auto-pauses until they leave
// this game (a page reload or another app starts fresh). Moving between levels keeps it.
let keptOn = false;

export const isAutoMuted = () => autoMuted && !voiceIsYoung();
export const isVoiceKeptOn = () => keptOn;

/** Call when the kid taps the voice button on. If the voice had paused itself, it now stays on for the rest of the game. */
export function voiceTurnedOnByKid() {
  if (autoMuted) keptOn = true;
  return keptOn;
}

/** Forget the kid's "keep it on" (tests, or a fresh game). */
export function forgetVoiceKeptOn() {
  keptOn = false;
}
export const isVoiceActive = () => Boolean(settings().readAloud && !isAutoMuted());

function syncVoiceButtons() {
  if (typeof document === "undefined") return;
  const active = isVoiceActive();
  document.querySelectorAll("[data-voice]").forEach((b) => b.setAttribute("aria-pressed", String(active)));
}

export function resetCutoffs() {
  autoMuted = false;
  cutoffs.reset();
  syncVoiceButtons();
}

/** Clear temporary 5-cutoff auto-mute when entering a new game/level without touching saved manual mute. */
export function clearAutoMute() {
  cutoffs.reset();
  if (!autoMuted) return false;
  autoMuted = false;
  syncVoiceButtons();
  if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") {
    window.dispatchEvent(new CustomEvent("angelio:voice-auto-unmuted"));
  }
  return true;
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => { stageGrade = ""; clearAutoMute(); });
}

function autoMuteVoice() {
  if (voiceIsYoung()) return;
  autoMuted = true;
  syncVoiceButtons();
  if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") {
    window.dispatchEvent(new CustomEvent("angelio:voice-auto-muted"));
  }
}

export function browserVoices() {
  if (typeof speechSynthesis === "undefined") return [];
  return speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith("en"));
}

// Offline (a plane, a long drive), only the device's own voices can speak: the online ones ("Google …", some
// "natural" voices) say nothing without the internet.
const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;

function pickVoice() {
  const all = browserVoices();
  const local = all.filter((v) => v.localService !== false);
  const voices = offline() && local.length ? local : all;
  return voices.find((v) => v.name === settings().browserVoice)
    ?? voices.find((v) => /en[-_]US/i.test(v.lang) && /natural|neural|enhanced|premium|google|samantha/i.test(v.name))
    ?? voices.find((v) => /en[-_]US/i.test(v.lang)) ?? voices[0] ?? null;
}

// When the Cloudflare voice fails (for example the free daily allowance is used up), use the
// device voice for a while instead of trying (and waiting for) the server before every sentence.
const RETRY_SERVER_MS = 10 * 60 * 1000;
let serverFailedAt = 0;

async function useServer() {
  const src = settings().ttsSource;
  if (src === "browser" || offline()) return false;
  if (Date.now() - serverFailedAt < RETRY_SERVER_MS) return false;
  if (src === "server") return true;
  return !!(await health()).tts;
}

function serverUrl(text, voice) {
  const key = `${voice}|${text}`;
  if (!cache.has(key)) {
    const p = serverTts(text, voice).then((blob) => URL.createObjectURL(blob));
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return cache.get(key);
}

export function stop({ count = true } = {}) {
  playId++;
  if (player && !player.paused) player.pause();
  if (typeof speechSynthesis !== "undefined" && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  if (voiceIsYoung()) {
    autoMuted = false;
    cutoffs.onStop({ young: true });
  } else if (count && isVoiceActive() && !keptOn) {
    const res = cutoffs.onStop({ count: true });
    if (res.muted) autoMuteVoice();
  } else {
    cutoffs.onStop({ count: false });
  }
}

/** Split after . ! ? where whitespace follows (the whitespace is dropped). Same pieces as a lookbehind split, which old Safari cannot parse.
 *  A title stays with its name: "St. Francis", "Mrs. Miller" and "Dr. Lee" are never cut in two. */
export function splitSentences(text) {
  const out = [], s = String(text);
  let from = 0;
  for (const m of s.matchAll(/[.!?]\s+/g)) {
    if (m[0][0] === "." && /(?:^|[^A-Za-z])(?:St|Mrs?|Ms|Dr)$/.test(s.slice(from, m.index)) && /^[A-Z]/.test(s.slice(m.index + m[0].length))) continue;
    out.push(s.slice(from, m.index + 1)); from = m.index + m[0].length;
  }
  out.push(s.slice(from));
  return out;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let watcher = null;
/** js/host-bob.js: fn(player, url) is called as a host starts to say something, and what it gives back as the host stops. */
export function watchVoice(fn) { watcher = fn; }
/** Play a recording to its end. host: a host is saying it (not Mom's or Dad's sound), so its picture talks along. */
function playThrough(url, rate, host = false) {
  return new Promise((resolve, reject) => {
    let timer, quiet = host ? watcher?.(player, url) : null;
    const arm = () => { clearTimeout(timer); timer = setTimeout(done, 20000); }; // gives up only after 20 s of NO progress, so long clips finish
    const done = () => { player.onended = player.onpause = player.onerror = null; player.removeEventListener?.("timeupdate", arm); clearTimeout(timer); quiet?.(); quiet = null; resolve(); };
    player.onended = player.onpause = done;
    player.onerror = () => { done(); reject(new Error("Audio could not be played.")); };
    player.addEventListener?.("timeupdate", arm);
    arm();
    player.src = url;
    player.preservesPitch = true;
    player.playbackRate = rate;
    player.play().catch((e) => { done(); reject(e); });
  });
}

async function speakBrowser(text, rate, id) {
  if (typeof speechSynthesis === "undefined") return;
  const synth = speechSynthesis;
  if (synth.speaking || synth.pending) { synth.cancel(); await sleep(80); }
  if (id !== playId) return;
  synth.resume();
  await new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    utterance = u;
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = v?.lang ?? "en-US";
    u.rate = rate;
    u.pitch = 1.1;
    let started = false;
    const finish = () => { clearTimeout(t1); clearTimeout(t2); resolve(); };
    u.onstart = () => { started = true; };
    u.onend = u.onerror = finish;
    const t1 = setTimeout(() => !started && finish(), 1500);
    const t2 = setTimeout(finish, 2500 + text.length * 110 / rate);
    synth.speak(u);
  });
}

// Long lines start sooner: they're split into sentences that are all fetched at once and played in
// order, so the voice starts as soon as the first short sentence is ready (a whole lesson card took
// several seconds to make). Text in {{double braces}} is a sound that may have a grown-up's recording
// (see setClips); without one it's read like the rest of the text.
let clipFor = () => null;

// Whole lines a real person recorded, found by their exact words: a whole thing to say, or one sentence of it
// ("Great job!"). Mom and Dad record at angelio.org/admin/sounds; family and friends with their own recording link
// (angelio.org/voice/; the hub's worker/voices.js). Whose voice reads is the child's pick, shared by every game on
// angelio.org ("angelio:voice": a voice's id, or "robot"); Mom until somebody picks (the owner, Dec 27: she is the apps' voice, he hosts the videos). A line that person didn't record is read by
// Mom, else Dad, else the robot. Dad and Mom also read what they never recorded, in copies of their voices made ahead on the Mac
// (the hub's voices/, tools/main-voice.mjs). The list of voices and recordings comes from the hub (/api/clips); family-only voices come
// only with the family code (localStorage "angelio:code").
let lineIndex = null, voiceList = [], copies = {};
/** The id of a line: "line-" + a short hash of its words (the recorder uses the same one). */
export function lineId(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text).replace(/\s+/g, " ").trim()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return `line-${h.toString(36)}`;
}
const local = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
/** Whose voice reads the lines: a voice id ("f", "m", "v-…") or "robot". */
export const chosenVoice = () => { try { return local("angelio:voice") || settings().soundVoice || "f"; } catch { return "f"; } };
/** Pick whose voice reads, for every game on this site. */
export function chooseVoice(id) { try { localStorage.setItem("angelio:voice", id); } catch { /* storage blocked */ } }
const LONE = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** The words alone, so "Great job!" and "great job." are one recording made ahead, a counted "3" is "three", and a 💡 in front doesn't matter. */
export const lineKey = (text) => {
  const t = String(text ?? "").toLowerCase().replace(/\s?°/g, " degrees").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim().replace(/[.!?…:,\s]+$/, "");
  return (/^\d+$/.test(t) && LONE[t]) || t; // only a number: LONE["at"] is a function
};
/** The lines Dad's and Mom's copied voices have: { m: "id id …", f: … } and their version (voices/js/host-lines.js; tests give their own). */
export function setCopies(lines, version) { copies = Object.fromEntries(Object.entries(lines ?? {}).map(([who, ids]) => [who, { version, ids: new Set(ids.split(" ")) }])); }
function copyClip(set, text) {
  const c = copies[set], id = c && lineId(lineKey(text));
  return id && c.ids.has(id.slice(5)) ? `/voices/said/${set}/${id}.m4a?v=${c.version}` : null;
}
function lineClip(text) {
  const want = chosenVoice();
  if (want === "robot") return null;
  const id = lineId(text), code = local("angelio:code");
  for (const set of [...new Set([want, "f", "m"])]) {
    const v = lineIndex?.[set]?.[id];
    if (v != null) return `/api/clip?set=${set}&id=${id}&v=${v}${set.startsWith("v-") && code ? `&code=${encodeURIComponent(code)}` : ""}`;
    const copy = copyClip(set, text);
    if (copy) return copy;
  }
  return null;
}
// A line with a number in it ("You scored 340."), which can't be recorded ahead: its words and the parts of its number, each a recording
// (tools/host-voices/say-counts.mjs makes the list). A "#" in a key is where a number goes; "+" is a part with more to come after it.
/** The parts of a number as it's said: 1210 → ["#+12 hundred", "#10"] (the owner's way: "twelve hundred ten"), 2005 → ["#+2 thousand", "#5"]; more: words follow it. Null from 100,000 up. */
export function numberKeys(n, more = false) {
  if (!Number.isInteger(n) || n < 0 || n > 99999) return null;
  const hundreds = n > 1000 && n < 10000 && n % 1000 >= 100; // twelve hundred, not one thousand two hundred
  const out = [[hundreds ? 0 : Math.floor(n / 1000), " thousand"], [Math.floor((hundreds ? n : n % 1000) / 100), " hundred"], [n % 100, ""]].filter(([v]) => v).map(([v, w]) => v + w);
  if (!out.length) out.push("0");
  return out.map((p, i) => `#${more || i < out.length - 1 ? "+" : ""}${p}`);
}
/** Every key of a line with numbers: "Together you lit 26 candles!" → ["together you lit #", "#+26", "# candles"]; null when it has none. */
export function countKeys(text) {
  const t = lineKey(text), bits = t.split(/(\d{1,3}(?:,\d{3})+|\d+)/);
  if (bits.length < 3 || /\d[.:/]\d/.test(t)) return null;
  const out = [];
  for (let i = 0; i < bits.length; i++) {
    const s = bits[i].trim();
    if (i % 2) { const parts = numberKeys(Number(s.replace(/,/g, "")), Boolean(bits[i + 1].trim())); if (!parts) return null; out.push(...parts); }
    else if (s) out.push(`${i ? "# " : ""}${s}${i < bits.length - 1 ? " #" : ""}`);
  }
  return out;
}
function countedPieces(text) {
  const want = chosenVoice(), keys = want === "robot" ? null : countKeys(text);
  if (!keys) return null;
  for (const set of new Set([want, "f", "m"])) { // one person says all of it
    const c = copies[set], ids = c && keys.map((k) => lineId(k));
    if (ids?.every((id) => c.ids.has(id.slice(5)))) return ids.map((id, i) => ({ clip: `/voices/said/${set}/${id}.m4a?v=${c.version}`, text: i ? "" : text, joined: true }));
  }
  return null;
}
// Letter names ("B, A, G."): Mom's or Dad's own, recorded at angelio.org/admin/sounds, "Letter names" (saved as "name-b"). Six are
// the same as a sound they recorded ("ay" is A). A run of letters is theirs only when one of them has every letter in it.
const NAME_ALSO = { a: "ay", e: "ee", i: "eye", o: "oh", r: "ar", u: "yoo" };
export function nameClips(letters) {
  const want = chosenVoice();
  for (const set of new Set([want, "f", "m"])) {
    if (set.startsWith("v-")) continue; // family friends record lines only
    const ids = letters.map((l) => [`name-${l}`, NAME_ALSO[l]].find((id) => id && lineIndex?.[set]?.[id] != null));
    if (ids.every(Boolean)) return ids.map((id) => `/api/clip?set=${set}&id=${id}&v=${lineIndex[set][id]}`);
  }
  return null;
}
/** The list of recordings (from /api/clips; tests give their own). */
export function setLineIndex(clips) { lineIndex = clips; }
// Two or more capitals in a row, or one that isn't the word "A" or "I"; not T-shirt, O'Brien or an initial.
const NAMES = /(^|[^\p{L}\p{N}'’.-])([A-Z](?:,? [A-Z])+|[B-HJ-Z])(?![\p{L}\p{N}'’-]|\. \p{Lu}\p{Ll})/gu;
const NAME_GAP = 120;
/** A sentence with its letter names as recordings; the words around them stay with the voice. */
function namedPieces(s) {
  const out = [], text = (t) => { t = t.replace(/^[\s,;:.!?]+/, "").trim(); if (/[\p{L}\p{N}]/u.test(t)) out.push({ text: t }); };
  let last = 0;
  for (const m of s.matchAll(NAMES)) {
    const letters = m[2].match(/[A-Z]/g), clips = nameClips(letters.map((l) => l.toLowerCase()));
    if (!clips) continue;
    text(s.slice(last, m.index + m[1].length)); last = m.index + m[0].length;
    clips.forEach((clip, i) => { if (i) out.push({ pause: NAME_GAP }); out.push({ clip, text: letters[i] }); });
  }
  if (!last) return [{ text: s }];
  text(s.slice(last));
  return out;
}
let voicesReady = Promise.resolve([]);
if (typeof fetch !== "undefined" && typeof location !== "undefined" && location.protocol === "https:") {
  const code = local("angelio:code");
  const made = import("/voices/js/host-lines.js").then((h) => setCopies(h.HOST_LINES, h.HOST_VERSION)).catch(() => {});
  voicesReady = fetch("/api/clips", code ? { headers: { "x-angelio-code": code } } : undefined).then((r) => (r.ok ? r.json() : null))
    .then((j) => { if (j?.clips) lineIndex = j.clips; voiceList = j?.voices ?? []; return voiceList; }).catch(() => []).then((v) => made.then(() => v));
}
/** The lists of recordings are here (or too slow to wait for): a line said the moment a game opens waits for them, so it isn't made by the live voice. */
const LISTS_WAIT = 2500;
const listsReady = () => Promise.race([voicesReady, sleep(LISTS_WAIT)]);
/** For tests: what a line waits for before it's said. */
export function setVoicesReady(p) { voicesReady = p; }
/** The people who can read (Mom and Dad, then family and friends who recorded at least one line): [{ id, name, emoji, lines }]. */
export const familyVoices = () => voicesReady.then(() => voiceList.map((v) => (copies[v.id] ? { ...v, lines: Math.max(v.lines, copies[v.id].ids.size) } : v)).filter((v) => v.lines > 0 || v.id === "f" || v.id === "m"));
/** Has someone recorded this exact line (in the chosen voice, else Mom's or Dad's)? */
export const hasLine = (text) => Boolean(lineClip(text));
/** A word sounded out part by part: ["ba", "na", "na"] → "ba · na · na". Said with a clear pause between the parts, or
 * as Mom's or Dad's recording of the whole sound-out when there is one (angelio.org/admin/sounds, "Sound-outs"). */
export const soundOutLine = (parts) => parts.join(" · ");
export const SOUND_OUT_GAP = 450;
// A lesson's own host can read it (PreK Math's bear, cat and others, recorded ahead): fn(sentence) → [{ clip, text } | { pause }] or null.
// Whether Dad or Mom reads the rest; not when the family picked a friend or the robot. A line the host doesn't have is read as always.
let hostLines = null;
export function setHostLines(fn, hello = null) { hostLines = fn; opening = hello; }
let opening = null; // what a host says before its first line to a child, ever ("Hi! I'm Crab …"): fn() → pieces, or null once it has been said
const hosted = () => hostLines && /^[fm]$/.test(chosenVoice());
const hostSays = (sentence) => (hosted() ? hostLines(sentence) : null);
/** fn(sound) → URL of a recording of that sound, or null. */
export function setClips(fn) { clipFor = fn; }
const MARK = /\{\{([^}]+)\}\}/g;
/** The text without {{ }} marks, for showing on screen. */
/** Fetch these sounds now (recordings, or the voice for ones nobody recorded), so they play straight away later. */
export function preloadSounds(sounds) {
  if (typeof fetch === "undefined") return;
  for (const s of sounds) {
    if (!s) continue;
    const url = clipFor(s);
    if (url) fetch(url).catch(() => {});
  }
}
export const unmark = (t) => String(t ?? "").replace(MARK, "$1");

/** Sentence by sentence: a sentence someone recorded (marks and all) plays as it is; the rest as before. */
function pieces(text) {
  const out = [];
  for (const sentence of splitSentences(String(text))) {
    if (!sentence.trim()) continue;
    const host = hostSays(sentence);
    if (host) { out.push(...host); continue; }
    const rec = lineClip(sentence) || lineClip(sentence.replace(/\.$/, "")); // the voice may have added the full stop
    if (rec) out.push({ clip: rec, text: unmark(sentence) }); else out.push(...(countedPieces(sentence) ?? piecesOf(sentence)));
  }
  while (out[out.length - 1]?.pause) out.pop(); // no wait after the last word
  return out;
}
// A sound-out inside a sentence: lowercase parts (or {{sounds}}) joined by " · ", like "ba · na · na".
const SOUND_OUT = /(?:\{\{[^}]+\}\}|\p{Ll}[\p{L}']*)(?: · (?:\{\{[^}]+\}\}|\p{Ll}[\p{L}']*))+/gu;
function piecesOf(text) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(SOUND_OUT)) {
    out.push(...markedPieces(text.slice(last, m.index)));
    last = m.index + m[0].length;
    const rec = lineClip(unmark(m[0]));
    if (rec) out.push({ clip: rec, text: unmark(m[0]) });
    else m[0].split(" · ").forEach((part, i) => { if (i) out.push({ pause: SOUND_OUT_GAP }); out.push(...markedPieces(part)); });
    out.push({ pause: SOUND_OUT_GAP }); // a breath before the rest of the sentence
  }
  out.push(...markedPieces(text.slice(last)));
  return out;
}
function markedPieces(text) {
  const out = [];
  let buf = "", last = 0;
  const flush = () => {
    const t = buf.replace(/^[\s,;:]+/, "").trim();
    buf = "";
    if (!t || !/[\p{L}\p{N}]/u.test(t)) return; // nothing to say (a lone "." between two sounds)
    // One clip per sentence, so stock lines ("Great job!") are made once and reused.
    for (const s of splitSentences(t)) if (s) out.push(...(hostSays(s) ?? namedPieces(s))); // a host reads the words around a sound
  };
  for (const m of text.matchAll(MARK)) {
    buf += text.slice(last, m.index);
    last = m.index + m[0].length;
    const clip = clipFor(m[1]);
    if (clip) { flush(); out.push({ clip, text: m[1] }); } else buf += m[1];
  }
  buf += text.slice(last);
  flush();
  return out;
}

/** The parts of each line with a number, fetched together so they follow each other closely: Map(where the line starts → [object URL] or null if one is missing). */
function joinedClips(list) {
  const out = new Map();
  for (let i = 0; i < list.length; i++) {
    if (!list[i].joined || !list[i].text) continue;
    const clips = [list[i].clip];
    for (let j = i + 1; list[j]?.joined && !list[j].text; j++) clips.push(list[j].clip);
    out.set(i, Promise.all(clips.map((c) => fetch(c).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.blob(); }))).then((bs) => bs.map((b) => URL.createObjectURL(b))).catch(() => null));
  }
  return out;
}
async function playPieces(text, rate, id, server) {
  const hello = player && hosted() ? opening?.() : null, list = [...(hello ? [...hello, { pause: 300 }] : []), ...pieces(text)];
  const whole = player && !hostLines && (lineClip(text) || lineClip(text.replace(/\.$/, ""))); // the whole thing, recorded in one go
  if (whole) { try { await playThrough(whole, rate); return; } catch { /* fall back to the pieces */ } }
  const voice = settings().voice;
  const urls = list.map((p) => (p.clip || p.pause || !server ? null : serverUrl(p.text, voice)));
  const joins = joinedClips(list);
  urls.forEach((u) => u?.catch(() => {}));
  for (let i = 0; i < list.length; i++) {
    if (id !== playId) return;
    const p = list[i];
    if (p.pause) { await sleep(p.pause); continue; }
    if (p.joined && player) { // a line with a number: all its parts, or the usual voice for the whole line
      const got = await joins.get(i);
      if (id !== playId) return;
      if (got === undefined) continue; // part of the line that was just said
      try { if (!got) throw 0; for (const u of got) { if (id !== playId) return; await playThrough(u, rate); } continue; } catch { if (id !== playId) return; if (server) urls[i] = serverUrl(p.text, voice); }
      finally { got?.forEach((u) => URL.revokeObjectURL(u)); }
    }
    if (p.clip && player && !p.joined) {
      try { await playThrough(p.clip, rate, p.host); continue; } catch { if (server) urls[i] = serverUrl(p.text, voice); }
    }
    if (!server) { await speakBrowser(p.text, rate * 0.95, id); continue; }
    let url;
    try { url = await urls[i]; } catch (e) {
      // The server voice stopped answering: the device voice says the rest (recordings still play).
      serverFailedAt = Date.now();
      server = false;
      console.warn("Server voice failed, using the device voice", e);
      i--;
      continue;
    }
    if (id !== playId) return;
    await playThrough(url, rate, Boolean(hostLines));
  }
}

/** The text as the voice will say it: symbols out, "____" → "blank", "9" → "Nine.", a full stop at the end. */
function cleanText(text) {
  let clean = String(text ?? "")
    .replace(/[▲●◡▬♠⎵]/g, "")
    .replace(/_{2,}/g, "blank")
    .replace(/\bpronouns\b/gi, "pro-nouns").replace(/\bpronoun\b/gi, "pro-noun")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "";
  if (/^\d+$/.test(clean)) return `${numberToWords(Number(clean))}.`;
  if (!/\s/.test(clean) && /^[a-z]/.test(clean)) clean = clean[0].toUpperCase() + clean.slice(1); // a lone word sounds warmer as a sentence
  if (!/[.!?]$/.test(clean)) clean += ".";
  return clean;
}

/** Load just the pieces that will be played (recordings, and the voice for the rest). */
const loadPieces = (texts) => Promise.all(texts.flatMap(pieces).map((p) => (p.clip ? fetch(p.clip) : p.text ? serverUrl(p.text, settings().voice) : null)));

/** Load these lines now (numbers a board will count, for example), so saying them later is instant. */
export function warmUp(texts) {
  if (!player) return;
  listsReady().then(useServer).then((ok) => {
    if (!ok) return;
    return loadPieces([...new Set(texts.map(cleanText).filter(Boolean))]).catch(() => {});
  }).catch(() => {});
}
/** Like warmUp, gently: a few at a time after a short wait, and it stops if the server isn't answering. */
export function preload(texts) {
  if (!player || typeof fetch === "undefined") return;
  const queue = [...new Set(texts.map(cleanText).filter(Boolean))];
  let failures = 0;
  const worker = async () => {
    await listsReady();
    while (queue.length && failures < 3) {
      const text = queue.shift();
      if (!isVoiceActive() || !(await useServer())) return;
      try { await loadPieces([text]); } catch { failures++; }
    }
  };
  setTimeout(() => { for (let i = 0; i < 3; i++) worker(); }, 1500);
}

// What's being said now, so a game can wait until the voice is quiet (see whenQuiet).
let lastSpeech = Promise.resolve(), talking = 0;
/** Say text aloud (if read-aloud is on, or force). rate: 0.65 for slowly. Resolves when done. Never throws. */
export function speak(text, opts) {
  if (typeof window !== "undefined") window.__angelioSaid?.(text); // tools/voice-lines.mjs lists the lines to record
  const p = speakNow(text, opts);
  lastSpeech = p;
  talking++; p.finally(() => talking--);
  return p;
}
/** Is a line being said right now? (The game music goes quieter under it.) */
export const isTalking = () => talking > 0;
/** Resolves when the voice has finished, including anything said while waiting. */
export async function whenQuiet() {
  let p;
  do { p = lastSpeech; await p.catch(() => {}); } while (p !== lastSpeech);
}

async function speakNow(raw, { force = false, rate: speed = 1 } = {}) {
  const text = cleanText(raw);
  if (!text || (!isVoiceActive() && !force)) return;
  if (force) {
    cutoffs.reset();
    stop({ count: false });
  } else {
    stop({ count: true });
    if (!isVoiceActive()) return;
    cutoffs.onStart();
  }
  const id = playId;
  await listsReady();
  if (id !== playId) return; // something else was said, or it was stopped, while the lists came
  const rate = (settings().slow ? 0.8 : 1) * speed;
  try {
    if (player && (await useServer())) {
      try {
        await playPieces(text, rate, id, true);
        if (!force && id === playId) cutoffs.onFinish();
        return;
      } catch (e) {
        if (!/play/i.test(String(e?.message)) && e?.name !== "NotAllowedError" && e?.name !== "AbortError") serverFailedAt = Date.now();
        if (id !== playId) return;
        console.warn("Server voice failed, using the device voice", e);
      }
    }
    await playPieces(text, rate, id, false);
    if (!force && id === playId) cutoffs.onFinish();
  } catch (e) { console.warn(e); }
}

if (typeof speechSynthesis !== "undefined") speechSynthesis.getVoices();
/** How a line is split for the voice: [{ text } | { clip } | { pause }]. For tests. */
export const speechPieces = (text) => pieces(text);
