# Private PreK Math page (hear the animal voices)

**Status (Dec 24, 2026):** all seven voices are in; PreK Math 30/30 and hub 546/546 pass. The page is https://claude.ai/artifact/AiNcQojdkCQBCSDzkB5T3u
(private, with a Notes button; notes are in its `notes` collection). He said they sound good; live since Dec 24 (main 1fa168da).
**Next step:** none; kept for the next app that gets voices.

To rebuild: copy this folder to a temp folder `x/build`, link `x/rel` to the repo, then in `x/build` run `python3 prekcopy.py` (writes `one/`)
and `node check.cjs "$PWD/one"` (opens a lesson in each topic and logs which recordings play).
