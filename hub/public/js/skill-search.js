// The home page's skill search (for parents): type "carrying", "commas" or "telling time" and tap straight into the stage.
//
// How it works. The index is built at runtime from every app's own js/today.js (stagesFor(grade) for each grade label), so a
// new stage shows up here by itself. Each entry = { app, id, title, about, grades, href, text }. `about` is an optional
// plain-words line: a stage may carry its own (`about` on the today.js entry); otherwise ABOUT below has one (keyed
// "app/stageId"); otherwise the title and the app's keywords (APP_WORDS) are all there is. Parents' words become the games'
// words through SYNONYMS (carry → regroup, times tables → multiplication …). Everything runs in the browser: nothing is sent.

import { TODAY_APPS, GRADE_LABELS } from "./today.js";

/** Apps with no today.js: they are one result each ("Speech sounds → Articulate"). */
export const WHOLE_APPS = [
  { app: "articulate", emoji: "🗣️", name: "Articulate", title: "Speech sounds", about: "Say a word, hear it back, and see which sounds came through. Speech practice for r, s, th, l, sh and more.", words: "articulation speech therapy pronunciation talking sounds lisp stutter r s th l" },
  { app: "watch", path: "/faith/", emoji: "🎵", name: "Faith", title: "Songs & lessons", about: "Songs, sing-alongs and short video lessons for kids, with the words that light up.", words: "songs videos sing music lessons rosary prayers catholic faith hymns" },
  { app: "sing", path: "/sing/", emoji: "🎵", name: "Sing", title: "Sing-along songs", about: "Hymns, carols, chants and nursery rhymes to sing along with: the notes and words glide by.", words: "songs sing hymns carols chant nursery rhymes music sing-along karaoke" },
  { app: "regroup", path: "/regroup/#/show", emoji: "🔢", name: "Big Number Board", title: "Show a number", about: "Show a number in standard, expanded and word form, for teaching place value.", words: "place value expanded form number words board parent tool" },
  { app: "regroup", path: "/regroup/#/numbers", emoji: "🔢", name: "Number Sense", title: "Place value practice", about: "Read numbers in standard, expanded and word form, find each digit's place, compare with greater and less than, and decimals to thousandths. Grades 1 to 5.", words: "place value number sense expanded form number words compare greater less than order big numbers decimals tenths hundredths thousandths ten times" },
  { app: "read-together", path: "/read-together/", emoji: "📖", name: "Read Together", title: "Reading practice", about: "A parent and a child read short sentences and stories together. Tap a stuck word to split it into sounds. Nine levels, Kindergarten to 5th grade.", words: "reading practice fluency read together reading aloud decoding sounding out stuck word stories parent tool" },
  { app: "grammar", path: "/grammar/#/copy", emoji: "📝", name: "Show & Copy Board", title: "Words to copy", about: "Display words or sentences with Montessori grammar symbols for copywork.", words: "copywork copy handwriting montessori symbols board parent tool" },
];

/** Words a parent might say for a whole app (added to every stage of it). */
export const APP_WORDS = {
  letters: "alphabet phonics letter sounds reading prek kindergarten",
  read: "reading phonics decoding words",
  grammar: "grammar english language arts sentences",
  spell: "spelling words spell bee",
  write: "writing sentences paragraphs composition",
  snap: "prek math counting numbers early math",
  doubles: "math arithmetic",
  regroup: "math arithmetic addition subtraction place value",
  fractions: "math fractions",
  measure: "math measurement",
  maps: "math geometry",
};

