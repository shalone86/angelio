// 3D lessons (three.js, see three/README.md) in the Lesson Studio: a lesson.yml with `stage:` and `sections:`.
// Each section's `say:` is a line he edits and records; a question's recap line is "<section>-recap". Pure (no files),
// so lib.mjs can use it without a loop of imports; the rest is in three.mjs.

export const clean = (t) => String(t ?? '').trim().replace(/\s+/g, ' ');

/** A 3D lesson: it has a stage and a list of sections (a classic lesson has intro, points and outro). */
export const isThree = (lesson) => !!(lesson && typeof lesson === 'object' && lesson.stage && Array.isArray(lesson.sections));

const NAME = /^[a-z0-9][a-z0-9-]*$/;
const title = (id) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** The choices of a question, as text (a choice is "One" or {text, say, icon}). */
export const choiceTexts = (list) => [].concat(list ?? []).map((c) => clean(typeof c === 'string' ? c : c?.text));

/**
 * Every spoken line, in playing order: each section's `say`, then its question's recap line.
 * name: the recording's file name (audio/<name>.wav); path: where its words are in lesson.yml.
 */
export function threeLines(lesson) {
  const out = [];
  const seen = new Set();
  const add = (line) => {
    if (!NAME.test(line.name)) throw new Error(`Section id "${line.name}" can only have small letters, numbers and dashes`);
    if (seen.has(line.name)) throw new Error(`Two sections are called "${line.name}"`);
    seen.add(line.name);
    out.push(line);
  };
  lesson.sections.forEach((s, i) => {
    const id = String(s?.id ?? '');
    if (clean(s.say)) {
      add({name: id, sec: i, text: clean(s.say), quote: !!s.quote, cite: clean(s.quote?.cite), recap: false,
        path: ['sections', i, 'say'], title: title(id), choices: s.ask?.choose ? choiceTexts(s.ask.choose) : null,
        answer: s.ask?.choose && Number.isInteger(s.ask.answer) ? s.ask.answer : null,
        choicePath: s.ask?.choose ? ['sections', i, 'ask', 'choose'] : null});
    }
    const r = s.ask?.recap;
    if (r && clean(r.say)) {
      add({name: `${id}-recap`, sec: i, text: clean(r.say), quote: false, cite: '', recap: true,
        path: ['sections', i, 'ask', 'recap', 'say'], title: `${title(id)} (again, in the recap)`,
        choices: r.choose ? choiceTexts(r.choose) : null, choicePath: r.choose ? ['sections', i, 'ask', 'recap', 'choose'] : null,
        answer: r.choose ? (Number.isInteger(r.answer) ? r.answer : Number.isInteger(s.ask.answer) ? s.ask.answer : null) : null});
    }
  });
  return out;
}

/** The lines as the studio's sections (loadLesson's `segments`): intro and outro keep those names. */
export function threeSegments(lesson) {
  let n = 0;
  return threeLines(lesson).map((l) => {
    const kind = l.name === 'intro' ? 'intro' : l.name === 'outro' ? 'outro' : 'line';
    return {kind, index: kind === 'line' ? ++n : 0, name: l.name, text: l.text, heading: kind === 'line' ? l.title : '',
      isQuote: l.quote, cite: l.cite, recap: l.recap, choices: l.choices, answer: l.answer, path: l.path, choicePath: l.choicePath, scenes: [], three: true};
  });
}

/**
 * Every quotation a 3D lesson leans on, for the quote check: quotation sections (read word for word), each claim's
 * quotes (`claims:` in the Advent format) and each section's `cites:` (the Philip's Fast format).
 * [{text, where, source}]; source is a `sources:` id, or null for "any primary source".
 */
export function threeQuotes(lesson) {
  const out = [];
  for (const s of lesson.sections) {
    if (s.quote && clean(s.say)) out.push({text: clean(s.say), where: `${s.id} (quotation)`, source: s.quote.source ?? null});
    for (const c of [].concat(s.cites ?? [])) if (clean(c?.text)) out.push({text: clean(c.text), where: `${s.id} (${clean(c.cite) || 'source'})`, source: c.source ?? null});
  }
  for (const c of [].concat(lesson.claims ?? [])) {
    for (const q of [].concat(c?.quotes ?? [])) if (clean(q?.text)) out.push({text: clean(q.text), where: clean(q.cite) || clean(c.says), source: q.from ?? null});
  }
  return out;
}

