// 3D Voxel Diorama & Prize Box controller (angelio.org/games/diorama/).
import { CATEGORIES, DEFAULT_BASES, PIECES, SEASON_PIECES, pieceById, baseById, mergeBases, isLightPiece, esc } from "./catalog.js";
import { DIORAMA_SEASONS, dioramaSeason } from "./seasons.js";
import {
  loadBells, saveBells, loadDiorama, saveDiorama, demoDiorama, topWorldTabs, lockedRewards, nextBoxCost, DIORAMA_KEY,
  canOpenBox, openPrizeBox, canOpenStageBox, stageChoices, openStageBox, checkRibbon,
  placePiece, placeOnSpot, stackPiece, giveItem, letGo, movePiece, moveOnto, rotatePiece, removePiece, setPose, setSay, setGlow,
  getWorldMood, setWorldMood, clearBase, setBase, WORLD_DEFAULT_MOODS, recentPrizes,
} from "./store.js";
import { MOOD_PRESETS, WEATHER_MODES, RENDER_STYLES, formatClock } from "./atmosphere.js";
import { dropOnto, EMOJI, emojiWord, canTalk, RIBBON_COUNT } from "./rules.js";
import { poseRewards, posesFor, poseLine, ownPoseOf, POSE_WORDS, POSE_EMOJI, BODIES, SHEET_POSES, PIECE_POSE } from "./poses.js";
import { createTour } from "./tour.js";
import { attachSwipeClose } from "./swipe.js";
import { openSpots, SPOT_KIND } from "./spots.js";
import { herdOf, countLine, groupTapLine, staggerDelays } from "./herd.js";

// Optional kid sync (js/sync.js): the diorama holds its bells and pieces in memory, so it only PUSHES; what other devices
// sent is written at the next open of any app (never under a page that is playing).
const syncSoon = () => import("/js/sync.js").then((m) => m.noteChange()).catch(() => {});
if (!new URLSearchParams(location.search).has("demo")) import("/js/sync.js").then((m) => m.startAutoSync()).catch(() => {});
import { loadModels, createDioramaScene, renderThumbnails, createSpotlight, createBaseSpotlight } from "./scene.js";
import { initGamepad, registerGamepadHandler } from "/js/gamepad.js";
import { lockPageZoom } from "/js/no-zoom.js";

lockPageZoom(); // a pinch zooms the diorama, never the whole page (his 3-year-old got stuck zoomed in, Dec 21, 2026)

initGamepad();
registerGamepadHandler((cur, prev) => {
  if (cur.b && !prev.b) {
    if (!$("#prize-modal").hidden) { closePrizeModal(); return true; }
    if (!$("#worlds-modal").hidden) { closeWorldsModal(); return true; }
    if (!$("#atmos-panel").hidden) { toggleAtmosPanel(false); return true; }
    if (document.body.classList.contains("sheet-open")) { closeSheets(); return true; }
  }
  return false;
}, { passive: true }); // only B (closing its panels): the rest of the page moves like any menu

const $ = (s, el = document) => el.querySelector(s);
const DEMO = new URLSearchParams(location.search).has("demo") || location.hash === "#demo";
const demoStore = (() => {
  const m = {};
  return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } };
})();
const activeStore = DEMO ? demoStore : null;

let soundOn = (() => {
  try { return localStorage.getItem("angelio:world-sound") !== "off"; } catch { return true; }
})();

