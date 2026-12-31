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
He tried again on Dec 29: Is Christmas Really Jesus' Birthday? "is good, no issues". The other two played in 3D: all three had been sent again, so
their films no longer fitted. His word: "we can move forward with making videos that way for fire tv".
**Now (`claude/tv-films`, Dec 29):** (1) a lesson sent again keeps its last film until it is filmed again; (2) one command films everything new or
changed, looks it over and puts it online; (3) "Which way game is slow": each new place takes about half as long to build (see below).
**All 128 films are online** (Dec 29, 15 GB; all checked). (1) and (3) are **live since Dec 29 (his yes, v254)**, checked on the live site.
**Ten filmed again the same evening** (new Baby Jesus, Watch v262): Advent, Jesse Tree, Christmas, Epiphany, Really Jesus' Birthday, Midnight Mass, Christmas Vigil, Days After, Story of Salvation, Why God Became Man. Online and checked in the live menu.
**His TV, Dec 30: "they work great! The which way game is faster too."**
**Hymns, songs and older videos (built Dec 31, his "Yes, build all three"; live the same day with his yes: Watch v263, Bell Tower v93):**

| New on the menu | How it plays |
|---|---|
| 🎶 43 hymns, the season's first; one on the top line | Bell Tower's `tv/` page (`js/tv-sing.js`): the Songbook's own sing-along with ⏸, 🐢 Slower, 🔔 Bells → 🎤 Voice → 🎶 Choir, and 🌍 language on 12. The buttons go away after 4 seconds. At the end: gold star, next hymn |
| 🎵 53 songs, by album | The plain video: OK pauses, ◀ ▶ 10 seconds. No questions |
| 🎬 63 older videos, by course | The same; their quizzes don't show |

His words: "I only need a few buttons, to play it, to play it slower, and to pick bells, voice, or choir." The search finds them all. Voice: only the 26 recorded hymns, with the grown-ups' "synthetic" line.
Tried on the Mac with remote keys; hymns and menu stay smooth slowed 6 times. **Not tried on his TV:** the hymn sounds, and about 20 videos of an odd size or 50-60 pictures a second.
**Roku:** the songs and older videos can be reused, the hymns only if filmed.
![The top line, the hymns, a hymn, the songs](../img/tv-hymns-songs.jpg)
**OK in Which Way (v261, his yes):** with nothing picked it lands on an answer or ➜, never ← (it used to: two early presses closed the game). Up, or Back, still leaves. **Later:** a lesson new or changed later (`node tv/roku/film-all.mjs` does whatever is left).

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
| Series on top (Faith, Church Year, Saints, History); one row for each course | Show the learning games |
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
| **Film all that is new or changed**, check it, put it online | `node tv/roku/film-all.mjs` (`--list`: only say which; `--skip=id,id`; about a minute a lesson, 75 MB each) |
| Film one published lesson, just as it is on Watch & Sing | `node tv/roku/film.mjs what-is-the-trinity` |
| Look a film over: length, sound, black pictures, silences | `node tv/roku/check.mjs click-along-7e36f1` |
| Join clips into one video | `node tv/roku/join.mjs tv/roku/clips/tv/click-along-7e36f1` (filming does it by itself) |
| Put them online | `node tv/roku/upload.mjs`: checks every file there, then lists the lesson |
| Where they go | `media/tv/<lesson file's name>/` (`film.mp4`, `film.json`), and `media/tv/index.json` lists them: `{"films": ["click-along-7e36f1", …], "of": {"what-is-christmas-3d": "click-along-7e36f1", …}}` (`of`: the newest film of each lesson) |
| A lesson sent again | keeps its last film until it is filmed again |
| A lesson never filmed | plays in 3D (choppy on his TV) |
| The player | `apps/watch/public/js/tv/clips.js`, tests `apps/watch/test/tv-clips.test.js` |

**Still 3D on the TV:** Which Way, Lord? plays smoothly on his Fire TV ("no glitches at all"), but takes long to load the first time (73 small files).
So it stays 3D. The parties aren't tried yet. Why the game is fine and a 3D lesson isn't (same engine, processor slowed 6 times):

| Every second | Which Way, Lord? | A 3D lesson |
|---|---|---|
| Processor busy | 4% | 31% |
| Separate things drawn | 1,300 | 5,700 |
| Words painted over the picture | none | 113, on a second picture |

**The wait between places in the game** (Dec 29, processor slowed 4 times): almost all of it was turning small blocks into one skin (`fineLayer().mesh` in
`workshop/three/core.js`). It now counts in plain grids of bytes. The shapes are the same to the last number (177 scenes compared). Playing itself costs the same as before.

| Seconds to build | Before | Now |
|---|---|---|
| Building a hermit's hut in the forest | 2.2 | 1.3 |
| The school yard | 1.2 | 0.7 |
| Visiting the sick, Eastern church | 0.8 | 0.6 |
| Confession | 0.35 | 0.2 |

| Where | |
|---|---|
| What is on it (also the plan for Roku's) | `apps/watch/public/js/tv/menu.js`, tests `apps/watch/test/tv-menu.test.js` |
| The page | `apps/watch/public/tv/`, `js/tv/main.js`, `css/tv.css` |
| Play it with only remote keys (1 minute; it plays clips filmed on this Mac) | `PLAYWRIGHT=<node_modules>/playwright-core node tv/menu/try.mjs --shots=dir` |
| Look at it on the Mac | the same with `--serve`; add `?date=2027-03-30` to see another season |

New lessons and courses from the Studio show up by themselves. Only the Fire TV app is sent to this page (by its name, `AngelioTV`);
the TV's own browser still gets the whole site.

**On his Fire TV:** Amazon's Test 1 is live since Dec 27. TV's app store > **Appstore Beta Hub** > install, open > Angelio > **Get**.
