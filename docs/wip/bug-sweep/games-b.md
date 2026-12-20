# Bug sweep: Saints Match, Procession, Bell Tower, Mass Usher

Read-only review. No repo file was changed except this one. Date in sandbox: 2026-12-20.

## Full rounds reached the finish screen?

| Game | Solo | Play together | Page errors |
|---|---|---|---|
| Bell Tower | YES (ding-dong 3★, clock, eight, lights-out, carillon, eastern+Pascha hold, medley, change ringing, daily, Angelus, Christmas) | YES (eight; clock with two picked ringers; Blue 23 / Red 22, 3★) | 0 |
| Mass Usher | YES (Sunday x2 incl. fresh kid; Pascha with stale `glass` look) | YES (Liturgy, Byzantine, stale `mission` look; Blue 30 / Red 28, 3★) | 0 |
| Saints Match | YES (calm, arcade 3★, fresh kid, race "You both did it!") | race mode (two-player) YES | 0 |
| Procession | YES (town 3★, market, fresh kid) | YES (town, Blue 31 / Red 18) | 0 |

Stale equipped ids (`mission`, `glass`) fell back cleanly. Offline (`/api/art` aborted): all four play pages and menus load with 0 page errors. Every `stat:` goal is fed by its game. sw.js ASSETS cover every imported file in all four apps. Season date helpers are correct (Eastern Easter 2026 = Apr 12). Picker previews: Bell Tower, Usher, Match free every WebGL context; Procession does not (finding 2). The Byzantine church framing and deacon doors were not touched or touched by any finding.

## Findings (most harmful first)

### 1. Mass Usher: leaving a round mid-way leaves the gamepad handler and resize listener behind
- `apps/usher/public/js/app.js:516` (cleanup) vs `:332` (`const stopGp = registerGamepadHandler(...)`), `:264` (`addEventListener("resize", fitView)`).
- Steps: start a round with a controller, press back/menu mid-round (or `#/menu`), press D-pad down. Wrong result: menu does not move. The stale handler is the top one and returns `true` while the side has pews, so the kit skips its D-pad/A menu navigation. The resize listener also stays and calls `nave?.resize` on a null nave.
- Why sure: cleanup is `return () => { alive = false; coach?.stop(); cancelAnimationFrame(raf); nave?.dispose(); nave = null; };`. `stopGp()` is only called in `finish()` (line 472). Mock gamepad test: after leaving a usher round, D-pad down gave 0 `.gp-focus` elements. Procession (which calls `stopGp()` in cleanup) gave 1.
- Confidence: CONFIRMED by running.
- Fix: call `stopGp?.()` and `removeEventListener("resize", fitView)` in the cleanup (hoist both out of the async IIFE).

### 2. Procession: WebGL context never released (every round and every picker preview)
- `apps/procession/public/js/road.js:1029-1033` (`dispose()`).
- Steps: open a crew/flair picker and look at 6 previews, or play several rounds. Wrong result: contexts stay alive until GC. Browsers cap at about 16 (less on iOS), after which the oldest canvas goes blank or the game shows a black screen.
- Why sure: `dispose()` runs `decor?.dispose(); R.dispose();` but not `R.forceContextLoss()`. The other games do call it. `prev-test.mjs` counts: Procession crew dock 5 made / 0 lost, flair dock 11 made / 0 lost. Bell Tower 18/18, Usher 18/18, Match 19/19 released.
- Confidence: CONFIRMED by running.
- Fix: add `R.forceContextLoss?.()` before/after `R.dispose()`.

### 3. Bell Tower medley: an abandoned hymn counts as a finished hymn
- `apps/belltower/public/js/play.js:309` (end of `timedPart`): `if (part.hymn && part.endsHymn) { out.rang.push(part.hymn); env.onStat?.("hymns"); }`.
- Steps: play Medley, miss until `missLimit` ends the part (`if (missLimit && st.misses >= missLimit) return resolve();`). Wrong result: the unfinished hymn bumps the `hymns` stat (can unlock "hymn" goals), goes into `out.rang`, and the finish screen says "You rang 1 hymn in a row!" with that hymn's sing-along.
- Why sure: ran Medley with MISS=0.35 (`o-medley2`): finish said "You rang 1 hymn in a row!", STATS showed `hymns: 2`, only 12 of 62 bells rung.
- Confidence: CONFIRMED by running.
- Fix: only push/bump when the part ended by finishing, not by `missLimit` (return a flag from the miss branch).

