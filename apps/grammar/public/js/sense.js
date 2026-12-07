// Grammar Sense: Fast question generator for quick-fire grammar drills.
// 8 questions per round, Grade 1 to Grade 5.
// Grades 1-3: one bank of 8, all of it each round. Grades 4-5: a few questions on every topic of that grade's
// Grammar! levels (upper.js), new sentences so it's fresh practice, and a round takes one question per topic.
// A question can carry `sentence` (shown big under the question, with _____ for a blank that fills in when
// solved), `spoken` (read after a right answer), and `feedback` (what to say for one wrong choice).
// Book titles are written *like this* and shown slanted. test/sense.test.js checks every bank.

export const SENSE_LEVELS = [
  {
    id: "sense-g1",
    grade: 1,
    title: "Grade 1 Sense",
    emoji: "🐣",
    blurb: "Capitals, finger spaces, end marks, and nouns/verbs.",
  },
  {
    id: "sense-g2",
    grade: 2,
    title: "Grade 2 Sense",
    emoji: "🦊",
    blurb: "Proper nouns, commas in lists, contractions, and adverbs.",
  },
  {
    id: "sense-g3",
    grade: 3,
    title: "Grade 3 Sense",
    emoji: "🦉",
    blurb: "Quotes, possessives, prepositions, and subject-verb agreement.",
  },
  {
    id: "sense-g4",
    grade: 4,
    title: "Grade 4 Sense",
    emoji: "🦅",
    blurb: "Subjects, run-ons, joining words, sound-alikes, and more.",
  },
  {
    id: "sense-g5",
    grade: 5,
    title: "Grade 5 Sense",
    emoji: "🦁",
    blurb: "Perfect tenses, pairs, commas, titles, and one from 4th grade.",
  },
];

export const SENSE_QUESTIONS_PER_ROUND = 8;

const G1_ITEMS = [
  {
    q: "Which word is a NOUN (person, place, thing)?",
    answer: "puppy",
    choices: ["puppy", "ran", "quickly", "blue"],
    pos: "noun",
    hint: "A noun names a person, place, or thing!",
  },
  {
    q: "Which word is a VERB (action word)?",
    answer: "jumped",
    choices: ["jumped", "apple", "happy", "the"],
    pos: "verb",
    hint: "A verb tells what someone is doing!",
  },
  {
    q: "Which word is an ADJECTIVE (describing word)?",
    answer: "fluffy",
    choices: ["fluffy", "dog", "barked", "they"],
    pos: "adjective",
    hint: "Adjectives describe color, size, or feelings!",
  },
  {
    q: "Which sentence starts with a capital letter correctly?",
    answer: "The sun is warm.",
    choices: ["The sun is warm.", "the sun is warm.", "tHe sun is warm."],
    hint: "The very first letter must be uppercase!",
  },
  {
    q: "Which sentence has proper finger spacing?",
    answer: "A frog can leap.",
    choices: ["A frog can leap.", "Afrog can leap.", "A frogcanleap."],
    hint: "Every word needs space around it!",
  },
  {
    q: "Which mark ends a asking question?",
    answer: "?",
    choices: ["?", ".", "!"],
    hint: "A question mark asks something!",
  },
  {
    q: "What is the plural of 'fox'?",
    answer: "foxes",
    choices: ["foxes", "foxs", "foxies"],
    hint: "Words ending in -x add -es!",
  },
  {
    q: "Which word must ALWAYS be capitalized?",
    answer: "I",
    choices: ["I", "me", "we", "us"],
    hint: "The pronoun 'I' is always uppercase!",
  },
];

