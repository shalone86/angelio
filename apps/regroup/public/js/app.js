// Regroup! A trading game for first and second graders: 10 ones make 1 ten (it moves left),
// 1 ten breaks into 10 ones (it moves right). Plain ES modules, no build step (same setup as
// the articulation and Hablar apps).

import { PLACES, WORLDS, OPS, STAGES, stageById, makeStage, exampleFor, zeroExampleFor, hasZeroDemo, starsFor, PROBLEMS_PER_STAGE } from "./math.js";
import { Game } from "./game.js";
import { viewMat } from "./mat.js";
import * as B from "./board.js";
import { speak, stop, clearAutoMute, browserVoices, preload, whenQuiet } from "./kit/tts.js";
import { wireVoiceToggle } from "./kit/ui.js";
import { health } from "./kit/api.js";
import { sfx } from "./kit/sound.js";
import * as S from "./kit/store.js";
S.init("regroup:v1", { blocks: true }); // the shared kit's storage, with Regroup's own setting (and its saved progress)
import { viewSense } from "./senseview.js";
import { showLesson } from "./kit/lesson.js";
import { introFor } from "./lessons.js";
import { keepDockVisible } from "./kit/dock.js";
import { SENSE_LEVELS, words } from "./sense.js";
import { viewShow } from "./show.js";
import { EST_LEVELS, estLevel, estForGrade } from "./estimate.js";
import { viewEstimate, viewEstWatch } from "./estview.js";
import { jingleOnce } from "./kit/jingle.js";
import { vary } from "./kit/vary.js";
import { STICKER_WORLD } from "./kit/stickers.js";
import { todayNext, todayAdvance } from "./kit/today.js";

const app = document.getElementById("app");
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const STICKERS = ["🦄", "🚀", "🦖", "🌈", "🐙", "🎈", "🦋", "🐢", "🌟", "🐝", "🦕", "🐼", "🐬", "🐶", "🐱", "🐴", "🐑", "🐸",
  "🦉", "🐞", "🦊", "🐻", "🐧", "🐳", "🦒", "🐘", "🐰", "🦆", "🚂", "🚁", "⛵", "🚒", "🚜", "🎠", "🏰", "🏡", "⛪", "🌳", "🌻",
  "🍄", "🌷", "⛲", "🧸", "🪁", "🍩", "🍦", "🍉", "🕊️", "👼", "🐟",
  // From our faith (about one sticker in four): church, cross, rosary, candle, praying hands, bread and
  // grapes, the Lamb, a bell, a rose for Mary, the star of Bethlehem, the ox and donkey at the manger.
  "⛪", "✝️", "📿", "🕯️", "🙏", "🍞", "🍇", "🐑", "🔔", "🌹", "🌟", "🐂", "🫏", "👼", "🕊️",
  // Our own drawings (emoji have no Mary, chalice or Sacred Heart): angelio.org/stickers/art/
  "art:mary", "art:baby-jesus", "art:sacred-heart", "art:chalice", "art:monstrance", "art:bible", "art:lily",
  "art:st-joseph", "art:st-francis", "art:guardian-angel", "art:holy-family", "art:rosary", "art:agnus-dei", "art:advent-wreath", "art:loaves-fishes"];
const ART = { mary: "Mary", "baby-jesus": "Baby Jesus", "sacred-heart": "Sacred Heart", chalice: "Chalice", monstrance: "Monstrance", bible: "Holy Bible", lily: "Lily",
  "st-joseph": "St. Joseph", "st-francis": "St. Francis", "guardian-angel": "Guardian angel", "holy-family": "The Holy Family", rosary: "Rosary", "agnus-dei": "Lamb of God", "advent-wreath": "Advent wreath", "loaves-fishes": "Loaves and fishes" };
