// Grades 4 and 5 ("upper" levels): subject and predicate, run-ons, compound and complex sentences,
// prepositional phrases, -ing and perfect verbs, relative and reflexive pronouns, sound-alike words,
// adjective or adverb, keeping the time the same, either/or pairs, commas, and titles.
// Each bank item is one of three kinds:
//   blank: a sentence with one _____ and 2-3 word choices (drawn like the word-pair levels)
//   pick:  three whole sentences, one written the right way (drawn like the comma levels)
//   ask:   a sentence on a card and a question about it, with 3 short choices
// Book titles are written *like this* and shown slanted (italics). test/upper.test.js checks every bank.

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** The words with the *italics* marks taken out, for speech. */
export const plainTitle = (t) => String(t ?? "").replace(/\*/g, "");

const blank = (prompt, correct, choices, hint, extra = {}) =>
  ({ kind: "blank", prompt, correct, choices, hint, spoken: prompt.replace("_____", correct), ...extra });
const pick = (correct, wrong, hint, extra = {}) =>
  ({ kind: "pick", correct, choices: [correct, ...wrong], hint, spoken: plainTitle(correct), ...extra });

// ── Grade 4 · Meet Subject & Predicate ──
// [sentence, subject, predicate, a piece that is neither]
const SP = [
  ["The tall girl kicked the ball.", "The tall girl", "kicked the ball", "the ball"],
  ["My little brother sings in the choir.", "My little brother", "sings in the choir", "the choir"],
  ["Grandma baked bread for the picnic.", "Grandma", "baked bread for the picnic", "the picnic"],
  ["Three gray geese flew over the lake.", "Three gray geese", "flew over the lake", "the lake"],
  ["The old church bell rings at noon.", "The old church bell", "rings at noon", "noon"],
  ["Our class planted a garden.", "Our class", "planted a garden", "a garden"],
  ["Saint Francis loved every animal.", "Saint Francis", "loved every animal", "every animal"],
  ["The hungry puppy chewed my shoe.", "The hungry puppy", "chewed my shoe", "my shoe"],
  ["Dad fixed the broken fence.", "Dad", "fixed the broken fence", "the broken fence"],
  ["The children in the park played tag.", "The children in the park", "played tag", "the park"],
  ["A bright rainbow appeared after the storm.", "A bright rainbow", "appeared after the storm", "the storm"],
  ["The baker and his son opened the shop.", "The baker and his son", "opened the shop", "the shop"],
  ["Mom read us a story before bed.", "Mom", "read us a story before bed", "a story"],
  ["The big red barn needs new paint.", "The big red barn", "needs new paint", "new paint"],
];
export const BANK_SUBJECT_PREDICATE = SP.flatMap(([sentence, subj, pred, other]) => [
  { kind: "ask", prompt: sentence, question: "Find the <b>subject</b>: who or what is it about?", correct: subj,
    choices: [subj, pred, other], hint: `Ask: who or what ${pred}? That's the subject.`, spoken: `The subject is: ${subj}.` },
  { kind: "ask", prompt: sentence, question: "Find the <b>predicate</b>: what does the subject do?", correct: pred,
    choices: [pred, subj, other], hint: `The predicate starts with the action word "${pred.split(" ")[0]}" and goes to the end.`,
    spoken: `The predicate is: ${pred}.` },
]);

// ── Grade 4 · Run-ons ──
const RUN_HINT = "Two complete thoughts need a period between them, or a comma and a joining word like and, but, or so.";
const runOn = (a, b, join) => {
  const right = join === "." ? `${a}. ${cap(b)}.` : `${a}, ${join} ${b}.`;
  const runs = `${a} ${b}.`, splice = `${a}, ${b}.`;
  return pick(right, [runs, splice], RUN_HINT, { feedback: {
    [runs]: "That's a run-on: two thoughts are crashing together with nothing between them.",
    [splice]: "A comma alone can't hold two thoughts. Add and, but, or so, or use a period.",
  } });
};
export const BANK_RUN_ONS = [
  runOn("The bell rang", "we went inside", "so"),
  runOn("I love pancakes", "my sister likes waffles", "but"),
  runOn("It started to rain", "we ran home", "."),
  runOn("The puppy was tired", "it fell asleep on the rug", "so"),
  runOn("We prayed the rosary", "then we ate dinner", "."),
  runOn("Mia found a shell", "she gave it to her mom", "and"),
  runOn("The game was over", "our team had won", "."),
  runOn("I wanted to swim", "the pool was closed", "but"),
  runOn("Ben finished his chores", "he went outside to play", "so"),
  runOn("The snow was deep", "school was closed", "so"),
  runOn("My brother plays the drums", "my sister plays the flute", "and"),
  runOn("Leaves fell from the trees", "the wind was cold", "."),
  runOn("We looked for the cat", "she was hiding under the bed", "."),
  runOn("Grandpa told a funny story", "we all laughed", "and"),
];

