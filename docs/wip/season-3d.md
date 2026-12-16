# Season 3D lessons: his notes (Dec 15, 2026)

**Status:** 7 celebrate-3d lessons drafted on branch `wip/season-3d` (not live). His review notes below.
**Next step:** shared fixes done (45a9bc4); Advent approved (Dec 15). New poses approved by him (Dec 15)
(f7d28de: Mary, Joseph, shepherd, Magi walk/kneel; Isaiah's scroll; early bishop `augustine-idle`; `east-priest-sprinkle`).
Now ONE lesson at a time, shown to him before the next. Approved: Advent, Philip's Fast (Dec 16), Jesse Tree (priest cap fixed
by recolor). Next: Christmas, Epiphany, Theophany, Birthday.
His poses files (Dec 16): 12 frames per body (three/README.md, docs/diorama-poses.md); the #00FF00 hand voxel is drawn in skin
and held things sit on it (`holds:` cues, hand to hand); left-hand hold and arm-over-idle are made from his frames.
Waiting on him: point pose drafts (A = his reach arm only, my pick; B = hand up one), page
https://claude.ai/artifact/8yd7xj53WJDCK9bVRoN4qa. Until then `point` shows stand. Also to look at: man-beard-poses, old-man-poses.
Preview voices (local only; live uses the Cloudflare voice): woman af_bella, man bm_lewis.

## Shared (engine, every lesson)
- [ ] Narrator's first shot: head too low in camera; the lectern beside him is too tall (and he clips into it in Jesse Tree).
- [ ] The window: one outside world for every lesson: sky, clouds, grass, a few trees; at night stars and a moon.
- [ ] Gold sparkle glows show artifacts (hard edges where the glow square cuts through things).
- [ ] Collision rules (like his games, hub/public/js/steer.js): nobody walks or stands inside people, tables, benches, mangers. Add an automatic check.
- [ ] Use his walk and prayer poses (he has them) for people walking and standing in scenes.
- [ ] Vary the teacher: some lessons a man, some a woman, with a matching voice. He wants to hear the voice examples.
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
