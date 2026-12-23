# Season 3D lessons: his notes (Dec 15, 2026)

**New model? Start with `docs/wip/HANDOFF.md`** (Dec 16 handoff: status, his rules, voices, music, scenes).

**Status (Dec 16):** 7 celebrate-3d lessons drafted on branch `wip/season-3d` (NOT live; a push to main deploys: ask him
first). Approved by him: Advent, Philip's Fast, Jesse Tree, Christmas (Dec 16, with music: "Christmas is good!"). Not reviewed: Epiphany, Theophany,
Birthday. Church icons are voxel icons in gold foil (he liked those better than photo icons); the feast's real icon stays
on the tetrapod. Incense smoke from his censer voxel (#ccffff, ported from Candle Rack) is in core.js.
**Latin church (Dec 16, his priority, "only that for now"):** `three/kits/latin.js` set `latin-church` (advent.js's
`church` wraps it: season colors, wreath). Platform 3 steps up, altar, tabernacle centered against the wall with the red
lamp, bishop's + priest's chairs left, ambo right, credence with cruets/chalice/paten, pews, 2 glowing stained-glass
windows sunk 1 voxel with colored light. Pieces on his Drawings checklist (lesson-latin-*). Test page:
`node three/church-test/make.mjs latin out.html` (drag to look around). His notes (Dec 16) done: back windows twice as
wide, one voxel for Christ's head, side windows, the whole building (4 walls, doors, window over them, ceiling, gabled
roof, path), Mary and Jesus statues (his mary-idle / jesus-idle, passed in by scripts/three.mjs) by the doors with the
Diorama candle rack in front of each; his posed statues (voxels/lesson-latin-statue-*.vox, Dec 16). Interior DONE (his word, Dec 16); exterior later, not needed now. Not wired yet:
his uploads replacing the set pieces (only props read uploads).
**LIVE (Dec 16): Christmas, Advent, Philip's Fast, What Is the Trinity?, Who Is God?, and What Is Epiphany? sent to Watch & Sing with his approval (`what-is-christmas-3d`, `what-is-advent-3d`, `what-is-philips-fast-3d`, `what-is-the-trinity`, `who-is-god`, `what-is-epiphany-3d`) with Celestial Glow `1280×720` thumbnails; `main` has fast Play audio startup, Boba Beats synth engine (`sw.js` `v76`), bass octave fixes, global shadow-bias + `1024` shadow map fix, `tilt` look-up, and Watch Home voxel course thumbnails.**
**Standing Byzantine church rule (Dec 16):** whenever `byzantine-church` is used, keep parishioners in neat rows with a center aisle, the tetrapod with the season/feast's icon, the censing priest, two altar boys with ripidia, and `camera: liturgy`.
**Locked 3D thumbnail pipeline & How We Celebrate course scene (Dec 16):** Option 1 Celestial Glow (no bubbles) in `workshop/three/thumb.html` + strict solid-bounds hero auto-framing (~58% height, `InstancedMesh`-aware, ignoring glows/hitboxes) + **Fredoka 700**. `thumb:` configured on `01-who-is-god`, `02-what-is-the-trinity` (Option 2 Royal Violet 3/4), `01-advent`, `02-philips-fast`, `04-christmas`. `celebrate` (`course-celebrate`) added to `course-scenes.js` and approved.
**Jesse Tree (Dec 16):** done (per Shalone; still `status: draft` with Kokoro voice and no `thumb:` yet).
**Boba Beats synth & new grooves (Dec 16):** ported `boba-synth.js` (CC0 `shalone86/bubble-apps` `instruments.js`, `drums.js`, `popkits.js`, `graph.js` IRs) into `workshop/three/` + `lesson3d-sync.mjs` (`sw.js` `v76`). `music.js` now uses Boba instruments/soda+brush kits across all 10 tracks (4 hymns + `joyful-bossa`, `holy-hiphop`, `all-creatures-blues`, `praise-bright`, `we-three-kings-bossa`, `amazing-grace-lofi`), all rendering in ~268–479 ms with bass dropped an octave (`MIDI 31..41`), clash-free voicings, clamped bass durations, and `holy-hiphop` locked strictly to D major.
**Watch course cards & name (Dec 16):** renamed live `celebrate` course `"How We Celebrate (3D)"` → `"How We Celebrate"` (`watchTitle: How We Celebrate`); Watch Home page & All Courses cards now render matching voxel course banners (`scene-hero.js` `still: true`, `app.js`, `app.css`).
**Who Is God? redo (Dec 16):** Option 2 (`Deep Cosmic Indigo 3/4`) thumbnail locked, ALL 23 `arcas` clips ready, `voice.py` squished-word comma-pause bug fixed (`explain-4` morning/school/sleep now `1.21s` / `1.08s` / `1.37s`), `core.js` `lie` squishes back hair so sleeping boy rests flush on the bed, `0` collisions, quotes matched, published to Watch & Sing.
**Epiphany redo (Dec 16):** approved and live (`what-is-epiphany-3d`), Option 2 (**Golden Epiphany 3/4**) thumbnail locked, fixed all 8 collisions (`christmas.js` & `epiphany.js` — `0` on `05-epiphany` & `04-christmas`), dressed Magi in crimson/sapphire/emerald royal robes matching their crowns, added Jesus `halo: true` on Jordan, added `we-three-kings-bossa` (8%), regenerated all 20 `arcas` TTS clips (Whisper-checked, zero squished words), fixed `gifts-close` framing, eliminated outdoor/church voxel seam lines globally via `core.js` shadow bias (`-0.002` / `normalBias: 0.035`) + `1024` shadow maps, and added `tilt` look-up at the door blessing.
**Live redo priority (Dec 16):** **Theophany**, **Birthday** — one at a time.
**Advent redo (Dec 16):** approved and sent to Watch & Sing. Arcas voice (he rejected Apollo), music `veni-emmanuel` at 8%; new Latin church; 0 collisions.
**Philip's Fast redo (Dec 16):** approved and sent to Watch & Sing (`what-is-philips-fast-3d`). Helena voice (`whisper-cli` checked), `veni-emmanuel` at 8%, `SETS.family` wall cutout + `outside({ day: 0 })` night view, and `byzantine-church` with neat rows, tetrapod (Nativity icon), purple-vested priest censing, and altar boys; 0 collisions, `heldclip2` clean, `check-quotes` & `three.test.js` 6/6 pass.
**Next step:**
1. Music (in progress): `workshop/three/music.js` (hymn notes → WebAudio chiptune lead + lofi beat, works offline for
   the video); sample page `three/music-test/make.mjs` sent to him Dec 16: Adeste Fideles (8 bars), Silent Night (16).
   His notes (Dec 16): make it lofi JAZZ: brushes with lots of swing, the hymn as a jazz solo (recognizable, with pushes,
   lay-backs, turns, gentle accidentals), e-piano/bell sounds, warm reverb, 1/8 echo 10–30%. Done (v2, `improvise()`),
   sample republished. His notes (2): fewer accidentals and notes (room to breathe), Silent Night 86 bpm, no crackle/clicks,
   a double bass, 16 bars is the sweet spot: done (v3). Christmas uses `music: { song: adeste, volume }` (he picked it);
   three/player.js mixes it under the voice with LessonMusic.mix (ducks under speech, up a little in pauses; in the video
   too). His volume page: three/music-test/knob.mjs (artifact "Christmas: music volume", slug 32a4f4fb-…, db doc
   mix/04-christmas: {volume, picks}); he picked 8% (volume: 0.08) for Christmas, Dec 16. Likely a good default for all. Before live: Watch's
   lesson3d.html must load js/lesson3d/music.js (lesson3d-sync + sw.js ASSETS). Then: play it in three/player.js under the voice (and in the video export).
