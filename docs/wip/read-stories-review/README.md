# Read Aloud stories: his review page

**Status (Dec 21, 2026):** 1st and 2nd grade are live (13 stories). 3rd, 4th and 5th (14 stories, levels 7 to 9, 56 draft questions) are on the branch and on the review page, waiting for his answers.
**Next step:** apply his answers, ask before pushing to main. That uses every multi-page Read Together story; more stories would be his to write in the Studio.

- Page: https://claude.ai/artifact/Qf5CKmdpvNsWgyuBLFbZEM (slug `bf9309b0-35af-4e0c-8f2e-73a6611cd516`)
- Rebuild: `node docs/wip/read-stories-review/build.mjs docs/wip/read-stories-review/dist1`, then republish every file in `dist1/`.
- It carries a copy of the real Read Aloud app (`app/`), so "Play it" runs the real story player.

## His rule for questions (Dec 21, 2026)
"I hate questions that are even slightly ambiguous. We're not trying to trick kids, we want the right answer obvious if they've read the story."
So: the answer is stated in the story in plain words; no working it out, no "why" the story doesn't give, no feelings the story doesn't name or plainly show, no label like "the storyteller".
Check before showing him: give a fresh reader the stories and questions with no answers marked, ask it to answer and to flag by this rule (done Dec 21: 105 of 105 answers agreed; 13 questions reworded in 3rd to 5th).
Still as he approved them, though the strict read flagged them as "work it out": `l6-mass-helper` Q2, `l6-lost-mitten` Q2, `l6-bubble` Q3 (live, 2nd grade).
