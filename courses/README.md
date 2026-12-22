# The grown-up site (catholiccourses.org, new)

**Status (Dec 22, 2026):** the first two lessons (Confession, Marriage) as real pages, on a **test address**:
https://courses-site.ariyandhamma.workers.dev (his go-ahead Dec 22: "Yes, put it up"). catholiccourses.org itself is
still his Ghost site, untouched. **Next step:** the old site's 114 lessons, 53 courses and 30 topics come over, read
from its public pages (his choice). The plan and his choices: `docs/wip/courses-revamp.md`.

![The front page in light and dark, a lesson page, and a lesson playing in its page](../docs/wip/courses-site/site.jpg)

**Does:** a front page, a page for each course and a page for each lesson: the picture plays the click-along in
the page on the first tap (the picture stays, with a turning ring, until the player is ready), then every quotation with a link to its source, the questions, the next lesson.
Addresses are the old site's (`/lesson/<name>/`, `/course/<name>/`), so links to it keep working after the switch.
Light is the missal page, dark is candlelight (the device's setting, or the button). What you have finished is kept in
your own browser.

**Doesn't:** no sign-in, no newsletter, no counting of visitors, nothing loaded from any other site. No Studio page
yet (the words are in `public/data/site.json`). The old lessons, Kids, About, Files and Donate are not here yet.

| | |
|---|---|
| See it | `node courses/preview.mjs` then http://localhost:5190 (after `node courses/lessons.mjs`) |
| Lessons | `node courses/lessons.mjs`: every **approved** grown-up lesson in the workshop becomes a page, with its click-along and voice (`public/media/`, made, not kept in git) |
| Pages | `worker/pages.js` (made from `public/data/`), sent by `worker/index.js`; look: `public/css/site.css` |
| Player | the workshop's own (`lesson3d.html`, `js/lesson3d/`): after changing `workshop/three/`, `node tools/lesson3d-sync.mjs` |
| Put it up | `node courses/lessons.mjs && npm run deploy -- courses`: only to its test address (no domain is set); by hand, never by the workflow |
