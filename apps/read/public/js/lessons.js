// "How it works" cards, one per level, read aloud before the first question.

import { GROUPS, LETTERS, keyword, HEART_LESSONS } from "./reading.js";
import { snd } from "./letter-sounds.js";
import { SKILL_CARDS } from "./skills.js";
import { MEANING_CARDS } from "./meaning.js";
import { PATTERNS, CODE_PATTERNS, chunks, focusIndexes, wordOf } from "./phonics.js";
import { APP_GRADES } from "./grades.js";
import "./content.js"; // the Studio's lessons first

const letterRow = (group) => `<div class="lesson-letters">${group.map((l) => `
  <span class="lesson-letter lesson-focus"><span class="abc">${l}</span><span class="pic" aria-hidden="true">${keyword(l)[1]}</span></span>`).join("")}</div>`;
const lettersVoice = (group) => `${group.map((l) => `${l} says ${snd(LETTERS[l].sound)}, like ${keyword(l)[0]}.`).join(" ")} Say the sounds with me!`;

export const LESSONS = {
  "p-letters-1": { emoji: "🌱", title: "Letters make sounds", rule: "Every letter makes a sound. Listen, and say it too!", exampleHtml: letterRow(GROUPS[0]), voice: `Every letter makes a sound. ${lettersVoice(GROUPS[0])}` },
  "p-letters-2": { emoji: "🌿", title: "More letters", rule: "Here are six more letters and their sounds.", exampleHtml: letterRow(GROUPS[1]), voice: `Here are more letters! ${lettersVoice(GROUPS[1])} c and k make the same sound!` },
  "p-letters-3": { emoji: "🌳", title: "Even more letters", rule: "Seven more letters. You're learning so many!", exampleHtml: letterRow(GROUPS[2]), voice: `Seven more letters! ${lettersVoice(GROUPS[2])}` },
  "p-letters-4": { emoji: "🌻", title: "The last letters", rule: "The last seven letters! <b>x</b> is special: it says ks at the end, like in fo<b>x</b>. <b>q</b> always brings <b>u</b>: qu.", exampleHtml: letterRow(GROUPS[3]), voice: `The last seven letters! ${lettersVoice(GROUPS[3])} X is special: you hear it at the end of a word, like fox. And q always comes with its friend u!` },
  "p-first-sounds": {
    emoji: "👂", title: "The first sound", rule: "Say a word slowly. The <b>first sound</b> tells you its first letter.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus pic big">🐶</span><span class="lesson-focus"><b>d</b>og</span><span class="lesson-focus abc">d</span></div>`,
    voice: "Say a word slowly, and listen to the very first sound. Dog. {{duh}}, dog. Dog starts with {{duh}}, the letter d!",
  },
  "p-rhymes": {
    emoji: "🎵", title: "Rhyming words", rule: "Words that <b>rhyme</b> sound the same at the end: c<b>at</b>, h<b>at</b>.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus"><span class="pic big">🐱</span><br>c<b>at</b></span><span class="lesson-focus"><span class="pic big">🎩</span><br>h<b>at</b></span></div>`,
    voice: "Words that rhyme sound the same at the end. Cat, hat. They both end with at! Cat and dog don't rhyme.",
  },
  "p-beats": {
    emoji: "🥁", title: "Clap the beats", rule: "Words have <b>beats</b>. Clap, or tap the drum, once for each beat.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus pic big">🍌</span><span class="lesson-focus">ba</span><span class="lesson-focus">na</span><span class="lesson-focus">na</span></div>`,
    voice: "Words have beats. Let's clap banana. Ba. Na. Na. Three beats! Tap the drum once for each beat, then press done.",
  },
  "k-big-little": {
    emoji: "🔠", title: "Big and little letters", rule: "Every letter has a <b>big</b> shape and a <b>little</b> shape. They make the same sound. Find the little one, then the big one!",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus abc">A a</span><span class="lesson-focus abc">B b</span><span class="lesson-focus abc">D d</span></div>`,
    voice: "Every letter has a big shape and a little shape. Big A, little a. Big B, little b. They make the same sound. Big letters start names and sentences!",
  },
  "k-sight": {
    emoji: "👋", title: "Meet the and a", rule: "Some words we don't sound out. We just <b>know</b> them. Two of them are <b>the</b> and <b>a</b>. You will see them in lots of sentences!",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus abc">the</span><span class="lesson-focus abc">a</span><span class="lesson-focus">the <span class="pic big">🐱</span></span><span class="lesson-focus">a <span class="pic big">🎩</span></span></div>`,
    voice: "Some words we don't sound out. We just know them! This word is the. The cat. And this word is a. A hat. You will see the, and a, in lots of sentences. Let's find them!",
  },
  "k-blend": {
    emoji: "🧩", title: "Blend the sounds", rule: "Tap each letter to hear its sound. Then press <b>Blend</b> and slide the sounds together into a word!",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus abc">c</span><span class="lesson-focus abc">a</span><span class="lesson-focus abc">t</span><span class="lesson-focus">→ <span class="pic big">🐱</span></span></div>`,
    voice: "Tap each letter to hear its sound. {{kuh}}. {{ah}}. {{tuh}}. Now slide them together, faster and faster: {{kuh}} {{ah}} {{tuh}}, cat! Then find the picture.",
  },
  "k-build": {
    emoji: "🏗️", title: "Build a word", rule: "Listen to each sound in the word, and put a letter in a box for each sound.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus pic big">☀️</span><span class="lesson-focus abc">s</span><span class="lesson-focus abc">u</span><span class="lesson-focus abc">n</span></div>`,
    voice: "Listen to each sound in a word. Sun. {{sss}}. {{uh}}. {{nnn}}. One letter for each sound: s, u, n. Tap the letters to fill the boxes!",
  },
};

// "Meet is and I" and the other heart-word lessons: the words are shown big, with a phrase that says each one, read aloud.
const nums = ["", "", "Two", "Three"];
for (const h of HEART_LESSONS) {
  const ws = h.words.map(([w]) => w), say = (w) => (w === "I" ? "I" : w);
  const list = ws.length === 2 ? `<b>${ws[0]}</b> and <b>${ws[1]}</b>` : `<b>${ws[0]}</b>, <b>${ws[1]}</b> and <b>${ws[2]}</b>`;
  LESSONS[h.id] = {
    emoji: h.emoji, title: h.title,
    rule: `Some words we don't sound out. We just <b>know</b> them. ${nums[ws.length]} of them are ${list}. You will see them in lots of sentences!`,
    exampleHtml: `<div class="lesson-pair">${h.words.map(([w]) => `<span class="lesson-focus abc">${w}</span>`).join("")}</div>
      <p class="muted small" style="text-align:center;margin:8px 0 0">${h.words.map(([, ph]) => ph).join(" · ")}</p>`,
    voice: `Some words we don't sound out. We just know them! ${h.words.map(([w, ph], i) => `${i === ws.length - 1 ? "And this word is" : "This word is"} ${say(w)}. ${ph[0].toUpperCase()}${ph.slice(1)}.`).join(" ")} You will see them in lots of sentences. Let's find them!`,
  };
}

