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
/** Who hosts each grade: its picture and its recorded voice (host-voice.js). */
export const HOSTS = { 1: "chick", 2: "fox", 3: "owl", 4: "eagle", 5: "lion" };
/** A "How it works" card: the grade's host tells it, and its picture sits in the example's corner. */
export const withHost = (card, grade) => card && { ...card, emoji: hostPic(grade), exampleHtml: `<span class="card-pic" aria-hidden="true">${card.emoji}</span>${card.exampleHtml ?? ""}` };
export const hostPic = (grade) => thing(`host-${HOSTS[grade] ?? HOSTS[1]}`).replace("<img", "<img data-host");
/** Every picture file in things/. */
export const FILES = [...new Set([...Object.values(THING_PICS), ...["brownies"], ...Object.values(HOSTS).map((h) => `host-${h}`)])];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = `things/${n}.webp`; }
