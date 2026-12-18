# Mass Porter: gates, visitors and porters (started Dec 18, 2026)

**Status:** built on branch `claude/intelligent-mendel-zw4z4h`, NOT on main. Waiting for his answers on the review page:
https://claude.ai/artifact/NVqGmNJr5s4q7TR46nukto (artifact `ae167c69-2556-4a66-85cb-e225373ec598`; source `docs/wip/porter-review/`,
`node docs/wip/porter-review/build.mjs docs/wip/porter-review/dist origin/main`, then publish the files in `dist/`).
**Next step:** apply his answers; ask before pushing to main (it deploys); then update the picoparish ROADMAP and go on to the next game.
His words (Dec 18): "check all the games for upgrades and characters and add more... game by game"; "I liked the pizza box in the front."

## What I found (screenshots from the game's own camera)

- **You only see the tops of heads.** The camera is high behind the porter, so the pizza box and the toolbox sit hidden
  under the caps (his notes, Dec 16: "pizza guy holding a box", "handyman holding a box", "clown should look like a clown").
  The variations exist (`tools/char-variation.py`) and are right from the front; they don't read from above.
- **The visitor at the door stands half behind the lintel and its cross.**
- **22 of 31 people have no character of their own:** the peddler has no pots, the juggler no balls, the photographer no camera.
- **Every gate style has the same courtyard** (a well, four bushes, a chapel that is a plain box): half the screen never changes.
  Styles differ in colors, the path's edge and the gate top. Nothing moves.
- **Snowy Gate is blown out to white**: the well can't be seen.
- "People in the road don't idle once they stop" (his note): to check: someone stopped behind another keeps the walk pose.

## To build

| | What | Where it stands |
|---|---|---|
| 1 | Pizza, handyman, clown readable from above | done. Pizza box stays **in front** (his words, Dec 18: "I liked the pizza box in the front"), chest high; `pizza-high` (box overhead) kept as a try-out |
| 2 | 13 visitors get a character (`visitor-<id>-idle/walk`, `porter_visitor` in `tools/char-variation.py`) | done: in the game, on his checklist, in the diorama and stickers |
| 3 | Held-up walkers idle (his note) | done in `gate.js` (the line itself already idled; this covers anyone stopped on the way) |
| 4 | Each porter holds something that shows from behind (key, lamp, stick, candle, bell, staff) | done. Found on the way: the game never loaded the porters' models (not in `MODELS`), fixed |
| 5 | A yard, scene life and night lights for the 10 gate styles; 10 new ones; one-row menu with surprises and seasons | done (`yard.js`, `yard-kit.js`, `yard-common.js`, `yard-new.js`) |
| 6 | Review page | made, link above |

Not checked: a real phone, frame rate with two gates, the two-player layout by eye (tests cover its routes), the diorama's 3D view of the new people.
Weak spots: pale courtyard floors in some styles, the seaside's sea is narrow, umbrellas read as squares from above.

Every new character and prop: Drawings checklist + .vox, Voxel Diorama, sticker (his rule, Dec 18: no approval step).

## How to look at it

A test page that loads `createGate` with his models and a made-up line of visitors (`?style=rose&v=pizza,clown&p=dog&night=1`)
was only in the session's scratch folder; the review page will carry the same thing.
