// Play rules for the diorama (pure, no DOM): what may stand on what (two levels), who may hold what,
// and the emoji a figure can "say". Every "no" comes with a gentle line to read aloud.
import { pieceById } from "./catalog.js";
import { animalVariantById } from "./animals.js";

/** Holy things: never under anyone and never on top of anything (his answer: these four). */
export const HOLY = new Set(["prop-altar", "prop-monstrance", "prop-lamp", "prop-candle-rack"]);
/** Too big to ever go on top. */
const BIG = new Set(["prop-pine", "prop-apple-tree", "prop-bell-tower", "prop-well", "prop-wagon", "prop-altar", "prop-flowers", "prop-pew",
  "prop-stone-spire", "prop-clock-tower", "prop-eastern-belfry", "prop-night-tower", "prop-church-bell", "prop-semantron", "prop-town-house"]);
const SMALL_KINDS = new Set(["sheep", "dog", "cat", "rabbit", "chicken", "duck", "mouse"]);

export const animalKind = (piece) => (piece?.animal ? animalVariantById(piece.animal)?.kind ?? null : null);
export const isPerson = (piece) => piece?.category === "people" || piece?.category === "clergy";
export const isClergy = (piece) => piece?.category === "clergy";
export const isAnimal = (piece) => !!animalKind(piece);
export const isSmallAnimal = (piece) => SMALL_KINDS.has(animalKind(piece));
const asPiece = (p) => (typeof p === "string" ? pieceById(p) : p);

// What each kind of bottom carries, and how high its top sits (a share of its height, or a height when it has none).
const CARRIERS = [
  { test: (p) => p.id === "prop-pew", seat: 0.42, fallback: 3, sit: true, takes: (t) => isPerson(t) || isSmallAnimal(t) || isEveryday(t),
    no: (t) => `The Oak Pew is for people and small animals. Try a person on the pew!` },
  { test: (p) => animalKind(p) === "horse", seat: 0.62, fallback: 7.5, sit: true, takes: (t) => isPerson(t) || isSmallAnimal(t) || animalKind(t) === "horse",
    no: () => "A horse can carry a person or a small animal. Try a person on the horse!" },
  { test: (p) => animalKind(p) === "cow", seat: 0.62, fallback: 7.5, sit: true, takes: (t) => isPerson(t) || isSmallAnimal(t),
    no: () => "A cow can carry a person or a small animal. Try a person on the cow!" },
  { test: (p) => p.id === "prop-wagon", seat: 0.5, fallback: 5, sit: true, takes: (t) => isPerson(t) || isAnimal(t) || isEveryday(t),
    no: () => "The wagon carries people and animals. Try a lamb in the wagon!" },
  { test: (p) => p.id === "prop-bell-tower", seat: 1, fallback: 16, sit: false, takes: (t) => isPerson(t),
    no: () => "Only people can stand on the Bell Arch. Try a person on top!" },
  { test: (p) => p.id === "prop-well", seat: 1, fallback: 6, sit: false, takes: (t) => isPerson(t),
    no: () => "Only people can stand on the Stone Well. Try a person on top!" },
];
const carrierOf = (piece) => CARRIERS.find((c) => c.test(piece)) ?? null;

/** Can `top` go on `bottom`? { ok, say?, sit?, seat?, fallback? }. `bottomHasTop`: something is already on it. */
export function canStack(bottomIn, topIn, { bottomIsTop = false, bottomHasTop = false, topHasTop = false } = {}) {
  const bottom = asPiece(bottomIn), top = asPiece(topIn);
  if (!bottom || !top) return { ok: false, say: "Tap an empty square!" };
  if (HOLY.has(bottom.id)) return { ok: false, say: `Nothing goes on the ${bottom.name}. It's holy! Try the Oak Pew.` };
  if (HOLY.has(top.id)) return { ok: false, say: `The ${top.name} stays on the floor. It's holy!` };
  if (isPerson(bottom)) {
    return carrierOf(top) ? { ok: false, say: `The ${top.name} can't go on a person. Try a person on the ${top.name}!` }
      : { ok: false, say: "Nothing goes on a person's head. Try the Oak Pew!" };
  }
  if (bottomIsTop || topHasTop) return { ok: false, say: "Only two can stack. Try an empty square!" };
  if (BIG.has(top.id)) return { ok: false, say: `The ${top.name} is too big to go on top. Try a person on the ${bottom.name}!` };
  const c = carrierOf(bottom);
  if (!c) return { ok: false, say: `Nothing can go on the ${bottom.name}. Try the Oak Pew or the wagon!` };
  if (!c.takes(top)) return { ok: false, say: c.no(top) };
  if (bottomHasTop) return { ok: false, say: `Someone is already on the ${bottom.name}. Try an empty square!` };
  return { ok: true, sit: c.sit && isPerson(top), seat: c.seat, fallback: c.fallback };
}

