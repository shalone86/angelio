// Commands, linking verbs and short forms (abbreviations). Plain "pick the answer" questions on a sentence card.
//   grade 2: telling or command · four kinds of sentences · Meet short forms (what does Mr. stand for?)
//   grade 3: Meet linking verbs · action or linking? · short forms: pick the one written right
// One right answer each, and wrong choices that are clearly wrong. test/more.test.js checks every item.

import { fixedOrder } from "./marks.js";

const L = (s) => s;

// ── Sentence kinds (grade 2) ── commands end with a period only, never "?" or "!".
export const KIND_TEXT = {
  Telling: "A telling sentence tells something. It ends with a period.",
  Asking: "An asking sentence asks something. It ends with a question mark.",
  Exclaiming: "An exclaiming sentence shows a big feeling. It ends with an exclamation point.",
  Command: "A command tells someone to do something. It ends with a period.",
};
const sentences = (kind, list) => list.map((text) => ({ kind, text: L(text), key: `kind:${text}` }));

export const KINDS = {
  Command: sentences("Command", [
    "Close the door.", "Wash your hands.", "Sit down.", "Pick up your toys.", "Feed the dog.", "Turn off the light.",
    "Open your book.", "Share your crayons.", "Put on your coat.", "Line up at the door.", "Brush your teeth.",
    "Water the plants.", "Hold my hand.", "Come and eat dinner.", "Clap your hands.", "Fold the towel.",
  ]),
  Telling: sentences("Telling", [
    "The door is open.", "My hands are clean.", "The dog is sitting.", "I put away my toys.", "The dog eats dinner.",
    "The light is on.", "I opened my book.", "We share our crayons.", "My coat is red.", "The class lines up at noon.",
    "Dad brushes his teeth.", "The plants need water.", "Grandma holds my hand.", "We eat dinner at six.",
    "The kids clap for the band.", "The towel is soft.",
  ]),
  Asking: sentences("Asking", [
    "Where is my hat?", "What time is it?", "Do you like pizza?", "Who is at the door?", "Is the soup hot?",
    "Why is the sky blue?", "How old are you?", "Which book is yours?", "Did you feed the cat?", "Are we there yet?",
    "When does church start?", "What is your name?", "Is it going to rain?", "Where do the ducks sleep?",
  ]),
  Exclaiming: sentences("Exclaiming", [
    "What a big dog!", "Wow, that cake is huge!", "I love my new bike!", "That was so funny!", "Hooray, we won!",
    "How tall that tree is!", "What a pretty rainbow!", "I am so happy!", "That is the best day ever!",
    "Oh, the snow is so deep!", "We did it!", "The fireworks are so bright!", "It is so cold today!",
    "Yay, it is my birthday!",
  ]),
};

const KIND_HINT = {
  Command: (t) => `"${t}" tells someone to do something. A command starts with an action word and ends with a period.`,
  Telling: (t) => `"${t}" just tells something. It does not ask, and it does not tell anyone to do anything.`,
  Asking: (t) => `"${t}" asks something. It ends with a question mark.`,
  Exclaiming: (t) => `"${t}" shows a big feeling. It ends with an exclamation point.`,
};

// ── Linking verbs (grade 3) ──
// Level 1: only forms of "be" followed by a noun or a describing word. [sentence, verb, subject word, last word]
export const LINK_BE = [
  ["The cake is sweet.", "is", "cake", "sweet"], ["Mia is my sister.", "is", "Mia", "sister"],
  ["The kittens are tiny.", "are", "kittens", "tiny"], ["I am happy.", "am", "I", "happy"],
  ["Dad was a baker.", "was", "Dad", "baker"], ["The flowers were pretty.", "were", "flowers", "pretty"],
  ["My coat is red.", "is", "coat", "red"], ["The soup was hot.", "was", "soup", "hot"],
  ["We are friends.", "are", "We", "friends"], ["Grandpa is kind.", "is", "Grandpa", "kind"],
  ["The sky was gray.", "was", "sky", "gray"], ["My shoes are wet.", "are", "shoes", "wet"],
  ["Mom is a nurse.", "is", "Mom", "nurse"], ["The puppy was sleepy.", "was", "puppy", "sleepy"],
  ["You are my pal.", "are", "You", "pal"], ["The moon is bright.", "is", "moon", "bright"],
  ["The apples are ripe.", "are", "apples", "ripe"], ["Tom was late.", "was", "Tom", "late"],
].map(([text, verb, subject, last]) => ({ text, verb, subject, last, key: `be:${text}` }));

