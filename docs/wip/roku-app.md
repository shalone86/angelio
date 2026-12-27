# Angelio on Roku

**Status (Dec 26, 2026):** started, step 4 of the TV plan (`tv-app.md`, on branch `claude/festive-bell-lc398m`). Branch: `claude/roku-app`.
**Next step:** film the first lesson into clips, build the app, then he tries it on his Roku.

**First lesson:** Who Is God? (Believe, lesson 1). The shortest 3D lesson, 4 questions and the same 4 again at the end.

| It does | It doesn't (yet) |
|---|---|
| Opens straight into the lesson, no menu | Any other lesson, or the game |
| The video stops at each question; arrows and OK pick | Run the 3D itself: Roku plays filmed clips |
| Wrong: the card shakes and dims, try again | Keep stars or progress |
| Answers in a new order every time | |

**How:** `tv/roku/film.mjs` plays the lesson through the real 3D engine and films it at 1080p, cut at every question, with no
answer cards in the picture. It also writes `lesson.json` (each question, its answers, when each is read aloud). The app
(`tv/roku/app/`) plays the clips and draws the cards itself, so they can move and be shuffled.

**Roku's rules** (developer.roku.com, read Dec 26, 2026)

| | |
|---|---|
| App size | 4 MB at most: clips stay on a website, the app fetches them |
| Video | H.264 up to 1080p, 10 Mbps, 4.1 or 4.2; AAC stereo |
| Private test ("beta app") | No review. Up to 20 people, gone after 120 days, installed with a code |
| Developer mode | Home 3 times, Up 2 times, Right, Left, Right, Left, Right; then the app goes in from a web page. One app at a time |
| Public store | "Made for kids" must be Yes; content and ads fit for children, no ads aimed by behaviour. First screen in 15 s, video starts in 8 s, Back always goes back. Voice "play" and direct links to a lesson must work |
| Watch out | Nothing may be sold except through Roku Pay, so no mention of family codes in the app |
| Not found | A fee. Roku's guide speaks of a free enrolment on its forum; check when he signs up |
