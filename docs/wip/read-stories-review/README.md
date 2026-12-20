# Read Aloud stories: his review page

**Status (Dec 20, 2026):** 1st grade is live. 2nd grade (8 stories, levels 5 and 6, 32 draft questions) is on the branch and on the review page, waiting for his answers.
**Next step:** apply his answers for 2nd grade, then ask before pushing to main. Then 3rd grade (levels 7+; `STORY_GRADE` in `apps/read/public/js/stories.js`, round filter in `build.mjs`).

- Page: https://claude.ai/artifact/Qf5CKmdpvNsWgyuBLFbZEM (slug `bf9309b0-35af-4e0c-8f2e-73a6611cd516`)
- Rebuild: `node docs/wip/read-stories-review/build.mjs docs/wip/read-stories-review/dist1`, then republish every file in `dist1/`.
- It carries a copy of the real Read Aloud app (`app/`), so "Play it" runs the real story player.
