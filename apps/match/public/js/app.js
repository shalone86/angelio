// Saints Match: arcade memory cards with Catholic saints and their signs (apps/match).
// Rules live in match.js, saints in saints.js, stages in stages.js, Patron Helpers in helpers.js,
// and voxel portrait baking in portraits.js. Everything is read aloud and built for fast play.
import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
import { startGameMusic } from "./kit/game-music.js";
S.init("match:v1", { best: 0 });
if (!S.settings().scoreScaleV2) {
  for (const [k, v] of Object.entries(S.settings())) {
    if (/^best/.test(k) && Number(v) > 0) S.setSetting(k, Math.max(1, Math.round(Number(v) / 16)));
  }
  S.setSetting("scoreScaleV2", true);
}

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { pickPlay, firstVisit, coachFor } from "./kit/playfirst.js";
import { pointTo } from "./kit/point.js";
import { vary, todayKey, todayLabel, dailySeed, dailyStage } from "./kit/vary.js";
import { esc, say, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { saintById, saintsForStage, meetLine } from "./saints.js";
import { STAGES, stageById, isOpen, meetTheSix } from "./stages.js";
import { HELPERS, helperById, helperOpen } from "./helpers.js";
import { CARD_DESIGNS, designById, designOpen } from "./designs.js";
import { TABLES, tableById, previewBoardSize } from "./tables.js";
import { createRunTracker, equippedItem, equipItem, isItemOpen, getUnlockState, renderUnlockDock, wireUnlockDock, renderFinishUnlockPick, wireFinishUnlockPick, mountUnlockReveal } from "./kit/unlocks.js";
import { newGame, tick, flip, skipPeek, useHint, multOf, starsFor, timeLeft, cardById, CALM_WAVES, TOGETHER } from "./match.js";
import { loadPortraits } from "./portraits.js";
import { CardStage3D, attachSignThumbs } from "./card3d.js";
import { togetherChip, wireTogetherChip, openTogetherSetup, armTogether, takeTogether, togetherSummaryHtml, stageChoices, addPlayTogetherAgain } from "./kit/together.js";
import { playRace } from "./race.js";
import { renderBoardCards, syncBoardCards, cardSpeech, fitBoard } from "./board.js";

const app = document.getElementById("app");
const GAMES = "https://angelio.org/games/";
const route = createRouter([
  [/^$/, () => viewHome()],
  [/^menu$/, () => viewHome(true)],
  [/^play(?:\/([a-z-]+))?$/, viewPlay],
  [/^grownups$/, () => viewGrownups(app, { about: `<p><b>Saints Match</b> is a fast arcade matching game with Catholic saints
    from East and West and the signs by which we recognize them — like St. Peter's keys, St. Paul's sword, and St. Thérèse's roses.
    Every board opens with a quick two-second peek, rewards speedy combos, lights up with a Golden Halo Feast Rush, and adds visible
    Wind Swaps on later boards. During fast play the bubble shows each saint quietly so sound effects stay crisp and quick taps are
    never interrupted. An early demo with voxel stand-ins until custom saint models are drawn. Nothing is collected; progress stays on this device.</p>` })],
], { before() { stop(); FX.clearFx(); document.body.classList.remove("in-game", "match-game"); } });

const progressId = (st) => st.progress ?? `match-${st.id}`;
const bestKey = (st) => (st.id === "apostles" ? "best" : `best-${st.id}`);
const starsOf = (st) => S.progress(progressId(st)).stars;
const starsById = (id) => starsOf(stageById(id));
const mainStageIds = STAGES.filter((st) => !st.endless).map((st) => st.id);
const myHelper = () => { const h = helperById(S.settings().helper); return helperOpen(h, starsById) ? h : HELPERS[0]; };
const myDesign = () => { const d = designById(S.settings().cardDesign); return designOpen(d, starsById, mainStageIds) ? d : CARD_DESIGNS[0]; };
// The style pop-up (kit/unlocks.js): a few cards face down on that table (the tables are the game's own CSS)
function previewTable(canvas, item) {
  const view = canvas.parentElement; canvas.remove();
  const sec = document.createElement("section");
  sec.className = "match-play"; sec.dataset.table = item.id;
  // (the game's own layout rows are for its HUD, so the preview sets one row and sizes the board itself: two rows of
  // four cards at their real shape, as on a phone in play, not squashed into a strip)
  sec.style.cssText = "position:absolute;inset:0;height:100%;min-height:0;display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr);place-items:center;padding:10px;";
  const { cols, rows, w, h, gap } = previewBoardSize(view.clientWidth || 300, view.clientHeight || 200);
  const back = `<span class="mcard"><span class="mcard-inner"><span class="mcard-face mcard-back"><span class="back-cross">✝</span></span></span></span>`;
  sec.innerHTML = `<div class="board" style="--cols:${cols};--rows:${rows};gap:${gap}px;width:${w}px;height:${h}px;padding:0">${back.repeat(cols * rows)}</div>`;
  view.appendChild(sec);
  return () => sec.remove();
}
const myTable = () => equippedItem(S, TABLES, "table", { starsById }) ?? TABLES[0];
const myPace = () => (S.settings().playPace === "arcade" ? "arcade" : "calm");
const PACE_BLURBS = {
  calm: "No timer or wind swaps — match 3 boards at your own pace.",
  arcade: "90-second timer, combos, Feast Rush, and Wind Swaps.",
};
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="${GAMES}">🎮 All the Angelio games</a></p>`;

// What the setup sheet picked for the next round (used once, with armTogether)
let pendingMode = "race", pendingHelper = null, pendingDesign = null, pendingTable = null;
export const TOGETHER_MODES = [{ id: "race", label: "🏁 Race" }, { id: "turns", label: "🔁 Take turns" }];
const TURN_LINES = { blue: ["Blue's turn!", "Your turn, Blue!", "Go ahead, Blue!", "Blue, find a pair!"], red: ["Red's turn!", "Your turn, Red!", "Go ahead, Red!", "Red, find a pair!"] };
const AGAIN_LINES = { blue: ["Blue again!", "Blue goes again!"], red: ["Red again!", "Red goes again!"] };
const MEMORY_CHEERS = ["Great memories!", "What good memories!", "You two remember so well!", "Wonderful matching, both of you!", "Sharp eyes, both of you!"];

const HELPER_SHORT = { starter: "Server", anthony: "Anthony", lucy: "Lucy", chrysostom: "Chrysostom", clare: "Clare", carlo: "Carlo", cecilia: "Cecilia" };

// the stage "Play" with no stage (#/play, the Games page's ▶ Play) starts: a new kid the first, then the next one not finished yet
const playStage = () => pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });

function viewHome(menu = false) {
  // a kid who has never played goes straight into the first stage; #/menu (the Games page's "Menu") always shows this menu
  const first = menu ? null : firstVisit(S, STAGES);
  if (first) { location.replace(`#/play/${first.id}`); return; }
  const cur = myHelper();
  const curDesign = myDesign();
  const pace = myPace();
  const dKey = todayKey(), dStage = dailyStage(STAGES, "match", dKey), dRec = S.dailyRecord(dKey);
  app.innerHTML = `
    <section class="home-head">
      <div class="home-title-wrap">
        <h1 class="home-title">Saints Match</h1>
        <p class="home-sub">${pace === "calm" ? "Match saints with their signs at your own pace" : "Pair saints with their signs before the clock runs out"}</p>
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
    <section class="pace-dock" aria-label="Game pace">
      <div class="char-pills">
        <button type="button" class="char-pill${pace === "calm" ? " picked" : ""}" data-pace="calm" aria-pressed="${pace === "calm"}"><span>🕊️</span><span>Calm</span></button>
        <button type="button" class="char-pill${pace === "arcade" ? " picked" : ""}" data-pace="arcade" aria-pressed="${pace === "arcade"}"><span>⚡</span><span>Arcade</span></button>
      </div>
      <p class="char-perk pace-perk"><b>${pace === "calm" ? "🕊️ Calm:" : "⚡ Arcade:"}</b> ${esc(PACE_BLURBS[pace])}</p>
    </section>
    <section class="stages stages-7">
      ${STAGES.map((st, i) => {
        const open = isOpen(i, starsOf), p = S.progress(progressId(st)), best = S.settings()[bestKey(st)] || 0;
        const req = st.after ? stageById(st.after) : STAGES[i - 1];
        const tag = st.endless ? "Endless" : pace === "calm" ? "Calm" : "1:30";
        return open
          ? `<a class="stage card${st.endless ? " endless" : ""}" data-stage-id="${st.id}" href="#/play/${st.id}">
              <div class="stage-top"><span class="stage-icon">${st.icon}</span><span class="stage-tag">${tag}</span></div>
              <b class="stage-name">${esc(st.name)}</b>
              <span class="stage-stars">${"★".repeat(p.stars)}${"☆".repeat(3 - p.stars)}${best ? ` · ${best}` : " · Ready"}</span></a>`
          : `<div class="stage card locked" aria-disabled="true">
              <div class="stage-top"><span class="stage-icon">🔒</span><span class="stage-tag">Locked</span></div>
              <b class="stage-name">${esc(st.name)}</b>
              <span class="stage-req">2★ ${esc(req.name)}</span></div>`;
      }).join("")}
    </section>
    <section class="char-dock" aria-label="Your Patron Helper">
      <div class="char-pills">
        ${HELPERS.map((h) => {
          const open = helperOpen(h, starsById), picked = cur.id === h.id;
          const short = HELPER_SHORT[h.id] ?? h.name;
          const req = h.opens ? `Get 3★ in ${stageById(h.opens.stage).name} to meet ${h.sex === "f" ? "her" : "him"}.` : "";
          return open
            ? `<button type="button" class="char-pill${picked ? " picked" : ""}" data-helper="${h.id}" aria-pressed="${picked}"><span>${h.icon}</span><span>${esc(short)}</span></button>`
            : `<button type="button" class="char-pill locked" data-locked="1" data-locked-name="${esc(h.name)}" data-locked-req="${esc(req)}" title="${esc(req)}"><span>🔒</span><span>${esc(short)}</span></button>`;
        }).join("")}
      </div>
      <p class="char-perk"><b>${cur.icon} ${esc(cur.name)}:</b> ${esc(cur.blurb)}</p>
    </section>
    <section class="design-dock" aria-label="Card Style">
      <div class="char-pills">
        ${CARD_DESIGNS.map((d) => {
          const open = designOpen(d, starsById, mainStageIds), picked = curDesign.id === d.id;
          return open
            ? `<button type="button" class="char-pill${picked ? " picked" : ""}" data-design="${d.id}" aria-pressed="${picked}"><span>${d.icon}</span><span>${esc(d.short)}</span></button>`
            : `<button type="button" class="char-pill locked" data-design-locked="1" data-locked-name="${esc(d.name)}" data-locked-req="${esc(d.req)}" title="${esc(d.req)}"><span>🔒</span><span>${esc(d.short)}</span></button>`;
        }).join("")}
      </div>
      <p class="char-perk design-perk"><b>${curDesign.icon} ${esc(curDesign.name)}:</b> ${esc(curDesign.blurb)}</p>
    </section>
    ${renderUnlockDock({ items: TABLES, category: "table", label: "Table Design", S, starsById })}
    ${togetherChip()}
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  // "Play together": a small chip, a short setup (which stage), then a race for two on two boards (the next round starts solo again)
  wireTogetherChip(app, () => {
    const last = STAGES.find((st, i) => st.id === S.settings().lastStage && isOpen(i, starsOf)) ?? STAGES[0];
    const stUnlock = getUnlockState(S);
    // every stage (the locked ones with what opens them), how to play, and the Patron Helper and the card style (both players share them)
    openTogetherSetup({
      choices: stageChoices(STAGES, (i) => isOpen(i, starsOf), (st, i) => `Get two stars in ${(st.after ? stageById(st.after) : STAGES[i - 1]).name} to open ${st.name}.`), chosen: last.id,
      intro: "Blue and Red race on two boards!", split: false, ask: "Ready?",
      characters: [
        { label: "Patron Helper", chosen: pendingHelper ?? myHelper().id,
          choices: HELPERS.map((h) => ({ id: h.id, label: `${h.icon} ${HELPER_SHORT[h.id] ?? h.name}`, ...(helperOpen(h, starsById) ? {} : { locked: `Get 3 stars in ${stageById(h.opens.stage).name} to meet ${h.name}.` }) })) },
        { label: "Card style", chosen: pendingDesign ?? myDesign().id, choices: CARD_DESIGNS.map((d) => ({ id: d.id, label: `${d.icon} ${d.short}` })) },
        { label: "Table", chosen: pendingTable ?? myTable().id,
          choices: TABLES.map((t) => ({ id: t.id, label: `${t.icon} ${t.short}`, ...(isItemOpen(t, { state: stUnlock, starsById }) ? {} : { locked: `${t.goal?.text ?? "Play more to unlock"}` }) })) },
      ],
      onPlay: (id, _mode, [helperId, designId, tableId]) => { pendingMode = "race"; pendingHelper = helperId; pendingDesign = designId; pendingTable = tableId; armTogether(); location.hash = `#/play/${id}`; },
    });
  });
  const perk = app.querySelector(".char-perk");
  app.querySelectorAll("[data-helper]").forEach((b) => b.addEventListener("click", () => {
    const h = helperById(b.dataset.helper);
    S.setSetting("helper", h.id);
    app.querySelectorAll("[data-helper]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", on); });
    app.querySelectorAll(".peek-locked").forEach((x) => x.classList.remove("peek-locked"));
    if (perk) perk.innerHTML = `<b>${h.icon} ${esc(h.name)}:</b> ${esc(h.blurb)}`;
    speak(h.say);
  }));
  app.querySelectorAll("[data-locked]").forEach((b) => b.addEventListener("click", () => {
    app.querySelectorAll(".peek-locked").forEach((x) => x.classList.toggle("peek-locked", x === b));
    if (perk) perk.innerHTML = `<b>🔒 ${esc(b.dataset.lockedName)}:</b> ${esc(b.dataset.lockedReq)}`;
    speak(b.dataset.lockedReq);
  }));
  const dPerk = app.querySelector(".design-perk");
  app.querySelectorAll("[data-design]").forEach((b) => b.addEventListener("click", () => {
    const d = designById(b.dataset.design);
    S.setSetting("cardDesign", d.id);
    app.querySelectorAll("[data-design]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", on); });
    app.querySelectorAll("[data-design-locked].peek-locked").forEach((x) => x.classList.remove("peek-locked"));
    if (dPerk) dPerk.innerHTML = `<b>${d.icon} ${esc(d.name)}:</b> ${esc(d.blurb)}`;
    speak(d.say);
  }));
  app.querySelectorAll("[data-design-locked]").forEach((b) => b.addEventListener("click", () => {
    app.querySelectorAll("[data-design-locked]").forEach((x) => x.classList.toggle("peek-locked", x === b));
    if (dPerk) dPerk.innerHTML = `<b>🔒 ${esc(b.dataset.lockedName)}:</b> ${esc(b.dataset.lockedReq)}`;
    speak(b.dataset.lockedReq);
  }));
  wireUnlockDock(app, { items: TABLES, category: "table", S, starsById, preview: previewTable });
  const pPerk = app.querySelector(".pace-perk");
  app.querySelectorAll("[data-pace]").forEach((b) => b.addEventListener("click", () => {
    const nextPace = b.dataset.pace === "arcade" ? "arcade" : "calm";
    S.setSetting("playPace", nextPace);
    app.querySelectorAll("[data-pace]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", on); });
    if (pPerk) pPerk.innerHTML = `<b>${nextPace === "calm" ? "🕊️ Calm:" : "⚡ Arcade:"}</b> ${esc(PACE_BLURBS[nextPace])}`;
    const sub = app.querySelector(".home-sub");
    if (sub) sub.textContent = nextPace === "calm" ? "Match saints with their signs at your own pace" : "Pair saints with their signs before the clock runs out";
    app.querySelectorAll(".stage[data-stage-id]").forEach((card) => {
      if (card.dataset.stageId === "rush") return;
      const t = card.querySelector(".stage-tag");
      if (t) t.textContent = nextPace === "calm" ? "Calm" : "1:30";
    });
    speak(nextPace === "calm" ? "Calm mode! No timer or wind swaps." : "Arcade mode! Race the ninety-second clock.");
  }));
  speak("Pick a stage for Saints Match!");
}