/** A sticker as HTML: an emoji, or one of our drawings ("art:mary"). */
const stickerHtml = (e) => (String(e).startsWith("art:")
  ? `<img class="art-sticker" src="https://angelio.org/stickers/art/${esc(e.slice(4))}.svg" alt="${esc(ART[e.slice(4)] ?? "sticker")}" draggable="false">`
  : esc(e));

const starsHtml = (n) => `<span class="stars" aria-label="${n} of 3 stars">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;
const placeChips = (places) => PLACES.slice(0, places).reverse().map((p, k) => `<span class="chipmini c${places - 1 - k}">${p.letter}</span>`).join("");

/** The stage the big Play button opens: first unfinished, then the first without 3 stars. */
function nextStage() {
  return STAGES.find((s) => !S.progress(s.id).done)
    ?? STAGES.find((s) => S.progress(s.id).stars < 3)
    ?? STAGES[0];
}

// ───────────────────────── router ─────────────────────────

let cleanup = null;
const routes = [
  [/^$/, viewHome],
  [/^play\/([\w-]+)$/, viewPlay],
  [/^watch\/([\w-]+)$/, viewWatch],
  [/^mat(?:\/(\d))?$/, (n) => viewMat(app, Number(n ?? 2))],
  [/^numbers$/, viewNumbers],
  [/^show(?:\/(\d+))?$/, (n) => viewShow(app, n !== undefined ? Number(n) : 347)],
  [/^sense\/([\w-]+)$/, (id) => viewSense(app, id, { finish: finishSense })],
  [/^grownups$/, viewGrownups],
];

function route() {
  try { cleanup?.(); } catch (e) { console.warn(e); }
  cleanup = null;
  stop({ count: false });
  clearAutoMute();
  B.clearFx();
  B.setSlow(1);
  document.body.classList.remove("in-game");
  const path = location.hash.replace(/^#\/?/, "");
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === (path.split("/")[0] || "home")));
      // Only keep real cleanup functions (an async view returns a Promise, which isn't one).
      const out = fn(...m.slice(1));
      cleanup = typeof out === "function" ? out : null;
      window.scrollTo(0, 0);
      return;
    }
  }
  location.hash = "#/";
}
window.addEventListener("hashchange", route);

// ───────────────────────── home ─────────────────────────

function viewHome() {
  const next = nextStage();
  const nw = WORLDS[next.world - 1];
  const stickers = S.stickers();
  app.innerHTML = `
    <section class="hero">
      <h1 class="title" aria-label="Regroup!"><span class="c3">R</span><span class="c2">e</span><span class="c1">g</span><span class="c0">r</span><span class="c3">o</span><span class="c2">u</span><span class="c1">p</span><span class="c0">!</span></h1>
      <p class="lede">Trade <b class="c0">10 ones</b> for <b class="c1">1 ten</b>. It moves <b>left</b> ⬅<br>Break <b class="c1">1 ten</b> into <b class="c0">10 ones</b>. It moves <b>right</b> ➡</p>
      <a class="btn big primary play-btn" href="#/play/${next.id}">▶ Play</a>
      <p class="muted small">${nw.emoji} ${esc(nw.title)} · ${OPS[next.op].emoji} ${OPS[next.op].title}</p>
      <nav class="grade-jump" aria-label="Jump to a grade">
        ${WORLDS.map((w) => `<button type="button" class="grade-chip" data-grade="${w.n}">${w.emoji} Grade ${w.n}</button>`).join("")}
        <button type="button" class="grade-chip" data-grade="4">🚀 Grade 4</button>
      </nav>
    </section>

    <div class="legend" aria-label="Place value colors">
      ${PLACES.slice().reverse().map((p, k) => `<div class="legend-i c${3 - k}"><span class="pc pc-${3 - k} mini"></span><b>${p.Name}</b></div>`).join("")}
    </div>

    ${WORLDS.map((w) => `
      <section class="world w${w.n}" id="grade-${w.n}">
        <div class="world-head">
          <span class="world-emoji" aria-hidden="true">${w.emoji}</span>
          <div><h2>${placeChips(w.places)} Grade ${w.n}: ${esc(w.title)}</h2><p class="muted small">${esc(w.blurb)}</p></div>
        </div>
        <div class="stage-grid">
          ${STAGES.filter((s) => s.world === w.n).map((s) => {
            const pr = S.progress(s.id);
            return `<div class="stage-card${pr.done ? " done" : ""}${s.id === next.id ? " next" : ""}">
              <a class="stage-main" href="#/play/${s.id}"><span class="stage-emoji">${OPS[s.op].emoji}</span><b>${OPS[s.op].title}</b>${starsHtml(pr.stars)}</a>
              <a class="stage-watch" href="#/watch/${s.id}" aria-label="Watch how: ${OPS[s.op].title}">🎬 Watch how</a>
            </div>`;
          }).join("")}
          ${estCards(w.n, next)}
        </div>
      </section>`).join("")}

    <section class="world w4" id="grade-4">
      <div class="world-head">
        <span class="world-emoji" aria-hidden="true">🚀</span>
        <div><h2>Grade 4: Round &amp; Estimate</h2><p class="muted small">Round to any place, then estimate big sums and differences. <b class="about">≈</b> means about.</p></div>
      </div>
      <div class="stage-grid">${estCards(4, next)}</div>
    </section>

    ${senseSection()}

    <div class="row gap-md wrap mt-3">
      <a class="mat-card" href="#/mat/2" style="flex: 1 1 240px; margin-top: 0;">
        <span class="mat-icon" aria-hidden="true"><span class="pc pc-1 mini"></span><span class="pc pc-0 mini"></span><span class="pc pc-0 mini"></span></span>
        <span><b>Play Mat</b><br><span class="muted small">Build numbers with blocks. Bundle and break them yourself.</span></span>
      </a>
      <a class="mat-card" href="#/show" style="flex: 1 1 240px; margin-top: 0;">
        <span class="mat-icon" aria-hidden="true" style="font-size: 1.8rem; display: flex; align-items: center; justify-content: center;">🔢</span>
        <span><b>Big Number Board</b><br><span class="muted small">Type any number to show standard, expanded & word forms big.</span></span>
      </a>
    </div>

    <section class="sticker-book">
      <h2>My stickers <small>${S.solved()} problems solved</small></h2>
      ${stickers.length ? `<div class="stickers">${stickers.map((s) => `<span class="${s.big ? "big" : "mini"}">${stickerHtml(s.e)}</span>`).join("")}</div>
        <a class="btn world-link" href="${STICKER_WORLD}">🌍 Play in Sticker World</a>` : `<p class="muted small">Finish a level to get your first sticker! No mistakes makes it a giant one.</p>`}
    </section>`;
  app.querySelectorAll("[data-grade]").forEach((btn) => {
    btn.onclick = () => {
      S.setSetting("lastGrade", Number(btn.dataset.grade));
      document.getElementById(`grade-${btn.dataset.grade}`)?.scrollIntoView({ behavior: "smooth" });
    };
  });
  // Back on Home: open at the grade they were last on (after the router's scroll to the top).
  const lastG = Number(S.settings().lastGrade || 0);
  if (lastG > 1) setTimeout(() => document.getElementById(`grade-${lastG}`)?.scrollIntoView({ behavior: "auto", block: "start" }), 0);
}

/** The estimation cards that belong at a grade (Rounding, Estimate…): same look as a stage card, with Watch how. */
function estCards(grade, next) {
  return estForGrade(grade).map((L) => {
    const pr = S.progress(L.id);
    return `<div class="stage-card est-stage-card${pr.done ? " done" : ""}">
      <a class="stage-main" href="#/play/${L.id}"><span class="stage-emoji">${L.emoji}</span><b>${esc(L.label)}</b>${starsHtml(pr.stars)}</a>
      <a class="stage-watch" href="#/watch/${L.id}" aria-label="Watch how: ${esc(L.title)}">🎬 Watch how</a>
    </div>`;
  }).join("");
}

function finishEst(level, mistakes, next) {
  showFinish({
    id: level.id, stars: starsFor(mistakes), mistakes,
    title: pick(["Great estimating!", "You're a rounding star!", "Super estimator!", "Wow!"]),
    done: `${level.title}: 6 questions done.`,
    again: `#/play/${level.id}`,
    next: next ? { href: `#/play/${next.id}`, label: `Next: ${next.emoji} ${next.label} ▶` } : null,
  });
}

