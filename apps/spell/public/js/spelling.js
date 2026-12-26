// Spelling, grades 1 to 5: the spelling patterns in the same order as Read Aloud (short vowels, -ck, sh ch th,
// blends, endings, magic e, vowel teams, bossy r…), then the rules for adding endings (drop the e, double the
// last letter, y to i, f to ves), silent letters, ABC order, and the family's own weekly words ("My Words").
// 4th and 5th grade (their levels are in spelling45.js) add prefixes and suffixes, homophones in sentences,
// dictionary guide words and word roots. Every word (1st to 5th grade) comes with a short sentence, read aloud and
// shown with the word blanked out, like a spelling bee.
// Pure data and question making (no DOM); tested in test/spelling.test.js.
import { LEVELS_45, GRADES_45, HOMOPHONES_45, GUIDE_WORDS } from "./spelling45.js";
//
// A word is written with its tricky part in brackets: "r(ai)n". The tricky part is what the level teaches; the
// other ways to spell that sound (ALT) make the wrong choices: "rayn", "rane". "x_e" is a magic-e spelling:
// "c(a_e)k" is cake (the a in the middle, the e at the end).

// ───────── words ─────────

/** "c(a_e)k" → { pre: "c", focus: "a_e", post: "k" } */
export function parse(spec) {
  const m = /^([a-z]*)\(([a-z_]+)\)([a-z]*)$/.exec(spec);
  if (!m) throw new Error(`bad word: ${spec}`);
  return { pre: m[1], focus: m[2], post: m[3] };
}
/** The word with its tricky part spelled another way: ("r(ai)n", "a_e") → "rane". */
export function spellWith(spec, option) {
  const { pre, post } = parse(spec);
  return option.includes("_") ? pre + option[0] + post + option.slice(2) : pre + option + post;
}
export const wordOf = (spec) => spellWith(spec, parse(spec).focus);
/** Which letters are the tricky part (for highlighting): indexes into the word. */
export function focusIndexes(spec) {
  const { pre, focus, post } = parse(spec);
  if (focus.includes("_")) return [pre.length, pre.length + 1 + post.length];
  return Array.from({ length: focus.length }, (_, i) => pre.length + i);
}
/** Letter names to say a spelling out loud: "ai" → "A, I". */
export const letterNames = (s) => [...s.replace(/_/g, "")].map((l) => l.toUpperCase()).join(", ");

// Real words that sound the same: a spelling in one group must never be used as a wrong choice for
// another word in the same group (a child who spells "sale" for a sail isn't wrong about the sound).
export const HOMOPHONE_GROUPS = [
  ["be", "bee"], ["feet", "feat"], ["beat", "beet"], ["beach", "beech"], ["week", "weak"], ["tea", "tee"],
  ["peak", "peek"], ["heal", "heel"], ["steal", "steel"], ["flea", "flee"], ["read", "reed"], ["meat", "meet"],
  ["see", "sea"], ["peace", "piece"], ["rain", "rein", "reign"], ["sail", "sale"], ["tail", "tale"],
  ["mail", "male"], ["pail", "pale"], ["pain", "pane"], ["plain", "plane"], ["main", "mane"], ["maid", "made"],
  ["wait", "weight"], ["waste", "waist"], ["vain", "vein", "vane"], ["brake", "break"], ["stake", "steak"],
  ["wade", "weighed"], ["pray", "prey"], ["hay", "hey"], ["great", "grate"], ["ate", "eight"],
  ["road", "rode", "rowed"], ["rose", "rows"], ["groan", "grown"], ["loan", "lone"], ["moan", "mown"],
  ["throne", "thrown"], ["toe", "tow"], ["bow", "bough"], ["doe", "dough"], ["so", "sew", "sow"],
  ["hole", "whole"], ["bowl", "boll"], ["coat", "cote"], ["no", "know"], ["night", "knight"], ["light", "lite"],
  ["right", "write", "rite"], ["high", "hi"], ["by", "buy", "bye"], ["knot", "not"], ["knit", "nit"],
  ["new", "knew"], ["wrap", "rap"], ["ring", "wring"], ["rest", "wrest"], ["sun", "son"], ["one", "won"],
  ["to", "too", "two"], ["there", "their"], ["here", "hear"], ["pair", "pear"], ["bare", "bear"],
  ["dear", "deer"], ["wear", "where"], ["flour", "flower"], ["hour", "our"], ["for", "four"],
  ["cent", "scent", "sent"], ["cell", "sell"], ["fur", "fir"], ["blue", "blew"], ["wood", "would"],
  ["red", "read"], ["led", "lead"], ["threw", "through"], ["weather", "whether"],
  ...HOMOPHONES_45,
];
const HOMO_MAP = new Map();
for (const group of HOMOPHONE_GROUPS) {
  for (const w of group) {
    if (!HOMO_MAP.has(w)) HOMO_MAP.set(w, new Set());
    for (const other of group) if (other !== w) HOMO_MAP.get(w).add(other);
  }
}
export const sameSound = (a, b) => a !== b && Boolean(HOMO_MAP.get(a)?.has(b));

export const BAD_WORDS = new Set([
  "fag", "fagg", "fux", "fuk", "fuc", "fuck", "kock", "cock", "cok", "dik", "dick", "tit", "tits", "ass",
  "arse", "cum", "kum", "sex", "sux", "suk", "suks", "suck", "shit", "shat", "shite", "crap", "damn", "hell",
  "piss", "slut", "hoe", "ho", "pimp", "cunt", "kunt", "twat", "porn", "rape", "boob", "wank", "prick", "wench",
  "bich", "bitch", "bastard", "whore", "niga", "nig", "kike", "spic", "chink", "dyke", "tard", "dildo", "jiz",
  "jizz", "anus", "poop", "turd", "fart", "butt", "puss", "pussy", "balls", "boner", "penis", "vagina", "nazi",
]);
export const badFoil = (word, foil) => !foil || foil === word || foil.length < 2 || sameSound(word, foil) || BAD_WORDS.has(foil);

// The levels. kind: "pattern" (a spelling pattern: pick the spelling, fill the missing part, spell it),
// "rule" (add an ending: base + ending = ?, or a prefix: un + lock = ?), "abc" (ABC order), "homophone" (which word
// fits the sentence?), "guide" (dictionary guide words), "mine" (the family's words, set on the grown-ups page).
// alt: for each tricky part, the other ways to spell it (the first two make the wrong choices).
// words: [spec, emoji, sentence?]; rule words: [word, base, ending, emoji, [two wrong spellings], sentence?].
// A "Meet …" level starts a new idea, so it asks more easy questions and fewer to spell.
const SHORT = { a: ["i", "o", "u"], i: ["a", "o", "u"], o: ["a", "u", "i"], u: ["a", "o", "i"], e: ["a", "o", "u"] };

