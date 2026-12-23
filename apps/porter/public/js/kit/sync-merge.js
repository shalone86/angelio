// Optional kid sync, the pure part: sync codes, the synced document, and the merge. NO storage, NO network here, so the
// browser (kit/sync.js) and the hub Worker (hub/worker/sync.js) run exactly the same code. Master copy: kit/ (npm run kit-sync
// copies it to every app and to hub/public/js, where the Worker imports it).
//
// The synced document (one per sync code). The kid's first name comes along (as typed on a device, 20 letters at most), so a
// newly synced device shows it; a rename on any device renames the kid everywhere:
//   { v: 1,
//     profile: { name?: {v, t}, face?: {v, t}, color?: {v, t}, grade?: {v, t}, mathGrade?: {v, t} },
//     keys: { "<kid key>": { v: "<the key's localStorage string>", t: <ms the kid last changed it on any device> } } }
//
// mergeDocs(a, b) is a join: commutative, associative and idempotent, so devices can sync in any order, twice, offline, and
// still agree. Per key:
//   "<app>:v1" saves  levels: per stage, numbers max, booleans either, so stars/done/plays/best never go down.
//                     settings: best* scores max, `daily` newest date, `watched` max, solved max, stickers unioned;
//                     everything else in the save (other settings, "last grade", seen…) from the NEWER side (t, then text).
//   angelio:stickers  union; earliest t kept, big = either.
//   angelio:bells     a per-device ledger l = { <deviceId>: { e: earned, s: spent } }, each counter max'd; balance = Σe − Σs
//                     (never below 0), so offline devices can't lose or double bells.
//   angelio:diorama   field by field (mergeDiorama): unlocked pieces/worlds/ribbons/poses unioned, one-way flags either, counters max,
//                     `recent` (what came out of a box, and when) unioned; what the kid built and chose (placed, base, packed…) from the newer side.
//   readtogether:v1   `done` (passage → day) unioned, the latest day kept; the rest (words, level, size…) from the newer side.
//   today:v1          `done` (day → tracks) unioned per day; the rest (grade, plans, custom, last) from the newer side.
//   jessetree:v1      same year: `opened` unioned, `placed` per ornament (newer side first); another year: the newer side whole.
//   anything else (angelio:world, unknown kid keys)  the whole key from the newer side.
import { isKidKey, ALL_FACES, COLORS, GRADES } from "./kids.js";

export const DOC_VERSION = 1;
export const MAX_KEYS = 200;
export const MAX_DOC_BYTES = 1024 * 1024;
export const DEVICE_KEY = "angelio:device"; // a device key (not a kid key): this browser's random id for the bells ledger

// ───────── sync codes: WORD-XXXX-XXXX ─────────
export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"; // 30 symbols: no 0/1/I/L/O/U
export const CODE_CHARS = 8;
export const WORDS = ("BEAR LION TIGER PANDA KOALA FROG MONKEY FOX BUNNY PUPPY KITTEN PONY DUCK GOOSE OWL ROBIN WREN DOVE SWAN EAGLE FINCH " +
  "BEE ANT MOTH SNAIL TURTLE GECKO LIZARD SEAL OTTER WHALE SHARK CRAB SQUID FISH CORAL BEAVER BADGER MOOSE ZEBRA GIRAFFE HIPPO RHINO CAMEL " +
  "LLAMA ALPACA SHEEP GOAT COW PIG HEN CHICK LAMB DEER ELK MOUSE HAMSTER SQUIRREL RACCOON SKUNK MOLE HEDGEHOG PENGUIN PUFFIN PARROT TOUCAN " +
  "SUN MOON STAR CLOUD RAIN SNOW WIND RAINBOW COMET MEADOW RIVER LAKE OCEAN HILL FOREST GARDEN FLOWER DAISY TULIP ROSE LILY FERN MAPLE OAK PINE " +
  "APPLE PEAR PEACH PLUM CHERRY LEMON MELON BERRY GRAPE MANGO HONEY COOKIE MUFFIN PANCAKE CANDY KITE DRUM BELL FLUTE HARP BALLOON LANTERN " +
  "CAT DOG HORSE KIWI CLOVER BREEZE PEBBLE BUTTON TOAST SOUP BOAT TRAIN ROCKET ACORN WAGON CUBE").split(" ");
