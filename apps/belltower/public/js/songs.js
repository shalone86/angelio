// The songs he writes in the Studio's Song Maker (angelio.org/studio/songs/), from /api/songs, sung like any hymn in the
// Songbook. A song with the same id as one in hymns.js takes its place (the Studio wins). The last list is kept on the
// device for when it's offline. Opened from the Song Maker (?from=studio), the song being written is here too. No DOM.
const KEEP = "belltower:songs";
export const PREVIEW = "angelio:song-preview", PREVIEW_ID = "song-preview"; // the Song Maker leaves the song here for "Try it"

let own = [], asked = null, answered = false;
const ok = (h) => h && typeof h.id === "string" && Array.isArray(h.lines) && h.lines.length > 0 && h.lines.every((l) => typeof l?.n === "string" && typeof l?.w === "string");
const read = (k) => { try { return JSON.parse(globalThis.localStorage?.getItem(k) ?? "null"); } catch { return null; } };

export const fromStudio = () => { try { return new URLSearchParams(globalThis.location?.search ?? "").get("from") === "studio"; } catch { return false; } };
export const ownSongs = () => own;
export const songsAnswered = () => answered;
/** The coded hymns with his songs laid over them. */
export const withOwn = (hymns, mine = own) => [...mine.filter((s) => !hymns.some((h) => h.id === s.id)), ...hymns.map((h) => mine.find((s) => s.id === h.id) ?? h)];

/** Ask once. Never throws: offline, the last list this device saw stands. */
export function loadSongs(get = globalThis.fetch) {
  asked ??= (async () => {
    let list = null;
    try {
      const r = await get("/api/songs");
      if (r.ok) { list = (await r.json()).songs; try { globalThis.localStorage?.setItem(KEEP, JSON.stringify(list)); } catch { /* not kept */ } }
    } catch { /* offline */ }
    own = (Array.isArray(list) ? list : read(KEEP) ?? []).filter(ok);
    const trying = fromStudio() ? read(PREVIEW) : null;
    if (ok(trying)) own = [{ ...trying, id: PREVIEW_ID }, ...own];
    answered = true;
    return own;
  })();
  return asked;
}
