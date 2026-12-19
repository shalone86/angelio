# Convent Kitchen: styles, kitchen decor and chefs (started Dec 19, 2026)

**Status (Dec 19):** built on the branch: 20 kitchens, 13 chefs, who/where picker cards with a live chef preview. Review page: `docs/wip/kitchen-review/` (build: `node docs/wip/kitchen-review/build.mjs docs/wip/kitchen-review/dist origin/main`, publish every file in `dist`). **Next step:** his answers on the review page, apply them, ask before main.

**Next step:** build (below), then a before/after review page like Candle Rack's (`docs/wip/candles-review/`), wait for his answers, ask before main.

## What's there now (`kitchen-before-styles.png`: the 10 styles; `kitchen-before-chefs.png`: the 9 chefs, in order)

- 10 kitchen styles (`apps/kitchen/public/js/styles.js`): colors and the awning change; the kitchen itself never does (same shelf, same windows).
- 9 chefs (`chefs.js`): only the head shows over the counter, so the saints are hard to tell apart.
- His note (`game-notes.md`): "Brother Lawrence's habit looks pink."
- Half the screen under the counter is an empty floor.

## To build (same shape as Garden, Porter, Candle Rack)

| What | How |
|---|---|
| Each style changes the kitchen too | things on the back wall, shelf, windows and floor per style (hanging pots, herb bundles, bread oven, a view out of the window…) |
| 10 more styles (20) | feast and place kitchens (Christmas baking, Easter breads, St. Joseph's table, Harvest, Lenten soup…); final list in styles.js |
| Scene life | steam, a flickering hearth, snow or birds at the window, a cat on the sill; quiet, nothing over the food or stations |
| Seasons | Christmas, Easter, Advent and Lent styles open by themselves in season |
| Chefs you can tell apart | each chef's sign on the head or held up beside it (what shows over the counter); Brother Lawrence's pink habit fixed |
| More chefs | a few new ones, each with a small gift, earned like the others |
| Menu | one row + grid for styles and for chefs, locked ones a surprise |

New people and props: Drawings checklist + .vox, Voxel Diorama, sticker (his Dec 18 rule). Men wear no hats indoors only applies in church. Read `docs/3d-tricks.md` first.