export const SYNC_CODE_BITS = Math.log2(WORDS.length) + CODE_CHARS * Math.log2(CODE_ALPHABET.length);

/** A fresh code like "BEAR-7K4M-2QXH" (random word + 8 random symbols; no modulo bias). */
export function newSyncCode(getRandomValues = (a) => crypto.getRandomValues(a)) {
  const limit = 256 - (256 % CODE_ALPHABET.length), out = [];
  while (out.length < CODE_CHARS) for (const b of getRandomValues(new Uint8Array(16))) if (b < limit && out.length < CODE_CHARS) out.push(CODE_ALPHABET[b % CODE_ALPHABET.length]);
  const w = getRandomValues(new Uint8Array(4)), wi = (((w[0] << 24) | (w[1] << 16) | (w[2] << 8) | w[3]) >>> 0) % WORDS.length;
  const tail = out.join("");
  return `${WORDS[wi]}-${tail.slice(0, 4)}-${tail.slice(4)}`;
}
/** Typed any way (case, spaces, dashes) → "BEAR-7K4M-2QXH", or "" when it isn't a valid code. */
export function normalizeSyncCode(raw) {
  const s = String(raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const word = s.slice(0, s.length - CODE_CHARS), tail = s.slice(-CODE_CHARS);
  if (s.length <= CODE_CHARS || !WORDS.includes(word) || ![...tail].every((c) => CODE_ALPHABET.includes(c))) return "";
  return `${word}-${tail.slice(0, 4)}-${tail.slice(4)}`;
}

// ───────── small helpers ─────────
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const parse = (s) => { try { return JSON.parse(s); } catch { return undefined; } };
const bare = () => Object.create(null);
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (isObj(v)) { const o = bare(); for (const k of Object.keys(v).sort()) o[k] = sortKeys(v[k]); return o; }
  return v;
}
/** JSON with sorted keys: equal data → equal text. */
export const canon = (v) => JSON.stringify(sortKeys(v));
const tOf = (t) => (Number.isFinite(t) ? Math.max(0, Math.floor(t)) : 0);

// ───────── values inside a record: numbers max, booleans either, objects field by field, anything else the larger text ─────────
function mergeVal(x, y) {
  if (x === undefined) return y;
  if (y === undefined) return x;
  if (Number.isFinite(x) && Number.isFinite(y)) return Math.max(x, y);
  if (typeof x === "boolean" && typeof y === "boolean") return x || y;
  if (isObj(x) && isObj(y)) return mergeRecord(x, y);
  const cx = canon(x), cy = canon(y);
  return cx >= cy ? x : y;
}
function mergeRecord(a, b) {
  if (!isObj(a) || !isObj(b)) return mergeVal(a, b);
  const out = bare();
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = mergeVal(a[k], b[k]);
  return out;
}
const mergeMap = (x = {}, y = {}) => {
  const out = bare();
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) out[k] = mergeVal(x[k] ?? y[k], y[k] ?? x[k]);
  return out;
};

// ───────── Parish Bells ledger ─────────
const BELL_MAX = 1e9;
const ci = (v) => (Number.isFinite(Number(v)) ? Math.min(BELL_MAX, Math.max(0, Math.floor(Number(v)))) : 0);
function finishBells(l) {
  let e = 0, s = 0;
  for (const x of Object.values(l)) { e += x.e; s += x.s; }
  return { bells: Math.max(0, e - s), earned: e, spent: s, l };
}
/** Any stored bells value ({bells, earned, spent} from before the ledger, or with `l`) → { bells, earned, spent, l }.
 *  A value with no ledger becomes this device's entry (`dev`), so the balance it shows is kept exactly. */
