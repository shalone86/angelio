// "How it works" card shown before the first question of a level (the onboarding from Grammar
// and Doubles): a title, a one-line rule, a small example that animates, and the explanation
// read aloud. Kids who already know it can skip.
//
//   await showLesson(container, {
//     emoji: "🐸", title: "Trading 10 ones for 1 ten",
//     rule: "When you have <b>10 ones</b>, trade them for <b>1 ten</b>.",
//     exampleHtml: `... <span class="lesson-focus">…</span> ...`,   // .lesson-focus parts pop in
//     voice: "When you have ten ones, ...",
//   });
//
// A Meet lesson's card (its title starts with "Meet", or { point: true }) gets the pointing hand on Start ▶ once the
// voice is done and the kid has been still for a moment (kit/point.js).
//
// The intro again, from inside the questions (Dec 2026): a kid who skipped the card, or didn't listen, taps 📖 in the
// top bar. The same intro opens over the question (openAgain), says its lines again, and has one big button,
// "Back to my question ▶". The question waits underneath just as it was (nothing is redrawn, so no progress is lost),
// and its line is said again on the way back.
//
//   play-top: … ${AGAIN_BUTTON} …                      // hidden until the questions start
//   const again = wireAgain(app.querySelector("[data-intro-again]"), (host) => showLesson(host, intro, { again: true }), {
//     onBack: () => current && speak(current.say),     // say the question again
//   });
//   await showLesson(board, intro);                     // the first time, as before
//   again.on();                                         // 📖 shows from the first question on
//
// An app with its own intro (Grammar, Doubles, Measure, Maps) draws it into openAgain's box the same way: its main
// button says BACK_LABEL and carries data-again-back, and its promise resolves when the kid taps it.

import { speak, stop, clearAutoMute } from "./tts.js";
import { sfx } from "./sound.js";
import { pointTo } from "./point.js";

/** Is this card a Meet lesson's? Its title starts with "Meet" (tags aside). */
export const isMeetCard = (intro) => /^\s*meet\b/i.test(String(intro?.title ?? "").replace(/<[^>]*>/g, ""));

/**
 * Show the "How it works" card in `container`; resolves when the kid starts (or skips). With { again: true } it's the
 * card opened again from the questions (openAgain): no Skip and no pointing hand, and Start ▶ becomes
 * "Back to my question ▶" (Enter and Escape are openAgain's then).
 */
export function showLesson(container, intro, { point = isMeetCard(intro), again = false } = {}) {
  if (!intro) return Promise.resolve();
  clearAutoMute();
  container.innerHTML = `
    <div class="lesson-card${again ? " lesson-again" : ""}" role="dialog" aria-label="How it works">
      <div class="lesson-head">
        <span class="lesson-emoji" aria-hidden="true">${intro.emoji ?? "💡"}</span>
        <div class="lesson-titles">
          <div class="lesson-kicker">How it works</div>
          <h2 class="lesson-title">${intro.title}</h2>
        </div>
        ${again ? "" : `<button type="button" class="btn small ghosty" data-lesson-skip>Skip ⏭</button>`}
      </div>
      <p class="lesson-rule">${intro.rule}</p>
      ${intro.exampleHtml ? `<div class="lesson-example"><div class="lesson-example-label">✨ Example</div>${intro.exampleHtml}</div>` : ""}
      <div class="lesson-actions">
        <button type="button" class="btn" data-lesson-listen>🔊 Listen again</button>
        ${again
    ? `<button type="button" class="btn big primary" data-lesson-start data-again-back>${BACK_LABEL}</button>`
    : `<button type="button" class="btn big primary pulse" data-lesson-start>Start ▶</button>`}
      </div>
    </div>`;

  const timers = [];
  const animate = () => {
    timers.splice(0).forEach(clearTimeout);
    const parts = [...container.querySelectorAll(".lesson-focus")];
    parts.forEach((f) => f.classList.remove("lesson-focus-on"));
    parts.forEach((f, i) => timers.push(setTimeout(() => {
      if (!f.isConnected) return;
      f.classList.add("lesson-focus-on");
      sfx.pop();
    }, 900 + i * 700)));
  };
  animate();
  speak(intro.voice);
  const card = container.querySelector(".lesson-card");
  const hand = point && !again ? pointTo(() => card.querySelector("[data-lesson-start]"), { host: card }) : null;

  return new Promise((resolve) => {
    const done = () => {
      hand?.stop();
      timers.splice(0).forEach(clearTimeout);
      document.removeEventListener("keydown", onKey);
      stop({ count: false });
      container.innerHTML = "";
      resolve();
    };
    const onKey = (e) => { if (e.key === "Enter") done(); };
    if (!again) document.addEventListener("keydown", onKey);
    container.querySelector("[data-lesson-start]").onclick = done;
    if (!again) container.querySelector("[data-lesson-skip]").onclick = done;
    container.querySelector("[data-lesson-listen]").onclick = () => { animate(); speak(intro.voice, { force: true }); };
  });
}

// ───────── the intro again, from inside the questions ─────────

/** The words on the intro's main button when it's opened again from a question. */
export const BACK_LABEL = "Back to my question ▶";

/** The top-bar button that opens the intro again. It starts hidden: wireAgain's on() shows it once the questions start. */
export const AGAIN_BUTTON = `<button type="button" class="icon-btn again-btn" data-intro-again hidden aria-label="How it works" title="How it works">📖</button>`;

