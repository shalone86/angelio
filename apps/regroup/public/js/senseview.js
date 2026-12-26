// Number Sense rounds: standard form, expanded form, number words, blocks and place value,
// as multiple-choice questions. Every place keeps its color (the help); for "which place"
// questions the number starts plain and lights up in color once it's answered.
// Grades 4-5 (sense45.js) add big numbers, comparing (> < =), ten times as much, and decimals to thousandths.

import { INT_PLACES } from "./math.js";
import { wordParts, expandedParts, explain, words, senseLevel, SENSE_LEVELS, QUESTIONS_PER_ROUND, placeDigits, placeInfo, placeClass, fmtN, splitNum } from "./sense.js";
import { roundFor } from "./sense45.js";
import { pairsHtml } from "./sense12.js";
import * as B from "./board.js";
import { speak } from "./kit/tts.js";
import { wireVoiceToggle } from "./kit/ui.js";
import { sfx } from "./kit/sound.js";
import * as S from "./kit/store.js";
import { showLesson, AGAIN_BUTTON, wireAgain, lessonAgain } from "./kit/lesson.js";
import { senseIntro } from "./lessons.js";
import { leadIn } from "./ways.js";
import { ROUNDS } from "./math.js";
import { hostPic } from "./things.js";
import { hostReads, mixRounds } from "./host-voice.js";

const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** Grades 4-5 lines read well aloud: 1/10 is "one tenth", × is "times". */
export const sayable = (t) => String(t).replace(/1\/100\b/g, "one hundredth").replace(/1\/10\b/g, "one tenth")
  .replace(/ × /g, " times ").replace(/ = /g, " equals ").replace(/ < /g, " is less than ").replace(/ > /g, " is greater than ");
const SIGN_LABEL = { "<": "is less than", "=": "is equal to", ">": "is greater than" };

// ───────── renderers (each place in its color) ─────────

/** A number with each digit in its place's color, with its comma (5 digits up) or point. `mark`: a place or a list of them. */
export function numberHtml(x, { plain = false, mark = null } = {}) {
  const marks = [].concat(mark ?? []);
  const commas = splitNum(x).whole.length >= 5;
  const ds = placeDigits(x);
  return `<span class="num-big${ds.length >= 5 ? " long" : ""}">${ds.map(({ ch, i }) => {
    const pt = i === -1 ? `<b class="nd pt">.</b>` : "";
    const cm = commas && i > 0 && i % 3 === 0 ? `<b class="nd cm">,</b>` : "";
    return `${pt}<b class="nd ${plain ? "plain" : placeClass(i)}${marks.includes(i) ? " marked" : ""}" data-place="${i}" data-l="${placeInfo(i).letter}">${ch}</b>${cm}`;
  }).join("")}</span>`;
}
const expandedHtml = (x) => `<span class="exp">${expandedParts(x).map((p) => `<b class="${placeClass(p.place)}">${fmtN(p.value)}</b>`).join(`<i> + </i>`)}</span>`;
const wordsHtml = (x) => `<span class="wrd">${wordParts(x).map((p) => `<b class="${p.place === null ? "wj" : placeClass(p.place)}">${p.text}</b>`).join(" ").replace(/ (<b class="[^"]*">-)/g, "$1")}</span>`;
const placeHtml = (i) => `<span class="plc"><span class="chipmini ${placeClass(i)}">${placeInfo(i).letter}</span> ${placeInfo(i).Name}</span>`;
const formHtml = (kind, x) => (kind === "words" ? wordsHtml(x) : kind === "expanded" ? expandedHtml(x) : numberHtml(x));
const listHtml = (vals, sep = "") => `<span class="lst">${vals.map((v) => `<span class="lst-i">${numberHtml(v)}</span>`).join(sep)}</span>`;

function choiceHtml(c) {
  switch (c.kind) {
    case "number": return numberHtml(c.value);
    case "plain": return `<span class="num-big"><b class="nd plain">${fmtN(c.value)}</b></span>`;
    case "expanded": return expandedHtml(c.value);
    case "words": return wordsHtml(c.value);
    case "place": return placeHtml(c.value);
    case "digit": return `<span class="num-big"><b class="nd plain">${c.value}</b></span>`;
    case "sign": return `<span class="sign" aria-label="${SIGN_LABEL[c.value]}">${c.value}</span>`;
    case "rel": return `<span class="rel">${c.label}</span>`;
    case "list": return listHtml(c.value.split("|"), "<i>→</i>");
  }
  return String(c.value);
}

