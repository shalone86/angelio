// Garden Givers: guard the monastery garden, orchard, and herbs from critters,
// harvest what the Food Bank requests, and watch the courier walk baskets down the path.
import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("garden:v1", { best: 0 });

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { pickPlay, firstVisit } from "./kit/playfirst.js";
import { todayKey, todayLabel, dailySeed, dailyStage, vary } from "./kit/vary.js";
import { esc, say, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { registerGamepadHandler } from "./kit/gamepad.js";
import { cropById, pestById } from "./crops.js";
import { createHand, createHints, hintLine, tutorialStepsFor, TUTORIAL_DONE } from "./guide.js";
import { STAGES, stageById, isOpen } from "./stages.js";
import { GARDENERS, gardenerById, gardenerOpen, gardenerItems } from "./gardeners.js";
import { newGame, tick, tapSpot, tapPest, orderReward, multOf, starsFor, timeLeft, sideOfSpot, sideOfPest } from "./garden.js";
import { PLAYERS, togetherChip, wireTogetherChip, openTogetherSetup, armTogether, takeTogether, togetherCounters, togetherSummaryHtml, stageChoices, addPlayTogetherAgain } from "./kit/together.js";
import { createPlot, loadModels, MODELS } from "./plot.js";
import { STYLES, styleById } from "./styles.js";
import { createRunTracker, equippedItem, isItemOpen, getUnlockState, equipItem, renderUnlockPair, wireUnlockDock, renderFinishUnlockPick, wireFinishUnlockPick, mountUnlockReveal, clearToasts } from "./kit/unlocks.js";
import { lockPageZoom } from "./kit/no-zoom.js";
lockPageZoom({ active: () => document.body.classList.contains("garden-game") }); // a pinch during play never zooms the whole page (kit/no-zoom.js)

const app = document.getElementById("app");
const GAMES = "https://angelio.org/games/";
const route = createRouter([
  [/^$/, () => viewHome()],
  [/^menu$/, () => viewHome(true)],
  [/^play(?:\/([a-z]+))?$/, viewPlay],
  [/^grownups$/, () => viewGrownups(app, { about: `<p><b>Garden Givers</b> is a monastery garden and harvest game with
    four 45-second stages (veggie beds, the fruit orchard, herbs, and Night Vigil) plus <b>Endless Harvest</b>. Tap critters to shoo them off
    before they nibble crops, pick ripe produce matching the Food Bank orders before points decay below zero, and watch the courier
    monk carry baskets to the Food Bank wagon. In Endless Harvest, more critters arrive every 30 seconds until the eaten-produce meter fills up. Start as Brother or Sister Gardener and unlock four specialist helpers! Nothing is
    collected; best scores stay on this device.</p>` })],
], { before() { stop(); clearToasts(); FX.clearFx(); document.body.classList.remove("in-game", "garden-game"); } });

const progressId = (st) => st.progress ?? `garden-${st.id}`;
const bestKey = (st) => (st.id === "garden" ? "best" : `best-${st.id}`);
const starsOf = (st) => S.progress(progressId(st)).stars;
const starsById = (id) => starsOf(stageById(id));
let pairGardeners = null; // {blue, red}: each player's gardener picked on the "Play together" sheet (kept for "Play together again")
let pendingStyle = null;
const myGardener = () => { const g = gardenerById(S.settings().gardener); return gardenerOpen(g, starsById) ? g : GARDENERS[0]; };
const myStyle = () => equippedItem(S, STYLES, "gardenStyle", { starsById }) ?? STYLES[0];
// Tapping a style (or unlocking one) shows a little live picture of the garden in it (kit/unlocks.js showStylePreview):
// the fullest garden, your gardener, nothing to tap.
let peekArt = null;
async function previewGarden(canvas, item) {
  peekArt ??= loadModels(MODELS);
  const models = await peekArt;
  const who = myGardener(), stage = STAGES.filter((st) => !st.endless).reduce((a, b) => (b.kinds.length > a.kinds.length ? b : a));
  const g0 = newGame({ seed: 7, stage, gardener: who });
  const plot = createPlot(canvas, { models, stage: g0.stage, gardener: who, styleId: item.id });
  plot.resize({ top: 4, bottom: 4 });
  plot.sync(g0);
  let raf = 0, t0 = performance.now();
  const frame = (t) => { plot.update(Math.min(0.05, (t - t0) / 1000)); t0 = t; raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); plot.dispose(); };
}
// Tapping a gardener (open or not yet) shows them close, in the real garden, so a kid sees exactly who it is. Only their models are fetched.
async function previewGardener(canvas, item) {
  const gd = gardenerById(item.id);
  const models = await loadModels([`${gd.nun ? "nun" : "monk"}-idle`, `${gd.nun ? "nun" : "monk"}-walk`, ...(gd.opens ? [`gardener-${gd.id}-idle`, `gardener-${gd.id}-walk`] : [])]);
  const stage = STAGES.filter((st) => !st.endless).reduce((a, b) => (b.kinds.length > a.kinds.length ? b : a));
  const g0 = newGame({ seed: 7, stage, gardener: gd });
  const plot = createPlot(canvas, { models, stage: g0.stage, gardener: gd, styleId: myStyle().id, closeUp: true });
  plot.resize();
  plot.sync(g0);
  let raf = 0, t0 = performance.now();
  const frame = (t) => { plot.update(Math.min(0.05, (t - t0) / 1000)); t0 = t; raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); plot.dispose(); };
}
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="${GAMES}">🎮 All the Angelio games</a></p>`;

// the stage "Play" with no stage (#/play, the Games page's ▶ Play) starts: a new kid the first, then the next one not finished yet
const playStage = () => pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });

function viewHome(menu = false) {
  // a kid who has never played goes straight into the first stage; #/menu (the Games page's "Menu") always shows this menu
  const first = menu ? null : firstVisit(S, STAGES);
  if (first) { location.replace(`#/play/${first.id}`); return; }
  const cur = myGardener();
  if (getUnlockState(S).equipped.gardener !== cur.id) equipItem(S, "gardener", cur.id); // (the saved pick, from before the cards, shows on its card)
  const dKey = todayKey(), dStage = dailyStage(STAGES, "garden", dKey), dRec = S.dailyRecord(dKey);
  app.innerHTML = `
    <section class="home-head">
      <div class="home-title-wrap">
        <h1 class="home-title">Garden Givers</h1>
        <p class="home-sub">Guard crops &amp; deliver Food Bank baskets</p>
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
    <section class="stages stages-5">
      ${STAGES.map((st, i) => {
        const open = isOpen(i, starsOf), p = S.progress(progressId(st)), best = S.settings()[bestKey(st)] || 0;
        const req = st.after ? stageById(st.after) : STAGES[i - 1];
        const tag = st.endless ? "Endless" : "0:45";
        return open
          ? `<a class="stage card${st.night ? " night" : ""}${st.endless ? " endless" : ""}" href="#/play/${st.id}">
              <div class="stage-top"><span class="stage-icon">${st.icon}</span><span class="stage-tag">${tag}</span></div>
              <b class="stage-name">${esc(st.name)}</b>
              <span class="stage-stars">${"★".repeat(p.stars)}${"☆".repeat(3 - p.stars)}${best ? ` · ${best}` : " · Ready"}</span></a>`
          : `<div class="stage card locked" aria-disabled="true">
              <div class="stage-top"><span class="stage-icon">🔒</span><span class="stage-tag">Locked</span></div>
              <b class="stage-name">${esc(st.name)}</b>
              <span class="stage-req">2★ ${esc(req.name)}</span></div>`;
      }).join("")}
    </section>
    ${renderUnlockPair(
      { items: gardenerItems(), category: "gardener", label: "Your gardener", icon: "🧑‍🌾", kind: "who", S, starsById },
      { items: STYLES, category: "gardenStyle", label: "Your garden", icon: "🌻", kind: "where", S, starsById, surprise: true })}
    ${togetherChip()}
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  wireUnlockDock(app, { items: STYLES, category: "gardenStyle", icon: "🌻", label: "Your garden", kind: "where", S, starsById, preview: previewGarden, surprise: true });
  wireUnlockDock(app, { items: gardenerItems(), category: "gardener", label: "Your gardener", icon: "🧑‍🌾", kind: "who", S, starsById, preview: previewGardener,
    onPick: (item) => { S.setSetting("gardener", item.id); } });
  // "Play together": a small chip, a short setup, then one round for two (the next round starts solo again)
  wireTogetherChip(app, () => {
    const last = STAGES.find((st, i) => st.id === S.settings().lastStage && isOpen(i, starsOf)) ?? STAGES[0];
    // every stage (the locked ones with what opens them), and a gardener for each player (a perk only helps that player's garden)
    const mine = myGardener(), other = GARDENERS.find((gd) => gd.id !== mine.id && gardenerOpen(gd, starsById) && gd.nun !== mine.nun) ?? GARDENERS[1];
    const stUnlock = getUnlockState(S);
    openTogetherSetup({ choices: stageChoices(STAGES, (i) => isOpen(i, starsOf), (st, i) => `Get two stars in ${(st.after ? stageById(st.after) : STAGES[i - 1]).name} to open ${st.name}.`), chosen: last.id, vertical: innerHeight > innerWidth,
      characters: [
        { label: "gardener", perPlayer: true, chosen: pairGardeners ?? { blue: mine.id, red: other.id },
          choices: GARDENERS.map((gd) => ({ id: gd.id, label: `${gd.icon} ${gd.name}`, ...(gardenerOpen(gd, starsById) ? {} : { locked: `Get 3 stars in ${stageById(gd.opens.stage).name} to meet ${gd.name}.` }) })) },
        { label: "Garden Style", chosen: pendingStyle ?? myStyle().id,
          choices: STYLES.filter((st) => isItemOpen(st, { state: stUnlock, starsById })).map((st) => ({ id: st.id, label: `${st.icon} ${st.short}` })) }, // only the ones they have: the rest are surprises
      ],
      onPlay: (id, _2, [gd, styleId]) => { pairGardeners = gd; pendingStyle = styleId; armTogether(); location.hash = `#/play/${id}`; } });
  });
  speak("Pick a stage in Garden Givers!");
}

