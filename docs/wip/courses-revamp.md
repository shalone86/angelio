# catholiccourses.org: the revamp (a plan and look mock-ups; nothing is live)

**Status (Dec 22, 2026):** his choice for getting the grown-up 3D lessons onto the site: **"Revamp the site first."**
This page is what the site holds today and the simplest shape a new one could take. Step 1 of "Order of work" is
made: the home page and a lesson page as a mock-up in three looks (below). Nothing on the real site is changed.
**Next step:** his pick of a look and his answers to the open questions at the bottom; then step 2 (Confession as
one real lesson on a test address).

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

1. **Look:** one home page and one lesson page in the grown-up look (missal paper, red rubrics), as mock-ups.
2. **One real lesson:** Confession on a test address, click-along on top, words below.
3. **Bring the old lessons over:** a Ghost export (he presses Export in Ghost's settings), a script turns the posts
   into pages and moves the MP4s to R2. Checked by count: 114 in, 114 out.
4. **Switch the domain** to the new site; Ghost stays up at another address until he is sure.
5. **Then** Marriage and the next grown-up lessons, and the kids videos.

## Open questions (his to answer)

1. **Leave Ghost, or a new look on Ghost?** Leaving is the suggestion above. Staying keeps sign-in, the newsletter
   and Ghost's editor, and is much less work.
2. **What comes over?** All 114 lessons, only the courses he still stands behind, or only new lessons.
3. **Members and the newsletter:** if people have signed up, leaving Ghost ends that unless it is rebuilt.
4. **Where the code lives:** a new repo, or a folder here. (`shalone86/catholic-courses` is The Catholic
   Sketchbook now, a different site.)