// ───────────────────────── number sense ─────────────────────────

function senseSection() {
  return `
    <section class="world sense-home">
      <div class="world-head">
        <span class="world-emoji" aria-hidden="true">🔢</span>
        <div><h2>Number Sense</h2><p class="muted small">Numbers, words, expanded form, blocks and places. What number is in the tens place?</p></div>
      </div>
      <div class="stage-grid">
        ${SENSE_LEVELS.map((L) => {
          const pr = S.progress(L.id);
          return `<div class="stage-card${pr.done ? " done" : ""}">
            <a class="stage-main" href="#/sense/${L.id}"><span class="stage-emoji">${L.emoji}</span><span>${placeChips(L.places)}</span><b>${L.title}</b>${starsHtml(pr.stars)}</a>
          </div>`;
        }).join("")}
      </div>
      <p class="sense-sample small muted"><b class="c2">300</b> + <b class="c1">40</b> + <b class="c0">7</b> = <b class="c2">3</b><b class="c1">4</b><b class="c0">7</b> = <b class="c2">three hundred</b> <b class="c1">forty</b><b class="c0">-seven</b></p>
    </section>`;
}

function viewNumbers() {
  app.innerHTML = `<h1>Number Sense</h1>
    <p class="muted">8 questions a round: read the blocks, match standard form, expanded form and number words (both ways), and find what digit is in each place and how much it's worth.</p>
    <div class="row mb-3">
      <a class="btn primary" href="#/show">🔢 Open Big Number Board</a>
    </div>
    ${senseSection()}`;
}

