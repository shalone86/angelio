// Saved progress and pure board helpers for the 3D Voxel Diorama & Prize Box.
// Pure ES module with injectable `store` (localStorage-compatible) so unit tests run cleanly in Node.

import { bellsSpend, deviceId, mergeRecent } from "../../js/sync-merge.js";
import { GRID, STAGE_BOX_COST, boxCostFor, BASES, PIECES, STARTER_IDS, pieceById, baseById, isLightPiece, isSeasonPiece } from "./catalog.js";
import { dioramaSeason } from "./seasons.js";
import { canStack, canHold, emojiWord, canTalk, herdsOf } from "./rules.js";
import { BODIES, isPoseName } from "./poses.js";
import { fitsSpot } from "./spots.js";

export const BELLS_KEY = "angelio:bells";
export const DIORAMA_KEY = "angelio:diorama";

const PIECE_WEIGHT = { common: 4, special: 3, rare: 2 };
const POSE_WEIGHT = 3;
const clampInt = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.floor(Number(v))) : 0);
const getStore = (store) => store ?? (typeof localStorage !== "undefined" ? localStorage : null);
const starterBases = (bases) => {
  const starters = bases.filter((b) => b.starter).map((b) => b.id);
  return starters.length ? starters : [bases[0]?.id ?? "chapel"];
};

export function loadBells(store = null) {
  const s = getStore(store);
  try {
    const raw = JSON.parse(s?.getItem(BELLS_KEY) ?? "null") ?? {};
    return { bells: clampInt(raw.bells), earned: clampInt(raw.earned), spent: clampInt(raw.spent), ...(raw.l && typeof raw.l === "object" ? { l: raw.l } : {}) }; // `l`: the per-device ledger for sync
  } catch {
    return { bells: 0, earned: 0, spent: 0 };
  }
}

export function saveBells(b, store = null) {
  const s = getStore(store);
  const clean = { bells: clampInt(b?.bells), earned: clampInt(b?.earned), spent: clampInt(b?.spent), ...(b?.l && typeof b.l === "object" ? { l: b.l } : {}) };
  try { s?.setItem(BELLS_KEY, JSON.stringify(clean)); } catch { /* storage blocked */ }
  return clean;
}

export function defaultDiorama(bases = BASES) {
  const unlockedBases = starterBases(bases);
  const placed = {};
  for (const b of bases) placed[b.id] = [];
  if (placed.chapel) {
    placed.chapel = [
      { uid: "s1", id: "prop-pew", gx: 2, gz: 4, rot: 0 },
      { uid: "s2", id: "server-candle", gx: 4, gz: 2, rot: 0 },
      { uid: "s3", id: "parish-boy", gx: 5, gz: 4, rot: 3 },
    ];
  }
  const start = unlockedBases[0];
  return {
    version: 2,
    unlocked: [...STARTER_IDS],
    unlockedBases,
    welcomeClaimed: false,
    opened: 0,
    ...emptyExtras(),
    recent: {},
    tourSeen: false,
    base: start,
    views: { [start]: 1 },
    placed,
  };
}

/** Fields added in Dec 2026 (Stage Box, ribbon boxes, poses). Older saves get these defaults. */
function emptyExtras() {
  return { stageBoxes: 0, freeBoxes: 0, freeOpened: 0, ribbons: [], poses: {}, stageOffer: [], moods: {} };
}
const VALID_WEATHERS = new Set(["clear", "snow", "rain", "fireflies", "leaves"]);
const VALID_STYLES = new Set(["studio", "comic", "clay", "pixel", "blueprint"]);
const VALID_MOODS = new Set(["default", "golden", "vespers", "dawn", "moonlit", "bright"]);
const clampNum = (v, lo, hi, fb) => (Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : fb);

