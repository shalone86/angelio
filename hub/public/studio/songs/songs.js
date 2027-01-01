// The Studio's Song Maker: he types the words, taps the notes, and the song is a sing-along in Bell Tower's Songbook and on
// Watch & Sing. The rules (few notes, syllables, repeating, MIDI) are in /js/song-maker.js; this is the page.
// Every change is kept on this device right away; Save sends the song to the Studio (/api/admin/studio/songs).
import * as M from "/js/song-maker.js";
import { chordColor, parseChord } from "/js/leadsheet.js";
import { HYMNS, DRAFTS } from "/belltower/js/hymns.js";
import { PREVIEW, PREVIEW_ID } from "/belltower/js/songs.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = {
  get: (k, d = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const end = (a) => a[a.length - 1]; // (old iPads have no .at)
const copy = (x) => JSON.parse(JSON.stringify(x));
let key = ""; try { key = localStorage.getItem("angelio:admin") || ""; } catch { /* asked for when saving */ }

// ── what he's working on ──
const KEEP = "angelio:song-maker"; // { cur, drafts: { id: { song, base } }, splits }: songs with changes not saved yet
const kept = { cur: null, drafts: {}, splits: {}, ...store.get(KEEP, {}) };
let saved = { songs: [], splits: {} };  // the Studio's list, once loaded
const learned = M.splitsFrom(HYMNS);    // how the Songbook's own words are divided
const splits = () => ({ ...learned, ...saved.splits, ...kept.splits });
let song = null, base = "";             // base: the saved time of the copy he opened ("" = never saved)
let at = { p: 0, l: 0 }, cur = 0;       // the line he's on, and where the next note goes
let picked = false;                     // a note he tapped: the notes and lengths change that one
let len = 1, clip = null, sel = null;   // the length for the next note; copied notes; [from, to] while choosing what to copy
let sung = {}, undo = [];
let chording = false;                   // 🎸 on: the note bar shows chords, and they go on the note he taps

const say = (msg, bad = false) => { $("status").textContent = msg; $("status").classList.toggle("bad", bad); };
const lineAt = () => song.parts[at.p]?.lines?.[at.l] ?? null;
const setLine = (l) => { song.parts[at.p].lines[at.l] = l; };
const firstWaiting = (l) => { const i = l.notes.findIndex((n) => n.d === "?"); return i < 0 ? l.notes.length : i; };
function mark() { undo.push(JSON.stringify({ song, at, cur })); if (undo.length > 80) undo.shift(); }
function keep() {
  kept.drafts[song.id] = { song, base }; kept.cur = song.id;
  if (!store.set(KEEP, kept)) say("This device couldn't keep the change. Press Save so it isn't lost.", true);
}
/** Do one change: remember the old song for Undo, keep the new one, draw it. */
function change(fn) { stopPlay(); mark(); fn(); keep(); draw(); }
$("undo").onclick = () => { const u = undo.pop(); if (!u) return; stopPlay(); const o = JSON.parse(u); song = o.song; at = o.at; cur = o.cur; picked = false; sel = null; keep(); draw(); };

function open(s, b) {
  stopPlay(); song = copy(s); base = b; undo = []; picked = false; sel = null;
  at = { p: Math.max(0, song.parts.findIndex((p) => p.lines?.length)), l: 0 };
  cur = lineAt() ? firstWaiting(lineAt()) : 0;
  kept.cur = song.id; store.set(KEEP, kept); say(""); draw(); scrollTo(0, 0);
}
const openId = (id) => { const d = kept.drafts[id]; if (d) return open(d.song, d.base); const s = saved.songs.find((x) => x.id === id); if (s) open(s, s.saved); };

// ── drawing the song ──
const ink = (d) => ([1, 2].includes(((d % 7) + 7) % 7) ? "#1f1606" : "#fff"); // dark words on orange and yellow
const paint = (d) => `--c:${M.colorOf(d)};--t:${ink(d)}`;
const lenName = (b) => ({ 0.25: "¼", 0.5: "½", 0.75: "¾", 1.5: "1½" })[b] ?? String(b);
function noteHtml(n, i, on, withChords) {
  const word = n.s === "_" ? (n.d === null ? "" : "—") : n.s || "·", long = n.b === 1 ? "" : ` ${lenName(n.b)}`;
  const cls = ["n", n.d === null ? "rest" : n.d === "?" ? "wait" : song.pads.includes(n.d) ? "" : "off", on && !sel && i === cur ? "cur" : "", on && sel && i >= sel[0] && i <= sel[1] ? "sel" : ""].filter(Boolean).join(" ");
  const up = M.isNote(n) ? song.pads.indexOf(M.nearest(song.pads, n.d)) * 5 : 0;
  const c = n.c ? M.chordIn(n.c, song.key) : "";
  return `<button type="button" class="${cls}" data-n="${i}" style="width:${Math.round(30 + 14 * Math.min(4, n.b))}px">${withChords ? `<em${c ? ` style="background:${chordColor(c)}"` : ""}>${esc(c)}</em>` : ""}<b style="margin-bottom:${up}px;${M.isNote(n) ? paint(n.d) : ""}">${n.d === null ? "rest" : n.d === "?" ? "?" : M.tokenOf(n.d)}${long}</b><i>${esc(word)}</i></button>`;
}
const stripHtml = (l, on) => (l.notes.length ? l.notes.map((n, i) => noteHtml(n, i, on, chording || l.notes.some((x) => x.c))).join("") + (on && !sel ? `<button type="button" class="n end${cur >= l.notes.length ? " cur" : ""}" data-n="${l.notes.length}" aria-label="Add at the end"><b>+</b><i></i></button>` : "")
  : `<span class="empty">${on ? "Type the words, then tap the notes below. Or tap the notes first." : "Empty line. Tap to write."}</span>`);
const hintHtml = (l) => M.hints(l).map((h) => `<p class="hint">💡 ${h}</p>`).join("");
function lineHtml(l, p, i) {
  const on = p === at.p && i === at.l;
  return `<div class="line${on ? " on" : ""}" data-p="${p}" data-l="${i}">
    <div class="linetop"><span class="who">${i + 1} · ${M.WHO[l.who]}</span><button type="button" class="ib" data-do="play" aria-label="Play this line">▶</button></div>
    ${on ? `<div class="wordrow"><input class="words" data-words placeholder="Type the words" value="${esc(M.plainWords(l))}" autocomplete="off" enterkeyhint="done" aria-label="Words">
      <button type="button" class="ib" data-do="split" aria-label="Fix how words are divided" title="Fix how words are divided">✂️</button></div>` : ""}
    <div class="strip2" data-strip>${stripHtml(l, on)}</div>
    <div data-hints>${hintHtml(l)}</div>
    ${on ? `<div class="acts">
      <span class="note">🔁 Repeat this line:</span>
      <div class="btns"><button type="button" class="pillb" data-again="same">Same</button><button type="button" class="pillb" data-again="tune">New words</button><button type="button" class="pillb" data-again="words">New tune</button></div>
      <div class="btns" role="group" aria-label="Who sings">${Object.entries(M.WHO).map(([k, t]) => `<button type="button" class="pillb" data-who="${k}" aria-pressed="${l.who === k}">${t}</button>`).join("")}</div>
      <div class="btns"><button type="button" class="pillb" data-do="up" aria-label="Move the line up">↑</button><button type="button" class="pillb" data-do="down" aria-label="Move the line down">↓</button><span class="grow"></span><button type="button" class="pillb danger" data-do="cut">Delete line</button></div>
    </div>` : ""}</div>`;
}
function draw() {
  if (document.activeElement !== $("title")) $("title").value = song.title;
  $("undo").disabled = !undo.length;
  const pre = M.PRESETS.find((x) => x.pads.join() === song.pads.join());
  $("padsBtn").textContent = `🎵 ${pre?.label ?? `${song.pads.length} notes`}`;
  $("speedBtn").textContent = `⏱️ ${M.SPEEDS.find((x) => x.bpm === song.bpm)?.label ?? `${song.bpm} beats`}`;
  $("seasonBtn").textContent = `📅 ${M.SEASONS.find(([k]) => k === song.season)[1]}`;
  $("chordBtn").setAttribute("aria-pressed", chording);
  const off = M.offPads(song);
  $("fit").hidden = !off;
  if (off) $("fit").innerHTML = `<span>${off} ${off === 1 ? "note isn't" : "notes aren't"} in your ${song.pads.length} notes.</span><button type="button" class="pillb" id="fitGo">Move to the nearest</button>`;
  $("song").innerHTML = song.parts.map((p, pi) => {
    if (p.repeat) return `<section class="part"><div class="linked"><span>🔁 ${esc(song.parts.find((x) => x.id === p.repeat)?.name)} again</span><button type="button" class="ib" data-part="${pi}" aria-label="Move or remove">⋯</button></div></section>`;
    return `<section class="part"><div class="parthead"><input data-name="${pi}" value="${esc(p.name)}" maxlength="30" aria-label="Name of this part" autocomplete="off"><button type="button" class="pillb" data-part="${pi}">🔁 Repeat…</button></div>
      ${p.lines.map((l, i) => lineHtml(l, pi, i)).join("")}<button type="button" class="pillb" data-add="${pi}">+ Line</button></section>`;
  }).join("");
  const chorus = song.parts.find((p) => p.lines && /chorus/i.test(p.name));
  $("addParts").innerHTML = `<button type="button" class="pillb" data-new="Verse">+ Verse</button>${chorus ? `<button type="button" class="pillb" data-link="${chorus.id}">🔁 ${esc(chorus.name)} again</button>` : `<button type="button" class="pillb" data-new="Chorus">+ Chorus</button>`}`;
  drawFinish(); drawDock();
}
function drawFinish() {
  const no = M.problems(song), rec = sung[song.id];
  $("finish").innerHTML = `<div class="row"><button type="button" class="pillb" id="tryIt">🎤 Try it as a sing-along</button><button type="button" class="pillb" id="leadSheet">📄 Lead sheet</button></div>
    ${song.live ? `<b>🌐 On the site</b><p class="note">On the Sing page, in the Songbook and on Watch. Press Save after a change and it shows there too.</p>
      <div class="row"><a class="pillb" href="/belltower/?from=studio#/songs/${song.id}" style="text-decoration:none">Open it ↗</a><a class="pillb" href="/studio/hymns/?song=${song.id}" style="text-decoration:none">🎙️ Record my voice</a><button type="button" class="pillb danger" id="offSite">Take it off</button></div>`
    : no.length ? "" : `<button type="button" class="btn primary big" id="onSite">🌐 Put it on the site</button>`}
    ${rec ? `<p class="note">You recorded your voice for this one. If the tune, words or speed change, record it again.</p>` : ""}
    ${no.length ? `<span class="note">${song.live ? "Fix these before you save:" : "Before it can go on the site:"}</span><ul class="problems">${no.slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join("")}${no.length > 6 ? `<li>and ${no.length - 6} more</li>` : ""}</ul>` : ""}`;
}
function drawDock() {
  const l = lineAt(), n = picked && l ? l.notes[cur] : null, b = n && n.d !== "?" ? n.b : len;
  if (chording && !live) {
    const has = l?.notes[cur]?.c ?? "", any = song.parts.some((p) => p.lines?.some((x) => x.notes.some((y) => y.c)));
    $("tools").innerHTML = `<button type="button" data-ct="guess"><small>Guess line</small></button><button type="button" data-ct="all"><small>${any ? "Guess all" : "Guess song"}</small></button><button type="button" data-ct="key"><small>Key: ${song.key ?? "C"}</small></button><button type="button" data-ct="beats"><small>${song.beats === 3 ? 3 : 4} beats</small></button><button type="button" data-ct="done"><small>Done</small></button>`;
    $("pads").dataset.now = ""; $("pads").classList.add("chords");
    const own = has && !M.CHORDS.includes(has) ? has : "";
    $("pads").innerHTML = M.CHORDS.map((c) => { const n = M.chordIn(c, song.key); return `<button type="button" data-chord="${c}" aria-pressed="${c === has}" style="background:${chordColor(n)}">${n}</button>`; }).join("")
      + `<button type="button" class="none" data-ct="other" aria-pressed="${!!own}">${own ? esc(M.chordIn(own, song.key)) : "Other"}</button><button type="button" class="none" data-chord="" aria-label="No chord here">✕</button>`;
    $("clip").hidden = true; return;
  }
  $("pads").classList.remove("chords");
  $("tools").innerHTML = live ? `<button type="button" class="rec" data-t="live">■ Stop</button>`
    : M.LENGTHS.map((x) => `<button type="button" data-len="${x}" aria-pressed="${x === b}" aria-label="${x} beats">${lenName(x)}</button>`).join("")
    + `<button type="button" data-t="rest"><small>rest</small></button><button type="button" data-t="hold" aria-label="Another note on the same word"><small>hold</small></button><button type="button" data-t="del" aria-label="Delete the note">⌫</button><button type="button" data-t="copy" aria-pressed="${!!sel}" aria-label="Copy notes"><small>copy</small></button><button type="button" data-t="live" aria-label="Play it in time"><small>live</small></button>`;
  if ($("pads").dataset.now !== song.pads.join()) { // only when they change: a finger may be on one
    $("pads").dataset.now = song.pads.join();
    $("pads").innerHTML = song.pads.map((d) => `<button type="button" data-d="${d}" style="${paint(d)}">${M.tokenOf(d)}</button>`).join("");
  }
  $("clip").hidden = !(sel || clip);
  $("clip").innerHTML = sel ? `<span>Tap the first and last notes to copy, or copy the whole line.</span><button type="button" class="pillb" data-t="copyGo">✓ Copy ${sel[1] - sel[0] + 1} ${sel[1] === sel[0] ? "note" : "notes"}</button><button type="button" class="pillb" data-t="copy">Cancel</button>`
    : clip ? `Paste: <button type="button" class="pillb" data-paste="same">Both</button><button type="button" class="pillb" data-paste="tune">Tune</button><button type="button" class="pillb" data-paste="words">Words</button><button type="button" class="pillb" data-t="clipX" aria-label="Forget the copy">✕</button>` : "";
}
const lineEl = (p = at.p, l = at.l) => document.querySelector(`.line[data-p="${p}"][data-l="${l}"]`);
const showLine = () => lineEl()?.scrollIntoView({ block: "nearest", behavior: "smooth" });

// ── putting notes in ──
function put(d) {
  if (chording) return; // a keyboard key while he does the chords: heard, not written
  const l = lineAt();
  if (!l) return say("Tap a line first.");
  if (l.notes.length >= M.MAX_NOTES && cur >= l.notes.length) return say("That's a long line. Start a new one.");
  change(() => {
    const n = l.notes[cur], fixing = picked && M.isNote(n);
    if (n && n.d !== null) { l.notes[cur] = { ...n, d, b: M.isNote(n) ? n.b : len }; } else { l.notes.splice(cur, 0, { d, b: len, s: "" }); }
    delete l.eb;
    if (!fixing) { cur++; picked = false; const w = l.notes.findIndex((x, i) => i >= cur && x.d === "?"); cur = w >= 0 ? w : cur; }
  });
}
function tool(t) {
  if (t === "live") return live ? endLive() : startLive();
  if (t === "clipX") { clip = null; return drawDock(); }
  const l = lineAt();
  if (!l) return;
  if (t === "copy") { sel = sel || !l.notes.length ? null : [0, l.notes.length - 1]; picked = false; return draw(); }
  if (t === "copyGo") { clip = copy(l.notes.slice(sel[0], sel[1] + 1)); sel = null; cur = l.notes.length; draw(); return say("Copied. Tap a line, tap where it goes, then paste."); }
  if (t === "rest") return change(() => { l.notes.splice(cur, 0, { d: null, b: len, s: "_" }); cur++; picked = false; delete l.eb; });
  const i = picked ? cur : cur - 1, n = l.notes[i];
  if (!n) return;
  if (t === "hold") return change(() => {
    if (M.isNote(n) && (n.s === "" || (n.s === "_" && picked))) n.s = n.s ? "" : "_";
    else { l.notes.splice(i + 1, 0, { d: "?", b: 1, s: "_" }); cur = i + 1; picked = false; }
    delete l.eb;
  });
  if (t === "del") return change(() => {
    if (M.isNote(n) && n.s && n.s !== "_") { n.d = "?"; n.b = 1; cur = i; } // the word stays and waits for another note
    else if (n.d === "?" && n.s !== "_") cur = i;                           // words are changed in the words box
    else { l.notes.splice(i, 1); cur = i; }
    picked = false; delete l.eb;
  });
}
$("tools").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.ct) return chordTool(b.dataset.ct);
  if (b.dataset.t) return tool(b.dataset.t);
  const x = Number(b.dataset.len), n = picked ? lineAt()?.notes[cur] : null;
  len = x;
  if (n && n.d !== "?") change(() => { n.b = x; delete lineAt().eb; }); else drawDock();
});
$("clip").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b?.dataset.t) return tool(b.dataset.t);
  if (!b?.dataset.paste || !lineAt()) return;
  change(() => { const l = M.paste(lineAt(), Math.min(cur, lineAt().notes.length), clip, b.dataset.paste); l.notes = l.notes.slice(0, M.MAX_NOTES); setLine(l); cur = b.dataset.paste === "same" ? Math.min(cur + clip.length, l.notes.length) : firstWaiting(l); picked = false; });
});
$("pads").addEventListener("pointerdown", (e) => { const b = e.target.closest("button"); if (!b || chording) return; e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add("down"); down(Number(b.dataset.d)); });
for (const t of ["pointerup", "pointercancel"]) $("pads").addEventListener(t, (e) => { const b = e.target.closest("button"); if (b && !chording) { b.classList.remove("down"); up(Number(b.dataset.d)); } });
$("pads").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && chording) return b.dataset.ct ? chordTool(b.dataset.ct) : putChord(b.dataset.chord); if (b && e.detail === 0) { down(Number(b.dataset.d)); up(Number(b.dataset.d)); } }); // from the keyboard

