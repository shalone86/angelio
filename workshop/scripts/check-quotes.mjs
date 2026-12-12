// Verifies that every quotation in a lesson appears word for word in one of
// its sources. Sources are fetched once and cached in the lesson's sources/
// folder. Run: npm run check -- <course>/<lesson>
//
// Each point's anchor quote must match the exact source it names. Anything
// else in "double quotes" of 4+ words (in explanations, intro, outro, quiz)
// must match some primary source. Shorter quoted bits ("see", "father") are
// glosses, not quotations, and are skipped.
// Sources marked `reference: true` (e.g. Wikipedia) are cited for background
// but never count as verifying a quotation.
import path from 'node:path';
import {lessonDir, loadLesson} from './lib.mjs';
import {norm, fetchSource} from './quote-sources.mjs';
import {isThree, threeQuotes} from './three-lines.mjs';

const MIN_WORDS = 4;

function collectQuotes(segments, lesson) {
  const quotes = [];
  const add = (q, where, source) => {
    for (const part of q.split(/\s*(?:…|\.\.\.)\s*/)) {
      // Quotation marks inside a quotation (a source quoting another) aren't part of the words.
      const words = part.replace(/"/g, '').trim();
      if (words.split(/\s+/).filter(Boolean).length >= MIN_WORDS) quotes.push({quote: words, where, source});
    }
  };
  const inline = (text, where) => { for (const m of (text ?? '').matchAll(/"([^"]+)"/g)) add(m[1], where); };
  // A 3D lesson (three/README.md): its quotation lines and the exact words in its claims or cites.
  if (isThree(lesson)) { for (const q of threeQuotes(lesson)) add(q.text, q.where, q.source); return quotes; }
  for (const s of segments) {
    const where = s.heading ?? s.name;
    if (s.kind === 'point') {
      if (s.quote.text) add(s.quote.text, `${where} (anchor quote)`, s.quote.source);
      inline(s.explanation, where);
      for (const q of s.quiz) inline(q.why, `${where} (quiz)`);
    } else {
      inline(s.text, where);
    }
  }
  return quotes;
}

const dir = lessonDir(process.argv[2]);
const {lesson, segments} = loadLesson(dir);
const ids = new Set(lesson.sources.map((x) => x.id));
const cacheDir = path.join(dir, 'sources');
const texts = [];
const unreachable = [];
for (const src of lesson.sources) {
  if (!src.id || src.reference) continue;
  try {
    const raw = await fetchSource(src, cacheDir);
    const joined = raw.replace(/(\w)\s?-\s+(\w)/g, '$1$2');
    texts.push({src, text: norm(raw) + ' | ' + norm(joined)});
  } catch (e) {
    unreachable.push(src);
    console.warn(`  ! could not fetch ${src.label} (${e.message}); quotes from it can't be checked`);
  }
}

// A quote missing from the sources we have may still be in one we couldn't
// fetch: that's "unchecked", not wrong. Both block publishing.
let bad = 0;
let unchecked = 0;
for (const {quote, where, source} of collectQuotes(segments, lesson)) {
  if (source && !ids.has(source)) { bad++; console.log(`  ✗ ${where}: source "${source}" isn't in the sources list`); continue; }
  const pool = source ? texts.filter((t) => t.src.id === source) : texts;
  const hit = pool.find((t) => t.text.includes(norm(quote)));
  const missing = source ? unreachable.filter((s) => s.id === source) : unreachable;
  if (hit) console.log(`  ✓ "${quote}"  [${hit.src.label}]`);
  else if (missing.length) { unchecked++; console.log(`  ? "${quote}"  (${where}): can't be checked until ${missing.map((s) => s.label).join(' / ')} can be fetched`); }
  else { bad++; console.log(`  ✗ "${quote}"  (${where}): not found word for word in ${source ? `"${source}"` : 'any primary source'}`); }
}
if (bad) console.log(`\n${bad} quotation(s) need fixing or a source.`);
if (unchecked) console.log(`${bad ? '' : '\n'}${unchecked} quotation(s) couldn't be checked because a source site didn't answer; try again later.`);
if (!bad && !unchecked) console.log('\nAll quotations match their sources.');
process.exit(bad || unchecked ? 1 : 0);
