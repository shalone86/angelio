// Measurement, Time & Money (Grades K–5) — screens, Montessori explorers, animated lessons, and 7 interactive play modes.
import * as S from "./kit/store.js";
import { createRouter } from "./kit/router.js";
import { speak as speakRaw, stop, isVoiceActive, setVoiceGrade } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import {
  esc, starsHtml, nextButton, markDot, showFinish, stickerBook,
  viewGrownups, installClickSounds, wireVoiceToggle,
} from "./kit/ui.js";
import { keepDockVisible } from "./kit/dock.js";
import { leadIn, praise, tryAgain } from "./kit/vary.js";
import { jingleOnce } from "./kit/jingle.js";
import {
  PER_LEVEL, GRADES, LEVELS, levelById, makeLevel, starsFor,
  formatTime, formatMoney, checkMoney, plural, wantsScratch, SKIP_WARN, warnBeforeSkip, pickHand, turnHand, snapClock, lockClock, clockButtons,
} from "./measure.js";
import { mountScratchpad } from "./kit/scratch.js";
import { pointTo } from "./kit/point.js";
import { AGAIN_BUTTON, BACK_LABEL, wireAgain } from "./kit/lesson.js";
import { levelScenes, sceneKey } from "./scenes.js";
import { dataSvg } from "./stats.js";
import {
  MONEY_META, fracLabel, compareLengthSvg, rulerSvg, clockSvg, coinSvg,
  moneyTraySvg, scaleSvg, pitcherSvg, chartSvg, calendarSvg, rectGridSvg,
  conversionCardSvg, numberLineSvg, unitPicSvg, RULER_SLIDE, dragRuler, rulerGeom, forVoice, CLOCK,
} from "./measure-svg.js";
import { mountAnimatedDemo, viewWatch } from "./watch.js";

S.init("measure:v1", {});
installClickSounds();
keepDockVisible();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

import { mountKeepGoing } from "./kit/today.js"; // "▶ Keep going" at the top of Home: the kid's next lesson (kit/today.js)
import * as todayMod from "./today.js";

// Everything spoken says its units in full ("+5m" is "plus 5 minutes", not "5 meters").
const speak = (text, opts) => speakRaw(forVoice(text), opts);

const app = document.getElementById("app");
let activeRun = 0;

document.addEventListener("pointerdown", () => jingleOnce("measure", () => S.settings().sounds), { once: true });

// ───────── shared visual spec renderer ─────────

function renderSpecVisual(spec, { compact = false, interactivePlot = false } = {}) {
  const parts = [];
  if (spec.text) parts.push(`<div class="problem-banner">${esc(spec.text)}</div>`);
  if (spec.coin) parts.push(`<div class="vis-box">${coinSvg(spec.coin, { size: compact ? 76 : 114 })}</div>`);
  if (spec.clock) parts.push(`<div class="vis-box">${clockSvg({ ...spec.clock, size: compact ? 116 : 204 })}</div>`);
  if (spec.ruler) parts.push(`<div class="vis-box">${rulerSvg({ ...spec.ruler, size: compact ? 190 : 352 })}</div>`);
  if (spec.pitcher) parts.push(`<div class="vis-box">${pitcherSvg({ ...spec.pitcher, size: compact ? 104 : 178 })}</div>`);
  if (spec.scale) parts.push(`<div class="vis-box">${scaleSvg({ ...spec.scale, size: compact ? 150 : 272 })}</div>`);
  if (spec.convert) parts.push(`<div class="vis-box">${conversionCardSvg({ ...spec.convert, size: compact ? 162 : 228 })}</div>`);
  if (spec.unitPic) parts.push(`<div class="vis-box">${unitPicSvg({ ...spec.unitPic, size: compact ? 170 : 240 })}</div>`);
  if (spec.numberLine) parts.push(`<div class="vis-box">${numberLineSvg({ ...spec.numberLine, jumps: [], size: compact ? 260 : 340 })}</div>`);
  if (spec.comparePair) {
    parts.push(`<div class="vis-box">${compareLengthSvg(spec.comparePair.a, spec.comparePair.b, { vertical: !!spec.comparePair.vertical, size: 306 })}</div>`);
  }
  if (spec.moneyTray) parts.push(`<div class="vis-box">${moneyTraySvg(spec.moneyTray, { size: 332 })}</div>`);
  if (spec.calendar) parts.push(`<div class="vis-box">${calendarSvg({ ...spec.calendar, size: 280 })}</div>`);
  if (spec.dataset) parts.push(`<div class="vis-box">${dataSvg({ ...spec.dataset, size: compact ? 260 : 336 })}</div>`);
  if (spec.chart) parts.push(`<div class="vis-box">${chartSvg({ ...spec.chart, interactive: interactivePlot, size: 336 })}</div>`);
  if (spec.rectGrid) parts.push(`<div class="vis-box">${rectGridSvg({ ...spec.rectGrid, size: compact ? 140 : 224 })}</div>`);
  return parts.join("");
}

function showMsg(bubble, htmlText, spokenText, { doSpeak = true, force = false } = {}) {
  const sayEl = bubble.querySelector(".say");
  if (sayEl) sayEl.innerHTML = htmlText;
  bubble.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.025)" }, { transform: "scale(1)" }], { duration: 240 });
  if (doSpeak && spokenText) speak(spokenText, { force });
}

// ───────── home & grown-ups ─────────

