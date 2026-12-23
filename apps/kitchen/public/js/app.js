// Convent Kitchen: cook saint-inspired dishes in 3D voxels with Angelio's arcade menus, chefs, and stickers.
import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("kitchen:v1", { best: 0, highlights: true, expertTimers: false });

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import * as FX from "./kit/fx.js";
import { pickPlay, firstVisit, coachFor, spotEl } from "./kit/playfirst.js";
import { pointTo } from "./kit/point.js";
import { todayKey, todayLabel, dailySeed, dailyStage } from "./kit/vary.js";
import { esc, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { registerGamepadHandler } from "./kit/gamepad.js";
import { INGREDIENTS, ING_MAP, STATIONS, formatMeasure, stepToEmoji } from "./recipes.js";
import { STAGES, stageById, isOpen } from "./stages.js";
import { CHEFS, chefById, chefOpen, chefItems, houseOf, introFor } from "./chefs.js";
import { STYLES, styleById } from "./styles.js";
import {
  getUnlockState, isItemOpen, equippedItem, equipItem, createRunTracker,
  renderUnlockDock, renderUnlockPair, wireUnlockDock, openUnlockSheet, renderFinishUnlockPick, wireFinishUnlockPick, mountUnlockReveal, clearToasts,
} from "./kit/unlocks.js";
import {
  newGame, tick, tapIngredient, tapStation, measureAdd, measureDump, measurePour,
  currentStep, neededIngredients, shortNextPrompt, timeLeft, streakCheer, starsFor, cookRate, sidePoints,
} from "./kitchen.js";
import { createKitchenScene, loadModels, MODELS } from "./scene.js";
import { playSfx } from "./sfx.js";
import { togetherChip, wireTogetherChip, openTogetherSetup, armTogether, takeTogether, stageChoices } from "./kit/together.js";
import { viewPlayTogether } from "./coop-view.js";
import { lockPageZoom } from "./kit/no-zoom.js";
lockPageZoom({ active: () => document.body.classList.contains("kitchen-game") }); // a pinch during play never zooms the whole page (kit/no-zoom.js)

const app = document.getElementById("app");
const GAMES = "https://angelio.org/games/";

// What you're doing and why (introFor in chefs.js): on the home page and before the first round (shown on the wash
// card and said aloud). It says "the sisters", or "the brothers" when the kid's chef is a monk.
let introSaid = false;
let speechBusy = false;
let speechQueue = [];
let speechGen = 0;

function resetSpeech() {
  speechGen++;
  speechQueue = [];
  speechBusy = false;
  stop({ count: false });
}

function sayQueued(text, { dropIfBusy = false } = {}) {
  const clean = String(text ?? "").trim();
  if (!clean) return;
  if (speechBusy && dropIfBusy) return;
  if (speechQueue[speechQueue.length - 1] === clean) return;
  if (speechQueue.length >= 1) speechQueue.shift(); // keep latest pending line; never cut off the active line
  speechQueue.push(clean);
  if (speechBusy) return;
  speechBusy = true;
  const gen = speechGen;
  (async () => {
    try {
      while (speechQueue.length && gen === speechGen) {
        const next = speechQueue.shift();
        await speak(next);
      }
    } finally {
      if (gen === speechGen) speechBusy = false;
    }
  })();
}

const route = createRouter(
  [
    [/^$/, () => viewHome()],
    [/^menu$/, () => viewHome(true)],
    [/^play(?:\/([a-z]+))?$/, viewPlay],
    [
      /^grownups$/,
      () =>
        viewGrownups(app, {
          extraToggles: [
            ["highlights", "Highlight needed foods", "Glows and bounces the next ingredients to tap."],
            ["expertTimers", "Expert cook timers", "Adds beep-and-pull burn risk if food stays in the skillet or oven too long."],
          ],
          about: `<p><b>Convent Kitchen</b>: the ${houseOf(myChef())} are cooking the parish dinner! It is a 3D voxel cooking arcade game with seven scaffolded stages (from cold prep and chopping up to measuring, baking, blending, roasting, and braising) plus <b>Endless Rush</b>. Every served dish shares a quick story about a Catholic saint! Cooking timers auto-finish safely by default for kids, or grown-ups can turn on <b>Expert cook timers</b>.</p>`,
        }),
    ],
  ],
  {
    before() {
      resetSpeech();
      FX.clearFx();
      clearToasts();
      document.body.classList.remove("in-game", "kitchen-game");
    },
  }
);

let lastPair = null; // the two chefs picked in the Play-together setup (kept for "Play together again")
let pendingStyle = null; // kitchen style picked in the Play-together setup
const progressId = (st) => st.progress ?? `kitchen-${st.id}`;
const bestKey = (st) => (st.id === "cold" ? "best" : `best-${st.id}`);
const starsOf = (st) => S.progress(progressId(st)).stars;
const starsById = (id) => starsOf(stageById(id));
const myChef = () => {
  const c = chefById(S.settings().chef);
  return chefOpen(c, starsById) ? c : CHEFS[0];
};
const myStyle = () => equippedItem(S, STYLES, "kitchenStyle", { starsById }) ?? STYLES[0];
// Tapping a style (or unlocking one) shows a little live picture of the kitchen in it (kit/unlocks.js showStylePreview):
// your cook at the counter, nothing to tap.
let peekArt = null;
async function previewKitchen(canvas, item) {
  peekArt ??= loadModels(MODELS);
  const models = await peekArt;
  const g = newGame({ stage: STAGES[0], chef: myChef(), seed: 7 });
  const scene = createKitchenScene(canvas, { models, styleId: item.id });
  scene.setChef(myChef());
  scene.resize();
  let raf = 0, t0 = performance.now();
  const frame = (t) => { scene.update(Math.min(0.05, (t - t0) / 1000), g, { highlights: false }); t0 = t; raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); scene.dispose(); };
}
// Tapping a chef (open or not yet) shows him close, in the real kitchen, so a kid sees exactly who it is. Only his models are fetched.
async function previewChef(canvas, item) {
  const ch = chefById(item.id);
  const models = await loadModels(ch.models);
  const g = newGame({ stage: STAGES[0], chef: ch, seed: 7 });
  const scene = createKitchenScene(canvas, { models, styleId: myStyle().id, closeUp: true });
  scene.setChef(ch);
  scene.resize();
  let raf = 0, t0 = performance.now();
  const frame = (t) => { scene.update(Math.min(0.05, (t - t0) / 1000), g, { highlights: false }); t0 = t; raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); scene.dispose(); };
}
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="${GAMES}">🎮 All the Angelio games</a></p>`;

const playStage = () => pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });

function viewHome(menu = false, silent = false) {
  const first = menu ? null : firstVisit(S, STAGES);
  if (first) { location.replace(`#/play/${first.id}`); return; }
  const cur = myChef();
  if (getUnlockState(S).equipped.chef !== cur.id) equipItem(S, "chef", cur.id); // (the saved pick, from before the one-row picker, shows in it)
  const st = S.settings();
  const hi = st.highlights !== false;
  const exp = !!st.expertTimers;
  const dKey = todayKey();
  const dStage = dailyStage(STAGES, "kitchen", dKey);
  const dRec = S.dailyRecord(dKey);

  app.innerHTML = `
    <section class="home-head">
      <div class="home-title-wrap">
        <h1 class="home-title">Convent Kitchen</h1>
        <p class="home-sub">${esc(introFor(cur))}</p>
      </div>
      <div class="mode-pills">
        <button type="button" class="mode-pill${hi ? " on" : ""}" data-opt="highlights" aria-pressed="${hi}">✨ Highlights ${hi ? "On" : "Off"}</button>
        <button type="button" class="mode-pill${exp ? " on" : ""}" data-opt="expertTimers" aria-pressed="${exp}">🔥 Expert ${exp ? "On" : "Off"}</button>
      </div>
    </section>
    <a class="daily-card" href="#/play/daily">
      <span class="daily-left">
        <span class="daily-badge">📅 Today's Challenge</span>
        <b class="daily-stage">${dStage.icon} ${esc(dStage.name)}</b>
        <span class="daily-date">${esc(todayLabel())}</span>
      </span>
      <span class="daily-right">
        <span>${dRec.plays ? `${"★".repeat(dRec.stars)}${"☆".repeat(3 - dRec.stars)} · ${dRec.best}` : "Same run for all"}</span>
        <span class="daily-cta">${dRec.plays ? "Retry" : "Play"} →</span>
      </span>
    </a>
    <section class="stages stages-4">
      ${STAGES.map((stg, i) => {
        const open = isOpen(i, starsOf);
        const p = S.progress(progressId(stg));
        const best = S.settings()[bestKey(stg)] || 0;
        const req = stg.after ? stageById(stg.after) : STAGES[i - 1];
        const tag = stg.endless ? "Endless" : `${Math.floor(stg.length / 60)}:${String(stg.length % 60).padStart(2, "0")}`;
        return open
          ? `<a class="stage card${stg.endless ? " endless" : ""}" href="#/play/${stg.id}">
              <div class="stage-top"><span class="stage-icon">${stg.icon}</span><span class="stage-tag">${tag}</span></div>
              <b class="stage-name">${esc(stg.name)}</b>
              <span class="stage-stars">${"★".repeat(p.stars)}${"☆".repeat(3 - p.stars)}${best ? ` · ${best}` : " · Ready"}</span></a>`
          : `<div class="stage card locked" aria-disabled="true">
              <div class="stage-top"><span class="stage-icon">🔒</span><span class="stage-tag">Locked</span></div>
              <b class="stage-name">${esc(stg.name)}</b>
              <span class="stage-req">2★ ${esc(req.name)}</span></div>`;
      }).join("")}
    </section>
    ${togetherChip()}
    ${renderUnlockPair(
      { items: chefItems(), category: "chef", label: "Your chef", icon: "🥄", kind: "who", S, starsById },
      { items: STYLES, category: "kitchenStyle", label: "Your kitchen", icon: "🍳", kind: "where", S, starsById, surprise: true })}
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  wireUnlockDock(app, { items: STYLES, category: "kitchenStyle", icon: "🍳", label: "Your kitchen", kind: "where", S, starsById, preview: previewKitchen, surprise: true }); // (twenty styles: one row, and the ones not earned yet are surprises)

  app.querySelectorAll("[data-opt]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const k = btn.dataset.opt;
      const next = k === "highlights" ? S.settings().highlights === false : !S.settings().expertTimers;
      S.setSetting(k, next);
      viewHome(true, true);
    })
  );

  wireUnlockDock(app, { items: chefItems(), category: "chef", label: "Your chef", icon: "🥄", kind: "who", S, starsById, preview: previewChef,
    onPick: (item) => {
      const ch = chefById(item.id);
      S.setSetting("chef", ch.id);
      const sub = app.querySelector(".home-sub");
      if (sub) sub.textContent = introFor(ch);
    } });

  // "Play together": a small chip, a short setup (a stage and a chef for each), then a round for two (the next one starts solo again)
  wireTogetherChip(app, () => {
    const last = STAGES.find((x, i) => x.id === S.settings().lastStage && isOpen(i, starsOf)) ?? STAGES[0];
    const open = CHEFS.filter((c) => chefOpen(c, starsById));
    const second = open.find((c) => c.id !== cur.id) ?? cur;
    const stUnlock = getUnlockState(S);
    const pair = { blue: cur.id, red: second.id };
    openTogetherSetup({
      choices: stageChoices(STAGES, (i) => isOpen(i, starsOf), (x, i) => `Get two stars in ${(x.after ? stageById(x.after) : STAGES[i - 1]).name} to open ${x.name}.`),
      chosen: last.id,
      characters: [
        {
          label: "Your kitchen", chosen: pendingStyle ?? myStyle().id,
          choices: STYLES.map((s) => ({ id: s.id, label: `${s.icon} ${s.short}`, ...(isItemOpen(s, { state: stUnlock, starsById }) ? {} : { locked: s.goal?.text ?? "Play more to unlock" }) })),
        },
      ],
      onPlay: (id, _2, [styleId]) => {
        lastPair = { blue: chefById(pair.blue), red: chefById(pair.red) };
        pendingStyle = styleId;
        armTogether();
        const to = `#/play/${id}`, same = location.hash === to;
        location.hash = to;
        if (same) route();
      },
    });
    addChefRows(pair);
  });

  if (!silent) sayQueued("Pick a stage in Convent Kitchen!");
}