export function bellsLedger(raw, dev = "~") {
  const o = isObj(raw) ? raw : {}, l = bare();
  if (isObj(o.l)) for (const [d, x] of Object.entries(o.l)) if (isObj(x)) l[d] = { e: ci(x.e), s: ci(x.s) };
  if (!Object.keys(l).length) { const spent = ci(o.spent); l[dev] = { e: ci(o.bells) + spent, s: spent }; }
  return finishBells(l);
}
function bellsWith(raw, dev, dE, dS) {
  const b = bellsLedger(raw, dev);
  const mine = b.l[dev] ?? { e: 0, s: 0 };
  b.l[dev] = { e: Math.min(BELL_MAX, mine.e + dE), s: Math.min(BELL_MAX, mine.s + dS) };
  return finishBells(b.l);
}
/** Earn `n` bells on this device: returns the new { bells, earned, spent, l }. */
export const bellsEarn = (raw, dev, n) => bellsWith(raw, dev, ci(n), 0);
/** Spend `n` bells on this device (the caller checks the balance first). */
export const bellsSpend = (raw, dev, n) => bellsWith(raw, dev, 0, ci(n));
function mergeBells(a, b) {
  const la = bellsLedger(a).l, lb = bellsLedger(b).l, l = bare();
  for (const d of new Set([...Object.keys(la), ...Object.keys(lb)])) l[d] = { e: Math.max(la[d]?.e ?? 0, lb[d]?.e ?? 0), s: Math.max(la[d]?.s ?? 0, lb[d]?.s ?? 0) };
  return finishBells(l);
}

/** This browser's random device id (kept in a device key, never synced as a kid key). */
export function deviceId(store = (() => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } })()) {
  try {
    const have = store.getItem(DEVICE_KEY);
    if (have && /^[a-z0-9]{6,24}$/.test(have)) return have;
    const b = crypto.getRandomValues(new Uint8Array(10));
    const id = [...b].map((x) => "abcdefghjkmnpqrstvwxyz23456789"[x % 30]).join("");
    store.setItem(DEVICE_KEY, id);
    return id;
  } catch { return "nodev"; }
}

// ───────── stickers ─────────
function mergeStickers(a, b) {
  const out = bare();
  for (const src of [a, b]) for (const [k, s] of Object.entries(src)) {
    if (!isObj(s) || typeof s.e !== "string") continue;
    const n = { e: s.e, big: !!s.big, t: tOf(s.t) }, o = out[k];
    out[k] = !o ? n : { e: o.t < n.t || (o.t === n.t && o.e <= n.e) ? o.e : n.e, big: o.big || n.big, t: Math.min(o.t, n.t) };
  }
  return out;
}

