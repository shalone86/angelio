// Read Aloud's "what does it mean?" levels (Dec 2026): opposites, same-meaning words, synonyms and antonyms, clues in the
// sentence, prefix, suffix and root meanings, and words with more than one meaning. Built in here (not in the Studio's saved
// lessons, like skills.js and HEART_LESSONS) so a Studio save can never wipe them out or reorder them: withMeaning() puts each
// level right after the phonics lesson it builds on. Pure data and question making (no DOM); tested in test/meaning.test.js.
//
// The rule for every item (the owner's, his words: "I hate questions that are even slightly ambiguous"): one right answer, wrong
// choices clearly wrong (never a near-synonym or a second opposite), and a clue sentence STATES the meaning in plain words.

/**
 * One entry per level. `rows` (the items) by `kind`:
 *  opposite / same : [word, answer, wrong1, wrong2]            "What is the opposite of hot?"
 *  clue            : [sentence, hard word, answer, wrong1, wrong2]  the sentence says what the word means
 *  prefix / suffix : [word, answer, wrong1, wrong2]            "What does unhappy mean?"
 *  multi           : [sentence, word, answer, wrong1, wrong2]  the sentence allows only one meaning
 *  root            : [root = meaning, sentence with ___, answer, wrong1, wrong2]
 */
