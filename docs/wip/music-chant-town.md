# Music: lesson acoustic pack, chant tones, Music Town (Dec 17, 2026)

**Branch:** `claude/project-thread-nsjgfk` (branched off `wip/season-3d`). Not on main. Merging deploys every app: ask him first.

**Status:** step 1 done. Step 2a done (delay + tones, audition page sent); 2b (wire into games) next.
**Next step:** find the arcade games, add a shared shuffled-music module (no back-to-back repeats) with a music toggle.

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
