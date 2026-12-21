// The reading levels, PreK to 5th grade: letters and their sounds, first sounds, rhymes, beats, big and
// little letters, blending and building words, then the phonics lessons in phonics.js.
// Pure data and question making (no DOM); tested in test/reading.test.js.
//
import { PATTERNS, makePhonics, patternById } from "./phonics.js";
import { withSkills, makeSkillQuestion } from "./skills.js";
import "./content.js"; // the Studio's lessons, in place before the levels below are built
import { withMeaning, makeMeaningQuestion, roundOrder } from "./meaning.js"; // "what does it mean?" levels (meaning.js)
import { STORIES } from "./stories.js"; // 1st grade's Stories: readings with questions, also from the Studio (stories.js)

// Letter order follows the common early-phonics groups: s a t p i n, then m d g o c k, then e u r h b f l,
// then the rest (j v w x y z q).
//
// Shared by Letter Lane (PreK, K) and Read Aloud (1st to 5th grade): grades.js says which grades an app shows.
import { APP_GRADES } from "./grades.js";

const ALL_GRADES = [
  { n: 1, title: "PreK", emoji: "🐣", blurb: "Big and little letters and all 26 letter sounds, then first sounds, last sounds, look-alike letters, rhymes and beats.",
    levels: ["Letters and their sounds", "Listening for sounds"] },
  { n: 2, title: "Kindergarten", emoji: "🦊", blurb: "Blending and building words, vowels and consonants, short vowels one at a time, middle sounds, Swap-a-Sound, -ck, ff ll ss zz, sh ch th, wh and qu, two words in one, adding -s, and little sentences.",
    levels: ["Blend and build, then short a, i, o", "Short u and e, and more"] },
  { n: 3, title: "1st Grade", emoji: "🦉", blurb: "Blends at the start and end, two-part words, and the endings -ing, -er, -ed, -es and -ly.",
    levels: ["Blends", "Two-part words and endings"] },
  { n: 4, title: "2nd Grade", emoji: "🦅", blurb: "Long vowels (magic e, ai, ee, oa, igh, y), bossy r, oi and ou, soft c and g, silent letters, tch and dge.",
    levels: ["Long vowels", "Bossy r, oi and ou, soft c and g, silent letters"] },
  { n: 5, title: "3rd Grade", emoji: "🦁", blurb: "Big words in chunks, oo and aw, prefixes (un-, re-), and endings like -tion, -ful and -ness.",
    levels: ["Big words, oo and aw, beginnings", "Endings"] },
  { n: 6, title: "4th Grade", emoji: "🐻", blurb: "Open and closed syllables, ph and gh, tricky ea, ie and ei; then prefixes that count, mis-, over-, sub-, and -er, -or, -ist.",
    levels: ["Long words, syllable by syllable", "Word parts at the start and end"] },
  { n: 7, title: "5th Grade", emoji: "🐳", blurb: "Greek and Latin roots (tele, micro, port, spect, tract); then the endings -sion, -sure, -ous, -able, and word cousins.",
    levels: ["Roots from long ago", "Endings and word cousins"] },
];
export const GRADES = ALL_GRADES.filter((g) => APP_GRADES.includes(g.n));

export const GROUPS = [
  ["s", "a", "t", "p", "i", "n"],
  ["m", "d", "g", "o", "c", "k"],
  ["e", "u", "r", "h", "b", "f", "l"],
  ["j", "v", "w", "x", "y", "z", "q"],
];
export const ALL_LETTERS = GROUPS.flat();

export { LETTERS, keyword, soundSay } from "./letter-sounds.js";
import { LETTERS, keyword, soundSay, snd } from "./letter-sounds.js";