/** A line in a parent's words for stages whose titles don't say enough. Keyed "app/stageId". */
export const ABOUT = {
  "letters/p-letters-1": "Learn the letter sounds s, a, t, p, i, n.", "letters/p-letters-2": "Learn the letter sounds m, d, g, o, c, k.",
  "letters/p-letters-3": "Learn the letter sounds e, u, r, h, b, f, l.", "letters/p-letters-4": "Learn the letter sounds j, v, w, x, y, z, q.",
  "letters/k-big-little": "Uppercase and lowercase letters, capital and small letters matching.",
  "letters/p-first-sounds": "Hear the first sound of a word: beginning sounds, phonemic awareness.",
  "letters/p-rhymes": "Words that rhyme: rhyming practice, phonological awareness.", "letters/p-beats": "Clap the syllables: counting the beats in a word.",
  "letters/p-last-sounds": "Hear the last sound of a word: ending sounds, phonemic awareness.", "letters/p-b-d": "Telling b and d apart: confused letters, letter reversals.",
  "letters/p-p-q": "Telling p and q apart: confused letters, letter reversals.", "letters/k-vowels": "Vowels and consonants: a e i o u, and every other letter.",
  "letters/k-middle-sounds": "Hear the middle sound of a word: the vowel in cat, pig, sun. Phonemic awareness.", "letters/k-swap": "Swap-a-Sound: change one sound to make a new word, cat to hat. Phoneme manipulation.",
  "letters/k-floss": "Double letters at the end: ff, ll, ss, zz (puff, bell, kiss, buzz). The floss rule.", "letters/k-wh-qu": "Digraphs wh and qu: when, quack, quilt.",
  "letters/k-heart-is-i": "Sight words: is, I. High-frequency words, heart words.", "letters/k-heart-see-on": "Sight words: see, on. High-frequency words, heart words.",
  "letters/k-heart-has-to": "Sight words: has, to. High-frequency words, heart words.", "letters/k-heart-have-fast": "Sight words: have, fast. High-frequency words, heart words.",
  "letters/k-heart-my-quack": "Sight words: my, quack. High-frequency words, heart words.", "letters/k-heart-for-ate-two": "Sight words: for, ate, two. High-frequency words, heart words.",
  "letters/k-sight": "Sight words: the, and, a. High-frequency words.", "letters/k-short-a": "Short vowel a: cat, map. CVC words.",
  "letters/k-short-i": "Short vowel i: pig, sit. CVC words.", "letters/k-short-o": "Short vowel o: dog, hot. CVC words.",
  "letters/k-short-u": "Short vowel u: sun, cup. CVC words.", "letters/k-short-e": "Short vowel e: bed, red. CVC words.",
  "letters/k-blend": "Blending sounds together to read a word.", "letters/k-build": "Build words from letter sounds: spelling CVC words.",
  "letters/k-ck": "Words ending in ck: duck, sock. Digraph.", "letters/k-sh-ch-th": "Digraphs: sh, ch, th sounds.",
  "letters/k-compound": "Compound words: two words in one, like sunset.", "letters/k-plural-s": "Plurals: add s to make more than one.",
  "letters/k-sentences": "Read little sentences: first reading, fluency.",
  "read/g1-blends-start": "Consonant blends at the start of words: st, bl, tr, gr.", "read/g1-blends-end": "Consonant blends at the end: nd, nt, mp, st.",
  "read/g1-two-syllables": "Syllables: reading two-syllable words in chunks.", "read/g1-ing-er": "Suffixes: endings -ing and -er.",
  "read/g1-ed": "Suffix: ending -ed, past tense.", "read/g1-es-ly": "Suffixes: endings -es and -ly.",
  "read/g1-magic-e": "Long vowels with silent e: cake, bike. Magic e.", "read/g2-ai-ee": "Long vowel teams: ai, ay, ee, ea. Vowel digraphs.",
  "read/g2-oa-ow-igh": "Long vowel teams: oa, ow, igh.", "read/g2-y": "Y as a vowel: says long e or long i.",
  "read/g2-r-vowels": "R-controlled vowels: bossy r, ar, or, er, ir, ur.", "read/g2-oi-ou": "Diphthongs: oi, oy, ou, ow.",
  "read/g2-soft-cg": "Soft c and soft g: city, gem.", "read/g3-silent": "Silent letters: kn, wr, mb. Knock, write, lamb.",
  "read/g2-tch-dge": "tch and dge: catch, badge.", "read/g3-syllables": "Syllables: break big words into chunks, multisyllabic.",
  "read/g3-oo-ew": "Vowel teams: oo, ew, ue, au, aw.", "read/g3-prefixes": "Prefixes: un-, re-, dis-, pre-. Word parts.",
  "read/g3-endings": "Suffixes: -tion, -ture, -le.", "read/g3-suffixes": "Suffixes: -ful, -less, -ness. Word parts.",
  "read/g4-meet-syllables": "Syllable types: open and closed syllables, multisyllabic words. Tiger, robin.", "read/g4-ph-gh": "ph and gh say f: phone, dolphin, laugh, rough.",
  "read/g4-tricky-teams": "Vowel teams with other sounds: ea in bread, ie in piece, ei and eigh in eight.", "read/g4-meet-number-prefixes": "Number prefixes: uni-, bi-, tri-, oct-, cent-. Morphology.",
  "read/g4-prefixes": "Prefixes: mis-, non-, over-, under-, sub-. Word parts.", "read/g4-who-does-it": "Suffixes -er, -or, -ist: a person who. Teacher, actor, artist.",
  "read/g5-meet-greek-roots": "Greek roots: tele, micro, phone, photo, graph, scope. Morphology.", "read/g5-latin-roots": "Latin roots: port, rupt, struct, spect, dict.",
  "read/g5-more-roots": "Latin roots: tract, ject, form, vis. Tractor, projector.", "read/g5-sion-sure": "Suffixes: -sion, -cian, -sure. Vision, musician, treasure.",
  "read/g1-opposites": "Opposites: hot and cold, up and down. Antonyms, vocabulary.",
  "read/g1-same-meaning": "Words that mean the same: glad and happy. Synonyms, vocabulary.",
  "read/g2-synonyms": "Synonyms: words that mean the same, tiny and small. Vocabulary.",
  "read/g2-antonyms": "Antonyms: words that mean the opposite, early and late. Vocabulary.",
  "read/g2-context-clues": "Context clues: the sentence tells what a new word means. Vocabulary.",
  "read/g3-prefix-meaning": "Prefix meanings: un- not, re- again, pre- before, mis- wrong. Vocabulary.",
  "read/g3-context-clues": "Context clues: use the words around a new word to learn its meaning.",
  "read/g3-multiple-meaning": "Multiple-meaning words: bat, bark, ring. The sentence tells which meaning.",
  "read/g4-suffix-meaning": "Suffix meanings: -ful full of, -less without, -er and -or a person who.",
  "read/g4-context-clues": "Context clues with harder words: the sentence explains the new word.",
  "read/g5-root-meaning": "Greek and Latin root meanings: tele far, photo light, port carry, spect look, tract pull. Vocabulary.",
  "read/g5-suffix-meaning": "Suffix meanings: -able and -ible able to be, -ous full of.",
  "read/g5-context-clues": "Context clues in longer sentences: the meaning is after a comma, or, or which means.",
  "read/g5-ous-able": "Suffixes: -ous, -able, -ible. Famous, washable, visible.", "read/g5-meet-word-cousins": "Silent letters and related words: muscle, muscular; sign, signal. Morphology.",
  "grammar/g1-montessori-colors": "Montessori grammar symbols: colors and shapes for each part of speech.", "grammar/g1-order-simple": "Put the words in order to make a sentence. Word order.",
  "grammar/g1-cap-start": "Capital letter at the start of a sentence. Capitalization.", "grammar/g1-spacing": "Spaces between words.",
  "grammar/g1-end-marks": "Punctuation: period, question mark, exclamation point.", "grammar/g1-cap-names": "Capital letters for I and names. Capitalization.",
  "grammar/g1-montessori-nouns": "Nouns: naming words, person place thing.", "grammar/g1-montessori-verbs": "Verbs: action words.",
  "grammar/g1-montessori-adj": "Adjectives and articles: describing words, a, an, the.", "grammar/g1-plurals": "Plurals: add s or es to make more than one.",
  "grammar/g1-a-an": "Using a or an before words.", "grammar/g1-i-me": "Pronouns: I or me, we or us.", "grammar/g1-mix": "A mix of everything in grade 1 grammar: review.",
  "grammar/g2-montessori-colors": "Montessori grammar symbols: colors and shapes for each part of speech.", "grammar/g2-order-medium": "Put the words in order to make a sentence.",
  "grammar/g2-proper-nouns": "Proper nouns: capital letters for names of people and places.", "grammar/g2-commas-series": "Punctuation: commas in a list or series.",
  "grammar/g2-commas-dates": "Punctuation: commas in dates and letters, greeting and closing.", "grammar/g2-contractions": "Contractions: apostrophe in don't, can't, it's.",
  "grammar/g2-montessori-pronouns": "Pronouns: he, she, it, they, instead of a noun.", "grammar/g2-montessori-adverbs": "Adverbs: how, when or where an action happens.",
  "grammar/g2-irregular-intro": "Irregular verbs: ran, ate, went.", "grammar/g2-past-verbs": "Past tense verbs: -ed and verb tenses.",
  "grammar/g2-irregular-plurals": "Irregular plural nouns: children, mice, feet.", "grammar/g2-complete-sentence": "Complete sentences and fragments.",
  "grammar/g2-is-are": "Subject-verb agreement: is, are, was, were.", "grammar/g2-has-have": "Subject-verb agreement: has, have, had, do, does.",
  "grammar/g2-see-run": "Verb forms: sees, runs, saw, ran, gave.", "grammar/g2-commands-meet": "Commands: a sentence that tells someone to do something (Close the door.). Telling or command?", "grammar/g2-sentence-kinds": "Four kinds of sentences: telling, asking, exclaiming, command. Statement, question, exclamation.", "grammar/g2-abbrev-meet": "Abbreviations: Mr., Mrs., Dr., days, months, Ave., Rd. What word does the short form stand for?", "grammar/g2-proof-meet": "Proofreading marks: capital letter, small letter, period, take out. Editing.", "grammar/g2-proof-mark": "Proofreading: find the mistake and pick the editing mark.", "grammar/g2-mix": "A mix of everything in grade 2 grammar: review.",
  "grammar/g3-montessori-colors": "Montessori grammar symbols: colors and shapes for each part of speech.", "grammar/g3-order-complex": "Put the words in order to make longer sentences.",
  "grammar/g3-quotations": "Punctuation: quotation marks and dialogue, what someone says.", "grammar/g3-possessives": "Possessive nouns: apostrophe s, the dog's bone.",
  "grammar/g3-montessori-prepositions": "Prepositions: in, on, under, between.", "grammar/g3-montessori-conjunctions": "Conjunctions: and, but, or, because.",
  "grammar/g3-subject-verb": "Subject-verb agreement.", "grammar/g3-comparatives": "Comparing words: bigger, biggest, -er and -est.",
  "grammar/g3-commas-address": "Punctuation: commas in addresses.", "grammar/g3-commas-intro": "Punctuation: comma after an opening word or phrase.",
  "grammar/g3-proof-meet": "Proofreading marks: comma, add a word, new paragraph, spelling. Editing.", "grammar/g3-proof-mark": "Proofreading: find the mistake (missing word, comma, spelling, paragraph) and pick the mark.", "grammar/g3-proof-mix": "Proofreader review: all eight proofreading marks. Editing.", "grammar/g3-linking-meet": "Linking verbs: am, is, are, was, were link the subject to a word that tells about it.", "grammar/g3-linking-pick": "Action verbs or linking verbs (is, seems, became, looks)?", "grammar/g3-abbrev-write": "Abbreviations: write the short form right with a capital letter and a period (Dr., Mon., Ave.).", "grammar/g3-montessori-analysis": "Sentence analysis: build and diagram a sentence, subject predicate.", "grammar/g3-mix": "A mix of everything in grade 3 grammar: review.",
  "grammar/g4-subject-intro": "Subject and predicate: complete subject, complete predicate, parts of a sentence.", "grammar/g4-run-ons": "Run-on sentences and comma splices: fix them.",
  "grammar/g4-compound": "Compound sentences: comma and, but, so, or. Coordinating conjunctions.", "grammar/g4-prepositional": "Prepositional phrases: under the bed, across the bridge.",
  "grammar/g4-progressive-intro": "Helping verbs and progressive tense: was, is, will be and -ing verbs.", "grammar/g4-relative": "Relative pronouns: who, which, whose, where.",
  "grammar/g4-homophones": "Homophones, commonly confused words: their there they're, your you're, its it's, to too two.", "grammar/g4-adj-adv": "Adjective or adverb: good or well, quick or quickly.",
  "grammar/g4-mix": "A mix of everything in grade 4 grammar: review.",
  "grammar/g5-perfect-intro": "Perfect verb tenses: have, has, had, will have finished.", "grammar/g5-tense-shift": "Verb tense shifts: keep the time the same in a sentence.",
  "grammar/g5-complex": "Complex sentences: subordinating conjunctions because, although, unless, until.", "grammar/g5-correlative": "Correlative conjunctions: either or, neither nor, both and, not only but also.",
  "grammar/g5-reflexive": "Reflexive pronouns: myself, himself, themselves. Mom and I.", "grammar/g5-commas": "Punctuation: commas after yes, no, well, in direct address, and before tag questions.",
  "grammar/g5-titles": "Titles of works: quotation marks for songs and poems, italics for books, capitals in titles.", "grammar/g5-mix": "A mix of everything in grade 5 grammar: review.",
  "spell/g1-short-ai": "Spell short a and short i words.", "spell/g1-short-oue": "Spell short o, u and e words.", "spell/g1-ck-ll": "Spell words with ck, ll, ss, ff.",
  "spell/g1-sh-ch-th": "Spell words with digraphs sh, ch, th.", "spell/g1-blends-start": "Spell words with blends at the start.", "spell/g1-blends-end": "Spell words with blends at the end.",
  "spell/g1-s-es": "Spell plurals: add s or es.", "spell/g1-ing-ed": "Spell with suffixes -ing and -ed.",
  "spell/g2-magic-e": "Spell long vowel words with silent e.", "spell/g2-ai-ay": "Spell words with ai and ay.", "spell/g2-ee-ea": "Spell words with ee and ea.",
  "spell/g2-oa-ow": "Spell words with oa and ow.", "spell/g2-igh-y": "Spell words with igh and y.", "spell/g2-y-ee": "Spell words where y at the end says e.",
  "spell/g2-bossy-r": "Spell r-controlled vowel words: bossy r.", "spell/g2-oi-ou": "Spell words with oi, oy, ou, ow.", "spell/g2-tch-dge": "Spell words with tch and dge.",
  "spell/g3-drop-e": "Spelling rule: drop the silent e before adding -ing.", "spell/g3-double": "Spelling rule: double the last letter before adding -ing or -ed.",
  "spell/g3-y-to-i": "Spelling rule: change y to i before adding an ending.", "spell/g3-f-ves": "Spelling plurals: f changes to ves, like wolves.",
  "spell/g3-silent": "Spell words with silent letters: kn, wr, mb.", "spell/g3-endings": "Spell words ending in -tion, -ture, -le.", "spell/g3-abc": "Alphabetical order: ABC order.",
  "write/g1-complete": "Is it a whole sentence? Complete sentences.", "write/g1-build": "Build a sentence from words.", "write/g1-finish": "Finish the sentence: sentence completion.",
  "write/g1-type-words": "Typing: learn the keyboard, keys and letters.", "write/g1-describe": "Adjectives: add describing words to a sentence.",
  "write/g1-picture-story": "Write a sentence about a picture: picture prompts.", "write/g1-letter-parts": "Letter writing: greeting, body, closing, signature.",
  "write/g1-type-sentence": "Typing: type a whole sentence on the keyboard.", "write/g2-expand": "Expand sentences with more detail: who, what, where, when.",
  "write/g2-combine": "Combine two short sentences into one with and, but, because.", "write/g2-runons": "Run-on sentences: fix them.", "write/g2-fix-type": "Fix mistakes and type: proofreading.",
  "write/g2-bme": "Story structure: beginning, middle and end.", "write/g2-howto": "How-to writing: steps in order.", "write/g2-friendly-letter": "Letter writing: a friendly letter.",
  "write/g2-combine-type": "Typing: combine sentences and type them.", "write/g3-topic": "Paragraph: topic sentences, main idea.", "write/g3-belong": "Paragraph: sentences that stay on topic.",
  "write/g3-closing": "Paragraph: concluding sentence.", "write/g3-rewrite-runons": "Run-on sentences: fix and rewrite.", "write/g3-transitions": "Transition words: first, next, then, finally.",
  "write/g3-fact-opinion": "Fact and opinion.", "write/g3-para-order": "Put sentences in order to build a paragraph.", "write/g3-write-because": "Write opinion sentences with reasons: because.",
  "write/g3-write-sentence": "Write your own sentence: composition.", "write/g4-vivid": "Descriptive writing: vivid details, show don't tell.",
  "write/g4-summary": "Summarizing: retell the main points in a few sentences.", "write/g4-revise": "Revising and editing: proofreading your writing.",
  "write/g4-write-vivid": "Write with vivid detail: descriptive writing.", "write/g4-edit-summarize": "Editing and summarizing.",
  "write/g4-story-order": "Personal narrative: tell a story in order with time words first, next, then, last. Beginning, middle, end.", "write/g4-story-open": "Narrative writing: a good beginning and a good ending for a story.",
  "write/g4-opinion-reasons": "Opinion writing: an opinion and reasons that support it. Persuasive writing.", "write/g4-opinion-link": "Opinion writing: linking words because, also, so.",
  "write/g4-opinion-order": "Persuasive paragraph: opinion, first reason, second reason, closing. Opinion paragraph.", "write/g3-poem-rhyme": "Poetry: rhyming words and rhyme pairs.",
  "write/g4-poem-beats": "Poetry: count the beats in a word or line. Syllables, clapping.", "write/g4-poem-aabb": "Poetry: the rhyme pattern AABB. Rhyme scheme.",
  "write/g4-report-parts": "Book report: title, who, where, what happened, what I thought.", "write/g4-report-story": "Book report: fill in the parts from a short story. Characters, setting, retell.",
  "write/g4-proof-a": "Proofreading marks: capital letter, small letter, period, take out. Editing symbols.", "write/g4-proof-b": "Proofreading marks: comma, add a word, new paragraph, spelling. Editing symbols.",
  "write/g5-essay-intro": "Essay structure: introduction, body paragraphs, conclusion.", "write/g5-essay-order": "Organize an essay: put paragraphs in order.",
  "write/g5-evidence": "Opinion writing: support reasons with facts and evidence.", "write/g5-write-example": "Write an example that supports a reason: for example.",
  "write/g5-linking": "Linking words and phrases: in contrast, similarly, consequently, specifically, in addition.", "write/g5-hook": "Strong introductions: hook the reader.",
  "write/g5-dialogue": "Narrative writing: dialogue that shows feelings.", "write/g5-trim": "Concise writing: cut wordy phrases and repeats.",
  "write/g5-link-type": "Typing: join sentences with linking words and commas.",
  "snap/about-1": "Estimating: about how many in a jar? Make a good guess, about 5, 10 or 20.", "snap/about-2": "Estimating bigger jars: about 10, 20 or 30. Estimation.", "snap/about-3": "Estimating: a closer guess, about 5, 10, 15 or 20.",
  "regroup/est-round-10": "Rounding to the nearest ten. Estimation, round up or down.", "regroup/est-round-100": "Rounding to the nearest hundred. Estimation.", "regroup/est-sum": "Estimating sums and differences by rounding first. Estimation.", "regroup/est-any": "Rounding to any place (tens, hundreds, thousands) and estimating. Estimation.",
  "snap/count-5": "Counting objects up to 5. One-to-one counting.", "snap/snap-5": "Number bonds to 5: snap blocks together to make 5. Addition.", "snap/split-5": "Break 5 into two parts. Subtraction, number bonds.",
  "snap/count-10": "Counting objects up to 10.", "snap/snap-10": "Number bonds to 10: make 10. Addition.", "snap/split-10": "Break 10 into two parts. Subtraction, number bonds.",
  "snap/teens-count": "Counting objects 11 to 20: count to 20 with two ten-frames.", "snap/teens-ten": "Teen numbers: ten and some more, 11 to 19. Place value, kindergarten.", "snap/teens-match": "Match a numeral 11 to 20 with its name and its picture.",
  "snap/make-10": "Make 10: how many more fill the ten-frame. Number bonds to 10, kindergarten addition.", "snap/bridge-20": "Add past ten with two ten-frames: fill the first frame, then count on. Sums to 20, make a ten.",
  "snap/mix-10": "Number bonds to 10: adding and taking apart.", "snap/shapes-1": "Shapes: circle, square, triangle.", "snap/shapes-2": "Shapes: rectangle, oval, more shapes.",
  "snap/shapes-3": "Shapes in the real world.", "snap/colors-1": "Colors: finding and naming colors.", "snap/sort-color": "Sorting and classifying by color.",
  "snap/sort-shape": "Sorting and classifying by shape.", "snap/odd-one": "Sorting: which one is different? Odd one out.", "snap/pattern-ab": "Patterns: what comes next, AB patterns.",
  "snap/pattern-abb": "Patterns: longer repeating patterns.", "snap/pattern-abc": "Patterns: ABC patterns.", "snap/more-fewer": "Comparing: more and fewer, greater than.",
  "snap/more-same": "Comparing: more, fewer or the same, equal.", "snap/sizes": "Comparing sizes: big and small, large, tiny.",
  "doubles/g1-mirror-doubles": "Doubles facts: 1+1 to 10+10. Addition facts.", "doubles/g1-fair-halves": "Halves: split a number in two, half of. Division by 2.",
  "doubles/g1-near-doubles": "Near doubles: double plus one. Addition strategy.", "doubles/g1-double-detective": "Doubles: find the missing number in a double.",
  "doubles/g1-big-doubles": "Doubles of tens: 10+10 to 50+50.", "doubles/g1-skip-count": "Skip counting by 2s, 5s and 10s. Counting by twos, fives, tens.",
  "doubles/g2-equal-groups": "Multiplication: equal groups. Times tables introduction.", "doubles/g2-skip-count": "Skip counting: multiplication on a number line, times tables.",
  "doubles/g2-array-builder": "Multiplication: arrays, rows and columns.", "doubles/g2-double-double": "Multiplication: times 2 and times 4 facts, times tables.",
  "doubles/g2-ten-and-five": "Multiplication: times 10 and times 5 facts, times tables.", "doubles/g3-fair-share": "Division: sharing equally. Dividing.",
  "doubles/g2-meet-zero-one": "Multiplication: times 0 and times 1, zero property, identity. Times tables.",
  "doubles/g2-threes": "Multiplication: times 3 facts, double plus one more group. Times tables.",
  "doubles/g3-sixes": "Multiplication: times 6 facts, double the threes. Times tables.",
  "doubles/g3-sevens": "Multiplication: times 7 facts, break apart into 5 and 2. Times tables.",
  "doubles/g3-eights": "Multiplication: times 8 facts, double three times. Times tables.",
  "doubles/g3-nines": "Multiplication: times 9 facts, ten groups take one away. Times tables.",
  "doubles/g3-elevens-twelves": "Multiplication: times 11 and times 12 facts, ten groups plus more. Times tables to 12.",
  "doubles/g3-all-tables": "Multiplication: mixed times tables to 12 × 12, choose the strategy.",
  "doubles/g3-group-division": "Division: how many groups. Dividing.", "doubles/g3-fact-family": "Multiplication and division fact families.",
  "doubles/g3-missing-factor": "Multiplication: find the missing number, times tables.", "doubles/g3-master-mix": "Mixed practice: doubles, halves, multiplication and division.",
  "doubles/g4-times-tens": "Multiplying by multiples of 10 and 100: 4 × 30, 6 × 200. Multi-digit multiplication.",
  "doubles/g4-meet-area": "Area model multiplication: split a two-digit number by place value. Partial products.",
  "doubles/g4-area-hundreds": "Area model: multiply a three-digit number by a one-digit number. Partial products.",
  "doubles/g4-area-two": "Area model: multiply two two-digit numbers, 2-digit by 2-digit. Partial products.",
  "doubles/g4-meet-remainders": "Division with remainders: deal equally, the leftovers are the remainder.",
  "doubles/g4-leftover-stories": "Division word problems: interpret the remainder, round up or leftovers.",
  "doubles/g4-share-tens": "Long division by one digit with place value: share the tens, then the ones.",
  "doubles/g4-factor-pairs": "Factors and multiples: factor pairs, prime and composite numbers.",
  "doubles/g4-all-stars": "Mixed practice: grade 4 multiplication and division review.",
  "doubles/g5-meet-order": "Order of operations: parentheses, then times and divide, then plus and minus. Numerical expressions.",
  "doubles/g5-words-to-math": "Writing expressions from words: sum, difference, product, twice, half. Parentheses.",
  "doubles/g5-powers-of-ten": "Powers of 10: multiply and divide by 10, 100, 1000, exponents, place value patterns, decimals.",
  "doubles/g5-meet-stacked": "Standard algorithm multiplication: multi-digit, 2-digit by 2-digit, stacked.",
  "doubles/g5-two-digit-divisors": "Long division with two-digit divisors: partial quotients.",
  "doubles/g5-decimal-doubles": "Adding and halving decimals and money: tenths and hundredths. Decimal operations.",
  "doubles/g5-tenths-groups": "Multiplying decimals by whole numbers: groups of tenths and hundredths.",
  "doubles/g5-champion": "Mixed practice: grade 5 operations review, multiplication, division and decimals.",
  "regroup/1-add": "Addition with carrying: regrouping, trading 10 ones for a ten. Two-digit.", "regroup/1-sub": "Subtraction with borrowing: regrouping, trading a ten for ones. Two-digit.",
  "regroup/1-mix": "Addition and subtraction with carrying and borrowing: regrouping. Two-digit.", "regroup/2-add": "Addition with carrying: regrouping. Three-digit, place value.",
  "regroup/2-sub": "Subtraction with borrowing: regrouping. Three-digit, place value.", "regroup/2-mix": "Addition and subtraction with carrying and borrowing: regrouping. Three-digit.",
  "regroup/3-add": "Addition with carrying: regrouping. Four-digit, place value.", "regroup/3-sub": "Subtraction with borrowing: regrouping. Four-digit, place value.",
  "regroup/3-mix": "Addition and subtraction with carrying and borrowing: regrouping. Four-digit.",
  "fractions/g1-fair": "Fair shares: equal parts, are the pieces the same? Equal shares.", "fractions/g1-halves-fourths": "Halves, fourths and quarters of shapes.",
  "fractions/g2-parts": "Fractions: how many equal parts, thirds, fourths, halves.", "fractions/g2-shade": "Fractions: shade the parts, numerator and denominator.",
  "fractions/g3-meet": "Sixths and eighths: unit fractions.", "fractions/g3-name": "Name the fraction of a shape: numerator and denominator.",
  "fractions/g3-line": "Fractions on a number line.", "fractions/g3-equal": "Equivalent fractions: equal fractions.", "fractions/g3-compare": "Comparing fractions: greater than, less than, bigger and smaller.",
  "fractions/g3-whole": "A whole as a fraction: 4/4 = 1, the same top and bottom number.", "fractions/g4-halves-dec": "Fractions as decimals: 1/2 = 0.5, 1/4 = 0.25, 3/4 = 0.75.",
  "measure/k1-compare": "Measurement: compare length, height and weight. Longer, shorter, taller, heavier.", "measure/k1-coins-intro": "Money: penny, nickel, dime, quarter.",
  "measure/k1-coins-count": "Money: counting pennies, nickels and dimes. Coins.", "measure/k1-clock-intro": "Telling time: the clock, hour hand and minute hand.",
  "measure/k1-clock-half": "Telling time: hours and half hours, o'clock and half past.", "measure/k1-calendar-tally": "Calendar, days of the week, months, and tally marks.",
  "measure/g2-ruler-intro": "Measurement: how to read a ruler, inches and centimeters.", "measure/g2-ruler-measure": "Measurement: measure lengths with a ruler.",
  "measure/g2-coins-dollar": "Money: counting coins up to a dollar, cents.", "measure/g2-clock-5min": "Telling time to five minutes: analog clock, a.m. and p.m.",
  "measure/g2-graphs": "Graphs: picture graphs, bar graphs and data.", "measure/g2-units-intro": "Measurement units: feet, yards, meters. Length.",
  "measure/g2-estimate-unit": "Estimation: pick the right unit and tool to measure. Estimate length.", "measure/g3-exact-intro": "Telling time to the exact minute. Analog clock.",
  "measure/g3-elapsed-time": "Telling time and elapsed time: how long did it take, time intervals.", "measure/g3-money-change": "Money: dollars and cents, making change, counting back.",
  "measure/g3-quarter-lineplot": "Measure to the quarter inch and make line plots, data.", "measure/g3-liquid-mass-intro": "Measurement: liquid volume and mass, liters, grams, kilograms.",
  "measure/g3-pour-weigh": "Measurement word problems: liquid volume and mass.", "measure/g3-perimeter-intro": "Geometry: perimeter and area introduction.",
  "measure/g3-perimeter-area": "Geometry: perimeter and area of rectangles.", "measure/g4-convert-intro": "Measurement: unit conversion, converting units.",
  "measure/g4-convert-units": "Measurement: convert units of length, weight and time.", "measure/g4-schedules": "Telling time: schedules and elapsed time word problems.",
  "measure/g5-budget-change": "Money: prices, totals, budgets and change, decimals.", "measure/g5-frac-bridge": "Fractions: add and subtract fractions with unlike denominators.",
  "measure/g5-frac-lineplot": "Fractions: line plots with fractional measurements, data.",
  "maps/k1-position": "Position words: above, below, beside, left, right. Where is it?", "maps/k1-step-path": "Directions: follow steps on a grid, left right up down.",
  "maps/k1-sides-corners": "Geometry: shapes, sides and corners, vertices.", "maps/k1-symmetry-yesno": "Symmetry: do both halves match?", "maps/k1-find-landmark": "Maps: find places on a simple map.",
  "maps/g2-grid-address": "Maps: grid addresses, rows and columns, like B3.", "maps/g2-compass": "Maps: compass rose, north south east west.", "maps/g2-map-key": "Maps: map key, legend, scale and distance.",
  "maps/g2-polygons-intro": "Geometry: polygons, shapes with straight sides.", "maps/g2-polygons": "Geometry: name polygons, triangle, pentagon, hexagon, octagon.", "maps/g2-mirror-grid": "Symmetry: mirror image on a grid.",
  "maps/g3-lines-intro": "Geometry: points, lines, line segments and rays.", "maps/g3-lines": "Geometry: points, lines, rays, parallel and perpendicular.",
  "maps/g3-angles-intro": "Geometry: angles, right angle.", "maps/g3-angles": "Geometry: acute, right and obtuse angles.", "maps/g3-quadrilaterals-intro": "Geometry: quadrilaterals, four-sided shapes.",
  "maps/g3-quadrilaterals": "Geometry: square, rectangle, rhombus, trapezoid, parallelogram.", "maps/g3-symmetry-intro": "Symmetry: lines of symmetry.", "maps/g3-symmetry-lines": "Symmetry: find the lines of symmetry.",
  "maps/g4-coord-intro": "Graphing: the coordinate plane, x and y axis, ordered pairs.", "maps/g4-coord-read": "Graphing: read coordinates, ordered pairs (x, y).",
  "maps/g4-coord-plot": "Graphing: plot points on the coordinate plane, ordered pairs.", "maps/g4-angles-intro": "Geometry: the protractor and measuring angles in degrees.",
  "maps/g4-measure-angles": "Geometry: measure angles with a protractor, degrees.", "maps/g5-volume-intro": "Geometry: volume, unit cubes, how much fits inside.", "maps/g5-volume": "Geometry: volume of boxes and rectangular prisms, cubic units.",
};

