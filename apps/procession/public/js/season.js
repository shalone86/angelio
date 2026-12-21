// The church year, as far as the banners need it: which banners open by themselves, and when (Christmas, Easter, Advent, Lent).
// The same small date helpers as Convent Kitchen's season.js (apps don't import from each other). Pure, tested (test/season.test.js).

/** Easter Sunday (Gregorian), the "Anonymous Gregorian" computus. Returns a Date (local midnight). */
export function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}
/** The First Sunday of Advent: the fourth Sunday before Christmas (between November 27 and December 3). */
export function adventStart(year) {
  const xmas = new Date(year, 11, 25);
  return new Date(year, 11, 25 - ((xmas.getDay() || 7) + 21));
}
/** Eastern Pascha on today's calendar, as [month 0-11, day] (Meeus' Julian algorithm, then the 13 days between the calendars). */
function easternEaster(year) {
  const a = year % 4, b = year % 7, c = year % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const t = new Date(Date.UTC(year, Math.floor((d + e + 114) / 31) - 1, ((d + e + 114) % 31) + 1 + 13));
  return [t.getUTCMonth(), t.getUTCDate()];
}
const dayOf = (now) => new Date(now.getFullYear(), now.getMonth(), now.getDate());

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
/** Which week of Advent it is (1 to 4), by the date; 4 when it is not Advent (a banner earned for keeps shows its full wreath). */
export function adventWeek(now = new Date()) {
  if (!adventSeason(now)) return 4;
  return Math.max(1, Math.min(4, 1 + Math.floor((dayOf(now) - adventStart(now.getFullYear())) / (7 * 864e5))));
}
