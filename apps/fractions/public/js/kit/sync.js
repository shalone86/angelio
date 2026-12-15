// Optional kid sync, the browser side (no UI yet). A kid linked to a sync code (kids list entry `sync: {code}`) merges its saves
// with every other device linked to the same code, through the hub's /api/sync (hub/worker/sync.js). No accounts, no passwords,
// and the kid's NAME never leaves the device: only the kid keys (kit/kids.js isKidKey), face, color and grades.
//
// How it works: syncNow() builds this device's document from its saves (kit/sync-merge.js), POSTs it; the server merges it into
// the stored one with the same merge and answers with the result; we merge again and keep it as the new "base". Because the
// merge is order-free, devices can sync twice, offline, or out of order and still agree.
// Never mid-game: kit apps hold their save in memory, so a merged result for the playing kid is parked in a device key
// (angelio:syncpending:<kid>) and written by applyPendingSync() at the NEXT open, before the app reads its save (store.init).
// Another kid's saves (a stash) are written right away. Part 2 (UI) can pass { apply: true } when it will reload the page itself.
import { kidsState, exportKid, addKid, updateKid, setKidSync, STASH_PREFIX } from "./kids.js";
import { docFromLocal, mergeDocs, normalizeValue, normalizeSyncCode, deviceId, emptyDoc, cleanDoc } from "./sync-merge.js";

export let SYNC_API = "/api/sync";
export const setSyncApi = (u) => { SYNC_API = u; };
export const MIN_PUSH_GAP = 60_000; // automatic pushes are at least this far apart
const BACKOFF = [1000, 4000, 15000];
const stateKey = (id) => `angelio:sync:${id}`;
const pendingKey = (id) => `angelio:syncpending:${id}`;

const defaultStore = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
const parse = (raw) => { try { return JSON.parse(raw); } catch { return null; } };
const readJson = (s, k) => { try { return parse(s.getItem(k)); } catch { return null; } };
const writeJson = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const syncError = (kind, message) => Object.assign(new Error(message), { kind });

function kidOf(store, kidId) {
  const st = kidsState(store);
  if (!st) return null;
  return st.list.find((k) => k.id === (kidId ?? st.active)) ?? null;
}
const syncState = (store, id) => readJson(store, stateKey(id)) ?? {};

/** Is a merge from another device parked for the playing kid? (kit/sync-banner.js offers "Update" for it on an app's home screen.) */
export function hasPendingSync(store = defaultStore()) {
  try {
    const st = store && kidsState(store);
    const kid = st?.list.find((k) => k.id === st.active);
    return !!(kid?.sync && store.getItem(pendingKey(kid.id)));
  } catch { return false; }
}

/** What applying `doc` would change for this kid: { writes: { key: string }, profile: {…} } (empty when nothing). */
function changesFor(store, kid, doc, now = Date.now()) {
  const dev = deviceId(store);
  const local = exportKid(store, kid.id)?.data ?? {};
  const mine = docFromLocal({ data: local, profile: kid, base: syncState(store, kid.id).base, now, dev });
  const final = mergeDocs(mine, doc), writes = {}, profile = {};
  for (const [k, e] of Object.entries(final.keys)) if (mine.keys[k]?.v !== e.v) writes[k] = e.v;
  for (const f of ["face", "color", "grade", "mathGrade"]) if (final.profile[f] && final.profile[f].v !== (kid[f] ?? "")) profile[f] = final.profile[f].v;
  return { writes, profile };
}
function writeChanges(store, kid, { writes, profile }) {
  const st = kidsState(store);
  if (Object.keys(writes).length) {
    if (st?.active === kid.id) for (const [k, v] of Object.entries(writes)) store.setItem(k, v);
    else {
      const stash = readJson(store, STASH_PREFIX + kid.id) ?? { v: 1, data: {} };
      stash.data = { ...(stash.data ?? {}), ...writes };
      store.setItem(STASH_PREFIX + kid.id, JSON.stringify(stash));
    }
  }
  if (Object.keys(profile).length) updateKid(store, kid.id, profile);
}