export const LEVELS = [
  // ── 1st grade · Level 1: short vowels and letter teams ──
  {
    id: "g1-short-ai", grade: 3, level: 1, kind: "pattern", title: "Short a and i", emoji: "🐱", alt: SHORT,
    teach: "Listen for the sound in the middle: <b>a</b> says ah (c<b>a</b>t), <b>i</b> says ih (p<b>i</b>g).",
    say: "Listen for the sound in the middle of the word. A says {{ah}}, like cat. I says {{ih}}, like pig. Say the word slowly, then spell each sound!",
    words: [["c(a)t", "🐱", "Our cat purrs on my lap."], ["h(a)t", "🎩", "Dad wears a hat on his head."], ["b(a)t", "🦇", "A bat sleeps upside down in the cave."], ["m(a)p", "🗺️", "Dad looked at the map to find the road."], ["p(a)n", "🍳", "Mom fries an egg in the pan."], ["v(a)n", "🚐", "We rode in the big van to church."], ["j(a)m", "🍯", "I spread red jam on my toast."], ["b(a)g", "👜", "She packed her lunch in a bag."],
      ["p(i)g", "🐷", "The pig rolls in the mud."], ["p(i)n", "📌", "Mom put a pin in the cloth."], ["f(i)n", "🦈", "The shark has a big fin on its back."], ["l(i)p", "👄", "I licked the honey off my lip."], ["s(i)x", "6️⃣", "Four plus two is six."], ["k(i)d", "🧒", "The kid waved at her mom."]],
  },
  {
    id: "g1-short-oue", grade: 3, level: 1, kind: "pattern", title: "Short o, u and e", emoji: "🐶", alt: SHORT,
    teach: "<b>o</b> says aw (d<b>o</b>g), <b>u</b> says uh (s<b>u</b>n), <b>e</b> says eh (b<b>e</b>d).",
    say: "O says {{aw}}, like dog. U says {{uh}}, like sun. E says {{eh}}, like bed. Say the word slowly and listen for the middle sound.",
    words: [["d(o)g", "🐶", "Our dog wags his tail."], ["f(o)x", "🦊", "The red fox runs through the woods."], ["b(o)x", "📦", "Put your toys in the box."], ["p(o)t", "🍲", "Water boils in the pot on the stove."], ["m(o)p", "🧹", "Dad wipes the wet floor with a mop."], ["s(u)n", "☀️", "The sun shines in the sky and warms us."], ["b(u)s", "🚌", "We ride the yellow bus to school."], ["b(u)g", "🐛", "A tiny bug crawled on the leaf."],
      ["c(u)p", "🥤", "Pour some milk into your cup."], ["n(u)t", "🥜", "The squirrel found a nut to eat."], ["b(e)d", "🛏️", "I sleep in my warm bed at night."], ["h(e)n", "🐔", "The hen sits on her eggs."], ["t(e)n", "🔟", "Five plus five makes ten."], ["w(e)b", "🕸️", "A spider spun a web in the corner."], ["j(e)t", "✈️", "A jet zoomed across the sky."], ["n(e)t", "🥅", "Dad scooped the fish out with a net."]],
  },
  {
    id: "g1-ck-ll", grade: 3, level: 1, kind: "pattern", title: "ck, ll, ss, ff", emoji: "🦆",
    alt: { ck: ["k", "c"], ll: ["l", "le"], ss: ["s", "se"], ff: ["f", "fe"] },
    teach: "After a short vowel, the end of a little word doubles up: du<b>ck</b>, be<b>ll</b>, dre<b>ss</b>, cli<b>ff</b>.",
    say: "After a short vowel, the last sound of a little word gets two letters. {{kuh}} is spelled c, k: duck. L, l: bell. S, s: dress. F, f: cliff.",
    words: [["du(ck)", "🦆", "The duck quacks by the pond."], ["so(ck)", "🧦", "My foot is warm inside my sock."], ["ro(ck)", "🪨", "I picked up a smooth rock from the creek."], ["lo(ck)", "🔒", "Dad turned the key in the lock."], ["tru(ck)", "🚚", "A big truck hauls sand to the farm."], ["be(ll)", "🔔", "The church bell rings on Sunday."], ["hi(ll)", "⛰️", "The sled slid down the snowy hill."], ["do(ll)", "🪆", "She rocked her doll to sleep."],
      ["dre(ss)", "👗", "Mom wore a blue dress to church."], ["ki(ss)", "💋", "Mom gave me a kiss goodnight."], ["gra(ss)", "🌱", "The cows eat green grass."], ["cli(ff)", "🏔️", "Waves crashed against the tall cliff by the sea."]],
  },
  {
    id: "g1-sh-ch-th", grade: 3, level: 1, kind: "pattern", title: "sh, ch, th", emoji: "🐟",
    alt: { sh: ["ch", "s"], ch: ["sh", "c"], th: ["f", "t"] },
    teach: "Two letters, one sound: <b>sh</b> (fi<b>sh</b>), <b>ch</b> (<b>ch</b>ick), <b>th</b> (ba<b>th</b>).",
    say: "Two letters can make one sound. S, h says {{shh}}, like fish. C, h says {{chuh}}, like chick. T, h says {{thuh}}, like bath.",
    words: [["(sh)ip", "🚢", "A big ship sails across the sea."], ["(sh)ell", "🐚", "I found a pretty shell at the beach."], ["fi(sh)", "🐟", "A fish swims in the water."], ["di(sh)", "🍽️", "Please set a clean dish on the table."], ["(ch)ick", "🐤", "The little chick peeps for its mom."], ["(ch)ip", "🍟", "Each cookie has a chocolate chip."], ["lun(ch)", "🍱", "We eat lunch at noon."], ["ba(th)", "🛁", "The baby splashes in the bath."],
      ["mo(th)", "🦋", "A moth flew to the light."], ["ma(th)", "➗", "I add numbers in math class."]],
  },
  // ── 1st grade · Level 2: blends and endings ──
  {
    id: "g1-blends-start", grade: 3, level: 2, kind: "pattern", title: "Blends at the start", emoji: "🐸",
    alt: { fr: ["fl", "f"], fl: ["fr", "l"], dr: ["tr", "d"], cr: ["cl", "c"], sl: ["sn", "s"], st: ["sp", "s"], pl: ["bl", "p"], sw: ["sl", "s"], cl: ["cr", "kl"], tr: ["dr", "t"], br: ["bl", "b"] },
    teach: "In a <b>blend</b> you hear both sounds, so you write both letters: <b>fr</b>og, <b>st</b>op, <b>cl</b>ock.",
    say: "In a blend you hear two sounds, quickly, so you write two letters. {{fruh}}, frog. {{stuh}}, stop. Don't forget the second letter!",
    words: [["(fr)og", "🐸", "The frog hops into the pond."], ["(fl)ag", "🚩", "A flag waves on the tall pole."], ["(dr)um", "🥁", "He hits the drum with sticks."], ["(cr)ab", "🦀", "A crab walks sideways on the sand."], ["(sl)ed", "🛷", "We slide down the hill on a sled."], ["(st)op", "🛑", "Cars must stop at a red light."], ["(pl)ug", "🔌", "Put the plug into the wall."], ["(sw)im", "🏊", "We swim in the lake on hot days."],
      ["(cl)ock", "🕰️", "The clock on the wall says noon."], ["(tr)uck", "🚚", "A big truck hauls sand to the farm."], ["(br)ick", "🧱", "The wall is made of hard red brick."]],
  },
  {
    id: "g1-blends-end", grade: 3, level: 2, kind: "pattern", title: "Blends at the end", emoji: "⛺",
    alt: { nd: ["n", "nt"], ft: ["f", "t"], lk: ["l", "k"], nt: ["n", "nd"], mp: ["m", "p"], st: ["s", "ts"], sk: ["s", "ks"] },
    teach: "Blends come at the end too. Say it slowly to hear both sounds: ha<b>nd</b>, te<b>nt</b>, la<b>mp</b>.",
    say: "Blends come at the end of words too. Say it slowly and you'll hear both sounds. {{nnd}}, hand. {{nnt}}, tent. {{mmp}}, lamp.",
    words: [["ha(nd)", "✋", "I wave my hand to say hello."], ["gi(ft)", "🎁", "Mom wrapped a gift for my birthday."], ["mi(lk)", "🥛", "A cow gives us milk."], ["te(nt)", "⛺", "We slept in a tent under the stars."], ["la(mp)", "🪔", "Turn on the lamp to read."], ["ne(st)", "🪺", "A bird sits on her nest."], ["ma(sk)", "🎭", "He wore a mask at the party."], ["po(nd)", "🦆", "Ducks float on the quiet pond."],
      ["ra(ft)", "🛶", "We floated down the river on a raft."], ["ca(mp)", "🏕️", "We sing songs by the fire at camp."]],
  },
  {
    id: "g1-s-es", grade: 3, level: 2, kind: "pattern", title: "Adding -s or -es", emoji: "📦",
    alt: { s: ["es", "z"], es: ["s", "is"] },
    teach: "More than one? Add <b>s</b>: cat<b>s</b>. After s, x, sh or ch, add <b>es</b>: box<b>es</b>, dish<b>es</b>.",
    say: "To spell more than one, add an s: cats, dogs. But after s, x, s h, or c h, add e, s, because you hear an extra beat: boxes, dishes, lunches.",
    words: [["cat(s)", "🐱🐱", "Two cats curled up by the fire."], ["dog(s)", "🐶🐶", "Dogs bark at the mailman."], ["pig(s)", "🐷🐷", "Pigs oink and roll in the mud."], ["cup(s)", "🥤🥤", "Set three cups on the table."], ["hen(s)", "🐔🐔", "The hens lay eggs in the nest."], ["bug(s)", "🐛🐛", "Tiny bugs crawl in the dirt."], ["box(es)", "📦📦", "We packed our books in boxes."], ["fox(es)", "🦊🦊", "Foxes have bushy tails and sharp ears."],
      ["dish(es)", "🍽️🍽️", "I help dry the dishes after supper."], ["bus(es)", "🚌🚌", "Yellow buses line up at school."], ["lunch(es)", "🍱🍱", "The children opened their lunches at noon."], ["brush(es)", "🪥🪥", "The painter dipped her brushes in blue paint."]],
  },
  {
    id: "g1-ing-ed", grade: 3, level: 2, kind: "pattern", title: "Adding -ing and -ed", emoji: "🎣",
    alt: { ing: ["in", "eng"], ed: ["t", "d"] },
    teach: "<b>-ing</b> is happening now: fish<b>ing</b>. <b>-ed</b> already happened, and it's spelled e d even when it sounds like t: kick<b>ed</b>.",
    say: "I, n, g means it's happening now: fishing. E, d means it already happened. It can sound like {{tuh}} or {{duh}}, but it's always spelled e, d: kicked, rained.",
    words: [["fish(ing)", "🎣", "Dad is fishing with a hook and line."], ["sing(ing)", "🎤", "The birds are singing in the trees."], ["read(ing)", "📖", "Grandpa is reading a book to me."], ["jump(ing)", "🦘", "The frog is jumping from rock to rock."], ["sleep(ing)", "😴", "The baby is sleeping in her crib."], ["rain(ed)", "🌧️", "Yesterday it rained and we stayed inside."], ["kick(ed)", "⚽", "He kicked the ball into the net."], ["wash(ed)", "🧼", "I washed my hands with soap and water."],
      ["clean(ed)", "🧹", "She cleaned her room and put toys away."], ["cook(ed)", "🍳", "Dad cooked eggs on the stove."]],
  },
  // ── 2nd grade · Level 1: long vowels ──
  {
    id: "g2-magic-e", grade: 4, level: 1, kind: "pattern", title: "Magic e", emoji: "🪄", missing: false,
    alt: { a_e: ["ai", "a"], i_e: ["igh", "i"], o_e: ["oa", "o"], u_e: ["oo", "u"] },
    teach: "A quiet <b>e</b> at the end makes the vowel say its name: c<b>a</b>k<b>e</b>, k<b>i</b>t<b>e</b>, b<b>o</b>n<b>e</b>, c<b>u</b>b<b>e</b>.",
    say: "When you hear a vowel say its name, like {{ay}} in cake, it's often spelled with a magic e at the end. Cake: c, a, k, e. Kite: k, i, t, e. The e is quiet, but don't forget it!",
    words: [["c(a_e)k", "🎂", "We lit the candles on the cake."], ["k(i_e)t", "🪁", "The kite flew high in the wind."], ["b(o_e)n", "🦴", "The dog chewed on a bone."], ["r(o_e)s", "🌹", "A red rose smells sweet in the garden."], ["f(i_e)v", "5️⃣", "A hand has five fingers."], ["sn(a_e)k", "🐍", "A snake slid through the grass."], ["h(o_e)m", "🏠", "We drove home after Mass."], ["c(u_e)b", "🧊", "An ice cube melts in warm water."],
      ["sk(a_e)t", "⛸️", "She tied the lace on her skate."], ["gr(a_e)p", "🍇", "A purple grape is round and sweet."], ["sm(i_e)l", "😊", "Her happy smile made us all glad."]],
  },
  {
    id: "g2-ai-ay", grade: 4, level: 1, kind: "pattern", title: "ai and ay", emoji: "🐌",
    alt: { ai: ["ay", "a_e"], ay: ["ai", "a_e"] },
    teach: "The ay sound has two teams: <b>ai</b> in the middle (r<b>ai</b>n), <b>ay</b> at the end (pl<b>ay</b>).",
    say: "The {{ay}} sound has two vowel teams. A, i goes in the middle of a word: rain, snail. A, y goes at the end: play, pray.",
    words: [["r(ai)n", "🌧️", "Wet drops of rain fell from the sky."], ["sn(ai)l", "🐌", "A snail moves slowly with its shell."], ["tr(ai)n", "🚂", "The train rolls down the track."], ["n(ai)l", "💅", "Dad hit the nail with a hammer."], ["br(ai)n", "🧠", "You think with your brain."], ["ch(ai)n", "⛓️", "The chain on my bike came off."], ["pl(ay)", "🛝", "Let us play ball at recess."], ["pr(ay)", "🙏", "Let us pray before we eat."],
      ["h(ay)", "🌾", "The cows eat hay in the barn."], ["cl(ay)", "🏺", "I shaped the wet clay into a bowl."], ["d(ay)", "🌞", "Sunday is the day we go to church."]],
  },
  {
    id: "g2-ee-ea", grade: 4, level: 1, kind: "pattern", title: "ee and ea", emoji: "🐝",
    alt: { ee: ["ea", "e", "ie"], ea: ["ee", "e", "ie"] },
    teach: "The ee sound is often <b>ee</b> (b<b>ee</b>) or <b>ea</b> (l<b>ea</b>f). Look closely and remember which one!",
    say: "The {{ee}} sound has two teams that sound the same: e, e, like bee, and e, a, like leaf. You have to remember which one a word uses, so look closely!",
    words: [["b(ee)", "🐝", "A bee buzzes from flower to flower."], ["tr(ee)", "🌳", "Birds build nests in the tall tree."], ["sh(ee)p", "🐑", "A sheep has thick, soft wool."], ["f(ee)t", "🦶", "Take off your shoes and wiggle your feet."], ["t(ee)th", "🦷", "Brush your teeth in the morning."], ["wh(ee)l", "🛞", "The wagon has a broken wheel."], ["l(ea)f", "🍃", "A red leaf floated on the pond."], ["p(ea)ch", "🍑", "A ripe peach is juicy and sweet."],
      ["s(ea)l", "🦭", "The seal clapped its flippers and barked."], ["(ea)gle", "🦅", "An eagle soars high above the mountain."]],
  },
  {
    id: "g2-oa-ow", grade: 4, level: 1, kind: "pattern", title: "oa and ow", emoji: "⛵",
    alt: { oa: ["ow", "o_e"], ow: ["oa", "o_e"] },
    teach: "The oh sound: <b>oa</b> in the middle (b<b>oa</b>t), <b>ow</b> at the end (sn<b>ow</b>).",
    say: "The {{oh}} sound has teams too. O, a goes in the middle: boat, goat. O, w goes at the end: snow, crow.",
    words: [["b(oa)t", "⛵", "We sailed in a small boat."], ["g(oa)t", "🐐", "The goat gave us fresh milk."], ["s(oa)p", "🧼", "Wash your hands with soap."], ["fl(oa)t", "🛟", "A cork can float on water."], ["l(oa)f", "🍞", "Mom baked a loaf of bread."], ["sn(ow)", "❄️", "Soft white snow covers the hill."], ["cr(ow)", "🐦‍⬛", "A black crow cawed from the fence."], ["bl(ow)", "🌬️", "Take a deep breath and blow out the candle."],
      ["gl(ow)", "✨", "Fireflies glow in the dark."], ["gr(ow)", "🌱", "Seeds grow into plants."]],
  },
  // ── 2nd grade · Level 2: more vowel teams ──
  {
    id: "g2-igh-y", grade: 4, level: 2, kind: "pattern", title: "igh and y", emoji: "🌙",
    alt: { igh: ["y", "ie"], y: ["igh", "ie"] },
    teach: "The eye sound: <b>igh</b> in the middle (n<b>igh</b>t), <b>y</b> at the end of a short word (fl<b>y</b>).",
    say: "The {{eye}} sound can be i, g, h, in the middle of a word: night, light. At the end of a short word, it's often just y: fly, sky.",
    words: [["n(igh)t", "🌙", "The moon comes out at night."], ["l(igh)t", "💡", "Turn on the light so we can see."], ["fl(igh)t", "✈️", "Our plane flight took two hours."], ["br(igh)t", "🔆", "The sun is very bright today."], ["fl(y)", "🪰", "Birds can fly because they have wings."], ["sk(y)", "🌌", "Stars twinkle in the dark sky."], ["cr(y)", "😢", "A baby may cry when she is hungry."], ["sp(y)", "🕵️", "A spy looks and listens in secret."], ["fr(y)", "🍳", "Mom will fry an egg in a pan."]],
  },
  {
    id: "g2-y-ee", grade: 4, level: 2, kind: "pattern", title: "y at the end says ee", emoji: "🐶",
    alt: { y: ["ee", "ie"] },
    teach: "At the end of a longer word, the ee sound is usually <b>y</b>: bab<b>y</b>, pupp<b>y</b>, cand<b>y</b>.",
    say: "At the end of a longer word, the {{ee}} sound is usually spelled with a y. Baby. Puppy. Candy.",
    words: [["bab(y)", "👶", "The tiny baby sleeps in a crib."], ["pupp(y)", "🐶", "The puppy licked my face."], ["bunn(y)", "🐰", "A bunny nibbles a carrot."], ["cand(y)", "🍬", "He gave me a piece of candy."], ["pon(y)", "🐴", "She rode the pony around the ring."], ["kitt(y)", "🐱", "The kitty purrs in my lap."], ["penn(y)", "🪙", "A penny is worth one cent."], ["happ(y)", "😀", "I feel happy when Dad is home."], ["dais(y)", "🌼", "A daisy has white petals and a yellow middle."]],
  },
  {
    id: "g2-bossy-r", grade: 4, level: 2, kind: "pattern", title: "ar, or, er, ir, ur", emoji: "⭐",
    alt: { ar: ["or", "er"], or: ["ar", "er"], er: ["ir", "ur"], ir: ["ur", "er"], ur: ["ir", "er"] },
    teach: "Bossy <b>r</b>: <b>ar</b> (st<b>ar</b>), <b>or</b> (c<b>or</b>n). Three teams say er: <b>er, ir, ur</b> (b<b>ir</b>d, t<b>ur</b>tle).",
    say: "When r comes after a vowel, it bosses it. {{ar}}: star. {{or}}: corn. And {{er}} can be e, r, or i, r, or u, r: bird, turtle. Look closely and remember!",
    words: [["c(ar)", "🚗", "Dad drives the car to church."], ["st(ar)", "⭐", "A bright star shone over the stable."], ["sh(ar)k", "🦈", "A shark has sharp teeth."], ["c(or)n", "🌽", "We ate sweet corn at supper."], ["f(or)k", "🍴", "Use your fork to eat peas."], ["st(or)m", "⛈️", "Thunder rolled during the storm."], ["f(er)n", "🌿", "A fern has green, feathery leaves."], ["spid(er)", "🕷️", "The spider spun a web."],
      ["tig(er)", "🐯", "A tiger has orange and black stripes."], ["b(ir)d", "🐦", "A bird sang in the tree."], ["g(ir)l", "👧", "The girl skipped down the path."], ["sh(ir)t", "👕", "I put a clean shirt on."], ["t(ur)tle", "🐢", "A turtle hides in its shell."], ["n(ur)se", "🧑‍⚕️", "The nurse helped the sick child."], ["p(ur)se", "👛", "Mom keeps her keys in her purse."]],
  },
  {
    id: "g2-oi-ou", grade: 4, level: 2, kind: "pattern", title: "oi, oy, ou, ow", emoji: "🐮",
    alt: { oi: ["oy", "o"], oy: ["oi", "o"], ou: ["ow", "o"], ow: ["ou", "o"] },
    teach: "<b>oi</b> in the middle (c<b>oi</b>n), <b>oy</b> at the end (b<b>oy</b>). <b>ou</b> and <b>ow</b> both say ow (h<b>ou</b>se, c<b>ow</b>). Careful: <b>ow</b> can also say oh (sn<b>ow</b>). Try both sounds, then pick the real word!",
    say: "The {{oy}} sound: o, i in the middle, like coin. O, y at the end, like boy. The {{ow}} sound can be o, u, like house, or o, w, like cow. But look out: o, w has two sounds! In cow it says {{ow}}, and in snow it says {{oh}}. Try both sounds, and pick the real word.",
    cardWords: ["c(oi)n", "h(ou)se"],
    twoSounds: [["c(ow)", "🐮", "ow"], ["sn(ow)", "☃️", "oh"]], // shown on the card only; snow isn't a question word here (oa and ow teaches it)
    words: [["c(oi)n", "🪙", "I put a coin in the bank."], ["(oi)l", "🛢️", "Mom poured oil in the pan."], ["s(oi)l", "🪴", "Plant the seed in the soil."], ["b(oy)", "👦", "The boy kicked the ball."], ["t(oy)", "🧸", "My baby brother loves his toy."], ["cl(ou)d", "☁️", "A white cloud floated by."], ["h(ou)se", "🏠", "Our house has a red door."], ["m(ou)se", "🐭", "A mouse nibbled the cheese."],
      ["c(ow)", "🐮", "A cow says moo."], ["(ow)l", "🦉", "An owl hoots in the night."], ["cr(ow)n", "👑", "The king wore a gold crown."], ["cl(ow)n", "🤡", "The clown made us laugh."]],
  },
  {
    id: "g2-tch-dge", grade: 4, level: 2, kind: "pattern", title: "tch and dge", emoji: "🌉",
    alt: { tch: ["ch", "sh"], dge: ["ge", "j"] },
    teach: "Right after a short vowel, ch is spelled <b>tch</b> (ca<b>tch</b>) and j is spelled <b>dge</b> (bri<b>dge</b>).",
    say: "Right after a short vowel, the {{chuh}} sound is spelled t, c, h: catch, patch. And the {{juh}} sound is spelled d, g, e: bridge, badge.",
    words: [["ca(tch)", "⚾", "Try to catch the ball."], ["pa(tch)", "🩹", "Mom sewed a patch on my jeans."], ["ske(tch)", "✏️", "She made a sketch of the barn."], ["wa(tch)", "⌚", "Please watch the baby bird hop."], ["sti(tch)", "🪡", "Grandma sewed each stitch by hand."], ["bri(dge)", "🌉", "The truck drove across the bridge."], ["ba(dge)", "📛", "The helper wore a badge on his shirt."],
      ["ju(dge)", "🧑‍⚖️", "The judge listens to both sides."], ["fu(dge)", "🍫", "Grandpa made chocolate fudge for us."]],
  },
  // ── 3rd grade · Level 1: rules for adding endings ──
  {
    id: "g3-drop-e", grade: 5, level: 1, kind: "rule", title: "Drop the e", emoji: "🚲",
    teach: "When a word ends in a quiet <b>e</b>, drop the e before adding <b>-ing</b> or <b>-ed</b>: ride → rid<b>ing</b>.",
    say: "When a word ends with a quiet e, drop the e before you add i, n, g or e, d. Ride, riding. Smile, smiled.",
    words: [["riding", "ride", "ing", "🚲", ["rideing", "ridding"], "She is riding her bike down the road."], ["baking", "bake", "ing", "🍪", ["bakeing", "bakking"], "Mom is baking bread."], ["smiling", "smile", "ing", "😊", ["smileing", "smilling"], "The baby is smiling at me."],
      ["dancing", "dance", "ing", "💃", ["danceing", "danseing"], "They are dancing at the wedding."], ["skating", "skate", "ing", "⛸️", ["skateing", "skatting"], "We are skating on the frozen pond."], ["hiking", "hike", "ing", "🥾", ["hikeing", "hikking"], "Dad is hiking up the mountain."],
      ["waving", "wave", "ing", "👋", ["waveing", "wavving"], "The children are waving goodbye."], ["sliding", "slide", "ing", "🛝", ["slideing", "slidding"], "She is sliding down the playground slide."], ["smiled", "smile", "ed", "🙂", ["smileed", "smilled"], "She smiled when she saw the puppy."],
      ["baked", "bake", "ed", "🥧", ["bakeed", "bakt"], "Yesterday Mom baked a pie."]],
  },
  {
    id: "g3-double", grade: 5, level: 1, kind: "rule", title: "Double the last letter", emoji: "🏃",
    teach: "Short vowel + one last letter? <b>Double</b> it before -ing or -ed: run → ru<b>nn</b>ing, hop → ho<b>pp</b>ing.",
    say: "When a short word has a short vowel and ends with one consonant, double that last letter before you add i, n, g or e, d. Run, running. Stop, stopped.",
    words: [["running", "run", "ing", "🏃", ["runing", "runeing"], "The boys are running a fast race."], ["hopping", "hop", "ing", "🐇", ["hoping", "hopeing"], "She is hopping on one foot."], ["swimming", "swim", "ing", "🏊", ["swiming", "swimeing"], "We are swimming laps in the pool."],
      ["sitting", "sit", "ing", "🪑", ["siting", "siteing"], "Grandpa is sitting in his chair."], ["digging", "dig", "ing", "⛏️", ["diging", "digeing"], "The puppy is digging a hole with its paws."], ["clapping", "clap", "ing", "👏", ["claping", "clapeing"], "The crowd is clapping their hands."],
      ["shopping", "shop", "ing", "🛒", ["shoping", "shopeing"], "Mom is shopping at the market for bread."], ["hugging", "hug", "ing", "🤗", ["huging", "hugeing"], "The sisters are hugging each other tight."], ["stopped", "stop", "ed", "🛑", ["stoped", "stopt"], "The bus stopped at the red light."],
      ["hugged", "hug", "ed", "🫂", ["huged", "hugd"], "Yesterday I hugged my grandma goodbye."]],
  },
  {
    id: "g3-y-to-i", grade: 5, level: 1, kind: "rule", title: "Change y to i", emoji: "🍓",
    teach: "The vowels are <b>a e i o u</b>; every other letter is a <b>consonant</b>. Consonant + <b>y</b>? Change the y to <b>i</b> before -es or -ed: bab<b>y</b> → bab<b>ies</b>, cr<b>y</b> → cr<b>ied</b>. A vowel + y keeps the y: toy<b>s</b>.",
    say: "The vowels are a, e, i, o, and u. Every other letter is a consonant. When a word ends with a consonant and then y, change the y to i before you add e, s, or e, d. Baby, babies. Cry, cried. But a vowel and then y keeps its y: toy, toys.",
    words: [["babies", "baby", "es", "👶👶", ["babys", "babyes"], "The babies are all taking a nap."], ["puppies", "puppy", "es", "🐶🐶", ["puppys", "puppyes"], "The puppies drink milk from their mother."], ["berries", "berry", "es", "🍓🍓", ["berrys", "berryes"], "We picked ripe berries in the field."],
      ["bunnies", "bunny", "es", "🐰🐰", ["bunnys", "bunnyes"], "Little bunnies hide in the tall grass."], ["flies", "fly", "es", "🪰🪰", ["flys", "flyes"], "Two flies buzzed around the fruit."], ["cried", "cry", "ed", "😢", ["cryed", "cryd"], "The baby cried when she was hungry."],
      ["fried", "fry", "ed", "🍳", ["fryed", "fryd"], "Dad fried the eggs in a pan."], ["toys", "toy", "s", "🧸🧸", ["toies", "toyes"], "My little sister shares her toys with me."], ["keys", "key", "s", "🔑🔑", ["keies", "kees"], "Dad lost his car keys."], ["played", "play", "ed", "🛝", ["plaied", "playd"], "We played tag at the park."]],
  },
  {
    id: "g3-f-ves", grade: 5, level: 1, kind: "rule", title: "f to ves", emoji: "🍂",
    teach: "Many words that end in <b>f</b> or <b>fe</b> change to <b>ves</b> for more than one: lea<b>f</b> → lea<b>ves</b>, kni<b>fe</b> → kni<b>ves</b>.",
    say: "Lots of words that end in f, or f, e, change to v, e, s when there's more than one. Leaf, leaves. Wolf, wolves. Knife, knives.",
    words: [["leaves", "leaf", "s", "🍂", ["leafs", "leafes"], "Red and gold leaves fall in autumn."], ["wolves", "wolf", "s", "🐺🐺", ["wolfs", "wolfes"], "Wolves howl at the moon."], ["knives", "knife", "s", "🔪🔪", ["knifes", "knifs"], "Be careful with the sharp knives."],
      ["shelves", "shelf", "s", "📚", ["shelfs", "shelfes"], "The books sit on the shelves."], ["loaves", "loaf", "s", "🍞🍞", ["loafs", "loafes"], "Mom baked two loaves of bread."], ["elves", "elf", "s", "🧝🧝", ["elvs", "elfes"], "In the story, elves make tiny shoes."],
      ["scarves", "scarf", "s", "🧣🧣", ["scarvs", "scarfes"], "We wear warm scarves in winter."], ["halves", "half", "s", "🌓", ["halfs", "halfes"], "Cut the apple into two halves."]],
  },
  // ── 3rd grade · Level 2: tricky spellings and ABC order ──
  {
    id: "g3-silent", grade: 5, level: 2, kind: "pattern", title: "Silent letters: kn, wr, mb", emoji: "🤫",
    alt: { kn: ["n", "k"], wr: ["r", "rw"], mb: ["m", "b"] },
    teach: "Some letters are quiet but still written: <b>k</b>nee, <b>w</b>rench, thum<b>b</b>.",
    say: "Some letters are silent: you don't hear them, but you still write them. The k in knee. The w in wrench. The b in thumb.",
    words: [["(kn)ife", "🔪", "Use a knife to cut the bread."], ["(kn)ee", "🦵", "I scraped my knee when I fell."], ["(kn)eel", "🧎", "We kneel to pray at Mass."], ["(wr)ench", "🔧", "Dad fixed the pipe with a wrench."], ["(wr)ist", "⌚", "A watch fits on your wrist."], ["(wr)eath", "🎄", "A wreath hangs on our door at Christmas."], ["thu(mb)", "👍", "The baby sucks her thumb."], ["cli(mb)", "🧗", "Monkeys climb up the tall tree."],
      ["co(mb)", "🪮", "Use a comb to fix your hair."], ["la(mb)", "🐑", "The lamb follows the shepherd."], ["cru(mb)", "🍪", "A crumb of bread fell on the floor."]],
  },
  {
    id: "g3-endings", grade: 5, level: 2, kind: "pattern", title: "-tion, -ture, -le", emoji: "🕯️",
    alt: { tion: ["shun", "sion"], ture: ["cher", "chur"], le: ["el", "ul"] },
    teach: "Endings with their own spelling: shun is <b>tion</b> (sta<b>tion</b>), cher is <b>ture</b> (pic<b>ture</b>), ul is <b>le</b> (cand<b>le</b>).",
    say: "Some endings have their own spelling. {{shun}} is spelled t, i, o, n: station. {{cher}} is t, u, r, e: picture. And {{ul}} at the end is l, e: candle.",
    words: [["sta(tion)", "🚉", "The train stopped at the station."], ["lo(tion)", "🧴", "Rub the lotion on your dry hands."], ["pic(ture)", "🖼️", "Draw a picture of the farm."], ["na(ture)", "🌳", "We enjoy nature on our hike."], ["cand(le)", "🕯️", "A candle burns on the altar."], ["app(le)", "🍎", "Eat an apple every day."], ["turt(le)", "🐢", "A turtle hides in its shell."], ["puzz(le)", "🧩", "We put the puzzle together."],
      ["bott(le)", "🍼", "Baby drinks milk from a bottle."], ["tab(le)", "🍽️", "We set the table for supper."]],
  },
  {
    id: "g3-abc", grade: 5, level: 2, kind: "abc", title: "ABC order", emoji: "🔤",
    teach: "Put words in <b>ABC order</b> by their first letter. Same first letter? Look at the <b>second</b> letter: <b>ca</b>t, <b>cl</b>ock, <b>cr</b>ab.",
    say: "To put words in A B C order, look at the first letter of each word. If two words start with the same letter, look at the second letter instead. Cat, clock, crab!",
  },
  // ── 4th and 5th grade (spelling45.js) ──
  ...LEVELS_45,
];