// ── chords, for the lead sheet: kept as if the song were in C, shown in the key he picks ──
const strum = (c, t, dur, out) => { const x = parseChord(c); if (!x) return; const q = x.quality, minor = /^(m|min)(?!aj)/.test(q); for (const s of [x.root, x.root + (minor || /^(dim|°)/.test(q) ? 3 : 4), x.root + (/^(dim|°)/.test(q) ? 6 : 7)]) tone(130.81 * 2 ** (s / 12), t, dur, out, 0.09); };
/** The note a chord goes on: the one he tapped, or the first. */
const chordSpot = () => { const l = lineAt(); return l?.notes[cur] && l.notes[cur].d !== null ? cur : l?.notes.findIndex((n) => n.d !== null) ?? -1; };
function putChord(c) {
  const i = chordSpot();
  if (i < 0) return say("Tap a note first, then its chord.");
  change(() => { const n = lineAt().notes[i]; cur = i; picked = true; if (c) n.c = c; else delete n.c; });
  if (c) { sound(); strum(c, ac.currentTime + 0.01, 0.9); }
}
function setChording(on) { if (live) endLive(); stopPlay(); chording = on; sel = null; if (on) { const i = chordSpot(); if (i >= 0) { cur = i; picked = true; } } else picked = false; draw(); say(on ? "Tap a note, then its chord. Or let it guess, and change what you like." : ""); if (on) showLine(); }
function chordTool(t) {
  if (t === "done") return setChording(false);
  if (t === "guess" || t === "all") {
    const lines = t === "all" ? song.parts.flatMap((p) => p.lines ?? []) : [lineAt()];
    if (!lines.some((l) => l?.notes.some(M.isNote))) return say("Put in the notes first, then it can guess the chords.");
    if (lines.some((l) => l?.notes.some((n) => n.c)) && !confirm(t === "all" ? "Replace the chords in the whole song?" : "Replace the chords on this line?")) return;
    change(() => { for (const p of song.parts) if (p.lines) p.lines = p.lines.map((l) => (lines.includes(l) && l.notes.some(M.isNote) ? M.suggestChords(l, song.beats) : l)); });
    return say("That's a first guess. Tap a note to change its chord.");
  }
  if (t === "beats") return change(() => { song.beats = song.beats === 3 ? 4 : 3; });
  if (t === "key") return show(`<h2>Lead sheet key</h2><p class="note">For the chords and the printed notes. The sing-along stays where it is.</p><div class="own keys">${M.KEYS.map((k) => `<button type="button" data-key="${k}" aria-pressed="${k === (song.key ?? "C")}" style="--c:${chordColor(k)};--t:#fff">${k}</button>`).join("")}</div>`, (b) => { sheet.close(); change(() => { song.key = b.dataset.key; }); });
  if (t === "other") {
    const i = chordSpot();
    if (i < 0) return say("Tap a note first, then its chord.");
    show(`<h2>Another chord</h2><p class="note" id="chordMsg">Type it in the key of ${song.key ?? "C"}, like G7, Dm7 or F/C.</p><input class="field" id="chordIn" value="${esc(M.chordIn(lineAt().notes[i].c ?? "", song.key))}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="10" aria-label="Chord"><button type="button" class="btn primary" id="chordGo">Done</button>`, () => {
      const v = $("chordIn").value.trim().replace(/^[a-g]/, (x) => x.toUpperCase());
      if (v && !M.okChord(v)) { $("chordMsg").textContent = "I can't read that one. Try something like G7, Dm7 or F/C."; $("chordMsg").classList.add("bad"); return; }
      sheet.close(); putChord(v && M.chordFrom(v, song.key));
    });
    $("chordIn").onkeydown = (e) => { if (e.key === "Enter") $("chordGo").click(); };
    $("chordIn").focus();
  }
}
$("chordBtn").onclick = () => setChording(!chording);

