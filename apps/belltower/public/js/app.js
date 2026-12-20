// Bell Tower: climb a bell tower floor by floor and ring real hymns on bells made in code (apps/belltower).
// Floors and runs live in floors.js, hymns in hymns.js, the rules in ring.js, sounds in audio.js, the screen in
// tower.js, one round in play.js, the saints who ring with you in ringers.js, the Bell Ringer's Book in book.js.
import * as S from "./kit/store.js";
S.init("belltower:v1", { best: 0, ringer: "brother", book: [], amens: 0, season: "" });

import { createRouter } from "./kit/router.js";
import { speak as kitSpeak, stop, whenQuiet, preload as kitPreload } from "./kit/tts.js";
import { pointTo } from "./kit/point.js";
import { sfx } from "./kit/sound.js";
import * as FX from "./kit/fx.js";
import { pickPlay, firstVisit, coachFor } from "./kit/playfirst.js";
import { voiceLine, sentences } from "./voice.js";
import { vary, todayKey, todayLabel, dailySeed, dailyStage } from "./kit/vary.js";
import { esc, showFinish, stickerBook, viewGrownups, installClickSounds, wireVoiceToggle } from "./kit/ui.js";
import { FLOORS, floorById, isOpen, planRun, seeded, ENDLESS, hasBeat, metroKey, metroOn, medleyHymns } from "./floors.js";
import { RINGERS, ringerById, ringerOpen, ringerItems } from "./ringers.js";
import { createRunTracker, getUnlockState, equipItem, equippedItem, renderUnlockDock, renderUnlockPair, wireUnlockDock, openUnlockSheet, renderFinishUnlockPick, wireFinishUnlockPick, mountUnlockReveal } from "./kit/unlocks.js";
import { hymnById, notesOf, wordsOf, WAITING } from "./hymns.js";
import { churchYear, seasonTags, SEASON_CHOICES } from "./church.js";
import { PAGES, pageById } from "./book.js";
import { sayNotes } from "./notes.js";
import { mountSongbook } from "./songbook.js";
import { starsFor } from "./ring.js";
import { togetherChip, wireTogetherChip, openTogetherSetup, armTogether, takeTogether, togetherCounters, togetherSummaryHtml, stageChoices, addPlayTogetherAgain } from "./kit/together.js";
import { pairSide, pairPlan, pairFloors, pairOpen, pairNeeds, PAIR_SKIP } from "./pair.js";
import { mountTower } from "./tower.js";
import { towerFor } from "./belfry.js";
import { playRun, runLines } from "./play.js";
import { loadPortraits } from "./portraits.js";
import { towerItems, bellItems, previewTower, previewBells } from "./styles.js"; // "Your tower" and "Your bells" (the looks)
import * as A from "./audio.js";

const app = document.getElementById("app");
// The voice in play: one line at a time (voice.js). Leaving a screen drops what's still waiting to be said.
// Every line Bell Tower says goes through these two, so note names are said "doe, ray, me, fah, sol, la, tee"
// (notes.js sayNotes) while the bubble and the book keep the written "do, re, mi". New words make new voice clips,
// so clips saved with the old sounds aren't used again.
const speak = (line, opts) => kitSpeak(sayNotes(line), opts);
const preload = (lines) => kitPreload(lines.map(sayNotes));
const voice = voiceLine(speak);
const quietAll = () => voice.quiet().then(() => whenQuiet());
// The pointing hand of the screen showing now (kit/point.js): stopped when the screen changes. In play it comes after
// the kit's 3 quiet seconds (a round can't wait long); on the menu and the finish screen after 8 (Fix & Type's wait).
const MENU_WAIT_MS = 8000;
let hand = null;
const stopHand = () => { hand?.stop(); hand = null; };
const GAMES = "https://angelio.org/games/";
const route = createRouter([
  [/^$/, () => viewHome()],
  [/^menu$/, () => viewHome(true)],
  [/^play(?:\/([a-z-]+))?$/, viewPlay],
  [/^songs$/, () => mountSongbook(app)],
  [/^songs\/([a-z0-9-]+)$/, (id) => mountSongbook(app, id)],
  [/^book$/, viewBook],
  [/^grownups$/, viewGrown],
], { before() { voice.clear(); stopHand(); stop(); FX.clearFx(); document.body.classList.remove("in-game", "bell-game"); } });

