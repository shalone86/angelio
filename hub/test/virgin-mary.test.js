// His rule (Dec 24, 2026): everywhere on the site she is "the Virgin Mary" or "the Mother of Jesus", never just "Mary".
// This reads what children and parents see or hear: the pages, the games' words, the reading, the stickers and the lessons.
// Exact quotes, prayers and hymn words keep their own words; so do other people called Mary (KEEP below says which and why).
// Not checked: comments, his notes to us, the voices (made from the lessons), and Watch & Sing's library (a nightly copy of the Studio's).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "../..");
// "Virgin Mary", "Hail Mary", "Holy Mary", "Immaculate Mary", "St. Mary's Church" and Mary Magdalene are fine as they are.
const PLAIN = /(?<!\b(?:Virgin|Hail|Holy|Immaculate|St\.|Saint) )\bMary\b(?! Magdalene| of Bethany)/;
const KEEP = [
  ["little lamb followed Mary", "the nursery rhyme"],
  ["Mary is a helpful girl", "an ordinary girl in a reading"], ['"title": "Kind Mary"', "the same girl"],
  ['["ar", "Mary"]', "a spelling of the sound in 'hair'"],
  ["who what Jesus Mary Joseph Amen", "the list of single words readers know by sight"],
  ["say: Mary is truly Mother of God", "Catechism 509, exact words"], ["say: Mary is Mother of God and our mother", "Catechism 2677, exact words"],
  ["a man said her", "Mary Magdalene at the tomb (John 20:16)"], ["name. Mary! And she knew", "Mary Magdalene at the tomb (John 20:16)"],
  ["her sister, who was named Mary", "Martha's sister"],
  ["the other is Mary, the Mother of God, holding", "his own recording (Inside a Byzantine Church): change it when he records it again"],
  ["Mary always shows us the way to her Son", "his own recording (Inside a Byzantine Church): change it when he records it again"],
  ['voices: { "Mary": jesus }', "Jesus says her name to Mary Magdalene"],
  ['apart: ["Mary!", "Some women"]', "Jesus says her name to Mary Magdalene"],
  ['At the moment Jesus says \\"Mary!\\"', "Mary Magdalene at the tomb (John 20:16), in Try It Together"],
  ['When Jesus says \\"Mary!\\"', "Mary Magdalene at the tomb (John 20:16), in Try It Together"],
  ['wait: { "Mary!": 0.6 }', "the quiet before he says it"],
  ['{ at: "Mary! And", jesus-g', "the cue for his smile, as he says Mary Magdalene's name"],
  ['fixed: "Mary\'s" }', "St. Mary's Church, one word a tile"],
  ['"a pew", "Mary\'s statue"', "a name only our own checks print"],
];
const kept = (line) => KEEP.some(([words]) => line.includes(words));

function walk(dir, ok, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, ok, out);
    else if (ok.test(f)) out.push(f);
  }
  return out;
}
/** A script's or page's lines without their comments (a "//" after a space or at the start; https:// stays). */
const code = (t) => t.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, "")).split("\n").map((l) => l.replace(/(^|\s)\/\/.*$/, ""));
/** A lesson's lines children see or hear: no comments, no quotations with their sources, no notes to us. */
function lessonLines(t) {
  const lines = t.split("\n").map((l) => (/^\s*#/.test(l) ? "" : l.replace(/\s#\s.*$/, "")));
  let from = 0;
  for (let i = 0; i <= lines.length; i++) { // a section with `quote:` says exact words
    if (i < lines.length && !/^\s*- id: /.test(lines[i])) continue;
    if (lines.slice(from, i).some((l) => /^\s+quote: \{/.test(l))) for (let k = from, say = false; k < i; k++) {
      if (/^ {2}(- |  )[\w-]+: ?/.test(lines[k])) say = /^\s+say: /.test(lines[k]);
      if (say) lines[k] = "";
    }
    from = i;
  }
  return lines.map((l) => (/\bcite: |^\s*-? *note: |\bnote: "|label: "?(Catechism|Vatican News|Franciscan|USCCB)/.test(l) ? "" : l));
}
export function plainMary(file, text) {
  const lines = file.endsWith(".yml") ? lessonLines(text) : /\.(js|html)$/.test(file) ? code(text) : text.split("\n");
  return lines.flatMap((l, i) => (PLAIN.test(l) && !kept(l) ? [`${file}:${i + 1}: ${l.trim().match(new RegExp(`.{0,60}${PLAIN.source}.{0,40}`))?.[0]}`] : []));
}

test("she is the Virgin Mary or the Mother of Jesus, never just Mary (his rule, Dec 24, 2026)", () => {
  const files = [
    ...walk("hub/public", /\.(js|html|json|svg)$/).filter((f) => !/studio\/assets\/assets\.json$/.test(f)), // made from the lists and the code's comments
    ...fs.readdirSync(path.join(ROOT, "apps")).flatMap((a) => walk(`apps/${a}/public`, /\.(js|html|json|svg)$/)).filter((f) => !/watch\/public\/data\/library\.json$/.test(f)),
    ...walk("kit", /\.js$/), "apps/watch/content/quizzes.json",
    ...walk("workshop/courses", /lesson\.yml$/),
  ];
  assert.ok(files.length > 500, "the files are found");
  const bad = files.flatMap((f) => plainMary(f, fs.readFileSync(path.join(ROOT, f), "utf8")));
  assert.deepEqual(bad, [], `say "the Virgin Mary" or "the Mother of Jesus" (an exact quote or another Mary: add it to KEEP in hub/test/virgin-mary.test.js):\n${bad.join("\n")}`);
});

test("the check finds a plain Mary, and leaves quotes, prayers, comments and other Marys alone", () => {
  const n = (f, t) => plainMary(f, t).length;
  assert.equal(n("a.js", 'say("Mary said yes")'), 1);
  assert.equal(n("a.js", 'x = 1; // Mary said yes\n/* Mary\n Mary */ say("Hail Mary, the Virgin Mary, Saint Mary Magdalene, https://a.b")'), 0);
  assert.equal(n("lesson.yml", "  - id: a\n    say: Mary said yes\n  - id: b\n    say: Mary is his mother\n    quote: { cite: CCC 1 }\n  - id: c\n    say: >-\n      Mary\n      Mary\n    quote: { cite: CCC 2 }"), 1);
  assert.equal(n("lesson.yml", '# Mary\n  - says: We love her.\n    quotes:\n      - { from: ccc, cite: CCC 495, text: "Mary is truly" }'), 0);
});