// ───────── Voice & Synthesized Sound Effects ─────────
let actx = null;
function blip(f, { to = null, dur = 0.14, type = "triangle", vol = 0.11, delay = 0 } = {}) {
  if (!soundOn) return;
  try {
    actx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    const t = actx.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch { /* audio blocked */ }
}

const sfx = {
  pop: () => blip(420, { to: 720, dur: 0.09, vol: 0.12 }),
  rotate: () => blip(540, { to: 680, dur: 0.07, vol: 0.09 }),
  hop: () => { blip(360, { to: 780, dur: 0.12 }); },
  remove: () => blip(480, { to: 210, dur: 0.14, type: "sine", vol: 0.11 }),
  chime: () => { blip(659, { dur: 0.3, type: "sine", vol: 0.11 }); blip(987, { dur: 0.45, type: "sine", vol: 0.08, delay: 0.07 }); },
  bell: () => {
    for (const [f, v] of [[523.25, 0.18], [1046.5, 0.06], [1568, 0.035]]) {
      blip(f, { dur: 1.3, type: "sine", vol: v });
    }
  },
  sheep: () => { blip(290, { to: 260, dur: 0.24, type: "sawtooth", vol: 0.06 }); },
  goat: () => { blip(350, { to: 310, dur: 0.14, type: "sawtooth", vol: 0.06 }); blip(360, { to: 320, dur: 0.12, type: "sawtooth", vol: 0.05, delay: 0.14 }); },
  cow: () => { blip(155, { to: 120, dur: 0.34, type: "sawtooth", vol: 0.07 }); },
  pig: () => { blip(220, { to: 300, dur: 0.09, type: "sawtooth", vol: 0.06 }); blip(240, { to: 320, dur: 0.09, type: "sawtooth", vol: 0.06, delay: 0.1 }); },
  dog: () => { blip(460, { to: 320, dur: 0.09, vol: 0.11 }); blip(520, { to: 360, dur: 0.1, vol: 0.11, delay: 0.12 }); },
  cat: () => { blip(660, { to: 880, dur: 0.14, type: "triangle", vol: 0.09 }); blip(880, { to: 620, dur: 0.16, type: "triangle", vol: 0.08, delay: 0.12 }); },
  bird: () => { blip(980, { to: 1320, dur: 0.07, type: "sine", vol: 0.09 }); blip(1140, { to: 1480, dur: 0.08, type: "sine", vol: 0.08, delay: 0.09 }); },
  duck: () => { blip(390, { to: 280, dur: 0.1, type: "sawtooth", vol: 0.06 }); blip(410, { to: 290, dur: 0.1, type: "sawtooth", vol: 0.06, delay: 0.11 }); },
  horse: () => { blip(520, { to: 680, dur: 0.1, type: "triangle", vol: 0.09 }); blip(640, { to: 420, dur: 0.18, type: "triangle", vol: 0.09, delay: 0.1 }); },
  fanfare: () => { [523, 659, 784, 1046].forEach((f, i) => blip(f, { dur: 0.28, vol: 0.11, delay: i * 0.09 })); },
};

let voiceAudio = null, saySeq = 0;
async function say(text) {
  const seq = ++saySeq;
  try {
    speechSynthesis.cancel();
    if (voiceAudio) { voiceAudio.pause(); voiceAudio.currentTime = 0; voiceAudio = null; }
  } catch { /* ignore */ }
  if (!soundOn || !text) return;
  try {
    const r = await fetch(`/snap/api/tts?voice=helena&text=${encodeURIComponent(text)}`);
    if (!r.ok) throw new Error();
    if (seq !== saySeq) return;
    const url = URL.createObjectURL(await r.blob());
    if (seq !== saySeq) { URL.revokeObjectURL(url); return; }
    const audio = new Audio(url);
    audio.onended = () => URL.revokeObjectURL(url);
    voiceAudio = audio;
    await audio.play();
  } catch {
    if (seq !== saySeq) return;
    try { const u = new SpeechSynthesisUtterance(text); u.rate = 0.95; speechSynthesis.speak(u); } catch { /* no voice */ }
  }
}

// ───────── State ─────────
let models = {};
let bases = mergeBases(DEFAULT_BASES, []);
// Poses he has drawn for bodies she owns can come out of the Mystery Box too.
const posePrizes = (d = diorama) => poseRewards(d, models);
const save = (d) => saveDiorama(d, activeStore, { bases, poseRewards: posePrizes(d) });
let bells = DEMO ? saveBells({ bells: 999, earned: 999, spent: 0 }, activeStore) : loadBells();
// Demo mode can preview any season: ?demo&season=easter (a kid's real save always follows today's date)
const DEMO_SEASON = new URLSearchParams(location.search).get("season");
const SEASON = DEMO && DIORAMA_SEASONS[DEMO_SEASON] ? DEMO_SEASON : dioramaSeason();
let diorama = DEMO ? save({ ...demoDiorama(bases), season: SEASON }) : loadDiorama(null, bases, { season: SEASON });
/** This season's pieces on the shelf: the props, and his people once he has drawn them. */
const seasonPieces = () => SEASON_PIECES.filter((p) => p.season === diorama.season && (!p.needsDrawing || p.vox.some((v) => models[v])));
let category = "all";
let placingId = null;     // unlocked piece ID armed for tapping tiles
let placingPose = null;   // the pose the armed piece arrives in (a new pose tapped in New prizes)
/** Arm a figure for placing (null: stop placing). */
const arm = (id, pose = null) => { placingId = id; placingPose = id ? pose : null; };
/** A figure armed from a new pose's card arrives in that pose. */
function strikePose(uid) {
  if (!placingPose || !placingId) return;
  const r = setPose(diorama, diorama.base, uid, placingPose === ownPoseOf(placingId) ? null : placingPose, bases);
  if (r.ok) diorama = save(r.diorama);
}
let selectedUid = null;   // placed item UID currently selected on the board
let movingUid = null;     // selected UID currently in "move to empty tile" mode
let thumbs = {};
let spotlight = null;
let respot = null;        // rebuilds the prize reveal's figure once his drawings have loaded (the box can open before they arrive)
let hops = 0;             // times a figure has hopped (the tour waits for one)

const stageCanvas = $("#stage");
const scene = createDioramaScene(stageCanvas, {
  onTimeTick: (h) => {
    const sl = $("#atmos-time"), clk = $("#atmos-clock");
    if (sl) sl.value = h.toFixed(1);
    if (clk) clk.textContent = formatClock(h);
  },
  onTapPiece: (uid) => {
    if (placingId || movingUid) {
      dropOn(uid);
      return;
    }
    // Tapping a figure selects it and makes it hop (tap again: hop again; tap an empty square to let go).
    selectedUid = uid;
    closeEmojiTray();
    const item = currentItems().find((x) => x.uid === selectedUid);
    const p = pieceById(item?.id);
    if (p) herdHop(uid);
    if (item?.say) say(emojiWord(item.say));
    syncSelectionUi();
  },
  onTapSpot: (spot) => {
    const id = placingId ?? currentItems().find((x) => x.uid === movingUid)?.id;
    const r = placeOnSpot(diorama, diorama.base, id, spot, { fromUid: movingUid }, bases);
    if (!r.ok) { syncSelectionUi(); return; }
    diorama = save(r.diorama);
    syncSoon();
    const p = pieceById(id);
    (sfx[p?.sound] ?? sfx.pop)();
    selectedUid = r.item.uid;
    movingUid = null;
    renderTopBar();
    renderBoard(r.item.uid);
    renderShelf();
    scene.hop(r.item.uid);
    say(spotLine(p.name, spot));
    checkRibbonNow();
  },
  onTapTile: (gx, gz) => {
    if (movingUid) {
      const r = movePiece(diorama, diorama.base, movingUid, gx, gz, bases);
      if (r.ok) {
        diorama = save(r.diorama);
        sfx.pop();
        selectedUid = movingUid;
        movingUid = null;
        renderBoard(selectedUid);
      } else {
        setHint("Pick an empty square on the board!");
      }
      return;
    }
    if (placingId) {
      const r = placePiece(diorama, diorama.base, placingId, gx, gz, 0, bases);
      if (r.ok) {
        diorama = save(r.diorama);
        strikePose(r.item.uid);
        const p = pieceById(placingId);
        (sfx[p?.sound] ?? sfx.pop)();
        selectedUid = r.item.uid;
        renderTopBar();
        renderBoard(r.item.uid);
        renderShelf();
        announceCount(placingId);
        checkRibbonNow();
      } else {
        setHint("Tap an empty square to place it!");
      }
      return;
    }
    if (selectedUid) {
      selectedUid = null;
      syncSelectionUi();
    }
  },
});

const currentItems = () => diorama.placed[diorama.base] ?? [];

// The glowing spots on the backdrop: lit while she is placing or moving something that fits one.
let spotsTold = false;
const pickLine = (lines) => lines[Math.floor(Math.random() * lines.length)];
const spotLine = (name, spot) => pickLine(SPOT_KIND[spot] === "roof"
  ? [`The ${name} is way up high!`, `Look, the ${name} is on top!`, `Up, up, up goes the ${name}!`]
  : [`The ${name} looks lovely there!`, `You hung up the ${name}!`, `So pretty! The ${name} is up!`]);
/** Light the spots for what she holds; true when any are lit. */
function syncSpots() {
  const id = placingId ?? currentItems().find((x) => x.uid === movingUid)?.id;
  const lit = scene.showSpots(id ? openSpots(currentItems(), id) : []) > 0;
  if (lit && !spotsTold) { spotsTold = true; say("Tap a glowing spot to decorate!"); }
  return lit;
}

/** While placing or moving, tapping a figure: a person takes something small into their hands, and anything else
 *  tries to go on top of it (a person on the pew, a lamb in the wagon). A "no" is read aloud, gently. */
function dropOn(targetUid) {
  const list = currentItems();
  const target = list.find((x) => x.uid === targetUid);
  if (!target) return;
  const rides = (uid, base) => { for (let t = list.find((x) => x.uid === uid), n = 0; t && n < 20; t = list.find((x) => x.uid === t.on), n++) if (t.uid === base) return true; return false; };
  if (movingUid && rides(target.uid, movingUid)) { // itself, or anyone riding on it
    setHint("Tap an empty square, or another figure!");
    return;
  }
  const topId = placingId ?? list.find((x) => x.uid === movingUid)?.id;
  if (!topId) return;
  if (target.spot) {
    const line = `The ${pieceById(target.id)?.name ?? "decoration"} is already there. Try another spot!`;
    setHint(line); say(line); sfx.rotate();
    return;
  }
  const rule = dropOnto(target.id, topId, {
    bottomHasTop: list.some((x) => x.on === target.uid && x.uid !== movingUid),
  });
  const no = (line) => { setHint(line); say(line); sfx.rotate(); };
  if (!rule.ok) return no(rule.say);
  const r = rule.action === "hold"
    ? giveItem(diorama, diorama.base, target.uid, topId, { fromUid: movingUid }, bases)
    : movingUid ? moveOnto(diorama, diorama.base, movingUid, target.uid, bases)
      : stackPiece(diorama, diorama.base, topId, target.uid, bases);
  if (!r.ok) return no(r.say ?? "Try an empty square!");
  diorama = save(r.diorama);
  syncSoon();
  const top = pieceById(topId), bottom = pieceById(target.id);
  (sfx[top?.sound] ?? sfx.pop)();
  if (rule.action === "hold") {
    selectedUid = target.uid;
    say(`${bottom.name} is holding the ${top.name}!`);
  } else {
    selectedUid = movingUid ?? r.item.uid;
    if (!movingUid) strikePose(r.item.uid);
    say(`${top.name} is on the ${bottom.name}!`);
  }
  movingUid = null;
  renderTopBar();
  renderBoard(selectedUid);
  renderShelf();
  checkRibbonNow();
}

// Herd ribbon: 20 of one animal on one stage earns a free Mystery Box (once for each kind of animal).
const RIBBON_WORDS = { sheep: "sheep", mouse: "mice", goose: "geese" };
function checkRibbonNow() {
  const r = checkRibbon(diorama, diorama.base);
  if (!r.ribbon) return false;
  diorama = save(r.diorama);
  syncSoon();
  sfx.fanfare();
  say(`A ribbon for your ${RIBBON_COUNT} ${RIBBON_WORDS[r.ribbon] ?? `${r.ribbon}s`}! A free Mystery Box is waiting!`);
  showCountBubble("🎀");
  renderTopBar();
  return true;
}

// Herd fun: tapping a figure makes every copy of that piece hop in a quick ripple (one sound, one spoken count).
let bubbleTimer = 0;
function showCountBubble(text) {
  const b = $("#count-bubble");
  if (!b) return;
  b.textContent = text;
  b.hidden = false;
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { b.hidden = true; }, 2200);
}
function herdHop(uid) {
  const herd = herdOf(currentItems(), uid);
  const p = pieceById(herd[0]?.id);
  if (!p) return;
  (sfx[p.sound] ?? sfx.hop)();
  const delays = staggerDelays(herd.length);
  herd.forEach((it, i) => setTimeout(() => scene.hop(it.uid), delays[i]));
  hops += 1;
  const line = groupTapLine(herd.length, p);
  if (line) { say(line); showCountBubble(String(herd.length)); }
}
function announceCount(pieceId) {
  const n = currentItems().filter((x) => x.id === pieceId).length;
  const p = pieceById(pieceId);
  const line = countLine(n, p);
  if (line) { say(line); showCountBubble(String(n)); }
}

