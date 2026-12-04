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
