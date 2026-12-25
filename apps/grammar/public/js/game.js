// Game runner: plays one stage of 5 questions step by step.
// Manages lesson onboarding, question lifecycles, drag-and-drop, tap-to-swap, feedback, stars, and progression.

import { lessonPic } from "./things.js";
import {
  makeStage,
  lessonIntroFor,
  STAGES,
  analyzeSentence,
  QUESTIONS_PER_STAGE,
  PARTS_OF_SPEECH,
  montessoriSvg,
} from "./grammar.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { say, nextButton, starsFor, showFinish, pick, esc } from "./kit/ui.js";
import { speak, stop as stopTts } from "./kit/tts.js";
import { pointTo } from "./kit/point.js";
import { BACK_LABEL } from "./kit/lesson.js";
import { isIntro } from "./kit/today.js";
import * as S from "./kit/store.js";
import {
  wordTileHtml,
  attachSentenceOrganizer,
  initClassifierExercise,
  initSpacingExercise,
  initCapitalExercise,
} from "./board.js";
import { markPunct } from "./marks.js";
import { markSvg, MARKS, sentenceHtml, trayHtml } from "./proof.js";

/** A choice sentence on screen: book titles written *like this* show slanted (grade 5 titles). */
const titleHtml = (t) => esc(t).replace(/\*([^*]+)\*/g, '<i class="title-i">$1</i>');

const FOLLOWUP_PROMPTS = [
  "Let's try this one!",
  "Now, try this question!",
  "Here comes the next one!",
  "How about this one?",
  "Let's do another one!",
  "Give this one a try!",
  "Ready for the next one? Let's go!",
];

const capDay = (d) => d.charAt(0).toUpperCase() + d.slice(1);

export class Game {
  constructor(app, stage, { onFinish, onAgain, onQuestions } = {}) {
    this.app = app;
    this.stage = stage;
    this.onFinish = onFinish;
    this.onAgain = onAgain;
    this.onQuestions = onQuestions; // the intro is done and the questions start (📖 shows then)
    this.bubble = app.querySelector(".bubble");
    this.dock = app.querySelector(".dock");
    this.stageEl = app.querySelector(".game-stage");
    this.dots = app.querySelectorAll("[data-dot]");
    this.alive = true;
    this.mistakes = 0;
  }

  /** Stages whose whole question (picture sentence and choices) is read to the child, like grade 1. */
  readsAll() { return this.stage.mode === "irregular-intro" || this.stage.readsAll === true; }

  /** What 💬 reads: the instruction, the sentence (never in a way that gives the answer away) and the choices. */
  readAloudText(q) {
    const plain = (t) => String(t ?? "").replace(/<[^>]+>/g, "").replace(/\*/g, "").replace(/_{2,}/g, " blank ").replace(/\s+/g, " ").trim();
    if (q.speakAll) return q.speakAll; // proofreading levels say it their own way
    if (q.readText) return `${plain(q.instruction)} ${q.readText} Is it ${q.choices.join(", ").replace(/, ([^,]*)$/, ", or $1")}?`;
    const parts = [plain(q.instruction)];
    const words = (list) => (list ?? []).map((w) => (typeof w === "string" ? w : w.word)).join(" ");
    let sentence = "";
    if (q.mode === "order") sentence = q.scrambled?.length ? `The words are: ${q.scrambled.join(", ")}.` : "";
    else if (q.mode === "montessori-intro") sentence = "";
    else if (q.mode === "capital-start" || q.mode === "capital-names" || q.mode === "capital-proper") sentence = q.broken ?? q.spoken ?? "";
    else if (q.mode === "spacing") sentence = q.correct ?? q.spoken ?? "";
    else if (q.mode === "classify" || q.mode === "analysis") sentence = q.spoken ?? q.sentence ?? words(q.words);
    else sentence = q.sentence ?? q.prompt ?? q.lead ?? q.text ?? ""; // choice questions: the sentence with its blank, never the answer
    sentence = plain(sentence).replace(/^Find the [^:]+:\s*/i, ""); // the instruction already says what to find
    if (sentence && !parts[0].includes(sentence)) parts.push(sentence);
    if (q.mode === "montessori-intro" && q.askType === "name") {
      parts.push(`Is it ${q.choices.map((c) => PARTS_OF_SPEECH[c]?.name ?? c).join(", ").replace(/, ([^,]*)$/, ", or $1")}?`);
    } else if (Array.isArray(q.choices) && q.choices.length && q.choices.every((c) => typeof c === "string") && q.mode !== "montessori-intro") {
      const names = q.choices.map((c) => ({ ".": "period", "?": "question mark", "!": "exclamation point", ",": "comma" }[c] ?? c));
      parts.push(`Is it ${names.join(", ").replace(/, ([^,]*)$/, ", or $1")}?`);
    }
    return parts.filter(Boolean).join(" ");
  }

  /** Grade 1: a clear "Hear it again" button right above the sentence (the same as 💬 in the top bar). */
  addHearAgain(q) {
    if ((this.stage.world !== 1 && !this.readsAll()) || q.mode === "montessori-intro" || !this.stageEl.firstElementChild) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hear-again";
    btn.dataset.ownSound = "";
    btn.innerHTML = `🔊 ${q.mode === "order" ? "Hear the words" : "Hear it again"}`;
    btn.onclick = () => this.readCurrent();
    this.stageEl.prepend(btn);
  }

