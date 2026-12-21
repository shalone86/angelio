// Letter Lane's "listening and looking" skills, built in here (not in the Studio's saved lessons, like HEART_LESSONS in
// reading.js) so a Studio save can never wipe them out: last sounds, look-alike letters (b/d, p/q), vowels and
// consonants, middle sounds, Swap-a-Sound. (wh/qu and ff/ll/ss/zz are phonics lessons: CODE_PATTERNS in phonics.js.)
// Pure data and question making (no DOM); tested in test/skills.test.js. Identical copy in apps/read (reading.js
// and lessons.js import it there too).
//
import { LETTERS, soundSay, snd } from "./letter-sounds.js";

/** The new levels. `after` = the level each one follows (the Studio may remove a phonics lesson: then it goes to the end of its level). */
export const SKILL_STAGES = [
  { id: "p-last-sounds", grade: 1, level: 2, type: "end", title: "Last Sounds", emoji: "🔚", after: "p-first-sounds" },
  { id: "p-b-d", grade: 1, level: 2, type: "look", pair: "bd", title: "b or d?", emoji: "🅱️", after: "p-last-sounds" },
  { id: "p-p-q", grade: 1, level: 2, type: "look", pair: "pq", title: "p or q?", emoji: "🅿️", after: "p-b-d" },
  { id: "k-vowels", grade: 2, level: 1, type: "vowel", title: "Vowels and Consonants", emoji: "🔤", after: "k-build" },
  { id: "k-middle-sounds", grade: 2, level: 2, type: "middle", title: "Middle Sounds", emoji: "🥪", after: "k-short-e" },
  { id: "k-swap", grade: 2, level: 2, type: "swap", title: "Swap-a-Sound", emoji: "🔄", after: "k-middle-sounds" },
  { id: "k-floss", grade: 2, level: 2, type: "phonics", pattern: "k-floss", title: "ff, ll, ss, zz", emoji: "🔔", after: "k-ck" },
  { id: "k-wh-qu", grade: 2, level: 2, type: "phonics", pattern: "k-wh-qu", title: "wh and qu", emoji: "🐋", after: "k-sh-ch-th" },
];

/** Put each new level right after the one it follows (or at the end of its own level if that one is gone). */
export function withSkills(list) {
  const out = list.slice();
  for (const s of SKILL_STAGES) {
    if (out.some((x) => x.id === s.id)) continue;
    let i = out.findIndex((x) => x.id === s.after);
    if (i < 0) for (let k = out.length - 1; k >= 0; k--) if (out[k].grade === s.grade && out[k].level === s.level) { i = k; break; }
    if (i < 0) i = out.length - 1;
    const { after, ...stage } = s;
    out.splice(i + 1, 0, stage);
  }
  return out;
}

const pick = (rand, a) => a[Math.floor(rand() * a.length)];
const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ───────── words ─────────
/** Short words with a clear picture: [word, emoji]. Every letter is one of the 26 taught in PreK. */
export const SOUND_WORDS = [
  ["cat", "🐱"], ["cap", "🧢"], ["hat", "🎩"], ["bat", "🦇"], ["rat", "🐀"], ["map", "🗺️"], ["pan", "🍳"], ["van", "🚐"], ["bag", "👜"], ["jam", "🍯"],
  ["pig", "🐷"], ["pin", "📌"], ["lip", "👄"], ["dog", "🐶"], ["log", "🪵"], ["pot", "🍲"], ["mop", "🧹"],
  ["sun", "☀️"], ["bus", "🚌"], ["bug", "🐛"], ["cup", "🥤"], ["nut", "🥜"], ["tub", "🛁"],
  ["bed", "🛏️"], ["hen", "🐔"], ["ten", "🔟"], ["pen", "🖊️"], ["leg", "🦵"], ["net", "🥅"], ["web", "🕸️"], ["jet", "✈️"],
];
const emojiOf = Object.fromEntries(SOUND_WORDS);