export const MEANING = {
  "g1-opposites": {
    kind: "opposite", grade: 3, level: 1, after: "g1-blends-end", emoji: "↔️", title: "Opposites", about: "Opposites: hot and cold, up and down. Antonyms for early readers.",
    rows: [
      ["hot", "cold", "tall", "fast"], ["cold", "hot", "pen", "tall"], ["big", "little", "hot", "nest"], ["little", "big", "cat", "wet"],
      ["fast", "slow", "cold", "tall"], ["slow", "fast", "hat", "wet"], ["happy", "sad", "fast", "pen"], ["sad", "happy", "hat", "cold"],
      ["day", "night", "pig", "hat"], ["night", "day", "pig", "hat"], ["on", "off", "pig", "tall"], ["off", "on", "cat", "red"],
      ["wet", "dry", "tall", "fast"], ["dry", "wet", "hat", "fast"], ["old", "new", "wet", "tall"], ["new", "old", "wet", "pen"],
      ["sit", "stand", "hat", "wet"], ["stand", "sit", "hat", "wet"], ["go", "stop", "hot", "cat"], ["stop", "go", "hot", "cat"],
      ["thick", "thin", "hat", "fast"], ["thin", "thick", "hat", "wet"], ["bad", "good", "hat", "wet"], ["good", "bad", "hat", "pen"],
    ],
  },
  "g1-same-meaning": {
    kind: "same", grade: 3, level: 2, after: "g1-ed", emoji: "🟰", title: "Same Meaning", about: "Words that mean the same: glad and happy. Synonyms for early readers.",
    rows: [
      ["glad", "happy", "cold", "tall"], ["happy", "glad", "hat", "wet"], ["small", "little", "hot", "fast"], ["little", "small", "hat", "cold"],
      ["fast", "quick", "cold", "hat"], ["quick", "fast", "hat", "wet"], ["sick", "ill", "tall", "fast"], ["ill", "sick", "hat", "fast"],
      ["kid", "child", "cat", "wet"], ["child", "kid", "hot", "pen"], ["rock", "stone", "hot", "hat"], ["stone", "rock", "wet", "fast"],
      ["road", "street", "pen", "cold"], ["street", "road", "hat", "wet"], ["tug", "pull", "hat", "wet"], ["toss", "throw", "sad", "tall"],
      ["mend", "fix", "hot", "cat"], ["fix", "mend", "hat", "wet"], ["talk", "speak", "wet", "hat"], ["speak", "talk", "cold", "hat"],
    ],
  },
  "g2-synonyms": {
    kind: "same", grade: 4, level: 1, after: "g2-y", emoji: "🟰", title: "Synonyms", about: "Synonyms: words that mean the same, like tiny and small.",
    rows: [
      ["tiny", "small", "loud", "wet"], ["simple", "easy", "cold", "wet"], ["tired", "sleepy", "loud", "cold"],
      ["afraid", "scared", "wet", "loud"], ["hurry", "rush", "sleep", "cold"], ["leap", "jump", "sleep", "cold"], ["neat", "tidy", "wet", "loud"],
      ["noisy", "loud", "cold", "wet"], ["smart", "clever", "cold", "wet"], ["large", "big", "wet", "loud"], ["stroll", "walk", "sleep", "cold"],
      ["giggle", "laugh", "sleep", "cold"], ["grin", "smile", "wet", "cold"], ["fix", "repair", "sleep", "cold"], ["gather", "collect", "sleep", "wet"],
      ["sack", "bag", "cold", "loud"],
    ],
  },
  "g2-antonyms": {
    kind: "opposite", grade: 4, level: 2, after: "g2-soft-cg", emoji: "↔️", title: "Antonyms", about: "Antonyms: words that mean the opposite, like early and late.",
    rows: [
      ["early", "late", "cold", "wet"], ["late", "early", "tall", "wet"], ["asleep", "awake", "cold", "tall"], ["lost", "found", "strong", "thin"],
      ["clean", "dirty", "loud", "tall"], ["strong", "weak", "wet", "loud"], ["rich", "poor", "wet", "loud"], ["dark", "light", "wet", "loud"], ["true", "false", "wet", "cold"],
      ["begin", "end", "wet", "cold"], ["top", "bottom", "wet", "loud"], ["inside", "outside", "wet", "loud"], ["first", "last", "wet", "cold"],
      ["sink", "float", "wet", "cold"], ["thick", "thin", "loud", "wet"], ["empty", "full", "loud", "cold"], ["weak", "strong", "wet", "loud"], ["dirty", "clean", "loud", "tall"],
      ["brave", "scared", "wet", "cold"], ["wide", "narrow", "wet", "loud"], ["deep", "shallow", "loud", "cold"], ["buy", "sell", "wet", "cold"],
    ],
  },
  "g2-context-clues": {
    kind: "clue", grade: 4, level: 2, after: "g2-tch-dge", emoji: "🔎", title: "Word Clues", about: "Context clues: the sentence tells you what a new word means.",
    rows: [
      ["The enormous dog was so big it could not fit in the car.", "enormous", "very big", "very fast", "very loud"],
      ["Tom was famished. He had not eaten all day, and he was so hungry!", "famished", "very hungry", "very sleepy", "very cold"],
      ["The kitten was timid. It was shy and hid under the bed.", "timid", "shy", "silly", "strong"],
      ["The soup was scalding. It was so hot that it burned my mouth.", "scalding", "very hot", "very cold", "very sweet"],
      ["The room was silent. There was no sound at all.", "silent", "with no sound", "full of music", "very bright"],
      ["Jan was delighted. She was so happy that she clapped her hands.", "delighted", "very happy", "very tired", "very hungry"],
      ["The old book was made a very long time ago. It was ancient.", "ancient", "very old", "very small", "very shiny"],
      ["Dad was furious. He was so mad that his face was red.", "furious", "very mad", "very sleepy", "very proud"],
      ["The star was brilliant. It was so bright that we could see it from far away.", "brilliant", "very bright", "very cold", "very round"],
      ["My room is spotless. It is so clean that there is not one speck of dirt.", "spotless", "very clean", "very loud", "very cold"],
      ["The cup was fragile. It could break very easily.", "fragile", "easy to break", "hard to lift", "good to eat"],
      ["The deer was swift. It ran so fast that we could not catch it.", "swift", "very fast", "very big", "very sleepy"],
      ["Ben was curious. He wanted to know all about the bug.", "curious", "wants to know more", "likes to hide", "likes to nap"],
      ["The pup was drenched. It was so wet that water dripped off its fur.", "drenched", "very wet", "very dry", "very fast"],
      ["Gran has a gentle voice. It is soft and kind.", "gentle", "soft and kind", "loud and mean", "fast and loud"],
      ["The path was narrow. It was not wide at all, and just one of us could walk on it.", "narrow", "not wide", "very long", "very hot"],
      ["The cat was drowsy. It was so sleepy that it kept closing its eyes.", "drowsy", "very sleepy", "very hungry", "very loud"],
    ],
  },
  "g3-prefix-meaning": {
    kind: "prefix", grade: 5, level: 1, after: "g3-prefixes", emoji: "🧩", title: "What Prefixes Mean", about: "Prefix meanings: un- means not, re- means again, pre- means before, mis- means wrong.",
    rows: [
      ["unhappy", "not happy", "happy again", "happy before"], ["unkind", "not kind", "kind again", "kind before"], ["unfair", "not fair", "fair again", "fair before"],
      ["unsafe", "not safe", "safe again", "safe before"], ["unlucky", "not lucky", "lucky again", "lucky before"],
      ["redo", "do again", "do before", "not do"], ["replay", "play again", "play before", "not play"], ["reread", "read again", "read before", "not read"],
      ["rewrite", "write again", "write before", "not write"], ["refill", "fill again", "fill before", "not fill"],
      ["preheat", "heat before", "heat again", "not heat"], ["prepay", "pay before", "pay again", "not pay"], ["prewash", "wash before", "wash again", "not wash"],
      ["misspell", "spell it wrong", "spell it again", "spell it before"], ["misread", "read it wrong", "read it again", "read it before"], ["misuse", "use it wrong", "use it again", "use it before"],
    ],
  },
  "g3-context-clues": {
    kind: "clue", grade: 5, level: 2, after: "g3-endings", emoji: "🔎", title: "Word Clues", about: "Context clues: use the words around a new word to learn what it means.",
    rows: [
      ["The fox was cunning, which means it was very clever.", "cunning", "very clever", "very slow", "very sad"],
      ["The road was treacherous, which means it was very dangerous.", "treacherous", "very dangerous", "very straight", "very wet"],
      ["It was a hectic day. There was so much to do and so little time.", "hectic", "full of things to do", "very cold", "very sunny"],
      ["The bridge was sturdy. It was strong and did not shake when we walked on it.", "sturdy", "strong", "weak", "old"],
      ["Dad's voice was hoarse, or dry and scratchy, from yelling all day.", "hoarse", "dry and scratchy", "loud and clear", "soft and sweet"],
      ["The desert was barren. Nothing grew there, not even one plant.", "barren", "with no plants", "full of flowers", "full of water"],
      ["Pam was reluctant to jump in the cold lake. She did not want to do it.", "reluctant", "not wanting to", "glad to", "in a hurry to"],
      ["We had a feast, which is a very big meal with lots of food.", "feast", "a very big meal", "a small snack", "a cold drink"],
      ["The twins are identical. They look exactly the same.", "identical", "exactly the same", "very different", "very tall"],
      ["The knight was valiant. He was brave and never ran from danger.", "valiant", "brave", "shy", "lazy"],
      ["The lake was tranquil. It was calm and still, with no waves at all.", "tranquil", "calm and still", "wild and loud", "cold and dark"],
      ["The baby was content. She was happy and wanted nothing more.", "content", "happy and pleased", "sad and cross", "tired and sick"],
      ["The cave was vast. It was so big that we could not see the other end.", "vast", "very big", "very warm", "very noisy"],
      ["The boy was weary. He was so tired that he could hardly stand.", "weary", "very tired", "very brave", "very proud"],
      ["Beth was generous. She shared her toys and her snacks with all of us.", "generous", "willing to share", "afraid of dogs", "good at math"],
    ],
  },
  "g3-multiple-meaning": {
    kind: "multi", grade: 5, level: 2, after: "g3-context-clues", emoji: "🔀", title: "Words With Two Meanings", about: "Multiple-meaning words: bat, bark, ring. The sentence tells which meaning.",
    rows: [
      ["He swung the bat and hit the ball.", "bat", "a stick for hitting a ball", "an animal that can fly at night", "a hat for your head"],
      ["A bat flew out of the dark cave at night.", "bat", "an animal that can fly at night", "a stick for hitting a ball", "a hat for your head"],
      ["The dog began to bark at the mailman.", "bark", "the sound a dog makes", "the hard outside of a tree", "a thing to eat"],
      ["The bark on the old oak tree was hard and brown.", "bark", "the hard outside of a tree", "the sound a dog makes", "a thing to eat"],
      ["She has a gold ring on her finger.", "ring", "a circle you wear on a finger", "to make a bell sound", "a thing to eat"],
      ["Please ring the bell when you get here.", "ring", "to make a bell sound", "a circle you wear on a finger", "a thing to eat"],
      ["A bird can fly high in the sky.", "fly", "to go up in the air", "a small bug with wings", "a thing to eat"],
      ["A fly sat on my sandwich and then buzzed away.", "fly", "a small bug with wings", "to go up in the air", "a thing to eat"],
      ["I have a watch on my wrist, and it tells me the time.", "watch", "a small clock for your wrist", "to look at something", "a thing to eat"],
      ["Please watch the bird make its nest in the tree.", "watch", "to look at something", "a small clock for your wrist", "a thing to eat"],
      ["We sat on the bank of the river and fished.", "bank", "the ground at the side of a river", "a place that keeps money", "a kind of bird"],
      ["Dad put the money in the bank.", "bank", "a place that keeps money", "the ground at the side of a river", "a kind of bird"],
      ["Please duck, so you do not bump your head.", "duck", "to bend down fast", "a bird that swims", "a thing to eat"],
      ["The duck swam across the pond and said quack.", "duck", "a bird that swims", "to bend down fast", "a thing to eat"],
      ["I hit the nail with a hammer.", "nail", "a thin metal pin", "the hard part at the end of a finger", "a thing to eat"],
      ["The nail on my thumb is long, and I need to cut it.", "nail", "the hard part at the end of a finger", "a thin metal pin", "a thing to eat"],
    ],
  },
  "g4-suffix-meaning": {
    kind: "suffix", grade: 6, level: 2, after: "g4-who-does-it", emoji: "🧩", title: "What Word Ends Mean", about: "Suffix meanings: -ful means full of, -less means without, -er and -or mean a person who.",
    rows: [
      ["careful", "full of care", "without care", "a person who cares"], ["helpful", "full of help", "without help", "a person who helps"],
      ["joyful", "full of joy", "without joy", "a person who joys"], ["painful", "full of pain", "without pain", "a person who pains"],
      ["thankful", "full of thanks", "without thanks", "a person who thanks"], ["colorful", "full of color", "without color", "a person who colors"],
      ["helpless", "without help", "full of help", "a person who helps"], ["hopeless", "without hope", "full of hope", "a person who hopes"],
      ["painless", "without pain", "full of pain", "a person who pains"], ["homeless", "without a home", "full of homes", "a person who homes"],
      ["fearless", "without fear", "full of fear", "a person who fears"], ["useless", "without use", "full of use", "a person who uses"],
      ["teacher", "a person who teaches", "full of teaching", "without teaching"], ["painter", "a person who paints", "full of paint", "without paint"],
      ["singer", "a person who sings", "full of songs", "without songs"], ["farmer", "a person who farms", "full of farms", "without farms"],
      ["actor", "a person who acts", "full of acts", "without acts"], ["sailor", "a person who sails", "full of sails", "without sails"],
    ],
  },
  "g4-context-clues": {
    kind: "clue", grade: 6, level: 2, after: "g4-suffix-meaning", emoji: "🔎", title: "Harder Word Clues", about: "Context clues with harder words: the sentence explains the new word.",
    rows: [
      ["The scientist made a hypothesis, which is an idea about why something happens.", "hypothesis", "an idea about why", "a loud noise", "a kind of plant"],
      ["The land was desolate. It was empty and lonely, with no people for miles.", "desolate", "empty and lonely", "full of houses", "warm and sunny"],
      ["The mayor was eloquent. She was good at speaking, and everyone wanted to listen.", "eloquent", "good at speaking", "afraid to talk", "slow to learn"],
      ["The boy was courteous. He was polite, and he said please and thank you.", "courteous", "polite", "rude", "sleepy"],
      ["The guards were vigilant. They stayed awake and watched closely for danger.", "vigilant", "watching closely", "fast asleep", "running away"],
      ["The flood was a catastrophe, which is a terrible event that hurts many people.", "catastrophe", "a terrible event", "a happy party", "a funny story"],
      ["The two teams had a rivalry. They were always trying to beat each other.", "rivalry", "trying to beat each other", "sharing everything", "being very quiet"],
      ["The team was persistent. They did not give up, even when the trip was hard.", "persistent", "not giving up", "very sleepy", "very rich"],
      ["Sam is frugal. He is careful with his money and does not spend it on silly things.", "frugal", "careful with money", "good at running", "afraid of dogs"],
      ["The hut was humble. It was plain and simple, not fancy at all.", "humble", "plain and simple", "big and shiny", "hot and dry"],
      ["The kitten was nimble. It was quick and light on its feet.", "nimble", "quick and light", "slow and heavy", "loud and mean"],
      ["Our friend was punctual. She came at exactly the right time.", "punctual", "on time", "very late", "very hungry"],
      ["The pond was stagnant. The water was still and had not moved for a long time.", "stagnant", "not moving", "very fast", "very cold"],
      ["The king was benevolent. He was kind and gave food to the poor.", "benevolent", "kind and giving", "mean and greedy", "tired and sick"],
      ["The room was cluttered. It was messy, with too many things piled up.", "cluttered", "messy", "tidy", "empty"],
    ],
  },
  "g5-root-meaning": {
    kind: "root", grade: 7, level: 1, after: "g5-more-roots", emoji: "🌱", title: "What Roots Mean", about: "Roots and meaning: tele means far, photo means light, port means carry, spect means look, tract means pull, vis means see.",
    rows: [
      ["tele = far", "A telescope helps you see things that are ___.", "far away", "under the ground", "made of wood"],
      ["tele = far", "A telephone lets you talk to a friend who is ___.", "far away", "fast asleep", "very small"],
      ["micro = small", "A microscope helps you see things that are ___.", "very small", "very loud", "made of wood"],
      ["photo = light", "A photograph is a picture made with ___.", "light", "glue", "sand"],
      ["scope = see", "A telescope is a tool for ___.", "seeing", "digging", "cooking"],
      ["port = carry", "A porter helps travelers by ___ their bags.", "carrying", "washing", "counting"],
      ["port = carry", "A portable radio is easy to ___.", "carry", "eat", "wash"],
      ["port = carry", "Trucks transport food. They ___ it from place to place.", "carry", "paint", "break"],
      ["rupt = break", "When you interrupt a talk, you ___ into it.", "break", "sing", "sleep"],
      ["struct = build", "Workers construct a bridge. They ___ it.", "build", "break", "carry"],
      ["spect = look", "To inspect a bike is to ___ at it closely.", "look", "jump", "sing"],
      ["spect = look", "A spectator at a game ___ the players.", "watches", "washes", "wakes"],
      ["dict = say", "To predict is to ___ what will happen before it does.", "say", "paint", "carry"],
      ["dict = say", "When you dictate a letter, you ___ the words out loud.", "say", "bake", "dig"],
      ["tract = pull", "A tractor can ___ a heavy wagon.", "pull", "paint", "count"],
      ["tract = pull", "A magnet can attract iron. It can ___ the iron toward it.", "pull", "paint", "eat"],
      ["ject = throw", "To eject something is to ___ it out.", "throw", "paint", "count"],
      ["vis = see", "A visible star is one you can ___.", "see", "eat", "carry"],
      ["vis = see", "An invisible man cannot be ___.", "seen", "heard", "washed"],
    ],
  },
  "g5-suffix-meaning": {
    kind: "suffix", grade: 7, level: 2, after: "g5-ous-able", emoji: "🧩", title: "What -able and -ous Mean", about: "Suffix meanings: -able and -ible mean able to be, -ous means full of.",
    rows: [
      ["washable", "able to be washed", "full of wash", "without wash"], ["breakable", "able to be broken", "full of breaking", "without breaking"],
      ["readable", "able to be read", "full of reading", "without reading"], ["enjoyable", "able to be enjoyed", "full of joy", "without joy"],
      ["reusable", "able to be used again", "full of use", "without use"], ["edible", "able to be eaten", "full of eating", "without eating"],
      ["visible", "able to be seen", "full of seeing", "without seeing"], ["fixable", "able to be fixed", "full of fixing", "without fixing"],
      ["dangerous", "full of danger", "able to be danger", "without danger"], ["poisonous", "full of poison", "able to be poisoned", "without poison"],
      ["joyous", "full of joy", "able to be joyed", "without joy"], ["famous", "full of fame", "able to be famed", "without fame"],
      ["courageous", "full of courage", "able to be couraged", "without courage"], ["adventurous", "full of adventure", "able to be adventured", "without adventure"],
      ["mountainous", "full of mountains", "able to be mountained", "without mountains"],
    ],
  },
  "g5-context-clues": {
    kind: "clue", grade: 7, level: 2, after: "g5-suffix-meaning", emoji: "🔎", title: "Clues in Long Sentences", about: "Context clues in longer sentences: the meaning is close by, after a comma or the words which means.",
    rows: [
      ["The plant is a perennial, which means it grows back every year.", "perennial", "it grows back every year", "it needs no sun", "it has no leaves"],
      ["The detective was meticulous. He was so careful that he checked every tiny detail.", "meticulous", "very careful", "very sleepy", "very loud"],
      ["The judge was impartial. She was fair and did not take sides.", "impartial", "fair to everyone", "mean to everyone", "afraid of everyone"],
      ["The lake was pristine, which means it was clean and untouched.", "pristine", "clean and untouched", "dirty and old", "cold and deep"],
      ["The boy was reticent, or shy about speaking.", "reticent", "shy about speaking", "good at singing", "fast at running"],
      ["The scientist was skeptical. She did not believe it until she saw proof.", "skeptical", "wanting proof first", "sure of everything", "afraid of the lab"],
      ["The old barn was dilapidated, falling apart from age.", "dilapidated", "falling apart", "brand new", "painted red"],
      ["Her answer was concise, which means it was short and clear.", "concise", "short and clear", "long and slow", "loud and angry"],
      ["The farm had a drought, a long time with no rain.", "drought", "a long time with no rain", "a big pile of snow", "a kind of seed"],
      ["A glacier is a huge, slow river of ice.", "glacier", "a huge, slow river of ice", "a kind of tree", "a fast car"],
      ["Geese migrate, which means they travel to a warm place each winter.", "migrate", "travel to a warm place", "sleep all day", "paint a boat"],
      ["There were abundant apples. There were so many that we could not eat them all.", "abundant", "very many", "very few", "all gone"],
      ["The wall was formidable. It was so big and strong that no one could get past it.", "formidable", "big and hard to beat", "small and weak", "bright and shiny"],
      ["The aroma, or smell, of fresh bread filled the kitchen.", "aroma", "a smell", "a sound", "a color"],
      ["The old phone was obsolete. No one used that kind any more.", "obsolete", "no longer used", "brand new", "very loud"],
    ],
  },
};