export const RHYMES = [
  [["cat", "🐱"], ["hat", "🎩"]], [["dog", "🐶"], ["frog", "🐸"]], [["bee", "🐝"], ["tree", "🌳"]],
  [["star", "⭐"], ["car", "🚗"]], [["moon", "🌙"], ["spoon", "🥄"]], [["cake", "🎂"], ["snake", "🐍"]],
  [["bear", "🐻"], ["chair", "🪑"]], [["fox", "🦊"], ["box", "📦"]], [["goat", "🐐"], ["boat", "⛵"]],
  [["king", "🤴"], ["ring", "💍"]], [["bell", "🔔"], ["shell", "🐚"]], [["house", "🏠"], ["mouse", "🐭"]],
  [["sock", "🧦"], ["clock", "🕰️"]], [["ten", "🔟"], ["hen", "🐔"]], [["bread", "🍞"], ["bed", "🛏️"]],
  [["nose", "👃"], ["rose", "🌹"]], [["light", "💡"], ["kite", "🪁"]], [["train", "🚂"], ["rain", "🌧️"]],
];

/** Words and their beats (syllables), said with a clear pause between beats ("ba · na · na": kit/tts.js), or Mom's or
 * Dad's recording of the sound-out (angelio.org/admin/sounds, Sound-outs). */
export const BEATS = [
  ["cat", "🐱", ["cat"]], ["sun", "☀️", ["sun"]], ["dog", "🐶", ["dog"]], ["fish", "🐟", ["fish"]], ["bus", "🚌", ["bus"]],
  ["apple", "🍎", ["ap", "ple"]], ["tiger", "🐯", ["ti", "ger"]], ["rabbit", "🐰", ["rab", "bit"]], ["pizza", "🍕", ["piz", "za"]],
  ["monkey", "🐵", ["mon", "key"]], ["rainbow", "🌈", ["rain", "bow"]], ["candle", "🕯️", ["can", "dle"]],
  ["banana", "🍌", ["ba", "na", "na"]], ["elephant", "🐘", ["el", "e", "phant"]], ["butterfly", "🦋", ["but", "ter", "fly"]],
  ["dinosaur", "🦕", ["di", "no", "saur"]], ["octopus", "🐙", ["oc", "to", "pus"]], ["umbrella", "☂️", ["um", "brel", "la"]],
  ["caterpillar", "🐛", ["cat", "er", "pil", "lar"]], ["watermelon", "🍉", ["wa", "ter", "mel", "on"]], ["alligator", "🐊", ["al", "li", "ga", "tor"]],
];

/** Three-letter words (consonant, short vowel, consonant) with a clear picture. Only letters from GROUPS. */
export const CVC = [
  ["cat", "🐱"], ["hat", "🎩"], ["bat", "🦇"], ["rat", "🐀"], ["map", "🗺️"], ["pan", "🍳"],
  ["pig", "🐷"], ["pin", "📌"], ["dog", "🐶"], ["log", "🪵"], ["sun", "☀️"], ["bus", "🚌"],
  ["bug", "🐛"], ["bed", "🛏️"], ["hen", "🐔"], ["ten", "🔟"], ["pen", "🖊️"], ["cup", "🥤"],
  ["nut", "🥜"], ["leg", "🦵"], ["lip", "👄"], ["pot", "🍲"], ["fin", "🦈"],
];

/** Words we "just know" (not sounded out): taught once, before the first short-vowel sentences. */
export const SIGHT = [["the", "the cat"], ["a", "a hat"]];
/**
 * Heart-word lessons ("Meet is and I"): each word with a short phrase that says it, taught just before the first
 * lesson whose sentences need it (`before`). They are built in here, not in the Studio's saved lessons, so they always
 * show. `npm test` (hearts.test.js) walks the menu and fails if a sentence word is neither sounded out from the sounds
 * taught so far nor taught here first. Never reword a sentence to dodge a word: add the word here.
 */
