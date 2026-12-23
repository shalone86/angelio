# 3D lessons in the Lesson Studio

The three.js lessons (Advent, Philip's Fast, Jesse Tree, Christmas, Epiphany, Theophany) are studio lessons now:
`courses/celebrate-3d/`. Open one in the studio like any other lesson.

**Tricks for moving his people and scenes** (head turns and tilts, lying down, things appearing, camera moves): `docs/3d-tricks.md`.
Add a row there whenever you make a new one.

| Tab | What you do there |
|---|---|
| **Script & recording** | Change any line's words and a question's answers, and record each line. Quotations are locked (they stay exactly as the source says). Write your intro and outro before their last sentence. Your recording always wins over the computer voice. |
| **3D preview** | Click along like a kid would. **Play along / Just watch**: in Just watch the questions answer themselves and only the quiz at the end waits (with **Skip quiz**); families get the same choice in Watch & Sing. Add your pictures. **Save the click-along page**: the lesson as one file, for the apps or a website. |
| **Video & approval** | **Make the computer voice** for lines you haven't recorded. **Approve and send to Angelio** puts the click-along itself in Watch & Sing (no video needed). **Make the video** is optional (`lesson.mp4`, to keep or share). |

**Does:** your voice, words, answers, pictures, intro and outro; preview; the video and its poster; Watch & Sing with
its quiz, words and sources; the quote check.
**Doesn't (yet):** music under the voice, your camera bubble, moving things around the room (that's still lesson.yml),
your own poses (until your `<body>-poses.vox` files, a cast member with `figure: <slug>` is your idle model in a `look`,
from `voxels/` or Angelio's variations; without one, a grey stand-in).

**In Watch & Sing** (Dec 2026): kids play the click-along there, not a video. Sending uploads one file
(`click-along.json`: the lesson with its voice and pictures, about 1–2 MB) as the lesson's `lesson3d`; Watch & Sing's
`lesson3d.html` plays it with its copy of this engine, and trip mode saves that file instead of a video. Answers sit in a
new random order every play. **After changing anything in `three/`**, run `node tools/lesson3d-sync.mjs` at the repo root
and bump `apps/watch/public/sw.js` VERSION (`npm test` fails while the copies differ).

**The smooth look** (Dec 2026): `stage.smooth: true` draws every person and voxel prop as one skin instead of a pile of
cubes, so no grid shows between the blocks (`soft` and `round` go further; `docs/3d-tricks.md`). Lessons without it are
unchanged.

**Grown-up cards** (Dec 2026): `cards: missal` on a lesson, with `missal` in its `kits:`, gives the title, quotation,
question, recap and words bar a missal's look: parchment, red rubrics, a big red first letter on the quotation, book
letters (Spectral, packed into `kits/missal.js` by `tools/missal-kit.mjs`; its licence: `fonts/Spectral-OFL.txt`).
The page's controls follow (Play, the timeline, Play along / Just watch: `body.missal` in `page.html`).
A true/false statement sits on its own slip of paper there (white letters were lost over a bright room).
Lessons without it keep the kids cards and the kids controls.

**Grown-up light and a lesson's own staging** (Dec 2026): beside any room's `set:` (the stage or an away place),
`caravaggio: { from, at, power, angle, keep, bounce }` turns the room's lights down and adds one warm spotlight with
soft shadows; `marks:` and `shots:` there add the lesson's own places and camera shots to the set's (the lesson's win).
The tall people are cast like anyone: `figure: tall-host-idle` (`tall-priest-`: cassock and stole, for confession;
`tall-priest-mass-`: alb and chasuble; `tall-priest-east-`: Byzantine vestments; `tall-woman-`; `tall-groom-`: a dinner
jacket), `size: 0.9302`. A priest at a liturgy is vested. They are drawn in real colors, all alike: give each person their own with
`look: { skin: "#80502c", hair: "#14100e", eyes: "#120b07" }` (what you leave out stays as drawn; skins we use, fair to
deep: `#f0c69a` `#e2b085` `#d9a877` `#c99263` `#b9824f` `#a8703f` `#80502c` `#5e3a20`; hair: `#14100e` black, `#2e1c10`,
`#4a2a16`, `#8a4a22` auburn, `#b98b45` blond, `#6c6c72` grey). A mix in every lesson, and no music. **Quotations over the whole picture:**
`quotes: motion` (his pick, Dec 22, 2026): each quotation fills the picture and every word comes in as the voice says
it; 20 words or fewer is `candle` (dark church, beams, dust, glowing words), longer is `page` (a missal's page: red rule,
ribbon, big first letter); `quote: { …, motion: page | candle | off }` chooses by hand; the quotation stays 1.9 s after
its last word (its source comes in then), so the lesson gets about 1.4 s longer for each. Every grown-up lesson has it; it works in any 3D lesson. The thumbnail:
`poster: { at: 30, side: right }` (the lesson at that second, its title large in the lower left or right; the studio's
`/three?id=…&poster=1`; without it the poster is the title card). A big painting:
the `gallery` kit. First lesson: `courses/grown-ups-3d/01-confession`. Lessons without these are unchanged.

**Cutting away** (Dec 2026): `stage.away: { creation: { set: creation } }` adds a whole other place; a cue `go: creation`
cuts there (its own shots and parts, e.g. `light: creation.bang`), and `go: home` cuts back to the room. The classroom
(`kits/believe.js`) is home base; cut away whenever something can be shown as a whole scene.

## The voice, line by line

1. Your recording (`audio/<line>.wav`), timed by Whisper, so a cue on a word still lands on that word.
2. Else the computer voice (`tts/<line>.m4a`, made by **Make the computer voice**).
3. Else a beep, so you can still preview.

A cue pinned to words you took out of a line moves to the line's start, and the 3D preview tab says so.

A lesson's `voice: { speaker: "qwen:<name>" }` is one of his own voices (`voices/README.md`), made on his Mac by
`node scripts/three-voice.mjs <course>/<lesson>`. Then `node scripts/three-speech-check.mjs <course>/<lesson>`:
Whisper listens to every line and lists the ones where a word differs from the script.

**Setting up the computer voice on the Mac** (once): `python3 -m pip install kokoro-onnx==0.4.9 pyyaml numpy`, then
put its two model files from the kokoro-onnx releases (`kokoro-v1.0.int8.onnx`, `voices-v1.0.bin`, about 115 MB)
in `three/models/` (or point `KOKORO_MODELS` at them). Advent, Christmas, Epiphany and Theophany already have theirs.

## Where things are

- `core.js`, `player.js`, `page.html`: the 3D lesson engine and its page (from the samples). `export.js`: makes the video.
- `kits/<name>.js`: each lesson's own rooms and props. A lesson names its kits: `kits: [christmas]`.
- `voice.py`: the computer voice. `clip_check.py`: finds sentences that stop too early (`qwen_say.py` uses it to retake them). `../studio/three.mjs`: the studio's side. `../scripts/three*.mjs`: shared helpers.
- A lesson.yml is the samples' format (`stage:`, `sections:` with `say`, `cues`, `ask`), plus `status`, `course`,
  `number` and `watch_id`. `watch_id: what-is-advent-3d` gives it its own place in Watch & Sing; `replaces:
  what-is-advent` would put it over the old video instead.
- **Several voices** (Dec 2026): `voice: { speaker: …, cast: { jesus: { speaker: "qwen:jesus", speed: 0.95 } } }`, then in a section
  `voices: { "Come, and you": jesus }`: from those words to the end of the sentence, Jesus says it. A speech bubble shows over the
  person on stage with that name (`jesus`, `jesus-b`…); if he goes by another name there, add `on_stage: mary`.
- Tests: `test/three.test.js` (every 3D lesson opens and plays, edits, voice timing).
