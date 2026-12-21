# Hair test: 4 ways to liven up his characters' hair (code only)

**Status (Dec 21, 2026):** **his pick: 1 Swing + 2 Bounce together, at the lowest setting (`amount` 0.4).** No Breeze, no Shine. Live on main (Dec 21). Built into the 3D lesson engine (`hairPlan`, `life` in `workshop/three/core.js`); the games don't have it yet.
**His note on the Advent lesson (Dec 21):** "make the hair bounce less prominent": the bounce is now 0.4 of what it was (`HAIR_BOUNCE`); swing unchanged. "Everything else looks good."
**Next step:** the games, if he wants it there.

![The stage: his woman, girl, man and boy](hair-review/stage.png)

| Way | Does | Doesn't |
|---|---|---|
| 1 Swing | The tail and shoulder locks trail behind on a spring when she walks, stops, turns her head, hops | Nothing for short hair; still when she stands |
| 2 Bounce | Top lifts, long parts flare when the head drops (idle bob, steps, landing) | No side-to-side swing |
| 3 Breeze | Gusts: long hair drifts and flutters, short hair ruffles; alive standing still | Ignores what the person does; wrong indoors |
| 4 Shine | A shade per strand and a band of light that slides as the head turns | Moves no block; changes his flat hair color a little |

- Source: `docs/wip/hair-review/` (`hair.js` = the four effects, `index.html` = the page). Build: `node docs/wip/hair-review/build.mjs <out-dir>`, then publish the files in it.
- His models are not changed: hair is found by his marker color `#255359`; at rest every voxel is where he drew it.
- Scalp voxels never leave their place (no hole in the head): they only grow toward their open side. Loose voxels (tail, locks) move, never into the body.
- Test page only: all hair rides on the head pivot (in `core.js` hair below the neck stays on the body), and the pacing is a few lines of its own (turning is `kit/steer.js`).
