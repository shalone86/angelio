// Hymns sung by real voices (his pick, Dec 21, 2026: he records them himself; the free AI voices weren't good enough).
// One recording per hymn and language, every verse in one take, sung along with a guide so it lines up with the notes.
// He records them in the Studio (angelio.org/studio/hymns/); the list comes from /api/hymns/sung (loadSung below).
// SUNG holds any that ship with the app instead (`node tools/sung-add.mjs`, never by hand); the Studio's win.
// lead: seconds of the recording before the first note (the guide's count-in). No DOM.
// verses: how many verses it sings, when not all of them (his pick, Jan 1, 2027: he sings verse 1, a bell turnaround, then the kids sing).

export const SUNG = {};

/** The Studio's list ({ [id]: { [lang]: { lead, saved } } }) as recordings to play: { [id]: { [lang]: { src, lead } } }. */
export function fromStudio(doc) {
  const out = {};
  for (const [id, langs] of Object.entries(doc && typeof doc === "object" ? doc : {})) {
    for (const [lang, v] of Object.entries(langs && typeof langs === "object" ? langs : {})) {
      if (!v || typeof v !== "object") continue;
      (out[id] ??= {})[lang] = { src: `/api/hymns/audio?id=${encodeURIComponent(id)}&lang=${encodeURIComponent(lang)}&v=${encodeURIComponent(v.saved ?? "")}`, lead: Number(v.lead) || 0, saved: String(v.saved ?? ""), ...(v.synthetic === true ? { synthetic: true } : {}), ...(Number.isInteger(v.do) ? { do: v.do } : {}), ...(Number.isInteger(v.verses) && v.verses > 0 ? { verses: v.verses } : {}) };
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

/** The free chants got the rhythm of speech on this day (chant-pace.js): one recorded before it was sung to a steady beat. */
export const SPEECH_SINCE = "2027-01-01T14:00:00.000Z";
export const isSteady = (rec) => !!rec && !((rec.saved ?? "") >= SPEECH_SINCE);

/** The recording of a hymn in one language, { src, lead }, or null when nobody has sung it yet. */
export const sungFor = (hymnId, lang = "en", all = live) => all?.[hymnId]?.[lang] ?? null;

/** How many of a hymn's verses the recording sings, when it stops before the last one; 0 when it sings them all (or there is none). */
export const sungVerses = (rec, verses) => (Number.isInteger(rec?.verses) && rec.verses > 0 && rec.verses < verses ? rec.verses : 0);

/**
 * Where in the recording the sing-along's time t falls. The recording is sung at the hymn's own speed; the sing-along
 * runs slower (speed k, under 1), so the recording plays at rate k and t seconds of sing-along are t × k of recording.
 */
export const clipTime = (sung, t, k = 1) => (sung?.lead ?? 0) + Math.max(0, t) * k;

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/**
 * How high do rings (Hz) for bells played along with a recording, so they agree with the voice: the note it was sung on (sung.do),
 * else the hymn's printed key, which is what the Studio's guide plays while he records. Moved by octaves so do is middle C or up to a seventh above it:
 * lower bells rumble right where the voice is and muddy the words.
 */
export function bellDo(sung, key = "C") {
  const pc = Number.isInteger(sung?.do) ? sung.do : (PC[String(key)[0]] ?? 0) + (key?.[1] === "#" ? 1 : key?.[1] === "b" ? -1 : 0);
  return 261.6256 * 2 ** ((((pc % 12) + 12) % 12) / 12);
}
/** How fast the recording plays while bells ring along: a touch quicker when it's behind (`late` seconds), slower when ahead. */
export const keepUp = (k, late) => k * (1 + Math.max(-0.08, Math.min(0.08, late)));

/**
 * The ways a hymn can sound, first one first. With a recording, his order (Dec 30, 2026): the bells for the tune, then bells and
 * voice together, then the voice alone (the choir last). Without one: the coded choir and the bells.
 */
export const voicesFor = (hymn, lang = "en", all = live) => {
  const coded = hymn?.eastern || hymn?.chant ? ["choir", "bells"] : ["bells", "choir"];
  return sungFor(hymn?.id, lang, all) ? ["bells", "both", "sung", "choir"] : coded;
};
/**
 * Each child's own pick (Jan 2, 2027: Dad likes the bells first, his daughter the voice): a song with a recording starts the way
 * this child last set one. The key ends in ":v1", so "Who's playing?" keeps one for each kid (kit/kids.js).
 */
export const PICK_KEY = "belltower-songvoice:v1";
const box = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };
export function startVoice(hymn, lang = "en", all = live, store = box()) {
  const ways = voicesFor(hymn, lang, all);
  if (!sungFor(hymn?.id, lang, all)) return ways[0];
  try { const { voice } = JSON.parse(store.getItem(PICK_KEY)) ?? {}; return ways.includes(voice) ? voice : ways[0]; } catch { return ways[0]; }
}
/** Only a pick made on a song with a recording counts: elsewhere there is no voice to choose. */
export function keepVoice(hymn, lang, voice, all = live, store = box()) {
  if (sungFor(hymn?.id, lang, all)) try { store.setItem(PICK_KEY, JSON.stringify({ voice })); } catch { /* not kept */ }
}
/** For grown-ups, under a hymn whose voice is a clone (his ask, Dec 29, 2026). A hymn he records himself doesn't show it. */
export const SYNTHETIC_NOTE = "For grown-ups: the vocals on this hymn are synthetic and for reference only.";
export const VOICE_LABELS = { sung: "🎤 Voice", both: "🎤🔔 Voice + Bells", choir: "🎶 Choir", bells: "🔔 Bells" };
