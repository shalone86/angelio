# Notes for AI assistants working in this repo

- **The owner is Shalone Cason, a man (he/him).** In the recordings he is Dad; his wife is Mom. Never call him "she".
- **Use AI wherever it does the job (owner's rule, Dec 21, 2026):** "if AI can do it, I'll let it do it for the sake of time and
  quality. If AI can't do it, either we'll find a workaround or have humans do it." He doesn't have time to make everything
  (recording Letter Lane's sounds was hard enough, done only because AI wasn't up to par): the choice is this site with AI, or no
  site. His part is reviewing: he and his kids use the apps every day and find the glitches. So: reach for AI first (voices,
  singing, art, music), hand-make only what AI does badly, and say plainly when it does badly.
  **No notes about AI on the site** ("people don't care"): no "made without AI", "no AI voices", "drawn by hand" promises. Remove any you find.
  One exception (his ask, Dec 29, 2026): Songbook hymns sung by a cloned voice say so to grown-ups (`SYNTHETIC_NOTE`, `synthetic: true` in `sung.json`).
- **Questions for him come as a box he can click or type in (owner's wish, Dec 19, 2026):** "I always forget and have to scroll
  back to see what I'm answering." Use the question tool (choices, with room to type), not a question buried in a long message.
- **Keep docs short and visual:** Human time is valuable — never write walls of text or thousands of words. Make what a feature **does and doesn't** do clear in as few words as possible, and add real screenshots (`docs/img/`) wherever an image explains it faster than prose.
- **The Virgin Mary (his rule, Dec 24, 2026):** everywhere on the site, on screen and spoken, she is "the Virgin Mary" or "the Mother of
  Jesus", never just "Mary" (after that, "she" is fine). Exact quotes, prayers and hymn titles keep their own words. `npm test` finds a
  plain "Mary" (`hub/test/virgin-mary.test.js`, with the few that stay and why). The lessons' new voices are made and sent from his Mac:
  `workshop/scripts/virgin-mary.mjs`.
- **UI and UX come first (owner's rule, Dec 2026):** it is of the utmost importance not to burden players with a bunch of
  menus before they even get to play. Tapping a game should drop you straight into play (last or easiest stage, current
  character). Stage select, characters and other choices are reachable from inside play or after a round, never a wall
  of choices first. Cool concepts with terrible UI lose kids. Judge it as a brand-new player: kids who've been shown the
  way are no longer good judges of the UI.
- **Keep WIP and scratch work in the repo, never only in a chat scratchpad (owner's rule, Dec 2026):** write plans,
  try-outs, notes, and in-progress work inside the repo (e.g. `docs/wip/<topic>.md` or on a named branch / draft PR)
  and commit + push early and often — even incomplete `WIP:` commits — with a short `Status` / `Next step` note at the
  top. Never leave work only in chat memory, a tool's private scratchpad, or `/tmp`, so another chat or model can pick
  up cleanly from `git pull` if tokens run out.
- **One repo:** all of Angelio is here: `hub/` (angelio.org), `apps/<name>/` (each app, still its own Worker
  with its own wrangler.jsonc), `template/` (the app template). The old per-app repos (snap-split, regroup,
  doubles, grammar, fractions, letterlane, readaloud, watch, articulation, app-template) are archives: work here.
  `npm install` once at the top; `npm test` runs every suite. Pushing to main tests and deploys every app, then the hub
  (`.github/workflows/deploy.yml`; "Studio backup:" commits skip it). By hand: `npm run deploy -- <app>` (it refuses uncommitted work).
- **The shared kit has one master copy: `kit/`** (voice, stickers, store, finish screen, Next button…). Never edit an app's
  `public/js/kit/` copy: change `kit/`, run `npm run kit-sync`, bump each app's sw.js VERSION, test, commit. `npm test` fails
  if any copy drifts. Articulate isn't on the kit (older, separate design).
- **Walking: one module for everyone** (Dec 18, 2026, his words: "characters spinning around each other or clipping into things,
  can we have site wide code that fixes this once and for all?"): `kit/steer.js`. Never write a game's own walking or turning:
  give `stepAgents` the furniture as `walls`, turn models with `turnToward`, test scripted entrances with `planClashes`.
  The 3D lessons carry its route code (`workshop/three/core.js`, `<route>`; `npm test` fails if it drifts): walks go round a
  set's `solids` by themselves. Notes and what's not switched yet: `docs/wip/keep-clear.md`.
- **Watch & Sing course scenes** (Nov 2026): each course page's hero is a procedural voxel scene of props (`hub/public/js/course-scenes.js` is
  the master; `apps/watch/public/js/` has a tested copy, drawn by `scene-draw.js`/`scene-hero.js`). Each is on his Drawings checklist (group
  "Watch & Sing course scenes", slug `course-<id>`) with a .vox download; his upload with that slug wins. His own characters may stand in
  (`SCENE_PEOPLE`: wanted slug + stand-ins he already has). New characters follow Voxel art below. No scene for a course: blurred first-lesson poster.
- **Catechism in Today's Lesson** (Dec 24, 2026, his ask): a third card (angelio.org/today/), one Watch & Sing 3D lesson a day, no grades. All its rules
  are in `apps/watch/public/js/today.js`: the season's lessons first (the Studio's season boxes decide), then What We Believe, Sacraments, How We Live,
  How We Pray. Done when watched through with its questions; skipping isn't enough. Tests: `hub/test/today-catechism.test.js`.
- **Saints section** (Dec 23, 2026, his ask): Watch & Sing has a Saints shelf and page (`#/saints`, `apps/watch/public/js/saints.js`). Each story group
  is a course with an id starting `saints-` and a title starting "Saints:"; a new group shows up there by itself.
- **Trip mode** (Dec 2026, angelio.org/trip/): one button saves every app offline. Each app's `sw.js` ASSETS must list every file
  its pages load (`hub/test/trip-assets.test.js` fails until it does); the hub's own list is generated: run `node tools/offline-assets.mjs`
  after changing a hub page. Shared offline part: `kit/sw-offline.js` (videos with seeking, recorded voices, shared data).
- **The workshop** (`workshop/`, Nov 2026): the Lesson Studio, moved from shalone86/sdcourses (now the archive). It makes
  his kids videos (script, recording, timing, video, approval) and sends each to Watch & Sing. It runs on his Mac only:
  not deployed, not in the npm workspaces (`cd workshop && npm install` there). Its own notes: `workshop/CLAUDE.md`;
  the video checklist: `workshop/plan/videos.yml`; the `/lesson` skill: `.claude/skills/lesson/`.
  Its 3D lessons (three.js, click-along; Advent to Theophany in `workshop/courses/celebrate-3d/`): `workshop/three/README.md`.
  Watch & Sing plays them as click-alongs (`lesson3d`), with a copy of the engine: after changing `workshop/three/`, run
  `node tools/lesson3d-sync.mjs` and bump the Watch sw.js VERSION.
- **Read Together** (Dec 2026, angelio.org/read-together/, parents section): fluency practice, parent + child. Words and levels: `hub/public/js/fluency-words.js`
  (hearts, rules, overrides; chunk sounds come from `apps/letters/public/js/phonics.js`), rules: `fluency-content.js` (every passage word must be decodable at its
  level or a heart word; `npm test` checks), state `readtogether:v1`. Master content: Studio → Read Together (`content/reading/fluency.json`); `hub/public/data/fluency.json` is the fallback.
- **Parent tips** (Dec 2026, owner's wish: the front stays simple, parents find features where the need shows up): `hub/public/js/tips.js`
  shows one small line a few times, then it's gone (✕ closes it). Used on Today's Lesson (lesson builder on "change"; "Moved up a grade").
  Watch & Sing's quiz has its own (`apps/watch/public/js/quiz-tip.js`, 🎬 on quizzes 2 to 4). For grown-ups opens with one rotating
  "Did you know?" card: add a feature as one line in `FACTS` (`hub/public/js/did-you-know.js`).
- **Sing** (Jan 2027, his ask): angelio.org/sing/ is the songs' home (`hub/public/sing/`, `hub/public/js/sing-cards.js`); the songs are Bell Tower's `hymns.js`, and a tap opens
  its sing-along. After changing a song run `node tools/hymn-cards.mjs`. "Watch & Sing" is called **Faith** on the site (his pick, Jan 1, 2027; address /faith/ since Jan 2, his ask: link there. /watch/ is the same app with no redirect, for old home screens, saved trips and the TV app; media and data links stay /watch/; code stays in `apps/watch`, no hymns on it; his
  own songs and albums stay there); "Watch & Sing" in the code and notes means `apps/watch`.
- **Game controllers** (Dec 21, 2026, his wish: picking games "similar to Steam Big Picture"): one module, `kit/gamepad.js` (hub and
  Articulate carry copies via kit-sync). Menus move by a big highlight (A opens, B back, LB/RB jump sections, the first press only shows it).
  Mark a page with `data-gp-tile`, `data-gp-section`, `data-gp-autofocus`, `<body data-gp-hints>` (attributes listed at the top of the
  file; the Games home is the example). Games keep their own controls with `registerGamepadHandler`. Tests: `hub/test/gamepad-menu.test.js`.
- **Kid face looks** (Dec 2026, his ask: siblings wanted the same animal): each of the 12 faces in "Who's playing?" has 4 more
  looks (another coat plus a crown, halo, bow, glasses…), saved as ids like `lion-2` (FACE_LOOKS in `kit/kids.js`; show a face
  with `faceHtml`/`setFace`, never as raw text). Pictures: `node tools/kid-faces.mjs` → `hub/public/faces/` (Twemoji, recolored).
- **Newer emoji on old browsers** (Dec 2026): emoji from 2019 on (🪁 🪙 🫏, joined ones like 🧑‍🌾) show as empty boxes on old browsers, so
  `kit/emoji-fallback.js` (loaded by kids.js) swaps them for Twemoji pictures in `hub/public/emoji/` there; elsewhere it does nothing.
  `npm test` fails if a page uses one with no picture: `node tools/emoji-check.mjs --add` downloads it (then bump the hub sw.js VERSION).
- **The Studio comes first** (ROADMAP.md): the owner must be able to edit everything without code or AI.
- **The Studio holds the master copy of content** (angelio.org/studio, R2 bucket `watch-media`): Watch & Sing's library
  (`content/watch/library.json`) and the reading lessons (`content/reading/lessons.json`, Letter Lane + Read Aloud). The copies
  in the repo (`apps/watch/public/data/library.json`, phonics.js PATTERNS) are only fallbacks and nightly backups: changing
  them doesn't change what people see once he has saved in the Studio. To change content, change it in the Studio (or ask
  him to), or update R2 and say so. Backup commits ("Studio backup: …") land on main: pull before working.
  Hymns he sings for Bell Tower's Songbook are recorded on the Studio's Hymns page (angelio.org/studio/hymns/) and live only
  in R2 (`content/hymns/`, not in the nightly backup yet); a hymn with no recording keeps the coded choir and bells
  (`docs/wip/sing-shelf.md`).

- **Song Maker** (Dec 26, 2026, his ask: write songs on his phone that are sing-alongs by themselves): angelio.org/songs, installable
  (`hub/public/studio/songs/`; rules in `hub/public/js/song-maker.js`). A song may use 8 notes at most (5 to start). 🎸 Chords go on notes (kept in C, shown in the song's key) and
  📄 Lead sheet prints words, chords and staff through the site's own lead sheet page (`toLeadSheet` → `hub/public/js/leadsheet.js`). Songs live only in the
  Studio (`content/songs/songs.json`, nightly copy `backup/songs.json`); the ones on the site come from `/api/songs` into Bell Tower's Songbook
  (`songs.js`) and Watch & Sing (`own-songs.js`), and win over a coded hymn with the same id. Never write his words.

- **Characters and props (owner's rule, Dec 17, 2026; changed Dec 18, his words: "whatever we make can go straight to the
  diorama, I don't need to approve everything any more. My main thing for approving is the videos, I do those 1 by 1"):**
  AI may make characters, props, animals and places, and they go live without waiting for him. As soon as one is made:
  put it on his Drawings checklist (`hub/public/js/art-content.js`) with a downloadable .vox (so he can see and redraw it;
  his upload with that slug wins), add it to the Voxel Diorama (same slug) and make its sticker (`tools/vox-stickers.mjs`).
  Character variations follow `docs/character-rules.md` (his heads, faces and hair kept). Videos still need his approval, one by one.
- **Reuse first, list everything new (his rule, said more than once; again Dec 21, 2026):**
  1. Before making ANY character, animal, prop, room or place for a lesson or game, search `docs/characters-and-props.md`
     AND the code that isn't on that list yet: the 3D kits' sets (`workshop/three/kits/*.js`), the games' scenery (the Bell
     Tower town, Procession roadsides, the diorama) and the open branches. Use or vary his first. If what's there isn't
     good enough, ask him; he may have his own to upload.
  2. Anything new must be up to the detail of the old ones: voxels like his (`Vox`, small blocks, shaded colors), not a
     few plain boxes.
  3. The moment a new character, prop or place exists, in the same commit: put it on his Drawings checklist
     (`hub/public/js/art-content.js`) with a downloadable .vox (3D lesson props: a `.vox()` builder and an entry in
     `tools/lesson3d-props.mjs`), let his upload with that slug win, and run `node tools/asset-list.mjs`. No exceptions.
- **Houses and buildings (his rules, Dec 21, 2026):** use the town houses (`hub/public/studio/lesson3d/town-house-*.vox`,
  made by `tools/town-houses.mjs`; `town-house-twin-chimney` is the one he finished himself and is the pattern). In a 3D
  lesson: `{ kit: model, model: town-house-cottage, mark: … }` (kit `town`; `colors:` recolors, `lit: true` for night).
  Need another house? Add a spec to that tool, don't draw one from boxes. Any building must follow his: walls two voxels
  thick and speckled, windows cut into the wall with real glass set one voxel back (no drawn frames, glass on every
  side, always glass whatever the colors), doors set in (the knob one voxel out from the door) and at least 8 voxels wide and 9 tall (his people's widest head
  is 8, his people are 8 tall; someone in a tall hat bends down; that is a single door with one knob, and a double door must fit two heads side by side, so at least 16 wide), hollow with a floor, and a little furniture inside.
  Colors are free: his are stand-ins. He rarely uploads replacements now, so what a chat makes must be finished.
- **Search before you make one:** every character and prop and where it's used is in `docs/characters-and-props.md`
  (also the Studio's 🔎 Characters & props page, angelio.org/studio/assets/, and a Lesson Studio tab). Reuse what's there
  instead of making a second copy. After adding or changing one, run `node tools/asset-list.mjs` (`npm test` fails until you do).
  Before making or changing a lesson's scenes, run `node tools/cast-check.mjs <course>/<lesson>`: it lists the
  checklist's characters that match the lesson's words (his note, Dec 19, 2026: Saint Augustine was a generic bishop while `augustine-idle` existed).
- **His repeat fixes (Dec 19, 2026):** `docs/lesson-fixes.md` lists every note he has given on a 3D lesson. Go down it before
  showing him a lesson, and add a line for each new note, so he never gives one twice.
- **3D tricks master list (owner's rule, Dec 18, 2026):** `docs/3d-tricks.md` lists every technique we use to animate his
  people and scenes (head turns and tilts, lying down, grow-in props, effects, camera moves…). Read it before any 3D lesson,
  scene or game. Whenever you design a new technique, add a row there in the same change.
- **Animated songs** (Dec 2026, prototype: `8th-commandment-do-not-lie`): a song with `player` data in the library plays as a
  three.js stage (`apps/watch/public/js/song3d/`; his voxel characters from `/api/art` dance on the beat; words optional) instead of
  its MP4: the song is just its audio (about 2 MB), and trip mode saves that instead of the video. Rules and helpers:
  `hub/public/js/song-data.js` (master; `song3d/data.js` is the copy), beats: `song-beats.js`, Studio: `studio/song3d.js` (beat,
  dancers, color, words, tap timing). Never write his lyrics; no voxel props here (scenery is plain shapes). Later: MP4 export.
- **Workflow (owner's wish, Nov 2026):** plan with the big model, then hand the coding to a Sonnet subagent whenever that saves tokens.
- This is part of **Angelio** (angelio.org), the owner's brand of free kids' learning apps. The
  hub is shalone86/angelio; shared building blocks come from shalone86/app-template.
- **Reminder for the owner:** after finishing any new feature or app, remind the owner about the
  backburner plan for paid speech checks (a key parents buy, checked by each app's Worker; see
  "Backburner" in shalone86/angelio ROADMAP.md). They asked to be reminded until it's done.
- Keep the kid-facing rules: everything read aloud, big tap targets, gentle mistakes, varied
  voice lines, no reload mid-game. Run `npm test` before pushing.

## Master roadmap

Master roadmap for all my projects: `shalone86/picoparish` → `ROADMAP.md` (private repo; attach it with add_repo to read it from another project). Check it before suggesting what to build next, and update it when something ships.
