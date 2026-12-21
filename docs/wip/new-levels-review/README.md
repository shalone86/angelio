# New levels: his review page (Letter Lane skills, small math gaps, Grammar proofreading marks)

**Status (Dec 21, 2026):** live on main. He did not review them ("go ahead and push it and my kids and I will test it as we have time"); the review page stays up for notes.
**Next step:** act on any notes from him and his kids. Open: Grammar commands / linking verbs / abbreviations and Writing's proofreading (no grade or shape in the roadmap). Sounds were never heard by ear; weak pictures in wh/qu (wham, quiz, quilt).

- Page: https://claude.ai/artifact/Cm2TEV6qPRF6YepGHucSLP (slug `5f3a2569-8e1a-45ee-bc81-83b390f1bbe0`)
- Rebuild: `node docs/wip/new-levels-review/build.mjs docs/wip/new-levels-review/dist1` (bundles each app to one script), republish the files in `dist1/`.
- Level list: `levels.json`. Notes per build: `docs/wip/learning-gaps/letters-skills.md`, `math-small-gaps.md`, `grammar-proofreading.md`.
- Regroup's number-sense levels open at `#/sense/<id>`, the others at `#/play/<id>`.

## Round 2 (Dec 21, 2026)

**Status:** live Dec 21 (he said: blind-read it, then push). Not reviewed by him; the page stays up for notes.
**Next step:** on yes: merge `origin/main`, bump sw VERSIONs above main's, `npm test`, push main, check the deploy, update the gap list and both roadmaps.

- 31 levels + 250 spelling sentences: `round2.json` (round 1 is `round1.json`).
- Page: `node build.mjs <out> round2`, artifact slug `cc75a83c-2274-4c4d-818d-e9bff38fcdf9` (https://claude.ai/artifact/SFMjaksxJ56iLPtcTJ4PuJ).
- Blind read: grammar 146/146; spelling 250 read, 2 sentences reworded (lip, day). Not heard by ear: any of it.