/** Letters whose sounds a child (or a voice) can mix up when the word is only heard: never choices together. */
const NEAR = { t: "d", d: "t", p: "b", b: "p", g: "kc", k: "gc", c: "gk", f: "v", v: "f", s: "z", z: "s", m: "n", n: "m" };
const near = (a, b) => (NEAR[a] ?? "").includes(b) || a === b || LETTERS[a].sound === LETTERS[b].sound;
const ALL = Object.keys(LETTERS).filter((l) => l !== "x" && l !== "q" && l !== "y");

/** Words for each ending letter: only words whose last letter says its own sound (not x or s-as-z). */
export const endWords = () => SOUND_WORDS.filter(([w]) => ALL.includes(w[w.length - 1]));
const endChoices = (word, rand) => {
  const ans = word[word.length - 1], used = new Set(word);
  const pool = shuffle(ALL.filter((l) => !used.has(l) && !near(l, ans)), rand), picked = [];
  for (const l of pool) if (picked.length < 3 && !picked.some((p) => near(p, l))) picked.push(l);
  return shuffle([ans, ...picked], rand);
};

/** Middle sounds: the vowel to find and the two vowels shown with it (never one that sounds close: e/i, a/e, o/u…). */
export const VOWELS = ["a", "e", "i", "o", "u"];
const FAR = { a: ["i", "o"], e: ["o", "u"], i: ["o", "u"], o: ["i", "e"], u: ["i", "e"] };

/** Swap-a-Sound pairs: [from, to, where]. Both words have a picture (SOUND_WORDS); exactly one sound changes. */
export const SWAPS = [
  ["cat", "hat", "first"], ["cat", "bat", "first"], ["cat", "rat", "first"], ["hat", "bat", "first"], ["hat", "cat", "first"], ["bat", "cat", "first"], ["rat", "cat", "first"],
  ["hen", "ten", "first"], ["ten", "hen", "first"], ["pen", "hen", "first"], ["pen", "ten", "first"], ["hen", "pen", "first"], ["ten", "pen", "first"],
  ["dog", "log", "first"], ["log", "dog", "first"], ["pan", "van", "first"], ["van", "pan", "first"],
  ["pig", "pin", "last"], ["pin", "pig", "last"], ["bat", "bag", "last"], ["bag", "bat", "last"], ["bug", "bus", "last"], ["bus", "bug", "last"], ["cat", "cap", "last"], ["cap", "cat", "last"],
  ["pin", "pen", "middle"], ["pen", "pin", "middle"], ["pin", "pan", "middle"], ["pan", "pin", "middle"], ["pan", "pen", "middle"], ["pen", "pan", "middle"],
  ["bug", "bag", "middle"], ["bag", "bug", "middle"], ["cap", "cup", "middle"], ["cup", "cap", "middle"],
];
const SWAP_POOL = SWAPS;
const WHERE = { first: 0, last: 2, middle: 1 };
/** Which letter changes, and from what to what. */
export function swapOf([from, to, where]) {
  const i = WHERE[where];
  return { from, to, where, i, old: from[i], now: to[i], emoji: emojiOf[to], fromEmoji: emojiOf[from] };
}

/** Look-alike letters. Words that start with each (never one with the twin letter anywhere in it: no bed, no bird). */
export const LOOK = {
  bd: { letters: ["b", "d"], words: { b: [["bus", "🚌"], ["bee", "🐝"], ["bear", "🐻"], ["banana", "🍌"], ["bat", "🦇"], ["bug", "🐛"], ["ball", "⚽"]],
    d: [["dog", "🐶"], ["duck", "🦆"], ["drum", "🥁"], ["donut", "🍩"], ["dish", "🍽️"], ["door", "🚪"], ["dinosaur", "🦕"]] } },
  pq: { letters: ["p", "q"], words: { p: [["pig", "🐷"], ["pizza", "🍕"], ["pear", "🍐"], ["penguin", "🐧"], ["pen", "🖊️"], ["pan", "🍳"]],
    q: [["queen", "👸"], ["quilt", "🛏️"], ["quack", "🦆"], ["question", "❓"]] } },
};

