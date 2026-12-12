// Round trip between lesson.yml and the Lesson Studio page's database.
//   npm run studio-export -- <course>/<lesson>        → dist/<id>/studio.json (Claude writes it to the studio)
//   npm run studio-import -- <course>/<lesson> <edits.json>  ← Shalone's saved edits, applied to lesson.yml
// edits.json is the list of documents from lessons/<key>/edits: [{section, text, lead?}, ...]
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import {lessonDir, loadLesson, outDir} from './lib.mjs';
import {isThree, threeSegments} from './three-lines.mjs';

/** The studio's id for a lesson: "<course>~<NN>" (db path segments can't contain "/"). */
export const studioKey = (dir, course) => `${course.slug}~${path.basename(dir).slice(0, 2)}`;

function exportLesson(arg) {
  const dir = lessonDir(arg);
  const {lesson, course, segments, id} = loadLesson(dir);
  const doc = {
    course: course.slug, courseTitle: course.title, number: lesson.number, title: lesson.title,
    status: lesson.status, updatedAt: new Date().toISOString(),
    sections: segments.map((s) => s.kind === 'point'
      ? {key: s.name, kind: s.kind, index: s.index, heading: s.heading, lead: s.quote.lead, quote: s.quote.text, cite: s.quote.cite, text: s.explanation}
      : {key: s.name, kind: s.kind, index: 0, text: s.text, notes: s.notes ?? []}),
  };
  const file = path.join(outDir(id), 'studio.json');
  fs.writeFileSync(file, JSON.stringify({key: studioKey(dir, course), doc}, null, 2));
  console.log(`${file}\nstudio key: ${studioKey(dir, course)}`);
}

/** Wrap text as a YAML folded block (">-") at the given indent. */
function foldedBlock(text, indent, width = 78) {
  const pad = ' '.repeat(indent);
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && pad.length + line.length + 1 + w.length > width) { lines.push(pad + line); line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(pad + line);
  return `>-\n${lines.join('\n')}`;
}