const G2_ITEMS = [
  {
    q: "Which word is a PROPER NOUN (specific name)?",
    answer: "Friday",
    choices: ["Friday", "day", "week", "tomorrow"],
    hint: "Days of the week are proper nouns and get capitals!",
  },
  {
    q: "Which contraction stands for 'do not'?",
    answer: "don't",
    choices: ["don't", "dont'", "do'nt"],
    hint: "The apostrophe replaces the missing 'o'!",
  },
  {
    q: "Which word is an ADVERB (tells how)?",
    answer: "softly",
    choices: ["softly", "soft", "pillow", "sleep"],
    pos: "adverb",
    hint: "Adverbs often end in -ly and describe actions!",
  },
  {
    q: "Which sentence has correct commas in a list?",
    answer: "I like apples, pears, and plums.",
    choices: [
      "I like apples, pears, and plums.",
      "I like, apples pears, and plums.",
      "I like apples pears, and plums.",
    ],
    hint: "Separate items with commas: apples, pears, and plums.",
    marks: ",", // commas questions color every comma in the choices (marks.js)
  },
  {
    q: "What is the past tense of 'run'?",
    answer: "ran",
    choices: ["ran", "runned", "running"],
    hint: "Yesterday they ran!",
  },
  {
    q: "What is the plural of 'child'?",
    answer: "children",
    choices: ["children", "childs", "childrens"],
    hint: "One child, two children!",
  },
  {
    q: "Which word is a PRONOUN?",
    answer: "she",
    choices: ["she", "Maya", "girl", "person"],
    pos: "pronoun",
    hint: "Pronouns take the place of nouns!",
  },
  {
    q: "Which date has the correct comma?",
    answer: "July 4, 1776",
    choices: ["July 4, 1776", "July, 4 1776", "July 4 1776,"],
    hint: "Put the comma between the day and the year!",
    marks: ",",
  },
];

const G3_ITEMS = [
  {
    q: "Which sentence has correct dialogue quotation marks?",
    answer: '"Look at that!" shouted Leo.',
    choices: [
      '"Look at that!" shouted Leo.',
      'Look at that! "shouted Leo."',
      '"Look at" that! shouted Leo.',
    ],
    hint: "Quotes wrap the exact spoken words!",
  },
  {
    q: "Which is the correct singular possessive for 'one cat'?",
    answer: "cat's",
    choices: ["cat's", "cats'", "cats"],
    hint: "One cat owns it: cat's!",
  },
  {
    q: "Which word is a PREPOSITION (shows location)?",
    answer: "under",
    choices: ["under", "run", "table", "wooden"],
    pos: "preposition",
    hint: "Prepositions tell where: in, on, under, behind!",
  },
  {
    q: "Which word is a CONJUNCTION (connects ideas)?",
    answer: "because",
    choices: ["because", "quick", "jump", "puppy"],
    pos: "conjunction",
    hint: "Conjunctions glue clauses together!",
  },
  {
    q: "Which verb agrees with 'The puppies' (plural)?",
    answer: "bark",
    choices: ["bark", "barks"],
    hint: "Plural subject takes base verb: The puppies bark.",
  },
  {
    q: "Which word compares two things (comparative)?",
    answer: "faster",
    choices: ["faster", "fastest", "fast"],
    hint: "-er compares two!",
  },
  {
    q: "Which address has the correct comma?",
    answer: "Denver, Colorado",
    choices: ["Denver, Colorado", "Denver Colorado,", "Denver,Colorado"],
    hint: "Separate city from state with a comma!",
    marks: ",",
  },
  {
    q: "Which sentence is COMPLETE (not a fragment)?",
    answer: "The blue bird sang a song.",
    choices: [
      "The blue bird sang a song.",
      "The blue bird in the tree.",
      "Sang a lovely song today.",
    ],
    hint: "A complete sentence needs both subject and predicate!",
  },
];

// ───────── Grades 4 and 5 ─────────
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** The words with the *slanted title* marks taken out, for speech. */
export const plainTitle = (t) => String(t ?? "").replace(/\*/g, "");
/** A sentence with its _____ filled in. */
export const filled = (q) => String(q.sentence ?? "").replace("_____", q.answer);

const blank = (q, sentence, answer, choices, hint, pos) => ({ q, sentence, answer, choices, hint, ...(pos ? { pos } : {}) });
const pick = (q, answer, wrong, hint, feedback) => ({ q, answer, choices: [answer, ...wrong], hint, spoken: plainTitle(answer), ...(feedback ? { feedback } : {}) });