// ───────── questions ─────────
export function makeSkillQuestion(stage, k, rand) {
  switch (stage.type) {
    case "end": {
      const [w, e] = pick(rand, endWords()), ans = w[w.length - 1];
      return { type: "end", word: w, emoji: e, prompt: `${w} ends with…`, say: `${w}. What is the very last sound in ${w}?`, answer: ans, choices: endChoices(w, rand) };
    }
    case "middle": {
      const [w, e] = pick(rand, SOUND_WORDS.filter(([x]) => x.length === 3 && VOWELS.includes(x[1]))), ans = w[1];
      return { type: "middle", word: w, emoji: e, prompt: `The middle sound of ${w}…`, say: `${w}. What is the middle sound in ${w}?`, answer: ans, choices: shuffle([ans, ...FAR[ans]], rand) };
    }
    case "vowel": {
      // Even questions: find the vowel among 3. Odd: find the consonant among 3.
      const wantVowel = k % 2 === 0, cons = ALL.filter((l) => !VOWELS.includes(l) && l !== "w");
      const ans = wantVowel ? pick(rand, VOWELS) : pick(rand, cons);
      const others = [];
      for (const l of shuffle(wantVowel ? cons : VOWELS, rand)) if (others.length < 2 && !near(l, ans) && !others.some((o) => near(o, l))) others.push(l);
      const kind = wantVowel ? "vowel" : "consonant";
      return { type: "vowel", kind, prompt: `Find the ${kind}`, say: `${wantVowel ? "Vowels are a, e, i, o, and u." : "Every letter that is not a, e, i, o, or u is a consonant."} Which one is a ${kind}?`,
        answer: ans, choices: shuffle([ans, ...others], rand) };
    }
    case "swap": {
      // Questions 1–3 change the first sound, 4–5 the last, 6–8 the middle.
      const where = k < 3 ? "first" : k < 5 ? "last" : "middle";
      const [from, to, w] = pick(rand, SWAP_POOL.filter(([, , x]) => x === where));
      const s = swapOf([from, to, w]);
      const wrong = shuffle(SOUND_WORDS.filter(([x]) => x !== to && x !== from && emojiOf[x] !== s.emoji && emojiOf[x] !== s.fromEmoji), rand).slice(0, 1);
      const choices = shuffle([[to, s.emoji], [from, s.fromEmoji], ...wrong], rand).map(([x, y]) => ({ word: x, emoji: y }));
      const kindWord = { first: "first", last: "last", middle: "middle" }[where];
      return { type: "swap", ...s, letters: [...from], prompt: `Change ${s.old} to ${s.now}`,
        say: `This word is ${from}. Take away ${snd(LETTERS[s.old].sound)}, the ${kindWord} sound. Put in ${snd(LETTERS[s.now].sound)}. What new word do you make?`,
        answer: to, choices };
    }
    case "look": {
      const set = LOOK[stage.pair], [a, b] = shuffle(set.letters, rand), l = pick(rand, [a, b]);
      if (k % 2 === 0) {
        // hear a word, tap its first letter (only the two look-alikes to pick from)
        const [w, e] = pick(rand, set.words[l]);
        return { type: "look", word: w, emoji: e, prompt: `${w} starts with…`, say: `${w}. Which letter does ${w} start with?`, answer: l, choices: shuffle(set.letters, rand) };
      }
      // see a big letter, tap the picture that starts with it
      const [rw, re] = pick(rand, set.words[l]), twin = set.letters.find((x) => x !== l);
      const wrong = shuffle(set.words[twin], rand).slice(0, 2).map(([w, e]) => ({ word: w, emoji: e }));
      const choices = shuffle([{ word: rw, emoji: re }, ...wrong], rand);
      return { type: "letters-picture", letter: l, ends: false, prompt: `Which one starts with ${l}?`,
        say: `Which one starts with ${l}? ${soundSay(l)}. ${choices[0].word}, ${choices[1].word}, or ${choices[2].word}?`, answer: rw, choices, look: true };
    }
  }
  throw new Error(`unknown stage type ${stage.type}`);
}