// Edits are spliced into the original text at each value's exact position,
// so comments, layout and every untouched line stay byte-for-byte the same.
// Returns the labels of what changed. Used by the import command and the local studio.
export function applyEdits(dir, edits) {
  const file = path.join(dir, 'lesson.yml');
  let src = fs.readFileSync(file, 'utf8');
  const clean = (t) => String(t ?? '').trim().replace(/\s+/g, ' ');
  const changes = [];
  const apply = (keyPath, value, label) => {
    let doc = YAML.parseDocument(src);
    // A box an older slide doesn't have yet (e.g. the highlight): add it, empty, first.
    if (!doc.getIn(keyPath, true) && doc.getIn(keyPath.slice(0, -1), true)?.items) { src = addKey(src, keyPath); doc = YAML.parseDocument(src); }
    const node = doc.getIn(keyPath, true);
    if (!node || !node.range) throw new Error(`${keyPath.join('.')} isn't in ${file}; add it there first`);
    if (clean(node.value) === clean(value)) return;
    // Indent: the key's line indentation + 2.
    const lineStart = src.lastIndexOf('\n', node.range[0]) + 1;
    // (on a list item's first line, "  - heading:", the key sits after the dash)
    const keyIndent = src.slice(lineStart, node.range[0]).match(/^[ -]*/)[0].length;
    const body = clean(value);
    // A short value that was on one line stays on one line, if YAML reads it back the same.
    const keyLen = src.slice(lineStart, node.range[0]).length;
    const readsBack = (t) => { try { return YAML.parse(`k: ${t}`)?.k === t; } catch { return false; } };
    const plain = (node.type === 'PLAIN' || (node.type === 'QUOTE_DOUBLE' && !node.value)) && keyLen + body.length <= 78 && readsBack(body);
    const rendered = !body ? '""' : plain ? body : foldedBlock(body, keyIndent + 2);
    // A block scalar's range includes its final line break; keep one.
    const old = src.slice(node.range[0], node.range[1]);
    let rest = src.slice(node.range[1]);
    // A comment after a one-line value (`text: ""   # Shalone writes this`) would end up
    // inside a block scalar as words of the text; drop it when the value becomes a block.
    if (rendered.startsWith('>') && !old.endsWith('\n')) rest = rest.replace(/^[ \t]*#[^\n]*/, '');
    src = src.slice(0, node.range[0]) + rendered + (old.endsWith('\n') ? '\n' : '') + rest;
    changes.push(label);
  };
  // A choice of a 3D lesson's question, always written as "double-quoted" text (it may sit in a [flow, list]).
  const applyQuoted = (keyPath, value, label) => {
    const doc = YAML.parseDocument(src);
    let node = doc.getIn(keyPath, true);
    if (YAML.isMap(node)) node = node.get('text', true);
    if (!node || !node.range || !YAML.isScalar(node)) throw new Error(`${keyPath.join('.')} isn't in ${file}`);
    if (clean(node.value) === clean(value)) return;
    if (!clean(value)) throw new Error('A choice can\'t be empty');
    const old = src.slice(node.range[0], node.range[1]);
    src = src.slice(0, node.range[0]) + JSON.stringify(clean(value)) + (old.endsWith('\n') ? '\n' : '') + src.slice(node.range[1]);
    changes.push(label);
  };
  const parsed = YAML.parse(src);
  const three = isThree(parsed) ? threeSegments(parsed) : null;
  for (const e of [].concat(edits)) {
    if (three) {
      // A 3D lesson: a line's words (a quotation stays as written) and its question's choices.
      const seg = three.find((x) => x.name === e.section);
      if (!seg) throw new Error(`Unknown section "${e.section}"`);
      const what = seg.kind === 'line' ? `"${seg.heading}"` : seg.kind;
      if ('text' in e && clean(e.text) !== seg.text) {
        if (seg.isQuote) throw new Error(`${what} is a quotation: it stays exactly as the source says it`);
        if (!clean(e.text)) throw new Error(`${what} can't be empty`);
        apply(seg.path, e.text, `${what} line`);
      }
      if (Array.isArray(e.choices) && seg.choicePath) {
        if (e.choices.length !== seg.choices.length) throw new Error(`${what} has ${seg.choices.length} choices`);
        e.choices.forEach((c, k) => applyQuoted([...seg.choicePath, k], c, `${what} choice ${k + 1}`));
      }
      continue;
    }
    const m = /^point-(\d+)$/.exec(e.section);
    if (e.section === 'intro' || e.section === 'outro') apply([e.section, 'text'], e.text, e.section);
    else if (m) {
      const i = Number(m[1]) - 1;
      if ('text' in e) apply(['points', i, 'text'], e.text, `point ${i + 1} explanation`);
      if ('lead' in e) apply(['points', i, 'quote', 'lead'], e.lead, `point ${i + 1} lead-in`);
      // His own slides (made in the studio) also edit the title, quotation and source.
      if ('heading' in e) apply(['points', i, 'heading'], e.heading, `point ${i + 1} title`);
      if ('quote' in e) apply(['points', i, 'quote', 'text'], e.quote, `point ${i + 1} quotation`);
      if ('cite' in e) apply(['points', i, 'quote', 'cite'], e.cite, `point ${i + 1} source`);
      if ('link' in e) apply(['points', i, 'quote', 'link'], e.link, `point ${i + 1} source link`);
      if ('highlight' in e) apply(['points', i, 'quote', 'highlight'], e.highlight, `point ${i + 1} highlight`);
    } else throw new Error(`Unknown section "${e.section}"`);
  }
  YAML.parse(src); // must still be valid
  if (changes.length) fs.writeFileSync(file, src);
  return changes;
}

const lineStart = (src, i) => src.lastIndexOf('\n', i - 1) + 1;
const lineAfter = (src, i) => { const n = src.indexOf('\n', Math.max(0, i - 1)); return n < 0 ? src.length : n + 1; };

/** Add `key: ""` as the last line of the map at keyPath's parent, lined up with its other keys. */
function addKey(src, keyPath) {
  const map = YAML.parseDocument(src).getIn(keyPath.slice(0, -1), true);
  const first = map.items[0].key.range[0], last = map.items[map.items.length - 1];
  const col = first - lineStart(src, first); // (counts a list item's "- " too)
  const pos = lineAfter(src, (last.value ?? last.key).range[1]);
  return src.slice(0, pos) + `${' '.repeat(col)}${keyPath[keyPath.length - 1]}: ""\n` + src.slice(pos);
}

/**
 * Replace one list or map in lesson.yml (e.g. a slide's quiz), written as a block under its key;
 * every other line stays as it is.
 */
export function setValue(dir, keyPath, value) {
  const file = path.join(dir, 'lesson.yml');
  let src = fs.readFileSync(file, 'utf8');
  if (!YAML.parseDocument(src).getIn(keyPath, true)) src = addKey(src, keyPath);
  const doc = YAML.parseDocument(src);
  const parent = doc.getIn(keyPath.slice(0, -1), true);
  const pair = parent.items.find((p) => p.key?.value === keyPath[keyPath.length - 1]);
  const keyLine = lineStart(src, pair.key.range[0]);
  const col = src.slice(keyLine, pair.key.range[0]).length;
  const empty = Array.isArray(value) ? !value.length : !Object.keys(value).length;
  const body = empty ? ` ${Array.isArray(value) ? '[]' : '{}'}\n`
    : '\n' + YAML.stringify(value, {lineWidth: 0}).trimEnd().split('\n').map((l) => ' '.repeat(col + 2) + l).join('\n') + '\n';
  src = src.slice(0, pair.key.range[1]) + ':' + body + src.slice(lineAfter(src, (pair.value ?? pair.key).range[1]));
  YAML.parse(src); // must still be valid
  fs.writeFileSync(file, src);
}

/** Set `status:` in lesson.yml, keeping its comment and every other line. */
export function setStatus(dir, status) {
  const file = path.join(dir, 'lesson.yml');
  const src = fs.readFileSync(file, 'utf8');
  const node = YAML.parseDocument(src).get('status', true);
  if (!node?.range) throw new Error(`No status: line in ${file}`);
  if (node.value === status) return false;
  fs.writeFileSync(file, src.slice(0, node.range[0]) + status + src.slice(node.range[1]));
  return true;
}

function importEdits(arg, editsFile) {
  const changes = applyEdits(lessonDir(arg), JSON.parse(fs.readFileSync(editsFile, 'utf8')));
  console.log(changes.length ? `Applied: ${changes.join(', ')}` : 'No changes: the studio matches lesson.yml.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, arg, extra] = process.argv.slice(2);
  if (cmd === 'export') exportLesson(arg);
  else if (cmd === 'import') importEdits(arg, extra);
  else throw new Error('Usage: node scripts/studio.mjs export|import <course>/<lesson> [edits.json]');
}