Object.assign(LESSONS, MEANING_CARDS); // "what does it mean?" cards (meaning.js): built in too
Object.assign(LESSONS, SKILL_CARDS); // last sounds, b/d, p/q, vowels, middle sounds, Swap-a-Sound: built in, never from the Studio

// Phonics levels: how to say the pattern, three example words in chunks, then "let's practice".
const patternIds = new Set();
/** The "How it works" card of every phonics lesson (again after the lessons change). */
export function buildPatternLessons() {
  for (const id of patternIds) delete LESSONS[id];
  patternIds.clear();
  for (const p of [...PATTERNS, ...CODE_PATTERNS].filter((x) => APP_GRADES.includes(x.grade))) { // CODE_PATTERNS: wh/qu and ff/ll/ss/zz
    const ex = p.pictures.slice(0, 3);
    const word = ([spec, emoji]) => {
      const ch = chunks(spec, p.syllables), f = new Set(focusIndexes(p, ch));
      return `<span class="lesson-word lesson-focus"><span class="pic" aria-hidden="true">${emoji}</span><span class="chunked">${ch.map((c, i) => `<span class="chunk${f.has(i) ? " focus" : ""}${c.silent ? " silent" : ""}">${c.t}</span>`).join(p.syllables ? '<span class="dot">·</span>' : "")}</span></span>`;
    };
    patternIds.add(p.id);
    LESSONS[p.id] = {
      emoji: p.emoji, title: p.title, rule: p.teach,
      exampleHtml: `<div class="lesson-words">${ex.map(word).join("")}</div>`,
      voice: `${p.say} Let's practice: ${ex.map(([s]) => wordOf(s)).join(", ")}!`,
    };
    // Cards that need more than the first three picture words (kept here so a saved Studio lesson still gets them).
    if (p.id === "g2-oi-ou") {
      const two = [["c|ow", "🐮", "ow"], ["sn|ow:oh", "☃️", "oh"]];
      LESSONS[p.id] = {
        ...LESSONS[p.id],
        rule: `${p.teach} <b>ow</b> has <b>two sounds</b>: <b>ow</b> in c<b>ow</b>, and <b>oh</b> in sn<b>ow</b>. Try both, then pick the real word!`,
        exampleHtml: `<div class="lesson-words">${word(["c|oi|n", "🪙"])}${two.map(([spec, e, say]) => `${word([spec, e])}`).join("")}</div>
          <p class="muted small" style="text-align:center;margin:8px 0 0">ow says <b>ow</b> (cow) or <b>oh</b> (snow). Try both!</p>`,
        voice: `${p.say} But look out: o, w has two sounds! In cow, it says {{ow}}. In snow, it says {{oh}}. When a word with o, w looks tricky, try both sounds, and pick the one that is a real word. Let's practice: coin, cow, snow!`,
      };
    }
  }
}
buildPatternLessons();