1a. Speed fix (Dec 16): building a whole lesson's music at once took 93 s (a browser works on every waiting note), so
   Christmas wouldn't play on his phone. Now LessonMusic.render() builds one loop a bar at a time (5 s) and mix() loops it.
   NEXT (his wish): use Boba Beats' sounds for the lesson music: his own CC0 repo shalone86/bubble-apps, `boba/web/js/`
   (instruments.js: E-Piano, Piano, Kalimba, Music Box, Choir, Strings…; drums.js + popkits.js: kits incl. a Brush and an
   Upright bass; graph.js: Room/Hall/Plate/Cathedral reverbs, Ping-pong/Tape/Slap echoes, masters). All synthesized, built
   to run live and offline. Port only the sound engine (not the app) into workshop/three/, and play music.js's notes
   through it. Credit: CC0 (lamejs/Fredoka not needed).
1b. Voices (his pick, Dec 16): Cloudflare Aura-2 for every 3D lesson, `arcas` for men (Apollo rejected later that day), `helena` for women (three/voice.py
   speaker without "_" = Aura, fetched from angelio.org/watch/api/tts; `respell:` fixes words: Catechism → Katakism, checked
   with Whisper). Done: believe-3d 01 and 02, Christmas (helena; Whisper can't hear "ch",
   he listened: plain "Catechism" and "magi" are right in both Apollo and Helena, so no respell). Still Kokoro: celebrate-3d 01–03, 05–07 (switch each; its say_as words need a
   `respell` that Aura says right: Gaudete, magi, Theophany, Victorinus). The voice is baked into the lesson file (works
   offline); the live Trinity and Who Is God change only when re-sent (ask him).
1c. His notes on the LIVE "What Is the Trinity?" (Dec 16), for when we come back to it after music (some may already be
   fixed in the engine): the window shows the old outside; the waiting/skip text gets in the way of tapping on small
   screens; the Catechism text box is too big; the water needs water fx (he has them in the Voxel Diorama); the dove
   doesn't look like a dove; Jesus' halo should be see-through and give off light; the script should say the priest
   immersed you in the water or poured water over you three times (his word choice, Dec 16: "immersed", the
   theological term);
   the family meal needs the Christmas fix (table one voxel lower, bread on hands).
