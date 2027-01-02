// A copy of angelio's hub/public/js/season.js (kept the same by test/season.test.js): don't edit here.
// The Church's year, for Watch & Sing's "It's Advent!" shelf and the Studio's season boxes.
// Master copy; apps/watch/public/js/season.js is a tested copy (first line: a note). Pure functions, no DOM.
//   seasonOn("2026-11-30") → { id: "advent", label: "Advent", emoji: "🕯️", color: "#6b3fa0", … }
//   seasonsOf(item, extraText) → the seasons an item belongs to: its own `seasons` list if it has one
//     (an empty list = never seasonal), else a guess from its title and tags.

const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
const dow = (t) => new Date(t).getUTCDay();

/** Easter Sunday of a year (the anonymous Gregorian algorithm), as a UTC day number in ms. */
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(y, month, day);
}
/** First Sunday of Advent: the 4th Sunday before December 25. */
export const adventStart = (y) => { const c = utc(y, 12, 25); return c - (dow(c) || 7) * DAY - 21 * DAY; };
/** Baptism of the Lord, US rule: Epiphany is the Sunday from Jan 2 to 8; Baptism is the Sunday after it,
 *  or the Monday after when Epiphany falls on Jan 7 or 8. */
export function baptismOfTheLord(y) {
  const j2 = utc(y, 1, 2), epiphany = j2 + ((7 - dow(j2)) % 7) * DAY;
  return epiphany + (new Date(epiphany).getUTCDate() >= 7 ? 1 : 7) * DAY;
}

export const SEASONS = {
  advent:    { id: "advent", label: "Advent", emoji: "🕯️", color: "#6b3fa0", lines: [
    "It's Advent! Let's get ready for Jesus.", "Advent is here! We're waiting for Jesus.", "Light the candles, it's Advent! Let's get ready for Christmas." ] },
  christmas: { id: "christmas", label: "Christmas", emoji: "⭐", color: "#c99a14", lines: [
    "It's Christmas! Jesus is born!", "Merry Christmas! Let's celebrate the baby Jesus.", "Christmas is here! Glory to God in the highest!" ] },
  lent:      { id: "lent", label: "Lent", emoji: "✝️", color: "#7a4a8c", lines: [
    "It's Lent! Let's pray, share and get ready for Easter.", "Lent is here! A time to pray and be kind.", "It's Lent. Let's walk with Jesus to Easter." ] },
  holyweek:  { id: "holyweek", label: "Holy Week", emoji: "🌿", color: "#8c3a4a", parent: "lent", lines: [
    "It's Holy Week! Let's walk with Jesus this week.", "Holy Week is here! Jesus loves us so much.", "It's Holy Week. Easter is almost here!" ] },
  easter:    { id: "easter", label: "Easter", emoji: "🌅", color: "#d19a1a", lines: [
    "It's Easter! Jesus is risen!", "Happy Easter! Alleluia, Jesus is alive!", "Easter is here! Let's sing alleluia!" ] },
  ordinary:  { id: "ordinary", label: "Ordinary Time", emoji: "🌱", color: "#3f8f4f", lines: [] },
};
/** The ones a grown-up can tick in the Studio, in the order of the year. */
export const SEASON_IDS = ["advent", "christmas", "lent", "holyweek", "easter"];

/** The day as a UTC number; takes "YYYY-MM-DD" or a Date (its local day). Null if it isn't a day. */
function dayOf(x) {
  if (x instanceof Date && !isNaN(x)) return utc(x.getFullYear(), x.getMonth() + 1, x.getDate());
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x ?? ""));
  if (!m) return null;
  const t = utc(+m[1], +m[2], +m[3]);
  return new Date(t).getUTCMonth() === +m[2] - 1 ? t : null;
}

/** The season on a day: Advent, Christmas, Lent, Holy Week (Palm Sunday to Holy Saturday), Easter (to Pentecost), else Ordinary Time. */
export function seasonOn(date = new Date()) {
  const t = dayOf(date);
  if (t == null) return SEASONS.ordinary;
  const y = new Date(t).getUTCFullYear();
  if (t >= adventStart(y)) return t <= utc(y, 12, 24) ? SEASONS.advent : SEASONS.christmas;
  if (t <= baptismOfTheLord(y)) return SEASONS.christmas; // Dec 25 of last year through Baptism of the Lord
  const e = easter(y);
  if (t >= e - 46 * DAY && t < e - 7 * DAY) return SEASONS.lent; // Ash Wednesday to the Saturday before Palm Sunday
  if (t >= e - 7 * DAY && t < e) return SEASONS.holyweek;
  if (t >= e && t <= e + 49 * DAY) return SEASONS.easter; // to Pentecost
  return SEASONS.ordinary;
}

