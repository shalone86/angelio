# The grown-up site (catholiccourses.org, new)

**Status (Dec 23, 2026):** the three new lessons (Confession, Marriage, Baptism) and the whole old site are here: 114 lessons,
53 long reads, 4 blog posts, 24 courses, 112 quizzes and the plain pages, at the old addresses. The **test address**
https://courses-site.ariyandhamma.workers.dev has what was last deployed by hand (search engines are told to stay out of it). catholiccourses.org itself is
still his Ghost site. The old pictures, sound and video (322 files, 4 GB) are in the site's own storage: it needs nothing from the old
server. **Next step:** his try of the Studio page, then the domain switch (his go-ahead). The plan: `docs/wip/courses-revamp.md`.

![The front page in light and dark, a lesson page, and a lesson playing in its page](../docs/wip/courses-site/site.jpg)
![The old site in the new look: the front page, all courses, a course, an old lesson with its quiz](../docs/wip/courses-site/old.jpg)
![The Studio on a phone: the courses, a course, a lesson, a quiz question](../docs/wip/courses-site/studio.jpg)

**Does:** the front page, every course (`/topic/<name>/`), every lesson, long read and blog post at its old address,
quizzes that check themselves, My learning, About, Files, Donate. New lessons play their click-along in the page.
Another service's video (YouTube and two more) is loaded only when tapped. Light is the missal page, dark is
candlelight. What you have finished is kept in your own browser.

**Studio (`/studio/`):** edit the front page words, courses, lessons, blog posts, plain pages, pictures, video and
quizzes; hide things; bring back older versions. Same key as the Angelio Studio. It doesn't edit the new 3D lessons
(only their course's title and picture) or delete for good. His saves are copied into `backup/courses-studio/` every night
(`studio-backup.mjs`, a GitHub job, once this is on main). Plan: `docs/wip/courses-studio.md`.

**Doesn't:** no sign-in, no newsletter, no counting of visitors, no other site's scripts or fonts.
The old words are in `public/data/old/` (made once by `old-site/`); the old files (`/content/…`) are in the R2 bucket
`courses-media`. Ten old sound files are only on sdcason.com, so they are links.

| | |
|---|---|
| See it | `node courses/preview.mjs` then http://localhost:5190 (after `node courses/lessons.mjs`) |
| Try the Studio | `STUDIO_KEY=test node courses/preview.mjs`, then http://localhost:5190/studio/ (saves are forgotten when it stops) |
| Lessons | `node courses/lessons.mjs`: every **approved** grown-up lesson in the workshop becomes a page, with its click-along and voice (`public/media/`, made, not kept in git). Cloudflare takes no file over 25 MiB: a person who is in several scenes is written once, and the tool warns past 20 (Baptism: 17) |
| Pages | `worker/pages.js` (new lessons), `worker/old.js` (the old site's), sent by `worker/index.js`; look: `public/css/site.css` |
| Old site | `node courses/old-site/import.cjs <downloaded pages>`, then `node courses/old-site/move-files.mjs` (copies any file not yet in the storage): `old-site/README.md` |
| Course thumbnail | `site.json`: a course's `image`. How it is made: `docs/wip/adult-look/README.md` section 12. Without one, the course shows its first lesson's |
| Player | the workshop's own (`lesson3d.html`, `js/lesson3d/`): after changing `workshop/three/`, `node tools/lesson3d-sync.mjs` |
| Put it up | `node courses/lessons.mjs && npm run deploy -- courses`: only to its test address (no domain is set); by hand, never by the workflow |