function viewPlay(stageId) {
  const daily = stageId === "daily", dateKey = todayKey();
  const mode = !daily && takeTogether() ? pendingMode : null; // set up on the home page; every new round starts solo again
  const two = mode === "turns", race = mode === "race";
  const stage = daily ? dailyStage(STAGES, "match", dateKey) : (stageId ? stageById(stageId) : playStage()), si = STAGES.indexOf(stage);
  if (!daily && !isOpen(si, starsOf)) { location.hash = "#/"; return; }
  if (!daily) S.setSetting("lastStage", stage.id);
  document.body.classList.add("in-game", "match-game");
  const pairHelper = mode && pendingHelper && helperOpen(helperById(pendingHelper), starsById) ? helperById(pendingHelper) : null;
  const helper = pairHelper ?? myHelper();
  const design = mode ? designById(pendingDesign ?? myDesign().id) : myDesign();
  const pairTable = mode && pendingTable && isItemOpen(tableById(pendingTable), { state: getUnlockState(S), starsById }) ? tableById(pendingTable) : null;
  const table = pairTable ?? myTable();
  const calm = !daily && !stage.endless && myPace() === "calm";
  if (race) return playRace({ app, stage, helper, design, table, route });
  const tracker = createRunTracker({ S, items: TABLES, starsById });
  const unlockedBefore = new Set(HELPERS.filter((h) => helperOpen(h, starsById)).map((h) => h.id));
  const designsBefore = new Set(CARD_DESIGNS.filter((d) => designOpen(d, starsById, mainStageIds)).map((d) => d.id));
  const initSec = stage.endless ? (stage.startTime ?? 40) : (stage.length ?? 90);
  const clock0 = calm ? "🕊️ Calm" : `${Math.floor(initSec / 60)}:${String(initSec % 60).padStart(2, "0")}`;

  app.innerHTML = `
    <section class="match-play${stage.endless ? " endless-mode" : ""}" data-table="${esc(table.id)}">
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="clock" aria-label="${calm ? "Calm pace" : "Time left"}"><span class="clock-label" data-wave>${daily ? "📅 " : ""}${stage.icon} Wave 1${calm ? ` / ${CALM_WAVES}` : ""}</span> <b data-clock>${clock0}</b></div>
        <div class="score"><div class="score-row"><b data-score>0</b><span data-combo class="streak"></span></div><span class="combo-bar"><i data-combobar></i></span></div>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="status-strip">
        ${two ? `<div class="turn-pill blue" data-turn role="status" aria-live="polite"></div>` : ""}
        <div class="status-pill" data-status>Get ready…</div>
        ${helper.hint ? `<button type="button" class="btn hint-btn" data-hint>🔍 Find Pair</button>` : ""}
      </div>
      <div class="board-wrap"><div class="board" data-board></div></div>
      <div class="bubble match-bubble" aria-live="polite"><span class="mascot" aria-hidden="true">${helper.icon}</span><p class="say"></p></div>
      <div class="pops" aria-hidden="true"></div>
    </section>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));

  const $ = (s) => app.querySelector(s);
  const bubble = $(".match-bubble"), boardEl = $("[data-board]"), popsEl = $(".pops"), statusEl = $("[data-status]");
  const hintBtn = $("[data-hint]"), turnEl = $("[data-turn]");
  let alive = true, ended = false, raf = 0, cardEls = new Map(), g = null, card3d = null, idleHand = null, stopListeners = () => {}, endMeet = () => {};
  // teach by doing (kit/playfirst.js): on a kid's first rounds a hand shows the first card to turn and then to find its partner, once per kid; never with two players or in Today's Challenge
  const coach = two || daily ? null : coachFor(S, (line) => say(bubble, line));
  const cardSpot = (id) => () => { const r = cardEls.get(id)?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  const facedown = () => g.cards.filter((c) => !c.faceUp && !c.matched);

  function finish() {
    if (ended || !alive) return;
    ended = true;
    coach?.stop();
    idleHand?.stop();
    idleHand = null;
    cancelAnimationFrame(raf);
    stopListeners();
    card3d?.destroy();
    card3d = null;
    const cl = $("[data-clock]");
    if (cl) cl.textContent = "0:00";
    document.body.classList.remove("match-game");
    const score = Math.round(g.score);
    const stars = starsFor(g);
    const next = STAGES[si + 1];
    let newBest, beatBest = false, bestLine, opens = !daily && next && Math.max(stars, starsOf(stage)) >= 2;
    if (daily) {
      const dr = S.saveDaily(dateKey, score, stars);
      newBest = dr.newBest;
      bestLine = `<p class="final-score">📅 Today (${esc(todayLabel())}) · <b>${score}</b>${dr.newBest ? " · new daily best!" : ` · today's best: ${dr.best}`}</p>`;
    } else {
      const bk = two ? `${bestKey(stage)}-2p` : bestKey(stage); // a round for two keeps its own best
      const old = S.settings()[bk] || 0;
      const best = Math.max(old, score);
      newBest = score > old;
      beatBest = newBest && old > 0; // bonus bells only for beating a best you already had
      S.setSetting(bk, best);
      bestLine = `<p class="final-score">You scored <b>${score}</b>${newBest ? " · a new best!" : ` · best: ${best}`}</p>`;
    }
    showFinish(app, {
      id: daily ? `daily-${dateKey}` : progressId(stage),
      stars,
      mistakes: g.wrong,
      byStars: true,
      newBest: beatBest,
      title: daily ? (newBest ? "New daily best!" : "Today's Challenge!") : newBest ? "A new best!" : stage.endless ? "What a rush!" : "Well matched!",
      done: `You scored ${score}.`,
      again: daily ? "#/play/daily" : `#/play/${stage.id}`,
      onAgain: route,
      next: opens ? { href: `#/play/${next.id}`, label: `${next.icon} ${next.name}` } : null,
    });
    const fresh = HELPERS.filter((h) => helperOpen(h, starsById) && !unlockedBefore.has(h.id));
    if (fresh.length) {
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend",
        `<p class="finish-unlock">🎉 ${fresh.map((h) => `<b>${esc(h.name)}</b>`).join(" and ")} can help you play now!</p>`);
    }
    const openHelpers = HELPERS.filter((h) => helperOpen(h, starsById));
    if (openHelpers.length >= 2 && !two) {
      const pickedId = myHelper().id;
      app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `
        <div class="finish-pick">
          <p class="finish-pick-label">Pick your Patron Helper for next time:</p>
          <div class="finish-picks">
            ${openHelpers.map((h) => `<button type="button" class="pick-chip${h.id === pickedId ? " picked" : ""}" data-pick="${h.id}" aria-pressed="${h.id === pickedId}"><span>${h.icon}</span><b>${esc(h.name)}</b>${!unlockedBefore.has(h.id) ? `<span class="pick-new">✨ New!</span>` : ""}</button>`).join("")}
          </div>
        </div>`);
      app.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
        const h = helperById(b.dataset.pick);
        S.setSetting("helper", h.id);
        app.querySelectorAll("[data-pick]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", String(on)); });
        sfx.select();
        speak(h.say);
      }));
    }
    const freshDesigns = CARD_DESIGNS.filter((d) => designOpen(d, starsById, mainStageIds) && !designsBefore.has(d.id));
    if (freshDesigns.length) {
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend",
        `<p class="finish-unlock">🎉 ${freshDesigns.map((d) => `<b>${esc(d.name)}</b>`).join(" and ")} cards are yours!</p>`);
    }
    const openDesigns = CARD_DESIGNS.filter((d) => designOpen(d, starsById, mainStageIds));
    if (openDesigns.length >= 2 && !two) {
      const pickedDesign = myDesign().id;
      app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `
        <div class="finish-pick">
          <p class="finish-pick-label">Pick your Card Style for next time:</p>
          <div class="finish-picks">
            ${openDesigns.map((d) => `<button type="button" class="pick-chip${d.id === pickedDesign ? " picked" : ""}" data-pick-design="${d.id}" aria-pressed="${d.id === pickedDesign}"><span>${d.icon}</span><b>${esc(d.name)}</b>${!designsBefore.has(d.id) ? `<span class="pick-new">✨ New!</span>` : ""}</button>`).join("")}
          </div>
        </div>`);
      app.querySelectorAll("[data-pick-design]").forEach((b) => b.addEventListener("click", () => {
        const d = designById(b.dataset.pickDesign);
        S.setSetting("cardDesign", d.id);
        app.querySelectorAll("[data-pick-design]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", String(on)); });
        sfx.select();
        speak(d.say);
      }));
    }
    if (!daily && !stage.endless) {
      const pickedPace = myPace();
      app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `
        <div class="finish-pick">
          <p class="finish-pick-label">Game pace:</p>
          <div class="finish-picks">
            <button type="button" class="pick-chip${pickedPace === "calm" ? " picked" : ""}" data-pick-pace="calm" aria-pressed="${pickedPace === "calm"}"><span>🕊️</span><b>Calm</b></button>
            <button type="button" class="pick-chip${pickedPace === "arcade" ? " picked" : ""}" data-pick-pace="arcade" aria-pressed="${pickedPace === "arcade"}"><span>⚡</span><b>Arcade (90s)</b></button>
          </div>
        </div>`);
      app.querySelectorAll("[data-pick-pace]").forEach((b) => b.addEventListener("click", () => {
        const nextPace = b.dataset.pickPace === "arcade" ? "arcade" : "calm";
        S.setSetting("playPace", nextPace);
        app.querySelectorAll("[data-pick-pace]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", String(on)); });
        sfx.select();
        speak(nextPace === "calm" ? "Calm mode for next time!" : "Arcade mode for next time!");
      }));
    }
    tracker.checkNow({ starsById });
    const freshTables = tracker.takeFresh();
    const freshTableIds = new Set(freshTables.map((t) => t.id));
    let tablePickCtl = null;
    if (!two) {
      const tablePickHtml = renderFinishUnlockPick({ items: TABLES, category: "table", label: "Pick your Table Design for next time", S, starsById, freshIds: freshTableIds });
      if (tablePickHtml) {
        app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", tablePickHtml);
        tablePickCtl = wireFinishUnlockPick(app, { items: TABLES, category: "table", S, preview: previewTable });
      }
    }
    if (two) {
      const sum = togetherSummaryHtml(g.by, { verb: "found", thing: "pair", cheer: vary("memory-cheer", MEMORY_CHEERS), score: Math.round(g.score), stars, need: stars < 3 ? (g.calm ? `${TOGETHER.calmMisses} misses or fewer for 3★` : `${g.stage.star3} for three stars`) : "" });
      const line = `Blue found ${g.by.blue}, Red found ${g.by.red}. ${sum.cheer}`;
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend", sum.html);
      addPlayTogetherAgain(app, { onAgain: route });
      whenQuiet().then(() => { if (alive && app.querySelector(".tg-sum")) speak(line); }); // after the sticker line, not over it
    }
    const statLine = g.calm
      ? `${g.wavesCleared} boards cleared · ${g.wrong === 0 ? "0 misses!" : `${g.wrong} ${g.wrong === 1 ? "miss" : "misses"}`}${stars < 3 ? ` · ≤${g.players === 2 ? TOGETHER.calmMisses : 6} misses for 3★` : ""}`
      : `${g.wavesCleared} waves cleared · ${g.matches} matches · best streak ${g.bestStreak}${g.sharpEyes ? ` · ${g.sharpEyes} Sharp Eye` : ""}${stars < 3 ? ` · ${g.stage.star3} for three stars` : ""}`;
    app.querySelector(".finish h1")?.insertAdjacentHTML("afterend",
      `${bestLine}
       <p class="muted">${statLine}</p>`);
    if (freshTables.length) {
      mountUnlockReveal(app, { items: freshTables, S, category: "table", preview: previewTable, onEquip: (item) => tablePickCtl?.sync?.(item.id) });
    }
    const all = app.querySelector('.finish .finish-links a[href="https://angelio.org/"]');
    if (all) all.href = GAMES;
  }

  const pop = (text, targetEl, cls = "") => {
    const r = targetEl ? targetEl.getBoundingClientRect() : boardEl.getBoundingClientRect();
    const el = document.createElement("div");
    el.className = `pop ${cls}`;
    el.textContent = text;
    el.style.left = `${r.left + r.width / 2}px`;
    el.style.top = `${r.top + Math.min(r.height * 0.4, 48)}px`;
    popsEl.append(el);
    setTimeout(() => el.remove(), 1200);
  };

  // Take turns: the banner says whose turn it is (and it is spoken once, a different line each time)
  let shownTurn = null;
  const showTurn = (turn, line) => {
    if (!two || !turnEl) return;
    turnEl.className = `turn-pill ${turn}`;
    turnEl.textContent = `${turn === "blue" ? "🔵" : "🔴"} ${turn === "blue" ? "Blue" : "Red"}'s turn`;
    boardEl.dataset.turn = turn;
    if (turn !== shownTurn || line) { shownTurn = turn; speak(line ?? vary(`turn-${turn}`, TURN_LINES[turn])); }
  };

  let portraits = new Map();
  const cardTilt = design.id === "classic" ? 0 : 12;
  const renderBoard = () => {
    cardEls = renderBoardCards(g, boardEl, portraits);
    fitBoard(boardEl);
    if (card3d?.ready) {
      boardEl.classList.add("has-3d");
      card3d.mountBoard(g, cardEls, portraits, { designKey: design.id, maxTilt: cardTilt });
    }
    if (hintBtn) hintBtn.disabled = false;
  };
  const syncCards = () => {
    syncBoardCards(g, cardEls);
    card3d?.syncBoard(g, cardEls, portraits, { designKey: design.id, maxTilt: cardTilt });
  };

  let swapTimer = 0;
  function animateWindSwap(ids) {
    const els = ids.map((id) => cardEls.get(id)).filter(Boolean);
    if (els.length !== 2) return;
    const before = els.map((el) => el.getBoundingClientRect());
    ids.forEach((id) => {
      const c = cardById(g, id), el = cardEls.get(id);
      if (c && el) el.style.order = String(c.slot);
    });
    const after = els.map((el) => el.getBoundingClientRect());
    els.forEach((el, i) => {
      const dx = before[i].left - after[i].left;
      const dy = before[i].top - after[i].top;
      el.classList.remove("swapping");
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
    });
    void boardEl.offsetWidth;
    requestAnimationFrame(() => {
      els.forEach((el) => {
        el.classList.add("swapping", "just-swapped");
        el.style.transform = "";
      });
    });
    clearTimeout(swapTimer);
    swapTimer = setTimeout(() => els.forEach((el) => el.classList.remove("swapping", "just-swapped")), 950);
  }

  let windBannerUntil = 0;
  const MISS_LINES = ["Not quite yet!", "Almost! Keep looking.", "Try another pair!"];
  const GLOW_LINES = ["Look for the glow!", "Its partner is glowing!", "See the glow? That's its partner!"];

  function handle(events) {
    let lastFlip = null;
    for (const ev of events) {
      if (ev.type === "peek-end") {
        sfx.tap();
        syncCards();
        say(bubble, stage.rule, { speakText: false });
        const down = facedown();
        if (down.length) coach?.tip("flip", vary("tip-flip", ["Tap a card to turn it over!", "Tap any card to see who is hiding!"]), cardSpot(down[Math.floor(down.length / 2)].id));
      } else if (ev.type === "flip") {
        sfx.tap(); coach?.done("flip");
        syncCards();
        lastFlip = ev.card;
        const s = saintById(ev.card.saintId);
        // Show card info quietly during fast tapping so speech never gets cut off.
        if (g.open.length === 1) {
          const other = facedown().find((c) => c.saintId !== ev.card.saintId); // any card but its partner: the hand never gives the answer away
          if (!(other && coach?.tip("pair", vary("tip-pair", ["Now tap another card to find its partner!", "Where is its partner? Tap another card!"]), cardSpot(other.id)))) say(bubble, cardSpeech(ev.card, s), { speakText: false });
        }
      } else if (ev.type === "match") {
        const s = saintById(ev.saintId);
        coach?.done("pair");
        ev.golden ? sfx.fanfare() : sfx.win();
        syncCards();
        tracker.bump("matches", 1);
        if (ev.rush || ev.golden) tracker.bump("rushMatches", 1);
        if (ev.sharpEye) tracker.bump("sharpEyes", 1);
        const tags = [
          `+${ev.points}`,
          ev.mult > 1 ? `×${ev.mult}` : "",
          ev.golden ? "✨ FEAST RUSH!" : "",
          ev.sharpEye ? "⚡ Sharp Eye!" : "",
          ev.timeAdded ? `+${ev.timeAdded.toFixed(1)}s` : "",
        ].filter(Boolean).join(" ");
        pop(tags, cardEls.get(ev.ids[1]), `${ev.golden || ev.rush ? "good" : ev.sharpEye ? "quick" : ""} ${ev.by ?? ""}`);
        say(bubble, `<b>${esc(s.name)}!</b> ${esc(s.blurb)}`, { speakText: false });
        if (two && ev.by && !g.over) showTurn(ev.by, vary(`again-${ev.by}`, AGAIN_LINES[ev.by])); // a match keeps the turn
      } else if (ev.type === "mismatch") {
        sfx.oops(); coach?.done("pair");
        if (two && ev.turn) showTurn(ev.turn);
        syncCards();
        ev.ids.forEach((id) => {
          const el = cardEls.get(id);
          if (el) { el.classList.remove("mismatch"); void el.offsetWidth; el.classList.add("mismatch"); }
          card3d?.triggerMismatch(id);
        });
        const cardLine = lastFlip ? cardSpeech(lastFlip, saintById(lastFlip.saintId)) : "";
        if (ev.forgiven) {
          pop("☀️ Combo kept!", cardEls.get(ev.ids[1]), "good");
          say(bubble, `${esc(cardLine ? `${cardLine} — ` : "")}St. Clare kept your combo!`, { speakText: false });
        } else {
          say(bubble, `${esc(cardLine ? `${cardLine} — ` : "")}${vary("miss", MISS_LINES)}`, { speakText: false });
        }
      } else if (ev.type === "close") {
        syncCards();
      } else if (ev.type === "wind-swap") {
        sfx.whoosh();
        animateWindSwap(ev.ids);
        syncCards();
        windBannerUntil = performance.now() + 2400;
        pop("🌬️ Wind Swap!", boardEl, "quick");
      } else if (ev.type === "hint") {
        sfx.chime();
        syncCards();
        pop("🔍 Found one!", cardEls.get(ev.ids[0]), "good");
        say(bubble, `Look at the glowing cards for <b>${esc(saintById(ev.saintId).name)}</b>!`, { speakText: false });
      } else if (ev.type === "glow") {
        // the friendly glow after a few misses in a row (free: no points, no hint used)
        sfx.chime();
        syncCards();
        const cardLine = lastFlip ? cardSpeech(lastFlip, saintById(lastFlip.saintId)) : "";
        say(bubble, `${esc(cardLine ? `${cardLine} — ` : "")}✨ ${vary("glow", GLOW_LINES)}`, { speakText: false });
      } else if (ev.type === "hint-end") {
        syncCards();
      } else if (ev.type === "wave-clear") {
        sfx.chime();
        tracker.bump("boardsCleared", 1);
        pop(`🎉 Wave ${ev.wave} Clear! +${ev.bonus}${ev.flawless ? " Flawless!" : ""}`, boardEl, "good");
      } else if (ev.type === "deal") {
        renderBoard();
        pop(`Wave ${ev.wave}! 👀 Look!`, boardEl, "quick");
      } else if (ev.type === "end") {
        finish();
      }
    }
  }

  (async () => {
    say(bubble, "Getting the saint cards ready…", { speakText: false });
    const stageSaints = saintsForStage(stage.id);
    portraits = await loadPortraits(stageSaints);
    if (!alive) return;
    attachSignThumbs(portraits, stageSaints);

    // "Meet the six" first, while this stage is new to the kid (under 2 stars; never Today's Challenge or Rush)
    if (meetTheSix(stage, { daily, stars: starsOf(stage) })) {
      statusEl.textContent = "👋 Meet the saints!";
      if (hintBtn) hintBtn.disabled = true;
      await new Promise((resolve) => {
        endMeet = meetSix({ playEl: $(".match-play"), boardEl, bubble, saints: saintsForStage(stage.id), portraits, isAlive: () => alive, onPlay: resolve });
      });
      if (!alive) return;
    }

    g = newGame({ seed: daily ? dailySeed("match", dateKey) : Math.floor(Math.random() * 1e9), stage, helper, calm, players: two ? 2 : 1 });
    window.__match = { game: g, tracker, S, finish };
    card3d = new CardStage3D();
    renderBoard();
    showTurn("blue", "Blue goes first! Peek fast!");
    say(bubble, g.calm ? `Take a good look! Tap when you're ready!` : `Peek fast! ${esc(stage.name)} starts!`, { speakText: false });

    const onBoardClick = (e) => {
      const btn = e.target.closest(".mcard");
      if (!btn || btn.disabled || g.over) return;
      if (g.phase === "peek") {
        if ((g.peekTotal - g.peekLeft) >= 0.5) handle(skipPeek(g));
        return;
      }
      handle(flip(g, btn.dataset.id));
    };
    const onStatusClick = () => { if (!g.over && g.phase === "peek") handle(skipPeek(g)); };
    boardEl.addEventListener("click", onBoardClick);
    statusEl.addEventListener("click", onStatusClick);
    const onHintClick = () => { if (!g.over) { handle(useHint(g)); if (hintBtn) hintBtn.disabled = g.hintUsedThisWave; } };
    hintBtn?.addEventListener("click", onHintClick);
    const onResize = () => fitBoard(boardEl);
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    const ro = typeof ResizeObserver !== "undefined" && boardEl.parentElement ? new ResizeObserver(onResize) : null;
    ro?.observe(boardEl.parentElement);
    stopListeners = () => {
      boardEl.removeEventListener("click", onBoardClick);
      statusEl.removeEventListener("click", onStatusClick);
      hintBtn?.removeEventListener("click", onHintClick);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      ro?.disconnect();
      clearTimeout(swapTimer);
    };

    const nextIdleCard = () => {
      if (ended || !alive || !g || g.over || g.phase !== "play" || coach?.active) return null;
      const down = facedown();
      if (!down.length) return null;
      const firstOpen = g.open.length === 1 ? (typeof g.open[0] === "string" ? cardById(g, g.open[0]) : g.open[0]) : null;
      const safe = firstOpen ? down.filter((c) => c.saintId !== firstOpen.saintId) : down;
      const pool = safe.length ? safe : down;
      return cardEls.get(pool[Math.floor(pool.length / 2)].id) ?? null;
    };
    idleHand = pointTo(nextIdleCard, { host: boardEl, wait: 3500 });

    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now();
    const frame = (now) => {
      if (!alive || ended) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      handle(tick(g, dt));
      if (ended || g.over) return;

      const secs = Math.ceil(timeLeft(g));
      $("[data-wave]").textContent = `${daily ? "📅 " : ""}${stage.icon} Wave ${g.wave}${g.calm ? ` / ${CALM_WAVES}` : ""}`;
      $("[data-clock]").textContent = g.calm ? "🕊️ Calm" : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
      $("[data-clock]").closest(".clock")?.classList.toggle("urgent", !g.calm && secs <= 10);
      $("[data-score]").textContent = Math.round(g.score);
      const mult = multOf(g);
      $("[data-combo]").textContent = mult > 1 ? `×${mult}` : "";
      $("[data-combobar]").style.width = `${Math.max(0, Math.min(100, (g.comboLeft / g.comboWindow) * 100))}%`;

      if (!reduceMotion.matches) {
        const sec = now / 1000;
        card3d?.animatePortraits(g, portraits, sec);
        for (const c of g.cards) {
          if ((!c.faceUp && !c.matched) || c.kind !== "saint") continue;
          const p = portraits.get(c.saintId);
          if (!p || p.frames.length < 2) continue;
          const k = Math.floor(sec * p.fps) % p.frames.length;
          const img = cardEls.get(c.id)?.querySelector(".saint-vox");
          if (img && img.dataset.frame !== String(k)) {
            img.dataset.frame = String(k);
            img.src = p.frames[k];
          }
        }
      }

      boardEl.classList.toggle("peeking", g.phase === "peek");
      boardEl.classList.toggle("feast-rush", g.rushLeft > 0);
      if (hintBtn) hintBtn.disabled = g.phase !== "play" || g.hintUsedThisWave;

      if (g.phase === "peek") statusEl.textContent = `👀 Look! ${Math.max(0, g.peekLeft).toFixed(1)}s · Tap to start`;
      else if (g.rushLeft > 0) statusEl.textContent = `✨ FEAST RUSH 2× points! ${g.rushLeft.toFixed(1)}s`;
      else if (now < windBannerUntil) statusEl.textContent = "🌬️ Wind Swap! Spot the moved cards!";
      else if (g.calm) statusEl.textContent = "Match every saint & sign — take your time!";
      else statusEl.textContent = g.swapInterval ? "Match saints & signs — watch for wind swaps!" : "Match the saints fast to keep your combo!";
      statusEl.className = `status-pill${g.phase === "peek" ? " peek" : g.rushLeft > 0 ? " rush" : now < windBannerUntil ? " wind" : ""}`;

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  })();

  return () => { alive = false; endMeet(); coach?.stop(); idleHand?.stop(); cancelAnimationFrame(raf); stopListeners(); card3d?.destroy(); };
}

