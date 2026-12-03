// The Jesse Tree on the home page (Advent): one prize box a day, Creation to the Nativity, following his family's
// "Jesse Tree Adventure" sheet (28 ornaments in four weeks). On the last day of Advent (Dec 24) every ornament left
// opens, as the sheet says: "If you have reached the end of Advent, simply hang all the ornaments up to the Nativity."
// Pure: no DOM. The page is jesse-home.js (when to show it) and jesse-view.js (the three.js tree).
//
//   jesseDay("2026-12-03") → { show: true, season: "advent", year: 2026, day: 5, due: 5 }
//   ORNAMENTS[i]: { id, name, ref, line } — `line` is read aloud when the box opens. Readings marked in `note`
//   were filled in where the sheet gives only a book or was smudged.
import { adventStart, baptismOfTheLord } from "./season.js";

export const ORNAMENTS = [
  { id: "creation", name: "Creation", ref: "Genesis 1:1-2", line: "In the beginning, God made the heavens and the earth." },
  { id: "adam-eve", name: "Adam and Eve", ref: "Genesis 2:21-22", line: "God made Adam and Eve, the first man and woman, and gave them a beautiful garden." },
  { id: "noah", name: "Noah", ref: "Genesis 6:18-19", line: "God told Noah to build an ark and bring two of every animal." },
  { id: "abraham", name: "Abraham", ref: "Genesis 12:1-2", line: "God called Abraham to a new land and promised him a great family, more than the stars." },
  { id: "isaac", name: "Isaac", ref: "Genesis 22:13", line: "God gave Abraham a ram caught in a bush, and Isaac was safe." },
  { id: "jacob", name: "Jacob", ref: "Genesis 28:12", line: "Jacob dreamed of a ladder to heaven, with angels going up and down." },
  { id: "joseph-egypt", name: "Joseph", ref: "Genesis 39:2-3", line: "Joseph had a coat of many colors, and the Lord was with him in Egypt." },
  { id: "moses", name: "Moses", ref: "Exodus 3:2", note: "The sheet says Exodus.", line: "God spoke to Moses from a bush that burned but did not burn up." },
  { id: "israelites", name: "The Israelites", ref: "Exodus 40:34", note: "The sheet says Exodus.", line: "God's people lived in tents in the desert, and God's glory filled the holy tent." },
  { id: "joshua", name: "Joshua", ref: "Joshua 6:20", note: "The sheet says Joshua.", line: "The trumpets blew, the people shouted, and the walls of Jericho fell down." },
  { id: "ruth", name: "Ruth", ref: "Ruth 1:16", note: "The sheet says Ruth.", line: "Ruth said: your people will be my people, and your God my God." },
  { id: "samuel", name: "Samuel", ref: "1 Samuel 3:10", note: "The sheet says 1 Samuel.", line: "God called Samuel in the night, and Samuel said: speak, Lord, your servant is listening." },
  { id: "young-david", name: "Young David", ref: "1 Samuel 17:40", note: "The sheet says 1 Samuel.", line: "Young David, the shepherd boy, trusted God with just a sling and five smooth stones." },
  { id: "king-david", name: "King David", ref: "2 Samuel 7:16", note: "The sheet says 2 Samuel.", line: "God promised King David that his family would rule forever. Jesus is from David's family." },
  { id: "solomon", name: "Solomon", ref: "1 Kings 5-6", line: "Wise King Solomon built a beautiful Temple for God." },
  { id: "elijah", name: "Elijah", ref: "1 Kings 17", line: "God sent ravens to bring bread to the prophet Elijah." },
  { id: "isaiah", name: "Isaiah", ref: "Isaiah 6:6-8", note: "The sheet says Isaiah.", line: "An angel touched Isaiah's lips with a burning coal, and Isaiah said: here I am, send me!" },
  { id: "esther", name: "Esther", ref: "Esther 4:14", note: "The sheet says Esther.", line: "Brave Queen Esther saved her people." },
  { id: "nehemiah", name: "Nehemiah", ref: "Nehemiah 2:18", note: "The sheet says Nehemiah.", line: "Nehemiah and the people rebuilt the walls of Jerusalem." },
  { id: "prophecy", name: "The Prophecy", ref: "Isaiah 9", line: "The people who walked in darkness have seen a great light. A child is born for us!" },
  { id: "zechariah", name: "Zechariah", ref: "Luke 1:5-25", line: "An angel told Zechariah, at the altar of incense, that he would have a son named John." },
  { id: "gabriel", name: "Gabriel", ref: "Luke 1:26-38", note: "Smudged on the sheet.", line: "The angel Gabriel brought Mary the good news." },
  { id: "mary", name: "The Virgin Mary", ref: "Luke 1:26-38", note: "Smudged on the sheet.", line: "Mary said yes to God: let it be done to me according to your word." },
  { id: "elizabeth", name: "Elizabeth", ref: "Luke 1:39-56", note: "Smudged on the sheet.", line: "Mary went to visit her cousin Elizabeth, and baby John leaped for joy." },
  { id: "john-baptist", name: "John the Baptist", ref: "Luke 1:57-80", note: "Smudged on the sheet.", line: "John was born. He would prepare the way for Jesus." },
  { id: "joseph", name: "Joseph", ref: "Matthew 1:18-25", note: "Smudged on the sheet.", line: "An angel told Joseph in a dream: do not be afraid to take Mary as your wife." },
  { id: "magi", name: "The Magi", ref: "Matthew 2:1-12", line: "Wise men followed a star and brought gifts to the newborn King." },
  { id: "nativity", name: "The Nativity", ref: "Luke 2:1-20", note: "Smudged on the sheet.", line: "Jesus is born in Bethlehem and laid in a manger. Glory to God in the highest!" },
];
export const ORNAMENT_IDS = ORNAMENTS.map((o) => o.id);

