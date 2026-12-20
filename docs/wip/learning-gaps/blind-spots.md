# Blind spots: lesson cards (redo of the Nov 30 audit, Dec 20, 2026)

**Status:** all 40 handled on the branch (Dec 20): 34 fixed, 2 were not real, 4 are word-list choices for him in the Studio ("for him", below). This list replaces the lost "batch 2".
**Next step:** he picks which to fix. The first 10 below matter most; most fixes are one line on a card or one reorder (ids stay, so saved progress is safe).

A **blind spot** = a level uses a word, symbol or idea nobody has taught yet (in that app, or the app below it).
Not repeated here: Letter Lane sentence words (is, I, see…), anything already in `math.md` / `reading.md`, `docs/wip/bug-sweep/`, "Explicitly Out" topics.

## The ten that matter most

| # | Where | Why it hurts |
|---|---|---|
| 1 | Letter Lane **k-blend, k-build** (K) | "Sound it out!" is asked in Short a/i/o, but Blend It! (which teaches it) comes after them |
| 2 | Grammar **g3-subject-verb** (3rd) | Says "subject" a year before 4th grade defines it |
| 3 | Fractions **g2-shade** (2nd) | Asks "type the top number and the bottom number"; nothing taught what they are |
| 4 | Fractions **g3-compare** (3rd) | Answer buttons are `<  =  >`; the card shows only `<` |
| 5 | Read Aloud **g1-ing-er, g1-ed** + Spelling **g1-ing-ed** (1st) | Words like *rained, reading, sleeping* use ai/ea/ee a grade before they are taught |
| 6 | Measure **g4-convert-units** | Card only says "bigger → smaller = multiply"; half the questions go the other way |
| 7 | Doubles **g4-factor-pairs** | Asks "prime or composite?"; *composite* is never explained |
| 8 | Regroup **5-meet** (decimals) | Trades tenths and hundredths; never says what the decimal point or a tenth is |
| 9 | Grammar **Grade 2 Sense** | Quizzes commas in lists and dates; those levels are in Grade 3 |
| 10 | Grammar **g4-homophones** | Card teaches their/there/they're; questions also ask your/you're, its/it's, to/too/two |

---

## PreK Math (`apps/snap`): 2

| Level (id, grade) | Not yet taught | Smallest fix | Fixed (Dec 20) |
|---|---|---|---|
| count/snap/split levels (`snap-5`…`mix-10`, PreK–K) | Number sentences `3 + 2 = 5` and `5 − 2 = 3` show under the blocks (setting is on by default); the cards never name `+`, `−`, `=` | Add a line to the snap and split cards: "+ means and, − means take away, = means makes" | ✓ snap, split, mix cards name + − = |
| `pattern-abb`, `pattern-abc` (PreK) | They share the AB card ("red, blue, red, blue"). Questions are ABB, AAB, ABC, AABB, and from question 5 both shape and color change | Add one longer example (red, blue, blue, red, blue…) to the card | ✓ own longer-pattern card for ABB/ABC |

Searched: all 23 level cards, `problems.js` and `prek.js`, 50 questions per level.

## Regroup! (`apps/regroup`): 5

| Level (id, grade) | Not yet taught | Smallest fix | Fixed (Dec 20) |
|---|---|---|---|
| `5-meet` (G5) | What the decimal point is, and what a tenth/hundredth is. "decimal point" first appears in `5-align`; tenths are explained only in Number Sense `sense-dec` and Fractions g4-tenths | Add a line to `5-meet`: "The dot is the decimal point. Ones are on its left; tenths, then hundredths on its right" | ✓ decimal point, tenth, hundredth added |
| `sense-2`, `sense-3`, `sense-4` (G1–3) | Questions ask "Which one is the expanded form?"; the card shows the idea but never names *expanded form* | Add "This is called expanded form" to the "Every digit has a place" card | ✓ card says "expanded form" |
| `sense-dec` (G5) | Asks "Which number is the same as 0.5?" (0.50); adding a zero is taught in the next level, `sense-dcmp` | Add one line about trailing zeros to `sense-dec`, or move `sense-dcmp` first | ✓ trailing-zero line on `sense-dec` |
| `1-warm`, `1-mix`, `1-missing` (G1) | Words *lane*, *sign* ("Look at the sign first!") and *digit* ("A digit is hiding") are used; `1-meet` never says lane, sign or digit | Add the three words to the `1-meet` card/voice | ✓ lane, digit, sign added to `1-meet` |
| `4-zeros` "Across the zeros" (G4) | The visible rule is the plain take-away card; the zero idea is only in the spoken paragraph | Put the "a zero has nothing to give" line in the rule text | ✓ zero line now in the visible rule |