// Level 2: action or linking? Linking: be, seem, become only (look and feel can be either, so they are left out).
const swap = (t) => ` Try "is" instead: it still makes sense, so it links.`;
export const LINK_PICK = [
  // linking
  ["The soup is hot.", "is", "soup", "hot"], ["The kittens were soft.", "were", "kittens", "soft"],
  ["I am ready.", "am", "I", "ready"], ["We were tired.", "were", "We", "tired"],
  ["The baby seems sleepy.", "seems", "baby", "sleepy"], ["The room seemed quiet.", "seemed", "room", "quiet"],
  ["The pup seems sad.", "seems", "pup", "sad"], ["Mia became a big sister.", "became", "Mia", "sister"],
  ["The tadpole became a frog.", "became", "tadpole", "frog"], ["Ben became a good reader.", "became", "Ben", "reader"],
  ["The weather is cold.", "is", "weather", "cold"], ["My dad is a pilot.", "is", "dad", "pilot"],
  ["The sky became gray.", "became", "sky", "gray", true], ["The cake seems yummy.", "seems", "cake", "yummy", true],
  ["Grandma was happy.", "was", "Grandma", "happy", true], ["The cat seemed sleepy.", "seemed", "cat", "sleepy", true],
].map(([text, verb, subject, last, s]) => ({ text, answer: "Linking verb", key: `link:${text}`,
  hint: `"${verb}" links "${subject}" to "${last}". It shows no action.${s ? swap() : ""}` }));
export const ACTION = [
  ["The dog runs fast.", "runs"], ["Mia kicks the ball.", "kicks"], ["We sang a song.", "sang"], ["Dad cooked soup.", "cooked"],
  ["The bird flew away.", "flew"], ["Tom jumped over the log.", "jumped"], ["I ate an apple.", "ate"], ["The kids clap.", "clap"],
  ["Grandma baked a pie.", "baked"], ["The frog hops into the pond.", "hops"], ["We pray before dinner.", "pray"],
  ["She drew a picture.", "drew"], ["The wind blew the leaves.", "blew"], ["Ben carried the box.", "carried"],
  ["The baby crawled to Mom.", "crawled"], ["I wash the dishes.", "wash"],
].map(([text, verb]) => ({ text, answer: "Action verb", key: `act:${text}`, hint: `"${verb}" is something you can do. It shows action.` }));
export const LINK_ITEMS = [...LINK_PICK, ...ACTION];
export const LINKING_WORDS = ["am", "is", "are", "was", "were", "seem", "seems", "seemed", "become", "becomes", "became", "look", "looks", "looked", "feel", "feels", "felt"];

// ── Short forms (abbreviations) ── only ones with one accepted way to write them. [short, word, group]
export const ABBREVS = [
  ["Mr.", "Mister", "title"], ["Mrs.", "Missus", "title"], ["Dr.", "Doctor", "title"],
  ["Mon.", "Monday", "day"], ["Wed.", "Wednesday", "day"], ["Fri.", "Friday", "day"], ["Sat.", "Saturday", "day"], ["Sun.", "Sunday", "day"],
  ["Jan.", "January", "month"], ["Feb.", "February", "month"], ["Mar.", "March", "month"], ["Apr.", "April", "month"],
  ["Aug.", "August", "month"], ["Oct.", "October", "month"], ["Nov.", "November", "month"], ["Dec.", "December", "month"],
  ["Ave.", "Avenue", "place"], ["Rd.", "Road", "place"],
].map(([short, word, group]) => ({ short, word, group }));

/** "Mr." → "M R" so the voice spells it instead of guessing ("Dr." could be Doctor or Drive). */
export const spell = (short) => short.replace(/\./g, "").toUpperCase().split("").join(" ");
/** The two wrong ways: no capital letter, no period. */
export const wrongWays = (short) => [short.toLowerCase(), short.replace(/\./g, "")];