// Grade 4 · Subject and predicate: [sentence, subject, predicate, a piece that is neither, ask for "subject" or "predicate"]
const SP4 = [
  ["The brave knight crossed the bridge.", "The brave knight", "crossed the bridge", "the bridge", "subject"],
  ["My aunt grows tomatoes in her yard.", "My aunt", "grows tomatoes in her yard", "her yard", "predicate"],
  ["The noisy crows woke the whole house.", "The noisy crows", "woke the whole house", "the whole house", "subject"],
  ["Father Paul blessed the new school.", "Father Paul", "blessed the new school", "the new school", "predicate"],
];
const SUBJECT_PREDICATE = SP4.map(([sentence, subj, pred, other, ask]) => ask === "subject"
  ? { q: "Find the subject: who or what is it about?", sentence, answer: subj, choices: [subj, pred, other],
    hint: `Ask: who or what ${pred}? That's the subject.`, spoken: `The subject is: ${subj}.` }
  : { q: "Find the predicate: what does the subject do?", sentence, answer: pred, choices: [pred, subj, other],
    hint: `The predicate starts with the action word "${pred.split(" ")[0]}" and goes to the end.`, spoken: `The predicate is: ${pred}.` });

// Grade 4 · Run-ons
const RUN = "Two complete thoughts need a period between them, or a comma and a joining word like and, but, or so.";
const runOn = (a, b, join) => {
  const right = join === "." ? `${a}. ${cap(b)}.` : `${a}, ${join} ${b}.`;
  const runs = `${a} ${b}.`, splice = `${a}, ${b}.`;
  return pick("Which one is written the right way?", right, [runs, splice], RUN, {
    [runs]: "That's a run-on: two thoughts crash together with nothing between them.",
    [splice]: "A comma alone can't hold two thoughts. Add and, but, or so, or use a period.",
  });
};
const RUN_ONS = [
  runOn("The sun came out", "we went to the beach", "so"),
  runOn("My dog loves bones", "my cat loves fish", "."),
  runOn("I lost my pencil", "Sam gave me his", "but"),
  runOn("The lights went out", "we lit a candle", "."),
];

// Grade 4 · and, but, so, or
const JOIN = {
  and: '"And" adds one more thing that also happened.',
  but: '"But" shows a surprise, or the opposite of what you thought.',
  so: '"So" tells what happened because of the first part.',
  or: '"Or" gives a choice.',
};
const join = (sentence, answer, choices) => blank("Pick the joining word that makes sense:", sentence, answer, choices, JOIN[answer], "conjunction");
const COMPOUND = [
  join("The movie was long, _____ we liked it.", "but", ["but", "so", "or"]),
  join("It was getting dark, _____ we turned on the lamp.", "so", ["so", "or", "but"]),
  join("We can paint, _____ we can play a board game.", "or", ["or", "so", "but"]),
  join("Lucy fed the fish, _____ Ben fed the cat.", "and", ["and", "or", "so"]),
];

// Grade 4 · Prepositional phrases: [sentence, phrase, a wrong piece, another wrong piece]
const PP4 = [
  ["The kitten hid inside the box.", "inside the box", "The kitten hid", "the box"],
  ["We ate lunch beneath the oak tree.", "beneath the oak tree", "We ate lunch", "the oak tree"],
  ["The girl in the blue dress smiled.", "in the blue dress", "The girl", "smiled"],
  ["During the storm, the lights flickered.", "During the storm", "the lights flickered", "the storm"],
];
const PREPOSITIONAL = PP4.map(([sentence, phrase, a, b]) => {
  const w = phrase.split(" ");
  return { q: "Which words are the prepositional phrase?", sentence, answer: phrase, choices: [phrase, a, b], pos: "preposition",
    hint: `It starts with the preposition "${w[0].toLowerCase()}" and ends with the noun "${w[w.length - 1]}".`,
    spoken: `${cap(phrase)}. That's the prepositional phrase.` };
});

// Grade 4 · -ing verbs with was, is, will be
const ing = (sentence, answer, choices, clue) => {
  const h = answer.split(" ")[0];
  const when = h === "will" ? `"${clue}" means it hasn't happened yet, so we use "will be".`
    : ["was", "were"].includes(h) ? `"${clue}" means it already happened, so we use "${h}".`
      : `"${clue}" means it's happening now, so we use "${h}".`;
  return blank("Look for the time clue, then pick the verb:", sentence, answer, choices, when, "verb");
};
const PROGRESSIVE = [
  ing("Right now, my sister _____ a letter.", "is writing", ["is writing", "was writing", "will be writing"], "Right now"),
  ing("Last night at eight, we _____ a movie.", "were watching", ["were watching", "are watching", "will be watching"], "Last night"),
  ing("Tomorrow morning, Grandpa _____ the boat.", "will be fixing", ["will be fixing", "is fixing", "was fixing"], "Tomorrow morning"),
  ing("Look up! The geese _____ south.", "are flying", ["are flying", "were flying", "will be flying"], "Look up"),
];

