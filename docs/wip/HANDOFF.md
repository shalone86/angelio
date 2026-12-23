# Handoff: the 3D lessons (Dec 16, 2026)

**Read first:** `CLAUDE.md`, `workshop/CLAUDE.md`, `workshop/three/README.md`, then `docs/wip/season-3d.md` (the
running notes) and `docs/wip/game-notes.md` (game notes, nothing started). Everything is on branch **`wip/season-3d`**
(pull it). Nothing in this work is live yet.

**Status right now:** Christmas, Advent, Philip's Fast, What Is the Trinity?, Who Is God?, and What Is Epiphany? are LIVE in Watch & Sing (`what-is-christmas-3d`, `what-is-advent-3d`, `what-is-philips-fast-3d`, `what-is-the-trinity`, `who-is-god`, `what-is-epiphany-3d`), all sent Dec 16 with his approval and Celestial Glow thumbnails; Watch Home course thumbnails, Boba Beats synth engine, bass octave fixes, global shadow-bias + `1024` shadow map fix (`core.js` + `sw.js` `v76`), and `tilt` look-up support are merged and live on `main`.

**Earlier status:**
- **Latin church:** done (his words: "we're golden now"). He said the exterior can wait.
- **Christmas:** approved ("Christmas is good!") and live (locked thumbnail uploaded Dec 16).
- **Advent:** approved and live (locked thumbnail uploaded Dec 16).
- **Philip's Fast:** approved and live (Helena voice, `veni-emmanuel` at 8%, `SETS.family` night window, Divine Liturgy `byzantine-church`, locked thumbnail uploaded Dec 16).
- **What Is the Trinity? (`believe-3d/02-what-is-the-trinity`):** approved and live (`status: reviewed`, Option 2 Royal Violet 3/4 thumbnail, ALL 23 `arcas` TTS clips, `holy-god` at 8%, Latin church `SETS.font` with `priest: bless` hand motion & `0` collisions).
- **Jesse Tree:** done (his note, Dec 16; still `status: draft` with Kokoro voice and no `thumb:` yet).
- **Who Is God? (`believe-3d/01-who-is-god`):** approved and live (`status: reviewed`, Option 2 Deep Cosmic Indigo 3/4 thumbnail, ALL 23 `arcas` TTS clips, `voice.py` squished-word comma-pause bug fixed, `core.js` `lie` back hair squished flush on bed, `0` collisions, quotes matched).
- **How We Celebrate (`celebrate`):** renamed live from `"How We Celebrate (3D)"` → `"How We Celebrate"` (plus `watchTitle: How We Celebrate` in `celebrate-3d/course.yml`). Watch Home page & All Courses cards render the matching voxel course banner (`mountScene(..., { still: true })` in `apps/watch`).
- **Boba Beats synth engine (`workshop/three/boba-synth.js`):** ported (CC0 from `shalone86/bubble-apps`) into `music.js` + `page.html` + `lesson3d-sync.mjs` (`sw.js` `v76`), bass dropped 1 full octave across all 10 tracks (`MIDI 31..41`), clash-free voicings, bass clamped inside chord changes, and `holy-hiphop` boom-bap locked to D major diatonic harmony.
- **What Is Epiphany? (`celebrate-3d/05-epiphany`):** approved and live (`status: reviewed`, Option 2 Golden Epiphany 3/4 thumbnail, `0` collisions on `05-epiphany` & `04-christmas`, crimson/sapphire/emerald royal robes for Magi, Jesus `halo: true` on Jordan, `we-three-kings-bossa` at 8%, ALL 20 `arcas` TTS clips regenerated & Whisper-verified, global `core.js` shadow-bias + `1024` shadow map fix, `tilt` look-up at the door blessing, and `gifts-close` camera unblocked).
- **Next:** **Theophany** and **Birthday**, one at a time.
- **Standing rule (Dec 16): always show 3–4 thumbnail options** (Celestial Glow, Fredoka 700, solid-bounds framing) alongside every finished 3D video for him to choose from before locking it into `lesson.yml`.
- **Standing rule (Dec 16): always let him audition songs before putting them into a lesson** — vary tempos and styles (bright/upbeat/joyful options too; not every lesson needs a slow methodical song).

**His pose files are in the Studio (Dec 16):** man-poses, woman-poses, east-priest-poses, child-poses and
child-girl-poses (12 frames each) were uploaded to angelio.org's Drawings library, so they're his originals there now.
The Diorama reads boy, girl, mom and Eastern priest from them. Its dad is `man-beard-poses`, a variation still waiting
for his OK; the Latin `priest-poses` isn't drawn yet.

