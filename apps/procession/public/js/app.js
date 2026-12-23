// Procession!: run ahead of the parish procession, clear hazards, and steer past trouble.
import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("procession:v1", { best: 0 });

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { todayKey, todayLabel, dailySeed, dailyStage, vary } from "./kit/vary.js";
import { pickPlay, firstVisit, coachFor } from "./kit/playfirst.js";
import { honk } from "./honk.js";
import { esc, say, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { registerGamepadHandler } from "./kit/gamepad.js";
import { sideOfX, togetherChip, wireTogetherChip, openTogetherSetup, armTogether, takeTogether, togetherCounters, togetherSummaryHtml, addPlayTogetherAgain } from "./kit/together.js";
import { STAGES, stageById, isOpen, togetherSetupFor } from "./stages.js";
import { CREW, crewById, crewOpen, crewItems } from "./crew.js";
import { FLAIR, flairById } from "./flair.js";
import { getUnlockState, isItemOpen, equippedItem, equipItem, createRunTracker, renderUnlockDock, renderUnlockPair, wireUnlockDock, openUnlockSheet, mountUnlockReveal, clearToasts } from "./kit/unlocks.js";
import {
  newGame, tick, steerProcession, setTarget, setStick, runnerOf, sideOfOb, canFix,
  starsFor, multiplierOf, KINDS, MOVING_KINDS, isNight, FRONT_Z, SPAWN_Z, ROAD_HALF, LANE_X, spawnFlock, GEESE_INTRO, GEESE_LINES, GEESE_DONE,
} from "./procession.js";
import { createRoad, loadModels, loadHouses, MODELS } from "./road.js";
import { lockPageZoom } from "./kit/no-zoom.js";
lockPageZoom({ active: () => document.body.classList.contains("proc-game") }); // a pinch during play never zooms the whole page (kit/no-zoom.js)

// Preload Shalone's .vox art immediately on launch so starting a stage never flashes stand-ins.
const modelsPromise = loadModels(MODELS);
const housesPromise = loadHouses(); // his town houses beside the road (town-houses.js)

const app = document.getElementById("app");
const GAMES = "https://angelio.org/games/";
const route = createRouter([
  [/^$/, () => viewHome()],
  [/^menu$/, () => viewHome(true)],
  [/^play(?:\/([a-z]+))?$/, viewPlay],
  [/^grownups$/, () => viewGrownups(app, { about: `<p><b>Procession!</b> is a fast, gentle touch arcade game built from the
    Pico Parish PICO-8 game. Walk ahead of the procession to patch potholes, light street lamps, repair broken bridges, and wave cars &amp; pups off the road — or tap <b>◀ / ▶</b> to steer the procession cleanly around single-lane hazards! Unlock five helpers with special skills. Nothing is collected; best scores and Parish Bells stay on this device.</p>` })],
], { before() { stop(); FX.clearFx(); clearToasts(); document.body.classList.remove("proc-game"); } });

const progressId = (st) => st.progress ?? `procession-${st.id}`;
const bestKey = (st) => (st.id === "town" ? "best" : `best-${st.id}`);
const starsOf = (st) => S.progress(progressId(st)).stars;
const starsById = (id) => starsOf(stageById(id));
let pairCrews = null; // {blue, red}: each player's crew picked on the "Play together" sheet (kept for "Play together again")
let pendingFlair = null; // banner & outfit picked on the "Play together" sheet
const myCrew = () => { const c = crewById(S.settings().crew); return crewOpen(c, starsById) ? c : CREW[0]; };
const myFlair = () => equippedItem(S, FLAIR, "flair", { starsById }) ?? FLAIR[0];
// Tapping a flair (or unlocking one) shows a little live picture of the procession in it (kit/unlocks.js showStylePreview):
// your crew on the road, nothing to tap.
async function previewRoad(canvas, item) {
  const models = await modelsPromise;
  const crew = myCrew(), g = newGame(STAGES[0], { crewId: crew.id, rng: () => 0.5 });
  const houses = await housesPromise;
  let road; try { road = createRoad(canvas, { models, houses, crewInfo: crew, flairId: item.id }); } catch { return () => {}; } // (no WebGL: no picture, no error)
  road.resize();
  let raf = 0;
  const frame = () => { road.sync(g); raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); road.dispose(); };
}
// Tapping a helper (open or not yet) shows it close, standing on the road: the same person as its picture and the game (fixed looks, crew.js).
async function previewHelper(canvas, item) {
  const models = await modelsPromise;
  const crew = crewById(item.id), g = newGame(STAGES[0], { crewId: crew.id, rng: () => 0.5 });
  let road; try { road = createRoad(canvas, { models, crewInfo: crew, flairId: myFlair().id, closeUp: true }); } catch { return () => {}; } // (no WebGL: no picture, no error)
  road.resize();
  let raf = 0;
  const frame = () => { road.sync(g); raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); road.dispose(); };
}
// The two cards (like Saints Match and Convent Kitchen): WHO is your helper, the banner is the other card (a surprise until earned).
const HELPER_DOCK = { items: crewItems(), category: "crew", label: "Your helper", icon: "🕯️", kind: "who" };
const BANNER_DOCK = { items: FLAIR, category: "flair", label: "Your banner", icon: "🚩", kind: "what", tag: "BANNER", surprise: true };
// keep the kit's saved pick (shown on the card) in step with the game's own setting
const syncCrewPick = () => { if (getUnlockState(S).equipped.crew !== myCrew().id) equipItem(S, "crew", myCrew().id); };
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="${GAMES}">🎮 All the Angelio games</a></p>`;

// the stage "Play" with no stage (#/play, the Games page's ▶ Play) starts: a new kid the first, then the next one not finished yet
const playStage = () => pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });

function viewHome(menu = false) {
  // a kid who has never played goes straight into the first stage; #/menu (the Games page's "Menu") always shows this menu
  const first = menu ? null : firstVisit(S, STAGES);
  if (first) { location.replace(`#/play/${first.id}`); return; }
  syncCrewPick();
  const cur = myCrew();
  const dKey = todayKey(), dStage = dailyStage(STAGES, "procession", dKey), dRec = S.dailyRecord(dKey);
  app.innerHTML = `
    <section class="home-head">
      <div class="home-title-wrap">
        <h1 class="home-title">Procession!</h1>
        <p class="home-sub">Clear the road &amp; guide the parish</p>
      </div>
    </section>
    <a class="daily-card" href="#/play/daily">
      <span class="daily-left">
        <span class="daily-badge">📅 Today's Challenge</span>
        <b class="daily-stage">${dStage.icon} ${esc(dStage.name)}</b>
        <span class="daily-date">${esc(todayLabel())}</span>
      </span>
      <span class="daily-right">
        <span>${dRec.plays ? `${"★".repeat(dRec.stars)}${"☆".repeat(3 - dRec.stars)} · ${dRec.best}` : "Same road for all"}</span>
        <span class="daily-cta">${dRec.plays ? "Retry" : "Play"} →</span>
      </span>
    </a>
    <section class="stages stages-5">
      ${STAGES.map((st, i) => {
        const open = isOpen(i, starsOf), p = S.progress(progressId(st)), best = S.settings()[bestKey(st)] || 0;
        const req = st.after ? stageById(st.after) : STAGES[i - 1];
        const tag = st.endless ? "Endless" : `${Math.floor(st.length / 60)}:${String(st.length % 60).padStart(2, "0")}`;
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
    ${renderUnlockPair({ ...HELPER_DOCK, S, starsById }, { ...BANNER_DOCK, S, starsById })}
    ${togetherChip()}
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  wireUnlockDock(app, { ...BANNER_DOCK, S, starsById, preview: previewRoad });
  wireUnlockDock(app, { ...HELPER_DOCK, S, starsById, preview: previewHelper, onPick: (item) => S.setSetting("crew", item.id) });
  // "Play together": a small chip, a short setup, then one procession for two (the next one starts solo again)
  wireTogetherChip(app, () => {
    const open = STAGES.filter((st, i) => isOpen(i, starsOf));
    const { choices: openChoices, chosen } = togetherSetupFor(open, S.settings().lastStage);
    // every stage, Endless too (the locked ones show what opens them); each runner has their own helper (a perk helps that runner's side of the road)
    const choices = STAGES.map((st, i) => openChoices.find((c) => c.id === st.id)
      ?? { id: st.id, label: `${st.icon} ${st.endless ? "Endless" : st.name}`, locked: `Get two stars in ${(st.after ? stageById(st.after) : STAGES[i - 1]).name} to open ${st.name}.` });
    const flUnlock = getUnlockState(S);
    // each player's own helper: a row each (below), opening the same picture grid as the home screen
    const pair = pairCrews ? { ...pairCrews } : { blue: myCrew().id, red: (CREW.find((c) => c.id !== myCrew().id && crewOpen(c, starsById)) ?? myCrew()).id };
    openTogetherSetup({ choices, chosen,
      characters: [
        { label: "Banner & Outfit", chosen: pendingFlair ?? myFlair().id,
          choices: FLAIR.map((fl) => ({ id: fl.id, label: `${fl.icon} ${fl.short}`, ...(isItemOpen(fl, { state: flUnlock, starsById }) ? {} : { locked: fl.goal?.text ?? "Play more to unlock" }) })) },
      ],
      onPlay: (id, _2, [flairId]) => { pairCrews = { blue: pair.blue, red: pair.red }; pendingFlair = flairId; armTogether(); location.hash = `#/play/${id}`; } });
    addHelperRows(pair);
  });

  speak("Pick a route in Procession!");
}

