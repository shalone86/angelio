// Playing a Story: read it page by page (tap any word to hear it, or "Read it to me"), then 3 or 4 questions, one at a time:
// the question is said out loud, three big answers to tap (each with its own 🔊), "Look back at the story" any time.
// A wrong tap is kind and lets them try again; after two misses the answer shows, with the sentence from the story that tells
// it when that is easy to find (stories.js clueFor). Stars come from the questions answered right the first time.
import * as S from "./kit/store.js";
import { speak, stop, unmark } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { leadIn, praise, tryAgain, vary } from "./kit/vary.js";
import { esc, nextButton, markDot, showFinish, wireVoiceToggle } from "./kit/ui.js";
import { clueFor } from "./stories.js";
import { starsFor } from "./reading.js";

const LETTERS_ONLY = /[^A-Za-z']/g;

/** One page of the story as tappable words. */
export function pageHtml(text) {
  return `<p class="sentence story-text" lang="en">${text.split(/\s+/).map((w, i) => `<button type="button" class="sw" data-own-sound data-w="${i}">${esc(w)}</button>`).join(" ")}</p>`;
}

/** Play one story. `stage.story` is { title, pages, quiz }. Returns the clean-up function the router wants. */
export function playStory(app, stage, { route, next }) {
  const story = stage.story, n = story.quiz.length;
  document.body.classList.add("in-game");
  app.innerHTML = `
    <section class="play story-play">
      <div class="play-top">
        <a class="icon-btn" href="#/" aria-label="Exit">✕</a>
        <div class="dots">${Array.from({ length: n }, (_, k) => `<i data-dot="${k}"></i>`).join("")}</div>
        <button class="icon-btn" data-read title="Say it again" aria-label="Say it again">💬</button>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="bubble" aria-live="polite"><span class="mascot" aria-hidden="true">${stage.emoji}</span><p class="say"></p></div>
      <div class="card board story-board"></div>
    </section>
    <div class="dock"></div>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const bubble = app.querySelector(".bubble"), dock = app.querySelector(".dock"), board = app.querySelector(".board"), play = app.querySelector(".play");
  let alive = true, saying = "", mistakes = 0;
  const tell = (text, voice = text) => {
    bubble.querySelector(".say").innerHTML = esc(unmark(text));
    bubble.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.03)" }, { transform: "scale(1)" }], { duration: 280 });
    return speak(voice);
  };
  const dockRoom = window.ResizeObserver && new ResizeObserver(() => play.style.setProperty("--dock-h", `${dock.offsetHeight}px`));
  dockRoom?.observe(dock);
  app.querySelector("[data-read]").onclick = () => saying && speak(saying, { force: true });

  /** The story, a page at a time. Resolves when the child goes on (`doneLabel`). `back` adds a way out to the question. */
  function readStory({ doneLabel, back = null, hello = null }) {
    return new Promise((resolve) => {
      let page = 0;
      const draw = () => {
        const last = page === story.pages.length - 1;
        saying = story.pages[page];
        board.innerHTML = `
          <div class="story-card">
            <div class="story-head"><h2 class="story-title">${esc(story.title)}</h2>${back ? `<button type="button" class="btn small" data-back>↩ Back to the question</button>` : ""}</div>
            ${pageHtml(story.pages[page])}
            <button class="btn small read-me" data-own-sound>🔊 Read it to me</button>
            <div class="page-dots" aria-label="Page ${page + 1} of ${story.pages.length}">${story.pages.map((_, i) => `<i class="${i === page ? "on" : ""}"></i>`).join("")}</div>
          </div>`;
        const words = story.pages[page].split(/\s+/);
        board.querySelectorAll(".sw").forEach((b) => b.onclick = () => { b.classList.add("heard"); stop(); speak(words[+b.dataset.w].replace(LETTERS_ONLY, ""), { force: true }); });
        board.querySelector(".read-me").onclick = () => speak(story.pages[page], { force: true });
        if (back) board.querySelector("[data-back]").onclick = () => { stop(); resolve(); };
        dock.innerHTML = `<div class="story-nav">
          <button class="btn big" data-prev ${page ? "" : "disabled"} aria-label="Back a page">◀</button>
          <button class="btn big primary${last ? " pulse" : ""}" data-go>${last ? doneLabel : "Next page ▶"}</button></div>`;
        dock.querySelector("[data-prev]").onclick = () => { stop(); page--; draw(); window.scrollTo({ top: 0 }); };
        dock.querySelector("[data-go]").onclick = () => { stop(); if (last) resolve(); else { page++; draw(); window.scrollTo({ top: 0 }); } };
      };
      draw();
      if (hello) tell(hello); // said once, when the story first opens
    });
  }

  /** One question. Resolves after the right answer (or the shown one). Looking back and coming back keeps the same question. */
  async function ask(q, k) {
    const st = { tried: new Set(), done: false };
    // The question is said by itself; each answer has its own 🔊 (a long list read out at once is too much to hold in mind).
    const clue = clueFor(story, q);
    let misses = 0, resolveAsk;
    const finished = new Promise((r) => { resolveAsk = r; });
    const draw = () => {
      saying = q.q;
      board.innerHTML = `
        <div class="q-card">
          <p class="q-text" lang="en">${esc(q.q)}</p>
          <button class="icon-btn q-say" data-own-sound data-q-say aria-label="Hear the question">🔊</button>
        </div>
        <div class="sentence-choices story-answers">${q.choices.map((c, i) => `
          <div class="pick-row">
            <button class="choice-card sentence-card${st.tried.has(i) ? " wrong" : ""}${st.done && i === q.answer ? " right" : ""}" data-v="${i}" ${st.tried.has(i) || st.done ? "disabled" : ""}>${esc(c)}</button>
            <button class="icon-btn say-row" data-own-sound data-say-row="${i}" aria-label="Hear this answer">🔊</button>
          </div>`).join("")}</div>
        ${st.done && st.shown && clue ? `<p class="clue"><span aria-hidden="true">📖</span> “${esc(clue)}”</p>` : ""}
        ${st.done ? "" : `<button type="button" class="btn small look-back${misses ? " nudge" : ""}" data-look>📖 Look back at the story</button>`}`;
      board.querySelector("[data-q-say]").onclick = () => speak(q.q, { force: true });
      board.querySelectorAll("[data-say-row]").forEach((b) => b.onclick = () => speak(q.choices[+b.dataset.sayRow], { force: true }));
      board.querySelector("[data-look]")?.addEventListener("click", async () => {
        stop();
        await readStory({ doneLabel: "Back to the question ▶", back: true });
        if (!alive) return;
        draw(); dock.innerHTML = "";
        speak(q.q);
      });
      board.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => pick(+b.dataset.v));
    };
    const pick = (i) => {
      if (!alive || st.done || st.tried.has(i)) return;
      stop(); sfx.select();
      if (i === q.answer) {
        st.done = true; draw(); sfx.right(); FX.confetti(18);
        const p = praise(); tell(p, `${p} ${q.choices[i]}.`);
        return resolveAsk();
      }
      st.tried.add(i); misses++; sfx.oops();
      if (misses === 1) mistakes++; // one mistake per question, however many taps
      if (misses < 2) {
        draw(); FX.shake(board.querySelector(`[data-v="${i}"]`));
        const t = tryAgain(); tell(t, `${t} You can look back at the story.`);
        return;
      }
      st.done = true; st.shown = true; draw();
      const line = `Here's the answer. ${q.choices[q.answer]}.${clue ? ` The story says: ${clue}` : ""}`;
      tell("Here's the answer.", line);
      resolveAsk("shown");
    };
    draw();
    tell(`Question ${k + 1} of ${n}`, `${k ? `${leadIn()} ` : ""}${q.q}`);
    return finished;
  }

  (async () => {
    await readStory({ doneLabel: "Questions ▶", hello: "Read the story. Tap any word to hear it!" });
    if (!alive) return;
    for (let k = 0; k < n && alive; k++) {
      app.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("now", +d.dataset.dot === k));
      if (window.scrollY > 0) window.scrollTo({ top: 0 });
      dock.innerHTML = "";
      const before = mistakes;
      const how = await ask(story.quiz[k], k);
      if (!alive) return;
      markDot(app, k, mistakes > before);
      S.solvedOne();
      const label = k < n - 1 ? "Next ▶" : "Finish 🏁";
      if (how === "shown") await new Promise((go) => { dock.innerHTML = `<button class="btn big primary pulse" data-next>${label}</button>`; dock.querySelector("[data-next]").onclick = () => go(); }); // time to read the sentence
      else await nextButton(dock, label);
    }
    if (!alive) return;
    showFinish(app, {
      id: stage.id, stars: starsFor(mistakes), mistakes, title: vary("finish", ["You did it!", "Super reading!", "Wonderful work!", "Way to go!"]),
      done: `${n} questions done.`, again: `#/play/${stage.id}`, onAgain: route,
      next: next ? { href: `#/play/${next.id}`, label: `Next: ${next.emoji} ${next.title} ▶` } : null,
    });
  })();
  return () => { alive = false; dockRoom?.disconnect(); };
}
