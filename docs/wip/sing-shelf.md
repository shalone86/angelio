# Sing: the hymn Songbook as a shelf in Watch & Sing (ideas, WIP)

**Status (Dec 21, 2026):** "Repeat a line" is live in Bell Tower's Songbook (PR 58). Hymns in Watch & Sing are built on branch
`claude/fervent-hawking-nq55l8` (not merged, not live): a **Hymn of the day** card and a **Hymns** row below Songs.
**Next step:** he listens to the first AI-sung clip (`docs/wip/sing-tryout/holy-verse1-chiaki.m4a`) and says whether the voice is good enough.

| Hymn of the day | Hymns row, below Songs | Repeat a line (live) |
|---|---|---|
| ![Hymn of the day](../img/watch-hymn-of-the-day.png) | ![Hymns row](../img/watch-hymns-row.png) | ![Repeating a line](../img/songbook-repeat-line.png) |

- **His pick (Dec 21):** the front page was getting full, so no new row at the top: one card of the day, the row at the bottom.
- **Does:** tapping a hymn opens Bell Tower's sing-along (`/belltower/?from=watch#/songs/<id>`); its ◀ leads back to Watch & Sing.
  The season's hymns come first; the hymn of the day is one of the season's.
- **Doesn't:** play inside Watch & Sing itself, show in search, or count as watched.
- **Cards are a made copy:** after changing a hymn in `apps/belltower/public/js/hymns.js`, run `node tools/hymn-cards.mjs`
  (`npm test` fails until you do). The local pictures show an empty Jesse Tree card: only the local stand-in.

## Five looks for the notes

One button in the sing-along steps through them and remembers the last:
🎨 Colors → 🎨 do re mi → 🎼 Color notes → 🎼 Notes → 📖 As in the book. All five are live (PRs 60, 61).

| 🎼 Color notes | 🎼 Notes | 📖 As in the book (Holy God, in D) |
|---|---|---|
| ![Color notes](../img/songbook-look-color-notes.png) | ![Black notes](../img/songbook-look-notes.png) | ![As in the book](../img/songbook-look-book.png) |

- **Does:** a real five-line staff with a treble clef; note shapes show the length (eighth, quarter, half, whole, dotted).
- **One syllable under each note (his rule, Dec 21):** the ribbon shows "Ho-" then "ly," each under its own note and lit with
  it, never the whole word under the first note; a held note shows a line (—). On the branch, not live. The verse text
  below the ribbon still shows whole words.
- **Doesn't:** show rests, bar lines or a time signature (the hymn data has no measures), or join eighth notes with a beam.
- **Looks 3 and 4 are always in C:** do sits on the line under the staff for every hymn, no sharps or flats.
- **As in the book:** notes, sharps or flats, and the sound move to the key the source prints (`key` on the hymn in hymns.js,
  taken from the source noted there, never guessed). 16 hymns have it. Five don't, so the button skips it for them: Brother
  Guido's Notes, Joyful Joyful, Joy to the World, Praise God from Whom, Silent Night. To add one: its key from a public-domain score.
- **AI singing try-out (his picks, Dec 21):** Holy, Holy, Holy (English, one verse), with a free singing tool, on his Mac.
  Verse 1 is ready as a MIDI file with the words on the notes: `docs/wip/sing-tryout/holy-verse1.mid`, made by
  `node tools/sing-midi.mjs holy-full <out.mid>` (any hymn id; it sounds in the hymn's printed key).
  Tried on his Mac, Dec 21: VOCALOID6 (his pick) is there only as a plug-in for Logic Pro, and it has **no voice installed**
  ("No voice has been installed"), so it can't sing yet. No clip made. Either he installs a VOCALOID6 voice, or try a free
  program (OpenUtau or Synthesizer V Basic).
  His pick after that: OpenUtau (free). Installed Dec 21: OpenUtau 0.1.576 in Applications, and the free CHiAKi v1.8.2
  voice (huggingface.co/chiakic/chiaki-diffsinger) in `~/Library/OpenUtau/Singers/Chiaki`. Its terms, read Dec 21: works may
  be published in a free app, with a credit to CHiAKi as the singing voice (a credit names the voice: weigh it against
  "no notes about AI on the site").
  **First clip made, Dec 21:** `docs/wip/sing-tryout/holy-verse1-chiaki.m4a` (46 s, verse 1, in D). How: `node tools/sing-midi.mjs
  holy-full <out.mid> --openutau`, then in OpenUtau: File, Open the .mid; singer CHiAKi; phonemizer "DIFFS EN"; File, Export
  Audio, Mixdown To Wav File. Nothing tuned: default settings. He hasn't heard it yet. A speech-to-text model got about
  half the words from it (it heard "Holy, holy, holy", "in the morning our song shall", "mighty God", "blessed"; it missed
  "Lord God Almighty", "rise to Thee", "merciful", "three Persons", "Trinity"): such models do badly on singing, so his ear decides.
  Before using a voice: read its terms for use in a free app. Slavonic: try AI too; real voices only if it says the words wrong. Bell Tower's "no AI voices" line is gone
  (his rule, Dec 21: AI wherever it does the job, no notes about AI on the site; see CLAUDE.md).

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
- Sung voices in the choir (AI first, family where AI can't), replacing the coded "ah" hymn by hymn.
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