// Grade 4 · who, which, whose, where
const REL = {
  who: '"Who" is for people.',
  which: '"Which" is for things and animals.',
  whose: '"Whose" shows who something belongs to.',
  where: '"Where" is for places.',
};
const rel = (sentence, answer, choices) => blank("Pick the word that fits:", sentence, answer, choices, REL[answer], "pronoun");
const RELATIVE = [
  rel("My uncle, _____ is a farmer, grows corn.", "who", ["who", "which", "where"]),
  rel("This is the lake _____ we catch fish.", "where", ["where", "who", "which"]),
  rel("The kite, _____ was bright red, flew high.", "which", ["which", "who", "whose"]),
  rel("I know a boy _____ sister plays the harp.", "whose", ["whose", "who", "which"]),
];

// Grade 4 · Sound-alike words
const SOUND = {
  their: '"Their" means it belongs to them.', there: '"There" is a place, or starts "there is" and "there are".', "they're": '"They\'re" is short for "they are".',
  your: '"Your" means it belongs to you.', "you're": '"You\'re" is short for "you are".',
  its: '"Its" means it belongs to it (no apostrophe).', "it's": '"It\'s" is short for "it is".',
  to: '"To" means toward, like "to the store".', too: '"Too" means also, or very.', two: '"Two" is the number 2.',
};
const sound = (sentence, answer, choices) => blank("Pick the right sound-alike word:", sentence, answer, choices, SOUND[answer.toLowerCase()]);
const HOMOPHONES = [
  sound("The birds built _____ nest in the barn.", "their", ["their", "there", "they're"]),
  sound("I think _____ going to win!", "you're", ["you're", "your"]),
  sound("The cat licked _____ paw.", "its", ["its", "it's"]),
  sound("We have _____ dogs and one cat.", "two", ["two", "to", "too"]),
];

// Grade 4 · Adjective or adverb (no part-of-speech badge here: it would give the answer away)
const ADV = "It tells how something is done, so we use the adverb (often an -ly word).";
const ADJ = "It describes a person or thing, so we use the adjective.";
const aa = (sentence, answer, choices, hint) => blank("Pick the word that fits:", sentence, answer, choices, hint);
const ADJ_ADV = [
  aa("The baby slept _____.", "peacefully", ["peacefully", "peaceful"], ADV),
  aa("Grandma has a _____ voice.", "gentle", ["gentle", "gently"], ADJ),
  aa("Our choir sang really _____.", "well", ["well", "good"], '"Well" tells how something is done. "Good" describes a thing.'),
  aa("The fox ran _____ across the field.", "quickly", ["quickly", "quick"], ADV),
];

// Grade 5 · Perfect tenses (have/has, had, will have)
const perf = (sentence, answer, choices, clue) => {
  const h = answer.split(" ")[0];
  return blank("Look for the time clue, then pick the verb:", sentence, answer, choices,
    h === "had" ? `"${clue}" tells us it happened before another thing in the past, so we use "had".`
      : h === "will" ? `"${clue}" points to a time that hasn't come yet, so we use "will have".`
        : `"${clue}" means up to now, so we use "${h}".`, "verb");
};
const PERFECT = [
  perf("So far this year, we _____ ten books.", "have read", ["have read", "had read", "will have read"], "So far this year"),
  perf("By the time the guests came, Mom _____ the table.", "had set", ["had set", "has set", "will have set"], "By the time the guests came"),
  perf("By next summer, I _____ how to swim.", "will have learned", ["will have learned", "have learned", "had learned"], "By next summer"),
  perf("Grandpa _____ in the choir for forty years now.", "has sung", ["has sung", "had sung", "will have sung"], "For forty years now"),
];