/** The question's card: what to look at. */
function showHtml(q) {
  const s = q.show, x = s.value ?? q.n;
  switch (s.kind) {
    case "blocks": return blocksHtml(q.n, q.places);
    case "number": return numberHtml(x, { plain: s.plain, mark: s.mark });
    case "expanded": return expandedHtml(x);
    case "words": return `${wordsHtml(x)}<button class="icon-btn hear" aria-label="Hear the words">🔊</button>`;
    case "compare": {
      const hear = s.left.kind === "words" ? `<button class="icon-btn hear" aria-label="Hear the words">🔊</button>` : "";
      return `<div class="cmp"><span class="cmp-side cmp-${s.left.kind}">${formHtml(s.left.kind, s.left.value)}</span><span class="cmp-circle" aria-label="Which sign?">?</span><span class="cmp-side">${formHtml(s.right.kind, s.right.value)}</span></div>${hear}`;
    }
    case "pairs": return pairsHtml(s.n);
    case "text": return `<span class="q-text">${s.text}</span>`;
    case "list": return listHtml(s.values);
    case "eq": return `<div class="eq">${s.items.map((it) => (it.t ? `<span class="eq-t">${it.t}</span>` : it.place !== undefined ? placeHtml(it.place) : numberHtml(it.n))).join("")}</div>`;
  }
  return "";
}

function blocksHtml(n, places) {
  const lanes = Array.from({ length: places }, (_, k) => places - 1 - k).map((i) =>
    `<div class="lane p${i}" data-i="${i}">${B.laneHead(i)}<div class="tray ta p${i}"></div></div>`).join("");
  return `<div class="board noside places-${places}">${lanes}</div>`;
}

// ───────── the round ─────────

export const GOOD = ["Yes!", "That's right!", "You got it!", "Great!", "Correct!"];
/** The hint after a wrong answer. */
export function hintOf(q) {
  if (q.hint) return q.hint; // grades 4-5 questions carry their own
  const P = INT_PLACES;
  switch (q.type) {
    case "blocks": return "Not quite. Count the blocks in each lane: each lane is one digit.";
    case "toExpanded": case "fromExpanded": return "Not quite. Look at each colored part: which place is it in?";
    case "toWords": case "fromWords": return q.places > 4 ? "Not quite. Say the part before the comma, then thousand, then the rest." : "Not quite. Match the colors: thousands, hundreds, tens, ones.";
    case "digitIn": return `Not quite. Count places from the right: ones, tens, hundreds, thousands${q.places > 4 ? ", ten-thousands, hundred-thousands" : ""}.`;
    case "placeOf": return `Not quite. The ones are on the far right. Count places to the left.`;
    case "valueOf": return `Not quite. A digit in the ${P[q.place].name} place is worth that many ${P[q.place].name}.`;
  }
  return "Try again!";
}

/** What is said once it's answered: "345 = 300 + 40 + 5." (the words in letters are the same sounds, so they're only shown). */
export const answerVoice = (level, q) => {
  if (q.explainSay) return q.explainSay;
  const text = explain(q);
  if (level.kind) return sayable(text);
  const m = text.match(/^(\S+) = (.+) = [a-z].*\.$/);
  return m ? (m[1] === m[2] ? `It's ${m[1]}.` : `${m[1]} = ${m[2]}.`) : text;
};

/** A set round with its questions by kind, so the rounds can be mixed and every kind still comes as often. */
export const setRound = (level, n) => { const [first, ...rest] = roundFor(level, n); return [first, ...rest.sort((a, b) => (a.type < b.type ? -1 : a.type > b.type ? 1 : 0))]; };
/** A lesson: the set rounds mixed, the gentle first question first and the rest in any order. */
function mixSense(level) {
  const [first, ...rest] = mixRounds(level.id, ROUNDS, (n) => setRound(level, n));
  return [first, ...rest.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map((x) => x[1])];
}

