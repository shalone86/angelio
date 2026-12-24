// Shared earnable-unlocks system across all Angelio arcade games:
//   - Milestone stats & unlocks stored locally inside S.settings().unlocks ({ stats, earned, equipped }).
//   - Steam-style bottom-right achievement toasts (pointer-events: none) firing the exact moment a goal is crossed.
//   - End-of-stage Prize-Box-style reveal modal with confetti, open animation, and 1-tap "Equip Now".
//   - Reusable unlock dock on home screens & pick chips on finish screens (with live progress bars).
// Pure logic works cleanly in Node without DOM; UI helpers guard for document.
import { sfx } from "./sound.js";
import { confetti } from "./fx.js";
import { speak } from "./tts.js";

const isObj = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const cloneState = (raw) => ({
  stats: isObj(raw?.stats) ? { ...raw.stats } : {},
  earned: isObj(raw?.earned) ? { ...raw.earned } : {},
  equipped: isObj(raw?.equipped) ? { ...raw.equipped } : {},
});

function escHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** The picture inside a swatch: the item's emoji, and its `img` (a URL, e.g. the character's baked sticker) drawn over it once it has loaded.
 * If the picture can't load, the emoji simply stays. */
export const swatchInner = (item, emoji = item?.icon || "") => `<span class="sw-emoji">${emoji}</span>${item?.img ? `<img class="sw-img" data-uimg src="${escHtml(item.img)}" alt="" decoding="async">` : ""}`;
if (typeof document !== "undefined" && !globalThis.__kitUnlockImg) {
  globalThis.__kitUnlockImg = true;
  document.addEventListener("load", (e) => { const t = e.target; if (t?.matches?.("img[data-uimg]")) t.parentElement?.classList.add("has-img"); }, true);
}

export function getUnlockState(S) {
  return cloneState(S?.settings?.().unlocks);
}

function writeUnlockState(S, next) {
  S?.setSetting?.("unlocks", cloneState(next));
}

export function goalMet(goal, { stats = {}, starsById } = {}) {
  if (!goal) return true;
  if (typeof goal.check === "function") return Boolean(goal.check({ stats, starsById }));
  if (goal.stat) return (Number(stats[goal.stat]) || 0) >= Number(goal.target ?? 1);
  if (goal.stage) return (Number(starsById?.(goal.stage)) || 0) >= Number(goal.stars ?? 2);
  return false;
}

/** An item with `season(date) -> boolean` is open to everyone while its season lasts (it is not marked earned: it closes again after). */
export const inSeason = (item, now = new Date()) => typeof item?.season === "function" && Boolean(item.season(now));

export function isItemOpen(item, { state, starsById } = {}) {
  if (!item) return false;
  if (item.starter) return true;
  if (state?.earned?.[item.id]) return true;
  if (inSeason(item)) return true;
  return goalMet(item.goal, { stats: state?.stats ?? {}, starsById });
}

export function itemProgress(item, { state, starsById } = {}) {
  if (!item) return { cur: 0, max: 1, pct: 0, label: "", done: false };
  const stats = state?.stats ?? {};
  const open = isItemOpen(item, { state, starsById });
  if (item.starter) return { cur: 1, max: 1, pct: 100, label: "Unlocked", done: true };
  const g = item.goal ?? {};
  if (typeof g.progress === "function") {
    const res = g.progress({ stats, starsById, open });
    const max = Math.max(1, Number(res.max) || 1);
    const cur = open ? max : Math.max(0, Math.min(max, Number(res.cur) || 0));
    return { cur, max, pct: Math.round((cur / max) * 100), label: open ? "Unlocked" : (res.label ?? `${cur} / ${max}`), done: open };
  }
  if (g.stat) {
    const max = Math.max(1, Number(g.target) || 1);
    const cur = open ? max : Math.max(0, Math.min(max, Number(stats[g.stat]) || 0));
    return { cur, max, pct: Math.round((cur / max) * 100), label: open ? "Unlocked" : `${cur} / ${max}`, done: open };
  }
  if (g.stage) {
    const max = Math.max(1, Number(g.stars) || 2);
    const cur = open ? max : Math.max(0, Math.min(max, Number(starsById?.(g.stage)) || 0));
    return { cur, max, pct: Math.round((cur / max) * 100), label: open ? "Unlocked" : `${cur} / ${max} ★`, done: open };
  }
  return { cur: open ? 1 : 0, max: 1, pct: open ? 100 : 0, label: open ? "Unlocked" : "Locked", done: open };
}

export function equippedItem(S, items, category, { starsById } = {}) {
  const list = category ? items.filter((i) => !i.category || i.category === category) : items;
  if (!list.length) return null;
  const state = getUnlockState(S);
  const pickedId = category ? state.equipped[category] : undefined;
  const picked = pickedId ? list.find((i) => i.id === pickedId && isItemOpen(i, { state, starsById })) : null;
  return picked ?? list.find((i) => isItemOpen(i, { state, starsById })) ?? list[0];
}

export function equipItem(S, category, itemId) {
  const next = getUnlockState(S);
  if (category) next.equipped[category] = itemId;
  writeUnlockState(S, next);
  return next;
}

/**
 * Tracks live milestone stats during a round, fires Steam-style toasts on newly crossed thresholds,
 * and collects newly unlocked items so the finish screen can pop a Prize-Box reveal.
 */
export function createRunTracker({ S, items = [], starsById, toast = true, onUnlock } = {}) {
  const state = getUnlockState(S);
  const fresh = [];
  const freshIds = new Set();

  // Backfill any unlock already satisfied before this round starts (silent, no spurious popup).
  let changed = false;
  for (const item of items) {
    if (!item.starter && !state.earned[item.id] && goalMet(item.goal, { stats: state.stats, starsById })) {
      state.earned[item.id] = Date.now();
      changed = true;
    }
  }
  if (changed) writeUnlockState(S, state);

  function evaluate({ starsFn = starsById, fireToast = toast } = {}) {
    const unlockedNow = [];
    let dirty = false;
    for (const item of items) {
      if (item.starter || state.earned[item.id]) continue;
      if (goalMet(item.goal, { stats: state.stats, starsById: starsFn })) {
        state.earned[item.id] = Date.now();
        dirty = true;
        if (!freshIds.has(item.id)) {
          freshIds.add(item.id);
          fresh.push(item);
          unlockedNow.push(item);
        }
      }
    }
    if (dirty) writeUnlockState(S, state);
    for (const item of unlockedNow) {
      onUnlock?.(item);
      if (fireToast) showAchievementToast(item);
    }
    return unlockedNow;
  }

  return {
    bump(stat, delta = 1) {
      if (!stat || !delta) return [];
      state.stats[stat] = (Number(state.stats[stat]) || 0) + Number(delta);
      writeUnlockState(S, state);
      return evaluate();
    },
    maxStat(stat, val) {
      if (!stat) return [];
      const cur = Number(state.stats[stat]) || 0;
      const nxt = Math.max(cur, Number(val) || 0);
      if (nxt !== cur) {
        state.stats[stat] = nxt;
        writeUnlockState(S, state);
      }
      return evaluate();
    },
    checkNow({ starsById: nextStars, toast: showNow = false } = {}) {
      return evaluate({ starsFn: nextStars ?? starsById, fireToast: showNow });
    },
    takeFresh() {
      const out = [...fresh];
      fresh.length = 0;
      return out;
    },
    peekFresh() {
      return [...fresh];
    },
    state() {
      return cloneState(state);
    },
  };
}

