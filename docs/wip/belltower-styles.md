# Bell Tower upgrade pass (WIP)

**Status (Dec 19):** on main (review answers applied: a ringer each in Play together, rope pull, Gregory fix, nine tower things as diorama pieces and stickers). **Next step:** none; open: not played to the finish screen or on a real phone; pull is small and snaps; narrow bubble with two players at 360 wide; Red has no balcony sideways.

Before: `belltower-before-home.png`, `belltower-before-play.png`.

| Part | Does | Doesn't |
|---|---|---|
| Your ringer (WHO card) | real pictures, live close-up preview, ringer bigger in play, finish + Play together rows | change a ringer's rules |
| More ringers | 4 new saints, each a strength with a catch, opened by 3 stars on a floor | reuse a second copy of a character that exists |
| Your tower (WHERE card) | ~12 looks that dress tower, sky and town; 4 open in season (Advent, Christmas, Lent, Easter) and can be earned for keeps | change the tower's shape per floor, add lights |
| Your bells (WHAT card, tag BELLS) | ~10 bell looks | change sounds or the note colors (the color bands stay readable) |

Who builds what: B = looks (`tower-styles.js`, `bell-styles.js`, `season.js`, belfry master `hub/public/js/belfry.js` + copy, the 3D part of `tower.js`); A = people and menus (`ringers.js`, `app.js`, css, tiles, play rules for new ringers, the ringer's place in `tower.js`).
Contract: `towerItems()`, `bellItems()` (kit unlock items with `img`, `goal`, `season`, `starter`), `previewTower(canvas, item)`, `previewBells(canvas, item)` → stop fn; categories `towerStyle`, `bellStyle`.