1d. Later, his wish: games that say the same lines over and over should play saved recordings of them, not ask
   Cloudflare each time (less reliance on Cloudflare). Then the 3D player plays it under the voice and the video export
   includes it. No 3D lesson has music yet; he'll pick music for all of them (believe-3d 01, 02; celebrate-3d 01–07).
2. Then one lesson at a time: Epiphany (7 collisions to fix), Theophany (4), Birthday (0). Show each before the next.
2b. The Latin church (advent.js `church`, Gaudete), his notes Dec 16: sanctuary on a platform three steps up holding:
   the altar; the tabernacle centered behind it against the wall, the red sanctuary lamp beside it (the Diorama's
   procedural "lamp" in hub/public/games/diorama/scene.js); the bishop's and priest's chairs to the left of the altar;
   the ambo (right or left); a small credence table by the altar with the cruets and the chalice with its paten. New
   procedural props each get a Drawings checklist .vox. Reuse the Diorama/game models where they exist (pew, altar, lamp).
3. Later: bring his game effects into the lessons so they match (Match: foil/holographic cards `apps/match/public/js/card3d.js`;
   Porter/Procession lighting; Candle Rack flames and smoke `apps/candles/public/js/church.js`). Update Candle Rack's
   Byzantine church to this one (east.js `byzantine-church`), when he asks.
4. Before live: `node tools/lesson3d-sync.mjs`, bump Watch sw.js, `npm test`, ask him, push main, send each to Watch & Sing
   only after he approves it. Checklist .vox still missing: holy-eve room/table, blessing-table, magi-gifts, desk-calendar.
5. Still to show him: old-man-poses and man-beard-poses variations (beside the originals).
Check tools: `workshop/three/dev/` (collisions, screenshots, cue times). Phone pages: claude.ai artifacts (see below).
His poses files (Dec 16): 12 frames per body (three/README.md, docs/diorama-poses.md); the #00FF00 hand voxel is drawn in skin
and held things sit on it (`holds:` cues, hand to hand); left-hand hold and arm-over-idle are made from his frames.
Point: he picked A (Dec 16): his reach with only the reaching arm, made in three/core.js `sheetFrames` until he draws frame 12.
Preview voices (local only; live uses the Cloudflare voice): woman af_bella, man bm_lewis. One host per series (Dec 22).
Phone review pages: `curl "http://localhost:5178/three?download=1&id=celebrate-3d/<lesson>"`, point its three.js script at
a `three.min.js` beside it, publish both as an artifact.

## Shared (engine, every lesson)
- [ ] Narrator's first shot: head too low in camera; the lectern beside him is too tall (and he clips into it in Jesse Tree).
- [ ] The window: one outside world for every lesson: sky, clouds, grass, a few trees; at night stars and a moon.
- [ ] Gold sparkle glows show artifacts (hard edges where the glow square cuts through things).
- [ ] Collision rules (like his games, hub/public/js/steer.js): nobody walks or stands inside people, tables, benches, mangers. Add an automatic check.
- [ ] Use his walk and prayer poses (he has them) for people walking and standing in scenes.
- [x] One host per series (his pick, Dec 19 and 22; it replaces "vary the teacher"): How We Celebrate is always Mom.
- [ ] True/false questions must show the question on screen, not only say it.
- [ ] Same-size figures (Mary holding Jesus came out twice the Magi's size).

## Per lesson
- Jesse Tree: narrator below and clipping into the stand; the Nativity scene is too short.
- Advent: narrator opening only; otherwise good.
- Philip's Fast: narrator opening; the poor man is inside the bench.
- Christmas: narrator opening; Joseph clips the crib; the shepherd clips the manger; baby Jesus' whole body should glow;
  sheep are half the size they should be; walking/prayer poses; "wise men" shot too zoomed on Jesus; Byzantine family clip into each other.
- Epiphany: narrator opening; window; Magi clipped together, then two pop in: walk in a line, one behind the other, with
  the walk pose, then pray; Mary twice the Magi's size; Isaiah holds a scroll out in front (like the altar boy's cross or Mary holding Jesus); myrrh clips Jesus.
- Theophany: narrator opening; window; the dove should flap (the bell tower dove, belltower belfry.js doveGrids; the dove at 0:43 is good);
  at 1:33 the blessing table is much taller than the priest; tap the cross, then tap the water three times; at the teacher
  part the kid walks through the other kids; the priest should lift his hand and hold a sprinkling brush.
- Is Christmas Really Jesus' Birthday?: narrator opening; Joseph clips the crib (0:20); 1:10 an ancient-style bishop, not
  modern; 1:27 the kid clips the table; the January 7 question isn't explained before it's asked; the true/false question doesn't show.