// ────────────────────────── Scoped UI Styles ──────────────────────────

let styled = false;
function ensureStyle() {
  if (styled || typeof document === "undefined") return;
  if (document.getElementById("kit-unlocks-css")) { styled = true; return; }
  styled = true;
  const s = document.createElement("style");
  s.id = "kit-unlocks-css";
  s.textContent = `
.unlock-dock { margin: 2px 0 8px; display: grid; gap: 6px; }
.unlock-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 2px; }
.unlock-label { font: 800 .8rem/1.1 var(--font-display); text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
.unlock-count { font: 800 .78rem/1.1 var(--font-display); color: var(--muted); }
.unlock-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.unlock-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px 5px 7px; border-radius: 999px;
  border: 1.5px solid var(--border); background: var(--surface); box-shadow: 0 2px 0 var(--border);
  font: 800 .85rem/1.1 var(--font-display); color: var(--text); cursor: pointer; touch-action: manipulation; }
.unlock-pill.picked { background: var(--good-soft); border-color: var(--green); color: var(--green-ink); box-shadow: 0 2px 0 var(--green-dark); }
.unlock-pill.locked { opacity: .66; border-style: dashed; box-shadow: none; }
.unlock-pill.locked.peek-locked { opacity: .98; border-color: var(--accent); }
.unlock-swatch { width: 20px; height: 20px; border-radius: 50%; flex: none; display: inline-grid; place-items: center;
  font-size: .72rem; border: 1.5px solid rgb(0 0 0 / .2); box-shadow: inset 0 1px 0 rgb(255 255 255 / .35); overflow: hidden; }
.unlock-pill.locked .unlock-swatch { filter: grayscale(.35); }
.unlock-frac { font-size: .72rem; opacity: .82; font-variant-numeric: tabular-nums; }
.unlock-perk { margin: 0 2px; font-size: .84rem; color: var(--muted); line-height: 1.35; }
.unlock-open { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 12px 8px 8px; border-radius: 16px; text-align: left;
  background: var(--card, var(--bg)); border: 1.5px solid var(--border); color: var(--text); font: 800 .95rem var(--font-display); cursor: pointer; box-shadow: 0 2px 0 var(--border); }
.unlock-open .unlock-swatch { width: 38px; height: 38px; border-radius: 12px; font-size: 1.25rem; }
.unlock-open-text { display: grid; flex: 1; min-width: 0; line-height: 1.2; }
.unlock-open-text small { font-size: .74rem; color: var(--muted); font-weight: 700; }
.unlock-open-go { font-size: 1.3rem; color: var(--muted); }
.unlock-sheet-back { position: fixed; inset: 0; z-index: 90; display: grid; place-items: end center; background: rgba(10, 12, 24, .55); }
.unlock-sheet { width: min(100vw, 560px); max-height: 86vh; overflow: auto; border-radius: 22px 22px 0 0; padding: 12px 14px calc(14px + env(safe-area-inset-bottom));
  background: var(--bg); border: 1.5px solid var(--border); border-bottom: 0; animation: unlockSheetUp .22s ease-out; }
@keyframes unlockSheetUp { from { transform: translateY(30px); opacity: 0; } to { transform: none; opacity: 1; } }
.unlock-sheet-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; position: sticky; top: -12px; background: var(--bg); padding: 6px 0; z-index: 1; }
.unlock-sheet-head b { flex: 1; font: 800 1.05rem var(--font-display); color: var(--text); }
.unlock-sheet-x { width: 40px; height: 40px; border-radius: 50%; border: 1.5px solid var(--border); background: transparent; color: var(--text); font-size: 1.1rem; cursor: pointer; }
.unlock-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)); gap: 8px; }
.unlock-tile { display: grid; justify-items: center; gap: 4px; padding: 8px 2px 6px; border-radius: 14px; background: transparent; border: 2px solid transparent;
  color: var(--text); font: 800 .74rem var(--font-display); line-height: 1.15; cursor: pointer; text-align: center; }
.unlock-tile .unlock-swatch { width: 54px; height: 54px; border-radius: 16px; font-size: 1.7rem; }
.unlock-tile.picked { border-color: var(--green); background: var(--good-soft); color: var(--green-ink); }
.unlock-tile.locked { opacity: .72; }
.unlock-tile.locked .unlock-swatch { position: relative; filter: grayscale(.45); }
.unlock-tile.locked .unlock-swatch::after { content: "🔒"; position: absolute; right: -5px; bottom: -5px; font-size: .95rem; filter: none; }
.unlock-tile.surprise .unlock-swatch { filter: none; }
.unlock-tile.locked.peek-locked { opacity: 1; border-color: var(--accent); }
.unlock-tile .unlock-bar { width: 46px; flex: none; height: 5px; }
.unlock-sheet .unlock-perk { margin: 10px 2px 0; min-height: 2.7em; }
@media (min-width: 700px) { .unlock-sheet-back { place-items: center; } .unlock-sheet { border-radius: 22px; border-bottom: 1.5px solid var(--border); } }
.unlock-perk b { color: var(--text); }
.unlock-bar-wrap { margin-top: 5px; display: flex; align-items: center; gap: 8px; }
.unlock-bar { flex: 1; height: 8px; border-radius: 999px; background: var(--border); overflow: hidden; }
.unlock-bar i { display: block; height: 100%; background: linear-gradient(90deg, #f0b62a, #2e9d4a); border-radius: 999px; }
.unlock-bar-txt { font-size: .78rem; font-weight: 800; color: var(--text); font-variant-numeric: tabular-nums; white-space: nowrap; }

/* Picture tiles: an item with img shows that picture (the emoji stays if it can not load) */
.unlock-swatch { position: relative; }
.unlock-swatch .sw-emoji, .uc-pic .sw-emoji { line-height: 1; }
.sw-img { opacity: 0; transition: opacity .15s; }
.has-img > .sw-img { opacity: 1; }
.has-img > .sw-emoji { visibility: hidden; }
.unlock-swatch.has-img { background: linear-gradient(170deg, #fffaf0, #f3e2bd) !important; border-color: rgb(0 0 0 / .12); }
.unlock-swatch img.sw-img { position: absolute; inset: 2px; width: calc(100% - 4px); height: calc(100% - 4px); object-fit: contain; pointer-events: none; }
.unlock-tile.locked .unlock-swatch.has-img img.sw-img { filter: grayscale(.7) brightness(.85); }
.unlock-grid.who { grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); }
.unlock-grid.who .unlock-tile .unlock-swatch { width: 68px; height: 68px; border-radius: 50%; font-size: 2rem; }
.unlock-grid.who .unlock-tile.locked .unlock-swatch::after { right: -2px; bottom: -2px; }
.unlock-tap-hint { margin: 0 2px 6px; font-size: .78rem; font-weight: 700; color: var(--muted); }

/* The home cards: WHO (your character) and WHERE (your scenery) are two different-looking cards, side by side */
.unlock-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 2px 0 8px; align-items: stretch; }
.unlock-pair > .unlock-dock { margin: 0; }
.unlock-dock.ucard { --uc: #d9822b; --uc-soft: #fdf1e3; gap: 4px; margin: 2px 0 8px; align-content: start; }
.unlock-dock.ucard.where { --uc: #1f9b74; }
.unlock-dock.ucard.what { --uc: #6a4fd0; }
@supports not (color: color-mix(in srgb, red, blue)) { .unlock-dock.ucard.where { --uc-soft: #e5f5ef; } .unlock-dock.ucard.what { --uc-soft: #efebfa; } }
@supports (color: color-mix(in srgb, red, blue)) { .unlock-dock.ucard { --uc-soft: color-mix(in srgb, var(--uc) 14%, var(--surface, #fff)); } }
.unlock-dock.ucard .unlock-open { position: relative; display: grid; justify-items: center; align-content: start; gap: 3px; width: 100%; padding: 20px 8px 8px; text-align: center;
  border-radius: 18px; border: 2px solid var(--uc); background: var(--uc-soft); color: var(--text); box-shadow: 0 3px 0 rgb(0 0 0 / .3); box-shadow: 0 3px 0 color-mix(in srgb, var(--uc) 55%, #000); font: 800 .95rem var(--font-display); }
.unlock-dock.ucard .unlock-open:active { transform: translateY(2px); box-shadow: 0 1px 0 rgb(0 0 0 / .3); box-shadow: 0 1px 0 color-mix(in srgb, var(--uc) 55%, #000); }
.uc-tag { position: absolute; top: 6px; left: 8px; padding: 2px 8px; border-radius: 999px; background: var(--uc); color: #fff; font: 900 .62rem/1.2 var(--font-display); letter-spacing: .08em; }
.uc-pic { display: grid; place-items: center; position: relative; overflow: hidden; flex: none; font-size: 2.6rem; line-height: 1; }
.uc-pic img.sw-img { position: absolute; inset: 3px; width: calc(100% - 6px); height: calc(100% - 6px); object-fit: contain; }
.unlock-dock.ucard.who .uc-pic { width: 76px; height: 76px; border-radius: 50%; border: 3px solid var(--uc); background: linear-gradient(170deg, #fffaf0, #f3e2bd); box-shadow: inset 0 -6px 0 rgb(0 0 0 / .05); }
.unlock-dock.ucard.where .uc-pic::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 34%; background: rgb(0 0 0 / .16); }
.unlock-dock.ucard.where .uc-pic .sw-emoji { position: relative; z-index: 1; filter: drop-shadow(0 2px 2px rgb(0 0 0 / .3)); }
.unlock-dock.ucard.where .uc-pic { width: 100%; height: 76px; border-radius: 12px; border: 3px solid var(--uc); font-size: 2.6rem; }
.unlock-dock.ucard.what .uc-pic { width: 54px; height: 64px; border-radius: 9px; border: 3px solid var(--uc); background: #fff; box-shadow: 2px 3px 0 rgb(0 0 0 / .18); transform: rotate(-3deg); }
.unlock-dock.ucard.what .uc-pic img.sw-img { inset: 0; width: 100%; height: 100%; object-fit: cover; }
.uc-what { margin-top: 2px; font: 800 .74rem/1.1 var(--font-display); text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
.uc-name { font: 900 1.02rem/1.1 var(--font-display); color: var(--text); overflow-wrap: anywhere; }
.uc-change { display: inline-flex; align-items: center; gap: 7px; margin-top: 3px; padding: 6px 12px; border-radius: 999px; background: var(--uc); color: #fff; font: 900 .9rem/1 var(--font-display); }
.uc-change i { font-style: normal; font-size: .72rem; padding: 2px 6px; border-radius: 999px; background: rgb(255 255 255 / .28); font-variant-numeric: tabular-nums; }
.unlock-dock.ucard .unlock-perk { margin: 0 2px; font-size: .72rem; line-height: 1.25; }
.unlock-dock.ucard .unlock-bar-wrap { margin-top: 3px; gap: 6px; }
.unlock-dock.ucard .unlock-bar { height: 6px; }
.unlock-dock.ucard .unlock-bar-txt { font-size: .7rem; }
/* one card alone: a wide row (picture left) */
.unlock-dock.ucard.solo .unlock-open { grid-template-columns: auto 1fr; justify-items: start; text-align: left; column-gap: 12px; align-items: center; padding: 10px 12px 10px 10px; }
.unlock-dock.ucard.solo .uc-pic { grid-row: 1 / span 3; }
.unlock-dock.ucard.solo.where .uc-pic { width: 112px; height: 76px; }
.unlock-dock.ucard.solo.who .uc-pic { width: 76px; height: 76px; }
.unlock-dock.ucard.solo.what .uc-pic { width: 58px; height: 69px; }
.unlock-dock.ucard.solo .uc-tag { position: static; justify-self: start; }
.unlock-dock.ucard.solo .unlock-open { grid-template-rows: auto auto auto; }
.unlock-dock.ucard.solo .uc-change { grid-column: 2; justify-self: start; }
@media (max-width: 380px) { .unlock-pair { gap: 7px; } .uc-name { font-size: .94rem; } .unlock-dock.ucard .unlock-open { padding-inline: 5px; } }

.finish-unlock-sw { width: 16px; height: 16px; border-radius: 50%; display: inline-block; border: 1.5px solid rgb(0 0 0 / .2); flex: none; }

/* Steam-style bottom-right toast */
.kit-toast-stack { position: fixed; right: max(12px, env(safe-area-inset-right)); bottom: max(12px, env(safe-area-inset-bottom));
  z-index: 95; pointer-events: none; display: grid; gap: 8px; max-width: min(330px, calc(100vw - 24px)); }
.kit-toast { display: grid; grid-template-columns: 46px 1fr; align-items: center; gap: 11px; padding: 10px 14px 10px 11px;
  border-radius: 16px; background: linear-gradient(155deg, #1b2238, #111626); color: #fffaf0;
  border: 2px solid #f0b62a; box-shadow: 0 10px 26px rgb(0 0 0 / .42), 0 0 18px rgb(240 182 42 / .28);
  transform: translateX(120%); opacity: 0; transition: transform .36s cubic-bezier(.22, .9, .3, 1), opacity .28s ease;
  position: relative; overflow: hidden; }
.kit-toast::after { content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 35%, rgb(255 245 190 / .16) 50%, transparent 65%);
  transform: translateX(-100%); animation: kitToastShine 1.1s .18s ease forwards; pointer-events: none; }
.kit-toast.show { transform: translateX(0); opacity: 1; }
.kit-toast-badge { width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center; font-size: 1.55rem;
  border: 2px solid rgb(255 212 92 / .7); box-shadow: 0 2px 8px rgb(0 0 0 / .35); }
.kit-toast-kicker { display: block; font: 900 .68rem/1.1 var(--font-display); letter-spacing: .07em; text-transform: uppercase; color: #ffd45c; }
.kit-toast-title { display: block; font: 900 .96rem/1.15 var(--font-display); color: #fff; margin-top: 2px; }
.kit-toast-sub { display: block; font-size: .78rem; font-weight: 700; color: #d6deef; margin-top: 1px; }
@keyframes kitToastShine { to { transform: translateX(140%); } }

/* End-of-stage Prize-Box unlock reveal */
.unlock-modal-back { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16px;
  background: rgb(15 20 38 / .72); backdrop-filter: blur(4px); }
.unlock-modal { position: relative; width: min(94vw, 410px); border-radius: 26px; padding: 22px 18px 18px; text-align: center;
  background: linear-gradient(175deg, #fffdf7, #fff4d8); color: #2b2416; border: 3px solid #f0b62a;
  box-shadow: 0 18px 46px rgb(0 0 0 / .45); animation: unlockPopIn .34s cubic-bezier(.22, .9, .3, 1); }
.unlock-kicker { display: inline-block; padding: 4px 12px; border-radius: 999px; background: #ffe48f; color: #6e3d00;
  font: 900 .78rem/1.1 var(--font-display); letter-spacing: .05em; text-transform: uppercase; }
.unlock-box-btn { display: grid; place-items: center; width: 132px; height: 132px; margin: 14px auto; border-radius: 50%;
  border: 4px solid #f0b62a; background: radial-gradient(circle at 35% 30%, #3a5799, #1b284d); cursor: pointer;
  font-size: 4.1rem; line-height: 1; box-shadow: 0 8px 0 #b87e00, 0 14px 28px rgb(0 0 0 / .28);
  animation: unlockWiggle 1.2s ease-in-out infinite; }
.unlock-box-btn:active { transform: translateY(4px); box-shadow: 0 4px 0 #b87e00; }
.unlock-modal h2 { margin: 8px 0 4px; font-size: clamp(1.35rem, 5vw, 1.7rem); color: #2b2416; }
.unlock-modal-sub { margin: 0 0 14px; font-size: .95rem; font-weight: 700; color: #5b4a2c; line-height: 1.35; }
.unlock-preview { position: relative; margin: 12px auto 12px; height: 124px; border-radius: 20px; display: grid; place-items: center;
  border: 3px solid #fff; box-shadow: 0 8px 20px rgb(0 0 0 / .2), inset 0 0 0 2px rgb(255 255 255 / .35); overflow: hidden; }
.unlock-preview.has-scene { height: min(46vw, 190px); }
.unlock-preview canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.unlock-preview.has-scene .unlock-preview-icon { position: relative; }
.unlock-preview-icon { font-size: 3.3rem; filter: drop-shadow(0 4px 8px rgb(0 0 0 / .35)); animation: unlockFloat 2.2s ease-in-out infinite; }
.unlock-goal-tag { display: inline-block; margin: 0 0 12px; padding: 4px 12px; border-radius: 999px;
  background: #edf7ed; color: #1b5e20; font-size: .82rem; font-weight: 800; border: 1px solid #a5d6a7; }
.unlock-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.unlock-actions .btn { width: 100%; justify-content: center; margin: 0; }
.unlock-actions .btn.single { grid-column: 1 / -1; }
.style-peek-back { position: fixed; inset: 0; z-index: 95; display: grid; place-items: center; padding: 16px;
  background: rgb(15 20 38 / .6); }
.style-peek { position: relative; width: min(92vw, 380px); border-radius: 22px; padding: 12px 12px 14px; text-align: center;
  background: linear-gradient(175deg, #fffdf7, #fff4d8); color: #2b2416; border: 3px solid #f0b62a;
  box-shadow: 0 18px 46px rgb(0 0 0 / .45); animation: unlockPopIn .28s cubic-bezier(.22, .9, .3, 1); }
.style-peek-view { position: relative; height: min(52vw, 220px); border-radius: 16px; overflow: hidden; display: grid; place-items: center;
  border: 3px solid #fff; box-shadow: inset 0 0 0 2px rgb(255 255 255 / .35); }
.style-peek-view canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.style-peek-view .unlock-preview-icon { position: relative; }
.style-peek.tall { width: min(94vw, 400px); }
.style-peek.tall .style-peek-view { height: min(96vw, 400px, 56vh); }
.style-peek-lock { position: absolute; top: 8px; right: 8px; z-index: 2; padding: 4px 10px; border-radius: 999px; background: rgb(20 24 40 / .78); color: #fff; font: 900 .85rem var(--font-display); }
.style-peek .unlock-bar-wrap { justify-content: center; margin: -2px 0 10px; }
.style-peek .unlock-bar-txt { color: #5b4a2c; }
.style-peek h3 { margin: 10px 0 2px; font-size: 1.15rem; color: #2b2416; }
.style-peek p { margin: 0 0 10px; font-size: .9rem; font-weight: 700; color: #5b4a2c; line-height: 1.3; }
.style-peek .btn { width: 100%; justify-content: center; margin: 0; }
@keyframes unlockPopIn { from { transform: scale(.86) translateY(12px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }
@keyframes unlockWiggle { 0%, 100% { transform: rotate(-3deg) scale(1); } 50% { transform: rotate(3deg) scale(1.06); } }
@keyframes unlockFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }

@media (min-width: 1024px) {
  .unlock-dock { margin: 4px 0 18px; gap: 10px; }
  .unlock-pills { gap: 10px; }
  .unlock-pill { padding: 8px 16px 8px 10px; font-size: 1rem; gap: 8px; border-width: 2px; }
  .unlock-swatch { width: 24px; height: 24px; font-size: .85rem; }
  .unlock-perk { font-size: 1rem; }
}
@media (prefers-reduced-motion: reduce) {
  .kit-toast, .unlock-modal, .unlock-box-btn, .unlock-preview-icon, .style-peek { animation: none; transition: none; }
}
`;
  document.head.append(s);
}