/**
 * Parents' words → the words the games use. A trigger is one or more words (a phrase matches only as a phrase); a word matches
 * by prefix too ("multipl" finds multiplication). `to` are words that stage text contains.
 */
export const SYNONYMS = [
  { when: ["carry", "carrying", "carries", "borrow", "borrowing", "borrows", "trade", "trading", "regroup", "regrouping"], to: ["regroup", "regrouping", "trading", "carrying", "borrowing"] },
  { when: ["times table", "times tables", "timestables", "multiply", "multiplying", "multiplication", "times", "tables"], to: ["multiplication", "times"] },
  { when: ["divide", "dividing", "division", "divisor", "share equally", "sharing"], to: ["division", "dividing", "sharing"] },
  { when: ["add", "adding", "addition", "plus", "sum", "sums", "total"], to: ["addition", "add", "adding"] },
  { when: ["subtract", "subtracting", "subtraction", "minus", "take away", "difference"], to: ["subtraction", "subtract", "take", "borrowing"] },
  { when: ["math facts", "number bonds", "bonds"], to: ["bonds", "doubles", "addition", "snap"] },
  { when: ["telling time", "tell time", "time", "clock", "clocks", "hour", "hours", "minutes", "o'clock", "oclock", "elapsed", "analog", "watch the time"], to: ["clock", "telling", "elapsed"] },
  { when: ["money", "coins", "coin", "cents", "dollar", "dollars", "penny", "nickel", "dime", "quarter", "change", "price", "prices", "budget"], to: ["money", "coins", "dollars"] },
  { when: ["round", "rounding", "estimate", "estimating", "estimation"], to: ["rounding", "estimate", "estimation"] },
  { when: ["noun", "nouns", "verb", "verbs", "adjective", "adjectives", "adverb", "adverbs", "pronoun", "pronouns", "preposition", "prepositions", "conjunction", "conjunctions", "parts of speech"], to: ["montessori", "nouns", "verbs", "adjectives", "adverbs", "pronouns", "prepositions", "conjunctions", "speech"] },
  { when: ["punctuation", "punctuate", "comma", "commas", "period", "periods", "question mark", "exclamation", "apostrophe", "apostrophes", "quotation", "quotations", "quotes", "end marks"], to: ["punctuation", "commas", "marks", "apostrophe", "quotation"] },
  { when: ["capital", "capitals", "capitalize", "capitalization", "uppercase", "lowercase"], to: ["capital", "capitalization", "uppercase", "lowercase"] },
  { when: ["phonics", "decoding", "sound out", "sounding out"], to: ["phonics", "sounds", "blending", "vowels", "blends"] },
  { when: ["blend", "blends", "blending"], to: ["blends", "blending"] },
  { when: ["digraph", "digraphs"], to: ["digraphs", "sh", "ch", "th", "ck"] },
  { when: ["sight word", "sight words", "high frequency", "heart words"], to: ["sight"] },
  { when: ["short vowel", "short vowels", "cvc", "cvc words"], to: ["short", "cvc"] },
  { when: ["long vowel", "long vowels", "magic e", "silent e", "vowel teams"], to: ["long", "magic", "silent", "vowel"] },
  { when: ["abc", "alphabet", "letters", "letter names", "abcs"], to: ["alphabet", "letter", "letters", "abc"] },
  { when: ["rhyme", "rhymes", "rhyming"], to: ["rhyme", "rhymes", "rhyming"] },
  { when: ["syllable", "syllables"], to: ["syllables", "syllable", "chunks", "beats"] },
  { when: ["prefix", "prefixes", "suffix", "suffixes", "ending", "endings", "word parts"], to: ["prefixes", "suffixes", "endings", "suffix", "prefix"] },
  { when: ["fraction", "fractions", "half", "halves", "fourth", "fourths", "third", "thirds", "quarters", "eighths", "sixths", "numerator", "denominator"], to: ["fractions", "halves", "fourths", "fraction"] },
  { when: ["area", "perimeter"], to: ["perimeter", "area"] },
  { when: ["volume", "capacity", "cubes"], to: ["volume", "cube", "liquid"] },
  { when: ["graph", "graphs", "graphing", "chart", "charts", "data", "tally", "line plot", "bar graph"], to: ["graphs", "graph", "data", "plot", "plots", "tally"] },
  { when: ["coordinate", "coordinates", "ordered pairs", "x and y", "plot points"], to: ["coordinates", "coordinate", "plot", "ordered"] },
  { when: ["map", "maps", "compass", "directions", "grid", "grids", "north"], to: ["maps", "map", "compass", "grid", "directions"] },
  { when: ["geometry", "shape", "shapes", "polygon", "polygons", "triangle", "rectangle", "circle", "square", "quadrilateral", "angle", "angles", "protractor", "lines", "symmetry"], to: ["shapes", "geometry", "polygons", "angles", "symmetry", "quadrilaterals", "lines"] },
  { when: ["spell", "spelling", "spelled", "spell bee"], to: ["spell", "spelling"] },
  { when: ["write", "writing", "writes", "sentence", "sentences", "paragraph", "paragraphs", "essay", "story", "composition", "handwriting"], to: ["writing", "sentence", "sentences", "paragraph", "write"] },
  { when: ["typing", "type", "keyboard"], to: ["typing", "type", "keyboard"] },
  { when: ["letter writing", "friendly letter", "write a letter"], to: ["letter", "friendly", "greeting"] },
  { when: ["skip count", "skip counting", "count by", "counting by", "twos", "fives", "tens"], to: ["skip", "counting"] },
  { when: ["count", "counting", "numbers", "number sense", "one to one"], to: ["counting", "count", "numbers"] },
  { when: ["double", "doubles", "near doubles"], to: ["doubles", "double"] },
  { when: ["pattern", "patterns"], to: ["patterns", "pattern"] },
  { when: ["sort", "sorting", "classify", "classifying", "odd one out"], to: ["sorting", "sort", "odd", "classifying"] },
  { when: ["place value", "ones tens hundreds", "tens and ones", "hundreds", "thousands", "expanded form"], to: ["place", "value", "tens", "hundreds", "thousands", "regroup"] },
  { when: ["compare", "comparing", "bigger", "smaller", "greater", "less", "more", "fewer"], to: ["compare", "comparing", "more", "fewer", "bigger", "smaller"] },
  { when: ["measure", "measuring", "measurement", "length", "ruler", "inches", "centimeters", "convert", "conversion", "units", "weight", "mass"], to: ["measure", "measurement", "ruler", "length", "units", "convert", "mass"] },
  { when: ["calendar", "days of the week", "months", "weekdays"], to: ["calendar", "days", "months"] },
  { when: ["speech", "speech therapy", "pronunciation", "pronounce", "lisp", "talking", "articulation", "say sounds"], to: ["speech", "articulation", "pronunciation", "sounds"] },
  { when: ["song", "songs", "sing", "music", "hymn", "hymns", "rosary", "prayer", "prayers", "video", "videos"], to: ["songs", "sing", "music", "prayers", "videos"] },
  { when: ["reading", "read", "fluency", "reading comprehension"], to: ["reading", "phonics", "sentences"] },
];

