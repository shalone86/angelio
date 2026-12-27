// The pictures inside the questions and cards: Angelio's own voxel drawings, in place of emoji (which look different on
// every device). The questions still say which one by its emoji. Drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  "🐘": "elephant", "🫙": "jar", "🚪": "door", "🪟": "window", "📺": "tv", "🪁": "kite", "⚽": "ball", "✂️": "scissors", "🧲": "magnet",
  "⚖️": "scale", "🎨": "palette", "🧩": "puzzle", "🎯": "target", "🌈": "rainbow", "🤔": "think", "🍎": "apple", "🌸": "flower", "🍪": "cookie", "🍕": "pizza",
  "🥚": "egg", "⛺": "tent", "🕰️": "clock", "🎁": "gift", "⭐": "star", "❤️": "heart", "🦆": "duck", "🐟": "fish", "🚗": "car", "🐝": "bee", "🌲": "tree",
  "🐣": "chick", "🧺": "basket", "🌉": "bridge", "🔷": "shapes", "🔟": "ten", "🔢": "numbers", "🟰": "equals", "🔀": "mix", "🔁": "pattern", "🎶": "pattern-long",
  "🟦": "block-blue", "🟨": "block-yellow", // the snap blocks to count (.blk in css/app.css)
};
/** The picture as HTML, sized by font-size like the emoji it stands for. */
export const pic = (emoji) => (THING_PICS[emoji] ? `<img class="thing" src="things/${THING_PICS[emoji]}.webp" alt="" width="256" height="256" draggable="false">` : emoji);
const img = (cls, file, more = "") => `<img class="${cls}" src="things/${file}.webp" alt="" draggable="false"${more}>`;
/** One shape in a question: { shape, color, rot, scale } → his cube drawing of it. */
export const shapePic = (it) => img("shp", `${it.shape}-${it.color}`, it.rot || (it.scale ?? 1) !== 1 ? ` style="transform:rotate(${it.rot ?? 0}deg) scale(${it.scale ?? 1})"` : "");
/** A pencil or a snake, s = 1 (long), 0.6 or 0.35: just as thick, so the longer one really is longer. */
export const longPic = (what, s) => img("long-pic", `${what}-${Math.round(s * 100)}`, ` style="width:${Math.round(s * 100)}%"`);
/** A sorting basket: in a color when that's what goes in it, else the plain one. */
export const basketPic = (color) => img("thing", color ? `basket-${color}` : "basket");
/** Who hosts each topic: every topic has its own animal (and, once they're recorded, its own voice). */
export const HOSTS = { numbers: "Bear", shapes: "Cat", colors: "Bunny", patterns: "Songbird", compare: "Elephant", twenty: "Sheep", estimate: "Squirrel" };
export const hostPic = (topic) => img("thing", `host-${HOSTS[topic] ? topic : "numbers"}`).replace("<img", "<img data-host");
const CORNER = new Set(["🧲", "✂️", "⚖️", "🧩", "🎯"]); // the others are in the example already
/** A "How it works" card: the topic's host tells it, and its picture sits in the example's corner (a magnet isn't the host). */
export const withPic = (card, topic) => card && { ...card, emoji: hostPic(topic), exampleHtml: (!CORNER.has(card.emoji) ? "" : `<span class="card-pic" aria-hidden="true">${pic(card.emoji)}</span>`) + card.exampleHtml };
const ANSWERS = ["circle", "square", "triangle", "rectangle", "star", "heart", "oval", "diamond"].flatMap((s) => ["red", "blue", "yellow", "green", "orange", "purple"].map((c) => `${s}-${c}`));
/** Every picture file in things/. */
export const FILES = [...new Set([...Object.values(THING_PICS), ...ANSWERS, ...["red", "blue", "yellow", "green", "orange", "purple"].map((c) => `basket-${c}`), ...["pencil", "snake"].flatMap((w) => [100, 60, 35].map((p) => `${w}-${p}`)), ...Object.keys(HOSTS).map((t) => `host-${t}`)])];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = `things/${n}.webp`; }
