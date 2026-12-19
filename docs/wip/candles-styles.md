# Candle Rack: styles, church decor and helpers (started Dec 18, 2026)

**Status (Dec 19, later):** his review answers are all built on branch `claude/intelligent-mendel-zw4z4h`, NOT on main. `npm test`: all 24 pass.
Review page updated to show them: https://claude.ai/artifact/WYo3pCBWnAE8pzc97ZWrYg (artifact `ef4974d7-7f14-4941-82c0-15b41278f9d9`, version `1797643497-5bc4`;
source `docs/wip/candles-review/`, `node docs/wip/candles-review/build.mjs docs/wip/candles-review/dist origin/main`, then publish the files in `dist/`).
**Next step:** ask him before pushing to main (merge main first, set sw VERSIONs above both). Then picoparish ROADMAP, then the next game.
**Built:** 20 styles that decorate the church (`decor.js`, `decor-kit.js`, `decor-props.js`, `rack-shapes.js`), Your helper (8, `helpers.js`, perks in `game.js`),
six more people who pray (`pray-*`), one-row pickers. New people are on the checklist, diorama and stickers; the crib, Mary statue and grotto are now diorama pieces + stickers + checklist (`hub/public/games/diorama/church-props.js`; tree, Advent wreath and manger already existed as Seasons items). Style tiles show little candles in the glass colors (`racks.js`). Classic dust cut to 8 faint specks.
**Not checked:** a full round with a chosen helper, perks timed in the browser, a real phone, 10 styles in the Byzantine church and 14 in the chapel by eye.

## His answers (Dec 19)

- **Racks:** all 20 yes (Lourdes left untouched at "add": kept). Classic: "dust is too much".
- **Helpers:** all good. Server Girl: "what's on her head, a bow? It looks like horns."
- **People who pray:** "I have a new kneel animation in my full animation set up, you can just lean the head forward with code. This way we won't have
  glitched hair, and it will look more natural. Men shouldn't wear hats in church. Ignore my old kneel animation, because it was a hack I did,
  because I couldn't tilt my heads in magica voxel." (= kneel from `<body>-poses` frame 4, head bowed in code; applies to everyone who kneels.)
- **Menu:** one row + grid. Earning: fine.
- **Ideas, all yes:** every game's picker gets its own icon; tree, crib, Mary's statue, Advent wreath, grotto into the diorama and stickers;
  a helper for two players; candles in the rack's color on the menu tile.
- All applied (kneel: `bow.js`; two players: blue side = chosen helper, red side = the priest, perk shared).

## What's there now (`candles-before.png`: the 10 styles, in order)

- 10 rack styles (`apps/candles/public/js/racks.js`). A style only recolors the rack and the glass: hard to tell apart on a phone.
- The church itself never changes. The Christmas rack has no Christmas in the church.
- No character to choose: the priest and the altar server help; the people who pray are 7 of his models.
- The menu shows the styles as a long strip (not the one-row picker Garden and Porter have).

## To build (same shape as Garden Givers and Mass Porter)

| What | How |
|---|---|
| Each style changes the church too | new `decor.js`: things by the walls, altar and aisle per style (Christmas: tree, crib, garlands; Pascha: lilies, banners; Night Silver: stars in the windows…) |
| Racks easier to tell apart | bigger shapes on each rack (arches, finials, garlands), not just color |
| 10 more styles (20) | Advent wreath, Candlemas, May crowning, Lent, Palm Sunday, Corpus Christi, Harvest, Lourdes grotto, All Souls, Rosary roses (final list in racks.js) |
| Scene life | sunbeams with dust, incense, a sparrow in the rafters, flowers, flickering hanging lamps; all quiet, nothing over the candles |
| Seasons | Christmas, Easter, Advent and Lent styles open by themselves in season |
| Menu | one row + grid, locked ones are a surprise (`compact`, `surprise`, `icon: "🕯️"`) |
| Your helper (new) | choose who helps beside the priest: altar server (starter), others earned, each with a small perk (like Porter's porters) |
| People who pray | more of his people kneel (variations with their own things) |

New props and people: Drawings checklist + .vox, Voxel Diorama, sticker (his Dec 18 rule). Read `docs/3d-tricks.md` first; add any new trick there.

## How to look at it

Scratch viewer (not in the repo): a page that calls `createChurch` with `?style=…&stage=…`, models from angelio.org `/api/art`.
