// The plain logic behind the kid-sync screens (the picker's Grown-ups area, hub/public/kids/kids-page.js) and "Start over":
// status words, code boxes, "is this code already here?", and what start over does for a synced kid. No DOM, so it is all tested.
// The sync itself is kit/sync.js; the merge is kit/sync-merge.js.
import { normalizeSyncCode, WORDS, CODE_ALPHABET, CODE_CHARS } from "./sync-merge.js";
import { kidsState, setKidSync, isKidKey, syncKeysOf } from "./kids.js";
import { SYNC_API } from "./sync.js";

const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
const defaultStore = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };

/** This device's sync bookkeeping for a kid: { last, error, rev, base }. */
export const syncStateOf = (store, id) => parse(store?.getItem(`angelio:sync:${id}`) ?? "null") ?? {};

/** "just now", "2 minutes ago", "an hour ago", "yesterday", "3 days ago". */
export function timeAgo(then, now = Date.now()) {
  const s = Math.max(0, Math.round((now - then) / 1000));
  if (!then || !Number.isFinite(then)) return "";
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return m <= 1 ? "a minute ago" : `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "an hour ago" : `${h} hours ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

/**
 * The words for a sync status. `result` is what syncNow returned (or null when we only have what is stored on this device);
 * `state` is syncStateOf(). Returns { kind: ok | offline | notfound | slow | error | never, text, good }.
 */
export function syncStatus(result, state = {}, now = Date.now()) {
  const r = result ?? {};
  if (r.error === "unknown-code" || (!result && state.error === "unknown-code")) return { kind: "notfound", text: "Code not found", good: false };
  if (r.error === "slow-down") return { kind: "slow", text: "Too many tries, wait a bit", good: false };
  if (r.offline) return { kind: "offline", text: "Offline, will sync later", good: false };
  if (r.error) return { kind: "error", text: "Couldn't sync. Try again in a bit", good: false };
  if (r.ok) return { kind: "ok", text: `Synced ✓ ${timeAgo(state.last ?? now, now)}`.trim(), good: true };
  if (state.last) return { kind: "ok", text: `Synced ✓ ${timeAgo(state.last, now)}`.trim(), good: true };
  return { kind: "never", text: "Not synced yet", good: false };
}

// ───────── the code boxes: a word and 8 characters ─────────
/** "BEAR-7K4M-2QXH" → ["BEAR", "7K4M", "2QXH"]. */
export const codeParts = (code) => String(code ?? "").split("-");
/** Spoken: the word, then each character (digits as numbers). */
const SAY = { 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine" };
const LETTER_SAY = { A: "ay", B: "bee", C: "see", D: "dee", E: "ee", F: "eff", G: "gee", H: "aitch", I: "eye", J: "jay", K: "kay", L: "ell", M: "em", N: "en", O: "oh", P: "pee", Q: "cue", R: "are", S: "ess", T: "tee", U: "you", V: "vee", W: "double you", X: "ex", Y: "why", Z: "zee" };
export const sayChar = (c) => SAY[c] ?? LETTER_SAY[c] ?? c;
/** A code word that no other word begins with, so the word box can move on by itself once it has been typed. */
export const isFinalWord = (w) => WORDS.includes(w) && !WORDS.some((x) => x !== w && x.startsWith(w));

/**
 * Read anything typed or pasted ("bear 7k4m 2qxh", "BEAR-7K4M-2QXH", "bear7k4m2qxh", or just part of it) into
 * { word, chars } (chars: up to 8 characters from the code alphabet). A full valid code always wins.
 */
export function parseCodeInput(text) {
  const full = normalizeSyncCode(text);
  if (full) { const [w, a, b] = codeParts(full); return { word: w, chars: [...(a + b)] }; }
  const s = String(text ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const word = [...WORDS].sort((a, b) => b.length - a.length).find((w) => s.startsWith(w)) ?? "";
  const rest = word ? s.slice(word.length) : s;
  return { word, chars: [...rest].filter((c) => CODE_ALPHABET.includes(c)).slice(0, CODE_CHARS) };
}
/** The boxes → a canonical code, or "" while something is missing or wrong. */
export const assembleCode = (word, chars) => normalizeSyncCode(`${word ?? ""}${(chars ?? []).join("")}`);

/** The kid on this device already linked to this code (any way of typing it), or null. */
export function kidLinkedTo(store, rawCode) {
  const code = normalizeSyncCode(rawCode);
  if (!code) return null;
  return kidsState(store)?.list.find((k) => k.sync?.code && normalizeSyncCode(k.sync.code) === code) ?? null;
}

/** Does this device hold any saves (kid keys) that no kid owns yet? (A device with none can start with the synced kid.) */
export function hasKidSaves(store) {
  try {
    const n = typeof store.length === "number" ? store.length : 0;
    for (let i = 0; i < n; i++) if (isKidKey(store.key(i))) return true;
  } catch { /* nothing */ }
  return false;
}

// ───────── start over, for a synced kid ─────────
/**
 * "Start over" for the playing kid. A kid who is not synced: nothing happens here (returns null; the app resets as it always did).
 * A synced kid: unlink right now (so nothing syncs back in), forget the sync bookkeeping, and ask the server to erase its copy
 * (erased: true when it did; the code is returned so a caller can say more). Never throws.
 */
export async function startOverSynced(store = defaultStore(), o = {}) {
  const st = store && kidsState(store);
  const kid = st?.list.find((k) => k.id === st.active);
  if (!kid?.sync?.code) return null;
  const code = kid.sync.code;
  setKidSync(store, kid.id, null);
  for (const k of syncKeysOf(kid.id)) { try { store.removeItem(k); } catch { /* nothing */ } }
  let erased = false;
  try { const r = await (o.fetch ?? fetch)(`${SYNC_API}/${code}`, { method: "DELETE" }); erased = r.ok || r.status === 404; } catch { /* offline: the online copy simply expires after a year */ }
  return { code, erased };
}
export const startOverWarning = "This kid is synced. Starting over also erases their online copy, so their other devices stop syncing. Start over?";
