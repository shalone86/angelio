# Music: lesson acoustic pack, chant tones, Music Town (Dec 17, 2026)

**Branch:** `claude/project-thread-nsjgfk` (branched off `wip/season-3d`). Not on main. Merging deploys every app: ask him first.

**Status:** step 1 done (lesson acoustic pack wired). Steps 2-3 next.
**Next step:** step 2: extra delay on the Bouncy Chip-Pluck lead; Eastern tones 3, 5, 7; a few Latin psalm tones; wire into the arcade games.

His order (Dec 17):
1. Wire the lesson acoustic pack (VCSL, `workshop/three/vcsl-pack.js`) into Watch & Sing's 3D lessons.
   - Done: page.html, studio `three.mjs` and `tools/lesson3d-sync.mjs` load `vcsl-pack.js`; `player.js` renders with
     `engine: "vcsl"` when the pack loaded (a lesson can still say `music.engine: boba`). Watch sw.js v80 lists it.
   - The pack plays ~3 dB softer than Boba, so `render()` lifts vcsl x1.4 to keep his 8% volume the same.
   - The studio now serves `/three/music.js`, `boba-synth.js`, `vcsl-pack.js` (before, the preview 404'd them).
2. Arcade: more stereo delay on the lead, all 8 Eastern tones + a few Latin psalm tones, shuffled in the games, music toggle.
3. Music Town: a Listen tab inside Watch & Sing (prototype for his review, not live).