function setHint(custom = null) {
  const pill = $("#hint");
  const txt = $("#hint-text");
  const cancelBtn = $("#hint-cancel");
  const spotsLit = syncSpots(); // short enough for one line on a phone
  if (movingUid) {
    const item = currentItems().find((x) => x.uid === movingUid);
    const p = pieceById(item?.id);
    txt.textContent = custom || (spotsLit ? "Tap a tile or a glowing spot" : `Tap an empty tile to move ${p?.name ?? "figurine"}`);
    pill.classList.add("active-mode");
    cancelBtn.hidden = false;
  } else if (placingId) {
    const p = pieceById(placingId);
    txt.textContent = custom || (spotsLit ? "Tap a tile or a glowing spot" : `Tap any empty tile to place ${p?.name ?? "figurine"}`);
    pill.classList.add("active-mode");
    cancelBtn.hidden = false;
  } else {
    txt.textContent = custom || "Tap a figurine below to place · Drag to spin";
    pill.classList.remove("active-mode");
    cancelBtn.hidden = true;
  }
}

function syncSelectionUi() {
  const bar = $("#sel-bar");
  const item = selectedUid ? currentItems().find((x) => x.uid === selectedUid) : null;
  if (!item) {
    selectedUid = null;
    bar.hidden = true;
    closeEmojiTray();
    closeGlowTray();
    scene.setSelection(null, null);
    setHint();
    return;
  }
  const piece = pieceById(item.id);
  $("#sel-name").textContent = piece?.name ?? "Figurine";
  $('[data-act="talk"]').hidden = !canTalk(piece);
  const canGlow = isLightPiece(item);
  $('[data-act="glow"]').hidden = !canGlow;
  if (!canGlow) closeGlowTray();
  else syncGlowTray(item);
  $('[data-act="pose"]').hidden = posesFor(item.id, diorama, models).length < 2;
  $('[data-act="letgo"]').hidden = !item.hold;
  $('[data-act="rotate"]').hidden = !!item.spot && SPOT_KIND[item.spot] !== "roof"; // what hangs always faces out
  bar.hidden = false;
  scene.setSelection(item.gx, item.gz, movingUid ? "move" : "select", item.uid);
  setHint();
}

let lastCompactTop = typeof innerWidth === "number" && innerWidth <= 560;
function renderTopBar() {
  lastCompactTop = typeof innerWidth === "number" && innerWidth <= 560;
  const tabs = topWorldTabs(diorama, bases, lastCompactTop ? 2 : 3);
  const showQty = diorama.unlockedBases.length > 1;
  $("#base-tabs").innerHTML = tabs.map((b) => {
    const active = diorama.base === b.id;
    const count = (diorama.placed[b.id] ?? []).length;
    return `<button type="button" class="base-tab" data-base="${esc(b.id)}" aria-pressed="${active}">
      <span>${esc(b.emoji)} ${esc(b.short ?? b.name)}</span>
      ${showQty && count ? `<span class="tab-qty">${count}</span>` : ""}
    </button>`;
  }).join("");
  $("#worlds-count").textContent = `${diorama.unlockedBases.length}/${bases.length}`;
  const here = baseById(diorama.base, bases) ?? bases[0];
  $("#world-name").textContent = `${here.emoji} ${here.short ?? here.name}`;

  if (DEMO) {
    $("#demo-bar").hidden = false;
    $("#demo-text").innerHTML = `✨ <strong>Demo Mode</strong> — All ${PIECES.length} figurines &amp; ${bases.length} worlds unlocked (local preview, real save untouched)`;
  }

  const check = canOpenBox(bells, diorama, bases, { poseRewards: posePrizes() });
  $("#top-bells").textContent = `🔔 ${bells.bells}`;
  const chip = $("#prize-chip");
  const btn = $("#prize-btn");
  if (check.free) {
    chip.textContent = check.reason === "ribbon" ? "🎀 FREE!" : "🎁 FREE!";
    btn.classList.add("ready");
  } else if (check.ok) {
    chip.textContent = `🎁 Open (${check.cost})`;
    btn.classList.add("ready");
  } else if (check.reason === "complete") {
    chip.textContent = "🏆 All!";
    btn.classList.remove("ready");
  } else {
    chip.textContent = `🎁 ${bells.bells}/${check.cost}`;
    btn.classList.remove("ready");
  }

  $("#sound-btn").textContent = soundOn ? "🔊" : "🔇";
  $("#sound-btn").setAttribute("aria-pressed", String(soundOn));
  $("#more-sound").textContent = soundOn ? "🔊 Sound on" : "🔇 Sound off";
}

function renderBoard(popUid = null) {
  const activeBase = baseById(diorama.base, bases) ?? bases[0];
  scene.setBase(activeBase, models);
  scene.syncPlaced(currentItems(), models, { popUid });
  scene.setAtmosphere(getWorldMood(diorama, activeBase.id));
  syncAtmosUi();
  syncSelectionUi();
}

