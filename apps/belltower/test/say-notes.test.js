// The voice says note names "doe, ray, me, fah, sol, la, tee" (Dec 7, Shalone), while the screen keeps "do, re, mi".
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { sayNotes } from "../public/js/notes.js";
import { runLines } from "../public/js/play.js";
import { FLOORS, planRun, seeded, medleyHymns } from "../public/js/floors.js";
import { PAGES, pageById } from "../public/js/book.js";
import { RINGERS } from "../public/js/ringers.js";
import { HYMNS } from "../public/js/hymns.js";

const NOTE = /(?<![\p{L}'’-])(do|re|mi|fa|ti)(?![\p{L}'’-])/iu;

test("note names are said doe, ray, me, fah, sol, la, tee", () => {
  assert.equal(sayNotes("Ti always wants to go up to do. Listen."), "Tee always wants to go up to doe. Listen.");
  assert.equal(sayNotes("Do, mi and sol together make a chord."), "Doe, me and sol together make a chord.");
  assert.equal(sayNotes("Brother Guido's Notes. Ut re mi fa sol la"), "Brother Guido's Notes. Ut ray me fah sol la");
  assert.equal(sayNotes("Ti and do"), "Tee and doe");
  assert.equal(sayNotes("Why do we make the sign of the cross?"), "Why do we make the sign of the cross?");
});

test("other words are left alone", () => {
  for (const t of ["You're doing great, we're ready!", "Joyful, joyful, we adore Thee", "Let earth re- ceive her King", "Praise Father, Son", "Listen!"]) {
    assert.equal(sayNotes(t), t);
  }
});

// Every line Bell Tower says that comes from its own words (the kit's shared lines don't name notes).
function allLines() {
  const lines = new Set([...PAGES.map((p) => p.line), ...RINGERS.map((r) => r.say)]);
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  for (const m of app.matchAll(/"([^"\n]{12,})"/g)) lines.add(m[1]); // TIPS, metronome and menu lines
  for (const floor of FLOORS) {
    for (let i = 0; i < 4; i++) {
      const tags = [["ordinary"], ["christmas"], ["pascha"], ["advent"]][i];
      const run = planRun(floor, { tags, plays: i * 3, hour: 7, angelus: i === 1, rand: seeded(i + 1) });
      for (const l of runLines(run, { pageLine: (id) => pageById(id)?.line, medley: medleyHymns(tags) })) lines.add(l);
    }
  }
  for (const h of HYMNS) lines.add(h.title);
  return [...lines].filter(Boolean);
}

test("no spoken line still says a note the old way", () => {
  for (const line of allLines()) assert.doesNotMatch(sayNotes(line), NOTE, line);
});

test("every line with a note word in it is a line about notes", () => {
  // If this fails, a new line has "do", "re", "mi", "fa" or "ti" in it. If it's a note, add it here.
  // If it's the English "do", reword it ("Let's ring it!"), or the voice will say "doe".
  const ABOUT_NOTES = [/^Hymns like to end on do/, /^Ti always wants/, /^Do, mi and sol/, /^Ut became do/, /^Ti and do$/, /Ut re mi fa sol la/, /bells get their names \(do, re, mi\)/];
  for (const line of allLines().filter((l) => NOTE.test(l))) {
    assert.ok(ABOUT_NOTES.some((r) => r.test(line)), `"${line}" has a note word in it`);
  }
});

test("the game says every line through sayNotes", () => {
  const app = fs.readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  assert.match(app, /import \{ speak as kitSpeak,[^}]*preload as kitPreload \} from "\.\/kit\/tts\.js"/);
  assert.match(app, /const speak = \(line, opts\) => kitSpeak\(sayNotes\(line\), opts\);/);
  assert.match(app, /const preload = \(lines\) => kitPreload\(lines\.map\(sayNotes\)\);/);
  assert.doesNotMatch(app, /kitSpeak\((?!sayNotes)/);
});