function viewHome() {
  activeRun++;
  document.body.classList.remove("in-game");
  const nextLvl = LEVELS.find((l) => S.progress(l.id).stars < 3) || LEVELS[0];

  app.innerHTML = `
    <section class="hero">
      <h1 class="title" aria-label="Measurement, Time &amp; Money"><span>📏</span> Measure <span>&amp;</span> Time <span>🪙</span></h1>
      <p class="lede">Compare lengths, count coins and dollars, tell time on clocks, pour liquids, read charts, convert units, and build fractional line plots.</p>
      <a class="btn big primary pulse play-btn" href="#/play/${esc(nextLvl.id)}">▶ Play ${esc(nextLvl.emoji)} ${esc(nextLvl.title)}</a>
    </section>
    ${GRADES.map((g) => {
      const items = LEVELS.filter((l) => l.grade === g.n);
      return `
        <section class="grade-sec">
          <h2>${esc(g.emoji)} ${esc(g.title)} <small>${esc(g.blurb)}</small></h2>
          <div class="stage-grid">
            ${items.map((l) => {
              const p = S.progress(l.id);
              const isNext = l.id === nextLvl.id;
              return `
                <article class="stage-card${isNext ? " next" : ""}">
                  <a class="stage-main" href="#/play/${esc(l.id)}">
                    ${l.introCards ? `<span class="intro-pill">✨ Intro</span>` : ""}
                    <span class="stage-emoji">${esc(l.emoji)}</span>
                    <span class="stage-title">${esc(l.title)}</span>
                    <span class="stage-meta">${p.stars ? starsHtml(p.stars) : `<span class="muted small">Set ${l.level}</span>`}</span>
                  </a>
                  <a class="watch-bar" href="#/watch/${esc(l.id)}">🎬 Watch how</a>
                </article>`;
            }).join("")}
          </div>
        </section>`;
    }).join("")}
    ${stickerBook()}`;
}

function viewGrownupsPage() {
  activeRun++;
  document.body.classList.remove("in-game");
  return viewGrownups(app, {
    about: `
      <p><b>Measurement, Time &amp; Money</b> builds Grades K–5 measurement skills step by step: aligning on the <b>0 mark</b> instead of a ruler's blank edge, counting coins from largest to smallest, reading clocks before jumping ahead on elapsed time, pouring and balancing liquid/mass units, and building fractional line plots.</p>
      <p>Every new concept begins with either an interactive <b>Montessori intro shelf</b> (<code>✨ Intro</code>) or an animated worked example (<code>🎬 Watch how</code>) so children always see how the tool works first.</p>`,
  });
}

// ───────── pre-quiz intros ─────────

// With { again: true } an intro is opened again from a question with 📖 (kit/lesson.js openAgain): it's drawn into
// the box over the question, with no Watch link (leaving would lose the kid's place), no pointing hand, and one way
// back, "Back to my question ▶" (data-again-back). The question's bubble and buttons underneath are left alone.
function showMontessoriExplorer(stage, dock, bubble, level, isAlive, { again = false } = {}) {
  return new Promise((resolve) => {
    const cards = level.introCards;
    const seen = new Set();
    if (again) speak(level.say);
    else showMsg(bubble, `<b>${esc(level.emoji)} ${esc(level.title)}</b> — tap every card to explore!`, level.say, { doSpeak: isVoiceActive() });

    stage.innerHTML = `
      <div class="card explorer-card">
        <div class="explorer-head">
          <div>
            <div class="lesson-kicker">✨ Hands-on Intro</div>
            <h2 class="explorer-title">${esc(level.emoji)} ${esc(level.title)}</h2>
          </div>
          ${again ? "" : `<a class="btn small" href="#/watch/${esc(level.id)}">🎬 Watch how</a>`}
        </div>
        <div class="explore-grid">
          ${cards.map((c, idx) => `
            <button type="button" class="explore-item" data-idx="${idx}">
              <span class="explore-art">${renderSpecVisual(c, { compact: true })}</span>
              <span class="explore-name">${esc(c.name)}</span>
              <span class="explore-badge">${esc(c.badge)}</span>
            </button>`).join("")}
        </div>
        <div class="explore-detail" data-detail>Tap any card above to inspect it closely and hear how it works!</div>
        ${again ? `<div class="row center" data-again-dock><button type="button" class="btn big primary" data-again-back>${BACK_LABEL}</button></div>` : ""}
      </div>`;

    if (again) {
      stage.querySelector("[data-again-back]").onclick = () => { sfx.go(); resolve(); };
    }
    const drawDock = () => {
      if (again) return;
      const doneCount = seen.size;
      const ready = doneCount >= cards.length;
      dock.innerHTML = `
        <button type="button" class="btn big primary${ready ? " pulse" : ""}" data-start-quiz>
          ▶ ${ready ? "Start the Quiz!" : `Start Quiz (${doneCount}/${cards.length} explored)`}
        </button>`;
      dock.querySelector("[data-start-quiz]").onclick = () => {
        hand?.stop();
        if (!isAlive()) return;
        sfx.go();
        resolve();
      };
    };

    const detailEl = stage.querySelector("[data-detail]");
    stage.querySelectorAll(".explore-item").forEach((btn) => {
      btn.onclick = () => {
        if (!isAlive()) return;
        const c = cards[Number(btn.dataset.idx)];
        seen.add(c.id);
        sfx.tap();
        stage.querySelectorAll(".explore-item").forEach((el) => el.classList.remove("active"));
        btn.classList.add("active", "seen");
        detailEl.innerHTML = `<b>${esc(c.name)}</b> <span class="badge-inline">${esc(c.badge)}</span><br>${esc(c.clue)}`;
        speak(c.say, { force: true });
        drawDock();
      };
    });

    // The pointing hand (a Meet lesson): the next card still to explore, then Start the Quiz.
    const explorer = stage.querySelector(".explorer-card");
    const hand = again ? null : pointTo(() => explorer.querySelector(".explore-item:not(.seen)") ?? dock.querySelector("[data-start-quiz]"), { host: explorer });
    drawDock();
  });
}

