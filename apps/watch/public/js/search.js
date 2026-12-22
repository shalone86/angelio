// The search bar on Watch & Sing's home page: finds courses, albums, lessons and songs by their title.
// A lesson or song also matches its tags and the title of the course or album it's in ("advent" finds every
// lesson in the Advent course). Pure functions here, tested in test/search.test.js; app.js draws the results.

// "Mary's Song!" → "marys song": lower case, no accents, no punctuation.
// Classic videos (classic.js) come a little lower, so a new lesson on the same thing is first.
import { isClassic, isClassicCourse } from "./classic.js";
const CLASSIC_LOWER = 2.5;

export const fold = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

// How well one item matches the query's words: 0 = not at all. Every word must be found somewhere.
// Title words count most, then a word starting the title, then the course/album and the tags.
export function scoreItem(words, title, extra = []) {
  const t = fold(title), tw = t.split(" ");
  const ex = extra.map(fold).join(" ").split(" ").filter(Boolean);
  let score = 0;
  for (const w of words) {
    if (tw.some((x) => x === w)) score += 4;
    else if (tw.some((x) => x.startsWith(w))) score += 3;
    else if (w.length >= 3 && t.includes(w)) score += 2;
    else if (ex.some((x) => x.startsWith(w))) score += 1;
    else return 0;
  }
  if (t.startsWith(words.join(" "))) score += 2;
  return score;
}

const FILLER = new Set(["catholic", "kids", "kid", "video", "videos", "lesson", "lessons", "song", "songs", "by", "for", "with", "s", "d", "all", "about", "the"]);

// The library → [{ kind, item, score }], best first (then newest). Kinds: course, album, lesson, song.
export function search(lib, query, limit = 40) {
  const words = fold(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  const groupOf = (groups, id) => (groups ?? []).filter((g) => g.items?.includes(id)).map((g) => g.title);
  // Tags and credits help ("moran" finds Anthony Moran's songs), but the catch-all words in them
  // ("catholic", "kids", "songs"…) are on nearly everything, so they're left out.
  const tagWords = (tags) => (tags ?? []).map((x) => fold(String(x).replace(/-/g, " ")).split(" ").filter((w) => !FILLER.has(w)).join(" "));
  const people = (credits) => Object.values(credits ?? {}).flat().filter((x) => typeof x === "string");
  const out = [];
  const add = (kind, item, extra, order, classic = false) => {
    if (!item?.id || !item.title) return; // a broken entry is skipped, never breaks the page
    const score = scoreItem(words, item.title, extra);
    if (score) out.push({ kind, item, score: classic ? Math.max(0.5, score - CLASSIC_LOWER) : score, order });
  };
  (lib.courses ?? []).forEach((c, i) => add("course", c, [], i, isClassicCourse(c, lib.lessons ?? [])));
  (lib.albums ?? []).forEach((a, i) => add("album", a, [], i));
  (lib.lessons ?? []).forEach((l, i) => add("lesson", l, [...groupOf(lib.courses, l.id), ...tagWords(l.tags)], -i, isClassic(l)));
  (lib.songs ?? []).forEach((s, i) => add("song", s, [...groupOf(lib.albums, s.id), ...tagWords(s.tags), ...people(s.credits)], -i));
  return out.sort((a, b) => b.score - a.score || a.order - b.order).slice(0, limit);
}

// What the page says (and reads aloud) about the results.
export function resultLine(n) {
  if (!n) return "Nothing found. Try another word.";
  return n === 1 ? "I found 1." : `I found ${n}.`;
}