// Play together: one compact row per player (Blue, Red) that opens the same picture grid as the home screen. Each player's pick
// lives in its own small in-memory copy of the unlock state, so choosing for one never changes the other (or the saved chef).
function addChefRows(pair) {
  const sheet = [...document.querySelectorAll(".tg-back .tg-sheet")].pop();
  if (!sheet) return;
  const items = chefItems();
  const rows = ["blue", "red"].map((who) => {
    let mem = getUnlockState(S);
    mem.equipped.chef = pair[who];
    const SS = { settings: () => ({ ...S.settings(), unlocks: mem }), setSetting: (k, v) => { if (k === "unlocks") mem = v; } };
    const row = document.createElement("div");
    row.className = `tg-who tg-chef-row ${who}`;
    const paint = () => {
      const ch = items.find((i) => i.id === pair[who]);
      row.innerHTML = `<span class="tg-who-label ${who}">${who === "blue" ? "🔵 Blue" : "🔴 Red"}: Your chef</span>
        <button type="button" class="tg-chef-open ${who}" data-tg-chef="${who}" aria-haspopup="dialog" aria-label="Change chef for ${who === "blue" ? "Blue" : "Red"}, now ${esc(ch.name)}">
          <span class="tg-chef-pic" style="background:${esc(ch.swatch)}" aria-hidden="true"><span class="sw-emoji">${ch.icon}</span><img class="sw-img" data-uimg src="${esc(ch.img)}" alt=""></span>
          <b>${esc(ch.name)}</b><span class="tg-chef-change">Change ›</span></button>`;
      row.querySelector("button").addEventListener("click", () =>
        openUnlockSheet({ items, category: "chef", label: `${who === "blue" ? "Blue" : "Red"}'s chef`, icon: "🥄", kind: "who", S: SS, starsById, preview: previewChef,
          onPick: (item) => { pair[who] = item.id; }, onClose: paint }));
    };
    paint();
    return row;
  });
  const anchor = sheet.querySelector(".tg-who:not(.tg-chef-row)") ?? sheet.querySelector("[data-go]");
  rows.forEach((r) => anchor.before(r));
}

