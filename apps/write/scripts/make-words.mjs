// Builds public/js/writing-wordlist.js, the word list behind the Writer's Checklist "Real words" pill.
//
//   1. Download SCOWL (http://wordlist.aspell.net/, e.g. scowl-2020.12.07.tar.gz) and unpack it.
//   2. node scripts/make-words.mjs path/to/scowl-2020.12.07/final
//
// It takes SCOWL's common words (sizes 10 to 35), adds the kid, sound and church words below and every
// word in the Writing lessons, keeps only base forms (the app adds endings back with stems()), and
// stores them front coded to keep the file small.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "../public/js/writing-wordlist.js");
// writing-words.js imports the list, so give it an empty one on the very first run.
if (!fs.existsSync(out)) fs.writeFileSync(out, 'export const WORDLIST = "";\n');
const { stems, FILLERS } = await import("../public/js/writing-words.js");
const { LEVELS } = await import("../public/js/writing-data.js");

const dir = process.argv[2];
if (!dir || !fs.existsSync(path.join(dir, "english-words.10"))) {
  console.error("Usage: node scripts/make-words.mjs path/to/scowl/final");
  process.exit(1);
}

const FILES = [
  "english-words.10", "english-words.20", "english-words.35",
  "american-words.10", "american-words.20", "american-words.35",
  "english-contractions.10", "english-contractions.35",
  "english-upper.10", "english-upper.35",
];

// Words kids write that SCOWL's common sizes leave out: sounds, family words, church words, texting spellings.
const EXTRA = `
  ok okay mommy daddy grandma grandpa granny nana papa auntie sis bro buddy backyard playground trampoline
  sleepover bedtime nighttime daytime flashlight streetlight headlight nightlight moonlight starlight sunbeam
  popsicle marshmallow cupcake pancake waffle cocoa sprinkles snowman snowball snowflake sled sledding
  raincoat rainbow puddle thunderstorm hailstorm windowpane doorbell doghouse treehouse tiptoe tippy
  emoji selfie online website internet email smartphone cellphone tablet video videos tv
  zzz zz shh shhh brr brrr hmm hmmm grr grrr psst tsk pfft argh eek ooh oops ow ouch yay yippee hooray
  wow whoa woah aha haha hehe ha yum yummy mmm achoo kaboom boom bam pow whoosh swoosh splat splash plop
  drip thud crunch crackle sizzle buzz hiss whirr vroom zoom beep honk ding dong clang clank thump woof
  arf meow purr moo oink baa quack tweet chirp hoot ribbit neigh tick tock knock bonk kerplunk kersplash
  boing clink clunk squish squelch gurgle burp hiccup giggly cuddly snuggly
  uh um yeah yep yup nope ya wanna gonna gotta kinda sorta outta alot cuz becuz becuase becouse wuz
  mass rosary priest saint eucharist communion sacrament catechism baptism confirmation confession
  adoration altar chalice monstrance tabernacle icon iconostasis liturgy vespers matins theotokos deacon
  bishop pope parish nun monk friar novena chaplet crucifix incense censer vestment homily gospel epistle
  psalm alleluia hosanna amen advent lent easter pascha pentecost theophany nativity christmas epiphany
  angel archangel seraphim cherubim holy blessed bless prayer pray grace heaven apostle disciple pilgrim
  procession vigil feast fasting candle sanctuary cathedral basilica chapel convent monastery abbey
  rectory sacristy pew hymn choir cantor lector usher acolyte godparent godmother godfather catechumen
  bethlehem nazareth jerusalem mary joseph jesus christ god lord
`;

// SCOWL calls single letters and a few abbreviations words; in a kid's sentence they are almost always typos.
const DROP = new Set("b c d e f g h j k l m n p q r s t u v w x y z cs ms mes mys pis".split(" "));

const words = new Set();
const addWord = (raw) => {
  if (/'s$/.test(raw)) return; // possessives come back through stems() ("dog's" -> "dogs" -> "dog")
  const w = raw.replace(/'/g, "").toLowerCase();
  if (!/^[a-z]+$/.test(w) || DROP.has(w) || FILLERS.has(w)) return;
  words.add(w);
};

for (const f of FILES) {
  const file = path.join(dir, f);
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, "latin1").split(/\r?\n/)) addWord(line.trim());
}
for (const w of EXTRA.split(/\s+/)) if (w) addWord(w);

// Every word the Writing lessons themselves use (prompts, samples, hints), so a child can borrow them.
const FIELDS = ["title", "teach", "say", "text", "prompt", "sample", "hint", "why", "answer", "starter", "prefill"];
const lessonText = [];
for (const lv of LEVELS) {
  for (const f of FIELDS) if (typeof lv[f] === "string") lessonText.push(lv[f]);
  for (const it of lv.items ?? []) {
    for (const f of FIELDS) if (typeof it[f] === "string") lessonText.push(it[f]);
    for (const a of it.accept ?? []) lessonText.push(a);
  }
}
for (const t of lessonText) {
  for (const m of t.replace(/<[^>]+>/g, " ").matchAll(/[A-Za-z']+/g)) {
    // Lesson words starting with a capital mid-sentence are names; names pass on their own anyway.
    addWord(m[0].replace(/^'+|'+$/g, ""));
  }
}

// Keep a word only when the app can't find it from a shorter kept word plus an ending (shortest first,
// so "rests" is dropped only if "rest" itself is kept).
const kept = new Set();
for (const w of [...words].sort((a, b) => a.length - b.length || (a < b ? -1 : 1))) {
  if (!stems(w).some((s) => kept.has(s))) kept.add(w);
}
const base = [...kept].sort();

// Front coding: a digit for the letters shared with the word before (0 to 9), then the rest of the word.
const lines = [];
let prev = "";
let line = "";
let letter = "";
for (const w of base) {
  if (w[0] !== letter && line) { lines.push(line); line = ""; }
  letter = w[0];
  let i = 0;
  while (i < 9 && i < prev.length && i < w.length - 1 && prev[i] === w[i]) i++;
  line += i + w.slice(i);
  prev = w;
}
if (line) lines.push(line);

const NOTICE = `// Made by scripts/make-words.mjs. Don't edit by hand: change the script and run it again.
// ${base.length} base words. Common English words come from SCOWL (Spell Checker Oriented Word Lists),
// http://wordlist.aspell.net/, under this notice:
//
//   Copyright 2000-2018 by Kevin Atkinson
//
//   Permission to use, copy, modify, distribute and sell these word
//   lists, the associated scripts, the output created from the scripts,
//   and its documentation for any purpose is hereby granted without fee,
//   provided that the above copyright notice appears in all copies and
//   that both that copyright notice and this permission notice appear in
//   supporting documentation. Kevin Atkinson makes no representations
//   about the suitability of this array for any purpose. It is provided
//   "as is" without express or implied warranty.
`;

fs.writeFileSync(out, `${NOTICE}\nexport const WORDLIST = [\n${lines.map((l) => `  "${l}",`).join("\n")}\n].join("");\n`);
console.log(`Wrote ${path.relative(process.cwd(), out)}: ${base.length} base words, ${fs.statSync(out).size} bytes`);
