// His note, Dec 24, 2026: she is always "the Virgin Mary" or "the Mother of Jesus", never just "Mary". The words of these
// lessons are changed in the repo; their voices and what is live in Watch & Sing can only be changed on his Mac:
//   node scripts/virgin-mary.mjs           what is left to do (changes nothing)
//   node scripts/virgin-mary.mjs voices    makes the lines again whose words changed (the lessons' own Qwen voices)
//   node scripts/virgin-mary.mjs send      once he has listened: sends the lessons to Watch & Sing again, one at a time (the Lesson
//                                          Studio must be running), then fixes the old videos' quiz questions there
//   node scripts/virgin-mary.mjs quizzes   only the old videos' quiz questions in Watch & Sing (no lesson is sent)
// Safe to stop and run again: what is done is skipped. "send" stops if a lesson still has an old voice or isn't approved.
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {ROOT, lessonDir, loadLesson} from './lib.mjs';
import {threeLines} from './three-lines.mjs';
import {readTts} from './three.mjs';
import {watchLesson} from './watch-lesson.mjs';

const LESSONS = `believe-3d/03-what-are-angels believe-3d/04-michael-gabriel-raphael believe-3d/05-the-story-of-salvation
 believe-3d/06-why-did-god-become-man believe-3d/07-the-life-of-jesus believe-3d/08-why-did-jesus-die-on-the-cross
 believe-3d/09-jesus-is-risen believe-3d/10-what-is-the-ascension believe-3d/11-who-is-the-holy-spirit
 believe-3d/14-who-is-mary believe-3d/15-what-is-heaven celebrate-3d/03-jesse-tree celebrate-3d/05-epiphany
 celebrate-3d/07-is-christmas-really-jesus-birthday celebrate-3d/11-the-days-after-christmas
 celebrate-3d/14-confirmation-and-chrismation celebrate-3d/18-what-is-marriage history-3d/01-pentecost-the-church-is-born
 live-3d/03-the-ten-commandments-loving-others pray-3d/05-the-hail-mary pray-3d/08-the-rosary
 pray-3d/10-the-stations-of-the-cross`.split(/\s+/);
// The old videos' quizzes live only in the library: exact words, old → new (the same as apps/watch/content/quizzes.json).
const QUIZ_WORDS = [
  ['Jesus, Mary or the saints', 'Jesus, the Virgin Mary or the saints'],
  ['name of Jesus, Mary, and the Trinity', 'name of Jesus, the Virgin Mary, and the Trinity'],
  ['Told Mary about Jesus', 'Told the Virgin Mary about Jesus'],
  ['Which angel told Mary she', 'Which angel told the Virgin Mary she'],
  ['Gabriel told Mary she would have a baby who', 'Gabriel told the Virgin Mary she would have a baby who'],
  ['includes Mary, Joseph', 'includes the Virgin Mary, Joseph'],
  ['In an icon of Mary, she', 'In an icon of the Virgin Mary, she'],
];
const NATIVITY = ['Mary, Joseph and baby Jesus', 'The Virgin Mary, Joseph and baby Jesus']; // a whole answer

const SITE = (process.env.ANGELIO_URL || 'https://angelio.org').replace(/\/$/, '');
const STUDIO = `http://localhost:${process.env.STUDIO_PORT || 5178}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** The lines of a lesson whose computer voice is missing or says older words. */
export const oldVoices = (id) => {
  const dir = lessonDir(id), tts = readTts(dir);
  return threeLines(loadLesson(dir).lesson).filter((l) => tts.lines?.[l.name]?.text !== l.text).map((l) => l.name);
};
/** The old videos' quiz questions with her title: how many words changed (changes `lib`; a second run changes nothing). */
export function fixQuizzes(lib) {
  let n = 0;
  const fix = (v) => {
    if (typeof v === 'string') {
      let t = v === NATIVITY[0] ? NATIVITY[1] : v;
      for (const [a, b] of QUIZ_WORDS) t = t.replaceAll(a, b);
      if (t !== v) n++;
      return t;
    }
    if (Array.isArray(v)) return v.map(fix);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)]));
    return v;
  };
  for (const l of lib.lessons) if (!l.lesson3d && l.quiz) l.quiz = fix(l.quiz);
  return n;
}

async function studioApi(p, opts = {}) {
  const r = await fetch(`${STUDIO}${p}`, {...opts, headers: {'x-studio': '1', ...(opts.headers ?? {})}})
    .catch(() => { throw new Error('The Lesson Studio isn\'t running: npm start, then run this again.'); });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`The studio said: ${j?.error || r.status}`);
  return j;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Watch & Sing's live library, read or saved (the Studio keeps every older version). */
export async function watch(q = '', opts = {}) {
  const KEY = process.env.ANGELIO_ADMIN_KEY;
  if (!KEY) throw new Error('No ANGELIO_ADMIN_KEY in .env yet (he types it there himself).');
  const r = await fetch(`${SITE}/api/admin/studio/watch${q}`, {...opts, headers: {'x-admin-key': KEY, 'content-type': 'application/json'}});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Angelio said: ${j.error || r.status}`);
  return j;
}
async function sendQuizzes() {
  const cur = await watch(), n = fixQuizzes(cur.library);
  if (n) await watch(`?base=${encodeURIComponent(cur.version)}&note=${encodeURIComponent('The Virgin Mary in the old quizzes')}`, {method: 'POST', body: JSON.stringify(cur.library)});
  console.log(`Old quizzes: ${n} changed.`);
}

async function main(what) {
  if (what === 'quizzes') return sendQuizzes();
  if (what === 'voices') {
    for (const id of LESSONS) {
      if (!oldVoices(id).length) continue;
      console.log(`\n${id}: ${oldVoices(id).length} lines`);
      execFileSync(process.execPath, [path.join(ROOT, 'scripts/three-voice.mjs'), id], {cwd: ROOT, stdio: 'inherit'});
    }
  }
  const old = LESSONS.map((id) => [id, oldVoices(id)]).filter(([, l]) => l.length);
  for (const [id, l] of old) console.log(`old voice: ${id}: ${l.join(', ')}`);
  console.log(`${old.reduce((n, [, l]) => n + l.length, 0)} lines in ${old.length} lessons still need their voice.`);
  if (what !== 'send') return;
  if (old.length) throw new Error('Make the voices first: node scripts/virgin-mary.mjs voices');
  for (const id of LESSONS) {
    const info = loadLesson(lessonDir(id)), made = watchLesson(info, {});
    if (info.lesson.status !== 'reviewed') throw new Error(`${id} isn't approved (status: reviewed).`);
    const live = (await watch()).library.lessons.find((l) => l.id === made.id);
    if (!live) { console.log(`${id}: not in Watch & Sing, left alone`); continue; }
    if (same(live.transcript, made.transcript) && same(live.quiz, made.quiz)) { console.log(`${id}: already sent`); continue; }
    console.log(`${id}: sending…`);
    await studioApi(`/api/publish?id=${encodeURIComponent(id)}`, {method: 'POST'});
    for (;;) {
      await wait(2000);
      const job = await studioApi('/api/job');
      if (job?.running) continue;
      if (!job?.ok) throw new Error(`${id}: ${job?.error || 'could not be sent'}. Run this again to go on from here.`);
      break;
    }
  }
  await sendQuizzes();
}
if (process.argv[1] === new URL(import.meta.url).pathname) await main(process.argv[2]);