/** Popular things to try when nothing matches. */
export const POPULAR = ["carrying and borrowing", "times tables", "telling time", "commas", "sight words", "fractions", "spelling", "money"];

const STOP = new Set(["a", "an", "the", "and", "of", "to", "for", "my", "how", "do", "does", "is", "in", "on", "with", "about", "skill", "skills", "practice", "help", "child", "kid", "kids", "learn", "learning", "game", "games", "need", "needs", "teach", "teaching", "lesson", "lessons", "worksheet", "worksheets", "level", "grade", "want", "can", "i"]);

export const norm = (s) => String(s ?? "").toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9']+/g, " ").replace(/'/g, "").trim();
const words = (s) => norm(s).split(" ").filter(Boolean);

/** Whole-word grade label for display: "PreK", "K", "Grade 3", "Grades 1–3". */
export function gradeText(labels) {
  const order = [...labels].sort((a, b) => GRADE_LABELS.indexOf(a) - GRADE_LABELS.indexOf(b));
  const nice = (g) => (/^\d$/.test(g) ? g : g);
  if (order.length === 1) return /^\d$/.test(order[0]) ? `Grade ${order[0]}` : order[0] === "K" ? "Kindergarten" : order[0];
  const first = order[0], last = order[order.length - 1];
  const plain = order.every((g) => /^\d$/.test(g)) && order.length === Number(last) - Number(first) + 1;
  return plain ? `Grades ${first}–${last}` : `${nice(first)}–${nice(last)}`;
}

