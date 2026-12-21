# Standing still: idle poses and fidgets (code only)

**Status (Dec 21, 2026):** try-out page built and sent to him; waiting for his picks. Nothing is in the lesson engine or any game yet.
**Next step:** build his picks into `sheetFrames` / `voxFigure` (`workshop/three/core.js`) as cues (`dad: hip`…), run `node tools/lesson3d-sync.mjs`, bump the Watch sw.js VERSION, add rows to `docs/3d-tricks.md`.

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
- Hair test: he answered on the page (his answers live in his browser only); ask him to paste them. See `docs/wip/hair.md`.
