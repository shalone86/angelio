// The pictures of Letters, Read, Spell and Write, which ask about many of the same words. word-pics.txt has a line for each
// emoji in their lessons: the emoji, its picture's name, and the picture in draw.mjs's one-line words.
//   node tools/front-pics/word-pics.mjs   writes each app's js/things.js with only the ones it uses, and says what has none
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
export const WORD_APPS = ["letters", "read", "spell", "write"];
/** Where one app's word asks for a different drawing: these teach "mop" with the broom's emoji, and Spell's bag holds a lunch. */
const OWN = { letters: { "🧹": ["mop", "mop~-10"] }, read: { "🧹": ["mop", "mop~-10"] }, spell: { "🧹": ["mop", "mop~-10"], "👜": ["lunch", "lunch-bag"] } };
const LINES = fs.readFileSync(path.join(HERE, "word-pics.txt"), "utf8").trim().split("\n").map((l) => { const [e, name, ...spec] = l.split(" "); return [e, name, spec.join(" ")]; });
/** Plain icons and stickers, not pictures of words. */
export const NOT_WORDS = ["🔊", "▶", "◀", "↩", "✔", "💾", "⬅️", "➡️", "✅", "❌", "🔁", "↔"];
const FIND = /[0-9]\ufe0f\u20e3|\p{Extended_Pictographic}\ufe0f?(?:\u200d\p{Extended_Pictographic}\ufe0f?)*/gu;
/** The emoji in an app's own files (not its sticker prizes). */
export function emojiIn(app) {
  const d = path.join(ROOT, `apps/${app}/public/js`), all = new Set();
  for (const f of fs.readdirSync(d)) if (f.endsWith(".js") && !/sticker|^things|^icons/.test(f)) for (const line of fs.readFileSync(path.join(d, f), "utf8").split("\n")) if (!/^\s*(\/\/|\*|\/\*)/.test(line)) for (const m of line.matchAll(FIND)) all.add(m[0]);
  return all;
}
const picsOf = (app) => { const used = emojiIn(app); return LINES.filter(([e]) => used.has(e)).map(([e, name, spec]) => [e, ...(OWN[app]?.[e] ?? [name, spec])]); };
/** For question-list.mjs: { app: { name: spec } }. */
export const WORD_HOSTS = { letters: ["alligator", "koala"], read: ["turtle", "unicorn", "dragon", "flamingo", "whale"], spell: ["clown-fish", "seal", "raccoon", "tiger", "gorilla"], write: ["ladybug", "crab", "peacock", "polar-bear", "crow"] };
export const WORD_QUESTIONS = Object.fromEntries(WORD_APPS.map((a) => [a, { ...Object.fromEntries(picsOf(a).map(([, name, spec]) => [name, spec])), ...Object.fromEntries(WORD_HOSTS[a].map((x) => [`host-${x}`, `${x}~-28`])) }]));

if (import.meta.url === `file://${process.argv[1]}`) for (const app of WORD_APPS) {
  const pics = picsOf(app), have = new Set(LINES.map(([e]) => e)), f = path.join(ROOT, `apps/${app}/public/js/things.js`), old = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "", mark = "// ---- the rest is written by hand\n";
  const rest = old.includes(mark) ? old.slice(old.indexOf(mark) + mark.length) : `/** A picture file as HTML, sized by font-size like the emoji it stands for. */
export const thing = (file) => \`<img class="thing" src="things/\${file}.webp" alt="" width="256" height="256" draggable="false">\`;
/** Every picture file in things/. */
export const FILES = [...new Set(Object.values(THING_PICS))];
/** Fetch them all early, so none pops in late in the middle of a question. */
export function loadThings() { for (const n of FILES) new Image().src = \`things/\${n}.webp\`; }
`;
  fs.writeFileSync(f, `// The pictures inside the lessons: Angelio's own voxel drawings, in place of emoji (which look different on every device).
// The lessons still say which one by its emoji; icons.js swaps it as it comes on the page. This list is written by
// tools/front-pics/word-pics.mjs from word-pics.txt, and drawn by tools/front-pics/questions.mjs into things/.
export const THING_PICS = {
  ${pics.map(([e, n]) => `"${e}": "${n}"`).join(", ")},
};
${mark}${rest}`);
  const sw = path.join(ROOT, `apps/${app}/public/sw.js`), keep = [...new Set(pics.map((p) => p[1]))].sort(), list = [`  "js/things.js", "js/icons.js",`]; // so they work offline
  for (let i = 0; i < keep.length; i += 8) list.push(`  ${keep.slice(i, i + 8).map((n) => `"things/${n}.webp",`).join(" ")}`);
  const top = "  // The lessons' pictures (tools/front-pics/word-pics.mjs writes this list).\n", end = "  // (end of the lessons' pictures)\n", src = fs.readFileSync(sw, "utf8"), i = src.indexOf(top), at = i < 0 ? src.indexOf("  // The front page's pictures") : i;
  fs.writeFileSync(sw, src.slice(0, at) + top + list.join("\n") + "\n" + end + src.slice(i < 0 ? at : src.indexOf(end) + end.length));
  const dir = path.join(ROOT, `apps/${app}/public/things`); if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (!keep.includes(f.slice(0, -5)) && !f.startsWith("host-")) fs.unlinkSync(path.join(dir, f)); // pictures no lesson uses any more
  console.log(app, pics.length, "words,", new Set(pics.map((p) => p[1])).size, "pictures; no picture:", [...emojiIn(app)].filter((e) => !have.has(e) && !NOT_WORDS.includes(e)).join(" ") || "none");
}