const WATCH_SKIP_TAGS = /catholic-kids|^songs-by|^uncategorized$/;
/**
 * Watch & Sing: its lessons, songs, courses and albums, from the library the Watch app itself loads (/watch/data/library.json,
 * the Studio's live copy). Hidden items are left out, like the app does. Each links to the route that opens it.
 */
export function watchEntries(lib) {
  if (!lib || typeof lib !== "object") return [];
  const out = [];
  const ok = (x) => x && typeof x.id === "string" && /^[\w-]+$/.test(x.id) && typeof x.title === "string" && x.title && !x.hidden;
  const list = (a) => (Array.isArray(a) ? a.filter(ok) : []);
  const lessons = list(lib.lessons), songs = list(lib.songs);
  const lessonIds = new Set(lessons.map((l) => l.id)), songIds = new Set(songs.map((s) => s.id));
  const courseOf = new Map(), albumOf = new Map();
  for (const c of list(lib.courses)) for (const id of c.items ?? []) if (lessonIds.has(id) && !courseOf.has(id)) courseOf.set(id, c);
  for (const a of list(lib.albums)) for (const id of a.items ?? []) if (songIds.has(id) && !albumOf.has(id)) albumOf.set(id, a);
  const tagWords = (x) => (Array.isArray(x.tags) ? x.tags.filter((t) => typeof t === "string" && !WATCH_SKIP_TAGS.test(t)).join(" ").replace(/-/g, " ") : "");
  const credit = (x) => Object.values(x.credits ?? {}).flat().join(" ");
  const base = { app: "watch", appName: "Faith", grades: [], watch: true };
  const short = (t) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 110);
  for (const c of list(lib.courses).filter((c) => (c.items ?? []).some((id) => lessonIds.has(id)))) {
    const first = c.items.find((id) => lessonIds.has(id));
    out.push({ ...base, id: `course:${c.id}`, kind: "watch", emoji: "🎓", title: c.title, about: short(c.about) || "A course of video lessons, one after another.", label: "Faith · Course", href: `/faith/#/course/${c.id}`, firstLesson: first, extra: "course lessons videos" });
  }
  for (const l of lessons) {
    const c = courseOf.get(l.id);
    out.push({ ...base, id: `lesson:${l.id}`, kind: "watch", emoji: "🎬", title: l.title, about: short(l.about) || (c ? `Video lesson in the course ${c.title}.` : "Video lesson."), label: `Faith · Lesson${c ? ` · ${c.title}` : ""}`, href: c ? `/faith/#/course/${c.id}/${l.id}` : `/faith/#/lesson/${l.id}`, extra: `lesson video ${c?.title ?? ""} ${tagWords(l)} ${l.quiz?.length ? "quiz" : ""}` });
  }
  for (const s of songs) {
    const a = albumOf.get(s.id);
    out.push({ ...base, id: `song:${s.id}`, kind: "watch", emoji: "🎵", title: s.title, about: short(s.about) || (a ? `Song on the album ${a.title}.` : "Song to sing along with."), label: `Faith · Song${a ? ` · ${a.title}` : ""}`, href: a ? `/faith/#/album/${a.id}/${s.id}` : `/faith/#/song/${s.id}`, extra: `song sing music ${a?.title ?? ""} ${tagWords(s)} ${credit(s)}` });
  }
  for (const a of list(lib.albums).filter((a) => (a.items ?? []).some((id) => songIds.has(id)))) {
    out.push({ ...base, id: `album:${a.id}`, kind: "watch", emoji: "💿", title: a.title, about: "An album of songs that play one after another.", label: "Faith · Album", href: `/faith/#/album/${a.id}`, extra: "album songs music sing" });
  }
  return out;
}