/** Is the Jesse Tree out on the shelves (Watch & Sing's courses)? From four weeks before the First Sunday of Advent
 *  through Christmas Day; the rest of the year only its own page has it (angelio.org/jesse-tree/, for a direct link). */
export function jesseTreeShows(date = new Date()) {
  const t = dayOf(date);
  if (t == null) return false;
  const y = new Date(t).getUTCFullYear();
  return t >= adventStart(y) - 28 * DAY && t <= utc(y, 12, 25);
}

/** A list of season ids with anything unknown dropped (and repeats); undefined if it isn't a list at all. */
export function cleanSeasons(v) {
  if (!Array.isArray(v)) return undefined;
  return SEASON_IDS.filter((s) => v.includes(s));
}

// Guessing from the words (whole words only, so "wash" isn't "ash" and "Sign of the Cross" isn't Lent).
const WORDS = [
  ["advent", /\b(advent|gaudete|jesse tree|wreath|o antiphons?)\b/],
  ["christmas", /\b(christmas|nativity|manger|epiphany|theophany|midnight mass|christ was born|wise men|three kings|magi)\b/],
  ["lent", /\b(lent|lenten|ash wednesday|ashes|penance|stations of the cross|way of the cross|palm|laetare|passiontide|fasting)\b/],
  ["holyweek", /\b(holy week|palm sunday|holy thursday|good friday|holy saturday|triduum|passion)\b/],
  ["easter", /\b(easter|eastertide|resurrection|tomb|pentecost|pascha|alleluia)\b/],
];
const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ");
/** Seasons guessed from a title, tags and any extra words (like a lesson's course). */
export function guessSeasons(item, extra = "") {
  const text = ` ${norm([item?.title, ...(Array.isArray(item?.tags) ? item.tags : []), extra].join(" "))} `.trim();
  return WORDS.filter(([, re]) => re.test(text)).map(([id]) => id);
}
/** The seasons an item belongs to. An explicit `seasons` list wins (empty = never seasonal); else a guess. */
export function seasonsOf(item, extra = "") {
  const own = cleanSeasons(item?.seasons);
  if (own && (own.length || !item.seasons.length)) return own;
  return guessSeasons(item, extra);
}
/** Does this item belong on the shelf for a season? Holy Week also takes Lent's things. */
export function matchesSeason(item, id, extra = "") {
  if (!SEASONS[id] || id === "ordinary") return false;
  const s = seasonsOf(item, extra);
  return s.includes(id) || (SEASONS[id].parent ? s.includes(SEASONS[id].parent) : false);
}

/** A season's lessons in story order (his pick, Dec 19, 2026): the ones named here first, in this order; then any
 *  other 3D click-along; then the older videos. Within each group the order given is kept. */