// ───────── an app's own save ("<app>:v1": settings, levels, seen, stickers, solved…) ─────────
const stickerList = (arr) => {
  const out = bare();
  for (const s of arr ?? []) {
    const n = typeof s === "string" ? { e: s, big: s !== "⭐" } : isObj(s) && typeof (s.e ?? s.emoji) === "string" ? { e: s.e ?? s.emoji, big: !!(s.big ?? !s.mini), ...(s.id != null ? { id: s.id } : {}) } : null;
    if (!n) continue;
    const k = n.id != null ? `i:${n.id}` : `e:${n.e}`, o = out[k];
    out[k] = !o ? n : { ...(o.e <= n.e ? o : n), big: o.big || n.big };
  }
  return out;
};
function splitSave(o) {
  const rest = { ...o };
  for (const k of ["levels", "stages", "solved", "stickers"]) delete rest[k];
  const p = { bests: bare(), levels: isObj(o.levels) ? o.levels : isObj(o.stages) ? o.stages : undefined, solved: Number.isFinite(o.solved) ? o.solved : undefined, stickers: Array.isArray(o.stickers) ? o.stickers : undefined };
  if (isObj(o.settings)) {
    const s = { ...o.settings };
    for (const k of Object.keys(s)) if (/^best($|-)/.test(k) && Number.isFinite(s[k])) { p.bests[k] = s[k]; delete s[k]; }
    if (isObj(s.daily)) { p.daily = s.daily; delete s.daily; }
    if (isObj(s.watched)) { p.watched = s.watched; delete s.watched; }
    if (isObj(s.unlocks)) { p.unlocks = s.unlocks; delete s.unlocks; }
    rest.settings = s;
  }
  return { rest, p };
}
// settings.unlocks ({ stats, earned, equipped }, see kit/unlocks.js): an earned unlock must never re-lock after a sync.
//   stats: numbers max, anything else from the newer side. earned: union; two timestamps keep the earliest.
//   equipped: the newer side's choice per key, the other side's for keys the newer side lacks.
function mergeUnlocks(a, b, aWins) {
  if (!isObj(a)) return b;
  if (!isObj(b)) return a;
  const [w, o] = aWins ? [a, b] : [b, a], out = bare();
  const part = (x, k) => (isObj(x[k]) ? x[k] : {});
  const stats = bare();
  for (const k of new Set([...Object.keys(part(a, "stats")), ...Object.keys(part(b, "stats"))])) {
    const x = part(a, "stats")[k], y = part(b, "stats")[k];
    stats[k] = Number.isFinite(x) && Number.isFinite(y) ? Math.max(x, y) : part(w, "stats")[k] !== undefined ? part(w, "stats")[k] : part(o, "stats")[k];
  }
  const earned = bare();
  for (const k of new Set([...Object.keys(part(a, "earned")), ...Object.keys(part(b, "earned"))])) {
    const c = [part(w, "earned")[k], part(o, "earned")[k]], truthy = c.filter(Boolean);
    const nums = truthy.filter(Number.isFinite);
    earned[k] = nums.length ? Math.min(...nums) : truthy.length ? truthy.map((v) => [canon(v), v]).sort((p, q) => (p[0] < q[0] ? 1 : -1))[0][1] : c[0] !== undefined ? c[0] : c[1];
  }
  const equipped = bare();
  for (const k of new Set([...Object.keys(part(a, "equipped")), ...Object.keys(part(b, "equipped"))])) {
    equipped[k] = part(w, "equipped")[k] !== undefined ? part(w, "equipped")[k] : part(o, "equipped")[k];
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!["stats", "earned", "equipped"].includes(k)) out[k] = mergeVal(w[k], o[k]);
  out.stats = stats; out.earned = earned; out.equipped = equipped;
  return out;
}
function mergeSave(ta, a, tb, b) {
  const A = splitSave(a), B = splitSave(b), ra = canon(A.rest), rb = canon(B.rest);
  const win = ta !== tb ? (ta > tb ? A : B) : ra >= rb ? A : B; // newer side's own fields; a tie falls to the larger text (a total order)
  const out = { ...win.rest };
  if (A.p.levels || B.p.levels) out.levels = mergeMap(A.p.levels, B.p.levels);
  if (A.p.solved !== undefined || B.p.solved !== undefined) out.solved = Math.max(A.p.solved ?? 0, B.p.solved ?? 0);
  if (A.p.stickers || B.p.stickers) {
    const m = stickerList([...(A.p.stickers ?? []), ...(B.p.stickers ?? [])]);
    out.stickers = Object.keys(m).sort().map((k) => m[k]);
  }
  const s = { ...(out.settings ?? {}) };
  for (const k of new Set([...Object.keys(A.p.bests), ...Object.keys(B.p.bests)])) s[k] = Math.max(A.p.bests[k] ?? 0, B.p.bests[k] ?? 0);
  if (A.p.daily || B.p.daily) {
    const x = A.p.daily, y = B.p.daily, dx = String(x?.date ?? ""), dy = String(y?.date ?? "");
    s.daily = !x ? y : !y ? x : dx > dy ? x : dy > dx ? y : mergeRecord(x, y);
  }
  if (A.p.watched || B.p.watched) s.watched = mergeMap(A.p.watched, B.p.watched);
  if (A.p.unlocks || B.p.unlocks) s.unlocks = mergeUnlocks(A.p.unlocks, B.p.unlocks, win === A);
  if (out.settings || Object.keys(s).length) out.settings = s;
  return out;
}

