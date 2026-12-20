# Bug sweep: games A (porter, candles, kitchen, garden)

Read-only review. Own code only. `node --test test/*.test.js` passes in all four (porter 171, candles 241, kitchen 95, garden 78).

## Findings (most harmful first)

### 1. Garden: leaving during the first-game tour throws and the tour replays — CONFIRMED
- `apps/garden/public/js/app.js:548` (`plot.shoo(id)`), `:561` (`plot.focusSpot(sp.id)`); cleanup sets `plot = null` at `:206` and `:669`.
- Scenario: new kid (`guideSeen` unset) opens stage 1, tour starts, kid taps Back / goes to `#/menu` mid-tour. The loop in `tour()` only checks `skipTour` after `await spoke(...)`, not `alive`, so it keeps going on a nulled `plot`.
- Result (RAN with Playwright, leaving at 3.5s, 5.5s, 8s): `PAGEERR Cannot read properties of null (reading 'shoo')` at 3.5s, `(reading 'focusSpot')` at 5.5s and 8s. `S.setSetting("guideSeen", true)` (`:568`) is skipped, so the tour replays on every new visit. Sound effects (`sfx.tap()`) also fire on the menu.
- Fix: `if (!alive) return;` after each `await` in `tour()` (or `plot?.`), and save `guideSeen` when the tour is abandoned.

### 2. Kitchen: ×2 / ×3 combo badge is display only — CONFIRMED by reading
- `apps/kitchen/public/js/kitchen.js:82` `multOf` returns 2 at streak ≥3 and 3 at streak ≥5; shown in HUD (`app.js:531`, coop-view `render`). `advanceStep` computes `pts = dish.points + speedBonus + rose` (`:216`) with no multiplier.
- Scenario: build a streak of 5; the badge says ×3, points per dish are unchanged. Scores and stars (3-star targets) are lower than the badge promises, so the kid is misled.
- Fix: apply `multOf(g)` in `advanceStep` (and re-check star thresholds) or remove the badge.

### 3. Kitchen: 60-second stages are tagged "0:60" — CONFIRMED
- `apps/kitchen/public/js/app.js:180`: `` `0:${String(stg.length).padStart(2,"0")}` ``.
- RAN: stage tags print `0:30 0:30 0:60 0:60 0:60 0:60 0:60 Endless`. Should be `1:00`.
- Fix: format as `${Math.floor(len/60)}:${String(len%60).padStart(2,"0")}`.

### 4. Kitchen coop shows wrong side-drink points for St. Anthony — LIKELY (cosmetic)
- coop-view `renderPane` prints `g.sideDrink.pts`; solo uses `sidePoints(g, sd)`, which adds Anthony's +25. Text is lower than what is awarded.
- Fix: use `sidePoints`.

### 5. Kitchen and Garden renderers are not force-released — POSSIBLE
- `apps/kitchen/public/js/scene.js:1184` (`renderer.dispose();`) and `apps/garden/public/js/plot.js:910` (`R.dispose();`) lack `R.forceContextLoss?.()`, which porter `gate.js:734` and candles `church.js:1093` have.
- On iOS Safari, many rounds/previews without it can hit the WebGL context limit. NOT reproduced: in headless Chromium I created and disposed 22 scenes each with no context-lost events or warnings.
- Fix: add `forceContextLoss?.()` after dispose.

### 6. Candles: resize listener never removed — LIKELY (low)
- `apps/candles/public/js/app.js:221` `addEventListener("resize", fitView)`; not removed in the cleanup (`:489`) or finish. Harmless today (`fitView` uses `church?.`), but one listener leaks per round.
- Fix: remove it in cleanup.

### 7. Porter/candles `resize` have no zero-size guard; no WebGL-unavailable fallback — POSSIBLE (low)
- `gate.js` / `church.js` `resize` divide by width/height with no `!w||!h` check (garden and kitchen have one). No trigger found.
- If WebGL is unavailable, the async setup throws and "Opening…" stays forever.
- Fix: guard and show a message.

## Looked at
- porter: `app.js`, `porter.js`, `stages.js`, `porters.js`, `duo-view.js`, `gates.js`, parts of `gate.js` (loadModels, resize, dispose), `visitors.js`, `house.js`.
- candles: `app.js`, `game.js`, `helpers.js`, `stages.js`, `season.js`, `start.js`, `looks.js`, `racks.js` (season fns), parts of `church.js`.
- kitchen: `app.js`, `kitchen.js`, `coop.js`, `coop-view.js`, `chefs.js`, `season.js`, `stages.js`, parts of `scene.js`.
- garden: `app.js`, `garden.js`, `stages.js`, `guide.js`, parts of `plot.js`, `outfits.js`.
- All four `index.html` and `sw.js` (every ASSETS entry exists; every public file is listed except icons/maskables and unused kit `scratch.js`/`steer.js`).
- RAN: unit tests; Easter (Western and Eastern) 2026–2032, Advent/Lent/Christmas windows all correct; offline smoke (`/api/art` aborted) loads every stage with no page errors; forced round end solo and two-player (porter, candles, garden, kitchen coop) reaches the finish screen; 25s random-click runs solo and two-player on several stages with no page errors; screenshots at 740x360, 800x380, 412x800; candles occlusion test (no candles under the bubble or HUD).

## Not looked at
- Voxel and decor files (`yard*.js`, `animals.js`, `food-voxels.js`, `styles.js` decor bodies, `church-kit.js`, `decor-*.js`, `plot.js` model building).
- `public/js/kit/` copies, workers, full CSS.
- Not finished: candles liturgy two-player, candles adoration, garden vigil two-player, kitchen measure two-player monkey runs (killed before they ended).
