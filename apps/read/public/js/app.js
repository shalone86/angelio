// Read Aloud: grades 1 to 5 phonics and reading. Plain ES modules, no build step.

import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("readaloud:v1", {});

import { createRouter } from "./kit/router.js";
import { speak, stop, unmark, preloadSounds, hasLine, soundOutLine, SOUND_OUT_GAP } from "./kit/tts.js";
import { addSoundVoiceSetting } from "./clips.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { keepDockVisible } from "./kit/dock.js";
import { showLesson, AGAIN_BUTTON, wireAgain, lessonAgain } from "./kit/lesson.js";
import { leadIn, praise, tryAgain, vary } from "./kit/vary.js";
import { esc, starsHtml, nextButton, markDot, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { GRADES, STAGES, stageById, PER_STAGE, makeStage, LETTERS, soundSay, starsFor, rebuildStages } from "./reading.js";
import { LESSONS, buildPatternLessons } from "./lessons.js";
import { applyPatterns, onFresh } from "./content.js";
import { onStoriesFresh } from "./stories.js";
import { playStory } from "./story-play.js";
import { patternById, chunks, focusIndexes, patternWord, writtenParts, tilesSpell } from "./phonics.js";
import { snd } from "./letter-sounds.js";

import { mountKeepGoing } from "./kit/today.js"; // "▶ Keep going" at the top of Home: the kid's next lesson (kit/today.js)
import * as todayMod from "./today.js";
const app = document.getElementById("app");

const route = createRouter([
  [/^$/, () => { viewHome(); mountKeepGoing(app, "read", todayMod, S.settings().lastGrade); }],
  [/^play\/([\w-]+)$/, viewPlay],
  [/^grownups$/, () => { viewGrownups(app, { about: ABOUT }); addSoundVoiceSetting(app); }],
], {
  before() { stop(); FX.clearFx(); document.body.classList.remove("in-game"); },
});

const ABOUT = `
  <p><b>Read Aloud</b> teaches reading by breaking words into their sound chunks, the way phonics programs do:</p>
  <ul>
    <li><b>1st grade:</b> blends at the start (frog, stop) and end (hand, nest); then two-part words (rab·bit) and the endings -ing, -er,
      -ed (jumped, played, planted: three sounds!), -es and -ly.</li>
    <li><b>2nd grade:</b> long vowels (magic e, ai/ay, ee/ea, oa/ow, igh, y as in happy and fly); then bossy r (ar, or, er, ir, ur),
      oi/oy and ou/ow, soft c and g (city, gem), silent letters (kn, wr, mb), tch and dge.</li>
    <li><b>3rd grade:</b> big words in chunks, oo/ew/ue and au/aw, prefixes (un-, re-, dis-, pre-); then the endings -tion, -ture, -le,
      -ful, -less and -ness.</li>
    <li><b>4th grade:</b> open and closed syllables (ti·ger, rob·in), ph and gh (dolphin, laugh), tricky ea, ie and ei (bread, piece,
      eight); then prefixes that count (uni-, bi-, tri-), mis-, non-, over-, under-, sub-, and -er, -or, -ist (a person who).</li>
    <li><b>5th grade:</b> Greek and Latin roots (tele·scope, micro·phone, trans·port, in·spect, tract·or); then the endings -sion,
      -cian, -sure, -ous, -able and -ible, and word cousins (the quiet c in muscle, heard in muscular).</li>
  </ul>
  <p>Each level starts with a card that says how the chunk sounds. Then your child taps each chunk to hear it and sounds the
    word out (n · igh · t), finds a word they hear, spells words from their chunks, reads sentences (tapping any word for help), and picks which of three
    sentences matches a picture (they differ by one word, so every word has to be read). Sentences grow with
    each grade, to two sentences from 3rd grade on. Reading the sentences out loud together helps. For letters and first
    sounds (PreK and Kindergarten), try <a href="https://angelio.org/letters/">Letter Lane</a>.</p>
  <p><b>Stories</b> (1st grade): short stories picked from Read Together, each with three or four questions. Your child reads the story
    (tap any word to hear it, or press <em>Read it to me</em>), then taps the answer to each question. The questions are read aloud, every
    answer has its own speaker, and <em>Look back at the story</em> is always there. You can change the stories and their questions in the Studio.</p>
  <p>A mistake gets a hint and a second try; after that the answer is shown, and the game moves on.</p>`;

// ───────── home ─────────

function viewHome() {
  const next = STAGES.find((s) => !S.progress(s.id).done) ?? STAGES[0];
  app.innerHTML = `
    <section class="hero">
      <h1 class="title">Read Aloud</h1>
      <p class="lede">Sound it out, chunk by chunk, then read whole sentences!</p>
      <a class="btn big primary play-btn" href="#/play/${next.id}">▶ Play</a>
      <nav class="grade-jump" aria-label="Jump to a grade">
        ${GRADES.map((g) => `<button type="button" class="grade-chip" data-grade="${g.n}">${g.emoji} ${esc(g.title)}</button>`).join("")}
      </nav>
    </section>
    ${GRADES.map((g) => `
      <section class="grade" id="grade-${g.n}">
        <h2 class="grade-title"><span aria-hidden="true">${g.emoji}</span> ${esc(g.title)}</h2>
        <p class="muted grade-blurb">${esc(g.blurb)}</p>
        ${[1, 2].map((lv) => `
        <h3 class="level-title">Level ${lv}<span>${esc(g.levels?.[lv - 1] ?? "")}</span></h3>
        <div class="level-grid">
          ${STAGES.filter((s) => s.grade === g.n && s.level === lv).map((s) => `
            <a class="level-card${s.id === next.id ? " next" : ""}" href="#/play/${s.id}">
              <span class="emoji">${s.emoji}</span>${esc(s.title)}${starsHtml(S.progress(s.id).stars)}
            </a>`).join("")}
        </div>`).join("")}
        ${storiesHtml(g.n, next)}
      </section>`).join("")}
    ${stickerBook()}`;
  app.querySelectorAll("[data-grade]").forEach((btn) => {
    btn.onclick = () => {
      S.setSetting("lastGrade", Number(btn.dataset.grade));
      document.getElementById(`grade-${btn.dataset.grade}`)?.scrollIntoView({ behavior: "smooth" });
    };
  });
  const lastG = Number(S.settings().lastGrade || 0);
  if (lastG > 1) setTimeout(() => document.getElementById(`grade-${lastG}`)?.scrollIntoView({ behavior: "auto", block: "start" }), 0);
}

/** A grade's Stories (readings with questions): a few more levels after the phonics ones, none until there are some. */
function storiesHtml(grade, next) {
  const list = STAGES.filter((s) => s.grade === grade && s.type === "story");
  if (!list.length) return "";
  return `
        <h3 class="level-title">Stories<span>Read, then answer questions</span></h3>
        <div class="level-grid">
          ${list.map((s) => `
            <a class="level-card${s.id === next.id ? " next" : ""}" href="#/play/${s.id}">
              <span class="emoji">${s.emoji}</span>${esc(s.title)}${starsHtml(S.progress(s.id).stars)}
            </a>`).join("")}
        </div>`;
}

// ───────── play ─────────

function viewPlay(id) {
  const stage = stageById(id);
  if (!stage) { location.hash = "#/"; return; }
  S.setSetting("lastGrade", stage.grade);
  if (stage.type === "story") return playStory(app, stage, { route, next: STAGES[STAGES.indexOf(stage) + 1] });
  document.body.classList.add("in-game");
  app.innerHTML = `
    <section class="play">
      <div class="play-top">
        <a class="icon-btn" href="#/" aria-label="Exit">✕</a>
        <div class="dots">${Array.from({ length: PER_STAGE }, (_, k) => `<i data-dot="${k}"></i>`).join("")}</div>
        ${AGAIN_BUTTON}
        <button class="icon-btn" data-read title="Say it again" aria-label="Say it again">💬</button>
        <button class="icon-btn" data-hint title="Hint" aria-label="Hint">💡</button>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="bubble" aria-live="polite"><span class="mascot" aria-hidden="true">${stage.emoji}</span><p class="say"></p></div>
      <div class="card board"></div>
    </section>
    <div class="dock"></div>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const bubble = app.querySelector(".bubble"), dock = app.querySelector(".dock"), board = app.querySelector(".board");
  let alive = true, mistakes = 0, current = null;
  const tell = (text, voice = text) => {
    bubble.querySelector(".say").innerHTML = esc(unmark(text));
    sayRun++; // stops a sounding-out in progress
    bubble.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.03)" }, { transform: "scale(1)" }], { duration: 280 });
    speak(voice);
  };
  const ctx = { bubble, dock, board, tell, alive: () => alive, miss: () => mistakes++ };
  const play = app.querySelector(".play");
  // Room under the last line for the bar at the bottom, however tall it is, so nothing hides behind it.
  const dockRoom = window.ResizeObserver && new ResizeObserver(() => play.style.setProperty("--dock-h", `${dock.offsetHeight}px`));
  dockRoom?.observe(dock);
  app.querySelector("[data-read]").onclick = () => current && speak(current.say, { force: true });
  app.querySelector("[data-hint]").onclick = () => current && tell(`💡 ${hintFor(current)}`);

  // 📖 opens the "How it works" card again over the question; back, the question is said again (kit/lesson.js).
  const again = wireAgain(app.querySelector("[data-intro-again]"), LESSONS[stage.id] && lessonAgain(LESSONS[stage.id]), {
    onBack: () => current && speak(current.say),
  });

  (async () => {
    play.classList.add("in-lesson"); // the speech bubble is empty while the card talks: hidden, for room
    const lesson = showLesson(board, LESSONS[stage.id]);
    fitLesson(board);
    await lesson;
    play.classList.remove("in-lesson");
    if (!alive) return;
    again.on();
    const qs = makeStage(stage);
    for (let k = 0; k < qs.length && alive; k++) {
      app.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("now", +d.dataset.dot === k));
      const q = (current = qs[k]), before = mistakes;
      if (window.scrollY > 0) window.scrollTo({ top: 0 }); // each question starts at the top
      tell(q.prompt, `${k ? `${leadIn()} ` : ""}${q.say}`);
      await ASK[q.type](q, ctx);
      if (!alive) return;
      markDot(app, k, mistakes > before); // yellow if it took a mistake
      S.solvedOne();
      await nextButton(dock, k < qs.length - 1 ? "Next ▶" : "Finish 🏁");
    }
    if (!alive) return;
    const i = STAGES.indexOf(stage), nx = STAGES[i + 1];
    showFinish(app, {
      id: stage.id, stars: starsFor(mistakes), mistakes, title: vary("finish", ["You did it!", "Super reading!", "Wonderful work!", "Way to go!"]),
      done: `${PER_STAGE} done.`, again: `#/play/${stage.id}`, onAgain: route,
      next: nx ? { href: `#/play/${nx.id}`, label: `Next: ${nx.emoji} ${nx.title} ▶` } : null,
    });
  })();
  return () => { alive = false; dockRoom?.disconnect(); };
}

