# Mass Usher upgrade pass (WIP)

**Status (Dec 20):** on main (review answers applied: Sacristan pin, real models for the stand-in ushers, outfit pictures with accessories, Mission and Stained-Glass dropped (11 looks), pairs told apart, ten church things as diorama pieces and stickers). His standing instruction stays: never undo the Byzantine cropping or the servers out of the deacon's doors. **Next step:** none; open: not checked on a real phone; trip total is about 41 MB (stickers).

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