// ── Cards ──
export const MORE_INTROS = {
  "g2-commands-meet": {
    badge: "📢",
    rule: 'A <b>command</b> tells someone to <b>do</b> something. It starts with an action word. The word <b>you</b> is hidden: <i>(You) close the door.</i>',
    words: ["Close", "the", "door."], focus: 0, caption: 'A <b>command</b> ends with a period. <i>The door is open.</i> only tells, so it is not a command.',
    voice: "A command tells someone to do something. Close the door. Wash your hands. A command starts with an action word, and the word you is hidden. You close the door. A telling sentence only tells a fact, like The door is open. Is it telling, or a command?",
  },
  "g2-sentence-kinds": {
    badge: "🎭",
    rule: '<b>Telling</b> (.) · <b>Asking</b> (?) · <b>Exclaiming</b> (!) · <b>Command</b> (.) tells someone to do something.',
    words: ["Wash", "your", "hands."], focus: 0, caption: "A telling sentence and a command both end with a period. Ask: does it tell a fact, or tell someone to do something?",
    voice: "There are four kinds of sentences. A telling sentence tells something. It ends with a period. An asking sentence asks something. It ends with a question mark. An exclaiming sentence shows a big feeling. It ends with an exclamation point. And a command tells someone to do something. Wash your hands. It ends with a period.",
  },
  "g2-abbrev-meet": {
    badge: "🏷️",
    rule: 'A <b>short form</b> (abbreviation) is a short way to write a word. It has a <b>capital letter</b> and ends with a <b>period</b>: <b>Mr.</b> = Mister, <b>Dr.</b> = Doctor, <b>Mon.</b> = Monday.',
    words: ["Mr.", "Lee", "=", "Mister", "Lee"], focus: 0, caption: "The short form is just the start of the word, with a period at the end.",
    voice: "A short form is a short way to write a word. Mr, with a period, means Mister. Mrs, with a period, means Missus. Dr, before a name, means Doctor. Mon means Monday. Ave means Avenue. A short form starts with a capital letter and ends with a period.",
  },
  "g3-linking-meet": {
    badge: "🔗",
    rule: 'A <b>linking verb</b> links the <b>subject</b> to a word that tells about it. It shows <b>no action</b>. <b>am · is · are · was · were</b>',
    words: ["The", "cake", "is", "sweet."], focus: 2, caption: 'The word <b>is</b> links <b>cake</b> to <b>sweet</b>. Nobody is doing anything.',
    voice: "A linking verb links the subject to a word that tells about it. It shows no action. The cake is sweet. The word is links cake to sweet. The words am, is, are, was, and were are linking verbs. Tap the linking verb in each sentence.",
  },
  "g3-linking-pick": {
    badge: "🔀",
    rule: 'An <b>action verb</b> shows something you can <b>do</b> (<i>run, kick, sing</i>). A <b>linking verb</b> links the subject to a word that tells about it (<i>is, was, seems, became</i>).',
    words: ["The", "baby", "seems", "sleepy."], focus: 2, caption: 'Trick: swap in <b>is</b>. <i>The baby is sleepy.</i> still makes sense, so <b>seems</b> links.',
    voice: "Some verbs show action, like run, kick, and sing. A linking verb shows no action. It links the subject to a word that tells about it. The words seem and become can link, too. The baby seems sleepy. Here is a trick: try the word is. The baby is sleepy still makes sense, so seems is a linking verb.",
  },
  "g3-abbrev-write": {
    badge: "📬",
    rule: 'A written short form starts with a <b>capital letter</b> and ends with a <b>period</b>: <b>Dr.</b> <b>Mon.</b> <b>Ave.</b> Not <i>dr.</i> and not <i>Dr</i>.',
    words: ["Doctor", "→", "Dr."], focus: 2, caption: "Check two things: a capital letter, and a period at the end.",
    voice: "When you write a short form, start with a capital letter and end with a period. Doctor is Dr, with a capital D and a period. Not a small d, and not without the period. Look for the one with both.",
  },
};

// ── Questions ──
const KIND_LABELS = { Telling: "Telling", Asking: "Asking", Exclaiming: "Exclaiming", Command: "Command" };
const join = (list) => list.join(", ").replace(/, ([^,]*)$/, ", or $1");

/** Picks `order.length` items, one bank per slot, taking turns in each bank so nothing repeats in a round. */
function slots(order, bankOf, seed, avoid, pickRotating) {
  const picks = {}, used = {};
  return order.map((id, i) => {
    if (!picks[id]) picks[id] = pickRotating(bankOf(id), seed + 17 + i * 3, avoid);
    return picks[id][used[id] = (used[id] ?? -1) + 1] ?? picks[id][0];
  });
}

