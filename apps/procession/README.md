# Procession!

Clear the road ahead of the parish procession — tap hazards to fix them, or steer **Left / Mid / Right** (`◀ ▶` or `Q / E`) to weave past trouble.

- **5 routes:** Parish Town, Market Day, River Crossing (Washed-Out Bridge), Candlelight Vigil (night + wind gusts), and endless Feast Procession (all 4 bosses + stretch shifts).
- **River Crossing's town** (`js/decor-river.js`): the river on the left with a far bank, the town on the right, a canal under the road, a mill, a landing, a footbridge, a wild bank. Look at a stage without a browser: `node scripts/road-shot.mjs river /tmp/river.png` (see `docs/img/river-town-after.png`).
- **5 unlockable advance crew:** Sacristan (+1 candle), Hospitality (+25% sprint speed), Groundskeeper (+50% faster fixes), Choir Director (slower road), and Monsignor (Church Bell auto-clears hazards).
- **Controls:** Tap hazards/road or drag/WASD to run; `◀ ▶` / tap procession lane / `Q E` to steer.
- **Rewards:** Voxel stickers (`2★` mini, `3★` giant) + Parish Bells (`🔔`) + `+25 🔔` Today's Challenge bonus.

**Play together, crew per player:** each player picks their own advance crew on the setup sheet (a row for Blue, one for Red; each drawn with
its own model). A perk works for that runner and that side of the road: Hospitality's speed and Groundskeeper's quick hands for their own
runner, Monsignor's bell clears hazards on his own side (and counts for him), Choir Director's hymn slows the hazards on her own side (those in
the middle get the average of the two), and each Sacristan adds one candle on top of the full row (`crewOfSide`, `hymnOf` in procession.js).