export const STORY = {
  christmas: ["what-is-christmas-3d", "is-christmas-really-jesus-birthday-3d", "what-is-the-christmas-vigil-3d", "what-is-midnight-mass-3d",
    "the-days-after-christmas-3d", "who-is-saint-nicholas-3d", "what-is-epiphany-3d", "what-is-theophany-3d"],
};
export function storyOrder(lessons, id) {
  const order = STORY[id];
  if (!order) return lessons;
  const rank = (l) => { const k = order.indexOf(l.id); return k >= 0 ? k : l.lesson3d ? order.length : order.length + 1; };
  return lessons.map((l, i) => [l, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([l]) => l);
}

/** A season's lessons as one course (Dec 21, 2026, his ask: a season card on angelio.org's home opens its own lessons,
 *  never the Watch & Sing home): the ids of the lessons on that season's shelf, in the shelf's order (newest first,
 *  then story order). `lessons` is the library's list; hidden ones are left out. */
export function seasonLessons(lessons, id) {
  if (!SEASONS[id] || id === "ordinary") return [];
  const shown = (Array.isArray(lessons) ? lessons : []).filter((l) => l && !l.hidden);
  return storyOrder([...shown].reverse().filter((l) => matchesSeason(l, id)), id).map((l) => l.id);
}

/** Getting ready (his pick, Dec 19, 2026): from Dec 17 through Christmas Eve the lessons a child needs before the
 *  feast (what Christmas is, the Vigil, Midnight Mass) are out already, on their own "Christmas is coming!" shelf. */
export const COMING = { label: "Christmas is coming!", emoji: "⭐", color: "#c99a14", line: "Christmas is almost here! Let's get ready to welcome Jesus.",
  lessons: ["what-is-christmas-3d", "is-christmas-really-jesus-birthday-3d", "what-is-the-christmas-vigil-3d", "what-is-midnight-mass-3d"] };
export function christmasComing(date = new Date()) {
  const t = dayOf(date);
  if (t == null) return false;
  const y = new Date(t).getUTCFullYear();
  return t >= utc(y, 12, 17) && t <= utc(y, 12, 24);
}

/** Holy days with a lesson of their own (his ask, Jan 2, 2027): the lesson is the lesson of the day from a week before the
 *  day, so families can learn about it first, until the day is over. `on(year, Easter)` is the day; `until`, when a feast is
 *  kept on a later day too (the Ascension: Thursday, or the Sunday after in most of the United States). A new lesson about a holy day
 *  gets a line here; a line whose lesson isn't in the library yet does nothing. */
export const HOLY_DAYS = [
  { lesson: "new-years-day-3d", name: "New Year's Day", on: (y) => utc(y, 1, 1) },
  { lesson: "what-is-epiphany-3d", name: "Epiphany", on: (y) => utc(y, 1, 2) + ((7 - dow(utc(y, 1, 2))) % 7) * DAY }, // the Sunday from Jan 2 to 8
  { lesson: "what-is-theophany-3d", name: "Theophany", on: (y) => utc(y, 1, 6) },
  { lesson: "history-patrick-3d", name: "Saint Patrick's Day", on: (y) => utc(y, 3, 17) },
  { lesson: "clean-monday-and-great-lent-3d", name: "Clean Monday", on: (y, e) => e - 48 * DAY },
  { lesson: "what-is-ash-wednesday-3d", name: "Ash Wednesday", on: (y, e) => e - 46 * DAY },
  { lesson: "what-is-easter-3d", name: "Easter", on: (y, e) => e },
  { lesson: "what-is-the-ascension", name: "the Ascension", on: (y, e) => e + 39 * DAY, until: (y, e) => e + 42 * DAY },
  { lesson: "history-pentecost-3d", name: "Pentecost", on: (y, e) => e + 49 * DAY },
  { lesson: "who-is-saint-nicholas-3d", name: "Saint Nicholas Day", on: (y) => utc(y, 12, 6) },
  { lesson: "history-guadalupe-3d", name: "Our Lady of Guadalupe", on: (y) => utc(y, 12, 12) },
  { lesson: "what-is-christmas-3d", name: "Christmas", on: (y) => utc(y, 12, 25) },
];
/** Off until he has seen it: till then the week before a holy day shows only with `?date=2027-03-24` in the address. */
export const HOLY_DAYS_LIVE = false;
export const holyDaysShow = () => HOLY_DAYS_LIVE || (typeof location !== "undefined" && new URLSearchParams(location.search).has("date"));
/** The holy day whose lesson is out on a day: { lesson, name, label }, or null. On the day itself it wins; two that are coming take turns, a day each.
 *  `lessons`: the library's list (a hidden or missing lesson is never picked). */
export function holyDayOn(lessons, date = new Date()) {
  const t = dayOf(date); if (t == null) return null;
  const y = new Date(t).getUTCFullYear(), there = new Map(lessons.filter((l) => l && !l.hidden).map((l) => [l.id, l]));
  const out = HOLY_DAYS.filter((h) => there.has(h.lesson)).flatMap((h) => [y, y + 1].map((yr) => { const e = easter(yr), on = h.on(yr, e); return { h, on, until: h.until?.(yr, e) ?? on }; }))
    .filter((x) => t >= x.on - 7 * DAY && t <= x.until).map((x) => ({ ...x, wait: Math.max(0, x.on - t) }));
  if (!out.length) return null;
  const now = out.filter((x) => !x.wait), near = now.length ? now : out, { h, wait, on } = near[(t / DAY) % near.length];
  return { lesson: there.get(h.lesson), name: h.name, label: wait ? `Get ready for ${h.name}` : t === on ? `Today is ${h.name}` : `Celebrate ${h.name}` };
}
