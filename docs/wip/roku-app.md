# Angelio on Roku

**Status (Dec 27, 2026):** he played the first lesson on his living room Roku: "It works great. Very smooth. Clicks are easy and
remote works perfect. No slow downs." Branch: `claude/roku-app`.
**Next step:** the TV menu (`tv-menu.md`) drawn in the Roku app, then the other 127 lessons filmed (`tv-menu.md`: 10 to 14 GB in all,
to be kept where the videos are; his yes first), then the parties and Which Way, Lord?.
**Don't forget (his words, Dec 31, 2026):** "I want which way Lord for Roku as well. Probably can be recorded videos with clicks. But let's finish fire TV first."

![The world to pick, the answer cards, the review, the end](../img/roku-app.jpg)

**First lesson:** Who Is God? (Believe, lesson 1). The shortest 3D lesson, 4 questions and the same 4 again at the end.

| It does | It doesn't (yet) |
|---|---|
| Opens straight into the lesson, no menu | Any other lesson, or the game |
| The video stops at each question; arrows and OK pick | Run the 3D itself: Roku plays filmed clips |
| Wrong: the card shakes and dims, try again | Keep stars or progress |
| Answers in a new order every time | |
| OK pauses, Left and Right skip 10 seconds, the replay button says the question again | Skip past a question |

**How:** `tv/roku/film.mjs` plays the lesson through the real 3D engine and films it at 1080p, cut at every question, with no
answer cards in the picture. It also writes `lesson.json` (each question, its answers, when each is read aloud). The app
(`tv/roku/app/`) plays the clips and draws the cards itself, so they can move and be shuffled.

**Make and try it**

| | |
|---|---|
| Film a lesson (1 minute, 92 MB, not in git) | `node tv/roku/film.mjs believe-3d/01-who-is-god` |
| Pack the app (175 KB) and hand out the clips from the Mac | `node tv/roku/build.mjs --serve` → `tv/roku/out/angelio-roku.zip` |
| Play it in the simulator, with pictures (1 minute) | `ENGINE=<node_modules> node tv/roku/try.mjs` (needs `brs-engine`, `brs-scenegraph`, `playwright-core`) |

**Two ways onto his Roku**

| | Developer mode | Private test ("beta") |
|---|---|---|
| He does | A button code on the remote, a password, then sends the zip from a web page | Makes a Roku developer account, adds the app with a code |
| Clips come from | The Mac (same Wi-Fi) | A website, so they must go online first |
| Lasts | Until another test app replaces it | 120 days |

**Before the public store:** the * button must open Roku's own menu while a video plays, direct links to a lesson, voice "play", Roku's caption setting, store pictures and text.

**Roku's rules** (developer.roku.com, read Dec 26, 2026)

| | |
|---|---|
| App size | 4 MB at most: clips stay on a website, the app fetches them |
| Video | H.264 up to 1080p, 10 Mbps, 4.1 or 4.2; AAC stereo |
| Private test ("beta app") | No review. Up to 20 people, gone after 120 days, installed with a code |
| Developer mode | Home 3 times, Up 2 times, Right, Left, Right, Left, Right; then the app goes in from a web page. One app at a time |
| Public store | "Made for kids" must be Yes; content and ads fit for children, no ads aimed by behaviour. First screen in 15 s, video starts in 8 s, Back always goes back. Voice "play" and direct links to a lesson must work |
| Watch out | Nothing may be sold except through Roku Pay, so no mention of family codes in the app |
| Cost | Free to join, says a post on Roku's forum (not in the official guide): check when he signs up |
