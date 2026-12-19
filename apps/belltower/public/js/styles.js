// What the pickers need from "Your tower" and "Your bells" (part B: looks). Import everything from here.
//   towerItems() / bellItems()      → kit unlock items (category "towerStyle" / "bellStyle"), each with an `img` tile (data URL),
//                                      `goal`, `season`, `starter`, `blurb`, `say`, `swatch`
//   previewTower(canvas, item) / previewBells(canvas, item) → a small live three.js picture; returns a stop function
//   tower.js's mountTower takes the equipped ids as options: { towerStyle, bellStyle } (defaults: the starters, "stone" and "bronze")
export { towerItems, TOWER_STYLES, towerStyleById } from "./tower-styles.js";
export { bellItems, BELL_STYLES, bellStyleById } from "./bell-styles.js";
export { previewTower, previewBells } from "./style-preview.js";