const progressId = (f) => `belltower-${f.id}`;
const bestKey = (f, two = false) => (two ? `best2-${f.id}` : `best-${f.id}`); // two players keep their own best
const starsOf = (f) => S.progress(progressId(f)).stars;
const starsById = (id) => starsOf(floorById(id));
const amens = () => S.settings().amens ?? 0; // King David joins after a few Amens
const myRinger = () => { const r = ringerById(S.settings().ringer); return ringerOpen(r, starsById, amens()) ? r : RINGERS[0]; };
// The ringer card (like Saints Match's helper and Procession's crew): a picture, the rule, and for the locked ones what opens them.
const RINGER_DOCK = { items: ringerItems((id) => floorById(id).name), category: "ringer", label: "Your ringer", icon: "🔔", kind: "who" };
// The kit counts Amens like any stat (King David's goal); the card's saved pick follows the game's own setting.
// The other two cards: where you ring (the tower, its sky and its town) and what you ring (the bells' look). Locked looks show how to earn them.
const TOWER_DOCK = { items: towerItems(), category: "towerStyle", label: "Your tower", icon: "🏰", kind: "where" };
const BELL_DOCK = { items: bellItems(), category: "bellStyle", label: "Your bells", icon: "🔔", kind: "what", tag: "BELLS" };
const LOOK_ITEMS = [...TOWER_DOCK.items, ...BELL_DOCK.items];
const wornLook = (dock) => equippedItem(S, dock.items, dock.category, { starsById })?.id;
const syncAmens = () => createRunTracker({ S, items: RINGER_DOCK.items, starsById, toast: false }).maxStat("amens", amens());
const syncRingerPick = () => { syncAmens(); if (getUnlockState(S).equipped.ringer !== myRinger().id) equipItem(S, "ringer", myRinger().id); };
// Tapping a ringer (open or not yet) shows him big and alive, with his golden halo (portraits.js: the same picture as in play).
async function previewRinger(canvas, item) {
  const view = canvas.parentElement; canvas.remove();
  const r = ringerById(item.id);
  const pic = (await loadPortraits([r])).get(r.id);
  if (!pic?.frames?.length) return null;
  const img = document.createElement("img");
  img.alt = ""; img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain";
  img.src = pic.frames[0]; view.appendChild(img);
  let k = 0;
  const t = pic.frames.length > 1 ? setInterval(() => { img.src = pic.frames[++k % pic.frames.length]; }, 1000 / (pic.fps || 2)) : 0;
  return () => { clearInterval(t); img.remove(); };
}
const season = () => churchYear(new Date(), S.settings().season || "");
const gamesLink = `<p class="center games-link"><a class="btn small ghosty" href="${GAMES}">🎮 All the Angelio games</a></p>`;
// The names every arcade game uses (hub/test/games-play.test.js): a floor is a stage.
const STAGES = FLOORS, stageById = floorById;
const playStage = () => pickPlay({ stages: STAGES, isOpen, starsOf, last: S.settings().lastStage });
const SEASON_ICON = { advent: "🕯️", christmas: "⭐", lent: "🌿", "holy-week": "✝️", easter: "🌅", pentecost: "🔥", ordinary: "🌱" };

/** A page of the Bell Ringer's Book: its line the first time it comes up (it's saved), or null. */
let newPages = [];
function learn(id) {
  const book = S.settings().book ?? [];
  if (book.includes(id)) return null;
  const p = pageById(id);
  if (!p) return null;
  S.setSetting("book", [...book, id]);
  newPages.push(p);
  return p.line;
}

const METRO_ON = ["Metronome on. Tick, tock: it keeps the beat!", "Metronome on. Ring with the ticks!"];
const METRO_OFF = ["Metronome off. Keep the beat yourself!", "Metronome off."];
const NO_METRO = "Ready for a challenge? Try it again without the metronome!";
// The coach's first-round tips (play.js), made ahead with the round's lines.
const TIPS = ["Ring the bells the tower rang, in the same order!", "Ring each note's bell when it reaches the yellow line!", "Hold the glowing pad while the choir sings!", "Ring the bell when its light reaches the bottom!"];

// "Try again without the metronome": the same round again (the same seed and count, so the same hymn), with it off.
let replay = null;
let pairPicks = null; // { blue, red }: each player's ringer, picked on the "Play together" sheet (kept for the next round, and "Play together again")
const setMetroFor = (key, on) => {
  const m = { ...(S.settings().metro ?? {}) };
  if (on) delete m[key]; else m[key] = false;
  S.setSetting("metro", m);
};

// Lines in play show in the ringer's bubble and wait their turn (voice.js): a small one ("Your turn!") is let go when
// the voice is busy, so nothing is ever cut off halfway.
function speakIn(bubbleSay, line, { soft = false, key } = {}) {
  if (bubbleSay) bubbleSay(line);
  voice.say(line, { soft, key });
}

// The first tap of a visit rings a little peal (and wakes the sound up, which browsers only allow after a tap).
let pealed = false;
addEventListener("pointerdown", () => {
  A.ctx();
  if (pealed || document.body.classList.contains("bell-game")) return;
  pealed = true;
  try { if (sessionStorage.getItem("belltower:peal")) return; sessionStorage.setItem("belltower:peal", "1"); } catch { /* play anyway */ }
  [7, 4, 2, 0].forEach((d, i) => A.ring(d, { at: A.now() + 0.05 + i * 0.16, vol: 0.55 }));
}, true);

