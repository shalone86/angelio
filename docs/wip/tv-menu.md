# The menu on the TV (Fire TV first, then Roku)

**Status (Dec 27, 2026):** built for Fire TV and played with only remote keys on the Mac. **Not live, not tried on a TV yet.** Branch: `claude/roku-app`.
**Next step:** his yes to put it on the site. The Fire TV app then shows it by itself: no new upload to Amazon.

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
| A lesson fills the screen, then "Next" | Show the line of buttons under a lesson (OK pauses, left and right skip) |
| Back: up to the top, then out of the app | |

| Where | |
|---|---|
| What is on it (also the plan for Roku's) | `apps/watch/public/js/tv/menu.js`, tests `apps/watch/test/tv-menu.test.js` |
| The page | `apps/watch/public/tv/`, `js/tv/main.js`, `css/tv.css` |
| Play it with only remote keys (40 seconds) | `PLAYWRIGHT=<node_modules>/playwright-core node tv/menu/try.mjs --shots=dir` |
| Look at it on the Mac | the same with `--serve`; add `?date=2027-03-30` to see another season |

New lessons and courses from the Studio show up by themselves. Only the Fire TV app is sent to this page (by its name, `AngelioTV`);
the TV's own browser still gets the whole site.

**On his Fire TV:** Amazon's Test 1 is live since Dec 27. TV's app store > **Appstore Beta Hub** > install, open > Angelio > **Get**.
