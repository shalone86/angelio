// Every word and sentence Articulate says, for record-main.py (LIST=lines-articulate.json): { words, sentences }, each { recording id: text }. Left out, and still said by
// the live voice: anything with a sound or a lone letter in it (/ʃ/, "the letter s"): sounds are only ever Mom's or Dad's real recordings.
//   node tools/host-voices/say-articulate.mjs
import fs from "node:fs";
const D = "../../apps/articulate/public/js/", get = (f) => import(new URL(D + f, import.meta.url));
const { PHONEMES } = await get("data/phonemes.js"), { GRAPHEMES, GRAPHEME_TYPES } = await get("data/graphemes.js"), { HOMOPHONES, HARD_HOMOPHONES, HETERONYMS, spokenClue } = await get("data/homophones.js");
const { LESSONS } = await get("data/lessons.js"), { CONVERSATIONS } = await get("data/conversations.js"), { DENSE_SENTENCES, parseDense } = await get("data/dense-sentences.js"), { WORD_SENTENCES } = await get("data/word-sentences.js");
const { CHECKUP_SENTENCES } = await get("checkup.js"), { splitSentences, saidId, saidKey } = await get("said.js");
const words = new Set(), sent = new Set(), left = new Set(), all = (x) => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(all) : x && typeof x === "object" ? Object.values(x).flatMap(all) : []);
const w = (...t) => t.flat(9).filter(Boolean).forEach((x) => words.add(x.replace(/ \(.*\)$/, "")));
const s = (...t) => t.flat(9).filter(Boolean).forEach((x) => { for (const p of splitSentences(x).map((y) => y.trim()).filter(Boolean)) (/[/ˈːəɪʊɛæʌɔɑθðʃʒŋɹɚɝ_~→\[\]]|(^|[\s“"‘(]|(?<!\p{L})')(?![AaIO]\b)\p{L}($|[\s”"'’.,;:!?)-])|(\p{L})\3\3|\p{L}- |-\p{Ll}{1,3}\b(?=[”"\s,.])/u.test(p) ? left : sent).add(p); });
for (const p of PHONEMES) { w(p.key, p.spellings.map((x) => x[1]), p.positions ? Object.values(p.positions) : [], p.words, p.pairs ?? []); s(p.sentence, p.how, p.tip, Object.values(p.esl ?? {})); }
for (const g of GRAPHEMES) { w(g.sounds.map((x) => x[1]), g.words, g.pairs ?? []); s(g.sentence, g.note, GRAPHEME_TYPES[g.type].blurb); }
for (const g of [...HOMOPHONES, ...HARD_HOMOPHONES]) { w(g[0][0]); s(g.map(([, m]) => `Which spelling means ${spokenClue(m)}?`)); }
s(HETERONYMS.map((h) => [h.a[1], h.b[1]])); for (const l of LESSONS) for (const x of l.sections) w(x.words ?? [], x.pairs ?? []);
s(CONVERSATIONS.map((c) => c.lines.map((l) => all(l[1])))); s(Object.values(DENSE_SENTENCES).flat().map((x) => parseDense(x).text ?? parseDense(x))); s(all(WORD_SENTENCES)); s(CHECKUP_SENTENCES.map((c) => c.text)); s("The quick brown fox jumps over the lazy dog.");
for (const x of [...words]) if (/\s/.test(x) && /[.!?]$/.test(x)) { words.delete(x); sent.add(x); }
for (const x of [...words]) if (x.length < 2 && !/^[AI]$/i.test(x)) { words.delete(x); left.add(x); }
const byId = (l) => Object.fromEntries([...l].map((x) => [`line-${saidId(saidKey(x))}`, x]));
fs.writeFileSync(new URL("lines-articulate.json", import.meta.url), JSON.stringify({ words: byId(words), sentences: byId([...sent].filter((x) => !words.has(x))) }, null, 1));
console.log(words.size, "words,", sent.size, "sentences,", [...sent].join("").length, "letters; left to the live voice:", left.size);
if (process.argv[2]) console.log([...left].join("\n"));
process.exit(0);