function viewHome(menu = false) {
  const first = menu ? null : firstVisit(S, STAGES);
  if (first) { location.replace(`#/play/${first.id}`); return; }
  syncRingerPick();
  const cy = season();
  const dKey = todayKey(), dFloor = dailyStage(FLOORS, "belltower", dKey), dRec = S.dailyRecord(dKey);
  const pages = (S.settings().book ?? []).length;
  app.innerHTML = `
    <section class="home-head">
      <div class="home-title-wrap">
        <h1 class="home-title">Bell Tower</h1>
        <p class="home-sub">Ring real hymns on the bells, floor by floor</p>
      </div>
      <span class="season-chip" style="--season:${cy.hex}">${SEASON_ICON[cy.id] ?? "⛪"} ${esc(cy.name)}${cy.pascha && cy.id !== "easter" ? " · Pascha" : ""}</span>
    </section>
    <a class="daily-card" href="#/play/daily">
      <span class="daily-left">
        <span class="daily-badge">📅 Today's Challenge</span>
        <b class="daily-stage">${dFloor.icon} ${esc(dFloor.name)}</b>
        <span class="daily-date">${esc(todayLabel())}</span>
      </span>
      <span class="daily-right">
        <span>${dRec.plays ? `${"★".repeat(dRec.stars)}${"☆".repeat(3 - dRec.stars)} · ${dRec.best}` : "Same bells for all"}</span>
        <span class="daily-cta">${dRec.plays ? "Retry" : "Play"} →</span>
      </span>
    </a>
    <section class="stages stages-7 floors">
      ${FLOORS.map((f, i) => {
        const open = isOpen(i, starsOf), p = S.progress(progressId(f)), best = S.settings()[bestKey(f)] || 0;
        const num = f.endless || f.side ? "" : `${FLOORS.filter((x) => !x.endless && !x.side).indexOf(f) + 1}. `;
        return open
          ? `<a class="stage card${f.endless ? " endless" : ""}${f.side ? " side" : ""}" href="#/play/${f.id}">
              <div class="stage-top"><span class="stage-icon">${f.icon}</span><span class="stage-tag">${f.tag}</span></div>
              <b class="stage-name">${num}${esc(f.name)}</b>
              <span class="stage-sub">${esc(f.sub)}</span>
              <span class="stage-stars">${"★".repeat(p.stars)}${"☆".repeat(3 - p.stars)}${best ? ` · ${best}` : " · Ready"}</span></a>`
          : `<div class="stage card locked" aria-disabled="true">
              <div class="stage-top"><span class="stage-icon">🔒</span><span class="stage-tag">Locked</span></div>
              <b class="stage-name">${num}${esc(f.name)}</b>
              <span class="stage-req">2★ ${esc(floorById(f.after).name)}</span></div>`;
      }).join("")}
    </section>
    ${renderUnlockPair({ ...RINGER_DOCK, S, starsById }, { ...TOWER_DOCK, S, starsById })}
    ${renderUnlockDock({ ...BELL_DOCK, compact: true, solo: true, S, starsById })}
    ${togetherChip()}
    <div class="book-row">
      <a class="book-link card" href="#/book"><span class="book-icon">📖</span><span><b>The Bell Ringer's Book</b><br><span class="muted small">${pages} of ${PAGES.length} pages found</span></span><span class="daily-cta">Read →</span></a>
      <a class="book-link songs-link card" href="#/songs"><span class="book-icon">🎵</span><span><b>Songbook</b><br><span class="muted small">Sing along — notes &amp; words</span></span><span class="daily-cta">Sing →</span></a>
    </div>
    ${stickerBook({ byStars: true })}
    ${gamesLink}`;
  // "Play together": a small chip, a short setup, then one round for two (the next round starts solo again)
  wireTogetherChip(app, () => {
    const list = pairFloors(), last = list.find((f) => f.id === S.settings().lastStage && pairOpen(f, starsOf)) ?? list[0];
    const pair = pairPicks ? { ...pairPicks } : defaultPair(); // Blue: your ringer; Red: the other one who starts open
    openTogetherSetup({ choices: stageChoices(list, (i) => pairOpen(list[i], starsOf), (f) => pairNeeds(f)), chosen: last.id,
      intro: "Blue rings the low bells on the left. Red rings the high bells on the right. The hymn needs you both!", ask: "Ready?",
      onPlay: (id) => { pairPicks = { blue: pair.blue, red: pair.red }; armTogether(); location.hash = `#/play/${id}`; } });
    addRingerRows(pair);
  });
  wireUnlockDock(app, { ...RINGER_DOCK, S, starsById, preview: previewRinger, onPick: (item) => S.setSetting("ringer", item.id) });
  wireUnlockDock(app, { ...TOWER_DOCK, S, starsById, preview: previewTower });
  wireUnlockDock(app, { ...BELL_DOCK, S, starsById, preview: previewBells });
  speak("Pick a floor of the Bell Tower!");
  // A kid who waits: the hand shows the floor to play next (the one the big Play would start).
  const go = playStage();
  hand = pointTo(() => app.querySelector(`.floors a[href="#/play/${go.id}"]`), { host: app.querySelector(".floors"), wait: MENU_WAIT_MS });
}

