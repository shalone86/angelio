// The pictures inside Regroup's lessons: Angelio's own voxel drawings, in place of emoji (which look different on every
// device). The lessons still say which one by its emoji; icons.js swaps it as it comes on the page.
// Drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  "🐸": "frog", "🦊": "fox", "🐳": "whale", "🚀": "rocket", "🪙": "coin", "🔀": "plus-minus", "👋": "hand", "🌤️": "sun-cloud", "🤔": "think", "📍": "pin", "🕵️": "puzzle", "🔍": "magnifying-glass", "📖": "book", "🏆": "trophy", "➕": "plus", "➖": "minus", "🐢": "turtle", "🦉": "owl", "👟": "boots", "🐊": "greater-less", "🔟": "ten", "⚖️": "scale", "🦘": "rabbit", "🐘": "elephant", "🎯": "target", "🎉": "balloon", "🔢": "numbers", "🎲": "dice", "📅": "calendar", "🌟": "shining-star",
};
/** A picture file as HTML, sized by font-size like the emoji it stands for. */
export const thing = (file) => `<img class="thing" src="things/${file}.webp" alt="" width="256" height="256" draggable="false">`;
/** Who hosts each grade: its picture and its recorded voice (host-voice.js). */
export const HOSTS = { 1: "monkey", 2: "otter", 3: "panda", 4: "zebra", 5: "dolphin" };
export const hostPic = (grade) => thing(`host-${HOSTS[grade] ?? HOSTS[1]}`).replace("<img", "<img data-host");
/** Every picture file in things/. */
export const FILES = [...new Set([...Object.values(THING_PICS), ...Object.values(HOSTS).map((h) => `host-${h}`)])];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = `things/${n}.webp`; }