/** Phones: a long "How it works" card gets smaller type until its example and Start ▶ fit on the screen. */
function fitLesson(board) {
  const card = board.querySelector(".lesson-card");
  if (!card) return;
  const fit = () => {
    if (!card.isConnected) return;
    card.classList.remove("tight", "tighter");
    // The board, not the card: the card slides in from 12px lower, which would count as too long.
    const over = () => board.getBoundingClientRect().top + window.scrollY + board.offsetHeight > window.innerHeight - 6;
    if (over()) card.classList.add("tight");
    if (over()) card.classList.add("tighter");
  };
  fit();
  document.fonts?.ready.then(fit);
}

/** "ow" says ow (cow) or oh (snow): in the oi/ou lesson, a hint never leaves it at one sound. */
const owTip = (q) => (q.pattern === "g2-oi-ou" && /ow/.test(q.word ?? "") ? " Remember, ow can say ow like cow, or oh like snow. Try both and pick the real word." : "");
function hintFor(q) {
  switch (q.type) {
    case "letters": return `Listen: ${soundSay(q.letter)}. Look for the letter at the start of ${q.picture[0]}.`;
    case "letters-picture": return `Say each picture slowly. Which one ${q.ends ? "ends" : "starts"} with ${snd(LETTERS[q.letter].sound)}?`;
    case "first": return `Say it slowly: ${q.word}. What's the very first sound?`;
    case "rhyme": return `Rhyming words sound the same at the end. ${q.word}… listen to the end of each one.`;
    case "beats": return `Say it slowly and clap: ${q.parts.join(" · ")}.`;
    case "case": return `Little ${q.letter} is the small shape of big ${q.big}. Trace them in the air!`;
    case "build-chunks": return `Say it slowly: ${q.chunks.filter((c) => !c.silent).map((c) => snd(c.s)).join(patternById(q.pattern)?.syllables ? " · " : "… ")}. Find each chunk in order.${owTip(q)}`;
    case "meaning": return q.hint;
    case "pick-sentence": return "Read each sentence, then look at the picture. Which one tells about it?";
    case "blend": return "Tap each letter to hear its sound, then press Blend and listen.";
    case "build": return `Say it slowly: ${q.letters.map((l) => snd(LETTERS[l].sound)).join("… ")}. One letter for each sound.`;
    case "sound-out": return `Tap each chunk and say its sound: ${q.chunks.filter((c) => !c.silent).map((c) => snd(c.s)).join(patternById(q.pattern)?.syllables ? " · " : "… ")}. Now say them faster!${owTip(q)}`;
    case "sight": return `This word is “${q.word}”, like in ${q.phrase}. Hear it again, then find it.`;
    case "find-word": return `Listen again: ${q.word}. Look at each word and sound it out, chunk by chunk.${owTip(q)}`;
    case "read-sentence": return "Tap any word you're not sure about to hear it. Then read the whole sentence again.";
  }
  return "Take your time!";
}