/** The family's own words (the grown-ups page): a level of its own, shown first. */
export const MINE = { id: "my-words", grade: 0, level: 0, kind: "mine", title: "My Words", emoji: "✏️",
  teach: "These are <b>your</b> spelling words! Listen to each word, then spell it.",
  say: "These are your very own spelling words. Listen to each word, then spell it, letter by letter!" };

export const GRADES = [
  { n: 3, title: "1st Grade", emoji: "🦉", blurb: "Short vowels, ck ll ss ff, sh ch th, blends, and adding -s, -es, -ing and -ed.",
    levels: ["Short vowels and letter teams", "Blends and endings"] },
  { n: 4, title: "2nd Grade", emoji: "🦅", blurb: "Magic e, ai/ay, ee/ea, oa/ow, igh and y, bossy r, oi/oy and ou/ow, tch and dge.",
    levels: ["Long vowels", "More vowel teams"] },
  { n: 5, title: "3rd Grade", emoji: "🦁", blurb: "The rules for endings (drop the e, double it, y to i, f to ves), silent letters, -tion -ture -le, and ABC order.",
    levels: ["Adding endings", "Tricky spellings and ABC order"] },
  ...GRADES_45,
];

export const levelById = (id) => (id === MINE.id ? MINE : LEVELS.find((l) => l.id === id));
export const PER_LEVEL = 8;
/** A "Meet …" level: the first look at a new idea. */
export const isMeet = (level) => /^meet\b/i.test(level?.title ?? "");

