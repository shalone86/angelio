// The pictures inside Fraction Feast's questions and cards: Angelio's own voxel drawings, in place of emoji (which look different
// on every device). The lessons still say which one by its emoji; icons.js swaps it as it comes on the page.
// Drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  "🍕": "pizza", "🥧": "pie", "🎈": "balloon", "🍞": "bread", "🎨": "palette", "🍰": "cake-slice", "🔢": "numbers", "📏": "ruler", "🟰": "equals", "🍩": "donut",
  "⚖️": "scale", "✖️": "times", "➕": "plus", "➖": "minus", "➗": "divide", "🧩": "puzzle", "🔁": "again", "💯": "hundred", "🥛": "milk", "🥖": "loaf",
  "🟩": "squares", "🍪": "cookie", "🍫": "chocolate", "🥤": "smoothie", "📖": "book", "🥞": "pancakes", "🎂": "cake", "🌻": "sunflower", "🥪": "sandwich", "🎀": "ribbon",
  "🥨": "granola", "✂️": "scissors",
};
/** A picture file as HTML, sized by font-size like the emoji it stands for. */
export const thing = (file) => `<img class="thing" src="things/${file}.webp" alt="" width="256" height="256" draggable="false">`;
/** Every picture file in things/. */
export const FILES = [...new Set([...Object.values(THING_PICS), ...["brownies"]])];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = `things/${n}.webp`; }
