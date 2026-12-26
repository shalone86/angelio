# Handoff: the learning apps' new look and voices (Dec 24, 2026)

The branch is **`claude/voices-stickers`** (pushed, main merged in, **not live**). Start your own worktree and branch from it:
`git fetch origin && git worktree add <folder> -b claude/learning-apps origin/claude/voices-stickers`.
Another chat makes the lessons (history); it finishes the last three voice recordings and pushes them to this branch, then leaves it to you.

**Update, Dec 24:** PreK Math's seven voices (he said they sound good) and the Sticker World pictures are **live** (main 1fa168da, hub v128). Work continues on `claude/learning-apps`.
Fractions and Maps have their pictures too, live since Dec 24 (main 1048356a, hub v130). His private copies: https://claude.ai/artifact/PcmnxUg5ZUacYuQ3tbezAT (Fractions) and
https://claude.ai/artifact/8TxpmFpw61Qg7pQ9xqfjyu (Maps). How: `docs/wip/art-pages/README.md`. The next small ones are Measure (29) and Doubles (33). The tables below are from before this.

## The goal
The learning apps look and sound like the lessons: his voxel characters and pieces in place of emojis and flat drawings, and a
different animal host with its own recorded voice in each topic. The front pages of all 12 apps are done and live, and so is
PreK Math's art. **Articulation keeps its art: he said it doesn't need it.**

## Where things stand
| Piece | State |
|---|---|
| PreK Math art (`apps/snap`) | Live |
| Sticker World and reward stickers as voxel pictures | On this branch. He tried the private page and said "Sticker world looks good" |
| Sticker World's backdrops | He asked if they should be redone; his kids love them. The advice was to leave them. He hasn't decided |
| PreK Math's seven animal voices | On this branch: all seven recorded (5.6 MB for the last three). He has only heard three sample lines of each voice, not whole lessons |
| Art in the other 10 apps | Not started, and he hasn't said go. Rough number of drawings: Fractions 16, Maps 17, Measure 29, Doubles 33, Grammar 37, Regroup 41; Letters, Read, Spell and Write up to about 180 each, mostly shared words |
| Voices in the other apps | Not started. He wants them recorded so the site doesn't lean on Cloudflare |

## Next steps
1. When the last three voices are on the branch, `node --test apps/snap/test/*.test.js` passes (until then `host-voice.test.js` fails: it wants all seven).
2. Make him a private playable copy of PreK Math with the voices, and let him listen.
3. Ask before pushing to main. This release touches every app. Versions on the branch: hub v128, Watch v175, Belltower v66, the
   other kit apps one up. The lessons chat ("kids catechism 2") also plans hub v128 for its next push: message it first; whoever is second takes the next number.
4. Then the art, small apps first, one batch at a time for him to look over.

## What he decided
- Hosts: numbers bear, shapes cat, colors bunny (voice B), patterns songbird, compare elephant, to 20 sheep, estimate squirrel (voice A). No note on a voice means keep it. The first bunny and squirrel were too high, "like a tape sped up".
- His own letter and phonics recordings stay. Break-apart sounds stay in Cloudflare's voice; record any missing ones from Cloudflare.
- Simple icons and voxel blocks. Baskets are the color that goes in them. Right answers no longer show emojis.
- Every human character has the white eye shine, in stickers too.
- Earned stickers are never lost: saves keep the emoji, only its picture changes.
- Reuse his props first. Anything new is drawn at his level of detail, 64 voxels a side at most, goes on the Drawings checklist with a .vox, and he sees it.
- He reviews on a phone: short plain messages, private playable pages with a notes box, not mp4 or localhost. He does UI and graphic design.

