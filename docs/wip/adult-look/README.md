# The grown-up look for the Catechism series (try-out)

**Status (Dec 21, 2026):** pictures only. Nothing here is live, in a lesson, or in the tests.
**His choices (Dec 21, 2026):** tall style **2, double detail** (his head doubled, a finer body), and **Caravaggio
light everywhere** in the adult videos. The kids videos don't change.
**Next step:** he opens the three .vox files (`vox/`: host, priest, woman, in real colors) and reworks them, or says
what to change. Then: put the host on his Drawings checklist as a real model (his marker colors), draft the poses
(walk, kneel, sit, point, pray), move the gallery and the light into a real kit, give the engine a grown-up card style.
Not on the master roadmap yet (picoparish ROADMAP.md has no line for catholiccourses.org).

For catholiccourses.org: the kids videos stay as they are; the adult-only topics (confession, marriage…) get this look.

## 1. Tall characters: six styles

All 1.2 high, like his people today, so every room still fits.

![Six styles in the church, and close up](tall-six.jpg)

| | Style | What it is |
|---|---|---|
| 1 | Tall blocks | His head, voxel for voxel, on a tall body. 20 blocks high (today: 8) |
| 2 | Double detail | His head with every block doubled, his eye shine kept. Room for a stole, buttons, a flared dress |
| 3 | Fine | Small blocks, real proportions, a real face |
| 4 | Peg figure | Turned wood, painted. No legs |
| 5 | Stained glass | Flat, lead lines, lit from inside |
| 6 | Low-poly | Smooth faceted shapes, not voxels |

## 2. Styles 1 and 2 as a small cast

![Today, style 1 and style 2 at the altar, near and far](tall-1-2-cast.jpg)

## 3. Caravaggio light

One strong warm light from high on one side, the room's own light turned down to about 15%. People turn a little
toward the light, so the camera sees a bright face and a dark side.

![Flat light and Caravaggio light](tall-caravaggio.jpg)

## Earlier: the gallery with a real painting

![The four looks](compare.jpg)

## Does and doesn't

**Does:** his real engine and rooms; his real heads, read from `man-beard-idle`, `man-idle`, `woman-idle`; a real
public-domain painting (Rembrandt, Wikimedia Commons).
**Doesn't:** the bodies are code-made, not his drawings; they stand still (no walk, kneel, sit, talk yet); the light
is only in this try-out; the engine's cards are still the kids style; no words here are a script.

## To see it again

1. Copy `tryout/adult-mock.js` and `tryout/tall-styles.js` to `workshop/three/kits/`.
2. Copy `tryout/tall-styles.lesson.yml` to `workshop/courses/adult-mock/02-tall-styles/lesson.yml`, `tryout/images/`
   beside it, and `tryout/course.yml` to `workshop/courses/adult-mock/`.
3. `cd workshop && node studio/server.mjs --no-open`
4. `node tryout/tall-shots.cjs <out>/tall2` (flat) and `<out>/drama d…` sections, then
   `python3 tryout/tall-sheets.py <out> docs/wip/adult-look six cast light`.

The .vox files: `node docs/wip/adult-look/tryout/tall-vox.mjs` (run from anywhere; needs nothing running).

Don't commit steps 1 and 2: `workshop/test/three.test.js` plays every lesson in `courses/`.
(The first try, one painting scene: `tryout/lesson.yml` and `tryout/shots.cjs`, same steps.)
