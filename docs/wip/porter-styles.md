# Mass Porter: gates, visitors and porters (started Dec 18, 2026)

**Status:** audit done, building on branch `claude/intelligent-mendel-zw4z4h`. Nothing of this is live.
**Next step:** work down "To build"; then a live before/after review page like Garden's (`docs/wip/garden-review/`),
and wait for his answers. He asked (Dec 18): "check all the games for upgrades and characters and add more... game by game".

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
| 2 | 13 visitors get a character (`visitor-<id>-idle/walk`, `porter_visitor` in `tools/char-variation.py`) | made, in the game; checklist, diorama, stickers: a helper is on it |
| 3 | Held-up walkers idle (his note) | done in `gate.js` (the line itself already idled; this covers anyone stopped on the way) |
| 4 | Each porter holds something that shows from behind (key, lamp, stick, candle, bell, staff) | models made (`porter-brother` is new); not wired into the game or the checklist yet |
| 5 | Courtyard, scene life, night lights for the 10 gate styles; 10 new ones; one-row menu | a helper is on it (`apps/porter/public/js/yard.js`) |
| 6 | Review page for him (`docs/wip/porter-review/`, like Garden's) | not started |

Every new character and prop: Drawings checklist + .vox, Voxel Diorama, sticker (his rule, Dec 18: no approval step).

## How to look at it

A test page that loads `createGate` with his models and a made-up line of visitors (`?style=rose&v=pizza,clown&p=dog&night=1`)
was only in the session's scratch folder; the review page will carry the same thing.