/** A figure on her shelf (the grid shows its picture once the models are in). */
function pieceCard(p, qty) {
  const armed = placingId === p.id && !placingPose;
  const img = thumbs[p.id]
    ? `<img class="piece-thumb" src="${thumbs[p.id]}" alt="" width="64" height="64">`
    : `<div class="piece-mystery">🧱</div>`;
  return `<button type="button" class="piece-card${armed ? " armed" : ""}${p.season ? " seasonal" : ""}" data-piece="${p.id}" data-gp-id="piece-${p.id}" aria-pressed="${armed}">
      <span class="rarity-dot ${p.rarity}"></span>
      ${qty ? `<span class="piece-qty">×${qty}</span>` : ""}
      ${img}
      <span class="piece-name">${p.name}</span>
    </button>`;
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** The figure that shows off a pose: one of hers with that body. */
const figureFor = (body) => Object.entries(PIECE_POSE).find(([id, [b]]) => b === body && diorama.unlocked.includes(id))?.[0] ?? null;

/** "New prizes": what came out of her last boxes, newest first. A figure or a pose places like any other; a world opens. */
function recentCards(counts) {
  const cards = recentPrizes(diorama, bases).map(({ kind, item }) => {
    if (kind === "piece") return pieceCard(item, counts[item.id] ?? 0);
    if (kind === "base") {
      return `<button type="button" class="piece-card" data-visit="${esc(item.id)}" data-gp-id="visit-${esc(item.id)}" data-gp-a-label="Visit" aria-label="Visit ${esc(item.name)}">
      <div class="piece-mystery" style="${worldSwatch(item)}">${esc(item.emoji)}</div>
      <span class="piece-name">${esc(item.short ?? item.name)}</span>
    </button>`;
    }
    const { body, pose } = item, id = figureFor(body);
    if (!id) return "";
    const armed = placingId === id && placingPose === pose, word = POSE_WORDS[pose] ?? pose;
    return `<button type="button" class="piece-card${armed ? " armed" : ""}" data-pose-piece="${id}" data-pose="${esc(pose)}" data-gp-id="pose-${esc(body)}-${esc(pose)}" aria-pressed="${armed}">
      <span class="pose-badge" aria-hidden="true">${POSE_EMOJI[pose] ?? "✨"}</span>
      ${thumbs[id] ? `<img class="piece-thumb" src="${thumbs[id]}" alt="" width="64" height="64">` : `<div class="piece-mystery">${POSE_EMOJI[pose] ?? "✨"}</div>`}
      <span class="piece-name">${esc(cap(BODIES[body].name))}: ${esc(word)}</span>
    </button>`;
  }).join("");
  return cards || `<button type="button" class="shelf-empty" data-locked="new" data-gp-id="open-box"><span aria-hidden="true">🎁</span>Open a box and your prize shows up here!</button>`;
}

function renderShelf() {
  $("#count-pill").textContent = `${diorama.unlocked.length} / ${PIECES.length}`;
  const seasonal = seasonPieces(), sInfo = DIORAMA_SEASONS[diorama.season];
  if (category === "season" && !seasonal.length) category = "all";
  const cats = [CATEGORIES[0], { id: "recent", label: "New prizes", emoji: "🎁" }, ...(seasonal.length && sInfo ? [{ id: "season", label: sInfo.label, emoji: sInfo.emoji }] : []), ...CATEGORIES.slice(1)];
  $("#cats").innerHTML = cats.map((c) =>
    `<button type="button" class="cat-tab" role="tab" data-cat="${c.id}" data-gp-id="cat-${c.id}" aria-selected="${category === c.id}">${c.emoji} ${c.label}</button>`
  ).join("");

  const counts = {};
  for (const item of currentItems()) counts[item.id] = (counts[item.id] ?? 0) + 1;

  if (category === "recent") { $("#shelf").innerHTML = recentCards(counts); return; }

  const unlockedSet = new Set(diorama.unlocked);
  for (const p of seasonal) unlockedSet.add(p.id);
  const shown = category === "season" ? [...seasonal] : PIECES.filter((p) => category === "all" || p.category === category);
  shown.sort((a, b) => Number(unlockedSet.has(b.id)) - Number(unlockedSet.has(a.id)));
  if (category === "all") shown.unshift(...seasonal); // this season's things first

  $("#shelf").innerHTML = shown.map((p) => {
    const owned = unlockedSet.has(p.id);
    if (!owned) {
      return `<button type="button" class="piece-card locked" data-locked="${p.id}" data-gp-id="locked-${p.id}" aria-label="Mystery figurine — open Prize Box to unlock">
        <span class="rarity-dot ${p.rarity}"></span>
        <div class="piece-mystery">🎁</div>
        <span class="piece-name">???</span>
      </button>`;
    }
    return pieceCard(p, counts[p.id] ?? 0);
  }).join("");
}

// ───────── Worlds Modal ─────────
function switchWorld(baseId) {
  const r = setBase(diorama, baseId, bases);
  if (!r.ok) return false;
  diorama = save(r.diorama);
  selectedUid = null;
  movingUid = null;
  const info = baseById(diorama.base, bases);
  sfx.pop();
  say(info?.say);
  renderTopBar();
  renderBoard();
  renderShelf();
  return true;
}

function openWorldsModal() {
  const modal = $("#worlds-modal");
  modal.hidden = false;
  $("#worlds-modal-count").textContent = `${diorama.unlockedBases.length} / ${bases.length}`;

  const owned = new Set(diorama.unlockedBases);
  const ordered = [...bases].sort((a, b) => Number(owned.has(b.id)) - Number(owned.has(a.id)));

  $("#worlds-grid").innerHTML = ordered.map((b) => {
    const isOwned = owned.has(b.id);
    const active = diorama.base === b.id;
    const placedCount = (diorama.placed[b.id] ?? []).length;
    const swatch = `background:linear-gradient(135deg, ${b.palette.sky} 0%, ${b.palette.tileA} 68%, ${b.palette.accent} 100%)`;
    const badge = active ? "✓ Here" : isOwned ? `${placedCount} 🧱` : "🔒 Prize Box";
    return `<button type="button" class="world-card${active ? " active" : ""}${isOwned ? "" : " locked"}" data-world="${esc(b.id)}" data-owned="${isOwned ? "1" : "0"}">
      <div class="world-swatch" style="${swatch}">
        <span>${esc(b.emoji)}</span>
        <span class="world-chip">${badge}</span>
      </div>
      <b>${esc(b.name)}</b>
      <small>${isOwned ? esc(b.blurb) : "Unlock inside the Prize Box!"}</small>
    </button>`;
  }).join("");
}

function closeWorldsModal() {
  $("#worlds-modal").hidden = true;
}

// ───────── Crossy Road Prize Box Modal ─────────
function cleanupSpotlight() {
  spotlight?.dispose();
  spotlight = null;
  respot = null;
}
/** Show a figure in the prize reveal, and again with his drawing if it hadn't loaded yet (no stand-in left showing). */
function spot(make) {
  spotlight = make();
  respot = () => {
    spotlight?.dispose();
    const old = $("#prize-canvas"); old?.replaceWith(old.cloneNode(false)); // a fresh canvas: a used one can't take a new renderer
    spotlight = make();
  };
}

const worldSwatch = (b) => `background:linear-gradient(135deg, ${b.palette.sky} 0%, ${b.palette.tileA} 68%, ${b.palette.accent} 100%)`;
const mysteryCheck = () => canOpenBox(bells, diorama, bases, { poseRewards: posePrizes() });
const anotherButton = () => {
  const c = mysteryCheck();
  return c.ok ? `<button type="button" class="prize-cta secondary" id="open-another">🎁 Open Another (${c.free ? "FREE" : `${c.cost} 🔔`})</button>` : "";
};
function wireAnother() {
  const another = $("#open-another");
  if (another) another.onclick = () => triggerUnbox();
}

function openPrizeModal(forceReveal = null) {
  cleanupSpotlight();
  const modal = $("#prize-modal");
  modal.hidden = false;
  $("#modal-count").textContent = `${diorama.unlocked.length}/${PIECES.length} 🧱 · ${diorama.unlockedBases.length}/${bases.length} 🌍`;
  $("#modal-bells").textContent = `🔔 ${bells.bells}`;

  const body = $("#prize-body");
  if (forceReveal) {
    if (forceReveal.kind === "base") {
      const b = forceReveal.base;
      body.innerHTML = `
        <div class="reveal-stage"><canvas id="prize-canvas" class="world-spot" width="360" height="220"></canvas></div>
        <span class="rarity-tag rare">🌍 NEW WORLD UNLOCKED!</span>
        <h2 id="prize-heading">${esc(b.emoji)} ${esc(b.name)}</h2>
        <p>${esc(b.blurb)}</p>
        <button type="button" class="prize-cta teal" id="visit-won">🌍 Visit ${esc(b.short ?? b.name)}!</button>
        ${anotherButton()}
      `;
      spot(() => createBaseSpotlight($("#prize-canvas"), b, models));
      $("#visit-won").onclick = () => {
        closePrizeModal();
        switchWorld(b.id);
      };
      wireAnother();
      return;
    }

    if (forceReveal.kind === "pose") {
      const { body: who, pose } = forceReveal.pose;
      // Show it on one of her figures with that body, in the new pose.
      const showId = figureFor(who);
      body.innerHTML = `
        <div class="reveal-stage">${showId ? `<canvas id="prize-canvas" width="240" height="220"></canvas>` : `<div class="pose-reveal">${POSE_EMOJI[pose] ?? "✨"}</div>`}</div>
        <span class="rarity-tag special">${POSE_EMOJI[pose] ?? "✨"} NEW POSE!</span>
        <h2 id="prize-heading">${poseLine(who, pose)}</h2>
        <p>Tap the ${BODIES[who]?.name ?? "figure"} in your diorama, then tap Pose.</p>
        <button type="button" class="prize-cta teal" id="done-pose">🧱 Back to my diorama</button>
        ${anotherButton()}
      `;
      if (showId) spot(() => createSpotlight($("#prize-canvas"), pieceById(showId), models, { pose }));
      $("#done-pose").onclick = closePrizeModal;
      wireAnother();
      return;
    }

    const p = forceReveal.piece ?? forceReveal;
    const rarityLabel = p.rarity === "rare" ? "🌟 FEAST RARE!" : p.rarity === "special" ? "💙 SPECIAL!" : "✨ NEW FIGURINE!";
    body.innerHTML = `
      <div class="reveal-stage"><canvas id="prize-canvas" width="240" height="220"></canvas></div>
      <span class="rarity-tag ${p.rarity}">${rarityLabel}</span>
      <h2 id="prize-heading">${p.name}</h2>
      <p>${p.blurb}</p>
      <button type="button" class="prize-cta teal" id="place-won">🧱 Place in Diorama!</button>
      ${anotherButton()}
    `;
    spot(() => createSpotlight($("#prize-canvas"), p, models));
    $("#place-won").onclick = () => {
      closePrizeModal();
      arm(p.id);
      movingUid = null;
      selectedUid = null;
      renderShelf();
      syncSelectionUi();
    };
    wireAnother();
    return;
  }

  const check = mysteryCheck();
  if (check.reason === "complete") {
    body.innerHTML = `
      <div class="gift-stage"><div class="sunburst"></div><div style="position:relative;font-size:4.2rem">🏆</div></div>
      <h2 id="prize-heading">Complete Collection!</h2>
      <p>You unlocked all ${PIECES.length} figurines and all ${bases.length} Voxel Diorama worlds!</p>
      <button type="button" class="prize-cta teal" id="done-prize">🧱 Build in Diorama</button>
      ${DEMO ? `<div class="demo-prize-row">
        <button type="button" class="prize-cta secondary" id="demo-preview-piece">🎁 Sample Figurine</button>
        <button type="button" class="prize-cta secondary" id="demo-preview-base">🌍 Sample World</button>
      </div>` : ""}
    `;
    $("#done-prize").onclick = closePrizeModal;
    const pBtn = $("#demo-preview-piece");
    if (pBtn) pBtn.onclick = () => {
      const piece = PIECES[Math.floor(Math.random() * PIECES.length)];
      sfx.fanfare();
      openPrizeModal({ kind: "piece", piece });
    };
    const bBtn = $("#demo-preview-base");
    if (bBtn) bBtn.onclick = () => {
      const base = bases[Math.floor(Math.random() * bases.length)];
      sfx.fanfare();
      openPrizeModal({ kind: "base", base });
    };
    return;
  }

  if (check.reason === "welcome") {
    body.innerHTML = `
      <div class="gift-stage">
        <div class="sunburst"></div>
        <button type="button" class="gift-crate" id="crate-tap" aria-label="Tap to open Prize Box"><span class="gift-bow">🎀</span></button>
      </div>
      <h2 id="prize-heading">Free Welcome Prize Box!</h2>
      <p>Welcome! Tap the gift crate to unlock your first extra figurine.</p>
      <button type="button" class="prize-cta" id="open-now">🎁 Open FREE Box!</button>
    `;
    $("#crate-tap").onclick = triggerUnbox;
    $("#open-now").onclick = triggerUnbox;
    return;
  }

  // Two boxes: the Mystery Box (a surprise figure, stage or pose) and the Stage Box (she picks 1 of 3 stages).
  const stage = canOpenStageBox(bells, diorama, bases);
  const mysteryPrice = check.free ? (check.reason === "ribbon" ? "🎀 FREE!" : "FREE!") : check.ok ? `${check.cost} 🔔` : `Need ${check.need} more 🔔`;
  const stagePrice = stage.reason === "complete" ? "All stages are yours!" : stage.ok ? `${stage.cost} 🔔` : `Need ${stage.need} more 🔔`;
  const pct = check.ok ? 100 : Math.min(100, Math.round((bells.bells / Math.max(1, check.cost)) * 100));
  body.innerHTML = `
    <h2 id="prize-heading">Pick a box!</h2>
    <div class="box-pick">
      <button type="button" class="box-card${check.ok ? " ready" : ""}" id="pick-mystery">
        <span class="box-emoji">🎁</span>
        <b>Mystery Box</b>
        <small>A surprise: a figure, a stage or a new pose</small>
        <span class="box-price">${mysteryPrice}</span>
      </button>
      <button type="button" class="box-card stage${stage.ok ? " ready" : ""}" id="pick-stage"${stage.reason === "complete" ? " disabled" : ""}>
        <span class="box-emoji">🌍</span>
        <b>Stage Box</b>
        <small>Pick 1 of 3 new stages</small>
        <span class="box-price">${stagePrice}</span>
      </button>
    </div>
    ${check.ok ? "" : `<div class="bell-bar"><i style="width:${pct}%"></i></div>
    <p>Play Candle Rack, Mass Usher, Monastery Porter, Saints Match, or Garden Givers to earn Parish Bells.</p>
    <a class="prize-cta" href="/games/">🎮 Play a Game</a>`}
  `;
  say(check.free ? "A free Mystery Box! Tap it to open it." : "Pick a box! The Mystery Box is a surprise. The Stage Box lets you pick a new stage.");
  $("#pick-mystery").onclick = () => {
    if (check.ok) return triggerUnbox();
    sfx.rotate();
    say(`You need ${check.need} more bells for the Mystery Box. Play a game to earn bells!`);
  };
  $("#pick-stage").onclick = () => {
    if (stage.ok) return openStageChoices();
    sfx.rotate();
    say(stage.reason === "complete" ? "You have every stage!" : `You need ${stage.need} more bells for the Stage Box. Play a game to earn bells!`);
  };
}

/** Stage Box: three stages to pick from. The first tap reads a stage aloud; the big button takes it. */
function openStageChoices() {
  const check = canOpenStageBox(bells, diorama, bases);
  if (!check.ok) return openPrizeModal();
  const r = stageChoices(diorama, bases, Math.random);
  if (r.diorama !== diorama) diorama = save(r.diorama);
  const offer = r.offer.map((id) => baseById(id, bases)).filter(Boolean);
  const body = $("#prize-body");
  body.innerHTML = `
    <h2 id="prize-heading">Pick a new stage!</h2>
    <div class="stage-pick">${offer.map((b) => `
      <button type="button" class="world-card stage-card" data-stage="${esc(b.id)}" aria-pressed="false">
        <div class="world-swatch" style="${worldSwatch(b)}"><span>${esc(b.emoji)}</span></div>
        <b>${esc(b.name)}</b>
        <small>${esc(b.blurb)}</small>
      </button>`).join("")}
    </div>
    <button type="button" class="prize-cta teal" id="take-stage" hidden></button>
    <button type="button" class="prize-cta secondary" id="stage-back">← Back</button>
  `;
  say(`Pick a new stage! ${offer.map((b) => b.name).join(", ")}.`);
  let picked = null;
  body.querySelectorAll("[data-stage]").forEach((card) => {
    card.onclick = () => {
      picked = baseById(card.dataset.stage, bases);
      body.querySelectorAll("[data-stage]").forEach((c) => c.setAttribute("aria-pressed", String(c === card)));
      const take = $("#take-stage");
      take.hidden = false;
      take.textContent = `🌍 Take ${picked.short ?? picked.name}! (${check.cost} 🔔)`;
      sfx.pop();
      say(`${picked.name}. ${picked.blurb}`);
    };
  });
  $("#take-stage").onclick = () => {
    if (!picked) return;
    const res = openStageBox(bells, diorama, picked.id, bases);
    if (!res.ok) return openPrizeModal();
    bells = saveBells(res.bells, activeStore);
    diorama = save(res.diorama);
    syncSoon();
    sfx.fanfare();
    say(`You unlocked a new diorama world: ${res.base.name}! ${res.base.blurb}`);
    renderTopBar();
    renderShelf();
    openPrizeModal({ kind: "base", base: res.base });
  };
  $("#stage-back").onclick = () => openPrizeModal();
}

function triggerUnbox() {
  const res = openPrizeBox(bells, diorama, Math.random, bases, { poseRewards: posePrizes() });
  if (!res.ok) {
    openPrizeModal();
    return;
  }
  bells = saveBells(res.bells, activeStore);
  diorama = save(res.diorama);
  syncSoon();
  sfx.fanfare();
  if (res.kind === "base") {
    say(`You unlocked a new diorama world: ${res.base.name}! ${res.base.blurb}`);
  } else if (res.kind === "pose") {
    say(poseLine(res.pose.body, res.pose.pose));
  } else {
    say(`You unlocked ${res.piece.name}! ${res.piece.blurb}`);
  }
  renderTopBar();
  renderShelf();
  syncSelectionUi();
  openPrizeModal(res.kind === "base" ? { kind: "base", base: res.base } : res.kind === "pose" ? { kind: "pose", pose: res.pose } : { kind: "piece", piece: res.piece });
}

function closePrizeModal() {
  cleanupSpotlight();
  $("#prize-modal").hidden = true;
}

// ───────── Emoji bubbles & Per-Piece Glow ─────────
function closeGlowTray() {
  const g = $("#glow-tray");
  if (g) g.hidden = true;
}
function syncGlowTray(item) {
  const val = item?.glow ?? 1;
  const sl = $("#glow-slider");
  if (sl) sl.value = String(val);
  document.querySelectorAll("#glow-tray [data-glow]").forEach((b) => {
    b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.glow) - val) < 0.08));
  });
}
function toggleGlowTray() {
  const g = $("#glow-tray");
  if (!g.hidden) { closeGlowTray(); return; }
  closeEmojiTray();
  const item = currentItems().find((x) => x.uid === selectedUid);
  syncGlowTray(item);
  g.hidden = false;
  sfx.pop();
}
function applyItemGlow(val) {
  if (!selectedUid) return;
  const r = setGlow(diorama, diorama.base, selectedUid, val, bases);
  if (!r.ok) return;
  diorama = save(r.diorama);
  const item = currentItems().find((x) => x.uid === selectedUid);
  syncGlowTray(item);
  scene.syncPlaced(currentItems(), models);
}
$("#glow-slider").addEventListener("input", (e) => applyItemGlow(Number(e.target.value)));
$("#glow-tray").addEventListener("click", (e) => {
  const b = e.target.closest("[data-glow]");
  if (!b) return;
  sfx.pop();
  applyItemGlow(Number(b.dataset.glow));
});