// Play together: each player picks their own ringer (their rules for their side's bells). One compact row each (Blue, Red) that opens the same
// picture grid as the home screen. Each pick lives in its own small in-memory copy of the unlock state: the saved ringer never changes.
const openRinger = (id) => { const r = ringerById(id); return ringerOpen(r, starsById, amens()) ? r : null; };
const defaultPair = () => ({ blue: myRinger().id, red: (RINGERS.find((r) => r.id !== myRinger().id && !r.opens) ?? RINGERS[0]).id });
function addRingerRows(pair) {
  const sheet = [...document.querySelectorAll(".tg-back .tg-sheet")].pop();
  if (!sheet) return;
  const rows = ["blue", "red"].map((who) => {
    const Who = who === "blue" ? "Blue" : "Red";
    let mem = getUnlockState(S);
    mem.equipped.ringer = pair[who];
    const SS = { settings: () => ({ ...S.settings(), unlocks: mem }), setSetting: (k, v) => { if (k === "unlocks") mem = v; } };
    const row = document.createElement("div");
    row.className = `tg-who tg-chef-row ringer ${who}`;
    const paint = () => {
      const it = RINGER_DOCK.items.find((i) => i.id === pair[who]);
      row.innerHTML = `<span class="tg-who-label ${who}">${who === "blue" ? "🔵" : "🔴"} ${Who}'s ringer</span>
        <button type="button" class="tg-chef-open ${who}" data-tg-pick="ringer-${who}" aria-haspopup="dialog" aria-label="Change ${Who}'s ringer, now ${esc(it.name)}">
          <span class="tg-chef-pic" style="background:${esc(it.swatch ?? "#eee")}" aria-hidden="true"><span class="sw-emoji">${it.icon}</span><img class="sw-img" data-uimg src="${esc(it.img)}" alt=""></span>
          <b>${esc(it.name)}</b><span class="tg-chef-change">Change ›</span></button>`;
      row.querySelector("button").addEventListener("click", () => {
        speak(`${Who}, pick your ringer!`);
        openUnlockSheet({ ...RINGER_DOCK, label: `${Who}'s ringer`, S: SS, starsById, preview: previewRinger, onPick: (item) => { pair[who] = item.id; },
          onClose: () => { paint(); speak(`${Who} rings with ${RINGER_DOCK.items.find((i) => i.id === pair[who]).name}.`); } });
      });
    };
    paint();
    return row;
  });
  const anchor = sheet.querySelector(".tg-who:not(.tg-chef-row)") ?? sheet.querySelector("[data-go]");
  rows.forEach((r) => anchor.before(r));
}

