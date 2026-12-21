// Read Together (angelio.org/read-together/): a parent-led fluency page. The parent sits with a child who can already read; sentences,
// paragraphs and little stories show up; the parent listens. When the child is stuck, the parent taps the word: it splits into
// chunks; tapping again plays each chunk's sound, then the whole word. Words tapped come back in later readings.
// No stickers, no scores, no timer. Content: the Studio (/api/content/fluency) or data/fluency.json; words and levels: js/fluency-words.js.
import * as P from "/letters/js/phonics.js";
import { makeLexicon, pieces, sentences, LEVELS, MAX_LEVEL } from "/js/fluency-words.js";
import { cleanFluency, sampleFor } from "/js/fluency-content.js";
import { activeKid, safeBack, faceHtml } from "/js/kids.js";
import * as St from "./state.js";
import * as Snd from "./sound.js";
import { initGamepad } from "/js/gamepad.js";
initGamepad(); // a game controller moves around this page too (kit/gamepad.js: A opens, B goes back)

const app = document.getElementById("app");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const PX = [26, 32, 38, 44, 52, 60]; // text sizes
const GRADE = { 1: "about Kindergarten", 2: "about Kindergarten to 1st", 3: "about 1st grade", 4: "about 1st to 2nd", 5: "about 2nd grade", 6: "about 2nd to 3rd", 7: "about 3rd grade", 8: "about 4th grade", 9: "about 5th grade" };
const STUDIO = new URLSearchParams(location.search).has("studio");
document.getElementById("home").href = safeBack(new URLSearchParams(location.search).get("back"));

let store = null;
try { store = localStorage; } catch { /* blocked: nothing is saved */ }
let st = store ? St.loadState(store) : St.defaultState();
const save = () => { if (store && !STUDIO) St.saveState(store, st); };

let content = { passages: [], words: {}, hearts: {} }, lex = makeLexicon(P);
let view = "start"; // start | levels | read | end | practice
let session = null; // { level, list, i, step, tapped (this reading), all (the whole sitting), read (words read), sheet }
let sel = null; // { key, i } the word that is split open
let fingerAt = 0, notice = "";

// ───────── content ─────────
const CACHE = "angelio:fluency-content";
async function fetchJson(url, ms) {
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), ms);
  try { const r = await fetch(url, { signal: ctrl.signal, cache: "no-cache" }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(t); }
}
async function loadContent() {
  let doc = await fetchJson("/api/content/fluency", 3000);
  if (doc?.passages) { try { localStorage.setItem(CACHE, JSON.stringify(doc)); } catch { /* full */ } }
  else { try { doc = JSON.parse(localStorage.getItem(CACHE) || "null"); } catch { doc = null; } }
  doc ??= await fetchJson("/data/fluency.json", 8000);
  setContent(doc);
}
function setContent(doc) {
  content = cleanFluency(doc, P);
  lex = makeLexicon(P, content);
}

