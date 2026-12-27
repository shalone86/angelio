# The menu on the TV (Fire TV first, then Roku)

**Status (Dec 27, 2026):** he tried the Fire TV app with the old site in it: the remote and the site slow, the lessons "extremely choppy",
"waiting or skip, but you can't skip". So: this menu instead of the site, and lessons as filmed clips, like on his Roku ("very smooth").
Both built and played with only remote keys on the Mac. **Live since Dec 27 (his yes)** with two filmed lessons: What Is the Trinity? and
What Is Christmas?. The Fire TV app shows it by itself: no new upload to Amazon. The regular site is as it was.
He tried it: the clips "play smoothly", but there are "flashes of black or another screen when I select answers". The empty video showed between two clips:
10 of 14 clips were uncovered before they had drawn. Fixed (now 0 of 14; `try.mjs --only=clips` checks it), **not live yet**, and only his TV can show it's gone.
**Next step:** his yes to put the fix live; he tries it; then film and send the other 126 (his yes first).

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

## Filmed lessons (Fire TV and Roku play the same clips)

![A question, paused, a building question, the end of Just watch](../img/tv-clips.jpg)

| | |
|---|---|
| Film a published lesson, just as it is on Watch & Sing | `node tv/roku/film.mjs what-is-the-trinity` (85 s for two side by side, about 72 MB each) |
| All of them | 128 lessons, 9.7 hours: about 2 hours of the Mac's time, 10 to 14 GB |
| Put them online | `node tv/roku/upload.mjs`: checks every file there, then lists the lesson |
| Where they go | `media/tv/<lesson file's name>/`, and `media/tv/index.json` lists them: `{"lessons": ["click-along-7e36f1", …]}` |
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
