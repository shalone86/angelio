// Candle Rack: get the church ready before Mass. Tap the candles to light them, keep the sanctuary lamp burning,
// and when someone kneels to pray in front of the candles, tap the priest or the server to light those from behind. Easy to play, hard to master: combos,
// "just in time", chains and the best score. The rules are in game.js, the church on screen in church.js, the
// Church year (the vestments' and cloths' color) in season.js.
import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("candles:v1", { best: 0 });

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { vary, todayKey, todayLabel, dailySeed, dailyStage } from "./kit/vary.js";
import { esc, say, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { registerGamepadHandler } from "./kit/gamepad.js";
import { PLAYERS, sideOfX, togetherChip, wireTogetherChip, openTogetherSetup, armTogether, takeTogether, togetherCounters, togetherSummaryHtml, stageChoices, addPlayTogetherAgain } from "./kit/together.js";
import { newGame, taperOf, sideOfCandle, tick, tapCandle, tapLamp, tapBigCandle, chainBonus, lightFree, helperLight, alongside, helpGap, helperOfSide, helpsRack, blockedNeedy, blockerOf, COMBO_GAP, starsFor, needy, multFor, WALK_IN, outLimit } from "./game.js";
import { seasonOf, byzantineSeasonOf, COLORS } from "./season.js";
import { STAGES, stageById, isOpen } from "./stages.js";
import { RACKS, rackById } from "./racks.js";
import { helperById, helperItems, helperModels, modelOf } from "./helpers.js";
import { createRunTracker, equippedItem, isItemOpen, getUnlockState, renderUnlockDock, renderUnlockPair, wireUnlockDock, renderFinishUnlockPick, wireFinishUnlockPick, mountUnlockReveal } from "./kit/unlocks.js";
import { createChurch, loadModels, loadLayout, MODELS } from "./church.js";
import { pickPlay, firstVisit, coachFor } from "./kit/playfirst.js";
import { TIP_LINES, darkenForTutorial } from "./start.js";
import { lockPageZoom } from "./kit/no-zoom.js";
lockPageZoom({ active: () => document.body.classList.contains("candle-game") }); // a pinch during play never zooms the whole page (kit/no-zoom.js)

const app = document.getElementById("app");
const season = seasonOf(new Date());


const route = createRouter([
  [/^$/, () => viewHome()],
  [/^menu$/, () => viewHome(true)],
  [/^play(?:\/([a-z]+))?$/, viewPlay],
  [/^grownups$/, () => viewGrownups(app, { about: `<p><b>Candle Rack</b> is a little game about getting the church ready before Mass or the Divine
    Liturgy: lighting the votive candles (or the tapers, in a Byzantine church) and keeping the sanctuary lamp burning, while people come in to pray (tap the
    priest or the altar server to kindly send them to a pew). A round is a minute and a half. Anyone can play by tapping;
    a high score takes focus (combos, "just in time", swiping a row, watching the door for drafts). Two stars open the next
    stage: the Divine Liturgy in a Byzantine church (from here on the player's taper lights six candles before it must be
    lit again at the big candle), Christmas Midnight Mass (busier) and Pascha (it starts in the dark, and it's busiest).
    The colors in the church follow the Church year, worked out from the date. Nothing is collected; the best score stays on
    this device.</p>` })],
], { before() { stop(); FX.clearFx(); document.body.classList.remove("in-game", "candle-game"); } });

// each stage's stars and best score (Sunday Mass keeps the ones from before there were stages)
const progressId = (st) => st.progress ?? `rack-${st.id}`;
const bestKey = (st) => (st.id === "sunday" ? "best" : `best-${st.id}`);
const starsOf = (st) => S.progress(progressId(st)).stars;
const starsById = (id) => starsOf(stageById(id));
// The style pop-up (kit/unlocks.js): a rack style in the church itself, every candle lit
let peekArt = null;
async function previewRack(canvas, item) {
  peekArt ??= Promise.all([loadModels(MODELS), loadLayout()]);
  const [models, layout] = await peekArt;
  const last = stageById(S.settings().lastStage), stage = last && last.layout !== "chapel" && !last.dark ? last : STAGES[0];
  const hex = stage.color ? COLORS[stage.color] : stage.rite === "byzantine" ? byzantineSeasonOf(new Date()).hex : season.hex;
  const church = createChurch(canvas, { season, models, rite: stage.rite, hex, layout, rackStyle: item.id });
  church.resize({ top: 6, bottom: 6 });
  const g = newGame({ seed: 7, stage });
  for (const c of g.candles) { c.active = c.lit = true; c.life = 1; }
  g.over = true; // (no "light me" rings)
  let raf = 0, t0 = performance.now();
  const frame = (t) => { church.update(g, Math.min(0.05, (t - t0) / 1000)); t0 = t; raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); church.dispose(); };
}
// Tapping a helper (open or not yet) shows him in the church, close, so a kid sees exactly who it is. Only the tapped helper's models are fetched.
async function previewHelper(canvas, item) {
  peekArt ??= Promise.all([loadModels(MODELS), loadLayout()]);
  const h = helperById(item.id);
  const [[models, layout], own] = await Promise.all([peekArt, loadModels(helperModels(h))]);
  const last = stageById(S.settings().lastStage), stage = last && last.layout !== "chapel" && !last.dark ? last : STAGES[0];
  const hex = stage.color ? COLORS[stage.color] : stage.rite === "byzantine" ? byzantineSeasonOf(new Date()).hex : season.hex;
  const church = createChurch(canvas, { season, models: { ...models, ...own }, rite: "roman", hex, layout, rackStyle: myRack().id, closeUp: true, helper: { model: modelOf(h), speed: 1, look: h.look } });
  church.resize();
  const g = newGame({ seed: 7, stage });
  for (const c of g.candles) { c.active = c.lit = true; c.life = 1; }
  g.over = true;
  let raf = 0, t0 = performance.now();
  const frame = (t) => { church.update(g, Math.min(0.05, (t - t0) / 1000)); t0 = t; raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); church.dispose(); };
}
/** Your helper (helpers.js): the one picked on the home screen, if he's open (else the altar server). */
const myHelper = () => helperById(equippedItem(S, helperItems(), "helper", { starsById })?.id);
const myRack = () => equippedItem(S, RACKS, "rack", { starsById }) ?? RACKS[0];
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="https://angelio.org/games/">🎮 All the Angelio games</a></p>`;
let pendingRack = null;

// the stage "Play" with no stage (#/play, the Games page's ▶ Play) starts: a new kid the first, then the next one not finished yet
const playStage = () => pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });

function viewHome(menu = false) {
  // a kid who has never played goes straight into the first stage; #/menu (the Games page's "Menu") always shows this menu
  const first = menu ? null : firstVisit(S, STAGES);
  if (first) { location.replace(`#/play/${first.id}`); return; }
  const dKey = todayKey(), dStage = dailyStage(STAGES, "candles", dKey), dRec = S.dailyRecord(dKey);
  app.innerHTML = `
    <section class="home-head candle-hero">
      <div class="home-title-wrap">
        <h1 class="home-title">Candle Rack</h1>
        <p class="home-sub">Light the candles and keep the lamp burning</p>
      </div>
      <span class="season-chip" style="--season:${season.hex}"><span></span>${esc(season.name)}</span>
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
        const req = st.opensAfter ? stageById(st.opensAfter) : STAGES[i - 1];
        const tag = st.endless ? "Endless" : st.rite === "byzantine" ? "Byzantine" : "Roman";
        const cls = st.endless ? " endless" : st.dark ? " night" : "";
        return open
          ? `<a class="stage card${cls}" href="#/play/${st.id}">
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
      { items: helperItems(), category: "helper", label: "Your helper", icon: "🙋", kind: "who", S, starsById },
      { items: RACKS, category: "rack", label: "Your candle rack", icon: "🕯️", kind: "where", S, starsById, surprise: true })}
    ${togetherChip()}
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  wireUnlockDock(app, { items: RACKS, category: "rack", label: "Your candle rack", icon: "🕯️", kind: "where", S, starsById, preview: previewRack, surprise: true }); // (twenty styles: one row, and the ones not earned yet are surprises)
  wireUnlockDock(app, { items: helperItems(), category: "helper", label: "Your helper", icon: "🙋", kind: "who", S, starsById, preview: previewHelper });
  // "Play together": a small chip, a short setup, then a round for two (the next round starts solo again)
  wireTogetherChip(app, () => {
    const last = STAGES.find((st, i) => st.id === S.settings().lastStage && isOpen(i, starsOf)) ?? STAGES[0];
    const stUnlock = getUnlockState(S);
    openTogetherSetup({
      choices: stageChoices(STAGES, (i) => isOpen(i, starsOf), (st, i) => `Get two stars in ${(st.opensAfter ? stageById(st.opensAfter) : STAGES[i - 1]).name} to open ${st.name}.`), chosen: last.id,
      characters: { label: "Rack Style", chosen: pendingRack ?? myRack().id,
        choices: RACKS.filter((r) => isItemOpen(r, { state: stUnlock, starsById })).map((r) => ({ id: r.id, label: `${r.icon} ${r.short}` })) }, // only the ones they have: the rest are surprises
      onPlay: (id, _mode, rackId) => { pendingRack = rackId; armTogether(); location.hash = `#/play/${id}`; },
    });
  });
  speak(`${season.say} Mass starts soon. Can you get the church ready? Pick a church.`);
}