  /** 💬 in the top bar: read the question again. */
  readCurrent() {
    if (!this.current) return;
    sfx.click?.();
    speak(this.readAloudText(this.current), { force: true });
  }

  /** 💡 in the top bar: a hint for the question on screen. */
  hintCurrent() {
    if (!this.current) return;
    const q = this.current;
    const meta = q.targetPos ? PARTS_OF_SPEECH[q.targetPos] : null;
    say(this.bubble, `💡 ${q.hint || meta?.hint || "Read it slowly, one word at a time. You can tap 💬 to hear it again!"}`);
  }

  async play() {
    // 1. Show Lesson Onboarding + 1 worked example before Question 1
    await this.showOnboarding();
    if (!this.alive) return;
    this.onQuestions?.();

    // 2. Generate 5 rotating questions avoiding recently seen ones
    const seen = S.seenQuestions(this.stage.id);
    const questions = makeStage(this.stage, Math.floor(Math.random() * 10000) + 1, seen);
    S.rememberQuestions(this.stage.id, questions.map((q) => q.key).filter(Boolean));

    for (let k = 0; k < QUESTIONS_PER_STAGE && this.alive; k++) {
      this.updateDots(k);
      const q = questions[k];
      this.current = q;
      this.dock.innerHTML = "";
      this.stageEl.innerHTML = "";

      // Grade 1 readers hear the whole question (the sentence and the choices), not just the instruction;
      // not in sentence-order levels, where hearing the sentence would give the answer away.
      const readAll = (this.stage.world === 1 || this.readsAll()) && q.mode !== "order" && q.mode !== "montessori-intro";
      if (k === 0 || this.stage.mode === "mix") {
        say(this.bubble, q.instruction, readAll ? { spokenOverride: this.readAloudText(q) } : {});
      } else {
        const leadIn = FOLLOWUP_PROMPTS[(k - 1) % FOLLOWUP_PROMPTS.length];
        const spokenPrompt = readAll ? `${leadIn} ${this.readAloudText(q)}`
          : q.sayInstruction ? `${leadIn} ${q.instruction}` // grades 4-5 questions about a sentence: each one asks something new
          : q.clue ? `${leadIn} Find ${q.clue}!` : leadIn;
        say(this.bubble, `<b>${leadIn}</b> ${q.instruction}`, { spokenOverride: spokenPrompt });
      }

      let result = { solvedByChild: true };
      const before = this.mistakes;

      // Start the question (each one draws its board right away), then add the "Hear it again"
      // button for grade 1, and wait for the answer.
      const playing = q.mode === "order" ? this.playOrder(q)
        : q.mode === "capital-start" || q.mode === "capital-names" ? this.playCapital(q)
        : q.mode === "spacing" ? this.playSpacing(q)
        : q.mode === "classify" ? this.playClassify(q)
        : q.mode === "analysis" ? this.playAnalysis(q)
        : q.mode === "montessori-intro" ? this.playMontessoriIntro(q)
        : q.mode === "proof" ? this.playProof(q)
        : this.playChoice(q);
      this.addHearAgain(q);
      result = await playing;

      if (!this.alive) return;

      if (result.solvedByChild && this.mistakes === before) {
        say(this.bubble, `${pick(["Awesome!", "You did it!", "Great job!", "Spot on!", "Your guardian angel is cheering for you!", "Way to let your light shine!"])}`, { speakText: false });
        this.dots[k]?.classList.add("done");
      } else if (result.solvedByChild) {
        this.dots[k]?.classList.add("assisted"); // got there after a mistake: yellow
      } else {
        this.dots[k]?.classList.add("assisted");
      }
      S.solvedOne();

      await nextButton(this.dock, k < QUESTIONS_PER_STAGE - 1 ? "Next ▶" : "Finish 🏁");
    }

    if (!this.alive) return;
    this.finish();
  }

  /** Say the question on screen again (not forced: the 🔊 switch decides), as when the kid comes back from 📖. */
  sayAgain() {
    if (this.current) speak(this.readAloudText(this.current));
  }

