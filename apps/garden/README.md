# Garden Givers

An Angelio game (`angelio.org/garden/`), **a playable demo** for now: protect the monastery garden, fruit orchard, and herb planters from bugs, birds, squirrels, and night critters; harvest what the Food Bank requests; and watch the courier carry each completed basket down the path!

## How it plays

- **Protect your crops:** Bugs, birds, squirrels, and night critters land on your garden beds, fruit trees, and herb planters. Tap critters (or their bouncing pin) right away to shoo them off and build a combo before they eat your produce! Bugs & crows leave in `1` tap; **squirrels and night raccoons take `2` taps** to chase off.
- **Pick for the Food Bank:** Food Bank orders ask for specific produce (for example, Carrots, or Apples + Pears + Celery). Tap ripe crops matching an open order to fill its slots; when complete, one of **2 persistent helper monks/sisters** walks round-robin between opposite rest posts to carry the basket to the Food Bank cart (with solid tree collision `r = 4.4` so characters walk around orchard trunks cleanly).
- **Don't keep the Food Bank waiting:** Every order starts with fresh bonus points that count down toward zero — and once overdue, ticks into negative points!
- **Four timed 0:45 stages (`1★` for playing, `250 / 425` for `2★ / 3★`) + Endless Harvest (`500 / 1600`):**
  1. **The Garden** (vegetable beds: carrots, tomatoes, celery)
  2. **The Orchard** (adds apple & pear trees + 2-tap squirrels)
  3. **The Herb Garden** (adds basil & mint planters + larger 3-item orders)
  4. **Night Vigil** (protect every bed, tree, and herb at night against escalating bursts including 2-tap raccoons — no orders or picking)
  5. **Endless Harvest** (opens with 2★ on The Garden: critter waves ramp up every 30 seconds until the eaten-produce meter fills at 10 eaten crops)
- **Star-based stickers (`byStars: true`):** **3★** earns a **giant sticker** regardless of mistakes; **2★** earns a **mini sticker** and opens the next stage and gardener; **0–1★** earns no new sticker.

## Starters & Unlockable Gardeners

- Start as **Brother Gardener** or **Sister Gardener** (reusing shared `monk` / `nun` voxel models; stationary walkers hold frame `0` cleanly until `-idle` models are uploaded in Studio).
- Unlock 4 specialist gardeners (2 monks, 2 nuns): **Brother Bug-Shooer** (auto-shoos bugs), **Sister Double Harvest** (1 tap picks 2 items), **Brother Patient** (food bank orders stay fresh longer), and **Sister Green Thumb** (crops ripen & regrow faster). Pick on Home or right on the Finish screen.

## Garden styles (19 to earn, Dec 2026)

![Six of the styles](../../docs/img/garden-styles.png)
![The see-through rainbow, four styles lit for Night Vigil, Bug-Shooer's net](../../docs/img/garden-styles-2.png)

- A style is its colors (`styles.js`), its outfit (`outfits.js`) and its scenery and scene life (`decor.js`).
- **Outfits are voxels on his monk and nun**, placed from the eyes, in every frame: a hat moves with the head. His face stays.
  The two helpers wear the hat too. Bug-Shooer swaps his straw hat for the style's; Green Thumb's sprout sits on top of it.
- **Scene life:** bees leave the hives, birds fly out, a windmill turns... Each style cheers when a basket reaches the cart,
  jumps when a critter is shooed, and has its own lights on Night Vigil. None of it can be tapped, and it stays off the crops.
- **The gardeners' own touches:** Bug-Shooer swings a net, Double Harvest's second fruit hops after the first, Patient has a
  beard and an hourglass (one more by the cart), Green Thumb's crops sparkle when they ripen.
- **The menu** shows one row (the style worn, and the next one to earn); a tap opens the grid (`kit/unlocks.js`, `compact`).
  Locked styles are a surprise (❓): only how to earn them shows.
- **Seasons:** Christmas Snow is open to everyone Dec 6 to Jan 6, Easter Morning from Easter to Pentecost (Western or Eastern
  date); after that they close again unless earned.
- Doesn't do: the blocky stand-in (no models loaded) wears no outfit; his Drawings uploads don't replace the scenery yet
  (downloads: Drawings → "Garden Givers: garden styles", made by `tools/garden-vox.mjs`).

**Play together** (Dec 2026): the "👥 Play together" chip on Home → setup → one round for two on one device. **Two gardens with the
Food Bank cart between them**: Blue's on the left, Red's on the right (upright screens: Blue on top, Red below; the camera turns).
Each garden has half the plants and its own critters; the orders are shared. A finger belongs to the side of the cart it touched
(`plot.sideAt`, `sideOfPoint` in garden.js); taps on the other garden do nothing, quietly. One score and combo, busier
(`twoStage`), its own best (`best-<stage>-2p`), end screen "Together you filled N baskets! Blue x · Red y". Every round starts
solo again; Today's Challenge is solo. Shared part: `kit/together.js`.
**Each player picks their own gardener** (setup sheet, a row for Blue and one for Red; drawn with its own model): a perk works only in that
player's garden (growth, critters' stay, bug-shooing, double harvest, points). The shared orders use the average of the two
gardeners' patience and size (`gardenerOfSide`, `orderPerk` in garden.js).

More details: [Games & Apps Handbook](../../docs/games-guide.md).

```sh
npm test --workspace=garden
```
