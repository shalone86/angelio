// What the "Your church" picker needs (part B: looks). Import everything from here.
//   churchItems()                     → kit unlock items (category "churchStyle"), each with an `img` tile (data URL), `goal`, `season`,
//                                        `starter`, `blurb`, `say`, `swatch`; the starter is "plain" (Parish Plain)
//   churchStyleById(id)               → one look (an unknown id gives the starter)
//   previewChurch(canvas, item)       → a small live three.js picture of the sanctuary in that look; returns a stop function
//   createNave(canvas, { churchStyle: "<id>", feast: "<stage id>" })   (nave.js): the equipped look, and the stage's feast (always dressed)
export { churchItems, churchStyleById, CHURCH_STYLES } from "./church-styles.js";
export { previewChurch } from "./church-preview.js";
