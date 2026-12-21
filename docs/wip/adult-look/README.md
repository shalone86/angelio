# The grown-up look for the Catechism series (try-out)

**Status:** pictures only, Dec 21, 2026. Nothing here is live, in a lesson, or in the tests.
**Next step:** he picks a host (2 or 3 below); then the engine needs a grown-up card style and the gallery room moves into a real kit.

For catholiccourses.org: the kids videos stay as they are; the adult-only topics (confession, marriage…) get this look.

![The four looks](compare.jpg)
![The two hosts close up](hosts.jpg)

| | What it is |
|---|---|
| 1 | A kids lesson today |
| 2 | Same engine, same host. A dim gallery, one real painting on the wall |
| 3 | The same, with a finer-voxel host: blocks a third the size, grown-up proportions |
| 4 | The camera moves into the painting until it fills the screen; serif quote card |

**Does:** real engine, his real host model, a real public-domain painting (Rembrandt, Wikimedia Commons), the existing confessional room (`church.jpg`).
**Doesn't:** the finer host is code-made, can't move or talk yet, and isn't his drawing. The serif quote card is laid over the screenshot: the engine's cards are still the kids style. The words are placeholders, not a script.

To see it again: copy `tryout/adult-mock.js` to `workshop/three/kits/`, `tryout/` (lesson.yml, images/, course.yml) to
`workshop/courses/adult-mock/01-confession/` (course.yml one folder up), start the studio (`node studio/server.mjs --no-open`), run `node tryout/shots.cjs <out folder>`.