// ───────── keys with a few one-way parts: those merge, the rest comes from the newer side ─────────
const sortedUnion = (...lists) => [...new Set(lists.flatMap((l) => (Array.isArray(l) ? l : []).filter((x) => typeof x === "string")))].sort();
const maxInt = (x, y) => Math.max(Number.isFinite(x) ? x : 0, Number.isFinite(y) ? y : 0);
/** The newer side's whole object (a time tie falls to the larger text, so merge(a, b) = merge(b, a)). */
const newerOf = (ta, a, tb, b) => (ta !== tb ? (ta > tb ? a : b) : canon(a) >= canon(b) ? a : b);

/** The diorama's "New prizes" list: { "piece:<id>" | "base:<id>" | "pose:<body>/<pose>": <ms it came out of a box> }. Both lists
 *  are joined (the later time wins) and only the newest RECENT_KEPT stay, so it can't grow without end. */
export const RECENT_KEPT = 24;
export function mergeRecent(a, b) {
  const all = bare(), out = bare();
  for (const src of [a, b]) if (isObj(src)) for (const [k, t] of Object.entries(src)) if (/^(piece|base|pose):./.test(k) && Number.isFinite(t)) all[k] = Math.max(all[k] ?? 0, tOf(t));
  for (const k of Object.keys(all).sort((x, y) => all[y] - all[x] || (x < y ? -1 : 1)).slice(0, RECENT_KEPT)) out[k] = all[k];
  return out;
}
/** angelio:diorama (shape: hub/public/games/diorama/store.js loadDiorama). Never lose a prize: unlocked pieces, worlds
 *  (`unlockedBases`, and `heldBases` for Studio worlds the page didn't know yet), ribbons and poses are unioned; `welcomeClaimed`
 *  and `tourSeen` are true if either is; the box counters and `views` take the larger. What the kid built and chose (placed,
 *  packed, base, moods, stageOffer, freeBoxes, season…) comes from the newer side as a whole: scenes are not merged. */
function mergeDiorama(ta, a, tb, b) {
  const out = { ...newerOf(ta, a, tb, b) };
  for (const k of ["unlocked", "unlockedBases", "heldBases", "ribbons"]) {
    const u = sortedUnion(a[k], b[k]);
    if (u.length || k in a || k in b) out[k] = u;
  }
  const poses = bare();
  for (const body of new Set([...Object.keys(isObj(a.poses) ? a.poses : {}), ...Object.keys(isObj(b.poses) ? b.poses : {})])) poses[body] = sortedUnion(a.poses?.[body], b.poses?.[body]);
  if ("poses" in a || "poses" in b) out.poses = poses;
  if ("recent" in a || "recent" in b) out.recent = mergeRecent(a.recent, b.recent);
  for (const k of ["welcomeClaimed", "tourSeen"]) if (k in a || k in b) out[k] = a[k] === true || b[k] === true;
  for (const k of ["opened", "stageBoxes", "freeOpened", "version"]) if (k in a || k in b) out[k] = maxInt(a[k], b[k]);
  if (isObj(a.views) || isObj(b.views)) {
    const views = bare(), va = isObj(a.views) ? a.views : {}, vb = isObj(b.views) ? b.views : {};
    for (const k of new Set([...Object.keys(va), ...Object.keys(vb)])) views[k] = maxInt(va[k], vb[k]);
    out.views = views;
  }
  return out;
}
/** readtogether:v1 (hub/public/read-together/state.js): passages read stay read (the later day is kept). Words come from the
 *  newer side: a learned word is deleted there, so a union would bring it back. */