export function moreQuestions(stage, seed, avoid, { shuffle, pickRotating, count }) {
  const base = (i, key) => ({ stageId: stage.id, key, mode: "choice", index: i, sayInstruction: true });
  switch (stage.id) {
    case "g2-commands-meet":
    case "g2-sentence-kinds": {
      const kinds = stage.id === "g2-commands-meet" ? ["Telling", "Command"] : ["Telling", "Asking", "Exclaiming", "Command"];
      const order = shuffle(stage.id === "g2-commands-meet" ? ["Command", "Telling", "Command", "Telling", "Command"] : ["Command", "Telling", "Asking", "Exclaiming", "Command"], seed);
      const items = slots(order, (k) => KINDS[k], seed, avoid, pickRotating);
      const instruction = stage.id === "g2-commands-meet" ? "Is it a telling sentence, or a command?" : "What kind of sentence is this?";
      return items.map((it, i) => ({
        ...base(i, it.key), instruction, prompt: it.text, answer: it.kind, choices: fixedOrder(kinds, it.key),
        hint: KIND_HINT[it.kind](it.text), spoken: it.text,
        speakAll: `${instruction} ${it.text} Is it ${join(kinds.map((k) => (k === "Command" ? "a command" : k.toLowerCase())))}?`,
      }));
    }
    case "g3-linking-meet": {
      const picks = pickRotating(LINK_BE, seed, avoid);
      return picks.slice(0, count).map((it, i) => {
        const choices = fixedOrder([it.verb, it.subject, it.last], it.key);
        return { ...base(i, it.key), instruction: "Tap the linking verb:", prompt: it.text, answer: it.verb, choices,
          hint: `"${it.verb}" links "${it.subject}" to "${it.last}". It shows no action.`, spoken: it.text,
          speakAll: `Tap the linking verb. ${it.text} Is it ${join(choices)}?` };
      });
    }
    case "g3-linking-pick": {
      const order = shuffle(["Linking verb", "Action verb", "Linking verb", "Action verb", "Linking verb"], seed);
      const items = slots(order, (k) => LINK_ITEMS.filter((x) => x.answer === k), seed, avoid, pickRotating);
      return items.map((it, i) => ({
        ...base(i, it.key), instruction: "Does the verb show action, or does it link?", prompt: it.text, answer: it.answer,
        choices: fixedOrder(["Action verb", "Linking verb"], it.key), hint: it.hint, spoken: it.text,
        speakAll: `Does the verb show action, or does it link? ${it.text} Is it an action verb, or a linking verb?`,
      }));
    }
    case "g2-abbrev-meet": {
      const groups = shuffle(["title", "day", "month", "place", "day"], seed);
      const items = slots(groups, (g) => ABBREVS.filter((a) => a.group === g), seed, avoid, pickRotating);
      return items.map((it, i) => {
        const others = fixedOrder(ABBREVS.filter((a) => a.group === it.group && a.word !== it.word).map((a) => a.word), it.short).slice(0, 2);
        const choices = fixedOrder([it.word, ...others], `${it.short}:order`);
        return { ...base(i, `abbrev-a:${it.short}`), instruction: `What word does "${it.short}" stand for?`, prompt: it.short, answer: it.word, choices,
          hint: `${it.short} is the short form of ${it.word}. It starts the same way, and has a period at the end.`, spoken: `${spell(it.short)} stands for ${it.word}.`,
          speakAll: `What word does ${spell(it.short)}, with a period, stand for? Is it ${join(choices)}?` };
      });
    }
    case "g3-abbrev-write": {
      const groups = shuffle(["title", "day", "month", "place", "month"], seed);
      const items = slots(groups, (g) => ABBREVS.filter((a) => a.group === g), seed, avoid, pickRotating);
      return items.map((it, i) => {
        const choices = fixedOrder([it.short, ...wrongWays(it.short)], it.word);
        return { ...base(i, `abbrev-b:${it.short}`), instruction: `Which is the right short form of "${it.word}"?`, prompt: it.word, answer: it.short, choices,
          hint: `A short form starts with a capital letter and ends with a period: ${it.short}`, spoken: `${it.word}.`,
          speakAll: `Which is the right short form of ${it.word}? Look for a capital letter at the start and a period at the end.` };
      });
    }
    default:
      return [];
  }
}

/** The card for a level (same shape as the other cards): title, badge, voice, rule, example. */
export function moreIntro(stage) {
  const it = MORE_INTROS[stage.id];
  if (!it) return null;
  return {
    badgeHtml: it.badge, voice: it.voice, rule: it.rule,
    exampleHtml: `<div class="onboarding-example-row">${it.words.map((w, i) => `<div class="word-tile${i === it.focus ? " onboarding-focus" : ""}">${w}</div>`).join("")}</div><div class="onboarding-caption">${it.caption}</div>`,
  };
}
