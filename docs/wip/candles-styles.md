# Candle Rack: styles, church decor and helpers (started Dec 18, 2026)

**Status:** audit done, build starting on branch `claude/intelligent-mendel-zw4z4h`. Nothing on main.
**Next step:** build (below), then a before/after review page like Porter's (`docs/wip/porter-review/`), wait for his answers, ask before main.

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
