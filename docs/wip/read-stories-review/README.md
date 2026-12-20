# Read Aloud stories: his review page

**Status (Dec 20, 2026):** round 1 answered (all good). Round 2 on the page: tap-word sound-out + 23 new names (`names.json`, `names.md`). On the branch only.
**Next step:** apply his round-2 answers, then ask before pushing to main. Then stories for the next grade (one grade at a time).

- Page: https://claude.ai/artifact/Qf5CKmdpvNsWgyuBLFbZEM (slug `bf9309b0-35af-4e0c-8f2e-73a6611cd516`)
- Rebuild: `node docs/wip/read-stories-review/build.mjs docs/wip/read-stories-review/dist1`, then republish every file in `dist1/`.
- It carries a copy of the real Read Aloud app (`app/`), so "Play it" runs the real story player.