const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
/** "YYYY-MM-DD" or a Date (its local day) → a UTC day number, or null. */
function dayOf(x) {
  if (x instanceof Date && !isNaN(x)) return utc(x.getFullYear(), x.getMonth() + 1, x.getDate());
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x ?? ""));
  if (!m) return null;
  const t = utc(+m[1], +m[2], +m[3]);
  return new Date(t).getUTCMonth() === +m[2] - 1 ? t : null;
}

/**
 * Where the tree stands on a day. show: is it on the home page (Advent, then the Christmas season to the Baptism of the
 * Lord); year: the Advent it belongs to; day: the day of Advent (1 = first Sunday; null after Advent); due: how many
 * ornaments may be opened by now (day n opens ornament n; Dec 24 and after, all 28).
 */
export function jesseDay(date = new Date()) {
  const t = dayOf(date);
  const off = { show: false, season: "off", year: null, day: null, due: 0 };
  if (t == null) return off;
  const y = new Date(t).getUTCFullYear();
  const start = adventStart(y), eve = utc(y, 12, 24);
  if (t >= start && t < eve) return { show: true, season: "advent", year: y, day: (t - start) / DAY + 1, due: Math.min(ORNAMENTS.length, (t - start) / DAY + 1) };
  if (t === eve) return { show: true, season: "advent", year: y, day: (t - start) / DAY + 1, due: ORNAMENTS.length };
  if (t > eve) return { show: true, season: "christmas", year: y, day: null, due: ORNAMENTS.length };
  if (t <= baptismOfTheLord(y)) return { show: true, season: "christmas", year: y - 1, day: null, due: ORNAMENTS.length };
  return off;
}

// ───────── the kid's tree (localStorage "jessetree:v1": an app save, so it moves with the kid on "Who's playing?") ─────────

export const SAVE_KEY = "jessetree:v1";

/** A clean save for a year: {year, opened: [id…] in order, placed: {id: [x, y, z]}} (tree units, see jesse-view.js). */
export function cleanSave(raw, year) {
  if (!raw || typeof raw !== "object" || raw.year !== year) return { year, opened: [], placed: {} };
  const opened = ORNAMENT_IDS.filter((id) => Array.isArray(raw.opened) && raw.opened.includes(id));
  const placed = {};
  for (const id of opened) {
    const p = raw.placed?.[id];
    if (Array.isArray(p) && p.length === 3 && p.every((n) => Number.isFinite(n) && Math.abs(n) < 200)) placed[id] = p.map((n) => Math.round(n * 100) / 100);
  }
  return { year, opened, placed };
}

/** The boxes waiting to be opened, in order (the ornaments that are due and not opened yet). */
export function waiting(save, due) {
  return ORNAMENTS.slice(0, due).filter((o) => !save.opened.includes(o.id));
}

/** Open the next box: the save with it added (always the earliest waiting one, so nothing is skipped). */
export function openNext(save, due) {
  const next = waiting(save, due)[0];
  return next ? { save: { ...save, opened: [...save.opened, next.id] }, ornament: next } : { save, ornament: null };
}

/** Hang (or move) an opened ornament at a point on the tree. */
export function hang(save, id, at) {
  if (!save.opened.includes(id)) return save;
  return { ...save, placed: { ...save.placed, [id]: at.map((n) => Math.round(n * 100) / 100) } };
}

/** What the line under the tree says. */
export function statusLine(info, save) {
  const left = waiting(save, info.due).length;
  const boxes = left === 0 ? "" : left === 1 ? " A box is waiting for you!" : ` ${left} boxes are waiting for you!`;
  if (info.season === "advent") return `Day ${info.day} of Advent.${boxes}`;
  return left ? `Merry Christmas!${boxes}` : "Merry Christmas! Your Jesse Tree is finished.";
}
