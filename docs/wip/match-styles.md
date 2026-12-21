# Saints Match: upgrade pass (started Dec 19, 2026)

**Status (Dec 19):** on main (`48bee34`): saint looks, helper faces, who/where/cards picker (kit `kind: "what"`), 19 tables (two things per side on a phone; Green Felt dropped), 20 card backs, 11 table things in the diorama and stickers. His answers: all good; Lamb with Banner dropped. Left as is: "Meet the six" every round; no things round the board in Play together (his no).

Before: `match-before-flow.png`, `match-before-tables.png`, `match-before-designs.png`, `match-before-saints.png`.

## What the audit found
- **Saints:** all 36 have their own models (he confirmed: "The characters in the cards have been updated already"). Bug: the game never applies each saint's `look` to those models (`portraits.js`, `look = custom ? null : saint.look`), so about ten keep the teal marker hair and everyone has the same blue eyes and skin.
- **Tables (12):** wallpaper only (a CSS background). Nothing on the table changes.
- **Card backs (4):** all open from the start, shader only.
- **Helpers (7):** an emoji, no face, though the six saints have models.
- **Menus:** home, finish and Play together are long rows of small pills.

## A. Who: saints and helpers, pickers
- Apply each saint's look to his own model (hair, skin, eyes): fixes the teal hair.
- Helpers get their voxel face: on the home card, in the grid, in the helper bubble during play.
- Home: two cards (kit `renderUnlockPair`): WHO "Your helper" (live preview), WHERE "Your table". Card backs: one small row under them. Finish screen and Play together: one row each that opens the grid.

## B. Where: tables that are places
- A decor layer behind the cards (`decor.js` pattern): each table gets its own things round the edge of the board (candles, books, bread, icon lamp, stars…) and a little life. Never under or over a card, never in the way of a tap.
- 12 → 20 tables: + Christmas, Easter, Advent, Lent (open by themselves in season) and four more to earn.
- **His answers (Dec 19):** all GOOD except **Green Felt dropped** (19 tables; anyone with it saved falls back to Sunlit Parchment). **Cards stay big;
  on an upright phone each table shows just two props, one each side** (`PHONE` in `decor-tables.js`; test checks every table but Feast of All Saints,
  which stays as it was). Landscape and tablets keep the fuller sets. Gulls and the Christmas garland redrawn. Bell Tower ringers' own hair/eyes: yes.
  New table things as Voxel Diorama pieces + stickers: yes (not done yet).

## Ideas to ask him
- "Meet the six" before every round (about 5 s): only the first time on each stage?
- Each table brings its own card back (one choice fewer)?