export const MEANING_STAGES = Object.entries(MEANING).map(([id, m]) => ({ id, grade: m.grade, level: m.level, type: "meaning", title: m.title, emoji: m.emoji, after: m.after }));

/** Put each meaning level right after the lesson it builds on (or at the end of its own level if the Studio removed that lesson). */
export function withMeaning(list) {
  const out = list.slice();
  for (const s of MEANING_STAGES) {
    if (out.some((x) => x.id === s.id)) continue;
    let i = out.findIndex((x) => x.id === s.after);
    if (i < 0) for (let k = out.length - 1; k >= 0; k--) if (out[k].grade === s.grade && out[k].level === s.level && out[k].type !== "story") { i = k; break; }
    if (i < 0) i = out.length - 1;
    const { after, ...stage } = s;
    out.splice(i + 1, 0, stage);
  }
  return out;
}

const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** One row of a level as a plain item: { kind, word, sentence?, root?, answer, wrong: [..] }. */
export function itemOf(kind, row) {
  if (kind === "clue" || kind === "multi") { const [sentence, word, answer, ...wrong] = row; return { kind, sentence, word, answer, wrong }; }
  if (kind === "root") { const [root, sentence, answer, ...wrong] = row; return { kind, root, sentence, word: sentence, answer, wrong }; }
  const [word, answer, ...wrong] = row;
  return { kind, word, answer, wrong };
}
const PHRASES = new Set(["clue", "multi", "prefix", "suffix", "root"]);
const list = (a) => (a.length === 2 ? `${a[0]}, or ${a[1]}` : `${a.slice(0, -1).join(", ")}, or ${a[a.length - 1]}`);

