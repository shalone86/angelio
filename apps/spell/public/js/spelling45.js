// Spelling, grades 4 and 5: the levels (pure data). spelling.js adds them after 1st to 3rd grade and makes the questions.
// Grade ids: 6 = 4th grade, 7 = 5th grade (Spelling counts 1st grade as 3, like Read Aloud).
//
// Every word here has a short sentence, shown with the word blanked out and read aloud (like a spelling bee).
//  pattern words: [spec, picture, sentence]          spec: the tricky part in brackets, "m(oo)n"
//  rule words:    [word, base, affix, picture, [two wrong spellings], sentence]   prefix: true puts the affix first
//  homophone words: [word, picture, sentence]         the other choices are the level's words that sound the same
//  guide: guide words on a dictionary page; depth.page / depth.where say which letter decides (0 = the first)
// A picture can be "" when no picture fits: the sentence says what the word means.

// More words that sound the same (added to the list in spelling.js, so none is ever a wrong choice for the other).
export const HOMOPHONES_45 = [
  ["altar", "alter"], ["aisle", "isle"], ["board", "bored"], ["heard", "herd"], ["allowed", "aloud"],
  ["weigh", "way", "whey"], ["sleigh", "slay"], ["clue", "clew"], ["hymn", "him"], ["sign", "sine"],
];