// ── Grade 4 · Compound sentences (and, but, so, or) ──
const JOIN = {
  and: '"And" adds one more thing that also happened.',
  but: '"But" shows a surprise, or the opposite of what you thought.',
  so: '"So" tells what happened because of the first part.',
  or: '"Or" gives a choice.',
};
const join = (prompt, correct, choices) => blank(prompt, correct, choices, JOIN[correct], { blankPos: "conjunction" });
export const BANK_COMPOUND = [
  join("I wanted to play outside, _____ it was raining.", "but", ["but", "so", "or"]),
  join("We were very hungry, _____ we ate lunch early.", "so", ["so", "but", "or"]),
  join("We can walk to the park, _____ we can ride our bikes.", "or", ["or", "so", "but"]),
  join("Sam sang a song, _____ Lily sang one too.", "and", ["and", "or", "but"]),
  join("The soup was too hot, _____ I waited for it to cool.", "so", ["so", "or", "but"]),
  join("Max studied hard, _____ he still missed one word.", "but", ["but", "so", "or"]),
  join("Do you want apples, _____ do you want grapes?", "or", ["or", "so", "but"]),
  join("The puppy was tired, _____ it took a long nap.", "so", ["so", "or", "but"]),
  join("We looked everywhere, _____ we never found the ball.", "but", ["but", "so", "or"]),
  join("You can sit with me, _____ you can sit with Grandpa.", "or", ["or", "so", "but"]),
  join("Mom made the salad, _____ Dad grilled the fish.", "and", ["and", "or", "so"]),
  join("The road was icy, _____ we drove very slowly.", "so", ["so", "or", "but"]),
  join("The bird flapped its wings, _____ it could not fly yet.", "but", ["but", "so", "or"]),
  join("Should we sing now, _____ should we wait for Father Tom?", "or", ["or", "but", "so"]),
  join("We cleaned our room, _____ we put away our toys.", "and", ["and", "or", "but"]),
];

// ── Grade 4 · Prepositional phrases ── [sentence, phrase, a wrong piece, another wrong piece]
const PP = [
  ["The cat slept under the warm blanket.", "under the warm blanket", "The cat slept", "the warm blanket"],
  ["We walked across the old bridge.", "across the old bridge", "We walked", "the old bridge"],
  ["A bird sang in the tall tree.", "in the tall tree", "A bird sang", "the tall tree"],
  ["Mom put the lilies on the altar.", "on the altar", "Mom put the lilies", "the lilies"],
  ["The boy with red boots splashed.", "with red boots", "The boy", "red boots splashed"],
  ["After lunch, we read a book.", "After lunch", "we read", "a book"],
  ["The ball rolled behind the couch.", "behind the couch", "The ball rolled", "the couch"],
  ["Fish swam near the shore.", "near the shore", "Fish swam", "the shore"],
  ["My keys are inside my backpack.", "inside my backpack", "My keys are", "my backpack"],
  ["We sat beside the warm fire.", "beside the warm fire", "We sat", "the warm fire"],
  ["A squirrel ran up the tree.", "up the tree", "A squirrel ran", "the tree"],
  ["The star shone above the stable.", "above the stable", "The star shone", "the stable"],
  ["My grandma lives by the sea.", "by the sea", "My grandma lives", "the sea"],
  ["The dog hid from the thunder.", "from the thunder", "The dog hid", "the thunder"],
];
export const BANK_PREPOSITIONAL = PP.map(([sentence, phrase, a, b]) => {
  const w = phrase.split(" ");
  return { kind: "ask", prompt: sentence, question: "Which words are the <b>prepositional phrase</b>?", correct: phrase,
    choices: [phrase, a, b], hint: `It starts with the preposition "${w[0].toLowerCase()}" and ends with the noun "${w[w.length - 1]}".`,
    spoken: `${cap(phrase)}. That's the prepositional phrase.` };
});

// ── Grade 4 · Meet the -ing verbs (was, is, will be + -ing) ──
const ing = (prompt, correct, choices, clue, when) => blank(prompt, correct, choices,
  when === "now" ? `"${clue}" means it's happening now, so we use ${correct.split(" ")[0] === "am" ? '"am"' : correct.split(" ")[0] === "are" ? '"are"' : '"is"'}.`
    : when === "before" ? `"${clue}" means it already happened, so we use ${correct.startsWith("were") ? '"were"' : '"was"'}.`
      : `"${clue}" means it hasn't happened yet, so we use "will be".`,
  { blankPos: "verb" });
export const BANK_PROGRESSIVE = [
  ing("Right now, the baby _____.", "is sleeping", ["is sleeping", "was sleeping", "will be sleeping"], "Right now", "now"),
  ing("Yesterday at noon, we _____ in the lake.", "were swimming", ["were swimming", "are swimming", "will be swimming"], "Yesterday", "before"),
  ing("Tomorrow at this time, Dad _____ the car.", "will be driving", ["will be driving", "is driving", "was driving"], "Tomorrow", "later"),
  ing("Listen! The choir _____ right now.", "is singing", ["is singing", "was singing", "will be singing"], "Right now", "now"),
  ing("Last night, the wind _____ hard.", "was blowing", ["was blowing", "is blowing", "will be blowing"], "Last night", "before"),
  ing("When the phone rang, Mom _____ dinner.", "was cooking", ["was cooking", "is cooking", "will be cooking"], "When the phone rang", "before"),
  ing("Look! The puppies _____ with the ball.", "are playing", ["are playing", "were playing", "will be playing"], "Look", "now"),
  ing("This time tomorrow, I _____ my new bike.", "will be riding", ["will be riding", "am riding", "was riding"], "This time tomorrow", "later"),
  ing("At this very moment, I _____ this sentence.", "am reading", ["am reading", "was reading", "will be reading"], "At this very moment", "now"),
  ing("Last Sunday, the bells _____ before Mass.", "were ringing", ["were ringing", "are ringing", "will be ringing"], "Last Sunday", "before"),
  ing("Shh! Grandpa _____ a nap now.", "is taking", ["is taking", "was taking", "will be taking"], "Now", "now"),
  ing("All day yesterday, the kids _____ snowmen.", "were building", ["were building", "are building", "will be building"], "Yesterday", "before"),
  ing("Later tonight, the stars _____ in the sky.", "will be shining", ["will be shining", "are shining", "were shining"], "Later tonight", "later"),
  ing("Next Saturday at noon, we _____ at the fair.", "will be eating", ["will be eating", "are eating", "were eating"], "Next Saturday", "later"),
];