/** The Sing page's songs (js/hymn-cards.js): each opens its sing-along. They show under the same filter as Watch's. */
export const singEntries = (cards) => (cards ?? []).map((h) => ({ app: "sing", appName: "Sing", grades: [], watch: true, id: `sing:${h.id}`, kind: "watch", emoji: "🎵", title: h.title,
  about: `${h.first}…`, label: "Sing · Sing-along", href: `/belltower/?from=sing#/songs/${h.id}`, extra: `song sing hymn music sing-along ${h.kind} ${h.seasons.join(" ")}` }));

/**
 * Build the index. modules = { app: { stagesFor } } (each app's js/today.js). Stages that appear in several grades (Measure's
 * K and 1, Maps' 4 and 5) are one entry with all their grades. Whole apps are added after the stages.
 */
export function buildIndex(modules, library = null, songs = []) {
  const out = [];
  const seen = new Map();
  for (const app of Object.keys(TODAY_APPS)) {
    const mod = modules[app];
    if (!mod) continue;
    const meta = TODAY_APPS[app];
    for (const grade of GRADE_LABELS) {
      let list = [];
      try { list = mod.stagesFor(grade) ?? []; } catch { list = []; }
      for (const s of list) {
        const key = `${app}/${s.id}`;
        if (seen.has(key)) { seen.get(key).grades.push(grade); continue; }
        const about = s.about || ABOUT[key] || "";
        const e = { app, id: s.id, kind: "stage", emoji: meta.emoji, appName: meta.name, title: s.title, about, grades: [grade], href: `/${app}/#/play/${s.id}`, order: out.length, extra: `${APP_WORDS[app] ?? ""} ${s.keywords ?? ""}` };
        seen.set(key, e);
        out.push(e);
      }
    }
  }
  for (const w of WHOLE_APPS) out.push({ app: w.app, id: "", kind: "app", emoji: w.emoji, appName: w.name, title: w.title, about: w.about, grades: [], href: w.path ?? `/${w.app}/`, order: out.length, extra: w.words });
  for (const e of [...watchEntries(library), ...singEntries(songs)]) out.push({ ...e, order: out.length });
  for (const e of out) {
    e.label ||= `${e.appName} · ${e.grades.length ? gradeText(e.grades) : "All ages"}`;
    e.gradeLabel = e.grades.length ? gradeText(e.grades) : "All ages";
    e.tokens = words(`${e.appName} ${e.title} ${e.about} ${e.extra} ${e.grades.map((g) => (/^\d$/.test(g) ? `grade ${g}` : g === "K" ? "kindergarten k" : g)).join(" ")}`);
    e.titleTokens = words(`${e.appName} ${e.title}`);
    e.set = new Set(e.tokens);
  }
  return out;
}

