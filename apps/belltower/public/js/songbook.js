// Bell Tower's Songbook: pure sing-along mode (notes and words scroll across together with no score or misses).
import { HYMNS, notesOf, wordsOf } from "./hymns.js";
import { colorOf, nameOf, staffPos } from "./notes.js";
import * as A from "./audio.js";

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

export const SPEEDS = [
  { id: "slow", label: "🐢 Slow", k: 0.65 },
  { id: "easy", label: "🎵 Easy", k: 0.78 },
  { id: "normal", label: "🐇 Normal", k: 0.95 },
];

/** Every hymn that has words kids can sing along with. */
export const singableHymns = () => HYMNS.filter((h) => h.lines?.some((l) => l.w));

/** Flatten a hymn into a monotonic timeline of notes aligned with their lyric words. */
export function buildTrack(hymn, speed = 0.78) {
  const bpm = Math.max(30, Number(hymn?.bpm) || 80);
  const beatSec = 60 / (bpm * speed);
  const notes = notesOf(hymn);
  const words = hymn.lines.map((l) => wordsOf(l));
  const events = [];
  let t = 0;
  let lastWordKey = "";
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    const dur = n.beats * beatSec;
    const lineWords = words[n.line] ?? [];
    const wordIdx = n.d == null ? -1 : lineWords.findIndex((w) => n.at >= w.from && n.at <= w.to);
    const wordKey = wordIdx >= 0 ? `${n.line}-${wordIdx}` : "";
    const isWordStart = !!wordKey && wordKey !== lastWordKey;
    if (wordKey) lastWordKey = wordKey;
    events.push({
      idx: i,
      d: n.d,
      beats: n.beats,
      t0: t,
      t1: t + dur,
      line: n.line,
      wordIdx,
      text: wordIdx >= 0 ? lineWords[wordIdx].text : "",
      isWordStart,
      pitchPos: n.d == null ? null : staffPos(n.d),
      color: n.d == null ? null : colorOf(n.d),
      name: n.d == null ? "" : nameOf(n.d),
    });
    t += dur;
  }
  return { events, words, totalSec: t, beatSec };
}

const SEASON_TAG = {
  christmas: "⭐ Christmas", easter: "🌅 Easter", lent: "🌿 Lent", ordinary: "⛪ Hymn",
};