Searched: `lessons.js`, `meet.js`, `estlessons.js`, `sense45.js`; Snap (feeder) for +, −, place words. Story problems **are** read aloud (`game.js` says the story): fine.

## Doubles (`apps/doubles`): 4

| Level (id, grade) | Not yet taught | Smallest fix | Fixed (Dec 20) |
|---|---|---|---|
| `g4-factor-pairs` (G4) | *Composite*. The card teaches prime only; questions ask "prime or composite?" | Add "A number that isn't prime (more than 1 rectangle) is composite" to the card | ✓ composite explained on the card |
| `g5-decimal-doubles` (G5) | Card covers tenths; questions use hundredths ($1.25, 1.25 + 1.25), dimes/pennies, and "half of 9" | Add one hundredths example (and "$ = dollars, dimes, pennies") to the card | ✓ hundredths, money pieces, odd half added |
| `g5-words-to-math` (G5) | Card covers translating words; questions also ask "How does 3 × (18 + 7) compare to 18 + 7? No need to solve it" ("3 times as big") | Add one "times as big / half as big" line to the card | ✓ "times as big / half as big" row added |
| `g4-area-hundreds` (G4) | Card says hundreds, tens, ones; questions go to 4 digits (2 × 1,234) with a thousands box | Add "…and thousands" and a 4-digit example | ✓ thousands box + 2 × 1,234 example |

Searched: all 33 level cards (`lessonIntroFor`, `upperIntro`) and ~40 questions per level. Times tables 6–9 etc. are in `math.md`, not repeated.

## Fraction Feast (`apps/fractions`): 5

| Level (id, grade) | Not yet taught | Smallest fix | Fixed (Dec 20) |
|---|---|---|---|
| `g2-shade` (G2) | Fraction writing: "type the top number and the bottom number". First explained in `g3-name`/`g3-meet`; only a hint after a miss before that | Add to the card: "We write two thirds as 2/3: top = parts shaded, bottom = all equal parts" | ✓ top/bottom number taught, 2/3 shown |
| `g3-compare` (G3) | `>` and `=` as buttons (the card shows `<` only; the voice says "less than"). Regroup teaches the signs only in G4 | Add to the card: "< less than, > greater than, = same; the open side faces the bigger one" | ✓ all three signs + open side |
| `g4-equiv` (G4) | "Make it simpler: 4/6 = ?/3" needs *divide* top and bottom; the card only multiplies | Add "or divide both by the same number" to the card | ✓ divide to simplify added (4/6 = 2/3) |
| `g4-addsub` (G4) | Answers can be more than one whole (6/8 + 6/8 = 12/8, said to be "more than 1 whole") before `g4-mixed` teaches fractions over 1 | Add one line + example ("12/8 is more than 1 whole") or move `g4-mixed` first | ✓ "12/8 is more than 1 whole" line |
| `g4-compare` (G4) | "What common bottom number could 1/5 and 1/6 both use?": the card says "same bottom number" but not how to find one (only the hint, "count by the bigger one") | Add "count by the bigger bottom number until the other fits" to the card | ✓ how to find a same bottom number |

Searched: all 37 levels' cards (`lessons.js`, `lessons45.js`), 6 rounds per level; the whole app for "numerator/top number", `<`, `>`, "improper". Decimals-from-fractions (½ = 0.5) is in `math.md`.

## Measurement, Time & Money (`apps/measure`): 3