function closeEmojiTray() {
  const t = $("#emoji-tray");
  if (t) t.hidden = true;
}
function toggleEmojiTray() {
  const t = $("#emoji-tray");
  if (!t.hidden) { closeEmojiTray(); return; }
  closeGlowTray();
  const item = currentItems().find((x) => x.uid === selectedUid);
  t.innerHTML = EMOJI.map((x) => `<button type="button" data-emoji="${x.e}" aria-label="${x.word}" aria-pressed="${item?.say === x.e}">${x.e}</button>`).join("")
    + `<button type="button" data-emoji="" aria-label="No bubble">✖️</button>`;
  t.hidden = false;
  sfx.pop();
  say("What do they say?");
}
$("#emoji-tray").addEventListener("click", (e) => {
  const b = e.target.closest("[data-emoji]");
  if (!b || !selectedUid) return;
  const emoji = b.dataset.emoji || null;
  const r = setSay(diorama, diorama.base, selectedUid, emoji, bases);
  if (!r.ok) return;
  diorama = save(r.diorama);
  sfx.pop();
  if (emoji) say(emojiWord(emoji));
  closeEmojiTray();
  renderBoard();
});

// ───────── Wire Events ─────────
$("#base-tabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-base]");
  if (b && b.dataset.base !== diorama.base) switchWorld(b.dataset.base);
});
$("#worlds-btn").onclick = openWorldsModal;
$("#worlds-close").onclick = closeWorldsModal;
$("#worlds-backdrop").onclick = closeWorldsModal;
$("#worlds-grid").addEventListener("click", (e) => {
  const card = e.target.closest("[data-world]");
  if (!card) return;
  if (card.dataset.owned === "1") {
    closeWorldsModal();
    switchWorld(card.dataset.world);
  } else {
    closeWorldsModal();
    sfx.rotate();
    openPrizeModal();
  }
});

