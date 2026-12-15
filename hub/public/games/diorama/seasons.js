// The Diorama's seasons: which seasonal pieces (catalog.js SEASON_PIECES) are out today. The Church's year comes from
// /js/season.js (Advent, Christmas, Lent with Holy Week, Easter to Pentecost); Halloween and All Saints are added here.
import { seasonOn } from "../../js/season.js";

export const DIORAMA_SEASONS = {
  advent: { id: "advent", label: "Advent", emoji: "🕯️", hello: "It's Advent! Advent decorations are on your shelf." },
  christmas: { id: "christmas", label: "Christmas", emoji: "⭐", hello: "Merry Christmas! Christmas decorations are on your shelf." },
  hallowtide: { id: "hallowtide", label: "All Saints", emoji: "🎃", hello: "All Hallows' Eve and All Saints' Day are here! New decorations are on your shelf." },
  lent: { id: "lent", label: "Lent", emoji: "✝️", hello: "It's Lent! Lent decorations are on your shelf." },
  easter: { id: "easter", label: "Easter", emoji: "🌅", hello: "Christ is risen! Easter decorations are on your shelf." },
};
// Halloween and All Saints: from October 15 through All Souls' Day, November 2.
const HALLOW_FROM = [10, 15], HALLOW_TO = [11, 2];

/** The season id for a day ("YYYY-MM-DD" or a Date, its local day), or "" when no seasonal pieces are out. */
export function dioramaSeason(date = new Date()) {
  const s = seasonOn(date).id;
  if (s === "holyweek") return "lent";
  if (DIORAMA_SEASONS[s]) return s;
  const m = date instanceof Date ? [date.getMonth() + 1, date.getDate()] : String(date).slice(5, 10).split("-").map(Number);
  const md = m[0] * 100 + m[1];
  if (md >= HALLOW_FROM[0] * 100 + HALLOW_FROM[1] && md <= HALLOW_TO[0] * 100 + HALLOW_TO[1]) return "hallowtide";
  return "";
}
