// Saints Match, "Race" (two players): two identical small boards, one for Blue and one for Red, each flipped on its own.
// Side by side on a wide screen, stacked on a tall one. Each board is its own one-wave game (match.js `single`) dealt from the
// same seed, so both kids get the very same cards. No clock and no ranking: whoever finishes first gets a cheer for both, and
// the other keeps going to the end (kindly: "Red, you're almost there!").
import * as S from "./kit/store.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import { vary } from "./kit/vary.js";
import { esc, say, showFinish, wireVoiceToggle } from "./kit/ui.js";
import { PLAYERS, togetherSummaryHtml, addPlayTogetherAgain } from "./kit/together.js";
import { saintById, saintsForStage } from "./saints.js";
import { TABLES } from "./tables.js";
import { designItems } from "./designs.js";
import { createRunTracker, mountUnlockReveal } from "./kit/unlocks.js";
import { newGame, tick, flip } from "./match.js";
import { loadPortraits } from "./portraits.js";
import { CardStage3D, attachSignThumbs } from "./card3d.js";
import { renderBoardCards, syncBoardCards, cardSpeech, animatePortraits, fitBoard } from "./board.js";
import { helperFace } from "./helpers.js";

const GAMES = "https://angelio.org/games/";
export const RACE_WAVE = 2; // six pairs on every stage
export const RACE_MISSES = 9;
const FIRST = ["{A} finished first! Hooray for {A}!", "{A} did it first! Well done, {A}!", "All of {A}'s pairs are found! Great job, {A}!"];
const KEEP_GOING = ["{B}, you're almost there!", "Keep going, {B}, you can do it!", "{B}, take your time. You've got this!"];
const CHEERS = ["Great racing, both of you!", "What a team of sharp eyes!", "Two fine memories!", "Well done, both of you!"];
const START = ["Race! Blue plays one board, Red plays the other. Peek fast!", "Ready, set, match! Blue and Red each have their own board."];