// ────────────────────────── Steam-style Achievement Toast ──────────────────────────

const toastQueue = [];
let toastBusy = false;

function pumpToasts() {
  if (toastBusy || !toastQueue.length || typeof document === "undefined") return;
  toastBusy = true;
  ensureStyle();
  const item = toastQueue.shift();
  let stack = document.querySelector(".kit-toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "kit-toast-stack";
    stack.setAttribute("aria-live", "polite");
    document.body.append(stack);
  }
  const el = document.createElement("div");
  el.className = "kit-toast";
  el.innerHTML = `
    <span class="kit-toast-badge" style="background:${escHtml(item.swatch || "#2b4278")}">${item.icon || "🏆"}</span>
    <span>
      <span class="kit-toast-kicker">🏆 Achievement Unlocked</span>
      <b class="kit-toast-title">${escHtml(item.goal?.title ?? item.name)}</b>
      <span class="kit-toast-sub">Unlocked: ${escHtml(item.name)}</span>
    </span>`;
  stack.append(el);
  sfx.achieve();
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => {
      el.remove();
      toastBusy = false;
      pumpToasts();
    }, 340);
  }, 3200);
}

export function showAchievementToast(item) {
  if (typeof document === "undefined" || !item) return;
  toastQueue.push(item);
  pumpToasts();
}

