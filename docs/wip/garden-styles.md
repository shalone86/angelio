# Garden Givers: styles, outfits and scene life (Dec 18, 2026)

**Status:** his answers (Dec 18) are all built on branch `claude/intelligent-mendel-zw4z4h`, `npm test` green. Not live:
ask him before merging to main (it deploys every app: the kit changed, every app's sw.js VERSION is bumped).
**Review page (his, private):** https://claude.ai/artifact/GdHJz8BgMG8nJUHGS2LeqR. Source: `docs/wip/garden-review/`
(`node build.mjs <out> <before-commit>`, then publish the folder; "before" was commit 33c762a).
**Next step:** his go-ahead for main. Then the same for the next game (his words: "check all the games for upgrades and
characters and add more... game by game"): audit, build on a branch, a live before/after page, wait for his answers.
Once he approves a prop or animal on the Drawings checklist, add it to the Voxel Diorama (same slug): not done.

## His answers (Dec 18): all 9 redone styles NEW, all 10 new ones ADD, and

| He said | Where |
|---|---|
| Rainbow half see-through, emitting light | `decor.js` rainbow (unlit, 50%, glow sprites) |
| Easter bunny ears too silly | `outfits.js` easter: a crown of lilies |
| Bug-Shooer: style hat replaces his straw hat; swings a net | `outfits.js` `dress({ who })`, `plot.swingNet` |
| Double Harvest: second fruit hops in | `plot.hopFruit` |
| Patient: hourglass in hand, long gray beard, hourglass by the cart | `outfits.js` `GEAR`, `plot.js` |
| Green Thumb: sprout on top of any hat; sparkle when a crop ripens | `outfits.js`, `plot.ripened` |
| Helpers wear the style's hat | `plot.js` (`hatOnly`) |
| Life reacts to shooing | `decor.startle()` (from `plot.shoo`) |
| Night Vigil: each style lights up | `decor.js` `if (night)` in every style |
| Christmas and Easter open in season | `season` on the style, `inSeason` in `kit/unlocks.js`. Christmas: Dec 6 to Jan 6. Easter: Easter Sunday to Pentecost, Western or Eastern date. Not marked earned: it closes again after. |
| Locked styles are a surprise | `surprise: true` (kit dock, grid, finish pick): a question mark, how to earn it still shows. Play together opens the same grid (Dec 23). |
| Menu one row; goals fine | as built |

**Drawings checklist:** group "Garden Givers: garden styles", one item per style, two downloads (scenery, hat on his monk):
`node tools/garden-vox.mjs` writes `hub/public/studio/garden/*.vox` (run it again after changing `decor.js` or `outfits.js`).
The game does not read his uploads for these yet.

## What he asked (Dec 18)

1. Hats don't idle with the characters (Apiary, Sunflowers).
2. Improve how every style ("upgrade") looks; check them all; an interactive page where he sees what I'd change,
   writes notes, or keeps what was there.
3. Look at the unlockable gardeners too.
4. His kid wants bees to come out of the hives: consider scene life like that for every style.
5. About twice as many styles, without the menu section turning into a long mess.

## What I found

- **Hats:** the outfit was loose blocks pinned to the spot; his idle and walk drawings drop the head one voxel on
  frame 2, so the hat floated, then sank into the hair.
- **Outfits were drawn for the blocky stand-in**, not his 8-voxel monk and nun: scarves sat inside the head, aprons
  behind the vegetable bed. On 7 of 9 styles the outfit could not be seen at all.
- **Wall decorations** stood behind the fruit trees: one or two of five showed.
- Brother Bug-Shooer has his own straw hat, and the style hat was put on top of it.

## What's built

- `apps/garden/public/js/outfits.js`: each style's hat and clothes as voxels on his model, placed from the eyes, so
  they follow the head in every frame (idle and walk). His face and hair stay.
- `apps/garden/public/js/decor.js`: each style's scenery where it shows (wall top, behind the wall, by the cart, the
  yard), its living things, and a little cheer when a basket reaches the Food Bank.
- 10 new styles (20 to earn). The menu shows one row that opens a grid (`kit/unlocks.js`, `compact`).

## How to look at it

`apps/garden/public` served as files works on its own (models come from angelio.org). The style section of the menu:
`#/menu`. New unlock counts: `rounds`, `together`, `tough` (squirrels and raccoons) in `app.js`.
