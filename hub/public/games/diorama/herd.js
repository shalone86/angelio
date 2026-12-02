// Herd fun for the diorama (pure, no DOM): copies of one piece hop together, and big groups get counted aloud.
import { animalVariantById } from "./animals.js";

const KIND_WORDS = {
  cat: ["cat", "cats"], chicken: ["chicken", "chickens"], cow: ["cow", "cows"], dog: ["dog", "dogs"],
  duck: ["duck", "ducks"], goat: ["goat", "goats"], goose: ["goose", "geese"], horse: ["horse", "horses"],
  pig: ["pig", "pigs"], rabbit: ["rabbit", "rabbits"], sheep: ["sheep", "sheep"], mouse: ["mouse", "mice"],
};
const regularPlural = (w) => /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : /(s|x|z|ch|sh)$/.test(w) ? w + "es" : w + "s";

/** What to call one / many of a piece: a piece's own `plural`, else its animal kind (goose to geese), else the name pluralised. */
export function pieceWords(piece) {
  if (!piece) return ["figure", "figures"];
  const kind = piece.kind ?? animalVariantById(piece.animal)?.kind;
  if (KIND_WORDS[kind]) return KIND_WORDS[kind];
  const one = String(piece.name || "figure").toLowerCase();
  return [one, piece.plural ? String(piece.plural).toLowerCase() : regularPlural(one)];
}

/** Every placed item that is a copy of the same piece as `uid` (same piece id only), the tapped one first. */
export function herdOf(items, uid) {
  const me = (items ?? []).find((x) => x.uid === uid);
  if (!me) return [];
  return [me, ...items.filter((x) => x.id === me.id && x.uid !== uid)];
}

/** Saying the count at 3, 5, 10, 15, 20, ... so it is not said on every single placement. */
export const isCountMilestone = (n) => n === 3 || n === 5 || (n >= 10 && n % 5 === 0);

const PLACE_LINES = [
  (n, w) => `You have ${n} ${w}!`,
  (n, w) => `Look, ${n} ${w}!`,
  (n, w) => `That's a herd of ${n} ${w}!`,
];
const TAP_LINES = [(n, w) => `${n} ${w} hop!`, (n, w) => `Wow, ${n} ${w} hopping!`];
const pickFrom = (list, pick) => list[Math.min(list.length - 1, Math.floor(pick * list.length))];

/** The line to read when a piece is placed (null unless the new count is a milestone). `pick` is a 0..1 random. */
export function countLine(n, piece, pick = Math.random()) {
  return isCountMilestone(n) ? pickFrom(PLACE_LINES, pick)(n, pieceWords(piece)[1]) : null;
}

/** The line when the group is tapped (null under 3). */
export function groupTapLine(n, piece, pick = Math.random()) {
  return n >= 3 ? pickFrom(TAP_LINES, pick)(n, pieceWords(piece)[1]) : null;
}

/** Delays (ms) for a ripple: the tapped one at 0, each next copy 30-60 ms after the one before. */
export function staggerDelays(count, rng = Math.random) {
  const out = []; let t = 0;
  for (let i = 0; i < count; i++) { out.push(Math.round(t)); t += 30 + rng() * 30; }
  return out;
}