| Level (id, grade) | Not yet taught | Smallest fix | Fixed (Dec 20) |
|---|---|---|---|
| `g4-convert-units` (G4–5) | Going from small to big (2,000 mL → L, divide). Card: "larger unit to smaller unit… multiply" only | Add "Small → big: divide" to the teach line | ✓ divide direction on both convert cards |
| `g4-schedules` (G4–5) | Asks "total elapsed time" and "how long does it last?"; G3 only asks "when does it end?". *Elapsed* is never explained | Add "Elapsed time = how long from start to end" and one example to the card | ✓ elapsed time defined + example |
| `k1-clock-intro` (K–1) | Two of its six cards are *Quarter past 10 (10:15)* and *4:45*; the level only asks o'clock and half past, and "quarter past/to" is never taught in G2–3 | Drop the two cards (or add "quarter past = :15" to `g2-clock-5min`) | ✓ two cards swapped for :00/:30 ones |

Searched: all 27 `LEVELS` (`teach`, `introCards`), 7 question kinds per level; "quarter past/to", "elapsed", "divide". Already in `math.md` (not repeated): missing Meet intros for graphs, money change, line plots, a.m./p.m.

## Maps, Grids & Geometry (`apps/maps`): 4

| Level (id, grade) | Not yet taught | Smallest fix | Fixed (Dec 20) |
|---|---|---|---|
| `k1-sides-corners` (K–1) | Names *pentagon, hexagon, octagon* ("How many corners does this pentagon have?"); only "Hexagon: 6" is in the example. All eight names are taught in G2 `g2-polygons-intro` | Add the three names with a picture to the card, or say "this 5-sided shape" | ✓ pentagon, hexagon, octagon named |
| `g3-angles-intro`, `g3-angles`, `g3-lines` (G3) | `90°`, `< 90°`, `> 90°`: the degree sign and the signs `<` `>` are used; *degrees* is first explained in `g4-angles-intro` | Add "° means degrees: a square corner is 90°" and "< smaller, > bigger" to `g3-angles-intro` | ✓ degrees + < > on lines and angles intros |
| `g3-symmetry-lines` (G3) | *Regular* ("How many lines of symmetry does this regular pentagon have?"); defined only in a hint | Add "regular = all sides and angles equal" to `g3-symmetry-intro` | ✓ "regular" defined on the intro card |
| `g2-mirror-grid` (G2) | *Reflect / reflection* ("Reflect the colored tiles"); the word is never explained, only the hint ("near squares stay near") | Add "A reflection is the mirror picture" to the card | ✓ "reflection" defined on the card |

Searched: all 29 levels' `teach`/`introCards` and 7 questions per level; K–1 Snap for shape names (only circle, square, triangle, rectangle, star, heart, oval, diamond there).

## Letter Lane (`apps/letters`, PreK–K): 3 (sentence words skipped)

| Level (id, grade) | Not yet taught | Smallest fix |
|---|---|---|
| **✓ Blend/Build now first in K (before Short a)** `k-blend` "Blend It!", `k-build` "Build It!" (K) | Menu order is Short a, Short i, Short o, **then** Blend It!, Build It! But Short a already says "Sound out each word" and asks "Sound it out!". Blending is taught after it is used | Move `k-blend` (and `k-build`) before `k-short-a` (order only, ids stay) |
| **for him: swap *chick* in Studio (word list)** `k-ck` (K) | Practice word *chick* (ch) comes before `k-sh-ch-th` | Swap *chick* for another -ck word (e.g. *neck*) |
| **not real: card, 10 words, sentences all show "he runs"** `k-plural-s` (K) | One card, two ideas: -s for more than one (cats) and -s on a verb (he runs). The second has no example question | Split the verb "he runs" into its own later card, or drop it |

Searched: all 21 levels' cards and 6 seeds of questions; every picture word's letters against the sounds taught before it (script). "ll/ss/ff", vowels vs consonants are already in `reading.md`.

## Read Aloud (`apps/read`, 1st–5th): 2

| Level (id, grade) | Not yet taught | Smallest fix |
|---|---|---|
| **for him: swap words in Studio** `g1-ing-er`, `g1-ed` (1st) | Practice words with vowel teams taught in 2nd: *rained, mailed, painted* (ai), *reading, sleeping, teacher* (ea, ee), *playing, played* (ay), *cooked* (oo, 3rd) | Use short-vowel words only (jumped, helped, picking, singing), or move both after `g2-ai-ee` |
| **not real: card names both with examples; *neatly* goes with the list above** `g1-es-ly` (1st) | Two ideas in one card: plural -es and the -ly ending (words like *neatly* also use ea) | Split into two cards ("-es" first, "-ly" after) |

