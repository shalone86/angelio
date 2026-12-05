// Which part of the Church year it is, for Bell Tower: the banner color on the tower and which hymns are rung.
// A grown-up can pick a season on the grown-ups page to try the Christmas or Pascha hymns any time.
import { seasonOf, byzantineSeasonOf, COLORS } from "./season.js";

export const SEASON_CHOICES = [
  ["", "Today's date"], ["advent", "Advent"], ["christmas", "Christmas"], ["lent", "Lent"],
  ["pascha", "Pascha (Easter)"], ["ordinary", "Ordinary Time"],
];
const PICKED = {
  advent: { name: "Advent", hex: COLORS.violet }, christmas: { name: "Christmas", hex: COLORS.gold },
  lent: { name: "Lent", hex: COLORS.violet }, pascha: { name: "Pascha", hex: COLORS.red },
  ordinary: { name: "Ordinary Time", hex: COLORS.green },
};

/** { id, name, hex, pascha }: id is seasonOf's (advent, christmas, lent, holy-week, easter, pentecost, ordinary). */
export function churchYear(date = new Date(), override = "") {
  if (PICKED[override]) return { id: override === "pascha" ? "easter" : override, pascha: override === "pascha", picked: true, ...PICKED[override] };
  const w = seasonOf(date);
  return { id: w.id, name: w.name, hex: w.hex, pascha: byzantineSeasonOf(date).id === "pascha", picked: false };
}

/** The season names a hymn's `seasons` list uses. */
export const seasonTags = (cy) => [cy.id, ...(cy.pascha ? ["pascha"] : [])];
