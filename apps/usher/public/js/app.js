// Mass Usher: seat the families arriving before Mass (his notes: ROADMAP.md, "Mass Usher"). A demo: the church is
// voxel (nave.js) with his models where they exist and stand-ins for the rest. The rules are in usher.js, the stages
// (Sunday Mass, the Divine Liturgy, Christmas, Pascha, and the endless Adoration at Night) in stages.js.
//
// Tap a pew (or the round button by it): you walk the family there. Swipe anywhere: the people in that pew scoot down and make room
// (someone with a 📌 likes their spot and won't move); a swipe never picks a pew. Tap the button again: the family
// sits. Anyone left over: another pew. Then you walk back to the doors for the next family.
import * as S from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
S.init("usher:v1", { best: 0 });

import { createRouter } from "./kit/router.js";
import { speak, stop, whenQuiet } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { pickPlay, firstVisit, coachFor } from "./kit/playfirst.js";
import { vary, todayKey, todayLabel, dailySeed, dailyStage } from "./kit/vary.js";
import { esc, say, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { registerGamepadHandler } from "./kit/gamepad.js";
import { newGame, tick, tapPew, scoot, autoScoot, current, starsFor, sideOfPew, TOGETHER, religious, longestRun } from "./usher.js";
import { sideOfX, togetherChip, wireTogetherChip, openTogetherSetup, armTogether, takeTogether, togetherCounters, togetherSummaryHtml, stageChoices, addPlayTogetherAgain } from "./kit/together.js";
import { USHERS, usherById, usherItems } from "./ushers.js";
import { churchItems, previewChurch } from "./styles.js";
import { STAGES, stageById, isOpen } from "./stages.js";
import { createNave, loadModels, MODELS } from "./nave.js";
import { OUTFITS, outfitById } from "./outfits.js";
import { createRunTracker, equippedItem, equipItem, isItemOpen, getUnlockState, renderUnlockDock, renderUnlockPair, wireUnlockDock, openUnlockSheet, renderFinishUnlockPick, wireFinishUnlockPick, mountUnlockReveal, clearToasts } from "./kit/unlocks.js";
import { lockPageZoom } from "./kit/no-zoom.js";
lockPageZoom({ active: () => document.body.classList.contains("usher-game") }); // a pinch during play never zooms the whole page (kit/no-zoom.js)

const app = document.getElementById("app");
const GAMES = "https://angelio.org/games/"; // all the Angelio games (angelio.org/games/)
const route = createRouter([
  [/^$/, () => viewHome()],
  [/^menu$/, () => viewHome(true)],
  [/^play(?:\/([a-z]+))?$/, viewPlay],
  [/^grownups$/, () => viewGrownups(app, { about: `<p><b>Mass Usher</b> is a little game about seating families before Mass.
    Tap a pew (or the round button by it) to walk a family there, swipe so people scoot down and make room, and tap again to seat them.
    Families seated together score the most; splitting a family scores less, and less the farther apart. Two stars open
    the next church: the Divine Liturgy, Christmas Midnight Mass (packed) and Pascha (busiest); Adoration at Night is
    endless, people come and go, and it ends when the line at the doors gets too long. It practices counting, planning and
    making room for others. An early demo: some people and parts of the church are stand-ins until they're drawn.
    Nothing is collected; the best scores stay on this device.</p>` })],
], { before() { stop(); clearToasts(); FX.clearFx(); document.body.classList.remove("in-game", "usher-game"); } });

// each stage's stars and best score (Sunday Mass keeps the ones from before there were stages)
const progressId = (st) => st.progress ?? `usher-${st.id}`;
const bestKey = (st, two = false) => (two ? `best2-${st.id}` : st.id === "sunday" ? "best" : `best-${st.id}`); // two players keep their own best
const starsOf = (st) => S.progress(progressId(st)).stars;
const starsById = (id) => starsOf(stageById(id));
// The pop-ups (kit/unlocks.js): the usher at the doors, the camera circling him: in the outfit you tap, or (tapping an usher) as that usher in your outfit.
let peekArt = null;
async function previewNave(canvas, opts) {
  peekArt ??= loadModels(MODELS);
  const models = await peekArt;
  if (!Object.keys(models).length) peekArt = null; // a failed first load isn't kept: the next preview tries again
  const last = STAGES.find((st) => st.id === S.settings().lastStage) ?? STAGES[0];
  const nave = createNave(canvas, { models, rite: last.rite, usherId: myUsher().id, outfitId: myOutfit().id, ...opts });
  nave.resize({ top: 0, bottom: 0 }); nave.closeUp();
  let raf = 0, t0 = performance.now();
  const frame = (t) => { nave.update(Math.min(0.05, (t - t0) / 1000)); t0 = t; raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); nave.dispose(); };
}
const previewOutfit = (canvas, item) => previewNave(canvas, { outfitId: item.id });
const previewUsher = (canvas, item) => previewNave(canvas, { usherId: item.id });
// The three cards (like Bell Tower's ringer, tower and bells): who ushers, where, and what he wears. Locked ones show how to earn them.
const USHER_DOCK = { items: usherItems((id) => stageById(id).name), category: "usher", label: "Your usher", icon: "🧑", kind: "who" };
const CHURCH_DOCK = { items: churchItems(), category: "churchStyle", label: "Your church", icon: "⛪", kind: "where" };
// the outfit pictures show the usher you picked: his coat on the man, hers on the woman (img/chars/outfit-<id>[-w].svg)
const OUTFIT_DOCK = { items: OUTFITS.map((o) => ({ ...o })), category: "outfit", label: "Your outfit", icon: "👔", kind: "what", tag: "OUTFIT" };
const outfitPics = (woman) => { for (const o of OUTFIT_DOCK.items) o.img = `img/chars/outfit-${o.id}${woman ? "-w" : ""}.svg`; };
outfitPics(false);
const ALL_ITEMS = [...USHER_DOCK.items, ...OUTFIT_DOCK.items, ...CHURCH_DOCK.items];
const wornLook = (dock) => equippedItem(S, dock.items, dock.category, { starsById })?.id;
const myOutfit = () => equippedItem(S, OUTFIT_DOCK.items, "outfit", { starsById }) ?? OUTFITS[0];
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="${GAMES}">🎮 All the Angelio games</a></p>`;
let pendingOutfit = null;
const usherIsOpen = (u) => isItemOpen(USHER_DOCK.items.find((i) => i.id === u.id), { state: getUnlockState(S), starsById });

// the stage "Play" with no stage (#/play, the Games page's ▶ Play) starts: a new kid the first, then the next one not finished yet
const playStage = () => pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });

function viewHome(menu = false) {
  // a kid who has never played goes straight into the first stage; #/menu (the Games page's "Menu") always shows this menu
  const first = menu ? null : firstVisit(S, STAGES);
  if (first) { location.replace(`#/play/${first.id}`); return; }
  syncUsherPick();
  const dKey = todayKey(), dStage = dailyStage(STAGES, "usher", dKey), dRec = S.dailyRecord(dKey);
  outfitPics(!!myUsher().woman);
  app.innerHTML = `
    <section class="home-head">
      <div class="home-title-wrap">
        <h1 class="home-title">Mass Usher</h1>
        <p class="home-sub">Seat families together before Mass</p>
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
        const req = st.opensAfter ? stageById(st.opensAfter) : STAGES[i - 1];
        const tag = st.endless ? "Endless" : st.rite === "byzantine" ? "Byzantine" : "Roman";
        return open
          ? `<a class="stage card${st.endless ? " endless" : ""}" href="#/play/${st.id}">
              <div class="stage-top"><span class="stage-icon">${st.icon}</span><span class="stage-tag">${tag}</span></div>
              <b class="stage-name">${esc(st.name)}</b>
              <span class="stage-stars">${"★".repeat(p.stars)}${"☆".repeat(3 - p.stars)}${best ? ` · ${best}` : " · Ready"}</span></a>`
          : `<div class="stage card locked" aria-disabled="true">
              <div class="stage-top"><span class="stage-icon">🔒</span><span class="stage-tag">Locked</span></div>
              <b class="stage-name">${esc(st.name)}</b>
              <span class="stage-req">2★ ${esc(req.name)}</span></div>`;
      }).join("")}
    </section>
    ${renderUnlockPair({ ...USHER_DOCK, S, starsById }, { ...CHURCH_DOCK, S, starsById })}
    ${renderUnlockDock({ ...OUTFIT_DOCK, compact: true, solo: true, S, starsById })}
    ${togetherChip()}
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  const wireOutfit = () => wireUnlockDock(app, { ...OUTFIT_DOCK, S, starsById, preview: previewOutfit });
  // picking an usher repaints the outfit card with that usher in it (the man's coat or hers)
  const onUsher = (item) => {
    S.setSetting("usher", item.id);
    outfitPics(!!usherById(item.id).woman);
    const old = app.querySelector('[data-unlock-dock="outfit"]');
    if (old) { old.outerHTML = renderUnlockDock({ ...OUTFIT_DOCK, compact: true, solo: true, S, starsById }); wireOutfit(); }
  };
  wireUnlockDock(app, { ...USHER_DOCK, S, starsById, preview: previewUsher, onPick: onUsher });
  wireUnlockDock(app, { ...CHURCH_DOCK, S, starsById, preview: previewChurch });
  wireOutfit();
  // "Play together": a small chip, a short setup, then a round for two (the next round starts solo again)
  wireTogetherChip(app, () => {
    const last = STAGES.find((st, i) => st.id === S.settings().lastStage && isOpen(i, starsOf)) ?? STAGES[0];
    const mine = myUsher().id, pair0 = { blue: pair.blue && usherIsOpen(usherById(pair.blue)) ? pair.blue : mine, red: pair.red && usherIsOpen(usherById(pair.red)) ? pair.red : (USHERS.find((u) => u.id !== mine && !u.opensAfter && !u.opensStat) ?? USHERS[0]).id };
    const pick0 = { outfit: pendingOutfit && isItemOpen(outfitById(pendingOutfit), { state: getUnlockState(S), starsById }) ? pendingOutfit : myOutfit().id };
    openTogetherSetup({
      choices: stageChoices(STAGES, (i) => isOpen(i, starsOf), (st, i) => `Get two stars in ${(st.opensAfter ? stageById(st.opensAfter) : STAGES[i - 1]).name} to open ${st.name}.`), chosen: last.id,
      ask: "Pick an usher each. Ready?",
      onPlay: (id) => { pair = { ...pair0 }; pendingOutfit = pick0.outfit; armTogether(); location.hash = `#/play/${id}`; } });
    addUsherRows(pair0, pick0);
  });
  speak("Families are coming to Mass! Can you find everyone a seat? Pick a church.");
}
/** The ushers Blue and Red picked on the setup sheet (kept for "Play together again"). */
let pair = {};
/** The usher you picked (if it's open; else the first). */
function myUsher() { const u = usherById(S.settings().usher); return usherIsOpen(u) ? u : USHERS[0]; }
/** The unlock kit remembers the worn usher too (its card): keep it the same as the game's own setting. */
const syncUsherPick = () => { const u = myUsher(); if (getUnlockState(S).equipped.usher !== u.id) equipItem(S, "usher", u.id); };