export const WORLD_DEFAULT_MOODS = {
  chapel: { time: 10.8, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  garden: { time: 11.4, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  courtyard: { time: 16.5, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  byzantine: { time: 19.2, weather: "clear", mood: "default", style: "studio", lightBoost: 1.2, curtain: 85, cycle: false },
  meadow: { time: 11.2, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  hall: { time: 17.8, weather: "clear", mood: "default", style: "studio", lightBoost: 1.15, curtain: 85, cycle: false },
  snow: { time: 22.5, weather: "snow", mood: "default", style: "studio", lightBoost: 1.2, curtain: 85, cycle: false },
  hilltop: { time: 8.2, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  moon: { time: 23.2, weather: "clear", mood: "default", style: "studio", lightBoost: 1.15, curtain: 85, cycle: false },
  clouds: { time: 11.8, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  cabin: { time: 17.6, weather: "fireflies", mood: "default", style: "studio", lightBoost: 1.15, curtain: 85, cycle: false },
  suburb: { time: 12.2, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  fuji: { time: 7.4, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  islands: { time: 13.0, weather: "clear", mood: "default", style: "studio", lightBoost: 1, curtain: 85, cycle: false },
  theater: { time: 21.0, weather: "clear", mood: "default", style: "studio", lightBoost: 1.25, curtain: 85, cycle: false },
};

function cleanMoodEntry(raw, baseId) {
  const def = WORLD_DEFAULT_MOODS[baseId] ?? WORLD_DEFAULT_MOODS.chapel;
  if (!raw || typeof raw !== "object") return { ...def };
  return {
    time: Math.round(clampNum(raw.time, 0, 24, def.time) * 20) / 20,
    weather: VALID_WEATHERS.has(raw.weather) ? raw.weather : def.weather,
    mood: VALID_MOODS.has(raw.mood) ? raw.mood : def.mood,
    style: VALID_STYLES.has(raw.style) ? raw.style : def.style,
    lightBoost: Math.round(clampNum(raw.lightBoost, 0, 2, def.lightBoost) * 20) / 20,
    curtain: Math.round(clampNum(raw.curtain, 0, 100, def.curtain)),
    cycle: Boolean(raw.cycle),
  };
}

function cleanExtras(raw, bases) {
  const out = emptyExtras();
  out.stageBoxes = clampInt(raw?.stageBoxes);
  out.freeBoxes = Math.min(20, clampInt(raw?.freeBoxes));
  out.freeOpened = clampInt(raw?.freeOpened);
  if (Array.isArray(raw?.ribbons)) out.ribbons = [...new Set(raw.ribbons.filter((k) => typeof k === "string" && /^[a-z]{2,12}$/.test(k)))];
  if (raw?.poses && typeof raw.poses === "object") {
    for (const [body, list] of Object.entries(raw.poses)) {
      if (!BODIES[body] || !Array.isArray(list)) continue;
      const ok = [...new Set(list.filter(isPoseName))];
      if (ok.length) out.poses[body] = ok;
    }
  }
  if (Array.isArray(raw?.stageOffer)) out.stageOffer = raw.stageOffer.filter((id) => baseById(id, bases)).slice(0, 3);
  if (raw?.moods && typeof raw.moods === "object") {
    for (const [bid, m] of Object.entries(raw.moods)) {
      if (baseById(bid, bases) && m && typeof m === "object") out.moods[bid] = cleanMoodEntry(m, bid);
    }
  }
  return out;
}

// ── New prizes: what came out of a box lately, newest first (the shelf's "🎁 New prizes" tab) ──
// Saved as `recent`: { "piece:<id>" | "base:<id>" | "pose:<body>/<pose>": <ms it was opened> }, the newest 24 (mergeRecent).
export const RECENT_SHOWN = 12;

/** `recent` for a save from before Dec 23, 2026, which has no times. Its `unlocked` list is in the order the boxes gave the
 *  figures, unless a sync sorted it by name: then only what was opened after that sync is still in order. So a long
 *  by-name start is left out, except in a small collection, where every prize fits in the tab anyway. */
function recentFromOrder(unlocked) {
  const won = (Array.isArray(unlocked) ? unlocked : []).filter((id) => pieceById(id) && !STARTER_IDS.includes(id));
  let sorted = Math.min(1, won.length);
  while (sorted < won.length && won[sorted] > won[sorted - 1]) sorted++;
  const inOrder = won.length <= RECENT_SHOWN || sorted <= 3 ? won : won.slice(sorted);
  return mergeRecent(Object.fromEntries(inOrder.map((id, i) => [`piece:${id}`, i + 1])), null); // 1, 2, 3…: older than any real time
}
/** The list with one more prize on top (never under an older one, even if this device's clock is behind). */
const withRecent = (recent, key, now) => mergeRecent(recent, { [key]: Math.max(now, 1 + Math.max(0, ...Object.values(recent ?? {}))) });

/** The prizes this kid opened last, newest first: [{ kind: "piece" | "base" | "pose", item }], only ones they still own. */
export function recentPrizes(state, bases = BASES, max = RECENT_SHOWN) {
  const out = [];
  for (const key of Object.keys(mergeRecent(state?.recent, null))) {
    const at = key.indexOf(":"), kind = key.slice(0, at), id = key.slice(at + 1);
    if (kind === "piece" && pieceById(id) && state.unlocked?.includes(id)) out.push({ kind, item: pieceById(id) });
    else if (kind === "base" && baseById(id, bases) && state.unlockedBases?.includes(id)) out.push({ kind, item: baseById(id, bases) });
    else if (kind === "pose") {
      const [body, pose] = id.split("/");
      if (BODIES[body] && state.poses?.[body]?.includes(pose)) out.push({ kind, item: { body, pose } });
    }
  }
  return out.slice(0, max);
}

const validTile = (gx, gz) => Number.isInteger(gx) && Number.isInteger(gz) && gx >= 0 && gx < GRID && gz >= 0 && gz < GRID;
const cleanRot = (r) => (((Math.floor(Number(r) || 0)) % 4) + 4) % 4;

/** One stage's saved figures, cleaned: one on the floor of each square, a stack on it (one figure on each, several high,
 *  when the pieces may stack at all: an old save that now breaks the weight rule is left as it is), held items and poses
 *  only when allowed, and emoji only from the bubble list. Anything odd is dropped. */
function cleanPlaced(list, owns, seenUids, baseId) {
  const rows = [], spotRows = new Map(); // spot id -> its one decoration (spots.js), which has no square
  for (const item of list) {
    if (!item || typeof item !== "object" || !owns(item.id)) continue;
    if (item.spot) {
      if (fitsSpot(item.id, item.spot) && !spotRows.has(item.spot)) spotRows.set(item.spot, item);
      continue;
    }
    const gx = Number(item.gx), gz = Number(item.gz);
    if (!validTile(gx, gz)) continue;
    rows.push({ item, gx, gz, key: `${gx},${gz}`, oldUid: String(item.uid || "").trim() });
  }
  const floorAt = new Map(); // square -> floor row
  for (const r of rows) if (!r.item.on && !floorAt.has(r.key)) floorAt.set(r.key, r);
  const parentOf = new Map(); // row -> the row it stands on
  const hasTop = new Set();
  const settle = () => {
    let again = true;
    while (again) {
      again = false;
      const placedRows = new Set([...floorAt.values(), ...parentOf.keys()]);
      for (const r of rows) {
        if (!r.item.on || placedRows.has(r)) continue;
        const p = rows.find((q) => q !== r && q.oldUid && q.oldUid === r.item.on && q.key === r.key && placedRows.has(q));
        if (!p || hasTop.has(p) || !canStack(p.item.id, r.item.id, { lenient: true }).ok) continue;
        parentOf.set(r, p); hasTop.add(p); again = true; break;
      }
    }
  };
  settle();
  for (const r of rows) {
    // What it stood on is gone: it stands on the floor of that square, if the square is free.
    if (r.item.on && !parentOf.has(r) && !floorAt.has(r.key)) { floorAt.set(r.key, r); settle(); }
  }
  const out = [];
  const newUid = new Map();
  const depth = (r) => (parentOf.has(r) ? 1 + depth(parentOf.get(r)) : 0);
  const kept = [...floorAt.values(), ...parentOf.keys()].sort((x, y) => depth(x) - depth(y));
  for (const r of kept) {
    let uid = r.oldUid;
    if (!uid || seenUids.has(uid)) uid = `p-${baseId[0]}-${r.gx}-${r.gz}-${seenUids.size + 1}`;
    seenUids.add(uid);
    newUid.set(r, uid);
    const clean = { uid, id: r.item.id, gx: r.gx, gz: r.gz, rot: cleanRot(r.item.rot) };
    if (parentOf.has(r)) clean.on = newUid.get(parentOf.get(r));
    if (r.item.hold && owns(r.item.hold) && canHold(r.item.id, r.item.hold).ok) clean.hold = r.item.hold;
    if (isPoseName(r.item.pose)) clean.pose = r.item.pose;
    if (emojiWord(r.item.say) && canTalk(r.item.id)) clean.say = r.item.say;
    if (r.item.glow !== undefined && Number.isFinite(Number(r.item.glow)) && isLightPiece(clean)) {
      const g = Math.round(Math.max(0, Math.min(2, Number(r.item.glow))) * 20) / 20;
      if (Math.abs(g - 1) >= 0.01) clean.glow = g;
    }
    out.push(clean);
  }
  for (const [spot, item] of spotRows) {
    let uid = String(item.uid || "").trim();
    if (!uid || seenUids.has(uid)) uid = `p-${baseId[0]}-${spot}-${seenUids.size + 1}`;
    seenUids.add(uid);
    const clean = { uid, id: item.id, spot, rot: cleanRot(item.rot) };
    if (emojiWord(item.say) && canTalk(item.id)) clean.say = item.say;
    if (item.glow !== undefined && isLightPiece(clean)) {
      const g = Math.round(clampNum(item.glow, 0, 2, 1) * 20) / 20;
      if (Math.abs(g - 1) >= 0.01) clean.glow = g;
    }
    out.push(clean);
  }
  return out;
}

export function loadDiorama(store = null, bases = BASES, { season = dioramaSeason() } = {}) {
  const s = getStore(store);
  let raw = null;
  try {
    raw = JSON.parse(s?.getItem(DIORAMA_KEY) ?? "null");
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== "object") return { ...defaultDiorama(bases), season };

  const unlockedSet = new Set(STARTER_IDS);
  if (Array.isArray(raw.unlocked)) {
    for (const id of raw.unlocked) if (pieceById(id)) unlockedSet.add(id);
  }

  const starters = starterBases(bases);
  const unlockedBaseSet = new Set(starters);
  // An id the list doesn't know yet (an owner's Studio world, before /api/diorama/scenes has loaded) is never dropped: it
  // waits in `heldBases` (saved with everything else) and joins `unlockedBases` once the world list has it.
  const heldBaseSet = new Set();
  if (Array.isArray(raw.unlockedBases)) {
    for (const bid of [...raw.unlockedBases, ...(Array.isArray(raw.heldBases) ? raw.heldBases : [])]) {
      if (baseById(bid, bases)) unlockedBaseSet.add(bid);
      else if (typeof bid === "string" && bid && bid.length <= 80 && heldBaseSet.size < 200) heldBaseSet.add(bid);
    }
  } else {
    // v1 migration: keep any base unlocked that already holds placed items so no child build is lost.
    for (const b of bases) {
      if (Array.isArray(raw.placed?.[b.id]) && raw.placed[b.id].length > 0) unlockedBaseSet.add(b.id);
    }
  }

  const placed = {};
  const seenUids = new Set();
  const owns = (id) => !!pieceById(id) && (unlockedSet.has(id) || isSeasonPiece(id)); // seasonal ones are kept, packed or not

  for (const b of bases) {
    const list = Array.isArray(raw.placed?.[b.id]) ? raw.placed[b.id] : [];
    placed[b.id] = cleanPlaced(list, owns, seenUids, b.id);
  }
  // Preserve placed items for any saved custom Studio base temporarily absent (e.g. offline first load)
  if (raw.placed && typeof raw.placed === "object") {
    for (const [k, list] of Object.entries(raw.placed)) {
      if (!(k in placed) && Array.isArray(list)) placed[k] = list.map((x) => ({ ...x }));
    }
  }

  // Seasonal pieces out of season are packed away; this season's packed ones come back where they were (packSeason)
  const packed = {};
  if (raw.packed && typeof raw.packed === "object") {
    for (const [bid, list] of Object.entries(raw.packed)) {
      if (!Array.isArray(list)) continue;
      const rows = list.filter((x) => x && typeof x === "object" && isSeasonPiece(x.id) && (x.spot ? fitsSpot(x.id, x.spot) : validTile(Number(x.gx), Number(x.gz))))
        .map((x) => (x.spot ? { uid: String(x.uid ?? ""), id: x.id, spot: x.spot, rot: cleanRot(x.rot) } : { uid: String(x.uid ?? ""), id: x.id, gx: Number(x.gx), gz: Number(x.gz), rot: cleanRot(x.rot) }));
      if (rows.length) packed[bid] = rows;
    }
  }
  const packedOut = packSeason(placed, packed, season);

  const base = unlockedBaseSet.has(raw.base) ? raw.base : starters[0];
  const views = {};
  if (raw.views && typeof raw.views === "object") {
    for (const [k, v] of Object.entries(raw.views)) {
      const n = clampInt(v);
      if (n > 0) views[k] = n;
    }
  }
  views[base] = Math.max(1, clampInt(views[base]));

  return {
    version: 2,
    unlocked: [...unlockedSet],
    unlockedBases: [...unlockedBaseSet],
    ...(heldBaseSet.size ? { heldBases: [...heldBaseSet] } : {}),
    welcomeClaimed: !!raw.welcomeClaimed,
    opened: clampInt(raw.opened),
    ...cleanExtras(raw, bases),
    recent: raw.recent && typeof raw.recent === "object" ? mergeRecent(raw.recent, null) : recentFromOrder(raw.unlocked),
    tourSeen: raw.tourSeen === undefined ? !!raw.welcomeClaimed : !!raw.tourSeen,
    base,
    views,
    placed: packedOut.placed,
    packed: packedOut.packed,
    season,
    seasonSaid: typeof raw.seasonSaid === "string" ? raw.seasonSaid.slice(0, 20) : "",
  };
}

/**
 * Pack away the seasonal pieces whose season is over, and bring back this season's: each goes back to its own square or
 * spot when that is free, else it waits in the box. Whoever stood on a packed piece steps down onto its square, and a
 * seasonal thing in someone's hands is put away. Pure: returns new { placed, packed }.
 */
export function packSeason(placedIn, packedIn = {}, season = "") {
  const placed = {}, packed = {};
  const outOfSeason = (x) => isSeasonPiece(x.id) && pieceById(x.id).season !== season;
  for (const [bid, list] of Object.entries(placedIn ?? {})) {
    const going = list.filter(outOfSeason), gone = new Set(going.map((x) => x.uid));
    placed[bid] = list.filter((x) => !gone.has(x.uid)).map((x) => {
      const y = { ...x };
      if (gone.has(y.on)) delete y.on;
      if (y.hold && outOfSeason({ id: y.hold })) delete y.hold;
      return y;
    });
    if (going.length) packed[bid] = going.map(({ uid, id, spot, gx, gz, rot }) => (spot ? { uid, id, spot, rot } : { uid, id, gx, gz, rot }));
  }
  const uids = new Set(Object.values(placed).flat().map((x) => x.uid));
  for (const [bid, list] of Object.entries(packedIn ?? {})) {
    for (const x of list) {
      const here = placed[bid];
      const free = here && !outOfSeason(x) && (x.spot ? !here.some((y) => y.spot === x.spot) : !here.some((y) => y.gx === x.gx && y.gz === x.gz));
      if (!free) { (packed[bid] ??= []).push({ ...x }); continue; }
      let uid = x.uid || `p-${bid[0]}-back`;
      while (uids.has(uid)) uid += "x";
      uids.add(uid);
      here.push({ ...x, uid });
    }
  }
  return { placed, packed };
}

/** Save, with `boxCost` (the next Mystery Box's price, or 0 once every prize is out) so every game's finish screen
 *  (kit/stickers.js prizeBoxStatus) shows the same price the diorama charges. */
export function saveDiorama(state, store = null, { bases = BASES, poseRewards = [] } = {}) {
  const s = getStore(store);
  const out = { ...state, boxCost: lockedRewards(state, bases, poseRewards).length ? nextBoxCost(state, bases) : 0 };
  try { s?.setItem(DIORAMA_KEY, JSON.stringify(out)); } catch { /* storage blocked */ }
  return out;
}

export const lockedPieces = (state) => {
  const owned = new Set(state?.unlocked ?? []);
  return PIECES.filter((p) => !owned.has(p.id));
};

export const lockedBases = (state, bases = BASES) => {
  const owned = new Set(state?.unlockedBases ?? starterBases(bases));
  return bases.filter((b) => !owned.has(b.id));
};

/** What a Mystery Box can hold. Figures by rarity; each locked stage counts half as much as an average locked figure
 *  (the Stage Box is the sure way to a stage); poses he has drawn for bodies she owns (`poseRewards`, from poses.js). */
export function lockedRewards(state, bases = BASES, poseRewards = []) {
  const pieces = lockedPieces(state).map((p) => ({ kind: "piece", item: p, weight: PIECE_WEIGHT[p.rarity] ?? 2 }));
  const avg = pieces.length ? pieces.reduce((n, r) => n + r.weight, 0) / pieces.length : 3;
  return [
    ...pieces,
    ...lockedBases(state, bases).map((b) => ({ kind: "base", item: b, weight: avg / 2 })),
    ...(poseRewards ?? []).map((p) => ({ kind: "pose", item: p, weight: POSE_WEIGHT })),
  ];
}

/** Paid Mystery Boxes this kid has opened. Stored as `opened`, but never less than what the unlocks prove (extras
 * unlocked, minus the welcome box, Stage Boxes and free ribbon boxes), so a save that lost the number, or a synced
 * newer-wins copy from another device, still prices the next box sensibly. */
export function boxesOpened(state, bases = BASES) {
  const extraPieces = (state?.unlocked ?? []).filter((id) => !STARTER_IDS.includes(id)).length;
  const starters = new Set(starterBases(bases));
  const extraBases = (state?.unlockedBases ?? []).filter((id) => !starters.has(id)).length;
  const wonPoses = Object.values(state?.poses ?? {}).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0);
  const notPaid = (state?.welcomeClaimed ? 1 : 0) + clampInt(state?.stageBoxes) + clampInt(state?.freeOpened);
  const proven = Math.max(0, extraPieces + extraBases + wonPoses - notPaid);
  return Math.max(clampInt(state?.opened), proven);
}
export const nextBoxCost = (state, bases = BASES) => boxCostFor(boxesOpened(state, bases));

export function canOpenBox(bellsState, dioramaState, bases = BASES, { poseRewards = [] } = {}) {
  const rewards = lockedRewards(dioramaState, bases, poseRewards);
  const cost = nextBoxCost(dioramaState, bases);
  if (!rewards.length) return { ok: false, free: false, cost, remaining: 0, need: 0, reason: "complete" };
  if (!dioramaState?.welcomeClaimed) return { ok: true, free: true, cost: 0, remaining: rewards.length, need: 0, reason: "welcome" };
  if (clampInt(dioramaState?.freeBoxes) > 0) return { ok: true, free: true, cost: 0, remaining: rewards.length, need: 0, reason: "ribbon" };
  const bells = clampInt(bellsState?.bells);
  if (bells >= cost) return { ok: true, free: false, cost, remaining: rewards.length, need: 0, reason: "bells" };
  return { ok: false, free: false, cost, remaining: rewards.length, need: cost - bells, reason: "need-bells" };
}

const clonePlaced = (placed, bases = BASES) => {
  const out = {};
  for (const b of bases) out[b.id] = (placed?.[b.id] ?? []).map((x) => ({ ...x }));
  for (const [k, list] of Object.entries(placed ?? {})) {
    if (!(k in out) && Array.isArray(list)) out[k] = list.map((x) => ({ ...x }));
  }
  return out;
};

/** May this kid use this piece now? Their own, or a seasonal one while its season is on (state.season, set on load). */
export const hasPiece = (state, id) => !!pieceById(id) && ((state?.unlocked ?? []).includes(id) || (isSeasonPiece(id) && pieceById(id).season === state?.season));

const keepBells = (b) => ({ bells: clampInt(b?.bells), earned: clampInt(b?.earned), spent: clampInt(b?.spent), ...(b?.l ? { l: b.l } : {}) });
const nextState = (d, bases, patch) => ({
  ...d,
  version: 2,
  unlocked: [...(d.unlocked ?? STARTER_IDS)],
  unlockedBases: [...(d.unlockedBases ?? starterBases(bases))],
  ...emptyExtras(),
  stageBoxes: clampInt(d.stageBoxes), freeBoxes: clampInt(d.freeBoxes), freeOpened: clampInt(d.freeOpened),
  ribbons: [...(d.ribbons ?? [])],
  poses: Object.fromEntries(Object.entries(d.poses ?? {}).map(([k, v]) => [k, [...v]])),
  stageOffer: [...(d.stageOffer ?? [])],
  moods: Object.fromEntries(Object.entries(d.moods ?? {}).map(([k, v]) => [k, { ...v }])),
  views: { ...(d.views ?? {}) },
  placed: clonePlaced(d.placed, bases),
  ...patch,
});

/** Open a Mystery Box: free (welcome or ribbon) or for bells. The welcome box always gives a figure. */
export function openPrizeBox(bellsState, dioramaState, rng = Math.random, bases = BASES, { poseRewards = [], now = Date.now() } = {}) {
  const check = canOpenBox(bellsState, dioramaState, bases, { poseRewards });
  if (!check.ok) return { ok: false, reason: check.reason, need: check.need };

  let rewards = lockedRewards(dioramaState, bases, poseRewards);
  if (check.reason === "welcome" && rewards.some((r) => r.kind === "piece")) rewards = rewards.filter((r) => r.kind === "piece");
  const total = rewards.reduce((sum, r) => sum + r.weight, 0);
  let roll = Math.max(0, Math.min(0.999999999, Number(rng()))) * total;
  let picked = rewards[rewards.length - 1];
  for (const r of rewards) {
    roll -= r.weight;
    if (roll <= 0) { picked = r; break; }
  }

  const nextBells = check.free ? keepBells(bellsState) : bellsSpend(bellsState, deviceId(), check.cost); // keeps this device's ledger (kit/sync-merge.js) so sync can't lose or double the spend
  const opened = boxesOpened(dioramaState, bases);
  const d = nextState(dioramaState, bases, {
    welcomeClaimed: true,
    opened: check.free ? opened : opened + 1,
  });
  if (check.reason === "ribbon") { d.freeBoxes = Math.max(0, d.freeBoxes - 1); d.freeOpened += 1; }

  if (picked.kind === "base") {
    if (!d.unlockedBases.includes(picked.item.id)) d.unlockedBases.push(picked.item.id);
    d.placed[picked.item.id] ??= [];
    d.stageOffer = d.stageOffer.filter((id) => id !== picked.item.id);
  } else if (picked.kind === "pose") {
    const { body, pose } = picked.item;
    d.poses[body] = [...new Set([...(d.poses[body] ?? []), pose])];
  } else if (!d.unlocked.includes(picked.item.id)) d.unlocked.push(picked.item.id);
  d.recent = withRecent(d.recent, picked.kind === "pose" ? `pose:${picked.item.body}/${picked.item.pose}` : `${picked.kind}:${picked.item.id}`, now);

  return {
    ok: true,
    kind: picked.kind,
    ...(picked.kind === "base" ? { base: picked.item } : picked.kind === "pose" ? { pose: picked.item } : { piece: picked.item }),
    free: check.free,
    reason: check.reason,
    bells: nextBells,
    diorama: d,
    remaining: rewards.length - 1,
  };
}

// ── Stage Box: 120 bells, she picks 1 of 3 locked stages ──
export function canOpenStageBox(bellsState, dioramaState, bases = BASES) {
  const left = lockedBases(dioramaState, bases).length;
  const cost = STAGE_BOX_COST;
  if (!left) return { ok: false, cost, need: 0, left, reason: "complete" };
  if (!dioramaState?.welcomeClaimed) return { ok: false, cost, need: 0, left, reason: "welcome-first" };
  const bells = clampInt(bellsState?.bells);
  if (bells >= cost) return { ok: true, cost, need: 0, left, reason: "bells" };
  return { ok: false, cost, need: cost - bells, left, reason: "need-bells" };
}

/** The 3 stages (fewer near the end) a Stage Box offers. The offer is saved, so closing and reopening the box shows
 *  the same three until she picks. Returns { offer: [stage ids], diorama }. */
export function stageChoices(dioramaState, bases = BASES, rng = Math.random) {
  const locked = lockedBases(dioramaState, bases).map((b) => b.id);
  const want = Math.min(3, locked.length);
  const kept = (dioramaState?.stageOffer ?? []).filter((id) => locked.includes(id));
  if (kept.length === want && want > 0) return { offer: kept, diorama: dioramaState };
  const pool = locked.filter((id) => !kept.includes(id));
  const offer = [...kept];
  while (offer.length < want && pool.length) offer.push(pool.splice(Math.floor(Math.max(0, Math.min(0.999999, Number(rng()))) * pool.length), 1)[0]);
  return { offer, diorama: { ...dioramaState, stageOffer: offer } };
}

export function openStageBox(bellsState, dioramaState, baseId, bases = BASES, { now = Date.now() } = {}) {
  const check = canOpenStageBox(bellsState, dioramaState, bases);
  if (!check.ok) return { ok: false, reason: check.reason, need: check.need };
  if (!(dioramaState.stageOffer ?? []).includes(baseId) || !lockedBases(dioramaState, bases).some((b) => b.id === baseId)) {
    return { ok: false, reason: "not-offered", need: 0 };
  }
  const d = nextState(dioramaState, bases, { stageOffer: [] });
  d.stageBoxes += 1;
  d.unlockedBases.push(baseId);
  d.recent = withRecent(d.recent, `base:${baseId}`, now);
  d.placed[baseId] ??= [];
  return { ok: true, kind: "base", base: baseById(baseId, bases), bells: bellsSpend(bellsState, deviceId(), check.cost), diorama: d };
}

/** Herd ribbon: 20 of one animal kind on one stage gives a free Mystery Box, once per kind.
 *  Returns { diorama, ribbon: kind } when a new ribbon is won, else { diorama } unchanged. */
export function checkRibbon(dioramaState, baseId) {
  const had = new Set(dioramaState?.ribbons ?? []);
  const won = herdsOf(dioramaState?.placed?.[baseId] ?? []).find((h) => !had.has(h.kind));
  if (!won) return { diorama: dioramaState };
  return {
    ribbon: won.kind,
    diorama: { ...dioramaState, ribbons: [...had, won.kind], freeBoxes: clampInt(dioramaState.freeBoxes) + 1 },
  };
}

const newUid = (state) => {
  const existing = new Set(Object.values(state.placed ?? {}).flat().map((x) => x.uid));
  let uid = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  while (existing.has(uid)) uid += "x";
  return uid;
};
const canUseBase = (state, baseId, bases) =>
  !baseById(baseId, bases) ? "bad-base" : !(state.unlockedBases ?? starterBases(bases)).includes(baseId) ? "locked-base" : null;
const topOf = (list, uid) => list.find((x) => x.on === uid) ?? null;
/** Everyone standing on `uid`, and on them, and so on (nearest first). */
const ridersOf = (list, uid) => { const out = []; for (let t = topOf(list, uid); t && !out.includes(t); t = topOf(list, t.uid)) out.push(t); return out; };
const pieceIdOf = (state, baseId, uid) => (state.placed?.[baseId] ?? []).find((x) => x.uid === uid)?.id ?? null;

/** The nearest empty square to (gx, gz), or null when the stage is full. */
export function nearestEmpty(list, gx, gz, skip = new Set()) {
  let best = null, bestD = Infinity;
  for (let x = 0; x < GRID; x++) for (let z = 0; z < GRID; z++) {
    if (list.some((it) => it.gx === x && it.gz === z && !skip.has(it.uid))) continue;
    const d = Math.abs(x - gx) + Math.abs(z - gz) + (z < gz ? 0.1 : 0); // ties: toward the front
    if (d < bestD) { bestD = d; best = { gx: x, gz: z }; }
  }
  return best;
}

export function placePiece(state, baseId, pieceId, gx, gz, rot = 0, bases = BASES) {
  const bad = canUseBase(state, baseId, bases);
  if (bad) return { ok: false, diorama: state, reason: bad };
  if (!hasPiece(state, pieceId)) return { ok: false, diorama: state, reason: "locked" };
  if (!validTile(gx, gz)) return { ok: false, diorama: state, reason: "out-of-bounds" };

  const list = state.placed?.[baseId] ?? [];
  if (list.some((x) => x.gx === gx && x.gz === gz)) return { ok: false, diorama: state, reason: "occupied" };

  const item = { uid: newUid(state), id: pieceId, gx, gz, rot: cleanRot(rot) };
  const placed = clonePlaced(state.placed, bases);
  placed[baseId].push(item);
  return { ok: true, diorama: { ...state, placed }, item };
}

/** Put a piece on one of the backdrop's spots (spots.js): a new one from the shelf, or (with `fromUid`) one already here.
 *  Whoever stood on a moved piece stays behind, as when it is taken away. */
export function placeOnSpot(state, baseId, pieceId, spot, { fromUid = null } = {}, bases = BASES) {
  const bad = canUseBase(state, baseId, bases);
  if (bad) return { ok: false, diorama: state, reason: bad };
  if (!hasPiece(state, pieceId)) return { ok: false, diorama: state, reason: "locked" };
  if (!fitsSpot(pieceId, spot)) return { ok: false, diorama: state, reason: "rule" };
  const list = state.placed?.[baseId] ?? [];
  if (list.some((x) => x.spot === spot && x.uid !== fromUid)) return { ok: false, diorama: state, reason: "occupied" };
  const me = fromUid ? list.find((x) => x.uid === fromUid) : null;
  if (fromUid && me?.id !== pieceId) return { ok: false, diorama: state, reason: "missing" };
  const from = me ? removePiece(state, baseId, fromUid, bases).diorama : state;
  const item = { uid: me?.uid ?? newUid(state), id: pieceId, spot, rot: 0, ...(me?.say ? { say: me.say } : {}), ...(me?.glow !== undefined ? { glow: me.glow } : {}) };
  const placed = clonePlaced(from.placed, bases);
  placed[baseId].push(item);
  return { ok: true, diorama: { ...from, placed }, item };
}

/** Put a new figure from the shelf on top of a placed one (a person on a pew, a lamb in the wagon). */
export function stackPiece(state, baseId, pieceId, bottomUid, bases = BASES) {
  const bad = canUseBase(state, baseId, bases);
  if (bad) return { ok: false, diorama: state, reason: bad };
  if (!hasPiece(state, pieceId)) return { ok: false, diorama: state, reason: "locked" };
  const list = state.placed?.[baseId] ?? [];
  const bottom = list.find((x) => x.uid === bottomUid);
  if (!bottom || bottom.spot) return { ok: false, diorama: state, reason: "missing" };
  const rule = canStack(bottom.id, pieceId, { bottomHasTop: !!topOf(list, bottom.uid) });
  if (!rule.ok) return { ok: false, diorama: state, reason: "rule", say: rule.say };
  const item = { uid: newUid(state), id: pieceId, gx: bottom.gx, gz: bottom.gz, rot: bottom.rot, on: bottom.uid };
  const placed = clonePlaced(state.placed, bases);
  placed[baseId].push(item);
  return { ok: true, diorama: { ...state, placed }, item };
}

/** Give a person something to hold: a piece from the shelf, or (with `fromUid`) a figure already on the stage. */
export function giveItem(state, baseId, holderUid, itemId, { fromUid = null } = {}, bases = BASES) {
  const bad = canUseBase(state, baseId, bases);
  if (bad) return { ok: false, diorama: state, reason: bad };
  if (!hasPiece(state, itemId)) return { ok: false, diorama: state, reason: "locked" };
  const list = state.placed?.[baseId] ?? [];
  const holder = list.find((x) => x.uid === holderUid);
  if (!holder || holderUid === fromUid) return { ok: false, diorama: state, reason: "missing" };
  const rule = canHold(holder.id, itemId);
  if (!rule.ok) return { ok: false, diorama: state, reason: "rule", say: rule.say };
  let r = { ok: true, diorama: state };
  if (fromUid) {
    if (pieceIdOf(state, baseId, fromUid) !== itemId) return { ok: false, diorama: state, reason: "missing" };
    r = removePiece(state, baseId, fromUid, bases);
  }
  const placed = clonePlaced(r.diorama.placed, bases);
  const old = holder.hold;
  placed[baseId] = placed[baseId].map((x) => (x.uid === holderUid ? { ...x, hold: itemId } : x));
  let d = { ...r.diorama, placed };
  // A figure already holding something sets the old item down nearby.
  if (old && old !== itemId) d = dropOnFloor(d, baseId, old, holder.gx, holder.gz, bases);
  return { ok: true, diorama: d, item: placed[baseId].find((x) => x.uid === holderUid) };
}

function dropOnFloor(state, baseId, pieceId, gx, gz, bases) {
  const spot = nearestEmpty(state.placed?.[baseId] ?? [], gx, gz);
  if (!spot) return state;
  const placed = clonePlaced(state.placed, bases);
  placed[baseId].push({ uid: newUid(state), id: pieceId, gx: spot.gx, gz: spot.gz, rot: 0 });
  return { ...state, placed };
}

/** Let go of a held item: it goes on the nearest empty square. */
export function letGo(state, baseId, uid, bases = BASES) {
  const list = state.placed?.[baseId] ?? [];
  const it = list.find((x) => x.uid === uid);
  if (!it?.hold) return { ok: false, diorama: state, reason: "missing" };
  const placed = clonePlaced(state.placed, bases);
  placed[baseId] = placed[baseId].map((x) => { if (x.uid !== uid) return x; const { hold: _h, ...rest } = x; return rest; });
  return { ok: true, diorama: dropOnFloor({ ...state, placed }, baseId, it.hold, it.gx, it.gz, bases) };
}

/** Move a figure to an empty square (what rides on it comes along; a rider steps off onto the floor). */
export function movePiece(state, baseId, uid, gx, gz, bases = BASES) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  if (!validTile(gx, gz)) return { ok: false, diorama: state, reason: "out-of-bounds" };
  const list = state.placed?.[baseId] ?? [];
  const me = list.find((x) => x.uid === uid);
  if (!me) return { ok: false, diorama: state, reason: "missing" };
  const riders = ridersOf(list, uid);
  const mine = new Set([uid, ...riders.map((x) => x.uid)]);
  if (list.some((x) => !mine.has(x.uid) && x.gx === gx && x.gz === gz)) return { ok: false, diorama: state, reason: "occupied" };

  const placed = clonePlaced(state.placed, bases);
  placed[baseId] = placed[baseId].map((x) => {
    if (x.uid === uid) { const { on: _on, spot: _spot, ...rest } = x; return { ...rest, gx, gz }; }
    if (mine.has(x.uid)) return { ...x, gx, gz };
    return x;
  });
  return { ok: true, diorama: { ...state, placed }, item: placed[baseId].find((x) => x.uid === uid) };
}

/** Move a placed figure on top of another one. */
export function moveOnto(state, baseId, uid, bottomUid, bases = BASES) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  const list = state.placed?.[baseId] ?? [];
  const me = list.find((x) => x.uid === uid), bottom = list.find((x) => x.uid === bottomUid);
  const riders = me ? ridersOf(list, uid) : [];
  if (!me || !bottom || bottom.spot || uid === bottomUid || riders.some((x) => x.uid === bottomUid)) return { ok: false, diorama: state, reason: "missing" };
  // Moving off the thing it is already on frees that spot first.
  const rule = canStack(bottom.id, me.id, { bottomHasTop: !!topOf(list, bottomUid) && topOf(list, bottomUid).uid !== uid });
  if (!rule.ok) return { ok: false, diorama: state, reason: "rule", say: rule.say };
  const placed = clonePlaced(state.placed, bases);
  const carried = new Set(riders.map((x) => x.uid));
  placed[baseId] = placed[baseId].map((x) => {
    if (x.uid === uid) { const { spot: _spot, ...rest } = x; return { ...rest, gx: bottom.gx, gz: bottom.gz, rot: bottom.rot, on: bottomUid }; }
    if (carried.has(x.uid)) return { ...x, gx: bottom.gx, gz: bottom.gz, rot: bottom.rot };
    return x;
  });
  return { ok: true, diorama: { ...state, placed }, item: placed[baseId].find((x) => x.uid === uid) };
}

export function rotatePiece(state, baseId, uid, delta = 1, bases = BASES) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  const list = state.placed?.[baseId] ?? [];
  const me = list.find((x) => x.uid === uid);
  if (!me) return { ok: false, diorama: state, reason: "missing" };
  const rot = cleanRot(me.rot + Math.floor(Number(delta) || 0));
  const placed = clonePlaced(state.placed, bases);
  // Everyone riding turns with what they ride on.
  const turn = new Set([uid, ...ridersOf(list, uid).map((x) => x.uid)]);
  placed[baseId] = placed[baseId].map((x) => (turn.has(x.uid) ? { ...x, rot } : x));
  return { ok: true, diorama: { ...state, placed }, item: placed[baseId].find((x) => x.uid === uid) };
}

/** Take a figure off the stage. Whoever rode on it stays on that square; what it held is set down nearby. */
export function removePiece(state, baseId, uid, bases = BASES) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  const list = state.placed?.[baseId] ?? [];
  const me = list.find((x) => x.uid === uid);
  if (!me) return { ok: false, diorama: state, reason: "missing" };

  const placed = clonePlaced(state.placed, bases);
  // Whoever rode on it drops down to what it stood on, when that may carry them; else onto the floor of that square
  // (or the nearest empty one), and anyone on them comes along.
  const rider = topOf(list, uid);
  const under = me.on ? list.find((x) => x.uid === me.on) : null;
  let rest = placed[baseId].filter((x) => x.uid !== uid);
  if (rider) {
    const fits = under && canStack(under.id, rider.id).ok;
    if (fits) rest = rest.map((x) => (x.uid === rider.uid ? { ...x, on: under.uid } : x));
    else {
      const spot = under ? nearestEmpty(rest, me.gx, me.gz) : { gx: me.gx, gz: me.gz };
      const moved = new Set([rider.uid, ...ridersOf(list, rider.uid).map((x) => x.uid)]);
      rest = rest.map((x) => {
        if (!moved.has(x.uid)) return x;
        if (!spot) return under && x.uid === rider.uid ? { ...x, on: under.uid } : x; // no room: stays put
        const { on: _on, ...r } = x;
        return { ...r, gx: spot.gx, gz: spot.gz, ...(x.uid === rider.uid ? {} : { on: x.on }) };
      });
    }
  }
  placed[baseId] = rest;
  let d = { ...state, placed };
  if (me.hold) d = dropOnFloor(d, baseId, me.hold, me.gx, me.gz, bases);
  return { ok: true, diorama: d };
}

/** Set a figure's pose (null: its own look) or its emoji bubble (null: none). */
export function setPose(state, baseId, uid, pose, bases = BASES) {
  return editItem(state, baseId, uid, (x) => { const { pose: _p, ...rest } = x; return pose && isPoseName(pose) ? { ...rest, pose } : rest; }, bases);
}
export function setSay(state, baseId, uid, emoji, bases = BASES) {
  if (emoji && (!emojiWord(emoji) || !canTalk(pieceIdOf(state, baseId, uid)))) return { ok: false, diorama: state, reason: "bad-emoji" };
  return editItem(state, baseId, uid, (x) => { const { say: _s, ...rest } = x; return emoji ? { ...rest, say: emoji } : rest; }, bases);
}
export function setGlow(state, baseId, uid, glow, bases = BASES) {
  const item = (state.placed?.[baseId] ?? []).find((x) => x.uid === uid);
  if (!item || !isLightPiece(item)) return { ok: false, diorama: state, reason: "not-light" };
  const g = Math.round(clampNum(glow, 0, 2, 1) * 20) / 20;
  return editItem(state, baseId, uid, (x) => { const { glow: _g, ...rest } = x; return Math.abs(g - 1) >= 0.01 ? { ...rest, glow: g } : rest; }, bases);
}
export function getWorldMood(state, baseId) {
  return cleanMoodEntry(state?.moods?.[baseId], baseId);
}
export function setWorldMood(state, baseId, patch, bases = BASES) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  const merged = cleanMoodEntry({ ...getWorldMood(state, baseId), ...(patch ?? {}) }, baseId);
  const moods = { ...(state.moods ?? {}), [baseId]: merged };
  return { ok: true, diorama: { ...state, moods } };
}
function editItem(state, baseId, uid, fn, bases) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  if (!(state.placed?.[baseId] ?? []).some((x) => x.uid === uid)) return { ok: false, diorama: state, reason: "missing" };
  const placed = clonePlaced(state.placed, bases);
  placed[baseId] = placed[baseId].map((x) => (x.uid === uid ? fn(x) : x));
  return { ok: true, diorama: { ...state, placed }, item: placed[baseId].find((x) => x.uid === uid) };
}

export function clearBase(state, baseId, bases = BASES) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  const placed = clonePlaced(state.placed, bases);
  placed[baseId] = [];
  return { ok: true, diorama: { ...state, placed } };
}

