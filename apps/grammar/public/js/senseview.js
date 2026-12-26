// View for Grammar Sense: Fast quiz mode with Montessori symbols and colors.

import { SENSE_LEVELS, SENSE_QUESTIONS_PER_ROUND, makeSenseRound, plainTitle, filled } from "./sense.js";
import { PARTS_OF_SPEECH, montessoriSvg } from "./grammar.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { nextButton, starsFor, showFinish, pick, esc } from "./kit/ui.js";
import { stop } from "./kit/tts.js";
import { speak, say, askChoices, withHear, wireHear } from "./aloud.js";
import * as S from "./kit/store.js";
import { markPunct } from "./marks.js";
import { hostPic } from "./things.js";
import { hostReads } from "./host-voice.js";

// *Book titles* show slanted; a _____ shows as an empty slot until it's solved.
const titleHtml = (t) => esc(t).replace(/\*([^*]+)\*/g, '<i class="title-i">$1</i>');
const sentenceHtml = (q, solved = false) => titleHtml(q.sentence).replace("_____",
  solved ? `<b class="sense-fill">${esc(q.answer)}</b>` : '<span class="sense-blank" aria-label="blank">_____</span>');
/** How a line is read aloud: no title stars, and a blank is read as "blank". */
const spokenLine = (t) => plainTitle(t).replace(/_{2,}/g, " blank ").replace(/\s+/g, " ").trim();

/** A question as it is read aloud, with every choice. */
export const readText = (q) => spokenLine(`${q.q} ${q.sentence ?? ""} ${askChoices(q.choices)}`);

export function viewSenseList(app) {
  app.innerHTML = `
    <section class="sense-home">
      <div class="hero">
        <h1 class="title">Grammar Sense</h1>
        <p class="lede">8 quick-fire questions to power up your grammar skills!</p>
      </div>
      <div class="sense-grid">
        ${SENSE_LEVELS.map((lvl) => {
          const pr = S.progress(lvl.id);
          return `
            <div class="card sense-card">
              <span class="sense-emoji">${hostPic(lvl.grade)}</span>
              <h2>${esc(lvl.title)}</h2>
              <p class="muted small">${esc(lvl.blurb)}</p>
              <div class="sense-stars mb-3">${pr.stars ? "★".repeat(pr.stars) : "☆☆☆"}</div>
              <a class="btn primary big" href="#/sense/${lvl.id}">▶ Play</a>
            </div>`;
        }).join("")}
      </div>
    </section>`;
}