// Play together: one compact row per player (Blue, Red) that opens the same picture grid as the home screen. Each player's pick lives in
// its own small in-memory copy of the unlock state, so choosing for one never changes the other (or the saved helper).
function addHelperRows(pair) {
  const sheet = [...document.querySelectorAll(".tg-back .tg-sheet")].pop();
  if (!sheet) return;
  const items = crewItems();
  const rows = ["blue", "red"].map((who) => {
    let mem = getUnlockState(S);
    mem.equipped.crew = pair[who];
    const SS = { settings: () => ({ ...S.settings(), unlocks: mem }), setSetting: (k, v) => { if (k === "unlocks") mem = v; } };
    const row = document.createElement("div");
    row.className = `tg-who tg-chef-row ${who}`;
    const paint = () => {
      const ch = items.find((i) => i.id === pair[who]);
      row.innerHTML = `<span class="tg-who-label ${who}">${who === "blue" ? "🔵 Blue" : "🔴 Red"}: Your helper</span>
        <button type="button" class="tg-chef-open ${who}" data-tg-helper="${who}" aria-haspopup="dialog" aria-label="Change helper for ${who === "blue" ? "Blue" : "Red"}, now ${esc(ch.name)}">
          <span class="tg-chef-pic" style="background:${esc(ch.swatch)}" aria-hidden="true"><span class="sw-emoji">${ch.icon}</span><img class="sw-img" data-uimg src="${esc(ch.img)}" alt=""></span>
          <b>${esc(ch.name)}</b><span class="tg-chef-change">Change ›</span></button>`;
      row.querySelector("button").addEventListener("click", () =>
        openUnlockSheet({ items, category: "crew", label: `${who === "blue" ? "Blue" : "Red"}'s helper`, icon: "🕯️", kind: "who", S: SS, starsById, preview: previewHelper,
          onPick: (item) => { pair[who] = item.id; }, onClose: paint }));
    };
    paint();
    return row;
  });
  const anchor = sheet.querySelector(".tg-who:not(.tg-chef-row)") ?? sheet.querySelector("[data-go]");
  rows.forEach((r) => anchor.before(r));
}

