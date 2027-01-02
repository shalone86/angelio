// The home page's "of the day" picks: by date, and season-aware (Advent shows Advent things, never Lent's).
// Pure functions, no DOM. Same season tags and keyword guess as Watch & Sing (season.js).
import { seasonOn, matchesSeason, seasonsOf, holyDayOn } from "./season.js";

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

/** The home page's Watch & Sing topics, by course (his notes, Dec 26, 2026: "1 for saints, 1 for history, 1 for the season and so forth"). */
export const TOPICS = [
  { label: "Saints", has: (c) => /^saints-/.test(c.id) },
  { label: "History", has: (c) => /^(early-church|middle-ages|missions|modern|history)/.test(c.id) }, // the four era courses
  ...["believe", "celebrate", "live", "pray"].map((id) => ({ catechism: true, has: (c) => c.id === id })), // each named by its own title
];

/**
 * One new lesson for each topic, the next one in it every day: the season's first (when there is one), then a saint, history and the four parts
 * of the Catechism. In the week before a holy day, and on it, that day's lesson comes first instead (season.js HOLY_DAYS).
 * Always six: in a season or near a holy day the four parts take turns, three a day. Never another season's lesson. Each gets `from`, its label.
 */
export function lessonsOfTheDay(lessons, courses, date = new Date(), { holyDays = true } = {}) {
  const day = dayNumber(date), se = seasonOn(date), now = new Map(lessons.filter((l) => !isClassic(l)).map((l) => [l.id, l]));
  if (new Date(day * 86400000).getUTCMonth() !== 9) for (const l of [...now.values()]) if (/halloween/i.test(l.title ?? "")) now.delete(l.id); // October only
  const used = new Set(), out = [];
  const add = (list, from) => {
    const pool = list.filter((l) => l && !used.has(l.id)); if (!pool.length) return;
    const l = pool[day % pool.length]; used.add(l.id); out.push({ ...l, from });
  };
  const inSeason = se.id !== "ordinary", holy = holyDays && holyDayOn([...now.values()], date);
  if (holy) add([holy.lesson], holy.label);
  else if (inSeason) add([...now.values()].filter((l) => matchesSeason(l, se.id)), se.label);
  let part = 0;
  for (const t of TOPICS) {
    const mine = courses.filter(t.has); if (!mine.length || (t.catechism && (inSeason || holy) && part++ === day % 4)) continue;
    const list = [...new Set(mine.flatMap((c) => c.items ?? []))].map((id) => now.get(id));
    add(list.filter((l) => l && (!seasonsOf(l).length || !inSeason || matchesSeason(l, se.id))), t.label ?? mine[0].title);
  }
  return out;
}
