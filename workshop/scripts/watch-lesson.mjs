// A workshop lesson (lesson.yml, read by loadLesson) as a Watch & Sing lesson: its quiz in Watch & Sing's kinds and
// its words with their sources. Pure (tested): scripts/send-to-angelio.mjs sends the result.
//   choice → choice · truefalse → choice (True / False) · blank → word tiles (the right word and the `wrong:` ones)
import {isThree, watchThree} from './three-lines.mjs';

const clean = (t) => String(t ?? '').trim().replace(/\s+/g, ' ');
const slug = (t) => clean(t).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

export function watchQuiz(q, where) {
  const why = clean(q.why), text = clean(q.question);
  if (!text || !why) throw new Error(`Quiz in "${where}" needs a question and a why`);
  if ((q.type ?? 'choice') === 'choice') {
    if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options?.length ?? 0))) throw new Error(`Quiz in "${where}": answer must be the number (from 0) of one of the options`);
    return {type: 'choice', q: text, choices: q.options.map(clean), answer: q.answer, why};
  }
  if (q.type === 'truefalse') {
    if (typeof q.answer !== 'boolean') throw new Error(`Quiz in "${where}": a true/false answer must be true or false`);
    return {type: 'choice', q: text, choices: ['True', 'False'], answer: q.answer ? 0 : 1, why};
  }
  if (q.type === 'blank') {
    const right = clean(q.accept?.[0]);
    const wrong = (q.wrong ?? []).map(clean).filter((w) => w && w.toLowerCase() !== right.toLowerCase());
    if (!/_{2,}/.test(text) || !right) throw new Error(`Quiz in "${where}": a fill-in needs ____ in the question and the right word (accept)`);
    if (!wrong.length) throw new Error(`Quiz in "${where}": a fill-in needs one or two wrong words (wrong:) for the word tiles`);
    // the tiles in a steady order (by the words), so the right one isn't always first
    const words = [right, ...wrong].sort((a, b) => (a.length * 7 + a.charCodeAt(0)) % 5 - (b.length * 7 + b.charCodeAt(0)) % 5 || a.localeCompare(b));
    return {type: 'blank', q: text.replace(/_{2,}/, '____'), words, answer: right, why};
  }
  throw new Error(`Quiz in "${where}": unknown kind "${q.type}" (use choice, truefalse or blank)`);
}

/** A Watch & Sing course's lessons in lesson-number order (`numbers`: {lesson id: number}). Only the numbered ones trade
 *  places among themselves; any other lesson in the course stays where it is. */
export function inLessonOrder(items, numbers) {
  const sorted = items.filter((id) => id in numbers).sort((a, b) => numbers[a] - numbers[b]);
  return items.map((id) => (id in numbers ? sorted.shift() : id));
}

/**
 * One workshop course as several Watch & Sing courses (`shelves:` in course.yml, each with its lesson numbers): every lesson of it that is in the
 * library goes to its own shelf, in number order, and leaves the others. The shelves stand together, in the order of course.yml, where the first of them
 * was. What has no number here (an old video) stays where it is. Doing it again changes nothing. Changes `lib`; gives the number of lessons moved.
 */
export function shelve(lib, shelves, numbers) {
  const home = new Map(shelves.flatMap((s) => s.lessons.map((n) => [n, s.watch]))), ids = shelves.map((s) => s.watch), lost = Object.keys(numbers).filter((id) => lib.lessons.some((l) => l.id === id) && !home.has(numbers[id]));
  if (lost.length) throw new Error(`No shelf for ${lost.map((id) => `lesson ${numbers[id]} (${id})`).join(', ')}: add its number to \`shelves:\` in course.yml.`);
  const found = lib.courses.findIndex((c) => ids.includes(c.id)), at = found < 0 ? lib.courses.length : found;
  const own = shelves.map((s) => { const c = lib.courses.find((x) => x.id === s.watch) ?? {id: s.watch, emoji: '📘', items: []}; return Object.assign(c, {title: s.title}, s.emoji ? {emoji: s.emoji} : {}); });
  const shelved = new Set(ids.flatMap((id) => lib.courses.find((c) => c.id === id)?.items ?? []).filter((id) => id in numbers));
  let moved = 0;
  for (const c of own) c.items = c.items.filter((id) => !(id in numbers) || home.get(numbers[id]) === c.id || (moved++, false));
  for (const id of shelved) { const c = own.find((x) => x.id === home.get(numbers[id])); if (!c.items.includes(id)) c.items.push(id); }
  for (const c of own) c.items = inLessonOrder(c.items, numbers);
  lib.courses = lib.courses.filter((c) => !ids.includes(c.id)); lib.courses.splice(at, 0, ...own.filter((c) => c.items.length));
  return moved;
}

/**
 * A 3D lesson is about to take an old video's id: the video stays in Watch & Sing's Classic Videos as `<id>-classic`,
 * and the courses it was in (not the new lesson's own) keep showing the video. Changes `lib`; nothing to do → false.
 */
export function keepClassic(lib, id, ownCourse) {
  const old = lib.lessons.find((l) => l.id === id), keep = `${id}-classic`;
  if (!old?.video || old.lesson3d || lib.lessons.some((l) => l.id === keep)) return false;
  lib.lessons.splice(lib.lessons.indexOf(old), 0, {...old, id: keep});
  for (const c of lib.courses) if (c.id !== ownCourse) c.items = c.items.map((i) => (i === id ? keep : i));
  return true;
}

/** {lesson, course, segments, points} from loadLesson → a Watch & Sing lesson (id, title, quiz, transcript, sources). */
export function watchLesson(info, {video, poster, lesson3d} = {}) {
  if (info.three || isThree(info.lesson)) return watchThree(info, {video, poster, lesson3d}); // a 3D lesson (three/README.md)
  const {lesson, segments, points} = info;
  const id = lesson.watch_id || lesson.replaces || slug(lesson.title);
  const sources = Object.fromEntries((lesson.sources ?? []).map((s) => [s.id, s]));
  const transcript = [];
  for (const s of segments) {
    if (s.kind !== 'point') { if (s.text) transcript.push(s.text); continue; }
    if (s.heading) transcript.push(s.heading);
    if (s.quote.lead) transcript.push(s.quote.lead);
    if (s.quote.text) transcript.push(`“${s.quote.text}” (${s.quote.cite || sources[s.quote.source]?.label || ''})`.replace(' ()', ''));
    if (s.explanation) transcript.push(s.explanation);
  }
  const quiz = points.flatMap((p) => p.quiz.map((q) => watchQuiz(q, p.heading || p.name)));
  const links = [...new Map(points.filter((p) => p.quote.source && sources[p.quote.source]?.url).map((p) => [sources[p.quote.source].url, {label: p.quote.cite || sources[p.quote.source].label, url: sources[p.quote.source].url}])).values()];
  return {id, title: clean(lesson.title), ...(video ? {video} : {}), ...(poster ? {poster} : {}),
    ...(lesson.summary ? {about: clean(lesson.summary)} : {}), quiz, transcript, ...(links.length ? {sources: links} : {}), date: new Date().toISOString().slice(0, 10)};
}