// ───────── shared pieces ─────────

const letterBtn = (l, extra = "") => `<button class="choice-card letter-card${extra}" data-v="${l}" aria-label="letter ${l}"><span class="abc">${l}</span></button>`;
// Just the picture, no word under it: the child reads the word, the picture checks it.
const pictureOnly = (c) => `<button class="choice-card picture-card emoji-only" data-v="${esc(c.word)}" aria-label="${esc(c.word)}"><span class="pic" aria-hidden="true">${c.emoji}</span></button>`;
const pictureBtn = (c) => `<button class="choice-card picture-card" data-v="${esc(c.word)}"><span class="pic" aria-hidden="true">${c.emoji}</span><span class="pic-word">${esc(c.word)}</span></button>`;

/** Choices in the dock; resolves on the right one (or after two misses, with the answer shown). */
function choose(ctx, q, html, { onWrong } = {}) {
  const kind = q.type === "pick-sentence" || q.rows ? "sentence-choices" : q.choices && typeof q.choices[0] === "string" ? "letter-choices" : "picture-choices";
  ctx.dock.innerHTML = `<div class="choices ${kind}">${html}</div>`;
  ctx.dock.querySelectorAll("[data-say-row]").forEach((b) => b.onclick = () => speak(b.dataset.sayRow, { force: true }));
  let tries = 0;
  return new Promise((resolve) => {
    ctx.dock.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => {
      if (!ctx.alive() || b.disabled) return;
      sayRun++;
      sfx.select();
      if (b.dataset.v === String(q.answer)) {
        ctx.dock.querySelectorAll("[data-v]").forEach((x) => { x.disabled = true; });
        b.classList.add("right"); sfx.right(); FX.confetti(18);
        const p = praise(); ctx.tell(p, `${p} ${rightLine(q)}`);
        resolve();
        return;
      }
      ctx.miss(); tries++;
      b.classList.add("wrong"); b.disabled = true; sfx.oops(); FX.shake(b);
      if (tries < 2) { const msg = onWrong?.(b.dataset.v) ?? hintFor(q), t = tryAgain(); ctx.tell(t, `${t} ${msg}`); return; }
      ctx.dock.querySelectorAll("[data-v]").forEach((x) => { x.disabled = true; if (x.dataset.v === String(q.answer)) x.classList.add("right"); });
      ctx.tell("Here's the answer.", `Here's the answer. ${rightLine(q)}`);
      setTimeout(resolve, 1300);
    });
  });
}

