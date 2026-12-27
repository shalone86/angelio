// The cards of the songs he writes in the Studio's Song Maker (angelio.org/studio/songs/), laid over the made list in
// hymn-cards.js: a new song comes first, one with the same id takes the old card's place. Never waits long and never throws:
// offline, the last cards this device saw are used.
const KEEP = "watch:song-cards";

/** Change `cards` in place so everything that already reads the list sees his songs too. */
export function layOver(cards, mine) {
  const ok = (Array.isArray(mine) ? mine : []).filter((c) => c && typeof c.id === "string" && c.title && Array.isArray(c.notes) && Array.isArray(c.seasons));
  for (const c of [...ok].reverse()) { const i = cards.findIndex((h) => h.id === c.id); if (i >= 0) cards[i] = c; else cards.unshift(c); }
  return cards;
}
export async function loadOwnCards(cards, { get = globalThis.fetch, wait = 1500, store = globalThis.localStorage } = {}) {
  let mine = null;
  try {
    const r = await Promise.race([get("/api/songs"), new Promise((_, no) => setTimeout(() => no(new Error("slow")), wait))]);
    if (r.ok) { mine = (await r.json()).cards; store?.setItem(KEEP, JSON.stringify(mine)); }
  } catch { /* offline or slow */ }
  if (!mine) { try { mine = JSON.parse(store?.getItem(KEEP) ?? "[]"); } catch { mine = []; } }
  return layOver(cards, mine);
}