export function clearToasts() {
  toastQueue.length = 0;
  toastBusy = false;
  if (typeof document !== "undefined") document.querySelector(".kit-toast-stack")?.remove();
}

// ────────────────────────── End-of-stage Prize-Box Reveal ──────────────────────────

// Leaving the page (route change, tab hidden) closes whichever overlay is open, through its own close path so its preview and key listener go too.
let revealClose = null, sheetClose = null;
if (typeof window !== "undefined" && window.addEventListener && !globalThis.__kitUnlockLeave) {
  globalThis.__kitUnlockLeave = true;
  const leave = () => { const fns = [sheetClose, peekClose, revealClose]; for (const f of fns) { try { f?.(); } catch { /* already gone */ } } };
  window.addEventListener("hashchange", leave);
  window.addEventListener("pagehide", leave);
}

export function mountUnlockReveal(root, { items = [], S, category, onEquip, onClose, preview } = {}) {
  if (typeof document === "undefined" || !items?.length) return null;
  clearToasts();
  ensureStyle();

  root?.querySelector?.(".finish h1")?.insertAdjacentHTML?.("afterend",
    `<p class="finish-unlock">🏆 ${items.map((x) => `<b>${escHtml(x.name)}</b>`).join(" and ")} unlocked!</p>`);

  let idx = 0;
  const back = document.createElement("div");
  back.className = "unlock-modal-back";
  const modal = document.createElement("div");
  modal.className = "unlock-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  back.append(modal);
  document.body.append(back);

  let stopScene = null;
  const endScene = () => { try { stopScene?.(); } catch { /* gone either way */ } stopScene = null; };
  const close = () => {
    if (revealClose === close) revealClose = null;
    if (!back.isConnected) return;
    endScene();
    back.remove();
    onClose?.();
  };
  revealClose = close;

  function showBox() {
    const first = items[0];
    const count = items.length;
    modal.innerHTML = `
      <span class="unlock-kicker">🏆 Achievement Unlocked</span>
      <h2>${count === 1 ? escHtml(first.goal?.title ?? "New Unlock!") : `${count} New Unlocks!`}</h2>
      <p class="unlock-modal-sub">${count === 1 ? escHtml(first.goal?.text ?? `You earned ${first.name}!`) : items.map((i) => escHtml(i.name)).join(" · ")}</p>
      <button type="button" class="unlock-box-btn" data-open-box aria-label="Reveal achievement unlock">🏆</button>
      <div class="unlock-actions">
        <button type="button" class="btn big primary single" data-open-box>🏆 Reveal Unlock!</button>
      </div>`;
    modal.querySelectorAll("[data-open-box]").forEach((b) => b.addEventListener("click", () => {
      sfx.unbox();
      confetti(65);
      showItem(0);
    }));
  }

  function showItem(i) {
    idx = i;
    const item = items[idx];
    if (!item) { close(); return; }
    const cat = item.category ?? category;
    endScene();
    modal.innerHTML = `
      <span class="unlock-kicker">🏆 Unlocked${items.length > 1 ? ` · ${idx + 1} of ${items.length}` : ""}</span>
      <div class="unlock-preview${preview ? " has-scene" : ""}" style="background:${escHtml(item.swatch || "#2b4278")}">
        <span class="unlock-preview-icon" aria-hidden="true">${item.icon || "✨"}</span>
      </div>
      <h2>${escHtml(item.name)}</h2>
      <p class="unlock-modal-sub">${escHtml(item.blurb ?? "")}</p>
      ${item.goal?.text ? `<span class="unlock-goal-tag">🏆 ${escHtml(item.goal.title ?? "Goal")}: ${escHtml(item.goal.text)}</span>` : ""}
      <div class="unlock-actions">
        <button type="button" class="btn big primary" data-equip-now>✨ Equip Now</button>
        <button type="button" class="btn big" data-keep-later>${idx + 1 < items.length ? "Next →" : "Nice!"}</button>
      </div>`;
    // the game draws the new style in its own scene (the same pop-up picture as tapping a style: the owner's wish, Dec 18)
    const shownGone = () => !back.isConnected || items[idx] !== item;
    if (preview) drawScene(modal.querySelector(".unlock-preview"), item, preview, shownGone).then((stop) => { if (stop && !shownGone()) stopScene = stop; });
    speak(`${item.name} unlocked! ${item.say ?? ""}`);
    modal.querySelector("[data-equip-now]").addEventListener("click", () => {
      equipItem(S, cat, item.id);
      sfx.select();
      onEquip?.(item);
      if (idx + 1 < items.length) showItem(idx + 1);
      else close();
    });
    modal.querySelector("[data-keep-later]").addEventListener("click", () => {
      if (idx + 1 < items.length) showItem(idx + 1);
      else close();
    });
  }

  showBox();
  return { close };
}

