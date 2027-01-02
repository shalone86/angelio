// What's on Angelio's TV menu (tv/, for the Fire TV app; the Roku app draws the same menu itself).
// His word, Dec 27, 2026: on a TV only the interactive (3D) lessons and Which Way, Lord?, no learning games; a menu with the
// courses and series, a search, and a seasonal pop-up. Since Dec 31 also his songs, the sing-along hymns (Bell Tower's Songbook)
// and his older videos ("build all three"), below the lessons, each with a tab. Pure functions, tested in test/tv-menu.test.js.
import { inYearOrder, learningOrder, HISTORY_COURSES } from "../history.js";
import { seasonOn, seasonLessons, christmasComing, COMING } from "../season.js";
import { showSeasonBox } from "../home-rows.js";
import { search, scoreItem, fold } from "../search.js";
import { split } from "../classic.js";
import { PARTIES, partyFile, partyPicture } from "../party.js";
import { SECTIONS } from "../saints.js";

/** The series, as they stand along the top. A course that is in none of them (a new one) joins The Faith. */
export const SERIES = [
  { id: "faith", title: "The Faith", emoji: "✝️" },
  { id: "year", title: "Church Year", emoji: "🕯️" },
  { id: "saints", title: "Saints", emoji: "🌟" },
  { id: "history", title: "History", emoji: "🏰" },
];
const YEAR = ["advent-christmas", "lent-easter"];
export const seriesOf = (courseId) => YEAR.includes(courseId) ? "year" : /^saints-/.test(courseId) ? "saints" : HISTORY_COURSES.includes(courseId) ? "history" : "faith";

/** The library with only what a TV shows: the interactive lessons, and the courses that have one. */
export function tvLibrary(lib) {
  const lessons = (lib?.lessons ?? []).filter((l) => l?.lesson3d && l.id && l.title && !l.hidden), ids = new Set(lessons.map((l) => l.id));
  const courses = learningOrder(inYearOrder({ courses: (lib?.courses ?? []).filter((c) => !c.hidden) }).courses)
    .map((c) => ({ ...c, items: (c.items ?? []).filter((id) => ids.has(id)) })).filter((c) => c.items.length);
  return { lessons, courses, ...tvVideos(lib) };
}

/** His songs (by album) and his older videos (by course; those in none are "More older videos"): plain videos, no questions. */
export function tvVideos(lib) {
  const { classic } = split({ lessons: (lib?.lessons ?? []).filter((l) => l && !l.hidden), courses: (lib?.courses ?? []).filter((c) => !c.hidden) }), ok = (x) => x?.id && x.title && x.video && !x.hidden;
  const video = (kind) => (x) => ({ kind, id: x.id, title: x.title.replace(/ \(by [^)]*\)$/, ""), poster: x.poster, video: x.video, tags: x.tags });
  const songs = (lib?.songs ?? []).filter(ok), old = classic.lessons.filter(ok), has = (list) => (id) => list.some((x) => x.id === id);
  const groups = (list, all) => list.map(({ id, title, emoji, items }) => ({ id, title, emoji, items: items.filter(has(all)) })).filter((g) => g.items.length);
  const albums = groups((lib?.albums ?? []).filter((a) => !a.hidden), songs), inAlbum = new Set(albums.flatMap((a) => a.items)), rest = songs.filter((x) => !inAlbum.has(x.id));
  if (rest.length) albums.push({ id: "more-songs", title: "More songs", emoji: "🎵", items: rest.map((x) => x.id) });
  const older = groups(classic.courses, old), loose = classic.loose.filter(ok); if (loose.length) older.push({ id: "more-older", title: "More", emoji: "🎬", items: loose.map((x) => x.id) });
  return { songs: songs.map(video("song")), albums, old: old.map(video("old")), older };
}

/** The dance party at the end of a course's row, or null: { kind: "party", id, title, poster, src }. On a TV every party is open from the start and at its
 *  biggest (his word, Dec 27, 2026: "just have it all unlocked"). Two groups of saints share one: it stands after the second. */
export function partyAt(tv, courseId) {
  const here = (g) => tv.courses.some((c) => c.id === g), sec = SECTIONS.find((s) => s.groups.filter(here).slice(-1)[0] === courseId), id = sec?.id ?? courseId;
  if (!Object.prototype.hasOwnProperty.call(PARTIES, id)) return null;
  const p = PARTIES[id], n = (sec?.groups ?? [courseId]).reduce((k, g) => k + (tv.courses.find((c) => c.id === g)?.items.length ?? 0), 0);
  return n >= (p.lessons ?? 1) ? { kind: "party", id, title: p.title, poster: partyPicture(id), src: `${partyFile(id)}&party=3` } : null;
}