function mergeReadTogether(ta, a, tb, b) {
  const out = { ...newerOf(ta, a, tb, b) }, da = isObj(a.done) ? a.done : {}, db = isObj(b.done) ? b.done : {}, done = bare();
  for (const k of new Set([...Object.keys(da), ...Object.keys(db)])) done[k] = [da[k], db[k]].filter((d) => typeof d === "string").sort().pop() ?? da[k] ?? db[k];
  if ("done" in a || "done" in b) out.done = done;
  return out;
}
/** today:v1 (hub/public/js/today.js): which tracks were done on each day are unioned; the rest from the newer side. */
function mergeToday(ta, a, tb, b) {
  const out = { ...newerOf(ta, a, tb, b) }, da = isObj(a.done) ? a.done : {}, db = isObj(b.done) ? b.done : {}, done = bare();
  for (const k of new Set([...Object.keys(da), ...Object.keys(db)])) done[k] = sortedUnion(da[k], db[k]);
  if ("done" in a || "done" in b) out.done = done;
  return out;
}
/** jessetree:v1 (hub/public/js/jesse-tree.js): {year, opened, placed}. Same year: an opened ornament stays opened (the page
 *  puts them back in order); where one hangs comes from the newer side, else the other. A different year: the newer side. */
function mergeJesseTree(ta, a, tb, b) {
  const win = newerOf(ta, a, tb, b);
  if (a.year !== b.year || !Array.isArray(a.opened) || !Array.isArray(b.opened)) return win;
  const lose = win === a ? b : a, opened = sortedUnion(a.opened, b.opened), placed = bare();
  for (const id of opened) { const p = isObj(win.placed) && win.placed[id] !== undefined ? win.placed[id] : isObj(lose.placed) ? lose.placed[id] : undefined; if (p !== undefined) placed[id] = p; }
  return { ...win, opened, placed };
}
const KEY_MERGES = { "angelio:diorama": mergeDiorama, "readtogether:v1": mergeReadTogether, "today:v1": mergeToday, "jessetree:v1": mergeJesseTree };

// ───────── one key of the document ─────────
const APP_SAVE = /^[a-z][a-z0-9-]*:v\d+$/;
const lww = (a, b) => (a.t !== b.t ? (a.t > b.t ? a : b) : a.v >= b.v ? a : b);
/** Merge one key's entries ({v, t}); either may be missing. The result is always in canonical form. */
export function mergeEntry(key, a, b) {
  a ??= b; b ??= a;
  const x = { v: String(a.v), t: tOf(a.t) }, y = { v: String(b.v), t: tOf(b.t) }, t = Math.max(x.t, y.t);
  const px = parse(x.v), py = parse(y.v);
  let v;
  if (key === "angelio:bells" && isObj(px) && isObj(py)) v = canon(mergeBells(px, py));
  else if (key === "angelio:stickers" && isObj(px) && isObj(py)) v = canon(mergeStickers(px, py));
  else if (KEY_MERGES[key] && isObj(px) && isObj(py)) v = canon(KEY_MERGES[key](x.t, px, y.t, py));
  else if (key !== "angelio:bells" && key !== "angelio:stickers" && APP_SAVE.test(key) && isObj(px) && isObj(py)) v = canon(mergeSave(x.t, px, y.t, py));
  else v = lww(x, y).v;
  return { v, t };
}
/** A local value in the document's canonical form (`dev` turns an old bells value into this device's ledger entry). */
export function normalizeValue(key, v, dev) {
  if (key === "angelio:bells") { const o = parse(v); if (isObj(o)) v = canon(bellsLedger(o, dev)); }
  return mergeEntry(key, { v, t: 0 }, { v, t: 0 }).v;
}