function showAnimatedLesson(stage, dock, bubble, level, isAlive, seen, { again = false, onClose } = {}) {
  return new Promise((resolve) => {
    if (!again) showMsg(bubble, `<b>${esc(level.emoji)} ${esc(level.title)}</b> — watch how it works first!`, level.say, { doSpeak: false });

    stage.innerHTML = `
      <div class="card anim-lesson">
        <div class="anim-info">
          <div class="anim-head">
            <div class="lesson-kicker">${esc(level.emoji)} Quick Lesson</div>
            <h2 class="lesson-title">${esc(level.title)}</h2>
          </div>
          <p class="lesson-rule">${level.teach}</p>
          ${level.example || ""}
          <div class="row anim-tools">
            <button type="button" class="btn small" data-hear-lesson aria-label="Hear rule">🔊<span class="lbl"> Hear rule</span></button>
            ${again ? "" : `<a class="btn small" href="#/watch/${esc(level.id)}" aria-label="Full-screen demo">🎬<span class="lbl"> Full-screen demo</span></a>`}
          </div>
          ${again ? `<div class="row" data-again-dock><button type="button" class="btn big primary" data-again-back>${BACK_LABEL}</button></div>` : ""}
        </div>
        <div class="anim-demo-slot" data-demo-slot></div>
      </div>`;

    // The walkthrough plays once and stops; then the pointing hand shows Let's Practice (kit/point.js waits for quiet).
    let hand = again ? { stop() {} } : null; // opened again: no hand
    const cleanupDemo = mountAnimatedDemo(stage.querySelector("[data-demo-slot]"), level, {
      autoplay: true, compact: true, onSceneDone: (k) => seen.add(k),
      onDone: () => { hand ??= pointTo(() => dock.querySelector("[data-go]"), { host: stage.querySelector(".anim-lesson") }); },
    });
    stage.querySelector("[data-hear-lesson]").onclick = () => speak(level.say, { force: true });

    if (again) {
      onClose?.(cleanupDemo); // closed another way (the page changed): the walkthrough stops too
      stage.querySelector("[data-again-back]").onclick = () => { cleanupDemo(); sfx.go(); resolve(); };
      return;
    }
    dock.innerHTML = `<button type="button" class="btn big primary pulse" data-go>▶ Let's Practice!</button>`;
    dock.querySelector("[data-go]").onclick = () => {
      hand?.stop();
      cleanupDemo();
      if (!isAlive()) return;
      sfx.go();
      resolve();
    };
  });
}

// A new kind of question: show its animated walkthrough first, in a card the child can dismiss. Leaving before
// the walkthrough has played to the end asks first (SKIP_WARN, read aloud), unless the child has already
// finished this level once: "Keep watching" starts it over, "Skip" goes on to the question.
function showWatchHow(stage, dock, bubble, level, key, isAlive) {
  return new Promise((resolve) => {
    const title = levelScenes(level).find((s) => s.key === key)?.title || "this kind of question";
    const intro = [`<b>👀 Watch how:</b> ${esc(title)}`, "Here comes a new kind of question. Watch how to do it!"];
    showMsg(bubble, intro[0], intro[1], { doSpeak: isVoiceActive() });
    stage.innerHTML = `<div class="card watch-how"><div class="lesson-kicker">👀 Watch how</div><div data-slot></div></div>`;
    let watched = false, hand = null;
    // Plays once and stops; then the pointing hand shows "I've got it!".
    const stopDemo = mountAnimatedDemo(stage.querySelector("[data-slot]"), level, {
      autoplay: true, compact: true, only: key, onSceneDone: () => { watched = true; },
      onDone: () => { hand ??= pointTo(() => dock.querySelector("[data-got]"), { host: stage.querySelector(".watch-how") }); },
    });
    const leave = () => {
      hand?.stop();
      stopDemo();
      stop({ count: false });
      if (!isAlive()) return;
      sfx.go();
      resolve();
    };
    const gotIt = () => {
      dock.innerHTML = `<button type="button" class="btn big primary pulse" data-got>▶ I've got it!</button>`;
      dock.querySelector("[data-got]").onclick = () => {
        if (!isAlive()) return;
        if (!warnBeforeSkip({ watched, levelDone: S.progress(level.id).done })) return leave();
        // Not learned yet: hold the walkthrough and ask first, out loud.
        stopDemo.pause?.();
        showMsg(bubble, `🤔 <b>${esc(SKIP_WARN)}</b>`, SKIP_WARN, { doSpeak: isVoiceActive(), force: true });
        dock.innerHTML = `
          <div class="skip-ask" role="group" aria-label="${esc(SKIP_WARN)}">
            <button type="button" class="btn big primary pulse" data-keep-watching>👀 Keep watching</button>
            <button type="button" class="btn big" data-skip-anyway>Skip ⏭</button>
          </div>`;
        dock.querySelector("[data-keep-watching]").onclick = () => {
          if (!isAlive()) return;
          showMsg(bubble, intro[0], intro[1], { doSpeak: false });
          stopDemo.replay?.();
          gotIt();
        };
        dock.querySelector("[data-skip-anyway]").onclick = leave;
      };
    };
    gotIt();
  });
}

// ───────── 7 interactive question modes ─────────

async function askChoose(stage, dock, bubble, q, ctx) {
  showMsg(bubble, esc(q.prompt), `${ctx.lead}${q.say}`, { doSpeak: isVoiceActive() });
  stage.innerHTML = `<div class="stage-visual">${renderSpecVisual(q)}</div>`;

  let mistakesHere = 0;
  let helped = false;

  await new Promise((resolve) => {
    dock.innerHTML = `
      <div class="choices">
        ${q.choices.map((c) => q.hearChoices
          ? `<div class="choice-audio-wrap">
               <button type="button" class="choice-card" data-ans="${esc(c)}">${esc(c)}</button>
               <button type="button" class="choice-hear" data-hear="${esc(c)}" aria-label="Hear ${esc(c)}">🔊</button>
             </div>`
          : `<button type="button" class="choice-card" data-ans="${esc(c)}">${esc(c)}</button>`
        ).join("")}
      </div>`;

    dock.querySelectorAll("[data-hear]").forEach((h) => {
      h.onclick = (e) => {
        e.stopPropagation();
        sfx.tap();
        speak(h.dataset.hear, { force: true });
      };
    });

    dock.querySelectorAll("[data-ans]").forEach((btn) => {
      btn.onclick = () => {
        if (!ctx.isAlive() || btn.disabled) return;
        const val = btn.dataset.ans;
        if (val === q.answer) {
          sfx.right();
          btn.classList.add("right");
          dock.querySelectorAll("[data-ans]").forEach((b) => (b.disabled = true));
          showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
          resolve();
        } else {
          sfx.oops();
          mistakesHere++;
          helped = true;
          btn.classList.add("wrong");
          btn.disabled = true;
          const msg = tryAgain();
          showMsg(bubble, `${esc(msg)} ${esc(q.hint)}`, `${msg} ${q.hint}`, { doSpeak: isVoiceActive() });
        }
      };
    });
  });

  if (ctx.onSolved) await ctx.onSolved(helped, mistakesHere);
}

