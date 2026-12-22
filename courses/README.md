# The grown-up site (catholiccourses.org, new)

**Status (Dec 22, 2026):** the two new lessons (Confession, Marriage) and the whole old site are here: 114 lessons,
53 long reads, 4 blog posts, 24 courses, 112 quizzes and the plain pages, at the old addresses. The **test address**
https://courses-site.ariyandhamma.workers.dev has what was last deployed by hand (search engines are told to stay out of it). catholiccourses.org itself is
still his Ghost site. **Next step:** he looks it over; before the switch, the old pictures, sound and video (3.5 GB,
`/content/…`) must move or the old server needs another address. The plan: `docs/wip/courses-revamp.md`.

![The front page in light and dark, a lesson page, and a lesson playing in its page](../docs/wip/courses-site/site.jpg)
![The old site in the new look: the front page, all courses, a course, an old lesson with its quiz](../docs/wip/courses-site/old.jpg)

**Does:** the front page, every course (`/topic/<name>/`), every lesson, long read and blog post at its old address,
quizzes that check themselves, My learning, About, Files, Donate. New lessons play their click-along in the page.
Another service's video (YouTube and two more) is loaded only when tapped. Light is the missal page, dark is
candlelight. What you have finished is kept in your own browser.

**Doesn't:** no sign-in, no newsletter, no counting of visitors, no other site's scripts or fonts. No Studio page yet.
The old words are in `public/data/old/` (made once by `old-site/`); old pictures and video still come from the old
server (`OLD_SITE` in `wrangler.jsonc`). Ten old sound files are only on sdcason.com, so they are links.

| | |
|---|---|
| See it | `node courses/preview.mjs` then http://localhost:5190 (after `node courses/lessons.mjs`) |
| Lessons | `node courses/lessons.mjs`: every **approved** grown-up lesson in the workshop becomes a page, with its click-along and voice (`public/media/`, made, not kept in git) |
| Pages | `worker/pages.js` (new lessons), `worker/old.js` (the old site's), sent by `worker/index.js`; look: `public/css/site.css` |
| Old site | `node courses/old-site/import.cjs <downloaded pages>`: `old-site/README.md` |
| Player | the workshop's own (`lesson3d.html`, `js/lesson3d/`): after changing `workshop/three/`, `node tools/lesson3d-sync.mjs` |
| Put it up | `node courses/lessons.mjs && npm run deploy -- courses`: only to its test address (no domain is set); by hand, never by the workflow |
