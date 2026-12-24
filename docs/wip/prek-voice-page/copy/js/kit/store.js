// Settings and progress in this browser's localStorage. Nothing leaves the device.
// Call init(key, extraSettings) once, first thing in app.js.

const BASE_SETTINGS = {
  readAloud: true, // say every step out loud (for kids still learning to read)
  sounds: true, // sound effects
  ttsSource: "auto", // auto | server | browser
  voice: "helena", // Workers AI (Deepgram Aura-2) English voice
  browserVoice: "",
  slow: false,
  passcode: "", // only if APP_PASSCODE is set on the Worker
};

import { shareSticker } from "./stickers.js";
import { applyPendingSync, startAutoSync, noteChange } from "./sync.js";
import { activeKid } from "./kids.js";
import { startOverSynced, startOverWarning } from "./sync-ui.js";

const clone = (v) => JSON.parse(JSON.stringify(v)); // (structuredClone is missing on older browsers; saves are plain JSON)
let KEY = "app:v1";
let DEFAULTS = { settings: { ...BASE_SETTINGS }, levels: {}, seen: {}, stickers: [], solved: 0 };
let state = clone(DEFAULTS);

export function init(key, extraSettings = {}) {
  KEY = key;
  DEFAULTS = { settings: { ...BASE_SETTINGS, ...extraSettings }, levels: {}, seen: {}, stickers: [], solved: 0 };
  applyPendingSync(); // a merge from another device waits for the next open: write it before reading the save (kit/sync.js)
  state = load();
  startAutoSync(); // optional kid sync: does nothing unless the playing kid is linked to a code
  // With 2+ kids on this device, show the active kid's face in the top bar (kit/kids.js; does nothing otherwise).
  if (typeof document !== "undefined") import("./kids.js").then((m) => m.mountFaceButton()).catch(() => {});
  // Today's Lesson: a plan lasts only while the kid stays on its steps (kit/today.js); anywhere else it ends quietly.
  if (typeof document !== "undefined") import("./today.js").then((m) => m.watchPlan()).catch(() => {});
  // "New progress from another device — Update", on a home screen only (kit/sync-banner.js; does nothing unless a merge is waiting).
  if (typeof document !== "undefined") import("./sync-banner.js").then((m) => m.mountSyncBanner()).catch(() => {});
  // The lesson the kid last opened: Home comes back to its card (kit/today.js showLastLesson).
  if (typeof window !== "undefined" && window.location) {
    noteLesson(window.location.hash);
    if (!watching) { watching = true; window.addEventListener?.("hashchange", () => noteLesson(window.location.hash)); }
  }
}

let watching = false;
/** "#/play/<id>", "#/watch/<id>" or "#/sense/<id>" (also with more after it, like Measure's "/go"): remember <id> as the last lesson opened. */
export function noteLesson(hash) {
  const m = String(hash ?? "").match(/^#\/(?:play|watch|sense)\/([\w-]+)/);
  if (m && state.settings.lastLesson !== m[1]) setSetting("lastLesson", m[1]);
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (s) {
      if (s.stages && !s.levels) s.levels = s.stages; // Regroup saved its levels as "stages" before the shared kit
      if (!s.settings?.voiceV2 && s.settings?.voice === "thalia") delete s.settings.voice;
      if (s.settings) s.settings.voiceV2 = true;
      return { ...clone(DEFAULTS), ...s, settings: { ...DEFAULTS.settings, ...s.settings } };
    }
  } catch { /* private mode or corrupted: start fresh */ }
  return clone(DEFAULTS);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked */ }
  noteChange();
}

export const settings = () => state.settings;
export function setSetting(k, v) { state.settings[k] = v; save(); }

export const progress = (id) => state.levels[id] ?? { plays: 0, done: 0, stars: 0 };
export const levels = () => state.levels;
export const seenQuestions = (id) => state.seen?.[id] ?? [];
export function rememberQuestions(id, keys, maxKeep = 15) {
  state.seen ??= {};
  const prev = state.seen[id] ?? [];
  state.seen[id] = [...prev, ...keys].slice(-maxKeep);
  save();
}
/** Stickers as { e, big, id }. Older saves stored plain emoji (counted as giant) or { emoji, mini }. */
export const stickers = () => state.stickers.map((s) =>
  typeof s === "string" ? { e: s, big: s !== "⭐" } : { e: s.e ?? s.emoji, big: s.big ?? !s.mini, id: s.id });
export const solved = () => state.solved;
export function solvedOne() { state.solved++; save(); }

/**
 * Record a finished level (keeps the best stars) and its sticker: one per level, giant when `big`
 * (or 3 stars), mini otherwise; pass `sticker = null` when the round did not earn one.
 * Returns { e, big, isNew, grew, first }.
 */
export function finishLevel(id, stars, sticker = null, big = stars >= 3) {
  const p = (state.levels[id] ??= { plays: 0, done: 0, stars: 0 });
  const first = !p.done;
  // threes: how many times this level was finished with 3 stars (Today's Lesson moves a kid up only after 2; owner's rule,
  // Dec 2026). A save from before counting began holds at least one if its best is 3.
  const threes = Number.isFinite(p.threes) ? p.threes : p.stars >= 3 ? 1 : 0;
  if (stars >= 3 || threes) p.threes = threes + (stars >= 3 ? 1 : 0);
  p.plays++;
  p.done++;
  p.stars = Math.max(p.stars, stars);
  p.at = Date.now();
  let entry = state.stickers.find((s) => s && typeof s === "object" && s.id === id);
  let isNew = false, grew = false;
  if (!entry && sticker) { entry = { e: sticker, big: !!big, id }; state.stickers.push(entry); isNew = true; }
  else if (entry && big && !entry.big) { entry.big = true; grew = true; }
  save();
  if (entry) shareSticker(KEY.split(":")[0], id, entry.e, entry.big);
  return entry ? { e: entry.e, big: entry.big, isNew, grew, first } : { e: null, big: false, isNew: false, grew: false, first };
}
/** Start over. For a kid synced with other devices it also unlinks them and erases the online copy (else the other devices would hand it all back): the grown-up is asked first. */
export function resetProgress() {
  let synced = false;
  try { synced = !!activeKid()?.sync?.code; } catch { /* no kids on this device */ }
  if (synced) {
    if (typeof confirm === "function" && !confirm(startOverWarning)) return false;
    startOverSynced();
  }
  state.levels = {}; state.stickers = []; state.solved = 0; save();
  return true;
}

export function dailyRecord(dateKey) {
  const cur = state.settings.daily;
  return cur?.date === dateKey ? cur : { date: dateKey, best: 0, stars: 0, plays: 0 };
}

export function saveDaily(dateKey, score, stars) {
  const prev = dailyRecord(dateKey);
  const next = { date: dateKey, best: Math.max(prev.best, score), stars: Math.max(prev.stars, stars), plays: prev.plays + 1 };
  setSetting("daily", next);
  return { ...next, newBest: score > prev.best, prevBest: prev.best };
}