export function playRace({ app, stage, helper, design = { id: "classic" }, table = { id: "parchment" }, route }) {
  document.body.classList.add("in-game", "match-game");
  const quiet = { ...helper, noSwap: true, hint: false, forgivePerWave: 0 }; // no wind swaps or hints: a calm, fair race
  const tracker = createRunTracker({ S, items: [...TABLES, ...designItems()] });
  app.innerHTML = `
    <section class="match-play race-play" data-table="${esc(table.id)}">
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="clock"><span class="clock-label">${stage.icon} Race</span> <b>🏁</b></div>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="status-strip"><div class="status-pill" data-status>Get ready…</div></div>
      <div class="race" data-race>
        ${["blue", "red"].map((id) => `<div class="lane ${id}" data-lane="${id}">
          <div class="lane-head ${id}"><span>${PLAYERS[id].dot} ${PLAYERS[id].name}</span><b data-n>0</b><span class="lane-of" data-of></span><span class="lane-done" data-done hidden>✅ Done!</span></div>
          <div class="board-wrap"><div class="board" data-board></div></div>
        </div>`).join("")}
      </div>
      <div class="bubble match-bubble" aria-live="polite"><span class="mascot" aria-hidden="true">${helperFace(helper)}</span><p class="say"></p></div>
      <div class="pops" aria-hidden="true"></div>
    </section>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const $ = (s) => app.querySelector(s);
  const bubble = $(".match-bubble"), popsEl = $(".pops"), statusEl = $("[data-status]");
  let alive = true, ended = false, raf = 0, portraits = new Map(), card3d = null;
  const lanes = [];
  const unsubs = [];

  const pop = (text, el, cls = "") => {
    const r = (el ?? $("[data-race]")).getBoundingClientRect();
    const d = document.createElement("div");
    d.className = `pop ${cls}`;
    d.textContent = text;
    d.style.left = `${r.left + r.width / 2}px`;
    d.style.top = `${r.top + Math.min(r.height * 0.4, 48)}px`;
    popsEl.append(d);
    setTimeout(() => d.remove(), 1200);
  };
  const line = (tpl, a, b) => tpl.replace(/\{A\}/g, a).replace(/\{B\}/g, b);

  function finish() {
    if (ended || !alive) return;
    ended = true;
    cancelAnimationFrame(raf);
    unsubs.forEach((f) => f());
    card3d?.destroy();
    card3d = null;
    document.body.classList.remove("match-game");
    const [b, r] = lanes;
    const pairs = b.g.cards.length / 2;
    const misses = b.g.wrong + r.g.wrong;
    const stars = misses <= RACE_MISSES ? 3 : 2; // (two boards of six pairs: both together may miss this many and still earn 3 stars; it was 6)
    showFinish(app, {
      id: `race-${stage.id}`, stars, mistakes: misses, byStars: true,
      title: "You both did it!", done: `Blue and Red each found all ${pairs} pairs.`,
      again: `#/play/${stage.id}`, onAgain: route, next: null,
    });
    const first = lanes.find((l) => l.doneAt === 1);
    const sum = togetherSummaryHtml({ blue: pairs, red: pairs }, { verb: "found", thing: "pair", cheer: vary("race-cheer", CHEERS), score: Math.round(b.g.score + r.g.score), stars, need: stars < 3 ? `${RACE_MISSES} misses or fewer for 3★ (you had ${misses})` : "" });
    $(".finish h1")?.insertAdjacentHTML("afterend", `${sum.html}<p class="muted">🏁 ${first ? `${first.name} finished first, and ` : ""}${first ? lanes.find((l) => l !== first).name : "Both"} was right behind!</p>`);
    addPlayTogetherAgain(app, { onAgain: route });
    const freshTables = tracker.takeFresh();
    if (freshTables.length) mountUnlockReveal(app, { items: freshTables, S, category: "table" });
    whenQuiet().then(() => { if (alive && $(".tg-sum")) speak(`Blue and Red both found every pair! ${sum.spoken}`); });
    const all = $('.finish .finish-links a[href="https://angelio.org/"]'); if (all) all.href = GAMES;
  }

  function laneDone(lane) {
    lane.doneAt = lanes.filter((l) => l.doneAt).length + 1;
    lane.el.querySelector("[data-done]").hidden = false;
    lane.el.classList.add("done");
    sfx.fanfare();
    const other = lanes.find((l) => l !== lane);
    if (lane.doneAt === 1) {
      const t = `${line(vary("race-first", FIRST), lane.name, other.name)} ${line(vary("race-keep", KEEP_GOING), lane.name, other.name)}`;
      say(bubble, esc(t), { speakText: true });
      pop(`🏁 ${lane.name} finished!`, lane.boardEl, `good ${lane.id}`);
    } else finish();
  }

  const cardTilt = design.id === "classic" ? 0 : 8;
  function handle(lane, events) {
    const { id, g, cardEls } = lane;
    for (const ev of events) {
      if (ev.type === "peek-end") { sfx.tap(); syncBoardCards(g, cardEls); card3d?.syncBoard(g, cardEls, portraits, { designKey: design.id, maxTilt: cardTilt, keyPrefix: id }); }
      else if (ev.type === "flip") { sfx.tap(); syncBoardCards(g, cardEls); card3d?.syncBoard(g, cardEls, portraits, { designKey: design.id, maxTilt: cardTilt, keyPrefix: id }); }
      else if (ev.type === "match") {
        sfx.win(); syncBoardCards(g, cardEls); card3d?.syncBoard(g, cardEls, portraits, { designKey: design.id, maxTilt: cardTilt, keyPrefix: id });
        tracker.bump("matches", 1);
        pop("+1", cardEls.get(ev.ids[1]), `good ${lane.id}`);
        lane.nEl.textContent = g.matches;
        if (!g.over) say(bubble, `<b>${esc(lane.name)}:</b> ${esc(saintById(ev.saintId).name)}!`, { speakText: false });
      } else if (ev.type === "mismatch") {
        sfx.oops(); syncBoardCards(g, cardEls); card3d?.syncBoard(g, cardEls, portraits, { designKey: design.id, maxTilt: cardTilt, keyPrefix: id });
        ev.ids.forEach((cid) => { const el = cardEls.get(cid); if (el) { el.classList.remove("mismatch"); void el.offsetWidth; el.classList.add("mismatch"); } card3d?.triggerMismatch(cid, id); });
      } else if (ev.type === "close" || ev.type === "glow" || ev.type === "hint-end") { syncBoardCards(g, cardEls); card3d?.syncBoard(g, cardEls, portraits, { designKey: design.id, maxTilt: cardTilt, keyPrefix: id }); } // glow: the friendly glow after misses
      else if (ev.type === "board-done" && !lane.doneAt) { tracker.bump("boardsCleared", 1); laneDone(lane); }
    }
  }

  (async () => {
    say(bubble, "Getting the saint cards ready…", { speakText: false });
    const stageSaints = saintsForStage(stage.id);
    portraits = await loadPortraits(stageSaints);
    if (!alive) return;
    attachSignThumbs(portraits, stageSaints);
    card3d = new CardStage3D();
    const seed = Math.floor(Math.random() * 1e9);
    for (const id of ["blue", "red"]) {
      const el = $(`[data-lane="${id}"]`);
      const g = newGame({ seed, stage, helper: quiet, single: true, wave: RACE_WAVE }); // the same seed: the same cards
      const lane = { id, name: PLAYERS[id].name, el, g, boardEl: el.querySelector("[data-board]"), nEl: el.querySelector("[data-n]"), cardEls: new Map(), doneAt: 0 };
      lane.cardEls = renderBoardCards(g, lane.boardEl, portraits);
      fitBoard(lane.boardEl, { compact: true });
      if (card3d?.ready) {
        lane.boardEl.classList.add("has-3d");
        card3d.mountBoard(g, lane.cardEls, portraits, { designKey: design.id, maxTilt: cardTilt, keyPrefix: id, reset: false });
      }
      el.querySelector("[data-of]").textContent = `/ ${g.cards.length / 2}`;
      const onClick = (e) => {
        const btn = e.target.closest(".mcard");
        if (!btn || btn.disabled || g.over) return; // only this player's own board answers their taps
        handle(lane, flip(g, btn.dataset.id));
      };
      const onResize = () => fitBoard(lane.boardEl, { compact: true });
      lane.boardEl.addEventListener("click", onClick);
      window.addEventListener("resize", onResize);
      unsubs.push(() => { lane.boardEl.removeEventListener("click", onClick); window.removeEventListener("resize", onResize); });
      lanes.push(lane);
    }
    window.__matchRace = { lanes };
    say(bubble, "Peek fast!", { speakText: false });
    speak(vary("race-start", START));

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now();
    const frame = (now) => {
      if (!alive || ended) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      for (const lane of lanes) {
        if (!lane.g.over) handle(lane, tick(lane.g, dt));
        if (ended) return;
        lane.boardEl.classList.toggle("peeking", lane.g.phase === "peek");
        if (!reduce.matches) {
          animatePortraits(lane.g, lane.cardEls, portraits, now / 1000);
          card3d?.animatePortraits(lane.g, portraits, now / 1000, lane.id);
        }
      }
      const peek = lanes[0].g.phase === "peek";
      statusEl.className = `status-pill${peek ? " peek" : ""}`;
      statusEl.textContent = peek ? `👀 Look closely! ${Math.max(0, lanes[0].g.peekLeft).toFixed(1)}s` : "Match every pair on your own board!";
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  })();

  return () => { alive = false; cancelAnimationFrame(raf); unsubs.forEach((f) => f()); card3d?.destroy(); };
}
