// The home page's "of the day" picks: by date, and season-aware (Advent shows Advent things, never Lent's).
// Pure functions, no DOM. Same season tags and keyword guess as Watch & Sing (season.js).
import { seasonOn, matchesSeason, seasonsOf } from "./season.js";

/** The day number the picks rotate on (a Date's local day, or "YYYY-MM-DD"). */
export function dayNumber(date = new Date()) {
  const d = typeof date === "string" ? new Date(`${date}T12:00:00`) : date;
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

/** Which items may be shown on a day. Ordinary Time: all of them (unchanged). In a season: that season's items if there
 *  are any, else only items that aren't tied to any season. Never another season's item. */
export function eligible(list, date = new Date()) {
  const se = seasonOn(date);
  if (se.id === "ordinary") return list;
  const mine = list.filter((x) => matchesSeason(x, se.id));
  return mine.length ? mine : list.filter((x) => !seasonsOf(x).length);
}

/** Today's pick from a list (`salt` makes course, lesson and song differ). */
export function ofTheDay(list, salt, date = new Date()) {
  const pool = eligible(list, date);
  return pool.length ? pool[(dayNumber(date) * 7 + salt) % pool.length] : null;
}

/** The old video lessons (Watch & Sing's "Classic Videos"; the same rule as its classic.js, a test compares them). */
export const isClassic = (l) => (typeof l.classic === "boolean" ? l.classic : !l.lesson3d);

/**
 * The lessons in the home page's Watch & Sing row: new ones only, a different set every day, the courses taking turns so the row shows how
 * much there is. In a season up to half are the season's and come first; never another season's. Each gets `from`, its course's title.
 */
export function lessonsOfTheDay(lessons, courses, count, date = new Date()) {
  const day = dayNumber(date), se = seasonOn(date).id, from = new Map();
  const seasonal = new Set(); // in a season's course (Philip's Fast in Advent and Christmas), even with no season tag of its own
  for (const c of courses) for (const id of c.items ?? []) { if (!from.has(id)) from.set(id, c.title); if (seasonsOf(c).length) seasonal.add(id); }
  const m = new Date(day * 86400000).getUTCMonth(); // Halloween has no season tag: October only
  const fresh = lessons.filter((l) => !isClassic(l) && (m === 9 || !/halloween/i.test(l.title ?? ""))), all = fresh.length ? fresh : lessons;
  const turns = (list) => {
    const piles = new Map();
    for (const l of list) { const k = from.get(l.id) ?? ""; piles.set(k, [...(piles.get(k) ?? []), l]); }
    const spun = [...piles.values()].map((p) => p.map((_, i) => p[(i + day + Math.floor(day / piles.size)) % p.length])), out = [];
    for (let i = 0; spun.some((p) => i < p.length); i++) for (let k = 0; k < spun.length; k++) { const p = spun[(k + day) % spun.length]; if (i < p.length) out.push(p[i]); }
    return out;
  };
  const mine = se === "ordinary" ? [] : turns(all.filter((l) => matchesSeason(l, se))), rest = turns(all.filter((l) => !seasonsOf(l).length && (!seasonal.has(l.id) || se === "ordinary")));
  const first = mine.slice(0, Math.max(Math.ceil(count / 2), count - rest.length));
  return [...first, ...rest].slice(0, count).map((l) => ({ ...l, from: from.get(l.id) ?? "" }));
}