export function setBase(state, baseId, bases = BASES) {
  if (!baseById(baseId, bases)) return { ok: false, diorama: state, reason: "bad-base" };
  if (!(state.unlockedBases ?? starterBases(bases)).includes(baseId)) return { ok: false, diorama: state, reason: "locked" };
  const views = { ...(state.views ?? {}) };
  views[baseId] = clampInt(views[baseId]) + 1;
  return { ok: true, diorama: { ...state, base: baseId, views } };
}

/** Pick up to `max` quick tabs from unlocked worlds: worlds with placed figures & most views first, always including active base. */
export function topWorldTabs(state, bases = BASES, max = 3) {
  const owned = new Set(state?.unlockedBases ?? starterBases(bases));
  const unlocked = bases.filter((b) => owned.has(b.id));
  if (max <= 0 || !unlocked.length) return [];
  if (unlocked.length <= max) return unlocked;

  const order = new Map(unlocked.map((b, i) => [b.id, i]));
  const ranked = [...unlocked].sort((a, b) => {
    const ac = state?.placed?.[a.id]?.length ?? 0;
    const bc = state?.placed?.[b.id]?.length ?? 0;
    const aHas = ac > 0 ? 1 : 0;
    const bHas = bc > 0 ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    const av = clampInt(state?.views?.[a.id]);
    const bv = clampInt(state?.views?.[b.id]);
    if (av !== bv) return bv - av;
    if (ac !== bc) return bc - ac;
    return order.get(a.id) - order.get(b.id);
  });

  const picked = ranked.slice(0, max);
  const active = unlocked.find((b) => b.id === state?.base);
  if (active && !picked.some((b) => b.id === active.id)) picked[picked.length - 1] = active;
  return picked;
}