function rightLine(q) {
  switch (q.type) {
    case "letters": return `${q.letter} says ${soundSay(q.letter)}.`;
    case "letters-picture": return `${q.answer} ${q.ends ? "ends" : "starts"} with ${q.letter}!`;
    case "first": return `${q.word} starts with ${snd(LETTERS[q.answer].sound)}, ${q.answer}!`;
    case "rhyme": return `${q.word} and ${q.answer} rhyme!`;
    case "case": return `Big ${q.big}, little ${q.letter}.`;
    case "blend": return `${q.letters.map((l) => snd(LETTERS[l].sound)).join(", ")}: ${q.word}!`;
    case "sound-out": return `${q.chunks.filter((c) => !c.silent).map((c) => snd(c.s)).join(", ")}: ${q.word}!`;
    case "sight": return `That's ${q.word}, like in ${q.phrase}!`;
    case "find-word": return `That's ${q.word}!`;
    case "read-sentence": return q.text;
    case "pick-sentence": return q.text;
    case "meaning": return q.right;
  }
  return "";
}

// Sounding out, Hooked-on-Phonics style: each chunk lights up as its sound is said, one at a time
// with a little gap, so a quick word like "cat" isn't one blur. Anything else that talks stops it.
let sayRun = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function sayInOrder(tiles, sounds, gap = 450) {
  const run = ++sayRun;
  for (let i = 0; i < tiles.length && run === sayRun; i++) {
    tiles[i].classList.add("blending");
    if (sounds[i]) await speak(snd(sounds[i]), { force: true }); else await sleep(500); // a quiet letter: just a pause
    tiles[i].classList.remove("blending");
    if (run === sayRun) await sleep(gap);
  }
}
/** Big words: the whole word, then chunk by chunk with a clear pause, each chunk lighting up (a chunk's recorded
 * sound when there is one). Mom's or Dad's recording of the whole sound-out (angelio.org/admin/sounds, Sound-outs) wins. */
async function wholeThenSlow(tiles, q) {
  const run = ++sayRun;
  await speak(q.word, { force: true });
  if (run !== sayRun) return;
  await sleep(500);
  if (run !== sayRun) return;
  const line = soundOutLine(writtenParts(q.chunks));
  if (!hasLine(line)) return sayInOrder(tiles, q.chunks.map((c) => c.s), SOUND_OUT_GAP);
  tiles.forEach((t) => t.classList.add("blending"));
  await speak(line, { force: true });
  tiles.forEach((t) => t.classList.remove("blending"));
}

/** A word as colored sound chunks: the pattern chunk highlighted, silent letters faded. */
function chunkWord(spec, q, { tag = "button", cls = "" } = {}) {
  const pat = patternById(q.pattern);
  const ch = typeof spec === "string" ? chunks(spec, pat.syllables) : spec;
  const focus = new Set(focusIndexes(pat, ch));
  return `<span class="chunked ${cls}${pat.syllables ? " syllables" : ""}">${ch.map((c, i) => `<${tag} class="chunk${focus.has(i) ? " focus" : ""}${c.silent ? " silent" : ""}"${tag === "button" ? ` data-own-sound data-c="${i}" aria-label="${esc(c.t)}"` : ""}>${esc(c.t)}</${tag}>`).join(tag === "button" && pat.syllables ? '<span class="dot" aria-hidden="true">·</span>' : "")}</span>`;
}

// ───────── each kind of question ─────────

