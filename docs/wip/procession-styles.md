# Procession: upgrade pass (started Dec 19, 2026)

**Status (Dec 19):** built on the branch (tests green): one marching beat, shared walking module, fixed looks, visible helper, who/banner cards, five stage roadsides, 22 banners (All Saints and Rogation Days added after his review). Review page: `docs/wip/procession-review/` (build: `node docs/wip/procession-review/build.mjs docs/wip/procession-review/dist origin/main`, publish every file in `dist`). **Next step:** his answers, apply them, ask before main.

Before: `procession-before-home.png`, `-play.png`, `-walk.png`, `-sacristan.png`.

## His note: "walking in procession is glitched; the sacristan's animation is far too fast"
Causes found (all in `apps/procession/public/js/road.js`; the game does not use `kit/steer.js` at all):
- Every marcher's walk covers the same distance per cycle whatever its frame count: the 8-frame walks (cross, candles, priest) flip about 10 frames a second (drawn at 4), the 2-frame walks shuffle. The nine are out of step.
- Sideways slides on a lane change don't count as walking (feet freeze), and nobody turns.
- Sacristan: his 2-frame idle plays at 4 a second (a bounce twice a second, most of the time); his walk runs about 1.85x its drawn speed. The helper snaps a half-turn with its own easing.

## A. Walking, people, pickers
- Walking through `kit/steer.js` (`stepAgents`, `turnToward`, `planClashes` test); walk frames at the speed he drew them, the column in step, lane changes are real steps; idle at a calm speed.
- Fixed looks: each helper and each marcher is the same person every round (tile, preview, game).
- You can see your helper (it hides behind the column today).
- Home: WHO "Your helper" card with picture and live close-up; the banner as a second card; finish and Play together as rows.

## B. Banners that change the road, stages that look different
- A banner today changes the banner and the runner's colors only. Each gets things you can see on a phone (the roadside is off screen, so: on and over the road): flower carpet, petals, palms, bunting, lanterns, a canopy…
- 10 to 20, with Christmas, Easter, Advent and Lent opening in season (Corpus Christi carpet, Palm Sunday, May crowning, Las Posadas are natural ones).
- The five stages look the same but for sky color: each gets its own roadside that shows on a phone (market stalls, river and bridge, vigil lanterns).
