# Reading & Writing apps: plan vs. what is built (audit, Dec 20, 2026)

Plan = `ROADMAP.md` (Next up, Next apps, workbook ideas, "Curriculum essentials"). Levels were read by importing each app's own tables in Node.
**BUILT** = a level does it · **PARTLY** = some of it · **NOT BUILT** = searched the app (and others) under other names, not there.
"Explicitly Out" items are not judged. Articulate skipped (keep as-is).
**Letter Lane + Read Aloud: this is the repo copy of the lessons** (`phonics.js`, `reading.js`). The live lessons come from the Studio and may differ.
Letter Lane shows internal grades 1–2 (PreK, K); Read Aloud shows 3–7 (1st–5th) (`grades.js`). All levels appear on each home menu; nothing hidden or unreachable.

---
## 1. Letter Lane (`apps/letters`, PreK–K): 21 levels
- **PreK L1 (5):** p-letters-1..4 (26 letters + sounds, 4 groups) · k-big-little
- **PreK L2 (3):** p-first-sounds · p-rhymes · p-beats (syllable clapping)
- **K L1 (6):** k-sight (the, a) · k-short-a · k-short-i · k-short-o · k-blend · k-build
- **K L2 (7):** k-short-u · k-short-e · k-ck · k-sh-ch-th · k-compound · k-plural-s · k-sentences

| Planned item | Status | Where / what's missing |
|---|---|---|
| Sight / heart words | PARTLY | k-sight teaches only **the** and **a**. Every other little word (is, I, see, my…) is never taught (see sentence check below). Read Together has 136 heart words, but that's a parent page |
| Ending & middle sounds | NOT BUILT | p-first-sounds is first sounds only. Only the letter **x** is asked "ends with" |
| Swap-a-Sound | NOT BUILT | no question swaps a sound |
| Confused letters b/d, p/q | NOT BUILT | none |
| Vowels vs consonants | NOT BUILT | none |
| wh / qu / x | PARTLY | x and q are in the letter groups. No wh or qu words/lesson (sounds exist in `CHUNK_SOUNDS`, unused) |
| -ff / -ll / -ss / -zz | NOT BUILT here | only a few words (hill, shell) inside other lessons. Spelling has it (g1-ck-ll). No -zz anywhere |
| Letter tracing ("next") | NOT BUILT | only a hint "trace in the air" |
| Rhymes, beats, big/little, blend/build, -ck, sh ch th, compound, -s | BUILT | levels above |
| **Short-i / short-o sentences use untaught words** (batch 2) | **NOT FIXED** | see sentence check |

**Sentence check (K, in menu order; allowed = words of lessons so far + the, a).** Words a child can't yet decode:
- **k-short-i:** *is* (s says z), *I*, *see*, *on* (short o comes next). "The pig **is** big." "**I see** a fin." "**I** am six." "Sit **on** the hill."
- **k-short-o:** *is* ("The pot is hot", "The ox is big"), *has* ("Mom **has** a mop"; s says z). (hot, can, Mom are fine.)
- Same problem later: short-u *is, I, to*; short-e *is, I, have, see, fast* (blend st); ck *quack* (qu), *my*, *is*; sh-ch-th *I, see, is*; compound *I, see, for, my, has, ate*; plural-s *Two*; k-sentences *is*.
- Only short a is clean (and its test checks only short a: `reading.test.js`). Fix = teach a few heart words (I, is, see, has, my, to…) or reword. Short-a "Pam/had/can" are fine.

---
## 2. Read Aloud (`apps/read`, 1st–5th): 32 levels
- **1st (6):** L1 g1-blends-start, g1-blends-end · L2 g1-two-syllables, g1-ing-er, g1-ed, g1-es-ly
- **2nd (9):** L1 g1-magic-e, g2-ai-ee, g2-oa-ow-igh, g2-y · L2 g2-r-vowels, g2-oi-ou, g2-soft-cg, g3-silent (kn wr mb), g2-tch-dge
- **3rd (5):** L1 g3-syllables, g3-oo-ew (oo ew ue au aw), g3-prefixes (un re dis pre) · L2 g3-endings (-tion -ture -le), g3-suffixes (-ful -less -ness)
- **4th (6):** L1 g4-meet-syllables (open/closed), g4-ph-gh, g4-tricky-teams (ea ie ei) · L2 g4-meet-number-prefixes (uni bi tri oct cent), g4-prefixes (mis non over under sub), g4-who-does-it (-er -or -ist)
- **5th (6):** L1 g5-meet-greek-roots, g5-latin-roots, g5-more-roots · L2 g5-sion-sure, g5-ous-able, g5-meet-word-cousins