// what to say: most lines only once a round (after that a sound and a pop-up are enough), never too close together
function talker(bubble) {
  let quietUntil = 0;
  const said = new Set();
  const talk = (text, { urgent = false } = {}) => {
    const now = performance.now();
    if (!urgent && now < quietUntil) return false;
    quietUntil = now + 3000;
    say(bubble, text);
    return true;
  };
  talk.once = (key, text, opts) => { if (said.has(key)) return; if (talk(text, opts)) said.add(key); };
  return talk;
}

function viewPlay(stageId) {
  // "Play" in the top bar (#/play, no stage): the same stage the big Play button starts; #/play/daily: Today's Challenge
  const daily = stageId === "daily", dateKey = todayKey();
  const two = !daily && takeTogether(); // set up on the home page; every new round starts solo again
  const stage = daily ? dailyStage(STAGES, "candles", dateKey) : stageId ? stageById(stageId) : playStage(), si = STAGES.indexOf(stage);
  if (!daily && !isOpen(si, starsOf)) { location.hash = "#/"; return; }
  if (!daily) S.setSetting("lastStage", stage.id);
  const service = stage.rite === "byzantine" ? "Liturgy" : "Mass"; // a Byzantine church: the Divine Liturgy, not Mass
  // the feasts have their own color; otherwise the Church year's (a Byzantine church keeps its own calendar's colors)
  const hex = stage.color ? COLORS[stage.color] : stage.rite === "byzantine" ? byzantineSeasonOf(new Date()).hex : season.hex;
  const pairRack = two && pendingRack && isItemOpen(rackById(pendingRack), { state: getUnlockState(S), starsById }) ? rackById(pendingRack) : null;
  const rack = pairRack ?? myRack();
  const helper = myHelper(), The = helper.the[0].toUpperCase() + helper.the.slice(1);
  const tracker = createRunTracker({ S, items: [...RACKS, ...helperItems()], starsById }); // (one tracker keeps every goal: racks and helpers)
  document.body.classList.add("in-game", "candle-game");
  app.innerHTML = `
    <section class="candle-play">
      <canvas class="church" aria-label="The church: tap the candles to light them"></canvas>
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="clock" aria-label="${stage.endless ? "How long you've kept watch" : `Time until ${service}`}"><span class="clock-label">${daily ? "📅 " : ""}${stage.endless ? "🌙 Night" : `${service} in`}</span> <b data-clock>${stage.endless ? "0:00" : "1:30"}</b></div>
        <div class="taper" data-taper hidden aria-label="Your taper"></div>
        <div class="score"><b data-score>0</b><span data-combo class="streak"></span></div>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      ${stage.endless ? `<div class="out-meter" data-out aria-label="Candles out (when the row fills, the night is over)"></div>` : ""}
      <div class="bubble candle-bubble" aria-live="polite"><span class="mascot" aria-hidden="true">🕯️</span><p class="say"></p></div>
      <div class="combo-meter" hidden aria-hidden="true"><b>0</b><em>COMBO</em><i>×1</i><span></span></div>
      <div class="prayers" aria-hidden="true"></div>
      <div class="pops" aria-hidden="true"></div>
    </section>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const $ = (s) => app.querySelector(s);
  const canvas = $("canvas.church"), bubble = $(".candle-bubble"), prayersEl = $(".prayers"), popsEl = $(".pops");
  const talk = talker(bubble);
  // teach by doing (kit/playfirst.js): on a kid's first rounds the hand shows each idea the first time it matters, with one line
  const coach = two ? null : coachFor(S, (line) => talk(line, { urgent: true }));
  const tip = (id, at) => !!coach?.tip(id, vary(`tip-${id}`, TIP_LINES[id]), at);
  const tipDone = (id) => coach?.done(id);
  let alive = true, church = null, raf = 0, stopGp = () => {}, stopResize = () => {};

  (async () => {
    say(bubble, "Getting the church ready…", { speakText: false });
    const [models, layout] = await Promise.all([loadModels([...MODELS, ...helperModels(helper)]), loadLayout()]);
    if (!alive) return;
    church = createChurch(canvas, { season, models, rite: stage.rite, hex, dark: stage.dark, taper: !!stage.taper, layout, together: two,
      chapel: stage.layout === "chapel", withHelpers: stage.helpers !== false, rackStyle: rack.id,
      helper: { model: modelOf(helper), speed: helper.perk.walk ?? 1, look: helper.look } });
    // keep the racks clear of the clock (top) and the speech bubble (bottom)
    const fitView = () => church?.resize({ top: ($(".hud")?.offsetHeight ?? 60) + 6, bottom: (bubble.offsetHeight || 60) + 16 });
    fitView(); addEventListener("resize", fitView); stopResize = () => removeEventListener("resize", fitView);
    const g = newGame({ seed: daily ? dailySeed("candles", dateKey) : Math.floor(Math.random() * 1e9), stage, players: two ? 2 : 1, perk: helper.perk });
    const tutId = coach && !daily && !coach.seen("light") ? darkenForTutorial(g) : null; // the first round: one candle starts out
    const counters = two ? togetherCounters($(".candle-play"), { top: `${($(".hud")?.offsetHeight ?? 60) + 2 + (stage.endless ? 30 : 0)}px` }) : null;
    const prayers = new Map(); // person id → 🙏 above their head
    window.__candleRack = { game: g, church, tracker, finish }; // (for the browser tests; nothing reads it in the game)
    const lightSpot = () => { const id = tutId != null && needsLight(tutId) ? tutId : needy(g)[0]; return id == null ? null : church.candleScreen(id); };
    if (tutId == null || !tip("light", lightSpot)) talk(stage.color ? stage.say : `${season.say} ${stage.say}`, { urgent: true });
    // the taper: one flame per candle it can still light
    const taperEl = $("[data-taper]");
    const flames = (n) => Array.from({ length: stage.taper }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("");
    const showTaper = () => {
      if (!stage.taper) return;
      if (two) { for (const p of ["blue", "red"]) counters.extra(p, `<span class="taper mini${g.tp[p] ? "" : " out"}">${flames(g.tp[p])}</span>`); return; }
      taperEl.hidden = false; taperEl.classList.toggle("out", g.taper === 0); taperEl.innerHTML = `<span class="taper-stick"></span>${flames(g.taper)}`;
    };
    showTaper();

    // tapping and swiping (where tap areas overlap, the candle that can be lit wins)
    const needsLight = (id) => needy(g).includes(id);
    const swipes = new Map(); // one swipe per finger (two kids can swipe at once)
    // two players: a finger's player is the half of the screen it touched (Blue left, Red right)
    const playerAt = (e) => { if (!two) return undefined; const r = canvas.getBoundingClientRect(); return sideOfX(e.clientX - r.left, r.width); };
    const pop = (text, x, y, cls = "") => { const el = document.createElement("div"); el.className = "pop " + cls; el.textContent = text; el.style.left = x + "px"; el.style.top = y + "px"; popsEl.append(el); setTimeout(() => el.remove(), 1100); };
    let lastMult = 1;
    const lightAt = (id, x, y, player) => {
      const r = tapCandle(g, id, player);
      if (r.type === "other-side") return false; // the other player's side: nothing happens, quietly (no message)
      if (r.type === "lit" || r.type === "just-in-time") {
        sfx.chime(); tipDone("light");
        tracker.bump("lit", 1);
        if (r.type === "just-in-time") tracker.bump("jit", 1);
        pop(`+${r.points}`, x, y, `${r.type === "just-in-time" ? "jit" : ""} ${two ? player : ""}`);
        if (two) counters.set(player, g.by[player].lit);
        if (r.type === "just-in-time") talk.once("jit", vary("jit", ["Just in time!", "Phew, just in time!", "Saved it!"]));
        if (r.mult > lastMult) { sfx.pop(); talk.once("combo", "A combo! Keep lighting quickly!"); }
        lastMult = r.mult;
        showTaper();
        if (stage.taper && taperOf(g, player) === 0 && !tip("taper", () => church.bigScreen())) talk.once("taper-out", "Your taper is out! Tap the big candle to light it again.", { urgent: true });
        return true;
      }
      if (r.type === "no-taper") { sfx.tap(); pop("🕯️", x, y); if (!tip("taper", () => church.bigScreen())) talk("Your taper is out! Tap the big candle.", { urgent: true }); return false; }
      if (r.type === "blocked") { sfx.tap(); pop("🙏", x, y); talk.once("blocked", stage.helpers === false ? "Someone is praying there. They'll finish soon!" : "Someone is praying there. Tap the priest or the server, and he'll light those from behind!", { urgent: true }); }
      return false;
    };
    // the priest or the server goes behind the rack where someone is praying and lights the candles there (the person
    // with the most candles needing light behind them); the person keeps praying and leaves on their own
    // Tapping him always does something: someone in the way first, else a candle that's out, else a thumbs-up.
    // the priest and the server never go to the same person, and each lights the candles on his own side first,
    // so they don't cross behind the racks (his phone check, Dec 18)
    const beingHelped = new Set();
    // Play together: Blue's helper is the chosen one, Red's the priest; each helps only his own side, and the chosen helper's perk is both
    // sides' (game.js helperOfSide / perkOf / helpsRack), so a tap on either helper sends the tapping player's own
    const pickNear = (who, out) => {
      if (two) out = out.filter((c) => helpsRack(g, who, c.rack));
      if (!out.length) return null;
      const mine = out.filter((c) => Math.sign(church.candleSpot(c.id).x) === church.helperSide(who));
      const from = mine.length ? mine : out;
      return from[Math.floor(Math.random() * from.length)];
    };
    const sendHelp = (who, x, y, player) => {
      if (two && player) who = helperOfSide(player);
      tipDone("person");
      if (church.helperBusy(who)) { sfx.tap(); pop("⏳", x, y); talk.once("busy", "He's busy. Just a moment!"); return; }
      const waiting = g.people.filter((p) => g.t >= p.at && blockedNeedy(g, p.id).length && !beingHelped.has(p.id) && helpsRack(g, who, p.rack));
      if (!waiting.length) {
        const out = g.candles.filter((c) => c.active && !c.lit && !blockerOf(g, c.id));
        const c = out.length ? pickNear(who, out) : null;
        if (!c) { sfx.tap(); pop("👍", x, y); return; }
        sfx.pop();
        church.helpCandle(who, c.id, () => { if (alive && !ended && lightFree(g, c.id, who)) sfx.chime(); });
        return;
      }
      const p = waiting.sort((a, b) => blockedNeedy(g, b.id).length - blockedNeedy(g, a.id).length)[0];
      beingHelped.add(p.id);
      church.helpLight(who, p.id, () => {
        if (!alive || ended) return;
        const ids = helperLight(g, p.id, who);
        if (ids.length) { sfx.chime(); const at = church.personHead(p.id); if (at) pop(`+${ids.length}`, at.x, at.y - 20); talk.once("helped", who === "priest" ? "Thank you, Father!" : `Thank you! ${The} lit them from behind.`) }
      }).finally(() => beingHelped.delete(p.id));
      sfx.pop();
    };

    // the combo meter (like a fighting game's hit counter): the count, the multiplier, and a bar running out
    const meter = $(".combo-meter"), meterN = meter.querySelector("b"), meterX = meter.querySelector("i"), meterBar = meter.querySelector("span");
    let shown = 0;
    const showCombo = () => {
      const n = g.combo;
      if (n >= 2) {
        if (n !== shown) { meter.classList.remove("bump", "out"); void meter.offsetWidth; meter.classList.add("bump"); }
        meter.hidden = false; meterN.textContent = n; meterX.textContent = `×${multFor(n)}`;
        meter.dataset.m = multFor(n);
        meterBar.style.transform = `scaleX(${Math.max(0, 1 - (g.t - g.lastLight) / COMBO_GAP)})`;
      } else if (shown >= 2) { meter.classList.add("out"); setTimeout(() => { if (g.combo < 2) meter.hidden = true; }, 500); }
      shown = n;
    };
    const taperLow = () => !!g.stage.taper && (g.players === 2 ? g.tp.blue < g.stage.taper || g.tp.red < g.stage.taper : g.taper < g.stage.taper); // (the big candle is worth a tap)
    canvas.addEventListener("pointerdown", (e) => {
      if (g.over) return;
      const player = playerAt(e);
      const hit = church.pick(e.clientX, e.clientY, needsLight, taperLow);
      if (!hit) return;
      canvas.setPointerCapture(e.pointerId);
      if (hit.kind === "helper") { sendHelp(hit.who, e.clientX, e.clientY, player); return; }
      if (hit.kind === "big") { const r = tapBigCandle(g); if (r.type === "taper") { tipDone("taper"); sfx.pop(); pop("🔥", e.clientX, e.clientY, "lamp"); showTaper(); } else sfx.tap(); return; }
      if (hit.kind === "lamp") {
        const r = tapLamp(g);
        if (r.type === "filled" || r.type === "relit") { tracker.bump("lampTends", 1); tipDone("lamp"); sfx.pop(); pop(r.points ? `+${r.points}` : "🔥", e.clientX, e.clientY, "lamp"); if (r.type === "relit") talk.once("relit", "The lamp is burning again. Keep it lit!"); }
        else sfx.tap();
        return;
      }
      swipes.set(e.pointerId, { player, seen: new Set([hit.id]), good: lightAt(hit.id, e.clientX, e.clientY, player) ? 1 : 0 });
    });
    canvas.addEventListener("pointermove", (e) => {
      const swiping = swipes.get(e.pointerId);
      if (!swiping || g.over) return;
      const hit = church.pick(e.clientX, e.clientY, needsLight, taperLow);
      if (hit?.kind === "candle" && !swiping.seen.has(hit.id)) {
        swiping.seen.add(hit.id);
        // sliding over to the other side does nothing (and says nothing)
        if (two && g.candles[hit.id] && sideOfCandle(g, hit.id) !== swiping.player) return;
        if (lightAt(hit.id, e.clientX, e.clientY, swiping.player)) swiping.good++;
      }
    });
    const endSwipe = (e) => {
      const swiping = swipes.get(e.pointerId);
      if (!swiping) return;
      const b = chainBonus(g, swiping.good, swiping.player);
      if (b) { tracker.bump("chains", 1); sfx.fanfare(); pop(`Chain of ${swiping.good}! +${b}`, e.clientX, e.clientY - 30, `chain ${two ? swiping.player : ""}`); if (two) counters.set(swiping.player, g.by[swiping.player].lit); }
      swipes.delete(e.pointerId);
    };
    canvas.addEventListener("pointerup", endSwipe); canvas.addEventListener("pointercancel", endSwipe);
    stopGp = registerGamepadHandler((cur, prev, _dt, padIdx) => {
      if (!church || ended || g.over) return false;
      const player = two ? (padIdx === 1 ? "red" : "blue") : undefined;
      if (cur.a && !prev.a) {
        const list = needy(g).filter((id) => !blockerOf(g, id) && (!two || sideOfCandle(g, id) === player));
        if (list.length) lightAt(list[0], innerWidth * (two && player === "red" ? 0.72 : 0.35), innerHeight * 0.45, player);
        else { const r = tapLamp(g); if (r.type === "filled" || r.type === "relit") { tracker.bump("lampTends", 1); sfx.pop(); } else sfx.tap(); }
      }
      if (cur.x && !prev.x) {
        const r = tapBigCandle(g);
        if (r.type === "taper") { tipDone("taper"); sfx.pop(); showTaper(); } else sfx.tap();
      }
      if (cur.y && !prev.y && stage.helpers !== false) sendHelp("priest", innerWidth / 2, innerHeight / 2, player);
      return true;
    });

    // the chosen helper helps now and then (more often at the start, for little ones): walks over and lights one. Together, the priest does
    // the same on Red's side (the same perk), each on his own timer
    const autoHelpers = two ? ["server", "priest"] : ["server"], helpAt = { server: 25 * (helper.perk.every ?? 1), priest: 25 * (helper.perk.every ?? 1) }, helping = {};
    async function help(who) {
      const out = g.candles.filter((c) => c.active && !c.lit && !blockerOf(g, c.id) && helpsRack(g, who, c.rack));
      if (!out.length || helping[who] || ended || church.helperBusy(who)) return;
      helping[who] = true;
      const c = pickNear(who, out);
      // (the sacristan lights two: the one beside it on the same rack)
      await church.helpCandle(who, alongside(g, c.id, helper.perk.lights ?? 1), (id) => { if (alive && !ended && lightFree(g, id, who)) talk.once("helper", who === "priest" ? "Father lit one for you!" : `${The} lit one for you!`); });
      helping[who] = false;
    }

    // the clock and what happens
    let last = performance.now(), ended = false, said30 = false;
    const frame = (now) => {
      if (!alive) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000); last = now;
      if (!ended) {
        for (const ev of tick(g, dt)) {
          if (ev.type === "creak") { sfx.whoosh(); church.door(true); talk.once("creak", "The door is open! Watch out for the wind!", { urgent: true }); }
          else if (ev.type === "gust") { church.door(false); church.gust(ev.rack, ev.row); if (ev.ids.length) { sfx.crack(); talk.once("gust", "Whoosh! The wind blew some out."); } }
          else if (ev.type === "lamp-low") { if (!tip("lamp", () => church.lampScreen())) talk(vary("lamp-low", ["The sanctuary lamp needs oil! Tap the red lamp.", "The red lamp is getting low!", "Oil for the lamp, quick!"]), { urgent: true }); }
          else if (ev.type === "lamp-out") { sfx.oops(); talk(vary("lamp-out", ["Oh no, the sanctuary lamp went out! Tap it to light it again.", "The lamp went out! Tap it."]), { urgent: true }); }
          else if (ev.type === "out") talk.once("out", "A candle went out. You can light it again!");
          else if (ev.type === "combo-end") lastMult = 1;
          else if (ev.type === "person") {
            church.personArrive(ev, WALK_IN);
            const el = document.createElement("div"); el.className = "prayer"; el.textContent = "🙏"; prayersEl.append(el); prayers.set(ev.id, el);
            if (stage.helpers !== false) setTimeout(() => { if (alive && !ended && g.people.some((p) => p.id === ev.id) && !tip("person", () => church.helperScreen("priest"))) talk.once("person", "Someone came to pray. Tap the priest or the server to light the candles behind them.", { urgent: true }); }, WALK_IN * 1000);
          }
          else if (ev.type === "person-left") { prayers.get(ev.id)?.remove(); prayers.delete(ev.id); church.personLeave(ev.id); }
          else if (ev.type === "dark") { sfx.oops(); talk(vary("dark", ["The chapel is getting dark! Light more candles!", "It's getting so dark! Quick, light the candles!"]), { urgent: true }); }
          else if (ev.type === "end") ended = true;
        }
        const left = stage.endless ? Math.floor(g.t) : Math.max(0, Math.ceil(g.length - g.t)); // the night counts up
        // Adoration: one box a candle that's out; when the row fills, the night is over
        const om = $("[data-out]");
        if (om) { const lim = outLimit(g), n = Math.min(g.dark, lim), html = `<span>🕯️</span>${"<i class=on></i>".repeat(n)}${"<i></i>".repeat(lim - n)}`;
          if (om.innerHTML !== html) om.innerHTML = html; om.classList.toggle("danger", n >= lim - 3); }
        $("[data-clock]").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
        $("[data-score]").textContent = g.score;
        $("[data-combo]").textContent = multFor(g.combo) > 1 ? ` ×${multFor(g.combo)}` : "";
        showCombo();
        if (!stage.endless && !said30 && left <= 30) { said30 = true; talk(`Thirty seconds until ${service === "Liturgy" ? "the Liturgy" : "Mass"}!`, { urgent: true }); }
        if (!ended && stage.helpers !== false) for (const who of autoHelpers) if (g.t >= helpAt[who]) { helpAt[who] = g.t + helpGap(g.t, helper.perk); help(who); }
        for (const [id, el] of prayers) { const at = church.personHead(id); if (at) { el.style.left = at.x + "px"; el.style.top = at.y + "px"; } }
        if (ended) finish();
      }
      church.update(g, dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    async function finish() {
      coach?.stop();
      for (const [id, el] of prayers) { el.remove(); church.personLeave(id); }
      prayers.clear();
      const watched = `${Math.floor(g.t / 60)} minute${Math.floor(g.t / 60) === 1 ? "" : "s"} and ${Math.floor(g.t % 60)} seconds`;
      if (stage.endless) { say(bubble, `Too many candles went out. Time to rest! You kept watch with Jesus for ${watched}.`); await new Promise((r) => setTimeout(r, 3500)); }
      else {
        bells();
        say(bubble, `Ding, dong! ${service === "Liturgy" ? "The Divine Liturgy" : "Mass"} is starting. Thank you for getting the church ready!`);
        await church.procession();
        await new Promise((r) => setTimeout(r, 1200));
      }
      if (!alive) return;
      const stars = starsFor(g);
      const nextStage = STAGES[si + 1];
      let newBest, beatBest = false, bestLine, opens = !daily && nextStage && Math.max(stars, starsOf(stage)) >= 2;
      if (daily) {
        const dr = S.saveDaily(dateKey, g.score, stars);
        newBest = dr.newBest;
        bestLine = `<p class="final-score">📅 Today (${esc(todayLabel())}) · <b>${g.score}</b>${dr.newBest ? " · new daily best!" : ` · today's best: ${dr.best}`}</p>`;
      } else {
        const bk = two ? `${bestKey(stage)}-2p` : bestKey(stage); // a round for two keeps its own best
        const old = S.settings()[bk] || 0;
        const best = Math.max(old, g.score);
        newBest = g.score > old;
        beatBest = newBest && old > 0; // bonus bells only for beating a best you had
        S.setSetting(bk, best);
        bestLine = `<p class="final-score">You scored <b>${g.score}</b>${newBest ? " · a new best!" : ` · your best: ${best}`}</p>`;
      }
      cancelAnimationFrame(raf); stopGp(); church.dispose(); church = null;
      document.body.classList.remove("candle-game"); // the finish screen scrolls like any page
      showFinish(app, {
        id: daily ? `daily-${dateKey}` : progressId(stage), stars, mistakes: 0, byStars: true, newBest: beatBest,
        title: daily ? (newBest ? "New daily best!" : "Today's Challenge!") : newBest ? "A new best!" : stage.endless ? "What a night!" : "The church is ready!",
        done: `You scored ${g.score}.`, again: daily ? "#/play/daily" : `#/play/${stage.id}`, onAgain: route,
        next: opens ? { href: `#/play/${nextStage.id}`, label: `${nextStage.icon} ${nextStage.name}` } : null,
      });
      const fin = app.querySelector(".finish h1");
      if (two) {
        const sum = togetherSummaryHtml({ blue: g.by.blue.lit, red: g.by.red.lit }, { verb: "lit", thing: "candle", score: g.score, stars, need: stars < 3 ? `${g.stage.star3} for three stars` : "" });
        fin?.insertAdjacentHTML("afterend", sum.html);
        addPlayTogetherAgain(app, { onAgain: route });
        whenQuiet().then(() => { if (alive) speak(sum.spoken); }); // after the sticker line, not over it
      }
      fin?.insertAdjacentHTML("afterend", `${bestLine}
        <p class="muted">${stage.endless ? `kept watch ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, "0")} · ` : ""}${g.lit + g.justInTime} candles lit · ${g.justInTime} just in time · best combo ${g.bestCombo}${stage.endless ? "" : ` · ${g.ready} burning when Mass began`}${g.helperLit ? ` · ${g.helperLit} lit by the priest and server` : ""}${stars < 3 ? ` · ${g.stage.star3} for three stars` : ""}${g.tapers ? ` · taper lit ${g.tapers} times` : ""}</p>`);
      tracker.checkNow({ starsById });
      const fresh = tracker.takeFresh(), freshHelpers = fresh.filter((i) => i.category === "helper"), freshRacks = fresh.filter((i) => i.category !== "helper");
      const freshRackIds = new Set(freshRacks.map((r) => r.id));
      let rackPickCtl = null;
      if (!two) {
        const rackPickHtml = renderFinishUnlockPick({ items: RACKS, category: "rack", label: "Pick your Candle Rack Style for next time", icon: "🕯️", S, starsById, freshIds: freshRackIds, max: 4 });
        if (rackPickHtml) {
          app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", rackPickHtml);
          rackPickCtl = wireFinishUnlockPick(app, { items: RACKS, category: "rack", label: "Candle Rack Style", icon: "🕯️", S, starsById, preview: previewRack, surprise: true });
        }
      }
      const showHelpers = () => { if (freshHelpers.length) mountUnlockReveal(app, { items: freshHelpers, S, category: "helper" }); }; // (a new helper: after the new racks)
      if (freshRacks.length) {
        mountUnlockReveal(app, { items: freshRacks, S, category: "rack", preview: previewRack, onEquip: (item) => rackPickCtl?.sync?.(item.id), onClose: showHelpers });
      } else showHelpers();
      // the finish screen's "All Angelio games" goes to the games page here, not the home page
      const all = app.querySelector(".finish .finish-links a[href=\"https://angelio.org/\"]"); if (all) all.href = "https://angelio.org/games/";
    }
  })();

  return () => { alive = false; stopResize(); stopGp(); coach?.stop(); cancelAnimationFrame(raf); church?.dispose(); church = null; };
}

// church bells: a few soft rings, made with Web Audio (no files)
function bells() {
  if (!S.settings().sounds) return;
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.9, 1.8, 2.7].forEach((t, i) => {
      for (const [f, v] of [[i % 2 ? 392 : 523.25, 0.22], [i % 2 ? 784 : 1046.5, 0.07], [i % 2 ? 1175 : 1568, 0.04]]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = f; o.type = "sine";
        g.gain.setValueAtTime(0, ac.currentTime + t); g.gain.linearRampToValueAtTime(v, ac.currentTime + t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 2.4);
        o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 2.5);
      }
    });
  } catch { /* no sound, still fine */ }
}

installClickSounds();
jingleOnce("candles", () => S.settings().sounds);
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