export function viewSense(app, levelId) {
  const level = SENSE_LEVELS.find((l) => l.id === levelId) || SENSE_LEVELS[0];
  document.body.classList.add("in-game");
  hostReads(level.grade); // this grade's animal reads

  app.innerHTML = `
    <section class="play">
      <div class="play-top">
        <a class="icon-btn" href="#/sense" aria-label="Exit">✕</a>
        <div class="dots">${Array.from({ length: SENSE_QUESTIONS_PER_ROUND }, (_, k) => `<i data-dot="${k}"></i>`).join("")}</div>
        <button class="icon-btn" data-read title="Read it to me" aria-label="Read it to me">💬</button>
        <button class="icon-btn" data-hint title="Hint" aria-label="Hint">💡</button>
      </div>
      <div class="bubble" aria-live="polite">
        <span class="mascot" aria-hidden="true">${hostPic(level.grade)}</span>
        <p class="say"></p>
      </div>
      <div class="card sense-stage"></div>
    </section>
    <div class="dock"></div>`;

  const bubble = app.querySelector(".bubble");
  const stage = app.querySelector(".sense-stage");
  const dock = app.querySelector(".dock");
  const dots = app.querySelectorAll("[data-dot]");

  let alive = true;
  let mistakes = 0;
  let current = null;
  // 💬 reads the question and every choice; 💡 gives the hint.
  app.querySelector("[data-read]").onclick = () => current && speak(readText(current), { force: true });
  app.querySelector("[data-hint]").onclick = () => {
    if (!current) return;
    const meta = current.pos ? PARTS_OF_SPEECH[current.pos] : null;
    say(bubble, `💡 ${current.hint || (meta ? meta.hint || `Think about ${meta.name.toLowerCase()}s.` : "Read each choice carefully!")}`);
  };

  (async () => {
    const questions = makeSenseRound(level.id);

    for (let k = 0; k < SENSE_QUESTIONS_PER_ROUND && alive; k++) {
      dots.forEach((d, idx) => d.classList.toggle("now", idx === k));
      const q = questions[k];
      const meta = q.pos ? PARTS_OF_SPEECH[q.pos] : null;

      stage.innerHTML = `
        <div class="sense-q-card">
          ${meta ? `<div class="sense-pos-badge">${montessoriSvg(q.pos, 28)} <span>${meta.name}</span></div>` : ""}
          <p class="sense-q-text">${esc(q.q)}</p>
          ${q.sentence ? `<p class="sense-sentence" data-sentence>${sentenceHtml(q)}</p>` : ""}
        </div>`;
      current = q;
      say(bubble, q.q, { spokenOverride: readText(q) }); // read the choices too, for kids still learning to read

      dock.innerHTML = `
        <div class="choices${q.choices.some((c) => /\s/.test(c)) ? " phrase-choices" : ""}">
          ${q.choices.map((c) => withHear(c, `<button class="choice-card" data-val="${esc(c)}" aria-label="${esc(plainTitle(c))}"><span>${markPunct(titleHtml(c), q.marks)}</span></button>`, q)).join("")}
        </div>`;

      wireHear(dock);
      let missed = false, revealed = false;
      await new Promise((resolve) => {
        let qMistakes = 0;
        let finished = false;
        dock.querySelectorAll("[data-val]").forEach((btn) => {
          btn.onclick = () => {
            if (finished) return;
            const val = btn.dataset.val;
            sfx.select();

            if (val === q.answer) {
              finished = true;
              btn.classList.add("right");
              sfx.right();
              FX.confetti(20);
              dots[k]?.classList.add(missed ? "assisted" : "done"); // yellow if it took a mistake
              S.solvedOne();
              resolve();
            } else {
              mistakes++;
              qMistakes++;
              missed = true;
              btn.classList.add("wrong");
              btn.disabled = true;
              sfx.oops();
              FX.shake(btn);
              if (qMistakes >= 2) {
                finished = true;
                dock.querySelectorAll("[data-val]").forEach((b) => {
                  b.disabled = true;
                  if (b.dataset.val === q.answer) b.classList.add("right");
                });
                dots[k]?.classList.add("assisted");
                const sentenceEl = stage.querySelector("[data-sentence]");
                if (sentenceEl && q.sentence.includes("_____")) sentenceEl.innerHTML = sentenceHtml(q, true);
                // a whole sentence is shown as it is; a word or phrase in quotes
                const answerHtml = markPunct(titleHtml(q.answer), q.marks); // commas lessons: the commas keep their color
                const shown = /[.?!]$/.test(plainTitle(q.answer)) ? answerHtml : `"${answerHtml}".`;
                say(bubble, `Here's the answer: ${shown} ${esc(q.hint ?? "")}`,
                  { spokenOverride: spokenLine(`Here's the answer: ${q.answer}${/[.?!]$/.test(q.answer) ? "" : "."} ${q.hint ?? ""}`) });
                revealed = true;
                setTimeout(resolve, 1400); // let them see the answer, then the usual Next button
              } else {
                say(bubble, esc(q.feedback?.[val] || q.hint || "Try another choice!"));
              }
            }
          };
        });
      });

      if (!alive) return;
      if (!revealed) {
        // Grades 4 and 5: the blank fills in, and the whole sentence (or what was found) is read back.
        const sentenceEl = stage.querySelector("[data-sentence]");
        const blankLine = sentenceEl && q.sentence.includes("_____");
        if (blankLine) sentenceEl.innerHTML = sentenceHtml(q, true);
        const back = q.spoken ?? (blankLine ? filled(q) : "");
        const cheer = pick(["Yes!", "Super!", "Correct!"]);
        say(bubble, back ? `${cheer} ${markPunct(titleHtml(back), q.marks)}` : cheer, back ? { spokenOverride: spokenLine(`${cheer} ${back}`) } : {});
      }
      await nextButton(dock, k < SENSE_QUESTIONS_PER_ROUND - 1 ? "Next ▶" : "Finish 🏁");
    }

    if (!alive) return;

    showFinish(app, {
      id: level.id,
      stars: starsFor(mistakes),
      mistakes,
      title: "Grammar Sense Complete!",
      done: `${SENSE_QUESTIONS_PER_ROUND} questions solved!`,
      again: `#/sense/${level.id}`,
      onAgain: () => viewSense(app, level.id),
      next: { href: "#/sense", label: "Other Grades ▶" },
    });
  })();

  return () => {
    alive = false;
    stop();
  };
}