// ───────── the document ─────────
export const emptyDoc = () => ({ v: DOC_VERSION, profile: {}, keys: {} });
const PROFILE = ["name", "face", "color", "grade", "mathGrade"];
/** Join two documents (see the top of this file). Neither is changed. */
export function mergeDocs(a, b) {
  const out = emptyDoc();
  for (const f of PROFILE) {
    const x = a?.profile?.[f], y = b?.profile?.[f];
    const ok = (r) => r && typeof r.v === "string";
    const r = ok(x) && ok(y) ? lww({ v: x.v, t: tOf(x.t) }, { v: y.v, t: tOf(y.t) }) : ok(x) ? { v: x.v, t: tOf(x.t) } : ok(y) ? { v: y.v, t: tOf(y.t) } : null;
    if (r) out.profile[f] = r;
  }
  const ka = a?.keys ?? {}, kb = b?.keys ?? {};
  for (const k of [...new Set([...Object.keys(ka), ...Object.keys(kb)])].sort()) out.keys[k] = mergeEntry(k, ka[k], kb[k]);
  return out;
}
export const docsEqual = (a, b) => canon(mergeDocs(a, emptyDoc())) === canon(mergeDocs(b, emptyDoc()));

/** Build this device's document from its saves: `data` = { <kid key>: <string> }, `profile` = { name, face, color, grade, mathGrade }.
 *  `base` (what the last sync agreed on) keeps the old time on anything that didn't change; changed or new things get `now`. */
export function docFromLocal({ data, profile = {}, base = null, now, dev }) {
  const doc = emptyDoc();
  for (const [k, v] of Object.entries(data ?? {})) {
    if (!isKidKey(k) || typeof v !== "string") continue;
    const nv = normalizeValue(k, v, dev), was = base?.keys?.[k];
    doc.keys[k] = { v: nv, t: was && was.v === nv ? tOf(was.t) : now };
  }
  for (const f of PROFILE) {
    const v = f === "name" ? String(profile.name ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 20) : profile[f];
    if (typeof v !== "string" || !v) continue;
    const was = base?.profile?.[f];
    doc.profile[f] = { v, t: was && was.v === v ? tOf(was.t) : now };
  }
  return doc;
}

/** Check a posted document (Worker side). Returns { ok: true, value } (cleaned, times capped at now + 10 min) or { ok: false, error }. */
export function cleanDoc(d, now = Date.now()) {
  const bad = (error) => ({ ok: false, error });
  const msg = "Hmm, that didn't look right. Let's try again.";
  if (!isObj(d) || !isObj(d.keys) || (d.profile !== undefined && !isObj(d.profile))) return bad(msg);
  const keys = Object.keys(d.keys);
  if (keys.length > MAX_KEYS) return bad("That's more than we can sync at once.");
  const cap = now + 10 * 60 * 1000, out = emptyDoc();
  let bytes = 0;
  for (const k of keys) {
    const e = d.keys[k];
    if (!isKidKey(k) || !isObj(e) || typeof e.v !== "string" || !Number.isFinite(e.t)) return bad(msg);
    bytes += k.length + e.v.length;
    out.keys[k] = { v: e.v, t: Math.min(tOf(e.t), cap) };
  }
  if (bytes > MAX_DOC_BYTES) return bad("That's too much to sync at once.");
  const isName = { includes: (v) => typeof v === "string" && v.length <= 20 && !/[\u0000-\u001f\u007f<>]/.test(v) };
  const allowed = { name: isName, face: ALL_FACES, color: COLORS, grade: GRADES, mathGrade: GRADES };
  for (const f of PROFILE) {
    const r = d.profile?.[f];
    if (r === undefined) continue;
    if (f === "name" && isObj(r) && !isName.includes(r.v)) continue; // an odd name is left behind, not the whole sync
    if (f === "face" && isObj(r) && typeof r.v === "string" && !allowed.face.includes(r.v)) continue; // so is a face this copy doesn't know (a newer look)
    if (!isObj(r) || !allowed[f].includes(r.v) || !Number.isFinite(r.t)) return bad(msg);
    out.profile[f] = { v: r.v, t: Math.min(tOf(r.t), cap) };
  }
  return { ok: true, value: out };
}
export const docBytes = (d) => Object.entries(d?.keys ?? {}).reduce((n, [k, e]) => n + k.length + String(e?.v ?? "").length, 0);