function finishSense(level, mistakes, next) {
  showFinish({
    id: level.id, stars: starsFor(Math.max(0, mistakes - 1)), mistakes,
    title: pick(["Number star!", "You know your numbers!", "Super number sense!", "Wow!"]),
    done: `${level.title}: 8 questions done.`,
    again: `#/sense/${level.id}`,
    next: next ? { href: `#/sense/${next.id}`, label: `Next: ${next.emoji} ${next.title} ▶` } : null,
  });
}

// ───────────────────────── play a stage ─────────────────────────

function playShell(stage, { watch = false } = {}) {
  document.body.classList.add("in-game");
  const w = WORLDS[stage.world - 1];
  app.innerHTML = `
    <section class="play">
      <div class="play-top">
        <a class="icon-btn" href="#/" aria-label="Exit">✕</a>
        <div class="dots" aria-label="Progress">${watch ? `<span class="watch-tag">🎬 Watch how</span>` : Array.from({ length: PROBLEMS_PER_STAGE }, (_, k) => `<i data-dot="${k}"></i>`).join("")}</div>
        <button class="icon-btn toggle" data-blocks aria-pressed="true" title="Show blocks">🧱</button>
        <button class="icon-btn toggle" data-voice aria-pressed="${S.settings().readAloud}" title="Read aloud">🔊</button>
      </div>
      <div class="bubble" aria-live="polite">
        <span class="mascot" aria-hidden="true">${w.emoji}</span>
        <p class="say"></p>
        <button class="icon-btn replay" aria-label="Say it again">🔁</button>
      </div>
      <div class="board-wrap"></div>
    </section>
    <div class="dock"></div>`;
  const els = { bubble: app.querySelector(".bubble"), board: app.querySelector(".board-wrap"), dock: app.querySelector(".dock") };
  const blocksBtn = app.querySelector("[data-blocks]");
  const voiceBtn = app.querySelector("[data-voice]");
  return { els, blocksBtn, voiceBtn };
}

