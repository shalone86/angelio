// Grammar! Words, Capitals, Spacing & Montessori Parts of Speech for Grades 1 to 5.
// Plain ES modules, no build step.

import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("grammar:v1", {
  montessoriColors: true,
  speakWordsOnTap: true,
});

import { createRouter } from "./kit/router.js";
import { stop } from "./kit/tts.js";
import * as FX from "./kit/fx.js";
import { keepDockVisible } from "./kit/dock.js";
import {
  esc,
  starsHtml,
  stickerBook,
  viewGrownups,
  installClickSounds,
  wireVoiceToggle,
} from "./kit/ui.js";

import { WORLDS, STAGES, PARTS_OF_SPEECH, stageById, montessoriSvg, lessonIntroFor } from "./grammar.js";
import { AGAIN_BUTTON, wireAgain } from "./kit/lesson.js";
import { Game } from "./game.js";
import { viewWatch } from "./watch.js";
import { viewMat } from "./mat.js";
import { viewSense, viewSenseList } from "./senseview.js";
import { viewCopy } from "./copy.js";

import { mountKeepGoing } from "./kit/today.js"; // "▶ Keep going" at the top of Home: the kid's next lesson (kit/today.js)
import * as todayMod from "./today.js";
const app = document.getElementById("app");

const route = createRouter([
  [/^$/, () => { viewHome(); mountKeepGoing(app, "grammar", todayMod); }],
  [/^play\/([\w-]+)$/, viewPlay],
  [/^watch\/([\w-]+)$/, (id) => viewWatch(app, id, { onPlay: () => (location.hash = `#/play/${id}`) })],
  [/^mat$/, () => viewMat(app)],
  [/^sense$/, () => viewSenseList(app)],
  [/^sense\/([\w-]+)$/, (id) => viewSense(app, id)],
  [/^copy$/, () => viewCopy(app)],
  [/^grownups$/, () => viewGrownups(app, {
    extraToggles: [
      ["montessoriColors", "Montessori color highlights", "Color-code parts of speech with Montessori colors on cards."],
      ["speakWordsOnTap", "Speak words on tap", "Pronounce individual word cards when tapped."],
    ],
    about: `
      <p><b>Grammar!</b> teaches foundational language arts, mechanics, and Montessori grammar for 1st through 5th graders:</p>
      <ul>
        <li><b>Grade 1 (Foundations):</b> Capital starts, pronoun "I" and names, finger spacing between words, ending punctuation (. ? !), and Montessori nouns, verbs, and adjectives.</li>
        <li><b>Grade 2 (Conventions):</b> Proper nouns (days, months, holidays, places), commas in lists and dates, contractions with apostrophes, pronouns, adverbs, and past tense verbs.</li>
        <li><b>Grade 3 (Sentence Mastery):</b> Dialogue quotation marks, possessive nouns with apostrophes, prepositions, conjunctions, subject-verb agreement, and full Montessori sentence analysis.</li>
        <li><b>Grade 4 (Sentence Building):</b> Subject and predicate, fixing run-ons, compound sentences (and, but, so, or), prepositional phrases, helping verbs with -ing, who/which/whose/where, sound-alike words, and adjective or adverb.</li>
        <li><b>Grade 5 (Editing):</b> Perfect tenses, keeping verb tenses the same, complex sentences (because, although, unless), word pairs (either/or, neither/nor), myself and themselves, commas with yes, names, and little questions, and writing titles.</li>
      </ul>
      <p><b>Montessori Grammar Symbols:</b> In Montessori education, geometric shapes and colors make abstract grammar visual and tangible (Black Triangle = Noun, Red Circle = Verb, Blue Triangles = Adjectives & Articles, Purple Triangle = Pronoun, Green Crescent = Preposition, Pink Bar = Conjunction).</p>
      <p><b>Gentle Feedback:</b> Every instruction is read aloud for non-readers. On a first mistake, kids get a gentle hint; on a second mistake, the guided answer is shown with praise. Stars, not scores!</p>
    `,
  })],
], {
  before() {
    stop();
    FX.clearFx();
    document.body.classList.remove("in-game");
  },
});

function nextStage() {
  return STAGES.find((s) => !S.progress(s.id).done)
    ?? STAGES.find((s) => S.progress(s.id).stars < 3)
    ?? STAGES[0];
}