/** Render either the Songbook shelf (#/songs) or the interactive Sing-Along view (#/songs/:id). Returns cleanup(). */
export function mountSongbook(app, hymnId = "") {
  const list = singableHymns();
  if (!hymnId) {
    app.innerHTML = `
      <section class="songbook">
        <h1>🎵 The Bell Songbook</h1>
        <p class="muted">Pick any hymn to sing along — notes and words glide across with no timer and no score.</p>
        <div class="songbook-grid">
          ${list.map((h) => {
            const firstLine = wordsOf(h.lines.find((l) => l.w) ?? {}).map((w) => w.text).join(" ");
            const tag = h.eastern ? "🎶 Eastern Chant" : (SEASON_TAG[h.seasons?.[0]] ?? "⛪ Hymn");
            return `<a class="song-card card" href="#/songs/${h.id}">
              <span class="song-tag">${tag}</span>
              <b>${esc(h.title)}</b>
              <span class="muted small song-preview">${esc(firstLine)}…</span>
              <span class="daily-cta">Sing along →</span>
            </a>`;
          }).join("")}
        </div>
        <p class="center"><a class="btn" href="#/menu">🏠 Back to the tower</a></p>
      </section>`;
    return () => {};
  }

  const idx = Math.max(0, list.findIndex((h) => h.id === hymnId));
  const hymn = list[idx];
  const prev = list[(idx - 1 + list.length) % list.length];
  const next = list[(idx + 1) % list.length];

  let speedId = "easy";
  let voice = hymn.eastern ? "choir" : "bells";
  let track = buildTrack(hymn, SPEEDS[1].k);
  let curTime = 0;
  let playing = false;
  let audioZero = 0;
  let schedIdx = 0;
  let raf = 0;
  let alive = true;

  const noteY = (pos) => {
    const pct = 54 - (pos - 3) * 4.2;
    return Math.max(14, Math.min(72, pct));
  };
  const PX_PER_SEC = 115;

  app.innerHTML = `
    <section class="sing-stage">
      <div class="sing-head">
        <a class="icon-btn" href="#/songs" aria-label="All songs">◀</a>
        <div class="sing-title-box">
          <h1>🎵 ${esc(hymn.title)}</h1>
          <p class="muted small">${esc(hymn.credit ?? "Public domain hymn")} · Sing along!</p>
        </div>
        <a class="icon-btn" href="#/menu" aria-label="Tower menu">🏠</a>
      </div>

      <div class="sing-ribbon" aria-label="Scrolling notes and words">
        <div class="sing-staff" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="sing-playhead" aria-hidden="true"></div>
        <div class="sing-lane" data-lane></div>
      </div>

      <div class="sing-controls">
        <button type="button" class="btn primary big" data-toggle>▶ Sing Along</button>
        <button type="button" class="btn small" data-restart>↺ Restart</button>
        <div class="sing-pills" role="group" aria-label="Speed">
          ${SPEEDS.map((s) => `<button type="button" class="sing-pill${s.id === speedId ? " on" : ""}" data-speed="${s.id}">${s.label}</button>`).join("")}
        </div>
        <button type="button" class="sing-pill" data-voice-mode>${voice === "choir" ? "🎶 Choir" : "🔔 Bells"}</button>
      </div>

      <div class="sing-lyrics card">
        ${track.words.map((line, li) => `<p>${line.map((w, wi) => `<span data-lw="${li}-${wi}">${esc(w.text)}</span>`).join(" ")}</p>`).join("")}
      </div>

      <div class="sing-nav">
        <a class="btn small" href="#/songs/${prev.id}">◀ ${esc(prev.title)}</a>
        <a class="btn small ghosty" href="#/songs">🎵 All Songs</a>
        <a class="btn small" href="#/songs/${next.id}">${esc(next.title)} ▶</a>
      </div>
    </section>`;

  const ribbonEl = app.querySelector(".sing-ribbon");
  const laneEl = app.querySelector("[data-lane]");
  const toggleBtn = app.querySelector("[data-toggle]");
  const restartBtn = app.querySelector("[data-restart]");
  const voiceBtn = app.querySelector("[data-voice-mode]");
  const lyricSpans = [...app.querySelectorAll("[data-lw]")];
  let noteEls = [];
  let ribbonWordEls = [];

  const buildLane = () => {
    laneEl.innerHTML = "";
    noteEls = [];
    ribbonWordEls = [];
    for (const ev of track.events) {
      if (ev.d !== null) {
        const x = ev.t0 * PX_PER_SEC;
        const w = Math.max(30, (ev.t1 - ev.t0) * PX_PER_SEC - 6);
        const dot = document.createElement("div");
        dot.className = "sing-note";
        dot.style.left = `${x}px`;
        dot.style.top = `${noteY(ev.pitchPos)}%`;
        dot.style.width = `${w}px`;
        dot.style.setProperty("--nc", ev.color);
        dot.innerHTML = `<span>${esc(ev.name)}</span>`;
        laneEl.append(dot);
        noteEls.push({ idx: ev.idx, el: dot, t0: ev.t0, t1: ev.t1 });
      }
      if (ev.isWordStart && ev.text) {
        const wEl = document.createElement("span");
        wEl.className = "sing-rword";
        wEl.style.left = `${ev.t0 * PX_PER_SEC}px`;
        wEl.dataset.key = `${ev.line}-${ev.wordIdx}`;
        wEl.textContent = ev.text;
        laneEl.append(wEl);
        ribbonWordEls.push({ key: `${ev.line}-${ev.wordIdx}`, el: wEl });
      }
    }
  };

  const paintFrame = () => {
    const playX = (ribbonEl.clientWidth || 360) * 0.24;
    laneEl.style.transform = `translate3d(${playX - curTime * PX_PER_SEC}px, 0, 0)`;
    let activeKey = "";
    for (const n of noteEls) {
      const on = curTime >= n.t0 - 0.04 && curTime < n.t1;
      const past = curTime >= n.t1;
      n.el.classList.toggle("on", on);
      n.el.classList.toggle("past", past);
      if (on) {
        const ev = track.events[n.idx];
        if (ev.wordIdx >= 0) activeKey = `${ev.line}-${ev.wordIdx}`;
      }
    }
    for (const s of lyricSpans) s.classList.toggle("on", s.dataset.lw === activeKey);
    for (const rw of ribbonWordEls) rw.el.classList.toggle("on", rw.key === activeKey);
  };

  const scheduleNotes = () => {
    const horizon = curTime + 0.22;
    while (schedIdx < track.events.length && track.events[schedIdx].t0 <= horizon) {
      const ev = track.events[schedIdx++];
      if (ev.d == null || ev.t0 < curTime - 0.05) continue;
      const at = audioZero + ev.t0;
      if (voice === "choir") A.sing(ev.d, { at, dur: Math.max(0.18, (ev.t1 - ev.t0) * 0.92), vol: 0.78 });
      else A.ring(ev.d, { at, vol: 0.58 });
    }
  };

  const step = () => {
    if (!alive || !playing) return;
    curTime = Math.max(0, A.now() - audioZero);
    if (curTime >= track.totalSec + 0.5) {
      playing = false;
      curTime = 0;
      schedIdx = 0;
      toggleBtn.textContent = "▶ Sing Along";
      paintFrame();
      return;
    }
    scheduleNotes();
    paintFrame();
    raf = requestAnimationFrame(step);
  };

  const setPlaying = (on) => {
    if (on === playing) return;
    playing = on;
    if (playing) {
      A.ctx()?.resume?.();
      if (curTime >= track.totalSec) curTime = 0;
      audioZero = A.now() - curTime + 0.05;
      schedIdx = track.events.findIndex((e) => e.t0 >= curTime - 0.02);
      if (schedIdx < 0) schedIdx = track.events.length;
      toggleBtn.textContent = "⏸ Pause";
      raf = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(raf);
      toggleBtn.textContent = "▶ Sing Along";
    }
  };

  toggleBtn.addEventListener("click", () => setPlaying(!playing));
  restartBtn.addEventListener("click", () => {
    const was = playing;
    setPlaying(false);
    curTime = 0;
    schedIdx = 0;
    paintFrame();
    if (was) setPlaying(true);
  });
  app.querySelectorAll("[data-speed]").forEach((b) => b.addEventListener("click", () => {
    const was = playing;
    const prevTotal = track.totalSec || 1;
    const ratio = curTime / prevTotal;
    setPlaying(false);
    speedId = b.dataset.speed;
    app.querySelectorAll("[data-speed]").forEach((x) => x.classList.toggle("on", x === b));
    const sp = SPEEDS.find((s) => s.id === speedId) ?? SPEEDS[1];
    track = buildTrack(hymn, sp.k);
    curTime = ratio * track.totalSec;
    buildLane();
    paintFrame();
    if (was) setPlaying(true);
  }));
  voiceBtn.addEventListener("click", () => {
    voice = voice === "choir" ? "bells" : "choir";
    voiceBtn.textContent = voice === "choir" ? "🎶 Choir" : "🔔 Bells";
  });

  buildLane();
  paintFrame();

  return () => { alive = false; setPlaying(false); cancelAnimationFrame(raf); };
}