// ───────── the "How it works" cards ─────────
const big = (t, extra = "") => `<span class="lesson-focus abc${extra}">${t}</span>`;
const pic = (e) => `<span class="pic big" aria-hidden="true">${e}</span>`;
export const SKILL_CARDS = {
  "p-last-sounds": {
    emoji: "🔚", title: "Meet the last sound", rule: "Words have a <b>last sound</b> too. Say a word slowly, and listen to the very <b>end</b>.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus pic big">🐶</span><span class="lesson-focus">do<b>g</b></span><span class="lesson-focus abc">g</span></div>`,
    voice: `Words have a last sound too. Say a word slowly, and listen to the very end. Dog. Do... {{guh}}. Dog ends with {{guh}}, the letter g! Let's find the last sound.`,
  },
  "p-b-d": {
    emoji: "🅱️", title: "Meet b and d", rule: "<b>b</b> and <b>d</b> look like twins, but they are not the same! <b>b</b> has its stick on the <b>left</b>: <b>b</b> for <b>b</b>us. <b>d</b> has its stick on the <b>right</b>: <b>d</b> for <b>d</b>og.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus">${big("b", " look-abc")}<br>🚌 bus</span><span class="lesson-focus">${big("d", " look-abc")}<br>🐶 dog</span></div>`,
    voice: `These two letters look like twins, but they are not the same! The letter b has its stick on the left. B says {{buh}}, like bus. The letter d has its stick on the right. D says {{duh}}, like dog. Look at the stick, and listen to the sound!`,
  },
  "p-p-q": {
    emoji: "🅿️", title: "Meet p and q", rule: "<b>p</b> and <b>q</b> look like twins, but they are not the same! <b>p</b> has its tail down on the <b>left</b>: <b>p</b> for <b>p</b>ig. <b>q</b> has its tail down on the <b>right</b>: <b>q</b> for <b>q</b>ueen.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus">${big("p", " look-abc")}<br>🐷 pig</span><span class="lesson-focus">${big("q", " look-abc")}<br>👸 queen</span></div>`,
    voice: `These two letters look like twins, but they are not the same! The letter p has its tail down on the left. P says {{puh}}, like pig. The letter q has its tail down on the right. Q says {{kwuh}}, like queen. Look at the tail, and listen to the sound!`,
  },
  "k-vowels": {
    emoji: "🔤", title: "Meet vowels and consonants", rule: "Five letters are <b>vowels</b>: <b>a e i o u</b>. Every other letter is a <b>consonant</b>. Most words have a vowel in the middle: c<b>a</b>t, p<b>i</b>g, s<b>u</b>n.",
    exampleHtml: `<div class="lesson-pair">${["a", "e", "i", "o", "u"].map((l) => big(l, " vowel-mark")).join("")}</div>
      <p class="muted small" style="text-align:center;margin:8px 0 0">vowels: a e i o u · all the rest are consonants</p>`,
    voice: `Five letters are special. They are called vowels: a, e, i, o, u. Every other letter is a consonant, like b, c, d, and f. Most words have a vowel in the middle: cat, pig, sun. Let's find the vowels!`,
  },
  "k-middle-sounds": {
    emoji: "🥪", title: "Meet the middle sound", rule: "A word has a <b>first</b> sound, a <b>middle</b> sound, and a <b>last</b> sound. The middle sound is the vowel: c<b>a</b>t.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus pic big">🐱</span><span class="lesson-focus abc">c</span><span class="lesson-focus abc">a</span><span class="lesson-focus abc">t</span></div>`,
    voice: `A word has a first sound, a middle sound, and a last sound. Cat. {{kuh}}, {{ah}}, {{tuh}}. The first sound is {{kuh}}. The middle sound is {{ah}}. The last sound is {{tuh}}. Let's find the middle sound!`,
  },
  "k-swap": {
    emoji: "🔄", title: "Meet Swap-a-Sound", rule: "Change <b>one sound</b> and you make a <b>new word</b>! Take away <b>c</b>, put in <b>h</b>: c<b>at</b> becomes <b>h</b>at.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus">🐱<br>${big("cat")}</span><span class="lesson-focus abc">➜</span><span class="lesson-focus">🎩<br>${big("hat")}</span></div>`,
    voice: `Change one sound, and you make a new word! Look. Cat. Take away {{kuh}}, and put in {{huh}}. Hat! Cat becomes hat. Let's swap some sounds!`,
  },
};