// Play together: each player picks their own usher (their rules for their side's pews), and you wear one outfit. Each row opens the same picture grid
// as the home cards; each pick lives in its own small in-memory copy of the unlock state, so the saved usher and outfit never change here.
function addUsherRows(pair, pick) {
  const sheet = [...document.querySelectorAll(".tg-back .tg-sheet")].pop();
  if (!sheet) return;
  const mk = (who, { dock, label, get, set, preview, say: sayIt }) => {
    const Who = who === "blue" ? "Blue" : who === "red" ? "Red" : "";
    let mem = getUnlockState(S);
    mem.equipped[dock.category] = get();
    const SS = { settings: () => ({ ...S.settings(), unlocks: mem }), setSetting: (k, v) => { if (k === "unlocks") mem = v; } };
    const row = document.createElement("div");
    row.className = `tg-who tg-chef-row ${dock.category} ${who}`;
    const paint = () => {
      const it = dock.items.find((i) => i.id === get());
      row.innerHTML = `<span class="tg-who-label ${who === "shared" ? "" : who}">${who === "blue" ? "🔵" : who === "red" ? "🔴" : "👔"} ${esc(label)}</span>
        <button type="button" class="tg-chef-open ${who}" data-tg-pick="${dock.category}-${who}" aria-haspopup="dialog" aria-label="Change ${esc(label)}, now ${esc(it.name)}">
          <span class="tg-chef-pic" style="background:${esc(it.swatch ?? "#eee")}" aria-hidden="true"><span class="sw-emoji">${it.icon}</span><img class="sw-img" data-uimg src="${esc(it.img)}" alt=""></span>
          <b>${esc(it.name)}</b><span class="tg-chef-change">Change ›</span></button>`;
      row.querySelector("button").addEventListener("click", () => {
        speak(sayIt);
        openUnlockSheet({ ...dock, label, S: SS, starsById, preview, onPick: (item) => set(item.id), onClose: paint });
      });
    };
    paint();
    return row;
  };
  const rows = [
    mk("blue", { dock: USHER_DOCK, label: "Blue's usher", get: () => pair.blue, set: (id) => { pair.blue = id; }, preview: previewUsher, say: "Blue, pick your usher!" }),
    mk("red", { dock: USHER_DOCK, label: "Red's usher", get: () => pair.red, set: (id) => { pair.red = id; }, preview: previewUsher, say: "Red, pick your usher!" }),
    mk("shared", { dock: OUTFIT_DOCK, label: "Your outfit", get: () => pick.outfit, set: (id) => { pick.outfit = id; }, preview: previewOutfit, say: "Pick the outfit you both wear!" }),
  ];
  const anchor = sheet.querySelector(".tg-who:not(.tg-chef-row)") ?? sheet.querySelector("[data-go]");
  rows.forEach((r) => anchor.before(r));
}