// ────────────────────────── Style peek ──────────────────────────
// Tapping a style shows a little pop-up of how it really looks in the game (the owner's wish, Dec 18: "kids are going
// to want to see what it actually looks like in game"). The game draws it: `render(canvas, item)` draws its own scene
// with that style into the canvas and returns a stop function (or a promise of one). Until it has drawn, or if it
// can't, the style's color and icon show. A tap anywhere closes it.
let peekClose = null;
export function showStylePreview(item, { render, locked = false, tall = false, state, starsById, onClose } = {}) {
  if (typeof document === "undefined" || !item) return { close() {} };
  ensureStyle();
  peekClose?.();
  const back = document.createElement("div");
  back.className = "style-peek-back";
  back.innerHTML = `
    <div class="style-peek${tall ? " tall" : ""}" role="dialog" aria-label="${escHtml(item.name)}">
      <div class="style-peek-view" style="background:${escHtml(item.swatch || "#2b4278")}">
        <span class="unlock-preview-icon" aria-hidden="true">${item.icon || "✨"}</span>
        ${locked ? `<span class="style-peek-lock">🔒 Not yet</span>` : ""}
      </div>
      <h3>${item.icon ?? ""} ${escHtml(item.name)}</h3>
      <p>${locked ? `🔒 ${escHtml(item.goal?.title ? `${item.goal.title}: ` : "")}${escHtml(item.goal?.text ?? "Keep playing to unlock!")}` : escHtml(item.blurb ?? "")}</p>
      ${locked ? (() => { const pr = itemProgress(item, { state, starsById }); return `<span class="unlock-bar-wrap"><span class="unlock-bar"><i style="width:${pr.pct}%"></i></span><span class="unlock-bar-txt">${escHtml(pr.label)}</span></span>`; })() : ""}
      <button type="button" class="btn ${locked ? "" : "primary"}">${locked ? "OK" : "👍 Looks good!"}</button>
    </div>`;
  document.body.appendChild(back);
  const view = back.querySelector(".style-peek-view");
  let stop = null, closed = false;
  const close = () => {
    if (closed) return;
    closed = true; peekClose = null;
    try { stop?.(); } catch { /* the scene is gone either way */ }
    back.remove();
    removeEventListener("keydown", onKey);
    onClose?.();
  };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  addEventListener("keydown", onKey);
  back.addEventListener("click", close);
  peekClose = close;
  if (typeof render === "function") drawScene(view, item, render, () => closed).then((s) => { stop = s; });
  return { close };
}

