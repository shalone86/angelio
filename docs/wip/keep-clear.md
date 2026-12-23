# Keep clear: one walking module for everything (Dec 18, 2026)

**Status:** merged to main Dec 18, 2026 (his go-ahead). He will check a few lessons himself.
**Follow-up (Dec 18, merged to main, his go-ahead):** in two-player Mass Usher the servers came out of the
deacon's doors behind the blue/red score counters, so it looked like the Liturgy never started. Now the camera glides
close to the iconostasis for the entrance (`look("front")` in `nave.js`) and the counters hide. Replayed, not reproduced:
any hang of the entrance (full church, time up, both rites). Candle Rack already uses the deacon's door for the second
server; asked him what he saw there.

![The entrance from close by](../img/usher-entrance-close.png)

**Candle Rack (Dec 18, merged to main, his go-ahead):** at the Liturgy the priest and server leave their
spots, a server comes out of each deacon's door and the priest out of the royal doors; a tap goes to the nearest of
candle / big candle / helper (`nearestTap`); the Roman helpers walk round the altar, ambo, chairs and credence table
(`ROMAN_FURNITURE`, in play only).

![Out of the doors](../img/candles-entrance-doors.png)

**Next step:** his check on the phone (taps on the taper and back candles; the Roman priest's walk).

His note: "characters spinning around each other or clipping into things, can we have site wide code that fixes this once
and for all? Because all my new games and videos use the same characters and code."

## What it does

`kit/steer.js` (master; `npm run kit-sync`):

| | |
|---|---|
| `stepAgents(agents, dt, { walls })` | walkers go round each other and round furniture; never moved into a wall |
| `routeAround(from, to, walls, r)` | the way round furniture (straight when it's clear) |
| `turnToward(rot, want, dt)` | turning: the short way round, never a snap |
| `planClashes(walkers, { walls })` | a scripted entrance checked in a test |

- No circling: someone standing on your spot? You stop beside them.
- No dancing: a side picked to pass someone is kept.
- Videos: `workshop/three/core.js` carries the same route code. A walk that was clear is unchanged (all 29 walks in today's
  lessons were checked: only the Theophany draft's priest, who cut through furniture, now goes round).

## What it doesn't do (yet)

- Garden Givers and Convent Kitchen keep their own movement (his call: fine as they are). **Procession switched (Dec 19, 2026,
  his note: "walking in procession is glitched")**: the helpers walk through `stepAgents` and every model (helpers, column, wanderers,
  dogs, cats) turns with `turnToward`; the column marches to one beat and leans into a lane change; walk speeds follow what he drew
  (`apps/procession/public/js/gait.js`). Not switched there: the wanderers' own paths stay scripted (they don't steer round the helper).
- Videos: only a set's furniture (`solids`) is gone round. People and props are still only *checked*
  (`node three/dev/collide.cjs`), not avoided.
- A walker who is truly boxed in by people still slips through them after a moment (never stuck beats never touching).

## The deacon's doors (same day)

Candle Rack: the second server came out of the side wall. Now his door opens and he steps out once the priest has passed.

![Candle Rack](../img/candles-deacon-door.png)

Mass Usher: the servers used the royal doors. Now one comes out of each deacon's door; the priest alone uses the royal doors.
(The iconostasis sits 3 further back so they clear the front row.)

![Mass Usher](../img/usher-deacon-doors.png)

## Not caught yet: a mark right beside a solid (Dec 23)

A walk may go into the solid its mark stands in (or it could never arrive). A mark within a walker's width of a solid
counts as "in" it, so the walk goes straight through (the grown-up Baptism: the woman through the font). For now the
lesson gives a mark to walk to first. A real fix: go round by the solid's own edge and come to the mark from its near side.