function viewPlay(stageId) {
  const daily = stageId === "daily", dateKey = todayKey();
  const wantTwo = !daily && takeTogether(); // set up on the home page; every new round starts solo again (Today's Challenge is always solo)
  const floor = daily ? dailyStage(FLOORS, "belltower", dateKey) : (stageId ? stageById(stageId) : playStage());
  const two = wantTwo && !PAIR_SKIP.includes(floor.id); // (a floor of one big bell stays solo)
  const fi = FLOORS.indexOf(floor);
  if (!daily && !isOpen(fi, starsOf)) { location.hash = "#/"; return; }
  if (!daily) S.setSetting("lastStage", floor.id);
  document.body.classList.add("in-game", "bell-game");
  // a round for two: each player's own ringer (the ones picked in the setup, if they're still open), with the pair's wider timing; the plan only needs the shared tempo and golden notes
  const dp = two ? defaultPair() : null, rings0 = two ? { blue: openRinger(pairPicks?.blue ?? dp.blue) ?? myRinger(), red: openRinger(pairPicks?.red ?? dp.red) ?? ringerById(dp.red) } : null;
  const rings = two ? { blue: pairSide(rings0.blue), red: pairSide(rings0.red) } : null;
  const ringer = two ? pairPlan(rings) : myRinger(), cy = season(), tags = seasonTags(cy);
  const tracker = createRunTracker({ S, items: [...RINGER_DOCK.items, ...LOOK_ITEMS], starsById }); // (what's already earned is counted quietly; the rest opens as it's rung)
  const again = replay?.stage === (daily ? "daily" : floor.id) ? replay : null;
  replay = null;
  const seed = again ? again.seed : daily ? dailySeed("belltower", dateKey) : Math.floor(Math.random() * 1e9);
  const d = new Date(), hour = d.getHours() % 12 || 12, mins = d.getHours() * 60 + d.getMinutes();
  const angelus = !daily && !two && !floor.endless && mins >= 11 * 60 + 40 && mins <= 12 * 60 + 20 && S.settings().angelusDay !== dateKey;
  if (angelus) S.setSetting("angelusDay", dateKey);
  const ctx = { tags, rand: seeded(seed), plays: again ? again.plays : S.progress(progressId(floor)).plays, hour, angelus, ringer, two, speed: daily ? 1 + (seed % 3) * 0.05 : 1 };
  const run = planRun(floor, ctx);
  // the metronome ticks the beat: on for a hymn they haven't rung yet; their choice for each hymn is remembered
  const mKey = metroKey(run, floor);
  if (again) setMetroFor(mKey, again.metro);
  let metro = hasBeat(run) ? metroOn(S.settings().metro, mKey) : null;
  newPages = [];
  let alive = true, handlers = { tap() {}, release() {}, skip() {} };
  const view = mountTower(app, {
    title: `${daily ? "📅 " : ""}${floor.icon} ${esc(floor.name)}`, cy, ringer: two ? rings0.blue : ringer, ringer2: two ? rings0.red : null, portrait: null, towerStyle: wornLook(TOWER_DOCK), bellStyle: wornLook(BELL_DOCK),
    tower: towerFor(floor.id, { christmas: cy.id === "christmas", hour: d.getHours() }), metro,
    onTap: (dd, e) => handlers.tap(dd, e), onRelease: (dd, e) => handlers.release(dd, e), onSkip: () => { stop({ count: false }); handlers.skip(); },
  });
  wireVoiceToggle(app.querySelector("[data-voice]"));
  const bubbleSay = (line) => view.speakLine(line);
  // two players: a small blue and a small red counter (the bells each has rung right) under the top bar
  const counters = two ? togetherCounters(view.el, { top: `${(app.querySelector(".hud")?.offsetHeight ?? 56) + 2}px` }) : null;
  const TWO_INTRO = "Blue rings the low bells on the left. Red rings the high bells on the right. Ring the hymn together!";
  view.metroBtn?.addEventListener("click", () => {
    metro = !metro;
    setMetroFor(mKey, metro);
    view.setMetro(metro);
    speakIn(bubbleSay, metro ? vary("metro-on", METRO_ON) : vary("metro-off", METRO_OFF), { key: "metro" });
  });
  const coach = daily || two ? null : coachFor(S, (line) => speakIn(bubbleSay, line));
  const shown = two ? [rings0.blue, rings0.red] : [ringer];
  loadPortraits(shown, { poses: true }).then((m) => { if (alive) shown.forEach((r, i) => view.setRinger(m.get(r.id), i ? "red" : "blue")); }).catch(() => {});

  // Make the round's lines now, so each one starts straight away when it's time to say it.
  preload(sentences([
    ...runLines(run, { learned: S.settings().book ?? [], pageLine: (id) => pageById(id)?.line, medley: run.parts.some((p) => p.kind === "medley") ? medleyHymns(tags) : [] }),
    ...(hasBeat(run) ? [...METRO_ON, ...METRO_OFF, NO_METRO] : []), ...(coach ? TIPS : []), ...(two ? [TWO_INTRO] : []),
  ]));
  // A kid who waits in play: the hand shows the bell to ring next (play.js: the next bell to ring back, the next note
  // coming down, the board, the pad to hold), and nothing while the tower rings or the coach is pointing already.
  // It's the only finger in play, and only for a kid who hasn't tapped for a while: "Your turn!" shows none (Dec 7:
  // a finger in the middle of the bells confused kids). Any tap hides it until the next quiet spell.
  const grip = (dd) => { const b = app.querySelector(`.bells [data-d="${dd}"]`); return b?.querySelector(".sally") ?? b; };
  const handInPlay = () => {
    stopHand();
    hand = pointTo(() => { if (coach?.active) return null; const dd = handlers.want?.(); return dd == null ? null : grip(dd); }, { host: view.el, quiet: quietAll });
  };
  const begin = async () => {
    handInPlay();
    if (two) speakIn(bubbleSay, TWO_INTRO);
    const out = await playRun({
      view, run, ringer, rings, ctx, alive: () => alive, coach, metro: () => !!metro,
      two: two ? { onHit: (side, by) => counters.set(side, by[side]) } : null,
      handlers: (h) => { handlers = h; },
      say: (line, opts) => speakIn(bubbleSay, line, opts),
      quiet: quietAll,
      learn, onStat: (stat) => tracker.bump(stat, 1), // (the looks count perfect bells and hymns)
      onAmen: () => { const n = amens() + 1; S.setSetting("amens", n); tracker.maxStat("amens", n); return n >= 3 ? learn("home-do") : null; },
      spotOf: (dd) => { const r = app.querySelector(`.bells [data-d="${dd}"]`)?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; },
    });
    coach?.stop();
    stopHand();
    voice.drop(); // lines still waiting are about a round that's over
    if (alive) await Promise.race([quietAll(), new Promise((r) => setTimeout(r, 4000))]); // let the last line finish
    if (alive) finish(out);
  };
  // Sound can only start after a tap: until the audio is awake, one big button starts the round.
  const ac = A.ctx();
  if (ac && ac.state !== "running") {
    view.cue("", "");
    app.querySelector("[data-lanes]").insertAdjacentHTML("beforeend", `<button type="button" class="btn big primary start-btn" data-start>🔔 Ring the bells!</button>`);
    app.querySelector("[data-start]").addEventListener("click", (e) => { e.currentTarget.remove(); A.ctx()?.resume?.(); begin(); });
    speakIn(bubbleSay, two ? `${floor.name}! Blue rings the low bells, Red the high bells. Tap the big button to start.` : `${floor.name}! Tap the big button to start.`);
    hand = pointTo(() => app.querySelector("[data-start]"), { host: app.querySelector("[data-start]"), quiet: quietAll });
  } else begin();

  function finish(out) {
    const st = out.st;
    document.body.classList.remove("bell-game");
    const score = Math.round(st.score);
    const e = out.endless ? ENDLESS[out.endless.kind] : null;
    const stars = e ? (out.endless.count >= e.star3 ? 3 : out.endless.count >= e.star2 ? 2 : 1) : starsFor(st);
    const nextUp = FLOORS.filter((f) => f.after === floor.id && !f.endless), next = nextUp.find((f) => !f.side) ?? nextUp[0];
    let newBest, beatBest = false, bestLine;
    if (daily) {
      const dr = S.saveDaily(dateKey, score, stars);
      newBest = dr.newBest;
      bestLine = `<p class="final-score">📅 Today (${esc(todayLabel())}) · <b>${score}</b>${dr.newBest ? " · new daily best!" : ` · today's best: ${dr.best}`}</p>`;
    } else {
      const old = S.settings()[bestKey(floor, two)] || 0;
      newBest = score > old;
      beatBest = newBest && old > 0; // bonus bells only for beating a best you already had
      S.setSetting(bestKey(floor, two), Math.max(old, score));
      bestLine = two ? `<p class="final-score">${newBest ? "A new best together!" : `Your best together: ${old}`}</p>` // (the big score is in the card below)
        : `<p class="final-score">You scored <b>${score}</b>${newBest ? " · a new best!" : ` · best: ${old}`}</p>`;
    }
    const opens = !daily && next && Math.max(stars, starsOf(floor)) >= 2;
    showFinish(app, {
      id: daily ? `daily-${dateKey}` : progressId(floor), stars, mistakes: st.misses, byStars: true, newBest: beatBest,
      title: daily ? (newBest ? "New daily best!" : "Today's Challenge!") : newBest ? "A new best!" : vary("rang", ["Well rung!", "What a peal!", "Ding-dong!"]),
      done: `${two ? "Together you scored" : "You scored"} ${score}.`,
      again: daily ? "#/play/daily" : `#/play/${floor.id}`, onAgain: route,
      next: opens ? { href: `#/play/${next.id}`, label: `${next.icon} ${next.name}` } : null,
    });
    if (starsById("guido") >= 2) learn("ut-do");
    const h = hymnById(out.endless?.kind === "medley" ? out.rang.slice(-1)[0] : run.sing); // the whole verse of what they rang
    const what = out.endless?.kind === "change" ? (out.rows ? `You rang ${out.rows} ${out.rows === 1 ? "row" : "rows"} of changes!` : "Ring a whole row in its new order, and it counts!")
      : out.endless?.kind === "medley" ? (out.hymns ? `You rang ${out.hymns} ${out.hymns === 1 ? "hymn" : "hymns"} in a row!` : "Ring a whole hymn, and it counts!")
      : h ? `You rang ${h.title}!` : "You rang the bells!";
    const fin = app.querySelector(".finish h1");
    if (two) {
      const sum = togetherSummaryHtml({ blue: out.by.blue, red: out.by.red }, { verb: "rang", thing: "bell", things: "bells", score, stars, need: stars < 3 ? "Ring right on the beat for three stars" : "" });
      fin?.insertAdjacentHTML("afterend", sum.html);
      addPlayTogetherAgain(app, { onAgain: route });
      whenQuiet().then(() => { if (alive) speak(sum.spoken); }); // after the sticker line, not over it
    }
    fin?.insertAdjacentHTML("afterend", `
      <p class="rang-line"><b>${esc(what)}</b> ${st.people} ${st.people === 1 ? "person" : "people"} came to church.</p>
      ${bestLine}
      <p class="muted">${st.hits} of ${st.notes} bells rung · best streak ${st.best}${st.feasts ? ` · ${st.feasts} Feast ${st.feasts === 1 ? "Peal" : "Peals"}` : ""}${st.amen ? " · Amen!" : ""}${e && stars < 3 ? ` · ${e.star3} for three stars` : ""}</p>`);
    if (newPages.length) app.querySelector(".finish .row.center")?.insertAdjacentHTML("beforebegin", `<a class="book-new" href="#/book">📖 ${newPages.length === 1 ? "A new page" : `${newPages.length} new pages`} in your Bell Ringer's Book: ${newPages.map((p) => esc(p.title)).join(", ")}</a>`);
    if (h?.lines.some((l) => l.w)) app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", singAlong(h));
    wireSingAlong(h);
    if (out.metro) { // rung with the metronome: the same round again, without it
      app.querySelector(".finish .row.center")?.insertAdjacentHTML("afterend", `<p class="center no-metro"><button type="button" class="btn big" data-no-metro>Try again without the metronome</button></p>`);
      const b = app.querySelector("[data-no-metro]");
      b?.addEventListener("click", () => {
        const target = daily ? "#/play/daily" : `#/play/${floor.id}`;
        replay = { stage: daily ? "daily" : floor.id, seed, plays: ctx.plays, metro: false };
        if (two) armTogether(); // the same round, for the same two
        if (location.hash === target) route(); else location.hash = target;
      });
      if (stars >= 2) whenQuiet().then(() => { if (b?.isConnected) speak(NO_METRO); });
    }
    // one card for the ringer (the same picture grid and live look as the home screen), and the prize reveal for anyone who just joined
    tracker.checkNow({ starsById });
    const freshAll = tracker.takeFresh();
    const freshOf = (cat) => freshAll.filter((i) => i.category === cat);
    if (!two) {
      syncRingerPick();
      const after = (html) => (app.querySelector(".sing") ?? app.querySelector(".finish .row.center"))?.insertAdjacentHTML("afterend", html);
      // (added bottom-up: the last one added sits right under the buttons)
      const pickOf = (dock, preview) => {
        const html = renderFinishUnlockPick({ ...dock, label: `Pick ${dock.label.replace(/^Your /, "your ")} for next time`, S, starsById, freshIds: new Set(freshOf(dock.category).map((i) => i.id)), max: 4 });
        if (html) after(html);
        return html ? wireFinishUnlockPick(app, { ...dock, S, preview, starsById }) : null;
      };
      const bellsCtl = pickOf(BELL_DOCK, previewBells), towerCtl = pickOf(TOWER_DOCK, previewTower);
      after(`<div class="finish-pick finish-chef" data-finish-ringer>${renderUnlockDock({ ...RINGER_DOCK, S, starsById, compact: true, solo: true })}</div>`);
      wireUnlockDock(app, { ...RINGER_DOCK, S, starsById, preview: previewRinger, onPick: (item) => S.setSetting("ringer", item.id) });
      // the prize reveals, one after another: a new ringer, then a new tower look, then new bells
      const reveals = [
        [freshOf("ringer"), { category: "ringer", preview: previewRinger, onEquip: (item) => S.setSetting("ringer", item.id) }],
        [freshOf("towerStyle"), { category: "towerStyle", preview: previewTower, onEquip: (item) => towerCtl?.sync?.(item.id) }],
        [freshOf("bellStyle"), { category: "bellStyle", preview: previewBells, onEquip: (item) => bellsCtl?.sync?.(item.id) }],
      ].filter(([items]) => items.length);
      const next = (k) => { if (reveals[k]) mountUnlockReveal(app, { items: reveals[k][0], S, ...reveals[k][1], onClose: () => next(k + 1) }); };
      next(0);
    } else {
      // two players: the same prize reveals (a new ringer, tower look, bells), one after another, without the picking cards
      const reveals = [
        [freshOf("ringer"), { category: "ringer", preview: previewRinger, onEquip: (item) => S.setSetting("ringer", item.id) }],
        [freshOf("towerStyle"), { category: "towerStyle", preview: previewTower }],
        [freshOf("bellStyle"), { category: "bellStyle", preview: previewBells }],
      ].filter(([items]) => items.length);
      const next = (k) => { if (reveals[k]) mountUnlockReveal(app, { items: reveals[k][0], S, ...reveals[k][1], onClose: () => next(k + 1) }); };
      next(0);
    }
    const all = app.querySelector('.finish .finish-links a[href="https://angelio.org/"]');
    if (all) all.href = GAMES;
    // A kid who waits: the hand shows the main button (the one the voice asks for: without the metronome, the next
    // floor, or try again).
    const box = app.querySelector(".finish"), noMetro = stars >= 2 ? app.querySelector("[data-no-metro]") : null;
    hand = pointTo(() => noMetro ?? box?.querySelector(".row.center .btn.primary") ?? box?.querySelector("[data-again]"), { host: box, wait: MENU_WAIT_MS });
  }

  return () => { alive = false; coach?.stop(); stopHand(); voice.clear(); view.destroy(); };
}