// Grade 5 · Keep the time the same
const TIME = {
  past: "Both actions already happened, so both verbs tell about the past.",
  now: "Both actions happen now, or every day, so both verbs tell about now.",
  later: 'Both actions will happen later, so both go with "will".',
};
const same = (right, w1, w2, when) => pick("Which sentence keeps the time the same?", right, [w1, w2], TIME[when]);
const TENSE_SHIFT = [
  same("Last week, we picked apples and baked a pie.", "Last week, we picked apples and bake a pie.", "Last week, we pick apples and baked a pie.", "past"),
  same("Every night, Dad reads a story and turns off the light.", "Every night, Dad reads a story and turned off the light.", "Every night, Dad read a story and turns off the light.", "now"),
  same("Tomorrow, Ana will paint the fence and wash the brushes.", "Tomorrow, Ana will paint the fence and washed the brushes.", "Tomorrow, Ana painted the fence and will wash the brushes.", "later"),
  same("The horse jumped the fence and ran away.", "The horse jumped the fence and runs away.", "The horse jumps the fence and ran away.", "past"),
];

// Grade 5 · because, although, unless, until
const SUB = {
  because: '"Because" tells why.',
  although: '"Although" means it happened anyway, even with the first part.',
  unless: '"Unless" means "only if this doesn\'t happen."',
  until: '"Until" means up to the time that something happens.',
};
const sub = (sentence, answer, choices) => blank("Pick the word that makes sense:", sentence, answer, choices, SUB[answer.toLowerCase()], "conjunction");
const COMPLEX = [
  sub("We went to the park _____ it was sunny.", "because", ["because", "although", "unless"]),
  sub("_____ she was scared, Rosa sang the solo.", "Although", ["Although", "Because", "Unless"]),
  sub("You will miss the bus _____ you hurry.", "unless", ["unless", "because", "although"]),
  sub("We played cards _____ the rain stopped.", "until", ["until", "unless", "although"]),
];

// Grade 5 · Pairs: either/or, neither/nor, both/and, not only/but also
const PAIR = "The pairs go together: either with or, neither with nor, both with and, and not only with but also.";
const pair = (sentence, answer, choices) => blank("Pick the word that finishes the pair:", sentence, answer, choices, PAIR, "conjunction");
const CORRELATIVE = [
  pair("You may choose _____ the red one or the blue one.", "either", ["either", "neither", "both"]),
  pair("Neither my brother _____ I like spiders.", "nor", ["nor", "or", "and"]),
  pair("Both Mom _____ Dad came to the play.", "and", ["and", "or", "nor"]),
  pair("He is not only fast _____ also strong.", "but", ["but", "or", "nor"]),
];

// Grade 5 · myself, himself, themselves
const SELF = 'Use "-self" for one (myself, himself, herself, itself) and "-selves" for more than one (ourselves, themselves).';
const MYSELF = '"Myself" only works when "I" already did the action in the same sentence.';
const self = (sentence, answer, choices, hint = SELF, feedback) => ({ ...blank("Pick the word that fits:", sentence, answer, choices, hint, "pronoun"), ...(feedback ? { feedback } : {}) });
const REFLEXIVE = [
  self("The boys built the snow fort by _____.", "themselves", ["themselves", "theirselves", "himself"], SELF,
    { theirselves: '"Theirselves" isn\'t a real word. We say "themselves".' }),
  self("Max taught _____ to juggle.", "himself", ["himself", "hisself", "herself"], SELF,
    { hisself: '"Hisself" isn\'t a real word. We say "himself".' }),
  self("I made _____ a cup of cocoa.", "myself", ["myself", "me", "I"], 'I did it, and it was for me, so we say "myself".'),
  self("Grandpa and _____ went fishing.", "I", ["I", "myself", "me"], `Try it alone: "I went fishing." So it's "Grandpa and I". ${MYSELF}`),
];

