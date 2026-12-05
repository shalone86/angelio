// Stickers shared by every app on the same website, for the Sticker World (angelio.org/stickers/),
// where kids place the stickers they've earned in little play scenes.
//
//   localStorage["angelio:stickers"] = { "<app>/<level>": { e: "🦄", big: true, t: 1700000000000 } }
//
// One sticker per level: a mini one when the level had mistakes, giant when it had none.
// A mini sticker grows into a giant one when the level is played again with no mistakes.

import { bellsLedger, bellsEarn, deviceId } from "./sync-merge.js";

const KEY = "angelio:stickers";
export const STICKER_WORLD = "https://angelio.org/stickers/"; // set to "" in your own app to hide the link

export function shareSticker(app, level, e, big) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "{}");
    const k = `${app}/${level}`, old = all[k];
    all[k] = { e: old?.e ?? e, big: !!(big || old?.big), t: old?.t ?? Date.now() };
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* storage blocked */ }
}

// Parish Bells (angelio:bells): earned across the arcade games to open Prize Boxes in the 3D Voxel Diorama.
// This file is also copied to hub/public/js/stickers.js (tools/kit-sync.mjs), so the diorama prices boxes the same way.
export const BELLS_KEY = "angelio:bells";
export const DIORAMA_KEY = "angelio:diorama";
export const DIORAMA_WORLD = "https://angelio.org/games/diorama/";

export const bellsForRound = (stars, daily = false) => (stars >= 3 ? 60 : stars >= 2 ? 40 : 25) + (daily ? 25 : 0);
/** Bonus bells for getting better (never for Today's Challenge, which has its own +25): a new best score on a stage,
 *  and a stage's first 3 stars (once per stage). */
export const BONUS = { newBest: 15, firstThree: 50 };
export function bonusBells({ newBest = false, firstThree = false, daily = false } = {}) {
  if (daily) return [];
  return [...(newBest ? [{ id: "newBest", label: "New best!", bells: BONUS.newBest }] : []),
    ...(firstThree ? [{ id: "firstThree", label: "First 3 stars!", bells: BONUS.firstThree }] : [])];
}

const clampInt = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.floor(Number(v))) : 0);

// Prize Box prices. A Mystery Box costs 25 for the 1st to 10th paid box, then 30, 35 … 70 for the 11th to 19th,
// then 75 from the 20th on. The free welcome box and free ribbon boxes don't count. A Stage Box always costs 120.
export const STAGE_BOX_COST = 120;
export function mysteryBoxCost(paid) {
  const n = clampInt(paid);
  return n < 10 ? 25 : n < 19 ? 30 + 5 * (n - 10) : 75;
}

/** The next Mystery Box, read from the diorama's save: { free, cost, ready, need, done }. The diorama writes `boxCost`
 *  (0 once every prize is out) into its save; an older save without it is priced from the boxes it opened. */
export function prizeBoxStatus(bells, store = typeof localStorage !== "undefined" ? localStorage : null) {
  const b = clampInt(bells);
  let raw = null;
  try { raw = JSON.parse(store?.getItem(DIORAMA_KEY) ?? "null"); } catch { /* no diorama yet */ }
  if (!raw || typeof raw !== "object" || !raw.welcomeClaimed) return { free: true, cost: 0, ready: true, need: 0, done: false };
  if (clampInt(raw.freeBoxes) > 0) return { free: true, cost: 0, ready: true, need: 0, done: false };
  if (raw.boxCost === 0) return { free: false, cost: 0, ready: false, need: 0, done: true };
  const cost = clampInt(raw.boxCost) || mysteryBoxCost(raw.opened);
  return { free: false, cost, ready: b >= cost, need: Math.max(0, cost - b), done: false };
}

export function loadBells(store = typeof localStorage !== "undefined" ? localStorage : null) {
  try {
    const raw = JSON.parse(store?.getItem(BELLS_KEY) ?? "null") ?? {};
    return { bells: clampInt(raw.bells), earned: clampInt(raw.earned), spent: clampInt(raw.spent) };
  } catch {
    return { bells: 0, earned: 0, spent: 0 };
  }
}

/** Earn bells. Stored as { bells, earned, spent, l }: `bells` is the balance apps read; `l` is this kid's per-device ledger
 *  ({ <deviceId>: { e, s } }, kit/sync-merge.js) that lets devices sync without losing or doubling bells. */
export function awardBells(amount, store = typeof localStorage !== "undefined" ? localStorage : null) {
  const added = Math.max(0, Math.round(Number(amount) || 0));
  let raw = null;
  try { raw = JSON.parse(store?.getItem(BELLS_KEY) ?? "null"); } catch { /* start fresh */ }
  const next = bellsEarn(raw ?? {}, deviceId(store), added);
  try { store?.setItem(BELLS_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  const { l: _l, ...out } = next;
  const box = prizeBoxStatus(next.bells, store);
  return { added, ...out, box, ready: box.ready };
}