$("#cats").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  category = b.dataset.cat;
  sfx.rotate();
  renderShelf();
});

$("#shelf").addEventListener("click", (e) => {
  const world = e.target.closest("[data-visit]");
  if (world) {
    closeSheets();
    switchWorld(world.dataset.visit);
    return;
  }
  const card = e.target.closest("[data-piece], [data-pose-piece]");
  if (card) {
    const id = card.dataset.piece ?? card.dataset.posePiece, pose = card.dataset.pose ?? null;
    if (placingId === id && placingPose === pose) arm(null); else arm(id, pose);
    movingUid = null;
    selectedUid = null;
    sfx.pop();
    closeSheets();
    renderShelf();
    syncSelectionUi();
    return;
  }
  if (e.target.closest("[data-locked]")) {
    sfx.rotate();
    closeSheets();
    openPrizeModal();
  }
});

$("#sel-bar").addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (!act || !selectedUid) return;
  if (act === "rotate") {
    const r = rotatePiece(diorama, diorama.base, selectedUid, 1, bases);
    if (r.ok) {
      diorama = save(r.diorama);
      sfx.rotate();
      renderBoard();
    }
  } else if (act === "hop") {
    herdHop(selectedUid);
  } else if (act === "move") {
    movingUid = movingUid === selectedUid ? null : selectedUid;
    arm(null);
    sfx.pop();
    syncSelectionUi();
  } else if (act === "talk") {
    toggleEmojiTray();
  } else if (act === "glow") {
    toggleGlowTray();
  } else if (act === "pose") {
    const item = currentItems().find((x) => x.uid === selectedUid);
    const list = posesFor(item?.id, diorama, models);
    if (list.length < 2) return;
    const now = item.pose ?? ownPoseOf(item.id);
    const next = list[(list.indexOf(now) + 1) % list.length];
    const r = setPose(diorama, diorama.base, selectedUid, next === ownPoseOf(item.id) ? null : next, bases);
    if (r.ok) {
      diorama = save(r.diorama);
      sfx.pop();
      const w = POSE_WORDS[next] ?? next;
      say(`${w[0].toUpperCase()}${w.slice(1)}!`);
      renderBoard();
    }
  } else if (act === "letgo") {
    const item = currentItems().find((x) => x.uid === selectedUid);
    const r = letGo(diorama, diorama.base, selectedUid, bases);
    if (r.ok) {
      diorama = save(r.diorama);
      sfx.remove();
      say(`The ${pieceById(item.hold)?.name ?? "thing"} is on the floor.`);
      renderBoard();
    } else {
      say("There's no room to set it down.");
    }
  } else if (act === "done") {
    selectedUid = null;
    movingUid = null;
    sfx.rotate();
    syncSelectionUi();
  } else if (act === "remove") {
    const r = removePiece(diorama, diorama.base, selectedUid, bases);
    if (r.ok) {
      diorama = save(r.diorama);
      selectedUid = null;
      movingUid = null;
      sfx.remove();
      renderTopBar();
      renderBoard();
      renderShelf();
    }
  }
});