// ── the song: tapping lines, words, repeats ──
$("song").addEventListener("click", (e) => {
  const t = e.target, card = t.closest(".line");
  const add = t.closest("[data-add]"), part = t.closest("[data-part]");
  if (part) return partSheet(Number(part.dataset.part));
  if (add) { const p = Number(add.dataset.add), ls = song.parts[p].lines; if (ls.length >= M.MAX_LINES) return; change(() => { ls.push(M.emptyLine(nextWho(end(ls)))); at = { p, l: ls.length - 1 }; cur = 0; picked = false; sel = null; }); return focusWords(); }
  if (!card) return;
  const p = Number(card.dataset.p), l = Number(card.dataset.l), doIt = t.closest("[data-do]")?.dataset.do, note = t.closest("[data-n]");
  if (doIt === "play") return playing ? stopPlay() : play([{ p, l }]);
  if (p !== at.p || l !== at.l) { // another line: go there first
    at = { p, l }; sel = null;
    const ln = lineAt();
    cur = note && ln.notes[Number(note.dataset.n)] ? Number(note.dataset.n) : firstWaiting(ln);
    picked = !!note && cur < ln.notes.length; draw(); hear(ln.notes[cur]); return showLine();
  }
  if (note) {
    const i = Number(note.dataset.n), n = lineAt().notes[i];
    if (sel) { if (n) { sel = sel.fresh ? Object.assign([Math.min(sel[0], i), Math.max(sel[0], i)], {}) : Object.assign([i, i], { fresh: true }); draw(); } return; }
    cur = i; picked = !!n; draw(); return hear(n);
  }
  const who = t.closest("[data-who]"), ag = t.closest("[data-again]"), ls = song.parts[p].lines;
  if (who) return change(() => { ls[l].who = who.dataset.who; delete ls[l].eb; });
  if (ag) { change(() => { ls.splice(l + 1, 0, M.again(ls[l], ag.dataset.again)); at = { p, l: l + 1 }; cur = firstWaiting(lineAt()); picked = false; sel = null; }); showLine(); return ag.dataset.again === "tune" ? focusWords() : undefined; }
  if (doIt === "split") return splitSheet();
  if (doIt === "cut") return change(() => { ls.splice(l, 1); if (!ls.length) ls.push(M.emptyLine()); at.l = Math.min(l, ls.length - 1); cur = firstWaiting(lineAt()); picked = false; sel = null; });
  const to = doIt === "up" ? l - 1 : doIt === "down" ? l + 1 : -1;
  if (to >= 0 && to < ls.length) { change(() => { [ls[l], ls[to]] = [ls[to], ls[l]]; at.l = to; }); showLine(); }
});
/** After a leader's line come the kids, and after the kids the leader; anything else goes on as it was. */
const nextWho = (l) => ({ call: "answer", answer: "call" })[l?.who] ?? l?.who ?? "echo";
const focusWords = () => { const w = lineEl()?.querySelector("[data-words]"); w?.focus(); };
let typed = false, bar = 0;
document.addEventListener("focusin", (e) => { if (e.target.matches("input:not([type=file])")) { clearTimeout(bar); document.body.classList.add("typing"); typed = false; } });
// The note bar comes back a moment after he leaves a box: at once, it would slide under the finger that is tapping a button.
document.addEventListener("focusout", () => { clearTimeout(bar); bar = setTimeout(() => document.body.classList.remove("typing"), 250); });
$("song").addEventListener("input", (e) => {
  if (!typed) { mark(); typed = true; $("undo").disabled = false; }
  if (e.target.dataset.name) { song.parts[e.target.dataset.name].name = e.target.value; return keep(); }
  if (!e.target.matches("[data-words]")) return;
  const l = M.setWords(lineAt(), M.toSyllables(e.target.value, splits()).slice(0, M.MAX_NOTES));
  setLine(l); cur = firstWaiting(l); picked = false; sel = null; keep();
  const el = lineEl(); // only the notes are drawn again: he's still typing in the box
  el.querySelector("[data-strip]").innerHTML = stripHtml(l, true); el.querySelector("[data-hints]").innerHTML = hintHtml(l);
  drawFinish(); drawDock();
});
$("song").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
$("title").addEventListener("input", () => { if (!typed) { mark(); typed = true; } song.title = $("title").value; $("undo").disabled = false; keep(); drawFinish(); });
$("title").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.target.blur(); if (lineAt() && !lineAt().notes.length) focusWords(); } });
$("addParts").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || song.parts.length >= 20) return;
  if (b.dataset.link) return change(() => { song.parts.push({ id: M.newPart("").id, repeat: b.dataset.link }); });
  change(() => { const last = end(end(song.parts.filter((p) => p.lines))?.lines ?? []); song.parts.push(M.newPart(b.dataset.new, last?.who === "answer" ? "call" : last?.who)); at = { p: song.parts.length - 1, l: 0 }; cur = 0; picked = false; sel = null; });
  focusWords();
});
$("fit").addEventListener("click", (e) => { if (e.target.id === "fitGo") change(() => { song = M.fitToPads(song); }); });