const ASK = {
  // Phonics: tap each chunk to hear it, sound out the word, find the picture.
  async "sound-out"(q, ctx) {
    preloadSounds(q.chunks.map((c) => c.s)); // ready before a tap or "Sound it out"
    ctx.board.innerHTML = `
      <div class="word-big">${chunkWord(q.chunks, q)}</div>
      <button class="btn big blend-btn" data-own-sound>${patternById(q.pattern).syllables ? "🐢 Hear it slowly" : "👉 Sound it out"}</button>`;
    const tiles = [...ctx.board.querySelectorAll(".chunk")];
    tiles.forEach((t, i) => t.onclick = () => {
      const c = q.chunks[i];
      t.classList.add("heard"); FX.pop(t, 1.1); sfx.key(i + 1);
      sayRun++;
      speak(c.silent ? "This one is quiet!" : snd(c.s), { force: true }); // a recording when there is one (word parts too)
    });
    const pat = patternById(q.pattern);
    ctx.board.querySelector(".blend-btn").onclick = () => pat.syllables
      ? wholeThenSlow(tiles, q) // big words: the whole word, then slowly, chunks lighting up
      : sayInOrder(tiles, q.chunks.map((c) => c.s)); // the sounds, not the word: blending is the child's job
    await choose(ctx, q, q.choices.map(pictureOnly).join(""), { onWrong: (v) => `That's ${v}. Tap the chunks and sound it out again.${owTip(q)}` });
  },
  // What does it mean? (meaning.js) opposites, same-meaning words, clues in a sentence, prefix, suffix and root meanings.
  async meaning(q, ctx) {
    const words = q.sentence ? q.sentence.split(/\s+/) : [];
    const target = q.word.toLowerCase();
    const lead = { opposite: "The opposite of", same: "Means the same as", prefix: "What does this mean?", suffix: "What does this mean?" }[q.kind];
    const top = q.sentence && q.kind !== "root"
      ? `<p class="sentence" lang="en">${words.map((w, i) => `<button class="sw${w.replace(/[^A-Za-z]/g, "").toLowerCase() === target ? " focus" : ""}" data-own-sound data-w="${i}">${esc(w)}</button>`).join(" ")}</p><button class="btn small read-me" data-own-sound>🔊 Read it to me</button>`
      : q.kind === "root" ? `<p class="meaning-ask">${esc(q.prompt)}</p>`
      : `<p class="meaning-ask">${lead}</p><button class="meaning-word" data-own-sound aria-label="Hear ${esc(q.word)}">${esc(q.word)} 🔊</button>`;
    const ask = q.sentence && q.kind !== "root" ? `<p class="meaning-ask">${q.kind === "multi" ? "In this sentence, what does" : "What does"} <b>${esc(q.word)}</b> mean?</p>` : "";
    ctx.board.innerHTML = `${q.root ? `<p class="meaning-root">${esc(q.root)}</p>` : ""}${top}${ask}`;
    ctx.board.querySelectorAll(".sw").forEach((b) => b.onclick = () => { b.classList.add("heard"); speak(words[+b.dataset.w].replace(/[^A-Za-z']/g, ""), { force: true }); });
    ctx.board.querySelector(".read-me")?.addEventListener("click", () => speak(q.root ? q.say : q.sentence, { force: true }));
    ctx.board.querySelector(".meaning-word")?.addEventListener("click", () => speak(q.word, { force: true }));
    const html = q.rows
      ? q.choices.map((c) => `<div class="pick-row"><button class="choice-card sentence-card" data-v="${esc(c.word)}">${esc(c.word)}</button><button class="icon-btn say-row" data-own-sound data-say-row="${esc(c.word)}" aria-label="Hear it">🔊</button></div>`).join("")
      : q.choices.map((c) => `<button class="choice-card word-card" data-v="${esc(c.word)}"><span class="chunked"><span class="chunk">${esc(c.word)}</span></span></button>`).join("");
    await choose(ctx, q, html, { onWrong: () => q.hint });
  },
  // Words we just know (the, a): hear one, tap it. Tapping a word also says it.
  async sight(q, ctx) {
    ctx.board.innerHTML = `<button class="hear-big" data-own-sound aria-label="Hear the word">🔊<span>Hear the word</span></button>`;
    ctx.board.querySelector(".hear-big").onclick = () => speak(`${q.word}, like in ${q.phrase}`, { force: true });
    await choose(ctx, q, q.choices.map((c) => `<button class="choice-card word-card" data-v="${esc(c.word)}"><span class="chunked"><span class="chunk">${esc(c.word)}</span></span></button>`).join(""),
      { onWrong: (v) => `That word says ${v}. Listen: ${q.word}, like in ${q.phrase}.` });
  },
  // Phonics: hear a word, find it among similar words.
  async "find-word"(q, ctx) {
    ctx.board.innerHTML = `<button class="hear-big" data-own-sound aria-label="Hear the word">🔊<span>Hear the word</span></button>`;
    ctx.board.querySelector(".hear-big").onclick = () => speak(q.word, { force: true });
    await choose(ctx, q, q.choices.map((c) => `<button class="choice-card word-card" data-v="${esc(c.word)}">${chunkWord(c.chunks, q, { tag: "span" })}</button>`).join(""),
      { onWrong: (v) => `That says ${v}. Listen: ${q.word}.` });
  },
  // Phonics: read a sentence (tap any word for help), then find the matching picture.
  async "read-sentence"(q, ctx) {
    const pat = patternById(q.pattern);
    const words = q.text.split(/\s+/);
    ctx.board.innerHTML = `
      <p class="sentence" lang="en">${words.map((w, i) => `<button class="sw${patternWord(pat, w) ? " focus" : ""}" data-own-sound data-w="${i}">${esc(w)}</button>`).join(" ")}</p>
      <button class="btn small read-me" data-own-sound>🔊 Read it to me</button>`;
    ctx.board.querySelectorAll(".sw").forEach((b) => b.onclick = () => { b.classList.add("heard"); speak(words[+b.dataset.w].replace(/[^A-Za-z']/g, ""), { force: true }); });
    ctx.board.querySelector(".read-me").onclick = () => speak(q.text, { force: true });
    await choose(ctx, q, q.choices.map(pictureOnly).join(""),
      { onWrong: () => "Read it again, slowly. Which picture shows what the sentence says?" });
  },
  // Phonics: spell a word by tapping its chunks in order (plus a few look-alikes).
  async "build-chunks"(q, ctx) {
    preloadSounds(q.chunks.map((c) => c.s));
    const pat = patternById(q.pattern);
    ctx.board.innerHTML = `
      <div class="sound-card small"><span class="pic big" aria-hidden="true">${q.emoji}</span>
        <button class="hear-sound" data-own-sound aria-label="Hear the word">🔊</button></div>
      <div class="sound-boxes chunk-boxes">${q.chunks.map((_, i) => `<button class="sound-box empty" data-own-sound data-slot="${i}" aria-label="box ${i + 1}"></button>`).join("")}</div>`;
    ctx.board.querySelector(".hear-sound").onclick = () => speak(q.word, { force: true });
    ctx.dock.innerHTML = `<div class="tiles">${q.tiles.map((t, i) => `<button class="choice-card letter-card tile chunk-tile" data-own-sound data-t="${i}" aria-label="${esc(t)}"><span class="abc">${esc(t)}</span></button>`).join("")}</div>`;
    const slots = [...ctx.board.querySelectorAll(".sound-box")], tiles = [...ctx.dock.querySelectorAll(".tile")];
    const want = q.chunks.map((c) => c.t), filled = Array(want.length).fill(null);
    const soundOf = (t) => { const c = q.chunks.find((x) => x.t === t); return c ? (c.silent ? "" : c.s) : (chunks(t, pat.syllables)[0]?.s ?? t); };
    let tries = 0, done = false;
    const paint = () => slots.forEach((s, i) => { const t = filled[i]; s.classList.toggle("empty", t == null); s.innerHTML = t == null ? "" : `<span class="abc">${esc(q.tiles[t])}</span>`; });
    return new Promise((resolve) => {
      const check = () => {
        if (filled.some((t) => t == null)) return;
        if (tilesSpell(q.tiles, filled, q.word)) { done = true; sfx.right(); FX.confetti(20); const p = praise(); ctx.tell(p, `${p} ${q.word}!`); resolve(); return; }
        ctx.miss(); tries++; sfx.oops(); FX.shake(ctx.board.querySelector(".sound-boxes"));
        if (tries < 2) {
          filled.forEach((t, i) => { if (q.tiles[t] !== want[i]) { tiles[t].disabled = false; filled[i] = null; } }); // keep the right ones
          paint(); const t = tryAgain(); ctx.tell(t, `${t} ${hintFor(q)}`); return;
        }
        done = true;
        const usedT = new Set();
        want.forEach((w, i) => { const j = q.tiles.findIndex((x, k) => x === w && !usedT.has(k)); usedT.add(j); filled[i] = j; });
        paint(); ctx.tell("Here's the answer.", `Here's how to spell it: ${want.map((c) => [...c].map((l) => l.toUpperCase()).join(" ")).join(", ")}. ${q.word}.`); // letter names (S, T, E W), not chunk sounds
        setTimeout(resolve, 1500);
      };
      tiles.forEach((t, ti) => t.onclick = () => {
        if (done || t.disabled) return;
        const i = filled.indexOf(null);
        if (i < 0) return;
        filled[i] = ti; t.disabled = true; sfx.key(i + 1);
        const so = soundOf(q.tiles[ti]); if (so) speak(snd(so), { force: true });
        paint(); check();
      });
      slots.forEach((s, i) => s.onclick = () => { if (done || filled[i] == null) return; tiles[filled[i]].disabled = false; filled[i] = null; paint(); });
    });
  },
  // Phonics (1st grade on): a picture and three of the lesson's sentences; one goes with it.
  // The sentences go under the picture, not in the bar at the bottom: three long ones there covered the picture on a phone.
  async "pick-sentence"(q, ctx) {
    ctx.board.innerHTML = `<div class="sound-card"><span class="pic big" aria-hidden="true">${q.emoji}</span></div><div class="pick-list"></div>`;
    ctx.dock.innerHTML = "";
    await choose({ ...ctx, dock: ctx.board.querySelector(".pick-list") }, q, q.choices.map((c) => `<div class="pick-row"><button class="choice-card sentence-card" data-v="${esc(c.word)}">${esc(c.word)}</button><button class="icon-btn say-row" data-own-sound data-say-row="${esc(c.word)}" aria-label="Hear it">🔊</button></div>`).join(""),
      { onWrong: () => "Look at the picture again, and read each sentence. Which one tells about it?" });
  },
  // PreK: hear a sound, find its letter.
  async letters(q, ctx) {
    ctx.board.innerHTML = `<div class="sound-card"><button class="hear-sound" data-own-sound aria-label="Hear the sound">🔊</button><span class="pic big" aria-hidden="true">${q.picture[1]}</span><span class="pic-word">${esc(q.picture[0])}</span></div>`;
    ctx.board.querySelector(".hear-sound").onclick = () => speak(soundSay(q.letter), { force: true });
    await choose(ctx, q, q.choices.map((l) => letterBtn(l)).join(""), { onWrong: (v) => `That's ${v}. It says ${soundSay(v)}. We need ${soundSay(q.letter)}.` });
  },
  // PreK: which picture starts with this letter?
  async "letters-picture"(q, ctx) {
    ctx.board.innerHTML = `<div class="big-letter"><span class="abc">${q.letter}</span></div>`;
    await choose(ctx, q, q.choices.map(pictureBtn).join(""), { onWrong: (v) => `${v} starts with ${snd(LETTERS[v[0]]?.sound) ?? v[0]}. We need ${soundSay(q.letter)}.` });
  },
  // PreK: the first sound of a picture word.
  async first(q, ctx) {
    ctx.board.innerHTML = `<div class="sound-card"><span class="pic big" aria-hidden="true">${q.emoji}</span><span class="pic-word">${esc(q.word)}</span></div>`;
    await choose(ctx, q, q.choices.map((l) => letterBtn(l)).join(""), { onWrong: (v) => `${v} says ${snd(LETTERS[v].sound)}. Listen: ${q.word}.` });
  },
  // PreK: rhymes.
  async rhyme(q, ctx) {
    ctx.board.innerHTML = `<div class="sound-card"><span class="pic big" aria-hidden="true">${q.emoji}</span><span class="pic-word">${esc(q.word)}</span></div>`;
    await choose(ctx, q, q.choices.map(pictureBtn).join(""), { onWrong: (v) => `${q.word}… ${v}. Those don't sound the same at the end.` });
  },
  // PreK: tap the drum once for each beat.
  async beats(q, ctx) {
    ctx.board.innerHTML = `
      <div class="sound-card"><span class="pic big" aria-hidden="true">${q.emoji}</span><span class="pic-word">${esc(q.word)}</span></div>
      <div class="beat-row" aria-live="polite"></div>
      <button class="drum" data-own-sound aria-label="Tap the drum">🥁</button>`;
    const row = ctx.board.querySelector(".beat-row");
    let taps = 0, tries = 0;
    const paint = () => { row.innerHTML = Array.from({ length: taps }, () => `<i class="beat"></i>`).join("") || `<span class="muted">Tap the drum for each beat</span>`; };
    paint();
    ctx.board.querySelector(".drum").onclick = (e) => { if (taps >= 6) return; taps++; sfx.key(taps); FX.pop(e.currentTarget, 1.12); paint(); };
    ctx.dock.innerHTML = `<div class="row center"><button class="btn big" data-again>↺ Again</button><button class="btn big primary" data-check>✓ Done</button></div>`;
    ctx.dock.querySelector("[data-again]").onclick = () => { taps = 0; paint(); };
    await new Promise((resolve) => {
      ctx.dock.querySelector("[data-check]").onclick = () => {
        if (!ctx.alive()) return;
        if (taps === q.answer) { sfx.right(); FX.confetti(18); const p = praise(); ctx.tell(p, `${p} ${q.word} has ${q.answer} beat${q.answer > 1 ? "s" : ""}: ${q.parts.join(" · ")}.`); resolve(); return; }
        ctx.miss(); tries++; sfx.oops(); FX.shake(row);
        if (tries < 2) { const t = tryAgain(); ctx.tell(t, `${t} Say it slowly and clap: ${q.parts.join(" · ")}.`); taps = 0; paint(); return; }
        taps = q.answer; paint();
        ctx.tell("Here's the answer.", `${q.word} has ${q.answer} beat${q.answer > 1 ? "s" : ""}: ${q.parts.join(" · ")}.`);
        setTimeout(resolve, 1300);
      };
    });
  },
  // K: big letter → little letter.
  async case(q, ctx) {
    ctx.board.innerHTML = `<div class="big-letter"><span class="abc">${q.shown ?? q.big}</span></div>`;
    await choose(ctx, q, q.choices.map((l) => letterBtn(l)).join(""), { onWrong: (v) => (q.up ? `That's big ${v}, for little ${v.toLowerCase()}.` : `That's little ${v}, for big ${v.toUpperCase()}.`) });
  },
  // K: tap each letter for its sound, blend, pick the picture.
  async blend(q, ctx) {
    preloadSounds(q.letters.map((l) => LETTERS[l].sound)); // ready before "Blend", so the sounds come one right after another
    ctx.board.innerHTML = `
      <div class="sound-boxes">${q.letters.map((l, i) => `<button class="sound-box" data-own-sound data-i="${i}" aria-label="letter ${l}"><span class="abc">${l}</span></button>`).join("")}</div>
      <button class="btn big blend-btn" data-own-sound>👉 Blend</button>`;
    const boxes = [...ctx.board.querySelectorAll(".sound-box")];
    boxes.forEach((b, i) => b.onclick = () => { b.classList.add("heard"); FX.pop(b, 1.1); sfx.key(i + 1); sayRun++; speak(snd(LETTERS[q.letters[i]].sound), { force: true }); });
    // Light the boxes left to right, one sound right after another, so it sounds like blending (not the word: that's the child's job).
    ctx.board.querySelector(".blend-btn").onclick = () => sayInOrder(boxes, q.letters.map((l) => LETTERS[l].sound), 100); // quick, one after another: that's blending
    await choose(ctx, q, q.choices.map(pictureOnly).join(""), { onWrong: (v) => `That's ${v}. Tap the letters and blend again.` });
  },
  // K: hear a word, put its letters in the sound boxes.
  async build(q, ctx) {
    preloadSounds(q.tiles.map((l) => LETTERS[l]?.sound));
    ctx.board.innerHTML = `
      <div class="sound-card small"><span class="pic big" aria-hidden="true">${q.emoji}</span></div>
      <div class="sound-boxes">${q.letters.map((_, i) => `<button class="sound-box empty" data-own-sound data-slot="${i}" aria-label="box ${i + 1}"></button>`).join("")}</div>`;
    ctx.dock.innerHTML = `<div class="tiles">${q.tiles.map((l, i) => `<button class="choice-card letter-card tile" data-own-sound data-t="${i}" aria-label="letter ${l}"><span class="abc">${l}</span></button>`).join("")}</div>`;
    const slots = [...ctx.board.querySelectorAll(".sound-box")], tiles = [...ctx.dock.querySelectorAll(".tile")];
    const filled = Array(q.letters.length).fill(null); // tile index in each box
    let tries = 0, done = false;
    const paint = () => slots.forEach((s, i) => {
      const t = filled[i];
      s.classList.toggle("empty", t == null);
      s.innerHTML = t == null ? "" : `<span class="abc">${q.tiles[t]}</span>`;
    });
    return new Promise((resolve) => {
      const check = () => {
        if (filled.some((t) => t == null)) return;
        const word = filled.map((t) => q.tiles[t]).join("");
        if (word === q.word) { done = true; sfx.right(); FX.confetti(20); const p = praise(); ctx.tell(p, `${p} ${q.letters.map((l) => snd(LETTERS[l].sound)).join(", ")}: ${q.word}!`); resolve(); return; }
        ctx.miss(); tries++; sfx.oops(); FX.shake(ctx.board.querySelector(".sound-boxes"));
        if (tries < 2) {
          // Keep the letters that are right; send the others back.
          filled.forEach((t, i) => { if (q.tiles[t] !== q.letters[i]) { tiles[t].disabled = false; filled[i] = null; } });
          paint();
          const t = tryAgain(); ctx.tell(t, `${t} ${hintFor(q)}`);
          return;
        }
        done = true;
        q.letters.forEach((l, i) => { filled[i] = q.tiles.findIndex((x, j) => x === l && !filled.slice(0, i).includes(j)); });
        paint();
        ctx.tell("Here's the answer.", `${q.letters.map((l) => snd(LETTERS[l].sound)).join(", ")}: ${q.word}.`);
        setTimeout(resolve, 1400);
      };
      tiles.forEach((t, ti) => t.onclick = () => {
        if (done || t.disabled) return;
        const i = filled.indexOf(null);
        if (i < 0) return;
        filled[i] = ti; t.disabled = true; sfx.key(i + 1); speak(snd(LETTERS[q.tiles[ti]].sound), { force: true });
        paint(); check();
      });
      slots.forEach((s, i) => s.onclick = () => {
        if (done || filled[i] == null) return;
        tiles[filled[i]].disabled = false; filled[i] = null; sfx.back?.(); paint();
      });
    });
  },
};

// Lessons from the Angelio Studio: a fresher copy redraws the home page; the Studio's preview sends its own.
const STUDIO = new URLSearchParams(location.search).has("studio");
function lessonsChanged() { rebuildStages(); buildPatternLessons(); }
onFresh(() => { lessonsChanged(); if (/^#?\/?$/.test(location.hash)) route(); });
onStoriesFresh(() => { rebuildStages(); if (/^#?\/?$/.test(location.hash)) route(); }); // the stories arrived after the home page was drawn
if (STUDIO) {
  addEventListener("message", (e) => {
    if (e.origin !== location.origin || e.data?.type !== "studio") return;
    if (e.data.patterns) { applyPatterns(e.data.patterns); lessonsChanged(); }
    if (e.data.go && location.hash !== e.data.go) location.hash = e.data.go; else route();
  });
  parent.postMessage({ type: "studio-ready" }, location.origin);
}

installClickSounds();
jingleOnce("readaloud", () => S.settings().sounds); // the app's little logo sound, on the first tap
route();
keepDockVisible();
// Offline support. Updates never reload the page by themselves (a tap during a reload would open a
// game and then drop the child back on Home). The offline files fetch fresh copies first, so the next
// visit is up to date anyway.
if (!STUDIO && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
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