function viewHome() {
  const next = nextStage();

  app.innerHTML = `
    <section class="hero">
      <h1 class="title" aria-label="Grammar!">
        <span style="color:var(--m-verb)">G</span><span style="color:var(--m-adjective)">r</span><span style="color:var(--m-noun)">a</span><span style="color:var(--m-adverb)">m</span><span style="color:var(--m-pronoun)">m</span><span style="color:var(--m-preposition)">a</span><span style="color:var(--m-conjunction)">r</span><span style="color:var(--accent)">!</span>
      </h1>
      <p class="lede">Capitals, finger spaces, ending marks, and Montessori grammar for young writers!</p>
      <a class="btn big primary play-btn pulse" href="#/play/${next.id}">▶ Play</a>
      <p class="muted small">${next.emoji} ${esc(next.title)}</p>
      <nav class="grade-jump" aria-label="Jump to a grade">
        ${WORLDS.map((w) => `<button type="button" class="grade-chip" data-grade="${w.n}">${w.emoji} Grade ${w.n}</button>`).join("")}
      </nav>
      <div class="row center tools-row">
        <a class="btn small" href="#/sense">⚡ Grammar Sense</a>
        <a class="btn small" href="#/mat">📐 Montessori Mat</a>
        <a class="btn small" href="#/copy">📝 Show & Copy</a>
      </div>
    </section>

    <!-- Montessori Symbol Legend -->
    <div class="legend-bar" aria-label="Montessori grammar colors">
      ${Object.keys(PARTS_OF_SPEECH).map((k) => {
        const p = PARTS_OF_SPEECH[k];
        return `<span class="legend-chip" title="${p.desc}">${montessoriSvg(k, 18)} <span>${p.name}</span></span>`;
      }).join("")}
    </div>

    <!-- Curriculum Worlds -->
    ${WORLDS.map((w) => `
      <section class="world-section" id="grade-${w.n}">
        <div class="world-header">
          <span class="world-emoji" aria-hidden="true">${w.emoji}</span>
          <div>
            <h2>${esc(w.title)}</h2>
            <p class="muted small">${esc(w.blurb)}</p>
          </div>
        </div>
        <div class="stage-grid">
          ${STAGES.filter((s) => s.world === w.n).map((s) => {
            const pr = S.progress(s.id);
            return `
              <div class="stage-card${pr.done ? " done" : ""}${s.id === next.id ? " next" : ""}">
                <a class="stage-main" href="#/play/${s.id}">
                  <span class="stage-emoji">${s.emoji}</span>
                  <b>${esc(s.title)}</b>
                  ${starsHtml(pr.stars)}
                </a>
                <a class="stage-watch" href="#/watch/${s.id}" aria-label="Watch how: ${esc(s.title)}">🎬 Watch how</a>
              </div>`;
          }).join("")}
        </div>
      </section>
    `).join("")}

    ${stickerBook()}`;
  app.querySelectorAll("[data-grade]").forEach((b) => {
    b.onclick = () => {
      S.setSetting("lastWorld", Number(b.dataset.grade));
      document.getElementById(`grade-${b.dataset.grade}`)?.scrollIntoView({ behavior: "smooth" });
    };
  });
  const lastW = Number(S.settings().lastWorld || 0);
  if (lastW > 1) {
    setTimeout(() => document.getElementById(`grade-${lastW}`)?.scrollIntoView({ behavior: "auto", block: "start" }), 0);
  }
}

function viewPlay(id) {
  const stage = stageById(id);
  if (!stage) {
    location.hash = "#/";
    return;
  }

  S.setSetting("lastWorld", stage.world);
  document.body.classList.add("in-game");

  app.innerHTML = `
    <section class="play">
      <div class="play-top">
        <a class="icon-btn" href="#/" aria-label="Exit">✕</a>
        <div class="dots">${Array.from({ length: 5 }, (_, k) => `<i data-dot="${k}"></i>`).join("")}</div>
        ${AGAIN_BUTTON}
        <button class="icon-btn" data-read title="Read it to me" aria-label="Read it to me">💬</button>
        <button class="icon-btn" data-hint title="Hint" aria-label="Hint">💡</button>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="bubble" aria-live="polite">
        <span class="mascot" aria-hidden="true">${stage.emoji}</span>
        <p class="say"></p>
      </div>
      <div class="card game-stage"></div>
    </section>
    <div class="dock"></div>`;

  wireVoiceToggle(app.querySelector("[data-voice]"));

  // 📖 opens the "How it works" card again over the question; back, the question is said again (kit/lesson.js).
  const again = wireAgain(app.querySelector("[data-intro-again]"), lessonIntroFor(stage) && ((box) => game.showOnboarding({ host: box, again: true })), {
    onBack: () => game.sayAgain(),
  });
  const game = new Game(app, stage, {
    onAgain: () => viewPlay(id),
    onQuestions: () => again.on(),
  });

  app.querySelector("[data-read]").onclick = () => game.readCurrent();
  app.querySelector("[data-hint]").onclick = () => game.hintCurrent();
  game.play();

  return () => {
    game.stop();
  };
}

installClickSounds();
jingleOnce("grammar", () => S.settings().sounds); // the app's little logo sound, on the first tap
route();
keepDockVisible();
reserveDockSpace();

// The answer bar sits fixed at the bottom and grows with its buttons (three long answers stack up), so the
// play screen keeps room under it for its real height, not a guess. Short screens then scroll; nothing hides.
function reserveDockSpace() {
  if (typeof ResizeObserver === "undefined") return;
  let watched = null;
  const ro = new ResizeObserver(() => {
    if (watched) document.documentElement.style.setProperty("--dock-h", `${Math.ceil(watched.offsetHeight)}px`);
  });
  const find = () => {
    const dock = app.querySelector(".dock");
    if (dock === watched) return;
    if (watched) ro.unobserve(watched);
    watched = dock;
    if (dock) ro.observe(dock);
  };
  new MutationObserver(find).observe(app, { childList: true });
  find();
}

// Offline support. Updates never reload the page by themselves (a tap during a reload would open a
// game and then drop the child back on Home). The offline files fetch fresh copies first, so the next
// visit is up to date anyway.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").then((reg) => reg.update()).catch(() => {});
}

// Apps saved to a home screen stay paused in memory for days. When this one comes back after 10 minutes
// or more, it checks for a newer version and reloads into it, but only on its home page (never mid-game).
if (location.protocol === "https:") {
  const version = () => fetch("sw.js", { cache: "no-store" }).then((r) => r.text())
    .then((t) => (t.match(/const VERSION = "([^"]+)"/) || [])[1] ?? null).catch(() => null);
  let mine = null, hiddenAt = 0;
  version().then((v) => { mine = v; });
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!mine || !hiddenAt || Date.now() - hiddenAt < 10 * 60 * 1000) return;
    const now = await version();
    const onHome = /^#?\/?$/.test(location.hash) && !document.body.classList.contains("in-game");
    if (now && now !== mine && onHome) location.reload();
  });
}
