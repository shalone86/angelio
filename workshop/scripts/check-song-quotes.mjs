// Verifies that every quotation in plan/song-quotes.yml (the Catechism Music Series' source quotes) appears word for word
// in its source, like `npm run check` does for a lesson. Pages are fetched once and cached in plan/sources/; the CoP
// quotes need sources-local/ugcc-catechism.txt, which is only on the Mac.
// Run: npm run check-songs            (every song)
//      npm run check-songs -- 11      (one song)
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import {ROOT} from './lib.mjs';
import {norm, fetchSource} from './quote-sources.mjs';

const plan = YAML.parse(fs.readFileSync(path.join(ROOT, 'plan/song-quotes.yml'), 'utf8'));
const only = process.argv[2] ? Number(process.argv[2]) : null;
const songs = plan.songs.filter((s) => only === null || s.n === only);
if (!songs.length) { console.log(`There's no song ${process.argv[2]}.`); process.exit(1); }

const sources = new Map(plan.sources.map((s) => [s.id, s]));
const cacheDir = path.join(ROOT, 'plan/sources');
const texts = new Map(); // source id → its words, or null when it couldn't be read
async function textOf(id) {
  if (!texts.has(id)) {
    const src = sources.get(id);
    try {
      const raw = await fetchSource(src, cacheDir);
      texts.set(id, norm(raw) + ' | ' + norm(raw.replace(/(\w)\s?-\s+(\w)/g, '$1$2')));
    } catch (e) {
      texts.set(id, null);
      console.warn(`  ! could not read ${src.label} (${e.message}); quotes from it can't be checked`);
    }
  }
  return texts.get(id);
}

let bad = 0;
let unchecked = 0;
for (const song of songs) {
  console.log(`\n${song.n}. ${song.title}`);
  for (const q of song.quotes) {
    const cite = q.page ? `${q.cite}, p. ${q.page}` : q.cite;
    if (!sources.has(q.source)) { bad++; console.log(`  ✗ "${q.text}" (${cite}): source "${q.source}" isn't in the sources list`); continue; }
    const text = await textOf(q.source);
    if (text === null) { unchecked++; console.log(`  ? "${q.text}" (${cite})`); }
    else if (text.includes(norm(q.text))) console.log(`  ✓ "${q.text}" (${cite})`);
    else { bad++; console.log(`  ✗ "${q.text}" (${cite}): not found word for word`); }
  }
}
if (bad) console.log(`\n${bad} quotation(s) need fixing.`);
if (unchecked) console.log(`${bad ? '' : '\n'}${unchecked} quotation(s) couldn't be checked: their source couldn't be read here.`);
if (!bad && !unchecked) console.log('\nAll quotations match their sources.');
process.exit(bad || unchecked ? 1 : 0);
