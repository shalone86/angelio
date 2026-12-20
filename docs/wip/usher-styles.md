# Mass Usher upgrade pass (WIP)

**Status (Dec 19):** built on the branch (tests green): three cards, 12 ushers (4 new), feast dressing, 11 church looks (Mission Adobe and Stained-Glass Morning dropped by him), an usher each in Play together. His standing instruction: never undo the Byzantine cropping or the servers out of the deacon's doors (guard tests in `apps/usher/test/dress.test.js`, check picture `usher-entrance-check.png`). Review page: `docs/wip/usher-review/` (build: `node docs/wip/usher-review/build.mjs docs/wip/usher-review/<fresh dist> origin/main`, publish every file). **Next step:** his answers, apply them, ask before main.

Before: `usher-before-home.png`, `usher-before-play.png`.

| Part | Does | Doesn't |
|---|---|---|
| Your usher (WHO card) | real pictures, live close-up, fixed look per usher, finish + Play together rows | change an usher's rules |
| Your outfit (WHAT card, tag OUTFIT) | the 10 outfits as pictures with live preview | add outfits |
| More ushers | about 4 new roles, each a perk with a catch | make a second copy of a character that exists |
| Feast dressing | Christmas, Pascha and Adoration stages always look like their feast | change pews, aisle, doors, buttons |
| Your church (WHERE card) | 11 looks to earn that dress either church; 4 open in season | touch the sit animation or the church designs, add lights |

Who builds what: B = looks (`church-styles.js`, `decor*.js`, `season.js`, hooks in `nave.js` scene building); A = people and menus (`ushers.js`, `usher.js` rules, `app.js`, css, tiles, the usher's look in `nave.js`).
Contract: B exports from `styles.js`: `churchItems()`, `previewChurch(canvas, item)` → stop fn; category `churchStyle`; `nave.js` option `churchStyle`.
