# Garden Givers: styles, outfits and scene life (Dec 18, 2026)

**Status:** in progress on branch `claude/intelligent-mendel-zw4z4h`. Nothing is live. He has not chosen yet.
**Next step:** he fills in the review page (keep / new / notes per style); apply his answers; put every prop and
hat he keeps on his Drawings checklist with a .vox (his rule, Dec 17); then ask before merging to main.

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
