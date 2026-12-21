# Sing: the hymn Songbook as a shelf in Watch & Sing (ideas, WIP)

**Status (Dec 21, 2026):** "Repeat a line" is built in Bell Tower's Songbook, on branch `claude/fervent-hawking-nq55l8`
(not merged, not live). Tap a line: it plays at Slow, again and again; tap it again to sing on. Nothing else built.
**Next step:** he tries it and says merge; then the "Sing" door in Watch & Sing, then recording family voices in the Studio.

![Repeating a Slavonic line](../img/songbook-repeat-line.png)

## Why

His daughter doesn't like the Bell Tower game but loves singing from its Songbook. He wants families, kids above all,
to learn the most common hymns West and East, and Slavonic hymns with the right pronunciation and notes.

## His picks (Dec 20)

| Question | Pick |
|---|---|
| Where it lives | A "Sing" shelf inside Watch & Sing. Bell Tower keeps using the same hymn list. |
| Real voices | Our family records them (Dad, Mom, kids), a verse each, in the Studio. Start with 3 or 4 hymns. |
| What first | Learn mode on the 26 hymns already there, before adding more. |

## Learn mode (first thing to try)

- Slow down, repeat one line, tap a word to hear it said.
- Tap a hymn, it starts: no menu first.
- Slavonic: each word said slowly, by a real voice (his or a cantor's), never a made-up one.

## Later

- Grow toward the 40 or so most common hymns, West and East. Never write words or translations ourselves.
- Family voices in the choir, replacing the coded "ah" hymn by hymn. Bell Tower's About text says "no recordings": change it then.
- Hymn list editable in the Studio (the Studio comes first).

## To check before building

- **mci.archpitt.org, read Dec 21** (`About_this_site.html`; its contact page not read). Learning there is free; copying into our app is not covered:
  - Sheet music: "may be downloaded for private use or (with the permission of your priest or bishop) for use in church."
  - Recordings: "may be freely downloaded for personal study; it may not be redistributed without permission."
  - Words and translations: no rule stated. Nothing about other websites or apps.
  - So: fine to link to MCI and to learn from it. To copy its notes, words or recordings into Angelio, ask MCI first.
  - **His pick (Dec 21): public domain only.** Nothing copied from MCI; link to it for more.
  - Needs no permission: the 1906 Bokšay tunes, Hapgood's 1906 English (both public domain), and our own family recordings.
- Where the hymn list lives once two apps share it (`apps/belltower/public/js/hymns.js` now): one master, copies tested.
- Bells only have sol, to sol' with no sharps or flats. A sung shelf doesn't need that limit: which waiting tunes it frees.
