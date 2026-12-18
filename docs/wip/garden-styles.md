# Garden Givers: styles, outfits and scene life (Dec 18, 2026)

**Status:** built on branch `claude/intelligent-mendel-zw4z4h`, `npm test` green. Nothing is live. He has not chosen yet.
**Review page (his, private):** https://claude.ai/artifact/GdHJz8BgMG8nJUHGS2LeqR ("Garden Givers style review"): each style
live, Before/After, his choice and notes, "Copy my answers". Source: `docs/wip/garden-review/` (`node build.mjs <out> <before-commit>`,
then publish the folder; "before" was commit 33c762a).
**Next step:** he pastes his answers; apply them (a style he keeps old: bring back its old code from 33c762a `plot.js`);
put every prop and hat he keeps on his Drawings checklist with a .vox (his rule, Dec 17: not done yet); then ask before
merging to main (it deploys every app: the kit changed, so every app's sw.js VERSION is bumped).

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

## Not built (asked on the review page)

- Gardener ideas: Bug-Shooer's net, Patient's hourglass or beard, Green Thumb's sprout on top of any hat, sparkles.
- Helpers wearing the style's hat; life reacting to shooing; Night Vigil lights; seasonal styles opening by themselves.
- "Play together" setup still lists every style as a chip (20 now): it wants the grid too.

## How to look at it

`apps/garden/public` served as files works on its own (models come from angelio.org). The style section of the menu:
`#/menu`. New unlock counts: `rounds`, `together`, `tough` (squirrels and raccoons) in `app.js`.
