# catholiccourses.org: the revamp (a plan and look mock-ups; nothing is live)

**Status (Dec 22, 2026):** his choice for getting the grown-up 3D lessons onto the site: **"Revamp the site first."**
Steps 1 to 3 of "Order of work" are made, in `courses/` (its README says what it does and doesn't): the look, the two
new lessons as real pages, and **the whole old site brought over** (114 lessons, 53 long reads, 24 courses, 112
quizzes, the plain pages) at its old addresses in the new look. It is on a **test address** (his go-ahead):
https://courses-site.ariyandhamma.workers.dev. catholiccourses.org itself is untouched, still Ghost.
His look at the old lessons: **"Good, go on."** The old files are copied into the site's own storage (his go-ahead),
and The Seven Sacraments has its own thumbnail (his wish).
The Studio page is made (`/studio/`, `docs/wip/courses-studio.md`).
The nightly backup of his Studio saves is made too (it starts once this branch is on main).
**The pull request to main is open** (his go-ahead, Dec 22): [#68](https://github.com/shalone86/angelio/pull/68); he merges it.
**Next step:** his try of the Studio with his key; his merge of #68; then the domain switch (his go-ahead).

**Kids (his words, Dec 22):** "I don't think I'll keep kids videos on here anyway, I'll just link to Angelio for that."
So no kids videos are brought over: `/kids/` is one line and a link to angelio.org, and every page's foot has
"For kids: Angelio". The old kids courses (Jesse Tree…) stay as they are.

![The Kids page, light and dark](courses-site/kids.jpg)

## His choices (Dec 22, 2026)

| asked | his answer |
|---|---|
| Which look? | **"Missal for light mode, candle for dark mode"** |
| Leave Ghost, or keep it with a new look? | **"Leave Ghost (Recommended)"**: plain pages on Cloudflare |
| What comes over? | **"Everything (Recommended)"**: all 114 lessons, so old links keep working |
| Members and newsletter? | **"No, drop both"** |
| Put it on a test address? | **"Yes, put it up (Recommended)"** |
| The old lessons: read the public site, or a Ghost export? | **"Read the public site (Recommended)"** (drafts don't come over) |

Where the code lives was not asked: it is `courses/` in this repo (the lesson engine, the kits and the workshop are
here), its own Worker, `courses-site`. Say if it should be its own repo.

## The site so far (step 2)

![The front page in light and dark, a lesson page, and a lesson playing in its page](courses-site/site.jpg)

Addresses are the old site's own: its 114 lessons are at `/lesson/<name>/`, its 53 courses at `/course/<name>/`,
its 30 topics at `/topic/<name>/` (read from its public page lists, Dec 22), so the new pages use the same and old
links keep working. No old lesson is named `confession` or `marriage`.

A lesson's click-along plays in its page from the first tap: about 0.2 MB for the lesson, then its voice (2 MB, in
30 small files). Tested: every quotation on the page word for word with its link, nothing loaded from another site,
the score kept only in the browser.

## The old site, read from its public pages (Dec 22)

| what | how many | address |
|---|---|---|
| courses (Ghost calls them topics) | 24, in 6 groups | `/topic/<name>/` |
| lessons | 114 | `/lesson/<name>/` |
| long reads inside a course (often with sound) | 53 | `/course/<name>/` |
| blog posts | 4 | `/blog/<name>/` |
| quizzes | 111 (460 questions: 357 choice, 57 true or false, 46 fill in) | inside the posts |
| pages | About, Donate, Files, Copyright, Kids, My learning, Offline, Data | |

**Videos:** 65 lessons play an MP4 kept on Ghost, 32 a YouTube video, 2 Bunny, 1 SproutVideo, 14 have none.
**Files on Ghost:** 107 videos and sound files, **3.5 GB** (53 are over 25 MB), and 170 pictures (86 MB).
They stay where they are for now: the new site sends `/content/…` on to the old server. Before Ghost is switched
off they move to R2 (his go-ahead first: it puts 3.6 GB in his Cloudflare storage; this session's key can see it).

So the new course "The Seven Sacraments" lives at `/topic/the-seven-sacraments/`, like the old courses.

## The old site in the new look (step 3)

![The front page, all courses, a course, an old lesson and its quiz](courses-site/old.jpg)

Made by `courses/old-site/` (coded by a Sonnet subagent from the facts above, reviewed and corrected here). All 216
old addresses answer on the new site (5 are sent on: `/home-v2/`, `/home-v3/`, `/offline/` to the front page,
`/lesson/` and `/topics/` to `/courses/`). Lesson wording is untouched; only the markup changed.

**What he should know (none of it is hidden):**
- **Notes about AI are gone** (his rule): the "drawn by hand" line on 2 lessons, the AI policy box on About, and one
  sentence in ten lessons' credit. The credit stays: "Written and narrated by Shalone Cason, who chose the topic,
  selected the points, and reviewed every line. Every quotation is checked word for word against its source."
- **Left out:** sign-up boxes, membership buttons, comments, the visitor-numbers chart (the new site counts no one).
- **Videos:** an MP4 plays in the page; a YouTube, Bunny or SproutVideo video is loaded only when tapped, and the
  page says where it comes from.
- **Quizzes** check themselves, one question at a time, with the old "why" under each; choices come in mixed order
  (as written, the first choice was the right one in 272 of 361).
- **Still on another server:** ten sound files and two pictures that live only on sdcason.com are links for now.
  (The old site's own pictures, sound and video are in this site's storage since step 3b.)
- **Old blog posts** still speak of members and an "Aquinas Chatbot": his wording, not changed.
- **Already broken on the old site, left so:** links to `/lesson/downloads/` and `/lesson/what-is-maundy-holy-thursday/`.
- 4 lessons and 1 long read are in no course's list; their addresses work.

## The look: three mock-ups (step 1)

![Home page and a lesson page at phone width, in each look: Missal, Candlelight, Plain](courses-site/looks.jpg)

| look | what it is |
|---|---|
| **A · Missal** | the paper, red rubrics and red rules of the lessons' cards |
| **B · Candlelight** | dark and warm with gold, like the lessons' scenes |
| **C · Plain** | white, one red, everyday letters |

**Does:** the lessons' pictures come first (a tap plays), then topics, the kids page, "My learning", in one column on
a phone. The lesson page: the picture, Play along / Just watch, every quotation with its source, the five questions,
the next lesson. The words are real (the Marriage lesson's own; four topics from the site today).
**Doesn't:** play anything or go anywhere: it is a picture of the pages. The few lines of site wording ("Free Catholic
courses", "Short lessons in the Church's own words…") are stand-ins for his.
**Made by:** `courses-site/mock.html` (one page of markup, a look is a set of colors and letters) and
`node docs/wip/courses-site/build.cjs` (puts in the letters, the two thumbnails, the lesson's quotations and questions).

## What is there today (the public site, counted Dec 22)

It is his **Ghost** site, behind Cloudflare. Counts are from its public sitemap; I can't see the admin side (how
many members, how much storage).

| what | how much |
|---|---|
| Lessons (`/lesson/…`) | 114, each a post: video (an MP4 kept on the site), the words with their sources, a quiz |
| Courses (`/course/…`) | 53 |
| Topics (`/topic/…`) | 30 (What Is the Pope?, Byzantine Catholic Basics, Jesse Tree, the Father Kluge classes…) |
| Pages | Kids (songs and kids courses), My learning, Courses, Topics, Files (downloads), Donate, About, Blog (4 posts), Offline |
| In the browser only | quiz scores, lessons finished, the 7-day streak ("Saved in this browser only") |
| Ghost's own | Sign in / Sign up (members), search, the newsletter |
| Other companies' scripts | Google Tag Manager, Stripe |

## The simplest new shape (my suggestion, his to change)

Like Angelio's hub: **plain pages on a Cloudflare Worker, no Ghost.**

- **Does:** every lesson is a page with its video or its click-along, its words and sources, its quiz. Courses and
  topics are lists. Scores and "My learning" stay in the browser, as now. Videos sit in a Cloudflare R2 bucket. The
  grown-up 3D lessons go in as one file each (`docs/wip/adult-look/tryout/site-page.cjs`: Play along or Just
  watch, nothing loaded from any other server). The kids videos play straight from Watch & Sing's library.
- **Doesn't:** no accounts, no newsletter, no comments, no other company's scripts. Nothing to pay monthly but the
  domain. He edits in a Studio page (as on Angelio), not in Ghost's editor.

## Order of work (each step shown to him before the next)

1. ~~**Look:** one home page and one lesson page, as mock-ups.~~ Done: three looks, he chose two (light and dark).
2. ~~**Real lessons:** Confession and Marriage as real pages, on a test address.~~ Done Dec 22: played there in a
   phone-sized browser, from one tap, nothing loaded from another site.
3. ~~**Bring the old lessons over.**~~ Done Dec 22 (first pass, for his look): 114 in, 114 out; every old address answers.
3b. ~~**Move the old files.**~~ Done Dec 22 (his go-ahead: "Yes, copy them"): 322 files, 4.00 GB, in the R2 bucket
   `courses-media`; the Worker serves `/content/…` from it with seeking; every file checked on the test address
   (right size), a video played and scrubbed. Ghost keeps its copies. Not moved: the ten sound files and two
   pictures on sdcason.com (links for now).
3c. ~~**Course thumbnails.**~~ Done Dec 22 for The Seven Sacraments (`docs/wip/adult-look/README.md` section 12).
4. ~~**A Studio page.**~~ Made Dec 22 (v1): `docs/wip/courses-studio.md`. His try with his key is next.
5. **Switch the domain** to the new site; Ghost stays up at another address until he is sure.
6. **Then** the next grown-up lessons (his pick, Dec 22: "work on videos now and try to get the site all filled in"), About, Files and Donate. ~~The kids videos~~: a link to Angelio instead.

## Still open

- **Where the code lives:** `courses/` here unless he wants its own repo. (`shalone86/catholic-courses` is The
  Catholic Sketchbook, a different site, and its Worker has that name.)
- **The click-along files** (4 to 6 MB each before packing) are made, not kept in git. When the Studio page exists
  they belong in R2, like Watch & Sing's.