export const LEVELS_45 = [
  // ── 4th grade · Level 1: vowel sounds and letter teams ──
  {
    id: "g4-oo-ew", grade: 6, level: 1, kind: "pattern", title: "oo, ew and ue", emoji: "🌕",
    about: "Spelling the oo sound three ways: oo, ew and ue (moon, stew, blue), with a sentence for each word.",
    alt: { oo: ["ew", "ue"], ew: ["oo", "ue"], ue: ["ew", "oo"] },
    cardWords: ["m(oo)n", "st(ew)", "bl(ue)"],
    teach: "The oo sound has three teams: <b>oo</b> (m<b>oo</b>n), <b>ew</b> (st<b>ew</b>) and <b>ue</b> (bl<b>ue</b>). <b>ew</b> and <b>ue</b> often come at the end.",
    say: "The {{oo}} sound has three teams. O, o, like moon. E, w, like stew. U, e, like blue. E, w and u, e often come at the end of a word.",
    words: [["m(oo)n", "🌕", "The moon is bright tonight."], ["sp(oo)n", "🥄", "Eat your soup with a spoon."], ["st(ew)", "🍲", "Dad made a pot of stew."],
      ["br(oo)m", "🧹", "Sweep the floor with a broom."], ["t(oo)th", "🦷", "My front tooth is loose."], ["r(oo)ster", "🐓", "The rooster crows in the morning."],
      ["b(oo)t", "👢", "I lost my left boot."], ["scr(ew)", "🔩", "Turn the screw to the right."], ["j(ew)el", "💎", "The crown has a red jewel."],
      ["n(ew)s", "📰", "Grandpa reads the news."], ["cl(ue)", "🔍", "Look for the next clue."], ["bl(ue)", "🔵", "My coat is blue."],
      ["stat(ue)", "🗽", "A statue stands in the park."], ["resc(ue)", "🚒", "Firefighters rescue people."]],
  },
  {
    id: "g4-au-aw", grade: 6, level: 1, kind: "pattern", title: "au and aw", emoji: "🍂",
    about: "Spelling the aw sound with au and aw (launch, paw, hawk), with a sentence for each word.",
    alt: { au: ["aw", "o"], aw: ["au", "o"] },
    cardWords: ["l(au)nch", "p(aw)", "h(aw)k"],
    teach: "The aw sound: <b>au</b> is usually in the middle (l<b>au</b>nch). <b>aw</b> is usually at the end (p<b>aw</b>) or before n, l or k (l<b>aw</b>n, h<b>aw</b>k).",
    say: "The {{aw}} sound is often a, u in the middle of a word, like launch. At the end, it's a, w, like paw. A, w also comes before n, l or k: lawn, crawl, hawk.",
    words: [["l(au)nch", "🚀", "Watch the rocket launch!"], ["f(au)cet", "🚰", "Turn off the faucet."], ["p(aw)", "🐾", "The cat licked its paw."],
      ["s(au)sage", "🌭", "I ate a sausage for lunch."], ["l(au)ndry", "🧺", "Help me fold the laundry."], ["(au)tumn", "🍂", "Leaves fall in autumn."],
      ["(au)thor", "✍️", "The author wrote a new book."], ["str(aw)", "🥤", "Drink your milk with a straw."], ["dr(aw)", "✏️", "Let's draw a horse."],
      ["h(aw)k", "🦅", "A hawk flew over the field."], ["l(aw)n", "🌱", "Dad mows the lawn."], ["cr(aw)l", "👶", "Babies crawl before they walk."],
      ["y(aw)n", "😴", "I yawn when I'm sleepy."]],
  },
  {
    id: "g4-soft-cg", grade: 6, level: 1, kind: "pattern", title: "Soft c and soft g", emoji: "🦒",
    about: "Soft c and soft g: c says s and g says j before e, i or y (city, face, gym, page).",
    alt: { ci: ["si", "sy"], ce: ["se", "sse"], gi: ["ji", "je"], gy: ["ji", "gi"], ge: ["je", "dge"] },
    teach: "<b>c</b> says s and <b>g</b> says j when <b>e, i or y</b> comes next: <b>ci</b>ty, fa<b>ce</b>, <b>gy</b>m, pa<b>ge</b>.",
    say: "When e, i or y comes after c, the c says {{sss}}: city, face. When e, i or y comes after g, the g often says {{juh}}: gym, page.",
    words: [["(ci)ty", "🏙️", "We live in a big city."], ["fa(ce)", "🙂", "Wash your face."], ["(gi)raffe", "🦒", "A giraffe has a long neck."],
      ["(ci)rcle", "⭕", "Draw a big circle."], ["pen(ci)l", "✏️", "Sharpen your pencil."], ["i(ce)", "🧊", "Put some ice in my cup."],
      ["dan(ce)", "💃", "Let's dance to the music."], ["(gy)m", "🏀", "We play ball in the gym."], ["ener(gy)", "⚡", "Kids have lots of energy."],
      ["ca(ge)", "🐦", "The bird sings in its cage."], ["pa(ge)", "📄", "Turn the page."], ["oran(ge)", "🍊", "I peeled an orange."],
      ["hu(ge)", "🐘", "An elephant is huge."]],
  },
  {
    id: "g4-ph-gh", grade: 6, level: 1, kind: "pattern", title: "ph and gh say f", emoji: "🐘",
    about: "ph and gh that say f (phone, elephant, laugh, enough), with a sentence for each word.",
    alt: { ph: ["f", "ff"], gh: ["f", "ff"] },
    teach: "<b>ph</b> says f: <b>ph</b>one, ele<b>ph</b>ant. At the end of a few words, <b>gh</b> says f too: lau<b>gh</b>, enou<b>gh</b>.",
    say: "P, h says {{fff}}, like phone and elephant. And at the end of a few words, g, h says {{fff}} too: laugh, cough, enough.",
    words: [["(ph)one", "📱", "The phone is ringing."], ["ele(ph)ant", "🐘", "An elephant has a long trunk."], ["lau(gh)", "😂", "Your jokes make me laugh."],
      ["(ph)oto", "📷", "Smile for the photo!"], ["dol(ph)in", "🐬", "A dolphin jumped out of the sea."], ["al(ph)abet", "🔤", "Sing the alphabet song."],
      ["tro(ph)y", "🏆", "Our team won a trophy."], ["gra(ph)", "📊", "We made a graph in math."], ["cou(gh)", "🤧", "Cover your mouth when you cough."],
      ["enou(gh)", "🍽️", "I've had enough, thank you."], ["tou(gh)", "💪", "This rope is very tough."]],
  },
  // ── 4th grade · Level 2: word parts and sound-alikes ──
  {
    id: "g4-meet-prefix", grade: 6, level: 2, kind: "rule", prefix: true, title: "Meet prefixes", emoji: "🔓",
    about: "Prefixes un, re, pre, dis and mis: add them to the front and keep every letter (unlock, refill, misspell).",
    teach: "A <b>prefix</b> goes at the start of a word and changes what it means: <b>un</b>lock, <b>re</b>fill, <b>dis</b>like. Add it and keep every letter: <b>mis</b> + spell = <b>mis</b>spell.",
    say: "Meet prefixes! A prefix goes at the start of a word and changes what it means. U, N means not: unlock. R, E means again: refill. Just add the prefix and keep every letter. M, I, S, plus spell, is misspell: one s from each part.",
    words: [["unlock", "lock", "un", "🔓", ["onlock", "unlok"], "Unlock the door, please."], ["refill", "fill", "re", "🥤", ["refil", "reefill"], "May I refill my cup?"],
      ["unhappy", "happy", "un", "😞", ["unhapy", "onhappy"], "The lost puppy looked unhappy."], ["untie", "tie", "un", "👟", ["untye", "untey"], "Can you untie this knot?"],
      ["unpack", "pack", "un", "🧳", ["unpak", "onpack"], "Let's unpack the car."], ["unknown", "known", "un", "❓", ["unown", "unkown"], "That road is unknown to me."],
      ["reread", "read", "re", "📖", ["rereed", "rered"], "I love to reread this book."], ["preheat", "heat", "pre", "🔥", ["preeheat", "preheet"], "Preheat the oven first."],
      ["dislike", "like", "dis", "👎", ["disslike", "deslike"], "I dislike cold soup."], ["disagree", "agree", "dis", "🙅", ["dissagree", "disagre"], "It's okay to disagree kindly."],
      ["misspell", "spell", "mis", "✏️", ["mispell", "misspel"], "Try not to misspell it."]],
  },
  {
    id: "g4-suffix", grade: 6, level: 2, kind: "rule", title: "-ful, -less, -ness, -ly", emoji: "🌈",
    about: "Suffixes -ful, -less, -ness and -ly (careful, endless, kindness, slowly), and y to i (happiness).",
    teach: "A <b>suffix</b> goes at the end: care<b>ful</b>, end<b>less</b>, kind<b>ness</b>, slow<b>ly</b>. Most words don't change. A consonant + y changes y to i: happy → happ<b>i</b>ness.",
    say: "A suffix goes at the end of a word. F, U, L means full of: careful. L, E, S, S means without: endless. Most words just add the suffix. But when a word ends with a consonant and then y, change the y to i: happy, happiness.",
    words: [["careful", "care", "ful", "⚠️", ["carefull", "carful"], "Be careful on the ice."], ["kindness", "kind", "ness", "💝", ["kindnes", "kindniss"], "Show kindness to everyone."],
      ["helpful", "help", "ful", "🤝", ["helpfull", "helpfel"], "A helpful friend carried my heavy bag."], ["thankful", "thank", "ful", "🙏", ["thankfull", "thankfel"], "We are thankful for our food."],
      ["endless", "end", "less", "♾️", ["endles", "endliss"], "The road seemed endless."], ["spotless", "spot", "less", "✨", ["spotles", "spottless"], "The kitchen is spotless."],
      ["darkness", "dark", "ness", "🌑", ["darknes", "darkniss"], "Stars shine in the darkness."], ["slowly", "slow", "ly", "🐢", ["slowley", "slowlee"], "A snail moves very slowly, not fast."],
      ["quietly", "quiet", "ly", "🤫", ["quietley", "quitely"], "Whisper quietly so the baby stays asleep."], ["happiness", "happy", "ness", "😊", ["happyness", "happines"], "Happiness is feeling very glad."],
      ["beautiful", "beauty", "ful", "🌸", ["beautyful", "beautifull"], "What a beautiful day!"], ["easily", "easy", "ly", "👍", ["easyly", "easly"], "She won the race easily."]],
  },
  {
    id: "g4-meet-homophones", grade: 6, level: 2, kind: "homophone", title: "Meet homophones", emoji: "🌙",
    about: "Homophones: words that sound the same but are spelled differently (night and knight, sail and sale). Pick the one that fits the sentence.",
    teach: "<b>Homophones</b> sound the same but are spelled differently and mean different things: <b>night</b> and <b>knight</b>. Read the sentence to know which one fits!",
    say: "Meet homophones! They sound the same, but they're spelled differently and mean different things. Night, when it's dark, is n, i, g, h, t. A knight with a shield is k, n, i, g, h, t. Listen to the sentence to know which one fits.",
    words: [["night", "🌙", "We sleep at night."], ["knight", "🛡️", "The knight held a shield."], ["flower", "🌷", "I picked a red flower."],
      ["flour", "🍞", "We bake bread with flour."], ["pear", "🍐", "A pear is a sweet fruit."], ["pair", "🧦", "I have a new pair of socks."],
      ["eight", "8️⃣", "A spider has eight legs."], ["ate", "🍽️", "I ate all my lunch."], ["sail", "⛵", "The boat has a white sail."],
      ["sale", "🏷️", "The bikes are on sale."], ["tail", "🐕", "The dog wags its tail."], ["tale", "📖", "Grandpa told us a tale."],
      ["sea", "🌊", "Fish swim in the sea."], ["see", "👀", "I can see the moon."], ["sun", "☀️", "The sun is hot today."],
      ["son", "👦", "The Virgin Mary held her son."], ["hole", "🕳️", "The dog dug a hole."], ["whole", "🍕", "We ate the whole pizza."],
      ["write", "✍️", "Write your name here."], ["right", "👉", "Turn right at the corner."], ["blue", "🔵", "The sky is blue."],
      ["blew", "🌬️", "The wind blew hard."], ["bear", "🐻", "The bear sleeps all winter."], ["bare", "🦶", "I walked in bare feet."],
      ["meat", "🥩", "We had meat for dinner."], ["meet", "🤝", "Nice to meet you!"], ["week", "📅", "A week has seven days."],
      ["weak", "😩", "I felt weak when I was sick."]],
  },
  {
    id: "g4-meet-guide", grade: 6, level: 2, kind: "guide", title: "Meet guide words", emoji: "📖",
    about: "Dictionary guide words: is the word on this page? Use ABC order by the first and second letter.",
    depth: { page: [0, 0, 1, 1], where: [0, 1, 1, 1] }, example: { guides: ["bat", "dog"], word: "cat" },
    teach: "At the top of a dictionary page are two <b>guide words</b>: the first and last word on that page. A word is on the page if it comes <b>between them</b> in ABC order: bat … <b>cat</b> … dog.",
    say: "Meet guide words! At the top of a dictionary page are two guide words: the first word and the last word on that page. A word is on that page if it comes between them in A B C order. Bat, cat, dog: cat comes between bat and dog, so it's on the page!",
  },
  // ── 5th grade · Level 1: rules for longer words ──
  {
    id: "g5-ie-ei", grade: 7, level: 1, kind: "pattern", title: "i before e", emoji: "🎁",
    about: "i before e, except after c, or when it says ay (believe, receive, neighbor, weigh).",
    alt: { ie: ["ei", "ee"], ei: ["ie", "ee"], eigh: ["iegh", "ay"] },
    teach: "<b>i</b> before <b>e</b> (bel<b>ie</b>ve), except after <b>c</b> (rec<b>ei</b>ve), or when it says ay, as in n<b>eigh</b>bor and w<b>eigh</b>.",
    say: "Here's an old rule: i before e, except after c, or when it says {{ay}}, as in neighbor and weigh. Believe: i, e. Receive: c, e, i. Neighbor: e, i, g, h.",
    words: [["bel(ie)ve", "🙏", "I believe in God."], ["rec(ei)ve", "🎁", "You will receive a gift."], ["n(eigh)bor", "🏡", "Our neighbor has a dog."],
      ["f(ie)ld", "🌾", "Cows eat grass in the field."], ["sh(ie)ld", "🛡️", "The knight raised his shield."], ["n(ie)ce", "👧", "My niece is three years old."],
      ["ch(ie)f", "🚒", "The fire chief rang the bell."], ["br(ie)f", "⏱️", "Keep your answer brief."], ["fr(ie)nd", "🤝", "My friend lives next door."],
      ["c(ei)ling", "💡", "A lamp hangs from the ceiling."], ["rec(ei)pt", "🧾", "The store gave Mom a receipt for the milk."], ["w(eigh)", "⚖️", "Let's weigh the apples."],
      ["sl(eigh)", "🛷", "The sleigh slid down the hill."], ["(eigh)t", "8️⃣", "Eight comes after seven."]],
  },
  {
    id: "g5-double", grade: 7, level: 1, kind: "rule", title: "Double it in longer words", emoji: "🌅",
    about: "Doubling the last letter in longer words when the beat is at the end (beginning) and not when it's at the start (visiting).",
    teach: "In a longer word, <b>double</b> the last letter only when the beat is at the end: be<b>gin</b> → begi<b>nn</b>ing. When the beat is at the start, don't: <b>vis</b>it → visi<b>t</b>ing.",
    say: "In a longer word, listen for the strong beat. Begin has its beat at the end, be-GIN, so double the n: beginning. Visit has its beat at the start, VIS-it, so don't double: visiting.",
    words: [["beginning", "begin", "ing", "🌅", ["begining", "beginnning"], "In the beginning, God made the world."], ["visiting", "visit", "ing", "🏡", ["visitting", "visting"], "We are visiting Grandma."],
      ["forgetting", "forget", "ing", "🤔", ["forgeting", "forgetteing"], "I keep forgetting my hat."], ["admitted", "admit", "ed", "🙋", ["admited", "admmitted"], "He admitted he was wrong."],
      ["preferred", "prefer", "ed", "👍", ["prefered", "preferd"], "She preferred the red one."], ["controlled", "control", "ed", "🎮", ["controled", "controlld"], "He controlled the toy car."],
      ["permitted", "permit", "ed", "✅", ["permited", "permmitted"], "Dogs are not permitted here."], ["opened", "open", "ed", "🚪", ["openned", "opend"], "She opened the door."],
      ["listening", "listen", "ing", "👂", ["listenning", "listning"], "Thank you for listening."], ["happened", "happen", "ed", "❓", ["happenned", "happend"], "What happened next?"],
      ["gardening", "garden", "ing", "🌻", ["gardenning", "gardning"], "Grandpa loves gardening."]],
  },
  {
    id: "g5-able-ible", grade: 7, level: 1, kind: "pattern", title: "-able and -ible", emoji: "👀",
    about: "Suffixes -able and -ible: a whole word before it usually takes -able (washable, visible).",
    alt: { able: ["ible", "abel"], ible: ["able", "ibel"] },
    teach: "If the part before it is a whole word, it's usually <b>-able</b>: wash<b>able</b>. If it isn't a word by itself, it's usually <b>-ible</b>: vis<b>ible</b>.",
    say: "Able and ible sound almost the same. If the part before it is a whole word, like wash, use a, b, l, e: washable. If the part before it isn't a word by itself, like vis, it's usually i, b, l, e: visible.",
    words: [["wash(able)", "🧺", "This shirt is washable."], ["vis(ible)", "👀", "The moon is visible tonight."], ["break(able)", "🏺", "Careful, that vase is breakable."],
      ["comfort(able)", "🛋️", "The couch is comfortable."], ["enjoy(able)", "😊", "The trip was enjoyable."], ["depend(able)", "🤝", "A dependable friend keeps promises."],
      ["remark(able)", "🌟", "What a remarkable view!"], ["poss(ible)", "✝️", "With God, all things are possible."], ["terr(ible)", "⛈️", "The storm was terrible."],
      ["ed(ible)", "🍄", "Some mushrooms are not edible."], ["invis(ible)", "🌬️", "The wind is invisible."], ["respons(ible)", "🧹", "Be responsible for your room."],
      ["horr(ible)", "🤢", "That smell is horrible."]],
  },
  {
    id: "g5-sion-tion", grade: 7, level: 1, kind: "pattern", title: "-sion and -tion", emoji: "📺",
    about: "Endings -sion and -tion (television, mission, action, question).",
    alt: { tion: ["sion", "shun"], sion: ["tion", "zhun"] },
    teach: "Most of the time, shun is spelled <b>-tion</b>: ac<b>tion</b>. When it sounds like zhun, it's <b>-sion</b>: vi<b>sion</b>. After an s, it's <b>-sion</b> too: mis<b>sion</b>.",
    say: "The {{shun}} ending is usually t, i, o, n: action, question. When it sounds like zhun, as in vision and television, it's s, i, o, n. And after an s, as in mission, it's s, i, o, n too.",
    words: [["ac(tion)", "🎬", "Running is an action you can do."], ["vi(sion)", "👓", "Glasses help my vision."], ["mis(sion)", "🚀", "The rocket went on a mission."],
      ["televi(sion)", "📺", "We watched the game on television."], ["deci(sion)", "🤔", "That was a good decision."], ["explo(sion)", "💥", "The fireworks made a big explosion."],
      ["divi(sion)", "➗", "Ten split into two groups is division."], ["confes(sion)", "⛪", "We go to confession on Saturday."], ["proces(sion)", "🕯️", "The procession walked into church."],
      ["addi(tion)", "➕", "Two plus three is an addition problem."], ["direc(tion)", "🧭", "Which direction is north?"], ["vaca(tion)", "🏖️", "We went to the beach on vacation."],
      ["men(tion)", "💬", "Don't mention the surprise!"], ["ques(tion)", "❓", "May I ask a question?"]],
  },
  // ── 5th grade · Level 2: roots, sound-alikes and the dictionary ──
  {
    id: "g5-meet-roots", grade: 7, level: 2, kind: "pattern", title: "Meet word roots", emoji: "🔭",
    about: "Greek and Latin word roots: tele, scope, micro, phone, photo, graph, port (telescope, transport).",
    alt: { tele: ["tela", "telle"], scope: ["skope", "scop"], micro: ["mikro", "micra"], phone: ["fone", "phon"], photo: ["foto", "fotto"],
      graph: ["graf", "graff"], port: ["pourt", "porte"], phon: ["fon", "phonn"] },
    teach: "A <b>root</b> is a word part with a meaning: <b>tele</b> (far), <b>scope</b> (look), <b>phone</b> (sound), <b>graph</b> (write), <b>port</b> (carry). A root is spelled the same way in every word!",
    say: "Meet word roots! A root is a word part with its own meaning. T, E, L, E means far: telescope. P, H, O, N, E means sound: microphone. G, R, A, P, H means write: autograph. P, O, R, T means carry: transport. Know the root, and you can spell lots of big words!",
    words: [["(tele)scope", "🔭", "Look at the stars with a telescope."], ["(micro)phone", "🎤", "Sing into the microphone."], ["auto(graph)", "✍️", "Can I have your autograph?"],
      ["micro(scope)", "🔬", "A microscope makes tiny things look big."], ["head(phone)s", "🎧", "I listen with headphones."], ["(photo)graph", "📷", "Take a photograph of us."],
      ["para(graph)", "📄", "Read the first paragraph."], ["trans(port)", "🚚", "Trucks transport food to stores."], ["(port)able", "📻", "A portable radio fits in a bag."],
      ["air(port)", "🛫", "We flew from the airport."], ["(phon)ics", "🔤", "Phonics helps me read."], ["tele(phone)", "☎️", "Grandma called on the telephone."]],
  },
  {
    id: "g5-homophones", grade: 7, level: 2, kind: "homophone", title: "More homophones", emoji: "🕊️",
    about: "More homophones: pray and prey, altar and alter, peace and piece, weather and whether. Pick the one that fits the sentence.",
    teach: "More words that sound the same: <b>pray</b> and <b>prey</b>, <b>peace</b> and <b>piece</b>, <b>altar</b> and <b>alter</b>. The sentence tells you which one!",
    say: "More homophones! We pray to God, p, r, a, y. A hawk hunts its prey, p, r, e, y. Peace be with you, p, e, a, c, e. A piece of pie, p, i, e, c, e. Listen to the sentence, and pick the word that fits.",
    words: [["pray", "🙏", "We pray before we eat."], ["prey", "🦅", "The hawk hunts its prey."], ["peace", "🕊️", "Peace be with you."],
      ["piece", "🧩", "I found the last puzzle piece."], ["heard", "👂", "I heard the church bells."], ["herd", "🐄", "A herd of cows ate grass."],
      ["altar", "⛪", "The priest stands at the altar."], ["alter", "✂️", "Mom can alter my coat."], ["aisle", "💒", "The bride walked down the aisle."],
      ["isle", "🏝️", "We sailed to a little isle."], ["board", "📋", "Write it on the board."], ["bored", "😑", "I was bored on the long drive."],
      ["weather", "🌦️", "The weather is sunny today."], ["whether", "🤔", "Ask whether we can go."], ["threw", "⚾", "He threw the ball to me."],
      ["through", "🌲", "We walked through the woods."], ["steal", "🚫", "You shall not steal."], ["steel", "🌉", "The bridge is made of steel."],
      ["brake", "🚲", "Squeeze the brake to stop."], ["break", "🥚", "Don't break the eggs."], ["plane", "✈️", "The plane flew over the clouds."],
      ["plain", "🍞", "I like plain toast."], ["waist", "👖", "The belt goes around my waist."], ["waste", "🗑️", "Please don't waste food."],
      ["allowed", "✅", "Dogs are not allowed inside."], ["aloud", "🗣️", "Read the story aloud."], ["scent", "🌸", "Roses have a sweet scent."],
      ["sent", "📨", "I sent Grandma a letter."], ["cent", "🪙", "A penny is one cent."]],
  },
  {
    id: "g5-guide", grade: 7, level: 2, kind: "guide", title: "Guide words to the third letter", emoji: "📚",
    about: "Dictionary guide words when the words start the same: look at the second or third letter.",
    depth: { page: [1, 1, 2, 2], where: [2, 2, 2, 2] }, example: { guides: ["camp", "cave"], word: "cat" },
    teach: "When guide words start with the same letters, keep going: look at the <b>second</b> or <b>third</b> letter. ca<b>m</b>p … ca<b>t</b> … ca<b>v</b>e: t comes between m and v.",
    say: "When the guide words start with the same letters, look further along. Camp and cave both start with c, a, so look at the third letter. Cat has a t, and t comes between m and v. So cat is on this page!",
  },
  {
    id: "g5-silent", grade: 7, level: 2, kind: "pattern", title: "More silent letters", emoji: "👻",
    about: "More silent letters: gn, gh, st, h, rh, s, b, mn and sc (design, ghost, listen, honest, island, doubt, column, science).",
    alt: { gn: ["n", "ne"], gh: ["g", "gg"], st: ["s", "ss"], ho: ["o", "a"], rh: ["r", "wr"], sl: ["l", "ll"], bt: ["t", "tt"], mn: ["m", "mm"], sc: ["s", "c"] },
    teach: "Some letters are silent: desi<b>g</b>n, <b>g</b>host, lis<b>t</b>en, <b>h</b>onest, i<b>s</b>land, dou<b>b</b>t, colum<b>n</b>. You can't hear them, so picture the word!",
    say: "Some letters are silent. You can't hear them, but you still write them. The g in design. The h in ghost. The t in listen. The s in island. The b in doubt. The n in column. Picture the word in your head!",
    words: [["(gh)ost", "👻", "He dressed up as a friendly ghost."], ["li(st)en", "👂", "Listen to the birds sing."], ["i(sl)and", "🏝️", "We took a boat to the island."],
      ["desi(gn)", "🎨", "I like the design on your shirt."], ["spa(gh)etti", "🍝", "We had spaghetti for dinner."], ["fa(st)en", "🔒", "Fasten your seat belt."],
      ["ca(st)le", "🏰", "The king lives in a castle."], ["(ho)nest", "😇", "Always be honest."], ["(rh)yme", "🎵", "Cat and hat rhyme."],
      ["dou(bt)", "🤔", "I doubt it will rain."], ["colu(mn)", "🏛️", "A tall column holds up the roof."], ["hy(mn)", "🎶", "We sang a hymn at Mass."],
      ["(sc)ience", "🔬", "We grew beans in science class."], ["(sc)issors", "✂️", "Cut the paper with scissors."]],
  },
];