/** Question number k of a level: k picks the item in the round's own shuffled order, so a round never repeats an item. */
export function makeMeaningQuestion(stage, k, rand) {
  const m = MEANING[stage.id], order = stage._order ?? m.rows.map((_, i) => i);
  const it = itemOf(m.kind, m.rows[order[k % order.length]]);
  const choices = shuffle([it.answer, ...it.wrong], rand).map((w) => ({ word: w }));
  const say = list(choices.map((c) => c.word));
  const base = { type: "meaning", kind: it.kind, word: it.word, sentence: it.sentence, root: it.root, answer: it.answer, choices, rows: PHRASES.has(it.kind) };
  switch (it.kind) {
    case "opposite": return { ...base, prompt: `What is the opposite of ${it.word}?`, say: `What is the opposite of ${it.word}? ${say}?`, right: `${it.word} and ${it.answer} are opposites!`,
      hint: `Opposites mean the very other way. Think about ${it.word}. What is the other way?` };
    case "same": return { ...base, prompt: `Which word means the same as ${it.word}?`, say: `Which word means the same as ${it.word}? ${say}?`, right: `${it.word} and ${it.answer} mean the same!`,
      hint: `Look for the word that means the same thing as ${it.word}.` };
    case "clue": return { ...base, prompt: `What does ${it.word} mean?`, say: `${it.sentence} What does ${it.word} mean? ${say}?`, right: `${it.word} means ${it.answer}.`,
      hint: "Read the sentence again. It tells you what the word means." };
    case "multi": return { ...base, prompt: `What does ${it.word} mean here?`, say: `${it.sentence} What does ${it.word} mean in this sentence? ${say}?`, right: `Here, ${it.word} means ${it.answer}.`,
      hint: "Read the sentence again. Which meaning fits?" };
    case "prefix": return { ...base, prompt: `What does ${it.word} mean?`, say: `What does ${it.word} mean? ${say}?`, right: `${it.word} means ${it.answer}.`,
      hint: `Look at the start of ${it.word}. The beginning tells you how the meaning changes.` };
    case "suffix": return { ...base, prompt: `What does ${it.word} mean?`, say: `What does ${it.word} mean? ${say}?`, right: `${it.word} means ${it.answer}.`,
      hint: `Look at the end of ${it.word}. The ending tells you how the meaning changes.` };
    case "root": return { ...base, prompt: it.sentence.replace("___", "…"), say: `${it.root.replace("=", "means")}. ${it.sentence.replace("___", "blank")} ${say}?`, right: `${it.sentence.replace("___", it.answer)}`,
      hint: `The root tells you. ${it.root.replace("=", "means")}. Which choice fits?` };
  }
  throw new Error(`unknown meaning kind ${it.kind}`);
}