// ── Grade 4 · Who, which, whose, where ──
const REL = {
  who: '"Who" is for people.',
  which: '"Which" is for things and animals.',
  whose: '"Whose" shows who something belongs to.',
  where: '"Where" is for places.',
};
const rel = (prompt, correct, choices) => blank(prompt, correct, choices, REL[correct], { blankPos: "pronoun" });
export const BANK_RELATIVE = [
  rel("I have a friend _____ speaks Spanish.", "who", ["who", "which", "where"]),
  rel("This is the park _____ we play soccer.", "where", ["where", "who", "which"]),
  rel("The book, _____ is very old, belongs to Grandpa.", "which", ["which", "who", "whose"]),
  rel("That is the boy _____ dog barks all night.", "whose", ["whose", "who", "which"]),
  rel("Saint Nicholas was a bishop _____ gave gifts in secret.", "who", ["who", "which", "where"]),
  rel("We visited the town _____ my mom grew up.", "where", ["where", "which", "who"]),
  rel("The cake, _____ Grandma baked, was delicious.", "which", ["which", "who", "whose"]),
  rel("I met a girl _____ brother is in my class.", "whose", ["whose", "who", "where"]),
  rel("The doctor _____ helped me was kind.", "who", ["who", "which", "whose"]),
  rel("My bike, _____ has a bell, is red.", "which", ["which", "who", "where"]),
  rel("This is the church _____ I was baptized.", "where", ["where", "who", "whose"]),
  rel("The man _____ house is on the hill waved to us.", "whose", ["whose", "who", "which"]),
  rel("The girl _____ won the race got a medal.", "who", ["who", "which", "whose"]),
  rel("The kitchen is the room _____ we eat breakfast.", "where", ["where", "which", "who"]),
];

// ── Grade 4 · Sound-alike words ──
const SOUND = {
  their: '"Their" means it belongs to them.', there: '"There" is a place, or starts "there is" and "there are".', "they're": '"They\'re" is short for "they are".',
  your: '"Your" means it belongs to you.', "you're": '"You\'re" is short for "you are".',
  its: '"Its" means it belongs to it (no apostrophe).', "it's": '"It\'s" is short for "it is".',
  to: '"To" means toward, like "to the store".', too: '"Too" means also, or very.', two: '"Two" is the number 2.',
};
const sound = (prompt, correct, choices) => blank(prompt, correct, choices, SOUND[correct.toLowerCase()]);
const THERE = ["their", "there", "they're"], YOUR = ["your", "you're"], ITS = ["its", "it's"], TWO = ["to", "too", "two"];
export const BANK_HOMOPHONES = [
  sound("The kids put on _____ coats.", "their", THERE),
  sound("Put the box over _____.", "there", THERE),
  sound("_____ going to the zoo today.", "They're", ["They're", "There", "Their"]),
  sound("_____ my best friend.", "You're", ["You're", "Your"]),
  sound("Is this _____ hat?", "your", YOUR),
  sound("The dog wagged _____ tail.", "its", ITS),
  sound("_____ cold outside today.", "It's", ["It's", "Its"]),
  sound("I have _____ sisters.", "two", TWO),
  sound("We walked _____ the store.", "to", TWO),
  sound("This soup is _____ hot to eat.", "too", TWO),
  sound("Can I come _____?", "too", TWO),
  sound("_____ are three apples on the table.", "There", ["There", "Their", "They're"]),
  sound("I think _____ right about that.", "you're", YOUR),
  sound("The tree lost all of _____ leaves.", "its", ITS),
  sound("_____ house is next to the church.", "Their", ["Their", "There", "They're"]),
  sound("I hope _____ having fun.", "you're", YOUR),
];

// ── Grade 4 · Adjective or adverb? ──
const ADV = 'It tells how something is done, so we use the adverb (often an -ly word).';
const ADJ = 'It describes a person or thing, so we use the adjective.';
const aa = (prompt, correct, choices, pos) => blank(prompt, correct, choices,
  correct === "well" ? '"Well" tells how something is done. "Good" describes a thing.'
    : correct === "good" ? '"Good" describes a thing. "Well" tells how something is done.'
      : pos === "adverb" ? ADV : ADJ, { blankPos: pos });