Searched: all 32 levels' cards; every picture and extra word's chunks against the chunks taught earlier in menu order (script `dec.mjs`). Sentences were not decodability-checked (see below). Same words are shared with Letter Lane's copy, so one fix covers both.

## Grammar! (`apps/grammar`): 5

| Level (id, grade) | Not yet taught | Smallest fix |
|---|---|---|
| **✓ card says what subject, present tense mean** `g3-subject-verb` (G3) | *Subject* ("One subject → verb with -s") and *present tense*. `g4-subject-intro` defines subject a grade later | Add "the subject is who or what the sentence is about" to the card, or move the intro before it |
| **✓ comma questions out; is/are, complete sentence in** Grade 2 Sense (`sense-g2`) | Quizzes commas in a list and in dates. Those levels (`g2-commas-series`, `g2-commas-dates`) sit in the Grade 3 world, so Grade 2 never met them | Take those two questions out of Grade 2 Sense (or move the levels to Grade 2) |
| **✓ card covers your/you're, its/it's, to/too/two** `g4-homophones` (G4) | Card text only shows their/there/they're. Questions also ask your/you're, its/it's, and **to/too/two** (meanings only in the spoken line "work the same way") | Add one line each to the card: your/you're, its/it's, to (toward) / too (also) / two (2) |
| **✓ hints say "beginning part"** `g3-commas-intro` (G3) | The hint says "Put a comma after the introductory clause" (card says "beginning part"; *clause* is never taught) | Reword the hint to "the beginning part" |
| **✓ card says "capital = big letter"; a/an names consonants** `g1-order-simple`, `g1-a-an` (G1) | `g1-order-simple` (the 2nd level) says "capital word"; capitals are explained in the next level, `g1-cap-start`. `g1-a-an` hint says "consonant sound"; the card lists vowels but never names consonants | Move `g1-cap-start` first; add "other letters are consonants" to the a/an card |

Searched: all 58 levels' cards (`lessonIntroFor`) and 4+ question kinds each; the Sense banks; Writing and Spelling for where "subject", "clause", "vowel/consonant" are taught.

## Spelling (`apps/spell`): 2

| Level (id, grade) | Not yet taught | Smallest fix |
|---|---|---|
| **for him: swap words in Studio** `g1-ing-ed` (1st) | The child must spell *reading, sleeping, rained, cleaned, cooked* (ea, ee, ai, oo) a grade before `g2-ai-ay`, `g2-ee-ea` | Use short-vowel words (jumped, kicked, singing, fishing), or move after the vowel-team levels |
| **✓ vowels/consonants defined on g3-y-to-i card** `g3-y-to-i`, `g4-suffix` (3rd, 4th) | Cards say "Consonant + y?… A vowel + y keeps the y". *Vowel* and *consonant* are never defined in Spelling (`g1-ck-ll` also says "short vowel") | Add "vowels: a e i o u; consonants: all the other letters" to `g3-y-to-i` |

Searched: all 40 levels' teach lines, the 1st-grade word lists, and `-ing/-ed` words; the Grammar a/an card for where "vowel" is defined (only there, as a list). The `question`/-sion rule clash is in the bug sweep.

## Writing Skills (`apps/write`): 5