## How it works
- **Pictures in questions:** `tools/front-pics/question-list.mjs` (what to draw), `questions.mjs` (draws `apps/<app>/public/things/*.webp`), the app's `js/things.js` (which emoji each replaces). PreK Math is the model to copy. Words are props by short name from `library.mjs`, or pieces in `shapes.mjs`, `things.mjs`, `stickers.mjs`, `world-things.mjs`. Many of the reading apps' words are already in the last two.
- **Stickers:** `sticker-list.mjs` (emoji to drawing), `sticker-pics.mjs` (draws them, writes `kit/sticker-pics.js`). Don't name a file `…draw.mjs`: it sets off `draw.mjs` and redraws every front page.
- The drawing tools need `PLAYWRIGHT=/Users/shalone/quickstart/node_modules/playwright`.
- **New pieces:** `node tools/front-pics/vox.mjs`, a row in `hub/public/js/art-content.js`, `node tools/asset-list.mjs`.
- **Voices:** `tools/host-voices/collect.cjs` plays the lessons and lists what is said (`lines.json`); `record.py <folder>` records only missing lines on the Mac, copying `refs/<host>.wav`; `node tools/host-voice.mjs <folder>` makes the small files in `apps/snap/public/said/` and `js/host-lines.js`. `js/host-voice.js` picks the host. Patterns are joined from single words. A line with no recording falls back to the usual voice, and if the family picked its own voice, that one reads.
- Recording takes 1 to 6 seconds a line and is slower while the other chat is voicing. About 1,240 lines come to roughly 10 MB, loaded a line at a time; a trip download saves them all.
- **Kit changes:** `node tools/kit-sync.mjs`, then each app's `sw.js` version and ASSETS. **Hub changes:** `node tools/offline-assets.mjs`, then the hub's version.

## Checked, and not
- After merging main: the hub's 546 tests, Watch, Regroup and Belltower pass. PreK Math has one failure, waiting for the last three voices. The other apps passed before the merge, which only touched Belltower and Watch.
- `apps/belltower/test/pull.test.js` stalled twice when many test sets ran at once. Alone, and with Belltower's whole set, it passes, on main too.
- Sticker World was looked at in phone, sideways and tablet sizes in Chrome. Nothing was tried on a real phone.
- The four finished voices were checked for odd lengths, not listened to. Private copies played bear lines correctly.
- The hub's tests must also pass in a clean `git archive` copy with no `node_modules`; that is how GitHub runs them.

## Private pages (his)
- Sticker World: https://claude.ai/artifact/W6YkGmep3mqbMwEvPtQWyw
- PreK Math copy (art only, no new voices yet): https://claude.ai/artifact/CjBWodBuGYxJ7CSZXvLnvg
- Meet the hosts: https://claude.ai/artifact/9enbNA8PdUqxF6P3hKqDG8
- The scripts that build these are `prekcopy.py` (already takes the voices) and `stickcopy.py` in `/private/tmp/claude-501/s/549049928371/scratchpad/work/emo`, a temporary folder: copy it if you want them.

## House rules
Read `CLAUDE.md` first. Ask before every push to main; no pull requests unless he asks. Don't touch `/Users/shalone/angelio`,
`angelio-nicholas`, `angelio-sing`, `angelio-game-fixes` or `saints-voices`: other chats work there. Trade new props and preferences with the lessons chats.

## Fractions and Maps hosts (Dec 24, 2026)
He chose the voices: Fractions 1 chick (A), 2 fox (A), 3 owl (A), 4 eagle (B), 5 lion (B); Maps K-1 duck (A), 2 horse (B), 3 giraffe (A), 4-5 beaver (B). Clips: `tools/host-voices/refs/`.
Each lesson has set rounds, so every line can be recorded, and mixes its questions from all of them (`mixRounds`; he wants neither endless recordings nor a predictable app): Fractions 8 (grades 1-3) or 4 (grades 4-5), Fraction Sense 4, Maps 6. Add rounds: raise the number, collect, record again (only new lines).
Steps: `collect-app.cjs <app>` (lines), `record-app.py <app> <folder>` (Mac voice, about 4 s a line), `node tools/host-voice.mjs <folder> <app>` (small clips), then test, a private page for him, and ask before going live.
**Status:** Maps is live. Fractions too (Dec 24, hub v140). One re-recorded Maps line (giraffe, "top and bottom or left and right", Maps v65) is on this branch only, not live.

## Measure and Doubles pictures (2026-12-24, on the branch, not live)
Every emoji in both apps' lessons is now a voxel picture or a plain icon (`js/things.js`, `js/icons.js`); 19 new pieces are in
`tools/front-pics/lesson-things.mjs` and on the Drawings checklist. `icons.js` is now one shared file, `kit/icons.js`, copied to
Fractions, Maps, Measure and Doubles (`PICTURE_APPS` in `tools/kit-sync.mjs`); it also swaps emoji drawn inside a chart or a scale.
Sticker prizes stay emoji. The pictures are live (main 6de67791, hub v137).

