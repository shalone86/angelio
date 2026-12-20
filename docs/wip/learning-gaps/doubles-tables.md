# Doubles: times-table strategy levels (×0, 1, 3, 6, 7, 8, 9, 11, 12)

**Status:** built and tested on this branch, not pushed. **Next step:** owner plays them; decide if ×11/×12 should stay in 3rd grade.

| Level | Grade | Strategy (one line) |
|---|---|---|
| `g2-meet-zero-one` Meet ×0 and ×1 | 2 | zero groups or empty groups = 0; one group or 1 in each = same number |
| `g2-threes` Meet ×3 | 2 | double, plus one more group |
| `g3-sixes` Meet ×6 | 3 | double the ×3 fact |
| `g3-sevens` Meet ×7 | 3 | ×5 and ×2 put together |
| `g3-eights` Meet ×8 | 3 | double, double, double |
| `g3-nines` Meet ×9 | 3 | ten groups, take one group away |
| `g3-elevens-twelves` Meet ×11 and ×12 | 3 | ten groups plus 1 (or 2) more |
| `g3-all-tables` All the Tables to 12 × 12 | 3 | 5 mixed facts from all strategy levels + ×2/×4/×5/×10 levels |

![menu](doubles-tables-menu.png) ![x9](doubles-tables-x9.png) ![x7](doubles-tables-x7.png)

**Does:** each level starts with a "How it works" card (read aloud); a bead array cut into the same parts as the words (tap marks a part, never shows a total); the first step is shown, the kid does the last step (like Double-Double); hints and spoken lines are generated from the numbers; levels join Today's Lesson, grade lists, stars, skill search, offline list, and the Grade 3 mix.
**Doesn't:** no new game engine (same choice tiles, hints, finish screen); no timed drill; no division by these tables; ×11/×12 only up to ×9 in a group.
Code: `public/js/tables.js` (levels, generators, cards), `boardtables.js` (picture), `test/tables.test.js` (3,000-seed fuzz per level).