function viewPlay(stageId) {
  const daily = stageId === "daily", dateKey = todayKey();
  const two = !daily && takeTogether(); // set up on the home page; every new round starts solo again
  const stage = daily ? dailyStage(STAGES, "procession", dateKey) : (stageId ? stageById(stageId) : playStage()), si = STAGES.indexOf(stage);
  if (!daily && !isOpen(si, starsOf)) { location.hash = "#/"; return; }
  if (!daily) S.setSetting("lastStage", stage.id);
  document.body.classList.add("proc-game");
  const pickCrew = (side) => { const c = crewById(pairCrews?.[side]); return pairCrews && crewOpen(c, starsById) ? c : myCrew(); };
  const crews = two ? { blue: pickCrew("blue"), red: pickCrew("red") } : undefined; // each player's own crew
  const who = two ? crews.blue : myCrew();
  const activeFlair = two && pendingFlair && isItemOpen(flairById(pendingFlair), { state: getUnlockState(S), starsById }) ? flairById(pendingFlair) : myFlair();
  const tracker = createRunTracker({ S, items: FLAIR, starsById });
  const unlockedBefore = new Set(CREW.filter((c) => crewOpen(c, starsById)).map((c) => c.id));
  const initSec = stage.endless ? 0 : stage.length;
  const clock0 = `${Math.floor(initSec / 60)}:${String(initSec % 60).padStart(2, "0")}`;

  app.innerHTML = `
    <section class="proc-play${stage.night ? " night" : ""}">
      <canvas class="road" aria-label="Road ahead of the procession: tap hazards to fix or drag to run"></canvas>
      <div class="pins" aria-hidden="true"></div>
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="clock"><span class="clock-label">${daily ? "📅 " : ""}${stage.endless ? "🚩" : esc(stage.name)}</span> <b data-clock>${clock0}</b></div>
        <div class="score"><b data-score>0</b><span data-mult class="streak"></span></div>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      <div class="sub-hud">
        <div class="candles-pill" data-candles aria-label="Candles"></div>
      </div>
      <div class="proc-bottom">
        <div class="steer-bar" aria-label="Steer procession lanes">
          <button type="button" class="steer-btn" id="steer-l" aria-label="Steer procession left">◀<i class="gp-steer" aria-hidden="true">LB</i></button>
          <div class="lane-dots">
            <button type="button" class="lane-pill" data-lane="0" aria-pressed="false">Left</button>
            <button type="button" class="lane-pill" data-lane="1" aria-pressed="true">Mid</button>
            <button type="button" class="lane-pill" data-lane="2" aria-pressed="false">Right</button>
          </div>
          <button type="button" class="steer-btn" id="steer-r" aria-label="Steer procession right">▶<i class="gp-steer" aria-hidden="true">RB</i></button>
        </div>
        <div class="bubble proc-bubble" aria-live="polite"><span class="mascot" aria-hidden="true">🚩</span><p class="say"></p></div>
      </div>
      <div class="pops" aria-hidden="true"></div>
    </section>`;

  wireVoiceToggle(app.querySelector("[data-voice]"));
  const canvas = app.querySelector("canvas.road");
  const pins = app.querySelector(".pins");
  const pops = app.querySelector(".pops");
  const bubble = app.querySelector(".proc-bubble");
  const clockEl = app.querySelector("[data-clock]");
  const scoreEl = app.querySelector("[data-score]");
  const multEl = app.querySelector("[data-mult]");
  const candlesEl = app.querySelector("[data-candles]");

  const rng = daily ? dailySeed("procession", dateKey) : Math.random;
  const g = newGame(stage, { crewId: who.id, crewIds: crews && { blue: crews.blue.id, red: crews.red.id }, rng, players: two ? 2 : 1 });
  const counters = two ? togetherCounters(app.querySelector(".proc-play"), { top: `${(app.querySelector(".hud")?.offsetHeight ?? 50) + 40}px` }) : null;
  const syncCounters = () => { if (counters) { counters.set("blue", g.by.blue); counters.set("red", g.by.red); } };
  let road = null;
  let alive = true, ended = false, raf = 0, prevTime = performance.now();
  const keysHeld = new Set();

  const popAt = (x, y, text, cls = "") => {
    const el = document.createElement("div");
    el.className = `pop ${cls}`;
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    pops.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  };

  function renderSteering() {
    app.querySelector("#steer-l").disabled = g.procLane <= 0;
    app.querySelector("#steer-r").disabled = g.procLane >= 2;
    app.querySelectorAll("[data-lane]").forEach((b) => {
      b.setAttribute("aria-pressed", String(Number(b.dataset.lane) === g.procLane));
    });
  }
  renderSteering();

  function doSteer(dir, rel = true) {
    if (!road || g.over || g.arriving) return;
    if (steerProcession(g, dir, rel)) {
      sfx.tap();
      coach?.done("steer");
      renderSteering();
    }
  }
  app.querySelector("#steer-l").onclick = () => doSteer(-1, true);
  app.querySelector("#steer-r").onclick = () => doSteer(1, true);
  app.querySelectorAll("[data-lane]").forEach((b) => { b.onclick = () => doSteer(Number(b.dataset.lane), false); });

  // Each finger belongs to the half of the screen it first touched (two players: Blue left, Red right) and moves only that
  // player's helper; a tap on the other player's hazard just does nothing.
  const fingers = new Map();
  const playerAt = (clientX) => { if (!two) return undefined; const r = canvas.getBoundingClientRect(); return sideOfX(clientX - r.left, r.width); };
  const runnerFor = (player) => (player ? runnerOf(g, player) : g.crew);
  canvas.addEventListener("pointerdown", (e) => {
    if (!road || g.over || g.arriving) return;
    const player = playerAt(e.clientX), runner = runnerFor(player);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, dragged: false, player, runner });
    const pt = road.pickRoadPoint(e.clientX, e.clientY);
    if (pt) {
      if (pt.z >= FRONT_Z - 4) {
        const targetLane = pt.x < -10 ? 0 : pt.x > 10 ? 2 : 1;
        doSteer(targetLane, false);
      } else {
        const nearOb = g.obs.reduce((best, o) => {
          if (o.done || !canFix(runner, o)) return best;
          const d = Math.hypot(o.x - pt.x, o.z - pt.z);
          return d < Math.max(10, o.halfW + 4) && (!best || d < best.d) ? { o, d } : best;
        }, null)?.o;
        const lockOb = nearOb && !MOVING_KINDS.has(nearOb.kind) ? nearOb : null;
        setTarget(g, lockOb ? lockOb.x : pt.x, lockOb ? lockOb.z : pt.z, lockOb?.id ?? null, runner);
      }
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    const f = fingers.get(e.pointerId);
    if (!f || !road || g.over || g.arriving) return;
    if (!f.dragged && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 10) return;
    f.dragged = true;
    const pt = road.pickRoadPoint(e.clientX, e.clientY);
    if (pt && pt.z < FRONT_Z - 3) setTarget(g, pt.x, pt.z, null, f.runner);
  });
  const endRoadDrag = (e) => { fingers.delete(e.pointerId); };
  addEventListener("pointerup", endRoadDrag);
  addEventListener("pointercancel", endRoadDrag);

  pins.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ob]");
    if (!btn || !road || g.over || g.arriving) return;
    const ob = g.obs.find((o) => o.id === Number(btn.dataset.ob) && !o.done);
    if (!ob) return;
    const runner = runnerFor(playerAt(e.clientX));
    if (!canFix(runner, ob)) return; // the other player's hazard: nothing happens, quietly
    sfx.tap();
    setTarget(g, ob.x, ob.z, MOVING_KINDS.has(ob.kind) ? null : ob.id, runner);
  });

  function updateKeyMove() {
    const dx = (keysHeld.has("arrowright") || keysHeld.has("d") ? 1 : 0) - (keysHeld.has("arrowleft") || keysHeld.has("a") ? 1 : 0);
    const dz = (keysHeld.has("arrowdown") || keysHeld.has("s") ? 1 : 0) - (keysHeld.has("arrowup") || keysHeld.has("w") ? 1 : 0);
    if (!two) { setStick(g, dx, dz); return; }
    // two players on one keyboard: W A S D move Blue's helper, the arrow keys Red's
    const k2 = (x) => (keysHeld.has(x) ? 1 : 0);
    setStick(g, k2("d") - k2("a"), k2("s") - k2("w"), runnerOf(g, "blue"));
    setStick(g, k2("arrowright") - k2("arrowleft"), k2("arrowdown") - k2("arrowup"), runnerOf(g, "red"));
  }
  const onKeyDown = (e) => {
    if (!alive || !road || g.over || g.arriving) return;
    const k = e.key.toLowerCase();
    if (k === "q" || k === "[") { doSteer(-1, true); return; }
    if (k === "e" || k === "]") { doSteer(1, true); return; }
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"].includes(k)) {
      if (k.startsWith("arrow")) e.preventDefault();
      keysHeld.add(k);
      updateKeyMove();
    }
  };
  const onKeyUp = (e) => {
    if (!alive) return;
    keysHeld.delete(e.key.toLowerCase());
    updateKeyMove();
  };
  addEventListener("keydown", onKeyDown);
  addEventListener("keyup", onKeyUp);
  const stopGp = registerGamepadHandler((cur, prev, _dt, padIdx) => {
    if (!alive || !road || g.over || g.arriving) return false;
    const runner = two ? runnerOf(g, padIdx === 1 ? "red" : "blue") : g.crew;
    const dx = cur.lx || (cur.right ? 1 : cur.left ? -1 : 0);
    const dz = cur.ly || (cur.down ? 1 : cur.up ? -1 : 0);
    setStick(g, dx, dz, runner);
    // the bumpers or the triggers steer the procession a lane left or right (his wish, Dec 23); the ◀ ▶ buttons show LB and RB
    // while a controller is in use
    if ((cur.lb && !prev.lb) || (cur.lt && !prev.lt)) doSteer(-1, true);
    if ((cur.rb && !prev.rb) || (cur.rt && !prev.rt)) doSteer(1, true);
    if ((cur.a && !prev.a) || (cur.x && !prev.x)) {
      const ob = g.obs.filter((o) => !o.done && o.z < FRONT_Z && canFix(runner, o))
        .sort((a, b) => Math.hypot(a.x - runner.x, a.z - runner.z) - Math.hypot(b.x - runner.x, b.z - runner.z))[0];
      if (ob) { sfx.tap(); setTarget(g, ob.x, ob.z, MOVING_KINDS.has(ob.kind) ? null : ob.id, runner); }
    }
    return true;
  });
  const onResize = () => road?.resize();
  addEventListener("resize", onResize);

  const pinMap = new Map();
  let lastCandlesKey = "";

  // teach by doing (kit/playfirst.js): on a kid's first rounds a hand shows the first fix and the first steer, once per kid; never with two players or in Today's Challenge
  const coach = two || daily ? null : coachFor(S, (line) => say(bubble, line));
  const center = (el) => { const r = el?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  let tipOb = null; // the hazard the hand is showing now
  function coachStep() {
    if (!coach || !road || g.over || g.arriving) return;
    if (coach.active && tipOb && (tipOb.done || !g.obs.includes(tipOb))) { coach.stop(); tipOb = null; } // it's gone without a fix: the hand tries again with the next one
    if (coach.active) return;
    const fix = g.obs.find((o) => !o.done && o.z > SPAWN_Z + 14 && o.z < FRONT_Z - 14 && canFix(g.crew, o) && pinMap.has(o.id));
    if (fix && coach.tip("fix", vary("tip-fix", ["Tap the hazard to fix it!", "Tap it, and your helper runs to fix it!", "See that? Tap it to fix it before the procession gets there!"]), () => center(pinMap.get(fix.id)))) { tipOb = fix; return; }
    const hit = g.obs.find((o) => !o.done && o.hz && Math.abs(o.x - LANE_X[g.procLane]) < o.halfW + 8 && o.z > -30 && o.z < FRONT_Z - 8);
    if (hit && coach.tip("steer", vary("tip-steer", ["The procession is heading for trouble! Tap an arrow to steer around it.", "Tap ◀ or ▶ to steer the procession into another lane!"]), () => center(app.querySelector(g.procLane === 0 ? "#steer-r" : "#steer-l")))) tipOb = hit;
  }

  function syncHud() {
    const sec = stage.endless ? Math.floor(g.elapsed) : Math.max(0, Math.ceil(stage.length - g.elapsed));
    clockEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
    scoreEl.textContent = g.score;
    const mult = multiplierOf(g);
    multEl.textContent = mult > 1 ? ` ×${mult}` : "";

    const ck = `${g.candles}|${g.maxCandles}`;
    if (ck !== lastCandlesKey) {
      lastCandlesKey = ck;
      candlesEl.innerHTML = Array.from({ length: g.maxCandles }, (_, i) =>
        i < g.candles ? `<span>🕯️</span>` : i < 5 ? `<span class="off">🕯️</span>` : ""
      ).join("");
    }
  }

  function renderPins() {
    if (!road) return;
    const liveIds = new Set();
    for (const o of g.obs) {
      if (o.done || o.z <= SPAWN_Z + 8 || o.z >= FRONT_Z - 2) continue;
      if (o.kind === "goose" && Math.abs(o.x) > ROAD_HALF + 6) continue; // still off the side of the screen
      liveIds.add(o.id);
      let btn = pinMap.get(o.id);
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        const urgentLamp = o.kind === "lamp" && isNight(g);
        btn.className = `opin${o.boss ? " boss" : ""}${urgentLamp ? " urgent" : ""}`;
        btn.dataset.ob = String(o.id);
        const lbl = o.kind === "pothole" ? "🕳️" : o.kind === "lamp" ? (urgentLamp ? "💡!" : "💡")
          : o.kind === "person" ? "🚶" : o.kind === "wanderer" ? "🚶↔"
          : o.kind === "car" ? "🚗" : o.kind === "truck" ? "🚚" : o.kind === "dog" ? "🐕" : o.kind === "cat" ? "🐱"
          : o.kind === "goose" ? "🪿" : o.kind === "puddle" ? "💧" : o.kind === "brokenBridge" ? "🪵"
          : o.kind === "bossBridge" ? "🌉 Bridge!" : "🎺 Band!";
        btn.innerHTML = `<span class="opin-tag">${lbl}</span><div class="opin-bar" hidden><i></i></div>`;
        pins.appendChild(btn);
        pinMap.set(o.id, btn);
      }
      if (two) btn.dataset.side = sideOfOb(o);
      const pt = road.project(o.x, o.gosling ? 3.2 : 5.2, o.z);
      btn.style.left = `${pt.x}px`;
      btn.style.top = `${pt.y}px`;
      const bar = btn.querySelector(".opin-bar");
      if (o.pr > 0) {
        bar.hidden = false;
        bar.firstElementChild.style.width = `${Math.min(100, Math.round((o.pr / Math.max(0.01, o.need)) * 100))}%`;
      } else bar.hidden = true;
    }
    for (const [id, btn] of pinMap) {
      if (!liveIds.has(id)) { btn.remove(); pinMap.delete(id); }
    }
  }

  function handleEvents(events) {
    for (const ev of events) {
      if (ev.type === "fixed") {
        tracker.bump("fixes", 1);
        tracker.maxStat("bestStreak", g.streak);
        sfx.pop(); coach?.done("fix");
        const pt = road.project(ev.o.x, 6, ev.o.z);
        if (ev.o.kind === "goose") honk(ev.o.gosling ? 1.6 : 1);
        popAt(pt.x, pt.y, `${ev.o.kind === "goose" ? "Honk! " : ""}+${ev.pts}`, `${ev.mult > 1 ? "good" : ""} ${ev.by ?? ""}`);
      } else if (ev.type === "flock") {
        sfx.oops();
        const first = !S.settings().geeseSeen;
        if (first) S.setSetting("geeseSeen", true);
        say(bubble, first ? GEESE_INTRO : vary("geese", GEESE_LINES));
      } else if (ev.type === "flockClear") {
        tracker.bump("flocks", 1);
        sfx.win();
        const pt = road.project(g.crew.x, 9, g.crew.z);
        popAt(pt.x, pt.y, `Flock cleared! +${ev.pts}`, "good");
        say(bubble, vary("geese-done", GEESE_DONE));
      } else if (ev.type === "dodged") {
        tracker.bump("dodges", 1);
        sfx.chime?.();
        const pt = road.project(ev.o.x, 6, FRONT_Z - 4);
        popAt(pt.x, pt.y, "Dodged! 💨", "good");
      } else if (ev.type === "milestone") {
        tracker.maxStat("bestStreak", ev.streak);
        sfx.win();
        say(bubble, `${ev.streak} fixes in a row! Score ×${ev.mult}!`, { speakText: false });
      } else if (ev.type === "stumble") {
        sfx.oops();
        const pt = road.project(g.procX, 8, FRONT_Z);
        popAt(pt.x, pt.y, "-1 🕯️", "oops");
        say(bubble, esc(ev.msg), { speakText: false });
      } else if (ev.type === "boss" || ev.type === "stretch" || ev.type === "warning" || ev.type === "wind" || ev.type === "stormClear") {
        say(bubble, esc(ev.msg || ev.say), { speakText: false });
        if (ev.type === "boss") sfx.oops();
        else if (ev.type === "stretch") sfx.win();
      } else if (ev.type === "bell") {
        tracker.bump("fixes", 1);
        tracker.maxStat("bestStreak", g.streak);
        sfx.chime?.();
        road.flashBellAt(ev.o.x, ev.o.z);
      } else if (ev.type === "church") {
        sfx.win();
        say(bubble, `⛪ ${esc(ev.msg)}`, { speakText: false });
      } else if (ev.type === "end") {
        finishRound();
      }
    }
  }

  function cleanup() {
    alive = false;
    cancelAnimationFrame(raf);
    stopGp();
    removeEventListener("keydown", onKeyDown);
    removeEventListener("keyup", onKeyUp);
    removeEventListener("resize", onResize);
    coach?.stop();
    road?.dispose();
    road = null;
  }

  function finishRound() {
    if (ended) return;
    ended = true;
    cleanup();

    const stars = starsFor(g.stage, g.score, g.won);
    const bk = two ? `${bestKey(stage)}-2p` : bestKey(stage); // a procession for two keeps its own best
    const prevBest = S.settings()[bk] || 0;
    if (g.score > prevBest) S.setSetting(bk, g.score);
    const dailyRec = daily ? S.saveDaily(dateKey, g.score, stars) : null;
    const dailyNote = daily ? (dailyRec.newBest ? `New Today's Challenge best: ${g.score}!` : `Today's best: ${dailyRec.best}`) : "";
    const starsAfter = (st) => (!daily && st.id === stage.id) ? Math.max(starsOf(st), stars) : starsOf(st);
    const nextStage = !daily && STAGES[si + 1] && isOpen(si + 1, starsAfter) ? STAGES[si + 1] : null;

    document.body.classList.remove("proc-game");
    showFinish(app, {
      id: daily ? `daily-${dateKey}` : progressId(stage),
      stars,
      mistakes: g.candles < 5 ? 5 - g.candles : 0,
      byStars: true,
      newBest: !daily && prevBest > 0 && g.score > prevBest, // bonus bells for beating a best you had
      title: g.won ? `Way Cleared! ${g.score}` : `Procession Ended · ${g.score}`,
      done: `${g.fixes} hazards cleared · ${g.dodges} dodged · ${g.candles}🕯️ left`,
      again: `#/play/${daily ? "daily" : stage.id}`,
      onAgain: () => viewPlay(daily ? "daily" : stage.id),
      next: nextStage ? { label: `Play ${nextStage.name} →`, href: `#/play/${nextStage.id}` } : null,
    });
    if (two) {
      const sum = togetherSummaryHtml(g.by, { verb: "cleared", thing: "hazard", score: g.score, stars, need: stars < 3 ? `${g.stage.star3} for three stars${stage.endless ? "" : " and the way cleared"}` : "" });
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend", sum.html);
      addPlayTogetherAgain(app, { onAgain: () => viewPlay(daily ? "daily" : stage.id) });
      whenQuiet().then(() => { if (!app.querySelector(".tg-sum")) return; speak(sum.spoken); }); // after the sticker line, not over it
    }
    const newlyOpen = CREW.filter((c) => !unlockedBefore.has(c.id) && crewOpen(c, starsById));
    if (dailyNote) app.querySelector(".finish h1")?.insertAdjacentHTML("afterend", `<p class="muted">${esc(dailyNote)}</p>`);
    if (newlyOpen.length) app.querySelector(".finish h1")?.insertAdjacentHTML("afterend", `<p class="finish-unlock">${newlyOpen.map((c) => `${c.icon} ${esc(c.name)} joined!`).join(" · ")}</p>`);

    tracker.checkNow({ starsById });
    const freshFlair = tracker.takeFresh();
    // one card for the helper and one for the banner (the same picture grids and live previews as the home screen), not rows of chips
    const mountBanner = () => {
      const host = app.querySelector("[data-finish-banner]");
      if (!host) return;
      host.innerHTML = renderUnlockDock({ ...BANNER_DOCK, S, starsById, compact: true, solo: true });
      wireUnlockDock(app, { ...BANNER_DOCK, S, starsById, preview: previewRoad });
    };
    if (!two) {
      syncCrewPick();
      app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `<div class="finish-pick" data-finish-banner></div>`);
      mountBanner();
      app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `<div class="finish-pick finish-chef" data-finish-helper>${renderUnlockDock({ ...HELPER_DOCK, S, starsById, compact: true, solo: true })}</div>`);
      wireUnlockDock(app, { ...HELPER_DOCK, S, starsById, preview: previewHelper, onPick: (item) => S.setSetting("crew", item.id) });
    }
    if (freshFlair.length) {
      mountUnlockReveal(app, { items: freshFlair, S, category: "flair", preview: previewRoad, onEquip: () => mountBanner() });
    }
  }

  function frame(now) {
    if (!alive || !canvas.isConnected) { cleanup(); return; }
    const dt = Math.min(0.08, (now - prevTime) / 1000);
    prevTime = now;
    const events = tick(g, dt);
    road?.sync(g);
    syncHud();
    renderPins();
    coachStep();
    syncCounters();
    if (events.length) handleEvents(events);
    if (alive) raf = requestAnimationFrame(frame);
  }

  window.__procession = {
    getState: () => ({
      ready: !!road, flair: activeFlair.id, score: g.score, procLane: g.procLane, candles: g.candles,
      fixes: g.fixes, players: g.players, by: { ...g.by }, runners: g.runners.map((r) => ({ side: r.side, x: r.x, z: r.z, target: r.target?.obId ?? null })),
      dir: g.crew.dir, x: g.crew.x, z: g.crew.z, obs: g.obs.length,
      arriving: g.arriving, churchZ: g.churchZ,
      targetOb: g.crew.target?.obId ?? null,
      firstObDist: g.obs[0] ? Number(Math.hypot(g.crew.x - g.obs[0].x, g.crew.z - g.obs[0].z).toFixed(2)) : null,
    }),
    steer: (d, r = true) => doSteer(d, r),
    walkTo: (x, z, player) => setTarget(g, x, z, null, runnerFor(player)),
    toChurch: () => { if (!stage.endless) { g.elapsed = Math.max(0, stage.length - 3.0); g.obs = []; } },
    finish: (score = g.score) => { g.score = score; g.won = true; g.over = true; finishRound(); },
    spawnTest: (kind, x = 0, z = -42, dir = 1) => {
      if (kind === "geese") return spawnFlock(g, { x, z, dir, count: 5 }).map((o) => o.id);
      const q = KINDS[kind];
      if (!q) return;
      g.obs.push({
        id: g.nextId++, kind, cat: q.cat, x, z, halfW: q.halfW, halfZ: q.halfZ,
        need: q.need, pts: q.pts, hz: q.hz, slow: q.slow ?? 1, boss: !!q.boss,
        moveOut: q.moveOut ?? 0, pr: 0, done: false, miss: false, dodged: false,
        vx: kind === "wanderer" ? 10.5 : kind === "cat" ? 20 : 0, targetX: null, tintIdx: 0,
      });
    },
  };

  syncHud();
  say(bubble, "Getting the road ready…", { speakText: false });

  // Wait for decoded .vox models BEFORE building the 3D scene so stand-in characters never flash.
  Promise.all([modelsPromise, housesPromise]).then(([models, houses]) => {
    if (!alive || !canvas.isConnected) return;
    try { road = createRoad(canvas, { models, houses, crewInfo: who, crews, together: two, flairId: activeFlair.id }); }
    catch { road = null; say(bubble, "This screen can't show the road. Tap the ✕ to go back and pick another game!"); return; } // (no WebGL: a gentle message, the page stays usable)
    road.sync(g);
    syncHud();
    renderPins();
    say(bubble, two ? `${stage.rule} Blue helps on the left, Red on the right!` : stage.rule);
    prevTime = performance.now();
    raf = requestAnimationFrame(frame);
  });

  return cleanup;
}

installClickSounds();
jingleOnce("procession", () => S.settings().sounds);
route();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
