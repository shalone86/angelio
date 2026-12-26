// The pictures inside Grammar's lessons: Angelio's own voxel drawings, in place of emoji (which look different on every
// device). The lessons still say which one by its emoji; icons.js swaps it as it comes on the page.
// Drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  "🐣": "chick", "🦊": "fox", "🦉": "owl", "🦅": "eagle", "🦁": "lion", "🔺": "noun-verb", "🔷": "adjective", "🟪": "pronoun", "🟠": "adverb", "🟢": "preposition", "🌸": "conjunction", "🧩": "puzzle", "🔠": "capital", "👉": "pointing-hand", "🛑": "traffic-light", "👤": "boy", "🐾": "footprints", "🍎": "apple", "🙋": "girl2", "🌟": "shining-star", "🚂": "train", "🏛️": "temple", "✂️": "scissors", "🔀": "butterfly", "⏳": "hourglass", "🐭": "mouse", "⚖️": "scale", "📢": "trumpet", "🎭": "theater-masks", "🔔": "bell", "🎒": "school-bag", "🏃": "girl-run", "🚶": "boy-walk", "🏷️": "name-tag", "✏️": "pencil", "🔍": "magnifying-glass", "🏆": "trophy", "🏗️": "crane", "🐕": "dog", "🤝": "friends", "👥": "friends", "🔗": "chain-links", "📏": "ruler", "📅": "calendar", "✉️": "envelope", "📝": "page", "🏅": "medal", "📬": "mailbox", "📐": "sentence-blocks", "👑": "crown", "🚧": "road-barrier", "🌉": "bridge", "👂": "ear", "🐢": "turtle", "🏁": "target", "🕰️": "tall-clock", "🧠": "think", "🧦": "socks", "✋": "hand", "📚": "books", "👧": "girl", "⚽": "ball", "❓": "question", "🌅": "sunrise", "🌙": "moon", "☀️": "sun", "⏪": "back", "👀": "songbird", "👋": "cottage", "🪑": "chair", "🧁": "cake", "🎁": "present", "🎯": "target", "🍓": "strawberry", "🏔️": "mountain", "⭐": "star", "🧱": "bricks", "🎲": "dice",
};
/** A picture file as HTML, sized by font-size like the emoji it stands for. */
export const thing = (file) => `<img class="thing" src="things/${file}.webp" alt="" width="256" height="256" draggable="false">`;
/** Lessons named by a mark that is also used in sentences (▲ ●) or on a button (💬), so only the lesson's own picture changes. */
const LESSON_PICS = { "▲": "noun", "●": "verb", "💬": "bubble" };
export const lessonPic = (emoji) => (LESSON_PICS[emoji] ? thing(LESSON_PICS[emoji]) : emoji);
/** Who hosts each grade: its picture and its recorded voice (host-voice.js). */
export const HOSTS = { 1: "penguin", 2: "parrot", 3: "deer", 4: "wolf", 5: "swan" };
export const hostPic = (grade) => thing(`host-${HOSTS[grade] ?? HOSTS[1]}`).replace("<img", "<img data-host");
/** Every picture file in things/. */
export const FILES = [...new Set([...Object.values(THING_PICS), ...Object.values(LESSON_PICS), ...Object.values(HOSTS).map((h) => `host-${h}`)])];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = `things/${n}.webp`; }