export const BANK_ADJ_ADV = [
  aa("The turtle moved _____.", "slowly", ["slowly", "slow"], "adverb"),
  aa("She is a _____ runner.", "quick", ["quick", "quickly"], "adjective"),
  aa("Our team played _____ today.", "well", ["well", "good"], "adverb"),
  aa("That was a _____ game!", "good", ["good", "well"], "adjective"),
  aa("Please speak _____ in church.", "softly", ["softly", "soft"], "adverb"),
  aa("The baby has _____ hands.", "soft", ["soft", "softly"], "adjective"),
  aa("He carried the eggs _____.", "carefully", ["carefully", "careful"], "adverb"),
  aa("Be _____ with the scissors.", "careful", ["careful", "carefully"], "adjective"),
  aa("The choir sang _____.", "beautifully", ["beautifully", "beautiful"], "adverb"),
  aa("Mom made a _____ cake.", "delicious", ["delicious", "deliciously"], "adjective"),
  aa("The dog barked _____ at the mail truck.", "loudly", ["loudly", "loud"], "adverb"),
  aa("She wrote her name _____.", "neatly", ["neatly", "neat"], "adverb"),
  aa("The puppy wagged its tail _____.", "happily", ["happily", "happy"], "adverb"),
  aa("It was a _____ morning.", "quiet", ["quiet", "quietly"], "adjective"),
];

// ── Grade 5 · Meet the perfect tenses (have/has, had, will have) ──
const perf = (prompt, correct, choices, clue) => {
  const h = correct.split(" ")[0];
  return blank(prompt, correct, choices,
    h === "had" ? `"${clue}" tells us it happened before another thing in the past, so we use "had".`
      : h === "will" ? `"${clue}" points to a time that hasn't come yet, so we use "will have".`
        : `"${clue}" means up to now, so we use "${h}".`, { blankPos: "verb" });
};
export const BANK_PERFECT = [
  perf("So far today, I _____ three books.", "have read", ["have read", "had read", "will have read"], "So far today"),
  perf("By the time we got to the station, the train _____.", "had left", ["had left", "has left", "will have left"], "By the time we got there"),
  perf("By next Friday, we _____ the whole puzzle.", "will have finished", ["will have finished", "have finished", "had finished"], "By next Friday"),
  perf("Grandma _____ in this town since she was a girl.", "has lived", ["has lived", "had lived", "will have lived"], "Since she was a girl"),
  perf("When Dad got home, we _____ dinner already.", "had eaten", ["had eaten", "have eaten", "will have eaten"], "When Dad got home"),
  perf("By the end of this year, my sister _____ to read.", "will have learned", ["will have learned", "has learned", "had learned"], "By the end of this year"),
  perf("We _____ to Mass every Sunday this month.", "have gone", ["have gone", "had gone", "will have gone"], "This month"),
  perf("Before the storm hit, the farmer _____ his cows into the barn.", "had brought", ["had brought", "has brought", "will have brought"], "Before the storm hit"),
  perf("By noon tomorrow, the snow _____.", "will have melted", ["will have melted", "has melted", "had melted"], "By noon tomorrow"),
  perf("I _____ the ocean two times in my life.", "have seen", ["have seen", "had seen", "will have seen"], "In my life"),
  perf("The bus _____ before I reached the corner.", "had left", ["had left", "has left", "will have left"], "Before I reached the corner"),
  perf("By Christmas, we _____ every candle on the wreath.", "will have lit", ["will have lit", "have lit", "had lit"], "By Christmas"),
  perf("So far this week, it _____ every day.", "has rained", ["has rained", "had rained", "will have rained"], "So far this week"),
  perf("Sam was tired because he _____ all morning.", "had worked", ["had worked", "has worked", "will have worked"], "Sam was tired"),
];

// ── Grade 5 · Keep the time the same ── [right, wrong, wrong, when]
const TIME = {
  past: "Both actions already happened, so both verbs tell about the past.",
  now: "Both actions happen now, or every day, so both verbs tell about now.",
  later: 'Both actions will happen later, so both go with "will".',
};
const same = (right, w1, w2, when) => pick(right, [w1, w2], TIME[when]);
export const BANK_TENSE_SHIFT = [
  same("Yesterday I went to the park and played on the swings.", "Yesterday I went to the park and play on the swings.", "Yesterday I go to the park and played on the swings.", "past"),
  same("Every morning, Mia wakes up and brushes her teeth.", "Every morning, Mia wakes up and brushed her teeth.", "Every morning, Mia woke up and brushes her teeth.", "now"),
  same("Last night, the dog barked and woke the baby.", "Last night, the dog barked and wakes the baby.", "Last night, the dog barks and woke the baby.", "past"),
  same("Tomorrow we will bake bread and share it with our neighbors.", "Tomorrow we will bake bread and shared it with our neighbors.", "Tomorrow we baked bread and will share it with our neighbors.", "later"),
  same("Dad opened the door and smiled at us.", "Dad opened the door and smiles at us.", "Dad opens the door and smiled at us.", "past"),
  same("The choir sings, and the people pray.", "The choir sings, and the people prayed.", "The choir sang, and the people pray.", "now"),
  same("When the bell rang, the students lined up.", "When the bell rang, the students line up.", "When the bell rings, the students lined up.", "past"),
  same("Last summer, we swam in the lake and caught a fish.", "Last summer, we swam in the lake and catch a fish.", "Last summer, we swim in the lake and caught a fish.", "past"),
  same("My cat sleeps all day and plays all night.", "My cat sleeps all day and played all night.", "My cat slept all day and plays all night.", "now"),
  same("After Mass, Grandpa bought donuts and gave us each one.", "After Mass, Grandpa bought donuts and gives us each one.", "After Mass, Grandpa buys donuts and gave us each one.", "past"),
  same("Next week, Lily will visit her aunt and stay for two days.", "Next week, Lily will visit her aunt and stayed for two days.", "Next week, Lily visited her aunt and will stay for two days.", "later"),
  same("The wind blew hard, and the leaves fell.", "The wind blew hard, and the leaves fall.", "The wind blows hard, and the leaves fell.", "past"),
  same("Ben climbs the tree and looks at the nest.", "Ben climbs the tree and looked at the nest.", "Ben climbed the tree and looks at the nest.", "now"),
  same("Long ago, Saint Patrick sailed to Ireland and taught people about God.", "Long ago, Saint Patrick sailed to Ireland and teaches people about God.", "Long ago, Saint Patrick sails to Ireland and taught people about God.", "past"),
];