function wireToggles(shell, getGame) {
  let blocks = S.settings().blocks;
  shell.blocksBtn.setAttribute("aria-pressed", blocks);
  shell.blocksBtn.onclick = () => {
    blocks = !blocks;
    shell.blocksBtn.setAttribute("aria-pressed", blocks);
    getGame()?.setBlocks(blocks);
    sfx.toggle();
  };
  wireVoiceToggle(shell.voiceBtn);
  shell.els.bubble.querySelector(".replay").onclick = () => {
    const g = getGame();
    if (g?.lastSaid) speak(g.lastSaid, { force: true });
  };
  return () => blocks;
}

function viewPlay(id) {
  if (estLevel(id)) { S.setSetting("lastGrade", estLevel(id).grade); return viewEstimate(app, id, { finish: finishEst }); }
  const stage = stageById(id);
  if (!stage) { location.hash = "#/"; return; }
  S.setSetting("lastGrade", stage.world); // Home opens at this grade next time
  const shell = playShell(stage);
  let game = null;
  let alive = true;
  const blocksOn = wireToggles(shell, () => game);
  const problems = makeStage(stage, Date.now(), S.seenQuestions(stage.id));
  S.rememberQuestions(stage.id, problems.map((p) => `${p.op}:${p.a}:${p.b}`), 25);
  let mistakes = 0;

  (async () => {
    // "How it works" card first (Listen / Skip / Start), like Grammar and Doubles.
    shell.els.bubble.querySelector(".say").textContent = "Here's how it works!";
    await showLesson(shell.els.board, introFor(stage));
    if (!alive) return;
    for (let k = 0; k < problems.length && alive; k++) {
      app.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("now", +d.dataset.dot === k));
      game = new Game(problems[k], shell.els, { blocks: blocksOn(), index: k });
      const res = await game.run();
      if (!res || !alive) return;
      mistakes += res.mistakes;
      S.solvedOne();
      app.querySelector(`[data-dot="${k}"]`)?.classList.add(res.mistakes ? "assisted" : "done"); // yellow if it took a mistake
      await nextButton(shell.els.dock, k < problems.length - 1 ? "Next problem ▶" : "Finish 🏁");
      if (!alive) return;
      game.destroy();
    }
    if (alive) finishStage(stage, mistakes);
  })();

  return () => { alive = false; game?.destroy(); };
}

function nextButton(dock, label) {
  dock.innerHTML = `<button class="btn big primary pulse next-auto" data-next><span class="next-fill" aria-hidden="true"></span><span class="next-label">${label}</span></button>`;
  const btn = dock.querySelector("[data-next]");
  return new Promise((resolve) => {
    let done = false, timer = 0;
    const go = () => { if (done) return; done = true; clearTimeout(timer); document.removeEventListener("keydown", onKey); resolve(); };
    const onKey = (e) => { if (e.key === "Enter") go(); };
    btn.onclick = go;
    document.addEventListener("keydown", onKey);
    // Little ones may not know to tap Next: once the voice is done, the button fills up and goes on by itself.
    // Wait for the voice, but never forever (a device voice can forget to say it's finished).
    if (S.settings().autoNext !== false) Promise.race([whenQuiet(), new Promise((r) => setTimeout(r, 20000))]).then(() => {
      if (done || !btn.isConnected) return;
      btn.style.setProperty("--auto-next", `${AUTO_NEXT_MS}ms`);
      btn.classList.add("counting");
      timer = setTimeout(() => { if (btn.isConnected) go(); }, AUTO_NEXT_MS);
    });
  });
}
const AUTO_NEXT_MS = 5000;