## Measure and Doubles hosts (Dec 24, 2026, live with hub v144)
His picks. Measure: K-1 mouse (chick's voice), 2 donkey (beaver), 3 goose (duck), 4-5 pig (songbird). Doubles: 1 frog (rabbit B), 2 dog (squirrel A), 3 cow (elephant), 4 goat (eagle), 5 octopus (giraffe).
His rules: no host twice, equal men and women, a voice may come back in another app but never twice in one app.
Measure has 6 set rounds a lesson. Doubles deals from fixed banks, all recorded; only its two big review stages keep to 10 set rounds (`SET_ROUNDS` in `doubles.js`).
Two Measure hints no longer read out a wrong clock time or tray total (still on screen): each would need its own recording. The free tools and the front pages keep the usual voice.
**Status:** all recorded (6,247 lines), heard back by a speech checker, he said they look good (Dec 25), going live with hub v144. Day names in graphs (Mon, Tue) are said in full. **Fractions' voices** are live (hub v140); he said they are good.

## Grammar pictures (OK'd Dec 25, 2026, live with hub v144)
Every emoji in the lessons is a voxel picture or a plain icon: `apps/grammar/public/js/things.js` (79 pictures), 9 new pieces (envelope, mailbox, hourglass, road barrier,
ear, name tag, theater masks, chain links, pointing hand) in `tools/front-pics/lesson-things.mjs` and on the Drawings checklist. Lessons named ▲, ● or 💬 get their picture from
`lessonPic`, since those marks are also used in sentences and on buttons. The Montessori shapes in the sentences are as they were. Next: he looks at the private page, then hosts, then voices.
Shalone said to work on the next app while Measure and Doubles record. After Grammar: Regroup.

## Regroup pictures (OK'd Dec 25, 2026, live with hub v144)
Every emoji in the lessons is a voxel picture or a plain icon (`apps/regroup/public/js/things.js`, 30 pictures). No new pieces: all from his library (rabbit for the kangaroo on the
number line, `< >` tiles for the crocodile, boots for the shoe, a puzzle piece for the detective). A wrong answer on the rounding number line no longer slides off the card.
Next: he looks at the private page, then hosts, then voices. Sticker prizes stay emoji.

## Grammar and Regroup hosts (Dec 25, 2026: picks in, recording)
His picks: penguin = songbird's voice, parrot = duck, deer = lion, wolf = giraffe, swan = elephant; monkey = fox, otter = chick, panda = bear, zebra = cat, dolphin = songbird (copied in tools/host-voices/refs).
Lines are listed without playing: `node tools/host-voices/say-grammar.mjs` and `say-regroup.mjs` write lines-<app>.json, and each app's test/host-voice.test.js checks every one is recorded (2 tests in each app fail until the recordings are in).
Grammar: every question keeps its choices in one order (marks.js fixedOrder); lines are said through js/aloud.js (Saint Mary, add E S). Single words a child taps keep the usual voice. Regroup: 3 set rounds, mixed (math.js ROUNDS); js/ways.js.
Next: when record-app.py is done, `node tools/host-voice.mjs <rec>/<app> <app>` for each, listen check, private voice pages, his OK, then push (hub v147 or later, check main first).

Offered:
Offered, none used before, men and women equal. Grammar: 1 penguin (man), 2 parrot (woman), 3 deer (man), 4 wolf (woman), 5 swan (woman). Regroup: 1 monkey (man), 2 otter (woman), 3 panda (man), 4 zebra (woman), 5 dolphin (man).
Voices A and B for each are ones he already chose (`REUSE` in `tools/host-voices/design.py`), all different within an app. The page: `hostpage.py <voices> <out> grammar-regroup`. Picks are saved in its database (`picks`, `notes`).

## Letters, Read, Spell and Write pictures (Dec 25, 2026, on the branch, not live)

He said "Start the pictures". Letters 326, Read 328, Spell 312, Write 177; 158 new voxel pieces in `tools/front-pics/word-things.mjs`, all on the Drawings checklist with a .vox.
`tools/front-pics/word-pics.txt` has one line per emoji (emoji, picture, spec). After a change: `node tools/front-pics/word-pics.mjs`, then `node tools/front-pics/questions.mjs letters read spell write`. The script writes each app's `things.js` and the list in `sw.js`.
Private pages (Notes button; Read's stories need the hub, so they don't load there): Letters a01e2872-b58b-4a2a-b66c-a65db15a8854, Read 7a2ec47a-42b2-4ea6-b680-b2b7a28cdeb4, Spell 1d97ea41-74a8-4327-94f0-c1eca5024a63, Write 35b1bdf9-a55d-432c-99ee-937004718ba6.
Next: his notes, then hosts (no repeats, equal men and women), then voices. The letter sounds stay his own recordings. After these four: one matching set of voxel icons for the homepage and the apps, on a private page first.

He said "The pictures are good" (Dec 25, 2026): the four apps' pictures are OK'd, not yet pushed to main.

## Icons (Dec 25, 2026, on the branch, not live)

"Homepage then hosts." 26 voxel icons: the homepage's five sections (still his feathers with a halo, now voxel), Read Together and all 21 apps. One list draws them all: `PLAYWRIGHT=… node tools/front-pics/icons.mjs [name …]` (`--sheet out.png` to look first). It writes icon.svg, icon-maskable.svg and the PNGs. The main Angelio logo is unchanged.
Private page, old against new: 8c5288f6-de72-4b0f-b1e8-ae8f53164a53 (`docs/wip/art-pages/iconpage.py`).

## Letters, Read, Spell and Write hosts (Dec 25, 2026: offered, waiting for his picks)

None used before. Letters: PreK alligator (man), K koala (woman). Read: 1 turtle (m), 2 unicorn (w), 3 dragon (m), 4 flamingo (w), 5 whale (w). Spell: 1 clownfish (w), 2 seal (m), 3 raccoon (m), 4 tiger (w), 5 gorilla (m). Write: 1 ladybug (w), 2 crab (m), 3 peacock (m), 4 polar bear (w), 5 crow (w). 8 men, 9 women.
Choice page: e83471c3-f5ce-49cf-a1da-288346cf960e (`picks`, `notes`); voices in `REUSE`, tools/host-voices/design.py.
Grammar's recordings are in and its tests pass; Regroup is still recording. The push needs hub v147 or later and Watch v195 or later.

## Grammar and Regroup voices (Dec 25, 2026: recorded and checked, waiting for his ear)
Every line of all ten hosts was listened to by computer; seven unclear ones were recorded again (`docs/wip/voice-check/`: listen.py, then second.py on what it flags, takes.py and pick.py for new takes). Both apps' tests pass.
Voice pages: Grammar 4ca8c035-5116-4566-b48f-521566867cfc, Regroup c21a4fa1-7190-441f-99c3-44d23f2b0e08.
Next: his OK, a message to the lessons chats, then push it all (Grammar and Regroup voices, the four apps' pictures, and the icons if he likes them).

## His notes of Dec 26, 2026 (on the branch, not live)
"The voices are good" (Grammar and Regroup). Grammar: every grade now hears the whole question and the choices, a speaker sits beside every choice and says it (`withHear`, js/aloud.js), and the praise is said with the answer (`sayRight`, game.js). Choices that sound alike all say the right sentence.
1,912 new short Grammar lines (choices, word tiles) are being recorded: `record-app.py grammar`. Then listen check, `host-voice.mjs`, tests, and rebuild page 4ca8c035-5116-4566-b48f-521566867cfc.
Regroup's "wrong sticker": it drew stickers with its own older code, which the private page couldn't load; it uses the kit's now. Measure says the praise it shows.
Icons: Math, Reading, Watch, Games and Stickers keep the OLD drawn feather icons. Kitchen: cook's hat, knife left, spatula right; Bell Tower: bronze bell; both turned and in blocks big enough to see (he found the first, very fine ones flat). Usher teal and Candles rose: plain two-color backgrounds like the rest (he found glows and three colors too different).
Hosts picked for the last four apps (voices copied to tools/host-voices/refs, wired in each app, no recordings yet): alligator songbird, koala squirrel-a; turtle beaver, unicorn cat, dragon lion, flamingo giraffe, whale elephant; clown-fish duck, seal songbird, raccoon rabbit-b, tiger giraffe, gorilla bear; ladybug squirrel-a, crab beaver, peacock eagle, polar-bear elephant, crow giraffe.
Next: line lists for those four (roughly 10,000 lines before feedback lines), record, private voice pages.

He said "Yes! Icons look great!" (Dec 26, 2026): icons OK'd, not yet pushed to main.

Versions: kids catechism 2 takes Watch v195 and hub v147 (Joan of Arc). This branch goes out as Watch v196 and hub v148 or later; check main first.

**He said "Yes, go live" (Dec 26, 2026)** for: Grammar and Regroup voices, the icons, the Measure praise fix, and the pictures and hosts of Letters, Read, Spell and Write (usual voice until recorded), once Grammar's new lines are recorded and checked. Message both lessons chats first.

Release (Dec 26): both lessons chats said go; hub v148, Watch unchanged (v195). Left: wolf and swan recordings, rerun record-app.py grammar (the spelled short forms: "O, C, T, with a period"), new takes of `redo-g.json`'s 20 words, host-voice.mjs, tests, tap-speakers.cjs, push.
Fixed on the way: the words at, with, every and find looked up the wrong recording in every hosted app (kit/host-voice.js).
Then: Letters, Read, Spell, Write. Their sentences mix words with his own {{sound}} recordings, so the host must read piece by piece (markedPieces in kit/tts.js), and lessons need set rounds (mixRounds) so the lines can be listed.

He said "Start on the reading voices when that's live" (Dec 26): go straight on to Letters, Read, Spell, Write recordings after the release.

**LIVE Dec 26, 2026 (commit b46c5f73c, hub v148):** Grammar and Regroup voices, icons, Measure praise, pictures and hosts of Letters, Read, Spell, Write. Checked live.
**Reading voices, now recording** on the Mac, in this order: write (rec/write), letters, spell, read; logs rec-write.log and rec-reading.log in the scratchpad. About 13,500 lines. Lists: `say-write.mjs`, `say-reading.mjs <app>`.
Lines were reworded so words are shared ("Find the word. Basket."), choices are said one at a time, sound-outs and word parts and single words tapped in sentences or stories stay with the usual voice / his recordings. Spell's ABC and guide-word lessons have 8 set rounds. Speakers added beside Write's short choices, Spell's guide-word choices and Read's meaning choices.
Kit's `markedPieces` lets a host read the words around a sound. It is in every app's copy of kit/tts.js but only letters, read, spell and write have had their sw version raised: raise the others before the next push.
Left: listen check (listen-new.py, second.py), retakes, host-voice.mjs per app, an "every line is recorded" test per app, private voice pages for his OK (needs a NEW go-live yes), look at the new speakers on a phone-sized screen, then push after messaging both lessons chats.

The first reading-voices run stopped early (a lone letter made no sound and crashed qwen_say.py). Fixed: qwen_say.py tries the next seed, spoken.py says a lone letter by its name ("Tee."), record-app.py keeps going and ends with ALL DONE or NOT DONE plus the missing lines. Log now: rec-reading2.log. "Exit 0" of the background task is not proof: read the log.

**His rule (Dec 26, 2026): single letter sounds are always his and his wife's recordings, never TTS.** All 26 letter sounds are recorded (/api/clips; also in the Studio). Write now plays them (js/clips.js, `letterSound`), Spelling's hints mark the sounds a rule names, and lone letters and spelled-out words ("B, A, G.") are out of the hosts' lists: spelled letter NAMES still come from the usual voice, because nobody has recorded names. Asked him whether they want to record the 26 names.
Lists changed while Write was recording: after the main run, record-app.py runs again for write to catch the changed lines (rec-reading3.log).

**Letter names (he said yes, they'll record them).** Studio > Record voices > Letter names saves `name-b` etc. A, E, I, O, U, R reuse their sounds ay, ee, eye, oh, yoo, ar (both of them have all six), so 20 are left for each. kit/tts.js `namedPieces` spells with them once one person has every letter of the word. The Studio page alone is on branch `claude/letter-names-page` (from main), waiting for his go-live. Host lines that mention a letter inside a sentence ("Box ends in X, so add E S") are still the host's.