// what to say: most lines once a round, never too close together
function talker(bubble) {
  let quietUntil = 0;
  const said = new Set();
  const talk = (text, { urgent = false } = {}) => {
    const now = performance.now();
    if (!urgent && now < quietUntil) return false;
    quietUntil = now + 2500;
    say(bubble, text);
    return true;
  };
  talk.once = (key, text, opts) => { if (said.has(key)) return; if (talk(text, opts)) said.add(key); };
  return talk;
}

const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const dots = (fam, n = fam.size - fam.seated) => `<span class="fam" style="--c:${fam.color}">${"<i></i>".repeat(n)}</span>`;

function viewPlay(stageId) {
  // "Play" in the top bar (#/play, no stage): the next stage, like the Games page's ▶ Play; #/play/daily: Today's Challenge
  const daily = stageId === "daily", dateKey = todayKey();
  const two = !daily && takeTogether(); // set up on the home page; every new round starts solo again (Today's Challenge is always solo)
  const stage = daily ? dailyStage(STAGES, "usher", dateKey) : (stageId ? stageById(stageId) : playStage()), si = STAGES.indexOf(stage);
  if (!daily && !isOpen(si, starsOf)) { location.hash = "#/"; return; }
  if (!daily) S.setSetting("lastStage", stage.id);
  const service = stage.rite === "byzantine" ? "Liturgy" : "Mass"; // a Byzantine church: the Divine Liturgy, not Mass
  const outfit = two && pendingOutfit && isItemOpen(outfitById(pendingOutfit), { state: getUnlockState(S), starsById }) ? outfitById(pendingOutfit) : myOutfit();
  const tracker = createRunTracker({ S, items: ALL_ITEMS, starsById });
  document.body.classList.add("in-game", "usher-game");
  app.innerHTML = `
    <section class="ush-play${stage.endless ? " night" : ""}">
      <canvas class="nave" aria-label="The church: tap a pew to walk the family there, swipe to make room"></canvas>
      <div class="pew-btns" data-pew-btns></div>
      <div class="hud">
        <a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a>
        <div class="clock" aria-label="${stage.endless ? "How long you've been ushering" : `Time until ${service}`}"><span class="clock-label">${daily ? "📅 " : ""}${stage.endless ? "🌙 Night" : `${service} in`}</span> <b data-clock>${stage.endless ? "0:00" : "2:00"}</b></div>
        <div class="score"><b data-score>0</b></div>
        <button class="icon-btn toggle" data-voice title="Read aloud">🔊</button>
      </div>
      ${two ? `<div class="line-up two" aria-label="Families waiting">${["blue", "red"].map((side) => `<div class="lu ${side}"><span data-with="${side}"></span><span class="queue" data-queue="${side}"></span>${stage.endless ? `<span class="wait-meter" data-wait="${side}" aria-label="How long the ${side} line at the doors is"></span>` : ""}</div>`).join("")}</div>`
        : `<div class="line-up" aria-label="Families waiting"><span data-with=""></span><span class="queue" data-queue=""></span>${stage.endless ? `<span class="wait-meter" data-wait="" aria-label="How long the line at the doors is"></span>` : ""}</div>`}
      <div class="pins" aria-hidden="true"></div>
      <div class="bubble ush-bubble" aria-live="polite"><span class="mascot" aria-hidden="true">⛪</span><p class="say"></p></div>
      <div class="pops" aria-hidden="true"></div>
    </section>`;
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const $ = (s) => app.querySelector(s);
  const bubble = $(".ush-bubble"), popsEl = $(".pops"), pinsEl = $(".pins"), canvas = $("canvas.nave"), btns = $("[data-pew-btns]");
  const talk = talker(bubble);
  // teach by doing (kit/playfirst.js): on a kid's first rounds a hand shows the first tap and the second, once per kid; never with two players or in Today's Challenge
  const coach = two || daily ? null : coachFor(S, (line) => talk(line, { urgent: true }));
  const tip = (id, lines, at) => !!coach?.tip(id, vary(`tip-${id}`, lines), at);
  const tipDone = (id) => coach?.done(id);
  let alive = true, raf = 0, nave = null, stopGp = null, onResize = null;
  // the round's window/controller hooks: released on every way out (finish, back, a new round)
  const releaseInput = () => { stopGp?.(); stopGp = null; if (onResize) removeEventListener("resize", onResize); onResize = null; };
  // each side (or the one solo line) has its own state: is its usher walking, and which family is at its doors
  const sides = two ? ["blue", "red"] : [undefined];
  const lane = new Map(sides.map((side) => [side, { walking: false, lastFront: null }]));
  const withSel = (side, k) => `[data-${k}="${side ?? ""}"]`;

  (async () => {
    say(bubble, "Opening the church doors…", { speakText: false });
    const models = await loadModels(MODELS);
    if (!alive) return;
    const openUsher = (id) => { const u = usherById(id); return usherIsOpen(u) ? u : myUsher(); };
    const whoBy = two ? { blue: openUsher(pair.blue), red: openUsher(pair.red) } : null;
    const who = whoBy?.blue ?? myUsher();
    nave = createNave(canvas, { models, rite: stage.rite, night: !!stage.endless, usherId: who.id, speed: who.speed, two,
      usherIds: two ? { blue: whoBy.blue.id, red: whoBy.red.id } : {}, speeds: two ? { blue: whoBy.blue.speed, red: whoBy.red.speed } : {}, outfitId: outfit.id, churchStyle: wornLook(CHURCH_DOCK), feast: stage.id,
      seats: two ? TOGETHER.seats : undefined }); // two players: longer pews (and a wider church to hold them)
    const fitView = () => nave?.resize({ top: ($(".hud")?.offsetHeight ?? 56) + 6, bottom: (bubble.offsetHeight || 60) + ($(".line-up")?.offsetHeight ?? 40) + 20 });
    fitView(); onResize = fitView; addEventListener("resize", fitView);
    const g = newGame({ seed: daily ? dailySeed("usher", dateKey) : Math.floor(Math.random() * 1e9), stage, usher: who, players: two ? 2 : 1, ushers: whoBy ?? {} });
    window.__usher = { game: g, nave }; // (for the browser tests)
    const laneAt = (side) => (two ? g.lanes[side].at : g.at);
    for (const side of sides) { nave.family(current(g, side), side); lane.get(side).lastFront = current(g, side)?.id ?? null; }
    nave.sync(g);
    // two players: a shared score, and each side's people seated
    const counters = two ? togetherCounters($(".ush-play"), { top: `${($(".hud")?.offsetHeight ?? 56) + 2}px` }) : null;
    talk(two ? "Blue seats the left pews. Red seats the right pews. Families are coming in on both sides!" : stage.say, { urgent: true });

    const pop = (text, x, y, cls = "") => { const el = document.createElement("div"); el.className = "pop " + cls; el.textContent = text; el.style.left = x + "px"; el.style.top = y + "px"; popsEl.append(el); setTimeout(() => el.remove(), 1200); };
    const popAt = (id, text, cls = "") => { const p = nave.pewScreen(id); pop(text, p.x, p.y - 20, `${cls} ${two ? sideOfPew(id) : ""}`); };

    // ── a big button by each pew (its empty seats on it): the only way to pick a pew, so taps land cleanly ──
    btns.innerHTML = g.pews.map((p) => `<button type="button" class="pew-btn${p.standing ? " stand" : ""}${two ? ` ${sideOfPew(p.id)}` : ""}" data-pew="${p.id}" aria-label="${p.standing ? "Standing room" : `Pew ${p.id + 1}`}"></button>`).join("");
    const btnOf = (id) => btns.querySelector(`[data-pew="${id}"]`);
    const spotOf = (id) => () => { const r = btnOf(id)?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
    // the pew the hand shows first: a seat for the whole family if there is one
    const pewForHand = () => { const f = current(g), need = f ? f.size - f.seated : 1; return (g.pews.find((p) => !p.standing && p.seats.filter((x) => !x).length >= need) ?? g.pews.find((p) => !p.standing) ?? g.pews[0]).id; };
    // a pew is picked by its button or by tapping the pew itself (a swipe never picks one)
    const choose = async (id, player) => {
      if (g.over || id == null) return;
      const side = two ? sideOfPew(id) : undefined, L = lane.get(side);
      if (L.walking) return;
      const r = tapPew(g, id, player);
      if (r.type === "other-side") return; // the other player's pew: nothing happens, quietly
      if (r.type === "walk") {
        L.walking = true; sfx.tap(); nave.sync(g); tipDone("walk");
        await nave.walkTo(id, side); L.walking = false;
        // the experienced usher: people scoot as soon as you get there
        if (autoScoot(g, id).type === "scooted") { tracker.bump("scoots", 1); sfx.whoosh(); nave.sync(g); talk.once("auto", "Scoot over, please! People make room right away for the experienced usher."); }
        const empty = g.pews[id].seats.filter((s) => !s).length;
        if (current(g, side) && empty === 0) talk("This pew is full. Tap a different pew!");
        else if (!tip("sit", ["Now tap the button again to seat them!", "Tap the button to sit the family down!"], spotOf(id))) talk.once("at-pew", (whoBy?.[side ?? "blue"] ?? who).noScoot ? "Tap the pew again to seat them!" : "Swipe to make room, then tap the button again to seat them!");
        return;
      }
      if (r.type === "full") { sfx.tap(); talk("This pew is full. Tap a different pew!", { urgent: true }); return; }
      if (r.type === "some") {
        tracker.bump("people", r.placed.length); if (g.pews[id].standing) tracker.bump("standing", r.placed.length);
        tipDone("sit"); L.walking = true; sfx.chime(); await nave.sync(g); L.walking = false;
        if (two) counters.set(side, g.by[side].people);
        if (!g.over) talk(`${NUM[r.left] ?? r.left} more to seat. Tap another pew!`, { urgent: true }); return;
      }
      if (r.type === "seated") {
        tracker.bump("people", r.placed.length); if (g.pews[id].standing) tracker.bump("standing", r.placed.length);
        if (r.together) tracker.bump("together", 1);
        if (r.quick) tracker.bump("quick", 1);
        tipDone("sit"); L.walking = true; const entered = nave.sync(g);
        if (two) counters.set(side, g.by[side].people);
        if (g.pews[id].standing) talk.once("stand", "They can stand at the back. A seat is better, but standing works when the pews are full!", { urgent: true });
        const rel = religious(g.families[r.family]); // monks or nuns who came together aren't "a family"
        if (r.together) { sfx.win(); popAt(id, `Together! +${r.points}`, "good"); talk(rel ? vary(`together-${rel}`, [`The ${rel}, side by side!`, "Together! Wonderful!", `Perfect, the ${rel} all together!`]) : vary("together", ["Together! Wonderful!", "The whole family, side by side!", "Perfect, all together!"])); }
        else { sfx.chime(); popAt(id, `+${r.points}`); if (rel) talk.once(`split-${rel}`, `Seated! The ${rel} like to sit together, so try to keep them in one pew.`); else talk.once("split", "Seated! Families like to sit together, so try to keep them in one pew."); }
        if (r.quick) setTimeout(() => popAt(id, "Quick! ⚡", "quick"), 350);
        await entered;
        if (g.over || !alive) { L.walking = false; return; }
        await nave.walkHome(side); L.walking = false;
        if (g.over || !alive) return;
        nave.family(current(g, side), side);
      }
    };
    // two players: a button belongs to whoever's finger is on that half of the screen (a key press, with no position, to the pew's own side)
    btns.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pew]"); if (!b) return;
      const id = +b.dataset.pew;
      choose(id, two ? (e.detail === 0 ? sideOfPew(id) : sideOfX(e.clientX, innerWidth)) : undefined);
    });
    const gpSide = new Map();
    stopGp = registerGamepadHandler((cur, prev, _dt, padIdx) => {
      if (ended || g.over) return false;
      const side = two ? (padIdx === 1 ? "red" : "blue") : undefined;
      const sidePews = g.pews.filter((p) => !two || sideOfPew(p.id) === side);
      if (!sidePews.length) return false;
      let sel = gpSide.get(padIdx) ?? sidePews[0].id;
      if (cur.up && !prev.up) { const i = sidePews.findIndex((p) => p.id === sel); sel = sidePews[(i - 1 + sidePews.length) % sidePews.length].id; gpSide.set(padIdx, sel); btnOf(sel)?.focus?.(); sfx.tap(); }
      if (cur.down && !prev.down) { const i = sidePews.findIndex((p) => p.id === sel); sel = sidePews[(i + 1) % sidePews.length].id; gpSide.set(padIdx, sel); btnOf(sel)?.focus?.(); sfx.tap(); }
      if (cur.a && !prev.a) choose(sel, side);
      if ((cur.left && !prev.left) || (cur.right && !prev.right)) {
        const at = laneAt(side);
        if (at != null && !lane.get(side).walking) {
          const r = scoot(g, at, cur.left ? -1 : 1);
          if (r.type === "scooted") { tracker.bump("scoots", 1); sfx.whoosh(); nave.sync(g); } else sfx.tap();
        }
      }
      return true;
    });

    // ── a tap on a pew picks it; a swipe anywhere scoots the pew you're at (it never picks a different pew) ──
    const downs = new Map(); // one per finger (two kids can tap and swipe at once); in two players each finger keeps the half of the screen it first touched
    canvas.addEventListener("pointerdown", (e) => { downs.set(e.pointerId, { x: e.clientX, y: e.clientY, player: two ? sideOfX(e.clientX - canvas.getBoundingClientRect().left, canvas.clientWidth) : undefined }); });
    canvas.addEventListener("pointercancel", (e) => downs.delete(e.pointerId));
    canvas.addEventListener("pointerup", (e) => {
      const down = downs.get(e.pointerId); downs.delete(e.pointerId);
      if (!down || g.over) return;
      const dx = e.clientX - down.x, side = two ? down.player : undefined;
      if (Math.abs(dx) < 24) { if (Math.abs(e.clientY - down.y) < 24) choose(nave.pick(e.clientX, e.clientY), down.player); return; }
      const at = laneAt(side);
      if (at === null || lane.get(side).walking) { sfx.tap(); talk.once("swipe-first", "Pick a pew first, then swipe to make room."); return; }
      // toward the wall is +1 (a left pew's wall is on the left of the screen, a right pew's on the right)
      const dir = (at % 2 === 0 ? -dx : dx) > 0 ? 1 : -1;
      const r = scoot(g, at, dir);
      if (r.type === "shy") { sfx.tap(); talk.once("shy", "The young usher is too shy to ask people to scoot. Find a pew with room!", { urgent: true }); return; }
      if (r.type === "scooted") { tracker.bump("scoots", 1); sfx.whoosh(); nave.sync(g); talk.once("scooted", "Scoot over, please! Now tap the button to seat the family."); }
      else sfx.tap();
    });

    // ── the clock, arrivals, people going home, and what's on screen ──
    let last = performance.now(), ended = false, endReason = null;
    const pins = new Map();
    const frame = (now) => {
      if (!alive) return;
      const dt = document.hidden ? 0 : Math.min(0.1, (now - last) / 1000); last = now;
      if (!ended) {
        for (const ev of tick(g, dt)) {
          if (ev.type === "arrive") { sfx.pop(); talk.once("arrive", stage.endless ? "Someone else came to pray!" : two ? "More families just came in!" : "Another family just came in!"); if (stage.endless && Math.max(...sides.map((s) => (two ? g.lanes[s] : g).queue.length)) >= stage.maxLine - 1) talk("The line at the doors is getting long!", { urgent: true }); }
          else if (ev.type === "leave") { nave.personLeave(ev.pid); talk.once("leave", "Someone finished praying and went home. A seat is free!"); }
          else if (ev.type === "end") { ended = true; endReason = ev.reason ?? "mass"; }
        }
        for (const side of sides) {
          const L = lane.get(side), ln = two ? g.lanes[side] : g, fam = current(g, side);
          if (fam && fam.id !== L.lastFront && !L.walking && ln.at === null) { L.lastFront = fam.id; nave.family(fam, side); }
          if (fam && fam.id === L.lastFront && !L.walking && ln.at === null && !fam.announced) {
            fam.announced = true;
            if (!two) { if (!tip("walk", ["A family! Tap a pew to walk them there.", "Tap a pew, and you walk the family to it!"], spotOf(pewForHand()))) talk(`${fam.size === 1 ? "One person" : religious(fam) ? `${cap(NUM[fam.size] ?? fam.size)} ${religious(fam)}` : `A family of ${NUM[fam.size] ?? fam.size}`}! Tap a pew for them.`); }
            else talk.once(`first-${side}`, `${side === "blue" ? "Blue" : "Red"}, ${fam.size === 1 ? "one person" : religious(fam) ? `${NUM[fam.size] ?? fam.size} ${religious(fam)}` : `a family of ${NUM[fam.size] ?? fam.size}`}! Tap a pew on your side.`); // said once for each side
          }
          if (!fam && L.lastFront !== null && !L.walking) { L.lastFront = null; nave.family(null, side); }
          $(withSel(side, "with")).innerHTML = fam ? `<b>Now:</b> ${dots(fam)}` : "";
          // Adoration: the night ends when the line at the doors fills this meter (one box a person or family waiting)
          const meter = $(withSel(side, "wait"));
          if (meter) { const n = Math.min(ln.queue.length, stage.maxLine), html = `🚪 ${"<i class=on></i>".repeat(n)}${"<i></i>".repeat(stage.maxLine - n)}`;
            if (meter.innerHTML !== html) meter.innerHTML = html; meter.classList.toggle("danger", n >= stage.maxLine - 2); }
          $(withSel(side, "queue")).innerHTML = ln.queue.length > 1 ? `<b>Next:</b> ${ln.queue.slice(1, 4).map((id) => dots(g.families[id])).join("")}${ln.queue.length > 4 ? ` <b>+${ln.queue.length - 4}</b>` : ""}` : "";
        }
        const secs = stage.endless ? Math.floor(g.t) : Math.max(0, Math.ceil(g.length - g.t));
        $("[data-clock]").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
        $("[data-score]").textContent = g.score;
        // the pew buttons: where each pew is on screen; the one you're at says "Sit!"
        for (const { id, standing } of g.pews) {
          const b = btnOf(id), at = nave.pewButton(id);
          b.style.left = at.x + "px"; b.style.top = at.y + "px";
          // no numbers on them: counting the empty seats is part of the game
          // standing room at the back shows a 🧍 (fewer points than a seat)
          const here = laneAt(two ? sideOfPew(id) : undefined) === id, label = here ? (standing ? "Stand!" : "Sit!") : standing ? "🧍" : "";
          if (b.textContent !== label) b.textContent = label;
          b.classList.toggle("here", here); b.disabled = lane.get(two ? sideOfPew(id) : undefined).walking;
          b.setAttribute("aria-label", here ? (standing ? "Have them stand here" : "Seat them in this pew") : standing ? "Standing room at the back" : `Pew ${id + 1}`);
        }
        // the Sacristan knows every pew: the ones with room for the whole family glow (each player's own side when two)
        if (sides.some((side) => (two ? whoBy[side] : who).glow)) {
          const ids = [];
          for (const side of sides) {
            const fam = current(g, side);
            if (!(two ? whoBy[side] : who).glow || !fam) continue;
            const need = fam.size - fam.seated;
            for (const p of g.pews) if (!p.standing && (!two || sideOfPew(p.id) === side) && longestRun(p) >= need) ids.push(p.id);
          }
          nave.hintPews(ids);
        }
        // the 📌 over anyone who won't scoot
        const seen = new Set();
        for (const st of nave.stayers()) {
          seen.add(st.pid);
          let el = pins.get(st.pid); if (!el) { el = document.createElement("span"); el.className = "pin"; el.textContent = "📌"; pinsEl.append(el); pins.set(st.pid, el); }
          el.style.left = st.x + "px"; el.style.top = st.y + "px";
        }
        for (const [pid, el] of pins) if (!seen.has(pid)) { el.remove(); pins.delete(pid); }
        if (ended) finish();
      }
      nave.update(dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    async function finish() {
      coach?.stop();
      btns.hidden = true;
      for (const el of pins.values()) el.remove(); pins.clear(); // (the camera moves now: the 📌 would be left behind)
      if (counters) counters.el("blue").parentElement.style.display = "none"; // (they'd cover the doors the servers come out of)
      if (endReason === "full") {
        say(bubble, `The church is full! ${service === "Liturgy" ? "The Divine Liturgy" : "Mass"} can start early. Ding, dong! Thank you for being ${two ? "such kind ushers" : "such a kind usher"}!`);
        await nave.procession();
        await new Promise((r) => setTimeout(r, 1200));
      } else if (endReason === "line") {
        const m = Math.floor(g.t / 60), sec = Math.floor(g.t % 60);
        say(bubble, `The line at the doors got too long. Time to rest! You ushered for ${m} minute${m === 1 ? "" : "s"} and ${sec} seconds.`);
        await new Promise((r) => setTimeout(r, 3500));
      } else {
        say(bubble, `Ding, dong! ${service === "Liturgy" ? "The Divine Liturgy" : "Mass"} is starting. Thank you for being ${two ? "such kind ushers" : "such a kind usher"}!`);
        await nave.procession();
        await new Promise((r) => setTimeout(r, 1200));
      }
      if (!alive) return;
      const stars = starsFor(g), nextStage = STAGES[si + 1];
      let newBest, beatBest = false, bestLine, opens = !daily && nextStage && !nextStage.endless && Math.max(stars, starsOf(stage)) >= 2;
      if (daily) {
        const dr = S.saveDaily(dateKey, g.score, stars);
        newBest = dr.newBest;
        bestLine = `<p class="final-score">📅 Today (${esc(todayLabel())}) · <b>${g.score}</b>${dr.newBest ? " · new daily best!" : ` · today's best: ${dr.best}`}</p>`;
      } else {
        const old = S.settings()[bestKey(stage, two)] || 0;
        const best = Math.max(old, g.score);
        newBest = g.score > old;
        beatBest = newBest && old > 0; // bonus bells only for beating a best you had
        S.setSetting(bestKey(stage, two), best);
        bestLine = `<p class="final-score">${two ? "Together you scored" : "You scored"} <b>${g.score}</b>${newBest ? " · a new best!" : ` · ${two ? "your best together" : "your best"}: ${best}`}</p>`;
        if (two) bestLine = `<p class="final-score">${newBest ? "A new best together!" : `Your best together: ${best}`}</p>`; // (the big score is in the card below)
      }
      cancelAnimationFrame(raf); releaseInput(); nave.dispose(); nave = null;
      document.body.classList.remove("usher-game");
      showFinish(app, { id: daily ? `daily-${dateKey}` : progressId(stage), stars, mistakes: 0, byStars: true, newBest: beatBest,
        title: daily ? (newBest ? "New daily best!" : "Today's Challenge!") : newBest ? "A new best!" : stage.endless ? "What a night!" : `Everyone's ready for ${service === "Liturgy" ? "the Liturgy" : "Mass"}!`,
        done: `${two ? "Together you scored" : "You scored"} ${g.score}.`, again: daily ? "#/play/daily" : `#/play/${stage.id}`, onAgain: route, next: opens ? { href: `#/play/${nextStage.id}`, label: `${nextStage.icon} ${nextStage.name}` } : null });
      if (two) {
        const sum = togetherSummaryHtml({ blue: g.by.blue.people, red: g.by.red.people }, { verb: "seated", thing: "person", things: "people", score: g.score, stars, need: stars < 3 ? `${g.stage.star3} for three stars` : "" });
        app.querySelector(".finish h1")?.insertAdjacentHTML("afterend", sum.html);
        addPlayTogetherAgain(app, { onAgain: route });
        whenQuiet().then(() => { if (alive) speak(sum.spoken); }); // after the sticker line, not over it
      }
      app.querySelector(".finish h1")?.insertAdjacentHTML("afterend", `${bestLine}
        <p class="muted">${stage.endless ? `ushered ${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, "0")} · ${g.left} went home · ` : ""}${g.together} families together · ${g.split} split up · ${g.seatedPeople} people seated${stars < 3 ? ` · ${g.stage.star3} for three stars` : ""}</p>`);
      // like Bell Tower: one card for the usher (the same picture grid and live look as the home screen), the outfit and church to pick for next time,
      // and the prize reveals one after another: a new usher, then a new outfit, then a new church look
      tracker.checkNow({ starsById });
      const freshAll = tracker.takeFresh(), freshOf = (cat) => freshAll.filter((i) => i.category === cat);
      const onUsher = (item) => S.setSetting("usher", item.id);
      let outfitCtl = null, churchCtl = null;
      if (!two) {
        syncUsherPick(); outfitPics(!!myUsher().woman);
        const after = (html) => app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", html);
        // (added bottom-up: the last one added sits right under the buttons)
        const pickOf = (dock, preview) => {
          const html = renderFinishUnlockPick({ ...dock, label: `Pick ${dock.label.replace(/^Your /, "your ")} for next time`, S, starsById, freshIds: new Set(freshOf(dock.category).map((i) => i.id)), max: 4 });
          if (html) after(html);
          return html ? wireFinishUnlockPick(app, { ...dock, S, preview, starsById }) : null;
        };
        churchCtl = pickOf(CHURCH_DOCK, previewChurch); outfitCtl = pickOf(OUTFIT_DOCK, previewOutfit);
        after(`<div class="finish-pick finish-chef" data-finish-usher>${renderUnlockDock({ ...USHER_DOCK, S, starsById, compact: true, solo: true })}</div>`);
        wireUnlockDock(app, { ...USHER_DOCK, S, starsById, preview: previewUsher, onPick: onUsher });
      }
      const reveals = [
        [freshOf("usher"), { category: "usher", preview: previewUsher, onEquip: onUsher }],
        [freshOf("outfit"), { category: "outfit", preview: previewOutfit, onEquip: (item) => outfitCtl?.sync?.(item.id) }],
        [freshOf("churchStyle"), { category: "churchStyle", preview: previewChurch, onEquip: (item) => churchCtl?.sync?.(item.id) }],
      ].filter(([items]) => items.length);
      const next = (k) => { if (reveals[k]) mountUnlockReveal(app, { items: reveals[k][0], S, ...reveals[k][1], onClose: () => next(k + 1) }); };
      next(0);
      // the finish screen's "All Angelio games" goes to the games page here, not the home page
      const all = app.querySelector(".finish .finish-links a[href=\"https://angelio.org/\"]"); if (all) all.href = "https://angelio.org/games/";
    }
  })();

  return () => { alive = false; coach?.stop(); cancelAnimationFrame(raf); releaseInput(); nave?.dispose(); nave = null; };
}

installClickSounds();
jingleOnce("usher", () => S.settings().sounds);
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