## Who he is and how he works

- Shalone Cason, he/him. He reviews on his **phone**, so every lesson is shown to him as a claude.ai artifact page
  (see "Showing him a lesson" below).
- **One lesson at a time.** Show each one and wait for his notes before starting the next, even if he lists several.
  Last time 7 were drafted at once and the same mistakes repeated in all of them.
- **Ask before every push to main** (it deploys everything). He has said merging is OK, but ask each time anyway.
- **Nothing goes to Watch & Sing until he approves that lesson.** Set `status: reviewed` only on a plain "approved"
  from him.
- No PRs unless he asks. Commit and push to `wip/season-3d` often, with `WIP:` messages.
- **Never ask him to paste the Studio admin key** (`ANGELIO_ADMIN_KEY`). He types it into `workshop/.env` himself.
- **Characters (his rule, Dec 17):** AI may make characters and props; each new one goes on his Drawings checklist with a .vox for his review. Search `docs/characters-and-props.md` first. Variations of his follow `docs/character-rules.md`.
- **Props, buildings and animals may be code-made,** but each goes on his Drawings checklist (art-content.js) with a
  downloadable .vox. His upload with the same slug wins.
- **Quotes are exact.** `npm run check` must pass.
- **He talks in short notes.** Do exactly what he names; ask only when it's truly unclear.
- **He gives visual notes with screenshots.** Fix what he points at, take your own screenshot to check it, then show him.
- **Reuse before inventing.** The Voxel Diorama (`hub/public/games/diorama/`) and the games already have many models
  (candle rack, lamp, pew, dove, water fx…). He reminds you of this.
- **Keep replies short and plain, no walls of text.** He likes a link plus 3–6 short bullets.

## His taste so far (from his notes)

- **3D lessons:** a click-along (not a video). No intro or outro. About 3 cut-away scenes per lesson (`go:`), so the room
  never gets boring. Home bases: the prayer corner (celebrate) and the bright classroom with the chalkboard (believe).
  He disliked the old house set.
- **Before showing a lesson, check these (his repeat notes):**
  - nobody clips into people or furniture
  - the narrator's head is framed well
  - figures are the same size
  - his walk and prayer poses are used
  - true/false questions show on screen
  - the window outside looks right
- **Statues:** marble in three tones, never flat:
  - skin is its own tone, the same everywhere, and nothing else uses it
  - clothes are a middle tone
  - eyes and hair are the darkest
  - a few blocks of the hair and clothes are a shade lighter or darker, never the skin
  - Jesus' halo stays gold; Mary has a crown of 12 gold stars
  He rejected both flat white and dark "carving" spots.