/** Row order for one round: every item once before any repeats. */
export const roundOrder = (stage, rand) => shuffle(MEANING[stage.id].rows.map((_, i) => i), rand);

// ───────── the "Meet …" cards ─────────
const pair = (a, b, mid = "↔") => `<div class="lesson-pair"><span class="lesson-focus abc">${a}</span><span class="lesson-focus">${mid}</span><span class="lesson-focus abc">${b}</span></div>`;
const lines = (rows) => `<div class="lesson-meaning">${rows.map(([a, b]) => `<p class="lesson-focus"><b>${a}</b> ${b}</p>`).join("")}</div>`;
export const MEANING_CARDS = {
  "g1-opposites": {
    emoji: "↔️", title: "Meet opposites", rule: "<b>Opposites</b> are words that mean the very <b>other way</b>. <b>hot</b> and <b>cold</b> are opposites.",
    exampleHtml: `${pair("hot", "cold")}${pair("up", "down")}`,
    voice: "Opposites are words that mean the very other way. Hot and cold are opposites. Up and down are opposites. Let's find the opposite!",
  },
  "g1-same-meaning": {
    emoji: "🟰", title: "Meet words that mean the same", rule: "Some words mean the <b>same</b> thing. <b>glad</b> and <b>happy</b> mean the same.",
    exampleHtml: `${pair("glad", "happy", "=")}${pair("start", "begin", "=")}`,
    voice: "Some words mean the same thing. Glad and happy mean the same. Start and begin mean the same. Let's find the word that means the same!",
  },
  "g2-synonyms": {
    emoji: "🟰", title: "Meet synonyms", rule: "<b>Synonyms</b> are words that mean the <b>same</b>, or almost the same. <b>tiny</b> and <b>small</b> are synonyms.",
    exampleHtml: `${pair("tiny", "small", "=")}${pair("quiet", "silent", "=")}`,
    voice: "Synonyms are words that mean the same, or almost the same. Tiny and small are synonyms. Quiet and silent are synonyms. Let's find the synonym!",
  },
  "g2-antonyms": {
    emoji: "↔️", title: "Meet antonyms", rule: "<b>Antonyms</b> are words that mean the <b>opposite</b>. <b>early</b> and <b>late</b> are antonyms.",
    exampleHtml: `${pair("early", "late")}${pair("loud", "quiet")}`,
    voice: "Antonyms are words that mean the opposite. Early and late are antonyms. Loud and quiet are antonyms. Let's find the antonym!",
  },
  "g2-context-clues": {
    emoji: "🔎", title: "Meet word clues", rule: "A new word? Read the whole sentence. It can <b>tell you</b> what the word means.",
    exampleHtml: `<p class="lesson-sentence lesson-focus">The <b>enormous</b> dog was so <b>big</b> it could not fit in the car.</p><p class="lesson-focus"><b>enormous</b> means <b>very big</b>.</p>`,
    voice: "A new word? Read the whole sentence. It can tell you what the word means. The enormous dog was so big it could not fit in the car. The sentence says big. So enormous means very big!",
  },
  "g3-prefix-meaning": {
    emoji: "🧩", title: "Meet what prefixes mean", rule: "A <b>prefix</b> at the start of a word changes its meaning. <b>un-</b> means <b>not</b>, <b>re-</b> means <b>again</b>, <b>pre-</b> means <b>before</b>, and <b>mis-</b> means <b>wrong</b>.",
    exampleHtml: lines([["unhappy", "= not happy"], ["redo", "= do again"], ["preheat", "= heat before"], ["misspell", "= spell it wrong"]]),
    voice: "A prefix at the start of a word changes its meaning. Un means not. Unhappy means not happy. Re means again. Redo means do again. Pre means before. Preheat means heat before. Mis means wrong. Misspell means spell it wrong. Let's find what the words mean!",
  },
  "g3-context-clues": {
    emoji: "🔎", title: "Meet word clues", rule: "A sentence can <b>say</b> what a new word means. Look for words like <b>or</b> and <b>which means</b>.",
    exampleHtml: `<p class="lesson-sentence lesson-focus">The fox was <b>cunning</b>, which means it was <b>very clever</b>.</p><p class="lesson-focus"><b>cunning</b> means <b>very clever</b>.</p>`,
    voice: "A sentence can say what a new word means. Look for words like or, and which means. The fox was cunning, which means it was very clever. So cunning means very clever! Let's read the clues.",
  },
  "g3-multiple-meaning": {
    emoji: "🔀", title: "Meet words with two meanings", rule: "Some words have <b>more than one meaning</b>. <b>bat</b> can be a stick for hitting a ball, or an animal that flies. The <b>sentence</b> tells you which one.",
    exampleHtml: `<div class="lesson-pair"><span class="lesson-focus">⚾ a bat to hit a ball</span><span class="lesson-focus">🦇 a bat that flies</span></div>`,
    voice: "Some words have more than one meaning. A bat can be a stick for hitting a ball. A bat can also be an animal that flies at night. The sentence tells you which one. Let's read and see!",
  },
  "g4-suffix-meaning": {
    emoji: "🧩", title: "Meet what word ends mean", rule: "The <b>end</b> of a word changes its meaning. <b>-ful</b> means <b>full of</b>. <b>-less</b> means <b>without</b>. <b>-er</b> and <b>-or</b> mean <b>a person who</b>.",
    exampleHtml: lines([["helpful", "= full of help"], ["helpless", "= without help"], ["teacher", "= a person who teaches"]]),
    voice: "The end of a word changes its meaning. Ful means full of. Helpful means full of help. Less means without. Helpless means without help. Er and or mean a person who. A teacher is a person who teaches. Let's find what the words mean!",
  },
  "g4-context-clues": {
    emoji: "🔎", title: "Meet harder word clues", rule: "Big words are often <b>explained nearby</b>. Look for <b>which is</b>, <b>or</b>, a comma, or a sentence that comes right after.",
    exampleHtml: `<p class="lesson-sentence lesson-focus">The <b>hypothesis</b>, which is a <b>smart guess</b>, was wrong.</p><p class="lesson-focus"><b>hypothesis</b> means <b>a smart guess</b>.</p>`,
    voice: "Big words are often explained nearby. Look for which is, or, a comma, or a sentence that comes right after. The hypothesis, which is a smart guess, was wrong. So a hypothesis is a smart guess! Let's find the clues.",
  },
  "g5-root-meaning": {
    emoji: "🌱", title: "Meet roots that tell the meaning", rule: "A <b>root</b> carries meaning. <b>tele</b> means <b>far</b>, so a <b>tele</b>scope helps you see things that are <b>far away</b>. Each question tells you the root's meaning.",
    exampleHtml: lines([["tele", "= far"], ["micro", "= small"], ["photo", "= light"], ["port", "= carry"], ["spect", "= look"], ["tract", "= pull"]]),
    voice: "A root carries meaning. Tele means far. So a telescope helps you see things that are far away. Micro means small. Photo means light. Port means carry. Spect means look. Tract means pull. Each question tells you the root's meaning. Let's use the roots!",
  },
  "g5-suffix-meaning": {
    emoji: "🧩", title: "Meet what -able and -ous mean", rule: "<b>-able</b> and <b>-ible</b> mean <b>able to be</b>. <b>-ous</b> means <b>full of</b>.",
    exampleHtml: lines([["washable", "= able to be washed"], ["visible", "= able to be seen"], ["dangerous", "= full of danger"]]),
    voice: "Able and ible mean able to be. Washable means able to be washed. Visible means able to be seen. Ous means full of. Dangerous means full of danger. Let's find what the words mean!",
  },
  "g5-context-clues": {
    emoji: "🔎", title: "Meet clues in long sentences", rule: "In a long sentence, the meaning may come <b>after a comma</b>, after <b>or</b>, or after <b>which means</b>. Read to the end!",
    exampleHtml: `<p class="lesson-sentence lesson-focus">The plant is a <b>perennial</b>, which means it <b>grows back every year</b>.</p><p class="lesson-focus"><b>perennial</b> means <b>grows back every year</b>.</p>`,
    voice: "In a long sentence, the meaning may come after a comma, after or, or after which means. Read to the end! The plant is a perennial, which means it grows back every year. So perennial means grows back every year! Let's find the clues.",
  },
};