/** Let the game draw `item` into a canvas inside `view` (fading in over the color and icon); resolves with its stop
 * function, or null. `gone()` says the pop-up closed meanwhile, so the scene is stopped at once. */
function drawScene(view, item, render, gone) {
  if (!view || typeof render !== "function") return Promise.resolve(null);
  const canvas = document.createElement("canvas");
  canvas.style.opacity = "0"; canvas.style.transition = "opacity .25s";
  view.appendChild(canvas);
  return Promise.resolve().then(() => render(canvas, item)).then((s) => {
    if (gone()) { try { s?.(); } catch { /* gone */ } return null; }
    canvas.style.opacity = "1";
    return s ?? null;
  }).catch(() => { canvas.remove(); return null; });
}

// ────────────────────────── Home Dock & Finish Picker ──────────────────────────

/** The locked item closest to opening (the one to tell a kid about), or null. */
export function nextUnlock(items, { state, starsById } = {}) {
  const locked = items.filter((i) => !isItemOpen(i, { state, starsById }));
  if (!locked.length) return null;
  return locked.map((item, k) => ({ item, k, pct: itemProgress(item, { state, starsById }).pct })).sort((a, b) => b.pct - a.pct || a.k - b.k)[0].item;
}

/** What each kind of dock is called on its card: "who" (a character), "where" (the scenery) or "what" (a card back, shown in a card-shaped frame; tag text from `tag`). Anything else: the old look. */
export const DOCK_KINDS = { who: { tag: "WHO", cls: "who" }, where: { tag: "WHERE", cls: "where" }, what: { tag: "CARDS", cls: "what" } };
export const dockKind = (kind) => (kind && DOCK_KINDS[kind] ? kind : null);

// `surprise`: a locked item keeps its name and picture secret (a question mark) until it is earned; how to earn it still shows.
const lockedLine = (item, prog, surprise = false) => `<b>${surprise ? "❓ A surprise" : `🔒 ${escHtml(item.name)}`}:</b> 🏆 ${escHtml(item.goal?.title ?? "Goal")} — ${escHtml(item.goal?.text ?? "Keep playing to unlock!")}
        <span class="unlock-bar-wrap"><span class="unlock-bar"><i style="width:${prog.pct}%"></i></span><span class="unlock-bar-txt">${escHtml(prog.label)}</span></span>`;

/** The small "Next:" line under a card: what opens next, how, and how far along (a surprise keeps its name secret). */
const nextLine = (item, prog, surprise = false) => `Next: ${surprise ? "❓ <b>A surprise</b>" : `🔒 <b>${escHtml(item.short ?? item.name)}</b>`} — ${escHtml(item.goal?.text ?? "Keep playing!")}
        <span class="unlock-bar-wrap"><span class="unlock-bar"><i style="width:${prog.pct}%"></i></span><span class="unlock-bar-txt">${escHtml(prog.label)}</span></span>`;

/** The one-row dock: what's on now, how many are open, and what opens next. Tapping it opens the grid (openUnlockSheet). */
function compactDockInner({ items, category, label, S, starsById, surprise, icon = "🎨", kind, tag }) {
  const state = getUnlockState(S);
  const cur = equippedItem(S, items, category, { starsById });
  const openCount = items.filter((i) => isItemOpen(i, { state, starsById })).length;
  const next = nextUnlock(items, { state, starsById });
  if (dockKind(kind)) { // a card: a big picture, what it changes, its name, and a "Change" button (the whole card is the tap target)
    const k = DOCK_KINDS[kind];
    return `
      <button type="button" class="unlock-open" data-unlock-open aria-haspopup="dialog" aria-label="Change: ${escHtml(label)}, now ${escHtml(cur?.name ?? "")}">
        <span class="uc-tag">${escHtml(tag || k.tag)}</span>
        <span class="uc-pic" style="${kind === "where" ? `background:${escHtml(cur?.swatch || "#9bd")}` : ""}" aria-hidden="true">${swatchInner(cur)}</span>
        <span class="uc-what">${escHtml(label)}</span>
        <b class="uc-name">${escHtml(cur?.name ?? "")}</b>
        <span class="uc-change">Change <i>${openCount}/${items.length}</i></span>
      </button>
      ${next ? `<p class="unlock-perk" data-unlock-perk>${nextLine(next, itemProgress(next, { state, starsById }), surprise)}</p>` : ""}`;
  }
  return `
      <button type="button" class="unlock-open" data-unlock-open aria-haspopup="dialog">
        <span class="unlock-swatch" style="background:${escHtml(cur?.swatch || "#eee")}" aria-hidden="true">${cur?.icon || ""}</span>
        <span class="unlock-open-text"><small>${escHtml(icon)} ${escHtml(label)}</small><span>${escHtml(cur?.name ?? "")}</span></span>
        <span class="unlock-count">${openCount} / ${items.length}</span>
        <span class="unlock-open-go" aria-hidden="true">›</span>
      </button>
      ${next ? `<p class="unlock-perk" data-unlock-perk>Next: ${lockedLine(next, itemProgress(next, { state, starsById }), surprise)}</p>` : ""}`;
}