- **Icons in the Byzantine church:** voxel icons in gold foil, which he preferred to photos.
- **Byzantine church rule (Dec 16):** whenever `byzantine-church` is used, always use the Divine Liturgy layout — parishioners in neat rows with a center aisle (`row1-a..d`, `row2-a..d`), the `tetrapod` with the season/feast's icon (`image: ...`), the censing priest (`east-priest-cense`), both altar boys with ripidia (`east-server-ripidion-idle` on `server-l`/`server-r`), and `camera: liturgy`.
- **3D thumbnails & course scene (Dec 16):**
  - Locked thumbnail style: **Option 1 Celestial Glow (no bubbles)** in `workshop/three/thumb.html` (jewel 3-stop `thumb.bg` gradient, seamless warm radial halo, 4 stars, **Fredoka 700** uppercase `#FFE58A` title with `#5E3809` shadow). `studio/three.mjs` (`?poster=1`, used by `send-to-angelio.mjs`) serves `thumb.html` whenever `lesson.yml` defines `thumb:`.
  - **Strict hero sizing rule:** compute `solidBox` over visible solid meshes ONLY (`InstancedMesh` handled via instance matrices, strictly ignoring `userData.billboard` glows and invisible hitboxes), project all 8 corners onto camera right/up, and auto-fit to **~58% of total thumbnail height** (`88%` of the `472px` top hero band, max `62%` of `1280px` width) centered above the title.
  - Configured `thumb:` on `01-who-is-god` (globe + heart), `02-what-is-the-trinity` (Trinity triangle), `01-advent` (Advent wreath), `02-philips-fast` (Philip's Fast wreath), and `04-christmas` (Nativity characters + manger).
  - **How We Celebrate course scene (`course-celebrate`):** approved and added to `course-scenes.js` (festive arch + liturgical bunting, evergreen & star, wreath, gifts, lantern).
  - **How We Live course scene (`course-live`, Dec 23):** the two tablets of the Ten Commandments, a big heart and a small one, a basket of bread, a sprout. Made because the nightly Studio backup brought the new course into the library and `npm test` wants a scene for every course (a new course needs one, or the next deploy stops at the tests).
- **Wording:** "immersed" (the theological term) for baptism. Plain spellings "Catechism" and "magi" (no respelling).

## Voices

- Every 3D lesson uses **Cloudflare Aura-2**, pre-recorded into the lesson, so it works offline.
  - **Arcas** for a man teacher, **Helena** for a woman. He **rejected Apollo** after hearing a 15-voice comparison.
  - `lesson.yml`: `voice: { speaker: arcas }`.
  - Make the voice with `node scripts/three-voice.mjs <course>/<lesson>`. Delete `tts/voice.json` to force a full remake.
  - `three/voice.py` levels Aura voices to Helena's loudness (Arcas is peaky).
  - Check words with Whisper: `whisper-cli -m "$HOME/Library/Application Support/LyricsTranscriber/models/ggml-small.bin"`.
  - `respell:` fixes a word only in what is sent to the voice. None is in use.
- The Watch worker only allows these Aura voices: helena, thalia, luna, asteria, aurora, iris, cora, delia, harmonia,
  apollo, arcas, orion (`apps/watch/worker/index.js`). Adding more means a push to main, so ask him first.
- To redo in Arcas: What Is the Trinity? and Who Is God? (made in Apollo). Also celebrate-3d 03, 05, 06 and 07, which
  still use Kokoro voices (am_michael / af_bella), and Philip's Fast in Helena.
- Kokoro voices on his Mac are for rough local previews only.

## Music

- **The engine:** `workshop/three/music.js` (`LessonMusic`).
  - Hymn tunes are written as notes in `SONGS`: adeste, veni-emmanuel, silent-night.
  - Each plays as **lofi jazz**: brushes with swing, a double bass, an e-piano melody, warm reverb, a little echo.
  - **16 bars is his sweet spot.** No clicks or crackle.
  - `render()` builds one loop bar by bar (about 5 s on a phone). `mix()` loops it under the voice, quieter while he
    speaks and a little up in pauses.
  - In the player (`three/player.js`) the music runs on its own loop, so it doesn't stutter at quiz sounds. The video
    export uses the mixed track.
- **In a lesson:** `music: { song: veni-emmanuel, volume: 0.08 }`. **8% is his volume** (picked with his volume page,
  `three/music-test/knob.mjs`).
- **Songs so far:**
  - Christmas: Adeste ("O Come, All Ye Faithful").
  - Advent: Veni Emmanuel ("O Come, O Come, Emmanuel"). It was written from memory, so ask him if any part sounds off.
- **Suggested, not yet confirmed:**
  - Philip's Fast: Veni Emmanuel.
  - Jesse Tree: "Lo, How a Rose E'er Blooming". It needs a new `SONGS` entry.
- **Next, his wish: Boba Beats.** Port only the sound engine (not the app) from his CC0 repo **shalone86/bubble-apps**,
  folder `boba/web/js/`. It is not cloned on this Mac; attach it with add_repo.
  - `instruments.js`: E-Piano, Piano, Kalimba, Music Box, Choir, Strings…
  - `drums.js` and `popkits.js`: kits, including Brush and Upright bass.
  - `graph.js`: Room, Hall, Plate and Cathedral reverbs; Ping-pong, Tape and Slap echoes; masters.
  - The plan: put it in `workshop/three/`, keep music.js's notes and `improvise()`, and play them through Boba's
    instruments and effects. It has to work offline and in OfflineAudioContext (the video export).
- **Before live:** Watch's `lesson3d.html` and its sw.js ASSETS must load `js/lesson3d/music.js`.

## How scenes are built

- **One `lesson.yml` per lesson** (`workshop/courses/celebrate-3d/`, `believe-3d/`).
  - `stage:` has the home set, `cast` (his characters by `figure:` slug, dressed with `look:` marker colors) and
    `props`. `stage.away.<name>` are the cut-away scenes.
  - Each section's `cues` drive everything: `go:`, `camera:`, `light:` (one part or a list, since Dec 16), `show:`,
    `holds:` and so on.
  - Kits load from `kits:`.
- **Engine:** `workshop/three/core.js` (sets, props, figures, parts) and `player.js` (timeline, questions, audio, export).
  Kits are in `three/kits/*.js`. Each `SETS[name]` returns `{marks, shots, solids, solidNames, parts, tick}`.
- **The Latin church** (`kits/latin.js`, set `latin-church`; `advent.js`'s `church` wraps it with season colors, the
  wreath stand and the rose light):
  - Whole building: steps up to the sanctuary, altar, tabernacle and red lamp, chairs, ambo, credence table, pews,
    glowing stained glass, doors, ceiling and roof.
  - His posed marble Mary and Jesus by the doors, each with the Diorama's candle rack in front.
  - Look around it with `node three/church-test/make.mjs latin out.html` (drag to turn, pinch/scroll to zoom, WASD to walk).
  - Not wired yet: his own uploads replacing set pieces (only props read uploads; `OWN_PROPS` in `scripts/three.mjs`).
- **Checklist .vox files:** run `node tools/lesson3d-props.mjs` (the `LESSON3D_PROPS` map). The rows live in
  `hub/public/js/art-content.js`, group "lesson3d-props".
- **Check tools** (`workshop/three/dev/`, need the studio running on :5178):
  - `node collide.cjs <course/lesson>`: who bumps into what. Aim for 0.
  - `LID=<id> OUT=<dir> node shot2.cjs <root> '[["section",secs,"name"]]'`: screenshots at given moments.
  - `cues.cjs`: section start and end times and camera cues.
  - `heldclip2.cjs`: is a held thing in its holder's hand voxels?
- **Tests:** `node --test workshop/test/three.test.js` plays every 3D lesson. Run it after every change.
- **After changing `workshop/scripts/`:** `npm run studio-restart` (don't start a second copy).

## Showing him a lesson

1. `curl "http://localhost:5178/three?download=1&id=celebrate-3d/<lesson>" -o <dir>/index.html`
2. Change its three.js `<script src>` from the CDN to `three.min.js`, and put `three.min.js` (r128) beside it.
3. `publish_files` both as an artifact. Republish to the same slug, so his link stays the same.

Artifact pages can't fetch `data:` URLs (the player decodes audio with atob for that reason). Phones may show a cached
copy: tell him to close the page and reopen it.

Current pages (slug → what):

| Slug | Page |
|---|---|
| `4a8ffda2-32c1-4521-a104-4e4974370f84` | What Is Advent? |
| `04af37c9-c6cd-4cb5-9f02-175154d56f53` | Christmas |
| `8a687b43-1e54-466d-b3da-083857af6289` | Latin church (look around) |
| `08be7ab3-30d4-4823-a6c0-4724d9781e6b` | Byzantine church |
| `7eddbbee-dc4b-44ed-bff0-169bb46592c9` | Jesse Tree |
| `6e0f6ef4-afe2-4b80-8650-12a9a00fb721` | Birthday |
| `2b3a4b14-98a0-464c-995c-b3fbbed53a48` | Man's voice comparison |
| `32a4f4fb-9288-4d2e-b78e-d3f13182d5a0` | Music volume knob |

Philip's Fast's slug: find it with list_artifacts.

## Before anything goes live (ask him first)

1. `node tools/lesson3d-sync.mjs`. Make sure Watch's lesson3d.html and its sw.js ASSETS include `js/lesson3d/music.js`,
   then bump Watch's sw.js VERSION.
2. Run `npm test`.
3. Ask him, then push to main.
4. Send each lesson to Watch & Sing only once he has approved that lesson.

Still missing from the checklist (.vox): the holy-eve room and table, blessing-table, magi-gifts, desk-calendar.

## Later (his list, in rough order)

- The seasonal lessons, one at a time. Each one's own notes are in season-3d.md, "Per lesson".
- Redo What Is the Trinity? and Who Is God? in Arcas, with music and his Trinity notes (season-3d.md 1c).
- Boba Beats port.
- Bring his game effects into the lessons: Match foil cards, Candle Rack flames and smoke.
- Update Candle Rack's church to the new design.
- The game notes in `docs/wip/game-notes.md`.
- Show him the old-man-poses and man-beard-poses variations.
- After any new feature: remind him about the paid speech-checks plan (ROADMAP "Backburner"), but only once the
  character work is done.