// ── Grade 5 · Complex sentences (although, because, unless…) ──
const SUB = {
  because: '"Because" tells why.',
  although: '"Although" means it happened anyway, even with the first part.',
  unless: '"Unless" means "only if this doesn\'t happen."',
  until: '"Until" means up to the time that something happens.',
  while: '"While" means at the same time.',
  before: '"Before" means earlier.',
  after: '"After" means later, once the first thing is done.',
  if: '"If" means only when something is true.',
};
const sub = (prompt, correct, choices) => blank(prompt, correct, choices, SUB[correct.toLowerCase()], { blankPos: "conjunction" });
export const BANK_COMPLEX = [
  sub("We stayed inside _____ it was raining.", "because", ["because", "although", "unless"]),
  sub("_____ it was cold, we played outside.", "Although", ["Although", "Because", "Unless"]),
  sub("You can't have dessert _____ you eat your vegetables.", "unless", ["unless", "because", "although"]),
  sub("We waited at the door _____ Dad found his keys.", "until", ["until", "unless", "although"]),
  sub("Mom read a book _____ the baby slept.", "while", ["while", "unless", "although"]),
  sub("I brush my teeth _____ I go to bed.", "before", ["before", "unless", "although"]),
  sub("_____ the storm ended, we went outside to play.", "After", ["After", "Although", "Unless"]),
  sub("Our team won the game _____ we were missing two players.", "although", ["although", "because", "until"]),
  sub("We will go to the beach _____ it is sunny tomorrow.", "if", ["if", "although", "until"]),
  sub("Sam was late _____ he missed the bus.", "because", ["because", "although", "unless"]),
  sub("We pray _____ we eat our meals.", "before", ["before", "unless", "although"]),
  sub("I could not sleep _____ the thunder was so loud.", "because", ["because", "although", "unless"]),
  sub("Keep stirring the soup _____ it starts to bubble.", "until", ["until", "although", "because"]),
  sub("_____ he was tired, Dad helped us build the fort.", "Although", ["Although", "Because", "Unless"]),
  sub("The plants will die _____ we water them.", "unless", ["unless", "because", "although"]),
];

// ── Grade 5 · Pairs: either/or, neither/nor, both/and, not only/but also ──
const PAIR = 'The pairs go together: either with or, neither with nor, both with and, and not only with but also.';
const pair = (prompt, correct, choices) => blank(prompt, correct, choices, PAIR, { blankPos: "conjunction" });
export const BANK_CORRELATIVE = [
  pair("We can have _____ soup or salad.", "either", ["either", "neither", "both"]),
  pair("_____ the dog nor the cat wanted to go outside.", "Neither", ["Neither", "Either", "Both"]),
  pair("_____ my mom and my dad sing in the choir.", "Both", ["Both", "Either", "Neither"]),
  pair("Neither Sam _____ Lily ate the cookies.", "nor", ["nor", "or", "and"]),
  pair("You can either draw a picture _____ write a story.", "or", ["or", "nor", "and"]),
  pair("Both apples _____ pears grow on trees.", "and", ["and", "or", "nor"]),
  pair("She is not only kind _____ also very funny.", "but", ["but", "or", "nor"]),
  pair("_____ Ben nor his brother likes peas.", "Neither", ["Neither", "Either", "Both"]),
  pair("We will _____ walk or take the bus.", "either", ["either", "neither", "both"]),
  pair("Both the girls _____ the boys cheered.", "and", ["and", "or", "nor"]),
  pair("Saint Francis loved not only people _____ also animals.", "but", ["but", "or", "nor"]),
  pair("Neither the rain _____ the wind stopped the game.", "nor", ["nor", "or", "and"]),
  pair("Do you want either milk _____ juice?", "or", ["or", "nor", "and"]),
  pair("_____ my sister and I like to paint.", "Both", ["Both", "Either", "Neither"]),
];

