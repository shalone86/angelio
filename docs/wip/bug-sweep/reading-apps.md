# Bug sweep: reading/language apps (letters, read, spell, write, grammar, articulate)

Read-only review. Ranked most harmful first. No files other than this one were touched.

## 1. "climb" is taught as klim (short i)
- `apps/letters/public/js/phonics.js` (identical copy in `apps/read`), pattern `g3-silent`, spec `"c|l|i|mb"`.
- Case: sound-out for "climb" gives short i; the word is /klaɪm/. Sibling entry `"kn|i:eye|f|e:"` carries the override.
- Why sure: the spec has no `i:eye`. CONFIRMED by reading.
- Fix: `"c|l|i:eye|m|b:"` (check `mb` silent handling matches other silent-b words).

## 2. Spell: "scarfs" used as a wrong foil for "scarves"
- `apps/spell/public/js/spelling.js`, `g3-f-ves`, word `scarves`, alt `["scarfs","scarfes"]`.
- Case: "scarfs" is an accepted plural of scarf, so a child who picks it is told wrong.
- Confidence: LIKELY. Fix: drop `scarfs` from the alt list (or change the word).

## 3. Spell: -sion/-tion rule text contradicts its own word
- `apps/spell/public/js/spelling45.js`, `g5-sion-tion`. Teach text: "After an s, it's -sion too: mission". Word list includes `ques(tion)` (s then "tion"), which also sounds like "chun" not "shun".
- Case: a child learns the rule, then meets a word that breaks it.
- Confidence: LIKELY. Fix: remove `question` from that level or reword the rule.

## 4. Speech mic stuck after a failure inside `Recorder.start`
- `apps/articulate/public/js/audio.js:20-72`. `state = "starting"` is set at 22; only the getUserMedia call is in try/catch. `new MediaRecorder(...)` (line ~39) or `new AudioContext()` (~44) can throw (unsupported mime/Safari quirks, too many contexts).
- Result: state stays "starting" forever and the mic stream stays open (browser mic indicator stays on). Every later tap hits `if (recorder.state !== "idle") return;` (app.js:600, 945, 1040, 1675), so the child can never record again until reload.
- Confidence: LIKELY from reading (not run; needs a browser). Fix: wrap lines after getUserMedia in try/catch that stops tracks, closes ctx, sets state "idle", rethrows.

## 5. Speech: audio decode failure shown as "speech checker not connected"
- `audio.js stop()` -> `decodeAudioData` throws -> propagates to `finishRecording` catch (app.js ~630) which shows `error: e.message`.
- Case: a broken/empty recording is reported as a checker problem rather than "I couldn't hear you, try again". Not scored wrong (good), just a confusing message.
- Confidence: POSSIBLE. Fix: catch decode errors in `stop()` and return null so the "nothing heard" path runs.