// ── sheets ──
const sheet = $("sheet");
function show(html, on) { $("sheetIn").innerHTML = html; $("sheetIn").onclick = (e) => { const b = e.target.closest("button"); if (b) on(b); }; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
sheet.addEventListener("close", () => document.body.classList.remove("typing"));
const dots = (pads) => `<span class="dots">${pads.map((d) => `<i style="${paint(d)}"></i>`).join("")}</span>`;

$("padsBtn").onclick = () => {
  const html = () => `<h2>Which notes?</h2><p class="note">The song can only use these, so it stays easy to sing.</p>
    ${M.PRESETS.map((x) => `<button type="button" class="opt" data-pre="${x.id}" aria-pressed="${x.pads.join() === song.pads.join()}"><span>${x.label}<small>${x.hint}</small></span>${dots(x.pads)}</button>`).join("")}
    <h3>Or pick your own (up to ${M.MAX_PADS})</h3><div class="own">${Array.from({ length: M.HIGH - M.LOW + 1 }, (_, i) => i + M.LOW).map((d) => `<button type="button" data-own="${d}" aria-pressed="${song.pads.includes(d)}" style="${paint(d)}">${M.tokenOf(d)}</button>`).join("")}</div>
    <button type="button" class="btn primary" data-ok>Done</button>`;
  const on = (b) => {
    if ("ok" in b.dataset) return sheet.close();
    if (b.dataset.pre) { change(() => { song.pads = [...M.PRESETS.find((x) => x.id === b.dataset.pre).pads]; }); return sheet.close(); }
    const d = Number(b.dataset.own), has = song.pads.includes(d);
    if (has ? song.pads.length <= 2 : song.pads.length >= M.MAX_PADS) return;
    change(() => { song.pads = has ? song.pads.filter((x) => x !== d) : [...song.pads, d].sort((x, y) => x - y); });
    show(html(), on);
  };
  show(html(), on);
};
$("speedBtn").onclick = () => show(`<h2>How fast?</h2>${M.SPEEDS.map((x) => `<button type="button" class="opt" data-bpm="${x.bpm}" aria-pressed="${x.bpm === song.bpm}"><span>${x.label}</span><small>${x.bpm} beats a minute</small></button>`).join("")}
  <div class="row"><button type="button" class="pillb" data-step="-4">− slower</button><b>${song.bpm}</b><button type="button" class="pillb" data-step="4">+ faster</button></div>`, (b) => {
  if (b.dataset.step) { change(() => { song.bpm = Math.max(50, Math.min(160, song.bpm + Number(b.dataset.step))); }); return $("speedBtn").onclick(); }
  change(() => { song.bpm = Number(b.dataset.bpm); }); sheet.close();
});
$("seasonBtn").onclick = () => show(`<h2>When is it for?</h2>${M.SEASONS.map(([k, t]) => `<button type="button" class="opt" data-k="${k}" aria-pressed="${k === song.season}">${t}</button>`).join("")}`, (b) => { change(() => { song.season = b.dataset.k; }); sheet.close(); });
function partSheet(pi) {
  const p = song.parts[pi], name = esc(p.name ?? "");
  show(`<h2>${p.repeat ? "This repeat" : `Repeat “${name}”`}</h2>
    ${p.repeat ? "" : `<button type="button" class="opt" data-a="link"><span>🔁 Sing it again<small>Change it once and every repeat changes too</small></span></button>
    <button type="button" class="opt" data-a="tune"><span>🎵 Same tune, new words<small>A new verse, notes already in</small></span></button>
    <button type="button" class="opt" data-a="same"><span>⧉ Copy it all<small>A separate copy to change</small></span></button>`}
    <div class="row"><button type="button" class="pillb" data-a="up"${pi ? "" : " disabled"}>↑ Move up</button><button type="button" class="pillb" data-a="down"${pi < song.parts.length - 1 ? "" : " disabled"}>↓ Move down</button><button type="button" class="pillb danger" data-a="cut">Delete</button></div>`, (b) => {
    const a = b.dataset.a;
    sheet.close();
    if (["link", "tune", "same"].includes(a) && song.parts.length >= 20) return say("That's as many parts as a song can have.", true);
    const here = song.parts[at.p];
    change(() => {
      if (a === "link") song.parts.push({ id: M.newPart("").id, repeat: p.id });
      else if (a === "tune" || a === "same") { song.parts.push(M.againPart(p, a)); at = { p: song.parts.length - 1, l: 0 }; cur = firstWaiting(lineAt()); picked = false; sel = null; return; }
      else if (a === "cut") { song.parts = song.parts.filter((x) => x !== p && x.repeat !== p.id); if (!song.parts.some((x) => x.lines)) song.parts.push(M.newPart("Chorus")); }
      else { const to = pi + (a === "up" ? -1 : 1); [song.parts[pi], song.parts[to]] = [song.parts[to], song.parts[pi]]; }
      const i = song.parts.indexOf(here);
      if (i >= 0 && here.lines) at.p = i; else { at = { p: song.parts.findIndex((x) => x.lines), l: 0 }; cur = firstWaiting(lineAt()); picked = false; }
    });
    if (a === "tune") focusWords(); else showLine();
  });
}
function splitSheet() {
  const words = [...new Map(M.plainWords(lineAt()).split(/\s+/).filter((w) => M.bare(w).length > 1).map((w) => [M.bare(w), w])).keys()];
  if (!words.length) return say("Type the words first.");
  const now = splits(), show1 = (w) => M.toSyllables(w, now).join("");
  show(`<h2>✂️ Divide the words</h2><p class="note">A dash between the parts, one part a note: Je-sus. It remembers for every song.</p><div class="split">${words.map((w) => `<input class="field" data-w="${esc(w)}" value="${esc(show1(w))}" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="${esc(w)}">`).join("")}</div><button type="button" class="btn primary" data-ok>Done</button>`, () => {
    for (const f of $("sheetIn").querySelectorAll("[data-w]")) {
      const v = f.value.trim().toLowerCase().split("-").filter(Boolean).join("-");
      if (v !== show1(f.dataset.w) && v.replaceAll("-", "") === f.dataset.w) kept.splits[f.dataset.w] = v; // only where it's cut may change, not the letters
    }
    sheet.close();
    change(() => { const l = lineAt(); setLine(M.setWords(l, M.toSyllables(M.plainWords(l), splits()))); cur = firstWaiting(lineAt()); picked = false; });
  });
}

// ── sound ──
let ac = null, bus = null, playing = null, frame = 0;
const sound = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" }); if (ac.state !== "running") ac.resume(); return ac; };
const hz = (d, low) => 261.63 * 2 ** (M.semis(d) / 12 - (low ? 1 : 0));
function tone(f, t, dur, out = ac.destination, vol = 0.28) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.setTargetAtTime(vol * 0.55, t + 0.03, 0.12); g.gain.setTargetAtTime(0.0001, t + Math.max(0.05, dur - 0.05), 0.04);
  g.connect(out);
  for (const [k, v] of [[1, 1], [2, 0.3], [3, 0.12]]) { const o = ac.createOscillator(), h = ac.createGain(); o.frequency.value = f * k; h.gain.value = v; o.connect(h).connect(g); o.start(t); o.stop(t + dur + 0.25); }
}
const click = (t, first) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = first ? 1800 : 1200; g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); o.connect(g).connect(bus ?? ac.destination); o.start(t); o.stop(t + 0.06); };
const hear = (n) => { if (M.isNote(n)) { sound(); tone(hz(n.d), ac.currentTime + 0.01, 0.4); } };
/** Play lines ([{ p, l }]) with who sings them, lighting each note. */
function play(where) {
  stopPlay(); sound();
  const beat = 60 / song.bpm, t0 = ac.currentTime + 0.1, evs = [];
  bus = ac.createGain(); bus.connect(ac.destination);
  let t = 0;
  const chords = [];
  for (const { p, l } of where) for (const { turn, notes } of M.turnsOf(song.parts[p].lines[l])) notes.forEach((n, i) => {
    const dur = n.b * beat;
    if (M.isNote(n)) { tone(hz(n.d, turn === "call"), t0 + t, dur * 0.95, bus); evs.push({ t, end: t + dur, p, l, i }); }
    if (n.c) chords.push({ t, c: n.c });
    t += dur;
  });
  if (!evs.length) { bus = null; return say("There are no notes to play yet."); }
  chords.forEach((x, i) => { const dur = (chords[i + 1]?.t ?? t) - x.t; for (let k = 0; k < Math.min(dur, 16 * beat) - 0.01; k += 2 * beat) strum(x.c, t0 + x.t + k, Math.min(2 * beat, dur - k) * 0.95, bus); }); // a soft strum every two beats
  playing = { bus }; $("playAll").textContent = "■"; $("playAll").setAttribute("aria-label", "Stop");
  let last = null, line = "";
  const step = () => {
    const now = ac.currentTime - t0, e = evs.find((x) => now >= x.t && now < x.end);
    if (now > t + 0.2) return stopPlay();
    if (e && e !== last) {
      document.querySelector(".n.sing")?.classList.remove("sing");
      const el = lineEl(e.p, e.l); el?.querySelector(`[data-n="${e.i}"]`)?.classList.add("sing");
      if (line !== `${e.p}-${e.l}` && where.length > 1) el?.scrollIntoView({ block: "center", behavior: "smooth" });
      line = `${e.p}-${e.l}`; last = e;
    }
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
function stopPlay() {
  cancelAnimationFrame(frame);
  if (playing) { playing.bus.disconnect(); playing = null; bus = null; }
  document.querySelector(".n.sing")?.classList.remove("sing");
  $("playAll").textContent = "▶"; $("playAll").setAttribute("aria-label", "Play the song");
}
$("playAll").onclick = () => {
  if (playing) return stopPlay();
  play(song.parts.flatMap((p) => { const i = p.repeat ? song.parts.findIndex((x) => x.id === p.repeat) : song.parts.indexOf(p); return (song.parts[i]?.lines ?? []).map((_, l) => ({ p: i, l })); }));
};

// ── a note going down and up: the colored notes, a piano keyboard, or keys 1 to 8 ──
let live = null; // { t0, beat, taps, open, want }: playing a line in time
function down(d) {
  sound(); tone(hz(d), ac.currentTime, 0.45);
  if (!live) return put(d);
  const t = (ac.currentTime - live.t0) / live.beat;
  if (t < -0.4) return; // still counting in
  live.open.set(d, t);
}
function up(d) {
  if (!live?.open.has(d)) return;
  const t = live.open.get(d); live.open.delete(d);
  live.taps.push({ d, at: t, len: Math.max(0.2, (ac.currentTime - live.t0) / live.beat - t) });
  if (live.want && live.taps.length >= live.want) endLive();
}
function startLive() {
  const l = lineAt();
  if (!l) return;
  stopPlay(); sound(); sel = null; picked = false;
  const beat = 60 / song.bpm, start = ac.currentTime + 0.15;
  bus = ac.createGain(); bus.connect(ac.destination);
  live = { beat, t0: start + 4 * beat, taps: [], open: new Map(), want: l.notes.filter((n) => n.s && n.s !== "_").length, n: 0, bus };
  live.timer = setInterval(() => { while (live && start + live.n * beat < ac.currentTime + 0.3) { click(start + live.n * beat, live.n % 4 === 0); live.n++; } if (live?.n > 68) endLive(); }, 60);
  say("Four clicks, then play it. Hold a note to make it longer."); draw(); showLine();
}
function endLive() {
  const done = live;
  if (!done) return;
  clearInterval(done.timer); done.bus.disconnect(); bus = null;
  for (const [d, t] of done.open) done.taps.push({ d, at: t, len: Math.max(0.2, (ac.currentTime - done.t0) / done.beat - t) });
  live = null;
  if (!done.taps.length) { say("I didn't hear any notes, so nothing changed."); return drawDock(); }
  const first = Math.round(Math.min(...done.taps.map((t) => t.at)) * 2) / 2;
  change(() => { setLine(M.layTaps(lineAt(), M.tidyTaps(done.taps.map((t) => ({ ...t, at: t.at - first }))).slice(0, M.MAX_NOTES))); cur = firstWaiting(lineAt()); });
  say("Got it. Tap a note to change it, or “live” to play it again.");
}
const typing = () => document.activeElement?.matches?.("input") || sheet.open;
addEventListener("keydown", (e) => {
  if (typing() || chording || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  const d = song.pads[Number(e.key) - 1];
  if (d !== undefined) return down(d);
  if (e.key === "Backspace") { e.preventDefault(); tool("del"); }
});
addEventListener("keyup", (e) => { const d = song.pads[Number(e.key) - 1]; if (d !== undefined) up(d); });

// ── MIDI: a keyboard, a file in, a file out ──
let keys = null;
$("midiBtn").onclick = () => show(`<h2>🎹 MIDI</h2>
  ${navigator.requestMIDIAccess ? `<button type="button" class="opt" data-a="keys" aria-pressed="${!!keys}"><span>${keys ? "Keyboard connected" : "Use a MIDI keyboard"}<small>Middle C is do. Any key plays the nearest of your notes.</small></span></button>` : `<p class="note">This browser can't use a MIDI keyboard (iPhones and iPads can't). Files work.</p>`}
  <button type="button" class="opt" data-a="in"><span>⬆ Bring in a MIDI file<small>The melody, moved onto your ${song.pads.length} notes</small></span></button>
  <button type="button" class="opt" data-a="out"><span>⬇ Save as a MIDI file<small>With the words, for Logic</small></span></button>`, async (b) => {
  sheet.close();
  if (b.dataset.a === "in") return $("midiFile").click();
  if (b.dataset.a === "out") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([M.toMidi(song)], { type: "audio/midi" }));
    a.download = `${(song.title || "my-song").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.mid`; a.click();
    return setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  try {
    keys = await navigator.requestMIDIAccess();
    const listen = () => { for (const i of keys.inputs.values()) i.onmidimessage = ({ data: [st, k, v] }) => { const t = st & 0xf0; if (t !== 0x90 && t !== 0x80) return; if (typing()) return; const d = M.keyToPad(k, song.pads); if (t === 0x90 && v > 0) down(d); else up(d); }; };
    listen(); keys.onstatechange = listen;
    say(keys.inputs.size ? `Ready: ${[...keys.inputs.values()].map((i) => i.name).join(", ")}.` : "No keyboard found yet. Plug it in and play.");
  } catch { keys = null; say("The browser didn't allow the MIDI keyboard.", true); }
});
$("midiFile").onchange = async (e) => {
  const f = e.target.files?.[0];
  e.target.value = "";
  if (!f) return;
  try {
    const { readMidi } = await import("/js/leadsheet.js");
    const midi = readMidi(new Uint8Array(await f.arrayBuffer()));
    if (!midi.tracks.length) return say("That file has no notes in it.", true);
    const use = (tr) => {
      const { lines, moved } = M.linesFromMidi(tr.notes, midi.ppq, song.pads);
      change(() => {
        const blank = song.parts.every((p) => !p.lines || p.lines.every((l) => !l.notes.length));
        const part = { ...M.newPart(blank ? "Chorus" : "Verse"), lines };
        if (blank) { song.parts = [part]; if (midi.tempo) song.bpm = Math.max(50, Math.min(160, midi.tempo)); if (!song.title) song.title = f.name.replace(/\.midi?$/i, "").slice(0, 80); } else song.parts.push(part);
        at = { p: song.parts.length - 1, l: 0 }; cur = 0; picked = false; sel = null;
      });
      say(`Brought in ${lines.length} ${lines.length === 1 ? "line" : "lines"}.${moved ? ` ${moved} ${moved === 1 ? "note was" : "notes were"} moved to fit your ${song.pads.length} notes.` : ""} Now type the words.`);
      showLine();
    };
    if (midi.tracks.length === 1) return use(midi.tracks[0]);
    show(`<h2>Which one is the melody?</h2>${midi.tracks.map((t, i) => `<button type="button" class="opt" data-i="${i}"><span>${esc(t.name)}<small>${t.notes.length} notes</small></span></button>`).join("")}`, (b) => { sheet.close(); use(midi.tracks[Number(b.dataset.i)]); });
  } catch (err) { say(`Couldn't read that file: ${err.message}`, true); }
};

// ── the Studio: loading, saving, the site ──
function askKey(again, msg = "") {
  show(`<h2>The Studio key</h2><p class="note${msg ? " bad" : ""}">${msg || "Asked once on each device."}</p><input class="field" id="keyIn" type="password" autocomplete="current-password" aria-label="Your admin key"><button type="button" class="btn primary big" id="keyGo">OK</button>`, () => {
    key = $("keyIn").value.trim(); try { localStorage.setItem("angelio:admin", key); } catch { /* asked again next time */ }
    sheet.close(); again();
  });
  $("keyIn").onkeydown = (e) => { if (e.key === "Enter") $("keyGo").click(); };
}
/** A Studio request. null when the key has to be asked for first (then `again` runs). */
async function studio(path, init, again) {
  if (!key) { askKey(again); return null; }
  const r = await fetch(`/api/admin/studio${path}`, { ...init, headers: { "x-admin-key": key } });
  if (r.status === 401) { askKey(again, "That key didn't work."); return null; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.errors?.join(" ") || j.error || `HTTP ${r.status}`), { status: r.status });
  return j;
}
/** Get the newest list, change it, send it back; once more if another device saved in between. */
async function saveList(edit, note, again) {
  for (let turn = 0; ; turn++) {
    const now = await studio("/songs", {}, again);
    if (!now) return null;
    const doc = { songs: now.library.songs ?? [], splits: { ...now.library.splits, ...kept.splits } };
    if (edit(doc) === false) return null;
    try {
      const r = await studio(`/songs?base=${encodeURIComponent(now.version)}&note=${encodeURIComponent(note)}`, { method: "POST", body: JSON.stringify(doc) }, again);
      if (r) saved = doc;
      return r;
    } catch (e) { if (e.status !== 409 || turn) throw e; }
  }
}
let saving = false;
async function save({ live: put = song.live } = {}) {
  if (saving) return false;
  const no = put ? M.problems(song) : [];
  if (no.length) { say(`It's on the site, so it has to be finished first: ${no[0]}`, true); return false; }
  saving = true; $("save").disabled = true;
  const sent = { ...copy(song), live: put, saved: new Date().toISOString() }, before = JSON.stringify(song);
  try {
    say("Saving…");
    const r = await saveList((doc) => {
      const i = doc.songs.findIndex((s) => s.id === sent.id);
      if (i >= 0 && doc.songs[i].saved !== base && !confirm("This song was also changed on another device. Replace that one with this one?")) return false;
      if (i >= 0) doc.songs[i] = sent; else doc.songs.unshift(sent);
    }, sent.title || "Untitled", () => save({ live: put }));
    if (!r) { say("Not saved yet. It's kept on this device."); return false; }
    if (song.id === sent.id) {
      base = sent.saved; song.live = put;
      if (JSON.stringify({ ...song, live: JSON.parse(before).live }) === before) delete kept.drafts[sent.id]; else kept.drafts[sent.id] = { song, base }; // he went on writing meanwhile
    } else delete kept.drafts[sent.id];
    store.set(KEEP, kept);
    draw(); say(put ? "Saved. It's on the site." : "Saved as a draft: only you can see it.");
    return true;
  } catch (e) { say(`Couldn't save: ${e.message} It's kept on this device.`, true); return false; } finally { saving = false; $("save").disabled = false; }
}
$("save").onclick = () => save();
$("finish").addEventListener("click", (e) => {
  const id = e.target.closest("button")?.id;
  if (id === "onSite") save({ live: true });
  if (id === "offSite") save({ live: false });
  if (id === "leadSheet") {
    const s = M.toLeadSheet(song);
    if (!s.sheet.sections.some((x) => x.lines.length)) return say("Put in a few notes first.", true);
    keep(); store.set("angelio:sheet-preview", s); location.href = "/leadsheet/?id=draft";
  }
  if (id === "tryIt") {
    const h = M.toHymn(song);
    if (!h.lines.length) return say("Put in a few notes first.", true);
    keep(); store.set(PREVIEW, h); location.href = `/belltower/?from=studio#/songs/${PREVIEW_ID}`;
  }
});
async function load(again = null) {
  if (!key && !again) return;
  try { const j = await studio("/songs", {}, () => load(again)); if (j) { saved = { splits: {}, ...j.library }; again?.(); } } catch (e) { say(`Couldn't load your saved songs: ${e.message}`, true); }
}
$("list").onclick = function listSheet() {
  const mine = [...Object.values(kept.drafts).filter((d) => !saved.songs.some((s) => s.id === d.song.id)).map((d) => d.song), ...saved.songs.map((s) => kept.drafts[s.id]?.song ?? s)]
    .filter((s) => saved.songs.some((x) => x.id === s.id) || s.title || s.parts.some((p) => p.lines?.some((l) => l.notes.length)));
  const old = [...HYMNS, ...DRAFTS].filter((h) => h.catechism && !mine.some((s) => s.id === h.id));
  show(`<h2>My songs</h2><button type="button" class="opt" data-a="new"><span>＋ New song</span></button>
    ${mine.map((s) => `<button type="button" class="opt" data-open="${esc(s.id)}" aria-pressed="${s.id === song.id}"><span>${esc(s.title || "Untitled")}<small>${s.live ? "🌐 On the site" : "Draft"}${kept.drafts[s.id] ? " · changes not saved" : ""}</small></span></button>`).join("")}
    ${key ? "" : `<button type="button" class="opt" data-a="key"><span>🔑 Show the songs I saved<small>Asks for the Studio key</small></span></button>`}
    ${old.length ? `<h3>Already made</h3>${old.map((h) => `<button type="button" class="opt" data-old="${h.id}"><span>${esc(h.title)}<small>${DRAFTS.includes(h) ? "Not on the site: some notes were wrong" : "In the Songbook. Open it to change it."}</small></span></button>`).join("")}` : ""}
    ${mine.some((s) => s.id === song.id) ? `<button type="button" class="pillb danger" data-a="del">Delete “${esc(song.title || "Untitled")}”</button>` : ""}`, async (b) => {
    const a = b.dataset.a;
    if (a === "key") return load(listSheet);
    if (a === "del") {
      if (!confirm(`Delete “${song.title || "Untitled"}”?${song.live ? " It comes off the site too." : ""}`)) return;
      sheet.close();
      const id = song.id;
      try { if (saved.songs.some((s) => s.id === id) && !(await saveList((doc) => { doc.songs = doc.songs.filter((s) => s.id !== id); }, "Deleted a song", () => say("Now delete it again.")))) return; } catch (e) { return say(`Couldn't delete it: ${e.message}`, true); }
      delete kept.drafts[id]; open(M.newSong(), ""); return say("Deleted.");
    }
    sheet.close();
    if (a === "new") { open(M.newSong(), ""); return focusWords(); }
    if (b.dataset.open) return openId(b.dataset.open);
    if (b.dataset.old) open(M.fromHymn([...HYMNS, ...DRAFTS].find((h) => h.id === b.dataset.old)), "");
  });
};

// ── start: straight into the last song, or a new one ──
const lastId = kept.cur, last = kept.drafts[lastId];
open(last?.song ?? M.newSong(), last?.base ?? "");
load().then(() => { const s = !last && !undo.length && saved.songs.find((x) => x.id === lastId); if (s) open(s, s.saved); }); // a saved one, once the list is here
fetch("/api/hymns/sung").then((r) => (r.ok ? r.json() : {})).then((j) => { sung = j; drawFinish(); }).catch(() => {});