Every level asks the same 8 kinds: sound it out, find the word, spell it, read a sentence, pick the sentence.

| Planned item | Status | Where / what's missing |
|---|---|---|
| Sight / heart words (G1–2) | NOT BUILT here | the code for it (`sight`) is only reachable in Letter Lane (the, a). **Built in the hub's Read Together** instead: 136 heart words over 9 levels (`fluency-words.js` HEARTS) |
| Open vs closed syllables | PARTLY | g4-meet-syllables (open/closed) is at **4th**, not G1–3. Only those two of the 6 syllable types |
| Short stories + comprehension (4–6 per grade; sequence, main idea, cause/effect, inference; G4–5 theme/POV) | NOT BUILT here | Read Aloud has only 1–2 sentence readings. **Read Together** has 177 readings (9 levels, K–5, ~20 each), but no scored questions: only 10 readings (levels 8–9) have 2 "talk it over" questions for the parent, not labelled by skill |
| Word Meaning: affix meanings | PARTLY | meanings are on the cards (un, re, dis, pre, -ful, -less, mis, uni…, roots, -ous/-able), but no question asks "what does it mean?": questions test sounding and spelling |
| Word Meaning: synonyms/antonyms, context clues, similes/idioms | NOT BUILT | none in any of the 5 apps |
| Greek/Latin roots (G4–5) | BUILT | g5-meet-greek-roots, g5-latin-roots, g5-more-roots |
| Say it out loud checks | NOT BUILT | no speech route in the app's worker (backburner) |
| Syllable types, ph/gh, prefixes, roots, word cousins (Dec 6 "draft PR") | BUILT | 4th–5th levels above are in the repo |
| 1st–3rd phonics (blends, endings, vowel teams, bossy r, oi/ou, soft c/g, silent, tch/dge, -tion…) | BUILT | levels above |

