# Convent Kitchen

3D voxel cooking arcade game for Angelio (`angelio.org/kitchen/`). Intro: "The sisters are cooking the parish dinner tonight! Make each dish before the guests get hungry."

## Does
- 7 scaffolded stages (`30s` Cold Prep & Chopping, `60s` Butter & Drinks, Measure & Sauté, Dough & Baking, Food Processor, Roast & Braise) + **Endless Rush** (3 hearts).
- 18 saint-inspired recipes with 1-liner saint facts on serve, optional `+50` Kettle side drinks during cook timers, and 13 chefs: 2 starters and 11 to earn (3★ in a stage), each earned chef with one small gift.
- A sister cooks on first play (Sister Teresa, `chefs.js`); a kid's saved pick stays. Picking a monk (`brothers: true`) changes the intro to "The brothers are cooking…".
- Washing hands before each round: two taps scrub soap bubbles on, the third tap's water washes them off, then a quick sparkling-clean screen (a tap skips it).
- Uses Shalone's `.vox` characters from `/api/art` and high-resolution procedural food voxels scaled down for the kitchen counter.

## Does not
- Cooking timers auto-finish safely by default for kids (turn on **Expert Timers** in Grown-ups or on the home card to enable burn risk).
- Never generates procedural people; unuploaded characters fall back cleanly to existing `.vox` models (`man-idle`, `server-idle`, etc.).

## Chefs (Dec 19, 2026)
The cook stands behind the counter, so only the head and a row of shoulder show: each chef has its own model `kitchen-chef-<id>-idle` (`tools/char-variation.py` → `kitchen_chef`; his heads, faces and hair kept) told apart by what they **wear** (veil, scarf, habit, crown, mitre); they hold nothing. Each chef's **sign** (spoon, pot, branch, crook, gridiron, herbs, loaf, ladle, book, roses, peel, lily) is a small voxel plaque hung on the awning (on the back wall in the close view): `chef-signs.js`, swapped by `setChef`. St. Brigid keeps her cross of rushes in her model. The kitchen picks the first model of `models` he has (falls back to his Nun, Monk, the saint models, woman, man).

| Chef | Sign | Gift | Earned |
|---|---|---|---|
| Sister Teresa | big wooden spoon | none (starter) | start |
| Brother Lawrence | stew pot with the ladle in it, brown habit | none (starter) | start |
| St. Euphrosynos | three apples on a branch | Auto-Chop | 3★ Chopping |
| St. Paschal | shepherd's crook | 2× cook speed | 3★ Butter & Drinks |
| St. Lawrence | gridiron and flame, red dalmatic | Auto-Skillet | 3★ Butter & Drinks |
| St. Hildegard | purple veil, bunch of herbs | Auto-Measure | 3★ Measure & Sauté |
| St. Zita | cream scarf, loaf and keys | Auto-Bake | 3★ Dough & Baking |
| St. Martha | copper ladle | Auto-Plate | 3★ Food Processor |
| St. Benedict | his Rule (red book, gold cross) | +50% patience | 3★ Roast & Braise |
| **St. Brigid** (new) | white veil, green mantle, cross of rushes | quick-serve bonus up to 60 (not 40) | 3★ Cold Prep |
| **St. Elizabeth of Hungary** (new) | gold circlet, basket of roses | every 3rd dish in a row +25 | 3★ Roast & Braise |
| **St. Honoratus** (new) | bishop's mitre, baker's peel and loaf | Oven 1.5× faster | 3★ Dough & Baking |
| **St. Anthony of Padua** (new) | lily and a loaf | each Side Drink +25 | 3★ Food Processor |

Gifts are in `kitchen.js` (`cookRate`, `sidePoints`, `WELCOME_BONUS_BRIGID`, `ROSE_POINTS`). The picker is the kit's one row + grid (`chefItems()` in `chefs.js`), the saved pick stays.

## Kitchen styles (20)
- Each style dresses the **kitchen**, not just the colors (`decor.js`, `decor-props.js`, `decor-kit.js`; the same pattern as Candle Rack): a row on the canopy's top, a pattern on its front, things hanging under the awning, on the shelf and sills, a view out of each window, and a little life (fire, steam, snow, a cat's tail, a bird).
- Four open by themselves in season (`season.js`): Christmas Baking (Dec 6 to Jan 6), Easter Breads (Easter to Pentecost), Advent Kitchen, Lenten Soup Kitchen. The others are earned (dishes, chops, drinks, streak, stage stars).
- The picker is one row + a grid; styles not earned yet are surprises.
- Never covers the counter, stations, food, the cook or anything tappable (`test/decor.test.js` checks). Nothing is a light. The floor under the counter is left empty on purpose: the wash, measuring and served-dish boxes open there.
