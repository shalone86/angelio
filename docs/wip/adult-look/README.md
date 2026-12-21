# The grown-up look for the Catechism series (try-out)

**Status (Dec 21, 2026):** pictures only. Nothing here is live, in a lesson, or in the tests.
**His choices (Dec 21, 2026):** tall style **2, double detail** (his head doubled, a finer body), and **Caravaggio
light everywhere** in the adult videos. The kids videos don't change. His rule the same day: "AI can make anything as
long as it looks good", so the host's poses are code-made (section 4).
**Next step:** he says if the host and his poses are good, or what to change (the .vox files are in `vox/` and
`vox/poses/`). Then: the host as a real cast member in the engine (walks with `kit/steer.js`, sits, kneels, turns his
head), on his Drawings checklist with the downloads; the same poses for the priest and the woman; the gallery and the
light in a real kit; a grown-up card style.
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

## 4. The host's poses

![Every pose](host-poses.jpg)

![The walk](host-walk.gif)

![In the gallery and in his church](host-poses-scenes.jpg)

- **Does:** stand, idle, walk (4 frames), kneel, sit, point, point up, pray. Either hand (`flip`). The head is a
  separate piece, so it bows and turns. Sit fits any seat height (the bench here is 0.33). Each pose is also a .vox.
- **Doesn't:** he isn't a cast member yet: these are still pictures of a prop, so no walking along a path, no
  talking, no blinking. No wave, hold or peek. Only the host: the priest and the woman still just stand.

## Earlier: the gallery with a real painting

![The four looks](compare.jpg)

## Does and doesn't

**Does:** his real engine and rooms; his real heads, read from `man-beard-idle`, `man-idle`, `woman-idle`; a real
public-domain painting (Rembrandt, Wikimedia Commons).
**Doesn't:** the bodies are code-made, not his drawings; the light and the poses are only in this try-out; the
engine's cards are still the kids style; no words here are a script.

## To see it again

1. Copy `tryout/adult-mock.js` and `tryout/tall-styles.js` to `workshop/three/kits/`.
2. Copy `tryout/tall-styles.lesson.yml` to `workshop/courses/adult-mock/02-tall-styles/lesson.yml`, `tryout/images/`
   beside it, and `tryout/course.yml` to `workshop/courses/adult-mock/`.
3. `cd workshop && node studio/server.mjs --no-open`
4. `node tryout/tall-shots.cjs <out>/tall2` (flat) and `<out>/drama d…` sections, then
   `python3 tryout/tall-sheets.py <out> docs/wip/adult-look six cast light`.

The poses: copy `tryout/host-poses.lesson.yml` to `workshop/courses/adult-mock/03-host-poses/lesson.yml` (with
`images/`), then `LESSON=03-host-poses DPR=2 node tryout/tall-shots.cjs <out>/final`.
Fast check without the studio: `node tryout/pose-shot.cjs out.png "light=flat&poses=kneel,kneel,kneel&faces=0,0.75,1.57"`
(2 seconds). The sheet and the walk film: `sh tryout/pose-pictures.sh <out>`, then `python3 tryout/pose-sheets.py <out> docs/wip/adult-look`.

The .vox files: `node docs/wip/adult-look/tryout/tall-vox.mjs` (run from anywhere; needs nothing running).

Don't commit steps 1 and 2: `workshop/test/three.test.js` plays every lesson in `courses/`.
(The first try, one painting scene: `tryout/lesson.yml` and `tryout/shots.cjs`, same steps.)