// ── Grade 5 · Myself, himself, themselves ──
const SELF = 'Use "-self" for one (myself, himself, herself, itself) and "-selves" for more than one (ourselves, themselves).';
const NOT_A_WORD = { hisself: '"Hisself" isn\'t a real word. We say "himself".', theirselves: '"Theirselves" isn\'t a real word. We say "themselves".' };
const self = (prompt, correct, choices, hint = SELF) => blank(prompt, correct, choices, hint, {
  blankPos: "pronoun",
  feedback: Object.fromEntries(choices.filter((c) => NOT_A_WORD[c]).map((c) => [c, NOT_A_WORD[c]])),
});
const MYSELF = '"Myself" only works when "I" already did the action in the same sentence.';
export const BANK_REFLEXIVE = [
  self("Leo made the sandwich all by _____.", "himself", ["himself", "hisself", "herself"]),
  self("The kids cleaned up the room by _____.", "themselves", ["themselves", "theirselves", "ourselves"]),
  self("I hurt _____ on the slide.", "myself", ["myself", "me", "I"], 'I did it, and I got hurt, so we say "myself".'),
  self("We made _____ a big breakfast.", "ourselves", ["ourselves", "themselves", "myself"]),
  self("Lily looked at _____ in the mirror.", "herself", ["herself", "himself", "itself"]),
  self("The door closed by _____.", "itself", ["itself", "themselves", "myself"]),
  self("Did you draw that picture by _____, Sam?", "yourself", ["yourself", "himself", "myself"]),
  self("Mom and _____ went to the store.", "I", ["I", "myself", "me"], `Try it alone: "I went to the store." So it's "Mom and I". ${MYSELF}`),
  self("Please call Dad or _____ if you need help.", "me", ["me", "myself", "I"], `Try it alone: "Please call me." ${MYSELF}`),
  self("The players were proud of _____.", "themselves", ["themselves", "theirselves", "himself"]),
  self("Grandpa built the shed _____.", "himself", ["himself", "hisself", "themselves"]),
  self("We taught _____ a new song.", "ourselves", ["ourselves", "themselves", "myself"]),
  self("Be careful, and don't cut _____.", "yourself", ["yourself", "myself", "itself"]),
  self("Father Tom and _____ lit the candles.", "I", ["I", "myself", "me"], `Try it alone: "I lit the candles." So it's "Father Tom and I". ${MYSELF}`),
  self("She gave _____ a pat on the back.", "herself", ["herself", "himself", "itself"]),
];

// ── Grade 5 · Commas: yes, no, well, names, and little questions ──
const COMMA = {
  start: 'Put a comma right after "Yes," "No," or "Well," at the start.',
  name: "Use commas to set off the name of the person you're talking to.",
  tag: 'Put a comma before a little question at the end, like "isn\'t it?"',
};
const comma = (right, w1, w2, kind) => pick(right, [w1, w2], COMMA[kind]);
export const BANK_COMMAS = [
  comma("Yes, I would like some soup.", "Yes I, would like some soup.", "Yes I would, like some soup.", "start"),
  comma("No, we can't go today.", "No we, can't go today.", "No we can't go, today.", "start"),
  comma("Well, I think it will rain.", "Well I, think it will rain.", "Well I think, it will rain.", "start"),
  comma("Dad, can you help me?", "Dad can you, help me?", "Dad can you help, me?", "name"),
  comma("Can you help me, Dad?", "Can you, help me Dad?", "Can you help me Dad?", "name"),
  comma("It's cold today, isn't it?", "It's cold today isn't it?", "It's, cold today isn't it?", "tag"),
  comma("Lily, it's your turn.", "Lily it's, your turn.", "Lily it's your turn.", "name"),
  comma("You like pizza, don't you?", "You like, pizza don't you?", "You like pizza don't you?", "tag"),
  comma("Thank you, Grandma, for the gift.", "Thank you Grandma for the gift.", "Thank, you Grandma for the gift.", "name"),
  comma("Yes, Max, you may go outside.", "Yes Max you may go outside.", "Yes Max, you may, go outside.", "name"),
  comma("Well, that was fun!", "Well that was fun!", "Well that, was fun!", "start"),
  comma("Come here, Buddy, and sit down.", "Come here Buddy and sit down.", "Come, here Buddy and sit down.", "name"),
  comma("We are going to Mass, aren't we?", "We are going to Mass aren't we?", "We are, going to Mass aren't we?", "tag"),
  comma("No, the store is closed.", "No the store is closed.", "No the store, is closed.", "start"),
];

// ── Grade 5 · Titles: "quotation marks" or slanted ──
const SHORT = 'Songs, poems, chapters, and short stories are short, so their titles go in "quotation marks."';
const LONG = "A book is long, so its title is written in slanted letters.";
const CAPS = "Important words in a title start with capital letters. Little words like in, a, and the stay small unless they come first.";
const short = (before, title, after, lower) => pick(`${before} "${title}" ${after}`, [`${before} *${title}* ${after}`, `${before} "${lower}" ${after}`], SHORT, {
  feedback: { [`${before} *${title}* ${after}`]: SHORT, [`${before} "${lower}" ${after}`]: CAPS },
});
const long = (before, title, after, lower) => pick(`${before} *${title}* ${after}`, [`${before} "${title}" ${after}`, `${before} *${lower}* ${after}`], LONG, {
  feedback: { [`${before} "${title}" ${after}`]: LONG, [`${before} *${lower}* ${after}`]: CAPS },
});
export const BANK_TITLES = [
  short("We sang", "Silent Night", "at Mass.", "silent night"),
  long("I am reading", "Little Women", "this week.", "little women"),
  short("Grandpa hums", "Amazing Grace", "while he works.", "amazing grace"),
  long("We read", "The Wind in the Willows", "in class.", "The Wind In The Willows"),
  short("Ana read the poem", "My Shadow", "out loud.", "my shadow"),
  long("Have you read", "Black Beauty", "yet?", "black beauty"),
  short("The choir sang", "Joy to the World", "on Christmas.", "Joy To The World"),
  short("Dad read us a chapter called", "The Big Storm", "last night.", "the big storm"),
  long("Our class acted out", "Peter Pan", "for the parents.", "peter pan"),
  short("We sang", "Away in a Manger", "by the crib.", "Away In A Manger"),
  long("Mom gave me", "Heidi", "for my birthday.", "heidi"),
  short("Leo wrote a poem called", "Snow Day", "for class.", "snow day"),
  long("I found", "Treasure Island", "at the library.", "Treasure island"),
  short("The story", "The Lost Lamb", "is in our reader.", "The lost lamb"),
];