function finishStage(stage, mistakes) {
  const next = STAGES[STAGES.indexOf(stage) + 1];
  showFinish({
    id: stage.id, stars: starsFor(mistakes), mistakes,
    title: pick(["Amazing trading!", "You did it!", "Super star!", "Regroup champion!"]),
    done: `${PROBLEMS_PER_STAGE} problems done.`,
    again: `#/play/${stage.id}`,
    next: next ? { href: `#/play/${next.id}`, label: `Next: ${OPS[next.op].emoji} ${OPS[next.op].title}${next.world !== stage.world ? ` · ${WORLDS[next.world - 1].emoji}` : ""} ▶` } : null,
  });
}

function showFinish({ id, stars, mistakes, title, done, again, next }) {
  document.body.classList.remove("in-game");
  const plan = todayNext(); // Today's Lesson: Next goes to the next app's stage (or the done screen)
  if (plan) next = { href: plan.href, label: plan.label, today: true };
  const perfect = mistakes === 0;
  const st = S.finishLevel(id, stars, pick(STICKERS), perfect);
  sfx.fanfare();
  B.confetti(perfect ? 100 : 45);
  const line = st.grew ? "Your sticker grew into a GIANT sticker!"
    : st.isNew && st.big ? "A giant sticker! No mistakes at all!"
    : st.isNew ? "A mini sticker! Play again with no mistakes to make it giant."
    : st.big ? (perfect ? "No mistakes at all. Wow!" : done)
    : perfect ? "" : "No mistakes next time, and your mini sticker grows giant!";
  const label = st.grew ? "It grew! 🌟" : st.isNew ? (st.big ? "Giant sticker!" : "Mini sticker!") : st.big ? "Your giant sticker" : "Your mini sticker";
  app.innerHTML = `
    <section class="finish">
      <div class="big-stars">${starsHtml(stars)}</div>
      <h1>${perfect ? vary("perfect", ["Perfect!", "No mistakes!", "Super star!"]) : title}</h1>
      <p class="new-sticker ${st.big ? "big-sticker" : "mini-sticker"}${st.grew ? " grew" : ""}"><span>${stickerHtml(st.e)}</span><br>${label}</p>
      ${line ? `<p class="muted">${esc(line)}</p>` : ""}
      ${plan ? `<div class="row center"><a class="btn big primary" data-today-next href="${next.href}">${next.label}</a></div>
      <p class="row center" style="margin-top:6px"><a class="btn small" href="${again}" data-again>🔁 Try again</a></p>` : `<div class="row center">
        <a class="btn big${st.big ? "" : " primary"}" href="${again}" data-again>🔁 ${st.big ? "Play again" : "Try for giant!"}</a>
        <a class="btn big" href="#/">🏠 Home</a>
        ${next ? `<a class="btn big${st.big ? " primary" : ""}" href="${next.href}">${next.label}</a>` : ""}
      </div>`}
      ${plan ? "" : `<p class="finish-links" style="display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:10px"><a class="btn world-link" href="https://angelio.org/"><img src="https://angelio.org/icon.svg" alt="" width="22" height="22" style="vertical-align:-5px;border-radius:6px"> All Angelio games</a> <a class="btn world-link" href="${STICKER_WORLD}">🌍 Sticker World</a></p>`}
    </section>`;
  speak((st.grew ? "Wow! Your sticker grew into a giant sticker!"
    : st.isNew && st.big ? vary("giant", ["You did it with no mistakes! You got a giant sticker!", "Perfect! Here's a giant sticker!"])
    : st.isNew ? vary("mini", ["You did it! You got a mini sticker. Play again with no mistakes to make it giant!", "Nice work! Here's a mini sticker. No mistakes next time makes it giant!"])
    : perfect ? "You did it! No mistakes!" : "You did it!") + (plan ? ` ${plan.say}` : ""));
  app.querySelector("[data-today-next]")?.addEventListener("click", () => todayAdvance());
  app.querySelector("[data-again]").onclick = (e) => { e.preventDefault(); route(); };
}

