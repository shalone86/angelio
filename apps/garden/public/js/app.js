// Garden Givers: guard the monastery garden, orchard, and herbs from critters,
// harvest what the Food Bank requests, and watch the courier walk baskets down the path.
import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("garden:v1", { best: 0 });

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { showLesson } from "./kit/lesson.js";
import { todayKey, todayLabel, dailySeed, dailyStage, vary } from "./kit/vary.js";
import { esc, say, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { cropById, pestById } from "./crops.js";
import { createHand, createHints, hintLine, tutorialStepsFor, TUTORIAL_DONE } from "./guide.js";
import { STAGES, stageById, isOpen } from "./stages.js";
import { GARDENERS, gardenerById, gardenerOpen } from "./gardeners.js";
import { newGame, tick, tapSpot, tapPest, orderReward, multOf, starsFor, timeLeft } from "./garden.js";
import { createPlot, loadModels, MODELS } from "./plot.js";

const app = document.getElementById("app");
const GAMES = "https://angelio.org/games/";
const route = createRouter([
  [/^$/, viewHome],
  [/^play(?:\/([a-z]+))?$/, viewPlay],
  [/^grownups$/, () => viewGrownups(app, { about: `<p><b>Garden Givers</b> is a monastery garden and harvest game with
    four 45-second stages (veggie beds, the fruit orchard, herbs, and Night Vigil) plus <b>Endless Harvest</b>. Tap critters to shoo them off
    before they nibble crops, pick ripe produce matching the Food Bank orders before points decay below zero, and watch the courier
    monk carry baskets to the Food Bank wagon. In Endless Harvest, more critters arrive every 30 seconds until the eaten-produce meter fills up. Start as Brother or Sister Gardener and unlock four specialist helpers! Nothing is
    collected; best scores stay on this device.</p>` })],
], { before() { stop(); FX.clearFx(); document.body.classList.remove("in-game", "garden-game"); } });

const progressId = (st) => st.progress ?? `garden-${st.id}`;
const bestKey = (st) => (st.id === "garden" ? "best" : `best-${st.id}`);
const starsOf = (st) => S.progress(progressId(st)).stars;
const starsById = (id) => starsOf(stageById(id));
const myGardener = () => { const g = gardenerById(S.settings().gardener); return gardenerOpen(g, starsById) ? g : GARDENERS[0]; };
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="${GAMES}">🎮 All the Angelio games</a></p>`;

const GARDENER_SHORT = { brother: "Brother", sister: "Sister", bugs: "Bug-Shooer", double: "Double", patient: "Patient", green: "Green Thumb" };

function viewHome() {
  const cur = myGardener();
  const dKey = todayKey(), dStage = dailyStage(STAGES, "garden", dKey), dRec = S.dailyRecord(dKey);
  app.innerHTML = `
    <section class="home-head">
      <div class="home-title-wrap">
        <h1 class="home-title">Garden Givers</h1>
        <p class="home-sub">Guard crops &amp; deliver Food Bank baskets</p>
      </div>
      <span class="demo-chip">🧪 Demo</span>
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
    <section class="char-dock" aria-label="Your Gardener">
      <div class="char-pills">
        ${GARDENERS.map((gd) => {
          const open = gardenerOpen(gd, starsById), picked = cur.id === gd.id;
          const short = GARDENER_SHORT[gd.id] ?? gd.name;
          const req = gd.opens ? `Get 2★ in ${stageById(gd.opens.stage).name} to meet ${gd.nun ? "her" : "him"}.` : "";
          return open
            ? `<button type="button" class="char-pill${picked ? " picked" : ""}" data-gd="${gd.id}" aria-pressed="${picked}"><span>${gd.icon}</span><span>${esc(short)}</span></button>`
            : `<button type="button" class="char-pill locked" data-locked="1" data-locked-name="${esc(gd.name)}" data-locked-req="${esc(req)}" title="${esc(req)}"><span>🔒</span><span>${esc(short)}</span></button>`;
        }).join("")}
      </div>
      <p class="char-perk"><b>${cur.icon} ${esc(cur.name)}:</b> ${esc(cur.blurb)}</p>
    </section>
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  const perk = app.querySelector(".char-perk");
  app.querySelectorAll("[data-gd]").forEach((b) => b.addEventListener("click", () => {
    const gd = gardenerById(b.dataset.gd);
    S.setSetting("gardener", gd.id);
    app.querySelectorAll("[data-gd]").forEach((x) => { const on = x === b; x.classList.toggle("picked", on); x.setAttribute("aria-pressed", on); });
    app.querySelectorAll(".peek-locked").forEach((x) => x.classList.remove("peek-locked"));
    if (perk) perk.innerHTML = `<b>${gd.icon} ${esc(gd.name)}:</b> ${esc(gd.blurb)}`;
    speak(gd.say);
  }));
  app.querySelectorAll("[data-locked]").forEach((b) => b.addEventListener("click", () => {
    app.querySelectorAll(".peek-locked").forEach((x) => x.classList.toggle("peek-locked", x === b));
    if (perk) perk.innerHTML = `<b>🔒 ${esc(b.dataset.lockedName)}:</b> ${esc(b.dataset.lockedReq)}`;
    speak(b.dataset.lockedReq);
  }));
  speak("Pick a stage in Garden Givers!");
}