export const UPPER_BANKS = {
  "subject-predicate": BANK_SUBJECT_PREDICATE,
  "run-ons": BANK_RUN_ONS,
  compound: BANK_COMPOUND,
  prepositional: BANK_PREPOSITIONAL,
  progressive: BANK_PROGRESSIVE,
  relative: BANK_RELATIVE,
  homophones: BANK_HOMOPHONES,
  "adj-adv": BANK_ADJ_ADV,
  perfect: BANK_PERFECT,
  "tense-shift": BANK_TENSE_SHIFT,
  complex: BANK_COMPLEX,
  correlative: BANK_CORRELATIVE,
  reflexive: BANK_REFLEXIVE,
  commas: BANK_COMMAS,
  titles: BANK_TITLES,
};

/** The line in the bubble for blank and pick questions (ask questions bring their own). */
export const UPPER_INSTRUCTIONS = {
  "run-ons": "Which one is written the right way?",
  compound: "Pick the joining word that makes sense:",
  progressive: "Look for the time clue, then pick the verb:",
  relative: "Pick the word that fits:",
  homophones: "Pick the right sound-alike word:",
  "adj-adv": "Pick the word that fits:",
  perfect: "Look for the time clue, then pick the verb:",
  "tense-shift": "Which sentence keeps the time the same?",
  complex: "Pick the word that makes sense:",
  correlative: "Pick the word that finishes the pair:",
  reflexive: "Pick the word that fits:",
  commas: "Which sentence has the commas in the right place?",
  titles: "Which sentence writes the title the right way?",
};

/** The question a child plays, built from one bank item (choices already shuffled). */
export function upperQuestion(stageId, bankKey, item, choices, index) {
  return {
    stageId, mode: "choice", index,
    subMode: item.kind === "blank" ? "fill-blank" : item.kind === "pick" ? "sentence-pick" : "ask",
    instruction: item.question ?? UPPER_INSTRUCTIONS[bankKey] ?? "Pick the right one:",
    sayInstruction: item.kind === "ask", // the question changes each time, so it's read out each time
    prompt: item.prompt, answer: item.correct, choices, hint: item.hint, spoken: item.spoken,
    ...(item.feedback && Object.keys(item.feedback).length ? { feedback: item.feedback } : {}),
    ...(item.blankPos ? { blankPos: item.blankPos } : {}),
  };
}