---
## 3. Grammar! (`apps/grammar`, 1st–5th): 58 levels + Grammar Sense rounds for each grade
- **G1 (13):** montessori-colors, order-simple, cap-start, spacing, end-marks, cap-names, montessori nouns/verbs/adj, plurals, a-an, i-me, mix
- **G2 (14):** montessori-colors, order-medium, proper-nouns, contractions, montessori pronouns/adverbs, irregular-intro, past-verbs, irregular-plurals, complete-sentence, is-are, has-have, see-run, mix
- **G3 (14):** montessori-colors, order-complex, quotations, possessives, montessori prepositions/conjunctions, subject-verb, comparatives, commas-series, commas-dates, commas-address, commas-intro, montessori-analysis, mix (two comma levels carry `g2-` ids)
- **G4 (9):** subject-intro, run-ons, compound (and/but/so/or), prepositional, progressive-intro (helping verbs -ing), relative (who/which/whose/where), homophones (their/there/they're, your/you're, its/it's, to/too/two), adj-adv, mix
- **G5 (8):** perfect-intro, tense-shift, complex (because/although/unless), correlative, reflexive, commas, titles, mix

| Planned item | Status | Where / what's missing |
|---|---|---|
| **Proofreading marks** (editor level; "next up") | NOT BUILT | no editor-mark level. `marks.js` only colours commas |
| Usage pairs (a/an, I/me, is/are, has/have, saw/ran) | BUILT | g1-a-an, g1-i-me, g2-is-are, g2-has-have, g2-see-run |
| 4 sentence types | PARTLY | g1-end-marks (. ? !) covers telling/asking/exclaiming; commands never named |
| Subject & predicate | BUILT | g4-subject-intro (planned for lower grades; built at 4th) |
| Run-ons; and/but joining | BUILT | g4-run-ons, g4-compound (Writing also has g2-runons) |
| Helping verbs; future tense | PARTLY | g4-progressive-intro, g5-perfect-intro ("will be/will have"). No stand-alone future tense; no modal verbs (can/could/should) |
| Verbs that don't show action (am/is/are) | PARTLY | is/are/was/were as usage only (g2-is-are). "Linking verb" never taught |
| -ed/-ing spelling changes (hop→hopped) | NOT BUILT here | built in Spelling (g3-double, g3-drop-e) |
| Irregular verbs | BUILT | g2-irregular-intro, g2-past-verbs |
| Mechanics: places/days/months/holidays | BUILT | g2-proper-nouns |
| Mechanics: titles of respect (Mr., Dr., Fr., Sr.), abbreviations, initials | PARTLY | Mr./Mrs./Dr. appear only inside capital-letter sentences. No abbreviation/initials level (roadmap lists "abbreviations, modal verbs" as still to add) |
| Mechanics: commas in dates/places; apostrophes; book/song titles | BUILT | g2-commas-dates, g3-commas-address, g2-contractions, g3-possessives, g5-titles |
| Confused words (to/too/two, there/their/they're…) | BUILT | g4-homophones |
| Reflexive/relative pronouns, adj vs adv, prepositional | BUILT | g5-reflexive, g4-relative, g4-adj-adv, g4-prepositional |
| Words: rhyming, synonyms/antonyms, homographs, compound words | NOT BUILT here | rhymes and compound words are in Letter Lane; no synonyms, antonyms or homographs in any app |
| Research skills: ABC order, guide words | BUILT in Spelling | g3-abc, g4-meet-guide, g5-guide |
| Research: parts of a book; fact or fantasy | NOT BUILT | none (fact vs opinion is in Writing) |
| Beginning sentences in different ways | NOT BUILT | none in Grammar or Writing |

---
## 4. Spelling (`apps/spell`, 1st–5th): 40 levels + My Words
- **1st (8):** L1 g1-short-ai, g1-short-oue, g1-ck-ll (ck ll ss ff), g1-sh-ch-th · L2 g1-blends-start, g1-blends-end, g1-s-es, g1-ing-ed
- **2nd (9):** L1 g2-magic-e, g2-ai-ay, g2-ee-ea, g2-oa-ow · L2 g2-igh-y, g2-y-ee, g2-bossy-r, g2-oi-ou, g2-tch-dge
- **3rd (7):** L1 g3-drop-e, g3-double, g3-y-to-i, g3-f-ves · L2 g3-silent, g3-endings (-tion -ture -le), g3-abc
- **4th (8):** L1 g4-oo-ew, g4-au-aw, g4-soft-cg, g4-ph-gh · L2 g4-meet-prefix, g4-suffix (-ful -less -ness -ly), g4-meet-homophones, g4-meet-guide
- **5th (8):** L1 g5-ie-ei, g5-double, g5-able-ible, g5-sion-tion · L2 g5-meet-roots, g5-homophones, g5-guide, g5-silent

| Planned item | Status | Where / what's missing |
|---|---|---|
| Hear, pick of 3, fill missing part, build from tiles | BUILT | question mix in `makeLevel` |
| Phonics order, suffix rules (drop e, double, y→i, f→ves), silent letters, ABC order | BUILT | levels above |
| My Words (parent's weekly list) | BUILT | home card + "Change my words" |
| 4th–5th: prefixes, suffixes, homophones, guide words, roots, i before e, -able/-ible, -sion/-tion | BUILT | levels above |
| Sentences for the words | PARTLY | 4th–5th words all have a sentence (209 of 209). **1st–3rd: none (0 of 250)**: roadmap "next" |
| Recorded word lists ("next") | NOT BUILT | recordings are letter sounds only (`clips.js`), not whole words |
| there/their, to/too, your/you're, its/it's | BUILT elsewhere | by design in Grammar (g4-homophones) |

---
## 5. Writing Skills (`apps/write`, 1st–5th): 39 levels (11 are ⌨️ Write typing levels)
- **1st (8):** g1-complete, g1-build, g1-finish, g1-type-words ⌨ · g1-describe, g1-picture-story, g1-letter-parts, g1-type-sentence ⌨
- **2nd (8):** g2-expand, g2-combine, g2-runons, g2-fix-type ⌨ · g2-bme, g2-howto, g2-friendly-letter (envelope too), g2-combine-type ⌨
- **3rd (9):** g3-topic, g3-belong, g3-closing, g3-rewrite-runons ⌨ · g3-transitions, g3-fact-opinion, g3-para-order, g3-write-because ⌨, g3-write-sentence ⌨
- **4th (5):** g4-vivid, g4-summary, g4-revise · g4-write-vivid ⌨, g4-edit-summarize ⌨
- **5th (9):** g5-essay-intro, g5-essay-order, g5-evidence, g5-write-example ⌨ · g5-linking, g5-hook, g5-dialogue, g5-trim, g5-link-type ⌨

| Planned item | Status | Where / what's missing |
|---|---|---|
| G1: sentence, picture sentence, finish/build, letter | BUILT | g1 levels |
| G1: "words" unit | PARTLY | only typing words (g1-type-words) |
| G1: writing a paragraph | NOT BUILT | first paragraph work is 2nd–3rd |
| G2: friendly letter + envelope; story beginning/middle/end; how-to | BUILT | g2-friendly-letter, g2-bme, g2-howto |
| G2: personal story | NOT BUILT | none |
| G2: paragraph that describes | PARTLY | g1-describe adds describing words; no describing paragraph |
| G3: main idea + details, order in paragraph | BUILT | g3-topic, g3-belong, g3-closing, g3-para-order |
| G3: info paragraph | PARTLY | topic/closing pieces only, no whole info paragraph |
| G3: personal narrative, poem, book report, persuading paragraph | NOT BUILT | none (fact vs opinion + "Because tells why" is the nearest to persuading) |
| Transitions, fact vs opinion, show-don't-tell, summaries, editing | BUILT | g3-transitions, g3-fact-opinion, g4-vivid, g4-summary, g4-revise |
| Typing (QWERTY ⌨), checklist writing | BUILT | 11 ⌨ levels; Writer's Checklist (`writing-check.js`) |
| G5 essay, evidence, linking, hooks, dialogue, trimming | BUILT | g5 levels |
| Proofread with Grammar's marks | NOT BUILT | marks don't exist (see Grammar) |
| Faith touches (thank-you letter, saint stories) | BUILT | thank-you letter, saint mentions in data |

---
## Levels per grade
| App | PreK | K | 1st | 2nd | 3rd | 4th | 5th |
|---|---|---|---|---|---|---|---|
| Letter Lane | 8 | 13 | – | – | – | – | – |
| Read Aloud | – | – | 6 | 9 | 5 | 6 | 6 |
| Grammar! | – | – | 13 | 14 | 14 | 9 | 8 |
| Spelling | – | – | 8 | 9 | 7 | 8 | 8 |
| Writing | – | – | 8 | 8 | 9 | 5 | 9 |

Thin spots: **Writing 4th (5, next to 8–9)**; **Read Aloud 3rd (5, next to 9 in 2nd)**; **Grammar 4th–5th (9 and 8, vs 13–14 before)**; Letter Lane K L1 has only 3 phonics lessons before blend/build. Spelling has nothing for PreK/K.

---
## Blind-spot batch 2: what I found
- **The Nov 30 audit list is not in the repo**: not in `docs/`, `docs/wip/`, ROADMAP (only the one-line mention, line 36), or any commit message/file I searched (`git log --all -i --grep=blind`, `-S"blind spot"`).
- **Batch 1 exists** (Nov 30): `8946da21` (Letter Lane "Meet the and a", Short a sentences; Read Aloud + Spelling oi/ou: ow two sounds), `4039fee8` (Measure bridge levels), `bc1060e6`/`f25b844b` (Grammar "Meet Irregular Verbs"). The roadmap line came right after (`5a5e77df`).
- **Batch 2 was not done as a batch.** No commit mentions it, and the short-i / short-o sentences still use untaught words (above). I can't say which of the ~30 card fixes were done: the list isn't written down.

---
## Biggest gaps (ranked)
1. **Letter Lane sentences use words never taught** (is, I, see, has, my, to, have…); only "the" and "a" are taught. Fix with a few heart words. Also the missing list of ~30 card fixes (batch 2).
2. **Read Aloud has no stories or comprehension questions** (planned: 4–6 per grade). Read Together has 177 readings but nothing scored.
3. **Read Aloud has no "what does it mean?" questions** (affix/root meanings are on cards but never asked) and no synonyms/antonyms/context clues/idioms.
4. **Letter Lane: planned skills missing**: ending/middle sounds, Swap-a-Sound, b/d p/q, vowels vs consonants, wh/qu, -ff/-ll/-ss/-zz, tracing.
5. **Grammar proofreading marks** ("next up"; Writing's "proofread with marks" depends on it).
6. **Spelling 1st–3rd words have no sentences** (0 of 250; 4th–5th have all) and no recorded word lists.
7. **Writing: personal story/narrative, poem, book report, persuading paragraph, first-grade paragraph** not built; 4th grade has only 5 levels.
8. **Grammar: sentence types (commands), linking verbs, modal/future tense, abbreviations/titles of respect, initials** not taught.

---
## How I checked / not checked
- Imported `phonics.js`, `reading.js`, `grammar.js`, `sense.js`, `upper.js`, `spelling.js`, `writing.js` in Node and printed levels/counts; read `ROADMAP.md` in the planned sections; grepped the five apps' `public/js` (not `kit/`) for ideas under other names; counted Read Together passages from `hub/public/data/fluency.json`.
- Sentence check: compared each K sentence word with the lessons taught before it (menu order) plus "the, a"; borderline words (s sounding like z) were judged by eye.
- **Not checked:** the Studio's live lessons (R2); whether any question inside a level is wrong; Letter Lane/Read Aloud sentence decodability above K; hub Read Together passage quality; I did not run the test suites or the apps.