/**
 * A Watch & Sing lesson from a 3D lesson: its questions as a quiz, its lines as the words, its sources as links, and
 * `lesson3d`, its click-along file (Watch & Sing plays that instead of a video; the quiz is then inside it).
 */
export function watchThree(info, {video, poster, lesson3d} = {}) {
  const {lesson} = info;
  const slug = (t) => clean(t).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  const id = lesson.watch_id || lesson.replaces || slug(lesson.title);
  const sources = Object.fromEntries((lesson.sources ?? []).map((s) => [s.id, s]));
  const said = threeLines(lesson).filter((l) => !l.recap);
  const transcript = said.map((l) => l.quote ? `“${l.text}” (${l.cite})`.replace(' ()', '') : l.text);
  const quiz = [];
  for (const s of lesson.sections) {
    const a = s.ask;
    if (!a) continue;
    const r = a.recap ?? {};
    const list = r.choose ?? a.choose;
    const answer = (r.choose ? r.answer : a.answer) ?? a.answer;
    const q = clean(r.say || a.q || s.say);
    if (!list || !Number.isInteger(answer)) continue;
    const choices = list.map((c) => clean(typeof c === 'string' ? c : c?.text));
    if (answer < 1 || answer > choices.length || choices.some((c) => !c)) continue;
    // why: the lesson's own sentence for what this question teaches (its claim), else the right answer
    const claim = [].concat(lesson.claims ?? []).find((c) => [].concat(c?.in ?? []).includes(s.id));
    const why = clean(a.why) || clean(claim?.says) || `${choices[answer - 1].replace(/[.!?]$/, '')}.`;
    quiz.push({type: 'choice', q, choices, answer: answer - 1, why});
  }
  const used = [...new Set([
    ...lesson.sections.flatMap((s) => [].concat(s.cites ?? []).map((c) => c?.source)),
    ...[].concat(lesson.claims ?? []).flatMap((c) => [].concat(c?.quotes ?? []).map((q) => q?.from)),
  ].filter(Boolean))];
  const links = used.map((sid) => sources[sid]).filter((s) => s && /^https:\/\//.test(s.url ?? '')).map((s) => ({label: s.label, url: s.url}));
  // refs: for each line of the words, which of `sources` it comes from (their places in that list), for the small
  // numbers on the page (`claims:` say which sections they are taught in, a quotation and `cites:` name their own)
  const at = new Map(links.map((l, i) => [l.url, i])), put = (m, sid) => { const i = at.get(sources[sid]?.url); if (i != null) m.add(i); };
  const refs = said.map((l) => {
    const m = new Set(), sec = lesson.sections.find((x) => x.id === l.name) ?? {};
    if (sec.quote?.source) put(m, sec.quote.source);
    for (const c of [].concat(sec.cites ?? [])) put(m, c?.source);
    if (!sec.ask) for (const c of [].concat(lesson.claims ?? [])) if ([].concat(c?.in ?? []).includes(l.name)) for (const q of [].concat(c?.quotes ?? [])) put(m, q?.from);
    return [...m].sort((a, b) => a - b);
  });
  return {id, title: clean(lesson.title), ...(video ? {video} : {}), ...(lesson3d ? {lesson3d} : {}), ...(poster ? {poster} : {}),
    ...(lesson.summary ? {about: clean(lesson.summary)} : {}), quiz, transcript, ...(links.length ? {sources: links, refs} : {}),
    // `seasons: [advent, christmas]` in lesson.yml: the season shelves it belongs on, when its title doesn't say (Saint Nicholas)
    ...(Array.isArray(lesson.seasons) ? {seasons: lesson.seasons.map(String)} : {}), date: new Date().toISOString().slice(0, 10)};
}