// Grade 5 · Commas: yes, no, well, names, and little questions
const COMMA = {
  start: 'Put a comma right after "Yes," "No," or "Well," at the start.',
  name: "Use commas to set off the name of the person you're talking to.",
  tag: 'Put a comma before a little question at the end, like "isn\'t it?"',
};
const comma = (right, w1, w2, kind) => ({ ...pick("Which sentence has the commas in the right place?", right, [w1, w2], COMMA[kind]), marks: "," });
const COMMAS = [
  comma("Yes, we can stay up late.", "Yes we, can stay up late.", "Yes we can stay, up late.", "start"),
  comma("Sarah, please pass the bread.", "Sarah please, pass the bread.", "Sarah please pass the bread.", "name"),
  comma("That was a great game, wasn't it?", "That was a great game wasn't it?", "That was, a great game wasn't it?", "tag"),
  comma("Well, let's try again.", "Well let's try again.", "Well let's, try again.", "start"),
];

// Grade 5 · Titles: "quotation marks" for short works, *slanted* for books
const SHORT = 'Songs, poems, chapters, and short stories are short, so their titles go in "quotation marks."';
const LONG = "A book is long, so its title is written in slanted letters.";
const CAPS = "Important words in a title start with capital letters. Little words like in, a, and the stay small unless they come first.";
const TQ = "Which sentence writes the title the right way?";
const short = (before, title, after, badCaps) => {
  const slanted = `${before} *${title}* ${after}`, lower = `${before} "${badCaps}" ${after}`;
  return pick(TQ, `${before} "${title}" ${after}`, [slanted, lower], SHORT, { [slanted]: SHORT, [lower]: CAPS });
};
const long = (before, title, after, badCaps) => {
  const quoted = `${before} "${title}" ${after}`, lower = `${before} *${badCaps}* ${after}`;
  return pick(TQ, `${before} *${title}* ${after}`, [quoted, lower], LONG, { [quoted]: LONG, [lower]: CAPS });
};
const TITLES = [
  short("We sang", "Ave Maria", "at the wedding.", "ave maria"),
  long("Dad read", "Robinson Crusoe", "to us.", "robinson crusoe"),
  short("We learned the poem", "The Owl and the Pussycat", "by heart.", "The Owl And The Pussycat"),
  long("Lucy borrowed", "Anne of Green Gables", "from the library.", "Anne Of Green Gables"),
];

/** Every Grade 4 and 5 topic, in the order of that grade's Grammar! levels. A round takes one question from each. */
export const SENSE_TOPICS = {
  4: { "subject-predicate": SUBJECT_PREDICATE, "run-ons": RUN_ONS, compound: COMPOUND, prepositional: PREPOSITIONAL,
    progressive: PROGRESSIVE, relative: RELATIVE, homophones: HOMOPHONES, "adj-adv": ADJ_ADV },
  5: { perfect: PERFECT, "tense-shift": TENSE_SHIFT, complex: COMPLEX, correlative: CORRELATIVE,
    reflexive: REFLEXIVE, commas: COMMAS, titles: TITLES },
};
/** The whole bank of each level, for tests and the grown-ups' look. */
export const SENSE_BANKS = {
  "sense-g1": G1_ITEMS, "sense-g2": G2_ITEMS, "sense-g3": G3_ITEMS,
  "sense-g4": Object.values(SENSE_TOPICS[4]).flat(), "sense-g5": Object.values(SENSE_TOPICS[5]).flat(),
};

const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const one = (bank, topic, grade) => ({ ...bank[Math.floor(Math.random() * bank.length)], topic, grade });

export function makeSenseRound(levelId) {
  const level = SENSE_LEVELS.find((l) => l.id === levelId) ?? SENSE_LEVELS[0];
  let questions;
  if (SENSE_TOPICS[level.grade]) {
    // one question per topic; 5th grade has 7 topics, so its 8th is one from 4th grade to keep it fresh
    questions = Object.entries(SENSE_TOPICS[level.grade]).map(([topic, bank]) => one(bank, topic, level.grade));
    const lower = Object.entries(SENSE_TOPICS[level.grade - 1] ?? {});
    while (questions.length < SENSE_QUESTIONS_PER_ROUND && lower.length) {
      const [topic, bank] = lower.splice(Math.floor(Math.random() * lower.length), 1)[0];
      questions.push(one(bank, topic, level.grade - 1));
    }
    questions = shuffle(questions);
  } else {
    questions = shuffle(SENSE_BANKS[level.id]);
  }
  return questions.slice(0, SENSE_QUESTIONS_PER_ROUND).map((item) => ({ ...item, choices: shuffle(item.choices) }));
}