/** Call first thing at page start (kit/store.js init does), BEFORE the app reads its save: writes a parked merge for the playing kid. */
export function applyPendingSync(store = defaultStore()) {
  try {
    const st = store && kidsState(store);
    if (!st) return false;
    const kid = st.list.find((k) => k.id === st.active);
    const doc = kid?.sync && readJson(store, pendingKey(kid.id));
    if (!doc) return false;
    writeChanges(store, kid, changesFor(store, kid, doc));
    writeJson(store, stateKey(kid.id), { ...syncState(store, kid.id), base: doc }); // now this device holds what the merge said
    store.removeItem(pendingKey(kid.id));
    return true;
  } catch { return false; }
}

/** One full sync for a linked kid (null = the playing kid). Never throws: { ok, offline?, error?, rev?, pending?, changed? }. */
export async function syncNow(kidId = null, o = {}) {
  const store = o.store ?? defaultStore();
  const doFetch = o.fetch ?? (typeof fetch === "function" ? fetch.bind(globalThis) : null);
  const sleep = o.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const now = () => (o.now ? o.now() : Date.now());
  try {
    const kid = store && kidOf(store, kidId);
    if (!kid?.sync?.code) return { ok: false, error: "not-linked" };
    if (!doFetch || (typeof navigator !== "undefined" && navigator.onLine === false)) return { ok: false, offline: true };
    const dev = deviceId(store);
    let res = null;
    for (let i = 0; i <= BACKOFF.length; i++) {
      const state = syncState(store, kid.id);
      const local = exportKid(store, kid.id)?.data ?? {};
      const doc = docFromLocal({ data: local, profile: kid, base: state.base, now: now(), dev });
      try {
        res = await doFetch(`${SYNC_API}/${kid.sync.code}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ doc, rev: state.rev ?? 0 }) });
      } catch { res = null; }
      if (res && res.status === 404) { writeJson(store, stateKey(kid.id), { ...state, error: "unknown-code" }); return { ok: false, error: "unknown-code" }; }
      if (res && res.status === 429) return { ok: false, error: "slow-down" };
      if (res && res.status >= 400 && res.status < 500) return { ok: false, error: "refused" };
      if (res && res.ok) break;
      res = null;
      if (i < BACKOFF.length) await sleep(BACKOFF[i]);
    }
    if (!res) return { ok: false, offline: true };
    const body = await res.json();
    const theirs = cleanDoc(body?.doc);
    if (!theirs.ok) return { ok: false, error: "bad-reply" };
    const state = syncState(store, kid.id);
    const local = exportKid(store, kid.id)?.data ?? {};
    const mine = docFromLocal({ data: local, profile: kid, base: state.base, now: now(), dev });
    const merged = mergeDocs(mine, theirs.value);
    const ch = changesFor(store, kid, merged, now());
    const changed = Object.keys(ch.writes).length > 0;
    const active = kidsState(store).active === kid.id;
    let pending = false;
    const prev = syncState(store, kid.id);
    if (changed && active && !o.apply) { // park it: `base` stays what this device last held, so the parked keys still count as older than the merge
      writeJson(store, pendingKey(kid.id), merged); pending = true; writeChanges(store, kid, { writes: {}, profile: ch.profile });
      writeJson(store, stateKey(kid.id), { ...prev, rev: body.rev ?? 0, last: now() });
    } else {
      writeChanges(store, kid, ch); store.removeItem(pendingKey(kid.id));
      writeJson(store, stateKey(kid.id), { base: merged, rev: body.rev ?? 0, last: now() });
    }
    return { ok: true, rev: body.rev ?? 0, changed, pending };
  } catch {
    return { ok: false, error: "failed" };
  }
}

const apiFetch = (o, path, init) => (o.fetch ?? fetch)(`${SYNC_API}${path}`, init);
async function ensureKid(store, kidId) {
  let kid = kidOf(store, kidId);
  if (!kid && !kidId && !kidsState(store)) kid = addKid(store, {}); // the first kid adopts the saves already on this device
  if (!kid) throw syncError("no-kid", "No such kid on this device.");
  return kid;
}

/** Make a new sync code for a kid (null = the playing kid), link them to it and push their saves. Returns the code. */
export async function createCode(kidId = null, o = {}) {
  const store = o.store ?? defaultStore();
  const kid = await ensureKid(store, kidId);
  let r;
  try { r = await apiFetch(o, "/new", { method: "POST" }); } catch { throw syncError("offline", "Can't reach the server right now."); }
  if (r.status === 429) throw syncError("slow-down", "That's a lot of tries. Please wait a bit.");
  if (!r.ok) throw syncError("failed", "Please try again.");
  const { code } = await r.json();
  setKidSync(store, kid.id, { code });
  await syncNow(kid.id, o);
  return code;
}
/** Link a kid to an existing code (typed any way). Throws kind "bad-code" / "unknown-code" / "offline". Returns syncNow's result. */
export async function linkKid(kidId, rawCode, o = {}) {
  const store = o.store ?? defaultStore();
  const code = normalizeSyncCode(rawCode);
  if (!code) throw syncError("bad-code", "That code doesn't look right.");
  const kid = await ensureKid(store, kidId);
  let r;
  try { r = await apiFetch(o, `/${code}`); } catch { throw syncError("offline", "Can't reach the server right now."); }
  if (r.status === 404) throw syncError("unknown-code", "That code didn't work.");
  if (!r.ok) throw syncError(r.status === 429 ? "slow-down" : "failed", "Please try again.");
  setKidSync(store, kid.id, { code });
  return syncNow(kid.id, { ...o, apply: o.apply });
}
/** Stop syncing a kid. With { erase: true } the server's copy is deleted first (this is what "start over" means for a synced kid). */
export async function unlinkKid(kidId = null, o = {}) {
  const store = o.store ?? defaultStore();
  const kid = kidOf(store, kidId);
  if (!kid?.sync?.code) return false;
  if (o.erase) {
    let r;
    try { r = await apiFetch(o, `/${kid.sync.code}`, { method: "DELETE" }); } catch { throw syncError("offline", "Can't reach the server right now."); }
    if (!r.ok && r.status !== 404) throw syncError("failed", "Please try again.");
  }
  setKidSync(store, kid.id, null);
  try { store.removeItem(stateKey(kid.id)); store.removeItem(pendingKey(kid.id)); } catch { /* nothing more to do */ }
  return true;
}

// ───────── automatic triggers ─────────
let started = false, timer = null;
const linkedKids = (store) => kidsState(store)?.list.filter((k) => k.sync?.code) ?? [];
async function syncAll(o, gap) {
  const store = o.store ?? defaultStore();
  for (const k of linkedKids(store ?? null)) {
    if (!store || (o.now?.() ?? Date.now()) - (syncState(store, k.id).last ?? 0) < gap) continue;
    await syncNow(k.id, o);
  }
}
/** Sync when a page opens, when the tab is hidden, and when the network comes back. Safe to call more than once. */
export function startAutoSync(o = {}) {
  if (started || typeof document === "undefined" || !defaultStore()) return;
  started = true;
  const go = (gap) => syncAll(o, gap).catch(() => {});
  setTimeout(() => go(MIN_PUSH_GAP), 2000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") go(10_000); });
  window.addEventListener("online", () => go(10_000));
  setInterval(() => { if (document.visibilityState === "visible") go(90_000); }, 90_000); // so a change from another device can show up while this one sits on a home screen
}
/** A save just happened (kit/store.js calls this): push soon, but never more often than once a minute. */
export function noteChange(o = {}) {
  try {
    const store = o.store ?? defaultStore();
    const st = store && kidsState(store);
    const kid = st?.list.find((k) => k.id === st.active);
    if (!kid?.sync?.code || timer || typeof setTimeout !== "function") return;
    const wait = Math.max(5000, (syncState(store, kid.id).last ?? 0) + MIN_PUSH_GAP - Date.now());
    timer = setTimeout(() => { timer = null; syncNow(kid.id, o).catch(() => {}); }, wait);
  } catch { /* never let sync disturb a save */ }
}
export { emptyDoc };
