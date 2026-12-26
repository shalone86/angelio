// The small source numbers in "Read the words" (Watch & Sing) for the 3D lessons that are already live: fills in
// each lesson's `sources` and `refs` in the library, and nothing else. New lessons get theirs when they are sent.
//   node scripts/source-numbers.mjs         → says what would change
//   node scripts/source-numbers.mjs check library.json → the same, on a saved copy of the library
//   node scripts/source-numbers.mjs send    → changes the live library (after the owner's OK)
// A lesson whose live words differ from its lesson.yml is left alone and named.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, loadLesson, lessonDir} from './lib.mjs';
import {watchLesson} from './watch-lesson.mjs';
import {isThree} from './three-lines.mjs';
import {watch} from './virgin-mary.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Fill in `lib` from the made lessons ({id, transcript, sources, refs}): {changed, differ} as lists of ids. */
export function addRefs(lib, made) {
  const changed = [], differ = [];
  for (const m of made) {
    const l = lib.lessons.find((x) => x.id === m.id);
    if (!l?.lesson3d || !m.sources) continue;
    if (!same(l.transcript, m.transcript)) { differ.push(m.id); continue; }
    if (same(l.sources, m.sources) && same(l.refs, m.refs)) continue;
    l.sources = m.sources; l.refs = m.refs; changed.push(m.id);
  }
  return {changed, differ};
}

/** Every 3D lesson in the workshop, as Watch & Sing would get it. */
function madeLessons() {
  const out = [], C = path.join(ROOT, 'courses');
  for (const c of fs.readdirSync(C).sort()) for (const l of fs.existsSync(path.join(C, c, 'course.yml')) ? fs.readdirSync(path.join(C, c)).sort() : []) {
    if (!fs.existsSync(path.join(C, c, l, 'lesson.yml'))) continue;
    const info = loadLesson(lessonDir(`${c}/${l}`));
    if (isThree(info.lesson) && info.lesson.sections?.length) out.push(watchLesson(info, {}));
  }
  return out;
}

async function main(what) {
  const file = what === 'check' && process.argv[3]; // check <library.json>: a dry run on a saved copy, no key needed
  const cur = file ? {library: JSON.parse(fs.readFileSync(file, 'utf8'))} : await watch();
  const {changed, differ} = addRefs(cur.library, madeLessons());
  console.log(`${changed.length} lessons get source numbers.`);
  if (differ.length) console.log(`Left alone, their words differ from lesson.yml: ${differ.join(', ')}`);
  if (what !== 'send' || !changed.length) return;
  await watch(`?base=${encodeURIComponent(cur.version)}&note=${encodeURIComponent('Source numbers in Read the words')}`, {method: 'POST', body: JSON.stringify(cur.library)});
  console.log('Sent.');
}
if (process.argv[1] === new URL(import.meta.url).pathname) await main(process.argv[2]);