// ── The sing-along: the first verse under the finish screen, and "Sing it" plays the tune slowly while each word lights up ──
function singAlong(h) {
  return `<div class="sing">
    <p class="sing-title">🎶 ${esc(h.title)}</p>
    <div class="sing-words">${h.lines.map((l, li) => `<p>${wordsOf(l).map((w, wi) => `<span data-w="${li}-${wi}">${esc(w.text)}</span>`).join(" ")}</p>`).join("")}</div>
    <button type="button" class="btn small" data-sing>🎤 Sing it</button>
    <p class="sing-credit muted small">${esc(h.credit ?? "")}</p>
  </div>`;
}
function wireSingAlong(h) {
  const btn = app.querySelector("[data-sing]");
  if (!btn || !h) return;
  btn.addEventListener("click", () => {
    stop({ count: false });
    btn.disabled = true;
    const beat = 60 / (h.bpm * 0.72), notes = notesOf(h), words = h.lines.map((l) => wordsOf(l));
    const start = A.now() + 0.3, eastern = !!h.eastern;
    let t = 0;
    const spans = [...app.querySelectorAll("[data-w]")];
    for (const n of notes) {
      const at = start + t;
      if (n.d !== null) {
        if (eastern) A.sing(n.d, { at, dur: n.beats * beat * 0.95, vol: 0.8 }); else A.ring(n.d, { at, vol: 0.6 });
        const wi = words[n.line].findIndex((w) => n.at >= w.from && n.at <= w.to);
        setTimeout(() => { spans.forEach((s) => s.classList.toggle("on", s.dataset.w === `${n.line}-${wi}`)); }, t * 1000 + 300);
      }
      t += n.beats * beat;
    }
    setTimeout(() => { spans.forEach((s) => s.classList.remove("on")); btn.disabled = false; }, t * 1000 + 600);
  });
}