/** How high a top sits on its bottom, in scene units. `bounds` is the bottom's drawn size, when known. */
export function seatHeight(bottomIn, bounds = null) {
  const c = carrierOf(asPiece(bottomIn));
  if (!c) return 0;
  return bounds?.h ? bounds.h * c.seat : c.fallback;
}

// ── Held items ──
// everyday: anyone; liturgical: servers and clergy; holy: priests (and St. Clare, if saints come to the diorama).
const ITEM_KIND = { taper: "everyday", votive: "everyday", basket: "everyday", bouquet: "everyday", bread: "everyday",
  cross: "liturgical", censer: "liturgical", ripidion: "liturgical" };
/** How big an item looks in the hands, as a share of the holder's height. */
const HOLD_SIZE = { taper: 0.45, votive: 0.2, basket: 0.28, bouquet: 0.3, bread: 0.2, cross: 0.95, censer: 0.42, ripidion: 0.9,
  "prop-lantern": 0.32, "prop-dove": 0.3, animal: 0.38, "prop-monstrance": 0.42 };

export function holdKind(pieceIn) {
  const p = asPiece(pieceIn);
  if (!p) return null;
  if (p.item) return ITEM_KIND[p.item] ?? "everyday";
  if (p.id === "prop-lantern" || p.id === "prop-dove" || isSmallAnimal(p)) return "everyday";
  if (p.id === "prop-monstrance") return "holy";
  return null; // too big
}
const isEveryday = (p) => holdKind(p) === "everyday" && !isAnimal(p);
export const isHoldable = (p) => !!holdKind(p);
export function holdSize(pieceIn) {
  const p = asPiece(pieceIn);
  if (!p) return 0.3;
  return HOLD_SIZE[p.item] ?? HOLD_SIZE[p.id] ?? (isAnimal(p) ? HOLD_SIZE.animal : 0.3);
}

/** Can `holder` hold `item`? { ok, say? } */
export function canHold(holderIn, itemIn) {
  const holder = asPiece(holderIn), item = asPiece(itemIn);
  if (!holder || !item || !isPerson(holder)) return { ok: false, say: "Give it to a person!" };
  const kind = holdKind(item);
  if (!kind) return { ok: false, say: "That's too big to carry. Try the lantern!" };
  if (kind === "holy" && !holder.holdsHoly) return { ok: false, say: `Only a priest holds the ${item.name}. Try the Sunday Priest!` };
  if (kind === "liturgical" && !isClergy(holder)) return { ok: false, say: `Only servers and priests carry the ${item.name}. Try the Cross Server!` };
  return { ok: true };
}

// ── Emoji bubbles: 12 emoji from before 2019 (old tablets show them), each with a word to read aloud ──
export const EMOJI = [
  { e: "👋", word: "Hello!" }, { e: "❤️", word: "I love you!" }, { e: "❓", word: "Hmm?" }, { e: "🙏", word: "Let's pray." },
  { e: "🎵", word: "La la la!" }, { e: "💤", word: "Sleepy…" }, { e: "😀", word: "Hooray!" }, { e: "😢", word: "Oh no!" },
  { e: "👍", word: "Good job!" }, { e: "🍞", word: "Yum, bread!" }, { e: "🔔", word: "Ding dong!" }, { e: "⭐", word: "Wow!" },
];
export const emojiWord = (e) => EMOJI.find((x) => x.e === e)?.word ?? null;
/** People and animals can talk; props can't. */
export const canTalk = (pieceIn) => { const p = asPiece(pieceIn); return isPerson(p) || isAnimal(p); };

// ── Herd ribbon: 20 of one animal kind on one stage earns a free Mystery Box, once per kind ──
export const RIBBON_COUNT = 20;
/** Animal kinds on one stage with at least 20, as [{ kind, n }]. */
export function herdsOf(items = []) {
  const n = {};
  for (const it of items) {
    const k = animalKind(pieceById(it.id));
    if (k) n[k] = (n[k] ?? 0) + 1;
  }
  return Object.entries(n).filter(([, c]) => c >= RIBBON_COUNT).map(([kind, c]) => ({ kind, n: c }));
}

/** Tapping a figure while placing or moving another: a person takes something small into their hands; anything else
 *  tries to stack. { ok, action: "hold" | "stack", say?, sit? } */
export function dropOnto(bottomIn, topIn, ctx = {}) {
  const bottom = asPiece(bottomIn), top = asPiece(topIn);
  if (isPerson(bottom) && isHoldable(top)) return { ...canHold(bottom, top), action: "hold" };
  if (isPerson(bottom) && !carrierOf(top)) return { ok: false, action: "hold", say: "That's too big to carry. Try the lantern!" };
  return { ...canStack(bottom, top, ctx), action: "stack" };
}
