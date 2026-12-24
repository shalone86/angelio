// The pictures inside the questions and cards: Angelio's own voxel drawings, in place of emoji (which look different on
// every device). The questions still say which one by its emoji. Drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  "🐻": "bear", "🐘": "elephant", "🫙": "jar", "🚪": "door", "🪟": "window", "📺": "tv", "🪁": "kite", "⚽": "ball", "✂️": "scissors", "🧲": "magnet",
  "⚖️": "scale", "🎨": "palette", "🧩": "puzzle", "🎯": "target", "🌈": "rainbow", "🤔": "think", "🍎": "apple", "🌸": "flower", "🍪": "cookie", "🍕": "pizza",
  "🥚": "egg", "⛺": "tent", "🕰️": "clock", "🎁": "gift", "⭐": "star", "❤️": "heart", "🦆": "duck", "🐟": "fish", "🚗": "car", "🐝": "bee", "🌲": "tree",
  "🐣": "chick", "🧺": "basket", "🌉": "bridge", "🔷": "shapes", "🔟": "ten", "🔢": "numbers", "🟰": "equals", "🔀": "mix", "🔁": "pattern", "🎶": "pattern-long",
  "🟦": "block-blue", "🟨": "block-yellow", // the snap blocks to count (.blk in css/app.css)
};
/** The picture as HTML, sized by font-size like the emoji it stands for. */
export const pic = (emoji) => (THING_PICS[emoji] ? `<img class="thing" src="things/${THING_PICS[emoji]}.webp" alt="" width="256" height="256" draggable="false">` : emoji);
/** A "How it works" card with its picture instead of its emoji. */
export const withPic = (card) => card && { ...card, emoji: pic(card.emoji) };
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of Object.values(THING_PICS)) new Image().src = `things/${n}.webp`; }