export const HEART_LESSONS = [
  { id: "k-heart-is-i", title: "Meet is and I", emoji: "🙋", before: "k-short-i", words: [["is", "it is hot"], ["I", "I can hop"]] },
  { id: "k-heart-see-on", title: "Meet see and on", emoji: "👀", before: "k-short-i", words: [["see", "I see a bug"], ["on", "on the bed"]] },
  { id: "k-heart-has-to", title: "Meet has and to", emoji: "✋", before: "k-short-o", words: [["has", "Mom has a hat"], ["to", "go to bed"]] },
  { id: "k-heart-have-fast", title: "Meet have and fast", emoji: "💨", before: "k-short-e", words: [["have", "I have a pen"], ["fast", "a fast car"]] },
  { id: "k-heart-my-quack", title: "Meet my and quack", emoji: "🦆", before: "k-ck", words: [["my", "my hat"], ["quack", "the duck says quack"]] },
  { id: "k-heart-for-ate-two", title: "Meet for, ate and two", emoji: "🎁", before: "k-compound", words: [["for", "a hat for you"], ["ate", "he ate a pear"], ["two", "two cats"]] },
];
/** Lesson id → [word, phrase] pairs, for every "words we just know" lesson. */
export const SIGHT_LESSONS = { "k-sight": SIGHT, ...Object.fromEntries(HEART_LESSONS.map((h) => [h.id, h.words])) };
const SIGHT_DECOYS = ["cat", "hat", "sat", "map", "dad", "pan"];
/** Put each heart-word lesson just before the lesson it is `before`, if that lesson is in the list (the Studio may have removed it). */
const withHearts = (list) => list.flatMap((s) => [
  ...HEART_LESSONS.filter((h) => h.before === s.id).map((h) => ({ id: h.id, grade: s.grade, level: s.level, type: "sight", title: h.title, emoji: h.emoji, before: h.before })),
  s,
]);

const phonics = (grade, level) => PATTERNS.filter((p) => p.grade === grade && p.level === level && !p.hidden)
  .map((p) => ({ id: p.id, grade, level, type: "phonics", pattern: p.id, title: p.title, emoji: p.emoji }));

/** The Stories of a grade, after its phonics levels: one level each, id "story-<reading id>". Empty until the readings have loaded. */
const storyStages = (grade) => STORIES.filter((s) => s.grade === grade).map((s) => ({ id: `story-${s.id}`, grade, level: 3, type: "story", title: s.title, emoji: "📖", story: s }));

export const allStages = () => withMeaning(withSkills([
  // PreK, Level 1: the letters
  { id: "p-letters-1", grade: 1, level: 1, type: "letters", group: 0, title: "Letters s a t p i n", emoji: "🌱" },
  { id: "p-letters-2", grade: 1, level: 1, type: "letters", group: 1, title: "Letters m d g o c k", emoji: "🌿" },
  { id: "p-letters-3", grade: 1, level: 1, type: "letters", group: 2, title: "Letters e u r h b f l", emoji: "🌳" },
  { id: "p-letters-4", grade: 1, level: 1, type: "letters", group: 3, title: "Letters j v w x y z q", emoji: "🌻" },
  { id: "k-big-little", grade: 1, level: 1, type: "case", title: "Big and Little Letters", emoji: "🔠" },
  // PreK, Level 2: listening for sounds
  { id: "p-first-sounds", grade: 1, level: 2, type: "first", title: "First Sounds", emoji: "👂" },
  { id: "p-rhymes", grade: 1, level: 2, type: "rhyme", title: "Rhyme Time", emoji: "🎵" },
  { id: "p-beats", grade: 1, level: 2, type: "beats", title: "Clap the Beats", emoji: "🥁" },
  // Kindergarten: blending and building come first (PreK taught every letter's sound, so a child can already blend
  // c-a-t), because every short-vowel lesson after them says "Sound it out!". Then short vowels one at a time (phonics.js).
  // The order lives here, not in the Studio's saved lessons, so it holds whatever the Studio copy says.
  { id: "k-blend", grade: 2, level: 1, type: "blend", title: "Blend It!", emoji: "🧩" },
  { id: "k-build", grade: 2, level: 1, type: "build", title: "Build It!", emoji: "🏗️" },
  { id: "k-sight", grade: 2, level: 1, type: "sight", title: "Meet the and a", emoji: "👋", before: "k-short-a" },
  ...withHearts(phonics(2, 1)),
  ...withHearts(phonics(2, 2)),
  // 1st to 5th grade (Read Aloud): phonics.js, two levels each
  ...[3, 4, 5, 6, 7].flatMap((g) => [...phonics(g, 1), ...phonics(g, 2), ...storyStages(g)]),
]));
export let STAGES = allStages().filter((s) => APP_GRADES.includes(s.grade));
/** Build the levels again after the lessons change (the Studio's preview, or a fresher copy). */
export function rebuildStages() { STAGES = allStages().filter((s) => APP_GRADES.includes(s.grade)); }
export const stageById = (id) => STAGES.find((s) => s.id === id);
export const PER_STAGE = 8;