// ── How It Works cards ──
// meet: the tappable cards of a "Meet" level ({ emoji, label, word, say }).
// words: an example sentence, with `focus` the word index to light up.
export const UPPER_INTROS = {
  "subject-predicate": {
    badge: "✂️",
    rule: "Every sentence has two parts. The <b>subject</b> is who or what it's about. The <b>predicate</b> tells what the subject does.",
    meet: [
      { emoji: "👧", label: "subject", word: "The tall girl", say: "The subject is the tall girl. She is who the sentence is about." },
      { emoji: "⚽", label: "predicate", word: "kicked the ball.", say: "The predicate is kicked the ball. It tells what she did." },
      { emoji: "❓", label: "ask", word: "Who kicked it?", say: "To find the subject, ask: who kicked the ball? The tall girl!" },
    ],
    voice: "Meet the subject and the predicate! Every sentence has two parts. The subject is who or what the sentence is about. The predicate tells what the subject does. The tall girl, that's the subject. Kicked the ball, that's the predicate. Tap each card to hear it.",
  },
  "run-ons": {
    badge: "🚧",
    rule: "A <b>run-on</b> crashes two thoughts together. Fix it with a <b>period</b>, or a <b>comma and</b> a joining word.",
    words: ["The bell rang,", "so", "we went inside."], focus: 1,
    voice: "A run-on sentence crashes two complete thoughts together with nothing between them. The bell rang we went inside. Fix it with a period, or with a comma and a joining word like and, but, or so. The bell rang, so we went inside.",
  },
  compound: {
    badge: "🔗",
    rule: "Join two sentences with a comma and <b>and</b>, <b>but</b>, <b>so</b>, or <b>or</b>. Pick the one that makes sense!",
    words: ["I wanted to play,", "but", "it rained."], focus: 1,
    voice: "A compound sentence joins two sentences with a comma and a joining word. And adds more. But shows a surprise. So tells what happened because of it. Or gives a choice. I wanted to play, but it rained.",
  },
  prepositional: {
    badge: "🌉",
    rule: "A <b>prepositional phrase</b> starts with a word like <i>in, on, under, across</i> and ends with a noun.",
    words: ["The cat slept", "under the warm blanket."], focus: 1,
    voice: "A prepositional phrase is a little group of words. It starts with a preposition, like in, on, under, or across, and ends with a noun. The cat slept under the warm blanket. Under the warm blanket is the prepositional phrase.",
  },
  progressive: {
    badge: "⏳",
    rule: "A verb ending in <b>-ing</b> needs a <b>helping verb</b> that tells the time: <b>was</b> (before), <b>is</b> (now), <b>will be</b> (later).",
    meet: [
      { emoji: "🌙", label: "before", word: "was jumping", say: "Yesterday, I was jumping." },
      { emoji: "☀️", label: "now", word: "is jumping", say: "Right now, she is jumping." },
      { emoji: "🌅", label: "later", word: "will be jumping", say: "Tomorrow, we will be jumping." },
    ],
    voice: "Meet the helping verbs! A verb ending in I N G needs a helping word that tells the time. Was or were for before. Am, is, or are for now. Will be for later. Look for clues like yesterday, right now, or tomorrow. Tap each card to hear it.",
  },
  relative: {
    badge: "👥",
    rule: "<b>Who</b> is for people. <b>Which</b> is for things. <b>Whose</b> shows who owns it. <b>Where</b> is for places.",
    words: ["I have a friend", "who", "sings."], focus: 1,
    voice: "These words tell more about a noun. Use who for people. Use which for things and animals. Use whose to show who something belongs to. Use where for places. I have a friend who sings.",
  },
  homophones: {
    badge: "👂",
    rule: "Sound-alike words have different jobs: <b>their</b> (belongs to them), <b>there</b> (a place), <b>they're</b> (they are). <b>your</b> (belongs to you), <b>you're</b> (you are). <b>its</b> (belongs to it), <b>it's</b> (it is). <b>to</b> (toward), <b>too</b> (also), <b>two</b> (the number 2).",
    words: ["The kids put on", "their", "coats."], focus: 1,
    voice: "Some words sound the same but mean different things. Their means it belongs to them. There is a place. They're means they are. Your means it belongs to you, and you're means you are. Its means it belongs to it, and it's means it is. To means toward, too means also, and two is the number 2. Tip: try saying the long way, like they are, to check!",
  },
  "adj-adv": {
    badge: "🐢",
    rule: "An <b>adjective</b> describes a thing: a <i>slow</i> turtle. An <b>adverb</b> tells how: it moved <i>slowly</i>.",
    words: ["The turtle moved", "slowly."], focus: 1,
    voice: "An adjective describes a person or thing, like a slow turtle. An adverb tells how something is done, and often ends in L Y, like the turtle moved slowly. And remember: good describes a thing, but well tells how. We played well!",
  },
  perfect: {
    badge: "🏁",
    rule: "<b>Have</b> or <b>has</b>: up to now. <b>Had</b>: before another past thing. <b>Will have</b>: by a time that's coming.",
    meet: [
      { emoji: "🏁", label: "up to now", word: "have finished", say: "So far today, I have finished two books." },
      { emoji: "⏪", label: "before then", word: "had finished", say: "By the time Dad got home, I had finished my book." },
      { emoji: "📅", label: "by Friday", word: "will have finished", say: "By Friday, I will have finished my book." },
    ],
    voice: "Meet the perfect tenses! They tell when something is finished. Have or has means up to now: so far today, I have finished two books. Had means before another thing in the past: by the time Dad got home, I had finished. Will have means by a time that's coming: by Friday, I will have finished. Tap each card to hear it.",
  },
  "tense-shift": {
    badge: "🕰️",
    rule: "Keep the time the same: if one action <b>already happened</b>, the other one did too.",
    words: ["Yesterday I went to the park and", "played."], focus: 1,
    voice: "When a sentence tells about two actions at the same time, keep the verbs in the same time. Yesterday I went to the park and played on the swings. Went and played both already happened.",
  },
  complex: {
    badge: "🧠",
    rule: "<b>Because</b> tells why. <b>Although</b> means it happened anyway. <b>Unless</b> means only if not. <b>Until</b> means up to then.",
    words: ["We stayed inside", "because", "it rained."], focus: 1,
    voice: "A complex sentence uses a word like because, although, unless, or until to join two ideas. Because tells why. Although means it happened anyway. Unless means only if this doesn't happen. Until means up to the time that something happens. We stayed inside because it rained.",
  },
  correlative: {
    badge: "🧦",
    rule: "Some joining words come in pairs: <b>either / or</b>, <b>neither / nor</b>, <b>both / and</b>, <b>not only / but also</b>.",
    words: ["We can have", "either", "soup or salad."], focus: 1,
    voice: "Some joining words come in pairs, like socks! Either goes with or. Neither goes with nor. Both goes with and. Not only goes with but also. We can have either soup or salad.",
  },
  reflexive: {
    badge: "🙋",
    rule: "<b>-self</b> for one: myself, himself, herself. <b>-selves</b> for more: ourselves, themselves. (No <i>hisself</i>!)",
    words: ["Leo made it by", "himself."], focus: 1,
    voice: "Words like myself and themselves point back to someone already in the sentence. Use self for one: myself, himself, herself. Use selves for more than one: ourselves, themselves. Hisself and theirselves aren't real words! And say Mom and I went, not Mom and myself.",
  },
  commas: {
    badge: "✋",
    rule: "Put a comma after <b>Yes, No, Well</b>, around the <b>name</b> of the person you talk to, and before a little question like <b>isn't it?</b>",
    words: ["Dad,", "can you help me?"], focus: 0,
    voice: "Commas give the reader a little pause. Put a comma after yes, no, or well at the start. Put commas around the name of the person you're talking to: Dad, can you help me? And put a comma before a little question at the end: it's cold, isn't it?",
  },
  titles: {
    badge: "📚",
    rule: 'Short works like songs and poems go in <b>"quotation marks."</b> Books are written <b><i>slanted</i></b>.',
    words: ['We sang', '"Silent Night"', "at Mass."], focus: 1,
    voice: "Titles get special marks. Short works, like songs, poems, and chapters, go in quotation marks. Long works, like books, are written in slanted letters. Start the important words with capital letters. We sang Silent Night at Mass.",
  },
};
