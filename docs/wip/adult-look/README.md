# The grown-up look for the Catechism series (try-out)

**Status (Dec 21, 2026):** the host, the priest and the woman are real cast in the lesson engine (sections 5 and 6),
still a try-out: no lesson uses them and their files are not in the workshop. The engine learned three small things
for them (a four-frame walk, praying standing up, a doubled head that turns whole); his people today are unchanged,
and `npm test` checks that.
**His choices (Dec 21, 2026):** tall style **2, double detail** (his head doubled, a finer body), and **Caravaggio
light everywhere** in the adult videos. The kids videos don't change. His rule the same day: "AI can make anything as
long as it looks good", so the poses are code-made (section 4). Then: "Make him real cast", then "Priest and woman too".
**Next step:** he watches `three-cast.mp4` and says what to change. Then, in the order he picks: smooth turns (the
engine turns people in one frame); the three on his Drawings checklist with the downloads; the gallery and the light
in a real kit; a grown-up card style; a first real adult lesson (confession).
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
- **Doesn't:** no wave, hold or peek. (The priest and the woman have the same poses now: section 6.)

## 5. The host as real cast

He is one of the engine's people now: a lesson says `host: { walk: seat }`, `host: { pose: sit }`,
`host: { head: left }`, the same words as for his people today.

![Stills from the clip](host-cast.jpg)

![The clip, small](host-cast.gif)

The clip itself: `host-cast.mp4` (30 seconds, no sound).

- **Does:** walks (the engine's shared route code, round the bench and the pews), four walk frames; points; sits
  down with his feet staying put; kneels; prays standing up (`pose: pray-stand`, new); turns, lifts and bows his
  head, beard and all; blinks; the eye shine. His files are his usual layout: `vox/cast/tall-host-idle.vox` and
  `tall-host-poses.vox` (16 frames).
- **Doesn't:** he turns on the spot in one frame, like his people today (a cut hides it here). No idle bob: a
  grown-up stands still, his head sways a little. No wave, hold or peek yet (he stands). His walk needs
  `speed: 0.62` so his feet don't slide. The poses file doesn't open as an animation in MagicaVoxel yet (the
  single poses in `vox/poses/` do). Not on his Drawings checklist, the Diorama or the stickers: he is a try-out.

## 6. The priest and the woman: a confession and a wedding

All three in his church, his confessional and his wedding set, as they are in the kids lessons, in the Caravaggio
light: the priest comes up the aisle, a confession, a wedding.

![Stills from the clip](three-cast.jpg)

![The clip, small](three-cast.gif)

The clip itself: `three-cast.mp4` (27 seconds, no sound).

- **Does:** the priest and the woman have every pose the host has, plus a raised right hand for all three
  (`pose: bless`). The cassock and the dress are cloth: they swing with the stride, pool over the shins kneeling,
  hang from the knees sitting, and the stole follows. Another dress or jacket is one line in the lesson
  (`recolor:`): the bride is the woman in white, the groom the host in a dark jacket. Nobody walks into furniture
  (the engine's own check).
- **Doesn't:** the priest's face isn't seen at the wedding (his back is to us). Nobody sits in his pews (his seats
  are 0.49 high, theirs 0.33). The couple kneel on the floor behind the kneelers, not on them (people walk and
  kneel at floor height). Two side by side only just fit his aisle (arms linked). Turns still happen in one frame.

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

The cast clips (sections 5 and 6): `node tryout/tall-cast.mjs` (their six files), `tryout/cast-install.sh` (puts the
whole try-out into the workshop; `cast-install.sh out` takes it out again), start the studio, then
`sh tryout/cast-film.sh <out> three` (or `host`; 10 minutes). Stills at any second:
`LESSON=05-three-cast node tryout/cast-shots.cjs <out> 9,22.6`.

The .vox files: `node docs/wip/adult-look/tryout/tall-vox.mjs` (run from anywhere; needs nothing running).

Don't commit steps 1 and 2 (or what `cast-install.sh` copies): `workshop/test/three.test.js` plays every lesson in
`courses/`, and `tools/lesson3d-sync.mjs` would send the try-out kits to Watch & Sing.
(The first try, one painting scene: `tryout/lesson.yml` and `tryout/shots.cjs`, same steps.)