function viewPlay(stageId) {
  const daily = stageId === "daily";
  const armed = takeTogether(); // set up on the home page; every new round starts solo again
  const two = armed && !daily;
  const dateKey = todayKey();
  const stage = daily ? dailyStage(STAGES, "kitchen", dateKey) : stageId ? stageById(stageId) : playStage();
  const si = STAGES.indexOf(stage);
  if (!daily && !isOpen(si, starsOf)) {
    location.hash = "#/menu";
    return;
  }
  if (!daily) S.setSetting("lastStage", stage.id);
  const activeStyle = two && pendingStyle && isItemOpen(styleById(pendingStyle), { state: getUnlockState(S), starsById }) ? styleById(pendingStyle) : myStyle();
  if (two) {
    const pair = lastPair ?? { blue: myChef(), red: CHEFS.find((c) => c.id !== myChef().id && chefOpen(c, starsById)) ?? CHEFS[0] };
    return viewPlayTogether({ app, stage, chefs: pair, styleId: activeStyle.id, sayQueued, route, starsOf, starsById, progressId, GAMES });
  }
  document.body.classList.add("in-game", "kitchen-game");

  const who = myChef();
  const tracker = createRunTracker({ S, items: STYLES, starsById });
  const unlockedBefore = new Set(CHEFS.filter((ch) => chefOpen(ch, starsById)).map((ch) => ch.id));
  const initSec = stage.endless ? 0 : stage.length;
  const clock0 = `${Math.floor(initSec / 60)}:${String(initSec % 60).padStart(2, "0")}`;

  app.innerHTML = `
    <section class="kitchen-play">
      <div class="kitchen-hud">
        <a class="icon-btn" href="#/menu" aria-label="Menu">✕</a>
        <div class="clock" aria-label="${stage.endless ? "Time survived" : "Time left"}">
          <span class="clock-label">${daily ? "📅 " : ""}${stage.icon} ${esc(stage.name)}</span>
          <b data-clock>${clock0}</b>
        </div>
        ${stage.endless ? `<div class="hearts" data-hearts aria-label="Hearts">❤️❤️❤️</div>` : ""}
        <div class="score"><b data-score>0</b><span data-combo class="streak"></span></div>
        <button class="icon-btn" data-help aria-label="How to play" title="How to play">❓</button>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="kitchen-body">
        <div class="kitchen-stage">
          <div class="emoji-strip" data-strip></div>
          <div class="canvas-wrap" id="canvas-wrap">
            <canvas class="kitchen-canvas" aria-label="3D Voxel Convent Kitchen"></canvas>
            <div class="world-labels" id="world-labels" hidden>
              <div class="world-timer" data-world-timer hidden>
                <div class="wt-row"><span data-wt-icon>🍳</span><strong data-wt-text>2s</strong></div>
                <div class="wt-bar"><div class="wt-fill" data-wt-fill></div></div>
              </div>
              <div class="world-cue" data-world-cue hidden></div>
              <div class="world-side-cue" data-world-side hidden></div>
            </div>
            <div class="wash-box" data-wash>
              ${introSaid ? "" : `<p class="wash-intro">${esc(introFor(who))}</p>`}
              <div class="wash-title" data-wash-title>🧼 Wash Your Hands!</div>
              <p class="wash-sub" data-wash-sub>Tap 3 times with soap before cooking!</p>
              <div class="wash-sink" data-wash-sink aria-hidden="true">
                <span class="wash-hands" data-wash-hands>🤲</span>
                <div class="wash-foam" data-wash-foam></div>
                <div class="wash-water"><i></i><i></i><i></i><i></i><i></i></div>
                <div class="wash-sparkles"><i>✨</i><i>✨</i><i>✨</i><i>✨</i></div>
              </div>
              <div class="wash-dots" data-wash-dots>
                <span class="w-dot"></span><span class="w-dot"></span><span class="w-dot"></span>
              </div>
              <button type="button" class="wash-btn" data-wash-btn>🧼 Scrub! (0/3)</button>
            </div>
            <div class="measure-box" data-measure hidden>
              <div class="measure-head" data-m-title>Measure Butter</div>
              <div class="measure-target" data-m-target>Need 1/4 cup</div>
              <div class="measure-gauge"><div class="measure-fill" data-m-fill></div><div class="measure-mark" data-m-mark></div></div>
              <div class="measure-cur" data-m-cur>0 cup</div>
              <div class="measure-btns">
                <button type="button" class="m-btn add" data-m-add>+ Scoop</button>
                <button type="button" class="m-btn" data-m-dump>Dump</button>
                <button type="button" class="m-btn pour" data-m-pour>Pour!</button>
              </div>
            </div>
            <div class="serve-toast" data-toast hidden aria-live="polite">
              <div class="serve-toast-top"><span class="serve-badge" data-t-badge></span><strong data-t-title></strong></div>
              <p data-t-body></p>
            </div>
          </div>
        </div>
        <aside class="recipe-panel" aria-label="Recipe" data-rp>
          <div class="rp-mini">
            <div class="rp-mini-top">
              <span class="strip-title" data-mini-dish></span>
              <div class="strip-steps" data-mini-steps></div>
              <div class="patience-track"><div class="patience-fill" data-mini-pat></div></div>
              <button type="button" class="rp-toggle" data-rp-toggle aria-expanded="false">Steps ▴</button>
            </div>
            <div class="rp-mini-now" data-mini-now></div>
          </div>
          <div class="rp-full">
            <div class="rp-head"><span class="rp-dish" data-rp-dish></span><span class="rp-mech" data-rp-mech></span></div>
            <div class="rp-cook" data-rp-cook hidden></div>
            <div class="rp-side" data-rp-side hidden></div>
            <div class="rp-steps" data-rp-steps></div>
            <div class="rp-chef">${who.icon} ${esc(who.name)} · ${esc(who.skill)}</div>
          </div>
        </aside>
      </div>
    </section>`;

  wireVoiceToggle(app.querySelector("[data-voice]"));

  const $ = (s) => app.querySelector(s);
  const wrap = $("#canvas-wrap");
  const canvas = $("canvas.kitchen-canvas");
  const labelsEl = $("#world-labels");
  const stripEl = $("[data-strip]");
  const measureEl = $("[data-measure]");
  const toastEl = $("[data-toast]");
  const rpEl = $("[data-rp]");
  const rpToggle = $("[data-rp-toggle]");
  const timerEl = $("[data-world-timer]");
  const cueEl = $("[data-world-cue]");
  const sideCueEl = $("[data-world-side]");
  const washBox = $("[data-wash]");
  const washBtn = $("[data-wash-btn]");
  const washSub = $("[data-wash-sub]");
  const washTitle = $("[data-wash-title]");
  const washSink = $("[data-wash-sink]");
  const washHands = $("[data-wash-hands]");
  const washFoam = $("[data-wash-foam]");
  rpToggle.addEventListener("click", () => {
    const open = rpEl.classList.toggle("open");
    rpToggle.setAttribute("aria-expanded", String(open));
    rpToggle.textContent = open ? "Hide ▾" : "Steps ▴";
  });

  const coach = coachFor(S, sayQueued);
  const g = newGame({
    stage,
    chef: who,
    expertTimers: !!S.settings().expertTimers,
    seed: daily ? dailySeed("kitchen", dateKey) : null,
  });

  let alive = true;
  let ended = false;
  let raf = 0;
  let scene = null;
  let idleHand = null;
  let handsClean = false;
  let washTaps = 0;
  let washTimer = 0;
  let toastTimer = 0;
  let measureOpenedAt = 0;
  let lastActionAt = performance.now();
  let idleHintKey = "";
  const spotCache = new Map();
  const getSpot = (key, fn, size = 70) => {
    if (!spotCache.has(key)) spotCache.set(key, spotEl(fn, size));
    return spotCache.get(key);
  };
  const markActive = () => {
    lastActionAt = performance.now();
    idleHintKey = "";
  };

  // The first round since the page opened starts with what we're doing and why; after that, just the hands.
  sayQueued(introSaid ? "Wash your hands!" : `${introFor(who)} First, wash your hands!`);
  introSaid = true;
  // Washing hands (his wish, Dec 6 2026): the first two taps scrub soap bubbles onto the hands, the last tap's water
  // washes them off, then a quick screen of sparkling clean hands (a tap skips it) before the round starts.
  const RINSE_MS = 700;
  const SPARKLE_MS = 950;
  let washDone = false;
  const startCooking = () => {
    if (!alive || ended || handsClean) return;
    clearTimeout(washTimer);
    handsClean = true;
    washBox.hidden = true;
    labelsEl.hidden = false;
    markActive();
    renderUI();
    updateWorldLabels();
  };
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  washBox.addEventListener("click", () => {
    if (!alive || ended || handsClean) return;
    if (washDone) { startCooking(); return; } // a tap on the sparkling hands starts right away
    if (washTaps >= 3) return;
    washTaps += 1;
    markActive();
    washBox.querySelectorAll(".w-dot").forEach((d, idx) => d.classList.toggle("on", idx < washTaps));
    if (washTaps < 3) {
      playSfx("wash", washTaps - 1, S.settings().sounds !== false);
      restart(washHands, "rub");
      for (let i = 0; i < 5; i++) {
        const b = document.createElement("span");
        b.className = "w-foam";
        const size = 12 + Math.random() * 14;
        b.style.width = b.style.height = `${size.toFixed(0)}px`;
        b.style.left = `${18 + Math.random() * 64}%`;
        b.style.top = `${22 + Math.random() * 52}%`;
        b.style.animationDelay = `${i * 50}ms`;
        washFoam.appendChild(b);
      }
      washBtn.textContent = washTaps === 1 ? "🫧 Scrub! (1/3)" : "💧 Rinse! (2/3)";
      return;
    }
    // The rinse: water pours, and the bubbles slide off the hands.
    playSfx("rinse", 0, S.settings().sounds !== false);
    washSink.classList.add("rinse");
    washFoam.querySelectorAll(".w-foam").forEach((b, i) => { b.style.animationDelay = `${(i % 5) * 60}ms`; });
    washBtn.textContent = "💧 Rinse!";
    washTimer = setTimeout(() => {
      if (!alive || ended) return;
      washDone = true;
      washFoam.textContent = "";
      washSink.classList.remove("rinse");
      washSink.classList.add("sparkle");
      washBox.classList.add("clean");
      washTitle.textContent = "✨ Sparkling clean hands!";
      washBtn.textContent = "✨ Let's cook!";
      playSfx("ding", 0, S.settings().sounds !== false);
      sayQueued("Sparkling clean!", { dropIfBusy: true });
      scene?.handleEvents([{ type: "hop" }]);
      washTimer = setTimeout(startCooking, SPARKLE_MS);
    }, RINSE_MS);
  });

  // Create world label tags once
  const labelNodes = {};
  const addTag = (key, text) => {
    const el = document.createElement("div");
    el.className = "world-tag";
    el.textContent = text;
    labelsEl.appendChild(el);
    labelNodes[key] = el;
  };
  Object.values(STATIONS).forEach((st) => addTag(`st_${st.id}`, st.label));
  INGREDIENTS.forEach((ing) => addTag(`ing_${ing.id}`, ing.name));

  function showToast(badge, title, body, isError) {
    $("[data-t-badge]").textContent = badge;
    $("[data-t-title]").textContent = title;
    $("[data-t-body]").textContent = body;
    toastEl.classList.toggle("err", !!isError);
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (alive) toastEl.hidden = true;
    }, isError ? 2600 : 4200);
  }

  function renderUI() {
    const dish = g.dish;
    const step = currentStep(g);
    const secs = stage.endless ? Math.floor(g.t) : Math.ceil(timeLeft(g));
    $("[data-clock]").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
    $("[data-score]").textContent = Math.round(g.score);
    $("[data-combo]").textContent = streakCheer(g.streak);
    const heartsEl = $("[data-hearts]");
    if (heartsEl) heartsEl.textContent = "❤️".repeat(g.hearts) + "🤍".repeat(Math.max(0, g.maxHearts - g.hearts));

    // Top emoji recipe strip + compact mobile bar
    const pRatio = g.orderMaxPatience > 0 ? Math.max(0, Math.min(1, g.orderPatience / g.orderMaxPatience)) : 1;
    const stepsChipsHtml = dish.steps
      .map((st, i) => {
        const cls = i < g.stepIdx ? "done" : i === g.stepIdx ? "now" : "";
        return `<span class="strip-chip ${cls}">${stepToEmoji(st, i === g.stepIdx, g.chopCount)}</span>`;
      })
      .join("");
    stripEl.innerHTML = `
      <span class="strip-title">${esc(dish.shortName)}</span>
      <div class="strip-steps">${stepsChipsHtml}</div>
      <div class="patience-track"><div class="patience-fill${pRatio < 0.35 ? " low" : ""}" style="width:${(pRatio * 100).toFixed(0)}%"></div></div>`;

    $("[data-mini-dish]").textContent = dish.shortName;
    $("[data-mini-steps]").innerHTML = stepsChipsHtml;
    const miniPatEl = $("[data-mini-pat]");
    miniPatEl.style.width = `${(pRatio * 100).toFixed(0)}%`;
    miniPatEl.classList.toggle("low", pRatio < 0.35);

    // Recipe Panel
    $("[data-rp-dish]").textContent = dish.name;
    $("[data-rp-mech]").textContent = dish.mech;
    const cookEl = $("[data-rp-cook]");
    if (g.cooking) {
      const pct = Math.min(100, Math.round((g.cooking.elapsed / g.cooking.duration) * 100));
      cookEl.hidden = false;
      cookEl.textContent = g.cooking.done
        ? `🔔 ${STATIONS[g.cooking.station].label} ready! Tap Plate now!`
        : `⏳ ${g.cooking.verb} in ${STATIONS[g.cooking.station].label} (${pct}%)`;
    } else {
      cookEl.hidden = true;
    }

    const sideEl = $("[data-rp-side]");
    if (g.sideDrink) {
      sideEl.hidden = false;
      sideEl.textContent = `☕ Bonus +${sidePoints(g, g.sideDrink)}: Tap Kettle for ${g.sideDrink.name}!`;
    } else {
      sideEl.hidden = true;
    }

    $("[data-rp-steps]").innerHTML = dish.steps
      .map((st, i) => {
        const cls = i < g.stepIdx ? "done" : i === g.stepIdx ? "now" : "";
        const prefix = i < g.stepIdx ? "✓" : i === g.stepIdx ? "▶" : `${i + 1}.`;
        return `<div class="rp-step ${cls}"><span>${prefix}</span><span>${esc(st.label)}</span></div>`;
      })
      .join("");

    const miniNowEl = $("[data-mini-now]");
    miniNowEl.classList.remove("is-cook", "is-side", "is-warn");
    if (g.burntStation) {
      miniNowEl.textContent = "🗑️ Burnt! Tap Trash to clear!";
      miniNowEl.classList.add("is-warn");
    } else if (g.cooking) {
      miniNowEl.textContent = cookEl.textContent;
      miniNowEl.classList.add("is-cook");
    } else if (g.sideDrink) {
      miniNowEl.textContent = sideEl.textContent;
      miniNowEl.classList.add("is-side");
    } else if (step) {
      miniNowEl.textContent = `▶ ${step.label}`;
    } else {
      miniNowEl.textContent = "";
    }

    // Measuring widget
    if (g.measuring) {
      if (measureEl.hidden) measureOpenedAt = performance.now();
      measureEl.hidden = false;
      const ms = g.measuring;
      const maxVal = ms.unit === "cup" ? 4 : ms.unit === "ml" ? 200 : 3;
      $("[data-m-title]").textContent = `${ING_MAP[ms.ing].emoji} Measure ${ING_MAP[ms.ing].name}`;
      $("[data-m-target]").textContent = `Target: ${formatMeasure(ms.unit, ms.target)}`;
      $("[data-m-cur]").textContent = formatMeasure(ms.unit, ms.current);
      $("[data-m-fill]").style.width = `${Math.min(100, (ms.current / maxVal) * 100)}%`;
      $("[data-m-mark]").style.left = `${Math.min(98, (ms.target / maxVal) * 100)}%`;
      $("[data-m-add]").textContent = ms.unit === "cup" ? "+ ¼ Cup" : ms.unit === "ml" ? "+ 50 ml" : "+ 1 Dash";
    } else {
      measureEl.hidden = true;
    }

    // First-round Stage 1 coach (only on Stage 1 when not daily, after washing hands)
    if (handsClean && !daily && stage.id === "cold" && !ended && step) {
      const needed = neededIngredients(g);
      if (step.type === "gather" && needed.length && !coach.seen("kitchen-gather")) {
        coach.tip("kitchen-gather", `Tap ${ING_MAP[needed[0]].name}!`, () => {
          const p = scene?.projectCenter("ingredient", needed[0]);
          return p ? { x: p.clientX, y: p.clientY } : null;
        });
      } else if (step.type === "plate" && !coach.seen("kitchen-plate")) {
        coach.done("kitchen-gather");
        coach.tip("kitchen-plate", "Tap the plate!", () => {
          const p = scene?.projectCenter("station", "plate");
          return p ? { x: p.clientX, y: p.clientY } : null;
        });
      } else if (step.type === "serve" && !coach.seen("kitchen-serve")) {
        coach.done("kitchen-plate");
        coach.tip("kitchen-serve", "Ring the bell!", () => {
          const p = scene?.projectCenter("station", "bell");
          return p ? { x: p.clientX, y: p.clientY } : null;
        });
      }
    }
  }

  function handleEvents(events) {
    scene?.handleEvents(events);
    for (const ev of events) {
      if (ev.type === "sfx") {
        playSfx(ev.name, ev.idx ?? 0, S.settings().sounds !== false);
      } else if (ev.type === "knife") {
        tracker.bump("chops", 1);
      } else if (ev.type === "banner") {
        showToast(ev.badge, ev.title, ev.body, ev.error);
        if (ev.error) {
          const cue = shortNextPrompt(g);
          if (cue) sayQueued(cue, { dropIfBusy: true });
        }
      } else if (ev.type === "serve") {
        tracker.bump("dishes", 1);
        tracker.maxStat("bestStreak", g.streak);
        coach.done("kitchen-serve");
        showToast(ev.banner.badge, ev.banner.title, ev.banner.body, false);
      } else if (ev.type === "sideServe") {
        tracker.bump("sideDrinks", 1);
        showToast(`+${sidePoints(g, ev.sideDrink)} Side!`, ev.sideDrink.name, ev.sideDrink.liner, false);
      } else if (ev.type === "finish") {
        finish();
      }
    }
  }

  function finish() {
    if (ended || !alive) return;
    ended = true;
    cancelAnimationFrame(raf);
    stopGp(); stopGp = () => {}; // the finish screen is a menu: the controller moves its highlight again
    coach.stop();
    idleHand?.stop();
    idleHand = null;
    scene?.dispose();
    scene = null;
    clearTimeout(toastTimer);
    clearTimeout(washTimer);
    document.body.classList.remove("kitchen-game");

    const score = Math.round(g.score);
    const stars = starsFor(g);
    const next = STAGES[si + 1];
    let newBest;
    let bestLine;
    const opens = !daily && next && isOpen(si + 1, (s) => (s.id === stage.id ? Math.max(stars, starsOf(s)) : starsOf(s)));

    let beatOldBest = false;
    if (daily) {
      const dr = S.saveDaily(dateKey, score, stars);
      newBest = dr.newBest;
      beatOldBest = dr.newBest;
      bestLine = `<p class="final-score">📅 Today (${esc(todayLabel())}) · <b>${score}</b>${dr.newBest ? " · new daily best!" : ` · today's best: ${dr.best}`}</p>`;
    } else {
      const bk = bestKey(stage);
      const old = S.settings()[bk] || 0;
      const best = Math.max(old, score);
      newBest = score > old;
      beatOldBest = score > old && old > 0;
      S.setSetting(bk, best);
      bestLine = `<p class="final-score">You scored <b>${score}</b>${newBest ? " · a new best!" : ` · best: ${best}`}</p>`;
    }

    showFinish(app, {
      id: daily ? `daily-${dateKey}` : progressId(stage),
      stars,
      mistakes: g.wrong,
      byStars: true,
      newBest: beatOldBest,
      title: daily ? (newBest ? "New daily best!" : "Today's Challenge!") : newBest ? "A new best!" : stage.endless ? "Kitchen Rush Complete!" : "Feast Served!",
      done: `You scored ${score}.`,
      again: daily ? "#/play/daily" : `#/play/${stage.id}`,
      onAgain: route,
      next: opens ? { href: `#/play/${next.id}`, label: `${next.icon} ${next.name}` } : null,
    });

    const fresh = CHEFS.filter((ch) => chefOpen(ch, starsById) && !unlockedBefore.has(ch.id));
    if (fresh.length) {
      app
        .querySelector(".finish h1")
        ?.insertAdjacentHTML("afterend", `<p class="finish-unlock">🎉 ${fresh.map((ch) => `<b>${esc(ch.name)}</b>`).join(" and ")} joined the kitchen!</p>`);
    }

    // one card for the chef (the same picture grid and live preview as the home screen), not a long row of buttons
    if (getUnlockState(S).equipped.chef !== who.id) equipItem(S, "chef", myChef().id);
    const chefDock = { items: chefItems(), category: "chef", label: "Your chef", icon: "🥄", kind: "who", S, starsById };
    app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `<div class="finish-pick finish-chef" data-finish-chef>${renderUnlockDock({ ...chefDock, compact: true, solo: true })}</div>`);
    wireUnlockDock(app, { ...chefDock, preview: previewChef, onPick: (item) => { const ch = chefById(item.id); S.setSetting("chef", ch.id); sayQueued(ch.say); } });

    app
      .querySelector(".finish h1")
      ?.insertAdjacentHTML(
        "afterend",
        `${bestLine}<p class="muted">${g.dishesDone} ${g.dishesDone === 1 ? "dish" : "dishes"} served · best streak ${g.bestStreak}${g.sideDrinksServed ? ` · ${g.sideDrinksServed} side drinks` : ""}${stars < 3 ? ` · ${stage.star3} for three stars` : ""}</p>`
      );

    tracker.checkNow({ starsById });
    const freshStyles = tracker.takeFresh();
    const freshStyleIds = new Set(freshStyles.map((x) => x.id));
    let stylePickCtl = null;
    const stylePickHtml = renderFinishUnlockPick({ items: STYLES, category: "kitchenStyle", icon: "🍳", label: "Kitchen style for next run", S, starsById, freshIds: freshStyleIds, max: 4 });
    if (stylePickHtml) {
      const finishPicks = app.querySelectorAll(".finish .finish-pick");
      const anchor = finishPicks[finishPicks.length - 1] ?? app.querySelector(".finish .row.center");
      anchor?.insertAdjacentHTML("afterend", stylePickHtml);
      stylePickCtl = wireFinishUnlockPick(app, { items: STYLES, category: "kitchenStyle", icon: "🍳", label: "Your kitchen", kind: "where", S, starsById, preview: previewKitchen, surprise: true });
    }
    if (freshStyles.length) {
      mountUnlockReveal(app, { items: freshStyles, S, category: "kitchenStyle", preview: previewKitchen, onEquip: (item) => stylePickCtl?.sync?.(item.id) });
    }

    const all = app.querySelector('.finish .finish-links a[href="https://angelio.org/"]');
    if (all) all.href = GAMES;
    whenQuiet();
  }

  // Measuring buttons (350ms ghost-click guard)
  $("[data-m-add]").addEventListener("click", (e) => {
    e.stopPropagation();
    if (performance.now() - measureOpenedAt < 350) return;
    markActive();
    handleEvents(measureAdd(g).events);
    renderUI();
  });
  $("[data-m-dump]").addEventListener("click", (e) => {
    e.stopPropagation();
    if (performance.now() - measureOpenedAt < 350) return;
    markActive();
    handleEvents(measureDump(g).events);
    renderUI();
  });
  $("[data-m-pour]").addEventListener("click", (e) => {
    e.stopPropagation();
    if (performance.now() - measureOpenedAt < 350) return;
    markActive();
    handleEvents(measurePour(g).events);
    renderUI();
  });

  $("[data-help]").addEventListener("click", () => {
    showToast("How to Play", stage.name, stage.rule, false);
    sayQueued(stage.rule);
  });

  function placeClamp(el, pos, w, h) {
    el.style.left = `${Math.max(46, Math.min(w - 46, pos.x))}px`;
    el.style.top = `${Math.max(36, Math.min(h - 14, pos.y))}px`;
  }

  function updateWorldLabels() {
    if (!scene || !handsClean) return;
    const step = currentStep(g);
    const needed = neededIngredients(g);
    const hi = S.settings().highlights !== false;
    const w = wrap.clientWidth || 360;
    const h = wrap.clientHeight || 360;

    Object.keys(STATIONS).forEach((k) => {
      const el = labelNodes[`st_${k}`];
      const pos = scene.projectAnchor("station", k);
      if (!pos) {
        el.style.display = "none";
        return;
      }
      el.style.display = "block";
      el.style.left = `${pos.x}px`;
      el.style.top = `${pos.y}px`;
      el.classList.toggle("anchor-bottom", pos.anchor === "bottom");
      const isActive = !g.cooking && !g.measuring && !g.burntStation && step?.station === k && step.type !== "gather" && step.type !== "measure";
      const isSide = k === "kettle" && !!g.sideDrink;
      el.classList.toggle("active-st", isActive || (g.burntStation && k === "trash"));
      el.classList.toggle("side-st", isSide);
    });

    INGREDIENTS.forEach((ing) => {
      const el = labelNodes[`ing_${ing.id}`];
      const pos = scene.projectAnchor("ingredient", ing.id);
      if (!pos) {
        el.style.display = "none";
        return;
      }
      el.style.display = "block";
      el.style.left = `${pos.x}px`;
      el.style.top = `${pos.y}px`;
      el.classList.toggle("anchor-bottom", pos.anchor === "bottom");
      el.classList.toggle("active-ing", hi && needed.includes(ing.id));
    });

    // Floating world-space cooking timer above the active appliance
    if (g.cooking) {
      const tPos = scene.projectTop("station", g.cooking.station);
      if (tPos) {
        timerEl.hidden = false;
        placeClamp(timerEl, tPos, w, h);
        const iconEl = $("[data-wt-icon]");
        const textEl = $("[data-wt-text]");
        const fillEl = $("[data-wt-fill]");
        if (!g.cooking.done) {
          const rate = cookRate(g, g.cooking.station);
          const rem = Math.max(0.1, (g.cooking.duration - g.cooking.elapsed) / rate);
          const pct = Math.min(100, (g.cooking.elapsed / g.cooking.duration) * 100);
          timerEl.classList.remove("wt-ready", "wt-burn");
          iconEl.textContent = STATIONS[g.cooking.station].emoji;
          textEl.textContent = `${Math.ceil(rem)}s`;
          fillEl.style.width = `${pct.toFixed(0)}%`;
        } else {
          const burnFrac = Math.min(1, g.cooking.burnElapsed / g.cooking.burnLimit);
          const burnRem = Math.max(0, Math.ceil(g.cooking.burnLimit - g.cooking.burnElapsed));
          const urgent = burnFrac >= 0.45;
          timerEl.classList.toggle("wt-ready", !urgent);
          timerEl.classList.toggle("wt-burn", urgent);
          iconEl.textContent = urgent ? "🔥" : "✅";
          textEl.textContent = urgent ? `Quick! ${burnRem}s` : "Done!";
          fillEl.style.width = `${((1 - burnFrac) * 100).toFixed(0)}%`;
        }
      } else {
        timerEl.hidden = true;
      }
    } else {
      timerEl.hidden = true;
    }

    // World-space action cue right over the station/ingredient to tap (no looking down at recipe!)
    let cuePos = null;
    let cueText = "";
    let cueCls = "";
    if (g.burntStation) {
      cuePos = scene.projectTop("station", "trash");
      cueText = "🗑️ Toss!";
      cueCls = "cue-warn";
    } else if (g.cooking && g.cooking.done && g.expertTimers && !g.cooking.isProcessor) {
      cuePos = scene.projectTop("station", "plate");
      cueText = "🍽️ Plate!";
      cueCls = "cue-go";
    } else if (!g.cooking && !g.measuring && step) {
      if (step.type === "chop") {
        cuePos = scene.projectTop("station", "board");
        cueText = `🔪 Chop! ${g.chopCount}/${step.taps}`;
        cueCls = "cue-chop";
      } else if (step.type === "move") {
        cuePos = scene.projectTop("station", step.station);
        cueText = `➡️ ${STATIONS[step.station].emoji} Move!`;
        cueCls = "cue-go";
      } else if (step.type === "cook") {
        cuePos = scene.projectTop("station", step.station);
        cueText = `${STATIONS[step.station].emoji} ${step.verb || "Cook"}!`;
        cueCls = "cue-go";
      } else if (step.type === "process") {
        cuePos = scene.projectTop("station", "processor");
        cueText = "🌪️ Blend!";
        cueCls = "cue-go";
      } else if (step.type === "brew") {
        cuePos = scene.projectTop("station", "kettle");
        cueText = "🫖 Brew!";
        cueCls = "cue-go";
      } else if (step.type === "plate") {
        cuePos = scene.projectTop("station", "plate");
        cueText = "🍽️ Plate!";
        cueCls = "cue-go";
      } else if (step.type === "serve") {
        cuePos = scene.projectTop("station", "bell");
        cueText = "🔔 Serve!";
        cueCls = "cue-go";
      } else if (step.type === "measure") {
        cuePos = scene.projectTop("ingredient", step.ing);
        cueText = "📏 Measure!";
        cueCls = "cue-go";
      }
    }
    if (cuePos && cueText) {
      cueEl.hidden = false;
      cueEl.textContent = cueText;
      cueEl.className = `world-cue ${cueCls}`;
      placeClamp(cueEl, cuePos, w, h);
    } else {
      cueEl.hidden = true;
    }

    // Bonus Kettle side-drink cue
    if (g.sideDrink && g.cooking?.station !== "kettle") {
      const sPos = scene.projectTop("station", "kettle");
      if (sPos) {
        sideCueEl.hidden = false;
        sideCueEl.textContent = `☕ +${sidePoints(g, g.sideDrink)}!`;
        placeClamp(sideCueEl, sPos, w, h);
      } else {
        sideCueEl.hidden = true;
      }
    } else {
      sideCueEl.hidden = true;
    }
  }

  function nextIdleTarget() {
    if (!alive || ended || g.over || !scene || coach.active) return null;
    if (!handsClean) return washTaps < 3 ? washBtn : null;
    if (g.measuring) {
      return g.measuring.current < g.measuring.target ? $("[data-m-add]") : g.measuring.current === g.measuring.target ? $("[data-m-pour]") : $("[data-m-dump]");
    }
    if (g.burntStation) return getSpot("st_trash", () => scene?.projectCenter("station", "trash"), 72);
    if (g.cooking) {
      if (g.cooking.done && g.expertTimers && !g.cooking.isProcessor) return getSpot("st_plate", () => scene?.projectCenter("station", "plate"), 76);
      if (g.sideDrink) return getSpot("st_kettle", () => scene?.projectCenter("station", "kettle"), 72);
      return null;
    }
    const step = currentStep(g);
    if (!step) return null;
    if (step.type === "gather" || step.type === "measure") {
      const needed = neededIngredients(g);
      return needed.length ? getSpot(`ing_${needed[0]}`, () => scene?.projectCenter("ingredient", needed[0]), 66) : null;
    }
    return step.station ? getSpot(`st_${step.station}`, () => scene?.projectCenter("station", step.station), 76) : null;
  }

  let onResize = null;
  let onTap = null;
  let onKey = null;
  let stopGp = () => {};

  (async () => {
    const models = await loadModels(MODELS);
    if (!alive || ended) return;

    scene = createKitchenScene(canvas, {
      models,
      styleId: activeStyle.id,
      onContextLost: () => {
        showToast("Display Reset", "Restoring 3D View", "Tap to continue cooking!", true);
      },
    });
    scene.setChef(who);
    window.__kitchen = {
      getState: () => ({ style: activeStyle.id, chef: who.id, score: g.score, dishesDone: g.dishesDone, handsClean }),
      skipWash: () => { startCooking(); },
      stepOne: () => {
        if (!handsClean) { startCooking(); return; }
        if (g.measuring) {
          const res = g.measuring.current < g.measuring.target ? measureAdd(g) : measurePour(g);
          handleEvents(res.events); renderUI(); return;
        }
        if (g.burntStation) { handleEvents(tapStation(g, "trash").events); renderUI(); return; }
        if (g.cooking?.done) { handleEvents(tapStation(g, "plate").events); renderUI(); return; }
        if (g.cooking) { g.cooking.elapsed = g.cooking.duration; handleEvents(tick(g, 0.05).events); renderUI(); return; }
        const st = currentStep(g);
        if (!st) return;
        if (st.type === "gather" || st.type === "measure") {
          const need = neededIngredients(g);
          if (need.length) handleEvents(tapIngredient(g, need[0]).events);
        } else if (st.station) {
          handleEvents(tapStation(g, st.station).events);
        }
        renderUI();
      },
      finish: (score = g.score) => { g.score = score; g.over = true; finish(); },
    };
    scene.resize();
    renderUI();
    updateWorldLabels();
    idleHand = pointTo(nextIdleTarget, { host: wrap, wait: 4000 });

    onResize = () => scene?.resize();
    window.addEventListener("resize", onResize);
    onKey = () => markActive();
    window.addEventListener("keydown", onKey);

    onTap = (e) => {
      if (!alive || ended || !scene || !handsClean) return;
      markActive();
      if (rpEl.classList.contains("open")) {
        rpEl.classList.remove("open");
        rpToggle.setAttribute("aria-expanded", "false");
        rpToggle.textContent = "Steps ▴";
      }
      const hit = scene.pick(e.clientX, e.clientY);
      if (!hit) return;
      const res = hit.kind === "ingredient" ? tapIngredient(g, hit.id) : tapStation(g, hit.id);
      handleEvents(res.events);
      if (!ended) renderUI();
    };
    canvas.addEventListener("pointerdown", onTap);
    stopGp = registerGamepadHandler((cur, prev) => {
      if (!alive || ended || !scene) return false;
      markActive();
      if (!handsClean) {
        if (cur.a && !prev.a) { washBtn?.click?.(); return true; }
        return true;
      }
      if (cur.y && !prev.y) { rpToggle?.click?.(); return true; }
      if (cur.a && !prev.a) {
        if (g.measuring) {
          const btn = g.measuring.current < g.measuring.target ? $("[data-m-add]")
            : g.measuring.current === g.measuring.target ? $("[data-m-pour]") : $("[data-m-dump]");
          btn?.click?.();
          return true;
        }
        if (g.burntStation) { handleEvents(tapStation(g, "trash").events); renderUI(); return true; }
        if (g.cooking?.done && g.expertTimers && !g.cooking.isProcessor) { handleEvents(tapStation(g, "plate").events); renderUI(); return true; }
        if (g.sideDrink) { handleEvents(tapStation(g, "kettle").events); renderUI(); return true; }
        const st = currentStep(g);
        if (st?.type === "gather" || st?.type === "measure") {
          const need = neededIngredients(g);
          if (need.length) { handleEvents(tapIngredient(g, need[0]).events); renderUI(); return true; }
        }
        if (st?.station) { handleEvents(tapStation(g, st.station).events); renderUI(); return true; }
      }
      return false;
    });

    let last = performance.now();
    const frame = (now) => {
      if (!alive || ended) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!handsClean) {
        scene.update(dt, g, { highlights: false });
        raf = requestAnimationFrame(frame);
        return;
      }
      handleEvents(tick(g, dt).events);
      if (ended || g.over) return;
      scene.update(dt, g, { highlights: S.settings().highlights !== false });
      renderUI();
      updateWorldLabels();

      const waitingPassively = Boolean(g.cooking && !g.cooking.done && !g.sideDrink);
      if (waitingPassively || coach.active) {
        lastActionAt = now;
      } else if (now - lastActionAt >= 4000) {
        const key = `${g.dishesDone}:${g.stepIdx}:${g.gathered.length}:${g.chopCount}:${g.measuring?.current ?? ""}:${g.burntStation ?? ""}:${g.cooking?.done ? 1 : 0}:${g.sideDrink ? 1 : 0}`;
        if (key !== idleHintKey) {
          idleHintKey = key;
          const hint = shortNextPrompt(g);
          if (hint) sayQueued(hint, { dropIfBusy: true });
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  })();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    stopGp();
    clearTimeout(toastTimer);
    clearTimeout(washTimer);
    coach.stop();
    idleHand?.stop();
    idleHand = null;
    if (onResize) window.removeEventListener("resize", onResize);
    if (onKey) window.removeEventListener("keydown", onKey);
    if (onTap) canvas.removeEventListener("pointerdown", onTap);
    scene?.dispose();
    scene = null;
  };
}

installClickSounds();
jingleOnce("kitchen", () => S.settings().sounds);
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