// "Meet the six": before a stage the kid hasn't learned yet, its six saints and their signs, each read aloud in turn
// ("St. Peter: the keys", from saints.js meetLine). Tap a saint to hear it again; "Let's play!" (or Skip) starts the
// round right here, no reload. Returns a function that ends it (also used when the kid leaves the page).
const MEET_HI = ["Meet the six saints and their signs!", "Here are six saints and their signs!", "Say hello to six saints and their signs!"];
const MEET_GO = ["Ready? Tap Let's play!", "When you're ready, tap Let's play!", "Now tap Let's play!"];

function meetSix({ playEl, boardEl, bubble, saints, portraits, isAlive, onPlay }) {
  const el = document.createElement("div");
  el.className = "meet";
  el.innerHTML = `
    <h2 class="meet-title">👋 Meet the six!</h2>
    <div class="meet-grid">
      ${saints.map((s, i) => {
        const pic = portraits.get(s.id)?.frames?.[0]; // the saint's portrait when it loaded, else the sign as on a card
        return `<button type="button" class="meet-tile" data-meet="${i}" style="--card-bg:${esc(s.cardBg)}" aria-label="${esc(meetLine(s))}">
          ${pic ? `<img class="saint-vox" src="${pic}" alt="" draggable="false">` : `<span class="symbol-medallion" aria-hidden="true">${s.symbol}</span>`}
          <b class="meet-name">${esc(s.short)}</b>
          <span class="meet-sign">${portraits.get(s.id)?.signUrl ? `<img class="meet-sign-vox" src="${portraits.get(s.id).signUrl}" alt="" draggable="false">` : `<span aria-hidden="true">${s.symbol}</span>`} ${esc(s.symbolLabel)}</span>
        </button>`;
      }).join("")}
    </div>
    <div class="meet-go">
      <button type="button" class="btn big primary" data-meet-play>▶ Let's play!<span class="meet-cd" data-meet-cd></span><span class="meet-fill" aria-hidden="true"></span></button>
      <button type="button" class="btn small ghosty" data-meet-skip>Skip</button>
    </div>`;
  (boardEl.closest(".board-wrap") ?? boardEl).before(el);
  playEl.classList.add("meeting");

  const tiles = [...el.querySelectorAll("[data-meet]")];
  const cdEl = el.querySelector("[data-meet-cd]");
  const fillEl = el.querySelector(".meet-fill");
  let over = false, touched = false, autoTimer = 0;
  const lightTile = (i) => tiles.forEach((t, k) => t.classList.toggle("speaking", k === i));
  const tell = (text) => { say(bubble, esc(text), { speakText: false }); return speak(text); };
  const read = (i) => { lightTile(i); return tell(meetLine(saints[i])); };
  const stopAuto = () => {
    clearInterval(autoTimer);
    autoTimer = 0;
    if (cdEl) cdEl.textContent = "";
    if (fillEl) fillEl.style.width = "0%";
  };
  const end = () => {
    if (over) return;
    over = true;
    stopAuto();
    stop({ count: false });
    el.remove();
    playEl.classList.remove("meeting");
    onPlay();
  };
  const startAutoPlay = (ms = 5000) => {
    stopAuto();
    if (over || !isAlive()) return;
    const t0 = Date.now();
    const step = () => {
      if (over || !isAlive()) { stopAuto(); return; }
      const left = ms - (Date.now() - t0);
      if (left <= 0) { end(); return; }
      const secs = Math.max(1, Math.ceil(left / 1000));
      if (cdEl) cdEl.textContent = ` (${secs}s)`;
      if (fillEl) fillEl.style.width = `${Math.min(100, ((ms - left) / ms) * 100).toFixed(1)}%`;
    };
    step();
    autoTimer = setInterval(step, 200);
  };
  // a tap is the kid choosing to hear a saint, so it resets the auto-start countdown and reads that saint
  tiles.forEach((t, i) => t.addEventListener("click", () => {
    touched = true;
    stopAuto();
    stop({ count: false });
    read(i).then(() => { if (!over && isAlive()) startAutoPlay(6000); });
  }));
  el.querySelector("[data-meet-play]").addEventListener("click", end);
  el.querySelector("[data-meet-skip]").addEventListener("click", end);

  // Read them all once, one after another; a tap on a saint takes over (the kid is exploring on their own).
  const still = () => !over && !touched && isAlive();
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  async function readAll() {
    await tell(vary("meet-hi", MEET_HI));
    for (let i = 0; i < saints.length && still(); i++) await Promise.all([read(i), pause(900)]); // the pause paces it when the voice is off
    if (!still()) return;
    lightTile(-1);
    await tell(vary("meet-go", MEET_GO));
    if (still()) startAutoPlay(5000);
  }
  readAll();
  return end;
}

installClickSounds();
jingleOnce("match", () => S.settings().sounds);
startGameMusic({ sounds: () => S.settings().sounds }); // chant tones in Chip Bell + chip band, shuffled; 🎵 in the top bar
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