export const GRADES_45 = [
  { n: 6, title: "4th Grade", emoji: "🐻", blurb: "oo/ew/ue, au/aw, soft c and g, ph and gh; then prefixes, suffixes, homophones and dictionary guide words.",
    levels: ["Vowel sounds and letter teams", "Word parts and sound-alikes"] },
  { n: 7, title: "5th Grade", emoji: "🐳", blurb: "i before e, doubling in longer words, -able/-ible, -sion/-tion; then word roots, more homophones, guide words and silent letters.",
    levels: ["Rules for longer words", "Roots, sound-alikes and the dictionary"] },
];

// Dictionary words for guide-word pages: everyday words, many sharing their first one or two letters (so the
// second and third letter can decide). Questions pick from these and the level words.
export const GUIDE_WORDS = `
ant ape apple apron arm arrow art
bag ball band bank barn bat bath bed bee bell belt bench berry best bib bike bird black blend blink block blue boat body bone book box
brave bread brick bridge broom brush bucket bug bus
cab cage cake camp can cap car cat cave chair chalk cheese chef chick chin chop church clap clay clean cliff clock cloud club coat corn
cow crab crayon creek crib crow crust cry cub cup
deer den desk dew dog doll door dot dove drag dress drink drop drum dry duck
eagle ear earth east easy egg elbow elf end engine exit
face fan farm fast fig fill fin fire fish five flag flame flea flip flock flower flute fly fork fox frog fun
game garden gate goat gold good goose grab grape green grin grow grub
hair half hand happy hat hole home hop horse hot house hug
ice ink insect
jacket jam jar jeans jelly jet jug juice jump
kick kid kind king kite kitten
lake lamb lamp land lap last lid lift light lime lion list
mail man map mask mat math mom moon mop moth mouse move mud
neck nest net new nod noise nose note now
oak oar ocean old olive owl
pail paint pan park path paw peach pear pen pencil pet plan plant plate play plum plus pond pot
queen quick quiet quilt
rabbit rain rake rat ribbon rice ride ring river road robin rock roof rope rose
sad sail salt sand shark shed shell ship shop shut sled slide slip slow slug snack snake sneeze sniff snow snug
spark speak spider spoon spun spy stack star step stick stone stop study sugar suit sum sun swim
table tail tank tap tape toad toe top town toy track train tree trick trophy truck tub
umbrella up
van vase vest vine violin visit
wagon wall want wash watch wave web well west wet wide wig wind wing wish wolf
yard yarn yell yes
zebra zero zone zoo`.trim().split(/\s+/);