// The top bar gets one more button while 📖 shows (.has-again, set by wireAgain): on phones the buttons and gaps get a
// little smaller and the progress dots may shrink, so the bar stays one line (hub/test/topbar-fit.test.js measures it).
const AGAIN_CSS = `.again-btn[hidden]{display:none!important}
.play-top.has-again .dots{min-width:0}
@media (max-width:480px){.play-top.has-again{gap:4px}.play-top.has-again .icon-btn{width:38px;height:38px;font-size:1.05rem}.play-top.has-again .dots{gap:4px}}
@media (max-width:359px){.play-top.has-again{gap:3px}.play-top.has-again .icon-btn{width:34px;height:34px;font-size:.95rem}.play-top.has-again .dots{gap:3px}}
@media (orientation:landscape) and (max-height:520px){.play-top.has-again{gap:3px;padding-left:6px;padding-right:6px}
.play-top.has-again .icon-btn{width:32px;height:32px;font-size:.9rem}.play-top.has-again .dots{gap:2px}.play-top.has-again .dots i{width:7px;height:7px}}
.again-layer{position:fixed;inset:0;z-index:90;display:flex;justify-content:center;align-items:flex-start;overflow-y:auto;overscroll-behavior:contain;
padding:max(10px,env(safe-area-inset-top)) 10px max(18px,env(safe-area-inset-bottom));background:rgb(18 14 34/.55);animation:againIn .2s ease-out}
.again-box{width:100%;max-width:640px;margin:auto 0}
.again-box>*{margin:0}
.again-box [data-again-back]{white-space:normal}
body.again-open .pt-hand{visibility:hidden}
@keyframes againIn{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.again-layer{animation:none}}`;

function addAgainCss(doc) {
  if (doc.getElementById?.("again-css")) return;
  const s = doc.createElement("style");
  s.id = "again-css";
  s.textContent = AGAIN_CSS;
  doc.head.append(s);
}

let openNow = null;

/**
 * Open an intro again over the screen. draw(box, onClose) puts the app's own intro in `box` and resolves when the kid
 * is done (its main button says BACK_LABEL and carries data-again-back); onClose(fn) keeps a clean-up for when it
 * closes (a walkthrough to stop). Underneath, the question waits as it was: while the
 * intro is up nothing there can be tapped, focused or typed into. Escape (or Enter, not on a button) goes back too,
 * and leaving the page closes it. Resolves when it's closed. Only one at a time: a second call while one is open
 * does nothing. (win is for tests.)
 */
export function openAgain(draw, { win = typeof window !== "undefined" ? window : null } = {}) {
  const doc = win?.document;
  if (!doc?.body || openNow) return Promise.resolve();
  addAgainCss(doc);
  stop({ count: false }); // the question's line stops; the intro talks now
  const layer = doc.createElement("div");
  layer.className = "again-layer";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-label", "How it works");
  const box = doc.createElement("div");
  box.className = "again-box";
  layer.append(box);
  const before = doc.activeElement;
  before?.blur?.(); // a typed answer keeps its letters but gets no new ones
  const under = [...doc.body.children].filter((el) => !el.inert);
  under.forEach((el) => { el.inert = true; });
  doc.body.append(layer);
  doc.body.classList.add("again-open");

  const cleanups = [];
  return new Promise((resolve) => {
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      openNow = null;
      cleanups.splice(0).forEach((fn) => { try { fn(); } catch { /* already gone */ } });
      win.removeEventListener("keydown", onKey, true);
      win.removeEventListener("hashchange", close);
      stop({ count: false });
      layer.remove();
      under.forEach((el) => { el.inert = false; });
      doc.body.classList.remove("again-open");
      if (before?.isConnected && before !== doc.body) before.focus?.({ preventScroll: true });
      resolve();
    };
    const back = () => { const b = box.querySelector("[data-again-back]"); if (b) b.click(); else close(); };
    // Every key stops here, so the question underneath hears none while the intro is up.
    const onKey = (e) => {
      e.stopImmediatePropagation();
      const onButton = layer.contains(e.target) && e.target.closest?.("button, a, input, select, textarea");
      if (e.key === "Escape" || (e.key === "Enter" && !onButton)) { e.preventDefault(); back(); }
    };
    win.addEventListener("keydown", onKey, true);
    win.addEventListener("hashchange", close);
    openNow = { close };
    Promise.resolve().then(() => draw(box, (fn) => cleanups.push(fn))).then(close, close);
  });
}

/** Is an intro open again right now? */
export const againIsOpen = () => openNow !== null;

/**
 * Wire the top-bar 📖 (AGAIN_BUTTON): a tap opens show(box) with openAgain, then onBack() (say the question again).
 * It stays hidden until on() (call it when the questions start); off() hides it again (another intro on screen).
 * Returns { on, off }. Does nothing without a button.
 */
export function wireAgain(btn, show, { onBack, win } = {}) {
  if (!btn) return { on() {}, off() {} };
  const doc = btn.ownerDocument ?? win?.document;
  if (doc?.head) addAgainCss(doc); // the button's own styles (hidden, and the tighter top bar it needs on phones)
  btn.hidden = true;
  if (!show) return { on() {}, off() {} }; // a level with no intro: no 📖
  const bar = btn.parentElement;
  btn.onclick = async () => {
    if (btn.hidden || openNow) return;
    await openAgain(show, win ? { win } : undefined);
    if (btn.isConnected) onBack?.();
  };
  const set = (on) => { btn.hidden = !on; bar?.classList?.toggle("has-again", on); };
  return { on: () => set(true), off: () => set(false) };
}

/** The kit's "How it works" card again (showLesson with { again: true }), for wireAgain or openAgain. */
export const lessonAgain = (intro) => (box) => showLesson(box, intro, { again: true });
