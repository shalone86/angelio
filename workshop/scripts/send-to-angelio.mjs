// "Approve and send to Angelio" (Video & approval tab): puts an approved lesson in Watch & Sing.
//   1. checks: approved (status: reviewed), its quotations match their sources, the video is made
//   2. uploads the video and its thumbnail to Angelio's storage (in parts, like the Studio page does)
//   3. adds the lesson to the Watch & Sing library (or updates it): title, video, thumbnail, quiz, the words with
//      their sources, and its course; `replaces: <old lesson id>` in lesson.yml takes that old video's place
//      (same id, so its links and stars keep working). The library keeps every older version (Studio → History).
// Needs ANGELIO_ADMIN_KEY in .env (the Studio's admin key; he types it there, never in chat).
// Run: node scripts/send-to-angelio.mjs <course>/<lesson>
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {ROOT, lessonDir, loadLesson, outDir} from './lib.mjs';
import {renderKidsThumb} from './kids-thumb.mjs';
import {inLessonOrder, keepClassic, shelve, watchLesson} from './watch-lesson.mjs';

const SITE = (process.env.ANGELIO_URL || 'https://angelio.org').replace(/\/$/, '');
const KEY = process.env.ANGELIO_ADMIN_KEY;
const PART = 8 * 1024 * 1024;

async function studio(p, opts = {}) {
  const r = await fetch(`${SITE}/api/admin/studio${p}`, {...opts, headers: {'x-admin-key': KEY, ...(opts.headers ?? {})}});
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Error('Angelio said the ANGELIO_ADMIN_KEY in .env is wrong.');
  if (!r.ok) throw new Error(`Angelio said: ${j.error || r.status}${j.errors ? ' ' + j.errors.join('; ') : ''}`);
  return j;
}
async function upload(file, type) {
  const bytes = fs.readFileSync(file);
  const start = await studio('/upload/start', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({name: path.basename(file), type})});
  const parts = [];
  try {
    for (let i = 0, n = 1; i < bytes.length; i += PART, n++) {
      parts.push(await studio(`/upload/part?key=${encodeURIComponent(start.key)}&uploadId=${encodeURIComponent(start.uploadId)}&n=${n}`, {method: 'PUT', body: bytes.subarray(i, i + PART)}));
    }
    await studio(`/upload/done?key=${encodeURIComponent(start.key)}&uploadId=${encodeURIComponent(start.uploadId)}`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({parts})});
  } catch (e) {
    await studio(`/upload/abort?key=${encodeURIComponent(start.key)}&uploadId=${encodeURIComponent(start.uploadId)}`, {method: 'POST'}).catch(() => {});
    throw e;
  }
  return start.url;
}

const arg = process.argv[2];
if (!arg) throw new Error('usage: node scripts/send-to-angelio.mjs <course>/<lesson>');
if (!KEY) throw new Error('No ANGELIO_ADMIN_KEY in .env yet: type the Studio admin key there (ANGELIO_ADMIN_KEY=…).');
const dir = lessonDir(arg);
const info = loadLesson(dir);
if (info.lesson.kind === 'party') throw new Error('This is a course party, not a lesson: it is never sent as one.');
if (info.lesson.status !== 'reviewed') throw new Error('Not approved yet (status: reviewed).');
// `shelves:` in course.yml: one workshop course as several in Watch & Sing (his split of How We Celebrate, Dec 23, 2026)
const shelves = info.course.shelves, shelf = shelves?.find((x) => x.lessons.includes(info.lesson.number));
if (shelves && !shelf) throw new Error(`Lesson ${info.lesson.number} has no shelf yet: add its number to "shelves:" in course.yml.`);
const dist = outDir(info.id);
// A 3D lesson goes as its click-along (the studio writes click-along.json when he approves); others as their video.
const video = path.join(dist, 'lesson.mp4'), clickAlong = path.join(dist, 'click-along.json');
if (info.three) { if (!fs.existsSync(clickAlong)) throw new Error('No click-along file yet: press Approve and send in the studio.'); }
else if (!fs.existsSync(video)) throw new Error('Make the video first.');

console.log('STEP 1/4 Checking the quotations…');
try { execFileSync(process.execPath, [path.join(ROOT, 'scripts/check-quotes.mjs'), arg], {cwd: ROOT, stdio: 'pipe'}); }
catch (e) { throw new Error('Quotation check failed: ' + String(e.stdout || e.stderr || e.message).trim().split('\n').slice(-3).join(' ')); }