### 4. Bell Tower Play together: tower/bell looks earned in the round are never shown
- Bell Tower finish for two players (`app.js`/`pair.js`).
- Steps: Play together, earn a new tower or bell look. Wrong result: `takeFresh()` consumes it but only the ringer reveal is shown, so the kid never sees the new look announced.
- Why sure: read the code; not reproduced (needs a goal at the right moment).
- Confidence: POSSIBLE.
- Fix: run the same reveal queue for tower and bell looks in the two-player finish.

### 5. Bell Tower Eastern: finishing the Pascha hold part never counts as a hymn
- `apps/belltower/public/js/floors.js` (eastern floor, Pascha `hold` part has no `endsHymn`).
- Steps: complete "Christ Is Risen" on the Eastern floor. Wrong result: no `hymns` stat, nothing in `out.rang`, so no hymn goal progress and no sing-along. (Finding 3 is the opposite problem.)
- Why sure: Eastern run STATS had no `hymns` key.
- Confidence: LIKELY.
- Fix: set `endsHymn: true` on that part.

### 6. Mass Usher: one failed first art load leaves picker previews on stand-ins until reload
- `apps/usher/public/js/app.js:52` `peekArt ??= loadModels(MODELS);` with `loadModels` returning `{}` on fetch failure (`nave.js:183`).
- Steps: open the usher picker on a flaky connection and the first `/api/art` fetch fails. Wrong result: the empty result is cached forever, so every later preview shows stand-ins.
- Confidence: POSSIBLE.
- Fix: clear `peekArt` when the result has no models.

### 7. Procession: renderer creation is not guarded
- `apps/procession/public/js/road.js:71` `new THREE.WebGLRenderer({ canvas, antialias: true })`.
- Steps: device with WebGL blocked or out of contexts (see finding 2). Wrong result: the throw escapes and the screen stays blank instead of a friendly message.
- Confidence: POSSIBLE.
- Fix: try/catch and show the app's fallback.

### 8. Mass Usher Play together: bubble line uses Blue's usher for both sides
- `apps/usher/public/js/app.js`, `talk.once("at-pew", who.noScoot ...)`.
- Red's usher gets Blue's no-scoot wording. Trivial.
- Confidence: LIKELY.
- Fix: look up the usher of the side that reached the pew.

## Not bugs (checked)
- Procession finish screen shows "Amazing!" instead of the passed title "Way Cleared!". The kit seems to ignore `title`; not judged a bug.
- Headless swiftshader makes rounds run slowly (dt clamps at 0.1). A Mass Usher Pascha run timed out only because of several browsers at once; the solo rerun finished in 221 s.

## Looked at
`apps/belltower/public/js/*` (app, play, pair, ring, pull, portraits, ringers, floors, tower, styles, looks, season, church), `apps/usher/public/js/*` (app, usher, ushers, stages, church-styles, outfit-pieces, nave), `apps/match/public/js/*` (app, board, race, designs, tables, card-backs, card3d `glass` branch present), `apps/procession/public/js/*` (app, procession, stages, gait, season, road dispose), kit `unlocks.js`, `gamepad.js`, all four `sw.js` ASSETS. Ran: full rounds as listed, picker-preview leak test, offline test, mock-gamepad test, Usher unit tests (215 pass).

## Not looked at
Landscape/orientation resize mid-round; Mass Usher Adoration (endless) and Greeter/Hospitality solo; Match "turns" mode and endless rush; Procession river, night and endless stages; Bell Tower Christmas carillon, Pascha ding-dong and Lent medley runs (started, not checked); voice/TTS paths; art pipeline; `tower-dress.js` / `church-dress.js` details; workshop, hub, kit copies. Match/Procession/Bell Tower unit suites were not rerun.