function viewPlay(stageId) {
  const daily = stageId === "daily", dateKey = todayKey();
  const stage = daily ? dailyStage(STAGES, "garden", dateKey) : stageById(stageId ?? S.settings().lastStage), si = STAGES.indexOf(stage);
  if (!daily && !isOpen(si, starsOf)) { location.hash = "#/"; return; }
  if (!daily) S.setSetting("lastStage", stage.id);
  document.body.classList.add("in-game", "garden-game");
  const who = myGardener();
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
      <div class="bubble garden-bubble" aria-live="polite"><span class="mascot" aria-hidden="true">${who.icon}</span><p class="say"></p></div>
      <div class="pops" aria-hidden="true"></div>
      <div class="card garden-lesson" hidden></div>
    </section>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));

  const $ = (s) => app.querySelector(s);
  const bubble = $(".garden-bubble"), canvas = $("canvas.plot"), pinsEl = $("[data-pins]"), eatenEl = $("[data-eaten]"), ordersEl = $("[data-orders]"), popsEl = $(".pops");
  let alive = true, ended = false, raf = 0, plot = null, g = null, hand = null, stopListeners = () => {};
  let paused = !S.settings().guideSeen, skipTour = false, touring = false, hintTimer = 0;
  const hints = createHints();

  function finish() {
    if (ended || !alive) return;
    ended = true;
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
    let newBest, bestLine, opens = !daily && next && isOpen(si + 1, (s) => (s.id === stage.id ? Math.max(stars, starsOf(s)) : starsOf(s)));
    if (daily) {
      const dr = S.saveDaily(dateKey, score, stars);
      newBest = dr.newBest;
      bestLine = `<p class="final-score">📅 Today (${esc(todayLabel())}) · <b>${score}</b>${dr.newBest ? " · new daily best!" : ` · today's best: ${dr.best}`}</p>`;
    } else {
      const old = S.settings()[bestKey(stage)] || 0;
      const best = Math.max(old, score);
      newBest = score > old;
      S.setSetting(bestKey(stage), best);
      bestLine = `<p class="final-score">You scored <b>${score}</b>${newBest ? " · a new best!" : ` · best: ${best}`}</p>`;
    }
    showFinish(app, {
      id: daily ? `daily-${dateKey}` : progressId(stage),
      stars,
      mistakes: g.wrong,
      byStars: true,
      title: daily ? (newBest ? "New daily best!" : "Today's Challenge!") : newBest ? "A new best!" : stage.endless ? "What a harvest!" : stage.vigil ? "Dawn is here!" : "Harvest blessed!",
      done: `You scored ${score}.`,
      again: daily ? "#/play/daily" : `#/play/${stage.id}`,
      onAgain: route,
      next: opens ? { href: `#/play/${next.id}`, label: `${next.icon} ${next.name}` } : null,
    });
    const fresh = GARDENERS.filter((gd) => gardenerOpen(gd, starsById) && !unlockedBefore.has(gd.id));
    if (fresh.length) {
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend",
        `<p class="finish-unlock">🎉 ${fresh.map((gd) => `<b>${esc(gd.name)}</b>`).join(" and ")} can garden with you now!</p>`);
    }
    const openGardeners = GARDENERS.filter((gd) => gardenerOpen(gd, starsById)), pickedId = myGardener().id;
    app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `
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
       <p class="muted">${stage.endless ? `kept the garden ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, "0")} · Wave ${g.wave} · ` : ""}${stage.vigil ? `${g.shooed} critters shooed · ${g.eaten} nibbled · best combo ${g.bestStreak}` : `${g.delivered} baskets delivered · ${g.shooed + g.autoShooed} critters shooed · ${g.eaten} nibbled`}${stars < 3 ? ` · ${stage.star3} for three stars` : ""}</p>`);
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
      if (ev.type === "shoo" || ev.type === "shoo-hit") { hints.noted("bug"); if (hand?.visible && !touring) hideHint(); }
      if (ev.type === "pick") { hints.noted("fruit"); if (hand?.visible && !touring) hideHint(); }
      if (ev.type === "shoo") {
        sfx.tap();
        plot.shoo(ev.pest.id);
        if (ev.spot) plot.focusSpot(ev.spot.id);
        pop(`+${ev.points}${ev.mult > 1 ? ` ×${ev.mult}` : ""}`, plot.spotTop(ev.spot?.id), ev.quick ? "quick" : "");
      } else if (ev.type === "shoo-hit") {
        sfx.bonk();
        plot.nudgePest(ev.pest.id);
        if (ev.spot) plot.focusSpot(ev.spot.id);
        pop("Tap again! 👆", plot.spotTop(ev.spot?.id), "quick");
      } else if (ev.type === "auto-shoo") {
        sfx.chime();
        plot.shoo(ev.pest.id);
        pop(`+${ev.points} 🪲`, plot.spotTop(ev.spot?.id), "quick");
      } else if (ev.type === "eat") {
        sfx.oops();
        pop(`${ev.pest.emoji} Nibbled!`, plot.spotTop(ev.spot?.id), "oops");
        say(bubble, `Oh! The ${esc(ev.pest.name.toLowerCase())} got the ${esc(cropById(ev.spot?.crop).name.toLowerCase())}!`, { speakText: false });
      } else if (ev.type === "pick") {
        sfx.pop();
        plot.focusSpot(ev.spot.id);
        const c = cropById(ev.spot.crop);
        pop(`${ev.count > 1 ? `${ev.count}× ` : ""}${c.emoji}`, plot.spotTop(ev.spot.id), "");
      } else if (ev.type === "deliver") {
        sfx.win();
        plot.deliver(ev.order.items.map((x) => x.crop));
        pop(`🧺 Delivered! +${ev.reward}`, plot.screenOf(20, 7, -2.5), "good");
        say(bubble, ev.late ? "Basket delivered! Try delivering before the Food Bank waits too long." : "Courier monk is walking the basket to the Food Bank!", { speakText: false });
      } else if (ev.type === "wrong-crop") {
        sfx.oops();
        pop("Not needed!", plot.spotTop(ev.spot.id), "oops");
        say(bubble, `Nobody ordered ${esc(cropById(ev.spot.crop).name.toLowerCase())} right now — check the Food Bank cards!`, { speakText: false });
      } else if (ev.type === "order-late") {
        sfx.away();
      } else if (ev.type === "guard-bonus") {
        sfx.chime();
        pop(`🌙 +${ev.points} (${ev.intact}/${ev.total} safe)`, plot.screenOf(0, 6, -4), "good");
      } else if (ev.type === "wave") {
        sfx.whoosh();
        pop(`🐛 Wave ${ev.wave}! More critters!`, plot.screenOf(0, 8, -5), "oops");
        say(bubble, `Wave ${ev.wave}! More bugs and critters are swarming in!`, { speakText: false });
      } else if (ev.type === "end") {
        finish();
      }
    }
  }

  (async () => {
    if (!daily && !S.progress(progressId(stage)).plays) {
      const card = $(".garden-lesson");
      card.hidden = false;
      await showLesson(card, {
        emoji: stage.icon,
        title: stage.name,
        rule: stage.vigil
          ? `Night falls on the monastery garden! Critters swarm faster as dawn nears — tap raccoons and squirrels twice to shoo them off and guard every plant!`
          : stage.endless
          ? `Endless harvest! Tap critters fast to shoo them and fill Food Bank orders. Every 30 seconds more critters swarm in — once ${stage.maxEaten} crops are eaten, the stage ends!`
          : `Bugs and critters come for your crops — tap them fast to shoo them off! Tap ripe produce matching the <b>Food Bank</b> orders above to pack each basket automatically before it waits too long!`,
        exampleHtml: `<p class="center garden-example">${stage.vigil ? "🐛 🐦 🐿️ 🦝 ➜ 👆" : "🐛 ➜ 👆 &nbsp; 🥕 🍎 ➜ 🧺 ➜ 🚐"}</p>`,
        voice: stage.vigil
          ? `Night falls on the garden! More critters swarm in as dawn draws near, and raccoons and squirrels take two taps!`
          : stage.endless
          ? `Endless harvest! More critters come every thirty seconds. Protect your crops and fill Food Bank orders before the eaten meter fills up!`
          : `Tap bugs and critters fast to shoo them off! Then tap ripe fruits and veggies that the Food Bank ordered before they wait too long!`,
      });
      card.hidden = true;
      if (!alive) return;
    }

    say(bubble, "Opening the garden gate…", { speakText: false });
    const models = await loadModels(MODELS);
    if (!alive) return;

    plot = createPlot(canvas, { models, stage, gardener: who });
    const side = matchMedia("(orientation: landscape) and (max-height: 520px)");
    const fitView = () => plot?.resize({
      top: ($(".hud")?.offsetHeight ?? 52) + (eatenEl?.offsetHeight ? eatenEl.offsetHeight + 8 : 0) + (ordersEl.offsetHeight || 56) + 12,
      bottom: side.matches ? 10 : (bubble.offsetHeight || 54) + 16,
    });
    g = newGame({ seed: daily ? dailySeed("garden", dateKey) : Math.floor(Math.random() * 1e9), stage, gardener: who });
    window.__garden = { game: g, plot };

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
    say(bubble, stage.rule, { speakText: false });

    const onCanvasTap = (e) => {
      if (ended || g.over) return;
      if (touring) { skipTour = true; return; }
      const hit = plot.pickAt(e.clientX, e.clientY);
      if (hit?.pestId) handle(tapPest(g, hit.pestId));
      else if (hit?.spotId) handle(tapSpot(g, hit.spotId));
    };
    canvas.addEventListener("pointerdown", onCanvasTap);

    const onPinClick = (e) => {
      if (ended || g.over) return;
      if (touring) { skipTour = true; return; }
      const b = e.target.closest("[data-pest], [data-spot]");
      if (!b) return;
      if (b.dataset.pest) handle(tapPest(g, Number(b.dataset.pest)));
      else if (b.dataset.spot) handle(tapSpot(g, b.dataset.spot));
    };
    pinsEl.addEventListener("click", onPinClick);

    stopListeners = () => {
      removeEventListener("resize", fitView);
      canvas.removeEventListener("pointerdown", onCanvasTap);
      pinsEl.removeEventListener("click", onPinClick);
      helpBtn?.removeEventListener("click", onHelp);
      clearInterval(hintTimer);
    };

    // The pointing hand: a tutorial for a first game (and from the ❓ button), and hints in play.
    const wait = (ms) => new Promise((r) => { const t0 = performance.now(), iv = setInterval(() => { if (skipTour || !alive || performance.now() - t0 >= ms) { clearInterval(iv); r(); } }, 60); });
    const spoke = async (line) => { say(bubble, line); await Promise.race([Promise.all([whenQuiet(), wait(1900)]), wait(7000)]); };
    const spotEl = (kind) => {
      if (kind === "bug") { const p = g.pests[0]; return p && pestPins.get(p.id); }
      return [...spotPins.values()].find((b) => b.classList.contains("wanted")) ?? [...spotPins.values()][0];
    };
    function hideHint() { clearInterval(hintTimer); hand.hide(); }
    function showHint(kind) {
      if (!spotEl(kind)) return;
      hand.pointAt(() => spotEl(kind));
      say(bubble, hintLine(kind));
      clearInterval(hintTimer);
      let n = 0;
      hintTimer = setInterval(() => { if (++n > 4 || !spotEl(kind)) return hideHint(); hand.tap(); }, 1100);
      setTimeout(hand.tap, 700);
    }
    async function tour() {
      if (touring || ended || g.over) return;
      touring = true; skipTour = false; paused = true;
      hideHint();
      const steps = tutorialStepsFor(stage);
      let demo = null;
      for (const step of steps) {
        if (skipTour || !alive) break;
        if (step.id === "bug") {
          const def = pestById(stage.pests.find((id) => pestById(id).isBug) ?? stage.pests[0]);
          const busy = new Set(g.pests.map((x) => x.spotId));
          const sp = g.spots.find((x) => !busy.has(x.id) && def.targets.includes(x.kind)) ?? g.spots.find((x) => !busy.has(x.id)) ?? g.spots[0];
          demo = { id: ++g.pestIds, type: def.id, name: def.name, emoji: def.emoji, isBug: def.isBug, points: def.points, hp: 1, maxHp: 1, spotId: sp.id, x: sp.x, z: sp.z, age: 0, left: 99, max: 99 };
          g.pests.push(demo);
          await wait(700);
          const id = demo.id;
          hand.pointAt(() => pestPins.get(id));
          await wait(900);
          await spoke(step.line);
          if (skipTour) break;
          hand.tap(); await wait(450);
          sfx.tap(); plot.shoo(id); pop("+5", plot.spotTop(sp.id));
          g.pests = g.pests.filter((x) => x.id !== id); demo = null;
          await wait(700);
        } else {
          const need = new Set(g.orders.flatMap((o) => o.items.filter((it) => !it.done).map((it) => it.crop)));
          const busy = new Set(g.pests.map((x) => x.spotId));
          const sp = g.spots.find((x) => x.ripe && !busy.has(x.id) && need.has(x.crop)) ?? g.spots.find((x) => x.ripe && !busy.has(x.id));
          if (!sp) continue;
          hand.pointAt(() => spotPins.get(sp.id));
          await wait(900);
          await spoke(step.line);
          if (skipTour) break;
          hand.tap(); await wait(450);
          sfx.pop(); plot.focusSpot(sp.id); pop(cropById(sp.crop).emoji, plot.spotTop(sp.id));
          await wait(700);
        }
      }
      if (demo) { g.pests = g.pests.filter((x) => x.id !== demo.id); }
      hand.hide();
      if (!skipTour && alive) { say(bubble, vary("tour-done", TUTORIAL_DONE)); await Promise.race([whenQuiet(), wait(3000)]); }
      S.setSetting("guideSeen", true);
      touring = false; skipTour = false; paused = false;
      if (alive) say(bubble, stage.rule, { speakText: false });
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
        const wanted = !!needed && g.spots.some((x) => x.ripe && needed.has(x.crop) && !g.pests.some((p) => p.spotId === x.id));
        const kind = hints.tick(dt, { wanted, pests: g.pests.length });
        if (kind) showHint(kind);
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