console.log('STEP 2/4 Making the thumbnail…');
// `--poster=<file>`: a title card already drawn elsewhere (a cloud chat has no Studio open on his Mac)
const given = process.argv.find((x) => x.startsWith('--poster='))?.slice(9);
const thumb = given ? path.resolve(given) : info.three ? threePoster(arg, dist) : info.kids ? renderKidsThumb(arg) : path.join(dist, 'poster.jpg');

/**
 * A 3D lesson's thumbnail: its title card, drawn by the studio's own page (/three?poster=1) in Chrome with no window.
 * The studio must be running (it is: this runs from its Approve button).
 */
function threePoster(id, dir) {
  const chrome = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'].find((f) => fs.existsSync(f));
  if (!chrome) throw new Error('The thumbnail needs Google Chrome on this Mac.');
  const png = path.join(dir, '.poster.png'), jpg = path.join(dir, 'poster.jpg');
  fs.mkdirSync(dir, {recursive: true});
  const port = process.env.STUDIO_PORT || 5178;
  execFileSync(chrome, ['--headless=new', '--hide-scrollbars', '--window-size=1280,720', '--virtual-time-budget=15000', `--screenshot=${png}`,
    `http://localhost:${port}/three?id=${encodeURIComponent(id)}&poster=1`], {stdio: 'pipe', timeout: 120000});
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-q:v', '3', jpg]);
  fs.rmSync(png, {force: true});
  return jpg;
}

console.log(info.three ? 'STEP 3/4 Uploading the click-along…' : 'STEP 3/4 Uploading the video…');
const videoUrl = info.three ? null : await upload(video, 'video/mp4');
const lesson3d = info.three ? await upload(clickAlong, 'application/json') : null;
const posterUrl = await upload(thumb, thumb.endsWith('.png') ? 'image/png' : 'image/jpeg');

console.log('STEP 4/4 Putting it in Watch & Sing…');
const cur = await studio('/watch');
const lib = cur.library;
const made = watchLesson(info, {video: videoUrl, poster: posterUrl, lesson3d});
const courseId = shelf?.watch || info.course.watch || info.course.slug;
if (info.three && keepClassic(lib, made.id, courseId)) console.log(`The old video stays in Classic Videos: ${made.id}-classic`);
if (info.three) delete lib.lessons.find((l) => l.id === made.id)?.video; // its click-along takes the old video's place
const at = lib.lessons.findIndex((l) => l.id === made.id);
if (at >= 0) lib.lessons[at] = {...lib.lessons[at], ...made}; else lib.lessons.push(made);
// its course in Watch & Sing: the course's `watch:` id (else its slug), made if it isn't there yet
let course = lib.courses.find((c) => c.id === courseId);
if (!course) { course = {id: courseId, title: shelf?.title || info.course.watchTitle || info.course.series || info.course.title, emoji: info.course.emoji || '📘', items: []}; lib.courses.push(course); }
if (!course.items.includes(made.id)) course.items.push(made.id);
// `watchOrder: number` in course.yml: the shelf follows the lesson numbers, whichever lesson was sent first
if (info.course.watchOrder === 'number') {
  const all = path.dirname(dir), numbers = Number.isInteger(info.lesson.number) ? {[made.id]: info.lesson.number} : {};
  for (const d of fs.readdirSync(all)) {
    const f = path.join(all, d, 'lesson.yml'); if (!fs.existsSync(f)) continue;
    const t = fs.readFileSync(f, 'utf8'), id = t.match(/^watch_id: *([\w-]+)/m)?.[1], n = t.match(/^number: *(\d+)/m)?.[1];
    if (id && n) numbers[id] = Number(n);
  }
  if (shelves) { const n = shelve(lib, shelves, numbers); if (n) console.log(`Moved ${n} lessons to their own course.`); }
  else course.items = inLessonOrder(course.items, numbers);
}
const note = `Workshop: ${made.title}`.slice(0, 60);
await studio(`/watch?base=${encodeURIComponent(cur.version)}&note=${encodeURIComponent(note)}`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(lib)});
// remember where it went, so sending again updates the same lesson
const yml = path.join(dir, 'lesson.yml');
const text = fs.readFileSync(yml, 'utf8');
if (!/^watch_id:/m.test(text)) fs.writeFileSync(yml, text.replace(/\n?$/, `\nwatch_id: ${made.id}\n`));
console.log(`In Watch & Sing: ${SITE}/watch/#/lesson/${made.id}`);