// ───────────────────────── watch how (auto-play lesson) ─────────────────────────

function viewWatch(id) {
  if (estLevel(id)) return viewEstWatch(app, id, { again: route });
  const stage = stageById(id);
  if (!stage) { location.hash = "#/"; return; }
  const shell = playShell(stage, { watch: true });
  B.setSlow(1.25);
  let game = null;
  let alive = true;
  wireToggles(shell, () => game);
  (async () => {
    game = new Game(exampleFor(stage), shell.els, { auto: true, blocks: true });
    let res = await game.run();
    if (!res || !alive) return;
    if (hasZeroDemo(stage)) {
      // A second worked example: borrowing across a zero (402 − 158).
      await game.say("Now a tricky one! Watch out for a zero.");
      if (!alive) return;
      game.destroy();
      game = new Game(zeroExampleFor(stage), shell.els, { auto: true, blocks: true });
      res = await game.run();
      if (!res || !alive) return;
    }
    B.setSlow(1);
    speak("Now it's your turn!");
    shell.els.dock.innerHTML = `<div class="row center"><a class="btn big" href="#/watch/${stage.id}" data-again>🔁 Watch again</a><a class="btn big primary pulse" href="#/play/${stage.id}">▶ My turn!</a></div>`;
    shell.els.dock.querySelector("[data-again]").onclick = (e) => { e.preventDefault(); route(); };
  })();
  return () => { alive = false; game?.destroy(); };
}

// ───────────────────────── grown-ups ─────────────────────────

