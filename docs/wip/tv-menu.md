# The menu on the TV (Fire TV first, then Roku)

**Status (Dec 27, 2026):** he tried the Fire TV app with the old site in it: the remote and the site slow, the lessons "extremely choppy",
"waiting or skip, but you can't skip". So: this menu instead of the site, and lessons as filmed clips, like on his Roku ("very smooth").
Both built and played with only remote keys on the Mac. **Live since Dec 27 (his yes)** with two filmed lessons: What Is the Trinity? and
What Is Christmas?. The Fire TV app shows it by itself: no new upload to Amazon. The regular site is as it was.
He tried it: the clips "play smoothly", but "only a quick black flash when selecting an answer and going back to normal video". Hiding the change
from file to file better (live, v231) didn't cure it: the TV blinks when the video changes at all. So now **a lesson is one video** that pauses at
each question and carries on (v234, live with his yes; three lessons). His TV: **"No black flicker"**.
**Open:** "some snippets of audio are silent, not even when questions appear, just randomly" (his TV, Dec 27). Ruled out: every recorded word is in all
three films at the right loudness, no holes in the sound track, sound and picture well packed, and played to the end from the live site
(also with a processor slowed 6 times) nothing is lost. To find out on his TV: does the same spot go silent again after ◀ (10 seconds back), and does the music go too?
**Next step:** he tries it; then film and send the others (his yes first). Some What We Believe lessons are being made again in his voice
(`claude/how-we-celebrate`): film those once they are sent, or they'd have to be filmed twice.

| Measured on a processor slowed 6 times | The site in the app | This menu |
|---|---|---|
| Ready | 1.9 s | 0.5 s, and 0.2 s the next time |
| A press of the remote shows, at worst | 656 ms | 28 ms |

![Pop-up, home, a series, the search, a party, a lesson](../img/tv-menu.jpg)

**His words (Dec 27, 2026):** no learning games on the TV, only the interactive lessons and Which Way, Lord?; a menu with courses and
series that is easy to get around, a search, seasonal pop-ups; every party open from the start; show which lessons were watched.

| It does | It doesn't |
|---|---|
| The first card is picked already: one press of OK plays | Make you choose a course first |
| Series on top (Faith, Church Year, Saints, History); one row for each course | Show the games, songs or older videos |
| Search: letters on the screen, or ready-made words | Search by voice |
| In a season: a pop-up once a day, and a row of its own | Pop up in Ordinary Time |
| ✓ on watched lessons, kept on that TV only | Send it anywhere, or give stars and stickers |
| Reads the picked name aloud (can be turned off) | |
| A lesson fills the screen, then "Next" | Show "Waiting" or "Skip" |
| Just watch (top line, or press OK in a lesson): questions answer themselves, it ends before the quiz | |
| Back: up to the top, then out of the app | |

## Filmed lessons (Fire TV: one video a lesson; Roku: the clips it is joined from)

![A question, paused, a building question, the end of Just watch](../img/tv-clips.jpg)

| | |
|---|---|
| Film a published lesson, just as it is on Watch & Sing | `node tv/roku/film.mjs what-is-the-trinity` (85 s for two side by side, about 72 MB each) |
| All of them | 128 lessons, 9.7 hours: about 2 hours of the Mac's time, 10 to 14 GB |
| Join clips into one video | `node tv/roku/join.mjs tv/roku/clips/tv/click-along-7e36f1` (filming does it by itself) |
| Put them online | `node tv/roku/upload.mjs`: checks every file there, then lists the lesson |
| Where they go | `media/tv/<lesson file's name>/` (`film.mp4`, `film.json`), and `media/tv/index.json` lists them: `{"films": ["click-along-7e36f1", …]}` |
| A lesson not filmed, or sent again since | plays in 3D, as before (choppy on his TV) until it is filmed |
| The player | `apps/watch/public/js/tv/clips.js`, tests `apps/watch/test/tv-clips.test.js` |

**Still 3D on the TV:** Which Way, Lord? plays smoothly on his Fire TV ("no glitches at all"), but takes long to load the first time (73 small files).
So it stays 3D. The parties aren't tried yet. Why the game is fine and a 3D lesson isn't (same engine, processor slowed 6 times):

| Every second | Which Way, Lord? | A 3D lesson |
|---|---|---|
| Processor busy | 4% | 31% |
| Separate things drawn | 1,300 | 5,700 |
| Words painted over the picture | none | 113, on a second picture |

| Where | |
|---|---|
| What is on it (also the plan for Roku's) | `apps/watch/public/js/tv/menu.js`, tests `apps/watch/test/tv-menu.test.js` |
| The page | `apps/watch/public/tv/`, `js/tv/main.js`, `css/tv.css` |
| Play it with only remote keys (1 minute; it plays clips filmed on this Mac) | `PLAYWRIGHT=<node_modules>/playwright-core node tv/menu/try.mjs --shots=dir` |
| Look at it on the Mac | the same with `--serve`; add `?date=2027-03-30` to see another season |

New lessons and courses from the Studio show up by themselves. Only the Fire TV app is sent to this page (by its name, `AngelioTV`);
the TV's own browser still gets the whole site.

**On his Fire TV:** Amazon's Test 1 is live since Dec 27. TV's app store > **Appstore Beta Hub** > install, open > Angelio > **Get**.