function viewPlay(stageId) {
  const daily = stageId === "daily", dateKey = todayKey();
  const two = !daily && takeTogether(); // set up on the home page; every new round starts solo again (Today's Challenge is always solo)
  const stage = daily ? dailyStage(STAGES, "garden", dateKey) : (stageId ? stageById(stageId) : playStage()), si = STAGES.indexOf(stage);
  if (!daily && !isOpen(si, starsOf)) { location.hash = "#/"; return; }
  if (!daily) S.setSetting("lastStage", stage.id);
  document.body.classList.add("in-game", "garden-game");
  const pick = (side) => { const gd = gardenerById(pairGardeners?.[side]); return pairGardeners && gardenerOpen(gd, starsById) ? gd : myGardener(); };
  const pair = two ? { blue: pick("blue"), red: pick("red") } : undefined; // each player's own gardener
  const who = two ? pair.blue : myGardener();
  const activeStyle = two && pendingStyle && isItemOpen(styleById(pendingStyle), { state: getUnlockState(S), starsById }) ? styleById(pendingStyle) : myStyle();
  const tracker = createRunTracker({ S, items: STYLES, starsById });
  const unlockedBefore = new Set(GARDENERS.filter((gd) => gardenerOpen(gd, starsById)).map((gd) => gd.id));
  const initSec = stage.endless ? 0 : (stage.length ?? 45);
  const clock0 = `${Math.floor(initSec / 60)}:${String(initSec % 60).padStart(2, "0")}`;

  app.innerHTML = `
    <section class="garden-play${stage.night ? " night" : ""}">
      <canvas class="plot" aria-label="The monastery garden: tap critters to shoo them, tap ripe produce for the Food Bank"></canvas>
      <div class="pins" data-pins></div>
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="clock" aria-label="${stage.endless ? "Time survived" : "Time left"}"><span class="clock-label">${daily ? "📅 " : ""}${stage.icon} ${esc(stage.name)}</span> <b data-clock>${clock0}</b></div>
        <div class="score"><b data-score>0</b><span data-combo class="streak"></span></div>
        <button class="icon-btn" data-help aria-label="How to play" title="How to play">❓</button>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      ${stage.endless ? `<div class="eaten-meter" data-eaten aria-label="Produce eaten (when the row fills, the stage is over)"></div>` : ""}
      <div class="orders-bar" data-orders></div>
      <div class="bubble garden-bubble" aria-live="polite"><span class="mascot" aria-hidden="true">${pair ? `${pair.blue.icon}${pair.red.icon}` : who.icon}</span><p class="say"></p></div>
      <div class="pops" aria-hidden="true"></div>
    </section>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));

  const $ = (s) => app.querySelector(s);
  const bubble = $(".garden-bubble"), canvas = $("canvas.plot"), pinsEl = $("[data-pins]"), eatenEl = $("[data-eaten]"), ordersEl = $("[data-orders]"), popsEl = $(".pops");
  let alive = true, ended = false, raf = 0, plot = null, g = null, hand = null, stopListeners = () => {};
  let paused = !S.settings().guideSeen, skipTour = false, touring = false, hintTimer = 0;
  const hints = createHints();
  const hintsBy = two ? { blue: createHints(), red: createHints() } : null; // one set of idle timers per player
  const hintsOf = (p) => (two ? hintsBy[p] : hints);
  let hintSide = null, counters = null;
  const syncCounters = () => {
    if (!counters || !g) return;
    for (const p of ["blue", "red"]) {
      counters.set(p, stage.vigil ? g.by[p].shooed : g.by[p].delivered);
      counters.extra(p, stage.vigil ? "" : `🐛 ${g.by[p].shooed}`);
    }
  };

  function finish() {
    if (ended || !alive) return;
    ended = true;
    tracker.bump("rounds", 1);
    if (two) tracker.bump("together", 1);
    cancelAnimationFrame(raf);
    plot?.dispose();
    plot = null;
    stopListeners();
    const cl = $("[data-clock]");
    if (cl) {
      const finSec = stage.endless ? Math.floor(g.t) : 0;
      cl.textContent = `${Math.floor(finSec / 60)}:${String(finSec % 60).padStart(2, "0")}`;
    }
    document.body.classList.remove("garden-game");
    const score = Math.round(g.score);
    const stars = starsFor(g);
    const next = STAGES[si + 1];
    let newBest, beatBest = false, bestLine, opens = !daily && next && isOpen(si + 1, (s) => (s.id === stage.id ? Math.max(stars, starsOf(s)) : starsOf(s)));
    if (daily) {
      const dr = S.saveDaily(dateKey, score, stars);
      newBest = dr.newBest;
      bestLine = `<p class="final-score">📅 Today (${esc(todayLabel())}) · <b>${score}</b>${dr.newBest ? " · new daily best!" : ` · today's best: ${dr.best}`}</p>`;
    } else {
      const bk = two ? `${bestKey(stage)}-2p` : bestKey(stage); // a round for two keeps its own best
      const old = S.settings()[bk] || 0;
      const best = Math.max(old, score);
      newBest = score > old;
      beatBest = newBest && old > 0; // bonus bells only for beating a best you had
      S.setSetting(bk, best);
      bestLine = `<p class="final-score">You scored <b>${score}</b>${newBest ? " · a new best!" : ` · best: ${best}`}</p>`;
    }
    showFinish(app, {
      id: daily ? `daily-${dateKey}` : progressId(stage),
      stars,
      mistakes: g.wrong,
      byStars: true,
      newBest: beatBest,
      title: daily ? (newBest ? "New daily best!" : "Today's Challenge!") : newBest ? "A new best!" : stage.endless ? "What a harvest!" : stage.vigil ? "Dawn is here!" : "Harvest blessed!",
      done: `You scored ${score}.`,
      again: daily ? "#/play/daily" : `#/play/${stage.id}`,
      onAgain: route,
      next: opens ? { href: `#/play/${next.id}`, label: `${next.icon} ${next.name}` } : null,
    });
    if (two) {
      const need = stars < 3 ? `${g.stage.star3} for three stars` : "";
      const cheer = vary("tg-cheer", ["What a team!", "Hooray for teamwork!", "Two gardeners, one Food Bank!", "Well done, both of you!", "You two make a great team!", "Fantastic, together!"]);
      const sum = stage.vigil
        ? togetherSummaryHtml({ blue: g.by.blue.shooed, red: g.by.red.shooed }, { verb: "shooed", thing: "critter", cheer, score, stars, need })
        : togetherSummaryHtml({ blue: g.by.blue.delivered, red: g.by.red.delivered }, { verb: "filled", thing: "basket", cheer, score, stars, need });
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend", sum.html);
      addPlayTogetherAgain(app, { onAgain: route });
      whenQuiet().then(() => { if (alive) speak(sum.spoken); }); // after the sticker line, not over it
    }
    const fresh = GARDENERS.filter((gd) => gardenerOpen(gd, starsById) && !unlockedBefore.has(gd.id));
    if (fresh.length) {
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend",
        `<p class="finish-unlock">🎉 ${fresh.map((gd) => `<b>${esc(gd.name)}</b>`).join(" and ")} can garden with you now!</p>`);
    }
    const openGardeners = GARDENERS.filter((gd) => gardenerOpen(gd, starsById)), pickedId = myGardener().id;
    if (!two) app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `
      <div class="finish-pick">
        <p class="finish-pick-label">Pick your gardener for next time:</p>
        <div class="finish-picks">
          ${openGardeners.map((gd) => `<button type="button" class="pick-chip${gd.id === pickedId ? " picked" : ""}" data-pick="${gd.id}" aria-pressed="${gd.id === pickedId}"><span>${gd.icon}</span><b>${esc(gd.name)}</b>${!unlockedBefore.has(gd.id) ? `<span class="pick-new">✨ New!</span>` : ""}</button>`).join("")}
        </div>
      </div>`);
    app.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
      const gd = gardenerById(b.dataset.pick);
      S.setSetting("gardener", gd.id);
      app.querySelectorAll("[data-pick]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", String(on)); });
      sfx.select();
      speak(gd.say);
    }));
    app.querySelector(".finish h1")?.insertAdjacentHTML("afterend",
      `${bestLine}
       <p class="muted">${stage.endless ? `kept the garden ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, "0")} · Wave ${g.wave} · ` : ""}${stage.vigil ? `${g.shooed} critters shooed · ${g.eaten} nibbled · best combo ${g.bestStreak}` : `${g.delivered} baskets delivered · ${g.shooed + g.autoShooed} critters shooed · ${g.eaten} nibbled`}${stars < 3 ? ` · ${g.stage.star3} for three stars` : ""}</p>`);
    tracker.checkNow({ starsById });
    const freshStyles = tracker.takeFresh();
    const freshStyleIds = new Set(freshStyles.map((x) => x.id));
    let stylePickCtl = null;
    if (!two) {
      const stylePickHtml = renderFinishUnlockPick({ items: STYLES, category: "gardenStyle", icon: "🌻", label: "Pick your Garden Style for next time", S, starsById, freshIds: freshStyleIds, max: 4 });
      if (stylePickHtml) {
        const finishPicks = app.querySelectorAll(".finish .finish-pick");
        const anchor = finishPicks[finishPicks.length - 1] ?? app.querySelector(".finish .row.center");
        anchor?.insertAdjacentHTML("afterend", stylePickHtml);
        stylePickCtl = wireFinishUnlockPick(app, { items: STYLES, category: "gardenStyle", icon: "🌻", label: "Garden Style & Outfit", S, starsById, preview: previewGarden, surprise: true });
      }
    }
    if (freshStyles.length) {
      mountUnlockReveal(app, { items: freshStyles, S, category: "gardenStyle", preview: previewGarden, onEquip: (item) => stylePickCtl?.sync?.(item.id) });
    }
    const all = app.querySelector('.finish .finish-links a[href="https://angelio.org/"]');
    if (all) all.href = GAMES;
  }

  const pop = (text, pt, cls = "") => {
    const el = document.createElement("div");
    el.className = `pop ${cls}`;
    el.textContent = text;
    el.style.left = `${pt?.x ?? window.innerWidth / 2}px`;
    el.style.top = `${(pt?.y ?? window.innerHeight * 0.45) - 18}px`;
    popsEl.append(el);
    setTimeout(() => el.remove(), 1150);
  };

  function handle(events) {
    for (const ev of events) {
      const mine = two ? ev.player : undefined, tint = two && ev.player ? ev.player : "";
      const ownHint = !two || !hintSide || hintSide === ev.player; // two players: only the player the hand points at puts it away
      if (ev.type === "shoo" || ev.type === "shoo-hit") { hintsOf(mine)?.noted("bug"); if (hand?.visible && !touring && ownHint) hideHint(); }
      if (ev.type === "pick") { hintsOf(mine)?.noted("fruit"); if (hand?.visible && !touring && ownHint) hideHint(); }
      if (ev.type === "shoo") {
        tracker.bump("shooed", 1);
        if (ev.quick) tracker.bump("quick", 1);
        if (ev.pest?.type === "squirrel" || ev.pest?.type === "raccoon") tracker.bump("tough", 1);
        sfx.tap();
        plot.shoo(ev.pest.id);
        if (ev.spot) plot.focusSpot(ev.spot.id);
        pop(`+${ev.points}${ev.mult > 1 ? ` ×${ev.mult}` : ""}`, plot.spotTop(ev.spot?.id), `${ev.quick ? "quick" : ""} ${tint}`);
      } else if (ev.type === "shoo-hit") {
        sfx.bonk();
        plot.nudgePest(ev.pest.id);
        if (ev.spot) plot.focusSpot(ev.spot.id);
        pop("Tap again! 👆", plot.spotTop(ev.spot?.id), `quick ${tint}`);
      } else if (ev.type === "auto-shoo") {
        tracker.bump("shooed", 1);
        sfx.chime();
        plot.swingNet(ev.spot?.side, ev.spot);
        plot.shoo(ev.pest.id);
        pop(`+${ev.points} 🪲`, plot.spotTop(ev.spot?.id), "quick");
      } else if (ev.type === "ripen") {
        plot.ripened(ev.spot.id);
      } else if (ev.type === "eat") {
        sfx.oops();
        pop(`${ev.pest.emoji} Nibbled!`, plot.spotTop(ev.spot?.id), "oops");
        say(bubble, `Oh! The ${esc(ev.pest.name.toLowerCase())} got the ${esc(cropById(ev.spot?.crop).name.toLowerCase())}!`, { speakText: false });
      } else if (ev.type === "pick") {
        tracker.bump("picked", ev.count ?? 1);
        sfx.pop();
        plot.focusSpot(ev.spot.id);
        if (ev.count > 1) plot.hopFruit(ev.spot.id, ev.count);
        const c = cropById(ev.spot.crop);
        pop(`${ev.count > 1 ? `${ev.count}× ` : ""}${c.emoji}`, plot.spotTop(ev.spot.id), tint);
      } else if (ev.type === "deliver") {
        tracker.bump("delivered", 1);
        sfx.win();
        plot.deliver(ev.order.items.map((x) => x.crop), ev.player);
        pop(`🧺 Delivered! +${ev.reward}`, two ? plot.cartTop() : plot.screenOf(20, 7, -2.5), "good");
        say(bubble, two ? vary("tg-basket", ["Another basket for the Food Bank. Great teamwork!", "A full basket! You two are a good team!", "Hooray, the basket is on its way!"]) : ev.late ? "Basket delivered! Try delivering before the Food Bank waits too long." : "Courier monk is walking the basket to the Food Bank!", { speakText: false });
      } else if (ev.type === "wrong-crop") {
        sfx.oops();
        pop("Not needed!", plot.spotTop(ev.spot.id), "oops");
        say(bubble, `Nobody ordered ${esc(cropById(ev.spot.crop).name.toLowerCase())} right now — check the Food Bank cards!`, { speakText: false });
      } else if (ev.type === "order-late") {
        sfx.away();
      } else if (ev.type === "guard-bonus") {
        sfx.chime();
        pop(`🌙 +${ev.points} (${ev.intact}/${ev.total} safe)`, two ? plot.cartTop() : plot.screenOf(0, 6, -4), "good");
      } else if (ev.type === "wave") {
        sfx.whoosh();
        pop(`🐛 Wave ${ev.wave}! More critters!`, two ? plot.cartTop() : plot.screenOf(0, 8, -5), "oops");
        say(bubble, `Wave ${ev.wave}! More bugs and critters are swarming in!`, { speakText: false });
      } else if (ev.type === "end") {
        finish();
      }
    }
    syncCounters();
  }

  (async () => {
    say(bubble, "Opening the garden gate…", { speakText: false });
    const models = await loadModels(MODELS);
    if (!alive) return;

    const g0 = newGame({ seed: daily ? dailySeed("garden", dateKey) : Math.floor(Math.random() * 1e9), stage, gardener: who, gardeners: pair, players: two ? 2 : 1 });
    plot = createPlot(canvas, { models, stage: g0.stage, gardener: who, gardeners: pair, styleId: activeStyle.id });
    const side = matchMedia("(orientation: landscape) and (max-height: 520px)");
    const root = $(".garden-play");
    if (two) root.classList.add("two");
    const fitView = () => {
      if (!plot) return;
      const top = ($(".hud")?.offsetHeight ?? 52) + (eatenEl?.offsetHeight ? eatenEl.offsetHeight + 8 : 0) + (ordersEl.offsetHeight || 56) + 12;
      const bottom = side.matches ? 10 : (bubble.offsetHeight || 54) + 16;
      if (two) {
        const v = innerHeight > innerWidth; // room for the two counters: both under the orders (left and right), or Blue's on top and Red's at the bottom
        root.classList.toggle("v", v);
        root.style.setProperty("--tgtop", `${top - 6}px`);
        root.style.setProperty("--tgbot", `${bottom}px`);
        plot.resize({ top: top + 34, bottom: Math.max(bottom, v ? 112 : 0) + (v ? 34 : 0) }); // the bubble's text changes: leave room for three lines
      } else plot.resize({ top, bottom });
    };
    g = g0;
    // two players: the orders bar always has room for all its cards (measured with stand-ins, so the garden doesn't move when they wrap),
    // and the counters follow the orders bar and the speech bubble (only their place changes)
    let ordersWatch = null;
    if (two) {
      if (g0.stage.maxOrders > 0) {
        ordersEl.innerHTML = Array.from({ length: g0.stage.maxOrders }, () => `<div class="order-card"><div class="order-items">🍎🍎🍎</div><span class="order-pts">+25</span><span class="order-bar"><i></i></span></div>`).join("");
        ordersEl.style.minHeight = `${ordersEl.offsetHeight}px`;
        ordersEl.innerHTML = "";
      }
      if (typeof ResizeObserver !== "undefined") {
        ordersWatch = new ResizeObserver(() => {
          root.style.setProperty("--tgtop", `${($(".hud")?.offsetHeight ?? 52) + (eatenEl?.offsetHeight ? eatenEl.offsetHeight + 8 : 0) + (ordersEl.offsetHeight || 56) + 6}px`);
          root.style.setProperty("--tgbot", `${(bubble.offsetHeight || 54) + 16}px`);
        });
        ordersWatch.observe(ordersEl); ordersWatch.observe(bubble);
      }
    }
    window.__garden = { game: g, plot };
    if (two) { counters = togetherCounters(root, { top: "0px" }); }

    const spotPins = new Map(), pestPins = new Map();
    hand = createHand($(".garden-play"));
    let last = performance.now(), lastOrderHtml = "", lastEatenHtml = "";

    function syncEaten() {
      if (!eatenEl) return;
      const lim = g.stage.maxEaten ?? 10;
      const n = Math.min(g.eaten, lim);
      const html = `<span>🐛 ${n}/${lim}</span>${"<i class=on></i>".repeat(n)}${"<i></i>".repeat(lim - n)}<span class="wave-tag">Wave ${g.wave}</span>`;
      if (lastEatenHtml !== html) { eatenEl.innerHTML = html; lastEatenHtml = html; }
      eatenEl.classList.toggle("danger", n >= lim - 3);
    }

    function syncOrders() {
      if (stage.vigil) {
        const intact = g.spots.filter((s) => s.ripe).length;
        const html = `<div class="vigil-pill">🌙 Crops Safe: <b>${intact} / ${g.spots.length}</b></div>`;
        if (lastOrderHtml !== html) { ordersEl.innerHTML = html; lastOrderHtml = html; }
        return;
      }
      const needed = new Set(g.orders.flatMap((o) => o.items.filter((it) => !it.done).map((it) => it.crop)));
      const html = g.orders.map((o) => {
        const rew = orderReward(o);
        const late = o.age > o.fresh;
        const frac = late ? 0 : Math.max(0, 1 - o.age / o.fresh);
        const ptsText = rew > 0 ? `+${rew}` : rew === 0 ? "0" : `${rew}`;
        return `<div class="order-card${late ? " late" : frac < 0.35 ? " hurry" : ""}">
          <div class="order-items">${o.items.map((it) => `<span class="oi${it.done ? " done" : ""}">${cropById(it.crop).emoji}</span>`).join("")}</div>
          <span class="order-pts">${ptsText}</span>
          <span class="order-bar"><i style="width:${(frac * 100).toFixed(0)}%"></i></span>
        </div>`;
      }).join("");
      if (lastOrderHtml !== html) { ordersEl.innerHTML = html; lastOrderHtml = html; }
      return needed;
    }

    plot.sync(g);
    syncEaten();
    syncOrders();
    fitView();
    addEventListener("resize", fitView);
    syncCounters();
    // two players: say where each one plays (read aloud at the start, unless the first-game tour is about to talk)
    const introTwo = () => `${PLAYERS.blue.name} plays the ${plot.vertical ? "top" : "left"} garden with ${pair.blue.name}, ${PLAYERS.red.name} plays the ${plot.vertical ? "bottom" : "right"} garden with ${pair.red.name}. ${stage.vigil ? "Guard your crops together!" : "Fill the Food Bank orders together!"}`;
    if (two) say(bubble, introTwo(), { speakText: !paused });
    else say(bubble, stage.rule, { speakText: false });

    const onCanvasTap = (e) => {
      if (ended || g.over) return;
      if (touring) { skipTour = true; return; }
      const hit = plot.pickAt(e.clientX, e.clientY);
      const who = two ? plot.sideAt(e.clientX, e.clientY) : undefined; // the half of the screen this finger touched
      if (hit?.pestId) handle(tapPest(g, hit.pestId, who));
      else if (hit?.spotId) handle(tapSpot(g, hit.spotId, who));
    };
    canvas.addEventListener("pointerdown", onCanvasTap);

    const onPinClick = (e) => {
      if (ended || g.over) return;
      if (touring) { skipTour = true; return; }
      const b = e.target.closest("[data-pest], [data-spot]");
      if (!b) return;
      const who = two ? plot.sideAt(e.clientX, e.clientY) : undefined;
      if (b.dataset.pest) handle(tapPest(g, Number(b.dataset.pest), who));
      else if (b.dataset.spot) handle(tapSpot(g, b.dataset.spot, who));
    };
    pinsEl.addEventListener("click", onPinClick);
    const stopGp = registerGamepadHandler((cur, prev, _dt, padIdx) => {
      if (ended || g.over) return false;
      const who = two ? (padIdx === 1 ? "red" : "blue") : undefined;
      if (cur.x && !prev.x) {
        const p = g.pests.find((x) => !who || sideOfPest(g, x) === who);
        if (p) { handle(tapPest(g, p.id, who)); return true; }
        const sp = g.spots.find((x) => x.ripe && (!who || x.side === who) && !g.pests.some((z) => z.spotId === x.id));
        if (sp) handle(tapSpot(g, sp.id, who));
        return true;
      }
      return false;
    });

    stopListeners = () => {
      stopGp();
      removeEventListener("resize", fitView);
      canvas.removeEventListener("pointerdown", onCanvasTap);
      pinsEl.removeEventListener("click", onPinClick);
      helpBtn?.removeEventListener("click", onHelp);
      clearInterval(hintTimer);
      ordersWatch?.disconnect();
    };

    // The pointing hand: a tutorial for a first game (and from the ❓ button), and hints in play.
    const wait = (ms) => new Promise((r) => { const t0 = performance.now(), iv = setInterval(() => { if (skipTour || !alive || performance.now() - t0 >= ms) { clearInterval(iv); r(); } }, 60); });
    const spoke = async (line) => { say(bubble, line); await Promise.race([Promise.all([whenQuiet(), wait(1900)]), wait(7000)]); };
    // two players: the hand points into one player's garden (side), with that player's name in the line
    const spotEl = (kind, side) => {
      if (kind === "bug") { const p = g.pests.find((x) => !side || sideOfPest(g, x) === side); return p && pestPins.get(p.id); }
      const pins = [...spotPins].filter(([id]) => !side || sideOfSpot(g, id) === side).map(([, b]) => b);
      return pins.find((b) => b.classList.contains("wanted")) ?? pins[0];
    };
    function hideHint() { clearInterval(hintTimer); hand.hide(); hintSide = null; }
    function showHint(kind, side) {
      if (!spotEl(kind, side)) return;
      hintSide = side ?? null;
      hand.pointAt(() => spotEl(kind, side));
      say(bubble, side ? `${PLAYERS[side].name}! ${hintLine(kind)}` : hintLine(kind));
      clearInterval(hintTimer);
      let n = 0;
      hintTimer = setInterval(() => { if (++n > 4 || !spotEl(kind, side)) return hideHint(); hand.tap(); }, 1100);
      setTimeout(hand.tap, 700);
    }
    async function tour() {
      if (touring || ended || g.over) return;
      touring = true; skipTour = false; paused = true;
      hideHint();
      const steps = tutorialStepsFor(stage);
      let demo = null;
      // two players: each step is shown in Blue's garden, then in Red's
      const turns = two ? steps.flatMap((step) => ["blue", "red"].map((side) => ({ step, side }))) : steps.map((step) => ({ step, side: undefined }));
      for (const { step, side } of turns) {
        if (skipTour || !alive) break;
        const mine = (x) => !side || x.side === side;
        const line = !two ? step.line : side === "blue" ? `Blue, ${step.line[0].toLowerCase()}${step.line.slice(1)}` : `Red, your turn! ${step.line}`;
        if (step.id === "bug") {
          const def = pestById(stage.pests.find((id) => pestById(id).isBug) ?? stage.pests[0]);
          const busy = new Set(g.pests.map((x) => x.spotId));
          const sp = g.spots.find((x) => mine(x) && !busy.has(x.id) && def.targets.includes(x.kind)) ?? g.spots.find((x) => mine(x) && !busy.has(x.id)) ?? g.spots[0];
          demo = { id: ++g.pestIds, type: def.id, name: def.name, emoji: def.emoji, isBug: def.isBug, points: def.points, hp: 1, maxHp: 1, spotId: sp.id, x: sp.x, z: sp.z, age: 0, left: 99, max: 99 };
          g.pests.push(demo);
          await wait(700);
          if (!alive) break;
          const id = demo.id;
          hand.pointAt(() => pestPins.get(id));
          await wait(900);
          if (!alive) break;
          await spoke(line);
          if (skipTour || !alive) break;
          hand.tap(); await wait(450);
          if (!alive || !plot) break;
          sfx.tap(); plot.shoo(id); pop("+5", plot.spotTop(sp.id), side ?? "");
          g.pests = g.pests.filter((x) => x.id !== id); demo = null;
          await wait(700);
          if (!alive) break;
        } else {
          const need = new Set(g.orders.flatMap((o) => o.items.filter((it) => !it.done).map((it) => it.crop)));
          const busy = new Set(g.pests.map((x) => x.spotId));
          const sp = g.spots.find((x) => mine(x) && x.ripe && !busy.has(x.id) && need.has(x.crop)) ?? g.spots.find((x) => mine(x) && x.ripe && !busy.has(x.id));
          if (!sp) continue;
          hand.pointAt(() => spotPins.get(sp.id));
          await wait(900);
          if (!alive) break;
          await spoke(line);
          if (skipTour || !alive) break;
          hand.tap(); await wait(450);
          if (!alive || !plot) break;
          sfx.pop(); plot.focusSpot(sp.id); pop(cropById(sp.crop).emoji, plot.spotTop(sp.id), side ?? "");
          await wait(700);
          if (!alive) break;
        }
      }
      if (demo) { g.pests = g.pests.filter((x) => x.id !== demo.id); }
      hand.hide();
      if (!alive) { touring = false; return; } // the child left mid-tour: show it again next time
      if (!skipTour) { say(bubble, vary("tour-done", TUTORIAL_DONE)); await Promise.race([whenQuiet(), wait(3000)]); }
      if (!alive) { touring = false; return; }
      S.setSetting("guideSeen", true); // finished or skipped
      touring = false; skipTour = false; paused = false;
      if (alive) say(bubble, two ? introTwo() : stage.rule, { speakText: false });
    }
    const onHelp = () => { if (!ended && !touring) tour(); };
    const helpBtn = $("[data-help]");
    helpBtn?.addEventListener("click", onHelp);
    if (paused) tour();

    function syncPins(needed) {
      const seenSpot = new Set();
      for (const s of g.spots) {
        const hasPest = g.pests.some((p) => p.spotId === s.id);
        if (hasPest || stage.vigil || !s.ripe) continue;
        const pt = plot.spotTop(s.id);
        if (!pt) continue;
        seenSpot.add(s.id);
        let btn = spotPins.get(s.id);
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "gpin crop";
          btn.dataset.spot = s.id;
          btn.textContent = cropById(s.crop).emoji;
          btn.setAttribute("aria-label", `Pick ${cropById(s.crop).name}`);
          pinsEl.append(btn);
          spotPins.set(s.id, btn);
        }
        btn.classList.toggle("wanted", needed?.has(s.crop));
        btn.style.left = `${pt.x}px`;
        btn.style.top = `${pt.y}px`;
      }
      for (const [id, b] of spotPins) if (!seenSpot.has(id)) { b.remove(); spotPins.delete(id); }

      const seenPest = new Set();
      for (const p of g.pests) {
        const pt = plot.pestTop(p);
        if (!pt) continue;
        seenPest.add(p.id);
        let btn = pestPins.get(p.id);
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "gpin pest";
          btn.dataset.pest = String(p.id);
          btn.innerHTML = `<span class="phead"><span>${p.emoji}</span>${p.hp > 1 ? `<span class="ptaps">×${p.hp}</span>` : ""}</span><span class="pbar"><i></i></span>`;
          pinsEl.append(btn);
          pestPins.set(p.id, btn);
        }
        const tapsEl = btn.querySelector(".ptaps");
        if (p.hp > 1) {
          if (tapsEl) tapsEl.textContent = `×${p.hp}`;
          else btn.querySelector(".phead")?.insertAdjacentHTML("beforeend", `<span class="ptaps">×${p.hp}</span>`);
        } else if (tapsEl) {
          tapsEl.remove();
        }
        btn.setAttribute("aria-label", p.hp > 1 ? `Shoo ${p.name} (${p.hp} taps left)` : `Shoo ${p.name}`);
        const f = Math.max(0, p.left / p.max);
        btn.querySelector("i").style.width = `${(f * 100).toFixed(0)}%`;
        btn.classList.toggle("urgent", f < 0.35);
        btn.classList.toggle("tough", p.hp > 1);
        btn.style.left = `${pt.x}px`;
        btn.style.top = `${pt.y}px`;
      }
      for (const [id, b] of pestPins) if (!seenPest.has(id)) { b.remove(); pestPins.delete(id); }
    }

    const frame = (now) => {
      if (!alive || ended) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!paused) handle(tick(g, dt));
      if (ended || g.over) return;

      plot.sync(g);
      plot.update(dt);
      const secs = stage.endless ? Math.floor(g.t) : Math.ceil(timeLeft(g));
      $("[data-clock]").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
      $("[data-score]").textContent = Math.round(g.score);
      const m = multOf(g);
      $("[data-combo]").textContent = m > 1 ? `×${m}` : "";
      syncEaten();
      const needed = syncOrders();
      syncPins(needed);
      hand.follow();
      if (!paused && !touring && !hand.visible) {
        const idleHint = (side) => {
          const mine = (x) => !side || x.side === side;
          const wanted = !!needed && g.spots.some((x) => mine(x) && x.ripe && needed.has(x.crop) && !g.pests.some((p) => p.spotId === x.id));
          const kind = (side ? hintsBy[side] : hints).tick(dt, { wanted, pests: g.pests.filter((p) => !side || sideOfPest(g, p) === side).length });
          if (kind) showHint(kind, side);
          return !!kind;
        };
        if (two) { if (!idleHint("blue")) idleHint("red"); } else idleHint();
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  })();

  return () => { alive = false; cancelAnimationFrame(raf); plot?.dispose(); plot = null; stopListeners(); };
}

installClickSounds();
jingleOnce("garden", () => S.settings().sounds);
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
