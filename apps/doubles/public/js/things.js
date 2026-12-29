// The pictures inside Doubles's questions and cards: Angelio's own voxel drawings, in place of emoji (which look different
// on every device). The lessons still say which one by its emoji; icons.js swaps it as it comes on the page.
// Drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  "🪞": "mirror", "🍪": "cookie", "🧺": "basket", "📦": "box", "🍽️": "place-setting", "🍫": "chocolate", "🌟": "shining-star", "🐸": "frog", "🦋": "butterfly", "✂️": "scissors", "🚀": "rocket", "🔺": "triangle", "🐞": "ladybug", "🔍": "magnifying-glass", "🪺": "nest", "🧩": "puzzle", "🏆": "trophy", "🧠": "think", "🚐": "bus", "🎁": "present", "🔑": "key", "🚚": "truck", "🍬": "candy", "📿": "rosary", "🟦": "squares-blue", "⚡": "lightning", "🔟": "ten", "🧮": "abacus", "🐻": "bear", "🦅": "eagle", "🧱": "bricks", "🟧": "squares-orange", "🏰": "castle", "🎯": "target", "📝": "page", "🎢": "slide", "🥞": "pancakes", "👑": "crown", "🕯️": "candle", "🃏": "holy-card", "🍎": "apple", "🎶": "music", "🍇": "grapes", "📚": "books", "🎀": "ribbon", "⚽": "ball", "🎃": "pumpkin", "✏️": "pencil", "🦊": "fox", "🦉": "owl", "🍓": "strawberry", "🕳️": "zero", "🍀": "shamrock", "🎲": "dice", "🌈": "rainbow", "🐙": "octopus", "🎳": "bowling", "🕛": "clock-twelve", "➕": "plus", "➖": "minus", "📖": "book",
};
/** A picture file as HTML, sized by font-size like the emoji it stands for. */
export const thing = (file) => `<img class="thing" src="things/${file}.webp" alt="" width="256" height="256" draggable="false">`;
/** Who hosts each grade: its picture and its recorded voice (host-voice.js). */
export const HOSTS = { 1: "frog", 2: "dog", 3: "cow", 4: "goat", 5: "octopus" };
export const hostPic = (grade) => thing(`host-${HOSTS[grade] ?? HOSTS[1]}`).replace("<img", "<img data-host");
/** Every picture file in things/. */
export const FILES = [...new Set([...Object.values(THING_PICS), ...Object.values(HOSTS).map((h) => `host-${h}`)])];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = `things/${n}.webp`; }