async function askIntroMatch(stage, dock, bubble, q, ctx) {
  showMsg(bubble, esc(q.prompt), `${ctx.lead}${q.say}`, { doSpeak: isVoiceActive() });

  const renderPeekModal = () => {
    const cards = ctx.level.introCards || [];
    const overlay = document.createElement("div");
    overlay.className = "peek-backdrop";
    overlay.innerHTML = `
      <div class="card peek-modal" role="dialog" aria-label="Guide cards">
        <div class="peek-head">
          <b>👀 Quick Guide — ${esc(ctx.level.title)}</b>
          <button type="button" class="btn small" data-close-peek>✕ Close</button>
        </div>
        <div class="peek-grid">
          ${cards.map((c) => `
            <div class="peek-card">
              ${renderSpecVisual(c, { compact: true })}
              <div><b>${esc(c.name)}</b><br><span class="muted small">${esc(c.clue)}</span></div>
            </div>`).join("")}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) close(); };
    overlay.querySelector("[data-close-peek]").onclick = close;
  };

  let mistakesHere = 0;
  let helped = false;

  if (q.askType === "visual") {
    stage.innerHTML = `
      <div class="peek-row"><button type="button" class="btn small" data-peek>👀 Peek at guide</button></div>
      <div class="svg-pick-grid">
        ${q.choices.map((name) => {
          const spec = q.choiceSpecs[name];
          return `<button type="button" class="svg-pick-card" data-ans="${esc(name)}" aria-label="${esc(name)}">${renderSpecVisual(spec, { compact: true })}</button>`;
        }).join("")}
      </div>`;
    stage.querySelector("[data-peek]").onclick = renderPeekModal;
    dock.innerHTML = `<p class="hint">Tap the picture card that shows <b>${esc(q.answer)}</b>!</p>`;

    await new Promise((resolve) => {
      stage.querySelectorAll("[data-ans]").forEach((btn) => {
        btn.onclick = () => {
          if (!ctx.isAlive() || btn.disabled) return;
          if (btn.dataset.ans === q.answer) {
            sfx.right();
            btn.classList.add("right");
            stage.querySelectorAll("[data-ans]").forEach((b) => (b.disabled = true));
            showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
            resolve();
          } else {
            sfx.oops();
            mistakesHere++;
            helped = true;
            btn.classList.add("wrong");
            btn.disabled = true;
            const msg = tryAgain();
            showMsg(bubble, `${esc(msg)} ${esc(q.hint)}`, `${msg} ${q.hint}`, { doSpeak: isVoiceActive() });
          }
        };
      });
    });
  } else {
    stage.innerHTML = `
      <div class="peek-row"><button type="button" class="btn small" data-peek>👀 Peek at guide</button></div>
      <div class="stage-visual">${renderSpecVisual(q)}</div>`;
    stage.querySelector("[data-peek]").onclick = renderPeekModal;

    const hear = ctx.level.grade <= 1;
    await new Promise((resolve) => {
      dock.innerHTML = `
        <div class="choices">
          ${q.choices.map((c) => hear
            ? `<div class="choice-audio-wrap">
                 <button type="button" class="choice-card" data-ans="${esc(c)}">${esc(c)}</button>
                 <button type="button" class="choice-hear" data-hear="${esc(c)}" aria-label="Hear ${esc(c)}">🔊</button>
               </div>`
            : `<button type="button" class="choice-card" data-ans="${esc(c)}">${esc(c)}</button>`
          ).join("")}
        </div>`;

      dock.querySelectorAll("[data-hear]").forEach((h) => {
        h.onclick = (e) => {
          e.stopPropagation();
          sfx.tap();
          speak(h.dataset.hear, { force: true });
        };
      });

      dock.querySelectorAll("[data-ans]").forEach((btn) => {
        btn.onclick = () => {
          if (!ctx.isAlive() || btn.disabled) return;
          if (btn.dataset.ans === q.answer) {
            sfx.right();
            btn.classList.add("right");
            dock.querySelectorAll("[data-ans]").forEach((b) => (b.disabled = true));
            showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
            resolve();
          } else {
            sfx.oops();
            mistakesHere++;
            helped = true;
            btn.classList.add("wrong");
            btn.disabled = true;
            const msg = tryAgain();
            showMsg(bubble, `${esc(msg)} ${esc(q.hint)}`, `${msg} ${q.hint}`, { doSpeak: isVoiceActive() });
          }
        };
      });
    });
  }

  if (ctx.onSolved) await ctx.onSolved(helped, mistakesHere);
}

async function askAlignRuler(stage, dock, bubble, q, ctx) {
  showMsg(bubble, esc(q.prompt), `${ctx.lead}${q.say}`, { doSpeak: isVoiceActive() });
  let offset = q.ruler.startOffset ?? 1;
  let mistakesHere = 0;
  let helped = false;
  let solved = false;
  const pill = (on) => [on ? "align-pill ok" : "align-pill warn", on ? "0 mark ✓ Aligned!" : "Drag the ruler to line up 0"];

  const drawStage = () => {
    const [pillCls, pillTxt] = pill(offset === 0);
    stage.innerHTML = `
      <div class="ruler-stage">
        <div class="vis-box ruler-drag${solved ? "" : " can-drag"}" data-ruler-drag>${rulerSvg({ ...q.ruler, rulerOffset: offset, showZeroGuide: true, showAnswer: solved, size: 368 })}</div>
        <div class="ruler-controls">
          <button type="button" class="btn small" data-slide="-1" ${offset <= RULER_SLIDE.min || solved ? "disabled" : ""}>⬅️ Slide Left</button>
          <span class="${pillCls}" data-pill>${pillTxt}</span>
          <button type="button" class="btn small" data-slide="1" ${offset >= RULER_SLIDE.max || solved ? "disabled" : ""}>Slide Right ➡️</button>
        </div>
      </div>`;

    stage.querySelectorAll("[data-slide]").forEach((b) => {
      b.onclick = () => {
        if (!ctx.isAlive() || solved) return;
        offset += Number(b.dataset.slide);
        sfx.tap();
        if (offset === 0) sfx.snap();
        drawStage();
      };
    });
    wireRulerDrag(stage.querySelector("[data-ruler-drag]"));
  };

  // Drag the ruler itself (finger or mouse), as well as the Slide buttons: it follows the finger, clicks at each
  // step, snaps when let go. Up-and-down stays a page scroll (touch-action: pan-y in app.css).
  const wireRulerDrag = (box) => {
    const svg = box?.querySelector("svg");
    const body = svg?.querySelector("[data-ruler-body]");
    if (!body || solved || !window.PointerEvent) return;
    const pillEl = stage.querySelector("[data-pill]");
    let drag = null;
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved, snap = drag.snap;
      drag = null;
      box.classList.remove("dragging");
      if (!moved || !ctx.isAlive() || solved) return;
      offset = snap;
      drawStage();
    };
    box.addEventListener("pointerdown", (e) => {
      if (!ctx.isAlive() || solved || drag || (e.pointerType === "mouse" && e.button !== 0)) return;
      const w = svg.getBoundingClientRect().width;
      drag = { id: e.pointerId, x: e.clientX, perPx: w > 0 ? svg.viewBox.baseVal.width / w : 1, snap: offset, moved: false };
      box.setPointerCapture?.(e.pointerId);
    });
    box.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dxPx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dxPx) < 4) return; // a tap, not a drag
      if (!drag.moved) { drag.moved = true; box.classList.add("dragging"); }
      e.preventDefault();
      const { live, snap } = dragRuler(offset, dxPx * drag.perPx);
      body.setAttribute("transform", `translate(${((live - offset) * rulerGeom().CAP).toFixed(1)} 0)`);
      if (snap !== drag.snap) {
        drag.snap = snap;
        sfx.tap();
        if (snap === 0) sfx.snap();
        const [cls, txt] = pill(snap === 0);
        if (pillEl) { pillEl.className = cls; pillEl.textContent = txt; }
      }
    });
    box.addEventListener("pointerup", end);
    box.addEventListener("pointercancel", end);
  };

  drawStage();

  await new Promise((resolve) => {
    dock.innerHTML = `
      <div class="choices">
        ${q.choices.map((c) => `<button type="button" class="choice-card" data-ans="${esc(c)}">${esc(c)}</button>`).join("")}
      </div>`;

    dock.querySelectorAll("[data-ans]").forEach((btn) => {
      btn.onclick = () => {
        if (!ctx.isAlive() || btn.disabled) return;
        if (offset !== 0) {
          sfx.oops();
          mistakesHere++;
          helped = true;
          const warn = "Watch out — zero is not lined up yet! Drag or slide the ruler until the green 0 mark lines up first.";
          showMsg(bubble, esc(warn), warn, { doSpeak: isVoiceActive() });
          stage.querySelector(".ruler-stage")?.animate?.([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 240 });
          return;
        }
        if (btn.dataset.ans === q.answer) {
          solved = true;
          sfx.right();
          drawStage();
          btn.classList.add("right");
          dock.querySelectorAll("[data-ans]").forEach((b) => (b.disabled = true));
          showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
          resolve();
        } else {
          sfx.oops();
          mistakesHere++;
          helped = true;
          btn.classList.add("wrong");
          btn.disabled = true;
          const msg = tryAgain();
          showMsg(bubble, `${esc(msg)} ${esc(q.hint)}`, `${msg} ${q.hint}`, { doSpeak: isVoiceActive() });
        }
      };
    });
  });

  if (ctx.onSolved) await ctx.onSolved(helped, mistakesHere);
}

async function askSetClock(stage, dock, bubble, q, ctx) {
  showMsg(bubble, esc(q.prompt), `${ctx.lead}${q.say}`, { doSpeak: isVoiceActive() });
  let totalMin = ((((q.startHour % 12) + 12) % 12) * 60 + q.startMinute) % 720;
  const step = q.stepMinutes || 5;
  const targetStr = formatTime(q.targetHour, q.targetMinute);
  let mistakesHere = 0;
  let helped = false;
  let solved = false;

  const curHM = () => {
    const m = ((totalMin % 720) + 720) % 720;
    return { hour: Math.floor(m / 60) || 12, minute: m % 60 };
  };

  // One-hand questions (grades K–2): only that hand moves; the other stays where it started.
  const only = q.onlyHand || null;
  const fixed = totalMin;
  const lock = (t) => lockClock(t, only, fixed);
  const fade = only === "hour" ? "minute" : only === "minute" ? "hour" : null;
  const btns = clockButtons(step, only);
  const label = (d) => (Math.abs(d) === 60 ? `${d < 0 ? "−" : "+"}1 hr` : `${d < 0 ? "−" : "+"}${Math.abs(d)}m`);

  stage.innerHTML = `
    <div class="clock-stage">
      <div class="vis-box clock-drag" data-face></div>
      <div class="clock-controls">
        ${btns.map((d) => `<button type="button" class="btn small" data-delta="${d}">${label(d)}</button>`).join("")}
      </div>
    </div>`;
  const face = stage.querySelector("[data-face]");

  // Only the face is redrawn (cheap), so a hand can be dragged without the page jumping.
  const drawClock = () => {
    const hm = curHM();
    face.innerHTML = clockSvg({ hour: hm.hour, minute: hm.minute, showMinuteRing: !!q.showMinuteRing || step < 30, size: 224, fade });
    face.classList.toggle("done", solved);
    stage.querySelectorAll("[data-delta]").forEach((b) => { b.disabled = solved; });
  };

  stage.querySelectorAll("[data-delta]").forEach((b) => {
    b.onclick = () => {
      if (!ctx.isAlive() || solved) return;
      totalMin = lock(totalMin + Number(b.dataset.delta));
      sfx.tap();
      drawClock();
    };
  });

  // Drag a hand round the face (mouse, finger or pen). The buttons still work; an old browser without pointer
  // events just has the buttons.
  if (typeof window !== "undefined" && "PointerEvent" in window) {
    let drag = null;
    let lastTick = 0;
    const where = (e) => {
      const box = face.querySelector("svg")?.getBoundingClientRect();
      if (!box || !box.width) return null;
      const k = 220 / box.width; // the clock's viewBox is 220 wide
      const x = (e.clientX - box.left) * k - CLOCK.cx, y = (e.clientY - box.top) * k - CLOCK.cy;
      return { deg: ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360, dist: Math.hypot(x, y) };
    };
    face.addEventListener("pointerdown", (e) => {
      if (!ctx.isAlive() || solved || drag) return;
      const p = where(e);
      const hand = p && (only ? (p.dist <= CLOCK.r * 1.25 ? only : null) : pickHand(totalMin, p.deg, p.dist, CLOCK.r));
      if (!hand) return;
      e.preventDefault();
      try { face.setPointerCapture(e.pointerId); } catch { /* older browsers */ }
      drag = { id: e.pointerId, hand, deg: p.deg, raw: totalMin, keep: totalMin % 60 };
      face.classList.add("dragging", `drag-${hand}`);
    });
    face.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = where(e);
      if (!p) return;
      e.preventDefault();
      drag.raw = turnHand(drag.raw, drag.hand, drag.deg, p.deg);
      drag.deg = p.deg;
      const next = lock(snapClock(drag.raw, drag.hand, step, drag.keep));
      if (next !== totalMin) {
        totalMin = next;
        const now = Date.now();
        if (now - lastTick > 70) { sfx.tap(); lastTick = now; } // a soft tick as it clicks round
        drawClock();
      }
    });
    const letGo = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      face.classList.remove("dragging", "drag-minute", "drag-hour");
    };
    face.addEventListener("pointerup", letGo);
    face.addEventListener("pointercancel", letGo);
  }

  drawClock();

  await new Promise((resolve) => {
    dock.innerHTML = `
      <button type="button" class="btn big primary" data-check-clock>✓ Check Clock</button>
      <p class="hint">${only === "hour" ? "Drag the short red hand to turn it" : only === "minute" ? "Drag the long blue hand to turn it" : "Red short hand = hour · Blue long hand = minutes · Drag a hand to turn it"}</p>`;

    dock.querySelector("[data-check-clock]").onclick = () => {
      if (!ctx.isAlive() || solved) return;
      const hm = curHM();
      const got = formatTime(hm.hour, hm.minute);
      if (got === targetStr) {
        solved = true;
        sfx.right();
        drawClock();
        showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
        resolve();
      } else {
        sfx.oops();
        mistakesHere++;
        helped = true;
        const now = only === "hour" ? `Right now the short red hand is on ${hm.hour}.`
          : only === "minute" ? `Right now the long blue hand shows ${step >= 30 ? (hm.minute === 0 ? "o'clock" : "half past") : `${hm.minute} minutes`}.`
          : `Right now the clock shows ${got}.`;
        const msg = `${now} ${q.hint}`;
        showMsg(bubble, esc(msg), msg, { doSpeak: isVoiceActive() });
      }
    };
  });

  if (ctx.onSolved) await ctx.onSolved(helped, mistakesHere);
}

async function askBuildMoney(stage, dock, bubble, q, ctx) {
  showMsg(bubble, esc(q.prompt), `${ctx.lead}${q.say}`, { doSpeak: isVoiceActive() });
  const counts = {};
  const history = [];
  let mistakesHere = 0;
  let helped = false;
  let solved = false;

  const totalItems = () => Object.values(counts).reduce((a, b) => a + b, 0);

  const drawMoney = () => {
    stage.innerHTML = `
      <div class="money-stage">
        <div class="vis-box">${moneyTraySvg(counts, { size: 332 })}</div>
        <div class="denom-row">
          ${q.denominations.map((k) => {
            const m = MONEY_META[k];
            return `<button type="button" class="denom-btn" data-add="${k}" ${solved || totalItems() >= 20 ? "disabled" : ""}>
              ${coinSvg(k, { size: 40 })}
              <span>+${esc(m.tag)}</span>
            </button>`;
          }).join("")}
        </div>
        <div class="tray-tools">
          <button type="button" class="btn small" data-undo ${!history.length || solved ? "disabled" : ""}>↩ Undo</button>
          <button type="button" class="btn small" data-clear ${!history.length || solved ? "disabled" : ""}>🗑️ Clear</button>
        </div>
      </div>`;

    stage.querySelectorAll("[data-add]").forEach((b) => {
      b.onclick = () => {
        if (!ctx.isAlive() || solved || totalItems() >= 20) return;
        const k = b.dataset.add;
        counts[k] = (counts[k] || 0) + 1;
        history.push(k);
        sfx.add(history.length);
        drawMoney();
      };
    });
    stage.querySelector("[data-undo]").onclick = () => {
      if (!history.length || solved) return;
      const k = history.pop();
      counts[k] = Math.max(0, (counts[k] || 0) - 1);
      sfx.away(history.length);
      drawMoney();
    };
    stage.querySelector("[data-clear]").onclick = () => {
      if (!history.length || solved) return;
      for (const k of Object.keys(counts)) delete counts[k];
      history.length = 0;
      sfx.back();
      drawMoney();
    };
  };

  drawMoney();

  await new Promise((resolve) => {
    dock.innerHTML = `<button type="button" class="btn big primary" data-check-money>✓ Check Tray</button>`;
    dock.querySelector("[data-check-money]").onclick = () => {
      if (!ctx.isAlive() || solved) return;
      const res = checkMoney(counts, q.targetCents);
      if (res.ok) {
        solved = true;
        sfx.right();
        drawMoney();
        showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
        resolve();
      } else {
        sfx.oops();
        mistakesHere++;
        helped = true;
        const rel = res.diff > 0 ? "Need a little more!" : "Too much — remove or clear some!";
        const msg = `Your tray totals ${formatMoney(res.total)}. ${rel} ${q.hint}`;
        showMsg(bubble, esc(msg), msg, { doSpeak: isVoiceActive() });
      }
    };
  });

  if (ctx.onSolved) await ctx.onSolved(helped, mistakesHere);
}

async function askPourJug(stage, dock, bubble, q, ctx) {
  showMsg(bubble, esc(q.prompt), `${ctx.lead}${q.say}`, { doSpeak: isVoiceActive() });
  let fill = q.start;
  let mistakesHere = 0;
  let helped = false;
  let solved = false;
  let showGoal = false; // the red Goal line is a hint: it appears after a wrong Check or when 💡 is tapped

  const drawJug = () => {
    stage.innerHTML = `
      <div class="jug-stage">
        <div class="vis-box">${pitcherSvg({ capacity: q.capacity, fill, target: showGoal || solved ? q.target : null, unit: q.unit, tickStep: q.step, size: 196 })}</div>
        <div class="jug-controls">
          <button type="button" class="btn" data-pour="-1" ${fill <= 0 || solved ? "disabled" : ""}>− Pour Out ${esc(plural(q.step, q.unit))}</button>
          <button type="button" class="btn primary" data-pour="1" ${fill >= q.capacity || solved ? "disabled" : ""}>+ Pour In ${esc(plural(q.step, q.unit))}</button>
        </div>
      </div>`;

    stage.querySelectorAll("[data-pour]").forEach((b) => {
      b.onclick = () => {
        if (!ctx.isAlive() || solved) return;
        const next = Math.max(0, Math.min(q.capacity, fill + Number(b.dataset.pour) * q.step));
        if (next === fill) return;
        fill = next;
        sfx.add(Math.round((fill / q.capacity) * 10));
        drawJug();
      };
    });
  };
  ctx.onHint?.(() => { if (!showGoal && !solved) { showGoal = true; drawJug(); } });

  drawJug();

  await new Promise((resolve) => {
    dock.innerHTML = `<button type="button" class="btn big primary" data-check-jug>✓ Check Pitcher</button>`;
    dock.querySelector("[data-check-jug]").onclick = () => {
      if (!ctx.isAlive() || solved) return;
      if (fill === q.target) {
        solved = true;
        sfx.right();
        drawJug();
        showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
        resolve();
      } else {
        sfx.oops();
        mistakesHere++;
        helped = true;
        showGoal = true;
        drawJug();
        const msg = `The pitcher holds ${plural(fill, q.unit)}. Here is a red Goal line to help: line the water up with ${plural(q.target, q.unit)}!`;
        showMsg(bubble, esc(msg), msg, { doSpeak: isVoiceActive() });
      }
    };
  });

  if (ctx.onSolved) await ctx.onSolved(helped, mistakesHere);
}

async function askPlotX(stage, dock, bubble, q, ctx) {
  showMsg(bubble, esc(q.prompt), `${ctx.lead}${q.say}`, { doSpeak: isVoiceActive() });
  let pickedVal = null;
  let mistakesHere = 0;
  let helped = false;
  let solved = false;

  const drawPlot = () => {
    const pts = pickedVal == null ? q.chart.points : [...q.chart.points, pickedVal];
    stage.innerHTML = `
      <div class="plot-stage">
        <div class="vis-box">${chartSvg({ ...q.chart, points: pts, interactive: !solved, size: 356 })}</div>
        <p class="muted small" style="margin:6px 0 0">${pickedVal == null ? "Tap any column on the line plot to place your X." : `Selected X at <b>${esc(fracLabel(pickedVal))} ${esc(q.chart.unit || "")}</b>.`}</p>
      </div>`;

    stage.querySelectorAll(".plot-hit[data-val]").forEach((hit) => {
      hit.style.cursor = solved ? "default" : "pointer";
      const pickHit = () => {
        if (!ctx.isAlive() || solved) return;
        pickedVal = Number(hit.dataset.val);
        sfx.tap();
        drawPlot();
        updateDockBtn();
      };
      hit.onclick = pickHit;
      hit.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickHit(); }
      };
    });
  };

  let updateDockBtn = () => {};

  await new Promise((resolve) => {
    dock.innerHTML = `<button type="button" class="btn big primary" data-check-plot disabled>✓ Check Plot</button>`;
    const checkBtn = dock.querySelector("[data-check-plot]");
    updateDockBtn = () => {
      checkBtn.disabled = pickedVal == null || solved;
    };

    checkBtn.onclick = () => {
      if (!ctx.isAlive() || solved || pickedVal == null) return;
      if (Math.abs(pickedVal - q.targetVal) < 1e-6) {
        solved = true;
        sfx.right();
        drawPlot();
        checkBtn.disabled = true;
        showMsg(bubble, `<b>${esc(praise())}</b> ${esc(q.why)}`, `${praise()} ${q.why}`, { doSpeak: isVoiceActive() });
        resolve();
      } else {
        sfx.oops();
        mistakesHere++;
        helped = true;
        const msg = `You placed X at ${fracLabel(pickedVal)} ${q.chart.unit || ""}. ${q.hint}`;
        showMsg(bubble, esc(msg), msg, { doSpeak: isVoiceActive() });
      }
    };

    drawPlot();
  });

  if (ctx.onSolved) await ctx.onSolved(helped, mistakesHere);
}

const ASK = {
  choose: askChoose,
  "intro-match": askIntroMatch,
  "align-ruler": askAlignRuler,
  "set-clock": askSetClock,
  "build-money": askBuildMoney,
  "pour-jug": askPourJug,
  "plot-x": askPlotX,
};

// ───────── round orchestrator ─────────

async function play(id, { skipIntro = false, replay = false } = {}) {
  const token = ++activeRun;
  const isAlive = () => token === activeRun;
  const level = levelById(id) || LEVELS[0];
  setVoiceGrade(level.grade <= 1 ? "K" : String(level.grade)); // Grades K-1: the voice is never auto-muted

  document.body.classList.add("in-game");
  app.innerHTML = `
    <section class="play">
      <div class="play-top">
        <a class="icon-btn" href="#/" aria-label="Home">✕</a>
        <div class="dots">${Array.from({ length: PER_LEVEL }, (_, i) => `<i data-dot="${i}"></i>`).join("")}</div>
        ${AGAIN_BUTTON}
        <button type="button" class="icon-btn" data-repeat aria-label="Say again">💬</button>
        <button type="button" class="icon-btn" data-hint aria-label="Hint">💡</button>
        <button type="button" class="icon-btn" data-scratch aria-label="Scratchpad" hidden>✏️</button>
        <button type="button" class="icon-btn toggle" data-voice aria-label="Read aloud">🔊</button>
      </div>
      <div class="bubble">
        <span class="mascot" aria-hidden="true">🧭</span>
        <p class="say"></p>
      </div>
      <div class="stage-wrap" data-stagewrap><div class="stage" data-stage></div></div>
      <div class="dock" data-dock></div>
    </section>`;

  const topEl = app.querySelector(".play-top");
  const bubble = app.querySelector(".bubble");
  const stage = app.querySelector("[data-stage]");
  const dock = app.querySelector("[data-dock]");
  const voiceBtn = app.querySelector("[data-voice]");
  wireVoiceToggle(voiceBtn);
  const pad = mountScratchpad({ host: app.querySelector("[data-stagewrap]"), button: app.querySelector("[data-scratch]") });
  const seenModes = new Set(replay ? levelScenes(level).map((s) => s.key) : []);
  if (level.introCards) { seenModes.add("intro-find"); seenModes.add("intro-name"); }
  let hintHook = null;

  let currentQ = null;
  let currentHelped = false;
  app.querySelector("[data-repeat]").onclick = () => {
    const t = currentQ ? (currentQ.say || currentQ.prompt) : level.say;
    speak(t, { force: true });
  };
  app.querySelector("[data-hint]").onclick = () => {
    if (!currentQ) { speak(level.say, { force: true }); return; }
    currentHelped = true;
    hintHook?.();
    const h = currentQ.hint || level.say;
    showMsg(bubble, `💡 ${esc(h)}`, h, { doSpeak: true, force: true });
  };

  // 📖 opens the level's intro again over the question (kit/lesson.js); back, the question is said again.
  const again = wireAgain(app.querySelector("[data-intro-again]"), (box, onClose) => (level.introCards
    ? showMontessoriExplorer(box, null, null, level, isAlive, { again: true })
    : showAnimatedLesson(box, null, null, level, isAlive, seenModes, { again: true, onClose })), {
    onBack: () => { if (currentQ && isAlive()) speak(currentQ.say || currentQ.prompt); },
  });

  if (!skipIntro) {
    if (level.introCards) await showMontessoriExplorer(stage, dock, bubble, level, isAlive);
    else await showAnimatedLesson(stage, dock, bubble, level, isAlive, seenModes);
    if (!isAlive()) return;
  }
  again.on(); // from the first question on (and on "Play again", which skips the intro)

  const questions = makeLevel(level);
  let totalMistakes = 0;

  for (let i = 0; i < questions.length; i++) {
    if (!isAlive()) return;
    currentQ = questions[i];
    currentHelped = false;
    hintHook = null;
    pad.reset();
    pad.setEnabled(wantsScratch(level, currentQ));
    const key = sceneKey(currentQ);
    if (!seenModes.has(key) && levelScenes(level).some((s) => s.key === key)) {
      seenModes.add(key);
      again.off(); // a "Watch how" card is showing, not a question
      await showWatchHow(stage, dock, bubble, level, key, isAlive);
      if (!isAlive()) return;
      again.on();
    }
    topEl.querySelectorAll("[data-dot]").forEach((d, idx) => d.classList.toggle("now", idx === i));

    const askFn = ASK[currentQ.type] || askChoose;
    const lead = i === 0 ? "" : `${leadIn()} `;
    await askFn(stage, dock, bubble, currentQ, {
      level,
      lead,
      isAlive,
      onHint: (fn) => { hintHook = fn; },
      onSolved: async (helped, mistakesHere) => {
        if (!isAlive()) return;
        totalMistakes += mistakesHere;
        markDot(topEl, i, helped || currentHelped);
        S.solvedOne();
        await nextButton(dock, i === questions.length - 1 ? "Finish ★" : "Next ➜");
      },
    });
  }

  pad.destroy();
  if (!isAlive()) return;
  const idx = LEVELS.findIndex((x) => x.id === level.id);
  const nextLvl = LEVELS[idx + 1] || null;
  const stars = starsFor(totalMistakes);
  showFinish(app, {
    id: level.id,
    stars,
    mistakes: totalMistakes,
    title: level.title,
    done: `Completed ${level.title}!`,
    again: `#/play/${level.id}/go`,
    onAgain: () => play(level.id, { skipIntro: true, replay: true }),
    next: nextLvl ? { href: `#/play/${nextLvl.id}`, label: `Next: ${nextLvl.emoji} ${nextLvl.title} →` } : null,
  });
}

// ───────── router boot ─────────

const route = createRouter(
  [
    [/^$/, () => { viewHome(); mountKeepGoing(app, "measure", todayMod); }],
    [/^play\/([\w-]+)(?:\/(go))?$/, (id, go) => play(id, { skipIntro: go === "go" })],
    [/^watch\/([\w-]+)$/, (id) => viewWatch(app, id)],
    [/^grownups$/, () => viewGrownupsPage()],
  ],
  { before: () => { activeRun++; stop({ count: false }); } }
);
route();