/** One row for each course, the series in the order above: [{ id, title, emoji, series, lessons, party }]. "Saints: Brave Martyrs" is "Brave Martyrs" in a row that says Saints already. */
export function courseRows(tv) {
  const byId = new Map(tv.lessons.map((l) => [l.id, l]));
  return SERIES.flatMap((s) => tv.courses.filter((c) => seriesOf(c.id) === s.id)
    .map((c) => ({ id: c.id, title: c.title.replace(/^Saints: /, ""), emoji: c.emoji ?? s.emoji, series: s.id, lessons: c.items.map((id) => byId.get(id)), party: partyAt(tv, c.id) })));
}

/** The hymns' sections, as on the site's Hymns page; the season's own stand first. */
const SHELVES = [["christmas", "🎄", "Christmas carols"], ["advent", "🕯️", "Advent hymns"], ["lent", "✝️", "Lent and Holy Week hymns"], ["easter", "🌅", "Easter and Pentecost hymns"], ["hymns", "⛪", "Hymns"], ["eastern", "🎶", "Divine Liturgy and Eastern chant"], ["spiritual", "🙌", "Spirituals"], ["echo", "🗣️", "Sing and echo"], ["ours", "🎵", "More songs to sing"], ["fun", "🎈", "Just for fun"]];
const shelfNow = (season) => ({ coming: ["christmas", "advent"], advent: ["christmas", "advent"], christmas: ["christmas"], lent: ["lent"], holyweek: ["lent"], easter: ["easter"] })[season?.id] ?? [];
/** The rows below the lessons: the hymns to sing along with, his songs, his older videos. `hymns`: hymn-cards.js. */
export function moreRows(tv, hymns = [], season = null) {
  const now = shelfNow(season), four = SHELVES.slice(0, 4), first = now.map((id) => SHELVES.find((s) => s[0] === id)), of = (list, ids) => ids.map((id) => list.find((x) => x.id === id));
  return [
    ...[...first, ...SHELVES.slice(4), ...four.filter((s) => !first.includes(s))].map(([id, emoji, title]) => ({ id: `hymns-${id}`, series: "hymns", emoji, title, one: "hymn", items: hymns.filter((h) => h.shelf === id).map((h) => ({ ...h, kind: "hymn" })) })),
    ...(tv.albums ?? []).map((a) => ({ id: a.id, series: "songs", emoji: a.emoji ?? "🎵", title: a.title, one: "song", items: of(tv.songs, a.items) })),
    ...(tv.older ?? []).map((c) => ({ id: `old-${c.id}`, series: "old", emoji: c.emoji ?? "🎬", title: `Older videos: ${c.title}`, one: "video", items: of(tv.old, c.items) })),
  ].filter((r) => r.items.length);
}
export const MORE = [{ id: "hymns", title: "Hymns", emoji: "🎶" }, { id: "songs", title: "Songs", emoji: "🎵" }, { id: "old", title: "Older", say: "Older videos", emoji: "🎬" }];
/** The hymn on the top line: one of the season's, or an all-year one; another each day. Never a call-and-echo song or one just for fun. */
export function hymnToday(hymns, season, dayNo = 0) {
  const now = shelfNow(season), all = hymns.filter((h) => h.kind !== "fun" && !["echo", "ours"].includes(h.shelf)), mine = all.filter((h) => now.includes(h.shelf)), list = mine.length ? mine : all.filter((h) => !h.seasons.length);
  return list.length ? list[dayNo % list.length] : null;
}
/** What comes after a song, hymn or older video in its row, or null at the end. */
export function moreAfter(rows, item, here = null) {
  const has = (r) => r?.series && r.items.some((x) => x.kind === item.kind && x.id === item.id), row = has(here) ? here : rows.find(has);
  return row ? row.items[row.items.findIndex((x) => x.kind === item.kind && x.id === item.id) + 1] ?? null : null;
}

/** The season now, with its lessons, or null in Ordinary Time: { id, label, emoji, color, line, lessons }. From Dec 17 the "Christmas is coming" ones are first. */
export function seasonNow(tv, day, line = 0) {
  const byId = new Map(tv.lessons.map((l) => [l.id, l])), se = seasonOn(day), pick = (ids) => [...new Set(ids)].map((id) => byId.get(id)).filter(Boolean);
  if (christmasComing(day)) {
    const lessons = pick([...COMING.lessons, ...seasonLessons(tv.lessons, "advent")]);
    return lessons.length ? { id: "coming", label: COMING.label, emoji: COMING.emoji, color: COMING.color, line: COMING.line, lessons } : null;
  }
  if (!showSeasonBox(se.id, day)) return null;
  const lessons = pick(seasonLessons(tv.lessons, se.id));
  return lessons.length ? { id: se.id, label: `It's ${se.label}!`, emoji: se.emoji, color: se.color, line: se.lines[line % se.lines.length], lessons } : null;
}