$("#hint-cancel").onclick = () => {
  arm(null);
  movingUid = null;
  sfx.rotate();
  renderShelf();
  syncSelectionUi();
};

function clearScene() {
  if (!currentItems().length) return;
  const info = baseById(diorama.base, bases);
  if (!confirm(`Clear all figurines from ${info?.name ?? "this scene"}? Your unlocked collection stays saved.`)) return;
  const r = clearBase(diorama, diorama.base, bases);
  if (r.ok) {
    diorama = save(r.diorama);
    selectedUid = null;
    movingUid = null;
    sfx.remove();
    renderTopBar();
    renderBoard();
    renderShelf();
  }
}
$("#clear-btn").onclick = clearScene;

$("#cam-in").onclick = () => { scene.zoomBy(-18); sfx.rotate(); };
$("#cam-out").onclick = () => { scene.zoomBy(18); sfx.rotate(); };
const resetView = () => { scene.resetCamera(); sfx.rotate(); };
$("#cam-reset").onclick = resetView;

function toggleSound() {
  soundOn = !soundOn;
  try { localStorage.setItem("angelio:world-sound", soundOn ? "on" : "off"); } catch { /* ignore */ }
  if (!soundOn) try { speechSynthesis.cancel(); voiceAudio?.pause(); } catch { /* ignore */ }
  renderTopBar();
}
$("#sound-btn").onclick = toggleSound;

// ───────── Phones: the figurines and More drawers ─────────
// The "Corners" phone layout (diorama.css, PHONE_QUERY) keeps the shelf and the little buttons in drawers.
// On tablets and computers these classes change nothing: the shelf is always out and the drawers never show.
export const PHONE_QUERY = "(max-width: 599px), (max-height: 499px)";
const isPhone = () => typeof matchMedia === "function" && matchMedia(PHONE_QUERY).matches;
/** Only the open drawer is a dialog: the controller (js/gamepad.js) stays inside an open dialog, so a closed one must not be one. */
function markSheet(which) {
  for (const [id, el] of [["shelf", $("#shelf-sheet")], ["more", $("#more-sheet")]]) {
    if (id === which) el.setAttribute("role", "dialog"); else el.removeAttribute("role");
  }
}
function openSheet(which) {
  markSheet(which);
  document.body.classList.toggle("sheet-open", which === "shelf");
  document.body.classList.toggle("more-open", which === "more");
  sfx.pop();
}
function closeSheets() {
  markSheet(null);
  document.body.classList.remove("sheet-open", "more-open");
}
$("#fig-btn").onclick = () => openSheet("shelf");
$("#more-btn").onclick = () => openSheet("more");
$("#world-pill").onclick = openWorldsModal;
for (const b of document.querySelectorAll("[data-close-sheet]")) b.addEventListener("click", closeSheets);
// Swipe a drawer down to close it (to the right when the phone lies down and the drawer sits on the right).
const sideways = () => typeof matchMedia === "function" && matchMedia("(max-height: 499px) and (orientation: landscape)").matches;
attachSwipeClose($("#shelf-sheet"), { onClose: closeSheets, enabled: isPhone, sideways, scrollers: [$("#shelf"), $("#cats")] });
attachSwipeClose($("#more-sheet"), { onClose: closeSheets, enabled: isPhone, sideways, scrollers: [$(".more-list")] });
$("#more-sheet").addEventListener("click", (e) => {
  const what = e.target.closest("[data-more]")?.dataset.more;
  if (!what) return;
  if (what === "sound") return toggleSound();
  closeSheets();
  if (what === "atmos") toggleAtmosPanel(true);
  else if (what === "help") toggleHelp();
  else if (what === "reset") resetView();
  else if (what === "clear") clearScene();
});

// ───────── Clutter-free Atmosphere, Weather & Render Style Popover ─────────
function buildAtmosChips() {
  $("#atmos-moods").innerHTML = MOOD_PRESETS.map((m) =>
    `<button type="button" class="atmos-chip" data-mood="${m.id}" aria-pressed="false">${m.label}</button>`
  ).join("");
  $("#atmos-weather").innerHTML = WEATHER_MODES.map((w) =>
    `<button type="button" class="atmos-chip" data-weather="${w.id}" aria-pressed="false">${w.label}</button>`
  ).join("");
  $("#atmos-styles").innerHTML = RENDER_STYLES.map((s) =>
    `<button type="button" class="atmos-chip" data-style="${s.id}" aria-pressed="false">${s.label}</button>`
  ).join("");
}
buildAtmosChips();

function syncAtmosUi() {
  const m = getWorldMood(diorama, diorama.base);
  const slTime = $("#atmos-time");
  if (slTime) slTime.value = String(m.time);
  const clk = $("#atmos-clock");
  if (clk) clk.textContent = formatClock(m.time);
  const cyc = $("#atmos-cycle");
  if (cyc) {
    cyc.setAttribute("aria-pressed", String(!!m.cycle));
    cyc.textContent = m.cycle ? "⏸ Pause" : "▶ Cycle";
  }
  const slLight = $("#atmos-light");
  if (slLight) slLight.value = String(m.lightBoost);
  const lv = $("#atmos-light-val");
  if (lv) lv.textContent = `${Math.round(m.lightBoost * 100)}%`;

  const curtRow = $("#atmos-curtain-row");
  if (curtRow) curtRow.hidden = diorama.base !== "theater";
  const slCurt = $("#atmos-curtain");
  if (slCurt) slCurt.value = String(m.curtain);
  const cv = $("#atmos-curtain-val");
  if (cv) cv.textContent = `${Math.round(m.curtain)}%`;

  document.querySelectorAll("#atmos-moods [data-mood]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.mood === m.mood));
  });
  document.querySelectorAll("#atmos-weather [data-weather]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.weather === m.weather));
  });
  document.querySelectorAll("#atmos-styles [data-style]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.style === m.style));
  });
}

function updateAtmos(patch) {
  const r = setWorldMood(diorama, diorama.base, patch, bases);
  if (!r.ok) return;
  diorama = save(r.diorama);
  const next = getWorldMood(diorama, diorama.base);
  scene.setAtmosphere(next);
  syncAtmosUi();
}

function toggleAtmosPanel(force = null) {
  const panel = $("#atmos-panel");
  const open = force !== null ? force : panel.hidden;
  panel.hidden = !open;
  $("#atmos-btn").setAttribute("aria-expanded", String(open));
  if (open) syncAtmosUi();
  sfx.pop();
}