## 6. -ed highlight marks "red" as an ending
- `phonics.js` `patternWord`, `g1-ed`: `w.endsWith("ed")` when focus is "ed" and the pattern uses syllables.
- Case: sentence "I painted a big red bird." highlights "red" as a word with an -ed ending. CONFIRMED by script (chk3).
- Fix: require length > 3 and a base stem (or use the pattern's word list for highlighting).

## 7. Build-the-word accepts only one tile order
- `apps/letters/public/js/app.js` `build-chunks`: `filled.every((t,i)=> q.tiles[t]===want[i])`.
- Case: `g4-tricky-teams` "reindeer": tiles d,e,er,r,f,r,n,ee,ei. r|ei|n|d|e|er also spells reindeer but is marked wrong. 1 case in 134,400 generated questions. CONFIRMED by script.
- Fix: compare joined text, or remove the duplicate-letter tile ("e"/"er").

## 8. Homographs spoken bare by TTS
- `read` (`g2-ai-ee`, `r|ea|d`) and `bow` (`g2-oa-ow-igh`, `b|ow:oh`) are spoken as "Find the word: read." / `speak(q.word)`.
- Case: TTS may say "red" or "bough". POSSIBLE. Fix: speak a context sentence or drop those words.

## 9. "first sound" question can offer c/k for q-words
- `apps/letters/public/js/reading.js` `first`: `letterChoices` excludes only identical sounds; for queen/question/quilt (answer q "kwuh") c and k ("kuh") are offered.
- POSSIBLE (ambiguous but not wrong). Fix: exclude c/k when the answer is q.

## 10. Studio content with a malformed entry can throw
- `apps/letters/public/js/content.js` `looksRight` checks only id/grade/level/title and that pictures/words/sentences/focus are arrays, not entry shapes. A saved pattern with a word or picture that is null/missing `chunks` would throw in `chunks()`/question building.
- POSSIBLE (needs a bad Studio save). Fix: validate each entry or try/catch and fall back to built-in PATTERNS.

## 11. "few"/"new" sounded out as "foo"/"noo"
- `phonics.js` `g3-oo-ew`: `f|ew`, `n|ew`. Sound-out gives /foo/ (few is /fyoo/). Low. Fix: use a word that is /oo/ (grew, blew) or a y-onset note.

## 12. Grammar POS tags
- `apps/grammar/public/js/grammar.js` classify sentences: `home` tagged noun in "The puppy followed him home." and "It rained, so we stayed home." (adverb); `reading` tagged verb in "I love reading funny books." (gerund). POSSIBLE; a child answering by the Montessori symbol may be marked wrong.

## 13. Picture mismatches (kid sees wrong picture)
- napkin 🧻 (toilet roll), mop 🧹 (broom), jam 🍯 (honey), fin 🦈 (shark), lip 👄 (mouth); spell `pond` 🦆. Low.

## 14. Articulate offline: privacy page not cached
- `apps/articulate/public/index.html:45` links `privacy.html`; `apps/articulate/public/sw.js` ASSETS lacks it. Offline (trip mode) the link fails. LIKELY. Fix: add to ASSETS, bump VERSION.

## Looked at
- Letters/Read `phonics.js`: 42 patterns, 751 word entries (pictures+words); duplicates, chunk-joins, emoji dupes; 134,400 generated questions (42 x 400 seeds): exactly 8 per stage, one correct choice, no duplicate choices. Only anomaly: #7. RHYMES, BEATS, CVC checked. `reading.js`, `content.js`, `lessons.js`, `app.js` read.
- Spell: 330 pattern words, rule/homophone levels, 96,000 generated questions (all levels x 300 seeds): answer in choices, no homophone foils, tiles contain letters. `node --test test/*.test.js` 36/36 pass.
- Write: 39 levels / 316 items; every accept list typeable and passes `checkTypedSentence`; choose items have one answer; 30 church/kid sentences pass `checkRealWords`.
- Grammar: 58 stages, 1,393 unique items; 245 POS-tagged words in 101 sentences; contractions, irregulars, commas, quotations, homophones, etc. No wrong keys found.
- Articulate: `audio.js`, `api.js`, `wav.js`, `score.js`, `data/homophones.js` (~110 groups, all true homophones), `app.js` record flows (~595-690, 900-1050, 1650-1690 spot-read), GATE_MESSAGES handling; `finishRecording` does not score as wrong on error or empty speech.
- `sw.js` ASSETS vs files for all six apps; `hub/test/trip-assets.test.js` 7/7. Only gap: #14 (kit files `scratch/walk/playfirst/steer/unlocks/together` unlisted but not loaded by these apps).

## Not looked at
- Grammar `upper.js`, `usage.js`, `sense*.js`, `copy.js`, `mat.js`, `watch.js`, `marks.js`, most of `game.js`/`board.js` internals.
- Write `app.js` internals and `stuck.js`.
- Articulate `tts.js`, `store.js`, `checkup.js`, worker routes, data files `lessons.js`, `dense-sentences.js`, `word-sentences.js`, `phonemes.js`, `l1-focus.js`, `conversations.js`.
- `public/js/kit/` copies, Worker security (other reviewer), live `content/reading/lessons.json` in R2.
- Tests other than spell and trip-assets were not re-run with `node --test test/*.test.js`.
