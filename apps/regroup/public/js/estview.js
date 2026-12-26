// Estimation screens: a round of questions (tap on the number line, or pick from choices), and the
// animated "Watch how" demo. The pure question making is in estimate.js, the cards in estlessons.js.

import { makeEstLevel, estLevel, EST_LEVELS, fmt } from "./estimate.js";
import { estIntro, demoFrames, lineHtml, posOf } from "./estlessons.js";
import * as B from "./board.js";
import { speak, stop } from "./kit/tts.js";
import { wireVoiceToggle } from "./kit/ui.js";
import { sfx } from "./kit/sound.js";
import * as S from "./kit/store.js";
import { showLesson, AGAIN_BUTTON, wireAgain, lessonAgain } from "./kit/lesson.js";
import { leadIn } from "./ways.js";
import { ROUNDS } from "./math.js";
import { hostPic } from "./things.js";
import { hostReads, mixRounds } from "./host-voice.js";

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const GOOD = ["Yes!", "That's right!", "You got it!", "Great!", "Nice estimating!", "Super!"];

function shell(app, level, { watch = false, count = 0 } = {}) {
  document.body.classList.add("in-game");
  hostReads(level.grade); // this grade's animal reads
  app.innerHTML = `
    <section class="play sense est">
      <div class="play-top">
        <a class="icon-btn" href="#/" aria-label="Exit">✕</a>
        <div class="dots" aria-label="Progress">${watch ? `<span class="watch-tag">🎬 Watch how</span>` : Array.from({ length: count }, (_, j) => `<i data-dot="${j}"></i>`).join("")}</div>
        ${watch ? "" : AGAIN_BUTTON}
        <button class="icon-btn toggle" data-voice aria-pressed="${S.settings().readAloud}" title="Read aloud">🔊</button>
      </div>
      <div class="bubble" aria-live="polite">
        <span class="mascot" aria-hidden="true">${hostPic(level.grade)}</span>
        <p class="say"></p>
        <button class="icon-btn replay" aria-label="Say it again">🔁</button>
      </div>
      <div class="lesson-slot"></div>
      <div class="q-card est-card"></div>
      <div class="q-choices"></div>
      <p class="q-explain" aria-live="polite"></p>
    </section>
    <div class="dock"></div>`;
  const $ = (s) => app.querySelector(s);
  let last = "";
  const say = (text) => { $(".say").textContent = text; last = text; B.pop($(".bubble"), 1.03); return speak(text); };
  wireVoiceToggle($("[data-voice]"));
  $(".replay").onclick = () => speak(last, { force: true });
  return { $, say, sayAgain: () => last && speak(last) };
}

// ───────── a round ─────────