$("#atmos-btn").onclick = () => toggleAtmosPanel();
$("#atmos-close").onclick = () => toggleAtmosPanel(false);
$("#atmos-reset").onclick = () => {
  const def = WORLD_DEFAULT_MOODS[diorama.base] ?? WORLD_DEFAULT_MOODS.chapel;
  updateAtmos({ ...def });
  sfx.rotate();
};
$("#atmos-time").addEventListener("input", (e) => {
  updateAtmos({ time: Number(e.target.value), mood: "default", cycle: false });
});
$("#atmos-cycle").onclick = () => {
  const cur = getWorldMood(diorama, diorama.base);
  updateAtmos({ cycle: !cur.cycle });
  sfx.pop();
};
$("#atmos-light").addEventListener("input", (e) => {
  updateAtmos({ lightBoost: Number(e.target.value) });
});
$("#atmos-curtain").addEventListener("input", (e) => {
  updateAtmos({ curtain: Number(e.target.value) });
});
$("#atmos-moods").addEventListener("click", (e) => {
  const b = e.target.closest("[data-mood]");
  if (!b) return;
  const preset = MOOD_PRESETS.find((x) => x.id === b.dataset.mood);
  if (!preset) return;
  sfx.pop();
  if (preset.id === "default") {
    const def = WORLD_DEFAULT_MOODS[diorama.base] ?? WORLD_DEFAULT_MOODS.chapel;
    updateAtmos({ mood: "default", time: def.time, cycle: false });
  } else {
    updateAtmos({ mood: preset.id, time: preset.time, cycle: false });
  }
});
$("#atmos-weather").addEventListener("click", (e) => {
  const b = e.target.closest("[data-weather]");
  if (!b) return;
  sfx.pop();
  updateAtmos({ weather: b.dataset.weather });
});
$("#atmos-styles").addEventListener("click", (e) => {
  const b = e.target.closest("[data-style]");
  if (!b) return;
  sfx.rotate();
  updateAtmos({ style: b.dataset.style });
});

$("#prize-btn").onclick = () => openPrizeModal();
$("#prize-close").onclick = closePrizeModal;
$("#prize-backdrop").onclick = closePrizeModal;

addEventListener("resize", () => {
  scene.resize();
  const compact = innerWidth <= 560;
  if (compact !== lastCompactTop) renderTopBar();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!$("#prize-modal").hidden) closePrizeModal();
    if (!$("#worlds-modal").hidden) closeWorldsModal();
    if (!$("#atmos-panel").hidden) toggleAtmosPanel(false);
    closeSheets();
  }
});

// ───────── How to play (hand tour) ─────────
const tour = createTour({
  say,
  getState: () => ({ placingId, selectedUid, hops, count: currentItems().length }),
  targets: (id) => {
    if (id === "pick") {
      // Phones: point at the Figurines button until the drawer is open.
      if (isPhone() && !document.body.classList.contains("sheet-open")) {
        const r = $("#fig-btn").getBoundingClientRect();
        if (!r.width) return null; // a figure's menu is up: the button steps aside
        return { x: r.left + r.width / 2, y: r.top + r.height * 0.55 };
      }
      const card = $('.piece-card[data-piece="parish-boy"]') ?? $(".piece-card[data-piece]");
      if (!card) return null;
      card.scrollIntoView({ block: "nearest" });
      const r = card.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.45 };
    }
    const sr = stageCanvas.getBoundingClientRect();
    if (id === "place") {
      const taken = new Set(currentItems().map((x) => `${x.gx},${x.gz}`));
      const spot = [[3, 3], [4, 4], [3, 4], [4, 3], [2, 3], [5, 3], [3, 5], [1, 1]].find(([x, z]) => !taken.has(`${x},${z}`)) ?? [0, 0];
      const p = scene.tileToScreen(spot[0], spot[1]);
      return { x: sr.left + p.x, y: sr.top + p.y };
    }
    if (id === "hop") {
      const it = currentItems().filter((x) => !x.spot).pop();
      if (!it) return null;
      const p = scene.tileToScreen(it.gx, it.gz, 4);
      return { x: sr.left + p.x, y: sr.top + p.y };
    }
    if (id === "bells") {
      const r = $("#prize-btn").getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.7 };
    }
    return null;
  },
  onStep: (id) => {
    // Once the friend is down, let go of "placing" so tapping the friend makes them hop.
    if (id === "hop") { arm(null); movingUid = null; selectedUid = null; renderShelf(); syncSelectionUi(); }
  },
  onDone: () => {
    if (!diorama.tourSeen) diorama = save({ ...diorama, tourSeen: true });
  },
});
function toggleHelp() { sfx.pop(); if (tour.isActive()) tour.stop(); else tour.start(); }
$("#help-btn").onclick = toggleHelp;

// ───────── Boot ─────────
renderTopBar();
renderBoard();
thumbs = renderThumbnails([...PIECES, ...SEASON_PIECES.filter((p) => !p.needsDrawing)], models);
renderShelf();

if (!DEMO && !diorama.tourSeen && !location.hash) setTimeout(() => tour.start(), 900);
// A new season: say so once, and open the shelf on its tab (Advent, Christmas, All Saints, Lent, Easter)
else if (DIORAMA_SEASONS[diorama.season] && diorama.seasonSaid !== diorama.season && !location.hash) {
  category = "season";
  renderShelf();
  setTimeout(() => say(DIORAMA_SEASONS[diorama.season].hello), 700);
  if (!DEMO) diorama = save({ ...diorama, seasonSaid: diorama.season });
}
if (location.hash === "#box") openPrizeModal();
else if (location.hash === "#worlds") openWorldsModal();

// Once his drawings are in, the next box's price (which every game's finish screen reads) counts the poses he drew.
function refreshBoxCost() {
  if (DEMO) return;
  try {
    const raw = JSON.parse(localStorage.getItem(DIORAMA_KEY) ?? "null");
    if (!raw) return;
    const want = lockedRewards(diorama, bases, posePrizes()).length ? nextBoxCost(diorama, bases) : 0;
    if (raw.boxCost !== want) diorama = save(diorama);
  } catch { /* storage blocked */ }
}

async function loadStudioScenes() {
  try {
    const r = await fetch("/api/diorama/scenes");
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j?.scenes) ? j.scenes : [];
  } catch {
    return [];
  }
}

loadStudioScenes().then(async (custom) => {
  if (custom.length) {
    bases = mergeBases(DEFAULT_BASES, custom);
    if (DEMO) {
      const placed = { ...diorama.placed };
      for (const b of bases) placed[b.id] ??= [];
      diorama = save({ ...diorama, unlockedBases: bases.map((b) => b.id), placed });
    } else {
      diorama = loadDiorama(null, bases, { season: SEASON });
    }
    renderTopBar();
    renderBoard();
  }
  const allSlugs = [
    ...[...PIECES, ...SEASON_PIECES].flatMap((p) => p.vox ?? []),
    ...bases.map((b) => b.backdropSlug).filter(Boolean),
    // His poses: one "<body>-poses" file each, the body's own drawings, or one file per pose (docs/diorama-poses.md)
    ...Object.entries(BODIES).flatMap(([body, b]) => [
      `${body}-poses`, ...Object.values(b.own).flat(), ...SHEET_POSES.map((pose) => `${body}-${pose}`),
    ]),
  ];
  const loaded = await loadModels(allSlugs);
  if (Object.keys(loaded).length) {
    models = loaded;
    thumbs = renderThumbnails([...PIECES, ...SEASON_PIECES.filter((p) => !p.needsDrawing || p.vox.some((v) => loaded[v]))], models);
    renderBoard();
    renderShelf();
    if (respot && !$("#prize-modal").hidden) respot(); // a box opened while they were loading: swap the stand-in for his drawing
  }
  refreshBoxCost();
  renderTopBar();
});

window.__diorama = {
  getState: () => ({
    demo: DEMO, bells, diorama, bases: bases.length,
    tabs: topWorldTabs(diorama, bases, 3).map((b) => b.id),
    models: Object.keys(models).length,
  }),
  spotAt: (id) => scene.spotToScreen(id),
  openBox: () => openPrizeModal(),
  startTour: () => tour.start(),
  openWorlds: () => openWorldsModal(),
  switchWorld: (id) => switchWorld(id),
  // For checks only: show a prepared save (demo mode keeps it in memory)
  setDiorama: (d) => { diorama = save(d); renderTopBar(); renderBoard(); renderShelf(); },
};

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("/games/sw.js", { scope: "/games/" }).catch(() => {});
}