/**
 * The grid of every item, as a sheet over the page: tap an open one to wear it (and see it, with `preview`), a locked one
 * to hear how to earn it. Returns { close }.
 */
/** How long a picked tile shows as picked before the sheet closes (with no "see it in the game" pop-up). */
export const PICK_CLOSE_MS = 350;
export function openUnlockSheet({ items, category, label = "Style", S, starsById, preview, onPick, onClose, surprise = false, icon = "🎨", kind } = {}) {
  if (typeof document === "undefined") return { close() {} };
  ensureStyle();
  const state = getUnlockState(S);
  const cur = equippedItem(S, items, category, { starsById });
  const openCount = items.filter((i) => isItemOpen(i, { state, starsById })).length;
  const back = document.createElement("div");
  back.className = "unlock-sheet-back";
  back.innerHTML = `
    <div class="unlock-sheet" role="dialog" aria-modal="true" aria-label="${escHtml(label)}">
      <div class="unlock-sheet-head"><b>${escHtml(icon)} ${escHtml(label)}</b><span class="unlock-count">${openCount} / ${items.length} unlocked</span>
        <button type="button" class="unlock-sheet-x" data-unlock-close aria-label="Close">✕</button></div>
      ${preview ? `<p class="unlock-tap-hint">${kind === "who" ? "Tap anyone to see them in the game." : "Tap one to see it in the game."}</p>` : ""}
      <div class="unlock-grid${dockKind(kind) ? ` ${kind}` : ""}">
        ${items.map((item) => {
          const open = isItemOpen(item, { state, starsById }), picked = cur?.id === item.id;
          const prog = itemProgress(item, { state, starsById });
          return open
            ? `<button type="button" class="unlock-tile${picked ? " picked" : ""}" data-unlock-pick="${escHtml(item.id)}" aria-pressed="${picked}">
                <span class="unlock-swatch" style="background:${escHtml(item.swatch || "#eee")}" aria-hidden="true">${swatchInner(item)}</span>
                <span>${escHtml(item.short ?? item.name)}</span></button>`
            : `<button type="button" class="unlock-tile locked${surprise ? " surprise" : ""}" data-unlock-locked="${escHtml(item.id)}" title="${escHtml(item.goal?.text ?? "")}">
                <span class="unlock-swatch" style="background:${surprise ? "#d9d4c8" : escHtml(item.swatch || "#ddd")}" aria-hidden="true">${surprise ? "❓" : swatchInner(item)}</span>
                <span>${surprise ? "Surprise" : escHtml(item.short ?? item.name)}</span>
                <span class="unlock-bar"><i style="width:${prog.pct}%"></i></span></button>`;
        }).join("")}
      </div>
      <p class="unlock-perk" data-unlock-perk><b>${cur?.icon ?? ""} ${escHtml(cur?.name ?? "")}:</b> ${escHtml(cur?.blurb ?? "")}</p>
    </div>`;
  document.body.appendChild(back);
  let closed = false;
  const close = () => { if (closed) return; closed = true; if (sheetClose === close) sheetClose = null; back.remove(); removeEventListener("keydown", onKey); onClose?.(); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  addEventListener("keydown", onKey);
  sheetClose = close;
  back.addEventListener("click", (e) => { if (e.target === back || e.target.closest("[data-unlock-close]")) close(); });
  // a pick takes them back where they came from (his phone check, Dec 21: "When I pick a character, it goes back to the
  // character select screen, it should take me to the previous screen"): once they've seen it in the game, or at once
  wirePicks(back, { items, category, S, starsById, onPick, preview, surprise, kind, done: close });
  return { close };
}

/**
 * The dock on a home screen. `compact`: one tap-to-open row; with `kind` ("who" for a character, "where" for scenery) it is a big
 * CARD instead: a picture, what it changes ("Your porter"), the name, a "Change 5/10" button, and what opens next. `solo: true`
 * for a card on its own (a wide row); two cards go side by side in renderUnlockPair. Items may carry `img` (a picture URL).
 */
export function renderUnlockDock({ items, category, label = "Style", S, starsById, compact = false, surprise = false, icon = "🎨", kind, solo = false, tag }) {
  ensureStyle();
  if (compact) {
    const k = dockKind(kind);
    return `
    <section class="unlock-dock compact${k ? ` ucard ${k}${solo ? " solo" : ""}` : ""}" data-unlock-dock="${escHtml(category)}" data-unlock-compact${k ? ` data-kind="${k}"${tag ? ` data-tag="${escHtml(tag)}"` : ""}` : ""} aria-label="${escHtml(label)}">${compactDockInner({ items, category, label, S, starsById, surprise, icon, kind: k, tag })}
    </section>`;
  }
  const state = getUnlockState(S);
  const cur = equippedItem(S, items, category, { starsById });
  const openCount = items.filter((i) => isItemOpen(i, { state, starsById })).length;
  return `
    <section class="unlock-dock" data-unlock-dock="${escHtml(category)}" aria-label="${escHtml(label)}">
      <div class="unlock-head">
        <span class="unlock-label">${escHtml(icon)} ${escHtml(label)}</span>
        <span class="unlock-count">${openCount} / ${items.length} unlocked</span>
      </div>
      <div class="unlock-pills">
        ${items.map((item) => {
          const open = isItemOpen(item, { state, starsById });
          const picked = cur?.id === item.id;
          const prog = itemProgress(item, { state, starsById });
          const frac = !open && prog.max > 1 ? `<span class="unlock-frac">${prog.cur}/${prog.max}</span>` : "";
          return open
            ? `<button type="button" class="unlock-pill${picked ? " picked" : ""}" data-unlock-pick="${escHtml(item.id)}" aria-pressed="${picked}">
                <span class="unlock-swatch" style="background:${escHtml(item.swatch || "#eee")}" aria-hidden="true">${item.icon || ""}</span>
                <span>${escHtml(item.short ?? item.name)}</span>
              </button>`
            : `<button type="button" class="unlock-pill locked" data-unlock-locked="${escHtml(item.id)}" title="${escHtml(item.goal?.text ?? "")}">
                <span class="unlock-swatch" style="background:${escHtml(item.swatch || "#ddd")}" aria-hidden="true">🔒</span>
                <span>${escHtml(item.short ?? item.name)}</span>
                ${frac}
              </button>`;
        }).join("")}
      </div>
      <p class="unlock-perk" data-unlock-perk><b>${cur?.icon ?? ""} ${escHtml(cur?.name ?? "")}:</b> ${escHtml(cur?.blurb ?? "")}</p>
    </section>`;
}

/** Two cards side by side (a WHO and a WHERE): `a` and `b` are renderUnlockDock options (with `kind`). A third (a "what") goes full width below with `solo: true`. */
export function renderUnlockPair(a, b) {
  return `<div class="unlock-pair">${renderUnlockDock({ ...a, compact: true })}${renderUnlockDock({ ...b, compact: true })}</div>`;
}

/** The dock on the home screen. A compact dock (one row, or a card with `kind`) opens the grid; `label` is the grid's title, `icon` the picture before it (🎨 unless the game says otherwise: 🎨 beside "Your porter" read wrong). */
export function wireUnlockDock(root, { items, category, S, starsById, onPick, preview, label = "Style", surprise = false, icon = "🎨", kind } = {}) {
  const dock = root?.querySelector?.(`[data-unlock-dock="${category}"]`);
  if (!dock) return;
  kind = dockKind(kind) ?? dockKind(dock.dataset.kind) ?? undefined;
  const tag = dock.dataset.tag || undefined;
  if (dock.hasAttribute("data-unlock-compact")) {
    const wire = () => dock.querySelector("[data-unlock-open]")?.addEventListener("click", () => {
      sfx.click();
      openUnlockSheet({ items, category, label, S, starsById, preview, onPick, surprise, icon, kind, onClose: () => { dock.innerHTML = compactDockInner({ items, category, label, S, starsById, surprise, icon, kind, tag }); wire(); } });
    });
    wire();
    return;
  }
  wirePicks(dock, { items, category, S, starsById, onPick, preview, kind });
}

/** Taps on the open and locked items inside `dock` (the row of pills or the grid of tiles). */
/** `done`: in a sheet, what closes it after a pick (when the "see it in the game" pop-up closes, or right away). */
function wirePicks(dock, { items, category, S, starsById, onPick, preview, surprise = false, kind, done } = {}) {
  const perk = dock.querySelector("[data-unlock-perk]");
  dock.querySelectorAll("[data-unlock-pick]").forEach((btn) => btn.addEventListener("click", () => {
    const item = items.find((i) => i.id === btn.dataset.unlockPick);
    if (!item) return;
    equipItem(S, category, item.id);
    dock.querySelectorAll("[data-unlock-pick]").forEach((x) => {
      const on = x === btn;
      x.classList.toggle("picked", on);
      x.setAttribute("aria-pressed", String(on));
    });
    dock.querySelectorAll(".peek-locked").forEach((x) => x.classList.remove("peek-locked"));
    if (perk) perk.innerHTML = `<b>${item.icon ?? ""} ${escHtml(item.name)}:</b> ${escHtml(item.blurb ?? "")}`;
    sfx.select();
    if (item.say) speak(item.say);
    if (preview) showStylePreview(item, { render: preview, tall: kind === "who", state: getUnlockState(S), starsById, onClose: done });
    onPick?.(item);
    if (done && !preview) setTimeout(done, PICK_CLOSE_MS);
  }));
  dock.querySelectorAll("[data-unlock-locked]").forEach((btn) => btn.addEventListener("click", () => {
    const item = items.find((i) => i.id === btn.dataset.unlockLocked);
    if (!item) return;
    const state = getUnlockState(S);
    const prog = itemProgress(item, { state, starsById });
    dock.querySelectorAll(".peek-locked").forEach((x) => x.classList.toggle("peek-locked", x === btn));
    if (perk) perk.innerHTML = lockedLine(item, prog, surprise);
    sfx.click();
    speak(`${surprise ? "A surprise!" : `${item.name}.`} ${item.goal?.text ?? ""}`);
    if (preview && !surprise) showStylePreview(item, { render: preview, locked: true, tall: kind === "who", state, starsById });
  }));
}

/** `max`: with more open items than this, only the one worn, the new ones and a few more show, then "All N" opens the grid. */
export function renderFinishUnlockPick({ items, category, label = "Table Design", S, starsById, freshIds = new Set(), max = Infinity, icon = "🎨" }) {
  ensureStyle();
  const state = getUnlockState(S);
  const all = items.filter((i) => isItemOpen(i, { state, starsById }));
  if (all.length < 2) return "";
  const cur = equippedItem(S, items, category, { starsById });
  const first = all.filter((i) => i.id === cur?.id || freshIds.has(i.id));
  const open = all.length > max ? [...first, ...all.filter((i) => !first.includes(i))].slice(0, Math.max(max, first.length)) : all;
  const more = all.length > open.length ? `<button type="button" class="pick-chip" data-finish-more>${escHtml(icon)} <b>All ${all.length}</b></button>` : "";
  return `
    <div class="finish-pick" data-finish-pick-group="${escHtml(category)}">
      <p class="finish-pick-label">${escHtml(label)}:</p>
      <div class="finish-picks">
        ${open.map((item) => `<button type="button" class="pick-chip${item.id === cur?.id ? " picked" : ""}" data-finish-unlock="${escHtml(item.id)}" aria-pressed="${item.id === cur?.id}">
          <span class="finish-unlock-sw" style="background:${escHtml(item.swatch || "#eee")}" aria-hidden="true"></span>
          <span>${item.icon ?? ""}</span>
          <b>${escHtml(item.short ?? item.name)}</b>
          ${freshIds.has(item.id) ? `<span class="pick-new">✨ New!</span>` : ""}
        </button>`).join("")}${more}
      </div>
    </div>`;
}

export function wireFinishUnlockPick(root, { items, category, S, onPick, preview, starsById, label = "Style", surprise = false, icon = "🎨" } = {}) {
  const wrap = root?.querySelector?.(`[data-finish-pick-group="${category}"]`);
  if (!wrap) return;
  wrap.querySelector("[data-finish-more]")?.addEventListener("click", () => {
    sfx.click();
    openUnlockSheet({ items, category, label, S, starsById, preview, surprise, icon, onPick: (item) => { sync(item.id); onPick?.(item); } });
  });
  const sync = (pickedId) => {
    wrap.querySelectorAll("[data-finish-unlock]").forEach((x) => {
      const on = x.dataset.finishUnlock === pickedId;
      x.classList.toggle("picked", on);
      x.setAttribute("aria-pressed", String(on));
    });
  };
  wrap.querySelectorAll("[data-finish-unlock]").forEach((btn) => btn.addEventListener("click", () => {
    const item = items.find((i) => i.id === btn.dataset.finishUnlock);
    if (!item) return;
    equipItem(S, category, item.id);
    sync(item.id);
    sfx.select();
    if (item.say) speak(item.say);
    if (preview) showStylePreview(item, { render: preview });
    onPick?.(item);
  }));
  return { sync };
}
