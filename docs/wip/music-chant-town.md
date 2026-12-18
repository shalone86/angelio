# Music: lesson acoustic pack, chant tones, Music Town (Dec 17, 2026)

**Branch:** `claude/project-thread-nsjgfk` (branched off `wip/season-3d`). Not on main. Merging deploys every app: ask him first.

**Status (Dec 18, 8:16 PM ET Dec 17):** Music Town is on the back burner (his words: "The walk mode is interesting but it doesn't work exactly the way I imagined. We'll come back to that. And let's put the music town on the back burner for now."). Round 7 (walk mode + beach picnic) is the last state, here and in the preview artifact (claude.ai/artifact/R4grhzB8dPLnxoT4GaJehi). Not live, not merged. Acoustic pack and games music are live from main.
**Next step when he picks it up:** ask how he pictured walk mode (what's different from tap-to-walk, tap-to-say-hi), then go from there. Build: `node workshop/three/music-test/make-voxel-town.mjs <out.html>`.

Walk mode (round 7, his ask: orbiting feels impersonal; tap to walk, tap to meet people):
- Orbit stays the default. 🚶 Walk (under Look around) puts "me" in town: a body from `ME_KEYS` with his random colors, saved in localStorage `musictown:me`. Tap yourself for a new look (✨).
- Tap the ground: walk there (`meStep` -> `walkOn`, A* round props). Tap a person: walk over; they stop and wait (`waitFor`, 15 s), then 👋 both ways (`hello`). Animals answer with their sound.
- Camera follows me gently; the round 🔄 button (top right, only in look mode) goes back to orbit; ✕ Back to the player.
- `tapAt` was lost in round 2 (326726a0), so tap-to-say-hi was broken: restored.
- Walkers stuck behind people who stand still (1.5 s wait, then squeeze fails) now plan a way round them (`findWay(..., round)`: their spots cost 25x, so a way always exists; `a.detour` keeps the waypoints, `detourT` 3 s between plans).

Round 6b (his ask: no shoving still people, no zipping; the beach picnic left):
- Walkers never step into anyone: `walkOn` tries straight, then ±0.45/0.9/1.4 rad, else waits 1.5 s, then squeezes. `separate()` doesn't move someone standing still when the other one is moving. No speed cap, so no zips.
- The sandcastle kids stay put (`shift()` only rotates the fishers). There never was a picnic in the code, so round 7 adds one: a checked blanket and basket at `PICNIC` (104,-36) with two people sitting (role "picnic").

Town square (round 6, his ask: everyone gathered south of the fountain; the music should start on entering; are hobbies loops?):
- Solos: only 3 people come to the band (`pickListeners()`, mostly the nearest, a different few each solo); before, every free person within 75 came and stood south of the fountain.
- The square's two benches moved to the open north side ([8,-29], [20,-23]); grandma feeds the birds at (-4,-16). Square walkers' spot (`POIS[0]`) is the north side.
- Music: the first tap or key anywhere starts the song (`kick`, pointerup/keydown, so phones count it as a tap). In the app, the button that opens the town will start it.
- Hobbies take turns (`shift()`): the fishers and sandcastle kids go home for 35 to 80 s every 70 to 160 s, then come back. Fishers sometimes catch a fish (🐟).
- Townsfolk sometimes go and watch something (`WATCH`): the boats from the beach, the sandcastle, the tag game, the sheep, the monks' garden.

Town square (round 4):
- `SQUARE` box and `SQUARE_ROOM = 1`: `roomy()` re-picks a resident's, stroller's or nun's next task when 2 others are already in or headed to the square.
- `walkTo` sets `avoidSq` for people heading outside the square: A* costs 4x in square cells, so they go round.
- Nobody lives round the square (`HOMES` = houses 8 and up, 12 residents); the mail only calls where people live. A house with no room at its door gets `H.shut`.
- A* costs 12x in square cells for people headed elsewhere. The mayor starts on the east side.
- Priest blesses from the church steps, not the square. The nun's walk is a loop on the east side.
- Pinned workers are stamped into SOLID after their first pushOut, so walkers path round them.

Town collisions (round 3, voxel-town.js "walking" section):
- `buildSolid()` (end of setSeason) rasterizes every static mesh at body height (y 0.6 to 7.5) into a 1-unit grid, then a distance field. Meshes with `userData.noBlock` (sea, pier deck, ball, lanterns, sky…) don't block.
- Paths: A* on the grid (8 ways), then straightened. Level 1 keeps 3.2 from props, level 2 (wide models) 4.0.
- Bodies: `roomOf(key)` = the widest corner of the model at body height + 0.4 (they turn). Animals: 0.7 of the box. `separate()` keeps every pair apart; pinned and seated people and the fetch girl (between throws) don't get pushed.
- Monks kneel beside a bed, one to a bed; benches seat one; garden rows 13 apart.
- Check scripts lived in /tmp (Node + three.js, no browser here): overlap = shared voxel cells between bodies and with props.

His order (Dec 17):
1. Wire the lesson acoustic pack (VCSL, `workshop/three/vcsl-pack.js`) into Watch & Sing's 3D lessons.
   - Done: page.html, studio `three.mjs` and `tools/lesson3d-sync.mjs` load `vcsl-pack.js`; `player.js` renders with
     `engine: "vcsl"` when the pack loaded (a lesson can still say `music.engine: boba`). Watch sw.js v80 lists it.
   - The pack plays ~3 dB softer than Boba, so `render()` lifts vcsl x1.4 to keep his 8% volume the same.
   - The studio now serves `/three/music.js`, `boba-synth.js`, `vcsl-pack.js` (before, the preview 404'd them).
2. Arcade: more stereo delay on the lead, all 8 Eastern tones + a few Latin psalm tones, shuffled in the games, music toggle.
3. Music Town: a Listen tab inside Watch & Sing (prototype for his review, not live).

Step 2a (done, waiting on his ear):
- `arcade-music.js`: new space `wide` (dotted-1/8 + 1/4 ping-pong, more feedback); chipPluck gets +0.16 lead echo in any wet space.
- All 8 Eastern tones (prostopinije) + Latin 8G and tonus peregrinus. Each song has `src` and `check` (what's a guess).
  Tones are shaped from the MCI phrase descriptions, not copied from notation: they need his check against the book.
  Latin tones are from memory. kyrie-simple, trisagion, alleluia-chant are new tunes (group `tune`), not the real chants.
- Audition page: `node workshop/three/music-test/make-arcade.mjs <out.html>`.

Step 3 (prototype, sent for review, not in the app):
- `node workshop/three/music-test/make-town.mjs <out.html>`: a standalone page in Watch's own CSS with a "🎵 Listen" tab.
  Houses per season (Advent, Christmas, Lent, Easter, All Year) + a Chant Church; the season it is now is marked "Now"
  with a big Play button; tapping a house lists its songs; a player bar (back, pause, next) shuffles with no repeats.
- His recorded songs (Christ Was Born, Palm Sunday, 2 Resurrection songs) come from angelio.org/watch (can't play in the
  review page); hymns use LessonMusic (acoustic pack), chant uses ArcadeMusic (chip flute, wide echo).
- Which song goes in which house is my pick: ask him.

Dec 17, 21:11: his real Music Town idea (pasted from his other chat): a living 3D voxel town synced to the music's beat and
sections. Kids stroll, hop on downbeats, wave, carry bread, tend flowers, ring a bell, sit on benches, pet the lamb/birds.
Breakdowns: town calms (sit, sway, watch clouds). Solos: a town-square musician (St. Cecilia / drummer / bassist) jams by
the fountain while kids gather. Optional taps (wave/hop); "Hide Player" = full-screen chill mode. Seasonal looks + playlists:
Advent (indigo twilight, lanterns, wreath), Christmas (snow, gold windows, Nativity, star), Lent (purple dusk, candles,
olive trees), Easter (golden morning, flowers, banners), Fall (amber trees, leaves), All Saints (halo sky, saints with
symbols). Player bar: 3 shelves (This Season · Eastern Tones & Arcade · Lesson Songs), play/pause, next/prev, shuffle,
season picker, Watch Town. Reuse his voxel models first; anything new shows in the Lesson Studio list.


## Dec 17, later: all-chiptune band
- He liked Tone 8 styles 5, 6, 7 (favorites 5 and 7) and asked to hear them with all chiptune sounds. Idea: each song in several styles, kids pick.
- `ArcadeMusic.schedule(..., { band: "chip" })` (and `render(..., { band })`): chords become a soft hollow square, bass a triangle, drums noise/blip. Default stays the studio band.
- Audition: `workshop/three/music-test/make-tone-chip.mjs` (styles 5-7 x studio/chip x 5 leads).
- Next: his pick on band + lead, then the voxel Music Town.

## Dec 17, 4:30 PM ET: his picks, and the acoustic pack is live

- **Status:** the acoustic pack (lessons only) is on main and live (Watch sw v81, deploy 21:32Z). Tones and Music Town stay on this branch.
- **His pick for the tones:** Chip Bell lead + all-chiptune band, for every tone. He likes styles 5, 6 and 7 (5 and 7 most), and wants each song in several styles kids can pick.
- **Solos page:** `music-test/make-tone-solos.mjs` (Tone 8, styles 5-7, Play through or one part at a time). Style 6 has no drums except in its drum and percussion solos.
- **Music Town:** `make-voxel-town.mjs` builds `music-test/voxel-town.html` from `voxel-town.js` + `voxel-town.css` (his voxel people, Bell Tower house, tower and bell, Diorama props). Node smoke test passed (all 6 seasons, sections change, pause, Watch Town); not seen in a browser yet.
- **Next step:** his look at the town; then put Chip Bell + chip band on the tones in the games.

## Dec 17, 4:50 PM ET: tones in the arcade games
- **Status:** the 7 arcade games (not Bell Tower) play the 13 chant tones in his 3 styles, Chip Bell + chip band, from
  `kit/game-music.js` + `kit/arcade-music.js` (master copy now in kit/, the workshop copy is synced by kit-sync).
  Shuffle never repeats a chant back to back; each song is theme, two random solos (never the same one twice in a row,
  also across songs), theme. 🎵/🔇 in each game's top bar (one switch for every game). Quieter under the voice
  (`isTalking()` in kit/tts.js). Tests: template/test/game-music.test.js. On the branch only, not merged.
- **Next step:** a preview of one game for him; then Music Town round 2 (his Dec 17 4:44 PM list: rotate in chill mode,
  almost no buttons, collisions, real walk/fly animations, more animals and pets, people in and out of houses and
  handing things over with emoji chat, beach + pier + fishing + rowing, priests, nuns, monks, town twice as big).

## Status, Dec 17, 5:10 PM ET
- Games music 30% quieter (game-music.js volume 0.21), on the branch, waits on his yes to merge.
- Music Town round 2 in workshop/three/music-test (preview: artifact "Music Town: living voxel town"):
  town about twice as big (beach, pier with 2 fishers, 2 row boats, 3-stall market, monastery garden with 2 monks,
  farm pasture, park with tag and fetch, 18 houses people go in and out of), mail carrier hand-offs, gifts, chats with
  emoji bubbles, priest + server blessing, nun with a line of kids, rigged animals (legs walk, wings flap, tails wag),
  people steer round props, Look around mode (drag, pinch, tap ground) with ✕ Back, calm player (▶, ⏭, Songs).
  Music Town is 30% quieter too. Smoke test passes in Node; not yet seen on a real screen.
- Next: his feedback on the preview; then new pieces onto the Drawings checklist before it goes in Watch & Sing.