export function viewSense(app, id, { finish }) {
  const level = senseLevel(id);
  if (!level) { location.hash = "#/"; return; }
  document.body.classList.add("in-game");
  hostReads(level.grade); // this grade's animal reads
  const round = mixSense(level);
  const voiceOf = (text, own) => own ?? (level.kind ? sayable(text) : text); // grades 1-3 say exactly what's shown
  let k = 0, mistakes = 0, alive = true, lastSaid = "";

  app.innerHTML = `
    <section class="play sense">
      <div class="play-top">
        <a class="icon-btn" href="#/" aria-label="Exit">✕</a>
        <div class="dots" aria-label="Progress">${round.map((_, j) => `<i data-dot="${j}"></i>`).join("")}</div>
        ${AGAIN_BUTTON}
        <button class="icon-btn toggle" data-voice aria-pressed="${S.settings().readAloud}" title="Read aloud">🔊</button>
      </div>
      <div class="bubble" aria-live="polite">
        <span class="mascot" aria-hidden="true">${hostPic(level.grade)}</span>
        <p class="say"></p>
        <button class="icon-btn replay" aria-label="Say it again">🔁</button>
      </div>
      <div class="lesson-slot"></div>
      <div class="q-card"></div>
      <div class="q-choices"></div>
      <p class="q-explain" aria-live="polite"></p>
    </section>
    <div class="dock"></div>`;
  const $ = (sel) => app.querySelector(sel);
  const dock = $(".dock");

  const say = (text, voice = text) => { $(".say").textContent = text; lastSaid = voice; B.pop($(".bubble"), 1.03); speak(voice); };
  wireVoiceToggle($("[data-voice]"));
  $(".replay").onclick = () => speak(lastSaid, { force: true });

  function show() {
    const q = round[k];
    app.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("now", +d.dataset.dot === k));
    dock.innerHTML = "";
    $(".q-explain").textContent = "";
    const card = $(".q-card");
    const s = q.show;
    card.innerHTML = showHtml(q);
    if (s.kind === "blocks") [...String(q.n).padStart(q.places, "0")].reverse().forEach((d, i) => B.fillTray(card.querySelector(`.ta.p${i}`), i, +d));
    card.className = `q-card show-${s.kind}`;
    B.pop(card, 1.04);
    const heard = s.kind === "compare" ? s.left.value : s.value ?? q.n;
    card.querySelector(".hear")?.addEventListener("click", () => speak(words(heard), { force: true }));

    const kind = q.choices[0].kind;
    $(".q-choices").className = `q-choices kind-${kind} n${q.choices.length}`;
    $(".q-choices").innerHTML = q.choices.map((c, j) => `<button class="choice-card" data-j="${j}">${choiceHtml(c)}</button>`).join("");
    const lead = k === 0 ? "" : `${leadIn()} `;
    say(lead + q.ask, lead + voiceOf(q.ask, q.askSay));
    let tries = 0;
    $(".q-choices").onclick = async (e) => {
      const btn = e.target.closest(".choice-card");
      if (!btn || btn.disabled || !alive) return;
      const c = q.choices[+btn.dataset.j];
      sfx.select();
      if (c.value === q.answer) return void correct(btn);
      tries++;
      q.tries = tries;
      mistakes++;
      btn.disabled = true;
      btn.classList.add("wrong");
      B.shake(btn);
      sfx.oops();
      if (tries >= 2) {
        const right = [...app.querySelectorAll(".choice-card")].find((b) => q.choices[+b.dataset.j].value === q.answer);
        correct(right, true);
      } else say(hintOf(q), voiceOf(hintOf(q)));
    };
  }

  function correct(btn, shown = false) {
    const q = round[k], tries = q.tries ?? 0;
    app.querySelectorAll(".choice-card").forEach((b) => { b.disabled = true; });
    btn.classList.add("right");
    if (!shown) { sfx.right(); B.confetti(18); } else sfx.land();
    // Light the number up in its colors and label the places.
    $(".q-card").querySelectorAll(".nd.plain").forEach((d) => { d.classList.remove("plain"); d.classList.add(placeClass(+d.dataset.place), "lit"); });
    const circle = $(".q-card .cmp-circle");
    if (circle) { circle.textContent = q.answer; circle.classList.add("filled"); circle.setAttribute("aria-label", SIGN_LABEL[q.answer]); }
    const text = explain(q);
    $(".q-explain").textContent = text;
    const praise = shown ? "Here's the answer." : pick(GOOD);
    say(`${praise} ${text}`, `${praise} ${answerVoice(level, q)}`);
    app.querySelector(`[data-dot="${k}"]`)?.classList.add(tries > 0 ? "assisted" : "done"); // yellow if it took a mistake
    S.solvedOne();
    dock.innerHTML = `<button class="btn big primary pulse" data-next>${k < round.length - 1 ? "Next ▶" : "Finish 🏁"}</button>`;
    dock.querySelector("[data-next]").onclick = () => {
      if (!alive) return;
      k++;
      if (k < round.length) show();
      else finish(level, mistakes, SENSE_LEVELS[SENSE_LEVELS.indexOf(level) + 1]);
    };
  }

  // "How it works" card first, then the questions. 📖 opens it again over a question (kit/lesson.js).
  const intro = senseIntro(level);
  const again = wireAgain($("[data-intro-again]"), intro && lessonAgain(intro), { onBack: () => lastSaid && speak(lastSaid) });
  $(".q-card").hidden = true;
  $(".say").textContent = "Here's how it works!";
  showLesson($(".lesson-slot"), intro).then(() => {
    if (!alive) return;
    again.on();
    $(".q-card").hidden = false;
    show();
  });
  return () => { alive = false; stop(); };
}

export { QUESTIONS_PER_ROUND };