function viewBook() {
  const have = new Set(S.settings().book ?? []);
  app.innerHTML = `
    <section class="book">
      <h1>📖 The Bell Ringer's Book</h1>
      <p class="muted">${have.size} of ${PAGES.length} pages. Ring the floors to find the rest.</p>
      <div class="pages">${PAGES.map((p) => have.has(p.id)
        ? `<button type="button" class="page card" data-read="${p.id}"><span class="page-icon">${p.icon}</span><b>${esc(p.title)}</b><span>${esc(p.line)}</span><span class="page-say">🔊</span></button>`
        : `<div class="page card locked"><span class="page-icon">❔</span><b>A page to find</b><span class="muted">Keep ringing!</span></div>`).join("")}</div>
      <p class="center"><a class="btn" href="#/menu">🏠 Back to the tower</a></p>
    </section>`;
  app.querySelectorAll("[data-read]").forEach((b) => b.addEventListener("click", () => speak(pageById(b.dataset.read).line)));
  speak(have.size ? "Tap a page to hear it." : "Your book is empty for now. Ring the bells to find its pages!");
}

function viewGrown() {
  viewGrownups(app, { about: `<p><b>Bell Tower</b> is a rhythm game played on church bells. Kids climb a tower floor by floor:
    first they copy the bells (like Simon Says), then ring them on the beat as lights slide down the ropes, then read the notes
    off a staff, first in color and then in plain black. Every tune is a real hymn from an old hymnal (public domain), and along the
    way the bells get their names (do, re, mi) the way Brother Guido named them a thousand years ago. One-line facts are read aloud
    once and kept in the Bell Ringer's Book.</p>
    <p>Every sound is made in code: the bells, the Eastern choir's "ah" and the wooden board. No recordings, no AI voices or music.
    Saints who join the ringing are drawn by hand; until they're drawn, a stand-in shows. Nothing is collected; progress stays on this device.</p>
    <p class="muted small">Hymns still to type in from a hymnal: ${WAITING.map(esc).join(", ")}.</p>` });
  const cur = S.settings().season || "";
  app.querySelector("section > .card:not([data-voice-picker])")?.insertAdjacentHTML("afterend", `
    <div class="card">
      <label class="set"><span><b>Church season</b><br><span class="muted small">The season picks the hymns (Silent Night at Christmas, Christ Is Risen at Pascha) and dresses the tower. Pick one to try those hymns any time.</span></span>
        <select data-season>${SEASON_CHOICES.map(([v, l]) => `<option value="${v}"${v === cur ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <p class="muted small" style="margin:6px 0 0">Today it's <b>${esc(churchYear().name)}</b>${churchYear().pascha ? " (Pascha)" : ""}.</p>
    </div>`);
  app.querySelector("[data-season]").addEventListener("change", (e) => S.setSetting("season", e.target.value));
}

installClickSounds(".bell, .pad, .board-btn, [data-own-sound], .key, .choice-card, .toggle");
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