| Level (id, grade) | Not yet taught | Smallest fix |
|---|---|---|
| **✓ expand card defines run-on, fragment (combine never used them: not real)** `g2-expand`, `g2-combine` (2nd) | Both say "run-on" (and hints say "fragment"); `g2-runons`, the 3rd level in order, is where run-ons are taught | Move `g2-runons` before them, or add "A run-on = two sentences stuck together" to `g2-expand` |
| **✓ revise card defines fragment, run-on, comma splice, subject** `g4-revise`, `g4-edit-summarize` (4th) | Hints use *comma splice* and "add the missing subject"; neither is taught in Writing (subject is Grammar G4 only; *fragment* is Grammar G2 only) | Add a one-line list to the `g4-revise` card: fragment, run-on, comma splice |
| **✓ g1-complete card: naming part = who/what, action part = what happened** `g1-build`, `g1-finish` (1st) | "Pick the naming part… action part": the words *naming part/action part* are never connected to "who or what / what happened" taught in `g1-complete` | Say "naming part = who or what; action part = what happened" in `g1-complete` |
| **✓ card: comma in lists, apostrophe** `g2-fix-type` (2nd) | Asks to fix apostrophes and commas in a list; those are taught only in Grammar (G2 contractions, G3 lists), nothing in Writing | Add one line to the card ("a comma goes between list items; an apostrophe replaces missing letters") |
| **✓ card: narrator = voice telling the story** `g5-dialogue` (5th) | *Narrator* ("the narrator doesn't have to tell") | Add "the narrator = the voice telling the story" to the card |

Searched: all 39 levels' `teach`/`say`/hints; Grammar for where run-on, fragment, subject, comma splice are taught.

---

## Looks fine

- **Doubles G1–G3 cards** (mirror doubles through master mix): every new symbol (×, ÷, product, factor) is named on its card before use.
- **Regroup rounding** (`est-round-10`, `est-round-100`, `est-sum`, `est-any`): "Meet Rounding" teaches ≈, round up/down; stories in all `*-word` stages are read aloud.
- **Regroup Number Sense G4–5** (`sense-6`, `sense-cmp`, `sense-x10`, `sense-tenth`): each has its own "Meet" card that covers its questions (only "greatest/least" wording is light).
- **Measure bridge levels from batch 1** (exact minutes, units, perimeter/area, fractions on a line): cards match the questions.
- **Maps** coordinates, volume, chance, polygons, lines and angles Meet cards (apart from the four rows).
- **Grammar** Montessori levels, Irregular Verbs, G4 relative/adj-adv/progressive, G5 levels: card covers the questions.
- **Read Aloud** 3rd–5th (syllables, prefixes, suffixes, roots, word cousins): every word part is named on its card.
- **Spelling** 2nd, 4th–5th levels and My Words: cards cover the questions.

## How I checked / not checked

- Loaded each app's own level tables and card builders in Node (`lessonIntroFor`, `introFor`, `LESSONS`, `LEVELS`, `STAGES`, `PATTERNS`) and generated 6–8 seeds of questions per level (about 50 per level); read prompt, hint and card side by side, in menu / grade order. Scripts are in the scratchpad, not the repo.
- For "taught earlier?" I searched the whole app and the app below it (PreK Math → Regroup; Letter Lane → Read Aloud; Grammar ↔ Spelling ↔ Writing) for the word under other names.
- Reading words: a script compared each Letter Lane / Read Aloud picture and extra word's letter-chunks with the chunks taught before that level.
- Kid-facing read-aloud: confirmed for Regroup stories, Doubles (`questionVoice`), Fractions, Measure and Maps prompts (each shown with a spoken line). Not confirmed question by question in Write, Grammar and Spelling.
- **Not checked:** playing any app; the Studio's live Letter Lane / Read Aloud lessons (only the repo copy); Read Aloud and Letter Lane **sentences** (words can be tapped to hear them, so I did not count them); Spell 1st–3rd words that have no sentences; Articulate (not on the kit); pictures, animations and DOM views; whether every hint is arithmetically right (the bug sweep did that).
- Already-listed gaps (`math.md`, `reading.md`) were left out. Where a blind spot sits next to one (for example Regroup decimals and the missing PreK-to-20), only the card-level part is here.

## Reading & writing apps: what is left for him (word lists are his, in the Studio)

- **Read Aloud `g1-ing-er`, `g1-ed`** and **Spelling `g1-ing-ed`**: words *reading, sleeping, teacher, eating, playing, played, rained, mailed, cleaned, cooked* use vowel teams taught in 2nd grade or later. Swap them for short-vowel words (jumped, helped, kicked, picking, singing, fishing), or accept that children tap to hear them.
- **Letter Lane `k-ck`**: *chick* (ch) comes a lesson before `k-sh-ch-th`. Swap for *neck*, or move ck after sh ch th in the Studio.
- **Read Aloud `g1-es-ly`**: *neatly* uses ea (2nd grade).