// ───────── random ─────────
export function seeded(seed) {
  let t = seed >>> 0;
  return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
const pick = (rand, a) => a[Math.floor(rand() * a.length)];
const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const others = (pool, not, n, rand) => shuffle(pool.filter((x) => !not.includes(x)), rand).slice(0, n);
/** Letters that sound the same (c and k) never appear together as choices. */
const sameSound = (a, b) => LETTERS[a].sound === LETTERS[b].sound;
function letterChoices(answer, pool, n, rand) {
  const picked = [answer];
  for (const l of shuffle(pool, rand)) {
    if (picked.length >= n) break;
    if (!picked.some((p) => p === l || sameSound(p, l))) picked.push(l); // never two letters with the same sound (c, k)
  }
  return shuffle(picked, rand);
}

// ───────── questions ─────────
// Every question: { type, prompt (on screen), say (spoken), answer, choices, ... }

export function makeQuestion(stage, k, rand) {
  switch (stage.type) {
    case "letters": {
      // Questions 1–5: hear a letter's sound and find it. 6–8: which picture starts (x: ends) with a letter?
      const group = GROUPS[stage.group];
      const l = stage._order ? stage._order[k % stage._order.length] : group[k % group.length];
      if (k < 5) {
        return { type: "letters", letter: l, prompt: `Find the letter that says ${LETTERS[l].sound}`, say: `Find the letter that says ${soundSay(l)}.`,
          answer: l, choices: letterChoices(l, group, 4, rand), picture: keyword(l) };
      }
      const right = pick(rand, LETTERS[l].words), ends = !!LETTERS[l].ends;
      const wrong = others(group.filter((x) => !sameSound(x, l) && !LETTERS[x].ends), [l], 2, rand).map((x) => pick(rand, LETTERS[x].words));
      const choices = shuffle([right, ...wrong], rand).map(([w, e]) => ({ word: w, emoji: e }));
      const list = `${choices[0].word}, ${choices[1].word}, or ${choices[2].word}`;
      return { type: "letters-picture", letter: l, ends, prompt: `Which one ${ends ? "ends" : "starts"} with ${l}?`, say: `Which one ${ends ? "ends" : "starts"} with ${l}? ${soundSay(l)}. ${list}?`,
        answer: right[0], choices };
    }
    case "first": {
      const l = pick(rand, ALL_LETTERS.filter((x) => !LETTERS[x].ends));
      const [w, e] = pick(rand, LETTERS[l].words);
      return { type: "first", word: w, emoji: e, prompt: `${w} starts with…`, say: `${w}. What sound does ${w} start with?`, answer: l, choices: letterChoices(l, ALL_LETTERS, 4, rand) };
    }
    case "rhyme": {
      const [a, b] = pick(rand, RHYMES);
      const pool = RHYMES.flat().filter(([w]) => w !== a[0] && w !== b[0] && !rhymes(w, a[0]));
      const wrong = shuffle(pool, rand).slice(0, 2);
      const choices = shuffle([b, ...wrong], rand).map(([w, e]) => ({ word: w, emoji: e }));
      const list = `${choices[0].word}, ${choices[1].word}, or ${choices[2].word}`;
      return { type: "rhyme", word: a[0], emoji: a[1], prompt: `What rhymes with ${a[0]}?`, say: `What rhymes with ${a[0]}? ${list}?`,
        answer: b[0], choices };
    }
    case "beats": {
      const [w, e, parts] = pick(rand, BEATS);
      return { type: "beats", word: w, emoji: e, parts, prompt: `How many beats in ${w}?`, say: `${w}. ${parts.join(" · ")}. Tap the drum for each beat!`, answer: parts.length };
    }
    case "case": {
      // Every other question goes the other way: little letter shown, find the big one.
      const l = pick(rand, ALL_LETTERS), choices = letterChoices(l, ALL_LETTERS, 4, rand);
      if (k % 2) return { type: "case", up: true, letter: l, prompt: `Find big ${l.toUpperCase()}`, say: `This is little ${l}. Find big ${l.toUpperCase()}.`,
        answer: l.toUpperCase(), choices: choices.map((x) => x.toUpperCase()), big: l.toUpperCase(), shown: l };
      return { type: "case", letter: l, prompt: `Find little ${l}`, say: `This is big ${l.toUpperCase()}. Find little ${l}.`, answer: l, choices, big: l.toUpperCase(), shown: l.toUpperCase() };
    }
    case "sight": {
      // Words we just know: hear one and tap it, among the lesson's other words and a sounded-out one. Takes turns.
      const set = SIGHT_LESSONS[stage.id] ?? SIGHT;
      const [w, phrase] = set[k % set.length];
      const choices = [w, ...shuffle(set.map(([x]) => x).filter((x) => x !== w), rand), pick(rand, SIGHT_DECOYS), pick(rand, SIGHT_DECOYS)]
        .filter((x, i, a) => a.indexOf(x) === i).slice(0, 3); // the word, the lesson's other words, then sounded-out decoys
      return { type: "sight", word: w, phrase, prompt: `Find the word “${w}”`, say: `Find the word: ${w}. Like in ${phrase}.`,
        answer: w, choices: shuffle(choices, rand).map((x) => ({ word: x })) };
    }
    case "blend": {
      const [w, e] = pick(rand, CVC);
      const wrong = shuffle(CVC.filter(([x]) => x !== w), rand).slice(0, 2);
      return { type: "blend", word: w, emoji: e, letters: [...w], prompt: "Tap each letter, then blend!", say: "Tap each letter to hear its sound. Then slide to blend them into a word!",
        answer: w, choices: shuffle([[w, e], ...wrong], rand).map(([x, y]) => ({ word: x, emoji: y })) };
    }
    case "build": {
      const [w, e] = pick(rand, CVC);
      const extra = others(ALL_LETTERS, [...w], 3, rand);
      return { type: "build", word: w, emoji: e, letters: [...w], prompt: `Build the word`, say: `Let's build ${w}. ${[...w].map((l) => snd(LETTERS[l].sound)).join("... ")}. ${w}!`,
        answer: w, tiles: shuffle([...w, ...extra], rand) };
    }
    case "meaning": return makeMeaningQuestion(stage, k, rand);
    default: return makeSkillQuestion(stage, k, rand); // last sounds, b/d, vowels, middle sounds, Swap-a-Sound (skills.js)
  }
  throw new Error(`unknown stage type ${stage.type}`);
}

/** Rough rhyme test: same ending sound (last vowel onwards). Used to keep wrong choices from rhyming. */
export function rhymes(a, b) {
  const end = (w) => w.replace(/^[^aeiouy]*([aeiouy].*)$/, "$1").slice(-3);
  return a !== b && end(a) === end(b);
}

export function makeStage(stage, seed = Date.now()) {
  const rand = seeded(seed);
  if (stage.type === "phonics") return makePhonics(patternById(stage.pattern), rand).map((q) => ({ ...q, pattern: stage.pattern }));
  if (stage.type === "letters") stage = { ...stage, _order: shuffle(GROUPS[stage.group], rand) }; // six different letters each round
  if (stage.type === "meaning") stage = { ...stage, _order: roundOrder(stage, rand) }; // every item once before any repeats
  const out = [];
  for (let k = 0; k < PER_STAGE; k++) {
    let q, tries = 0;
    do q = makeQuestion(stage, k, rand);
    while (tries++ < 30 && out.some((p) => p.prompt === q.prompt && p.answer === q.answer && p.word === q.word));
    out.push(q);
  }
  return out;
}

// 3 stars only with no mistakes (matches the giant sticker); any mistake: mini sticker, yellow dot.
export const starsFor = (mistakes) => (mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1);