/** Build an in-memory everything-unlocked diorama state for local previewing without altering kids' saves. */
export function demoDiorama(bases = BASES) {
  const unlockedBases = bases.map((b) => b.id);
  const placed = {};
  for (const b of bases) placed[b.id] = [];

  const seeds = {
    chapel: [
      { uid: "d-ch-1", id: "prop-altar", gx: 3, gz: 1, rot: 0 },
      { uid: "d-ch-2", id: "priest-feast", gx: 4, gz: 2, rot: 0 },
      { uid: "d-ch-3", id: "server-candle", gx: 2, gz: 2, rot: 0 },
      { uid: "d-ch-4", id: "prop-candle-rack", gx: 6, gz: 2, rot: 0 },
      { uid: "d-ch-5", id: "prop-pew", gx: 2, gz: 5, rot: 0 },
      { uid: "d-ch-6", id: "prop-pew", gx: 5, gz: 5, rot: 0 },
      { uid: "d-ch-7", id: "parish-boy", gx: 2, gz: 6, rot: 3, say: "👋" },
      { uid: "d-ch-8", id: "parish-girl", gx: 5, gz: 6, rot: 3, hold: "item-bouquet" },
      { uid: "d-ch-9", id: "praying-girl", gx: 5, gz: 5, rot: 0, on: "d-ch-6" },
    ],
    fuji: [
      { uid: "d-fj-1", id: "prop-bell-tower", gx: 3, gz: 1, rot: 0 },
      { uid: "d-fj-2", id: "prop-lantern", gx: 1, gz: 3, rot: 0 },
      { uid: "d-fj-3", id: "prop-flowers", gx: 6, gz: 3, rot: 0 },
      { uid: "d-fj-4", id: "parish-grandpa", gx: 4, gz: 4, rot: 0 },
      { uid: "d-fj-5", id: "prop-dog", gx: 2, gz: 5, rot: 1 },
      { uid: "d-fj-6", id: "prop-pine", gx: 6, gz: 6, rot: 0 },
    ],
    moon: [
      { uid: "d-mn-1", id: "prop-monstrance", gx: 3, gz: 2, rot: 0 },
      { uid: "d-mn-2", id: "server-cross", gx: 4, gz: 3, rot: 0 },
      { uid: "d-mn-3", id: "parish-boy", gx: 2, gz: 4, rot: 0 },
      { uid: "d-mn-4", id: "prop-sheep", gx: 5, gz: 5, rot: 2 },
      { uid: "d-mn-5", id: "prop-lantern", gx: 1, gz: 6, rot: 0 },
    ],
    islands: [
      { uid: "d-is-1", id: "prop-well", gx: 3, gz: 2, rot: 0 },
      { uid: "d-is-2", id: "prop-apple-tree", gx: 1, gz: 2, rot: 0 },
      { uid: "d-is-3", id: "prop-wagon", gx: 5, gz: 4, rot: 1 },
      { uid: "d-is-4", id: "parish-dad", gx: 3, gz: 5, rot: 0 },
      { uid: "d-is-5", id: "parish-mom", gx: 4, gz: 5, rot: 0 },
      { uid: "d-is-6", id: "prop-flowers", gx: 6, gz: 6, rot: 0 },
    ],
    theater: [
      { uid: "d-th-1", id: "priest-eastern", gx: 3, gz: 2, rot: 0 },
      { uid: "d-th-2", id: "server-candle", gx: 2, gz: 3, rot: 0 },
      { uid: "d-th-3", id: "prop-lantern-post", gx: 1, gz: 2, rot: 0 },
      { uid: "d-th-4", id: "prop-campfire", gx: 5, gz: 4, rot: 0 },
      { uid: "d-th-5", id: "parish-boy", gx: 4, gz: 4, rot: 3, say: "⭐" },
    ],
  };
  for (const [bid, items] of Object.entries(seeds)) {
    if (placed[bid]) placed[bid] = items;
  }

  return {
    version: 2,
    unlocked: PIECES.map((p) => p.id),
    unlockedBases,
    welcomeClaimed: true,
    ...emptyExtras(),
    recent: { "piece:prop-sheep": 1, "piece:parish-grandma": 2, "base:moon": 3, "piece:prop-dog": 4, "piece:prop-lantern": 5, "base:fuji": 6, "piece:parish-dad": 7 }, // samples for "New prizes"
    tourSeen: true,
    base: unlockedBases[0] ?? "chapel",
    views: { chapel: 5, fuji: 4, moon: 3, islands: 2 },
    placed,
  };
}
