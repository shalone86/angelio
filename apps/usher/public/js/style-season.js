// A copy of Bell Tower's season helpers (apps/belltower/public/js/style-season.js): when the seasonal church looks open. Change it there; test/copies.test.js checks.
// When the seasonal looks open by themselves (Advent, Christmas, Lent, Easter): the same date helpers as Saints Match and
// Procession, built on this app's season.js (easter, adventStart). Pure, tested (test/styles.test.js).
import { easter, adventStart } from "./season.js";

const dayOf = (now) => new Date(now.getFullYear(), now.getMonth(), now.getDate());
/** Eastern Pascha on today's calendar, as [month 0-11, day] (Meeus' Julian algorithm, then the 13 days between the calendars). */
function easternEaster(year) {
  const a = year % 4, b = year % 7, c = year % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const t = new Date(Date.UTC(year, Math.floor((d + e + 114) / 31) - 1, ((d + e + 114) % 31) + 1 + 13));
  return [t.getUTCMonth(), t.getUTCDate()];
}
/** St. Nicholas Day (Dec 6) to Epiphany / Theophany (Jan 6). */
export const christmasSeason = (now) => (now.getMonth() === 11 && now.getDate() >= 6) || (now.getMonth() === 0 && now.getDate() <= 6);
/** Easter Sunday to Pentecost (50 days), by the Western date or the Eastern one. */
export const easterSeason = (now) => [false, true].some((eastern) => {
  const y = now.getFullYear(), [m, d] = eastern ? easternEaster(y) : (() => { const e = easter(y); return [e.getMonth(), e.getDate()]; })();
  const days = Math.round((dayOf(now) - new Date(y, m, d)) / 864e5);
  return days >= 0 && days < 50;
});
/** The First Sunday of Advent to Christmas Eve. */
export const adventSeason = (now) => dayOf(now) >= adventStart(now.getFullYear()) && !(now.getMonth() === 11 && now.getDate() >= 25);
/** Ash Wednesday to Holy Saturday. */
export const lentSeason = (now) => { const e = easter(now.getFullYear()), d = dayOf(now); return d >= new Date(e.getFullYear(), e.getMonth(), e.getDate() - 46) && d < e; };
/** Which week of Advent it is (1 to 4), by the date; 4 when it is not Advent (a look earned for keeps shows its full wreath). */
export function adventWeek(now = new Date()) {
  if (!adventSeason(now)) return 4;
  return Math.max(1, Math.min(4, 1 + Math.floor((dayOf(now) - adventStart(now.getFullYear())) / (7 * 864e5))));
}