// ───────── words ─────────
/** How to show one word: { kind: "heart" } or { kind: "chunks", parts: [{ t, s, silent }] } or { kind: "plain" }. */
const looks = new Map();
function look(key, level, original) {
  const id = `${key}|${level}|${original}`;
  if (looks.has(id)) return looks.get(id);
  let out = { kind: "plain" };
  try {
    const r = lex.lookup(key, level);
    if (r.kind === "heart") out = { kind: "heart" };
    else if ((r.kind === "chunks" || r.kind === "hard") && r.spec) {
      let at = 0;
      const parts = P.chunks(r.spec, r.syl).map((c) => { const t = original.slice(at, at + c.t.length) || c.t; at += c.t.length; return { ...c, t }; });
      if (parts.map((c) => c.t).join("").toLowerCase() === key.replace(/’/g, "'")) out = { kind: "chunks", parts };
    }
  } catch { /* plain */ }
  looks.set(id, out);
  return out;
}
const soundItems = (key, lk) => {
  const items = [], map = [];
  if (lk.kind === "chunks") lk.parts.forEach((c, ci) => { if (!c.silent) { items.push({ clip: c.s, text: c.s }); map.push(ci); } });
  items.push({ text: key.replace(/'s$/, "’s") }); map.push(-1);
  return { items, map };
};

/** Text → HTML with each word a button; the open word shows its chunks. `scope` keeps indexes apart ("t" the reading, "p" practice). */
function textHtml(text, level, scope = "t", { fin = -1 } = {}) {
  let i = 0;
  return pieces(text).map((p) => {
    if (!p.word) return `<span class="punct">${esc(p.text)}</span>`;
    const idx = i++, lk = look(p.key, level, p.word), open = sel && sel.scope === scope && sel.i === idx;
    const base = `data-i="${idx}" data-k="${esc(p.key)}" data-lv="${level}" data-o="${esc(p.word)}"`;
    if (open && lk.kind === "chunks") {
      return `<span class="w split" ${base} data-sc="${scope}" role="group" aria-label="${esc(p.word)}, in sounds">${lk.parts.map((c, ci) =>
        `<button type="button" class="ch${c.silent ? " silent" : ""}" data-c="${ci}" aria-label="${c.silent ? `quiet ${esc(c.t)}` : `${esc(c.t)}, says ${esc(c.s)}`}">${esc(c.t)}<i class="dot"></i></button>`).join("")}</span>`;
    }
    const cls = `w${lk.kind === "heart" ? " heart" : ""}${open ? " sel" : ""}${idx === fin ? " fin" : ""}`;
    return `<button type="button" class="${cls}" ${base} data-sc="${scope}">${esc(p.word)}${lk.kind === "heart" && open ? `<span class="hrt" aria-hidden="true">❤️</span>` : ""}</button>`;
  }).join("");
}

// ───────── sessions ─────────
const cur = () => session.list[session.i];
function stepsOf(p) {
  const out = [];
  p.pages.forEach((text, page) => { if (st.one) sentences(text).forEach((s, si, all) => out.push({ page, text: s, si, n: all.length })); else out.push({ page, text, si: 0, n: 1 }); });
  if (p.talk?.length) out.push({ page: p.pages.length - 1, text: p.talk.join(" "), si: 0, n: 1, talk: true }); // after the last page
  return out;
}
function startSession(level, carry) {
  const list = St.pickSession(content.passages, st, level);
  session = { level, list, i: 0, step: 0, tapped: new Set(), all: new Set(carry ?? []), read: 0, sheet: false, done: 0 };
  sel = null; fingerAt = 0; view = list.length ? "read" : "start";
  if (!list.length) notice = `There are no readings for Level ${level} yet.`;
  render();
}
function finishReading(complete) {
  const p = cur();
  st = St.recordReading(st, p, session.tapped, { complete });
  if (complete) { session.read += p.pages.join(" ").split(/\s+/).length; session.done++; }
  session.tapped.forEach((w) => session.all.add(w));
  session.tapped = new Set();
  save();
}
function next() {
  const steps = stepsOf(cur());
  sel = null; fingerAt = 0; Snd.stop();
  if (session.step < steps.length - 1) { session.step++; return render(); }
  finishReading(true);
  if (session.i < session.list.length - 1) { session.i++; session.step = 0; return render(); }
  view = "end"; render();
}
function back() {
  if (session.step > 0) { session.step--; sel = null; fingerAt = 0; Snd.stop(); render(); }
}
function finishNow() {
  Snd.stop();
  finishReading(false);
  view = "end"; sel = null; render();
}

// ───────── pictures of the screens ─────────
const who = () => { try { return activeKid(store); } catch { return null; } };
function renderWho() {
  const el = document.getElementById("who"), k = who();
  el.hidden = !k;
  if (k) { el.innerHTML = `<span class="face" style="--kc:${esc(k.color)}" aria-hidden="true">${faceHtml(k.face)}</span>${esc(k.name || "Friend")}`; el.setAttribute("aria-label", `Reading for ${k.name || "Friend"}. Change who is reading`); }
}
const levelOf = (n) => LEVELS.find((l) => l.id === n);

function startHtml() {
  const L = levelOf(st.level), due = St.dueWords(st);
  if (!L || view === "levels") return levelsHtml();
  return `<section class="panel">
    <h2>Ready when you are</h2>
    <p class="note" style="margin-top:0">Sit side by side. Your child reads out loud and you listen. If they get stuck on a word, tap it.</p>
    <div class="level on" style="margin:12px 0">
      <div class="head"><span class="n">${L.id}</span><div><h3>${esc(L.name)}</h3><div class="about">${esc(GRADE[L.id])}</div></div></div>
      <div class="sample">${esc(sampleFor(L.id, content.passages))}</div>
    </div>
    ${notice ? `<p class="err">${esc(notice)}</p>` : ""}
    <div class="actions">
      <button class="btn green big" data-act="begin">Start reading ▶</button>
      <div class="actions two">
        <button class="btn light" data-act="levels">Change level</button>
        ${due.length ? `<button class="btn light" data-act="practice">Practice ${due.length} word${due.length > 1 ? "s" : ""}</button>` : ""}
      </div>
    </div>
  </section>
  <p class="note">Five short readings each time: a sentence, a paragraph and a little story. Words you tap come back in later readings until they feel easy.</p>`;
}
function levelsHtml() {
  return `<p class="lead">Pick a level where your child can read most of the words alone. A little easy is just right.</p>
  <div class="levels">${LEVELS.map((L) => `<article class="level${L.id === st.level ? " on" : ""}">
    <div class="head"><span class="n">${L.id}</span><div><h3>${esc(L.name)}</h3><div class="about">${esc(GRADE[L.id])}</div></div></div>
    <div class="about">${esc(L.about)}</div>
    <div class="q">Can your child read this?</div>
    <div class="sample">${esc(sampleFor(L.id, content.passages) || "…")}</div>
    <button class="btn${L.id === st.level ? " green" : ""}" data-act="level" data-n="${L.id}">${L.id === st.level ? "Keep Level " : "Start at Level "}${L.id}</button>
  </article>`).join("")}</div>
  ${st.level ? `<p class="note"><button class="btn light" data-act="home">← Back</button></p>` : ""}`;
}

function readHtml() {
  const p = cur(), steps = stepsOf(p), s = steps[session.step], L = levelOf(p.level);
  const story = p.pages.length > 1;
  const counts = s.talk ? "Talk it over" : [story ? `Page ${s.page + 1} of ${p.pages.length}` : "", st.one && s.n > 1 ? `Sentence ${s.si + 1} of ${s.n}` : ""].filter(Boolean).join(" · ");
  const last = session.step === steps.length - 1, lastReading = session.i === session.list.length - 1;
  const lk = sel ? look(sel.key, sel.level, sel.o) : null;
  const hint = !sel ? `<span class="tip">Tap a word if they get stuck.</span>`
    : lk.kind === "heart" ? `<button class="btn" data-act="sound">🔊 Say it</button><span class="tip"><b>❤️ We just know this one.</b> Tap again to hear it.</span>`
      : `<button class="btn" data-act="sound">🔊 Sound it out</button><span class="tip">Tap a sound to hear just that one. Tap the word again to hear every sound, then the word.</span>`;
  const sheet = session.sheet ? `<div class="sheet" role="group" aria-label="Settings">
      ${[["one", "One sentence at a time", "Show each sentence on its own."], ["finger", "Reading finger", "A soft highlight you move word by word."], ["roomy", "Roomy lines", "Extra space between lines."]].map(([k, t, d]) =>
        `<div class="opt"><span>${t}<small>${d}</small></span><button class="pill" role="switch" aria-checked="${!!st[k]}" aria-pressed="${!!st[k]}" data-act="opt" data-k="${k}">${st[k] ? "On" : "Off"}</button></div>`).join("")}
      <div class="opt"><span>Level ${L.id}: ${esc(L.name)}<small>Switch any time. Your choice is saved.</small></span>
        <button class="pill" data-act="easier" ${st.level <= 1 ? "disabled" : ""}>Too hard ▼</button><button class="pill" data-act="harder" ${st.level >= MAX_LEVEL ? "disabled" : ""}>Too easy ▲</button></div>
      <div class="opt"><span>All done for now?</span><button class="pill" data-act="finish">Finish</button></div>
    </div>` : "";
  return `<div class="bar">
      <div class="count">Reading ${session.i + 1} of ${session.list.length}<small>${esc(p.title ? `${p.title}${counts ? " · " : ""}` : "")}${esc(counts)}</small></div>
      <button class="pill" data-act="smaller" aria-label="Smaller text" ${st.size <= 0 ? "disabled" : ""}>A−</button>
      <button class="pill" data-act="bigger" aria-label="Bigger text" ${st.size >= St.SIZES - 1 ? "disabled" : ""}>A+</button>
      <button class="pill" data-act="sheet" aria-label="Settings" aria-expanded="${session.sheet}">⚙</button>
    </div>${sheet}
    ${s.talk ? `<section class="card talk" aria-label="Talk it over">
      <button class="hear" data-act="hear" aria-label="Read the questions to me">🔊 Read it to me</button>
      <h2>💬 Talk it over</h2>
      <ol style="--fs:${PX[st.size]}px">${p.talk.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>
    </section>
    <div class="hint"><span class="tip">Ask one at a time and let your child answer first. Looking back at the story is fine.</span></div>`
    : `<section class="card" aria-label="Reading">
      <button class="hear" data-act="hear" aria-label="Read it to me">🔊 Read it to me</button>
      <div class="text${st.roomy ? "" : " tight"}" id="text" style="--fs:${PX[st.size]}px" aria-live="polite">${textHtml(s.text, p.level, "t", { fin: st.finger ? fingerAt : -1 })}</div>
    </section>
    <div class="hint" id="hint" aria-live="polite">${hint}</div>`}
    ${st.finger && !s.talk ? `<div class="fingerbar"><button class="pill" data-act="fback" aria-label="Finger back one word">◀</button><span aria-hidden="true">☝️ finger</span><button class="pill" data-act="fnext" aria-label="Finger forward one word">▶</button></div>` : ""}
    <div class="nav"><button class="btn light" data-act="back" ${session.step === 0 ? "disabled" : ""}>◀ Back</button>
      <button class="btn green" data-act="next">${last ? (lastReading ? "Finish ✓" : "Next reading ▶") : "Next ▶"}</button></div>`;
}

function wordChips(words, level = MAX_LEVEL) {
  return `<div class="chips">${words.map((w) => `<div class="pw" style="--fs:${PX[Math.min(st.size, 3)]}px">${textHtml(w, level, "p:" + w)}</div>`).join("")}</div>`;
}
function endHtml() {
  const words = [...session.all], A = St.advice(session.level, session.read, words.length);
  return `<section class="panel"><h2>Nice reading together</h2>
    <p class="note" style="margin-top:0">${session.done} reading${session.done === 1 ? "" : "s"} today.</p>
    <h2 style="margin-top:16px">Words we practiced today</h2>
    ${words.length ? `<p class="note" style="margin-top:0">Tap a word to see its sounds. Tap again to hear it. These words will come back in later readings.</p>${wordChips(words)}`
      : `<p class="words-empty">No stuck words today. Smooth reading!</p>`}
    ${A ? `<div class="advice"><span>${esc(A.text)}</span><button class="btn light" data-act="level" data-n="${A.to}">${A.to > session.level ? "Level up ▲" : "Easier level ▼"}</button></div>` : ""}
  </section>
  <div class="actions two"><button class="btn green" data-act="again">Read some more</button><button class="btn light" data-act="home">All done</button></div>`;
}
function practiceHtml() {
  const words = St.dueWords(st);
  return `<section class="panel"><h2>Words to practice</h2>
    ${words.length ? `<p class="note" style="margin-top:0">Tap a word to see its sounds. Tap again to hear it.</p>${wordChips(words)}` : `<p class="words-empty">Nothing to practice right now.</p>`}
  </section><div class="actions two"><button class="btn green" data-act="begin">Start reading ▶</button><button class="btn light" data-act="home">← Back</button></div>`;
}

function render() {
  Snd.stop();
  if (view === "read" && session) app.innerHTML = readHtml();
  else if (view === "end" && session) app.innerHTML = endHtml();
  else if (view === "practice") app.innerHTML = practiceHtml();
  else app.innerHTML = startHtml();
  window.scrollTo({ top: 0 });
}
/** Redraw just the text and the hint (a word opened or closed), without jumping the page. */
function redrawText() {
  const s = view === "read" ? stepsOf(cur())[session.step] : null;
  if (s && !s.talk) {
    const p = cur();
    document.getElementById("text").innerHTML = textHtml(s.text, p.level, "t", { fin: st.finger ? fingerAt : -1 });
    const lk = sel ? look(sel.key, sel.level, sel.o) : null;
    document.getElementById("hint").innerHTML = !sel ? `<span class="tip">Tap a word if they get stuck.</span>`
      : lk.kind === "heart" ? `<button class="btn" data-act="sound">🔊 Say it</button><span class="tip"><b>❤️ We just know this one.</b> Tap again to hear it.</span>`
        : `<button class="btn" data-act="sound">🔊 Sound it out</button><span class="tip">Tap a sound to hear just that one. Tap the word again to hear every sound, then the word.</span>`;
  } else render();
}

// ───────── taps ─────────
function playWord(el) {
  const key = el.dataset.k, lk = look(key, Number(el.dataset.lv), el.dataset.o), { items, map } = soundItems(key, lk);
  const box = el.closest(".w") ?? el;
  Snd.sequence(items, (n) => {
    box.querySelectorAll(".ch.on").forEach((c) => c.classList.remove("on"));
    if (map[n] >= 0) box.querySelector(`.ch[data-c="${map[n]}"]`)?.classList.add("on");
  }, 160).then(() => box.querySelectorAll(".ch.on").forEach((c) => c.classList.remove("on")));
}
app.addEventListener("click", (e) => {
  const t = e.target;
  const ch = t.closest(".ch");
  if (ch) { // one sound
    const w = ch.closest(".w"), lk = look(w.dataset.k, Number(w.dataset.lv), w.dataset.o), c = lk.parts[Number(ch.dataset.c)];
    if (c && !c.silent) { ch.classList.add("on"); Snd.sequence([{ clip: c.s, text: c.s }]).then(() => ch.classList.remove("on")); }
    return;
  }
  const w = t.closest(".w");
  if (w) {
    const idx = Number(w.dataset.i), scope = w.dataset.sc;
    const isOpen = sel && sel.scope === scope && sel.i === idx;
    if (isOpen) return playWord(w); // tapped again
    sel = { scope, i: idx, key: w.dataset.k, level: Number(w.dataset.lv), o: w.dataset.o };
    if (scope === "t" && session) { session.tapped.add(w.dataset.k.toLowerCase()); }
    Snd.stop();
    return redrawText();
  }
  const b = t.closest("[data-act]");
  if (!b) { if (sel && t.closest(".card")) { sel = null; redrawText(); } return; }
  act(b.dataset.act, b);
});
function act(a, b) {
  switch (a) {
    case "begin": return startSession(st.level);
    case "again": return startSession(st.level);
    case "levels": view = "levels"; return render();
    case "home": view = "start"; sel = null; session = null; return render();
    case "practice": view = "practice"; sel = null; return render();
    case "level": { const n = Number(b.dataset.n); st.level = n; save(); notice = ""; return session && view === "end" ? startSession(n, session.all) : startSession(n); }
    case "next": return next();
    case "back": return back();
    case "finish": return finishNow();
    case "sheet": session.sheet = !session.sheet; return render();
    case "smaller": st.size = Math.max(0, st.size - 1); save(); return render();
    case "bigger": st.size = Math.min(St.SIZES - 1, st.size + 1); save(); return render();
    case "opt": { const k = b.dataset.k; st[k] = !st[k]; if (k === "one") session.step = 0; save(); fingerAt = 0; return render(); }
    case "easier": if (st.level > 1) { st.level--; save(); return startSession(st.level, session?.all); } return;
    case "harder": if (st.level < MAX_LEVEL) { st.level++; save(); return startSession(st.level, session?.all); } return;
    case "fnext": case "fback": {
      const n = pieces(stepsOf(cur())[session.step].text).filter((x) => x.word).length;
      fingerAt = Math.max(0, Math.min(n - 1, fingerAt + (a === "fnext" ? 1 : -1)));
      return redrawText();
    }
    case "hear": return void Snd.sequence([{ text: stepsOf(cur())[session.step].text }]);
    case "sound": {
      if (!sel) return;
      const el = app.querySelector(`.w[data-sc="${CSS.escape(sel.scope)}"][data-i="${sel.i}"]`);
      return el && playWord(el);
    }
  }
}

// ───────── the Studio's preview: one passage, nothing saved ─────────
if (STUDIO) {
  addEventListener("message", (e) => {
    if (e.origin !== location.origin || e.data?.type !== "studio") return;
    const { doc, id } = e.data;
    try {
      const clean = cleanFluency({ ...doc, passages: doc.passages.map((p) => ({ ...p, hidden: false })) }, P);
      content = clean; lex = makeLexicon(P, clean); looks.clear();
      const p = clean.passages.find((x) => x.id === id);
      st = { ...St.defaultState(), level: p?.level ?? 1 };
      if (!p) { app.innerHTML = `<p class="note">This reading isn't ready to show yet. Fix what's listed on the left.</p>`; return; }
      session = { level: p.level, list: [p], i: 0, step: 0, tapped: new Set(), all: new Set(), read: 0, sheet: false, done: 0 };
      view = "read"; sel = null; render();
    } catch { app.innerHTML = `<p class="note">Couldn't show this one.</p>`; }
  });
  parent.postMessage({ type: "fluency-ready" }, location.origin);
} else {
  renderWho();
  Snd.loadClips();
  await loadContent();
  render();
}
