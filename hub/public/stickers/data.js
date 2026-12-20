// Sticker World data: the stickers earned in every Angelio game on this site, and the world itself.
// Games save stickers in localStorage "angelio:stickers" (see app-template kit/stickers.js); older
// saves only had them in each game's own progress, so those are copied in once.

export const SHARED = "angelio:stickers";
export const WORLD = "angelio:world";
// Each game's own progress key → a short name.
export const GAMES = { "regroup:v1": "regroup", "snapsplit:v1": "snap", "doubles:v1": "doubles", "grammar:v1": "grammar", "fractions:v1": "fractions", "letters:v1": "letters", "readaloud:v1": "read" };

// localStorage itself can throw when the browser blocks storage (just naming it), so it is only touched inside a try.
const defaultStore = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
const read = (store, k, fallback) => { try { return JSON.parse(store.getItem(k) ?? "null") ?? fallback; } catch { return fallback; } };
const write = (store, k, v) => { try { store.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

/** Normalize one saved sticker (plain emoji, { emoji, mini }, or { e, big, id }). "⭐" alone was Doubles' mini sticker. */
export function normalize(s) {
  if (typeof s === "string") return { e: s, big: s !== "⭐" };
  if (s && typeof s === "object") return { e: s.e ?? s.emoji ?? "⭐", big: s.big ?? !s.mini, id: s.id };
  return null;
}

/** All stickers as [{ key, e, big, game }], oldest first. Copies stickers from older saves in once. */
export function loadStickers(store = defaultStore()) {
  const all = read(store, SHARED, {});
  let changed = false;
  for (const [k, game] of Object.entries(GAMES)) {
    const list = read(store, k, null)?.stickers;
    if (!Array.isArray(list)) continue;
    list.forEach((raw, i) => {
      const s = normalize(raw);
      if (!s) return;
      const key = `${game}/${s.id ?? `old-${i}`}`;
      if (!all[key]) { all[key] = { e: s.e, big: s.big, t: i }; changed = true; }
      else if (s.big && !all[key].big) { all[key].big = true; changed = true; }
    });
  }
  if (changed) write(store, SHARED, all);
  return Object.entries(all)
    .map(([key, v]) => ({ key, e: v.e, big: !!v.big, game: key.split("/")[0], t: v.t ?? 0 }))
    .sort((a, b) => a.t - b.t);
}

export const pointsFor = (stickers) => stickers.reduce((n, s) => n + (s.big ? 2 : 1), 0);

export function loadWorld(store = defaultStore()) {
  const w = read(store, WORLD, {});
  return { scene: w.scene ?? "meadow", placed: w.placed ?? {}, seenPoints: w.seenPoints ?? 0,
    seenAt: typeof w.seenAt === "number" ? w.seenAt : null, newKeys: Array.isArray(w.newKeys) ? w.newKeys : [] };
}

const WEEK = 7 * 24 * 60 * 60 * 1000;
/**
 * The "✨ New!" row: stickers won since the last visit (sticker t > world.seenAt). They stay new until they're put in a
 * playset, for a week at most. The very first visit has nothing new (we can't tell). Newest first.
 * Returns { seenAt, newKeys, changed }: save the world when changed.
 */
export function markNew(stickers, world, now = Date.now()) {
  if (world.seenAt == null) return { seenAt: now, newKeys: [], changed: true };
  const byKey = new Map(stickers.map((s) => [s.key, s]));
  const placed = new Set(Object.values(world.placed ?? {}).flat().map((p) => p?.k));
  const fresh = stickers.filter((s) => s.t > world.seenAt).map((s) => s.key);
  const newKeys = [...new Set([...(world.newKeys ?? []), ...fresh])]
    .filter((k) => byKey.has(k) && !placed.has(`s:${k}`) && now - byKey.get(k).t < WEEK)
    .sort((a, b) => byKey.get(b).t - byKey.get(a).t);
  const seenAt = fresh.length ? Math.max(now, ...fresh.map((k) => byKey.get(k).t)) : world.seenAt;
  const changed = seenAt !== world.seenAt || newKeys.join("\n") !== (world.newKeys ?? []).join("\n");
  return { seenAt, newKeys, changed };
}
export const saveWorld = (w, store = defaultStore()) => write(store, WORLD, w);