  /**
   * Lesson Onboarding Card: Explains the concept with voice + 1 visual example before Question 1.
   * Includes both "Skip ⏭" and "Start Lesson ▶" so kids who already know it can jump right in.
   * With { host, again: true } it's the card opened again from a question with 📖 (kit/lesson.js openAgain): drawn
   * into host, with no Skip and no pointing hand, and "Back to my question ▶" instead of Start.
   */
  async showOnboarding({ host = this.stageEl, again = false } = {}) {
    const intro = lessonIntroFor(this.stage);
    if (!intro) return;

    // Hide the speech bubble during onboarding so it doesn't push the card off-screen on mobile
    if (!again) {
      if (this.bubble) this.bubble.style.display = "none";
      this.dock.innerHTML = "";
    }
    speak(intro.voice);

    host.innerHTML = `
      <div class="onboarding-card">
        <div class="onboarding-header">
          <span class="onboarding-badge">${lessonPic(intro.badgeHtml)}</span>
          <div style="flex: 1;">
            <div class="onboarding-kicker">How It Works</div>
            <h2 class="onboarding-title">${esc(intro.title)}</h2>
          </div>
          ${again ? "" : `<button type="button" class="btn small ghosty" data-skip-lesson aria-label="Skip intro">Skip ⏭</button>`}
        </div>
        <p class="onboarding-rule">${intro.rule}</p>
        ${intro.exampleHtml ? `
          <div class="onboarding-example-box">
            <div class="onboarding-example-label">✨ Example</div>
            ${intro.exampleHtml}
          </div>
        ` : ""}
        <div class="onboarding-actions">
          <button type="button" class="btn" data-hear-intro>🔊 Listen</button>
          ${again ? `<button type="button" class="btn big primary" data-start-lesson data-again-back>${BACK_LABEL}</button>`
    : `<button type="button" class="btn ghosty" data-skip-lesson>Skip ⏭</button>
          <button type="button" class="btn big primary pulse" data-start-lesson>Start ▶</button>`}
        </div>
      </div>`;

    let animTimer = null;
    const animateExample = () => {
      if (animTimer) clearTimeout(animTimer);
      const focusEls = host.querySelectorAll(".onboarding-focus");
      focusEls.forEach((f) => {
        f.classList.remove("onboarding-focus-active");
        f.style.opacity = "0.4";
      });
      animTimer = setTimeout(() => {
        if (!this.alive || !host.isConnected) return;
        focusEls.forEach((f) => {
          f.style.opacity = "1";
          f.classList.add("onboarding-focus-active");
        });
        sfx.pop?.();
      }, 950);
    };
    animateExample();

    host.querySelectorAll("[data-verb-say]").forEach((card) => {
      card.onclick = () => {
        sfx.pop?.();
        host.querySelectorAll(".verb-card.on").forEach((c) => c.classList.remove("on"));
        card.classList.add("on", "heard");
        speak(card.dataset.verbSay, { force: true });
      };
    });

    // The pointing hand, in a Meet lesson: each picture still to hear, then Start.
    const introCard = host.querySelector(".onboarding-card");
    const hand = !again && (/^meet\b/i.test(intro.title) || isIntro(this.stage))
      ? pointTo(() => introCard.querySelector(".verb-card:not(.heard)") ?? introCard.querySelector("[data-start-lesson]"), { host: introCard })
      : null;

    const hearBtn = host.querySelector("[data-hear-intro]");
    if (hearBtn) {
      hearBtn.onclick = () => {
        sfx.click();
        animateExample();
        speak(intro.voice, { force: true });
      };
    }

    await new Promise((resolve) => {
      let done = false;
      const proceed = () => {
        if (done) return;
        done = true;
        hand?.stop();
        if (animTimer) clearTimeout(animTimer);
        if (!again && this.bubble) this.bubble.style.display = "";
        document.removeEventListener("keydown", onKey);
        stopTts();
        sfx.go?.();
        resolve();
      };
      const onKey = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          proceed();
        }
      };
      if (!again) document.addEventListener("keydown", onKey); // openAgain has the keys when it's opened again
      host.querySelectorAll("[data-start-lesson], [data-skip-lesson]").forEach((btn) => {
        btn.onclick = proceed;
      });
    });
  }

  updateDots(k) {
    this.dots.forEach((d, idx) => {
      d.classList.toggle("now", idx === k);
    });
  }

  /**
   * Helper for in-place 1st and 2nd mistake handling.
   * Returns true if the question should now end and reveal the guided answer.
   */
  handleMistake(questionMistakes, q, tapped) {
    this.mistakes++;
    if (questionMistakes === 1) {
      say(this.bubble, q.feedback?.[tapped] ?? `Not quite! ${q.hint}`);
      return false;
    }
    say(this.bubble, `I'll give you the answer! ${q.hint}`);
    return true;
  }

  /**
   * Sentence Scramble: Drag and drop or tap-to-swap words into order.
   */
  async playOrder(q) {
    const n = q.targetWords.length;
    this.stageEl.innerHTML = `
      <div class="order-game-area">
        <div class="track-container">
          <div class="track-slots" aria-label="Sentence slots">
            ${Array.from({ length: n }, (_, i) => `
              <div class="track-slot" data-slot="${i}" aria-label="Slot ${i + 1}"></div>
            `).join("")}
          </div>
        </div>
        <div class="bank-container">
          <p class="muted small bank-label">Tap the words in order (or drag them):</p>
          <div class="bank-tray" aria-label="Word bank">
            ${q.scrambled.map((w, i) => {
              const targetIdx = q.targetWords.indexOf(w);
              const pos = targetIdx >= 0 ? q.tags?.[targetIdx] : null;
              return wordTileHtml(w, pos || null, { index: i });
            }).join("")}
          </div>
        </div>
      </div>`;

    const trackEl = this.stageEl.querySelector(".track-slots");
    const bankEl = this.stageEl.querySelector(".bank-tray");

    this.dock.innerHTML = `
      <div class="order-dock-controls">
        <button class="btn big primary check-sentence-btn" data-check>Check Sentence ✓</button>
      </div>`;

    const checkBtn = this.dock.querySelector("[data-check]");
    let questionMistakes = 0;

    return new Promise((resolve) => {
      const organizer = attachSentenceOrganizer({
        trackEl,
        bankEl,
        targetWords: q.targetWords,
        tags: q.tags,
        onOrderChange: (currentOrder) => {
          const filled = currentOrder.filter(Boolean).length;
          checkBtn.disabled = filled < n;
        },
      });

      checkBtn.onclick = async () => {
        const order = organizer.getCurrentOrder();
        const correct = order.length === n && order.every((w, i) => w === q.targetWords[i]);

        if (correct) {
          organizer.cleanup();
          sfx.right();
          FX.confetti(30);
          speak(q.spoken, { force: true });
          resolve({ solvedByChild: true });
        } else {
          sfx.oops();
          FX.shake(trackEl);
          questionMistakes++;
          const shouldReveal = this.handleMistake(questionMistakes, q);
          if (shouldReveal) {
            organizer.cleanup();
            await this.revealAnswer(q);
            resolve({ solvedByChild: false });
          }
        }
      };
    });
  }



  /**
   * Capital letters exercise (in-place mistake handling).
   */
  async playCapital(q) {
    this.dock.innerHTML = "";
    let questionMistakes = 0;
    return new Promise((resolve) => {
      initCapitalExercise(this.stageEl, q, async ({ correct }) => {
        if (correct) {
          if (q.spoken) speak(q.spoken, { force: true });
          resolve({ solvedByChild: true });
        } else {
          questionMistakes++;
          const shouldReveal = this.handleMistake(questionMistakes, q);
          if (shouldReveal) {
            await this.revealAnswer(q);
            resolve({ solvedByChild: false });
          }
        }
      });
    });
  }

  /**
   * Finger spaces exercise (in-place mistake handling).
   */
  async playSpacing(q) {
    this.dock.innerHTML = "";
    let questionMistakes = 0;
    return new Promise((resolve) => {
      initSpacingExercise(this.stageEl, q, async ({ correct }) => {
        if (correct) {
          if (q.spoken) speak(q.spoken, { force: true });
          resolve({ solvedByChild: true });
        } else {
          questionMistakes++;
          const shouldReveal = this.handleMistake(questionMistakes, q);
          if (shouldReveal) {
            await this.revealAnswer(q);
            resolve({ solvedByChild: false });
          }
        }
      });
    });
  }

  /**
   * Montessori parts of speech classification exercise (in-place mistake handling).
   */
  async playClassify(q) {
    this.dock.innerHTML = "";
    let questionMistakes = 0;
    return new Promise((resolve) => {
      initClassifierExercise(this.stageEl, q, async ({ correct }) => {
        if (correct) {
          if (q.spoken) speak(q.spoken, { force: true });
          resolve({ solvedByChild: true });
        } else {
          questionMistakes++;
          const shouldReveal = this.handleMistake(questionMistakes, q);
          if (shouldReveal) {
            await this.revealAnswer(q);
            resolve({ solvedByChild: false });
          }
        }
      });
    });
  }

  /**
   * Multiple choice exercises:
   * - `punct-end`: colorful sentence blocks + empty orange punctuation box at the end
   * - `fill-blank`: colorful sentence blocks + empty orange word slot that fills when answered
   * - `fragment`: colorful sentence blocks on the board + 2 choice buttons below
   * - `sentence-pick`: only the 3 clickable sentence option cards (no unclickable prompt box)
   */
  async playChoice(q) {
    const choices = q.choices || [];
    let questionMistakes = 0;
    // Answers of more than one word ("chewed my shoe") stack in one column at the same size.
    const phraseClass = choices.some((c) => /\s/.test(String(c))) ? " phrase-choices" : "";

    if (q.mode === "punct-end") {
      const analyzed = analyzeSentence(q.lead);
      this.stageEl.innerHTML = `
        <div class="punct-stage">
          <div class="sentence-blocks-row">
            ${analyzed.map((tok, i) => wordTileHtml(tok.raw, tok.pos, { index: i, draggable: false })).join("")}
            <div class="punct-slot empty-box" data-punct-box aria-label="Empty ending punctuation box"></div>
          </div>
        </div>`;

      this.dock.innerHTML = `
        <div class="choices punct-choices">
          ${choices.map((c, idx) => `<button class="choice-card punct-choice-card" data-choice-idx="${idx}">${esc(c)}</button>`).join("")}
        </div>`;
    } else if (q.subMode === "fill-blank") {
      // Split around _____ and render colorful word blocks with an empty orange slot
      const rawTokens = String(q.prompt || "").trim().split(/\s+/);
      const solvedSentence = String(q.prompt || "").replace("_____", q.answer);
      const solvedAnalyzed = analyzeSentence(solvedSentence);

      let solvedCursor = 0;
      const blocksHtml = rawTokens.map((tok, i) => {
        if (tok.includes("_____")) {
          const trailing = tok.replace("_____", "");
          const answerWords = String(q.answer).split(/\s+/).length;
          solvedCursor += answerWords;
          return `
            <div class="word-tile blank-slot-tile" data-blank-slot data-trailing="${esc(trailing)}">
              <span class="blank-slot-placeholder">${q.clue ? esc(q.clue) : "___"}</span>
            </div>`;
        }
        const metaTok = solvedAnalyzed[solvedCursor] || { pos: "noun" };
        solvedCursor++;
        return wordTileHtml(tok, metaTok.pos, { index: i, draggable: false });
      }).join("");

      this.stageEl.innerHTML = `
        <div class="choice-stage">
          <div class="sentence-blocks-row">
            ${blocksHtml}
          </div>
        </div>`;

      this.dock.innerHTML = `
        <div class="choices${phraseClass}">
          ${choices.map((c, idx) => `<button class="choice-card" data-choice-idx="${idx}">${esc(c)}</button>`).join("")}
        </div>`;
    } else if (q.subMode === "irregular-story") {
      // Two picture panels: Today (sun) and Yesterday (moon). One has a blank; tap a panel to hear it.
      const panel = (day, tag, icon, line) => `
        <button type="button" data-pics class="story-panel ${day}" data-say-panel="${day}" aria-label="${tag}. ${esc(line.replace("___", "what word?"))}">
          <span class="story-tag"><span class="story-icon" aria-hidden="true">${icon}</span>${tag}</span>
          <span class="story-pic" aria-hidden="true">${q.emoji}</span>
          <span class="story-line">${esc(line).replace("___", `<span class="story-blank" data-story-blank>?</span>`)}</span>
        </button>`;
      this.stageEl.innerHTML = `
        <div class="story-frame">
          ${panel("today", "Today", "☀️", q.story.today)}
          ${panel("yesterday", "Yesterday", "🌙", q.story.yesterday)}
        </div>`;
      this.dock.innerHTML = `
        <div class="choices irreg-choices">
          ${choices.map((c, idx) => `
            <div class="irreg-choice">
              <button class="choice-card" data-choice-idx="${idx}">${esc(c)}</button>
              <button type="button" class="hear-choice" data-hear-choice="${esc(c)}" aria-label="Hear ${esc(c)}">🔊</button>
            </div>`).join("")}
        </div>`;
      this.stageEl.querySelectorAll("[data-say-panel]").forEach((b) => {
        b.onclick = () => {
          sfx.click();
          const day = b.dataset.sayPanel;
          const line = q.story[day];
          speak(line.includes("___") ? `${capDay(day)} ${line.split("___")[0].trim()}, what word?` : `${capDay(day)} ${line}`, { force: true });
        };
      });
      this.dock.querySelectorAll("[data-hear-choice]").forEach((b) => {
        b.onclick = () => { sfx.click(); speak(b.dataset.hearChoice, { force: true }); };
      });
    } else if (q.subMode === "fragment") {
      const analyzed = analyzeSentence(q.sentence || q.prompt);
      this.stageEl.innerHTML = `
        <div class="choice-stage">
          <div class="sentence-blocks-row">
            ${analyzed.map((tok, i) => wordTileHtml(tok.raw, tok.pos, { index: i, draggable: false })).join("")}
          </div>
        </div>`;

      this.dock.innerHTML = `
        <div class="choices fragment-choices">
          ${choices.map((c, idx) => `
            <button class="choice-card fragment-choice-card" data-choice-idx="${idx}">
              ${c === "Complete Sentence" ? "✅ Complete Sentence" : "🧩 Fragment (Missing Part)"}
            </button>
          `).join("")}
        </div>`;
    } else if (q.subMode === "proof-meet") {
      const marks = q.dir === "mark";
      const shown = q.dir === "sentence" ? sentenceHtml(q.words, { drawn: q.drawn }) : q.dir === "bare" ? `<div class="pf-big">${markSvg(q.markId, 120)}</div>` : "";
      this.stageEl.innerHTML = `<div class="choice-stage pf-meet-stage">${shown}</div>`;
      this.dock.innerHTML = marks
        ? `<div class="choices pf-mark-choices">${choices.map((c, idx) => `<button class="choice-card pf-mark-btn pf-only" data-choice-idx="${idx}" aria-label="${esc(MARKS[c].name)}">${markSvg(c, 64)}</button>`).join("")}</div>`
        : `<div class="choices phrase-choices">${choices.map((c, idx) => `<button class="choice-card" data-choice-idx="${idx}">${esc(c)}</button>`).join("")}</div>`;
    } else if (q.subMode === "sentence-pick") {
      // Commas & Dialogue Quotations: ONLY show the 3 clickable sentence options!
      // In the commas lessons every comma gets its own color, so kids see what changes between them.
      this.stageEl.innerHTML = `
        <div class="sentence-pick-stage">
          <div class="sentence-pick-list">
            ${choices.map((c, idx) => `
              <button type="button" class="choice-card sentence-option-card" data-choice-idx="${idx}">
                <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
                <span class="option-sentence">${markPunct(titleHtml(c), q.marks)}</span>
              </button>
            `).join("")}
          </div>
        </div>`;
      this.dock.innerHTML = "";
    } else {
      // Grades 4-5 "ask" questions show the sentence on a card; the right words light up once found.
      this.stageEl.innerHTML = `
        <div class="choice-stage">
          <div class="choice-prompt-card">
            <p class="choice-prompt-text"${q.subMode === "ask" ? " data-ask-sentence" : ""}>${esc(q.prompt || q.lead)}</p>
          </div>
        </div>`;
      this.dock.innerHTML = `
        <div class="choices${phraseClass}">
          ${choices.map((c, idx) => `<button class="choice-card" data-choice-idx="${idx}">${esc(c)}</button>`).join("")}
        </div>`;
    }

    // Allow clicking individual word tiles to hear them (attach once: stageEl lives for the whole stage)
    if (!this.stageEl.dataset.speakWired) this.stageEl.dataset.speakWired = "1", this.stageEl.addEventListener("click", (e) => {
      const speakBtn = e.target.closest("[data-speak-word]");
      if (speakBtn) {
        e.stopPropagation();
        sfx.click();
        speak(speakBtn.dataset.speakWord.replace(/[.,!?]/g, ""), { force: true });
      }
    });

    const fillVisualSlot = () => {
      const punctBox = this.stageEl.querySelector("[data-punct-box]");
      if (punctBox) {
        punctBox.textContent = q.answer;
        punctBox.classList.remove("empty-box");
        punctBox.classList.add("filled", "correct-flash");
        FX.pop(punctBox, 1.3);
      }
      const storyBlank = this.stageEl.querySelector("[data-story-blank]");
      if (storyBlank) {
        storyBlank.textContent = q.answer;
        storyBlank.classList.add("filled", "correct-flash");
        FX.pop(storyBlank, 1.25);
      }
      const askSentence = this.stageEl.querySelector("[data-ask-sentence]");
      const at = askSentence ? String(q.prompt).indexOf(q.answer) : -1;
      if (at >= 0) {
        askSentence.innerHTML = `${esc(q.prompt.slice(0, at))}<mark class="ask-mark">${esc(q.answer)}</mark>${esc(q.prompt.slice(at + q.answer.length))}`;
        FX.pop(askSentence, 1.06);
      }
      const blankSlot = this.stageEl.querySelector("[data-blank-slot]");
      if (blankSlot) {
        const trailing = blankSlot.dataset.trailing || "";
        const pos = q.blankPos || "noun";
        const meta = PARTS_OF_SPEECH[pos];
        blankSlot.className = `word-tile pos-${pos} filled-slot-tile correct-flash`;
        if (meta) {
          blankSlot.style.setProperty("--tile-color", meta.color);
          blankSlot.style.setProperty("--tile-soft", meta.colorSoft);
          blankSlot.style.setProperty("--tile-ink", meta.colorInk);
        }
        blankSlot.innerHTML = `
          ${meta ? `<span class="tile-msym">${montessoriSvg(pos, 20)}</span>` : ""}
          <span class="tile-text">${esc(q.answer + trailing)}</span>
        `;
        FX.pop(blankSlot, 1.25);
      }
    };

    this.stageEl.revealSolution = fillVisualSlot;


    const allButtons = [
      ...this.stageEl.querySelectorAll("[data-choice-idx]"),
      ...this.dock.querySelectorAll("[data-choice-idx]"),
    ];

    return new Promise((resolve) => {
      allButtons.forEach((btn) => {
        btn.onclick = async () => {
          const idx = Number(btn.dataset.choiceIdx);
          const val = choices[idx];
          sfx.select();

          if (val === q.answer) {
            btn.classList.add("right");
            allButtons.forEach((b) => { b.disabled = true; });
            fillVisualSlot();
            sfx.right();
            FX.confetti(20);
            if (q.spoken) speak(q.spoken, { force: true });
            resolve({ solvedByChild: true });
          } else {
            btn.classList.add("wrong");
            btn.disabled = true;
            sfx.oops();
            FX.shake(btn);
            questionMistakes++;
            const shouldReveal = this.handleMistake(questionMistakes, q, val);
            if (shouldReveal) {
              allButtons.forEach((b) => { b.disabled = true; });
              await this.revealAnswer(q);
              resolve({ solvedByChild: false });
            }
          }
        };
      });
    });
  }

  /**
   * Proofreading: tap the one mistake (a word, or the space between words), then pick the mark that fixes it.
   * The mark is then drawn on the sentence. Mistakes count like everywhere: the second one shows the answer.
   */
  async playProof(q) {
    let questionMistakes = 0;
    let stage = "spot"; // then "mark", then "done"
    let found = null;
    const draw = (spot, opts = {}) => {
      this.stageEl.innerHTML = `<div class="choice-stage pf-stage">${sentenceHtml(q.words, { interactive: stage === "spot", found, drawn: spot ? { mark: q.markId, spot } : null })}
        <p class="pf-fixed" data-pf-fixed hidden></p></div>`;
      if (opts.fixed) {
        const f = this.stageEl.querySelector("[data-pf-fixed]");
        f.hidden = false;
        f.innerHTML = `✔ ${q.fixedLines.map(esc).join(" <span class=\"pf-pil\">¶</span> ")}`;
      }
    };
    this.dock.innerHTML = "";
    draw(null);
    this.stageEl.revealSolution = () => {
      stage = "done";
      this.dock.innerHTML = "";
      draw(q.draw, { fixed: true });
      FX.pop(this.stageEl.querySelector(".pf-sentence"), 1.04);
    };
    return new Promise((resolve) => {
      const wire = () => {
        this.stageEl.querySelectorAll("[data-spot]").forEach((b) => {
          b.onclick = async () => {
            if (stage !== "spot") return;
            const id = b.dataset.spot;
            if (q.spots.includes(id)) {
              sfx.select();
              stage = "mark";
              found = id;
              drawSpot = q.markId === "delete" ? id : q.draw;
              draw(null);
              say(this.bubble, "Yes, that's the mistake! Now pick the mark that fixes it.", { speakText: true });
              this.dock.innerHTML = trayHtml(q.choices);
              this.dock.querySelectorAll("[data-mark]").forEach((m) => {
                m.onclick = async () => {
                  if (stage !== "mark") return;
                  const mk = m.dataset.mark;
                  if (mk === q.answer) {
                    stage = "done";
                    this.dock.querySelectorAll("[data-mark]").forEach((x) => { x.disabled = true; });
                    m.classList.add("right");
                    sfx.right();
                    FX.confetti(20);
                    draw(drawSpot, { fixed: true });
                    FX.pop(this.stageEl.querySelector(".pf-sentence"), 1.04);
                    speak(q.spoken, { force: true });
                    resolve({ solvedByChild: true });
                  } else {
                    m.classList.add("wrong");
                    m.disabled = true;
                    sfx.oops();
                    FX.shake(m);
                    questionMistakes++;
                    if (this.handleMistake(questionMistakes, q, mk)) {
                      this.dock.querySelectorAll("[data-mark]").forEach((x) => { x.disabled = true; });
                      this.dock.querySelector(`[data-mark="${q.answer}"]`)?.classList.add("right");
                      await this.revealAnswer(q);
                      resolve({ solvedByChild: false });
                    }
                  }
                };
              });
            } else {
              sfx.oops();
              FX.shake(b);
              questionMistakes++;
              if (questionMistakes >= 2) {
                this.mistakes++;
                say(this.bubble, `I'll show you! ${q.hint}`);
                await this.revealAnswer(q);
                resolve({ solvedByChild: false });
              } else {
                this.mistakes++;
                say(this.bubble, "Not that spot. Read it again slowly. You can tap 💬 to hear it!");
              }
            }
          };
        });
      };
      let drawSpot = q.draw;
      wire();
    });
  }

  /**
   * Interactive Montessori Colors & Symbols Intro (`montessori-intro`):
   * Teaches and quizzes kids on each grade's Montessori colors, shapes, and parts of speech.
   */
  async playMontessoriIntro(q) {
    const meta = PARTS_OF_SPEECH[q.targetPos];
    let questionMistakes = 0;

    if (q.askType === "symbol" || q.askType === "example") {
      const ex = meta.examples?.[0] || "";
      this.stageEl.innerHTML = `
        <div class="mi-card">
          <div class="mi-name" style="--c:${meta.color}">${esc(q.askType === "example" ? `"${ex}"` : meta.name)}</div>
          <p class="mi-desc">${q.askType === "example" ? `This word is ${/^[aeiou]/i.test(meta.name) ? "an" : "a"} <b>${esc(meta.name.toLowerCase())}</b>.` : `${esc(meta.desc)}${ex ? `, like <i>${esc(ex)}</i>` : ""}.`}</p>
        </div>`;
      this.dock.innerHTML = `
        <div class="mi-symbols">
          ${q.choices.map((posKey) => `<button class="choice-card mi-sym" type="button" data-pos="${posKey}" aria-label="${esc(PARTS_OF_SPEECH[posKey].name)} symbol">${montessoriSvg(posKey, 44)}</button>`).join("")}
        </div>`;
    } else {
      this.stageEl.innerHTML = `
        <div class="mi-card">
          <div class="mi-big">${montessoriSvg(q.targetPos, 72)}</div>
          <p class="mi-desc">Which part of speech has this symbol?</p>
        </div>`;
      this.dock.innerHTML = `
        <div class="choices mi-names">
          ${q.choices.map((posKey) => `<button class="choice-card" type="button" data-pos="${posKey}">${esc(PARTS_OF_SPEECH[posKey].name)}</button>`).join("")}
        </div>`;
    }

    const buttons = [...this.dock.querySelectorAll("[data-pos]")];
    return new Promise((resolve) => {
      buttons.forEach((btn) => {
        btn.onclick = async () => {
          const picked = btn.dataset.pos;
          sfx.select();
          if (picked === q.targetPos) {
            btn.classList.add("right");
            buttons.forEach((b) => { b.disabled = true; });
            sfx.right();
            FX.confetti(20);
            if (q.spoken) speak(q.spoken, { force: true });
            resolve({ solvedByChild: true });
          } else {
            btn.classList.add("wrong");
            btn.disabled = true;
            sfx.oops();
            FX.shake(btn);
            questionMistakes++;
            const shouldReveal = this.handleMistake(questionMistakes, q);
            if (shouldReveal) {
              buttons.forEach((b) => {
                b.disabled = true;
                if (b.dataset.pos === q.targetPos) {
                  b.classList.remove("wrong");
                  b.classList.add("right");
                  FX.pop(b, 1.18);
                }
              });
              sfx.right();
              await new Promise((r) => setTimeout(r, 900));
              resolve({ solvedByChild: false });
            }
          }
        };
      });
    });
  }

  /**
   * Full Interactive Montessori Sentence Analysis (`g3-montessori-analysis`):
   * Highlights one word at a time and lets the child tap its matching Montessori grammar symbol!
   */
  async playAnalysis(q) {
    const words = q.words;
    let currentIdx = 0;
    let questionMistakes = 0;

    // Distinct POS options present in Montessori palette
    const paletteKeys = ["article", "adjective", "noun", "pronoun", "verb", "adverb", "preposition", "conjunction"];

    this.stageEl.innerHTML = `
      <div class="analysis-stage">
        <p class="classifier-prompt" data-analysis-prompt>
          Tap the Montessori symbol for <b>"${esc(words[0].word.replace(/[.,!?]/g, ""))}"</b>:
        </p>
        <div class="analysis-sentence-strip">
          ${words.map((item, idx) => `
            <div class="analysis-word-col ${idx === 0 ? "active-word" : ""}" data-word-col="${idx}">
              <div class="analysis-sym-slot empty" data-sym-slot="${idx}">?</div>
              <div class="analysis-word-box">${esc(item.word)}</div>
              <div class="analysis-pos-label" data-pos-label="${idx}">&nbsp;</div>
            </div>
          `).join("")}
        </div>
      </div>`;

    this.dock.innerHTML = `
      <div class="analysis-palette">
        ${paletteKeys.map((posKey) => {
          const m = PARTS_OF_SPEECH[posKey];
          return `
            <button type="button" class="analysis-pos-btn" data-pick-pos="${posKey}">
              <span class="analysis-btn-sym">${montessoriSvg(posKey, 24)}</span>
              <span class="analysis-btn-name">${m.name}</span>
            </button>`;
        }).join("")}
      </div>`;

    const promptEl = this.stageEl.querySelector("[data-analysis-prompt]");
    const markWordSolved = (idx) => {
      const item = words[idx];
      const col = this.stageEl.querySelector(`[data-word-col="${idx}"]`);
      const slot = this.stageEl.querySelector(`[data-sym-slot="${idx}"]`);
      const label = this.stageEl.querySelector(`[data-pos-label="${idx}"]`);
      if (col) {
        col.classList.remove("active-word");
        col.classList.add("solved-word");
      }
      if (slot) {
        slot.classList.remove("empty");
        slot.innerHTML = montessoriSvg(item.pos, 26);
        FX.pop(slot, 1.25);
      }
      if (label) {
        label.textContent = PARTS_OF_SPEECH[item.pos]?.name || item.pos;
      }
    };

    this.stageEl.revealSolution = () => {
      for (let i = currentIdx; i < words.length; i++) {
        markWordSolved(i);
      }
    };

    return new Promise((resolve) => {
      this.dock.querySelectorAll("[data-pick-pos]").forEach((btn) => {
        btn.onclick = async () => {
          if (currentIdx >= words.length) return;
          const pickedPos = btn.dataset.pickPos;
          const targetItem = words[currentIdx];
          sfx.click();

          if (pickedPos === targetItem.pos) {
            sfx.right();
            markWordSolved(currentIdx);
            currentIdx++;
            questionMistakes = 0;

            if (currentIdx >= words.length) {
              FX.confetti(30);
              if (q.spoken) speak(q.spoken, { force: true });
              resolve({ solvedByChild: true });
            } else {
              const nextCol = this.stageEl.querySelector(`[data-word-col="${currentIdx}"]`);
              nextCol?.classList.add("active-word");
              const nextWordClean = words[currentIdx].word.replace(/[.,!?]/g, "");
              if (promptEl) {
                promptEl.innerHTML = `Tap the Montessori symbol for <b>"${esc(nextWordClean)}"</b>:`;
              }
            }
          } else {
            sfx.oops();
            FX.shake(btn);
            questionMistakes++;
            const targetMeta = PARTS_OF_SPEECH[targetItem.pos];
            const customQ = {
              ...q,
              hint: `"${targetItem.word.replace(/[.,!?]/g, "")}" is a ${targetMeta.name}!`,
            };
            const shouldReveal = this.handleMistake(questionMistakes, customQ);
            if (shouldReveal) {
              await this.revealAnswer(q);
              resolve({ solvedByChild: false });
            }
          }
        };
      });
    });
  }

  /**
   * Reveal guided answer if child made 2 mistakes so they see how it works before pressing Next.
   */
  async revealAnswer(q) {
    if (q.mode === "order") {
      const trackEl = this.stageEl.querySelector(".track-slots");
      const bankEl = this.stageEl.querySelector(".bank-tray");
      if (trackEl) {
        trackEl.innerHTML = q.targetWords.map((w, i) => `
          <div class="track-slot" data-slot="${i}">
            ${wordTileHtml(w, q.tags?.[i] || null, { index: i, draggable: false })}
          </div>
        `).join("");
        FX.pop(trackEl, 1.12);
      }
      if (bankEl) bankEl.innerHTML = "";
    } else if (q.mode === "choice" || q.mode === "punct-end") {
      this.stageEl.revealSolution?.();
      const choices = q.choices || [];
      const allButtons = [
        ...this.stageEl.querySelectorAll("[data-choice-idx]"),
        ...this.dock.querySelectorAll("[data-choice-idx]"),
      ];
      allButtons.forEach((btn) => {
        const idx = Number(btn.dataset.choiceIdx);
        if (choices[idx] === q.answer) {
          btn.classList.remove("wrong");
          btn.classList.add("right");
          FX.pop(btn, 1.18);
        }
      });
    } else {
      // capital-start, capital-names, spacing, classify, analysis
      this.stageEl.revealSolution?.();
    }

    sfx.right();
    await new Promise((r) => setTimeout(r, 900));
  }

  finish() {
    const stars = starsFor(this.mistakes);
    showFinish(this.app, {
      id: this.stage.id,
      stars,
      mistakes: this.mistakes,
      title: "Grammar Star!",
      done: `${QUESTIONS_PER_STAGE} challenges solved!`,
      again: `#/play/${this.stage.id}`,
      onAgain: this.onAgain,
      next: (() => {
        const i = STAGES.findIndex((x) => x.id === this.stage.id);
        const nx = STAGES[i + 1];
        return nx ? { href: `#/play/${nx.id}`, label: `Next: ${nx.emoji} ${nx.title} ▶` } : null;
      })(),
    });
    this.onFinish?.({ stars, mistakes: this.mistakes });
  }

  stop() {
    this.alive = false;
  }
}