// ───────── matching ─────────
function within1(a, b) { // true when a and b differ by at most one edit (insert, delete, replace, or swap two letters)
  if (a === b) return true;
  const d = a.length - b.length;
  if (Math.abs(d) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (d === 0) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return d > 0 ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
/** How well does query word q match doc word w? 3 exact, 2 prefix (q ≥ 2 letters), 1 close spelling (q ≥ 4 letters), 0 no. */
export function wordScore(q, w) {
  if (q === w) return 3;
  if (q.length >= 2 && w.startsWith(q)) return 2;
  if (q.length >= 4 && w.length >= 4 && within1(q, w)) return 1;
  if (q.length >= 5 && w.length >= 5 && q.length > w.length && q.startsWith(w) && w.length >= q.length - 3) return 1.5; // "multiplying" ~ "multiply"
  return 0;
}
const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");

/** What each part of the query could mean: [{ alts: [word, …] }, …], multi-word triggers taking several words at once. */
export function expandQuery(query) {
  let ws = words(query);
  const parts = [];
  const phrases = [];
  for (const g of SYNONYMS) for (const t of g.when) if (t.includes(" ")) phrases.push([norm(t), g]);
  phrases.sort((a, b) => b[0].length - a[0].length);
  let i = 0;
  while (i < ws.length) {
    let hit = null;
    for (const [p, g] of phrases) {
      const pw = p.split(" ");
      if (pw.every((x, k) => ws[i + k] === x)) { hit = [pw.length, g]; break; }
    }
    if (hit) { parts.push({ alts: [...hit[1].to] }); i += hit[0]; continue; }
    const w = ws[i++];
    if (STOP.has(w) && ws.length > 1) continue;
    const alts = [w];
    for (const g of SYNONYMS) {
      if (g.when.some((t) => !t.includes(" ") && norm(t) === w || (w.length >= 4 && !t.includes(" ") && wordScore(w, norm(t)) >= 1.5))) alts.push(...g.to);
    }
    parts.push({ alts: [...new Set(alts)], word: w });
  }
  return parts;
}

/** Search the index: best first. Every part of the query must match something (its own words, or a synonym's). */
export function search(index, query, { grade = "" } = {}) {
  const parts = expandQuery(query);
  if (!parts.length) return [];
  const score = (e, p) => {
    let best = 0;
    p.alts.forEach((alt, k) => {
      const own = k === 0 && p.word ? 1 : 0.75; // the parent's own word counts a little more than its synonyms
      for (const w of e.tokens) {
        const s = wordScore(alt, w) || (alt.length >= 5 ? (wordScore(stem(alt), stem(w)) >= 3 ? 1.5 : 0) : 0);
        if (s) best = Math.max(best, s * own * (e.titleTokens.includes(w) ? 1.4 : 1));
      }
    });
    return best;
  };
  // a word that matches nothing anywhere ("teach", a typo too far gone) is ignored, as long as something else matches
  const alive = parts.filter((p) => { p.strong = index.some((e) => score(e, p) >= 1.5); return p.strong || index.some((e) => score(e, p)); }); // a close spelling only counts when nothing matches properly
  if (!alive.length) return [];
  const hits = [];
  for (const e of index) {
    if (grade === "watch") { if (e.app !== "watch") continue; }
    else if (grade && (e.kind === "watch" || (e.kind === "stage" && !e.grades.includes(grade)))) continue;
    let total = 0;
    let ok = true;
    for (const p of alive) {
      const best = score(e, p);
      if (best < (p.strong ? 1.5 : 0.01)) { ok = false; break; }
      total += best;
    }
    if (!ok) continue;
    if (e.kind === "app") total *= 0.85; // whole apps after the stages that fit equally well
    hits.push({ e, score: total });
  }
  hits.sort((a, b) => b.score - a.score || a.e.order - b.e.order);
  return hits.map((h) => h.e);
}
