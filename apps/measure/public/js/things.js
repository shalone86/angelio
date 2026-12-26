// The pictures inside Measure's questions and cards: Angelio's own voxel drawings, in place of emoji (which look different
// on every device). The lessons still say which one by its emoji; icons.js swaps it as it comes on the page.
// Drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  "📏": "ruler", "✏️": "pencil", "⚽": "ball", "⭐": "star", "🍎": "apple", "🪶": "feather", "🥪": "sandwich", "📘": "book", "🎨": "palette", "⚖️": "scale", "🐣": "chick", "⏱️": "stopwatch", "🍍": "pineapple", "🚪": "door", "🐞": "ladybug", "📚": "books", "🛒": "shopping-cart", "📊": "bar-graph", "📐": "tools", "🚀": "rocket", "📎": "paperclip", "🍬": "candy", "🍞": "bread", "🚶": "child", "🛋️": "couch", "🍉": "watermelon", "🍓": "strawberry", "🐘": "elephant", "🐭": "mouse", "🎈": "balloon", "🎂": "cake", "🎪": "circus-tent", "🚗": "car", "🪁": "kite", "🏫": "school", "🚌": "bus", "🪙": "coin", "💰": "purse", "🕐": "clock-one", "🕰️": "tall-clock", "📅": "calendar", "🔎": "magnifying-glass", "💵": "dollar", "⏰": "alarm-clock", "👣": "footprints", "🔢": "numbers", "🧾": "receipt", "✖️": "line-plot", "🧪": "measuring-cup", "🟩": "squares", "🔄": "units", "🔁": "jug-and-cup", "🗓️": "schedule", "📉": "bars-down", "➕": "plus", "📈": "bars-up", "🎯": "target", "📍": "pin", "🍪": "cookie", "🧠": "think", "☀️": "sun", "🌙": "moon", "🧭": "compass",
};
/** A picture file as HTML, sized by font-size like the emoji it stands for. */
export const thing = (file) => `<img class="thing" src="things/${file}.webp" alt="" width="256" height="256" draggable="false">`;
/** Who hosts each grade: its picture and its recorded voice (host-voice.js). */
export const HOSTS = { 1: "mouse", 2: "donkey", 3: "goose", 4: "pig" };
export const hostPic = (grade) => thing(`host-${HOSTS[grade] ?? HOSTS[1]}`).replace("<img", "<img data-host");
/** Every picture file in things/. */
export const FILES = [...new Set([...Object.values(THING_PICS), ...Object.values(HOSTS).map((h) => `host-${h}`)])];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = `things/${n}.webp`; }
