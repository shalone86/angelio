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

**Cutting away** (Dec 2026): `stage.away: { creation: { set: creation } }` adds a whole other place; a cue `go: creation`
cuts there (its own shots and parts, e.g. `light: creation.bang`), and `go: home` cuts back to the room. The classroom
(`kits/believe.js`) is home base; cut away whenever something can be shown as a whole scene.

## The voice, line by line

1. Your recording (`audio/<line>.wav`), timed by Whisper, so a cue on a word still lands on that word.
2. Else the computer voice (`tts/<line>.m4a`, made by **Make the computer voice**).
3. Else a beep, so you can still preview.

A cue pinned to words you took out of a line moves to the line's start, and the 3D preview tab says so.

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
- **The teacher's mouth**: with `stage: { mouths: true }`, whoever stands on the host's mark (`host` or `lectern-side`) in the lesson's own room moves his mouth with every word no `voices:` gives to somebody else (his note, Dec 26: "none of the hosts have their mouths moving").
- **Echo** (his picks, Dec 26, 2026): `fx: soft` on an angel in `voice.cast`, a little room around the voice; `fx: sky` on God the Father, whose words repeat far away as they fade: `god: { speaker: "qwen:saint-john-old", speed: 0.9, fx: sky }`. "The Father's voice said" stays with the host. Made by `voice_fx.py` as the line is recorded.
- **His own voice as host** (`speaker: "qwen:own-b"`, `figure: host-dad-idle`; the mom host is `host-mom-idle`): the readings stay on his Mac (`~/catechism-voices/refs-own`), never in the repo. `qwen_flow.py` says a line's sentences in one breath, because alone each came out flat, and keeps the take nearest the one he picked (`own-b.json` beside the reading) whose ending isn't cut.
- Tests: `test/three.test.js` (every 3D lesson opens and plays, edits, voice timing).

## Every candle burns (Dec 23, 2026)

A small warm flame box, or a small flame made of voxels, becomes a living flame with a soft glow by itself (`lightCandles` in `core.js`):
nothing to write in a kit. For a fire bowl or campfire, put `mesh.userData.flame = 0.42` on two or three flame boxes (how tall each burns,
in meters) over a bed of coals. `mesh.userData.stayFlame = true` keeps a flame as it is drawn.

## People sing (Dec 26, 2026)

`{ at: and we sing, sing: true }`: small music notes float up over everybody in the picture there. `sing: dunstan` or
`sing: [mom, dad]`: only over them. It ends by itself with the section or a `go:`; `sing: none` ends it sooner. **Use it every time
the words say that people we see are singing**, never for "they kept their songs". No kit needed (`songNotes` in `core.js`).

## Somebody is healed (Dec 23, 2026)

`{ at: "And Lucy's mother", mother: { heal: true, pose: stand, eyes: normal } }`: gold and white blocks of light rise around that person
for about 4 seconds, with a warm glow behind. **Use it every time somebody is healed in a lesson** (his ask), at the word that says so,
with nobody walking in front and no cut for 4 seconds. The light comes by itself: God heals, so never a beam from a saint's hand.

`emperor: { burned: true, eyes: sad }` turns the skin of his face red (his note, Dec 24, 2026); his `heal: true` takes the red away again.

`{ at: "His mother and", mother: { pose: hands-up, eyes: wide } }`: amazed, both hands up and the eyes a little taller with a big shine (his note, Dec 25, 2026). `eyes: normal` and another pose end it.
The cast entry needs its `look: { skin }`.

## Metal and gear (Dec 23, 2026)

Armor, blades, bronze and gold shine when a block is painted in one of the `METALS` colors of `core.js`: steel `#c3cbd6` `#a8b2bf`
`#8a94a2`, mail `#6f7885`, bronze `#cf9752` `#ad7b3b`, gold `#e9ba42` `#c8992d`. Use them for metal only. Older figures keep their dull
iron; to make one shine in a lesson: `recolor: { "#aeb4bc": "#c3cbd6", "#8d949e": "#a8b2bf" }`.

A soldier with a weapon: an `-armed-idle` figure plus `gear`, with `soldiers` in `kits`:
`guard: { body: man, figure: roman-legionary-armed-idle, mark: s1, gear: [roman-spear, roman-shield] }`. The weapon stands in the hand
held out, the shield hangs beside the other arm, and both walk and bob along. The weapons are listed at the top of `kits/soldiers.js`.
Weapons are carried or stand still: nobody in a lesson is seen being struck.