/** The sentence around a word: [before, after], to show it with a blank (null when the word isn't in it). */
export function splitSentence(sentence, word) {
  const m = new RegExp(`\\b${word}\\b`, "i").exec(sentence ?? "");
  return m ? [sentence.slice(0, m.index), sentence.slice(m.index + m[0].length)] : null;
}

/** The family's words from the grown-ups page: letters only, lowercase, no repeats. */
export function parseMyWords(text) {
  return [...new Set(String(text ?? "").toLowerCase().split(/[\s,;]+/).map((w) => w.replace(/[^a-z]/g, "")).filter((w) => w.length >= 2 && w.length <= 12))];
}

// ───────── random ─────────
export function seeded(seed) {
  let t = seed >>> 0;
  return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (rand, a) => a[Math.floor(rand() * a.length)];
const ABC = "abcdefghijklmnopqrstuvwxyz";
const VOWELS = "aeiou";

// ───────── wrong spellings ─────────

/** Look-alike misspellings of any word (for the family's words, and to top up a level's own): never the word itself.
 * Most natural first: a vowel swapped, a double letter made single (or doubled), a quiet e, then two letters swapped. */
export function lookAlikes(word, rand = Math.random) {
  const out = new Set();
  const w = [...word];
  // swap one vowel for another
  const vi = w.map((c, i) => (VOWELS.includes(c) ? i : -1)).filter((i) => i >= 0);
  const swaps = shuffle(vi, rand).map((i) => word.slice(0, i) + pick(rand, [...VOWELS].filter((v) => v !== w[i])) + word.slice(i + 1));
  if (swaps.length) out.add(swaps[0]);
  // a double letter made single, or a single last consonant doubled
  const dbl = w.findIndex((c, i) => i > 0 && c === w[i - 1]);
  if (dbl > 0) out.add(word.slice(0, dbl) + word.slice(dbl + 1));
  else if (!VOWELS.includes(w.slice(-1)[0])) out.add(word + w.slice(-1)[0]);
  // a quiet e added or dropped at the end
  out.add(word.endsWith("e") ? word.slice(0, -1) : word + "e");
  // two letters in the middle swapped
  if (w.length >= 4) { const i = 1 + Math.floor(rand() * (w.length - 3)); out.add(word.slice(0, i) + w[i + 1] + w[i] + word.slice(i + 2)); }
  swaps.slice(1).forEach((x) => out.add(x)); // more vowel swaps, for short words
  if ([...out].filter((x) => !badFoil(word, x)).length < 2) {
    for (const i of shuffle(vi, rand)) {
      for (const v of shuffle([...VOWELS].filter((c) => c !== w[i]), rand)) out.add(word.slice(0, i) + v + word.slice(i + 1));
    }
    if (word.includes("y")) for (const rep of ["i", "ie", "ee"]) out.add(word.replace("y", rep));
    out.add(word + w.slice(-1)[0]);
  }
  return [...out].filter((x) => !badFoil(word, x));
}

/** Two wrong spellings of a level word: the other ways to spell its tricky part first. */
export function wrongSpellings(level, spec, rand) {
  const word = wordOf(spec);
  const alts = (level.alt?.[parse(spec).focus] ?? []).map((o) => spellWith(spec, o));
  const out = [];
  for (const x of [...alts, ...lookAlikes(word, rand)]) if (!badFoil(word, x) && !out.includes(x)) out.push(x);
  return out.slice(0, 2);
}

// ───────── questions ─────────
// Every question: { type, word, prompt (on screen), say (spoken), answer, ... }
//  pick:    hear the word (and see its picture), pick the right spelling of three
//  missing: the word with its tricky part missing; pick the part
//  spell:   build the word from letter tiles (its letters plus a few look-alikes)
//  abc:     tap the words in ABC order
//  rule:    base + ending = ?  (pick), then spell the new word

function pickQ(word, emoji, wrong, rand, extra = {}) {
  const say = extra.sentence ? `${word}. Which one is spelled right? ${extra.sentence}` : `${word}. Which one is spelled right?`;
  return { type: "pick", word, emoji, prompt: "Which one is spelled right?", say, answer: word, choices: shuffle([word, ...wrong], rand), ...extra };
}
function missingQ(level, spec, emoji, rand, sentence = "") {
  const { pre, focus, post } = parse(spec);
  const w = wordOf(spec);
  const others = (level.alt[focus] ?? []).filter((o) => !o.includes("_") && !badFoil(w, spellWith(spec, o)));
  const say = sentence ? `${sentence} ${w}. Which letters are missing?` : `${w}. Which letters are missing?`;
  return { type: "missing", word: w, spec, emoji, pre, post, prompt: "What's missing?", say,
    answer: focus, choices: shuffle([focus, ...others.slice(0, 2)], rand), ...(sentence ? { sentence } : {}) };
}
/** Letter tiles: the word's letters plus look-alikes (the other ways to spell the tricky part, then any letters). */
export function spellQ(word, emoji, rand, { extra = 3, tempt = "", spec = null, sentence = "" } = {}) {
  const n = Math.max(3, Math.min(extra, 14 - word.length)); // a long word gets fewer extra tiles (14 at most, so they fit)
  const extras = [];
  const mine = new Set(word);
  for (const c of [...tempt]) if (/[a-z]/.test(c) && !mine.has(c) && !extras.includes(c)) extras.push(c);
  for (const c of shuffle([...ABC], rand)) { if (extras.length >= n) break; if (!mine.has(c) && !extras.includes(c) && c !== "q" && c !== "x") extras.push(c); }
  const say = sentence ? `Spell ${word}. ${sentence} ${word}.` : `Spell ${word}. ${word}.`;
  return { type: "spell", word, emoji, spec, prompt: "Spell it!", say, answer: word, letters: [...word],
    tiles: shuffle([...word, ...extras.slice(0, n)], rand), ...(sentence ? { sentence } : {}) };
}
function abcQ(pool, k, rand, usedFirst = new Set()) {
  // Questions 1–4: three or four words with different first letters. 5–8: the same first letter, look at the second.
  let words;
  if (k >= 4) {
    const need = k >= 6 ? 4 : 3;
    const byFirst = {};
    for (const w of pool) (byFirst[w[0]] ??= []).push(w);
    const ok = Object.values(byFirst)
      .map((ws) => { const seen = new Map(); for (const w of shuffle(ws, rand)) if (!seen.has(w[1])) seen.set(w[1], w); return [...seen.values()]; })
      .filter((ws) => ws.length >= need);
    const fresh = ok.filter((ws) => !usedFirst.has(ws[0][0]));
    words = shuffle(pick(rand, fresh.length ? fresh : ok), rand).slice(0, need);
    usedFirst.add(words[0][0]);
  } else {
    const seen = new Map();
    for (const w of shuffle(pool, rand)) if (!seen.has(w[0])) seen.set(w[0], w);
    words = [...seen.values()].slice(0, k >= 2 ? 4 : 3);
  }
  const sorted = [...words].sort().join(" ");
  for (let t = 0; t < 10 && words.join(" ") === sorted; t++) words = shuffle(words, rand);
  if (words.join(" ") === sorted) [words[0], words[1]] = [words[1], words[0]];
  if (k >= 4) {
    return { type: "abc", second: true, words, prompt: "ABC order: look at the 2nd letter!", say: `These all start with ${words[0][0].toUpperCase()}. Look at the second letter, and tap them in A B C order.`,
      answer: sorted };
  }
  return { type: "abc", second: false, words, prompt: "Tap them in ABC order", say: "Tap the words in A B C order. Which one comes first?", answer: sorted };
}

const sayEnd = (e) => ({ ing: "I, N, G", ed: "E, D", es: "E, S", s: "S" }[e] ?? letterNames(e));

// ───────── guide words ─────────
// A dictionary page shows two guide words, its first and last word. Every word here shares its first p letters
// with the others, and its letter at p (0 = the first) is different, so that letter decides the ABC order.

/** Words that share their first p letters, by their letter at p: [Map(letter → words)]. */
function guideGroups(pool, p) {
  const by = new Map();
  for (const w of pool) {
    if (w.length <= p) continue;
    const k = w.slice(0, p);
    if (!by.has(k)) by.set(k, new Map());
    const m = by.get(k);
    if (!m.has(w[p])) m.set(w[p], []);
    m.get(w[p]).push(w);
  }
  return [...by.values()];
}
/** n words that share their first p letters, each with a different letter at p, in ABC order. */
function spread(pool, p, n, rand) {
  const m = pick(rand, guideGroups(pool, p).filter((g) => g.size >= n));
  return shuffle([...m.keys()], rand).slice(0, n).sort().map((l) => pick(rand, m.get(l)));
}
/** Which of three words is on the page? One comes before the first guide word, one between, one after the last. */
export function pageQ(pool, p, rand) {
  const [before, g1, on, g2, after] = spread(pool, p, 5, rand);
  return { type: "page", word: on, guides: [g1, g2], p, prompt: "Which word is on this page?",
    say: `The guide words are ${g1} and ${g2}. Which word is on this page?`, answer: on, choices: shuffle([before, on, after], rand) };
}
/** Where does a word go: before this page, on it, or after it? */
export function whereQ(pool, p, spot, rand) {
  const [a, b, c] = spread(pool, p, 3, rand);
  const [g1, w, g2] = spot === "before" ? [b, a, c] : spot === "on" ? [a, b, c] : [a, c, b];
  return { type: "where", word: w, guides: [g1, g2], p, prompt: `Where does ${w} go?`,
    say: `The guide words are ${g1} and ${g2}. Where does ${w} go: before this page, on this page, or after it?`,
    answer: spot, choices: ["before", "on", "after"] };
}
export const GUIDE_POOL = [...new Set(GUIDE_WORDS)].sort();

/** All the words in a level (pattern words are written with brackets). */
const levelWords = (l) => (l.words ?? []).map((w) => (l.kind === "pattern" ? wordOf(w[0]) : w[0]));
/** All the words in the levels. */
export const ALL_WORDS = [...new Set(LEVELS.flatMap(levelWords))].sort();
/** The words of the levels up to a grade (ABC order in 3rd grade uses only 1st to 3rd grade words). */
export const wordsUpTo = (grade) => [...new Set(LEVELS.filter((l) => l.grade <= grade).flatMap(levelWords))].sort();

export function makeLevel(level, seed = Date.now(), myWords = []) {
  const rand = seeded(seed);
  const extra = level.grade >= 5 ? 4 : 3;
  const intro = isMeet(level);
  if (level.kind === "abc") {
    const usedFirst = new Set(), pool = wordsUpTo(level.grade);
    return Array.from({ length: PER_LEVEL }, (_, k) => abcQ(pool, k, rand, usedFirst));
  }
  if (level.kind === "guide") {
    const out = level.depth.page.map((p) => pageQ(GUIDE_POOL, p, rand));
    const spots = shuffle(["before", "on", "after", pick(rand, ["before", "on", "after"])], rand);
    level.depth.where.forEach((p, k) => out.push(whereQ(GUIDE_POOL, p, spots[k % spots.length], rand)));
    return out;
  }
  if (level.kind === "homophone") {
    // which word fits the sentence (the choices are the words that sound the same), then spell it
    const ws = shuffle(level.words, rand), nFit = intro ? 5 : 4;
    const twinsOf = (w) => level.words.map(([x]) => x).filter((x) => sameSound(w, x));
    const out = ws.slice(0, nFit).map(([w, emoji, sentence]) => ({ type: "fit", word: w, emoji, sentence, prompt: "Which word fits?",
      say: `${sentence} Which word fits?`, answer: w, choices: shuffle([w, ...twinsOf(w)], rand) }));
    for (const [w, emoji, sentence] of ws.slice(nFit, PER_LEVEL)) {
      out.push({ ...spellQ(w, emoji, rand, { extra, tempt: twinsOf(w).join(""), sentence }), say: `Spell ${w}, as in: ${sentence}` });
    }
    return out;
  }
  if (level.kind === "mine") {
    if (!myWords.length) return [];
    const order = shuffle(myWords, rand);
    const ws = Array.from({ length: PER_LEVEL }, (_, k) => order[k % order.length]);
    return ws.map((w, k) => (k < 3 ? pickQ(w, "", lookAlikes(w, rand).slice(0, 2), rand) : spellQ(w, "", rand, { extra })));
  }
  if (level.kind === "rule") {
    // base + ending (or prefix + base): 4 pick then 4 spell; a "Meet" level: 5 pick then 3 spell
    const ws = shuffle(level.words, rand), nPick = intro ? 5 : 4;
    const sum = (base, end) => (level.prefix ? `${letterNames(end)}, plus ${base}` : `${base}, plus ${sayEnd(end)}`);
    const parts = (base, end) => (level.prefix ? [end, base] : [base, end]);
    const out = ws.slice(0, nPick).map(([w, base, end, emoji, foils, sentence = ""]) => pickQ(w, emoji, foils, rand,
      { type: "rule", base, end, parts: parts(base, end), prompt: `${parts(base, end).join(" + ")} = ?`,
        say: `${sum(base, end)}. How do you spell ${w}?${sentence ? ` ${sentence}` : ""}`, ...(sentence ? { sentence } : {}) }));
    for (const [w, base, end, emoji, foils, sentence = ""] of ws.slice(nPick, PER_LEVEL)) {
      out.push({ ...spellQ(w, emoji, rand, { extra, tempt: foils.join(""), sentence }), base, end, parts: parts(base, end),
        say: sentence ? `Spell ${w}: ${sum(base, end)}. ${sentence}` : `Spell ${w}. ${sum(base, end)}: ${w}.` });
    }
    return out;
  }
  // a spelling pattern: 2 pick, 2 missing (or 2 more pick), 4 spell; easy to hard. A "Meet" level or 1st-grade endings: 3 pick, 3 missing, 2 spell.
  const isG1Ending = level.grade === 3 && (level.id === "g1-ing-ed" || level.id === "g1-s-es");
  const ws = shuffle(level.words, rand), nPick = intro || isG1Ending ? 3 : 2, nMissing = intro || isG1Ending ? 3 : 2;
  const out = [];
  ws.slice(0, nPick).forEach(([spec, emoji, sentence = ""]) => out.push(pickQ(wordOf(spec), emoji, wrongSpellings(level, spec, rand), rand, { spec, ...(sentence ? { sentence } : {}) })));
  ws.slice(nPick, nPick + nMissing).forEach(([spec, emoji, sentence = ""]) => {
    const m = level.missing === false ? null : missingQ(level, spec, emoji, rand, sentence);
    out.push(m && m.choices.length >= 2 ? m : pickQ(wordOf(spec), emoji, wrongSpellings(level, spec, rand), rand, { spec, ...(sentence ? { sentence } : {}) }));
  });
  ws.slice(nPick + nMissing, PER_LEVEL).forEach(([spec, emoji, sentence = ""]) => {
    const { pre, focus, post } = parse(spec);
    const tempt = (level.alt?.[focus] ?? []).join("");
    const sq = spellQ(wordOf(spec), emoji, rand, { extra, tempt, spec, sentence });
    if (isG1Ending && pre && focus && !post) {
      sq.splitAt = pre.length;
      sq.say = `Spell ${sq.word}. First spell ${pre}, then add the ending. ${sentence ? `${sentence} ` : ""}${sq.word}.`;
    }
    out.push(sq);
  });
  return out;
}

// 3 stars only with no mistakes (matches the giant sticker); any mistake: mini sticker.
/** ABC order and guide words deal any words together, so they have a set of rounds the hosts can record; js/host-voice.js mixes them. */
export const setRounds = (level) => (["abc", "guide"].includes(level.kind) ? 8 : 0);
export const starsFor = (mistakes) => (mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1);

// ───────── phonetic sounds & QWERTY helpers ─────────

/** Recorded Mom/Dad clip IDs for individual letters and 1st-grade spelling chunks. */
export const LETTER_SOUNDS = {
  a: "ah", b: "buh", c: "kuh", d: "duh", e: "eh", f: "fff", g: "guh", h: "huh", i: "ih",
  j: "juh", k: "kuh", l: "lll", m: "mmm", n: "nnn", o: "aw", p: "puh", q: "kwuh", r: "rrr",
  s: "sss", t: "tuh", u: "uh", v: "vvv", w: "wuh", x: "ks", y: "yuh", z: "zzz",
};

export const CHUNK_SOUNDS = {
  ck: "kuh", ll: "lll", ss: "sss", ff: "fff", le: "ul", se: "sss", fe: "fff",
  sh: "shh", ch: "chuh", th: "thuh",
  fr: "fruh", fl: "fluh", dr: "druh", cr: "kruh", sl: "sluh", sn: "snuh", st: "stuh", sp: "spuh",
  pl: "pluh", pr: ["puh", "rrr"], sw: "swuh", cl: "kluh", kl: "kluh", tr: "truh", br: "bruh", bl: "bluh",
  nd: "nnd", ft: "fft", lk: "llk", nt: "nnt", mp: "mmp", sk: "skuh", ks: "ks", ts: ["tuh", "sss"],
  es: "iz", is: "iz", ing: "ing", in: "in", eng: ["eh", "nnn", "guh"], ed: ["tuh", "duh"],
};

/** Clip IDs to play for a chunk (single letter, digraph, blend, or ending). */
export function soundIdsFor(chunk, { end = false } = {}) {
  if (end && chunk === "st") return ["sst"];
  if (end && chunk === "sk") return ["ssk"];
  const hit = CHUNK_SOUNDS[chunk] ?? LETTER_SOUNDS[chunk];
  return hit ? (Array.isArray(hit) ? hit : [hit]) : [];
}

/** Marked speech string for Mom/Dad clips: e.g. "sh" → "{{shh}}". */
export const soundSpeak = (chunk, opts) => soundIdsFor(chunk, opts).map((s) => `{{${s}}}`).join(", ");

export const QWERTY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

/** 3rd to 5th grade always use the full QWERTY keyboard; other grades use it when turned on in Grown-ups. */
export const usesQwerty = (level, settings = {}) => Boolean(level?.grade >= 5 || settings?.qwerty);