/** The lesson after `id` in its course: the next one not watched yet, else simply the next; null at the end of the course. */
export function lessonAfter(tv, id, watched = () => false) {
  const c = tv.courses.find((x) => x.items.includes(id)); if (!c) return null;
  const rest = c.items.slice(c.items.indexOf(id) + 1), next = rest.find((x) => !watched(x)) ?? rest[0];
  return next ? tv.lessons.find((l) => l.id === next) : null;
}

/** The big cards at the top, the first one picked already: one press of OK and something plays.
 *  [{ kind: "season" | "go" | "game" | "hymn", label, title, lesson?, hymn? }] */
export function topCards(tv, { season = null, last = "", watched = () => false, hymn = null } = {}) {
  const byId = (id) => tv.lessons.find((l) => l.id === id), out = [];
  if (season) { const lesson = season.lessons.find((l) => !watched(l.id)) ?? season.lessons[0]; out.push({ kind: "season", label: season.label, emoji: season.emoji, title: lesson.title, lesson }); }
  const unfinished = byId(last) && !watched(last) ? byId(last) : null;
  const go = unfinished ?? (last ? lessonAfter(tv, last, watched) : null) ?? courseRows(tv).flatMap((r) => r.lessons).find((l) => !watched(l.id) && l.id !== out[0]?.lesson.id) ?? tv.lessons[0];
  if (go && go.id !== out[0]?.lesson.id) out.push({ kind: "go", label: last ? "Keep going" : "Start here", emoji: "▶️", title: go.title, lesson: go });
  out.push({ kind: "game", label: "Game", emoji: "🧭", title: "Which Way, Lord?" });
  if (hymn) out.push({ kind: "hymn", label: "Sing along", emoji: "🎶", title: hymn.title, hymn });
  return out;
}

/** Does the season's pop-up come up? Once a day, only in a season. `shown`: the day it was last seen ("2026-12-27"). */
export const popsUp = (season, today, shown) => !!season && today !== shown;

/** The search: lessons only, best first. Nothing typed: nothing. */
export const findLessons = (tv, text, most = 30) => search({ ...tv, albums: [], songs: [] }, text, 300).filter((r) => r.kind === "lesson").slice(0, most).map((r) => r.item);
/** The search over everything on the TV: the lessons, then songs, hymns and older videos, best first in each. */
export function findAll(tv, hymns, text, most = 30) {
  const words = fold(text).split(" ").filter(Boolean); if (!words.length) return [];
  const best = (list, extra) => list.map((x) => [scoreItem(words, x.title, extra(x)), x]).filter(([n]) => n).sort((a, b) => b[0] - a[0]);
  const tags = (x) => (x.tags ?? []).map((t) => t.replace(/catholic|kids|songs?|videos?|lessons?/gi, " ")), more = [...best(tv.songs ?? [], tags), ...best(hymns.map((h) => ({ ...h, kind: "hymn" })), (h) => h.seasons), ...best(tv.old ?? [], tags)].sort((a, b) => b[0] - a[0]).map(([, x]) => x);
  const lessons = findLessons(tv, text, most), room = Math.max(most - lessons.length, Math.min(more.length, most / 2));
  return [...lessons.slice(0, most - Math.min(room, more.length)), ...more.slice(0, room)];
}
/** Words to pick instead of typing, each with something to find. */
export const IDEAS = ["Jesus", "Virgin Mary", "Christmas", "Angels", "Mass", "Prayer", "Easter", "Silent Night", "Noah"];
/** The letters on the screen, six to a line. */
export const KEYS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "Space", "⌫"];

/** The film of a lesson, or null: the one of the lesson file it has now, else the last one made of it. A lesson sent again keeps playing smoothly on
 *  the TV, as it was, until it is filmed again (his note, Dec 29, 2026: "all the videos are 3d except…"). films: media/tv/index.json. */
export function filmOf(l, films) {
  const now = String(l.lesson3d).split("/").pop().replace(/\.json$/, "");
  return films?.films?.includes(now) ? now : films?.of?.[l.id] ?? null;
}
