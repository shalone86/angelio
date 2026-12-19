# Mass Usher upgrade pass (WIP)

**Status (Dec 19):** part A built (cards, 12 ushers, Play together rows; pictures `usher-after-*.png`); he picked three parts (question box): cards, churches dressed for feasts + looks to earn, more ushers. Sit animation and new churches are already in (his words): leave them. Building on `claude/intelligent-mendel-zw4z4h`. **Next step:** build A + B, review page (`docs/wip/usher-review/`), his answers, ask before main.

Before: `usher-before-home.png`, `usher-before-play.png`.

| Part | Does | Doesn't |
|---|---|---|
| Your usher (WHO card) | real pictures, live close-up, fixed look per usher, finish + Play together rows | change an usher's rules |
| Your outfit (WHAT card, tag OUTFIT) | the 10 outfits as pictures with live preview | add outfits |
| More ushers | about 4 new roles, each a perk with a catch | make a second copy of a character that exists |
| Feast dressing | Christmas, Pascha and Adoration stages always look like their feast | change pews, aisle, doors, buttons |
| Your church (WHERE card) | about 12 looks to earn that dress either church; 4 open in season | touch the sit animation or the church designs, add lights |

Who builds what: B = looks (`church-styles.js`, `decor*.js`, `season.js`, hooks in `nave.js` scene building); A = people and menus (`ushers.js`, `usher.js` rules, `app.js`, css, tiles, the usher's look in `nave.js`).
Contract: B exports from `styles.js`: `churchItems()`, `previewChurch(canvas, item)` → stop fn; category `churchStyle`; `nave.js` option `churchStyle`.