export function viewEstimate(app, id, { finish }) {
  const level = estLevel(id);
  if (!level) { location.hash = "#/"; return; }
  const round = mixRounds(level.id, ROUNDS, (n) => makeEstLevel(level, n));
  const { $, say, sayAgain } = shell(app, level, { count: round.length });
  const dock = $(".dock");
  let k = 0, mistakes = 0, alive = true;

  function show() {
    const q = round[k];
    app.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("now", +d.dataset.dot === k));
    dock.innerHTML = "";
    $(".q-explain").textContent = "";
    const card = $(".q-card"), choices = $(".q-choices");
    card.className = `q-card est-card est-${q.type}`;
    choices.className = "q-choices";
    if (q.type === "line") {
      card.innerHTML = lineHtml({ n: q.n, lo: q.lo, hi: q.hi, buttons: true, emoji: level.emoji });
      choices.innerHTML = "";
    } else {
      const sign = q.op === "add" ? "+" : "−";
      card.innerHTML = q.type === "choice" ? `<span class="est-big">${fmt(q.n)}</span><small class="est-note">nearest ${q.p === 10 ? "ten" : q.p === 100 ? "hundred" : "thousand"}</small>`
        : q.type === "estimate" ? `<span class="est-big">${fmt(q.a)} ${sign} ${fmt(q.b)} <b class="about">≈</b> ?</span><small class="est-note"><b class="about">≈</b> means about</small>`
        : `<span class="est-big">${fmt(q.a)} ${sign} ${fmt(q.b)} = ${fmt(q.claim)}</span><small class="est-note">Our estimate: <b>${fmt(q.best)}</b></small>`;
      choices.className = `q-choices kind-est n${q.choices.length}${q.type === "check" ? " yesno" : ""}`;
      choices.innerHTML = q.choices.map((c, j) => `<button class="choice-card est-choice" data-j="${j}"><b>${c.label}</b></button>`).join("");
    }
    B.pop(card, 1.03);
    say(k === 0 ? q.say : `${leadIn()} ${q.say}`);
    const valueOf = (b) => (b.dataset.j !== undefined ? q.choices[+b.dataset.j].value : Number(b.dataset.v));
    const all = () => [...app.querySelectorAll(".nl-end, .est-choice")];
    let tries = 0;
    all().forEach((b) => {
      b.onclick = () => {
        if (b.disabled || !alive) return;
        sfx.select();
        if (valueOf(b) === q.answer) return correct(b, false);
        tries++; q.tries = tries; mistakes++;
        b.disabled = true; b.classList.add("wrong");
        B.shake(b); sfx.oops();
        if (tries >= 2) correct(all().find((x) => valueOf(x) === q.answer), true);
        else say(q.hint);
      };
    });
  }

  function correct(btn, shown) {
    const q = round[k], tries = q.tries ?? 0;
    app.querySelectorAll(".nl-end, .est-choice").forEach((b) => { b.disabled = true; });
    btn.classList.add("right");
    if (q.type === "line") { // the little hopper jumps to the rounded number
      const dot = app.querySelector(".nl-dot");
      dot.style.left = `${posOf(q.answer, q.lo, q.hi)}%`;
      dot.classList.add("hop");
      dot.querySelector("b").textContent = `≈ ${fmt(q.answer)}`;
    }
    if (!shown) { sfx.right(); B.confetti(18); } else sfx.land();
    $(".q-explain").textContent = q.explain;
    say(`${shown ? "Here's the answer." : pick(GOOD)} ${q.explainSay}`);
    app.querySelector(`[data-dot="${k}"]`)?.classList.add(tries > 0 ? "assisted" : "done");
    S.solvedOne();
    dock.innerHTML = `<button class="btn big primary pulse" data-next>${k < round.length - 1 ? "Next ▶" : "Finish 🏁"}</button>`;
    dock.querySelector("[data-next]").onclick = () => {
      if (!alive) return;
      k++;
      if (k < round.length) show();
      else finish(level, mistakes, EST_LEVELS[EST_LEVELS.indexOf(level) + 1]);
    };
  }

  // 📖 opens the "How it works" card again over a question (kit/lesson.js).
  const intro = estIntro(level);
  const again = wireAgain($("[data-intro-again]"), intro && lessonAgain(intro), { onBack: sayAgain });
  $(".q-card").hidden = true;
  $(".say").textContent = "Here's how it works!";
  showLesson($(".lesson-slot"), intro).then(() => {
    if (!alive) return;
    again.on();
    $(".q-card").hidden = false;
    show();
  });
  return () => { alive = false; stop({ count: false }); };
}

// ───────── watch how ─────────

export function viewEstWatch(app, id, { again }) {
  const level = estLevel(id);
  if (!level) { location.hash = "#/"; return; }
  const { $, say } = shell(app, level, { watch: true });
  const card = $(".q-card");
  card.className = "q-card est-card est-demo";
  $(".q-choices").remove();
  const dock = $(".dock");
  let alive = true;
  (async () => {
    for (const f of demoFrames(level)) {
      if (!alive) return;
      if (f.html) { card.innerHTML = f.html; B.pop(card, 1.03); }
      if (f.clearRows) card.querySelector(".est-rows")?.remove();
      const spoken = say(f.say);
      if (f.focus != null) card.querySelectorAll(".nl-end").forEach((e) => e.classList.toggle("focus", Number(e.dataset.v) === f.focus));
      if (f.hop != null) {
        await wait(500);
        const dot = card.querySelector(".nl-dot");
        const ends = [...card.querySelectorAll(".nl-end")].map((e) => Number(e.dataset.v));
        dot.style.left = `${posOf(f.hop, Math.min(...ends), Math.max(...ends))}%`;
        dot.classList.add("hop");
        sfx.land();
      }
      if (f.rows) {
        let box = card.querySelector(".est-rows");
        if (!box) { box = document.createElement("div"); box.className = "est-rows"; card.append(box); }
        for (const r of f.rows) { const row = document.createElement("div"); row.className = "est-row"; row.innerHTML = r; box.append(row); B.pop(row, 1.05); sfx.pop(); }
      }
      await Promise.all([spoken, wait(1500)]);
      await wait(300);
    }
    if (!alive) return;
    speak("Now it's your turn!");
    dock.innerHTML = `<div class="row center"><a class="btn big" href="#/watch/${level.id}" data-again>🔁 Watch again</a><a class="btn big primary pulse" href="#/play/${level.id}">▶ My turn!</a></div>`;
    dock.querySelector("[data-again]").onclick = (e) => { e.preventDefault(); again(); };
  })();
  return () => { alive = false; stop({ count: false }); };
}
