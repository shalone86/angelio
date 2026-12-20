# Whole-site bug sweep (Dec 20, 2026)

**Status:** all eight areas reviewed and fixed on `claude/intelligent-mendel-zw4z4h` (all 24 suites pass; every app and key hub page loads clean at phone size; Match, Procession, Bell Tower and Mass Usher each played to the finish screen, alone and together). Not on main yet.
**Next step:** his go-ahead for main. `workshop/` was not covered.

Each area's findings: `kit.md` · `hub-pages.md` · `hub-server-studio.md` · `games-a.md` · `games-b.md` · `math-apps.md` · `reading-apps.md` · `watch.md`.

## Fixed (each with a test)

| Where | What was wrong |
|---|---|
| Sync | An earned unlock (any game), diorama figures and worlds, Read Together / Today / Jesse Tree days could vanish when a second device synced |
| Old tablets | Whole apps blank on older Safari/Chrome (three newer bits of syntax); unlock cards with no background |
| Voice | One blocked sound switched the good voice off for 10 minutes (or the whole visit); long clips cut at 20 s; Read Together silent when a recording was missing |
| Pickers | A sheet or preview stayed on top after going Back |
| Studio | His unsaved edits were thrown away when the library changed elsewhere (now put on top of the new copy); an empty save could wipe Candle Rack layout or diorama scenes |
| Deploy | A manual run could deploy a branch that isn't main |
| Diorama | A custom Studio world a child unlocked got locked again |
| Trip mode | One stalled download left "Downloading…" forever |
| Sticker World | Blank when storage is blocked; three stickers listed twice |
| Watch & Sing | Animated song: blank stage with sound after quick switching; a dancer missing until reload; 3D lessons left out of the trip size |
| Doubles | Typed "25 × 4" was shown as "20 × 4 = 80" (and similar) |
| Maps | A square offered next to "Rectangle" and "Parallelogram", only one counted right |
| Regroup | Decimal world gave whole-number problems in three stage kinds; Backspace could count a wrong try |
| Fractions | "4/3" with a picture of 3 of 3; "1 wholes"; "?/4" read aloud raw |
| Letter Lane / Read Aloud | "climb" sounded "klim"; "red" marked as an -ed ending; "reindeer" tiles accepted in one order only; a bad Studio lesson could crash loading |
| Spell | "scarfs" and "elfs" counted as wrong |
| Articulate | Recorder stuck until reload if the microphone failed to start |
| Garden | First-time tour crashed if you left midway, and replayed every visit |
| Kitchen | "0:60" on one-minute stages; wrong bonus number with St. Anthony in Play together |
| Mass Usher | Controller stopped working in the menu after leaving a round; Play together bubble showed Blue's usher for both |
| Procession | Graphics memory not released after rounds and previews; no message on a device with no 3D |
| Bell Tower | A hymn given up on counted as rung; "Christ Is Risen" never counted; new looks earned in Play together not shown |
| Small | Plurals ("1 pages", "one yellow marbles"), Read Together day stamped in UTC, Skill Search stuck after one failed load |

## Needs his call (not changed)

- **Kitchen ×2/×3 badge adds no points.** Make it count, or drop the badge?
- **Studio:** change "climb" to `c|l|i:eye|mb` in the Studio too if his saved lessons have it (the repo is only the fallback).
- **Spell:** rule "after an s it's -sion" sits with the word "question".
- **Reading sounds:** "read"/"bow" (two ways to say), "few"/"new" sound out as "foo"/"noo", "q" first-sound offers c/k.
- **Server, low risk:** two Studio saves in the same second can lose one; Stripe can undo a manual revoke; nightly backup stops on one corrupt document; anyone can use up the daily voice allowance.
- **Two tabs of the same app** can overwrite each other's progress.

## Not checked

A real phone or old tablet; the Studio draft rescue and trip-mode time-outs in a live browser; `workshop/`.
