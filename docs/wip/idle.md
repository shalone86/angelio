# Standing still: idle poses and fidgets (code only)

**Status (Dec 21, 2026):** **live on main (Dec 21)**: his picks are in the 3D lesson engine (`workshop/three/core.js`, synced to Watch & Sing, sw v125; rows in `docs/3d-tricks.md`). **Yes:** pockets, behind back, arms crossed, thinking, Breathe, Shift, Glance ("sparingly to not distract"), all at 0.4. **No:** hand on hip, hands together in front, Mix.
Checked: `npm test` (every lesson plays), and the figures in a browser (each pose, walking). Not yet watched inside a whole lesson: the timing of leaning and glancing.
**Bob (his answer, Dec 21):** "keep bob, but add the new hair and fidget animations to it". Done: the bob is back; breathing, lean, glance and hair run on top. Compare page: `node docs/wip/idle-review/lesson-compare.mjs <out-dir>` (needs `npm install` in `workshop/`), then publish the three files.
**Poses in videos (his wish, Dec 21):** new videos mix the pose cues among idling background people, when it fits; old videos have no cues. What Is Advent? with the risen Jesus is live (R2 updated directly, Dec 21).
**Next step:** use the new cues in the next lesson (`dad: arms-crossed`…); the games (Diorama, Candle Rack…) don't have any of this yet.

![The stage in Mix: everyone in a pose of their own](idle-review/stage.png)

**Poses** (his stand frame, only the arms moved: same sleeve and hand colors):

| Pose | Man | Woman | Boy | Girl |
|---|---|---|---|---|
| Hand on hip | ✓ | ✓ | no (arm too short for an elbow) | no |
| Hands in pockets | ✓ | no (dress) | ✓ | no (dress) |
| Hands behind back | ✓ | ✓ | ✓ | ✓ |
| Arms crossed (one block more than the arms have) | ✓ | ✓ | ✓ | ✓ |
| Thinking (hand under the chin + head tipped) | ✓ | ✓ | ✓ (one hand) | ✓ (one hand) |
| Hands together in front (my extra, for dresses) | ✓ | ✓ | ✓ | ✓ |

**Fidgets** (no voxel changes place): A Breathe (chest rises a part of a block, head rides along), B Shift (leans his weight, head level), C Glance (a small head turn now and then). "Bob (today)" is his 2-frame idle for comparison.

- Found: his idle frame 2 drops the head a whole block and swallows a body row, so a child's arm is only a hand there: poses can't be put on it. Poses hold frame 1 and breathe instead.
- A hand on the face disappears (skin on skin): the thinking hand sits just under the chin.
- Source: `docs/wip/idle-review/` (`poses.js` = the poses, `index.html` = the page and the fidgets). Build: `node docs/wip/idle-review/build.mjs <out-dir>`, then publish the files in it.
