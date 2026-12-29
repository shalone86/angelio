// Hymns sung by real voices (his pick, Dec 21, 2026: he records them himself; the free AI voices weren't good enough).
// One recording per hymn and language, every verse in one take, sung along with a guide so it lines up with the notes.
// He records them in the Studio (angelio.org/studio/hymns/); the list comes from /api/hymns/sung (loadSung below).
// SUNG holds any that ship with the app instead (`node tools/sung-add.mjs`, never by hand); the Studio's win.
// lead: seconds of the recording before the first note (the guide's count-in). No DOM.

export const SUNG = {};

/** The Studio's list ({ [id]: { [lang]: { lead, saved } } }) as recordings to play: { [id]: { [lang]: { src, lead } } }. */
export function fromStudio(doc) {
  const out = {};
  for (const [id, langs] of Object.entries(doc && typeof doc === "object" ? doc : {})) {
    for (const [lang, v] of Object.entries(langs && typeof langs === "object" ? langs : {})) {
      if (!v || typeof v !== "object") continue;
      (out[id] ??= {})[lang] = { src: `/api/hymns/audio?id=${encodeURIComponent(id)}&lang=${encodeURIComponent(lang)}&v=${encodeURIComponent(v.saved ?? "")}`, lead: Number(v.lead) || 0, ...(v.synthetic === true ? { synthetic: true } : {}) };
    }
  }
  return out;
}
/** Every recording known right now: the app's own, with the Studio's laid over them once loadSung has answered. */
const live = { ...SUNG };
let asked = null;
/** Ask the Studio's list once. Never throws: with no answer (offline, a local copy) the app's own list stands. */
export function loadSung(get = globalThis.fetch) {
  asked ??= (async () => {
    try {
      const r = await get("/api/hymns/sung");
      if (!r.ok) return live;
      for (const [id, langs] of Object.entries(fromStudio(await r.json()))) live[id] = { ...live[id], ...langs };
    } catch { /* offline: the app's own list */ }
    return live;
  })();
  return asked;
}

/** The recording of a hymn in one language, { src, lead }, or null when nobody has sung it yet. */
export const sungFor = (hymnId, lang = "en", all = live) => all?.[hymnId]?.[lang] ?? null;

/**
 * Where in the recording the sing-along's time t falls. The recording is sung at the hymn's own speed; the sing-along
 * runs slower (speed k, under 1), so the recording plays at rate k and t seconds of sing-along are t × k of recording.
 */
export const clipTime = (sung, t, k = 1) => (sung?.lead ?? 0) + Math.max(0, t) * k;

/** The ways a hymn can sound, first one first: the real voice when there is one, then the coded choir and the bells. */
export const voicesFor = (hymn, lang = "en", all = live) => {
  const coded = hymn?.eastern || hymn?.chant ? ["choir", "bells"] : ["bells", "choir"];
  return sungFor(hymn?.id, lang, all) ? ["sung", ...coded] : coded;
};
/** For grown-ups, under a hymn whose voice is a clone (his ask, Dec 29, 2026). A hymn he records himself doesn't show it. */
export const SYNTHETIC_NOTE = "For grown-ups: the vocals on this hymn are synthetic and for reference only.";
export const VOICE_LABELS = { sung: "🎤 Voice", choir: "🎶 Choir", bells: "🔔 Bells" };
