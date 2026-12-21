# Read Aloud stories: his review page

**Status (Dec 21, 2026):** 1st and 2nd grade are live (13 stories, all questions approved by him).
**Next step:** 3rd grade (Read Together level 7; add it to `STORY_GRADE` in `apps/read/public/js/stories.js`, change the round filter in `build.mjs`), shown on the review page before going live. Then 4th, 5th.

- Page: https://claude.ai/artifact/Qf5CKmdpvNsWgyuBLFbZEM (slug `bf9309b0-35af-4e0c-8f2e-73a6611cd516`)
- Rebuild: `node docs/wip/read-stories-review/build.mjs docs/wip/read-stories-review/dist1`, then republish every file in `dist1/`.
- It carries a copy of the real Read Aloud app (`app/`), so "Play it" runs the real story player.