async function viewGrownups() {
  const s = S.settings();
  const toggle = (k, label, sub) => `<label class="set"><span><b>${label}</b><br><span class="muted small">${sub}</span></span><input type="checkbox" data-k="${k}" ${s[k] ? "checked" : ""}></label>`;
  app.innerHTML = `
    <section>
      <h1>For grown-ups</h1>
      <div class="card">
        ${toggle("readAloud", "Read aloud", "Says every step out loud, for kids who are still learning to read.")}
        ${toggle("slow", "Slower voice", "")}
        <label class="set"><span><b>Go on by itself</b><br><span class="muted small">After each question, the Next button fills up and goes on after a few seconds, for little ones who don't tap it yet.</span></span><input type="checkbox" data-k="autoNext" ${s.autoNext !== false ? "checked" : ""}></label>
        ${toggle("sounds", "Sound effects", "Pops, whooshes and dings.")}
        ${toggle("blocks", "Start with blocks showing", "Kids can always tap 🧱 to show or hide the blocks.")}
        <label class="set"><span><b>Voice</b><br><span class="muted small" data-voice-status>Checking…</span></span>
          <select data-k="ttsSource"><option value="auto">Best available</option><option value="server">Cloudflare voice</option><option value="browser">This device's voice</option></select></label>
        <label class="set"><span><b>Cloudflare Voice Character</b><br><span class="muted small">Aura-2 Neural Voice (Helena is warm & clear)</span></span>
          <select data-k="voice">
            <option value="helena">Helena (Warm & Natural)</option>
            <option value="thalia">Thalia (Clear & Bright)</option>
            <option value="luna">Luna (Gentle & Calm)</option>
            <option value="asteria">Asteria (Lively)</option>
            <option value="aurora">Aurora (Expressive)</option>
            <option value="apollo">Apollo (Friendly)</option>
            <option value="orion">Orion (Deep)</option>
          </select></label>
        <label class="set"><span><b>Passcode</b><br><span class="muted small">Only if you set APP_PASSCODE on the Worker.</span></span><input type="password" data-k="passcode" value="${esc(s.passcode)}" autocomplete="off"></label>
        <div class="row"><button class="btn small" data-test>🔊 Test the voice</button><button class="btn small danger" data-reset>Reset progress</button></div>
      </div>

      <h2>How the game teaches regrouping</h2>
      <div class="card prose">
        <p>Every place has its own color, everywhere in the game: <b class="c0">ones</b>, <b class="c1">tens</b>, <b class="c2">hundreds</b>, <b class="c3">thousands</b>. The numbers sit in colored lanes, and the blocks sit right under them in the same lanes, so a digit and its blocks always match.</p>
        <p><b>Adding:</b> kids push the blocks together, count, and when there are 10 or more, they tap the ones (the blocks, or the lane when the blocks are hidden) to trade. Ten cubes snap into a rod, turn green and fly <b>left</b> into the tens lane, while the little 1 flies left to the top of the tens column at the same time.</p>
        <p><b>Taking away:</b> kids decide whether there are enough. If not, they do the trade themselves: tap the 4 in the tens to take 1 ten (it becomes 3), then tap the ones to move it over. The rod flies <b>right</b> and breaks into 10 cubes, and the 2 becomes 12. When a lane doesn't change, they tap its number to bring it down. Then they tap blocks to take them away and count what's left.</p>
        <p>Levels: ${WORLDS.map((w) => `${w.emoji} ${esc(w.title)}`).join(" → ")}. Each has Add, Take away and Mix, five problems each. Problems start gentle (one trade, a 1-digit number) and grow to several trades, including taking away across a zero.</p>
        <p>Hide the blocks (🧱) to practice with just the numbers; the moving digits still show the trade. The <b>Play Mat</b> is free play: bundle and break as much as you like.</p>
        <p class="muted small">Progress is saved in this browser only. Nothing is sent anywhere except the sentences that are read aloud, if the Cloudflare voice is on.</p>
      </div>
    </section>`;
  app.querySelector('[data-k="ttsSource"]').value = s.ttsSource;
  const voiceSelect = app.querySelector('[data-k="voice"]');
  if (voiceSelect && s.voice) voiceSelect.value = s.voice;
  app.querySelectorAll("[data-k]").forEach((el) => {
    el.onchange = () => S.setSetting(el.dataset.k, el.type === "checkbox" ? el.checked : el.value);
  });
  app.querySelector("[data-test]").onclick = () => speak("Ten ones make one ten. It moves to the left!", { force: true });
  app.querySelector("[data-reset]").onclick = () => {
    if (confirm("Reset all stars and stickers?")) { S.resetProgress(); location.hash = "#/"; }
  };
  const h = await health();
  const st = app.querySelector("[data-voice-status]");
  if (st) st.textContent = h.tts ? "Cloudflare voice is available." : `Using this device's voice${browserVoices().length ? "" : " (if it has one)"}.`;
}

// ───────────────────────── sounds for every press ─────────────────────────
// Buttons that make their own sound (number keys, answer choices, blocks, toggles) are skipped.
const OWN_SOUND = ".key, .choice, .choice-card, [data-add], [data-sub], [data-up], [data-down], [data-blocks], [data-voice], .toggle";
document.addEventListener("click", (e) => {
  const el = e.target.closest("button, a");
  if (!el || el.matches(OWN_SOUND) || el.disabled) return;
  sfx.click();
}, true);

// ───────────────────────── start ─────────────────────────

jingleOnce("regroup", () => S.settings().sounds); // the app's little logo sound, on the first tap
route();
keepDockVisible();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});

// Warm the voice for the words said over and over (praise, the usual lines, number names).
preload([
  "Yes!", "That's right!", "You got it!", "Great!", "Correct!", "Awesome!", "Super trading!", "Great job!", "Wow!",
  "You did it!", "Here's the answer.", "You did it! You got a new sticker!", "Now it's your turn!",
  "Ten ones make one ten. It moves to the left!",
  ...Array.from({ length: 21 }, (_, n) => words(n)),
]);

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
